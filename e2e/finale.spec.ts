import { expect, test, type Page } from '@playwright/test';
import { runHashChange } from '../src/app/router';
import { decodeRunQuery, withRunQuery } from '../src/app/runUrl';
import { OPENING } from '../src/p73/story.ru';
import { fiveStory } from '../src/chapters/story/five.ru';
import { REASONS } from '../src/chapters/story/reasons.ru';
import { TEAM } from '../src/chapters/story/two.ru';
import { AUTHOR } from '../src/content/author.ru';
import { COPY } from '../src/content/copy.ru';
import { decisionCopy } from '../src/content/decisionsCopy.ru';
import {
  FEATURED_CASE,
  FEATURED_CASE_SIMULATION_NOTE,
} from '../src/content/featuredCase.ru';
import { LINKS } from '../src/content/links';
import { FEATURES } from '../src/content/scenario.ru';
import {
  ALL_AI_NO_REVIEW,
  BALANCED_CLEAN,
  MY_WEEK,
} from '../src/engine/presets';
import { reducer } from '../src/engine/reducer';
import { assembledFindings, hoursUsed } from '../src/engine/selectors';
import type { RunState } from '../src/engine/types';
import { finaleCopy as copy } from '../src/finale/finaleCopy.ru';
import {
  beginWeek,
  button,
  chapterHeadings,
  expectFinaleOutcome,
  layerToggle,
  nextAfterReview,
  openTitle,
  openReviewPlan,
  openingHeading,
  replayBackCase,
  submitAssignments,
  submitLayers,
  submitScope,
} from './productionJourney';

const comparisonTitle = 'Ваша неделя / Моя неделя';

const details = (page: Page, heading: string) =>
  page.locator('summary').filter({ hasText: heading });

function runHash(path: 'release' | 'finale', state: RunState, query = '') {
  return '#/' + path + '?' + withRunQuery(query, state);
}

function readRun(page: Page) {
  const query = new URL(page.url()).hash.split('?')[1] ?? '';
  return decodeRunQuery(query);
}

async function observeRelease(page: Page) {
  await page.addInitScript((runChangeEvent) => {
    function recordRoute(hash: string) {
      if (hash.split('?')[0] === '#/release')
        document.documentElement.dataset.visitedReleaseRoute = 'true';
    }
    window.addEventListener(runChangeEvent, () => recordRoute(location.hash));
    window.addEventListener('hashchange', (event) =>
      recordRoute(new URL(event.newURL).hash),
    );

    const placeholder = '[data-release-transition], [data-release-surface]';
    const observer = new MutationObserver((records) => {
      for (const { addedNodes } of records) {
        for (const node of addedNodes) {
          if (
            node instanceof Element &&
            (node.matches(placeholder) || node.querySelector(placeholder))
          ) {
            document.documentElement.dataset.renderedReleasePlaceholder =
              'true';
          }
        }
      }
    });
    observer.observe(document, { childList: true, subtree: true });
  }, runHashChange);
}

async function expectInlineReleaseCue(page: Page, animated: boolean) {
  const cue = page.locator('[data-release-cue]');
  await expect(cue).toBeVisible();
  await expect(cue).toHaveAttribute('role', 'status');
  await expect(cue).toHaveText('Итог симуляции готов');
  await expect(cue).toHaveCSS('position', 'static');
  await expect(page.locator('[data-finale-summary]')).toBeVisible();
  const marker = cue.locator('[aria-hidden="true"]');
  const animation = await marker.evaluate(
    (element) => getComputedStyle(element).animationName,
  );
  expect(animation !== 'none').toBe(animated);
  await expect(
    page.locator('html[data-rendered-release-placeholder]'),
  ).toHaveCount(0);
  await expect(page.locator('html[data-visited-release-route]')).toHaveCount(0);
}

test('a clean journey made through the UI reaches a personalized finale', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await observeRelease(page);
  await beginWeek(page);
  const heading = page.getByRole('heading', { level: 1 });
  const additions = FEATURES.filter(
    ({ id, mandatory }) => !mandatory && BALANCED_CLEAN.kept.includes(id),
  );
  for (const { id } of additions) {
    await page.locator(`[data-idea="${id}"]`).click();
  }
  await submitScope(page);
  const delegate = button(page, /^Поручить .+ · /);
  await expect(delegate).toHaveCount(BALANCED_CLEAN.kept.length);
  await button(page, TEAM.allAi).click();
  await submitAssignments(page);

  await expect(heading).toHaveText(chapterHeadings[2]);
  await replayBackCase(page);
  await details(page, 'Разобрать причину в коде').click();
  const featured = page.getByRole('region', { name: decisionCopy.featured });
  await expect(featured.getByText('РЕАЛЬНО', { exact: true })).toBeVisible();
  const beforeReview = page.url();
  if (FEATURED_CASE.kind !== 'reviewLog') {
    const hotspot = FEATURED_CASE.hotspots?.find(({ correct }) => correct);
    expect(hotspot, 'The Flaw Hunt has a correct hotspot').toBeDefined();
    const name = hotspot!.lines
      ? decisionCopy.codeLine(hotspot!.lines.from)
      : hotspot!.label;
    await page.getByRole('button', { name, exact: true }).click();
    await expect(
      featured.getByText(FEATURED_CASE.whyProblem, { exact: true }),
    ).toBeVisible();
    const receipt = featured.getByLabel(decisionCopy.receiptDetails);
    await expect(
      receipt.getByText(FEATURED_CASE.evidenceId!, { exact: true }),
    ).toBeVisible();
    await expect(receipt.getByText('Codex', { exact: true })).toBeVisible();
    await expect(receipt.getByText('нет данных', { exact: true })).toHaveCount(
      3,
    );
  }
  await expect(page).toHaveURL(beforeReview);
  await openReviewPlan(page);
  const plan = page.getByRole('region', { name: 'Ревью в вашем плане' });
  await expect(plan.getByText('МОДЕЛЬ', { exact: true }).first()).toBeVisible();
  await expect(plan).toContainText(FEATURED_CASE_SIMULATION_NOTE);
  await plan.getByRole('button', { name: /^Учесть ревью/ }).click();
  const reviews = page.getByRole('checkbox', {
    name: new RegExp('^' + decisionCopy.review),
  });
  await expect(
    plan.getByRole('region', { name: decisionCopy.reviewSection }),
  ).toBeVisible();
  await expect(reviews).toHaveCount(BALANCED_CLEAN.reviewed.length);
  for (const review of await reviews.all()) await review.check();
  await nextAfterReview(page).click();
  await openTitle(page, 4, chapterHeadings[3]);
  await expect(button(page, /: Добавить · /)).toHaveCount(
    BALANCED_CLEAN.layers.length,
  );
  for (const layer of BALANCED_CLEAN.layers) {
    await layerToggle(page, layer, 'Добавить').click();
  }
  await submitLayers(page);

  await expect(heading).toHaveText(chapterHeadings[4]);
  await page
    .getByRole('button', { name: decisionCopy.run, exact: true })
    .click();
  await expect(
    page.getByRole('heading', { name: decisionCopy.resultHeading }),
  ).toBeVisible();
  await expect(page.locator('[data-finding-key]')).toHaveCount(0);
  const checkedRun = { ...BALANCED_CLEAN, preflightRun: true };
  await expect.poll(() => readRun(page).state).toEqual(checkedRun);
  await page.getByRole('button', { name: COPY.ship, exact: true }).click();
  const released = reducer(checkedRun, { type: 'RELEASE' });
  await expect(page).toHaveURL(
    (url) => url.hash === runHash('finale', released),
  );
  await expectFinaleOutcome(page, 'clean');

  await expectInlineReleaseCue(page, true);

  const summary = page.locator('[data-finale-summary]');
  await expect(summary).toContainText('8 из 12');
  await expect(summary).toContainText(/Задач для AI\s*8/);
  await expect(summary).toContainText(/проверено\s*8/);
  await expect(summary).toContainText(decisionCopy.hours(hoursUsed(released)));
  const measured = summary.locator('[data-result="measured"]');
  await expect(measured).toContainText('Находок в макете: 0.');
  await expect(measured.locator('[data-provenance="measured"]')).toBeVisible();
  await expect(summary.locator('[data-result="rules"]')).toContainText(
    'Рисков по правилам модели: 0.',
  );
  await expect(
    page.getByText('Спасибо, что прошли эти пять дней вместе со мной.', {
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.getByText(`— ${AUTHOR.name}`, { exact: true }),
  ).toBeVisible();
  await details(page, copy.shipped).click();
  const shipped = page.getByRole('list', { name: 'Функции', exact: true });
  await expect(shipped.getByRole('listitem')).toHaveCount(released.kept.length);
  for (const { id, title } of FEATURES) {
    await expect(shipped.getByText(title, { exact: true })).toHaveCount(
      released.kept.includes(id) ? 1 : 0,
    );
  }
  await expect(
    page.getByRole('region', { name: 'Принятые риски' }),
  ).toContainText('Принятых рисков нет.');

  const comparison = page.getByRole('region', {
    name: comparisonTitle,
    exact: true,
  });
  await expect(comparison).toBeVisible();
  const visitorWeek = comparison.locator('[data-week="model"]');
  const authorWeek = comparison.locator('[data-week="my-week"]');
  const recordedWeek = comparison.locator('[data-week="recorded"]');
  await expect(
    visitorWeek.getByText(decisionCopy.hours(hoursUsed(released)), {
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    authorWeek.getByText(decisionCopy.hours(25.5), { exact: true }),
  ).toBeVisible();
  for (const [label, hours] of [
    ['Сборка', 8],
    ['Ревью', 3.5],
    ['Качество', 14],
    ['Исправления', 0],
  ] as const) {
    await expect(
      authorWeek
        .locator('dl > div')
        .filter({ hasText: label })
        .getByText(decisionCopy.hours(hours), { exact: true }),
    ).toBeVisible();
  }
  for (const week of [visitorWeek, authorWeek]) {
    await expect(week.locator('[data-provenance="model"]')).toBeVisible();
  }
  await expect(recordedWeek).toContainText(
    'Нет доступных записей о длительности.',
  );
  await expect(recordedWeek).not.toContainText('25,5');
  await expect(comparison.getByRole('link', { name: /D-045/ })).toHaveAttribute(
    'href',
    /\/DECISIONS\.md#L461-L467$/,
  );
  const comparisonDetails = details(
    page,
    'Решения об объёме и ошибки из журнала',
  );
  await comparisonDetails.click();
  await expect(
    comparison
      .getByRole('region', { name: 'Что вошло в релиз' })
      .getByRole('listitem'),
  ).toHaveCount(6);
  await comparisonDetails.click();
  const reasons = page.getByRole('region', {
    name: copy.reasons,
    exact: true,
  });
  await page
    .getByRole('button', { name: 'Перейти к причинам работать со мной' })
    .press('Enter');
  await expect(
    reasons.getByRole('heading', { name: copy.reasons }),
  ).toBeFocused();
  await expect(reasons).toBeVisible();
  for (const { chapter, text, refs } of REASONS) {
    const reason = page.getByRole('heading', { name: text, exact: true });
    await expect(reason).toBeVisible();
    const card = reasons.getByRole('article').filter({ has: reason });
    await card.locator('summary').click();
    for (const id of refs) {
      await expect(
        card.getByRole('link', { name: id, exact: true }),
      ).toHaveAttribute(
        'href',
        id.startsWith('D-') ? /\/DECISIONS\.md$/ : /\/AI_WORKLOG\.md$/,
      );
    }
    for (const [label, url] of copy.reasonSourcesByChapter[chapter]) {
      expect(url).not.toBeNull();
      await expect(card.getByRole('link', { name: label })).toHaveAttribute(
        'href',
        url!,
      );
    }
  }
  await expect(reasons).toContainText(
    'Вы также предусмотрели проверку каждой задачи AI.',
  );
  await expect(reasons).toContainText(
    'Вы добавили 2 функции сверх ядра и довели расширенный план до выпуска без замечаний в отчёте.',
  );
  await expect(
    page.getByRole('link', {
      name: 'AI Workflow — как это было на самом деле',
    }),
  ).toHaveAttribute('href', /^#\/workflow\?run=v1\./);
  await expect(
    page.getByRole('link', { name: 'Стек', exact: true }),
  ).toHaveAttribute('href', /^#\/stack\?run=v1\./);
  await expect(
    page.getByRole('link', { name: 'Код на GitHub', exact: true }),
  ).toHaveAttribute('href', LINKS.github);
  const worklog = page.getByRole('link', {
    name: 'AI_WORKLOG.md',
    exact: true,
  });
  await expect(worklog).toHaveAttribute(
    'href',
    /\/blob\/(?:[a-f0-9]{40}|main)\/AI_WORKLOG\.md$/,
  );
  expect(await worklog.getAttribute('href')).toContain(`${LINKS.github}/blob/`);
  await expect(
    page.getByRole('button', { name: copy.shareRun, exact: true }),
  ).toBeEnabled();
  await expect(
    page.getByRole('button', { name: 'Пройти заново', exact: true }),
  ).toBeEnabled();
});

test('the shortcut reaches hiring evidence directly and shares the canonical project', async ({
  page,
}) => {
  await observeRelease(page);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: undefined,
    });
  });
  await page.goto('/#/');
  await button(page, OPENING.recruiter).click();
  await expect(page).toHaveURL(
    (url) => url.hash === runHash('finale', MY_WEEK),
  );
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    copy.projectHeading,
  );
  await expect(page.locator('[data-release-cue]')).toHaveCount(0);
  await expect(
    page.locator('html[data-rendered-release-placeholder]'),
  ).toHaveCount(0);
  await expect(page.locator('html[data-visited-release-route]')).toHaveCount(0);
  const reasons = page.getByRole('region', { name: copy.reasons });
  await expect(reasons.getByText('РЕАЛЬНО', { exact: true })).toBeVisible();
  const narrow = (page.viewportSize()?.width ?? 0) < 768;
  for (const { n, text, proof } of REASONS) {
    const heading = reasons.getByRole('heading', { name: text, exact: true });
    const record = reasons.getByText(proof, { exact: true });
    await expect(heading).toBeVisible();
    // On a phone the first reason leads the shortcut and the rest follow
    // in the same column, ahead of the contact note and evidence folds.
    if (narrow && n > 1) {
      await record.evaluate((element) =>
        element.scrollIntoView({ block: 'center', behavior: 'instant' }),
      );
    }
    await expect(record).toBeInViewport({ ratio: 1 });
  }
  await expect(reasons).toContainText('Samsung с Android');
  await expect(reasons).toContainText('Claude Code сверил 832');
  await expect(
    page.getByText('Спасибо, что уделили время этому проекту.', {
      exact: true,
    }),
  ).toBeVisible();
  const contacts = page.getByRole('list', { name: 'Контакты автора' });
  await expect(contacts.getByRole('link', { name: 'Почта' })).toHaveAttribute(
    'href',
    `mailto:${AUTHOR.email}`,
  );
  await expect(
    contacts.getByRole('link', { name: 'Telegram' }),
  ).toHaveAttribute('href', AUTHOR.telegram);
  await expect(contacts.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
    'href',
    AUTHOR.github,
  );

  const shipped = page.getByRole('list', { name: 'Функции', exact: true });
  await expect(shipped).toBeHidden();
  await details(page, copy.shipped).click();
  await expect(shipped.getByRole('listitem')).toHaveCount(MY_WEEK.kept.length);
  await expect(page.locator('[data-finale-summary]')).toContainText('6 из 12');
  await expect(
    page.getByText('Черновик: моя неделя ещё не заполнена'),
  ).toHaveCount(0);

  await page
    .getByRole('button', { name: copy.shareProject, exact: true })
    .click();
  const fallback = page.getByRole('textbox', { name: copy.shareProjectField });
  await expect(fallback).toBeFocused();
  const url = await fallback.inputValue();
  expect(new URL(url).hash).toBe('#/finale');
  await page.goto(url);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    copy.projectHeading,
  );
  await details(page, copy.shipped).click();
  await expect(shipped.getByRole('listitem')).toHaveCount(6);
  await details(page, copy.shipped).click();
  await details(page, copy.compare).click();
  const comparison = page.getByRole('region', {
    name: 'Моя неделя в модели и в журнале',
  });
  await expect(comparison.locator('[data-week="model"]')).toContainText('25,5');
  await expect(comparison.locator('[data-week="recorded"]')).toContainText(
    'Нет доступных записей о длительности.',
  );
  const scope = comparison.getByRole('region', { name: 'Что вошло в релиз' });
  await expect(scope.getByRole('listitem')).toHaveCount(6);
  await expect(scope.getByText('Я: вырезал', { exact: false })).toHaveCount(0);
  await expect(scope).toContainText(
    '3D-сцена предусмотрена только внутри симуляции.',
  );
  await expect(scope.getByRole('link', { name: /^D-04[0-3]/ })).toHaveCount(4);
  const mistakes = comparison.getByRole('region', {
    name: 'Ошибки, которые нашли и исправили',
  });
  await expect(
    mistakes.getByRole('link', { name: 'Запись в журнале' }),
  ).toHaveCount(3);
});

test('copies a canonical result link and offers a selected fallback when clipboard access fails', async ({
  page,
}) => {
  await page.addInitScript(() => {
    let attempts = 0;
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (value: string) => {
          if (attempts++ > 0)
            throw new DOMException('Denied', 'NotAllowedError');
          document.documentElement.dataset.copiedFinaleUrl = value;
        },
      },
    });
  });
  const state = reducer(ALL_AI_NO_REVIEW, { type: 'RELEASE' });
  const tagged = runHash('finale', state, 'source=p5&other=%2f');
  await page.goto('/' + tagged);
  const summary = page.locator('[data-finale-summary]');
  await expect(summary).toContainText('6 из 12');
  await expect(summary).toContainText(/Задач для AI\s*6/);
  await expectFinaleOutcome(page, 'unchecked');
  await expect(page.getByText(copy.unchecked, { exact: true })).toBeVisible();
  await expect(summary.locator('[data-result="forecast"]')).toBeVisible();
  await expect(page.locator('[data-provenance="measured"]')).toHaveCount(0);
  await details(page, copy.shipped).click();
  const risks = page.getByRole('region', { name: 'Принятые риски' });
  for (const { title, status } of assembledFindings(state)) {
    if (status === 'accepted')
      await expect(risks.getByText(title, { exact: true })).toBeVisible();
  }
  const originalSummary = await summary.innerText();
  const share = page.getByRole('button', { name: copy.shareRun, exact: true });
  const url = new URL('/' + runHash('finale', state), page.url()).href;
  await share.click();
  await expect(page.locator('html')).toHaveAttribute(
    'data-copied-finale-url',
    url,
  );
  await expect(
    page.getByText('Ссылка скопирована.', { exact: true }),
  ).toBeVisible();
  const fallback = page.getByRole('textbox', { name: copy.shareRunField });
  await expect(fallback).toHaveCount(0);

  await share.click();
  await expect(fallback).toBeFocused();
  await expect(fallback).toHaveValue(url);
  expect(
    await fallback.evaluate((field: HTMLInputElement | HTMLTextAreaElement) => [
      field.selectionStart,
      field.selectionEnd,
    ]),
  ).toEqual([0, url.length]);

  await page
    .getByRole('button', { name: 'Пройти заново', exact: true })
    .click();
  await expect(page).toHaveURL(
    (address) => address.hash === '#/?source=p5&other=%2f',
  );
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    openingHeading,
  );

  await page.goto(url);
  await expect(summary).toHaveText(originalSummary, { useInnerText: true });
  expect(readRun(page)).toEqual({ invalid: false, state });
  await details(page, copy.shipped).click();
  const shipped = details(page, copy.shipped).locator('..');
  await shipped.getByRole('button', { name: 'Телефон', exact: true }).click();
  await expect(
    shipped.locator('[data-preview-frame="phone"] [data-preview]'),
  ).toHaveAttribute('inert', '');
  await shipped.getByRole('button', { name: 'Компьютер', exact: true }).click();
  await expect(
    shipped.locator('[data-preview-frame="desktop"] [data-preview]'),
  ).toHaveAttribute('inert', '');
});

test('a legacy release link opens the finale and replaces its history entry', async ({
  page,
}) => {
  await observeRelease(page);
  await page.goto('/#/');
  const state = reducer(BALANCED_CLEAN, { type: 'RELEASE' });
  const query = 'source=legacy&other=%2f';
  const finale = runHash('finale', state, query);
  await page.goto('/' + runHash('release', state, query));
  await expect(page).toHaveURL((url) => url.hash === finale);
  await expectFinaleOutcome(page, 'unchecked');
  await expect(page.locator('[data-release-cue]')).toHaveCount(0);
  await expect(
    page.locator('html[data-rendered-release-placeholder]'),
  ).toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveURL(/#\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    openingHeading,
  );
  await page.goForward();
  await expect(page).toHaveURL((url) => url.hash === finale);
});

test('a reduced-motion release shows the result once after rapid activation', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await observeRelease(page);
  const day = '#/day/5?' + withRunQuery('', BALANCED_CLEAN);
  await page.goto('/' + day);
  const length = await page.evaluate(() => history.length);
  await button(page, fiveStory.control.releaseUnchecked).click();
  await expect(
    page.locator('[data-release-confirmation="unchecked"]'),
  ).toBeVisible();
  await button(page, decisionCopy.confirmShip).dblclick();
  const released = reducer(BALANCED_CLEAN, { type: 'RELEASE' });
  const finale = runHash('finale', released);
  await expect(page).toHaveURL((url) => url.hash === finale);
  await expectFinaleOutcome(page, 'unchecked');
  await expectInlineReleaseCue(page, false);
  expect(await page.evaluate(() => history.length)).toBe(length + 1);
  await page.goBack();
  await expect(page).toHaveURL((url) => url.hash === day);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    chapterHeadings[4],
  );
  await page.goForward();
  await expect(page).toHaveURL((url) => url.hash === finale);
  await expectFinaleOutcome(page, 'unchecked');
  await expect(page.locator('[data-release-cue]')).toHaveCount(0);
});

test('a checked risky release reports the live measurements and refreshes them after a fix', async ({
  page,
}) => {
  // This journey completes two real scans and reloads the released result.
  test.setTimeout(60_000);
  await page.goto('/#/day/5?' + withRunQuery('', ALL_AI_NO_REVIEW));
  await page
    .getByRole('button', { name: decisionCopy.run, exact: true })
    .click();
  const results = page.getByRole('heading', {
    name: decisionCopy.resultHeading,
  });
  await expect(results).toBeVisible();
  const tagged = page.locator('[data-finding-detection="dom"]');
  const unexpected = page.locator('[data-finding-detection="unexpected"]');
  const modeled = page.locator('[data-finding-detection="rule"]');
  const taggedBefore = await tagged.count();
  const unexpectedBefore = await unexpected.count();
  const modeledBefore = await modeled.count();
  expect(taggedBefore).toBeGreaterThan(0);
  expect(modeledBefore).toBeGreaterThan(0);

  const ship = page.getByRole('button', { name: COPY.ship, exact: true });
  const confirm = page.getByRole('button', {
    name: decisionCopy.confirmShip,
    exact: true,
  });
  const measuredSummary = page.locator('[data-result="measured"]');
  async function expectMeasurements(
    taggedCount: number,
    unexpectedCount: number,
  ) {
    await expect(measuredSummary).toContainText(
      `Находок в макете: ${taggedCount + unexpectedCount}.`,
    );
    const outsideForecast = measuredSummary.getByText(/^Из них вне прогноза:/);
    if (unexpectedCount > 0) {
      await expect(outsideForecast).toHaveText(
        `Из них вне прогноза: ${unexpectedCount}.`,
      );
    } else {
      await expect(outsideForecast).toHaveCount(0);
    }
  }
  await ship.click();
  await confirm.click();
  await expectFinaleOutcome(page, 'risky');
  await expectMeasurements(taggedBefore, unexpectedBefore);
  await expect(page.locator('[data-result="rules"]')).toContainText(
    `Рисков по правилам модели: ${modeledBefore}.`,
  );

  await page.getByRole('button', { name: copy.revisit, exact: true }).click();
  await expect(results).toBeVisible();
  const core = page.locator('[data-finding-key="defect:core"]');
  await core
    .getByRole('button', { name: new RegExp('^' + decisionCopy.fixAction) })
    .click();
  await expect(results).toBeVisible();
  await expect(tagged).toHaveCount(taggedBefore - 1);
  await expect(core).toHaveCount(0);
  const unexpectedAfter = await unexpected.count();
  const openFindings = page.locator('[data-finding-state="open"]');
  await expect(openFindings).toHaveCount(unexpectedAfter);
  await ship.click();
  if (unexpectedAfter > 0) {
    await expect(
      page.locator('[data-release-confirmation="risks"]'),
    ).toContainText(decisionCopy.confirm(unexpectedAfter));
    await confirm.click();
  } else {
    await expect(confirm).toHaveCount(0);
  }
  await expectFinaleOutcome(page, 'risky');
  await expectMeasurements(taggedBefore - 1, unexpectedAfter);
  const revised = readRun(page).state;
  expect(revised.fixedDefects).toContain('core');
  expect(revised.preflightRun).toBe(true);

  await page.reload();
  await expectFinaleOutcome(page, 'risky');
  await expect(measuredSummary).toHaveCount(0);
  await expect(
    page.getByText(copy.restoredCheck, { exact: true }),
  ).toBeVisible();
  await expect(
    page.locator('[data-result="forecast"] [data-provenance="model"]'),
  ).toBeVisible();
  expect(readRun(page)).toEqual({ invalid: false, state: revised });
});

test('recruiter evidence, comparison and both preview sizes fit supported widths', async ({
  page,
}) => {
  test.setTimeout(60_000);
  await page.goto('/#/finale');
  const shipped = details(page, copy.shipped);
  await shipped.click();
  await details(page, copy.compare).click();
  for (const width of [320, 375, 768, 1024, 1366, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const name of ['Телефон', 'Компьютер']) {
      const control = page.getByRole('button', { name, exact: true });
      await control.click();
      await expect(control).toHaveAttribute('aria-pressed', 'true');
      await expect
        .poll(
          () =>
            page.evaluate(
              () => document.documentElement.scrollWidth - window.innerWidth,
            ),
          { message: `No page overflow at ${width}px with ${name} preview` },
        )
        .toBeLessThanOrEqual(1);
    }
  }

  await page.setViewportSize({ width: 320, height: 812 });
  const saved = reducer(
    { ...BALANCED_CLEAN, preflightRun: true },
    { type: 'RELEASE' },
  );
  await page.goto('/' + runHash('finale', saved));
  await expectFinaleOutcome(page, 'restored');
  const comparison = page.getByRole('region', { name: comparisonTitle });
  await expect(comparison.locator('[data-week="model"]')).toBeVisible();
  await expect(comparison.locator('[data-week="my-week"]')).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      ),
    )
    .toBeLessThanOrEqual(1);
});
