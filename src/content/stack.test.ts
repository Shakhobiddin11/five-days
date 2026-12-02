import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { NOT_USED, STACK, STACK_FACTS } from './stack.ru';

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

  it('has every P7.1 category, each item saying what it does and why', () => {
    expect(STACK.map((g) => g.title)).toEqual([
      'Frontend и архитектура',
      'Состояние и хранение',
      'Тесты и качество',
      'AI-инструменты и процесс',
      'Хостинг и деплой',
      'Безопасность и доказательства',
    ]);
    for (const group of STACK)
      expect(group.summary.trim().length, group.id).toBeGreaterThan(20);
    for (const item of items) {
      expect(item.does.trim().length, item.name).toBeGreaterThan(10);
      expect(item.why.trim().length, item.name).toBeGreaterThan(10);
    }
  });

  it('still covers every SPEC §3.10 topic after regrouping', () => {
    const names = items.map((i) => i.name).join(' | ');
    for (const topic of [
      'React',
      'TypeScript',
      'Vite',
      'Zod',
      'Vitest',
      'Playwright',
      'ESLint',
      'Claude Code',
      'Codex',
      'ChatGPT',
      'MCP',
      'Скилл',
      'Vercel',
      'GitHub',
      'Backend и база данных',
    ])
      expect(names, topic).toContain(topic);
  });

  it('lists the eight deliberately unused technologies with alternatives', () => {
    expect(NOT_USED.map((i) => i.name)).toEqual([
      'LLM во время работы сайта',
      'Backend',
      'База данных',
      'Аналитика',
      '3D / WebGL',
      'Библиотека состояния',
      'CMS',
      'Библиотека маршрутизации',
    ]);
    for (const item of NOT_USED) {
      expect(item.why.trim().length, item.name).toBeGreaterThan(10);
      expect(item.instead.trim().length, item.name).toBeGreaterThan(5);
    }
  });

  it('states architecture facts that match package.json and vercel.json', () => {
    const value = (label: RegExp) =>
      STACK_FACTS.find((f) => label.test(f.label))?.value;
    expect(value(/пакетов в браузере/)).toBe(
      String(Object.keys(pkg.dependencies).length),
    );
    const csp = (
      JSON.parse(readFileSync('vercel.json', 'utf8')) as {
        headers: { headers: { key: string; value: string }[] }[];
      }
    ).headers
      .flatMap((h) => h.headers)
      .find((h) => h.key === 'Content-Security-Policy')!.value;
    expect(value(/чужим доменам/)).toBe('0');
    expect(csp).toMatch(/connect-src 'self'(;|$)/);
    expect(csp).toMatch(/script-src 'self'(;|$)/);
    expect(csp).not.toMatch(/https?:/);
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
