import { expect, test, type Page } from '@playwright/test';
import { withRunQuery } from '../src/app/runUrl';
import { COPY } from '../src/content/copy.ru';
import { decisionCopy } from '../src/content/decisionsCopy.ru';
import {
  ALL_AI_NO_REVIEW,
  ALL_SELF_MIN,
  BALANCED_CLEAN,
} from '../src/engine/presets';
import { reducer } from '../src/engine/reducer';
import { STEP_IDS, type RunState } from '../src/engine/types';

const saved = (path: string, state: RunState, query = '') =>
  '#' + path + '?' + withRunQuery(query, state);
const opaqueQuery = 'x=%2f&x=a%20b&debug=%25%zz';
const cleanRelease = reducer(BALANCED_CLEAN, { type: 'RELEASE' });

const nextButton = (page: Page) =>
  page.getByRole('button', { name: COPY.next, exact: true });

test('Intro → five days → Finale with choice gates and browser history', async ({
  page,
}) => {
  await page.goto('/#/');
  const heading = page.getByRole('heading', { level: 1 });
  await expect(heading).toHaveText(COPY.introHeadline);
  await page.getByRole('button', { name: COPY.start, exact: true }).click();

  await expect(page).toHaveURL(/#\/day\/1\?run=v1\./);
  await expect(heading).toHaveText(COPY.dayTitles[0]);
  const chat = page.getByRole('button', {
    name: 'AI-чат с посетителем',
    exact: true,
  });
  await expect(chat).toHaveAttribute('aria-pressed', 'true');
  await chat.click();
  await expect(chat).toHaveAttribute('aria-pressed', 'false');
  await nextButton(page).click();

  await expect(page).toHaveURL(/#\/day\/2\?run=v1\./);
  await expect(heading).toHaveText(COPY.dayTitles[1]);
  await expect(nextButton(page)).toBeDisabled();
  await expect(
    page.getByRole('banner').getByText(/^Перерасход /),
  ).toBeVisible();

  const ai = page.getByRole('radio', { name: /^AI/ });
  await expect(ai).toHaveCount(11);
  await ai.first().check();
  await page.goBack();
  await expect(page).toHaveURL(/#\/day\/1\?run=v1\./);
  await expect(chat).toHaveAttribute('aria-pressed', 'false');
  await page.goForward();
  await expect(page).toHaveURL(/#\/day\/2\?run=v1\./);
  await expect(ai.first()).toBeChecked();
  for (const option of await ai.all()) await option.check();
  await nextButton(page).click();

  await expect(heading).toHaveText(COPY.dayTitles[2]);
  await expect(nextButton(page)).toBeDisabled();
  await page.getByRole('button', { name: decisionCopy.skipReview }).click();
  await expect(nextButton(page)).toBeEnabled();
  await nextButton(page).click();

  await expect(heading).toHaveText(COPY.dayTitles[3]);
  await nextButton(page).click();
  await expect(heading).toHaveText(COPY.dayTitles[4]);
  await page
    .getByRole('button', { name: decisionCopy.run, exact: true })
    .click();
  await expect(
    page.getByRole('heading', { name: decisionCopy.resultHeading }),
  ).toBeVisible();
  await page.getByRole('button', { name: COPY.ship, exact: true }).click();
  await page.getByRole('button', { name: decisionCopy.confirmShip }).click();
  await expect(page).toHaveURL(/#\/finale\?run=v1\./);
  await expect(heading).toHaveText(COPY.release);
});

test('skip path lands on Finale', async ({ page }) => {
  await page.goto('/#/');
  await page.getByRole('button', { name: COPY.watch, exact: true }).click();
  await expect(page).toHaveURL(/#\/finale(?:\?|$)/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Разбор проекта',
  );
});

for (const [label, query] of [
  ['without opaque query fields', ''],
  ['with opaque query fields', opaqueQuery],
] as const) {
  test('Back after release ' + label, async ({ page }) => {
    const day = saved('/day/5', BALANCED_CLEAN, query);
    const finale = saved('/finale', cleanRelease, query);
    const heading = page.getByRole('heading', { level: 1 });
    await page.goto('/' + day);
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
  await page.goto('/' + saved('/day/1', { ...ALL_SELF_MIN, step: 'day1' }));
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
  ['#/', COPY.introHeadline],
  ...COPY.dayTitles.map((heading, index) => {
    const day = index + 1;
    return [
      saved('/day/' + day, { ...ALL_AI_NO_REVIEW, step: STEP_IDS[day]! }),
      heading,
    ] as const;
  }),
  [saved('/release', cleanRelease), COPY.release],
  ['#/finale', 'Разбор проекта'],
  ['#/workflow', COPY.workflowTitle],
  ['#/stack', COPY.stack],
] as const;

async function checkTargets(page: Page) {
  const controls = page.locator(
    ':is(button, a, summary, label:has(input)):visible:not([data-preview] *)',
  );
  const boxes = await controls.evaluateAll((elements) =>
    elements.map((control) => {
      const { width, height } = control.getBoundingClientRect();
      const label = control.getAttribute('aria-label') ?? control.textContent;
      return { width, height, label };
    }),
  );
  for (const { width, height, label } of boxes) {
    expect(width, label ?? 'control width').toBeGreaterThanOrEqual(44);
    expect(height, label ?? 'control height').toBeGreaterThanOrEqual(44);
  }
}

for (const width of [320, 375]) {
  test(
    'all routes at ' + width + 'px have no horizontal scroll and 44px controls',
    async ({ page }) => {
      await page.setViewportSize({ width, height: 812 });
      for (const [hash, heading] of routes) {
        await page.goto('/' + hash);
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(
          heading,
        );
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
        await page
          .getByRole('button', { name: COPY.menu, exact: true })
          .click();
        await checkTargets(page);
        expect(
          await page.evaluate(
            () =>
              document.documentElement.scrollWidth <=
              document.documentElement.clientWidth,
          ),
          hash + ' menu',
        ).toBe(true);
        await page.keyboard.press('Escape');
      }
    },
  );
}

test('mobile preview sheet traps focus and closes with Escape and browser Back', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const hash = saved('/day/1', { ...ALL_SELF_MIN, step: 'day1' });
  await page.goto('/' + hash);
  const trigger = page.getByRole('button', { name: 'Развернуть превью' });
  const dialog = page.getByRole('dialog', { name: COPY.preview });
  const close = dialog.getByRole('button', { name: 'Свернуть превью' });
  const desktopOption = dialog.getByRole('button', { name: 'Компьютер' });
  await trigger.click();
  await expect(dialog).toBeVisible();
  await expect(close).toBeFocused();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe(
    'hidden',
  );
  await page.keyboard.press('Shift+Tab');
  await expect(desktopOption).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(close).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe('');

  await trigger.click();
  await expect(dialog).toBeVisible();
  await page.goBack();
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await expect(page).toHaveURL((url) => url.hash === hash);
});

test('expanded desktop preview is readable and preserves the logical viewport', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  const hash = saved('/day/4', { ...BALANCED_CLEAN, step: 'day4' });
  await page.goto('/' + hash);
  const trigger = page.getByRole('button', { name: 'Увеличить макет' });
  const dock = page.locator('[data-frame-viewport="desktop"]');
  const dockWidth = (await dock.boundingBox())!.width;
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: COPY.preview });
  const expanded = dialog.locator('[data-frame-viewport="desktop"]');
  await expect(expanded).toBeVisible();
  await expect
    .poll(async () => (await expanded.boundingBox())?.width)
    .toBeGreaterThan(900);
  expect((await expanded.boundingBox())!.width).toBeGreaterThan(dockWidth * 2);
  expect(
    await expanded.evaluate((element) => (element as HTMLElement).offsetWidth),
  ).toBe(1280);
  await expect(expanded.locator('[data-preview]')).toHaveAttribute('inert', '');
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.setViewportSize({ width: 375, height: 812 });
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(
    page.getByRole('button', { name: 'Развернуть превью' }),
  ).toBeFocused();
  await expect(page).toHaveURL((url) => url.hash === hash);
});

test('mobile keyboard focus clears the sticky header and preview dock', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/' + saved('/day/1', { ...ALL_SELF_MIN, step: 'day1' }));
  const scene = page.getByRole('button', {
    name: '3D-сцена на главной',
    exact: true,
  });
  const theme = page.getByRole('button', { name: 'Тёмная тема', exact: true });
  await scene.focus();
  await page.keyboard.press('Tab');
  await expect(theme).toBeFocused();
  const focusedCenterIsVisible = (element: Element) => {
    const box = element.getBoundingClientRect();
    return element.contains(
      document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2),
    );
  };
  expect(await theme.evaluate(focusedCenterIsVisible)).toBe(true);
  await page
    .getByRole('button', { name: 'Английская версия', exact: true })
    .scrollIntoViewIfNeeded();
  await page.keyboard.press('Shift+Tab');
  await expect(scene).toBeFocused();
  expect(await scene.evaluate(focusedCenterIsVisible)).toBe(true);
});

test('opaque query survives navigation, menu, reload and release; unknown routes fall back', async ({
  page,
}) => {
  const day2: RunState = { ...ALL_SELF_MIN, step: 'day2', furthest: 'day2' };
  const day3 = reducer(day2, { type: 'ADVANCE' });
  const heading = page.getByRole('heading', { level: 1 });
  await page.goto('/' + saved('/day/2', day2, opaqueQuery));
  await nextButton(page).click();
  await expect(page).toHaveURL(
    (url) => url.hash === saved('/day/3', day3, opaqueQuery),
  );
  await page.reload();
  await expect(heading).toHaveText(COPY.dayTitles[2]);
  await page.getByRole('button', { name: COPY.menu, exact: true }).click();
  await page.getByRole('link', { name: COPY.workflow, exact: true }).click();
  await expect(page).toHaveURL(
    (url) => url.hash === saved('/workflow', day3, opaqueQuery),
  );
  await expect(page.locator('[data-preview]')).toHaveCount(0);
  await page.getByRole('button', { name: COPY.menu, exact: true }).click();
  await page.getByRole('link', { name: COPY.journey, exact: true }).click();
  await expect(page).toHaveURL(
    (url) => url.hash === saved('/day/3', day3, opaqueQuery),
  );
  await page.goto('/' + saved('/release', cleanRelease, opaqueQuery));
  await expect(page).toHaveURL(
    (url) => url.hash === saved('/finale', cleanRelease, opaqueQuery),
  );
  await page.goto('/#/day/99');
  await expect(heading).toHaveText(COPY.introHeadline);
});

test('route guards redirect a day beyond the unlocked step and release without a run', async ({
  page,
}) => {
  const day2: RunState = { ...ALL_SELF_MIN, step: 'day2', furthest: 'day2' };
  await page.goto('/' + saved('/day/5', day2));
  await expect(page).toHaveURL((url) => url.hash === saved('/day/2', day2));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    COPY.dayTitles[1],
  );
  await page.goto('/#/release');
  await expect(page).toHaveURL(/#\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    COPY.introHeadline,
  );
  await page.goto('/#/day/5?run=v1.invalid');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    COPY.introHeadline,
  );
  await expect(
    page.getByText('Ссылка устарела. Можно начать новую симуляцию.'),
  ).toBeVisible();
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
      console.error('CSP violation: ' + event.violatedDirective);
    });
  });
  const response = await page.goto('/' + saved('/day/5', ALL_AI_NO_REVIEW));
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
  await page
    .getByRole('button', { name: decisionCopy.run, exact: true })
    .click();
  await expect(
    page.getByRole('heading', { name: decisionCopy.resultHeading }),
  ).toBeVisible();
  await page.getByRole('button', { name: COPY.menu, exact: true }).click();
  await page.getByRole('link', { name: COPY.stack, exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(COPY.stack);
  await expect(page.locator('[data-preview]')).toHaveCount(0);
  expect(
    requests.every((url) => new URL(url).origin === new URL(baseURL!).origin),
  ).toBe(true);
  expect(errors).toEqual([]);
});
