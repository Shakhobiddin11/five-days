// Same journey, same viewports: my build (4293, #/p73) vs the candidate
// eadef51 (4294, production routes). Every step is best-effort and logged.
import { chromium } from '@playwright/test';

const dir = new URL('.', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
const builds = {
  mine: { base: 'http://127.0.0.1:4293', start: '/#/p73' },
  restore: { base: 'http://127.0.0.1:4294', start: '/#/' },
};
const settle = async (page, ms = 500) => {
  await page.waitForTimeout(ms);
  await page.evaluate(() =>
    document.getAnimations().forEach((a) => {
      try {
        a.finish();
      } catch {}
    }),
  );
  await page.waitForTimeout(200);
};
const log = [];
const browser = await chromium.launch();
for (const [w, h] of [
  [1366, 768],
  [375, 812],
]) {
  for (const [name, b] of Object.entries(builds)) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    const shot = async (tag) => {
      await settle(page);
      await page.screenshot({ path: `${dir}${w}-${tag}-${name}.png` });
      const fold = await page.evaluate(() => {
        const vis = [
          ...document.querySelectorAll('main button, main a.button'),
        ].filter((e) => e.offsetParent);
        const first = vis.find((e) => e.getBoundingClientRect().height > 0);
        const r = first?.getBoundingClientRect();
        const h1 = document.querySelector('h1')?.getBoundingClientRect();
        return {
          firstAction: first?.textContent?.trim().slice(0, 40),
          actionBottom: r && Math.round(r.bottom),
          h1Top: h1 && Math.round(h1.top),
          h1H: h1 && Math.round(h1.height),
          sw: document.documentElement.scrollWidth,
        };
      });
      log.push({ w, name, tag, ...fold });
    };
    const step = async (label, fn) => {
      try {
        await fn();
      } catch (e) {
        log.push({
          w,
          name,
          tag: label,
          error: String(e).split('\n')[0].slice(0, 140),
        });
      }
    };
    const press = (n) =>
      page.getByRole('button', { name: n }).first().click({ timeout: 4000 });
    await page.goto(b.base + b.start);
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
    await page.reload();
    await page.waitForTimeout(5000);
    await shot('0-opening');
    await step('start', () => press(/Начать неделю/));
    await shot('1-title');
    await step('open1', () => press(/Открыть бриф/));
    await shot('1-body');
    await step('brief', async () => {
      await press(/Перенести все сразу/);
      await press(/Дальше: идеи/);
      await page.locator('[data-idea="scene3d"]').click({ timeout: 4000 });
    });
    await shot('1-ideas');
    await step('reveal1', async () => {
      await press(/Утвердить план/);
      await press(/Показать, как решил я/);
    });
    await shot('1-reveal');
    await step('to2', () => press(/К второй главе/));
    await shot('2-title');
    await step('open2', () => press(/Собрать команду/));
    await shot('2-body');
    await step('handoff', () =>
      page
        .getByRole('button', { name: /Поручить Codex · 3 ч/ })
        .click({ timeout: 4000 }),
    );
    await shot('2-handoff');
    await step('reveal2', async () => {
      await press(/Поручить всё AI/);
      await press(/Утвердить распределение/);
      await press(/Показать, как было у меня/);
    });
    await shot('2-reveal');
    await step('to3', () => press(/К третьей главе/));
    await shot('3-title');
    await step('open3', () =>
      page.locator('main button').first().click({ timeout: 4000 }),
    );
    await shot('3-body');
    log.push({
      w,
      name,
      tag: '3-buttons',
      list: await page
        .locator('main button')
        .allTextContents()
        .then((l) => l.map((t) => t.trim().slice(0, 50)).slice(0, 14)),
    });
    await page.close();
  }
}
await browser.close();
console.log(JSON.stringify(log, null, 1));
