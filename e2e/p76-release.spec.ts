import { expect, test } from '@playwright/test';
import { withRunQuery } from '../src/app/runUrl';
import { fiveStory } from '../src/chapters/story/five.ru';
import { COPY } from '../src/content/copy.ru';
import { decisionCopy } from '../src/content/decisionsCopy.ru';
import { ALL_AI_NO_REVIEW, BALANCED_CLEAN } from '../src/engine/presets';

test('checked outcome and release are reachable before the optional receipts', async ({
  page,
}) => {
  await page.goto('/#/day/5?' + withRunQuery('', BALANCED_CLEAN));
  await page
    .getByRole('button', { name: decisionCopy.run, exact: true })
    .click();

  const result = page.getByRole('region', { name: decisionCopy.resultHeading });
  const heading = result.getByRole('heading', {
    name: decisionCopy.resultHeading,
  });
  const release = result.getByRole('button', { name: COPY.ship, exact: true });
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport({ ratio: 1 });
  await expect(release).toHaveAccessibleDescription(
    decisionCopy.resultStatus(0, 0),
  );
  await expect(release).toBeInViewport({ ratio: 1 });
  await expect
    .poll(() =>
      release.evaluate((button) => {
        const { left, top, width, height } = button.getBoundingClientRect();
        return button.contains(
          document.elementFromPoint(left + width / 2, top + height / 2),
        );
      }),
    )
    .toBe(true);
  expect(
    await result
      .locator(
        '#release-summary, #release-action, #preflight-measured, #preflight-model',
      )
      .evaluateAll((elements) => elements.map((element) => element.id)),
  ).toEqual([
    'release-summary',
    'release-action',
    'preflight-measured',
    'preflight-model',
  ]);

  for (const [region, kind, count] of [
    [decisionCopy.measuredTitle, 'measured', 5],
    [decisionCopy.modelTitle, 'model', 7],
  ] as const) {
    const checks = result.getByRole('region', { name: region });
    const disclosure = checks.locator('details');
    const summary = disclosure.locator('summary');
    await expect(disclosure).toHaveJSProperty('open', false);
    await summary.press('Enter');
    await expect(disclosure).toHaveJSProperty('open', true);
    await expect(summary).toBeFocused();
    const badges = disclosure.locator(`[data-provenance="${kind}"]`);
    await expect(badges).toHaveCount(count);
    for (const badge of await badges.all()) await expect(badge).toBeVisible();
  }

  const evidence = result
    .locator('summary')
    .filter({ hasText: fiveStory.control.projectEvidence });
  const project = result.getByRole('heading', { name: fiveStory.proof.title });
  await expect(project).toBeHidden();
  await evidence.press('Enter');
  await expect(project).toBeVisible();
  await result
    .getByRole('button', { name: fiveStory.control.goToReleaseDecision })
    .click();
  await expect(release).toBeFocused();
  await expect(release).toBeInViewport({ ratio: 1 });
});

test('repairing a finding clears the decision to release the earlier result', async ({
  page,
}) => {
  await page.goto('/#/day/5?' + withRunQuery('', ALL_AI_NO_REVIEW));
  await page
    .getByRole('button', { name: decisionCopy.run, exact: true })
    .click();

  const result = page.getByRole('region', { name: decisionCopy.resultHeading });
  const release = result.getByRole('button', { name: COPY.ship, exact: true });
  const confirm = page.locator('[data-release-confirmation="risks"]');
  await release.click();
  await expect(confirm).toBeVisible();

  const source = result.locator('[data-finding-key="defect:core"]');
  await source
    .getByRole('button', { name: new RegExp(`^${decisionCopy.fixAction}`) })
    .click();
  const resolved = result.locator('[data-resolved-finding="defect:core"]');
  await expect(resolved).toBeVisible();
  await expect(resolved.locator('[data-provenance="measured"]')).toBeVisible();
  await expect(confirm).toHaveCount(0);
  await expect(release).toBeEnabled();
  await expect(page).toHaveURL(/#\/day\/5\?/);
  await release.click();
  await expect(confirm).toBeVisible();
  await expect(
    confirm.getByRole('button', {
      name: decisionCopy.confirmShip,
      exact: true,
    }),
  ).toBeFocused();
});
test('a same-tab saved plan requires its own release confirmation', async ({
  page,
}) => {
  const ship = page.getByRole('button', {
    name: fiveStory.control.releaseUnchecked,
    exact: true,
  });
  const confirmation = page.locator('[data-release-confirmation]');
  await page.goto('/#/day/5?' + withRunQuery('', ALL_AI_NO_REVIEW));
  await ship.click();
  await expect(confirmation).toHaveAttribute(
    'data-release-confirmation',
    'unchecked',
  );
  await page.goto('/#/day/5?' + withRunQuery('', BALANCED_CLEAN));
  await expect(confirmation).toHaveCount(0);
  await expect(ship).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(
    '/#/day/5?' + withRunQuery('', ALL_AI_NO_REVIEW),
  );
  await expect(confirmation).toHaveCount(0);
  await expect(ship).toBeVisible();
  await page.goForward();
  await expect(confirmation).toHaveCount(0);
  await ship.click();
  await expect(confirmation).toHaveAttribute(
    'data-release-confirmation',
    'unchecked',
  );
  await expect(confirmation).toContainText(fiveStory.control.noForecastRisks);
});
