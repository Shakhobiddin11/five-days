import { expect, test, type Page } from '@playwright/test';
import { decodeRunQuery, withRunQuery } from '../src/app/runUrl';
import { POLISH, PROOF_FOUR } from '../src/chapters/story/four.ru';
import { decisionCopy } from '../src/content/decisionsCopy.ru';
import { BUDGET_HOURS, LAYER_BY_ID } from '../src/content/scenario.ru';
import { ALL_SELF_MIN, BALANCED_CLEAN } from '../src/engine/presets';
import { hoursUsed } from '../src/engine/selectors';
import { LAYER_IDS, type LayerId, type RunState } from '../src/engine/types';
import { button, layerToggle } from './productionJourney';

const day4 = (state: RunState, layers: LayerId[]): RunState => ({
  ...state,
  layers,
  step: 'day4',
  furthest: 'day4',
});

const saved = (state: RunState) => '/#/day/4?' + withRunQuery('', state);
const runAt = (page: Page) =>
  decodeRunQuery(new URL(page.url()).hash.split('?')[1] ?? '').state;
const layerPick = (page: Page, id: LayerId) =>
  button(page, new RegExp(`^${LAYER_BY_ID[id].title}(?!:)`));

test('the 600 px journey header keeps the menu entirely in reach', async ({
  page,
}) => {
  await page.setViewportSize({ width: 600, height: 800 });
  await page.goto(saved(day4(BALANCED_CLEAN, [])));
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const menu = page.getByRole('button', { name: 'Меню', exact: true });
  await expect(menu).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    600,
  );
  await menu.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
});

test.describe('desktop quality controls', () => {
  test.use({
    viewport: { width: 1366, height: 768 },
    isMobile: false,
    hasTouch: false,
    reducedMotion: 'reduce',
  });

  test('the last layer is a real pointer target after scrolling by wheel', async ({
    page,
  }) => {
    await page.goto(saved(day4(BALANCED_CLEAN, [])));
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    const product = page.locator('[data-chapter-product]');
    await expect(product.locator('figure[data-mode]')).toBeVisible();
    await expect(
      product.getByText(POLISH.demoNote, { exact: true }),
    ).toBeVisible();

    const add = layerToggle(page, 'tests', 'Добавить');
    await expect(add).toBeVisible();
    const initial = (await add.boundingBox())!;
    const x = initial.x + initial.width / 2;
    const bottomTarget = 742;
    await page.mouse.move(x, 700);
    await page.mouse.wheel(
      0,
      Math.round(initial.y + initial.height / 2 - bottomTarget),
    );
    await expect
      .poll(async () => {
        const box = (await add.boundingBox())!;
        return Math.abs(box.y + box.height / 2 - bottomTarget);
      })
      .toBeLessThan(3);

    const click = await add.evaluate((element) => {
      const { left, top, width, height } = element.getBoundingClientRect();
      const x = left + width / 2;
      const y = top + height / 2;
      return { x, y, hits: element.contains(document.elementFromPoint(x, y)) };
    });
    expect(click.hits).toBe(true);
    await page.mouse.click(click.x, click.y);
    await expect.poll(() => runAt(page).layers).toEqual(['tests']);
    await expect(layerToggle(page, 'tests', 'Убрать')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(
      page.getByRole('heading', { name: PROOF_FOUR.title, exact: true }),
    ).toHaveCount(0);
  });
});

test.describe('phone quality controls', () => {
  test.use({
    viewport: { width: 375, height: 812 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  });

  test('touch comparison precedes the layer decision and remains available in the proof', async ({
    page,
  }) => {
    const plan = day4(BALANCED_CLEAN, []);
    await page.goto(saved(plan));
    const product = page.locator('[data-chapter-product]');
    const budget = product.locator('figcaption strong');
    const total = (spent: number) =>
      `${decisionCopy.hours(spent)} из ${decisionCopy.hours(BUDGET_HOURS)}`;
    await expect(budget).toHaveText(total(hoursUsed(plan)));

    const design = layerPick(page, 'design');
    const mobile = layerPick(page, 'mobile');
    await mobile.tap();
    await expect(mobile).toHaveAttribute('aria-pressed', 'true');
    await design.tap();
    await expect(design).toHaveAttribute('aria-pressed', 'true');
    await expect(mobile).toHaveAttribute('aria-pressed', 'false');

    const row = page.getByRole('listitem').filter({ has: design });
    const comparison = row.locator('figure[data-mode="side"]');
    const device = row.getByRole('group', { name: 'Устройство' });
    const phone = device.getByRole('button', { name: 'Телефон', exact: true });
    const desktop = device.getByRole('button', {
      name: 'Компьютер',
      exact: true,
    });
    await expect(comparison).toBeVisible();
    await expect(product.locator('figure[data-mode]')).toHaveCount(0);
    await design.focus();
    await page.keyboard.press('Tab');
    await expect(phone).toBeFocused();
    await desktop.tap();
    await expect(desktop).toHaveAttribute('aria-pressed', 'true');

    const sides = comparison.getByRole('group', { name: POLISH.switch });
    const after = sides.getByRole('button', {
      name: new RegExp(`^${POLISH.after}`),
    });
    await after.tap();
    await expect(after).toHaveAttribute('aria-pressed', 'true');
    await expect(
      comparison.locator('[data-side="after"] [data-preview-frame="desktop"]'),
    ).toBeVisible();
    await expect(comparison).toHaveAttribute('data-current', 'before');
    await expect(budget).toHaveText(total(hoursUsed(plan)));

    const add = layerToggle(page, 'design', 'Добавить');
    await after.focus();
    await page.keyboard.press('Tab');
    await expect(add).toBeFocused();
    await add.tap();
    await expect(comparison).toHaveAttribute('data-current', 'after');
    await expect(budget).toHaveText(
      total(hoursUsed(plan) + LAYER_BY_ID.design.hours),
    );
    await expect.poll(() => runAt(page).layers).toEqual(['design']);

    await button(page, POLISH.confirm).tap();
    const proof = page.getByRole('heading', {
      name: PROOF_FOUR.title,
      exact: true,
    });
    await expect(proof).toBeFocused();
    const proofComparison = page.locator('figure[data-mode="side"]');
    await expect(proofComparison).toBeVisible();
    await expect(proofComparison).toHaveAttribute('data-current', 'after');
    const before = proofComparison
      .getByRole('group', { name: POLISH.switch })
      .getByRole('button', { name: new RegExp(`^${POLISH.before}`) });
    await before.tap();
    await expect(before).toHaveAttribute('aria-pressed', 'true');
    await expect(proofComparison).toHaveAttribute('data-current', 'after');
  });
});

test('keyboard Undo restores the originating layers and cannot follow a later saved plan', async ({
  page,
}) => {
  const a = day4(BALANCED_CLEAN, ['design']);
  const b = day4(ALL_SELF_MIN, ['mobile']);
  await page.goto(saved(a));
  const bulk = button(page, /^Добавить (?:все слои|остальные)/);
  const undo = button(page, /^(?:Отменить|Убрать добавленные слои)/);
  await bulk.focus();
  await page.keyboard.press('Enter');
  await expect(undo).toBeFocused();
  await expect.poll(() => runAt(page).layers).toEqual([...LAYER_IDS]);

  await page.keyboard.press('Space');
  await expect(bulk).toBeFocused();
  await expect.poll(() => runAt(page).layers).toEqual(a.layers);

  await page.keyboard.press('Enter');
  await expect(undo).toBeFocused();
  await expect.poll(() => runAt(page).layers).toEqual([...LAYER_IDS]);
  const updatedA = page.url();

  await page.goto(saved(b));
  await expect.poll(() => runAt(page).layers).toEqual(b.layers);
  await expect(undo).toHaveCount(0);

  await page.goBack();
  await expect(page).toHaveURL(updatedA);
  await expect.poll(() => runAt(page).layers).toEqual([...LAYER_IDS]);
  await expect(undo).toHaveCount(0);
});

test('resizing keeps the comparison position and focused control', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(saved(day4(BALANCED_CLEAN, [])));
  await layerPick(page, 'motion').click();
  const slider = page.getByRole('slider', { name: POLISH.wipe });
  await slider.focus();
  await page.keyboard.press('ArrowRight');
  await expect(slider).toHaveValue('55');
  await expect(slider).toBeFocused();

  await page.setViewportSize({ width: 820, height: 812 });
  await expect(
    page.locator('[data-chapter-product]').getByRole('slider'),
  ).toHaveValue('55');
  await expect(slider).toBeFocused();

  await page.setViewportSize({ width: 375, height: 812 });
  const row = page
    .getByRole('listitem')
    .filter({ has: layerPick(page, 'motion') });
  await expect(row.getByRole('slider')).toHaveValue('55');
  await expect(slider).toBeFocused();
});
