import { expect, test, type Page } from '@playwright/test';
import { withRunQuery } from '../src/app/runUrl';
import { POLISH } from '../src/chapters/story/four.ru';
import { LAYERS } from '../src/content/scenario.ru';
import { ALL_SELF_MIN, BALANCED_CLEAN } from '../src/engine/presets';
import type { RunState } from '../src/engine/types';
import { button, layerToggle } from './productionJourney';

// P7.6 Chapter 4: looking at a layer and adding it to the release are two
// different acts; the bulk action goes through the same engine action.

const day4 = (state: RunState): RunState => ({
  ...state,
  step: 'day4',
  furthest: 'day4',
});
const open = (page: Page, state: RunState) =>
  page.goto('/#/day/4?' + withRunQuery('', day4(state)));
const released = (page: Page) =>
  page.evaluate(() => {
    const hash = decodeURIComponent(window.location.hash);
    return hash;
  });

test('inspecting a layer never changes the release; the toggle does', async ({
  page,
}) => {
  await open(page, { ...BALANCED_CLEAN, layers: [] });
  const total = page.getByText(/^Слоёв в релизе: \d из 5/);
  await expect(total).toContainText('0 из 5');
  const before = await released(page);
  await button(page, /^Доступность(?!:)/).click();
  await expect(page.getByText('Сравнение · Доступность')).toBeVisible();
  await expect(total).toContainText('0 из 5');
  expect(await released(page)).toBe(before);
  await layerToggle(page, 'a11y', 'Добавить').click();
  await expect(total).toContainText('1 из 5');
  await expect(layerToggle(page, 'a11y', 'Убрать')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('add all remaining layers in one step, then undo exactly that step', async ({
  page,
}) => {
  await open(page, { ...BALANCED_CLEAN, layers: ['design'] });
  const total = page.getByText(/^Слоёв в релизе: \d из 5/);
  await expect(total).toContainText('1 из 5');
  const rest = LAYERS.filter((l) => l.id !== 'design');
  const cost = rest.reduce((sum, l) => sum + l.hours, 0);
  const bulk = button(page, POLISH.addAll(rest.length, `${cost} ч`));
  await expect(bulk).toBeVisible();
  await bulk.click();
  await expect(total).toContainText('5 из 5');
  await expect(bulk).toHaveCount(0);
  await expect(
    page.getByRole('status').filter({ hasText: 'Добавлено слоёв: 4' }),
  ).toBeVisible();
  await button(page, POLISH.undoAll).click();
  await expect(total).toContainText('1 из 5');
  await expect(layerToggle(page, 'design', 'Убрать')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('an unaffordable layer says what is missing and stays reachable', async ({
  page,
}) => {
  await open(page, { ...ALL_SELF_MIN, layers: [] });
  await expect(page.getByText(/^Все слои сразу — 14\s*ч/)).toBeVisible();
  await expect(button(page, /^Добавить все слои/)).toHaveCount(0);
  for (const id of ['design', 'motion', 'mobile', 'a11y'] as const)
    await layerToggle(page, id, 'Добавить').click();
  const tests = layerToggle(page, 'tests', 'Добавить');
  await expect(tests).toBeEnabled();
  await expect(page.getByText(/^не хватает \d/)).toBeVisible();
  await tests.click();
  await expect(
    page.getByRole('status').filter({ hasText: 'столько уже не осталось' }),
  ).toBeVisible();
});

test('on phones the comparison opens in the row it explains, under slim pinned hours', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await open(page, { ...BALANCED_CLEAN, layers: [] });
  const panel = page.locator('[data-chapter-product]');
  await page.mouse.wheel(0, 600);
  await expect
    .poll(async () => (await panel.boundingBox())!.height)
    .toBeLessThan(170);
  const motion = page.locator('li', {
    has: page.getByRole('button', { name: /^Моушн(?!:)/ }),
  });
  await button(page, /^Моушн(?!:)/).click();
  const figure = motion.locator('figure[data-mode="wipe"]');
  await expect(figure).toBeVisible();
  await expect(page.locator('figure[data-mode]')).toHaveCount(1);
  await expect(figure).toBeInViewport({ ratio: 0.6 });
  await expect(layerToggle(page, 'motion', 'Добавить')).toBeInViewport();
});
