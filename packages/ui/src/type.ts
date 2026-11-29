import { Platform, type TextStyle } from 'react-native';

/**
 * Same system face as `@kiosk/staff` — SF Pro / Roboto — so leftover Banner/Row/Text screens match.
 * Weight is stated beside the family so Android can express it.
 */
const SYSTEM_FACE = Platform.select({ ios: 'System', android: 'sans-serif', default: 'System' }) as string;

/**
 * The UI voice, mutable so an app can wear its own face. `@kiosk/staff`'s `setUiTypeface` calls `setUiFont` here as
 * well, so one switch at start-up changes both the shared components and the plain ones.
 */
/**
 * The UI voice: Plus Jakarta Sans, a face the apps may ship (SIL Open Font License) and already load in the shell. It
 * replaced the demo cut of Sande More, which printed its maker's mark on every full stop. The `SandeMore_*` files are
 * still loaded, so a licensed build could be switched back in this table alone.
 */
export const FONT = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  black: 'PlusJakartaSans_800ExtraBold',
};

export function setUiFont(family: { regular: string; medium: string; semibold: string; bold: string; black: string }): void {
  FONT.regular = family.regular;
  FONT.medium = family.medium;
  FONT.semibold = family.semibold;
  FONT.bold = family.bold;
  FONT.black = family.black;
}

export function resetUiFont(): void {
  setUiFont({ regular: SYSTEM_FACE, medium: SYSTEM_FACE, semibold: SYSTEM_FACE, bold: SYSTEM_FACE, black: SYSTEM_FACE });
}

/**
 * The weights, as plain strings rather than `TextStyle['fontWeight']`: a navigator's header style asks for `string`, and
 * the wider union (which admits numbers) is refused there. These five values satisfy both.
 */
export const WEIGHT: Record<'regular' | 'medium' | 'semibold' | 'bold' | 'black', '400' | '500' | '600' | '700' | '800'> = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  black: '800',
};
