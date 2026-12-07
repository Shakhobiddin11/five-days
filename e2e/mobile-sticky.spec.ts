import { expect, test, type Page } from '@playwright/test';
import { withRunQuery } from '../src/app/runUrl';
import { POLISH, PROOF_FOUR } from '../src/chapters/story/four.ru';
import { threeStory } from '../src/chapters/story/three.ru';
import { FEATURE_BY_ID } from '../src/content/scenario.ru';
import { ALL_AI_NO_REVIEW, BALANCED_CLEAN } from '../src/engine/presets';
import { STEP_IDS, type RunState } from '../src/engine/types';
import { BRIEF, CHAPTER_ONE, OPENING } from '../src/p73/story.ru';
import { button, chapterHeadings } from './productionJourney';

const bar = '[data-mobile-preview-bar]';
const toggle = '[data-mobile-preview-toggle]';
const preview = '[data-mobile-preview-content]';
const header = '[data-journey-header]';

const dayPath = (day: number, patch: Partial<RunState> = {}) =>
  `/#/day/${day}?${withRunQuery('', {
    ...ALL_AI_NO_REVIEW,
    step: STEP_IDS[day]!,
    ...patch,
  })}`;

const chapters = [
  { day: 1, heading: chapterHeadings[0], hasToggle: true },
  { day: 2, heading: chapterHeadings[1], hasToggle: true },
  { day: 3, heading: threeStory.plan.heading, hasToggle: true },
  {
    day: 3,
    heading: chapterHeadings[2],
    hasToggle: false,
    state: { furthest: 'day3', featuredReview: 'pending' },
  },
  { day: 4, heading: chapterHeadings[3], hasToggle: false },
  { day: 5, heading: chapterHeadings[4], hasToggle: true },
] satisfies Array<{
  day: number;
  heading: string;
  hasToggle: boolean;
  state?: Partial<RunState>;
}>;

async function scrollPage(page: Page, fraction: number) {
  await page.evaluate((progress) => {
    const root = document.scrollingElement!;
    window.scrollTo({
      top: (root.scrollHeight - root.clientHeight) * progress,
      behavior: 'instant',
    });
  }, fraction);
}

async function expectReadingRoom(page: Page, viewportHeight: number) {
  const space = await page.evaluate(
    ({ barSelector, headerSelector, previewSelector }) => {
      const viewport = window.visualViewport;
      const top = viewport?.offsetTop ?? 0;
      const height = viewport?.height ?? window.innerHeight;
      const bottom = top + height;
      const regions = [
        ...document.querySelectorAll<HTMLElement>(
          `${barSelector}, ${headerSelector}, [data-chapter-product], ${previewSelector}`,
        ),
      ]
        .filter((element) =>
          ['fixed', 'sticky'].includes(getComputedStyle(element).position),
        )
        .map((element) => element.getBoundingClientRect())
        .filter(
          (rect) => rect.width > 0 && rect.top < bottom && rect.bottom > top,
        )
        .map((rect): [number, number] => [
          Math.max(rect.top, top),
          Math.min(rect.bottom, bottom),
        ])
        .sort(([startA], [startB]) => startA - startB);

      let end = top;
      let largestGap = 0;
      for (const [regionTop, regionBottom] of regions) {
        largestGap = Math.max(largestGap, regionTop - end);
        end = Math.max(end, regionBottom);
      }

      return {
        height,
        readingRoom: Math.max(largestGap, bottom - end),
        stickyRegions: regions,
      };
    },
    { barSelector: bar, headerSelector: header, previewSelector: preview },
  );

  expect(space.height).toBeCloseTo(viewportHeight, 0);
  expect(
    space.readingRoom,
    `reading space at ${page.url()} with sticky regions ${JSON.stringify(space.stickyRegions)}`,
  ).toBeGreaterThanOrEqual(viewportHeight * 0.65);
}

test.describe('mobile reading space', () => {
  test.use({ reducedMotion: 'reduce' });
  test.skip(({ isMobile }) => !isMobile, 'Uses the mobile Chromium viewport');

  for (const { width, height, shorter } of [
    { width: 320, height: 568, shorter: 488 },
    { width: 375, height: 667, shorter: 567 },
    { width: 390, height: 760, shorter: 650 },
    { width: 412, height: 870, shorter: 730 },
  ]) {
    test(`${width}px chapters keep reading space as the visible viewport changes`, async ({
      page,
    }) => {
      for (const chapter of chapters) {
        await test.step(`Chapter ${chapter.day}: ${chapter.heading}`, async () => {
          await page.setViewportSize({ width, height });
          await page.goto(dayPath(chapter.day, chapter.state));
          await expect(page.getByRole('heading', { level: 1 })).toHaveText(
            chapter.heading,
          );
          const disclosure = page.locator(toggle);
          if (chapter.hasToggle) {
            await expect(disclosure).toHaveAttribute('aria-expanded', 'true');
            await expect(page.locator(bar)).toBeVisible();
            expect(
              (await disclosure.boundingBox())!.height,
            ).toBeGreaterThanOrEqual(44);
            expect(
              (await page.locator(bar).boundingBox())!.height,
            ).toBeLessThanOrEqual(56);
          } else {
            await expect(disclosure).toBeHidden();
          }

          await scrollPage(page, 0.5);
          await expectReadingRoom(page, height);

          // Resizing the mobile visual viewport models the change in usable
          // height when browser toolbars appear and recede.
          await page.setViewportSize({ width, height: shorter });
          await scrollPage(page, 1);
          await expectReadingRoom(page, shorter);

          await page.setViewportSize({ width, height });
          await scrollPage(page, 1);
          await expectReadingRoom(page, height);
        });
      }
    });
  }

  test('a hidden preview keeps live updates and can be reopened by keyboard', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 620 });
    await page.goto(dayPath(1));
    const disclosure = page.locator(toggle);
    const product = page.locator(preview);
    await expect(disclosure).toHaveAccessibleName('Скрыть макет');
    const controls = await disclosure.getAttribute('aria-controls');
    expect(controls).toBeTruthy();
    await expect(product).toHaveAttribute('id', controls!);
    await expect(product).toBeVisible();
    await expect(product).not.toHaveCSS('position', 'sticky');

    await disclosure.tap();
    await expect(disclosure).toHaveAccessibleName('Показать макет');
    await expect(disclosure).toHaveAttribute('aria-expanded', 'false');
    await expect(product).toBeHidden();
    await expect(product).toHaveCount(1);

    const budget = page.locator('[data-mobile-budget]');
    await expect(budget).toBeVisible();
    const before = await budget.innerText();
    const idea = page.locator('[data-idea="darkTheme"]');
    await idea.tap();
    await expect(idea).toHaveAttribute('aria-pressed', 'true');
    await expect(budget).not.toHaveText(before);
    const added = product.locator(
      `[data-preview-block="${FEATURE_BY_ID.darkTheme.previewBlock}"]`,
    );
    await expect(added).toHaveCount(1);
    await expect(product).toBeHidden();

    const runUrl = page.url();
    await scrollPage(page, 0.6);
    await expect(disclosure).toBeInViewport({ ratio: 1 });
    await disclosure.focus();
    const readingTop = await page.evaluate(() => window.scrollY);
    expect(readingTop).toBeGreaterThan(200);
    await page.keyboard.press('Enter');
    await expect(disclosure).toHaveAttribute('aria-expanded', 'true');
    await expect(product).toBeInViewport();
    await expect(added).toBeVisible();
    await expect
      .poll(() =>
        product.evaluate((element) => element.contains(document.activeElement)),
      )
      .toBe(true);
    expect(await page.evaluate(() => window.scrollY)).toBeLessThan(readingTop);
    await disclosure.press('Enter');
    await expect(product).toBeHidden();
    await expect
      .poll(() =>
        page.evaluate((top) => Math.abs(window.scrollY - top), readingTop),
      )
      .toBeLessThanOrEqual(1);
    await expect(page).toHaveURL(runUrl);
    await expectReadingRoom(page, 620);
  });

  test('the Chapter 1 brief and Chapter 4 proof retain reachable controls', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 520 });
    await page.goto('/#/');
    await button(page, OPENING.start).tap();
    const brief = page.getByRole('heading', { name: BRIEF.title, exact: true });
    const open = button(page, CHAPTER_ONE.open);
    await expect(brief.or(open)).toBeVisible();
    if (await open.isVisible()) await open.tap();
    await expect(brief).toBeVisible();
    await expect(page.locator(toggle)).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('[data-mobile-budget]')).toBeInViewport();
    await scrollPage(page, 1);
    await expectReadingRoom(page, 520);
    await button(page, BRIEF.addAll).tap();
    await expect(button(page, BRIEF.next)).toBeEnabled();

    await page.goto(dayPath(4, { ...BALANCED_CLEAN, step: 'day4' }));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      POLISH.title,
    );
    await expect(page.locator(toggle)).toBeHidden();
    await button(page, POLISH.confirm).tap();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      PROOF_FOUR.title,
    );
    await expect(page.locator(toggle)).toHaveAttribute('aria-expanded', 'true');
    await scrollPage(page, 0.5);
    await expectReadingRoom(page, 520);
  });

  test('the compact budget leaves room in a very short visual viewport', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 390 });
    await page.goto(dayPath(5));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      chapterHeadings[4],
    );
    await expect(page.locator(toggle)).toBeVisible();
    await scrollPage(page, 0.5);
    await expectReadingRoom(page, 390);
    await expect(page.locator(header).getByRole('status')).toBeInViewport();
  });
});

test('desktop keeps the pinned product beside the chapter story', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Checks the protected desktop composition');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const day of [1, 2, 4, 5]) {
    await page.goto(dayPath(day));
    const story = page.getByRole('heading', { level: 1 });
    await expect(story).toHaveText(chapterHeadings[day - 1]!);
    await expect(page.locator(toggle)).toBeHidden();
    const product = page.locator('[data-chapter-product]');
    await expect(product).toBeVisible();
    await expect(product).toHaveCSS('position', 'sticky');
    expect((await product.boundingBox())!.x).toBeGreaterThan(
      (await story.boundingBox())!.x,
    );
  }
});
