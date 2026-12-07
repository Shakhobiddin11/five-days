import { expect, test } from '@playwright/test';
import { runHashChange } from '../src/app/router';
import { decodeRunQuery } from '../src/app/runUrl';
import { MANDATORY_FEATURE_IDS } from '../src/content/scenario.ru';
import { OPENING } from '../src/p73/story.ru';

const startLabel = 'Начать неделю';
const projectLabel = 'Сразу к разбору проекта';

test('intro states the brief, explains the modeled week, and identifies the author', async ({
  page,
}) => {
  await page.goto('/#/');

  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'Я предлагаю вам неделю на моём месте.',
  );
  await expect(
    page.getByText('Ответ на открытое тестовое задание MOX Creative Studio', {
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.getByText('Шахобиддин Олимжонов · AI-first Developer', {
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.getByText(OPENING.lead, { exact: true })).toBeVisible();
  await expect(page.getByText(OPENING.honesty, { exact: true })).toBeVisible();
  for (const { title, text } of OPENING.how) {
    const step = page.getByRole('listitem').filter({ hasText: title });
    await expect(step).toContainText(text);
  }
  await expect(
    page.getByRole('region', {
      name: 'Демонстрация: страница собирается сама',
    }),
  ).toBeVisible();
  await expect(
    page.getByText(OPENING.demoCaption, { exact: true }),
  ).toBeVisible();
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

test('intro actions preserve the approved opening layout at target widths', async ({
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
      for (const name of [startLabel, projectLabel]) {
        const action = page.getByRole('button', { name, exact: true });
        if (size.width === 320) {
          // The approved 676dd16 opening puts both buttons just below the
          // first 568px view. Keep the three-line opening and both targets.
          const box = await action.boundingBox();
          expect(box).toBeTruthy();
          expect(
            box!.y + box!.height + (await page.evaluate(() => window.scrollY)),
          ).toBeLessThan(920);
          await action.scrollIntoViewIfNeeded();
        }
        await expect(action).toBeInViewport({ ratio: 1 });
      }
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
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#/');
  await page.getByRole('button', { name: startLabel, exact: true }).click();
  await expect(page).toHaveURL(/#\/day\/1\?/);
  const { state } = decodeRunQuery(
    new URL(page.url()).hash.split('?')[1] ?? '',
  );
  expect(state.kept).toEqual(MANDATORY_FEATURE_IDS);
  const openBrief = page.getByRole('button', {
    name: 'Открыть бриф',
    exact: true,
  });
  await expect(openBrief).toBeVisible();
  await openBrief.click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Бриф: что обязательно' }),
  ).toBeVisible();
  const stackRequirement = page.getByRole('button', {
    name: /Раздел «Стек» о технологиях/,
  });
  await stackRequirement.click();
  await expect(stackRequirement).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-preview-block="stack"]')).toHaveCount(1);
  await stackRequirement.click();
  await expect(stackRequirement).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('[data-preview-block="stack"]')).toHaveCount(0);
  expect(
    decodeRunQuery(new URL(page.url()).hash.split('?')[1] ?? '').state.kept,
  ).toEqual(MANDATORY_FEATURE_IDS);
  await page.reload();
  await expect(openBrief).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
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
  await expect(page.locator('[data-release-cue]')).toHaveCount(0);
  const query = new URL(page.url()).hash.split('?')[1] ?? '';
  expect(decodeRunQuery(query).state.mode).toBe('myWeek');
});
