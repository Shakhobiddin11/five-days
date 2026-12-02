import { expect, test } from '@playwright/test';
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
  const all = await cards.count();
  expect(all).toBeGreaterThan(0);
  await page.getByLabel('Тип записи').selectOption('ai-error');
  await expect(timeline.getByRole('status')).not.toContainText(
    `${all} из ${all}`,
  );
  const errors = await cards.count();
  expect(errors).toBeGreaterThan(0);
  expect(errors).toBeLessThanOrEqual(all);
  await expect(timeline.getByRole('status')).toContainText(
    `${errors} из ${all}`,
  );
});

for (const width of [320, 375]) {
  test(`AI Workflow and Stack at ${width}px with every card open`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 812 });
    for (const hash of ['#/workflow', '#/stack']) {
      await page.goto(`/${hash}`);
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
