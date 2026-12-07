import { expect, test, type Page } from '@playwright/test';
import { decodeRunQuery, withRunQuery } from '../src/app/runUrl';
import { fiveStory } from '../src/chapters/story/five.ru';
import { POLISH, PROOF_FOUR } from '../src/chapters/story/four.ru';
import { threeStory } from '../src/chapters/story/three.ru';
import { FEATURE_BY_ID, LAYER_BY_ID } from '../src/content/scenario.ru';
import { COPY } from '../src/content/copy.ru';
import { decisionCopy } from '../src/content/decisionsCopy.ru';
import { FEATURED_CASE } from '../src/content/featuredCase.ru';
import {
  ALL_AI_NO_REVIEW,
  ALL_SELF_MIN,
  BALANCED_CLEAN,
  createRun,
  MAX_FEATURES,
} from '../src/engine/presets';
import {
  activeDefects,
  hoursUsed,
  predictedFindings,
} from '../src/engine/selectors';
import type { RunState } from '../src/engine/types';
import { JOURNAL, RULER } from '../src/p73/story.ru';
import {
  confirmAssignments,
  continueAfterScope,
  chapterHeadings,
  layerToggle,
  nextAfterReview,
  openReviewPlan,
  replayBackCase,
  submitLayers,
} from './productionJourney';

const route = (day: number, state: RunState) =>
  `/#/day/${day}?${withRunQuery('', state)}`;
const runAt = (page: Page) =>
  decodeRunQuery(new URL(page.url()).hash.split('?')[1] ?? '').state;

test('budget segments preserve their width and expose exact short values', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const day2: RunState = {
    ...ALL_AI_NO_REVIEW,
    step: 'day2',
    furthest: 'day2',
  };
  await page.goto(route(2, day2));
  const ruler = page
    .getByRole('figure')
    .filter({ hasText: 'Модельные часы сборки' });
  await expect(ruler).toBeVisible();
  await page.evaluate(() => document.fonts.ready.then(() => undefined));

  for (const width of [320, 375, 1366]) {
    await page.setViewportSize({ width, height: 812 });
    await expect
      .poll(() =>
        ruler.evaluate((figure) => {
          const track =
            figure.querySelector<HTMLElement>('[data-ruler-track]')!;
          const segments = [
            ...track.querySelectorAll<HTMLElement>('[data-ruler-segment]'),
          ];
          const proportionate = segments.every((segment) => {
            const proportionalWidth =
              (Number(segment.dataset.hours) / 42) * track.clientWidth;
            return (
              Math.abs(
                segment.getBoundingClientRect().width - proportionalWidth,
              ) < 1
            );
          });
          let visible = 0;
          const cropped = segments.filter((segment) => {
            const value = segment.querySelector<HTMLElement>(
              '[data-ruler-number]',
            )!;
            if (getComputedStyle(value).display === 'none') return false;
            visible += 1;
            const text = document.createRange();
            text.selectNodeContents(value);
            return text.getBoundingClientRect().width > segment.clientWidth - 1;
          });
          return {
            segments: segments.length,
            proportionate,
            cropped: cropped.length,
            hasInlineAndFallback: visible > 0 && visible < segments.length,
          };
        }),
      )
      .toEqual({
        segments: day2.kept.length,
        proportionate: true,
        cropped: 0,
        hasInlineAndFallback: true,
      });
    const breakdown = ruler.getByRole('button', { name: 'Расчёт часов' });
    await breakdown.press('Enter');
    const details = page.getByRole('dialog', { name: 'Расчёт часов' });
    await expect(
      details.getByText('0,5 ч', { exact: true }).first(),
    ).toBeVisible();
    await expect(
      details.getByText('1,5 ч', { exact: true }).first(),
    ).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(details).toBeHidden();
    await expect(breakdown).toBeFocused();
  }
  expect(runAt(page)).toEqual(day2);
});

test('a full manual plan keeps the over-budget total and breakdown inside a narrow viewport', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const day2: RunState = { ...createRun(), step: 'day2', furthest: 'day2' };
  await page.setViewportSize({ width: 320, height: 812 });
  await page.goto(route(2, day2));
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const ruler = page
    .getByRole('figure')
    .filter({ hasText: 'Модельные часы сборки' });
  const total = ruler.locator('figcaption strong');
  const calculation = ruler.getByRole('button', { name: 'Расчёт часов' });
  await expect(total).toHaveText(/41,5\sч из 30\sч · не помещается 11,5\sч/);
  for (const width of [320, 375]) {
    await page.setViewportSize({ width, height: 812 });
    await expect(calculation).toBeInViewport({ ratio: 1 });
    expect(
      await total.evaluate((element) => {
        const text = document.createRange();
        text.selectNodeContents(element);
        const value = text.getBoundingClientRect();
        const caption = element.closest('figcaption')!.getBoundingClientRect();
        return value.left >= caption.left && value.right <= caption.right + 1;
      }),
    ).toBe(true);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  }
});

test('scope estimates and bulk assignments reflect reversible visitor choices', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const fullScope = { ...createRun(), step: 'day1', furthest: 'day1' } as const;
  await page.goto(route(1, fullScope));
  const ideas = page.getByRole('region', {
    name: 'Идеи, которые просятся в релиз',
  });
  const ruler = page.getByRole('figure').filter({ hasText: RULER.label });
  const manualTotal = ruler.locator('figcaption strong');
  const scaleMarkers = ruler.locator('[data-protected-ruler] > span');
  const journal = page.getByRole('region', {
    name: JOURNAL.title,
    includeHidden: true,
  });
  await expect(manualTotal).toHaveText(/41,5\sч вручную/);
  await expect(manualTotal).toBeVisible();
  await expect(scaleMarkers.getByText(/с AI ≈ 17\sч/)).toBeVisible();
  const chat = ideas.locator('[data-idea="chat"]');
  const chatInStage = page.locator('[data-preview-block="chat"]');
  await expect(chat).toHaveAttribute('aria-pressed', 'true');
  await expect(chatInStage).toHaveCount(1);
  await chat.click();
  await expect(chat).toHaveAttribute('aria-pressed', 'false');
  await expect(chatInStage).toHaveCount(0);
  await expect(manualTotal).toHaveText(/33,5\sч вручную/);
  await expect(manualTotal).toBeVisible();
  await expect(scaleMarkers.getByText(/с AI ≈ 14\sч/)).toBeVisible();
  await expect(journal.getByText(/убрано «AI-чат.+−8\sч/)).toBeAttached();
  await expect.poll(() => runAt(page).kept.length).toBe(11);
  await chat.click();
  await expect(chat).toHaveAttribute('aria-pressed', 'true');
  await expect(chatInStage).toHaveCount(1);
  await expect(journal.getByText(/добавлено «AI-чат.+\+8\sч/)).toBeAttached();
  await expect.poll(() => runAt(page).kept.length).toBe(12);

  await page
    .getByRole('button', { name: 'Утвердить план', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Показать, как решил я', exact: true })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Я не взял ни одной из шести идей' }),
  ).toBeFocused();
  await continueAfterScope(page).click();
  await expect(page).toHaveURL(/#\/day\/2\?/);

  const confirm = confirmAssignments(page);
  const assigned = page.locator('[data-flip][data-executor="ai"]');
  const manual = page.locator('[data-flip][data-executor="self"]');
  await expect(confirm).toBeDisabled();
  await expect(confirm).toHaveAccessibleDescription(/Сверх бюджета на 11,5/);
  await expect(
    page.getByRole('status').filter({ hasText: /Сверх бюджета на 11,5/ }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Поручить всё AI' }).click();
  await expect(assigned).toHaveCount(12);
  await expect(
    page.getByRole('status').filter({ hasText: /Останется 13\sч/ }),
  ).toBeVisible();
  await expect.poll(() => hoursUsed(runAt(page))).toBe(17);
  await expect(confirm).toBeEnabled();
  const journey = page.locator('[data-flip="journey"]');
  await journey
    .getByRole('button', { name: 'Забрать себе', exact: true })
    .click();
  await expect(assigned).toHaveCount(11);
  await expect(journey).toHaveAttribute('data-executor', 'self');
  await expect.poll(() => hoursUsed(runAt(page))).toBe(21);
  await page.reload();
  await expect(assigned).toHaveCount(11);
  await expect(journey).toHaveAttribute('data-executor', 'self');
  await page.getByRole('button', { name: 'Поручить всё AI' }).click();
  await page.getByRole('button', { name: 'Всё сделаю сам' }).click();
  await expect(manual).toHaveCount(12);
  await expect(confirm).toBeDisabled();
  await page.getByRole('button', { name: 'Вернуться к плану' }).click();
  await expect(page).toHaveURL(/#\/day\/1\?/);
  await expect(ideas).toBeVisible();
  await expect(chat).toHaveAttribute('aria-pressed', 'true');
});

test('moving AI task cards leave the confirmation button clickable', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const day2 = { ...ALL_SELF_MIN, step: 'day2', furthest: 'day2' } as const;
  await page.goto(route(2, day2));
  await page.getByRole('button', { name: /^Поручить Codex · 3\s*ч$/ }).click();
  const bulk = page.getByRole('button', {
    name: 'Поручить всё AI',
    exact: true,
  });
  await bulk.scrollIntoViewIfNeeded();
  const confirmation = confirmAssignments(page);
  const samples = await page.evaluate(
    ({ handoff, confirm }) => {
      if (
        !(handoff instanceof HTMLButtonElement) ||
        !(confirm instanceof HTMLButtonElement)
      )
        throw new Error('Missing delegation controls');
      handoff.click();
      return new Promise<{ checked: number; covered: string[] }>((resolve) => {
        const result = { checked: 0, covered: [] as string[] };
        const start = performance.now();
        function sample() {
          const moving = [...document.querySelectorAll('[data-flip]')].some(
            (card) =>
              card.getAnimations().some((a) => a.playState === 'running'),
          );
          const { left, top, width, height } = confirm.getBoundingClientRect();
          const hit = document.elementFromPoint(
            left + width / 2,
            top + height / 2,
          );
          if (moving && hit) {
            result.checked++;
            if (!confirm.contains(hit)) {
              result.covered.push(
                hit.closest('button')?.textContent?.trim() ?? hit.tagName,
              );
            }
          }
          if (performance.now() - start < 650) requestAnimationFrame(sample);
          else resolve(result);
        }
        requestAnimationFrame(sample);
      });
    },
    {
      handoff: await bulk.elementHandle(),
      confirm: await confirmation.elementHandle(),
    },
  );
  expect(samples.checked).toBeGreaterThan(0);
  expect(samples.covered).toEqual([]);
  await expect(page.locator('[data-flip][data-executor="ai"]')).toHaveCount(
    day2.kept.length,
  );
  await confirmation.click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Конец второй главы',
  );
});

test('the real bug case offers a keyboard hint and focuses the result without conflating defects', async ({
  page,
}) => {
  const day3: RunState = {
    ...ALL_AI_NO_REVIEW,
    step: 'day3',
    furthest: 'day3',
    featuredReview: 'pending',
  };
  await page.goto(route(3, day3));
  const original = page.url();
  const replay = page.locator('[data-back-replay]');
  const hunt = page.getByRole('region', { name: decisionCopy.featured });
  const projectProof = page.getByRole('heading', {
    name: 'Как проверили переход в проекте',
  });
  await expect(hunt).toBeHidden();
  await expect(projectProof).toHaveCount(0);
  await replay
    .getByRole('button', { name: 'Назад в реконструкции' })
    .press('Enter');
  await expect(replay).toHaveAttribute('data-back-replay', 'loop');
  const reconstructedScreen = page.locator('[data-back-replay-screen]');
  await expect(reconstructedScreen).toHaveAttribute(
    'data-back-replay-screen',
    'finale',
  );
  await replay.getByRole('button', { name: 'Найти причину' }).click();
  await expect(replay).toHaveAttribute('data-back-replay', 'cause');
  await expect(page).toHaveURL(original);
  await replay
    .locator('summary')
    .filter({ hasText: 'Разобрать причину в коде' })
    .click();
  await expect(hunt.locator('[data-provenance="real"]')).toBeVisible();
  const hint = hunt.getByRole('button', {
    name: decisionCopy.hint,
    exact: true,
  });
  const hotspots = FEATURED_CASE.hotspots ?? [];
  const caseLines = FEATURED_CASE.code!.text.split('\n');
  for (const { lines, label } of hotspots) {
    const number = lines!.from;
    const option = hunt.getByRole('button', {
      name: decisionCopy.codeLine(number),
      exact: true,
    });
    await expect(option).toHaveAccessibleDescription(
      caseLines[number - 1]!.trim(),
    );
    await expect(
      hunt.getByRole('button', {
        name: `${label} · ${decisionCopy.codeLine(number)}`,
      }),
    ).toHaveCount(0);
  }
  await hint.focus();
  await page.keyboard.press('Enter');
  await expect(hint).toHaveAttribute('aria-pressed', 'true');
  await expect(
    hunt.getByRole('status').filter({ hasText: decisionCopy.hintRegion }),
  ).toBeVisible();
  const wrong = hunt.getByRole('button', {
    name: decisionCopy.codeLine(
      hotspots.find(({ correct }) => !correct)!.lines!.from,
    ),
    exact: true,
  });
  await page.keyboard.press('Tab');
  await expect(wrong).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(
    hunt
      .getByRole('status')
      .filter({ hasText: /Запись в истории создаёт вызов/i }),
  ).toBeVisible();
  const correct = hunt.getByRole('button', {
    name: decisionCopy.codeLine(
      hotspots.find(({ correct }) => correct)!.lines!.from,
    ),
    exact: true,
  });
  await page.keyboard.press('Tab');
  await expect(correct).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(
    hunt.getByRole('status').filter({ hasText: 'Причина найдена.' }),
  ).toBeFocused();
  await expect(hunt.getByText(/replace: true/)).toBeVisible();
  await expect(page).toHaveURL(original);
  await replay
    .getByRole('button', { name: 'Применить исправление в реконструкции' })
    .click();
  await expect(replay).toHaveAttribute('data-back-replay', 'corrected');
  await expect(reconstructedScreen).toHaveAttribute(
    'data-back-replay-screen',
    'finale',
  );
  const verifyBack = replay.getByRole('button', {
    name: 'Назад после исправления',
  });
  await expect(verifyBack).toBeFocused();
  await verifyBack.press('Enter');
  await expect(replay).toHaveAttribute('data-back-replay', 'fixed');
  await expect(reconstructedScreen).toHaveAttribute(
    'data-back-replay-screen',
    'day5',
  );
  await expect(projectProof).toHaveCount(0);
  await replay.getByRole('button', { name: 'Как было в проекте' }).click();
  await expect(projectProof).toBeFocused();
  await expect(page.getByText(threeStory.plan.handoff)).toBeVisible();
  await expect(page).toHaveURL(original);
  await openReviewPlan(page);
  await expect(
    page.getByRole('heading', { name: threeStory.plan.heading }),
  ).toBeFocused();
  await expect(
    page
      .getByRole('list', { name: 'Этапы третьей главы' })
      .locator('[aria-current="step"]'),
  ).toContainText('Ваш план ревью');
  const plan = page.getByRole('region', { name: 'Ревью в вашем плане' });
  await expect(plan.getByText(/18 × 18 px/)).toBeVisible();
  await expect(nextAfterReview(page)).toBeDisabled();
  await expect(nextAfterReview(page)).toHaveAccessibleDescription(
    threeStory.plan.gate,
  );
  await plan.getByRole('button', { name: /^Учесть ревью/ }).click();
  await expect(nextAfterReview(page)).toBeEnabled();
});

test('a Chapter 3 plan with zero AI tasks can go straight to Chapter 4', async ({
  page,
}) => {
  const day3: RunState = { ...ALL_SELF_MIN, step: 'day3', furthest: 'day3' };
  await page.goto(route(3, day3));
  const plan = page.getByRole('region', { name: 'Ревью в вашем плане' });
  await expect(plan.getByRole('status')).toHaveText(threeStory.plan.noAI);
  const summary = plan.getByRole('region', { name: threeStory.plan.summary });
  await expect(
    summary.getByText('Ревью задач AI', { exact: true }),
  ).toBeVisible();
  await expect(
    summary.getByText('Не требуется', { exact: true }),
  ).toBeVisible();
  await expect(summary).not.toContainText('0 из 0');
  await expect(plan.getByRole('checkbox')).toHaveCount(0);
  await expect(nextAfterReview(page)).toBeEnabled();
  await nextAfterReview(page).click();
  await expect(page).toHaveURL(/#\/day\/4\?/);
  expect(runAt(page)?.reviewed).toEqual([]);
});

test('a same-tab saved Chapter 3 follows its own stage and keeps a reopened review choice visible', async ({
  page,
}) => {
  await page.goto(route(5, ALL_AI_NO_REVIEW));
  await expect(
    page.getByRole('heading', { name: chapterHeadings[4], exact: true }),
  ).toBeVisible();
  const day3: RunState = {
    ...ALL_AI_NO_REVIEW,
    step: 'day3',
    furthest: 'day3',
  };
  await page.goto(route(3, { ...day3, featuredReview: 'pending' }));
  await expect(
    page.getByRole('heading', { name: chapterHeadings[2], exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Назад в реконструкции' }),
  ).toBeVisible();

  await page.goto(route(3, { ...day3, featuredReview: 'found' }));
  const plan = page.getByRole('region', { name: 'Ревью в вашем плане' });
  await expect(plan).toBeVisible();
  await plan.getByRole('button', { name: 'Отменить ревью' }).click();
  await expect(plan).toBeVisible();
  await expect(nextAfterReview(page)).toBeDisabled();
  await expect(
    plan.getByRole('button', { name: decisionCopy.skipReview }),
  ).toBeVisible();
  await expect.poll(() => runAt(page).featuredReview).toBe('pending');
});

test('mixed AI reviews are visible and optional, and the next task and browser history keep the plan usable', async ({
  page,
}) => {
  const day3: RunState = {
    ...ALL_SELF_MIN,
    step: 'day3',
    furthest: 'day3',
    executors: { core: 'ai', workflow: 'ai' },
  };
  await page.goto(route(3, day3));
  const plan = page.getByRole('region', { name: 'Ревью в вашем плане' });
  await expect(plan.getByRole('status')).toHaveText(
    threeStory.plan.decisionCount(2, 2),
  );
  await expect(nextAfterReview(page)).toHaveAccessibleDescription(
    threeStory.plan.exitRisk(2, true),
  );
  const core = FEATURE_BY_ID.core;
  await plan
    .getByRole('button', { name: threeStory.plan.nextTask(core.title) })
    .click();
  await expect(
    plan.getByRole('heading', { name: core.title, exact: true }),
  ).toBeFocused();
  await expect(
    plan.getByRole('heading', { name: core.title, exact: true }),
  ).toBeInViewport();
  const review = plan.getByRole('checkbox').first();
  await expect(review).toBeVisible();
  await review.check();
  await expect.poll(() => runAt(page)?.reviewed).toEqual(['core']);
  expect(hoursUsed(runAt(page)!)).toBe(
    hoursUsed(day3) + core.aiFailure.reviewHours,
  );
  await expect(plan.getByRole('status')).toHaveText(
    threeStory.plan.decisionCount(1, 2),
  );
  await expect(nextAfterReview(page)).toHaveAccessibleDescription(
    threeStory.plan.exitRisk(1, true),
  );
  await nextAfterReview(page).click();
  await expect(page).toHaveURL(/#\/day\/4\?/);
  await page.goBack();
  await expect(plan.getByRole('status')).toHaveText(
    threeStory.plan.decisionCount(1, 2),
  );
  await expect(review).toBeChecked();
  await page.reload();
  await expect(review).toBeChecked();
  await expect(nextAfterReview(page)).toBeEnabled();

  await page.goto(
    route(3, {
      ...runAt(page),
      step: 'day3',
      furthest: 'day5',
      fixedDefects: ['workflow'],
    }),
  );
  await expect(nextAfterReview(page)).toHaveAccessibleDescription(
    threeStory.plan.exitRisk(1, false),
  );
  await plan
    .getByRole('button', {
      name: threeStory.plan.nextTask(FEATURE_BY_ID.workflow.title),
    })
    .click();
  await expect(
    page.locator('[data-stage-note="Исправление учтено"]').first(),
  ).toBeVisible();
});

test('an unaffordable featured review still has a visible route to Chapter 4', async ({
  page,
}) => {
  const day3: RunState = {
    ...ALL_SELF_MIN,
    kept: [...ALL_SELF_MIN.kept, 'chat', 'scene3d', 'darkTheme'],
    step: 'day3',
    furthest: 'day3',
    executors: { journey: 'ai' },
  };
  expect(hoursUsed(day3)).toBe(30);
  await page.goto(route(3, day3));
  await page
    .getByRole('button', { name: 'Пропустить реконструкцию', exact: true })
    .click();
  const plan = page.getByRole('region', { name: 'Ревью в вашем плане' });
  await expect(
    plan.getByText(threeStory.plan.decisionCount(1, 1)),
  ).toBeVisible();
  const include = plan.getByRole('button', { name: /^Учесть ревью/ });
  await expect(include).toBeDisabled();
  await expect(include).toHaveAccessibleDescription(/Доступно 0\sч/);
  await expect(nextAfterReview(page)).toBeDisabled();
  await expect(nextAfterReview(page)).toHaveAccessibleDescription(
    threeStory.plan.gate,
  );
  await plan
    .getByRole('button', { name: decisionCopy.skipReview, exact: true })
    .click();
  await expect(nextAfterReview(page)).toBeEnabled();
  expect(runAt(page)?.featuredReview).toBe('skipped');
  await nextAfterReview(page).click();
  await expect(page).toHaveURL(/#\/day\/4\?/);
});

test('quality controls compare preview geometry and recover the same model budget', async ({
  page,
}) => {
  const day4: RunState = { ...BALANCED_CLEAN, step: 'day4', furthest: 'day4' };
  await page.goto(route(4, day4));
  await page.getByRole('button', { name: /^Мобильная адаптация(?!:)/ }).click();
  await expect(page.getByText('Сравнение · Мобильная адаптация')).toBeVisible();
  const comparison = page.locator('figure[data-mode="side"]');
  const switcher = comparison.getByRole('group', { name: 'Показать страницу' });
  const before = comparison.locator(
    '[data-side="before"] [data-preview][data-layer-mobile="off"]',
  );
  const after = comparison.locator(
    '[data-side="after"] [data-preview][data-layer-mobile="on"]',
  );
  const narrow = await switcher.isVisible();
  if (narrow) {
    await expect(before).toBeHidden();
    await switcher.getByRole('button', { name: 'Без слоя' }).press('Space');
    await expect(
      switcher.getByRole('button', { name: 'Без слоя' }),
    ).toHaveAttribute('aria-pressed', 'true');
    await expect(after).toBeHidden();
  }
  await expect(before).toBeVisible();
  const scale = (preview: typeof before) =>
    preview.evaluate((element) =>
      Number(getComputedStyle(element).getPropertyValue('--preview-scale')),
    );
  await expect.poll(() => scale(before)).toBeGreaterThan(0);
  const phoneScale = await scale(before);
  expect(
    await before.evaluate(
      (preview) => preview.scrollWidth > preview.clientWidth,
    ),
  ).toBe(true);
  if (narrow)
    await switcher.getByRole('button', { name: 'Со слоем' }).press('Space');
  await expect(after).toBeVisible();
  await expect.poll(() => scale(after)).toBeCloseTo(phoneScale);
  expect(
    await after.evaluate(
      (preview) => preview.scrollWidth <= preview.clientWidth,
    ),
  ).toBe(true);

  await page
    .getByRole('button', { name: new RegExp(`^${LAYER_BY_ID.a11y.title} `) })
    .click();
  const wipe = page.getByRole('slider', { name: 'Граница до и после' });
  await wipe.press('Home');
  await expect(wipe).toHaveValue('0');
  await wipe.press('End');
  await expect(wipe).toHaveValue('100');

  const remove = layerToggle(page, 'mobile', 'Убрать');
  const add = layerToggle(page, 'mobile', 'Добавить');
  await expect(remove).toHaveAttribute('aria-pressed', 'true');
  await remove.press('Space');
  await expect(add).toHaveAttribute('aria-pressed', 'false');
  await expect(
    page.getByRole('status').filter({ hasText: /\+3\sч свободно/ }),
  ).toBeVisible();
  await expect.poll(() => hoursUsed(runAt(page))).toBe(25);
  await expect.poll(() => runAt(page).layers.includes('mobile')).toBe(false);
  await add.press('Space');
  await expect(remove).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => hoursUsed(runAt(page))).toBe(28);
  await expect.poll(() => runAt(page).layers.includes('mobile')).toBe(true);
});

test('an unaffordable layer leaves the release unchanged and explains how to continue', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const day4: RunState = {
    ...ALL_SELF_MIN,
    kept: [...ALL_SELF_MIN.kept, 'chat', 'darkTheme', 'sound'],
    step: 'day4',
    furthest: 'day4',
  };
  expect(hoursUsed(day4)).toBe(30);
  await page.goto(route(4, day4));
  await page.getByRole('button', { name: /^Мобильная адаптация(?!:)/ }).click();
  const comparison = page.locator('figure[data-mode="side"]');
  await expect(comparison).toHaveAttribute('data-current', 'before');
  const add = layerToggle(page, 'mobile', 'Добавить');
  await add.scrollIntoViewIfNeeded();
  if (await add.isEnabled()) await add.press('Enter');
  const reason = page
    .getByText(
      /столько уже не осталось|не хватает часов|не помещается в бюджет|превысит бюджет|не укладывается в бюджет/i,
    )
    .first();
  await expect(reason).toBeInViewport();
  await expect
    .poll(() =>
      reason.evaluate((element) => element.getBoundingClientRect().height),
    )
    .toBeGreaterThan(10);
  await expect(add).toHaveAttribute('aria-pressed', 'false');
  await expect(comparison).toHaveAttribute('data-current', 'before');
  const switcher = comparison.getByRole('group', { name: POLISH.switch });
  await switcher.getByRole('button', { name: POLISH.after }).click();
  await expect(
    comparison.locator('[data-side="after"] [data-preview]'),
  ).toBeVisible();
  await expect(comparison).toHaveAttribute('data-current', 'before');
  expect(runAt(page).layers).toEqual([]);
  await expect(
    page.getByRole('button', { name: POLISH.confirm, exact: true }),
  ).toBeEnabled();
});

test('a short desktop can click the final quality layer without hitting confirmation', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1100, height: 650 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(
    route(4, { ...ALL_AI_NO_REVIEW, step: 'day4', furthest: 'day4' }),
  );
  const add = layerToggle(page, 'tests', 'Добавить');
  await expect(add).toBeVisible();
  const initial = (await add.boundingBox())!;
  await page.mouse.move(initial.x + initial.width / 2, 600);
  await page.mouse.wheel(0, Math.round(initial.y + initial.height / 2 - 626));
  await expect
    .poll(async () => {
      const box = (await add.boundingBox())!;
      return Math.abs(box.y + box.height / 2 - 626);
    })
    .toBeLessThan(3);
  const hit = await add.evaluate((button) => {
    const { x, y, width, height } = button.getBoundingClientRect();
    const center = { x: x + width / 2, y: y + height / 2 };
    return {
      ...center,
      inside: button.contains(document.elementFromPoint(center.x, center.y)),
    };
  });
  expect(hit.inside).toBe(true);
  await page.mouse.click(hit.x, hit.y);
  await expect(layerToggle(page, 'tests', 'Убрать')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(
    page.getByRole('heading', { name: PROOF_FOUR.title }),
  ).toHaveCount(0);
  await expect.poll(() => runAt(page).layers).toEqual(['tests']);
});

for (const height of [650, 651]) {
  test(`Chapter 4 confirmation scrolls the focused proof into view at 320 × ${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(
      route(4, { ...ALL_AI_NO_REVIEW, step: 'day4', furthest: 'day4' }),
    );
    const confirm = page.getByRole('button', {
      name: POLISH.confirm,
      exact: true,
    });
    await confirm.focus();
    await page.keyboard.press('Enter');
    const proof = page.getByRole('heading', { name: PROOF_FOUR.title });
    await expect(proof).toBeFocused();
    await expect(proof).toBeInViewport({ ratio: 1 });
    const centerIsVisible = await proof.evaluate((heading) => {
      const { x, y, width, height } = heading.getBoundingClientRect();
      return heading.contains(
        document.elementFromPoint(x + width / 2, y + height / 2),
      );
    });
    expect(centerIsVisible).toBe(true);
    expect(runAt(page).layers).toEqual([]);
    await page
      .getByRole('button', { name: PROOF_FOUR.reveal, exact: true })
      .click();
    await page
      .getByRole('button', { name: 'Изменить отделку', exact: true })
      .click();
    const polish = page.getByRole('heading', { name: POLISH.title });
    await expect(polish).toBeFocused();
    await expect(polish).toBeInViewport({ ratio: 1 });
    expect(
      await polish.evaluate((heading) => {
        const { x, y, width, height } = heading.getBoundingClientRect();
        return heading.contains(
          document.elementFromPoint(x + width / 2, y + height / 2),
        );
      }),
    ).toBe(true);
  });
}

test('the visual review can be included in the plan without opening code', async ({
  page,
}) => {
  const day3: RunState = {
    ...ALL_AI_NO_REVIEW,
    step: 'day3',
    furthest: 'day3',
    featuredReview: 'pending',
  };
  await page.goto(route(3, day3));
  await replayBackCase(page);
  await openReviewPlan(page);
  await page.getByRole('button', { name: /^Учесть ревью/ }).click();
  await expect(
    page.getByText('Проверка учтена.', { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('region', { name: decisionCopy.featured }),
  ).toBeHidden();
  await expect
    .poll(() => {
      const query = new URL(page.url()).hash.split('?')[1] ?? '';
      return decodeRunQuery(query).state.featuredReview;
    })
    .toBe('found');
  await expect(nextAfterReview(page)).toBeEnabled();
});

test('release labels both kinds of successful checks and explains unchecked release', async ({
  page,
}) => {
  await page.goto(route(5, BALANCED_CLEAN));
  const ship = page.getByRole('button', { name: COPY.ship, exact: true });
  const shipUnchecked = page.getByRole('button', {
    name: fiveStory.control.releaseUnchecked,
    exact: true,
  });
  const forecast = page.getByRole('group', {
    name: decisionCopy.forecastTitle,
  });
  await expect(
    forecast.getByText(decisionCopy.forecastCountLabel, { exact: false }),
  ).toBeVisible();
  await expect(forecast.getByText(decisionCopy.measuredCountLabel)).toHaveCount(
    0,
  );
  await expect(shipUnchecked).toHaveAccessibleDescription(
    /Выпуск без проверки использует прогноз модели/,
  );
  await page
    .getByRole('button', { name: decisionCopy.run, exact: true })
    .click();
  await expect(
    page.getByRole('heading', { name: decisionCopy.resultHeading }),
  ).toBeFocused();
  const measured = page.getByRole('region', {
    name: decisionCopy.measuredTitle,
  });
  const model = page.getByRole('region', { name: decisionCopy.modelTitle });
  await expect(
    measured.getByText(decisionCopy.checked, { exact: true }),
  ).toHaveCount(5);
  await expect(measured.locator('[data-provenance="measured"]')).toHaveCount(5);
  await expect(
    model.getByText(decisionCopy.checked, { exact: true }),
  ).toHaveCount(7);
  await expect(model.locator('[data-provenance="model"]')).toHaveCount(7);
  await page
    .getByRole('button', { name: fiveStory.control.goToReleaseDecision })
    .click();
  await expect(ship).toBeFocused();
  await expect(ship).toBeInViewport({ ratio: 1 });
  await expect(page).toHaveURL(/#\/day\/5\?/);

  await page.goto(route(5, ALL_AI_NO_REVIEW));
  await shipUnchecked.click();
  const checkFirst = page.getByRole('button', {
    name: fiveStory.control.checkFromConfirmation,
    exact: true,
  });
  await expect(checkFirst).toBeFocused();
  await expect(
    page.getByText(
      decisionCopy.confirmUnchecked(predictedFindings(ALL_AI_NO_REVIEW).length),
    ),
  ).toBeVisible();
  await page
    .getByRole('button', { name: decisionCopy.return, exact: true })
    .click();
  await expect(shipUnchecked).toBeFocused();
});

test('Back restores the chapter at its focused heading after a long proof', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const day4: RunState = { ...ALL_SELF_MIN, step: 'day4', furthest: 'day4' };
  const saved = route(4, day4);
  await page.goto(saved);
  await submitLayers(page);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    chapterHeadings[4],
  );
  await page.goBack();
  await expect(page).toHaveURL(saved);
  const heading = page.getByRole('heading', {
    name: chapterHeadings[3],
    level: 1,
  });
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport({ ratio: 1 });
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  expect(runAt(page)).toEqual(day4);
});

test('opening the unchecked link for the same Day 5 plan clears its results', async ({
  page,
}) => {
  const uncheckedRoute = route(5, ALL_AI_NO_REVIEW);
  const checkedRoute = route(5, { ...ALL_AI_NO_REVIEW, preflightRun: true });
  const run = page.getByRole('button', { name: decisionCopy.run, exact: true });
  const results = page.getByRole('heading', {
    name: decisionCopy.resultHeading,
  });

  await page.goto(uncheckedRoute);
  await run.click();
  await expect(results).toBeVisible();
  await expect(page).toHaveURL((url) => url.hash === checkedRoute.slice(1));

  await page.goto(uncheckedRoute);
  await expect(run).toBeEnabled();
  await expect(results).toBeHidden();

  await page.goBack();
  await expect(page).toHaveURL((url) => url.hash === checkedRoute.slice(1));
  await expect(results).toBeVisible();
});

test('returning to an unchecked Day 5 plan does not revive its earlier measurement', async ({
  page,
}) => {
  const uncheckedRoute = route(5, ALL_AI_NO_REVIEW);
  const checkedRoute = route(5, { ...ALL_AI_NO_REVIEW, preflightRun: true });
  const run = page.getByRole('button', { name: decisionCopy.run, exact: true });
  const results = page.getByRole('heading', {
    name: decisionCopy.resultHeading,
  });

  await page.goto(uncheckedRoute);
  await run.click();
  await expect(results).toBeVisible();
  await expect(page).toHaveURL((url) => url.hash === checkedRoute.slice(1));

  await page.goto(route(5, BALANCED_CLEAN));
  await expect(run).toBeEnabled();
  await expect(results).toBeHidden();

  await page.goto(uncheckedRoute);
  await expect(run).toBeEnabled();
  await expect(results).toBeHidden();
});

test('accepting a measured finding preserves it while fixing reruns measurements', async ({
  page,
}) => {
  await page.goto(route(5, MAX_FEATURES));
  await page
    .getByRole('button', { name: decisionCopy.run, exact: true })
    .click();
  const journey = page.locator('[data-finding-key="defect:journey"]');
  await expect(journey.locator('[data-provenance="measured"]')).toBeVisible();
  const report = page.getByRole('group', { name: decisionCopy.report });
  const count = (title: string) =>
    report.getByText(title, { exact: true }).locator('..').locator('dd');
  const expected = predictedFindings(MAX_FEATURES);
  const expectedMeasured = expected.filter(
    ({ detection }) => detection === 'dom',
  ).length;
  await expect(
    report.getByText(
      `${decisionCopy.defectsCountLabel} · ${activeDefects(MAX_FEATURES).length}.`,
      { exact: true },
    ),
  ).toBeVisible();
  await expect(count(decisionCopy.totalLabel)).toHaveText(
    String(expected.length),
  );
  await expect(count(decisionCopy.measuredCountLabel)).toHaveText(
    String(expectedMeasured),
  );
  await expect(count(decisionCopy.ruleCountLabel)).toHaveText(
    String(expected.length - expectedMeasured),
  );
  await expect(count(decisionCopy.openCountLabel)).toHaveText(
    String(expected.length),
  );
  await journey
    .getByRole('button', { name: decisionCopy.accept, exact: true })
    .click();
  await expect(
    journey.getByText(decisionCopy.accepted, { exact: true }),
  ).toBeFocused();
  await expect(count(decisionCopy.totalLabel)).toHaveText(
    String(expected.length),
  );
  await expect(count(decisionCopy.acceptedCountLabel)).toHaveText('1');
  await expect(count(decisionCopy.openCountLabel)).toHaveText(
    String(expected.length - 1),
  );
  await journey.getByRole('button', { name: /^Исправить/ }).click();
  await expect(
    page.getByRole('heading', { name: decisionCopy.resultHeading }),
  ).toBeFocused();
  await expect(journey).toHaveCount(0);
  const resolved = page.locator('[data-resolved-finding="defect:journey"]');
  await expect(resolved).toContainText('Устранено после повторной проверки.');
  await expect(resolved.locator('[data-provenance="measured"]')).toBeVisible();
  const compare = resolved.getByRole('button', { name: 'Сравнить до и после' });
  await compare.click();
  const comparison = page.locator('[data-inspection-mode="repair"]');
  await expect(comparison).toHaveAttribute('data-inspection-view', 'after');
  await expect(
    comparison.locator('[data-inspection-target-state="repaired"]'),
  ).toHaveAttribute('data-inspection-target', 'defect:journey');
  await comparison.getByRole('button', { name: 'До исправления' }).click();
  await expect(comparison).toHaveAttribute('data-inspection-view', 'before');
  await expect(
    comparison.locator('[data-inspection-target-state="open"]'),
  ).toHaveAttribute('data-inspection-target', 'defect:journey');
  await comparison.getByRole('button', { name: 'После исправления' }).click();
  await expect(comparison).toHaveAttribute('data-inspection-view', 'after');
  await page.keyboard.press('Escape');
  await expect(compare).toBeFocused();
  await expect(
    report.getByText(
      `${decisionCopy.defectsCountLabel} · ${activeDefects(MAX_FEATURES).length - 1}.`,
      { exact: true },
    ),
  ).toBeVisible();
  await expect(count(decisionCopy.measuredCountLabel)).toHaveText(
    String(expectedMeasured - 1),
  );
  await expect(count(decisionCopy.acceptedCountLabel)).toHaveText('0');
});
