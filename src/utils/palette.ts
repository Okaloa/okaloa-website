// The Okaloa colour palette on the website. Keep in sync with studio/schemaTypes/palette.ts.
// The CSS classes for these colours are in global.css (text-color-*, marker-*) and sections.css (backgrounds, borders).

export const PALETTE: Record<string, string> = {
  'brand-red': '#dd6343',
  muted: '#4a5568',
  dark: '#3e3f59',
  white: '#ffffff',
  'risk-pink': '#a4365f',
  'risk-blue': '#5c81be',
  'risk-green': '#72a295',
  'risk-yellow': '#f7a231',
  'okaloa-green': '#82a272',
  'okaloa-blue': '#627f96',
};

// Colours removed from the palette (December 2026) and what they became.
const RETIRED: Record<string, string> = { navy: 'risk-blue', green: 'okaloa-green', amber: 'risk-yellow' };

// Backgrounds and box borders: fixed values plus the palette ("charcoal" and "red" there mean
// Dark Charcoal and Okaloa Red, because "dark" already means the hero & footer colour).
const SURFACE_FIXED: Record<string, string> = {
  white: '#ffffff',
  lightGrey: '#f7f9fb',
  dark: '#253437',
  charcoal: PALETTE.dark,
  red: PALETTE['brand-red'],
};

const DARK_BACKGROUND = '#253437';
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

export function isHex(value: any): value is string {
  return typeof value === 'string' && HEX.test(value);
}

function luminance(hex: string): number {
  let h = hex.slice(1);
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio between two hex colours (1 = none, 21 = black on white). */
export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => p - q);
  return (y + 0.05) / (x + 0.05);
}

/** True when text in this colour is hard to read on the dark (hero) background. */
export function lowOnDark(hex: string): boolean {
  return contrast(hex, DARK_BACKGROUND) < 3;
}

/** Palette key for a stored text/marker colour (old keys are converted); undefined when none. */
export function paletteKey(value: any): string | undefined {
  const key = RETIRED[value] || value;
  return PALETTE[key] ? key : undefined;
}

export interface Surface {
  /** CSS modifier: a fixed/palette value, or "custom" */
  key: string;
  /** Background hex (for custom backgrounds) */
  hex: string;
  /** Light text needed on this background */
  dark: boolean;
}

/** Background (box or section) → class key, colour and whether its text must be light. */
export function resolveSurface(value: any, custom?: any, fallback = 'white'): Surface {
  let key = value;
  if (key === 'custom' && isHex(custom)) {
    // keep "custom"
  } else if (RETIRED[key]) {
    key = RETIRED[key];
  } else if (!SURFACE_FIXED[key] && !PALETTE[key]) {
    key = fallback;
  }
  const hex = key === 'custom' ? custom : SURFACE_FIXED[key] || PALETTE[key];
  // Light text when white reads well enough on it (contrast at least 3:1)
  return { key, hex, dark: contrast('#ffffff', hex) >= 3 };
}

/** Box top border → class key and colour; undefined for none/unknown. */
export function resolveBorder(value: any, custom?: any): { key: string; hex: string } | undefined {
  if (!value || value === 'none') return undefined;
  if (value === 'custom') return isHex(custom) ? { key: 'custom', hex: custom } : undefined;
  const key = RETIRED[value] || value;
  const hex = SURFACE_FIXED[key] || PALETTE[key];
  return hex ? { key, hex } : undefined;
}
