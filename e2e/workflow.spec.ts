import { expect, test } from '@playwright/test';
import { COPY } from '../src/content/copy.ru';
import { ANCHORS } from '../src/workflow/copy.ru';

test('AI Workflow: ten anchored items, jump without leaving the route', async ({
  page,
}) => {
  await page.goto('/#/workflow');
  for (const { id } of ANCHORS)
    await expect(page.locator(`h2#${id}`)).toHaveCount(1);
  await page
    .getByRole('navigation')
    .getByRole('button', { name: /Токены/ })
    .click();
  await expect(page.locator('h2#tokens')).toBeFocused();
  await expect(page.locator('h2#tokens')).toBeInViewport();
  expect(new URL(page.url()).hash).toBe('#/workflow');
});

test('AI Workflow: timeline filters narrow the session list', async ({
  page,
}) => {
  await page.goto('/#/workflow');
  const timeline = page.locator('section:has(> h2#tasks)');
  const cards = timeline.locator('ol > li');
  const status = timeline.getByRole('status');
  // The first sessions are shown; the total is in the status line.
  const total = Number(/из (\d+)/.exec((await status.textContent()) ?? '')![1]);
  expect(total).toBeGreaterThan(8);
  await expect(cards).toHaveCount(8);
  await timeline.getByRole('button', { name: /Показать все/ }).click();
  await expect(cards).toHaveCount(total);
  await expect(cards.nth(8).locator('summary')).toBeFocused();
  await page.getByLabel('Тип записи').selectOption('ai-error');
  await expect(status).not.toContainText(`${total} из ${total}`);
  const errors = await cards.count();
  expect(errors).toBeGreaterThan(0);
  expect(errors).toBeLessThan(total);
  await expect(status).toContainText(`${errors} из ${total}`);
});

test('AI Workflow: the one-minute overview comes first and is real', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/#/workflow');
  const overview = page.locator('section[aria-labelledby="overview"]');
  await expect(overview.getByRole('heading', { level: 4 })).toHaveCount(
    4 + 3, // four roles, three recorded stories
  );
  for (const story of await overview.locator('article').all())
    await expect(story.locator('footer')).toContainText('РЕАЛЬНО');
  const top = async (selector: string) =>
    (await page.locator(selector).boundingBox())!.y;
  expect(await top('section[aria-labelledby="overview"]')).toBeLessThan(
    await top('h2#tools'),
  );
  // P7.2: the overview and the start of the roles are on the first screen.
  await expect(page.locator('h2#overview')).toBeInViewport();
  expect(
    await top('section[aria-labelledby="overview"] h3:first-of-type'),
  ).toBeLessThan(768);
});

for (const width of [320, 375, 768, 1280, 1920]) {
  test(`Stack at ${width}px: no description is squeezed into a narrow column`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/#/stack');
    await page.evaluate(() => document.fonts.ready);
    const narrow = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>('main li p'))
        .filter((p) => p.getClientRects().length > 0)
        .map((p) => ({
          text: p.textContent?.slice(0, 30),
          w: p.getBoundingClientRect().width,
        }))
        .filter(({ w }) => w < 200),
    );
    expect(narrow).toEqual([]);
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth,
    );
    expect(overflow).toBe(false);
  });
}

for (const width of [320, 375]) {
  test(`AI Workflow and Stack at ${width}px with every card open`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 812 });
    for (const hash of ['#/workflow', '#/stack']) {
      await page.goto(`/${hash}`);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        hash === '#/workflow' ? COPY.workflowTitle : COPY.stack,
      );
      await page.evaluate(async () => {
        await document.fonts.ready;
        document.querySelectorAll('details').forEach((d) => (d.open = true));
      });
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <=
            document.documentElement.clientWidth,
        ),
        hash,
      ).toBe(true);
      const small = await page.evaluate(() =>
        Array.from(
          document.querySelectorAll<HTMLElement>(
            'main a, main button, main select, main summary',
          ),
        )
          .filter((el) => el.getClientRects().length > 0)
          .map((el) => {
            const box = el.getBoundingClientRect();
            return {
              text: el.textContent?.slice(0, 40),
              w: box.width,
              h: box.height,
            };
          })
          .filter(({ w, h }) => w < 44 || h < 44),
      );
      expect(small, hash).toEqual([]);
    }
  });
}
