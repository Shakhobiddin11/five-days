import { expect, test } from '@playwright/test';
import { runHashChange } from '../src/app/router';
import { decodeRunQuery } from '../src/app/runUrl';
import { MANDATORY_FEATURE_IDS } from '../src/content/scenario.ru';

const startLabel = 'Пройти симуляцию';
const projectLabel = 'Сразу к разбору проекта';

test('intro states the brief, explains the modeled week, and identifies the author', async ({
  page,
}) => {
  await page.goto('/#/');

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Соберите релиз за пять дней',
  );
  await expect(
    page.getByText('Открытое тестовое задание MOX', { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText('Шахобиддин Олимжонов', { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText('AI-first Developer', { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText('30 модельных часов', { exact: true }),
  ).toBeVisible();
  const roadmap = page.getByRole('list', { name: 'Пять шагов до релиза' });
  await expect(roadmap.getByRole('listitem')).toHaveCount(5);
  await expect(page.getByText('Здесь появится ваш продукт')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Почта' })).toHaveAttribute(
    'href',
    'mailto:shakhobiddinolimjonov@gmail.com',
  );
  await expect(page.getByRole('link', { name: 'Telegram' })).toHaveAttribute(
    'href',
    'https://t.me/murasaki1611',
  );
  await expect(page.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
    'href',
    'https://github.com/Shakhobiddin11',
  );
});

test('intro actions fit above the fold at target widths', async ({
  page,
}, testInfo) => {
  const sizes =
    testInfo.project.name === 'mobile-chromium'
      ? [
          { width: 320, height: 568 },
          { width: 375, height: 812 },
        ]
      : [
          { width: 768, height: 1024 },
          { width: 1024, height: 768 },
          { width: 1280, height: 720 },
          { width: 1366, height: 768 },
          { width: 1440, height: 900 },
          { width: 1920, height: 1080 },
        ];
  await page.goto('/#/');
  await page.evaluate(() => document.fonts.ready);

  for (const size of sizes) {
    await test.step(`${size.width} × ${size.height}`, async () => {
      await page.setViewportSize(size);
      await expect(
        page.getByRole('button', { name: startLabel }),
      ).toBeInViewport({ ratio: 1 });
      await expect(
        page.getByRole('button', { name: projectLabel }),
      ).toBeInViewport({ ratio: 1 });
      const { scrollWidth, clientWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(scrollWidth).toBe(clientWidth);
    });
  }
});

test('the simulation entry opens Day 1 with the required scope only', async ({
  page,
}) => {
  await page.goto('/#/');
  await page.getByRole('button', { name: startLabel }).click();
  await expect(page).toHaveURL(/#\/day\/1\?/);
  const { state } = decodeRunQuery(
    new URL(page.url()).hash.split('?')[1] ?? '',
  );
  expect(state.kept).toEqual(MANDATORY_FEATURE_IDS);
});

test('the recruiter shortcut opens the project finale without a release transition', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript((runChangeEvent) => {
    const record = (hash: string) => {
      if (hash.startsWith('#/release')) {
        document.documentElement.dataset.visitedRelease = 'true';
      }
    };
    window.addEventListener(runChangeEvent, () => record(location.hash));
    window.addEventListener('hashchange', (event) => {
      record(new URL(event.newURL).hash);
    });
  }, runHashChange);

  await page.goto('/#/');
  await page.getByRole('button', { name: projectLabel }).click();
  await expect(page).toHaveURL(/#\/finale\?/);
  await expect(
    page.getByText('Причины работать со мной', { exact: true }),
  ).toBeVisible();
  await expect(page.locator('html')).not.toHaveAttribute(
    'data-visited-release',
    'true',
  );
  const query = new URL(page.url()).hash.split('?')[1] ?? '';
  expect(decodeRunQuery(query).state.mode).toBe('myWeek');
});
