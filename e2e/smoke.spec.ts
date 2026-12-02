import { expect, test, type Page } from '@playwright/test';
import { COPY } from '../src/content/copy.ru';

test('Intro → five days → Finale; browser back works', async ({ page }) => {
  await page.goto('/#/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    COPY.headline,
  );
  await page.getByRole('button', { name: COPY.start, exact: true }).click();
  for (let day = 1; day <= 5; day++) {
    await expect(page).toHaveURL(new RegExp(`#/day/${day}$`));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      COPY.dayTitles[day - 1]!,
    );
    if (day === 2) {
      await page.goBack();
      await expect(page).toHaveURL(/#\/day\/1$/);
      await page.goForward();
      await expect(page).toHaveURL(/#\/day\/2$/);
    }
    await page
      .getByRole('button', {
        name: day === 5 ? COPY.ship : COPY.next,
        exact: true,
      })
      .click();
  }
  await expect(page).toHaveURL(/#\/finale$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    COPY.release,
  );
});

test('skip path lands on Finale', async ({ page }) => {
  await page.goto('/#/');
  await page.getByRole('button', { name: COPY.watch, exact: true }).click();
  await expect(page).toHaveURL(/#\/finale$/);
});

for (const [label, query] of [
  ['without a run query', ''],
  ['with a run query', '?run=v1.A%2Fb+%25%zz&x=%2f&x=a%20b'],
]) {
  test(`Back after release ${label}`, async ({ page }) => {
    const day = `#/day/5${query}`;
    const finale = `#/finale${query}`;
    const heading = page.getByRole('heading', { level: 1 });
    await page.goto(`/${day}`);
    await page.getByRole('button', { name: COPY.ship, exact: true }).click();
    await expect(page).toHaveURL((url) => url.hash === finale);
    await expect(heading).toHaveText(COPY.release);

    await page.goBack();
    await expect(page).toHaveURL((url) => url.hash === day);
    await expect(heading).toHaveText(COPY.dayTitles[4]);

    await page.goForward();
    await expect(page).toHaveURL((url) => url.hash === finale);
    await expect(heading).toHaveText(COPY.release);
  });
}

test('menu opens by keyboard, traps focus, closes with Escape and returns focus', async ({
  page,
}) => {
  await page.goto('/#/day/1');
  const trigger = page.getByRole('button', { name: COPY.menu, exact: true });
  await trigger.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(
    dialog.getByRole('button', { name: COPY.closeMenu }),
  ).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(
    dialog.getByRole('link', { name: COPY.worklog, exact: true }),
  ).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(
    dialog.getByRole('button', { name: COPY.closeMenu }),
  ).toBeFocused();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe(
    'hidden',
  );
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe('');
});

const routes = [
  '#/',
  '#/day/1',
  '#/day/2',
  '#/day/3',
  '#/day/4',
  '#/day/5',
  '#/release',
  '#/finale',
  '#/workflow',
  '#/stack',
];
async function checkTargets(page: Page) {
  const controls = page.locator('button:visible, a:visible');
  for (const control of await controls.all()) {
    const box = await control.boundingBox();
    expect(box, (await control.textContent()) ?? 'control').not.toBeNull();
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(box!.height).toBeGreaterThanOrEqual(44);
  }
}
for (const width of [320, 375]) {
  test(`all routes at ${width}px have no horizontal scroll and 44px controls`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 812 });
    for (const hash of routes) {
      await page.goto(`/${hash}`);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <=
            document.documentElement.clientWidth,
        ),
        hash,
      ).toBe(true);
      await checkTargets(page);
      await page.getByRole('button', { name: COPY.menu, exact: true }).click();
      await checkTargets(page);
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <=
            document.documentElement.clientWidth,
        ),
        `${hash} menu`,
      ).toBe(true);
      await page.keyboard.press('Escape');
    }
  });
}

test('raw run query survives navigation, menu, reload and release; unknown routes fall back', async ({
  page,
}) => {
  const query = 'run=v1.A%2Fb+%25%zz&x=%2f&x=a%20b';
  await page.goto(`/#/day/2?${query}`);
  await page.getByRole('button', { name: COPY.next, exact: true }).click();
  expect(await page.evaluate(() => location.hash)).toBe(`#/day/3?${query}`);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    COPY.dayTitles[2]!,
  );
  await page.getByRole('button', { name: COPY.menu, exact: true }).click();
  await page.getByRole('link', { name: COPY.workflow, exact: true }).click();
  expect(await page.evaluate(() => location.hash)).toBe(`#/workflow?${query}`);
  await page.getByRole('button', { name: COPY.menu, exact: true }).click();
  await page.getByRole('link', { name: COPY.journey, exact: true }).click();
  await expect(page).toHaveURL(/#\/day\/3\?/);
  await page.goto(`/#/release?${query}`);
  await expect(page).toHaveURL(/#\/finale\?/);
  expect(await page.evaluate(() => location.hash)).toBe(`#/finale?${query}`);
  await page.goto('/#/day/99');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    COPY.headline,
  );
});

test('built app honors deployment CSP and uses only same-origin requests', async ({
  page,
  baseURL,
}) => {
  const errors: string[] = [];
  const requests: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('request', (request) => requests.push(request.url()));
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (event) => {
      console.error(`CSP violation: ${event.violatedDirective}`);
    });
  });
  const response = await page.goto('/#/');
  expect(response?.headers()['content-security-policy']).toContain(
    "script-src 'self'",
  );
  expect(response?.headers()['content-security-policy']).toContain(
    "style-src 'self';",
  );
  expect(response?.headers()['x-content-type-options']).toBe('nosniff');
  expect(response?.headers()['referrer-policy']).toBe(
    'strict-origin-when-cross-origin',
  );
  expect(response?.headers()['permissions-policy']).toBe(
    'camera=(), microphone=(), geolocation=()',
  );
  await page.evaluate(() => document.fonts.ready);
  await page.getByRole('button', { name: COPY.menu, exact: true }).click();
  await page.getByRole('link', { name: COPY.stack, exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(COPY.stack);
  expect(
    requests.every((url) => new URL(url).origin === new URL(baseURL!).origin),
  ).toBe(true);
  expect(errors).toEqual([]);
});
