import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// CSS Modules rename keyframe names inside `animation`. A module that
// names a keyframe defined only in a global stylesheet silently gets no
// animation (P7.3 regression: 16 kit animations never ran). Modules must
// use the `--kf-*` tokens from motion.css or define keyframes locally.

function cssFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory()
      ? cssFiles(join(dir, e.name))
      : e.name.endsWith('.css')
        ? [join(dir, e.name)]
        : [],
  );
}

const keyframes = (css: string) =>
  new Set([...css.matchAll(/@keyframes\s+([\w-]+)/g)].map((m) => m[1]!));

const files = cssFiles('src');
const globalNames = new Set(
  files
    .filter((f) => !f.endsWith('.module.css'))
    .flatMap((f) => [...keyframes(readFileSync(f, 'utf8'))]),
);

describe('animation names reach their keyframes', () => {
  it('finds the shared motion keyframes', () => {
    expect(globalNames.has('ch-rise')).toBe(true);
  });

  for (const file of files.filter((f) => f.endsWith('.module.css'))) {
    it(file, () => {
      const css = readFileSync(file, 'utf8');
      const local = keyframes(css);
      const broken = [...css.matchAll(/animation(?:-name)?\s*:([^;{}]*)/g)]
        .flatMap((m) => m[1]!.match(/[a-zA-Z_][\w-]*/g) ?? [])
        .filter((name) => globalNames.has(name) && !local.has(name));
      expect(broken, `${file} names global keyframes directly`).toEqual([]);
    });
  }
});
