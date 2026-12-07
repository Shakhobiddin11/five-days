import { expect, test } from '@playwright/test';
import { parseHash } from '../src/app/router';
import { decodeRunQuery, withRunQuery } from '../src/app/runUrl';
import { COPY } from '../src/content/copy.ru';
import { decisionCopy } from '../src/content/decisionsCopy.ru';
import { BALANCED_CLEAN } from '../src/engine/presets';
import { reducer } from '../src/engine/reducer';
import { finaleCopy } from '../src/finale/finaleCopy.ru';
import { chapterHeadings, layerToggle, openTitle } from './productionJourney';

test('a revised release loses its old result and can ship a newly checked plan', async ({
  page,
}) => {
  const firstRelease = reducer(
    { ...BALANCED_CLEAN, preflightRun: true },
    { type: 'RELEASE' },
  );
  const restore = () =>
    decodeRunQuery(parseHash(new URL(page.url()).hash).query);
  await page.goto(`/#/finale?${withRunQuery('', firstRelease)}`);
  await page.getByRole('button', { name: finaleCopy.revisit }).click();
  await expect(
    page.getByRole('heading', { name: decisionCopy.resultHeading }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'К предыдущей главе' }).click();
  await expect(page).toHaveURL(/#\/day\/4\?/);
  await openTitle(page, 4, chapterHeadings[3]);
  const mobile = layerToggle(page, 'mobile', 'Убрать');
  await expect(mobile).toHaveAttribute('aria-pressed', 'true');
  await mobile.click();
  await expect
    .poll(() => restore().state)
    .toMatchObject({
      step: 'day4',
      furthest: 'day5',
      preflightRun: false,
    });
  const revised = restore().state;
  expect(revised.layers).not.toContain('mobile');

  await page.goto(`/#/finale?${withRunQuery('', revised)}`);
  await expect(page).toHaveURL(/#\/day\/5\?/);
  await expect(
    page.getByRole('heading', { name: decisionCopy.resultHeading }),
  ).toHaveCount(0);
  await page
    .getByRole('button', { name: decisionCopy.run, exact: true })
    .click();
  const finding = page.locator('[data-finding-key="missingLayer:mobile"]');
  await expect(finding.locator('[data-provenance="measured"]')).toBeVisible();
  await finding
    .getByRole('button', { name: decisionCopy.accept, exact: true })
    .click();
  await page.getByRole('button', { name: COPY.ship, exact: true }).click();
  await expect(page).toHaveURL(/#\/finale\?/);
  await expect
    .poll(() => restore().state)
    .toMatchObject({
      step: 'finale',
      furthest: 'finale',
      preflightRun: true,
      accepted: ['missingLayer:mobile'],
    });
  await page.locator('summary').filter({ hasText: finaleCopy.shipped }).click();
  await expect(
    page.getByRole('region', { name: finaleCopy.accepted }),
  ).toContainText('Страница не помещается на телефоне');
});
