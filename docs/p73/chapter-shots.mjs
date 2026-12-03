// Screenshots of the P7.3 chapters through the #/p73 harness. Run against a
// local production preview:
//   npx vite build && npx vite preview --port 4293 & node docs/p73/chapter-shots.mjs
import { chromium } from '@playwright/test';

const base = process.env.BASE ?? 'http://127.0.0.1:4293';
const out = (name) =>
  new URL(`./chapters/${name}.png`, import.meta.url).pathname.replace(
    /^\/([A-Z]:)/,
    '$1',
  );
const settle = async (page, ms = 400) => {
  await page.waitForTimeout(ms);
  await page.evaluate(() =>
    document.getAnimations().forEach((a) => {
      try {
        a.finish();
      } catch {
        /* ignore */
      }
    }),
  );
  await page.waitForTimeout(250);
};
const press = (page, name) =>
  page.getByRole('button', { name }).first().click();

const browser = await chromium.launch();
for (const [w, h, tag] of [
  [1366, 768, '1366'],
  [375, 812, '375'],
]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  const shot = async (name) => {
    await settle(page);
    await page.screenshot({ path: out(`${tag}-${name}`) });
  };
  await page.goto(`${base}/#/p73`);
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  await page.reload();
  await page.waitForTimeout(5200);
  await shot('00-opening');

  await press(page, 'Начать неделю');
  await shot('01-title');
  await press(page, 'Открыть бриф');
  await page.getByRole('button', { name: /Каркас и публикация/ }).click();
  await shot('01-brief');
  await press(page, 'Перенести все сразу');
  await press(page, /Дальше: идеи/);
  await page.locator('[data-idea="scene3d"]').click();
  await shot('01-ideas');
  await press(page, 'Утвердить план');
  await press(page, 'Показать, как решил я');
  await shot('01-reveal');
  await press(page, 'К второй главе');
  await press(page, 'Собрать команду');
  await shot('02-team');
  await page.getByRole('button', { name: 'Поручить Codex · 3 ч' }).click();
  await shot('02-handoff');
  await press(page, 'Поручить всё AI');
  await press(page, 'Утвердить распределение');
  await press(page, 'Показать, как было у меня');
  await shot('02-reveal');
  await press(page, 'К третьей главе');
  await page.locator('main button').first().click();
  await page.locator('button', { hasText: "navigate('finale')" }).click();
  await press(page, 'К четвёртой главе');
  await page.locator('main button').first().click();
  await shot('04-polish');
  await page
    .getByRole('button', { name: /Мобильная адаптация/ })
    .first()
    .click();
  await shot('04-mobile-wipe');
  for (const name of [
    'Дизайн-система',
    'Моушн',
    'Мобильная адаптация',
    'Доступность',
    'Автотесты',
  ])
    await page
      .getByRole('button', { name: new RegExp(`^${name}: Добавить`) })
      .click();
  await press(page, 'Утвердить отделку');
  await press(page, 'Показать, как было у меня');
  await shot('04-reveal');
  await press(page, 'К пятой главе');
  await page.locator('main button').first().click();
  await press(page, 'Запустить проверку');
  await page
    .getByRole('button', { name: /^Выпустить/ })
    .last()
    .click();
  await press(page, 'Да, выпустить');
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot('05-recap');
  await page.close();
}
await browser.close();
