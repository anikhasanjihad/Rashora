/**
 * Helpers for the Dynamic Hero Theme: turn a raw colour pulled from hero
 * artwork into a tasteful, readable accent, and interpolate between accents.
 * Pure functions only, so they are cheap to test and safe to call anywhere.
 */

type Rgb = [number, number, number];
type Hsl = [number, number, number];

const HEX = /^#[0-9a-fA-F]{6}$/;

export const isHex = (value: unknown): value is string =>
  typeof value === 'string' && HEX.test(value);

const toRgb = (hex: string): Rgb => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];

const toHex = ([r, g, b]: Rgb): string =>
  `#${[r, g, b]
    .map(c => Math.max(0, Math.min(255, Math.round(c))).toString(16).padStart(2, '0'))
    .join('')}`.toUpperCase();

const rgbToHsl = ([r, g, b]: Rgb): Hsl => {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) {
    return [0, 0, l];
  }
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h: number;
  if (max === rn) {
    h = (gn - bn) / d + (gn < bn ? 6 : 0);
  } else if (max === gn) {
    h = (bn - rn) / d + 2;
  } else {
    h = (rn - gn) / d + 4;
  }
  return [h / 6, s, l];
};

const hslToRgb = ([h, s, l]: Hsl): Rgb => {
  if (s === 0) {
    const v = l * 255;
    return [v, v, v];
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const channel = (t: number) => {
    let x = t;
    if (x < 0) x += 1;
    if (x > 1) x -= 1;
    if (x < 1 / 6) return p + (q - p) * 6 * x;
    if (x < 1 / 2) return q;
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
    return p;
  };
  return [channel(h + 1 / 3) * 255, channel(h) * 255, channel(h - 1 / 3) * 255];
};

/** Saturation / lightness window that keeps accents vivid but never garish. */
export const HERO_ACCENT_LIMITS = {
  minSaturation: 0.38,
  maxSaturation: 0.78,
  minLightness: 0.46,
  maxLightness: 0.64,
} as const;

const MIN_CONTRAST_SURFACE = '#0E0E0E';
const MIN_CONTRAST = 4.5;

/**
 * Clamp an extracted colour so it reads well as an accent on the dark UI:
 * no neon (saturation capped), no mud (saturation floored), never so dark that
 * it disappears or so light that white text on it fails.
 */
export const normalizeHeroAccent = (hex: string, fallback: string): string => {
  if (!isHex(hex)) {
    return fallback;
  }
  const [h, s, l] = rgbToHsl(toRgb(hex));
  const {minSaturation, maxSaturation, minLightness, maxLightness} =
    HERO_ACCENT_LIMITS;
  // Greys carry no hue, so there is nothing to adapt to: keep the brand accent.
  if (s < 0.08) {
    return fallback;
  }
  const sat = Math.min(maxSaturation, Math.max(minSaturation, s));
  let light = Math.min(maxLightness, Math.max(minLightness, l));
  let candidate = toHex(hslToRgb([h, sat, light]));
  // Blues and purples are perceptually dark even at mid lightness. Lift them
  // until they clear AA contrast against the app's near-black surfaces.
  while (contrastRatio(candidate, MIN_CONTRAST_SURFACE) < MIN_CONTRAST && light < 0.8) {
    light += 0.02;
    candidate = toHex(hslToRgb([h, sat, light]));
  }
  return candidate;
};

export const mixColors = (from: string, to: string, t: number): string => {
  // Dynamic system colours may arrive in other formats; never throw in render.
  if (!isHex(from) || !isHex(to)) {
    return from;
  }
  const a = toRgb(from);
  const b = toRgb(to);
  return toHex([
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ]);
};

/** `#RRGGBB` + alpha 0..1 → `rgba(...)`. Falls back to the input if not hex. */
export const withAlpha = (hex: string, alpha: number): string => {
  if (!isHex(hex)) {
    return hex;
  }
  const [r, g, b] = toRgb(hex);
  return `rgba(${r},${g},${b},${Math.max(0, Math.min(1, alpha))})`;
};

/** WCAG relative luminance contrast ratio between two hex colours. */
export function contrastRatio(a: string, b: string): number {
  const lum = (hex: string) => {
    const [r, g, bl] = toRgb(hex).map(c => {
      const v = c / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const la = lum(a);
  const lb = lum(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}
