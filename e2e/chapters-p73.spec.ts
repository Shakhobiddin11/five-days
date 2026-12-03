import { expect, test, type Page } from '@playwright/test';

// P7.3 chapters on the real engine, through the temporary #/p73 harness.

const noHorizontalScroll = async (page: Page) =>
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);

const press = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name }).first().click();

async function openChapter(page: Page, cta: string) {
  await press(page, cta);
}

async function finishChapterOne(page: Page) {
  await press(page, 'Начать неделю');
  await openChapter(page, 'Открыть бриф');
  await press(page, 'Перенести все сразу');
  await press(page, /Дальше: идеи/);
  await press(page, 'Утвердить план');
  await press(page, 'Показать, как решил я');
  await press(page, 'К второй главе');
}

test.beforeEach(async ({ page }) => {
  await page.goto('/#/p73');
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  await page.reload();
});

test('opening: the promise, the start and the recruiter shortcut', async ({
  page,
}) => {
  await expect(
    page.getByRole('heading', { level: 1, name: /неделю на моём месте/ }),
  ).toBeVisible();
  await expect(page.getByText(/30 модельных часов/)).toBeVisible();
  await press(page, 'Сразу к разбору проекта');
  await expect(page).toHaveURL(/#\/workflow$/);
});

test('chapter 1: the brief builds the page and the reveal cites records', async ({
  page,
}) => {
  await press(page, 'Начать неделю');
  await expect(page).toHaveURL(/#\/p73\/play$/);
  await openChapter(page, 'Открыть бриф');
  await page.getByRole('button', { name: /Каркас и публикация/ }).click();
  await expect(page.getByRole('status')).toContainText('Каркас и публикация');
  await expect(page.locator('[data-stage-note]').first()).toBeVisible();
  await press(page, 'Перенести все сразу');
  await press(page, /Дальше: идеи/);
  await page.locator('[data-idea="chat"]').click();
  await expect(page.getByRole('status')).toContainText('+8 ч');
  await press(page, 'Утвердить план');
  await press(page, 'Показать, как решил я');
  await expect(
    page.getByRole('heading', { name: 'Я не взял ни одной из шести идей' }),
  ).toBeFocused();
  await expect(page.getByRole('link', { name: 'D-045' })).toBeVisible();
});

test('chapter 2: handing work to AI moves the card and marks the block', async ({
  page,
}) => {
  await finishChapterOne(page);
  await openChapter(page, 'Собрать команду');
  await expect(page.getByText('Codex', { exact: true }).first()).toBeVisible();
  await page.getByRole('button', { name: 'Поручить Codex · 3 ч' }).click();
  await expect(page.getByRole('status')).toContainText('у Codex: −4 ч');
  await expect(
    page.locator('[data-stage-note="Codex · не проверено"]').first(),
  ).toBeVisible();
  await press(page, 'Утвердить распределение');
  await press(page, 'Показать, как было у меня');
  await expect(page.getByText('черновик, ждёт одобрения')).toBeVisible();
  await expect(
    page.getByRole('link', { name: 's-2026-12-02-07' }).first(),
  ).toBeVisible();
});

test('the whole week reaches the recap without horizontal scroll', async ({
  page,
}) => {
  await finishChapterOne(page);
  await noHorizontalScroll(page);
  await openChapter(page, 'Собрать команду');
  await press(page, 'Поручить всё AI');
  await press(page, 'Утвердить распределение');
  await press(page, 'Показать, как было у меня');
  await press(page, 'К третьей главе');
  await page.locator('main button').first().click();
  await page.locator('button', { hasText: "navigate('finale')" }).click();
  await press(page, 'К четвёртой главе');
  await page.locator('main button').first().click();
  await noHorizontalScroll(page);

  // Chapter 4: one layer at a time, before and after on the same page.
  await page
    .getByRole('button', { name: /Мобильная адаптация/ })
    .first()
    .click();
  await expect(
    page.getByText('Сейчас на экране: Мобильная адаптация'),
  ).toBeVisible();
  const wipe = page.getByRole('slider', { name: 'Граница до и после' });
  await wipe.focus();
  await page.keyboard.press('Home');
  await expect(wipe).toHaveValue('0');
  await page
    .getByRole('button', { name: 'Мобильная адаптация: Добавить · 3 ч' })
    .click();
  await expect(page.getByRole('status')).toContainText('в релизе: −3 ч');
  await press(page, 'Утвердить отделку');
  await press(page, 'Показать, как было у меня');
  await expect(
    page.getByRole('link', { name: 's-2026-12-02-18' }),
  ).toBeVisible();
  await press(page, 'К пятой главе');
  await page.locator('main button').first().click();
  await press(page, 'Запустить проверку');
  await page
    .getByRole('button', { name: /^Выпустить/ })
    .last()
    .click();
  await press(page, 'Да, выпустить');

  await expect(
    page.getByRole('heading', { name: 'Пять гранок вашей недели' }),
  ).toBeVisible();
  await expect(page.getByText('Моя модельная неделя')).toBeVisible();
  await expect(page.getByText('25,5 ч')).toBeVisible();
  await noHorizontalScroll(page);
});
