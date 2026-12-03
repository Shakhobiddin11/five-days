import { expect, test } from '@playwright/test';
import { OPENING } from '../src/chapters/story/opening.ru';
import { FEATURE_IDS, LAYER_IDS } from '../src/engine/types';

const devPort = Number(process.env.FIVE_DAYS_E2E_DEV_PORT ?? 4174);
const playground = `http://127.0.0.1:${devPort}/#/dev/preview`;

test('playground assembles scope and restores edit and stage history', async ({
  page,
}) => {
  await page.goto(`${playground}?debug=%25%zz`);
  const preview = page.locator('[data-preview]');
  const next = page.getByRole('button', { name: 'Следующий этап' });
  const chat = preview.locator('[data-preview-block="chat"]');
  await expect(preview).toHaveAttribute('data-stage', 'empty');
  await next.click();
  await expect(preview).toHaveAttribute('data-stage', 'wireframe');
  await expect(chat).toHaveCount(1);
  await expect(page).toHaveURL(/\?debug=%25%zz&run=v1\.[A-Za-z0-9_-]+$/);
  const withChatUrl = page.url();
  const historyLength = await page.evaluate(() => history.length);
  await page.getByRole('checkbox', { name: 'AI-чат с посетителем' }).uncheck();
  await expect(chat).toHaveCount(0);
  await expect(page).toHaveURL(/\?debug=%25%zz&run=v1\.[A-Za-z0-9_-]+$/);
  await expect.poll(() => page.url()).not.toBe(withChatUrl);
  expect(await page.evaluate(() => history.length)).toBe(historyLength);
  const wireframeUrl = page.url();

  await next.click();
  await expect(preview).toHaveAttribute('data-stage', 'content');
  await expect(chat).toHaveCount(0);
  await expect.poll(() => page.url()).not.toBe(wireframeUrl);
  const contentUrl = page.url();
  await page.reload();
  await expect(preview).toHaveAttribute('data-stage', 'content');
  await expect(chat).toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveURL(wireframeUrl);
  await expect(preview).toHaveAttribute('data-stage', 'wireframe');
  await expect(
    page.getByRole('checkbox', { name: 'AI-чат с посетителем' }),
  ).not.toBeChecked();
  await page.goForward();
  await expect(page).toHaveURL(contentUrl);
  await expect(preview).toHaveAttribute('data-stage', 'content');
});

test('playground recovers an invalid saved run without crashing', async ({
  page,
}) => {
  await page.goto(`${playground}?run=v1.malformed`);
  await expect(page.getByText('Ссылка устарела — начнём заново')).toBeVisible();
  await expect(page.locator('[data-preview]')).toHaveAttribute(
    'data-stage',
    'empty',
  );
  await page.getByRole('button', { name: 'Следующий этап' }).click();
  await expect(page.locator('[data-preview]')).toHaveAttribute(
    'data-stage',
    'wireframe',
  );
  await expect(
    page.getByText('Ссылка устарела — начнём заново'),
  ).not.toBeVisible();
  await expect(page).not.toHaveURL(/run=v1\.malformed/);
});

test('assembled preview scopes all defects and keeps the containing app responsive', async ({
  page,
}, testInfo) => {
  await page.goto(playground);
  const preview = page.locator('[data-preview]');
  const scenario = page.getByRole('combobox', { name: 'Загрузить сценарий' });
  await expect(preview).toHaveAttribute(
    'data-device',
    testInfo.project.name === 'mobile-chromium' ? 'phone' : 'desktop',
  );
  await page.getByRole('button', { name: 'Телефон', exact: true }).click();
  await scenario.selectOption({ label: 'Все функции' });
  await expect(preview).toHaveAttribute('data-stage', 'assembled');
  await expect(preview).toHaveAttribute('inert', '');
  await expect(preview).toHaveAttribute('aria-hidden', 'true');
  for (const id of FEATURE_IDS) {
    await expect(preview).toHaveAttribute(
      `data-defect-${id.toLowerCase()}`,
      'on',
    );
    await expect(
      preview.locator(`[data-source="defect:${id}"]`).first(),
    ).toHaveCount(1);
  }
  const phone = page.locator('[data-frame-viewport="phone"]');
  expect(
    await phone.evaluate((element) => (element as HTMLElement).offsetWidth),
  ).toBe(375);
  expect(
    await preview.evaluate(
      (element) => element.scrollWidth > element.clientWidth,
    ),
  ).toBe(true);
  expect(
    await preview
      .locator('[data-source="defect:journey"]')
      .evaluate((element) => ({
        width: (element as HTMLElement).offsetWidth,
        height: (element as HTMLElement).offsetHeight,
      })),
  ).toEqual({ width: 18, height: 18 });
  await expect(
    preview.locator('img[data-source="defect:stack"]:not([alt])'),
  ).toHaveCount(1);
  await expect(
    preview.locator(
      'button[data-source="defect:comparison"]:not([aria-label])',
    ),
  ).toHaveCount(1);
  await expect(
    page.getByRole('status').filter({ hasText: 'Известные дефекты:' }),
  ).toContainText('12');

  await scenario.selectOption({ label: 'С ревью и слоями' });
  for (const id of LAYER_IDS)
    await expect(preview).toHaveAttribute(`data-layer-${id}`, 'on');
  for (const id of FEATURE_IDS)
    await expect(preview).toHaveAttribute(
      `data-defect-${id.toLowerCase()}`,
      'off',
    );
  expect(
    await preview.evaluate(
      (element) => element.scrollWidth <= element.clientWidth,
    ),
  ).toBe(true);
  await expect(
    page.getByRole('status').filter({ hasText: 'Известные дефекты:' }),
  ).toContainText('0');
  const design = page.getByRole('checkbox', { name: /Дизайн-система/ });
  const withDesignUrl = page.url();
  await design.uncheck();
  await expect(preview).toHaveAttribute('data-layer-design', 'off');
  await expect.poll(() => page.url()).not.toBe(withDesignUrl);
  await page.reload();
  await expect(preview).toHaveAttribute('data-layer-design', 'off');
  await page.getByRole('button', { name: 'Компьютер', exact: true }).click();
  const desktop = page.locator('[data-frame-viewport="desktop"]');
  expect(
    await desktop.evaluate((element) => (element as HTMLElement).offsetWidth),
  ).toBe(1280);
  expect(
    await desktop.evaluate((element) => element.getBoundingClientRect().width),
  ).toBeLessThan(1280);
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
});

test('phone overflow is independently measurable for core and mobile adaptation', async ({
  page,
}) => {
  await page.goto(playground);
  const preview = page.locator('[data-preview]');
  const scenario = page.getByRole('combobox', { name: 'Загрузить сценарий' });
  const mobile = page.getByRole('checkbox', { name: /Мобильная адаптация/ });

  const expectOverflow = async (width: number, sources: string[]) => {
    await expect
      .poll(() =>
        preview.evaluate((root) => {
          const rightEdge = root.getBoundingClientRect().right;
          const overflows = (node: Element) =>
            node.getBoundingClientRect().right > rightEdge + 1;
          const sources = ['defect:core', 'layer:mobile'].filter((source) => {
            const witness = root.querySelector(`[data-source="${source}"]`);
            if (!witness || !overflows(witness)) return false;
            for (
              let parent = witness.parentElement;
              parent && parent !== root;
              parent = parent.parentElement
            ) {
              if (overflows(parent)) return false;
            }
            return true;
          });
          return {
            width: root.clientWidth,
            overflows: root.scrollWidth > root.clientWidth + 1,
            sources,
          };
        }),
      )
      .toEqual({ width, overflows: sources.length > 0, sources });
  };

  await page.getByRole('button', { name: 'Телефон', exact: true }).click();
  await scenario.selectOption({ label: 'С ревью и слоями' });
  await expect(preview).toHaveAttribute('data-stage', 'assembled');
  await expectOverflow(375, []);

  await scenario.selectOption({ label: 'Минимум вручную' });
  await expectOverflow(375, ['layer:mobile']);

  await scenario.selectOption({ label: 'Без ревью' });
  await expectOverflow(375, ['defect:core', 'layer:mobile']);

  await mobile.check();
  await expectOverflow(375, ['defect:core']);

  await mobile.uncheck();
  await page.getByRole('button', { name: 'Компьютер', exact: true }).click();
  await expectOverflow(1280, []);
});

test('production does not expose the development playground route', async ({
  page,
}) => {
  await page.goto('/#/dev/preview');
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: OPENING.lines.join(' '),
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Сборка превью' }),
  ).toHaveCount(0);
});
