import { expect, test, type Page } from '@playwright/test';
import { decodeRunQuery, withRunQuery } from '../src/app/runUrl';
import { JOURNAL, OPENING, RULER } from '../src/p73/story.ru';
import { fiveStory } from '../src/chapters/story/five.ru';
import { threeStory } from '../src/chapters/story/three.ru';
import { TEAM } from '../src/chapters/story/two.ru';
import { COPY } from '../src/content/copy.ru';
import { decisionCopy } from '../src/content/decisionsCopy.ru';
import { FEATURES } from '../src/content/scenario.ru';
import { finaleCopy } from '../src/finale/finaleCopy.ru';
import {
  ALL_AI_NO_REVIEW,
  ALL_SELF_MIN,
  BALANCED_CLEAN,
  createRun,
} from '../src/engine/presets';
import { reducer } from '../src/engine/reducer';
import { hoursUsed } from '../src/engine/selectors';
import { STEP_IDS, type RunState } from '../src/engine/types';
import {
  beginWeek,
  button,
  chapterHeadings,
  confirmAssignments,
  expectFinaleOutcome,
  layerToggle,
  nextAfterReview,
  openReviewPlan,
  openTitle,
  openingHeading,
  replayBackCase,
  submitAssignments,
  submitLayers,
  submitScope,
} from './productionJourney';

const saved = (path: string, state: RunState, query = '') =>
  '#' + path + '?' + withRunQuery(query, state);
const opaqueQuery = 'x=%2f&x=a%20b&debug=%25%zz';
const cleanRelease = reducer(BALANCED_CLEAN, { type: 'RELEASE' });

test('Intro → five days → Finale with choice gates and browser history', async ({
  page,
}) => {
  await beginWeek(page);
  const heading = page.getByRole('heading', { level: 1 });

  await expect(page).toHaveURL(/#\/day\/1\?run=v1\./);
  const chat = page.locator('[data-idea="chat"]');
  await expect(chat).toHaveAttribute('aria-pressed', 'false');
  for (const { id } of FEATURES.filter(({ mandatory }) => !mandatory)) {
    await page.locator(`[data-idea="${id}"]`).click();
  }
  await expect(chat).toHaveAttribute('aria-pressed', 'true');
  await chat.click();
  await expect(chat).toHaveAttribute('aria-pressed', 'false');
  await submitScope(page);

  await expect(page).toHaveURL(/#\/day\/2\?run=v1\./);
  await expect(heading).toHaveText(chapterHeadings[1]);
  await expect(confirmAssignments(page)).toBeDisabled();
  await expect(
    page.getByRole('status').filter({ hasText: /Сверх бюджета на/ }),
  ).toBeVisible();

  const ai = button(page, /^Поручить .+ · /);
  await expect(ai).toHaveCount(11);
  await ai.first().click();
  const assigned = decodeRunQuery(
    new URL(page.url()).hash.split('?')[1]!,
  ).state;
  expect(Object.values(assigned.executors)).toContain('ai');
  await page.goBack();
  await expect(page).toHaveURL(/#\/day\/1\?run=v1\./);
  await expect(chat).toHaveAttribute('aria-pressed', 'false');
  await page.goForward();
  await expect(page).toHaveURL(/#\/day\/2\?run=v1\./);
  await expect(ai).toHaveCount(10);
  expect(decodeRunQuery(new URL(page.url()).hash.split('?')[1]!).state).toEqual(
    assigned,
  );
  await button(page, TEAM.allAi).click();
  await submitAssignments(page);

  await expect(heading).toHaveText(chapterHeadings[2]);
  await expect(nextAfterReview(page)).toHaveCount(0);
  await replayBackCase(page);
  await openReviewPlan(page);
  await expect(nextAfterReview(page)).toBeDisabled();
  await page.getByRole('button', { name: decisionCopy.skipReview }).click();
  await expect(nextAfterReview(page)).toBeEnabled();
  await nextAfterReview(page).click();

  await openTitle(page, 4, chapterHeadings[3]);
  await submitLayers(page);
  await expect(heading).toHaveText(chapterHeadings[4]);
  await page
    .getByRole('button', { name: decisionCopy.run, exact: true })
    .click();
  await expect(
    page.getByRole('heading', { name: decisionCopy.resultHeading }),
  ).toBeVisible();
  await page.getByRole('button', { name: COPY.ship, exact: true }).click();
  await page.getByRole('button', { name: decisionCopy.confirmShip }).click();
  await expect(page).toHaveURL(/#\/finale\?run=v1\./);
  await expectFinaleOutcome(page, 'risky');
});

test('skip path lands on Finale', async ({ page }) => {
  await page.goto('/#/');
  await button(page, OPENING.recruiter).click();
  await expect(page).toHaveURL(/#\/finale(?:\?|$)/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Разбор проекта',
  );
});

test('reference pages focus their headings without opening the preview', async ({
  page,
}) => {
  await page.goto('/#/workflow');
  const heading = page.getByRole('heading', { level: 1 });
  await expect(heading).toHaveText(COPY.workflowTitle);
  await expect(heading).toBeFocused();
  await expect(
    page.getByRole('complementary', { name: COPY.preview }),
  ).toHaveCount(0);

  await page.getByRole('button', { name: COPY.menu, exact: true }).click();
  await page
    .getByRole('dialog')
    .getByRole('link', { name: COPY.stack, exact: true })
    .click();
  await expect(heading).toHaveText(COPY.stack);
  await expect(heading).toBeFocused();
  await expect(
    page.getByRole('complementary', { name: COPY.preview }),
  ).toHaveCount(0);
});

test('a failed reference download keeps navigation and can recover', async ({
  page,
}) => {
  const reference = '**/assets/ReferencePage-*.js';
  await page.route(reference, (route) => route.abort());
  await page.goto('/#/workflow');
  const error = page.getByRole('alert');
  await expect(error.getByRole('heading')).toHaveText(
    'Не удалось открыть справку',
  );
  await expect(error.getByRole('heading')).toBeFocused();
  await expect(
    page.getByRole('button', { name: COPY.menu, exact: true }),
  ).toBeVisible();
  await page.unroute(reference);
  await error.getByRole('button', { name: 'Обновить страницу' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    COPY.workflowTitle,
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
    await button(page, fiveStory.control.releaseUnchecked).click();
    await button(page, decisionCopy.confirmShip).click();
    await expect(page).toHaveURL((url) => url.hash === finale);
    await expectFinaleOutcome(page, 'unchecked');

    await page.goBack();
    await expect(page).toHaveURL((url) => url.hash === day);
    await expect(heading).toHaveText(chapterHeadings[4]);
    await expect(heading).toBeFocused();
    await expect(heading).toBeInViewport({ ratio: 1 });
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);

    await page.goForward();
    await expect(page).toHaveURL((url) => url.hash === finale);
    await expectFinaleOutcome(page, 'unchecked');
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

test('browser Back closes an open menu and focuses the chapter it returns to', async ({
  page,
}) => {
  const day2: RunState = { ...ALL_SELF_MIN, step: 'day2', furthest: 'day2' };
  const chapter = saved('/day/2', day2);
  await page.goto('/' + chapter);
  await page.goto('/' + saved('/workflow', day2));
  await button(page, COPY.menu).click();
  const menu = page.getByRole('dialog', { name: COPY.menu });
  await expect(menu).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL((url) => url.hash === chapter);
  await expect(menu).toBeHidden();
  await expect(
    page.getByRole('heading', { name: chapterHeadings[1], level: 1 }),
  ).toBeFocused();
});

const journeyRoutes = [
  ['#/', openingHeading],
  ...chapterHeadings.map((heading, index) => {
    const day = index + 1;
    return [
      saved('/day/' + day, { ...ALL_AI_NO_REVIEW, step: STEP_IDS[day]! }),
      day === 3 ? threeStory.plan.heading : heading,
    ] as const;
  }),
  [
    saved('/day/3', {
      ...ALL_AI_NO_REVIEW,
      step: 'day3',
      furthest: 'day3',
      featuredReview: 'pending',
    }),
    chapterHeadings[2],
  ],
] as const;

const outcomeRoutes = [
  [saved('/release', cleanRelease), finaleCopy.headlines.unchecked],
  ['#/finale', finaleCopy.projectHeading],
  ['#/workflow', COPY.workflowTitle],
  ['#/stack', COPY.stack],
] as const;

async function checkTargets(page: Page) {
  const controls = page.locator(
    ':is(button, a, summary, label:has(input)):visible:not([data-preview] *)',
  );
  await expect(controls.first()).toBeVisible();
  // Measure the rendered targets as entrance transforms settle. Scroll-
  // driven animations can remain unfinished when the visitor is at rest.
  await expect
    .poll(() =>
      controls.evaluateAll((elements) =>
        elements
          .map((control) => {
            const { width, height } = control.getBoundingClientRect();
            const label =
              control.getAttribute('aria-label') ?? control.textContent;
            return { width, height, label };
          })
          .filter(({ width, height }) => width < 44 || height < 44),
      ),
    )
    .toEqual([]);
}

for (const width of [320, 375]) {
  for (const [group, routes] of [
    ['journey', journeyRoutes],
    ['outcomes and reference pages', outcomeRoutes],
  ] as const) {
    test(`${group} at ${width}px have no horizontal scroll and 44px controls`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 812 });
      for (const [hash, heading] of routes) {
        await test.step(`Check ${hash.split('?')[0]}`, async () => {
          await page.goto('/' + hash);
          await expect(page.getByRole('heading', { level: 1 })).toHaveText(
            heading,
          );
          await page.evaluate(() => document.fonts.ready);
          const noOverflow = () =>
            page.evaluate(
              () =>
                document.documentElement.scrollWidth <=
                document.documentElement.clientWidth,
            );
          expect(await noOverflow(), hash).toBe(true);
          await checkTargets(page);
          await page
            .getByRole('button', { name: COPY.menu, exact: true })
            .click();
          const menu = page.getByRole('dialog');
          await expect(menu).toBeVisible();
          await checkTargets(page);
          expect(await noOverflow(), hash + ' menu').toBe(true);
          await page.keyboard.press('Escape');
          await expect(menu).toBeHidden();
        });
      }
    });
  }
}

test('mobile Stage expands inline by keyboard without adding a history entry', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/#/');
  const hash = saved('/day/2', { ...ALL_SELF_MIN, step: 'day2' });
  await page.goto('/' + hash);
  const stage = page.getByRole('region', { name: 'Ваш продукт' });
  const expand = stage.getByRole('button', { name: 'Вся страница' });
  const pageWindow = stage.locator('[data-expanded]');
  await expand.focus();
  await page.keyboard.press('Enter');
  const collapse = stage.getByRole('button', { name: 'Свернуть' });
  await expect(pageWindow).toBeVisible();
  await expect(collapse).toBeFocused();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(await page.evaluate(() => document.body.style.overflow)).toBe('');
  await page.keyboard.press('Space');
  await expect(pageWindow).toHaveCount(0);
  await expect(expand).toBeFocused();
  await expand.click();
  await page.goBack();
  await expect(page).toHaveURL(/#\/$/);
  await expect(pageWindow).toHaveCount(0);
  await page.goForward();
  await expect(page).toHaveURL((url) => url.hash === hash);
  await expect(expand).toHaveAttribute('aria-pressed', 'false');
});

test('budget and preview show the effect of a scope decision', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  const state: RunState = { ...createRun(), step: 'day1', furthest: 'day1' };
  await page.goto('/' + saved('/day/1', state));
  const hours = page.getByRole('figure').filter({ hasText: RULER.label });
  await expect(hours).toContainText(
    new RegExp(`\\b${hoursUsed(state)}\\s*ч вручную`),
  );
  const stage = page.getByRole('region', { name: 'Ваш продукт' });
  await expect(stage.locator('[data-preview-block="chat"]')).toHaveCount(1);
  const chat = page.locator('[data-idea="chat"]');
  await chat.click();
  const changed = reducer(state, { type: 'TOGGLE_FEATURE', feature: 'chat' });
  await expect(hours).toContainText(
    new RegExp(`\\b${hoursUsed(changed)}\\s*ч вручную`),
  );
  await expect(
    page
      .getByRole('region', { name: JOURNAL.title })
      .getByText(/убрано «AI-чат с посетителем»/),
  ).toBeVisible();
  await expect(stage.locator('[data-preview-block="chat"]')).toHaveCount(0);

  await page.evaluate(
    (hash) => {
      window.location.hash = hash;
    },
    saved('/day/1', state),
  );
  await expect(stage.locator('[data-preview-block="chat"]')).toHaveCount(1);
  await expect(hours).toContainText(
    new RegExp(`\\b${hoursUsed(state)}\\s*ч вручную`),
  );
});

test('mobile budget and quality controls explain their effect on the product', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const day2: RunState = { ...createRun(), step: 'day2', furthest: 'day2' };
  await page.goto('/' + saved('/day/2', day2));
  const budget = page
    .getByRole('status')
    .filter({ hasText: /Долг на проверку|Отдельных проверок результата AI/ });
  await expect(budget).toContainText('Сверх бюджета');
  await button(page, TEAM.allAi).click();
  await expect(budget).toContainText('Долг на проверку: 12');
  await expect(confirmAssignments(page)).toBeEnabled();

  await page.goto('/' + saved('/day/4', { ...ALL_AI_NO_REVIEW, step: 'day4' }));
  const devices = page.getByRole('group', { name: 'Устройство' });
  await expect(
    devices.getByRole('button', { name: 'Компьютер' }),
  ).toBeVisible();
  await devices.getByRole('button', { name: 'Компьютер' }).click();
  await expect(
    page.locator('figure[data-mode="side"] [data-preview-frame="desktop"]'),
  ).toHaveCount(2);
  await devices.getByRole('button', { name: 'Телефон' }).click();
  await expect(
    page.getByText(
      'Без слоя блоки как будто из разных сайтов, со слоем — одна система шрифтов и отступов.',
    ),
  ).toBeVisible();
  const comparison = page.locator('figure[data-mode="side"]');
  const switcher = comparison.getByRole('group', { name: 'Показать страницу' });
  await switcher.getByRole('button', { name: 'Без слоя' }).press('Space');
  await expect(
    comparison.locator('[data-side="before"] [data-preview]'),
  ).toBeVisible();
  await expect(
    comparison.locator('[data-side="after"] [data-preview]'),
  ).toBeHidden();
  await switcher.getByRole('button', { name: 'Со слоем' }).press('Space');
  await expect(
    comparison.locator('[data-side="after"] [data-preview]'),
  ).toBeVisible();
  await expect(
    comparison.locator('[data-side="after"] [data-preview]'),
  ).toHaveAttribute('data-layer-design', 'on');
  await expect(
    page.locator('[data-preview][data-layer-design="off"]'),
  ).toHaveCount(1);
  const addDesign = layerToggle(page, 'design', 'Добавить');
  await expect(addDesign).toHaveAttribute('aria-pressed', 'false');
  await addDesign.click();
  await expect(layerToggle(page, 'design', 'Убрать')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(
    page.getByRole('status').filter({ hasText: /Дизайн-система»/ }),
  ).toContainText('Дизайн-система» в релизе');
});

test('expanded Stage is readable and preserves the logical viewport', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  const hash = saved('/day/5', BALANCED_CLEAN);
  await page.goto('/' + hash);
  const stage = page.getByRole('region', { name: 'Предрелизный макет' });
  await stage.getByRole('button', { name: 'Компьютер' }).click();
  const desktop = stage.locator('[data-frame-viewport="desktop"]');
  const expand = stage.getByRole('button', { name: 'Вся страница' });
  const expanded = stage.locator('[data-expanded]');
  await expect(desktop).toBeVisible();
  const closedHeight = desktop.locator('xpath=ancestor::section').first();
  const initialHeight = (await closedHeight.boundingBox())!.height;
  await expand.click();
  await expect(expanded).toBeVisible();
  await expect
    .poll(async () => (await closedHeight.boundingBox())?.height)
    .toBeGreaterThan(initialHeight);
  expect(
    await desktop.evaluate((element) => (element as HTMLElement).offsetWidth),
  ).toBe(1280);
  await expect(desktop.locator('[data-preview]')).toHaveAttribute('inert', '');
  await page.setViewportSize({ width: 375, height: 812 });
  await expect(expanded).toBeVisible();
  expect(
    await desktop.evaluate((element) => (element as HTMLElement).offsetWidth),
  ).toBe(1280);
  await stage.getByRole('button', { name: 'Свернуть' }).click();
  await expect(expand).toBeFocused();
  await expect(page).toHaveURL((url) => url.hash === hash);
});

test('mobile keyboard focus clears the sticky header while navigating ideas', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/' + saved('/day/1', { ...ALL_SELF_MIN, step: 'day1' }));
  const scene = page.locator('[data-idea="scene3d"]');
  const theme = page.locator('[data-idea="darkTheme"]');
  await scene.focus();
  await page.keyboard.press('Tab');
  await expect(theme).toBeFocused();
  const focusedCenterIsVisible = (element: Element) => {
    const box = element.getBoundingClientRect();
    return element.contains(
      document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2),
    );
  };
  await expect.poll(() => theme.evaluate(focusedCenterIsVisible)).toBe(true);
  await page.locator('[data-idea="english"]').scrollIntoViewIfNeeded();
  await page.keyboard.press('Shift+Tab');
  await expect(scene).toBeFocused();
  await expect.poll(() => scene.evaluate(focusedCenterIsVisible)).toBe(true);
});

test('opaque query survives navigation, menu, reload and release; unknown routes fall back', async ({
  page,
}) => {
  const day2: RunState = { ...ALL_SELF_MIN, step: 'day2', furthest: 'day2' };
  const day3 = reducer(day2, { type: 'ADVANCE' });
  const heading = page.getByRole('heading', { level: 1 });
  await page.goto('/' + saved('/day/2', day2, opaqueQuery));
  await submitAssignments(page);
  await expect(page).toHaveURL(
    (url) => url.hash === saved('/day/3', day3, opaqueQuery),
  );
  await expect(heading).toHaveText(chapterHeadings[2]);
  await page.reload();
  await expect(heading).toHaveText(threeStory.plan.heading);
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
  await expect(heading).toHaveText(openingHeading);
});

test('route guards redirect a day beyond the unlocked step and release without a run', async ({
  page,
}) => {
  const day2: RunState = { ...ALL_SELF_MIN, step: 'day2', furthest: 'day2' };
  await page.goto('/' + saved('/day/5', day2));
  await expect(page).toHaveURL((url) => url.hash === saved('/day/2', day2));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    chapterHeadings[1],
  );
  await page.goto('/#/release');
  await expect(page).toHaveURL(/#\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    openingHeading,
  );
  await page.goto('/#/day/5?run=v1.invalid');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    openingHeading,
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
