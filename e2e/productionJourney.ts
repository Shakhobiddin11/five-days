import { expect, type Page } from '@playwright/test';
import {
  CHAPTER_TITLES,
  type ChapterNumber,
} from '../src/chapters/story/chapters.ru';
import { NEXT_FOUR, POLISH, PROOF_FOUR } from '../src/chapters/story/four.ru';
import { BRIEF, IDEAS, NEXT_ONE, PROOF } from '../src/chapters/story/one.ru';
import { OPENING } from '../src/chapters/story/opening.ru';
import { NEXT_TWO, PROOF_TWO, TEAM } from '../src/chapters/story/two.ru';
import { LAYER_BY_ID } from '../src/content/scenario.ru';
import type { LayerId } from '../src/engine/types';

export const openingHeading = OPENING.lines.join(' ');
export const chapterHeadings = [
  'Идеи, которые просятся в релиз',
  TEAM.title,
  'Что нужно проверить?',
  POLISH.title,
  'Можно ли выпускать?',
] as const;

export const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: true });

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
  const title = button(page, cta);
  const action = page.getByRole('heading', { name: actionHeading, level: 1 });
  await expect(title.or(action)).toBeVisible();
  if (await title.isVisible()) await title.click();
}

export async function submitScope(page: Page) {
  await button(page, IDEAS.confirm).click();
  await button(page, PROOF.reveal).click();
  await button(page, NEXT_ONE.go).click();
  await openTitle(page, 2, chapterHeadings[1]);
}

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
  button(page, 'К четвёртой главе');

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
