import * as react_native from 'react-native';
import { PressableProps, TextProps, ViewProps, StyleProp, ViewStyle } from 'react-native';
import { TenantContext, BranchOption, StockItem, ApiClient, CategoryOption, ItemHistory, UnsentSummary, StaffUser, StaffApp } from '@kiosk/core';
export { DecreaseCall } from '@kiosk/core';
import { ShopBrand } from '@kiosk/ui';
import * as react_jsx_runtime from 'react/jsx-runtime';
import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import * as zustand from 'zustand';

/**
 * The shop as a guide map. Cream is the water every screen floats on, the shop's own colour is the land,
 * and four zone colours mark aisles and states.
 */
declare const MART: {
    readonly ink: "#16180f";
    readonly inkMuted: "#565a4e";
    /** Darkest quiet tone that still clears 4.5:1 on `paper`. */
    readonly inkQuiet: "#8c8f82";
    /** The ground of every screen: a warm, soft off-white with the faintest green undertone. */
    readonly paper: "#f7f6f0";
    /** Cards and fields: pure white, lifted by a soft shadow. */
    readonly paperElevated: "#ffffff";
    /** Pressed tiles, skeleton bones, quiet wells. */
    readonly paperSunken: "#eceae1";
    /** Hairline dividers and card edges. */
    readonly border: "#e8e6db";
    /** Outlined capsules and fields at rest. */
    readonly borderStrong: "#d4d1c4";
    /**
     * The accent that leads. The shop's own main colour once a shop is open, and the Kiosk green before that or when the
     * shop has chosen none (see `@kiosk/ui` `brand.ts`). The name is from when it was only ever the fallback.
     */
    readonly fallbackPrimary: string;
    /** A deeper shade of the accent, for pressed states and text on a wash of it. */
    readonly fallbackPrimaryLift: string;
    /** The shop's second colour, for highlights. The same as the accent when the shop has not chosen one. */
    readonly fallbackAccent: string;
    readonly gold: "#f2c438";
    readonly danger: "#b42318";
    readonly dangerSurface: "#fee4e2";
    readonly success: "#2f7a21";
    readonly successSurface: "#dcf5d0";
    readonly warning: "#7a5a00";
    readonly warningSurface: "#fdf2c4";
    readonly info: "#0b5cab";
    readonly infoSurface: "#d4e9ff";
    /** The soft shadow colour — a warm brown-black, never pure black. */
    readonly shadowTint: "#7A5A2E";
    readonly radius: 16;
};
/** The map's zone colours. Each aisle keeps one; ink is the only text colour that sits on them. */
declare const ZONE: {
    readonly sun: "#f5e211";
    readonly coral: "#ff705d";
    readonly pond: "#2ba0ff";
    readonly lilac: "#ebc1ff";
    readonly leaf: "#8ed462";
};
/** The same aisle is always the same colour, on every screen and after every reload. */
declare function zoneFor(key: string | null | undefined): string;
/** Lobes are round. Tiles take `lg`, wells `md`, small marks `sm`; every control is a capsule (`pill`). */
declare const RADIUS: {
    readonly sm: 12;
    readonly md: 16;
    readonly lg: 20;
    readonly xl: 28;
    readonly pill: 999;
};
/** 4pt grid. Page gutter is GUTTER; grid gap is SPACE.sm. */
declare const SPACE: {
    readonly xxs: 2;
    readonly xs: 4;
    readonly sm: 8;
    readonly md: 12;
    readonly lg: 16;
    readonly xl: 20;
    readonly xxl: 28;
    readonly xxxl: 40;
};
declare const GUTTER: 20;
/**
 * The UI voice, changed once at start-up by an app that wants its own typeface.
 *
 * The till reads best in the device's own face; a counter can wear its brand instead. Because `MartText` and every
 * component read these values on each render, mutating them before the first screen paints is enough — no context, no
 * prop drilling, and an app that never calls the setter keeps the system face it always had.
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
/** Families as they are registered by the shell's `useFonts`. */
declare const JAKARTA: {
    readonly regular: "PlusJakartaSans_400Regular";
    readonly medium: "PlusJakartaSans_500Medium";
    readonly semibold: "PlusJakartaSans_600SemiBold";
    readonly bold: "PlusJakartaSans_700Bold";
    readonly black: "PlusJakartaSans_800ExtraBold";
};
type UiTypeface = 'system' | 'jakarta';
type UiFace = {
    regular: string;
    medium: string;
    semibold: string;
    bold: string;
    black: string;
};
/**
 * Point every MART / UI text style at these registered family names. Call once after `useFonts` resolves,
 * before the first screen paints. Updates both `@kiosk/staff` and `@kiosk/ui` so Banner/Button match MartText.
 */
declare function setUiFace(family: UiFace): void;
/** Called once by an app before its first screen: `jakarta` for the branded counter, `system` for the till. */
declare function setUiTypeface(face: UiTypeface): void;
/**
 * The weights, as plain strings rather than `TextStyle['fontWeight']`: a navigator's header style asks for `string`, and
 * the wider union (which admits numbers) is refused there. These five values satisfy both.
 */
declare const WEIGHT: Record<'regular' | 'medium' | 'semibold' | 'bold' | 'black', '400' | '500' | '600' | '700' | '800'>;
/** Same system face for headers. */
declare const BRAND: {
    readonly semibold: string;
    readonly bold: string;
    readonly black: string;
};
/**
 * Soft POS scale — matches the food-ordering till shot:
 * screen titles 600, product names 500, prices 600, loud totals 700, meta 400.
 */
declare const TYPE: {
    display: {
        fontFamily: string;
        fontWeight: "400" | "500" | "600" | "700" | "800";
        fontSize: number;
        lineHeight: number;
        letterSpacing: number;
    };
    hero: {
        fontFamily: string;
        fontWeight: "400" | "500" | "600" | "700" | "800";
        fontSize: number;
        lineHeight: number;
        letterSpacing: number;
    };
    title: {
        fontFamily: string;
        fontWeight: "400" | "500" | "600" | "700" | "800";
        fontSize: number;
        lineHeight: number;
        letterSpacing: number;
    };
    heading: {
        fontFamily: string;
        fontWeight: "400" | "500" | "600" | "700" | "800";
        fontSize: number;
        lineHeight: number;
        letterSpacing: number;
    };
    body: {
        fontFamily: string;
        fontWeight: "400" | "500" | "600" | "700" | "800";
        fontSize: number;
        lineHeight: number;
    };
    label: {
        fontFamily: string;
        fontWeight: "400" | "500" | "600" | "700" | "800";
        fontSize: number;
        lineHeight: number;
        letterSpacing: number;
    };
    meta: {
        fontFamily: string;
        fontWeight: "400" | "500" | "600" | "700" | "800";
        fontSize: number;
        lineHeight: number;
        letterSpacing: number;
    };
    shelf: {
        fontFamily: string;
        fontWeight: "400" | "500" | "600" | "700" | "800";
        fontSize: number;
        lineHeight: number;
        letterSpacing: number;
    };
    price: {
        fontFamily: string;
        fontWeight: "400" | "500" | "600" | "700" | "800";
        fontSize: number;
        lineHeight: number;
        letterSpacing: number;
    };
};
declare const ELEVATION: {
    readonly ruled: {
        readonly backgroundColor: "#ffffff";
    };
    readonly lifted: {
        readonly backgroundColor: "#f7f6f0";
        readonly borderWidth: 1.5;
        readonly borderColor: "#16180f";
    };
};
/**
 * Soft desk-paper lift. Cards use `card`; bars that sit over content use `floating`.
 */
declare const SHADOW: {
    readonly card: {
        readonly shadowColor: "#7A5A2E";
        readonly shadowOffset: {
            readonly width: 0;
            readonly height: 4;
        };
        readonly shadowOpacity: 0.07;
        readonly shadowRadius: 14;
        readonly elevation: 3;
    };
    readonly hero: {
        readonly shadowColor: "#7A5A2E";
        readonly shadowOffset: {
            readonly width: 0;
            readonly height: 10;
        };
        readonly shadowOpacity: 0.12;
        readonly shadowRadius: 24;
        readonly elevation: 8;
    };
    readonly floating: {
        readonly shadowColor: "#7A5A2E";
        readonly shadowOffset: {
            readonly width: 0;
            readonly height: -2;
        };
        readonly shadowOpacity: 0.08;
        readonly shadowRadius: 16;
        readonly elevation: 10;
    };
};
declare const HAIRLINE: {
    readonly borderWidth: number;
    readonly borderColor: "#e8e6db";
};
declare const SPRING: {
    readonly duration: 400;
    readonly dampingRatio: 0.62;
};
declare const SETTLE: {
    readonly duration: 400;
    readonly dampingRatio: 1;
};
declare const MOTION: {
    readonly feedback: 130;
    readonly state: 220;
    readonly view: 400;
    readonly entrance: 400;
    readonly exit: 220;
    readonly easeOut: react_native.EasingFunction;
    readonly easeIn: react_native.EasingFunction;
};
/** Two-digit alpha suffix for a hex colour. */
declare function tint(hex: string, alpha: number): string;
type OnFill = {
    /** Text and icons. */
    primary: string;
    /** Supporting text. Still clears 4.5:1. */
    secondary: string;
    hairline: string;
    wash: string;
};
/**
 * What to write with on a filled area. A shop picks its own colours, so this is worked out from the fill:
 * ink where ink clears 4.5:1, cream otherwise.
 */
declare function onFill(hex: string): OnFill;
/** Text on the fallback brand green. Prefer `onFill(colour)` wherever the fill is a shop's colour. */
declare const ON_BRAND: OnFill;
type MartPalette = {
    primary: string;
    accent: string;
    gold: string;
    onPrimary: OnFill;
    onAccent: OnFill;
    logoUrl: string | null;
    displayName: string;
    tagline: string | null;
    description: string | null;
    heroBanners: string[];
};
/**
 * The colours the staff screens wear for a shop: its saved look, or the colours baked into a white-label build, with
 * the Kiosk green for a shop that chose nothing or chose a colour the screens cannot be read in.
 */
declare function staffBrandFor(tenant: TenantContext | null | undefined): ShopBrand;
declare function martFromTenant(tenant: TenantContext, extras?: {
    announcement?: string | null;
    businessName?: string | null;
}): MartPalette;
/** A white field on the water that holds a form, a list or a summary. */
declare const TILE: {
    readonly backgroundColor: "#ffffff";
    readonly borderRadius: 20;
    readonly padding: 16;
};

/**
 * The mart look: a warm paper ground, white tiles lifted by a soft shadow, the Poppins type scale.
 * Screens compose these instead of reaching for raw styles.
 */
type TypeScale = keyof typeof TYPE;
/**
 * A tappable that dips a touch when pressed — scale 0.97, a fast spring down and an eased spring back — so every
 * button, tile and row feels like it heard the finger. This one micro-interaction, applied everywhere, is most of
 * what makes an app feel alive; nothing in the real world reacts to a press by doing nothing. Drop-in for Pressable.
 */
declare function PressableScale({ children, style, onPressIn, onPressOut, disabled, scaleTo, ...rest }: PressableProps & {
    scaleTo?: number;
}): react_jsx_runtime.JSX.Element;
declare function MartText({ variant, color, style, ...rest }: TextProps & {
    variant?: TypeScale;
    color?: string;
}): react_jsx_runtime.JSX.Element;
/**
 * An amount of money, set so the number is what is read: "KES" small and quiet, the shillings at full weight, and cents
 * only when there are some (see `moneyParts`). Give it `cents`, or `text` for an amount that is already written out;
 * text that is not an amount is drawn as it is, so a dash or a count can pass through the same place.
 */
declare function Money({ cents, text, variant, color, style, ...rest }: Omit<TextProps, 'children'> & {
    cents?: number;
    text?: string;
    variant?: TypeScale;
    color?: string;
}): react_jsx_runtime.JSX.Element;
/** The screen's cream ground. */
declare function Screen({ style, ...rest }: ViewProps): react_jsx_runtime.JSX.Element;
/** A white field on the water that holds a form, a list row or a summary. */
declare function Tile({ style, ...rest }: ViewProps): react_jsx_runtime.JSX.Element;
/**
 * A metric. Quiet by design: a white tile on the water, a small zone-coloured dot keyed to the label
 * for identity, a muted caption, and the number itself in ink doing the talking.
 */
declare function StatTile({ label, value, zoneKey, }: {
    label: string;
    value: string;
    zoneKey?: string;
}): react_jsx_runtime.JSX.Element;
/**
 * A tiny bar sparkline drawn from plain Views — no native SVG module, so it needs no extra build.
 * Values are normalised to the tallest bar; the last bar takes the accent to read as "now".
 */
declare function Sparkline({ data, color, height, }: {
    data: number[];
    color?: string;
    height?: number;
}): react_jsx_runtime.JSX.Element;
/**
 * The screen's headline number: a caption, a large ink figure, an optional trend delta, and an
 * optional sparkline. One of these leads the dashboard; the smaller MiniTiles support it.
 */
declare function HeroMetric({ label, value, delta, trendUp, spark, accent, }: {
    label: string;
    value: string;
    delta?: string;
    trendUp?: boolean;
    spark?: number[];
    accent?: string;
}): react_jsx_runtime.JSX.Element;
/** A supporting metric: small icon, caption, and number, on a quiet tile. */
declare function MiniTile({ icon, label, value, accent, }: {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    value: string;
    accent?: string;
}): react_jsx_runtime.JSX.Element;
declare function SectionHead({ children }: {
    children: React.ReactNode;
}): react_jsx_runtime.JSX.Element;
type ButtonKind = 'primary' | 'accent' | 'quiet';
declare function MartButton({ label, kind, busy, disabled, style, ...rest }: Omit<PressableProps, 'children'> & {
    label: string;
    kind?: ButtonKind;
    busy?: boolean;
}): react_jsx_runtime.JSX.Element;

/**
 * The gloss on a card: an edge that catches light, a warm fall at the foot, and one soft reflection across the top.
 *
 * It is drawn from plain views rather than a gradient image or an SVG paint — both of which misbehave in this stack
 * (`url(#id)` paints render red; stretched images draw at 1:1 and get cropped). Four layers, no per-frame work, and
 * it lands identically at any card size.
 */
declare function CardGloss({ radius, strength }: {
    radius?: number;
    strength?: 'soft' | 'high';
}): react_jsx_runtime.JSX.Element;

/**
 * The ground a screen floats on: a lit surface rather than a flat fill.
 *
 * A 512×1024 bake of three slow passes — a wash with a light direction, a soft highlight where the light falls in, and a
 * faint shadow gathering at the foot — drawn as one static image so there is no per-frame work and no dependency on a
 * gradient library. Only the ground is tinted; the cards above it stay the brightest thing on screen, which is what
 * makes them float.
 */
declare function Gloss(): react_jsx_runtime.JSX.Element;

/**
 * A sheet that rises from the foot of the screen, with a scrim that closes it and a keyboard avoider inside it.
 *
 * The till learned the hard way that iOS's native page sheet cannot give a text field first responder in this app; every
 * sheet that can hold a form uses this shape instead, so all apps share one sheet behaviour.
 */
declare function Sheet({ visible, onClose, children, title, maxHeight, }: {
    visible: boolean;
    onClose: () => void;
    children: React.ReactNode;
    title?: string;
    maxHeight?: `${number}%`;
}): react_jsx_runtime.JSX.Element;

type TicketTone = 'quiet' | 'ok' | 'warn' | 'danger';
/** A short status on a ticket: the count, the difference, or where the line stands. */
declare function TicketTag({ label, tone }: {
    label: string;
    tone?: TicketTone;
}): react_jsx_runtime.JSX.Element;
type TicketCardProps = {
    title: string;
    subtitle?: string | null;
    /** A status in the green head: usually a `TicketTag`. */
    right?: React.ReactNode;
    /** The paper stub. Its top edge is the wave. */
    children?: React.ReactNode;
    onPress?: () => void;
    selected?: boolean;
    disabled?: boolean;
    dense?: boolean;
    titleLines?: number;
    style?: StyleProp<ViewStyle>;
};
/**
 * The ticket shape used across the staff apps: a brand-green head with the name and a status, then a paper stub
 * whose top edge is a wave. The stub is where the numbers or the next step live, so the card reads name first and
 * figures second. `dense` is for long count lists; the full size is for a summary card.
 */
declare function TicketCard({ title, subtitle, right, children, onPress, selected, disabled, dense, titleLines, style, }: TicketCardProps): react_jsx_runtime.JSX.Element;

/**
 * A customer whose details have been checked — by a person at the shop, or by entering a code sent to their own number.
 *
 * Both roads end in the same status here: the badge is about the person being known, not about which method proved it. It
 * is deliberately quiet — a small check in a tinted capsule — because verification is information, not a warning: most
 * shops do not require it, and a customer without it is not in any trouble.
 */
declare function VerifiedBadge({ verified, compact }: {
    verified: boolean;
    compact?: boolean;
}): react_jsx_runtime.JSX.Element | null;

/** Where a product was, and where the basket is, both in the screen's own coordinates. */
type Flight = {
    id: number;
    /** The product's initials, so the thing in the air is recognisably the thing that was tapped. */
    initials: string;
    /** The aisle colour of that product, the same tint as its tile. */
    colour: string;
    from: {
        x: number;
        y: number;
        w: number;
        h: number;
    };
    to: {
        x: number;
        y: number;
    };
};
/**
 * The tap, answered in space: a small disc carrying the product's initials arcs from its tile to the
 * basket total, shrinking and fading as it lands.
 *
 * It is purely visual — the product is in the basket before this runs, and nothing here can slow a sale.
 * One flight per new line, never per quantity change, and none at all when the phone asks for reduced motion.
 */
declare function FlyToCart({ flights, onDone }: {
    flights: readonly Flight[];
    onDone: (id: number) => void;
}): react_jsx_runtime.JSX.Element;

/**
 * The weigh sheet for a product sold by weight: the till's own prompt, shared.
 *
 * Two ways to answer, and a way to swap between them:
 *   • by weight — type kilograms (0.35), or tap ¼ / ½ / ¾ / 1 / 2;
 *   • by money — type what the customer is spending, and the sheet works out the weight ("100 bob of sugar").
 * The live line shows the weight and what it costs before anything goes into the basket, so the label and the charge can
 * never disagree.
 */
declare function WeightSheet({ visible, name, unit, perUnitCents, onCancel, onConfirm, onNotWeighed, }: {
    visible: boolean;
    name: string;
    unit?: string;
    /** What one unit costs, in cents. Null when the product has no price and cannot be sold by weight. */
    perUnitCents: number | null;
    onCancel: () => void;
    /** Answers with words when it cannot be taken, and null once it has been. */
    onConfirm: (thousandths: number) => string | null;
    /**
     * Offered when the product is not really sold by weight: stops treating it that way. Answers with words on failure, or
     * null once the item has been changed.
     */
    onNotWeighed?: () => Promise<string | null>;
}): react_jsx_runtime.JSX.Element;

/** What a shelf tile needs to know about a product — the same few facts the till's tiles show. */
type ShelfTileItem = {
    name: string;
    /** Whole shillings, or null when the shop has not priced it yet. */
    priceCents: number | null;
    /** Ten-thousandths on hand at this branch, or null when the server did not say. */
    onHandUnits: number | null;
    weighed: boolean;
    /** A photograph, when the catalogue has one. */
    imageUrl?: string | null;
    /** How many are already in the basket. */
    inBasket?: number;
    /** Catalogue code, shown on the back of a turning card. */
    sku?: string | null;
    /** Barcode, shown on the back of a turning card. */
    barcode?: string | null;
    /** The shop's name for the unit, when it has one. */
    unitType?: string | null;
};
/**
 * Retail POS product tile: compact media, strong name/price, −/qty/+, clear selected vs out-of-stock.
 * Selection = brand border + check + stepper count. Stock = quiet “Out” under the price — never the same mark.
 */
declare function ShelfTile({ item, onPress, onAdd, onRemove, onPressRect, disabled, columns, nameLines, frame, flip, sellWhenOut, }: {
    item: ShelfTileItem;
    onPress: () => void;
    onAdd?: () => void;
    onRemove?: () => void;
    onPressRect?: (rect: {
        x: number;
        y: number;
        w: number;
        h: number;
    }) => void;
    disabled?: boolean;
    columns?: 2 | 3;
    /** How many lines the name may use. The rest wraps instead of ending in an ellipsis sooner than this. */
    nameLines?: number;
    /** `rail` fills a fixed-width card in a horizontal row. `grid` shares a column. */
    frame?: 'grid' | 'rail';
    /**
     * Offer a second face. A control on the card turns it over the vertical axis; tapping the back turns it face up.
     * Adding and removing stay on their own controls, so a turn never changes the basket. Off, there is only the
     * selling face.
     */
    flip?: boolean;
    /**
     * The shop sells from an empty shelf. An out-of-stock card then looks like any other, and says it is out only on
     * its back (or on its face, undimmed, when it cannot turn).
     */
    sellWhenOut?: boolean;
}): react_jsx_runtime.JSX.Element;

interface AuthState {
    tenant: TenantContext | null;
    branchId: string | null;
    branchName: string | null;
    email: string | null;
    isAuthenticated: boolean;
    setTenant: (tenant: TenantContext | null) => void;
    setBranch: (branch: BranchOption | null) => void;
    setEmail: (email: string) => void;
    setAuthenticated: (value: boolean) => void;
    reset: () => void;
}
declare const useAuthStore: zustand.UseBoundStore<zustand.StoreApi<AuthState>>;

type StaffBootPhase = 'loading' | 'tenant' | 'branch' | 'login' | 'ready' | 'error';
declare function useStaffBoot(baseURL: string, setTenant: (tenant: TenantContext) => void, 
/** Asked before a link that arrives while the app is open is followed. Saying no leaves the link unopened. */
mayFollowLink?: (url: string) => boolean): {
    phase: StaffBootPhase;
    setPhase: (phase: StaffBootPhase) => void;
    bootError: string | null;
    retry: () => void;
};

declare function useStaffAuthNavigation(setPhase: (phase: StaffBootPhase) => void, onLeaveStore?: () => void): {
    canChangeStore: boolean;
    goToTenant: () => Promise<void>;
    goToBranch: () => void;
};

/** What a screen needs of a keeper (see `createKeeper` in `@kiosk/core`). */
interface KeptSource<T> {
    load: (now: number) => Promise<T>;
    get: () => T;
    isLoaded: () => boolean;
    subscribe: (listener: () => void) => () => void;
}
type Kept<T> = {
    value: T;
    /** What is kept on the phone has been read. Until then the value is the empty one, and changes are refused. */
    ready: boolean;
    /** Reading what is kept failed. It must not be taken for "nothing kept": try again. */
    failed: boolean;
    retry: () => void;
};
/**
 * What a keeper holds, as a screen reads it. Reads it from the phone once, then follows every change, whichever screen
 * made it. A failed read is reported, never turned into an empty list.
 */
declare function useKept<T>(keeper: KeptSource<T>): Kept<T>;

/**
 * Asks a sender to send what is waiting: when the screen opens, every so often while it is open, and whenever the app
 * comes back to the front. The sender itself makes sure only one send runs at a time, so asking too often is harmless.
 */
declare function useFlushLoop(flush: () => Promise<unknown>, options?: {
    everyMs?: number;
    enabled?: boolean;
}): void;

type ItemSearchFailure = 'network' | 'unreadable';
type ItemSearch = {
    query: string;
    setQuery: (text: string) => void;
    items: StockItem[];
    loading: boolean;
    failed: ItemSearchFailure | null;
    total: number | null;
    more: boolean;
    loadMore: () => void;
    reload: () => void;
    /** Looks one scanned code up now. The items the server found, or null when it could not be asked or did not make sense. */
    lookup: (barcode: string) => Promise<StockItem[] | null>;
};
/**
 * The items of one branch, by name, code or barcode, a page at a time. Answers that arrive after a newer question was
 * asked are ignored, so a slow answer to "su" never replaces the answer to "sugar". A failed read says so; it never shows
 * as "no items".
 */
declare function useItemSearch(api: ApiClient, branchId: string, options?: {
    lowStock?: boolean;
    zeroStock?: boolean; /** Narrow to one category or department. */
    categoryId?: string; /** Narrow to one department (an item type). */
    itemTypeId?: string; /** Ask nothing until something is typed. */
    idle?: boolean;
}): ItemSearch;

/** Draws the camera and calls `onBarcode` for each code it reads. Passed in by the apps that ship the camera module. */
type ScannerRenderer = (props: {
    onBarcode: (value: string) => void;
    onClose: () => void;
}) => React.ReactElement;
type ItemFilter = 'all' | 'low' | 'out';
type Props$2 = {
    api: ApiClient;
    branchId: string;
    onPick: (item: StockItem) => void;
    /** Take one unit out of the basket for this item (cards only). */
    onRemove?: (item: StockItem) => void;
    renderScanner?: ScannerRenderer;
    /** Offer "Low" and "Out" beside "All". */
    withFilters?: boolean;
    /** Which filter is chosen when the finder opens. */
    initialFilter?: ItemFilter;
    /** Show nothing until something is typed. */
    idle?: boolean;
    /** Draw the items as the till's glossy tiles, instead of a list of rows. */
    cards?: boolean;
    /** How many tiles share a row. Two leaves room for a photo and a full name. */
    columns?: 2 | 3;
    /** Lines a tile name may use before it is cut. Zero lets the name wrap in full. */
    nameLines?: number;
    /** Pinned above the shelf when nothing is being searched — the shop's best sellers. */
    featured?: StockItem[];
    /** Departments to offer as chips. Omitted when the shop has none. */
    categories?: CategoryOption[];
    /** The department currently narrowing the shelf, or null for the whole shop. */
    categoryId?: string;
    onCategory?: (id: string | null) => void;
    /** Narrow the shelf to one department (an item type). */
    itemTypeId?: string;
    /**
     * Let a card turn over for a closer look (cards only). The turn is its own control; + and − still change the basket.
     */
    flipCards?: boolean;
    /**
     * The shop sells from an empty shelf (`inventory.stockLevels.allowNegativeStock`). Out-of-stock cards are then not
     * dimmed, and say they are out on their back instead of their face.
     */
    sellWhenOut?: boolean;
    /** How many of each product are already in the basket, by item id. Cards show the count. */
    inBasket?: Record<string, number>;
    /** Bump this to put the cursor in the search field (the header's "Add item"). */
    focusSignal?: number;
    /** Draw the small filter circle inside the search field; it cycles in stock / low / all. */
    showFilter?: boolean;
    /** Float an add button over the grid's foot: scans when a camera is available, else goes to the field. */
    showAdd?: boolean;
    /** The app's accent, for the filter circle and the add button. */
    accent?: string;
    /** Where a card was on screen when it was tapped, for a flight to the basket. */
    onPickRect?: (rect: {
        x: number;
        y: number;
        w: number;
        h: number;
        name: string;
    }) => void;
    /** Keep the camera open after each scan, so a basket can be scanned in one go. */
    continuous?: boolean;
    /** Said under the camera after each scan in `continuous` mode. */
    scanNote?: string | null;
    /** How loudly `scanNote` is said: `warn` for a scan that did not go in. */
    scanTone?: 'ok' | 'warn';
    placeholder?: string;
};
/**
 * Finds items by name, code or barcode and hands the one that was tapped or scanned to `onPick`. It reads the shop's
 * items as they are now: a failed read is said to be one, never shown as "no items".
 */
declare function ItemPicker({ api, branchId, onPick, onRemove, renderScanner, withFilters, initialFilter, idle, continuous, scanNote, scanTone, placeholder, cards, columns, nameLines, featured, categories, categoryId, onCategory, itemTypeId, onPickRect, inBasket, flipCards, sellWhenOut, focusSignal, showFilter, showAdd, accent, }: Props$2): react_jsx_runtime.JSX.Element;

/**
 * The server calls that read an item and change its stock, each with a limit on how long the app waits. A change is
 * sent once. Its answer may be lost, and the screens then look at the item before doing anything else: the server does
 * not read an Idempotency-Key on these routes, so a repeat would be applied twice.
 */
/** One item as it is now at this branch. Null when the answer is not an item. Throws when the server cannot be reached. */
declare function fetchFreshItem(api: ApiClient, branchId: string, itemId: string): Promise<StockItem | null>;
/** The most entries the server's item history gives (it cuts any larger ask down to this). */
declare const HISTORY_LIMIT = 100;
/** An item's recent stock history, and how far back it reaches. Null when the answer is not a history. Throws when the server cannot be reached. */
declare function fetchHistory(api: ApiClient, itemId: string, limit?: number): Promise<ItemHistory | null>;
declare function postStockIncrease(api: ApiClient, body: unknown): Promise<unknown>;
declare function fetchAllocation(api: ApiClient, itemId: string, branchId: string, units: number): Promise<unknown>;
declare function postBatchDecrease(api: ApiClient, body: unknown): Promise<unknown>;
declare function postWastage(api: ApiClient, body: unknown): Promise<unknown>;

declare function describeUnsent(unsent: UnsentSummary): string;
/**
 * Asks whether to go ahead when the store being left still holds sales that were never sent. They
 * stay on the phone, in that store's own queue, and are sent the next time the person signs in to it.
 */
declare function confirmLeavingUnsent(unsent: UnsentSummary, storeName?: string): Promise<boolean>;
/**
 * Asks whether to sign out while the shop still holds sales that were never sent. Whoever signs in next on this
 * phone sends them, and the server records a sale for the person whose session sent it, in that person's shift.
 */
declare function confirmSigningOutWithUnsent(unsent: UnsentSummary, storeName?: string): Promise<boolean>;
/** Whether to go ahead and sign out: nothing is asked when nothing is waiting to be sent. */
declare function confirmSignOut(storeName?: string): Promise<boolean>;
/** Leaves the active store for the store picker. Returns whether the person actually left. */
declare function leaveStore(storeName?: string): Promise<boolean>;

interface TenantEntryScreenProps {
    baseURL: string;
    appTitle: string;
    onTenantResolved: (tenant: TenantContext) => void;
    /** Offered to someone with no shop yet: open a new one here (the Admin app, which owners use). */
    onCreateShop?: () => void;
}
/**
 * The way into a shop, for staff. One box takes whatever the person happens to know: the shop's name, its web address,
 * or their own work email. What they type is read as they type it (`readTyped`), a line under
 * the box says what will happen, and the choices appear underneath to be tapped. A shop this phone has worked in
 * before is one tap, with no typing at all.
 *
 * The motion has two jobs. Choices arrive with a short rise so the list reads as an answer to the typing, and when a
 * shop opens its name fills the screen for half a second before the sign-in takes over, so the person sees which shop
 * they walked into. This screen is seen rarely, which is what earns it that moment.
 */
declare function TenantEntryScreen({ baseURL, appTitle, onTenantResolved, onCreateShop }: TenantEntryScreenProps): react_jsx_runtime.JSX.Element;

interface PinLoginScreenProps {
    baseURL: string;
    branchId: string;
    onSuccess: (branches?: BranchOption[]) => void;
    allowPassword?: boolean;
    storeName?: string | null;
    branchName?: string | null;
    onBack?: () => void;
    onChangeStore?: () => void;
}
/**
 * @deprecated No app uses this any more: `StaffShell` signs people in (`SignInScreen`), asks the server who they
 * are, and finds their branch. Kept exported until a release has gone out without it; it still sends the branch
 * chosen before sign-in and shows server errors in a system dialog.
 */
declare function PinLoginScreen({ baseURL, branchId, onSuccess, allowPassword, storeName, branchName, onBack, onChangeStore, }: PinLoginScreenProps): react_jsx_runtime.JSX.Element;

interface BranchSelectScreenProps {
    branches: BranchOption[];
    onSelect: (branch: BranchOption) => void;
    storeName?: string | null;
    onChangeStore?: () => void;
    /** The heading. Defaults to "Select branch". */
    title?: string;
    /** The label of the way out at the top. Defaults to "Change store"; after sign-in it is "Sign out". */
    backLabel?: string;
}
declare function BranchSelectScreen({ branches, onSelect, storeName, onChangeStore, title, backLabel, }: BranchSelectScreenProps): react_jsx_runtime.JSX.Element;

interface WhiteLabelErrorScreenProps {
    message: string;
    onRetry: () => void;
}
declare function WhiteLabelErrorScreen({ message, onRetry }: WhiteLabelErrorScreenProps): react_jsx_runtime.JSX.Element;

type Props$1 = {
    api: ApiClient;
    branchId: string;
    renderScanner?: ScannerRenderer;
    itemId?: string;
    /** Drawn inside a sheet: no page wash of its own, and tighter padding, because the sheet already frames it. */
    inline?: boolean;
};
/**
 * Set how many of one item are on the shelf. Pick the item, type the count, review, then confirm.
 * The change is checked against the shelf once more just before it is sent.
 */
declare function SetStockScreen({ api, branchId, renderScanner, itemId, inline }: Props$1): react_jsx_runtime.JSX.Element;

type Props = {
    api: ApiClient;
    tenantId: string;
    branchId: string;
    /** The signed-in person. A list belongs to them. */
    ownerId: string;
    renderScanner?: ScannerRenderer;
    /** Open with this item ready to be added. */
    addItem?: StockItem;
};
/**
 * A list of stock to write off, and the sending of it. A write-off cannot be recomputed or repeated: the server does not
 * recognise a request it has seen, so a write-off sent twice is taken off twice. So before each one is sent the screen
 * reads the item's history and writes down, on this phone, what it held and what is about to be sent. If the answer is
 * lost (a dead signal, a closed app), the record is what lets the screen look at the history afterwards and say whether
 * the write-off happened. It is never sent a second time on a guess.
 */
declare function SpoilsScreen({ api, tenantId, branchId, ownerId, renderScanner, addItem }: Props): react_jsx_runtime.JSX.Element;

interface PairScannerProps {
    /** The text of a QR code the camera read. */
    onScanned: (text: string) => void;
    onCancel: () => void;
}
/** Draws the camera. Only apps that ship the camera module give one; the others type the code. */
type PairScannerRenderer = (props: PairScannerProps) => React.ReactNode;

/** What an app gets once the person is signed in, fits the app, and is at a branch. */
interface StaffSession {
    api: ApiClient;
    tenant: TenantContext;
    user: StaffUser;
    branchId: string;
    branchName: string | null;
    /** The shop runs without shifts: the till never asks the person to open one (plan §5.6). */
    shiftsDisabled: boolean;
    /**
     * Ends the session on this phone, then shows the sign-in screen. Works with no connection. Resolves true once the
     * session has ended, and false when it did not: the person was asked about unsent sales and chose to stay signed in.
     */
    signOut: () => Promise<boolean>;
    /**
     * Asks the server about the shop again (its name, logo, colours, what it may do) and keeps the answer on this phone
     * under that shop. Called after the owner changes the shop's look, so this phone wears it at once. Never throws; no
     * answer changes nothing.
     */
    refreshShop: () => Promise<void>;
    /**
     * Puts the shop's saved colours on this phone now, by drawing the app again from its first screen. The colours are
     * otherwise taken up at sign-in, so that nothing changes under someone who is working: this is for the person who
     * has just changed them and asks to see them.
     */
    wearLookNow: () => void;
}
interface StaffShellProps {
    app: StaffApp;
    /**
     * The other apps this build carries beside `app`. Someone who fits any of them gets in; which screens they see is
     * for the build to decide from their permissions (see `appsThatFit`).
     */
    alsoFits?: readonly StaffApp[];
    baseURL: string;
    /** A password beside the PIN (the Cashier and Admin offer it). */
    allowPassword?: boolean;
    /**
     * This phone works as a till (the Cashier): ask whether it is still a registered one. A build that carries the till
     * beside other jobs passes a function instead, and only the people it says yes to are asked.
     */
    isTill?: boolean | ((user: StaffUser) => boolean);
    /** Saves the sales that were never sent as text the person can keep. Passed by the Cashier. */
    exportUnsent?: () => Promise<void>;
    /** The shop has taken this phone off as a till: the app lets go of what it kept for that shop. Must not throw. */
    onRemoved?: (shopId: string) => void | Promise<void>;
    /** Draws the camera for the pairing QR. Only apps that ship the camera module pass it; the rest type the code. */
    renderScanner?: PairScannerRenderer;
    /**
     * Whether this phone keeps the session between launches.
     *
     * Off by default, and that is the point: a till, a back-room phone and a clerk's handset are shared, so what one
     * person leaves on the keychain must not open the app for the next one. An owner's own phone is not shared, so the
     * Admin app turns this on: the refresh token already in the keychain is spent at launch to pick up where they left
     * off, with no PIN and no shop search. Signing out still clears it.
     */
    rememberSession?: boolean;
    /**
     * Someone with no shop yet may open one from the store screen and become its owner (the Admin app). The till, the
     * counter and the back room do not offer it: their people join a shop that already exists.
     */
    allowShopSignUp?: boolean;
    children: (session: StaffSession) => React.ReactNode;
}
/**
 * One way into every staff app (plan §5.11, §5.12): find the shop, sign in with a PIN, learn who the
 * person is from the server, check the app fits them, work out the branch, and only then open the app.
 * The four apps used to carry their own copy of this; they now render their screens inside it.
 */
declare function StaffShell({ app, alsoFits, baseURL, allowPassword, isTill, exportUnsent, onRemoved, renderScanner, rememberSession, allowShopSignUp, children }: StaffShellProps): react_jsx_runtime.JSX.Element;

/**
 * An amount of money, split into the parts a screen sets differently.
 *
 * A price is the most-read thing in the app, and most of "KES 455.00" is not the price: the currency is the same on
 * every line and the cents are nearly always nothing. So the currency is set small and quiet, the shillings carry the
 * weight, and cents appear only when there are some. Nothing is rounded: an amount with cents always shows them.
 *
 * No imports, so node can test it directly.
 */
type MoneyParts = {
    /** "-" for an amount below zero, otherwise empty. */
    sign: '' | '-';
    /** "KES". */
    unit: string;
    /** Whole shillings with thousands separators: "1,234". */
    whole: string;
    /** ".50", or empty when the cents are zero. */
    cents: string;
};
/** The parts of an amount given in cents. Cents that are not a whole number are rounded to the nearest one. */
declare function moneyParts(cents: number): MoneyParts;
/**
 * The parts of an amount that is already written out ("KES 4,385.00"), or null when the text is not one: a dash for
 * "not known", a count, a sentence. Screens that hold their figures as words use this, so they can set an amount well
 * without being rewritten to carry numbers.
 */
declare function moneyPartsFromText(text: string): MoneyParts | null;
/** The amount as one plain string, for a screen reader or a line of text: "KES 1,234" or "KES 1,234.50". */
declare function moneyWords(parts: MoneyParts): string;

/**
 * Today's tally at one desk on this phone: sales rung up at the till (or the owner's Sell screen), invoices sent
 * forward at the grocery counter. Kept on the phone for the shop, by desk, branch and the Nairobi calendar day, so it
 * works with no signal and with shifts switched off. It is a scoreboard for the person working, not a report: the
 * shift close and the reports stay the record. The web till and counter keep the same tally with the same rules.
 *
 * Each finished thing may earn one "moment" (a round count, money passing a round figure, the biggest or the quickest
 * of the day), which the phone shows for a few seconds. Each is counted once by its key (an idempotency key, an
 * invoice id), so a retry cannot count twice, and an undo takes it back out.
 */
type WorkDesk = 'till' | 'clerk';
type WorkTally = {
    day: string;
    count: number;
    /** Money, in cents. */
    amountCents: number;
    biggestCents: number;
    quickestMs: number | null;
    /** Remembered events: key, optional record id (a sale id for a void), amount. */
    events: {
        key: string;
        refId?: string | null;
        amountCents: number;
    }[];
};
type WorkMoment = {
    kind: 'count';
    count: number;
} | {
    kind: 'amount';
    cents: number;
} | {
    kind: 'biggest';
    cents: number;
} | {
    kind: 'quickest';
    ms: number;
};
type WorkTallyEvent = {
    desk: WorkDesk;
    tenantId: string;
    branchId: string;
    tally: WorkTally;
    /** Set for an event just recorded; absent for an undo or a refresh. */
    event?: {
        number: number;
        amountCents: number;
        durationMs: number | null;
        /** What it was: an invoice code. Shown, never stored. */
        label: string | null;
        moment: WorkMoment | null;
    };
};
/** YYYY-MM-DD in Africa/Nairobi. Nairobi is UTC+3 all year, so this needs no time-zone data on the phone. */
declare function nairobiDay(at?: Date): string;
declare function emptyTally(day: string): WorkTally;
/** Which moment, if any, an event earns. One per event, in this order. */
declare function momentFor(before: WorkTally, after: WorkTally, amountCents: number, durationMs: number | null): WorkMoment | null;
/** A tally for today, read back from what was kept; anything from another day or unreadable starts at zero. */
declare function tallyForToday(saved: unknown, now?: Date): WorkTally;
/** Adds one finished thing. Null when its key was already counted. Pure, for tests. */
declare function addToTally(before: WorkTally, input: {
    key: string;
    refId?: string | null;
    amountCents?: number;
    durationMs?: number | null;
}): {
    after: WorkTally;
    moment: WorkMoment | null;
    durationMs: number | null;
    amountCents: number;
} | null;
/** Takes one back out by key or record id. Null when it is not in today's tally. Pure, for tests. */
declare function removeFromTally(before: WorkTally, match: {
    key?: string | null;
    refId?: string | null;
}): WorkTally | null;
/** Hears every recorded event and undo, on any desk. Returns the way to stop. */
declare function onWorkTally(listener: (event: WorkTallyEvent) => void): () => void;
declare function readWorkTally(desk: WorkDesk, tenantId: string, branchId: string, now?: Date): Promise<WorkTally>;
/**
 * Counts a finished sale or invoice. Never throws and never waits on anything but the phone's own storage: it is
 * called after the work is done, and a scoreboard must not hold up the next customer.
 */
declare function recordWork(input: {
    desk: WorkDesk;
    tenantId: string;
    branchId: string;
    key: string;
    refId?: string | null;
    amountCents?: number;
    durationMs?: number | null;
    label?: string | null;
    now?: Date;
}): Promise<WorkTallyEvent | null>;
/** Takes a voided sale back off today's tally, when this phone counted it today. */
declare function unrecordWork(input: {
    desk: WorkDesk;
    tenantId: string;
    branchId: string;
    key?: string | null;
    refId?: string | null;
    now?: Date;
}): Promise<WorkTally | null>;
/** "0:42", "1:05", "12:30". */
declare function formatDuration(ms: number): string;
/** "10th", "21st", "52nd", "113th". */
declare function ordinal(n: number): string;
declare function markBasketStarted(desk: WorkDesk, basketId?: string, at?: number): void;
declare function clearBasketStarted(desk: WorkDesk, basketId?: string): void;
/** How long since the basket started, and forget it. Null when it was never marked. */
declare function takeBasketDuration(desk: WorkDesk, basketId?: string, now?: number): number | null;

/**
 * Today at this desk, for a screen's header: "9 sales today · KES 8,340.00". The count pops when it changes.
 * Counted on this phone; the reports stay the record.
 */
declare function WorkTallyChip({ desk, tenantId, branchId, style, }: {
    desk: WorkDesk;
    tenantId: string | null | undefined;
    branchId: string | null | undefined;
    style?: StyleProp<ViewStyle>;
}): react_jsx_runtime.JSX.Element | null;
/**
 * Shows a short note at the top of the screen after each sale or invoice: its number and how quickly it was done, or a
 * milestone when it earned one. Mount once near the root of an app. It never takes a touch, says the note aloud for
 * screen readers, and only fades when the phone asks for less motion. `onMilestone` is the app's own tick (haptics).
 */
declare function WorkTallyNotes({ desk, tenantId, branchId, topInset, milestonesOnly, onMilestone, }: {
    desk: WorkDesk;
    tenantId: string | null | undefined;
    branchId: string | null | undefined;
    /** The safe-area top inset, so the note clears the notch. */
    topInset?: number;
    /** The screen already confirms each one: only milestones get a note. */
    milestonesOnly?: boolean;
    onMilestone?: () => void;
}): react_jsx_runtime.JSX.Element | null;

/**
 * The words that greet someone coming back: the time of day, and their first name when the phone knows it.
 *
 * The name comes from the people who have signed in on this phone at this shop, never from a guess. On a phone that
 * does not know who is coming back, the greeting is for no one in particular rather than for the wrong person.
 *
 * No imports, so node can test it directly.
 */
declare function greetingAt(hour: number): 'Good morning' | 'Good afternoon' | 'Good evening';
/** The first word of a name, tidied, or empty: an email address, or nothing at all, is not a name to greet by. */
declare function greetName(name: string | null | undefined): string;
/** "Good afternoon, Fabian" or just "Good afternoon". */
declare function greet(hour: number, name?: string | null): string;
/** What the opening screen says while a returning person's session is picked up. */
declare function welcomeBack(name?: string | null): string;

/** The counter's typeface, ready for `useFonts`: the same files every staff app is set in. */
declare const DM_SANS: {
    DMSans_400Regular: any;
    DMSans_500Medium: any;
    DMSans_600SemiBold: any;
    DMSans_700Bold: any;
};

export { BRAND, BranchSelectScreen, CardGloss, DM_SANS, ELEVATION, FONT, type Flight, FlyToCart, GUTTER, Gloss, HAIRLINE, HISTORY_LIMIT, HeroMetric, type ItemFilter, ItemPicker, type ItemSearch, type ItemSearchFailure, JAKARTA, type Kept, type KeptSource, MART, MOTION, MartButton, type MartPalette, MartText, MiniTile, Money, type MoneyParts, ON_BRAND, type OnFill, type PairScannerProps, type PairScannerRenderer, PinLoginScreen, PressableScale, RADIUS, SETTLE, SHADOW, SPACE, SPRING, type ScannerRenderer, Screen, SectionHead, SetStockScreen, Sheet, ShelfTile, type ShelfTileItem, Sparkline, SpoilsScreen, type StaffBootPhase, type StaffSession, StaffShell, type StaffShellProps, StatTile, TILE, TYPE, TenantEntryScreen, TicketCard, type TicketCardProps, TicketTag, type TicketTone, Tile, type UiTypeface, VerifiedBadge, WEIGHT, WeightSheet, WhiteLabelErrorScreen, type WorkDesk, type WorkMoment, type WorkTally, WorkTallyChip, type WorkTallyEvent, WorkTallyNotes, ZONE, addToTally, clearBasketStarted, confirmLeavingUnsent, confirmSignOut, confirmSigningOutWithUnsent, describeUnsent, emptyTally, fetchAllocation, fetchFreshItem, fetchHistory, formatDuration, greet, greetName, greetingAt, leaveStore, markBasketStarted, martFromTenant, momentFor, moneyParts, moneyPartsFromText, moneyWords, nairobiDay, onFill, onWorkTally, ordinal, postBatchDecrease, postStockIncrease, postWastage, readWorkTally, recordWork, removeFromTally, setUiFace, setUiTypeface, staffBrandFor, takeBasketDuration, tallyForToday, tint, unrecordWork, useAuthStore, useFlushLoop, useItemSearch, useKept, useStaffAuthNavigation, useStaffBoot, welcomeBack, zoneFor };
