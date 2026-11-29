import * as react_jsx_runtime from 'react/jsx-runtime';
import { ViewStyle, TextStyle, TextProps, TextInputProps, StyleProp } from 'react-native';
import React from 'react';

interface ButtonProps {
    title: string;
    onPress: () => void;
    variant?: 'primary' | 'secondary' | 'danger';
    disabled?: boolean;
    style?: ViewStyle;
    textStyle?: TextStyle;
}
declare function Button({ title, onPress, variant, disabled, style, textStyle }: ButtonProps): react_jsx_runtime.JSX.Element;

interface CardProps {
    children: React.ReactNode;
    style?: ViewStyle;
}
declare function Card({ children, style }: CardProps): react_jsx_runtime.JSX.Element;

interface KioskTextProps extends TextProps {
    variant?: 'h1' | 'h2' | 'body' | 'caption' | 'muted';
    style?: TextStyle;
}
declare function Text({ variant, style, ...props }: KioskTextProps): react_jsx_runtime.JSX.Element;

type BannerTone = 'info' | 'warn' | 'danger' | 'ok';
interface BannerProps {
    tone?: BannerTone;
    children: React.ReactNode;
    style?: ViewStyle;
}
/** A short message above the content: something the person should know, or must do something about. */
declare function Banner({ tone, children, style }: BannerProps): react_jsx_runtime.JSX.Element;

interface FieldProps extends Omit<TextInputProps, 'style'> {
    label?: string;
    /** What is wrong with what was typed, in words. Shown under the box, and the box turns red. */
    error?: string | null;
    hint?: string;
    style?: ViewStyle;
}
/** A box to type in, with its label above and what is wrong with it below. On focus it lifts and its edge brightens. */
declare function Field({ label, error, hint, style, onFocus, onBlur, ...input }: FieldProps): react_jsx_runtime.JSX.Element;

interface RowProps {
    title: string;
    subtitle?: string;
    /** What sits at the right edge: a quantity, a price, a status. */
    right?: string;
    rightTone?: 'normal' | 'warn' | 'danger' | 'ok';
    onPress?: () => void;
    disabled?: boolean;
    style?: ViewStyle;
}
/** One line of a list: a title, a smaller line under it, and a figure at the right. Tappable when it has `onPress`. */
declare function Row({ title, subtitle, right, rightTone, onPress, disabled, style }: RowProps): react_jsx_runtime.JSX.Element;

interface ChipProps {
    label: string;
    selected?: boolean;
    onPress: () => void;
    disabled?: boolean;
    style?: ViewStyle;
}
/** A pill to pick one of a few choices: a filter, a reason, a mode. */
declare function Chip({ label, selected, onPress, disabled, style }: ChipProps): react_jsx_runtime.JSX.Element;

/**
 * The shape of a list while it is being read: a few rows of grey bones where the real rows will land.
 *
 * A spinner in the middle of a blank page says only "wait". Bones say what is coming and hold the page still, so the
 * rows arrive where the eye already is. They breathe slowly so the page reads as working; with motion reduced they are
 * still. A screen reader is told once that the list is loading and is not walked through the bones.
 */
declare function ListSkeleton({ rows, leading, style }: {
    rows?: number;
    leading?: boolean;
    style?: StyleProp<ViewStyle>;
}): react_jsx_runtime.JSX.Element;

/**
 * The colours of the shop this phone is working in.
 *
 * Every staff screen draws its accent from one of three palettes (`MART` in `@kiosk/staff`, `theme` here, the Grocery
 * counter's own). Their accent entries read this value, so a shop's colours reach every screen from one place. It is
 * set by the sign-in shell before any screen of the shop is drawn, and it does not change under someone who is working.
 *
 * No imports: a palette may read it while its own module is still loading, and node can test it directly.
 */
type ShopBrand = {
    /** Buttons, headers, the active tab. */
    primary: string;
    /** A deeper shade of `primary`, for pressed states and for words on a wash of it. */
    primaryDeep: string;
    /** The second colour, for highlights. */
    accent: string;
};
/** What a shop wears when its owner has chosen nothing: the staff apps' own green. */
declare const KIOSK_BRAND: ShopBrand;
/** A colour moved part of the way to black (`toward` 0) or white (`toward` 255). */
declare function shade(hex: string, toward: 0 | 255, amount: number): string;
/**
 * The brand a shop's saved look gives the staff screens.
 *
 * Staff screens write words and draw icons in the main colour straight onto the cream ground, so a main colour that
 * does not reach 3:1 against it would make them vanish: that shop keeps the Kiosk green. A second colour that is
 * missing or malformed follows the main one.
 */
declare function brandFromLook(look: {
    primaryColor?: unknown;
    accentColor?: unknown;
} | null | undefined): ShopBrand;
/** The brand in use now. */
declare function shopBrand(): ShopBrand;
/** Counts changes of brand, so something built from the brand knows when to be built again. */
declare function shopBrandVersion(): number;
/** Puts a brand on. Returns whether anything changed. Null takes it off again. */
declare function wearShopBrand(brand: ShopBrand | null): boolean;
/**
 * A style sheet that holds the shop's colours.
 *
 * A style sheet is normally built once, when its file loads, which is before anyone has chosen a shop. This builds it
 * the first time a style is read and again whenever the brand has changed since, so `styles.button` is always in the
 * colours of the shop that is open. Screens use it exactly as they use a plain sheet.
 */
declare function brandSheet<T extends object>(build: () => T): T;

declare const theme: {
    readonly colors: {
        readonly primary: string;
        readonly primaryDark: string;
        /** The ground of every screen: the counter's warm cream. */
        readonly background: "#FBF7F1";
        /** Cards and fields: pure white, set apart by a hairline, not a shadow. */
        readonly surface: "#ffffff";
        /** A quiet sunken well: pressed tiles, skeleton bones. */
        readonly surfaceSunken: "#F6F1E8";
        readonly text: "#17130D";
        readonly textMuted: "#6B6357";
        /** Darkest quiet tone that still clears 4.5:1 on the background. */
        readonly textQuiet: "#9C9384";
        /** Hairline dividers and card edges. */
        readonly border: "#EDE6DA";
        readonly borderStrong: "#DCD2C2";
        readonly danger: "#a8281b";
        readonly warning: "#7a5a00";
        readonly success: "#2f6b12";
    };
    readonly spacing: {
        readonly xs: 4;
        readonly sm: 8;
        readonly md: 16;
        readonly lg: 24;
        readonly xl: 32;
    };
    readonly borderRadius: {
        readonly sm: 10;
        readonly md: 16;
        readonly lg: 22;
        readonly xl: 32;
    };
};
type Theme = typeof theme;

/**
 * The UI voice, mutable so an app can wear its own face. `@kiosk/staff`'s `setUiTypeface` calls `setUiFont` here as
 * well, so one switch at start-up changes both the shared components and the plain ones.
 */
/**
 * The UI voice: Plus Jakarta Sans, a face the apps may ship (SIL Open Font License) and already load in the shell. It
 * replaced the demo cut of Sande More, which printed its maker's mark on every full stop. The `SandeMore_*` files are
 * still loaded, so a licensed build could be switched back in this table alone.
 */
declare const FONT: {
    regular: string;
    medium: string;
    semibold: string;
    bold: string;
    black: string;
};
declare function setUiFont(family: {
    regular: string;
    medium: string;
    semibold: string;
    bold: string;
    black: string;
}): void;
declare function resetUiFont(): void;
/**
 * The weights, as plain strings rather than `TextStyle['fontWeight']`: a navigator's header style asks for `string`, and
 * the wider union (which admits numbers) is refused there. These five values satisfy both.
 */
declare const WEIGHT: Record<'regular' | 'medium' | 'semibold' | 'bold' | 'black', '400' | '500' | '600' | '700' | '800'>;

export { Banner, type BannerTone, Button, Card, Chip, FONT, Field, KIOSK_BRAND, ListSkeleton, Row, type ShopBrand, Text, type Theme, WEIGHT, brandFromLook, brandSheet, resetUiFont, setUiFont, shade, shopBrand, shopBrandVersion, theme, wearShopBrand };
