import { expect, test, type Page } from '@playwright/test';
import { decodeRunQuery, withRunQuery } from '../src/app/runUrl';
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
import {
  confirmAssignments,
  layerToggle,
  nextAfterReview,
} from './productionJourney';

const route = (day: number, state: RunState) =>
  `/#/day/${day}?${withRunQuery('', state)}`;
const runAt = (page: Page) =>
  decodeRunQuery(new URL(page.url()).hash.split('?')[1] ?? '').state;

test('scope estimates and bulk assignments reflect reversible visitor choices', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const fullScope = { ...createRun(), step: 'day1', furthest: 'day1' } as const;
  await page.goto(route(1, fullScope));
  const ideas = page.getByRole('region', {
    name: 'Идеи, которые просятся в релиз',
  });
  const ruler = page
    .getByRole('figure')
    .filter({ hasText: 'Часы недели · вручную' });
  await expect(ruler.getByText(/41,5\sч из 30\sч/)).toBeVisible();
  await expect(ruler.getByText(/с AI ≈ 17\sч/)).toBeVisible();
  const chat = ideas.locator('[data-idea="chat"]');
  const chatInStage = page.locator('[data-preview-block="chat"]');
  await expect(chat).toHaveAttribute('aria-pressed', 'true');
  await expect(chatInStage).toHaveCount(1);
  await chat.click();
  await expect(chat).toHaveAttribute('aria-pressed', 'false');
  await expect(chatInStage).toHaveCount(0);
  await expect(ruler.getByText(/33,5\sч из 30\sч/)).toBeVisible();
  await expect(ruler.getByText(/с AI ≈ 14\sч/)).toBeVisible();
  await expect(ideas.getByRole('status')).toContainText(/убрано: −8\sч/);
  await expect.poll(() => runAt(page).kept.length).toBe(11);
  await chat.click();
  await expect(chat).toHaveAttribute('aria-pressed', 'true');
  await expect(chatInStage).toHaveCount(1);
  await expect(ideas.getByRole('status')).toContainText(/добавлено: \+8\sч/);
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
  await page
    .getByRole('button', { name: 'К второй главе', exact: true })
    .click();
  await expect(page).toHaveURL(/#\/day\/2\?/);

  const confirm = confirmAssignments(page);
  const assigned = page.locator('[data-flip][data-executor="ai"]');
  const manual = page.locator('[data-flip][data-executor="self"]');
  await expect(confirm).toBeDisabled();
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
  await expect(hunt).toBeHidden();
  await replay.getByRole('button', { name: 'Назад в реконструкции' }).click();
  await expect(replay).toHaveAttribute('data-back-replay', 'loop');
  await expect(replay.locator('[data-back-replay-screen]')).toHaveAttribute(
    'data-back-replay-screen',
    'finale',
  );
  await replay
    .getByRole('button', { name: 'Показать после исправления' })
    .click();
  await expect(replay).toHaveAttribute('data-back-replay', 'fixed');
  await expect(replay.locator('[data-back-replay-screen]')).toHaveAttribute(
    'data-back-replay-screen',
    'day5',
  );
  await expect(page).toHaveURL(original);
  await replay.getByRole('button', { name: 'Разобрать код' }).click();
  await expect(hunt.locator('[data-provenance="real"]')).toBeVisible();
  await expect(
    hunt
      .getByRole('complementary', { name: 'Последствия в симуляции' })
      .getByText(/18 × 18 px/),
  ).toBeVisible();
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
    hunt.getByRole('status').filter({ hasText: decisionCopy.reviewFound }),
  ).toBeFocused();
  await expect(hunt.getByText(/replace: true/)).toBeVisible();
  await expect(nextAfterReview(page)).toBeEnabled();
});

test('quality controls compare preview geometry and recover the same model budget', async ({
  page,
}) => {
  const day4: RunState = { ...BALANCED_CLEAN, step: 'day4', furthest: 'day4' };
  await page.goto(route(4, day4));
  await page.getByRole('button', { name: /^Мобильная адаптация(?!:)/ }).click();
  await expect(
    page.getByText('Демонстрация слоя: Мобильная адаптация'),
  ).toBeVisible();
  // A layout-changing layer is compared side by side (a switch on a
  // narrow screen), never cut by the shutter.
  await expect(page.locator('figure[data-mode="side"]')).toBeVisible();
  await expect(
    page.getByRole('slider', { name: 'Граница до и после' }),
  ).toHaveCount(0);
  const before = page.locator(
    '[data-side="before"] [data-preview][data-layer-mobile="off"]',
  );
  const after = page.locator(
    '[data-side="after"] [data-preview][data-layer-mobile="on"]',
  );
  await expect(before).toHaveCount(1);
  await expect(after).toHaveCount(1);
  const pages = page.getByRole('group', { name: 'Показать страницу' });
  const narrow = await pages.isVisible();
  const show = async (label: 'Без слоя' | 'Со слоем') => {
    if (narrow) await pages.getByRole('button', { name: label }).click();
  };
  const scale = (preview: typeof before) =>
    preview.evaluate((element) =>
      Number(getComputedStyle(element).getPropertyValue('--preview-scale')),
    );
  await show('Без слоя');
  await expect.poll(() => scale(before)).toBeGreaterThan(0);
  const phoneScale = await scale(before);
  expect(
    await before.evaluate(
      (preview) => preview.scrollWidth > preview.clientWidth,
    ),
  ).toBe(true);
  await expect(page.getByText('шире экрана →')).toBeVisible();
  await show('Со слоем');
  await expect.poll(() => scale(after)).toBeCloseTo(phoneScale);
  expect(
    await after.evaluate(
      (preview) => preview.scrollWidth <= preview.clientWidth,
    ),
  ).toBe(true);

  // A layer that keeps the layout uses the shutter.
  await page.getByRole('button', { name: /^Доступность(?!:)/ }).click();
  const wipe = page.getByRole('slider', { name: 'Граница до и после' });
  await wipe.press('Home');
  await expect(wipe).toHaveValue('0');
  await wipe.press('End');
  await expect(wipe).toHaveValue('100');
  await page.getByRole('button', { name: /^Мобильная адаптация(?!:)/ }).click();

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
  const replay = page.locator('[data-back-replay]');
  await replay.getByRole('button', { name: 'Назад в реконструкции' }).click();
  await replay
    .getByRole('button', { name: 'Показать после исправления' })
    .click();
  await replay.getByRole('button', { name: /^Учесть ревью/ }).click();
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
  const forecast = page.getByRole('group', {
    name: decisionCopy.forecastTitle,
  });
  await expect(
    forecast.getByText(decisionCopy.forecastCountLabel, { exact: false }),
  ).toBeVisible();
  await expect(forecast.getByText(decisionCopy.measuredCountLabel)).toHaveCount(
    0,
  );
  await expect(ship).toHaveAccessibleDescription(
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

  await page.goto(route(5, ALL_AI_NO_REVIEW));
  await ship.click();
  const confirm = page.getByRole('button', {
    name: decisionCopy.confirmShip,
    exact: true,
  });
  await expect(confirm).toBeFocused();
  await expect(
    page.getByText(
      decisionCopy.confirmUnchecked(predictedFindings(ALL_AI_NO_REVIEW).length),
    ),
  ).toBeVisible();
  await page
    .getByRole('button', { name: decisionCopy.return, exact: true })
    .click();
  await expect(ship).toBeFocused();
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
