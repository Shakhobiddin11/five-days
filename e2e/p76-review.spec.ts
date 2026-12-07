import { expect, test, type Page } from '@playwright/test';
import { decodeRunQuery, withRunQuery } from '../src/app/runUrl';
import { threeStory } from '../src/chapters/story/three.ru';
import { decisionCopy } from '../src/content/decisionsCopy.ru';
import { FEATURE_BY_ID } from '../src/content/scenario.ru';
import { ALL_AI_NO_REVIEW, ALL_SELF_MIN } from '../src/engine/presets';
import { hoursUsed, remainingReviewQuote } from '../src/engine/selectors';
import type { RunState } from '../src/engine/types';
import { button, nextAfterReview, openReviewPlan } from './productionJourney';

const pending: RunState = {
  ...ALL_AI_NO_REVIEW,
  step: 'day3',
  furthest: 'day3',
  featuredReview: 'pending',
};
const saved = (state: RunState) => '/#/day/3?' + withRunQuery('', state);
const runAt = (page: Page) =>
  decodeRunQuery(new URL(page.url()).hash.split('?')[1] ?? '').state;

test('the investigation shows each completed action and points to Back inside the mock browser', async ({
  page,
}) => {
  await page.goto(saved(pending));
  const active = page.locator(
    '[aria-label="Ход расследования"] [aria-current="step"]',
  );
  const browser = page.getByRole('figure', {
    name: 'Реконструкция переходов в интерфейсе',
  });
  const progress = page.getByRole('list', {
    name: threeStory.investigation.label,
  });
  const original = page.url();
  const heading = page.getByRole('heading', { level: 1 });
  const back = browser.getByRole('button', { name: 'Назад в реконструкции' });
  await expect(heading).toHaveText(threeStory.replay.ready.heading);
  await expect(browser).toContainText(threeStory.investigation.historical);
  await expect(browser.locator('code')).toHaveCount(0);
  await expect(back).toHaveAccessibleDescription(threeStory.investigation.back);
  expect(
    await back
      .locator('span')
      .evaluateAll(
        ([arrow, label]) =>
          label!.getBoundingClientRect().left -
          arrow!.getBoundingClientRect().right,
      ),
  ).toBeGreaterThanOrEqual(4);
  await expect(active).toHaveText(/Воспроизвести ошибку/);
  await back.click();
  await expect(heading).toHaveText(threeStory.replay.loop.heading);
  await expect(page.locator('[data-replay-result="loop"] dd')).toHaveText([
    threeStory.investigation.checkScreen,
    'Тот же финал',
  ]);
  await expect(active).toHaveText(/Найти причину/);
  await expect(progress.locator('[data-completed]')).toHaveCount(1);
  await button(page, 'Найти причину').click();
  await expect(heading).toHaveText(threeStory.replay.cause.heading);
  const routes = page
    .locator('details')
    .filter({ hasText: threeStory.investigation.causeRoutes });
  await expect(routes).toHaveJSProperty('open', false);
  await routes.locator('summary').click();
  await expect(routes.locator('code')).toHaveText([
    '#/day/5',
    '#/release',
    '#/finale',
  ]);
  await routes.locator('summary').click();
  await expect(active).toHaveText(/Применить исправление/);
  await button(page, 'Применить исправление в реконструкции').click();
  await expect(heading).toHaveText(threeStory.replay.corrected.heading);
  await expect(active).toHaveText(/Проверить результат/);
  const verify = browser.getByRole('button', {
    name: 'Назад после исправления',
  });
  await expect(verify).toHaveAccessibleDescription(
    threeStory.investigation.verify,
  );
  await verify.click();
  await expect(heading).toHaveText(threeStory.replay.fixed.heading);
  await expect(page.locator('[data-replay-result="fixed"] dd')).toHaveText([
    threeStory.investigation.checkScreen,
    threeStory.investigation.checkScreen,
  ]);
  await expect(progress.locator('[data-completed]')).toHaveCount(4);
  await expect(active).toHaveCount(0);
  await expect(page).toHaveURL(original);
  await expect(runAt(page).featuredReview).toBe('pending');
  await button(page, 'Как было в проекте').click();
  await expect(heading).toHaveText(threeStory.replay.record.heading);
  await expect(browser).toContainText(threeStory.investigation.reconstructed);
  await openReviewPlan(page);
  await expect(
    page.getByRole('heading', { name: threeStory.plan.heading }),
  ).toBeFocused();
});

test('a short phone can follow the next unresolved task without returning to the top', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto(saved(pending));
  await button(page, 'Пропустить реконструкцию').click();

  const plan = page.getByRole('region', { name: 'Ревью в вашем плане' });
  const next = plan.getByRole('button', { name: /^Следующая задача:/ });
  const featured = plan.locator('article').filter({
    has: page.locator('#review-task-journey'),
  });
  await expect(next).toHaveText(
    threeStory.plan.nextTask(FEATURE_BY_ID.journey.title),
  );
  await next.click();
  await expect(page.locator('#review-task-journey')).toBeFocused();
  await button(page, decisionCopy.skipReview).click();
  await expect(featured.getByRole('status')).toContainText('Ревью пропущено');
  await expect(
    featured.getByRole('button', { name: /^Следующая задача:/ }),
  ).toBeVisible();
  await expect(next).toHaveCount(1);
  const targetId = await next.getAttribute('aria-controls');
  expect(targetId).not.toBe('review-task-journey');
  await next.click();
  const target = page.locator(`#${targetId}`);
  await expect(target).toBeFocused();
  await expect
    .poll(() =>
      target.evaluate((element) => {
        const box = element.getBoundingClientRect();
        return element.contains(
          document.elementFromPoint(
            box.x + box.width / 2,
            box.y + box.height / 2,
          ),
        );
      }),
    )
    .toBe(true);
  const individual = plan
    .locator('article')
    .filter({ has: target })
    .getByRole('checkbox');
  await individual.check();
  await expect(individual).toBeChecked();
  await expect(plan.locator('article').filter({ has: target })).toContainText(
    'Ревью учтено',
  );
  await expect(nextAfterReview(page)).toHaveText(
    threeStory.plan.continueSkipping,
  );
});

test('a same-tab saved review starts with its own next action and investigation stage', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto(saved(pending));
  await button(page, 'Пропустить реконструкцию').click();
  const plan = page.getByRole('region', { name: 'Ревью в вашем плане' });
  const featured = plan.locator('article').filter({
    has: page.locator('#review-task-journey'),
  });
  const next = plan.getByRole('button', { name: /^Следующая задача:/ });
  await button(page, decisionCopy.skipReview).click();
  await expect(featured.getByRole('status')).toContainText('Ревью пропущено');
  await expect(
    featured.getByRole('button', { name: /^Следующая задача:/ }),
  ).toHaveCount(1);

  const otherPlan = { ...runAt(page), furthest: 'day4' as const };
  await page.goto(saved(otherPlan));
  await expect(page).toHaveURL(saved(otherPlan));
  await expect(
    featured.getByRole('button', { name: /^Следующая задача:/ }),
  ).toHaveCount(0);
  const nextId = await next.getAttribute('aria-controls');
  await next.click();
  const target = page.locator(`#${nextId}`);
  await expect(target).toBeFocused();
  await expect
    .poll(() =>
      target.evaluate((element) => {
        const box = element.getBoundingClientRect();
        return element.contains(
          document.elementFromPoint(
            box.x + box.width / 2,
            box.y + box.height / 2,
          ),
        );
      }),
    )
    .toBe(true);

  await page.goto(saved(pending));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    threeStory.replay.ready.heading,
  );
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    threeStory.plan.heading,
  );
  await expect(next).toBeVisible();
});

test('restored partial review quotes only the remaining work, then supports undo and explicit skip', async ({
  page,
}, testInfo) => {
  if (testInfo.project.name === 'mobile-chromium') {
    await page.setViewportSize({ width: 320, height: 651 });
  }
  const partial: RunState = {
    ...pending,
    featuredReview: 'found',
    reviewed: ['workflow'],
  };
  const quote = remainingReviewQuote(partial);
  await page.goto(saved(partial));
  const summary = page.getByRole('region', { name: threeStory.plan.summary });
  const optional = page.getByRole('region', {
    name: decisionCopy.reviewSection,
  });
  const relation = await optional.evaluate((section) =>
    section.compareDocumentPosition(document.getElementById('review-summary')!),
  );
  expect(relation & 4).toBe(4);
  const bulk = button(
    page,
    threeStory.plan.bulk(`+${decisionCopy.hours(quote.additional)}`),
  );
  await expect(bulk).toBeEnabled();
  await bulk.click();
  const summaryHeading = summary.getByRole('heading', {
    name: threeStory.plan.summary,
  });
  await expect(summaryHeading).toBeFocused();
  await expect
    .poll(() =>
      summaryHeading.evaluate((heading) => {
        const { x, y, width, height } = heading.getBoundingClientRect();
        return heading.contains(
          document.elementFromPoint(x + width / 2, y + height / 2),
        );
      }),
    )
    .toBe(true);
  await expect
    .poll(() => remainingReviewQuote(runAt(page)).features.length)
    .toBe(0);
  expect(hoursUsed(runAt(page)) - hoursUsed(partial)).toBe(quote.additional);
  await expect(nextAfterReview(page)).toHaveText(threeStory.plan.continue);
  await optional.getByRole('checkbox').first().uncheck();
  await expect(nextAfterReview(page)).toHaveText(
    threeStory.plan.continueSkipping,
  );
  await expect(nextAfterReview(page)).toHaveAccessibleDescription(
    threeStory.plan.exitRisk(1, true),
  );
  await expect(page).toHaveURL(/#\/day\/3\?/);
  await nextAfterReview(page).click();
  await expect(page).toHaveURL(/#\/day\/4\?/);
});

test('an unaffordable bulk review makes no decisions and the featured skip remains available', async ({
  page,
}) => {
  const full: RunState = {
    ...pending,
    kept: [...ALL_SELF_MIN.kept, 'chat', 'scene3d', 'darkTheme'],
    executors: { journey: 'ai' },
  };
  expect(hoursUsed(full)).toBe(30);
  await page.goto(saved(full));
  await button(page, 'Пропустить реконструкцию').click();
  const bulk = page.getByRole('button', { name: /^Проверить все задачи/ });
  await expect(bulk).toBeDisabled();
  await expect(bulk).toHaveAccessibleDescription(/Доступно 0\sч/);
  await expect(nextAfterReview(page)).toBeDisabled();
  expect(runAt(page)).toEqual(full);
  await button(page, decisionCopy.skipReview).click();
  await expect(
    page.getByText(threeStory.plan.bulkIncludesSkipped),
  ).toBeVisible();
  await expect(nextAfterReview(page)).toBeEnabled();
  await expect.poll(() => runAt(page).featuredReview).toBe('skipped');
  expect(hoursUsed(runAt(page))).toBe(30);
});

test('individual and bulk review both credit the same already paid repair', async ({
  page,
}) => {
  const repaired: RunState = {
    ...ALL_SELF_MIN,
    kept: [...ALL_SELF_MIN.kept, 'onboarding'],
    step: 'day3',
    furthest: 'day5',
    executors: { core: 'ai' },
    layers: ['design', 'mobile', 'tests'],
    fixedDefects: ['core'],
  };
  expect(hoursUsed(repaired)).toBe(30);
  await page.goto(saved(repaired));
  const review = page.getByRole('checkbox', { name: /^Проверить:/ });
  const bulk = button(page, threeStory.plan.bulk(decisionCopy.hours(-1)));
  await expect(review).toHaveAccessibleName(
    `Проверить: ${decisionCopy.hours(-1)}`,
  );
  await expect(review).toHaveAccessibleDescription(/освободят 1,5\sч/);
  await expect(review).toBeEnabled();
  await expect(bulk).toBeEnabled();
  await review.check();
  await expect.poll(() => hoursUsed(runAt(page))).toBe(29);
  expect(runAt(page).reviewed).toEqual(['core']);
  expect(runAt(page).fixedDefects).toEqual([]);
});
