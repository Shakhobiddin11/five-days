import { expect, test } from '@playwright/test';
import { withRunQuery } from '../src/app/runUrl';
import { COPY } from '../src/content/copy.ru';
import { decisionCopy } from '../src/content/decisionsCopy.ru';
import {
  ALL_AI_NO_REVIEW,
  BALANCED_CLEAN,
  createRun,
} from '../src/engine/presets';
import { activeDefects, predictedFindings } from '../src/engine/selectors';
import type { RunState } from '../src/engine/types';

const route = (day: number, state: RunState) =>
  `/#/day/${day}?${withRunQuery('', state)}`;

test('scope estimates and bulk assignments reflect reversible visitor choices', async ({
  page,
}) => {
  await page.goto(route(1, { ...createRun(), step: 'day1', furthest: 'day1' }));
  const mandatory = page.getByText(/^Обязательные функции/);
  await expect(page.getByText('41,5\u00a0ч', { exact: true })).toBeVisible();
  await expect(page.getByText('17\u00a0ч', { exact: true })).toBeVisible();
  await expect(page.getByText('Требование ТЗ: раздел «Стек».')).toBeHidden();
  await mandatory.click();
  await expect(page.getByText(/^Требование ТЗ: раздел «Стек»/)).toBeVisible();

  const optional = page.getByRole('button', {
    name: 'AI-чат с посетителем',
    exact: true,
  });
  await optional.click();
  await expect(optional).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByText('33,5\u00a0ч', { exact: true })).toBeVisible();
  await optional.click();
  await expect(optional).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: COPY.next, exact: true }).click();

  const next = page.getByRole('button', { name: COPY.next, exact: true });
  await expect(next).toBeDisabled();
  await expect(page.getByText(/^Сверх бюджета на 11,5/)).toBeVisible();
  await page.getByRole('button', { name: 'Поручить всё AI' }).click();
  await expect(
    page.getByRole('radio', { name: /^AI/, checked: true }),
  ).toHaveCount(12);
  await expect(page.getByText(/AI экономит 24,5/)).toBeVisible();
  await expect(next).toBeEnabled();
  await page.getByRole('radio', { name: /^Я/ }).first().check();
  await expect(
    page.getByRole('radio', { name: /^AI/, checked: true }),
  ).toHaveCount(11);
  await page.reload();
  await expect(
    page.getByRole('radio', { name: /^AI/, checked: true }),
  ).toHaveCount(11);
  await page.getByRole('button', { name: 'Назначить всё себе' }).click();
  await expect(
    page.getByRole('radio', { name: /^Я/, checked: true }),
  ).toHaveCount(12);
  await expect(next).toBeDisabled();
  await page.getByRole('button', { name: 'Сократить объём' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    COPY.dayTitles[0],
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
  const hunt = page.getByRole('region', { name: decisionCopy.featured });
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
  await hint.focus();
  await page.keyboard.press('Enter');
  await expect(hint).toHaveAttribute('aria-pressed', 'true');
  const wrong = hunt.getByRole('button', { name: /Эффект при открытии/ });
  await page.keyboard.press('Tab');
  await expect(wrong).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(
    hunt
      .getByRole('status')
      .filter({ hasText: /Запись в истории создаёт вызов/i }),
  ).toBeVisible();
  const correct = hunt.getByRole('button', { name: /Автопереход на финал/ });
  await page.keyboard.press('Tab');
  await expect(correct).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(
    hunt.getByRole('status').filter({ hasText: decisionCopy.reviewFound }),
  ).toBeFocused();
  await expect(hunt.getByText(/replace: true/)).toBeVisible();
  await expect(
    page.getByRole('button', { name: COPY.next, exact: true }),
  ).toBeEnabled();
});

test('quality controls update the actual preview and recover model budget', async ({
  page,
}) => {
  const day4: RunState = { ...BALANCED_CLEAN, step: 'day4', furthest: 'day4' };
  await page.goto(route(4, day4));
  const mobile = page.getByRole('checkbox', { name: /^Мобильная адаптация/ });
  const preview = page.locator('[data-preview]').first();
  await expect(mobile).toBeChecked();
  await expect(preview).toHaveAttribute('data-layer-mobile', 'on');
  await mobile.focus();
  await page.keyboard.press('Space');
  await expect(mobile).not.toBeChecked();
  await expect(preview).toHaveAttribute('data-layer-mobile', 'off');
  await expect(
    page.getByRole('status').filter({ hasText: /Освободилось 3/ }),
  ).toBeVisible();
  await page.keyboard.press('Space');
  await expect(mobile).toBeChecked();
  await expect(preview).toHaveAttribute('data-layer-mobile', 'on');
});

test('release labels both kinds of successful checks and explains unchecked release', async ({
  page,
}) => {
  await page.goto(route(5, BALANCED_CLEAN));
  const ship = page.getByRole('button', { name: COPY.ship, exact: true });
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
  await page.goto(route(5, ALL_AI_NO_REVIEW));
  await page
    .getByRole('button', { name: decisionCopy.run, exact: true })
    .click();
  const journey = page.locator('[data-finding-key="defect:journey"]');
  await expect(journey.locator('[data-provenance="measured"]')).toBeVisible();
  await expect(
    page.getByText(
      `Дефектов функций в превью: ${activeDefects(ALL_AI_NO_REVIEW).length}`,
      { exact: true },
    ),
  ).toBeVisible();
  await expect(
    page.getByText(
      `Находок всего: ${predictedFindings(ALL_AI_NO_REVIEW).length}`,
      { exact: true },
    ),
  ).toBeVisible();
  await journey
    .getByRole('button', { name: decisionCopy.accept, exact: true })
    .click();
  await expect(
    journey.getByText(decisionCopy.accepted, { exact: true }),
  ).toBeFocused();
  await journey.getByRole('button', { name: /^Исправить/ }).click();
  await expect(
    page.getByRole('heading', { name: decisionCopy.resultHeading }),
  ).toBeFocused();
  await expect(journey).toHaveCount(0);
  await expect(
    page.getByText(
      `Дефектов функций в превью: ${activeDefects(ALL_AI_NO_REVIEW).length - 1}`,
      { exact: true },
    ),
  ).toBeVisible();
});
