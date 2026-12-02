import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { NOT_USED, STACK } from './stack.ru';

const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as {
  dependencies: Record<string, string>;
  devDependencies: Record<string, string>;
};
const installed = new Set([
  ...Object.keys(pkg.dependencies),
  ...Object.keys(pkg.devDependencies),
]);
const worklog = readFileSync('AI_WORKLOG.md', 'utf8');
const items = STACK.flatMap((g) => g.items);

describe('stack.ru.ts matches the repository (SPEC §3.10)', () => {
  it('names only packages that are in package.json', () => {
    const missing = items
      .flatMap((i) => i.packages ?? [])
      .filter((p) => !installed.has(p));
    expect(missing).toEqual([]);
  });

  it('covers every runtime dependency', () => {
    const named = new Set(items.flatMap((i) => i.packages ?? []));
    expect(Object.keys(pkg.dependencies).filter((d) => !named.has(d))).toEqual(
      [],
    );
  });

  it('names only AI tools and extensions recorded in AI_WORKLOG.md', () => {
    const missing = items
      .flatMap((i) => i.worklog ?? [])
      .filter((text) => !worklog.includes(text));
    expect(missing).toEqual([]);
  });

  it('has every required group, each item with a reason', () => {
    expect(STACK.map((g) => g.title)).toEqual([
      'Frontend',
      'Библиотеки',
      'Тесты и качество',
      'AI-модели и среды',
      'MCP / плагины / скиллы',
      'Хостинг',
      'Backend / БД',
    ]);
    for (const item of [...items, ...NOT_USED])
      expect(item.why.trim().length, item.name).toBeGreaterThan(10);
  });

  it('lists the eight deliberately unused technologies', () => {
    expect(NOT_USED).toHaveLength(8);
  });

  it('does not claim a runtime LLM, backend or router dependency', () => {
    for (const name of [
      'openai',
      '@anthropic-ai/sdk',
      'react-router',
      'express',
    ])
      expect(installed.has(name)).toBe(false);
  });
});
