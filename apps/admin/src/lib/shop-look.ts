/**
 * The shop's look: its name, its logo and its two colours, as the owner sets them from the phone.
 *
 * The server keeps the look (`PATCH /api/v1/businesses/me/branding`), so every phone and the web shop wear the same
 * one. This file is the reading and the arithmetic, with no request and no screen in it: what the saved look is, what
 * the owner has changed, whether a colour can carry words, and the handful of looks offered as a starting point.
 */

export type ShopLook = {
  /** The name the shop goes by on its screens. */
  name: string;
  /** `#RRGGBB`. The colour of headers, main buttons and marks. */
  primary: string;
  /** `#RRGGBB`, the second colour, for highlights. Null when the shop has none: highlights then follow the main colour. */
  accent: string | null;
  logoUrl: string | null;
};

/** What a shop wears when its owner has chosen nothing: the staff apps' own green. */
export const DEFAULT_LOOK_COLORS: { primary: string; accent: string | null } = { primary: '#014b10', accent: null };

const HEX = /^#[0-9a-f]{6}$/i;

/** A colour as the server accepts it, or null: `#abc`, `014B10` and stray spaces are tidied, anything else is refused. */
export function cleanHex(input: string): string | null {
  let text = input.trim().toLowerCase();
  if (!text) return null;
  if (!text.startsWith('#')) text = `#${text}`;
  if (/^#[0-9a-f]{3}$/.test(text)) text = `#${text[1]}${text[1]}${text[2]}${text[2]}${text[3]}${text[3]}`;
  return HEX.test(text) ? text : null;
}

function asText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

/** The look the server holds, from the `branding` part of its answer. Anything missing or malformed is the default. */
export function readLook(branding: unknown, shopName: string): ShopLook {
  const row = (branding && typeof branding === 'object' ? branding : {}) as Record<string, unknown>;
  const logo = asText(row.logoUrl);
  return {
    name: asText(row.displayName) || shopName.trim(),
    primary: cleanHex(asText(row.primaryColor)) ?? DEFAULT_LOOK_COLORS.primary,
    accent: cleanHex(asText(row.accentColor)),
    logoUrl: /^https?:\/\//i.test(logo) ? logo : null,
  };
}

export type LookPatch = { displayName?: string; primaryColor?: string; accentColor?: string };

/** Only what the owner changed is sent, so a save from this phone cannot undo something set on the web meanwhile. */
export function lookChanges(saved: ShopLook, draft: ShopLook): LookPatch {
  const patch: LookPatch = {};
  const name = draft.name.trim();
  if (name && name !== saved.name) patch.displayName = name;
  if (draft.primary.toLowerCase() !== saved.primary.toLowerCase()) patch.primaryColor = draft.primary;
  // An empty colour is how the server is told to forget one: the shop goes back to having no second colour.
  if ((draft.accent ?? '').toLowerCase() !== (saved.accent ?? '').toLowerCase()) patch.accentColor = draft.accent ?? '';
  return patch;
}

/** The colour highlights are drawn in: the second colour, or the main one when the shop has no second. */
export function accentOf(look: Pick<ShopLook, 'primary' | 'accent'>): string {
  return look.accent ?? look.primary;
}

export function hasChanges(saved: ShopLook, draft: ShopLook): boolean {
  return Object.keys(lookChanges(saved, draft)).length > 0;
}

function channels(hex: string): [number, number, number] {
  return [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)) as [number, number, number];
}

/** WCAG relative luminance, 0 (black) to 1 (white). */
export function luminance(hex: string): number {
  const [r, g, b] = channels(hex).map((value) => {
    const part = value / 255;
    return part <= 0.03928 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

/** The ink that reads best on a fill of this colour. */
export function inkOn(hex: string): '#ffffff' | '#16180f' {
  return contrast(hex, '#ffffff') >= contrast(hex, '#16180f') ? '#ffffff' : '#16180f';
}

/**
 * A word of caution about a main colour, or null. A header in the main colour sits on the screen's cream ground and
 * carries the shop's name, so a colour too close to the ground makes both disappear.
 */
export function primaryCaution(hex: string): string | null {
  if (contrast(hex, '#f7f6f0') < 2) return 'This colour is very close to the background. Headers and buttons will be hard to see.';
  if (contrast(hex, inkOn(hex)) < 4.5) return 'Words on this colour will be hard to read. A little darker or lighter fixes it.';
  return null;
}

function mix(hex: string, toward: number, amount: number): string {
  return `#${channels(hex)
    .map((value) => Math.round(value + (toward - value) * amount).toString(16).padStart(2, '0'))
    .join('')}`;
}

/** Colours that sit well beside a main colour: a deeper one, a lighter one, and the same hue turned a third round. */
export function companions(primary: string): string[] {
  const [r, g, b] = channels(primary);
  const turned = `#${[b, r, g].map((value) => value.toString(16).padStart(2, '0')).join('')}`;
  return [...new Set([mix(primary, 0, 0.3), mix(primary, 255, 0.35), mix(turned, 0, 0.15), '#f2c438'])].filter((hex) => hex !== primary.toLowerCase());
}

export type LookPreset = { id: string; name: string; primary: string; accent: string | null };

/** Starting points. Each main colour carries white words at 4.5:1 or better, so none needs a caution. */
export const LOOK_PRESETS: readonly LookPreset[] = [
  { id: 'kiosk', name: 'Kiosk green', primary: '#014b10', accent: null },
  { id: 'market', name: 'Market', primary: '#15803d', accent: '#f2c438' },
  { id: 'ocean', name: 'Coast', primary: '#0b5c7a', accent: '#f08a4b' },
  { id: 'ink', name: 'Ink', primary: '#1f2937', accent: '#d97706' },
  { id: 'berry', name: 'Berry', primary: '#8a1c4a', accent: '#f2c438' },
  { id: 'clay', name: 'Clay', primary: '#9a3412', accent: '#14532d' },
  { id: 'royal', name: 'Royal', primary: '#3730a3', accent: '#f59e0b' },
  { id: 'teal', name: 'Teal', primary: '#0f766e', accent: '#b45309' },
];

/** Which starting point a look is, if it is exactly one of them. */
export function presetFor(look: Pick<ShopLook, 'primary' | 'accent'>): string | null {
  return LOOK_PRESETS.find((preset) => preset.primary === look.primary.toLowerCase() && (preset.accent ?? '') === (look.accent ?? '').toLowerCase())?.id ?? null;
}

function hsl(hue: number, saturation: number, light: number): string {
  const a = saturation * Math.min(light, 1 - light);
  const part = (n: number) => {
    const k = (n + hue / 30) % 12;
    return Math.round(255 * (light - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0');
  };
  return `#${part(0)}${part(8)}${part(4)}`;
}

export type ColourFamily = { name: string; swatch: string; shades: string[] };

const FAMILIES: readonly [string, number, number][] = [
  ['Green', 140, 0.72],
  ['Teal', 174, 0.78],
  ['Blue', 205, 0.82],
  ['Indigo', 238, 0.55],
  ['Purple', 275, 0.5],
  ['Berry', 330, 0.66],
  ['Red', 4, 0.68],
  ['Clay', 20, 0.78],
  ['Brown', 28, 0.4],
  ['Slate', 215, 0.16],
];

/**
 * Colours to pick from without typing a code: ten families, five shades of each. For a main colour every shade is deep
 * enough to carry white words at 4.5:1 and to show on the cream ground, so nothing offered needs a caution. For a
 * second colour the shades run lighter, because a highlight does not have to carry a header.
 */
export function colourFamilies(use: 'main' | 'second'): ColourFamily[] {
  const lights = use === 'main' ? [0.13, 0.17, 0.21, 0.25, 0.29] : [0.3, 0.4, 0.5, 0.6, 0.7];
  return FAMILIES.map(([name, hue, saturation]) => {
    // Highlights are set a little quieter than a header: at full strength the lighter shades turn neon.
    const shades = lights.map((light) => hsl(hue, use === 'main' ? saturation : saturation * 0.74, light));
    return { name, swatch: shades[use === 'main' ? 3 : 2] as string, shades };
  });
}

/** Which family a colour was picked from, if it is one of the shades offered. */
export function familyOf(hex: string | null, families: readonly ColourFamily[]): string | null {
  if (!hex) return null;
  return families.find((family) => family.shades.includes(hex.toLowerCase()))?.name ?? null;
}

export type LookStatus = 'saved' | 'changed' | 'saving';

export function statusWords(status: LookStatus): string {
  if (status === 'saving') return 'Saving…';
  return status === 'changed' ? 'Not saved yet' : 'Saved for every phone';
}
