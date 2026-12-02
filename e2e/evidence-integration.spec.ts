import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { LINKS } from '../src/content/links';
import type { PublicEvidence } from '../src/evidence/public';
import { finaleCopy } from '../src/finale/finaleCopy.ru';

test('the approved week and built evidence stay distinct in the finale', async ({
  page,
}) => {
  const built = JSON.parse(
    readFileSync(
      new URL('../src/content/generated/evidence.json', import.meta.url),
      'utf8',
    ),
  ) as PublicEvidence;
  expect(built.issues).toEqual({ errors: 0, warnings: 0 });

  await page.goto('/#/finale');
  await expect(
    page.getByRole('heading', { name: finaleCopy.projectHeading }),
  ).toBeVisible();
  await page.getByText(finaleCopy.compare, { exact: true }).click();
  const comparison = page.getByRole('region', {
    name: 'Моя неделя в модели и в журнале',
  });
  const model = comparison.locator('[data-week="model"]');
  await expect(model).toContainText(/25,5\s+ч/);
  await expect(model.getByText('МОДЕЛЬ', { exact: true })).toBeVisible();
  const recorded = comparison.locator('[data-week="recorded"]');
  if (
    built.sessions.some(
      ({ durationMin, estimated }) => durationMin != null && !estimated,
    )
  ) {
    await expect(recorded.getByText('РЕАЛЬНО', { exact: true })).toBeVisible();
  } else {
    await expect(recorded).toContainText(
      'Нет доступных записей о длительности.',
    );
  }

  for (const id of ['D-038', 'D-039', 'D-040', 'D-041', 'D-042', 'D-043']) {
    const source = comparison.getByRole('link', { name: `${id} · решение` });
    await expect(source).toBeVisible();
    const href = await source.getAttribute('href');
    expect(href).toMatch(
      new RegExp(`/blob/${built.sourceRef ?? 'main'}/DECISIONS\\.md#`),
    );
  }
  await expect(
    page.getByRole('link', { name: 'AI_WORKLOG.md' }),
  ).toHaveAttribute(
    'href',
    `${LINKS.github}/blob/${built.sourceRef ?? 'main'}/AI_WORKLOG.md`,
  );
});
