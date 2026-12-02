import { expect, test, type Page } from '@playwright/test';
import { decodeRunQuery, withRunQuery } from '../src/app/runUrl';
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

const shareLabel = 'Скопировать ссылку на свою неделю';
const comparisonTitle = 'Твоя неделя / Моя неделя';
const reasoningTitle = 'Причины работать со мной';

function runHash(path: 'release' | 'finale', state: RunState, query = '') {
  return '#/' + path + '?' + withRunQuery(query, state);
}

function readRun(page: Page) {
  const query = new URL(page.url()).hash.split('?')[1] ?? '';
  return decodeRunQuery(query);
}

type SurfaceAnimation = {
  motion: string;
  duration: number;
  frames: Keyframe[];
  fullscreen: boolean;
};

async function observeReleaseAnimation(page: Page) {
  await page.addInitScript(() => {
    const animate = HTMLElement.prototype.animate;
    HTMLElement.prototype.animate = function (frames, options) {
      if (this.hasAttribute('data-release-surface')) {
        const { width, height } = this.getBoundingClientRect();
        document.documentElement.dataset.lastReleaseAnimation = JSON.stringify({
          motion: this.dataset.releaseMotion,
          duration: typeof options === 'number' ? options : options?.duration,
          frames,
          fullscreen: width === innerWidth && height === innerHeight,
        });
      }
      return animate.call(this, frames, options);
    };
  });
}

async function lastReleaseAnimation(page: Page): Promise<SurfaceAnimation> {
  const data = await page
    .locator('html')
    .getAttribute('data-last-release-animation');
  expect(data, 'Release surface animation was recorded').not.toBeNull();
  return JSON.parse(data!) as SurfaceAnimation;
}

test('a clean journey made through the UI reaches a personalized finale', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await observeReleaseAnimation(page);
  await page.goto('/#/');
  await page.getByRole('button', { name: COPY.start, exact: true }).click();
  const next = page.getByRole('button', { name: COPY.next, exact: true });
  const heading = page.getByRole('heading', { level: 1 });
  await expect(heading).toHaveText(COPY.dayTitles[0]);
  const cut = FEATURES.filter(({ id }) => !BALANCED_CLEAN.kept.includes(id));
  for (const { title } of cut) {
    await page.getByRole('button', { name: title, exact: true }).click();
  }
  await next.click();
  await expect(heading).toHaveText(COPY.dayTitles[1]);
  const delegate = page.getByRole('radio', { name: /^AI/ });
  await expect(delegate).toHaveCount(BALANCED_CLEAN.kept.length);
  for (const choice of await delegate.all()) await choice.check();
  await next.click();

  await expect(heading).toHaveText(COPY.dayTitles[2]);
  const featured = page.getByRole('region', { name: decisionCopy.featured });
  await expect(featured.getByText('РЕАЛЬНО', { exact: true })).toBeVisible();
  const simulation = featured.getByRole('complementary', {
    name: 'Симуляция в превью',
  });
  await expect(simulation.getByText('МОДЕЛЬ', { exact: true })).toBeVisible();
  await expect(simulation).toContainText(FEATURED_CASE_SIMULATION_NOTE);
  if (FEATURED_CASE.kind !== 'reviewLog') {
    const hotspot = FEATURED_CASE.hotspots?.find(({ correct }) => correct);
    expect(hotspot, 'The Flaw Hunt has a correct hotspot').toBeDefined();
    const name = hotspot!.lines
      ? hotspot!.label + ' · ' + decisionCopy.codeLine(hotspot!.lines.from)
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
  const reviews = page.getByRole('checkbox', {
    name: new RegExp('^' + decisionCopy.review),
  });
  await expect(reviews).toHaveCount(BALANCED_CLEAN.reviewed.length);
  for (const review of await reviews.all()) await review.check();
  await next.click();
  await expect(heading).toHaveText(COPY.dayTitles[3]);
  const layers = page.getByRole('checkbox');
  await expect(layers).toHaveCount(BALANCED_CLEAN.layers.length);
  for (const layer of await layers.all()) await layer.check();
  await next.click();

  await expect(heading).toHaveText(COPY.dayTitles[4]);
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
  await expect(heading).toHaveText(COPY.release);

  const animation = await lastReleaseAnimation(page);
  expect(animation).toMatchObject({
    motion: 'expand',
    duration: 700,
    fullscreen: true,
  });
  expect(animation.frames[0]?.transform).toMatch(/^translate\(.+\) scale\(/);
  expect(animation.frames.at(-1)?.transform).toBe('none');
  await expect(page.locator('[data-release-transition]')).toHaveCount(0);

  const summary = page.locator('[data-finale-summary]');
  await expect(summary).toContainText('8 из 12');
  await expect(summary).toContainText(/AI\s+8/);
  await expect(summary).toContainText(/проверил\s+8/);
  await expect(
    page.getByRole('heading', { name: 'Что ушло в релиз' }),
  ).toBeVisible();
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
  await expect(
    comparison
      .locator('[data-week="model"]')
      .getByText(decisionCopy.hours(hoursUsed(released)), { exact: true }),
  ).toBeVisible();
  await expect(comparison.locator('[data-week="recorded"]')).toBeVisible();
  const reasons = page.getByRole('region', {
    name: reasoningTitle,
    exact: true,
  });
  await expect(reasons).toBeVisible();
  for (const name of [
    'Мыслю продуктом',
    'Руковожу работой AI и проверяю результат',
    'Отвечаю за качество',
  ]) {
    const reason = page.getByRole('heading', { name, exact: true });
    await expect(reason).toBeVisible();
    await expect(
      reasons.getByRole('article').filter({ has: reason }).getByRole('link'),
    ).toBeVisible();
  }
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
    page.getByRole('button', { name: shareLabel, exact: true }),
  ).toBeEnabled();
  await expect(
    page.getByRole('button', { name: 'Пройти заново', exact: true }),
  ).toBeEnabled();
});

test('the MY_WEEK draft keeps documented scope through skip and sharing', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: undefined,
    });
  });
  await page.goto('/#/');
  await page.getByRole('button', { name: COPY.watch, exact: true }).click();
  await expect(page).toHaveURL(
    (url) => url.hash === runHash('finale', MY_WEEK),
  );
  const shipped = page.getByRole('list', { name: 'Функции', exact: true });
  await expect(shipped.getByRole('listitem')).toHaveCount(MY_WEEK.kept.length);
  await expect(page.locator('[data-finale-summary]')).toContainText('6 из 12');
  await expect(
    page.getByText('Черновик: моя неделя ещё не заполнена'),
  ).toHaveCount(0);

  await page.getByRole('button', { name: shareLabel, exact: true }).click();
  const fallback = page.getByRole('textbox', { name: 'Ссылка на свою неделю' });
  await expect(fallback).toBeFocused();
  const url = await fallback.inputValue();
  await page.goto(url);
  expect(readRun(page)).toEqual({ invalid: false, state: MY_WEEK });
  await expect(shipped.getByRole('listitem')).toHaveCount(6);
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
  await expect(summary).toContainText(/AI\s+6/);
  const risks = page.getByRole('region', { name: 'Принятые риски' });
  for (const { title, status } of assembledFindings(state)) {
    if (status === 'accepted')
      await expect(risks.getByText(title, { exact: true })).toBeVisible();
  }
  const originalSummary = await summary.innerText();
  const share = page.getByRole('button', { name: shareLabel, exact: true });
  const url = new URL('/' + runHash('finale', state), page.url()).href;
  await share.click();
  await expect(page.locator('html')).toHaveAttribute(
    'data-copied-finale-url',
    url,
  );
  await expect(
    page.getByText('Ссылка скопирована.', { exact: true }),
  ).toBeVisible();
  const fallback = page.getByRole('textbox', { name: 'Ссылка на свою неделю' });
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
    COPY.headline,
  );

  await page.goto(url);
  await expect(summary).toHaveText(originalSummary);
  expect(readRun(page)).toEqual({ invalid: false, state });
  await page.getByRole('button', { name: 'Телефон', exact: true }).click();
  await expect(
    page.locator('[data-preview-frame="phone"] [data-preview]'),
  ).toHaveAttribute('inert', '');
  await page.getByRole('button', { name: 'Компьютер', exact: true }).click();
  await expect(
    page.locator('[data-preview-frame="desktop"] [data-preview]'),
  ).toHaveAttribute('inert', '');
});

test('a direct reduced-motion release crossfades and replaces its history entry', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await observeReleaseAnimation(page);
  await page.goto('/#/');
  const state = reducer(BALANCED_CLEAN, { type: 'RELEASE' });
  await page.goto('/' + runHash('release', state));
  await expect(page).toHaveURL((url) => url.hash === runHash('finale', state));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    COPY.release,
  );
  const { motion, duration, frames } = await lastReleaseAnimation(page);
  expect({ motion, duration }).toEqual({ motion: 'fade', duration: 200 });
  expect(
    frames.map(({ opacity, transform }) => ({ opacity, transform })),
  ).toEqual([
    { opacity: 0, transform: undefined },
    { opacity: 1, transform: undefined },
  ]);
  await page.goBack();
  await expect(page).toHaveURL(/#\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    COPY.headline,
  );
});
