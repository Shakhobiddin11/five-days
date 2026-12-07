import { expect, test, type Page } from '@playwright/test';
import { decodeRunQuery, withRunQuery } from '../src/app/runUrl';
import { fiveStory } from '../src/chapters/story/five.ru';
import { COPY } from '../src/content/copy.ru';
import { decisionCopy } from '../src/content/decisionsCopy.ru';
import { ALL_AI_NO_REVIEW, BALANCED_CLEAN } from '../src/engine/presets';
import type { RunState } from '../src/engine/types';
import { button, expectFinaleOutcome } from './productionJourney';

const route = (run: RunState) => '/#/day/5?' + withRunQuery('', run);
const readRun = (page: Page) =>
  decodeRunQuery(new URL(page.url()).hash.split('?')[1] ?? '').state;

test('a zero forecast keeps verification as the only primary action and never presents measurement proof', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto(route(BALANCED_CLEAN));
  const forecast = page.getByRole('group', {
    name: decisionCopy.forecastTitle,
  });
  const check = button(page, decisionCopy.run);
  const unchecked = button(page, 'Выпустить без проверки');
  const readyHeading = page.getByRole('heading', {
    name: 'Сначала проверьте макет',
    exact: true,
  });
  await expect(readyHeading).toBeVisible();
  await expect(check).toHaveCount(1);
  await expect(check).not.toHaveClass(/\bbutton-secondary\b/);
  await expect(unchecked).toHaveClass(/\bbutton-secondary\b/);
  await expect(forecast.getByRole('button')).toHaveCount(2);
  await expect(
    forecast.getByText(`${decisionCopy.forecastCountLabel} · 0`, {
      exact: true,
    }),
  ).toBeVisible();
  await expect(forecast.locator('[data-provenance="model"]')).toBeVisible();
  await expect(
    forecast.getByText('Ошибки в функциях по модели · 0.', { exact: true }),
  ).toBeVisible();
  await expect(forecast.locator('[data-provenance="measured"]')).toHaveCount(0);
  await expect(button(page, COPY.ship)).toHaveCount(0);
  await expect(
    page.getByText(decisionCopy.resultStatus(0, 0), { exact: true }),
  ).toHaveCount(0);

  await unchecked.click();
  const confirmation = page.locator('[data-release-confirmation="unchecked"]');
  await expect(confirmation).toContainText(fiveStory.control.noForecastRisks);
  await expect(confirmation).toContainText(
    fiveStory.control.uncheckedConsequence,
  );
  await expect(check).toHaveCount(0);
  const checkFirst = button(page, fiveStory.control.checkFromConfirmation);
  await expect(checkFirst).toHaveCount(1);
  await expect(checkFirst).toBeFocused();
  await page.keyboard.press('Enter');
  const report = page.getByRole('group', { name: decisionCopy.report });
  await expect(report).toBeVisible();
  await expect(readyHeading).toHaveCount(0);
  await expect(
    page.getByRole('heading', { name: 'Макет проверен', exact: true }),
  ).toBeVisible();
  await expect(
    report.getByText('Ошибки в функциях по модели · 0.', { exact: true }),
  ).toBeVisible();
  await expect(report.getByText(decisionCopy.resultStatus(0, 0))).toBeVisible();
  await expect(confirmation).toHaveCount(0);
  await button(page, COPY.ship).click();
  await expectFinaleOutcome(page, 'clean');
});

for (const viewport of [
  { width: 375, height: 667 },
  { width: 768, height: 1024 },
]) {
  test(`the checked result exposes both release and rerun at ${viewport.width}×${viewport.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(route(BALANCED_CLEAN));
    await button(page, decisionCopy.run).click();

    const heading = page.getByRole('heading', {
      name: decisionCopy.resultHeading,
    });
    const report = page.getByRole('group', { name: decisionCopy.report });
    const rerun = report.getByRole('button', {
      name: decisionCopy.rerun,
      exact: true,
    });
    await expect(heading).toBeFocused();
    await expect(report.getByRole('button')).toHaveText([
      COPY.ship,
      decisionCopy.rerun,
    ]);
    await expect(button(page, decisionCopy.rerun)).toHaveCount(1);
    await expect(rerun).toHaveClass(/\bbutton-secondary\b/);
    const center = () =>
      rerun.evaluate((element) => {
        const { x, y, width, height } = element.getBoundingClientRect();
        const point = { x: x + width / 2, y: y + height / 2 };
        return {
          ...point,
          hit: element.contains(document.elementFromPoint(point.x, point.y)),
        };
      });
    await expect.poll(async () => (await center()).hit).toBe(true);
    const { x, y } = await center();
    await page.mouse.click(x, y);
    await expect(heading).toBeFocused();
    await expect(
      report.getByText(decisionCopy.resultStatus(0, 0)),
    ).toBeVisible();
  });
}

test('accepting a risk during confirmation requires fresh consent for the remaining risks', async ({
  page,
}) => {
  await page.goto(route(ALL_AI_NO_REVIEW));
  await button(page, decisionCopy.run).click();
  const result = page.getByRole('region', { name: decisionCopy.resultHeading });
  const core = result.locator('[data-finding-key="defect:core"]');
  await expect(core).toHaveAttribute('data-finding-state', 'open');
  const openCount = await result.locator('[data-finding-state="open"]').count();
  expect(openCount).toBeGreaterThan(1);
  const ship = button(page, COPY.ship);
  const confirmation = page.locator('[data-release-confirmation="risks"]');
  await ship.click();
  await expect(confirmation).toContainText(decisionCopy.confirm(openCount));
  await expect(button(page, decisionCopy.rerun)).toHaveCount(1);
  await expect(
    confirmation.getByRole('button', { name: decisionCopy.rerun, exact: true }),
  ).toBeVisible();

  await core
    .getByRole('button', { name: decisionCopy.accept, exact: true })
    .click();
  await expect(confirmation).toHaveCount(0);
  await expect(core).toHaveAttribute('data-finding-state', 'accepted');
  await expect(
    core.getByText(decisionCopy.accepted, { exact: true }),
  ).toBeFocused();
  await expect(page).toHaveURL(/#\/day\/5\?/);

  await ship.click();
  await expect(confirmation).toContainText(decisionCopy.confirm(openCount - 1));
  const original = readRun(page);
  await page.goto(
    route({ ...original, accepted: [...original.accepted, 'defect:journey'] }),
  );
  await expect(confirmation).toHaveCount(0);
  await expect(
    result.locator('[data-finding-key="defect:journey"]'),
  ).toHaveAttribute('data-finding-state', 'accepted');
  await page.goBack();
  await expect(
    result.locator('[data-finding-key="defect:journey"]'),
  ).toHaveAttribute('data-finding-state', 'open');
  await expect(confirmation).toHaveCount(0);
  await ship.click();
  await expect(confirmation).toContainText(decisionCopy.confirm(openCount - 1));
  await button(page, decisionCopy.confirmShip).click();
  await expectFinaleOutcome(page, 'risky');
});
