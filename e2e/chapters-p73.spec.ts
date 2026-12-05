import { expect, test, type Page } from '@playwright/test';
import { decodeRunQuery, withRunQuery } from '../src/app/runUrl';
import { fiveStory } from '../src/chapters/story/five.ru';
import { TEAM } from '../src/chapters/story/two.ru';
import { decisionCopy } from '../src/content/decisionsCopy.ru';
import { COPY } from '../src/content/copy.ru';
import { ALL_SELF_MIN } from '../src/engine/presets';
import { finaleCopy } from '../src/finale/finaleCopy.ru';
import { BRIEF, IDEAS, JOURNAL, OPENING, PROOF } from '../src/p73/story.ru';
import {
  beginWeek,
  button,
  chapterHeadings,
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

const noHorizontalScroll = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    await page.evaluate(() => document.documentElement.clientWidth),
  );

test('opening keeps both paths available during assembly and replays the original sequence', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    openingHeading,
  );
  await expect(page.getByText(OPENING.honesty)).toBeVisible();
  await expect(button(page, OPENING.start)).toBeEnabled();
  await button(page, OPENING.recruiter).click();
  await expect(page).toHaveURL(/#\/finale\?/);
  await expect(
    page.getByRole('heading', { name: finaleCopy.reasons }),
  ).toBeVisible();

  await page.goBack();
  const stage = page.getByRole('region', {
    name: 'Демонстрация: страница собирается сама',
  });
  const share = stage.locator('[data-preview-block="share"]');
  await expect(share).toHaveCount(1, { timeout: 8000 });
  const replay = button(page, OPENING.replay);
  await expect(replay).toBeVisible();
  await replay.click();
  await expect(share).toHaveCount(0);
  await expect(replay).toHaveCount(0);
  await expect(share).toHaveCount(1, { timeout: 8000 });
  await expect(replay).toBeVisible();
});

test('a first run can pass on every quality layer and choose an unchecked release', async ({
  page,
}) => {
  await beginWeek(page);
  await submitScope(page);
  await submitAssignments(page);
  await button(page, 'Пропустить реконструкцию').click();
  await expect(nextAfterReview(page)).toBeEnabled();
  await nextAfterReview(page).click();
  await openTitle(page, 4, chapterHeadings[3]);
  expect(
    decodeRunQuery(new URL(page.url()).hash.split('?')[1]!).state.layers,
  ).toEqual([]);
  await submitLayers(page);

  await expect(button(page, decisionCopy.run)).toBeEnabled();
  await button(page, fiveStory.control.releaseUnchecked).click();
  const confirmation = page.locator('[data-release-confirmation="unchecked"]');
  await expect(confirmation).toBeVisible();
  await expect(
    button(page, fiveStory.control.checkFromConfirmation),
  ).toBeFocused();
  await button(page, decisionCopy.confirmShip).click();
  await expectFinaleOutcome(page, 'unchecked');
  await expect(page.locator('[data-result="forecast"]')).toBeVisible();
  await expect(page.locator('[data-result="measured"]')).toHaveCount(0);
  const released = decodeRunQuery(
    new URL(page.url()).hash.split('?')[1]!,
  ).state;
  expect(released.layers).toEqual([]);
  expect(released.preflightRun).toBe(false);
});

test('chapter 1: the brief builds the page and the reveal cites records', async ({
  page,
}) => {
  await page.goto('/#/');
  await button(page, OPENING.start).click();
  await expect(page).toHaveURL(/#\/day\/1\?run=v1\./);
  await openTitle(page, 1, 'Бриф: что обязательно');
  const stage = page.getByRole('region', { name: 'Ваш продукт' });
  const journal = page.getByRole('region', {
    name: JOURNAL.title,
    includeHidden: true,
  });
  const firstRequirement = page
    .getByRole('region', { name: BRIEF.title })
    .getByRole('button')
    .first();
  await firstRequirement.click();
  await expect(journal.getByText(/добавлено/)).toBeAttached();
  await expect(stage.locator('.p73-fresh')).toBeVisible();
  await button(page, BRIEF.addAll).click();
  await expect(button(page, BRIEF.next)).toBeFocused();
  await button(page, BRIEF.next).click();
  await page.locator('[data-idea="chat"]').click();
  await expect(journal.getByText(/AI-чат.+\+8\s*ч/)).toBeAttached();
  await button(page, IDEAS.confirm).click();
  await button(page, PROOF.reveal).click();
  await expect(
    page.getByRole('heading', { name: 'Я не взял ни одной из шести идей' }),
  ).toBeFocused();
  await expect(
    page.getByRole('link', { name: 'D-045', exact: true }),
  ).toBeVisible();
});

test('saved Day 1 opens its ideas directly and the saved homepage can resume it', async ({
  page,
}) => {
  const state = { ...ALL_SELF_MIN, step: 'day1', furthest: 'day1' } as const;
  const query = withRunQuery('', state);
  await page.goto(`/#/?${query}`);
  await button(page, OPENING.resume).click();
  await expect(page).toHaveURL((url) => url.hash === `#/day/1?${query}`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    chapterHeadings[0],
  );
  await expect(page.locator('[data-idea="chat"]')).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    chapterHeadings[0],
  );
  await expect(button(page, BRIEF.addAll)).toHaveCount(0);
});

test('the protected ruler offers exact clipped values without changing its segments', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 568 });
  const state = { ...ALL_SELF_MIN, step: 'day1', furthest: 'day1' } as const;
  await page.goto('/#/day/1?' + withRunQuery('', state));
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const track = page.locator('[data-protected-ruler]');
  await expect
    .poll(() =>
      track.evaluate((ruler) => {
        const values = [
          ...ruler.querySelectorAll<HTMLElement>(
            '[data-protected-ruler-number]',
          ),
        ];
        return {
          hidden: values.filter(
            (value) => getComputedStyle(value).visibility === 'hidden',
          ).length,
          proportional: values.every((value) => {
            const width = (Number(value.textContent) * ruler.clientWidth) / 42;
            return (
              Math.abs(
                value.parentElement!.getBoundingClientRect().width - width,
              ) < 1
            );
          }),
        };
      }),
    )
    .toEqual({ hidden: 2, proportional: true });
  const breakdown = page.getByRole('button', { name: 'Расчёт часов' });
  const triggerBox = (await breakdown.boundingBox())!;
  const budgetBox = (await track
    .getByText('бюджет 30 ч', { exact: true })
    .boundingBox())!;
  expect(triggerBox.x + triggerBox.width).toBeLessThan(budgetBox.x);
  await breakdown.click();
  const dialog = page.getByRole('dialog', { name: 'Расчёт часов' });
  await expect(dialog.getByText('1 ч', { exact: true })).toHaveCount(2);
  await page.keyboard.press('Escape');
  await expect(breakdown).toBeFocused();
  const caption = track.locator('..').locator('figcaption');
  await page.setViewportSize({ width: 1366, height: 768 });
  await expect(breakdown).toHaveCount(0);
  await expect(caption).toBeFocused();
  await page.setViewportSize({ width: 320, height: 568 });
  await breakdown.click();
  await page.setViewportSize({ width: 1366, height: 768 });
  await expect(
    track.locator('[data-protected-ruler-number]:visible'),
  ).toHaveCount(6);
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText('1 ч', { exact: true })).toHaveCount(2);
  await page.keyboard.press('Escape');
  await expect(breakdown).toHaveCount(0);
  await expect(caption).toBeFocused();
});

test('chapter 2: handing work to AI moves the card and marks the block', async ({
  page,
}) => {
  await beginWeek(page);
  await submitScope(page);
  await expect(page.getByText('Codex', { exact: true }).first()).toBeVisible();
  await button(page, /Поручить Codex · 3\s*ч/).click();
  await expect(
    page.getByRole('status').filter({ hasText: /у Codex: −4\s*ч/ }),
  ).toBeVisible();
  await expect(
    page.locator('[data-stage-note="Codex · не проверено"]').first(),
  ).toBeVisible();
  await button(page, TEAM.confirm).click();
  await button(page, 'Показать, как было у меня').click();
  await expect(
    page.getByRole('link', { name: 's-2026-12-02-07' }).first(),
  ).toBeVisible();
  await expect(page.locator('main [data-draft]')).toHaveCount(0);
});

test('chapter 2 keeps keyboard focus on a task as it moves in both directions', async ({
  page,
}) => {
  await beginWeek(page);
  await submitScope(page);
  const task = page.locator('[data-flip="core"]');
  const delegate = task.getByRole('button', { name: /^Поручить Codex/ });
  await delegate.focus();
  await page.keyboard.press('Enter');
  await expect(task).toHaveAttribute('data-executor', 'ai');
  const takeBack = task.getByRole('button', { name: TEAM.takeBack });
  await expect(takeBack).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(task).toHaveAttribute('data-executor', 'self');
  await expect(delegate).toBeFocused();
});

test('the whole week reaches the recap without horizontal scroll', async ({
  page,
}) => {
  await beginWeek(page);
  await submitScope(page);
  await noHorizontalScroll(page);
  await button(page, TEAM.allAi).click();
  await submitAssignments(page);
  await replayBackCase(page);
  await openReviewPlan(page);
  await button(page, decisionCopy.skipReview).click();
  await nextAfterReview(page).click();
  await openTitle(page, 4, chapterHeadings[3]);
  await noHorizontalScroll(page);

  await button(page, /^Мобильная адаптация /).click();
  const layerCaption = page.getByText('Сравнение · Мобильная адаптация');
  await expect(layerCaption).toBeVisible();
  expect((await layerCaption.boundingBox())!.width).toBeGreaterThan(50);
  await expect(page.locator('figure[data-mode="side"]')).toBeVisible();
  await layerToggle(page, 'mobile', 'Добавить').click();
  await expect(
    page.getByRole('status').filter({ hasText: /в релизе: −3\s*ч/ }),
  ).toBeVisible();
  await submitLayers(page);
  await button(page, decisionCopy.run).click();
  await expect(
    page.getByRole('heading', { name: decisionCopy.resultHeading }),
  ).toBeVisible();
  await button(page, COPY.ship).click();
  await button(page, decisionCopy.confirmShip).click();

  const recap = page.getByRole('region', { name: 'Пять решений вашей недели' });
  await expect(recap.getByRole('heading', { level: 3 })).toHaveCount(5);
  await expect(recap.getByText(/не проверили|пропустили/i)).toBeVisible();
  await expect(page.locator('[data-week="my-week"]')).toContainText('25,5');
  await expect(
    page.getByRole('region', { name: 'Ваша неделя / Моя неделя' }),
  ).toHaveCount(1);
  await noHorizontalScroll(page);
});
