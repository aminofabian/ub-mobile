import { shade, shopBrand } from '@kiosk/ui';

/**
 * The counter's own palette: a warm paper ground, the staff apps' deep green as the accent, and near-black ink. The
 * object keeps its old name, AMBER, from when the accent was amber; only the colours changed.
 */
export const AMBER = {
  /** The accent: buttons, the active tab, the rule under the department in use. The open shop's own colour. */
  get primary(): string {
    return shopBrand().primary;
  },
  get primaryDeep(): string {
    return shopBrand().primaryDeep;
  },
  /** A wash of the accent, for chips, tints and the selected department. */
  get wash(): string {
    return shade(shopBrand().primary, 255, 0.9);
  },
  get washStrong(): string {
    return shade(shopBrand().primary, 255, 0.8);
  },
  /** The page and the cards that sit on it. */
  page: '#FBF7F1',
  card: '#FFFFFF',
  cardSunken: '#F6F1E8',
  ink: '#17130D',
  inkMuted: '#6B6357',
  inkQuiet: '#9C9384',
  line: '#EDE6DA',
  lineStrong: '#DCD2C2',
  success: '#1F7A44',
  successWash: '#E6F3E9',
  danger: '#C4402A',
  dangerWash: '#FBEAE6',
} as const;
