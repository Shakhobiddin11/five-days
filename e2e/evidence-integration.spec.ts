import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { LINKS } from '../src/content/links';
import type { PublicEvidence } from '../src/evidence/public';
import { finaleCopy } from '../src/finale/finaleCopy.ru';

function readBuiltEvidence(): PublicEvidence {
  return JSON.parse(
    readFileSync(
      new URL('../src/content/generated/evidence.json', import.meta.url),
      'utf8',
    ),
  ) as PublicEvidence;
}

test('the approved week and built evidence stay distinct in the finale', async ({
  page,
}) => {
  const built = readBuiltEvidence();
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

test('Workflow shows the sourced Russian ChatGPT records and distinguishes retrospectives', async ({
  page,
}) => {
  const built = readBuiltEvidence();
  const ids = ['62', '63', '64', '65'].map(
    (suffix) => `s-2026-12-02-${suffix}`,
  );
  const expected = built.sessions.filter(({ id }) => ids.includes(id));
  expect(expected).toHaveLength(ids.length);
  expect(expected.every(({ actor }) => actor === 'chatgpt')).toBe(true);

  await page.goto('/#/workflow');
  await expect(
    page.getByText(/дословные цитаты, переводы и ретроспективные пересказы/),
  ).toBeVisible();
  const timeline = page.locator('section:has(> h2#tasks)');
  await timeline.getByRole('combobox', { name: 'Кто' }).selectOption('chatgpt');
  for (const { id, task } of expected) {
    const summary = timeline.locator('summary').filter({ hasText: id });
    await expect(summary.getByText(task, { exact: true })).toBeVisible();
  }

  const archive = 'docs/prompts/p71-chatgpt-conversation.md';
  const record = timeline
    .locator('details')
    .filter({ hasText: 's-2026-12-02-64' });
  await record.locator('summary').click();
  await expect(
    record.getByRole('link', { name: archive, exact: true }),
  ).toHaveAttribute(
    'href',
    `${LINKS.github}/blob/${built.sourceRef ?? 'main'}/${archive}`,
  );
});
