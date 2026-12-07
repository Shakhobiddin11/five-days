import { expect, test, type Page } from '@playwright/test';
import { withRunQuery } from '../src/app/runUrl';
import { POLISH, PROOF_DEMO } from '../src/chapters/story/four.ru';
import { BALANCED_CLEAN } from '../src/engine/presets';
import type { RunState } from '../src/engine/types';
import { button, layerToggle } from './productionJourney';

// P7.7 Chapter 4: each layer shows what it changes. Design, mobile and
// accessibility numbers are measured from the previews; motion and tests
// are demonstrations, and the tests one is labelled a simulation.

const open = (page: Page, state: RunState) =>
  page.goto(
    '/#/day/4?' +
      withRunQuery('', { ...state, step: 'day4', furthest: 'day4' }),
  );
const pick = (page: Page, title: string) =>
  button(page, new RegExp(`^${title}(?!:)`)).click();
const proof = (page: Page) =>
  page.getByRole('region', { name: PROOF_DEMO.label });

test.beforeEach(async ({ page }) => {
  await open(page, { ...BALANCED_CLEAN, layers: [] });
});

test('design: the type roles are measured from both previews', async ({
  page,
}) => {
  const table = proof(page).getByRole('table');
  await expect(table.getByRole('row', { name: /^Надзаголовок/ })).toContainText(
    'моно · 12 px',
  );
  await expect(table).toContainText('Georgia');
  await expect(proof(page)).toContainText(PROOF_DEMO.design.system);
});

test('mobile: the unadapted page is measured wider than the phone', async ({
  page,
}) => {
  await pick(page, 'Мобильная адаптация');
  await expect(proof(page)).toContainText('уходят за правый край');
});

test('accessibility: contrast is computed and focus can be shown', async ({
  page,
}) => {
  await pick(page, 'Доступность');
  const region = proof(page);
  await expect(region).toContainText('ниже нормы 4,5 : 1');
  await expect(region).toContainText('читается');
  await expect(
    region.getByRole('button', { name: PROOF_DEMO.a11y.sample }),
  ).toHaveCount(0);
  const show = region.getByRole('button', { name: PROOF_DEMO.a11y.showFocus });
  await show.focus();
  await page.keyboard.press('Enter');
  const hide = region.getByRole('button', { name: PROOF_DEMO.a11y.hideFocus });
  await expect(hide).toHaveAttribute('aria-pressed', 'true');
  await expect(hide).toBeFocused();
  await expect(hide).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Space');
  await expect(show).toHaveAttribute('aria-pressed', 'false');
  await expect(show).toBeFocused();
});

test('motion: the same change appears in both lists', async ({ page }) => {
  await pick(page, 'Моушн');
  const region = proof(page);
  await region.getByRole('button', { name: PROOF_DEMO.motion.run }).click();
  await expect(region.getByText('Задача 3')).toHaveCount(2);
});

test('tests: a labelled simulation stops the broken scenario before release', async ({
  page,
}) => {
  await pick(page, 'Автотесты');
  const region = proof(page);
  await expect(region.getByText(PROOF_DEMO.tests.sim)).toBeVisible();
  await region.getByRole('button', { name: PROOF_DEMO.tests.run }).click();
  await expect(region.getByRole('status')).toHaveText(PROOF_DEMO.tests.caught);
  await expect(region).toContainText(PROOF_DEMO.tests.none);
});

test('tests: simulated marks do not overlap neighboring scenarios', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 375, height: 812 });
  await pick(page, 'Автотесты');
  const region = proof(page);
  await region.getByRole('button', { name: PROOF_DEMO.tests.run }).click();
  await expect(region.getByRole('status')).toHaveText(PROOF_DEMO.tests.caught);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));

  const scenarios = region.locator('li[data-status]');
  for (const width of [375, 390, 320, 1366]) {
    await test.step(`scenario and status mark geometry at ${width}px`, async () => {
      await page.setViewportSize({ width, height: 812 });
      await expect(scenarios).toHaveCount(6);
      const overlaps = await scenarios.evaluateAll((rows) =>
        rows
          .filter((row) => {
            const [label, mark] = Array.from(row.children);
            const rowBox = row.getBoundingClientRect();
            const labelBox = label!.getBoundingClientRect();
            const markBox = mark!.getBoundingClientRect();
            // A mark may sit beside a label or wrap onto its own line.
            return (
              markBox.right > rowBox.right + 1 ||
              (markBox.left < labelBox.right && markBox.top < labelBox.bottom)
            );
          })
          .map((row) => row.textContent),
      );
      expect(overlaps).toEqual([]);
    });
  }
});

test('after a decision the row offers the next layer to compare', async ({
  page,
}) => {
  await layerToggle(page, 'design', 'Добавить').click();
  const next = button(page, POLISH.next('Моушн'));
  await expect(next).toBeVisible();
  await next.click();
  await expect(page.getByText('Сравнение · Моушн')).toBeVisible();
});

test('keyboard «Дальше» keeps the focused row clear of the pinned hours', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await layerToggle(page, 'design', 'Добавить').click();
  const next = button(page, POLISH.next('Моушн'));
  await next.focus();
  await page.keyboard.press('Enter');
  const motion = button(page, /^Моушн(?!:)/);
  await expect(motion).toBeFocused();
  await expect
    .poll(() =>
      motion.evaluate((element) => {
        const box = element.getBoundingClientRect();
        return element.contains(
          document.elementFromPoint(
            box.x + box.width / 2,
            box.y + Math.min(box.height / 2, 20),
          ),
        );
      }),
    )
    .toBe(true);
});

test('a different saved plan starts its own comparison history', async ({
  page,
}) => {
  await pick(page, 'Моушн');
  await pick(page, 'Мобильная адаптация');
  const other = { ...BALANCED_CLEAN, layers: ['a11y'] as RunState['layers'] };
  await page.evaluate(
    (hash) => {
      window.location.hash = hash;
    },
    '#/day/4?' + withRunQuery('', { ...other, step: 'day4', furthest: 'day4' }),
  );
  await page.goBack();
  await expect(page.getByText('Сравнение · Дизайн-система')).toBeVisible();
  await layerToggle(page, 'design', 'Добавить').click();
  await expect(button(page, POLISH.next('Моушн'))).toBeVisible();
});

test('the proof is measured again after the comparison moves or changes device', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await pick(page, 'Доступность');
  await expect(proof(page)).toContainText('ниже нормы 4,5 : 1');
  await page
    .getByRole('group', { name: 'Устройство' })
    .getByRole('button', { name: 'Компьютер' })
    .click();
  await expect(proof(page)).toContainText('ниже нормы 4,5 : 1');
  await page.setViewportSize({ width: 375, height: 667 });
  await expect(proof(page)).toContainText('ниже нормы 4,5 : 1');
  await pick(page, 'Мобильная адаптация');
  await expect(proof(page)).toContainText('уходят за правый край');
});
