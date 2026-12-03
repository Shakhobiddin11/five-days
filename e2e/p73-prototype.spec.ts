import { expect, test, type Page } from '@playwright/test';

// P7.3 prototype: opening and Chapter 1 «Обещание» at #/p73.

const noHorizontalScroll = async (page: Page) =>
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);

test.beforeEach(async ({ page }) => {
  await page.goto('/#/p73');
  await page.evaluate(() => localStorage.clear());
});

test('opening: the promise and the start are on the first screen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.reload();
  await expect(
    page.getByRole('heading', { level: 1, name: /неделю на моём месте/ }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Начать неделю' }),
  ).toBeInViewport();
  await page.getByRole('button', { name: 'Сразу к разбору проекта' }).click();
  await expect(page).toHaveURL(/#\/workflow$/);
});

test('Chapter 1: brief, ideas, reveal and hand-off to Day 2', async ({
  page,
}) => {
  await page.getByRole('button', { name: 'Начать неделю' }).click();
  await expect(page).toHaveURL(/#\/p73\/1$/);
  await page.getByRole('button', { name: 'Открыть бриф' }).click();

  const ruler = page.locator('figure').filter({ hasText: 'Часы недели' });
  await expect(ruler).toContainText('0 ч вручную');
  const first = page.getByRole('button', { name: /публичной ссылке/ });
  await first.click();
  await expect(first).toHaveAttribute('aria-pressed', 'true');
  await expect(ruler).toContainText('3 ч вручную');
  await expect(
    page.locator('[data-stage-scroll] [data-preview-block="header"]'),
  ).toHaveCount(1);
  await noHorizontalScroll(page);

  await page.getByRole('button', { name: 'Добавить все сразу' }).click();
  await expect(page.getByRole('status')).toContainText('Обязательное — 18 ч');
  await page
    .getByRole('button', { name: /что сделает сайт эффектнее/ })
    .click();

  const chat = page.getByRole('button', { name: /AI-чат с посетителем/ });
  const scene = page.getByRole('button', { name: /3D-сцена/ });
  await chat.click();
  await scene.click();
  await expect(chat).toHaveAttribute('aria-pressed', 'true');
  await expect(ruler).toContainText('32 ч вручную');
  await expect(ruler).toContainText('не помещается 2 ч');
  await expect(
    page.locator('[data-stage-scroll] [data-preview-block="chat"]'),
  ).toHaveCount(1);
  await noHorizontalScroll(page);

  await page.getByRole('button', { name: 'Утвердить план' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Конец первой главы' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Показать, как решил я' }).click();
  const mine = page.getByRole('heading', {
    name: 'Я не взял ни одной из шести идей',
  });
  await expect(mine).toBeFocused();
  await expect(page.locator('[data-provenance="real"]').first()).toBeVisible();
  await expect(page.getByText('Вы взяли 2 идеи.')).toBeVisible();

  // The author's page has no optional blocks.
  await page.getByRole('button', { name: 'Моя', exact: true }).click();
  await expect(
    page.locator('[data-stage-scroll] [data-preview-block="chat"]'),
  ).toHaveCount(0);
  await noHorizontalScroll(page);

  await page.getByRole('link', { name: /Продолжить в текущей версии/ }).click();
  await expect(page).toHaveURL(/#\/day\/2\?run=v1\./);
  await expect(
    page.getByRole('heading', { level: 1, name: /День 2/ }),
  ).toBeVisible();
  await expect(page.getByText('AI-чат с посетителем').first()).toBeVisible();
});

test('a returning visitor skips the chapter title card', async ({ page }) => {
  await page.getByRole('button', { name: 'Начать неделю' }).click();
  await page.getByRole('button', { name: 'Открыть бриф' }).click();
  await page.goto('/#/p73');
  await expect(
    page.getByRole('button', { name: 'Продолжить с первой главы' }),
  ).toBeVisible();
  await page.goto('/#/p73/1');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Бриф: что обязательно' }),
  ).toBeVisible();
});

test('reduced motion shows everything at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  const promise = page.getByText('Я предлагаю вам неделю на моём месте.');
  await expect(promise).toHaveCSS('opacity', '1');
  // The demo page is assembled immediately: no timed build-up.
  await expect(
    page.locator('[data-stage-scroll] [data-preview-block="share"]'),
  ).toHaveCount(1);
});

for (const width of [320, 375]) {
  test(`no horizontal scroll at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await page.reload();
    await noHorizontalScroll(page);
    await page.getByRole('button', { name: 'Начать неделю' }).click();
    await noHorizontalScroll(page);
    await page.getByRole('button', { name: 'Открыть бриф' }).click();
    await page.getByRole('button', { name: 'Добавить все сразу' }).click();
    await noHorizontalScroll(page);
  });
}
