import { expect, type Page } from '@playwright/test';
import {
  CHAPTER_TITLES,
  type ChapterNumber,
} from '../src/chapters/story/chapters.ru';
import { NEXT_FOUR, POLISH, PROOF_FOUR } from '../src/chapters/story/four.ru';
import { threeStory } from '../src/chapters/story/three.ru';
import { NEXT_TWO, PROOF_TWO, TEAM } from '../src/chapters/story/two.ru';
import { LAYER_BY_ID } from '../src/content/scenario.ru';
import type { LayerId } from '../src/engine/types';
import { finaleCopy } from '../src/finale/finaleCopy.ru';
import { BRIEF, CHAPTER_ONE, IDEAS, OPENING, PROOF } from '../src/p73/story.ru';

export const openingHeading = OPENING.lines.join(' ');
export const chapterHeadings = [
  'Идеи, которые просятся в релиз',
  TEAM.title,
  threeStory.replay.ready.heading,
  POLISH.title,
  'Можно ли выпускать?',
] as const;

export const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: true });

export async function expectFinaleOutcome(
  page: Page,
  outcome: keyof typeof finaleCopy.headlines,
) {
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    finaleCopy.headlines[outcome],
  );
  await expect(page.locator(`[data-finale-outcome="${outcome}"]`)).toHaveText(
    finaleCopy[`${outcome}Title`],
  );
}

export async function beginWeek(page: Page) {
  await page.goto('/#/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    openingHeading,
  );
  await button(page, OPENING.start).click();
  await openTitle(page, 1, 'Бриф: что обязательно');
  await button(page, BRIEF.addAll).click();
  await button(page, BRIEF.next).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    chapterHeadings[0],
  );
}

export async function openTitle(
  page: Page,
  n: ChapterNumber,
  actionHeading: string,
) {
  const { cta } = CHAPTER_TITLES[n];
  const title = button(page, n === 1 ? CHAPTER_ONE.open : cta);
  const action = page.getByRole('heading', { name: actionHeading, level: 1 });
  await expect(title.or(action)).toBeVisible();
  if (await title.isVisible()) await title.click();
}

export async function submitScope(page: Page) {
  await button(page, IDEAS.confirm).click();
  await button(page, PROOF.reveal).click();
  await continueAfterScope(page).click();
  await openTitle(page, 2, chapterHeadings[1]);
}

export const continueAfterScope = (page: Page) =>
  page.getByRole('link', { name: 'Ко второй главе →', exact: true });

export function confirmAssignments(page: Page) {
  return button(page, TEAM.confirm);
}

export async function submitAssignments(page: Page) {
  await confirmAssignments(page).click();
  await button(page, PROOF_TWO.reveal).click();
  await button(page, NEXT_TWO.go).click();
  await openTitle(page, 3, chapterHeadings[2]);
}

export const nextAfterReview = (page: Page) =>
  button(page, /^К четвёртой главе(?: · без оставшихся проверок)?$/);

export async function replayBackCase(page: Page) {
  await button(page, 'Назад в реконструкции').click();
  await button(page, 'Найти причину').click();
  await button(page, 'Применить исправление в реконструкции').click();
  await button(page, 'Назад после исправления').click();
  await button(page, 'Как было в проекте').click();
}

export const openReviewPlan = (page: Page) =>
  button(page, 'К плану ревью').click();

export function layerToggle(
  page: Page,
  id: LayerId,
  action: 'Добавить' | 'Убрать',
) {
  return button(page, new RegExp(`^${LAYER_BY_ID[id].title}: ${action}`));
}

export async function submitLayers(page: Page) {
  await button(page, POLISH.confirm).click();
  await button(page, PROOF_FOUR.reveal).click();
  await button(page, NEXT_FOUR.go).click();
  await openTitle(page, 5, chapterHeadings[4]);
}
