import { expect, test, type Locator } from '@playwright/test';
import { decodeRunQuery, withRunQuery } from '../src/app/runUrl';
import { POLISH } from '../src/chapters/story/four.ru';
import { decisionCopy as copy } from '../src/content/decisionsCopy.ru';
import { LAYER_BY_ID } from '../src/content/scenario.ru';
import { ALL_AI_NO_REVIEW } from '../src/engine/presets';
import { hoursUsed, predictedFindings } from '../src/engine/selectors';

function rowKeys(rows: Locator) {
  return rows.evaluateAll((elements) =>
    elements.map((row) => row.getAttribute('data-finding-key')).sort(),
  );
}

test('Day 5 reconciles actual DOM measurements by source and identifies model rules', async ({
  page,
}) => {
  const state = ALL_AI_NO_REVIEW;
  const expected = predictedFindings(state);
  const domKeys = expected
    .filter(({ detection }) => detection === 'dom')
    .map(({ key }) => key)
    .sort();
  const ruleKeys = expected
    .filter(({ detection }) => detection === 'rule')
    .map(({ key }) => key)
    .sort();
  expect(domKeys).toEqual(
    expect.arrayContaining(['defect:core', 'missingLayer:mobile']),
  );
  expect(ruleKeys.length).toBeGreaterThan(0);

  await page.goto('/#/day/5?' + withRunQuery('', state));
  await page.evaluate(() => document.fonts.ready);
  const stage = page.getByRole('region', { name: 'Предрелизный макет' });
  await expect(stage.locator('[data-preview]')).toHaveAttribute(
    'data-device',
    'phone',
  );
  await stage.getByRole('button', { name: 'Компьютер', exact: true }).click();
  await expect(stage.locator('[data-preview]')).toHaveAttribute(
    'data-device',
    'desktop',
  );

  // Capture the short-lived fixtures as the real browser check mounts them.
  await page.evaluate(() => {
    const observer = new MutationObserver(() => {
      const host = document.querySelector('[data-preflight-measurement]');
      const fixtures = host?.querySelectorAll<HTMLElement>(
        '[data-preflight-device] > [data-preview]',
      );
      if (!host || fixtures?.length !== 2) return;
      document.documentElement.dataset.preflightFixtures = JSON.stringify({
        hidden: host.getAttribute('aria-hidden'),
        fixtures: Array.from(fixtures, (fixture) => ({
          device: fixture.dataset.device,
          layoutWidth: fixture.clientWidth,
          renderedWidth: fixture.getBoundingClientRect().width,
          offscreen: fixture.getBoundingClientRect().right < 0,
        })),
      });
      observer.disconnect();
    });
    observer.observe(document.body, { childList: true, subtree: true });
  });

  const inspectLabel = 'Показать в макете';
  await expect(page.getByRole('button', { name: inspectLabel })).toHaveCount(0);
  await page.getByRole('button', { name: copy.run, exact: true }).click();
  const results = page.getByRole('region', { name: copy.resultHeading });
  const domRows = results.locator('[data-finding-detection="dom"]');
  const ruleRows = results.locator('[data-finding-detection="rule"]');
  const unexpected = results.locator('[data-finding-detection="unexpected"]');
  await expect(results).toBeVisible();
  await expect(
    stage.locator(
      '[data-stage-finding="defect:core"], [data-stage-finding="missingLayer:mobile"]',
    ),
  ).toHaveCount(0);
  expect(
    JSON.parse(
      (await page.locator('html').getAttribute('data-preflight-fixtures')) ??
        'null',
    ),
  ).toEqual({
    hidden: 'true',
    fixtures: [
      {
        device: 'phone',
        layoutWidth: 375,
        renderedWidth: 375,
        offscreen: true,
      },
      {
        device: 'desktop',
        layoutWidth: 1280,
        renderedWidth: 1280,
        offscreen: true,
      },
    ],
  });
  await expect.poll(() => rowKeys(domRows)).toEqual(domKeys);
  await expect.poll(() => rowKeys(ruleRows)).toEqual(ruleKeys);
  await expect(unexpected).toHaveCount(0);
  await expect(domRows.getByText(copy.measured, { exact: true })).toHaveCount(
    domKeys.length,
  );
  await expect(ruleRows.getByText(copy.modelRule, { exact: true })).toHaveCount(
    ruleKeys.length,
  );
  await expect(ruleRows.getByText(copy.measured, { exact: true })).toHaveCount(
    0,
  );
  await expect(
    ruleRows.getByRole('button', { name: inspectLabel }),
  ).toHaveCount(0);

  const checkedURL = page.url();
  const inspection = page.locator('[data-inspection-dialog]');
  for (const [key, source] of [
    ['defect:core', 'defect:core'],
    ['missingLayer:mobile', 'layer:mobile'],
  ] as const) {
    const trigger = results
      .locator(`[data-finding-key="${key}"]`)
      .getByRole('button', { name: inspectLabel });
    await trigger.click();
    await expect(inspection).toBeVisible();
    await expect(inspection.locator('[data-inspection-target]')).toHaveCount(1);
    await expect(
      inspection.locator(
        '[data-frame-viewport="phone"] [data-inspection-target]',
      ),
    ).toHaveAttribute('data-inspection-target', source);
    await expect(stage.locator('[data-preview]')).toHaveAttribute(
      'data-device',
      'desktop',
    );
    await expect(stage.locator('[data-inspection-target]')).toHaveCount(0);
    await expect(
      page.locator('[data-preflight-measurement] [data-inspection-target]'),
    ).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(inspection).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(page).toHaveURL(checkedURL);
  }

  await page.reload();
  await expect(results).toBeVisible();
  await expect.poll(() => rowKeys(domRows)).toEqual(domKeys);

  const core = results.locator('[data-finding-key="defect:core"]');
  const coreMarker = stage.locator('[data-source="defect:core"]');
  const panels = stage.locator('.preview-panels');
  await expect(coreMarker).toHaveAttribute('data-stage-finding', 'defect:core');
  await expect(coreMarker).toHaveAttribute('data-stage-finding-state', 'open');
  await expect(panels).toHaveAttribute('data-source', 'layer:mobile');
  await expect(panels).toHaveAttribute(
    'data-stage-finding',
    'missingLayer:mobile',
  );
  await expect(panels).toHaveAttribute('data-stage-finding-state', 'open');

  await core.getByRole('button', { name: copy.accept, exact: true }).click();
  await expect(coreMarker).toHaveAttribute(
    'data-stage-finding-state',
    'accepted',
  );

  const mobile = results.locator('[data-finding-key="missingLayer:mobile"]');
  await mobile
    .getByRole('button', {
      name: POLISH.toRelease(copy.hours(LAYER_BY_ID.mobile.hours)),
      exact: true,
    })
    .click();
  await expect(results).toBeVisible();
  await expect
    .poll(() => rowKeys(domRows))
    .toEqual(domKeys.filter((key) => key !== 'missingLayer:mobile'));
  const resolved = results.locator(
    '[data-resolved-finding="missingLayer:mobile"]',
  );
  await expect(resolved).toContainText('Устранено после повторной проверки');
  await expect(resolved.locator('[data-provenance="measured"]')).toBeVisible();
  await expect(panels).not.toHaveAttribute('data-source', 'layer:mobile');
  await expect(panels).toHaveAttribute(
    'data-stage-finding',
    'missingLayer:mobile',
  );
  await expect(panels).toHaveAttribute('data-stage-finding-state', 'repaired');
  await expect(coreMarker).toHaveAttribute(
    'data-stage-finding-state',
    'accepted',
  );
  await expect(core).toBeVisible();
  await expect(unexpected).toHaveCount(0);
  await expect
    .poll(() => {
      const { state: persisted } = decodeRunQuery(
        page.url().split('?')[1] ?? '',
      );
      return hoursUsed(persisted);
    })
    .toBe(hoursUsed(state) + LAYER_BY_ID.mobile.hours);
  await expect(page.locator('[data-preflight-measurement]')).toHaveCount(0);
});
