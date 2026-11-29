/**
 * The colours of the shop this phone is working in.
 *
 * Every staff screen draws its accent from one of three palettes (`MART` in `@kiosk/staff`, `theme` here, the Grocery
 * counter's own). Their accent entries read this value, so a shop's colours reach every screen from one place. It is
 * set by the sign-in shell before any screen of the shop is drawn, and it does not change under someone who is working.
 *
 * No imports: a palette may read it while its own module is still loading, and node can test it directly.
 */

export type ShopBrand = {
  /** Buttons, headers, the active tab. */
  primary: string;
  /** A deeper shade of `primary`, for pressed states and for words on a wash of it. */
  primaryDeep: string;
  /** The second colour, for highlights. */
  accent: string;
};

/** What a shop wears when its owner has chosen nothing: the staff apps' own green. */
export const KIOSK_BRAND: ShopBrand = { primary: '#014b10', primaryDeep: '#01380c', accent: '#014b10' };

/** The cream every staff screen sits on. A brand colour has to show against it. */
const GROUND = '#f7f6f0';

let worn: ShopBrand = KIOSK_BRAND;
let version = 0;

const HEX = /^#[0-9a-f]{6}$/i;

function channels(hex: string): [number, number, number] {
  return [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)) as [number, number, number];
}

function luminance(hex: string): number {
  const [r, g, b] = channels(hex).map((value) => {
    const part = value / 255;
    return part <= 0.03928 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

/** A colour moved part of the way to black (`toward` 0) or white (`toward` 255). */
export function shade(hex: string, toward: 0 | 255, amount: number): string {
  return `#${channels(hex)
    .map((value) => Math.round(value + (toward - value) * amount).toString(16).padStart(2, '0'))
    .join('')}`;
}

/**
 * The brand a shop's saved look gives the staff screens.
 *
 * Staff screens write words and draw icons in the main colour straight onto the cream ground, so a main colour that
 * does not reach 3:1 against it would make them vanish: that shop keeps the Kiosk green. A second colour that is
 * missing or malformed follows the main one.
 */
export function brandFromLook(look: { primaryColor?: unknown; accentColor?: unknown } | null | undefined): ShopBrand {
  const primary = typeof look?.primaryColor === 'string' && HEX.test(look.primaryColor.trim()) ? look.primaryColor.trim().toLowerCase() : null;
  if (!primary || contrast(primary, GROUND) < 3) return KIOSK_BRAND;
  const accent = typeof look?.accentColor === 'string' && HEX.test(look.accentColor.trim()) ? look.accentColor.trim().toLowerCase() : primary;
  return { primary, primaryDeep: shade(primary, 0, 0.25), accent: contrast(accent, GROUND) < 1.5 ? primary : accent };
}

/** The brand in use now. */
export function shopBrand(): ShopBrand {
  return worn;
}

/** Counts changes of brand, so something built from the brand knows when to be built again. */
export function shopBrandVersion(): number {
  return version;
}

/** Puts a brand on. Returns whether anything changed. Null takes it off again. */
export function wearShopBrand(brand: ShopBrand | null): boolean {
  const next = brand ?? KIOSK_BRAND;
  if (next.primary === worn.primary && next.primaryDeep === worn.primaryDeep && next.accent === worn.accent) return false;
  worn = next;
  version += 1;
  return true;
}

/**
 * A style sheet that holds the shop's colours.
 *
 * A style sheet is normally built once, when its file loads, which is before anyone has chosen a shop. This builds it
 * the first time a style is read and again whenever the brand has changed since, so `styles.button` is always in the
 * colours of the shop that is open. Screens use it exactly as they use a plain sheet.
 */
export function brandSheet<T extends object>(build: () => T): T {
  let built: T | null = null;
  let builtFor = -1;
  const current = (): T => {
    if (built === null || builtFor !== version) {
      built = build();
      builtFor = version;
    }
    return built;
  };
  const sheet = {} as T;
  for (const key of Object.keys(current()) as (keyof T)[]) {
    Object.defineProperty(sheet, key, { enumerable: true, get: () => current()[key] });
  }
  return sheet;
}
