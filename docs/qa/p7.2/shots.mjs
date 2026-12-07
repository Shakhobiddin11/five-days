// Screenshots for the P7.2 report. Run against a local production preview:
//   npx vite preview --port 4292 && node docs/qa/p7.2/shots.mjs
import { chromium } from '@playwright/test';

const base = process.env.BASE ?? 'http://127.0.0.1:4292';
const out = new URL('./', import.meta.url);
const shots = [
  ['workflow-1366-first-screen', '#/workflow', 1366, 768, null],
  ['workflow-1366-owner', '#/workflow', 1366, 768, 'my-changes'],
  ['workflow-1366-retrospective', '#/workflow', 1366, 768, 'retro'],
  ['workflow-375-first-screen', '#/workflow', 375, 812, null],
  ['stack-1366-first-screen', '#/stack', 1366, 768, null],
  ['stack-1366-hosting', '#/stack', 1366, 768, 'stack-hosting'],
  ['stack-375-first-screen', '#/stack', 375, 812, null],
];

const browser = await chromium.launch();
for (const [name, hash, width, height, target] of shots) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(`${base}/${hash}`);
  await page.evaluate(() => document.fonts.ready);
  if (target === 'retro') {
    await page.getByRole('button', { name: /Показать все/ }).click();
    const card = page
      .locator('details')
      .filter({ has: page.locator('summary', { hasText: 's-2026-12-02-63' }) })
      .first();
    await card.locator('summary').click();
    await card.evaluate((el) => el.scrollIntoView({ block: 'start' }));
    await page.mouse.wheel(0, -120);
  } else if (target) {
    await page
      .locator(`#${target}`)
      .evaluate((el) => el.scrollIntoView({ block: 'start' }));
    await page.mouse.wheel(0, -100);
  }
  await page.waitForTimeout(300);
  await page.screenshot({
    path: new URL(`${name}.png`, out).pathname.slice(1),
  });
  await page.close();
}
await browser.close();
