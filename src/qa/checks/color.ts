/** sRGB colour parsing and WCAG 2.x contrast maths. Pure functions. */

export interface Rgba {
  r: number; // 0–255
  g: number;
  b: number;
  a: number; // 0–1
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

function channel(token: string): number {
  return token.endsWith('%')
    ? clamp((parseFloat(token) / 100) * 255, 0, 255)
    : clamp(parseFloat(token), 0, 255);
}

function alpha(token: string | undefined): number {
  if (token === undefined) return 1;
  return token.endsWith('%')
    ? clamp(parseFloat(token) / 100, 0, 1)
    : clamp(parseFloat(token), 0, 1);
}

/**
 * Parses the forms browsers return from `getComputedStyle` for authored sRGB
 * colours: `rgb()`/`rgba()` (comma or space syntax, optional `/ alpha`),
 * hex (#rgb, #rgba, #rrggbb, #rrggbbaa) and `transparent`.
 * Returns null for anything else (e.g. `oklch()`), which callers treat as
 * "not measurable" rather than guessing.
 */
export function parseColor(input: string): Rgba | null {
  const value = input.trim().toLowerCase();
  if (value === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };

  const hex = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(value);
  if (hex) {
    let digits = hex[1]!;
    if (digits.length <= 4)
      digits = digits
        .split('')
        .map((d) => d + d)
        .join('');
    const n = (i: number) => parseInt(digits.slice(i, i + 2), 16);
    return {
      r: n(0),
      g: n(2),
      b: n(4),
      a: digits.length === 8 ? n(6) / 255 : 1,
    };
  }

  const fn = /^rgba?\((.*)\)$/.exec(value);
  if (!fn) return null;
  const [colour, slashAlpha] = fn[1]!.split('/').map((part) => part.trim());
  const parts = colour!.split(/[\s,]+/).filter(Boolean);
  if (parts.length !== 3 && parts.length !== 4) return null;
  if (slashAlpha !== undefined && parts.length === 4) return null;
  if ([...parts, slashAlpha ?? '0'].some((p) => Number.isNaN(parseFloat(p))))
    return null;
  return {
    r: channel(parts[0]!),
    g: channel(parts[1]!),
    b: channel(parts[2]!),
    a: alpha(slashAlpha ?? parts[3]),
  };
}

/** Source-over compositing of `top` onto an opaque `bottom`. */
export function composite(top: Rgba, bottom: Rgba): Rgba {
  const a = top.a;
  return {
    r: top.r * a + bottom.r * (1 - a),
    g: top.g * a + bottom.g * (1 - a),
    b: top.b * a + bottom.b * (1 - a),
    a: 1,
  };
}

/** WCAG 2.x relative luminance of an opaque colour. */
export function relativeLuminance({ r, g, b }: Rgba): number {
  const linear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

/** WCAG 2.x contrast ratio between two opaque colours (1–21). */
export function contrastRatio(a: Rgba, b: Rgba): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}
