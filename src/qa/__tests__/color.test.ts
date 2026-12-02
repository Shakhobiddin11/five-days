import { describe, expect, it } from 'vitest';
import { composite, contrastRatio, parseColor } from '../checks/color';

const hex = (value: string) => parseColor(value)!;

describe('parseColor', () => {
  it.each([
    ['#777', { r: 119, g: 119, b: 119, a: 1 }],
    ['#777777', { r: 119, g: 119, b: 119, a: 1 }],
    ['#00000080', { r: 0, g: 0, b: 0, a: 128 / 255 }],
    ['rgb(20, 20, 20)', { r: 20, g: 20, b: 20, a: 1 }],
    ['rgba(255, 0, 0, 0.5)', { r: 255, g: 0, b: 0, a: 0.5 }],
    ['rgb(255 0 0 / 50%)', { r: 255, g: 0, b: 0, a: 0.5 }],
    ['transparent', { r: 0, g: 0, b: 0, a: 0 }],
  ])('parses %s', (input, expected) => {
    expect(parseColor(input)).toEqual(expected);
  });

  it.each(['oklch(60% 0.1 30)', 'red', 'rgb(1, 2)', 'rgb(a, b, c)', ''])(
    'returns null for unsupported %s',
    (input) => {
      expect(parseColor(input)).toBeNull();
    },
  );
});

describe('contrastRatio (WCAG 2.x reference pairs)', () => {
  it.each([
    ['#000000', '#ffffff', 21],
    ['#777777', '#ffffff', 4.48],
    ['#767676', '#ffffff', 4.54],
    // FIVE DAYS tokens, values recorded in D-021.
    ['#ad3300', '#f3f0e8', 5.673],
    ['#4a4943', '#f3f0e8', 7.93],
    ['#ff4f00', '#f3f0e8', 2.895],
  ])('%s on %s ≈ %s:1', (fg, bg, expected) => {
    expect(contrastRatio(hex(fg), hex(bg))).toBeCloseTo(expected, 2);
  });

  it('is symmetric', () => {
    expect(contrastRatio(hex('#123456'), hex('#fedcba'))).toBe(
      contrastRatio(hex('#fedcba'), hex('#123456')),
    );
  });
});

describe('composite', () => {
  it('blends a half-transparent layer onto an opaque colour', () => {
    expect(composite(hex('rgba(0, 0, 0, 0.5)'), hex('#ffffff'))).toEqual({
      r: 127.5,
      g: 127.5,
      b: 127.5,
      a: 1,
    });
  });
});
