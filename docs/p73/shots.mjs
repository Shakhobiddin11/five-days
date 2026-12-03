// Screenshots of the P7.3 prototype. Run against a local production preview:
//   npx vite preview --port 4293 & node docs/p73/shots.mjs
import { chromium } from '@playwright/test';

const base = process.env.BASE ?? 'http://127.0.0.1:4293';
const out = (name) =>
  new URL(`./${name}.png`, import.meta.url).pathname.replace(
    /^\/([A-Z]:)/,
    '$1',
  );
const finish = (page) =>
  page.evaluate(() =>
    document.getAnimations().forEach((a) => {
      try {
        a.finish();
      } catch {
        /* ignore */
      }
    }),
  );
const click = (page, name) => page.getByRole('button', { name }).click();

const browser = await chromium.launch();
for (const [w, h, tag] of [
  [1366, 768, '1366'],
  [375, 812, '375'],
]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.goto(`${base}/#/p73`);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForTimeout(5200);
  await finish(page);
  await page.screenshot({ path: out(`${tag}-1-opening`) });

  await click(page, 'Начать неделю');
  await page.waitForTimeout(300);
  await finish(page);
  await page.screenshot({ path: out(`${tag}-2-title`) });

  await click(page, 'Открыть бриф');
  await click(page, /публичной ссылке/);
  await click(page, /меняют результат/);
  await page.waitForTimeout(900);
  await finish(page);
  await page.screenshot({ path: out(`${tag}-3-brief`) });

  await click(page, 'Добавить все сразу');
  await click(page, /эффектнее/);
  await click(page, /AI-чат/);
  await click(page, /3D-сцена/);
  await page.waitForTimeout(900);
  await finish(page);
  await page.screenshot({ path: out(`${tag}-4-ideas`) });

  await click(page, 'Утвердить план');
  await click(page, 'Показать, как решил я');
  await page.waitForTimeout(400);
  await finish(page);
  await page.screenshot({ path: out(`${tag}-5-reveal`), fullPage: true });
  await page.close();
}
await browser.close();
