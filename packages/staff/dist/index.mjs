var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};

// assets/gloss.png
var require_gloss = __commonJS({
  "assets/gloss.png"(exports, module) {
    module.exports = "./gloss-XHPBAMBP.png";
  }
});

// assets/fonts/SandeMore-Regular.otf
var require_SandeMore_Regular = __commonJS({
  "assets/fonts/SandeMore-Regular.otf"(exports, module) {
    module.exports = "./SandeMore-Regular-ZCP725IO.otf";
  }
});

// assets/fonts/SandeMore-Medium.otf
var require_SandeMore_Medium = __commonJS({
  "assets/fonts/SandeMore-Medium.otf"(exports, module) {
    module.exports = "./SandeMore-Medium-RZXOC7OI.otf";
  }
});

// assets/fonts/SandeMore-Bold.otf
var require_SandeMore_Bold = __commonJS({
  "assets/fonts/SandeMore-Bold.otf"(exports, module) {
    module.exports = "./SandeMore-Bold-IJVUI6MK.otf";
  }
});

// assets/fonts/SandeMore-ExtraBold.otf
var require_SandeMore_ExtraBold = __commonJS({
  "assets/fonts/SandeMore-ExtraBold.otf"(exports, module) {
    module.exports = "./SandeMore-ExtraBold-QK2GDK3B.otf";
  }
});

// assets/fonts/DMSans-Regular.ttf
var require_DMSans_Regular = __commonJS({
  "assets/fonts/DMSans-Regular.ttf"(exports, module) {
    module.exports = "./DMSans-Regular-Y2PJ5BOZ.ttf";
  }
});

// assets/fonts/DMSans-Medium.ttf
var require_DMSans_Medium = __commonJS({
  "assets/fonts/DMSans-Medium.ttf"(exports, module) {
    module.exports = "./DMSans-Medium-WJMKLIXC.ttf";
  }
});

// assets/fonts/DMSans-SemiBold.ttf
var require_DMSans_SemiBold = __commonJS({
  "assets/fonts/DMSans-SemiBold.ttf"(exports, module) {
    module.exports = "./DMSans-SemiBold-AFJ5CDW4.ttf";
  }
});

// assets/fonts/DMSans-Bold.ttf
var require_DMSans_Bold = __commonJS({
  "assets/fonts/DMSans-Bold.ttf"(exports, module) {
    module.exports = "./DMSans-Bold-75G63SEB.ttf";
  }
});

// src/theme/mart.ts
import Constants from "expo-constants";
import { Easing, Platform, StyleSheet } from "react-native";

// src/theme/brand-colors.ts
function asHex(value, fallback) {
  if (typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value.trim())) {
    return value.trim();
  }
  return fallback;
}
function resolveBrandColors(input) {
  const { whiteLabel, baked, cms, fallback } = input;
  if (whiteLabel) {
    return {
      primary: asHex(baked?.primary, fallback.primary),
      accent: asHex(baked?.accent, fallback.accent)
    };
  }
  return {
    primary: asHex(cms?.primaryColor, fallback.primary),
    accent: asHex(cms?.accentColor, fallback.accent)
  };
}

// src/theme/mart.ts
import { brandFromLook, KIOSK_BRAND, setUiFont, shopBrand } from "@kiosk/ui";
var MART = {
  ink: "#16180f",
  inkMuted: "#565a4e",
  /** Darkest quiet tone that still clears 4.5:1 on `paper`. */
  inkQuiet: "#8c8f82",
  /** The ground of every screen: a warm, soft off-white with the faintest green undertone. */
  paper: "#f7f6f0",
  /** Cards and fields: pure white, lifted by a soft shadow. */
  paperElevated: "#ffffff",
  /** Pressed tiles, skeleton bones, quiet wells. */
  paperSunken: "#eceae1",
  /** Hairline dividers and card edges. */
  border: "#e8e6db",
  /** Outlined capsules and fields at rest. */
  borderStrong: "#d4d1c4",
  /**
   * The accent that leads. The shop's own main colour once a shop is open, and the Kiosk green before that or when the
   * shop has chosen none (see `@kiosk/ui` `brand.ts`). The name is from when it was only ever the fallback.
   */
  get fallbackPrimary() {
    return shopBrand().primary;
  },
  /** A deeper shade of the accent, for pressed states and text on a wash of it. */
  get fallbackPrimaryLift() {
    return shopBrand().primaryDeep;
  },
  /** The shop's second colour, for highlights. The same as the accent when the shop has not chosen one. */
  get fallbackAccent() {
    return shopBrand().accent;
  },
  gold: "#f2c438",
  danger: "#b42318",
  dangerSurface: "#fee4e2",
  success: "#2f7a21",
  successSurface: "#dcf5d0",
  warning: "#7a5a00",
  warningSurface: "#fdf2c4",
  info: "#0b5cab",
  infoSurface: "#d4e9ff",
  /** The soft shadow colour — a warm brown-black, never pure black. */
  shadowTint: "#7A5A2E",
  radius: 16
};
var ZONE = {
  sun: "#f5e211",
  coral: "#ff705d",
  pond: "#2ba0ff",
  lilac: "#ebc1ff",
  leaf: "#8ed462"
};
var ZONE_ORDER = [ZONE.leaf, ZONE.sun, ZONE.coral, ZONE.pond, ZONE.lilac];
function zoneFor(key) {
  const text = key ?? "";
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = hash * 31 + text.charCodeAt(i) >>> 0;
  }
  return ZONE_ORDER[hash % ZONE_ORDER.length];
}
var RADIUS = {
  sm: 12,
  md: 16,
  lg: 20,
  xl: 28,
  pill: 999
};
var SPACE = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  xxxl: 40
};
var GUTTER = SPACE.xl;
var SYSTEM_FACE = Platform.select({ ios: "System", android: "sans-serif", default: "System" });
var FONT = {
  regular: "PlusJakartaSans_400Regular",
  medium: "PlusJakartaSans_500Medium",
  semibold: "PlusJakartaSans_600SemiBold",
  bold: "PlusJakartaSans_700Bold",
  black: "PlusJakartaSans_800ExtraBold"
};
var JAKARTA = {
  regular: "PlusJakartaSans_400Regular",
  medium: "PlusJakartaSans_500Medium",
  semibold: "PlusJakartaSans_600SemiBold",
  bold: "PlusJakartaSans_700Bold",
  black: "PlusJakartaSans_800ExtraBold"
};
function setUiFace(family) {
  setUiFont(family);
  FONT.regular = family.regular;
  FONT.medium = family.medium;
  FONT.semibold = family.semibold;
  FONT.bold = family.bold;
  FONT.black = family.black;
}
function setUiTypeface(face) {
  if (face === "system") {
    setUiFace({ regular: SYSTEM_FACE, medium: SYSTEM_FACE, semibold: SYSTEM_FACE, bold: SYSTEM_FACE, black: SYSTEM_FACE });
    return;
  }
  setUiFace(JAKARTA);
}
var WEIGHT = {
  regular: "400",
  medium: "500",
  semibold: "600",
  bold: "700",
  black: "800"
};
var BRAND = {
  semibold: FONT.semibold,
  bold: FONT.bold,
  black: FONT.black
};
var TYPE = {
  display: {
    fontFamily: FONT.bold,
    fontWeight: WEIGHT.bold,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.7
  },
  hero: {
    fontFamily: FONT.bold,
    fontWeight: WEIGHT.bold,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -0.6
  },
  title: {
    fontFamily: FONT.semibold,
    fontWeight: WEIGHT.semibold,
    fontSize: 18,
    lineHeight: 23,
    letterSpacing: -0.45
  },
  heading: {
    fontFamily: FONT.semibold,
    fontWeight: WEIGHT.semibold,
    fontSize: 16.5,
    lineHeight: 21,
    letterSpacing: -0.4
  },
  body: {
    fontFamily: FONT.regular,
    fontWeight: WEIGHT.regular,
    fontSize: 14,
    lineHeight: 21
  },
  label: {
    fontFamily: FONT.medium,
    fontWeight: WEIGHT.medium,
    fontSize: 13.5,
    lineHeight: 18,
    letterSpacing: -0.2
  },
  meta: {
    fontFamily: FONT.regular,
    fontWeight: WEIGHT.regular,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: -0.1
  },
  shelf: {
    // the reference's small caps: tiny, tracked out, and never bold
    fontFamily: FONT.semibold,
    fontWeight: WEIGHT.semibold,
    fontSize: 10,
    lineHeight: 13,
    letterSpacing: 1.1
  },
  price: {
    fontFamily: FONT.bold,
    fontWeight: WEIGHT.bold,
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: -0.35
  }
};
var ELEVATION = {
  ruled: {
    backgroundColor: MART.paperElevated
  },
  lifted: {
    backgroundColor: MART.paper,
    borderWidth: 1.5,
    borderColor: MART.ink
  }
};
var SHADOW = {
  card: {
    shadowColor: MART.shadowTint,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 14,
    elevation: 3
  },
  hero: {
    shadowColor: MART.shadowTint,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8
  },
  floating: {
    shadowColor: MART.shadowTint,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 10
  }
};
var HAIRLINE = {
  borderWidth: StyleSheet.hairlineWidth,
  borderColor: MART.border
};
var SPRING = { duration: 400, dampingRatio: 0.62 };
var SETTLE = { duration: 400, dampingRatio: 1 };
var MOTION = {
  feedback: 130,
  state: 220,
  view: 400,
  entrance: 400,
  exit: 220,
  easeOut: Easing.bezier(0.16, 1, 0.3, 1),
  easeIn: Easing.bezier(0.7, 0, 0.84, 0)
};
function tint(hex, alpha) {
  const clamped = Math.max(0, Math.min(1, alpha));
  const byte = Math.round(clamped * 255).toString(16).padStart(2, "0");
  return `${hex}${byte}`;
}
function luminance(hex) {
  const channel = (i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const h = hex.replace("#", "");
  if (h.length !== 6) return 0;
  return 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
}
var ON_DARK = {
  primary: "#fffdf6",
  secondary: "rgba(255,253,246,0.88)",
  hairline: "rgba(255,253,246,0.28)",
  wash: "rgba(255,253,246,0.16)"
};
var ON_LIGHT = {
  primary: MART.ink,
  secondary: "rgba(44,46,42,0.86)",
  hairline: "rgba(44,46,42,0.24)",
  wash: "rgba(44,46,42,0.1)"
};
function onFill(hex) {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return ON_DARK;
  const inkContrast = (luminance(hex) + 0.05) / (luminance(MART.ink) + 0.05);
  return inkContrast >= 4.5 ? ON_LIGHT : ON_DARK;
}
var ON_BRAND = ON_DARK;
function asText(value) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}
function bakedBrand() {
  const extra = Constants.expoConfig?.extra;
  return { whiteLabel: Boolean(extra?.isWhiteLabel), baked: extra?.themeColors ?? null };
}
function staffBrandFor(tenant) {
  if (!tenant) return KIOSK_BRAND;
  const branding = tenant.branding ?? {};
  const colors = resolveBrandColors({
    ...bakedBrand(),
    cms: { primaryColor: branding.primaryColor, accentColor: branding.accentColor },
    // An unset colour stays unset here, so `brandFromLook` can tell "none chosen" from "chose the Kiosk green".
    fallback: { primary: "", accent: "" }
  });
  return brandFromLook({ primaryColor: colors.primary, accentColor: colors.accent });
}
function martFromTenant(tenant, extras) {
  const branding = tenant.branding ?? {};
  const colors = resolveBrandColors({
    ...bakedBrand(),
    cms: { primaryColor: branding.primaryColor, accentColor: branding.accentColor },
    fallback: { primary: KIOSK_BRAND.primary, accent: KIOSK_BRAND.accent }
  });
  const banners = Array.isArray(branding.heroBannerUrls) ? branding.heroBannerUrls.filter((url) => typeof url === "string" && /^https?:\/\//i.test(url)) : [];
  return {
    primary: colors.primary,
    accent: colors.accent,
    gold: MART.gold,
    onPrimary: onFill(colors.primary),
    onAccent: onFill(colors.accent),
    logoUrl: asText(branding.logoUrl),
    displayName: extras?.businessName?.trim() || asText(branding.displayName) || tenant.displayName,
    tagline: extras?.announcement?.trim() || asText(branding.metaTitle),
    description: asText(branding.metaDescription),
    heroBanners: banners
  };
}
var TILE = {
  backgroundColor: MART.paperElevated,
  borderRadius: RADIUS.lg,
  padding: SPACE.lg
};

// src/theme/mart-ui.tsx
import { useRef } from "react";
import {
  ActivityIndicator,
  Animated,
  Pressable,
  StyleSheet as StyleSheet2,
  Text,
  View
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

// src/lib/money-parts.ts
function group(digits) {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
function moneyParts(cents) {
  const all = Math.round(Math.abs(Number.isFinite(cents) ? cents : 0));
  const rest = all % 100;
  return {
    sign: cents < 0 && all > 0 ? "-" : "",
    unit: "KES",
    whole: group(String(Math.floor(all / 100))),
    cents: rest === 0 ? "" : `.${String(rest).padStart(2, "0")}`
  };
}
var WRITTEN = /^(-)?\s*KES\s*(-)?([\d,]+)(?:\.(\d{2}))?$/;
function moneyPartsFromText(text) {
  const match = WRITTEN.exec(text.trim());
  if (!match) return null;
  const [, before, after, whole = "0", cents] = match;
  return { sign: before || after ? "-" : "", unit: "KES", whole, cents: cents && cents !== "00" ? `.${cents}` : "" };
}
function moneyWords(parts) {
  return `${parts.unit} ${parts.sign}${parts.whole}${parts.cents}`;
}

// src/theme/mart-ui.tsx
import { jsx, jsxs } from "react/jsx-runtime";
function PressableScale({
  children,
  style,
  onPressIn,
  onPressOut,
  disabled,
  scaleTo = 0.97,
  ...rest
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const to = (value, duration) => Animated.timing(scale, { toValue: value, duration, easing: MOTION.easeOut, useNativeDriver: true }).start();
  return /* @__PURE__ */ jsx(
    Pressable,
    {
      ...rest,
      disabled,
      onPressIn: (e) => {
        if (!disabled) to(scaleTo, MOTION.feedback);
        onPressIn?.(e);
      },
      onPressOut: (e) => {
        to(1, MOTION.state);
        onPressOut?.(e);
      },
      children: (state) => /* @__PURE__ */ jsx(Animated.View, { style: [{ transform: [{ scale }] }, typeof style === "function" ? style(state) : style], children: typeof children === "function" ? children(state) : children })
    }
  );
}
function MartText({
  variant = "body",
  color = MART.ink,
  style,
  ...rest
}) {
  return /* @__PURE__ */ jsx(Text, { ...rest, style: [TYPE[variant], { color }, style] });
}
function Money({
  cents,
  text,
  variant = "price",
  color = MART.ink,
  style,
  ...rest
}) {
  const parts = cents !== void 0 ? moneyParts(cents) : text !== void 0 ? moneyPartsFromText(text) : null;
  if (!parts) {
    return /* @__PURE__ */ jsx(Text, { ...rest, style: [TYPE[variant], { color }, style], children: text ?? "" });
  }
  const size = TYPE[variant].fontSize;
  return /* @__PURE__ */ jsxs(Text, { accessibilityLabel: moneyWords(parts), ...rest, style: [TYPE[variant], MONEY_FIGURES, { color }, style], children: [
    /* @__PURE__ */ jsxs(Text, { style: { fontSize: Math.max(10, Math.round(size * 0.62)), fontFamily: FONT.medium, fontWeight: WEIGHT.medium, letterSpacing: 0.4, opacity: 0.62 }, children: [
      parts.unit,
      " "
    ] }),
    parts.sign,
    parts.whole,
    parts.cents ? /* @__PURE__ */ jsx(Text, { style: { fontSize: Math.max(10, Math.round(size * 0.72)), opacity: 0.7 }, children: parts.cents }) : null
  ] });
}
var MONEY_FIGURES = { fontVariant: ["tabular-nums"] };
function Screen({ style, ...rest }) {
  return /* @__PURE__ */ jsx(View, { ...rest, style: [styles.screen, style] });
}
function Tile({ style, ...rest }) {
  return /* @__PURE__ */ jsx(View, { ...rest, style: [styles.tile, style] });
}
function StatTile({
  label,
  value,
  zoneKey
}) {
  const accent = zoneFor(zoneKey ?? label);
  return /* @__PURE__ */ jsxs(View, { style: styles.stat, children: [
    /* @__PURE__ */ jsxs(View, { style: styles.statHead, children: [
      /* @__PURE__ */ jsx(View, { style: [styles.statDot, { backgroundColor: accent }] }),
      /* @__PURE__ */ jsx(Text, { style: [TYPE.meta, { color: MART.inkQuiet }], numberOfLines: 1, children: label })
    ] }),
    /* @__PURE__ */ jsx(Text, { style: [TYPE.title, { color: MART.ink }], numberOfLines: 1, adjustsFontSizeToFit: true, children: value })
  ] });
}
function Sparkline({
  data,
  color = MART.fallbackPrimary,
  height = 34
}) {
  const max = Math.max(1, ...data);
  return /* @__PURE__ */ jsx(View, { style: [styles.spark, { height }], children: data.map((v, i) => {
    const h = Math.max(3, Math.round(v / max * height));
    const last = i === data.length - 1;
    return /* @__PURE__ */ jsx(
      View,
      {
        style: {
          flex: 1,
          height: h,
          borderRadius: RADIUS.pill,
          backgroundColor: last ? color : tint(color, 0.28)
        }
      },
      i
    );
  }) });
}
function HeroMetric({
  label,
  value,
  delta,
  trendUp = true,
  spark,
  accent = MART.fallbackPrimary
}) {
  return /* @__PURE__ */ jsxs(View, { style: styles.hero, children: [
    /* @__PURE__ */ jsx(Text, { style: [TYPE.meta, { color: MART.inkQuiet }], children: label }),
    /* @__PURE__ */ jsxs(View, { style: styles.heroRow, children: [
      /* @__PURE__ */ jsx(Text, { style: [TYPE.display, styles.heroValue], numberOfLines: 1, adjustsFontSizeToFit: true, children: value }),
      delta ? /* @__PURE__ */ jsxs(View, { style: styles.heroDelta, children: [
        /* @__PURE__ */ jsx(
          Ionicons,
          {
            name: trendUp ? "trending-up" : "trending-down",
            size: 15,
            color: trendUp ? MART.success : MART.danger
          }
        ),
        /* @__PURE__ */ jsx(Text, { style: [TYPE.label, { color: trendUp ? MART.success : MART.danger }], children: delta })
      ] }) : null
    ] }),
    spark ? /* @__PURE__ */ jsx(Sparkline, { data: spark, color: accent, height: 26 }) : null
  ] });
}
function MiniTile({
  icon,
  label,
  value,
  accent = MART.inkQuiet
}) {
  return /* @__PURE__ */ jsxs(View, { style: styles.mini, children: [
    /* @__PURE__ */ jsx(View, { style: [styles.miniIcon, { backgroundColor: tint(accent, 0.16) }], children: /* @__PURE__ */ jsx(Ionicons, { name: icon, size: 16, color: accent }) }),
    /* @__PURE__ */ jsx(Text, { style: [TYPE.meta, { color: MART.inkQuiet }], numberOfLines: 1, children: label }),
    /* @__PURE__ */ jsx(Text, { style: [TYPE.heading, { color: MART.ink }], numberOfLines: 1, adjustsFontSizeToFit: true, children: value })
  ] });
}
function SectionHead({ children }) {
  return /* @__PURE__ */ jsx(Text, { accessibilityRole: "header", style: [TYPE.title, styles.sectionHead], children });
}
function MartButton({
  label,
  kind = "primary",
  busy,
  disabled,
  style,
  ...rest
}) {
  const fill = kind === "primary" ? MART.fallbackPrimary : kind === "accent" ? MART.fallbackAccent : "transparent";
  const inkOn = kind === "quiet" ? MART.inkQuiet : onFill(fill).primary;
  const isOff = disabled || busy;
  const inkWhenOff = isOff && kind !== "quiet" ? tint(inkOn, 0.75) : inkOn;
  return /* @__PURE__ */ jsx(
    PressableScale,
    {
      accessibilityRole: "button",
      disabled: isOff,
      style: [
        styles.button,
        kind === "quiet" && styles.buttonQuiet,
        // A filled button carries a soft shadow in its own colour, so it reads as a raised, tappable surface.
        kind !== "quiet" && !isOff ? tintedLift(fill) : null,
        { backgroundColor: isOff && kind !== "quiet" ? tint(fill, 0.35) : fill },
        style
      ],
      ...rest,
      children: busy ? /* @__PURE__ */ jsx(ActivityIndicator, { color: inkWhenOff }) : /* @__PURE__ */ jsx(Text, { style: [TYPE.label, styles.buttonLabel, { color: inkWhenOff }], children: label })
    }
  );
}
function tintedLift(fill) {
  return {
    shadowColor: fill,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 4
  };
}
var styles = StyleSheet2.create({
  screen: {
    flex: 1,
    backgroundColor: MART.paper
  },
  tile: {
    ...TILE
  },
  stat: {
    flexGrow: 1,
    flexBasis: "47%",
    minHeight: 92,
    justifyContent: "space-between",
    padding: SPACE.lg,
    borderRadius: RADIUS.lg,
    gap: SPACE.md,
    backgroundColor: MART.paperElevated,
    borderWidth: 1,
    borderColor: MART.border
  },
  statHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACE.sm
  },
  statDot: {
    width: 8,
    height: 8,
    borderRadius: RADIUS.pill
  },
  hero: {
    backgroundColor: MART.paperElevated,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: MART.border,
    padding: SPACE.lg,
    gap: SPACE.sm
  },
  heroRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: SPACE.sm
  },
  heroValue: {
    flex: 1,
    fontSize: 40,
    lineHeight: 42,
    letterSpacing: -1.2,
    color: MART.ink
  },
  heroDelta: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACE.xxs,
    paddingBottom: SPACE.xxs
  },
  spark: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 3
  },
  mini: {
    flexGrow: 1,
    flexBasis: "47%",
    backgroundColor: MART.paperElevated,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: MART.border,
    padding: SPACE.lg,
    gap: SPACE.sm
  },
  miniIcon: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.pill,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACE.xs
  },
  sectionHead: {
    marginBottom: SPACE.md
  },
  button: {
    minHeight: 52,
    borderRadius: RADIUS.pill,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACE.xl
  },
  buttonQuiet: {
    minHeight: 44
  },
  buttonLabel: {
    fontFamily: TYPE.label.fontFamily
  }
});

// src/theme/CardGloss.tsx
import { StyleSheet as StyleSheet3, View as View2 } from "react-native";
import { Fragment, jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
function CardGloss({ radius = RADIUS.lg, strength = "high" }) {
  return /* @__PURE__ */ jsxs2(View2, { style: [styles2.clip, { borderRadius: radius }], pointerEvents: "none", children: [
    /* @__PURE__ */ jsx2(View2, { style: styles2.body }),
    strength === "high" ? /* @__PURE__ */ jsxs2(Fragment, { children: [
      /* @__PURE__ */ jsx2(View2, { style: styles2.streak }),
      /* @__PURE__ */ jsx2(View2, { style: styles2.streakThin })
    ] }) : /* @__PURE__ */ jsxs2(Fragment, { children: [
      /* @__PURE__ */ jsx2(View2, { style: styles2.sheen }),
      /* @__PURE__ */ jsx2(View2, { style: styles2.sheenSoft })
    ] }),
    /* @__PURE__ */ jsx2(View2, { style: [styles2.rim, styles2.rimTop] }),
    /* @__PURE__ */ jsx2(View2, { style: [styles2.rim, styles2.rimLeft] }),
    /* @__PURE__ */ jsx2(View2, { style: [styles2.shade, styles2.shadeBottom] }),
    /* @__PURE__ */ jsx2(View2, { style: [styles2.shade, styles2.shadeRight] })
  ] });
}
var styles2 = StyleSheet3.create({
  clip: { ...StyleSheet3.absoluteFillObject, overflow: "hidden" },
  sheenSoft: {
    position: "absolute",
    top: "4%",
    left: "-30%",
    right: "-30%",
    height: "26%",
    backgroundColor: "rgba(255, 255, 255, 0.35)",
    transform: [{ rotate: "-7deg" }]
  },
  sheen: {
    position: "absolute",
    top: "-18%",
    left: "-30%",
    right: "-30%",
    height: "46%",
    backgroundColor: "rgba(255, 255, 255, 0.55)",
    transform: [{ rotate: "-7deg" }]
  },
  body: { ...StyleSheet3.absoluteFillObject, backgroundColor: "#f8f4e3" },
  streak: {
    position: "absolute",
    top: "-6%",
    left: "-30%",
    right: "-30%",
    height: "30%",
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    transform: [{ rotate: "-13deg" }]
  },
  streakThin: {
    position: "absolute",
    top: "26%",
    left: "-30%",
    right: "-30%",
    height: "8%",
    backgroundColor: "rgba(255, 255, 255, 0.5)",
    transform: [{ rotate: "-12deg" }]
  },
  rim: { position: "absolute", backgroundColor: "rgba(255, 255, 255, 0.95)" },
  rimTop: { top: 0, left: 0, right: 0, height: 2.5 },
  rimLeft: { top: 0, bottom: 0, left: 0, width: 1.5 },
  shade: { position: "absolute", backgroundColor: "rgba(26, 36, 22, 0.10)" },
  shadeBottom: { bottom: 0, left: 0, right: 0, height: 2 },
  shadeRight: { top: 0, bottom: 0, right: 0, width: 1.5 }
});

// src/theme/Gloss.tsx
import { Image, StyleSheet as StyleSheet4, View as View3 } from "react-native";
import { jsx as jsx3 } from "react/jsx-runtime";
function Gloss() {
  return /* @__PURE__ */ jsx3(View3, { style: StyleSheet4.absoluteFill, pointerEvents: "none", children: /* @__PURE__ */ jsx3(Image, { source: require_gloss(), style: StyleSheet4.absoluteFill, resizeMode: "cover" }) });
}

// src/components/Sheet.tsx
import { KeyboardAvoidingView, Modal, Platform as Platform2, Pressable as Pressable2, StyleSheet as StyleSheet6, View as View4 } from "react-native";

// ../../node_modules/react-native-safe-area-context/lib/module/SafeAreaContext.js
import * as React2 from "react";
import { Dimensions, StyleSheet as StyleSheet5 } from "react-native";
var isDev = process.env.NODE_ENV !== "production";
var SafeAreaInsetsContext = /* @__PURE__ */ React2.createContext(null);
if (isDev) {
  SafeAreaInsetsContext.displayName = "SafeAreaInsetsContext";
}
var SafeAreaFrameContext = /* @__PURE__ */ React2.createContext(null);
if (isDev) {
  SafeAreaFrameContext.displayName = "SafeAreaFrameContext";
}
var styles3 = StyleSheet5.create({
  fill: {
    flex: 1
  }
});
var NO_INSETS_ERROR = "No safe area value available. Make sure you are rendering `<SafeAreaProvider>` at the top of your app.";
function useSafeAreaInsets() {
  const insets = React2.useContext(SafeAreaInsetsContext);
  if (insets == null) {
    throw new Error(NO_INSETS_ERROR);
  }
  return insets;
}
var SafeAreaConsumer = SafeAreaInsetsContext.Consumer;

// src/components/Sheet.tsx
import { Ionicons as Ionicons2 } from "@expo/vector-icons";
import { jsx as jsx4, jsxs as jsxs3 } from "react/jsx-runtime";
function Sheet({
  visible,
  onClose,
  children,
  title,
  maxHeight = "88%"
}) {
  const insets = useSafeAreaInsets();
  return /* @__PURE__ */ jsx4(Modal, { visible, transparent: true, animationType: "slide", onRequestClose: onClose, statusBarTranslucent: true, children: /* @__PURE__ */ jsxs3(
    KeyboardAvoidingView,
    {
      style: styles4.backdrop,
      behavior: Platform2.OS === "ios" ? "padding" : void 0,
      keyboardVerticalOffset: 0,
      children: [
        /* @__PURE__ */ jsx4(Pressable2, { style: StyleSheet6.absoluteFill, onPress: onClose, accessibilityRole: "button", accessibilityLabel: "Close" }),
        /* @__PURE__ */ jsxs3(View4, { style: [styles4.sheet, { maxHeight, paddingBottom: Math.max(SPACE.lg, insets.bottom + SPACE.sm) }], children: [
          /* @__PURE__ */ jsx4(View4, { style: styles4.grabber }),
          title ? /* @__PURE__ */ jsxs3(View4, { style: styles4.head, children: [
            /* @__PURE__ */ jsx4(MartText, { variant: "title", style: styles4.title, numberOfLines: 2, children: title }),
            /* @__PURE__ */ jsx4(Pressable2, { onPress: onClose, hitSlop: 10, accessibilityRole: "button", accessibilityLabel: "Close", style: styles4.close, children: /* @__PURE__ */ jsx4(Ionicons2, { name: "close", size: 20, color: MART.inkMuted }) })
          ] }) : null,
          children
        ] })
      ]
    }
  ) });
}
var styles4 = StyleSheet6.create({
  backdrop: { flex: 1, backgroundColor: tint(MART.ink, 0.38), justifyContent: "flex-end" },
  sheet: {
    backgroundColor: MART.paperElevated,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    paddingTop: SPACE.sm,
    paddingHorizontal: SPACE.lg,
    ...SHADOW.floating
  },
  head: { flexDirection: "row", alignItems: "center", gap: SPACE.sm },
  title: { flex: 1 },
  close: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  grabber: { alignSelf: "center", width: 36, height: 4, borderRadius: RADIUS.pill, backgroundColor: MART.borderStrong, marginBottom: SPACE.sm }
});

// src/components/TicketCard.tsx
import { useState as useState2 } from "react";
import { StyleSheet as StyleSheet7, View as View5 } from "react-native";
import { brandSheet } from "@kiosk/ui";
import { Fragment as Fragment2, jsx as jsx5, jsxs as jsxs4 } from "react/jsx-runtime";
var TAG = {
  quiet: { bg: MART.paperSunken, ink: MART.inkMuted },
  ok: { bg: MART.successSurface, ink: MART.success },
  warn: { bg: MART.warningSurface, ink: MART.warning },
  danger: { bg: MART.dangerSurface, ink: MART.danger }
};
function TicketTag({ label, tone = "quiet" }) {
  const look = TAG[tone];
  return /* @__PURE__ */ jsx5(View5, { style: [styles5.tag, { backgroundColor: look.bg }], children: /* @__PURE__ */ jsx5(MartText, { variant: "shelf", color: look.ink, style: styles5.tagText, numberOfLines: 1, children: label }) });
}
function WaveEdge() {
  const [width, setWidth] = useState2(0);
  const sag = Math.min(18, Math.max(7, width * 0.08));
  const radius = width > 0 ? width * width / (8 * sag) + sag / 2 : 0;
  return /* @__PURE__ */ jsx5(
    View5,
    {
      pointerEvents: "none",
      onLayout: (event) => setWidth(event.nativeEvent.layout.width),
      style: [styles5.wave, { top: -sag, height: sag * 2 }],
      children: width > 0 ? /* @__PURE__ */ jsx5(
        View5,
        {
          style: [
            styles5.curve,
            {
              width: radius * 2,
              height: radius * 2,
              borderRadius: radius,
              left: width / 2 - radius
            }
          ]
        }
      ) : null
    }
  );
}
function TicketCard({
  title,
  subtitle,
  right,
  children,
  onPress,
  selected = false,
  disabled = false,
  dense = false,
  titleLines = 2,
  style
}) {
  const on = onFill(MART.fallbackPrimary);
  const content = /* @__PURE__ */ jsxs4(Fragment2, { children: [
    /* @__PURE__ */ jsxs4(View5, { style: [styles5.head, dense && styles5.headDense, disabled && styles5.dim], children: [
      /* @__PURE__ */ jsxs4(View5, { style: styles5.headCopy, children: [
        /* @__PURE__ */ jsx5(
          MartText,
          {
            variant: dense ? "label" : "heading",
            color: on.primary,
            numberOfLines: titleLines,
            style: dense ? styles5.titleDense : void 0,
            children: title
          }
        ),
        subtitle ? /* @__PURE__ */ jsx5(MartText, { variant: "meta", color: on.secondary, numberOfLines: 2, children: subtitle }) : null
      ] }),
      right ? /* @__PURE__ */ jsx5(View5, { style: styles5.right, children: right }) : null
    ] }),
    children ? /* @__PURE__ */ jsxs4(View5, { style: styles5.stub, children: [
      /* @__PURE__ */ jsx5(WaveEdge, {}),
      /* @__PURE__ */ jsx5(View5, { style: [styles5.body, dense && styles5.bodyDense], children })
    ] }) : null
  ] });
  const shell = [styles5.card, selected && styles5.selected, disabled && styles5.off, style];
  if (!onPress) {
    return /* @__PURE__ */ jsx5(View5, { style: shell, children: content });
  }
  return /* @__PURE__ */ jsx5(
    PressableScale,
    {
      accessibilityRole: "button",
      accessibilityLabel: subtitle ? `${title}. ${subtitle}` : title,
      accessibilityState: { selected, disabled },
      disabled,
      onPress,
      style: shell,
      children: content
    }
  );
}
var styles5 = brandSheet(() => StyleSheet7.create({
  card: {
    overflow: "hidden",
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: "transparent",
    backgroundColor: MART.paperElevated,
    ...SHADOW.card
  },
  selected: { borderColor: MART.fallbackPrimary },
  off: { opacity: 0.5 },
  dim: { opacity: 0.7 },
  head: {
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.sm + 2,
    gap: SPACE.xs,
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: MART.fallbackPrimary
  },
  headDense: { paddingVertical: SPACE.sm },
  headCopy: { flex: 1, gap: 1 },
  titleDense: { fontFamily: FONT.semibold, fontSize: 15, lineHeight: 19, letterSpacing: -0.2 },
  right: { paddingTop: 1 },
  stub: { backgroundColor: MART.paperElevated },
  wave: { position: "absolute", left: 0, right: 0, overflow: "visible" },
  curve: { position: "absolute", top: 0, backgroundColor: MART.paperElevated },
  body: { padding: SPACE.md, paddingTop: SPACE.lg, gap: SPACE.sm },
  bodyDense: { padding: SPACE.sm, paddingTop: SPACE.md, gap: SPACE.xs },
  tag: {
    paddingHorizontal: SPACE.sm,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
    maxWidth: 150
  },
  tagText: { letterSpacing: 0.2, fontSize: 10 }
}));

// src/components/VerifiedBadge.tsx
import { StyleSheet as StyleSheet8, View as View6 } from "react-native";
import { Ionicons as Ionicons3 } from "@expo/vector-icons";
import { jsx as jsx6, jsxs as jsxs5 } from "react/jsx-runtime";
function VerifiedBadge({ verified, compact = false }) {
  if (!verified) return null;
  return /* @__PURE__ */ jsxs5(View6, { style: [styles6.badge, compact && styles6.compact], accessibilityLabel: "Verified customer", children: [
    /* @__PURE__ */ jsx6(Ionicons3, { name: "checkmark-circle", size: compact ? 11 : 13, color: MART.success }),
    compact ? null : /* @__PURE__ */ jsx6(MartText, { variant: "shelf", color: MART.success, children: "VERIFIED" })
  ] });
}
var styles6 = StyleSheet8.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: tint(MART.success, 0.12)
  },
  compact: { paddingHorizontal: 3, paddingVertical: 2 }
});

// src/components/FlyToCart.tsx
import { useEffect, useRef as useRef2 } from "react";
import { Animated as Animated2, Easing as Easing2, StyleSheet as StyleSheet9, View as View7 } from "react-native";
import { jsx as jsx7 } from "react/jsx-runtime";
var TRAVEL = Easing2.bezier(0.77, 0, 0.175, 1);
var FLIGHT_MS = 400;
var GHOST = 44;
function FlyToCart({ flights, onDone }) {
  return /* @__PURE__ */ jsx7(View7, { style: StyleSheet9.absoluteFill, pointerEvents: "none", children: flights.map((flight) => /* @__PURE__ */ jsx7(Ghost, { flight, onDone }, flight.id)) });
}
function Ghost({ flight, onDone }) {
  const progress = useRef2(new Animated2.Value(0)).current;
  useEffect(() => {
    const run = Animated2.timing(progress, {
      toValue: 1,
      duration: FLIGHT_MS,
      easing: TRAVEL,
      useNativeDriver: true
    });
    run.start(({ finished }) => {
      if (finished) onDone(flight.id);
    });
    return () => run.stop();
  }, [flight.id]);
  const dx = flight.to.x - (flight.from.x + flight.from.w / 2);
  const dy = flight.to.y - (flight.from.y + flight.from.h / 2);
  return /* @__PURE__ */ jsx7(
    Animated2.View,
    {
      style: [
        styles7.ghost,
        {
          left: flight.from.x + flight.from.w / 2 - GHOST / 2,
          top: flight.from.y + flight.from.h / 2 - GHOST / 2,
          backgroundColor: tint(flight.colour, 0.22),
          opacity: progress.interpolate({ inputRange: [0, 0.72, 1], outputRange: [1, 1, 0] }),
          transform: [
            { translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [0, dx] }) },
            // An arc, not a straight line: it rises a little before it drops into the basket.
            { translateY: progress.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, dy * 0.5 - 46, dy] }) },
            { scale: progress.interpolate({ inputRange: [0, 1], outputRange: [1, 0.42] }) }
          ]
        }
      ],
      children: /* @__PURE__ */ jsx7(Animated2.Text, { style: styles7.initials, children: flight.initials })
    }
  );
}
var styles7 = StyleSheet9.create({
  ghost: {
    position: "absolute",
    width: GHOST,
    height: GHOST,
    borderRadius: RADIUS.pill,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: MART.border
  },
  initials: {
    fontFamily: FONT.semibold,
    fontWeight: WEIGHT.semibold,
    fontSize: 14,
    letterSpacing: 0.3,
    color: MART.ink
  }
});

// src/components/WeightSheet.tsx
import { useMemo, useState as useState3 } from "react";
import { Pressable as Pressable3, StyleSheet as StyleSheet10, TextInput, View as View8 } from "react-native";
import { brandSheet as brandSheet2 } from "@kiosk/ui";
import { jsx as jsx8, jsxs as jsxs6 } from "react/jsx-runtime";
var QUICK = [
  { label: "\xBC", thousandths: 250 },
  { label: "\xBD", thousandths: 500 },
  { label: "\xBE", thousandths: 750 },
  { label: "1", thousandths: 1e3 },
  { label: "2", thousandths: 2e3 }
];
function WeightSheet({
  visible,
  name,
  unit = "kg",
  perUnitCents,
  onCancel,
  onConfirm,
  onNotWeighed
}) {
  const [by, setBy] = useState3("weight");
  const [weightText, setWeightText] = useState3("");
  const [moneyText, setMoneyText] = useState3("");
  const [refused, setRefused] = useState3(null);
  const thousandths = useMemo(() => {
    if (by === "weight") {
      const value = Number(weightText.replace(/[^0-9.]/g, ""));
      return Number.isFinite(value) && value > 0 ? Math.round(value * 1e3) : null;
    }
    if (perUnitCents === null) return null;
    const spend = Number(moneyText.replace(/[^0-9.]/g, ""));
    if (!Number.isFinite(spend) || spend <= 0) return null;
    return Math.round(spend * 100 * 1e3 / perUnitCents);
  }, [by, weightText, moneyText, perUnitCents]);
  const totalCents = thousandths !== null && perUnitCents !== null ? Math.round(thousandths * perUnitCents / 1e3) : null;
  const kg = thousandths === null ? null : thousandths / 1e3;
  const problem = perUnitCents === null ? "This product has no price, so it cannot be weighed." : refused;
  const submit = () => {
    if (thousandths === null) {
      setRefused(by === "weight" ? "Type a weight above zero." : "Type an amount above zero.");
      return;
    }
    setRefused(onConfirm(thousandths));
  };
  return /* @__PURE__ */ jsx8(Sheet, { visible, onClose: onCancel, title: name, children: /* @__PURE__ */ jsxs6(View8, { style: styles8.body, children: [
    /* @__PURE__ */ jsx8(View8, { style: styles8.modes, children: ["weight", "money"].map((mode) => {
      const on = by === mode;
      return /* @__PURE__ */ jsx8(
        Pressable3,
        {
          onPress: () => {
            setBy(mode);
            setRefused(null);
          },
          accessibilityRole: "button",
          accessibilityState: { selected: on },
          style: [styles8.mode, on && styles8.modeOn],
          children: /* @__PURE__ */ jsx8(MartText, { variant: "label", color: on ? MART.paper : MART.inkMuted, children: mode === "weight" ? `By ${unit}` : "By money" })
        },
        mode
      );
    }) }),
    /* @__PURE__ */ jsxs6(View8, { style: styles8.amount, children: [
      /* @__PURE__ */ jsx8(MartText, { variant: "shelf", color: MART.inkQuiet, children: by === "weight" ? unit.toUpperCase() : "WHAT THEY ARE SPENDING" }),
      /* @__PURE__ */ jsx8(
        TextInput,
        {
          value: by === "weight" ? weightText : moneyText,
          onChangeText: (text) => {
            setRefused(null);
            if (by === "weight") setWeightText(text);
            else setMoneyText(text);
          },
          keyboardType: "decimal-pad",
          placeholder: by === "weight" ? "0.35" : "100",
          placeholderTextColor: MART.inkQuiet,
          style: styles8.input,
          accessibilityLabel: by === "weight" ? `Weight in ${unit}` : "Amount in shillings"
        }
      )
    ] }),
    by === "weight" ? /* @__PURE__ */ jsx8(View8, { style: styles8.quick, children: QUICK.map((choice) => /* @__PURE__ */ jsx8(
      Pressable3,
      {
        onPress: () => {
          setWeightText(String(choice.thousandths / 1e3));
          setRefused(null);
        },
        accessibilityRole: "button",
        accessibilityLabel: `${choice.thousandths / 1e3} ${unit}`,
        style: ({ pressed }) => [styles8.quickKey, pressed && styles8.pressed],
        children: /* @__PURE__ */ jsx8(MartText, { variant: "label", children: choice.label })
      },
      choice.label
    )) }) : null,
    /* @__PURE__ */ jsx8(View8, { style: styles8.live, children: kg !== null && totalCents !== null ? /* @__PURE__ */ jsxs6(MartText, { variant: "title", numberOfLines: 1, children: [
      kg.toLocaleString("en-KE", { maximumFractionDigits: 3 }),
      " ",
      unit,
      " \xB7 KES",
      " ",
      (totalCents / 100).toLocaleString("en-KE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    ] }) : /* @__PURE__ */ jsx8(MartText, { variant: "meta", color: MART.inkQuiet, children: by === "weight" ? `Type how many ${unit}, or tap a fraction.` : "Type what the customer is spending." }) }),
    problem ? /* @__PURE__ */ jsx8(MartText, { variant: "meta", color: MART.danger, children: problem }) : null,
    onNotWeighed ? /* @__PURE__ */ jsx8(
      Pressable3,
      {
        onPress: () => {
          setRefused(null);
          void onNotWeighed().then((problem2) => setRefused(problem2));
        },
        accessibilityRole: "button",
        style: styles8.notWeighed,
        children: /* @__PURE__ */ jsx8(MartText, { variant: "meta", color: MART.inkMuted, style: styles8.notWeighedText, children: "This item isn't sold by weight \u2014 stop weighing it" })
      }
    ) : null,
    /* @__PURE__ */ jsxs6(View8, { style: styles8.actions, children: [
      /* @__PURE__ */ jsx8(Pressable3, { onPress: onCancel, accessibilityRole: "button", style: ({ pressed }) => [styles8.cancel, pressed && styles8.pressed], children: /* @__PURE__ */ jsx8(MartText, { variant: "label", color: MART.inkMuted, children: "Cancel" }) }),
      /* @__PURE__ */ jsx8(Pressable3, { onPress: submit, accessibilityRole: "button", style: ({ pressed }) => [styles8.add, pressed && styles8.pressed], children: /* @__PURE__ */ jsx8(MartText, { variant: "label", color: MART.paper, children: "Add to basket" }) })
    ] })
  ] }) });
}
var styles8 = brandSheet2(() => StyleSheet10.create({
  body: { gap: SPACE.md, paddingTop: SPACE.xs },
  modes: { flexDirection: "row", gap: 6, padding: 3, borderRadius: RADIUS.pill, backgroundColor: MART.paperSunken },
  mode: { flex: 1, minHeight: 40, alignItems: "center", justifyContent: "center", borderRadius: RADIUS.pill },
  modeOn: { backgroundColor: MART.fallbackPrimary },
  amount: { alignItems: "center", gap: 2 },
  input: { fontSize: 40, fontWeight: "700", color: MART.ink, textAlign: "center", minWidth: 160, paddingVertical: 4 },
  quick: { flexDirection: "row", gap: 6 },
  quickKey: { flex: 1, minHeight: 44, alignItems: "center", justifyContent: "center", borderRadius: RADIUS.md, backgroundColor: tint(MART.fallbackPrimary, 0.08) },
  live: { alignItems: "center", minHeight: 30, justifyContent: "center" },
  notWeighed: { alignSelf: "center", paddingVertical: 6, paddingHorizontal: 10 },
  notWeighedText: { textDecorationLine: "underline" },
  actions: { flexDirection: "row", gap: SPACE.sm, paddingTop: SPACE.xs },
  cancel: { flex: 1, minHeight: 52, alignItems: "center", justifyContent: "center", borderRadius: RADIUS.pill, backgroundColor: MART.paperSunken },
  add: { flex: 2, minHeight: 52, alignItems: "center", justifyContent: "center", borderRadius: RADIUS.pill, backgroundColor: MART.fallbackPrimary },
  pressed: { opacity: 0.85 }
}));

// src/components/ShelfTile.tsx
import { useEffect as useEffect2, useRef as useRef3, useState as useState4 } from "react";
import { AccessibilityInfo, Animated as Animated3, Easing as Easing3, Image as Image2, Pressable as Pressable4, ScrollView, StyleSheet as StyleSheet11, View as View9 } from "react-native";
import { Ionicons as Ionicons4 } from "@expo/vector-icons";
import { formatQty } from "@kiosk/core";
import { brandSheet as brandSheet3 } from "@kiosk/ui";

// src/lib/out-of-stock-look.ts
function outOfStockLook(input) {
  if (!input.out) return { dim: false, onFront: false };
  if (!input.sellWhenOut) return { dim: true, onFront: true };
  return { dim: false, onFront: !input.flip };
}

// src/components/ShelfTile.tsx
import { Fragment as Fragment3, jsx as jsx9, jsxs as jsxs7 } from "react/jsx-runtime";
var BACK_HEAD_MIN = 64;
function initialsOf(name) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return ((words[0]?.[0] ?? "?") + (words[1]?.[0] ?? words[0]?.[1] ?? "")).toUpperCase();
}
function money(cents) {
  return `KES ${(cents / 100).toLocaleString("en-KE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
function shelfFacts(item) {
  const facts = [];
  if (item.onHandUnits !== null) {
    facts.push({
      label: "On hand",
      value: item.onHandUnits <= 0 ? "Out of stock" : formatQty(item.onHandUnits)
    });
  }
  const sku = item.sku?.trim();
  if (sku) facts.push({ label: "SKU", value: sku });
  const barcode = item.barcode?.trim();
  if (barcode) facts.push({ label: "Barcode", value: barcode });
  return facts.slice(0, 4);
}
function mannerOf(item) {
  if (!item.weighed) return null;
  const unit = item.unitType?.trim();
  return unit ? `Sold by weight \xB7 ${unit}` : "Sold by weight";
}
function ShelfTile({
  item,
  onPress,
  onAdd,
  onRemove,
  onPressRect,
  disabled = false,
  columns = 3,
  nameLines = 2,
  frame = "grid",
  flip = false,
  sellWhenOut = false
}) {
  const press = useRef3(new Animated3.Value(0)).current;
  const pressScale = useRef3(press.interpolate({ inputRange: [0, 1], outputRange: [1, 0.985] })).current;
  const spin = useRef3(new Animated3.Value(0)).current;
  const motion = useRef3(flipMotion(spin, pressScale)).current;
  const size = useRef3({ w: 0, h: 0 });
  const photo = item.imageUrl?.trim() ? item.imageUrl : null;
  const [photoFailed, setPhotoFailed] = useState4(false);
  useEffect2(() => {
    setPhotoFailed(false);
  }, [photo]);
  const poster = frame === "rail" || columns === 2;
  const report = (pageX, pageY) => {
    if (!onPressRect || pageX === void 0 || pageY === void 0) return;
    const { w, h } = size.current;
    if (w === 0 || h === 0) return;
    onPressRect({ x: pageX - w / 2, y: pageY - h / 2, w, h });
  };
  const lift = (to) => {
    Animated3.timing(press, {
      toValue: to,
      duration: to ? MOTION.feedback : MOTION.state,
      easing: MOTION.easeOut,
      useNativeDriver: true
    }).start();
  };
  const out = item.onHandUnits !== null && item.onHandUnits <= 0;
  const look = outOfStockLook({ out, sellWhenOut, flip });
  const count = item.inBasket ?? 0;
  const selected = count > 0;
  const accent = zoneFor(item.name);
  const add = onAdd ?? onPress;
  const [shown, setShown] = useState4("front");
  const [busy, setBusy] = useState4(false);
  const target = useRef3("front");
  const generation = useRef3(0);
  const mounted = useRef3(true);
  const reduced = useRef3(false);
  useEffect2(() => {
    mounted.current = true;
    const apply = (on2) => {
      reduced.current = on2;
    };
    let live = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((on2) => {
      if (live) apply(on2);
    }).catch(() => {
    });
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", (on2) => {
      if (live) apply(on2);
    });
    return () => {
      live = false;
      mounted.current = false;
      sub.remove();
    };
  }, []);
  const turnTo = (next) => {
    if (disabled) return;
    const id = ++generation.current;
    target.current = next;
    const dest = next === "back" ? 1 : 0;
    if (reduced.current) {
      spin.setValue(dest);
      setShown(next);
      setBusy(false);
      return;
    }
    setBusy(true);
    spin.stopAnimation((value) => {
      if (!mounted.current || id !== generation.current) return;
      const distance = Math.abs(dest - value);
      if (distance < 0.02) {
        spin.setValue(dest);
        setShown(next);
        setBusy(false);
        return;
      }
      Animated3.timing(spin, {
        toValue: dest,
        duration: Math.max(140, Math.round(FLIP_MS * distance)),
        easing: EASE_TURN,
        useNativeDriver: true
      }).start(({ finished }) => {
        if (!finished || !mounted.current || id !== generation.current) return;
        setShown(next);
        setBusy(false);
      });
    });
  };
  const toggle = () => turnTo(target.current === "front" ? "back" : "front");
  const frameStyle = frame === "rail" ? styles9.tileRail : columns === 2 ? styles9.tileTwo : styles9.tileThree;
  const body = /* @__PURE__ */ jsxs7(Fragment3, { children: [
    /* @__PURE__ */ jsxs7(
      Pressable4,
      {
        onPressIn: (event) => {
          lift(1);
          report(event.nativeEvent.pageX, event.nativeEvent.pageY);
        },
        onPressOut: () => lift(0),
        onPress: add,
        disabled: disabled || flip && busy,
        accessibilityRole: "button",
        accessibilityLabel: [
          item.name,
          item.priceCents === null ? "no price" : money(item.priceCents),
          out ? "out of stock" : item.onHandUnits === null ? null : `${formatQty(item.onHandUnits)} on hand`,
          selected ? `${count} in basket` : null
        ].filter(Boolean).join(", "),
        children: [
          /* @__PURE__ */ jsx9(View9, { style: poster ? void 0 : styles9.wellPad, children: /* @__PURE__ */ jsxs7(View9, { style: [poster ? styles9.poster : styles9.well, { backgroundColor: tint(accent, look.dim ? 0.08 : 0.12) }], children: [
            photo && !photoFailed ? /* @__PURE__ */ jsx9(
              Image2,
              {
                source: { uri: photo },
                style: [styles9.image, look.dim && styles9.imageOut],
                resizeMode: "cover",
                onError: () => setPhotoFailed(true)
              }
            ) : /* @__PURE__ */ jsx9(MartText, { variant: poster ? "title" : "label", color: tint(MART.ink, look.dim ? 0.28 : 0.5), style: styles9.mark, children: initialsOf(item.name) }),
            selected ? /* @__PURE__ */ jsx9(View9, { style: styles9.check, accessibilityElementsHidden: true, children: /* @__PURE__ */ jsx9(Ionicons4, { name: "checkmark", size: 12, color: onFill(MART.fallbackPrimary).primary }) }) : null
          ] }) }),
          /* @__PURE__ */ jsxs7(View9, { style: styles9.info, children: [
            /* @__PURE__ */ jsx9(MartText, { variant: "heading", ...nameLines > 0 ? { numberOfLines: nameLines } : {}, style: [styles9.name, poster && styles9.namePoster, frame === "rail" && styles9.nameRail], children: item.name }),
            item.priceCents === null ? /* @__PURE__ */ jsx9(MartText, { variant: "price", color: MART.inkQuiet, style: styles9.price, children: "No price" }) : /* @__PURE__ */ jsx9(Money, { cents: item.priceCents, color: MART.ink, style: styles9.price }),
            look.onFront ? /* @__PURE__ */ jsx9(MartText, { variant: "meta", color: MART.danger, style: styles9.stockOut, children: "Out of stock" }) : item.weighed && item.onHandUnits === null ? /* @__PURE__ */ jsx9(MartText, { variant: "meta", color: MART.inkQuiet, style: styles9.stock, children: "by weight" }) : /* @__PURE__ */ jsx9(View9, { style: styles9.stockSpacer })
          ] })
        ]
      }
    ),
    /* @__PURE__ */ jsxs7(View9, { style: [styles9.stepper, selected && styles9.stepperOn], children: [
      /* @__PURE__ */ jsx9(
        Pressable4,
        {
          onPress: onRemove,
          disabled: disabled || !selected || !onRemove,
          hitSlop: 4,
          accessibilityRole: "button",
          accessibilityLabel: selected ? `One fewer ${item.name}` : void 0,
          style: ({ pressed }) => [styles9.stepHit, (!selected || !onRemove) && styles9.stepDim, pressed && styles9.stepPressed],
          children: /* @__PURE__ */ jsx9(Ionicons4, { name: "remove", size: 16, color: selected ? MART.ink : MART.inkQuiet })
        }
      ),
      /* @__PURE__ */ jsx9(MartText, { variant: "heading", color: MART.ink, style: styles9.stepCount, children: count }),
      /* @__PURE__ */ jsx9(
        Pressable4,
        {
          onPress: add,
          disabled,
          hitSlop: 4,
          accessibilityRole: "button",
          accessibilityLabel: `Add ${item.name}`,
          style: ({ pressed }) => [styles9.stepPlus, pressed && styles9.stepPressed],
          children: /* @__PURE__ */ jsx9(Ionicons4, { name: "add", size: 16, color: onFill(MART.fallbackPrimary).primary })
        }
      )
    ] })
  ] });
  if (!flip) {
    return /* @__PURE__ */ jsx9(
      Animated3.View,
      {
        onLayout: (event) => {
          const { width, height } = event.nativeEvent.layout;
          size.current = { w: width, h: height };
        },
        style: [
          styles9.tile,
          frameStyle,
          selected && styles9.tileSelected,
          disabled && styles9.off,
          { transform: [{ scale: pressScale }] }
        ],
        children: body
      }
    );
  }
  const frontHidden = shown !== "front";
  const backHidden = shown !== "back";
  const on = onFill(MART.fallbackPrimary);
  return /* @__PURE__ */ jsxs7(
    Animated3.View,
    {
      onLayout: (event) => {
        const { width, height } = event.nativeEvent.layout;
        size.current = { w: width, h: height };
      },
      style: [
        styles9.stage,
        frameStyle,
        disabled && styles9.off,
        busy && styles9.above,
        { transform: motion.scale }
      ],
      children: [
        /* @__PURE__ */ jsx9(Animated3.View, { pointerEvents: "none", style: [styles9.ground, motion.ground] }),
        /* @__PURE__ */ jsx9(Animated3.View, { pointerEvents: "none", style: [styles9.plate, motion.plate] }),
        /* @__PURE__ */ jsxs7(
          Animated3.View,
          {
            collapsable: false,
            pointerEvents: frontHidden ? "none" : "auto",
            accessibilityElementsHidden: frontHidden,
            importantForAccessibility: frontHidden ? "no-hide-descendants" : "auto",
            style: [styles9.face, styles9.faceFront, selected && styles9.tileSelected, motion.front],
            children: [
              body,
              /* @__PURE__ */ jsx9(
                Pressable4,
                {
                  onPress: toggle,
                  disabled,
                  hitSlop: 8,
                  accessibilityRole: "button",
                  accessibilityLabel: `Details for ${item.name}`,
                  accessibilityHint: "Turns the card over. Does not change the sale.",
                  style: ({ pressed }) => [styles9.turnHit, pressed && styles9.turnPressed],
                  children: /* @__PURE__ */ jsx9(View9, { style: styles9.turn, children: /* @__PURE__ */ jsx9(Ionicons4, { name: "information-circle-outline", size: 16, color: MART.ink }) })
                }
              )
            ]
          }
        ),
        /* @__PURE__ */ jsx9(
          Animated3.View,
          {
            collapsable: false,
            pointerEvents: backHidden ? "none" : "auto",
            accessibilityElementsHidden: backHidden,
            importantForAccessibility: backHidden ? "no-hide-descendants" : "auto",
            style: [styles9.face, styles9.faceBack, { borderColor: selected ? on.primary : on.hairline }, motion.back],
            children: /* @__PURE__ */ jsx9(
              TileBack,
              {
                item,
                disabled,
                dense: frame === "rail",
                stamp: frame !== "rail",
                photo: photo && !photoFailed ? photo : null,
                onAdd: add,
                ...onRemove ? { onRemove } : {},
                onTurn: () => turnTo("front")
              }
            )
          }
        )
      ]
    }
  );
}
function WaveBackdrop({ hairline, wash }) {
  return /* @__PURE__ */ jsxs7(View9, { pointerEvents: "none", style: styles9.waveLayer, children: [
    /* @__PURE__ */ jsx9(View9, { style: [styles9.waveBlob, { backgroundColor: wash }] }),
    /* @__PURE__ */ jsx9(View9, { style: [styles9.waveArc, styles9.waveArcA, { borderColor: hairline }] }),
    /* @__PURE__ */ jsx9(View9, { style: [styles9.waveArc, styles9.waveArcB, { borderColor: hairline }] }),
    /* @__PURE__ */ jsx9(View9, { style: [styles9.waveArc, styles9.waveArcC, { borderColor: hairline }] })
  ] });
}
function WaveRule({ color }) {
  const count = 11;
  return /* @__PURE__ */ jsx9(View9, { pointerEvents: "none", style: styles9.waveRule, children: Array.from({ length: count }, (_, index) => {
    const t = index / (count - 1);
    return /* @__PURE__ */ jsx9(
      View9,
      {
        style: [
          styles9.waveSeg,
          {
            backgroundColor: color,
            transform: [
              { translateY: Math.sin(t * Math.PI * 2) * 2 },
              { rotate: `${Math.cos(t * Math.PI * 2) * 16}deg` }
            ]
          }
        ]
      },
      index
    );
  }) });
}
function TicketCurve({ width }) {
  const sag = Math.min(18, Math.max(7, width * 0.08));
  const radius = width * width / (8 * sag) + sag / 2;
  return /* @__PURE__ */ jsx9(View9, { pointerEvents: "none", style: [styles9.ticketCurveWrap, { top: -sag, height: sag * 2 }], children: /* @__PURE__ */ jsx9(
    View9,
    {
      style: [
        styles9.ticketCurve,
        {
          width: radius * 2,
          height: radius * 2,
          borderRadius: radius,
          left: width / 2 - radius
        }
      ]
    }
  ) });
}
function TileBack({
  item,
  onTurn,
  onAdd,
  onRemove,
  disabled,
  dense,
  stamp,
  photo
}) {
  const on = onFill(MART.fallbackPrimary);
  const [size, setSize] = useState4({ width: 0, height: 0 });
  const width = size.width;
  const facts = shelfFacts(item);
  const manner = mannerOf(item);
  const stock = item.onHandUnits;
  const out = stock !== null && stock <= 0;
  const count = item.inBasket ?? 0;
  const selected = count > 0;
  const offerH = 30 + (stock !== null ? 24 : 0) + (manner ? 16 : 0);
  const stepH = 46;
  const fullCodeLines = (item.sku?.trim() ? 1 : 0) + (item.barcode?.trim() ? 1 : 0);
  const fullCodesH = fullCodeLines === 0 ? 0 : 12 + fullCodeLines * 18;
  const compact = size.height > 0 && size.height - (fullCodesH + offerH + stepH) < BACK_HEAD_MIN;
  const sku = compact ? null : item.sku?.trim() || null;
  const barcode = compact ? null : item.barcode?.trim() || null;
  const codesH = compact ? 0 : fullCodesH;
  const foot = codesH + offerH + stepH;
  const footerH = codesH + stepH + 10;
  return /* @__PURE__ */ jsxs7(
    View9,
    {
      style: [styles9.backFill, { backgroundColor: MART.fallbackPrimary }],
      onLayout: (event) => {
        const { width: w, height: h } = event.nativeEvent.layout;
        setSize((was) => was.width === w && was.height === h ? was : { width: w, height: h });
      },
      children: [
        /* @__PURE__ */ jsx9(WaveBackdrop, { hairline: on.hairline, wash: on.wash }),
        /* @__PURE__ */ jsx9(View9, { pointerEvents: "none", style: [styles9.ticketFoot, { height: footerH }], children: width > 0 ? /* @__PURE__ */ jsx9(TicketCurve, { width }) : null }),
        /* @__PURE__ */ jsx9(
          ScrollView,
          {
            style: [styles9.backScrollView, { bottom: foot }],
            contentContainerStyle: styles9.backBody,
            showsVerticalScrollIndicator: false,
            bounces: false,
            nestedScrollEnabled: true,
            children: /* @__PURE__ */ jsxs7(
              Pressable4,
              {
                onPress: onTurn,
                disabled,
                accessibilityRole: "button",
                accessibilityLabel: [
                  item.name,
                  item.priceCents === null ? "no price" : money(item.priceCents),
                  ...facts.map((fact) => `${fact.label}: ${fact.value}`),
                  manner,
                  "Turn back"
                ].filter(Boolean).join(". "),
                children: [
                  /* @__PURE__ */ jsxs7(View9, { style: styles9.backTop, children: [
                    /* @__PURE__ */ jsx9(View9, { style: [styles9.turn, styles9.turnOnBrand, { backgroundColor: on.wash, borderColor: on.hairline }], children: /* @__PURE__ */ jsx9(Ionicons4, { name: "close", size: 16, color: on.primary }) }),
                    /* @__PURE__ */ jsx9(View9, { style: { flex: 1 } }),
                    stamp && !compact ? /* @__PURE__ */ jsx9(View9, { style: [styles9.stamp, { borderColor: on.hairline, backgroundColor: on.wash }], children: photo ? /* @__PURE__ */ jsx9(Image2, { source: { uri: photo }, style: styles9.image, resizeMode: "cover" }) : /* @__PURE__ */ jsx9(MartText, { variant: "label", color: on.primary, children: initialsOf(item.name) }) }) : null
                  ] }),
                  /* @__PURE__ */ jsx9(MartText, { variant: "heading", color: on.primary, style: [styles9.backName, (dense || compact) && styles9.backNameDense], children: item.name }),
                  /* @__PURE__ */ jsx9(WaveRule, { color: on.hairline })
                ]
              }
            )
          }
        ),
        /* @__PURE__ */ jsxs7(Pressable4, { onPress: onTurn, disabled, style: [styles9.backOffer, { bottom: codesH + stepH }], children: [
          item.priceCents === null ? /* @__PURE__ */ jsx9(MartText, { variant: "price", color: on.secondary, numberOfLines: 1, adjustsFontSizeToFit: true, minimumFontScale: 0.6, style: styles9.backPrice, children: "No price" }) : /* @__PURE__ */ jsx9(
            Money,
            {
              cents: item.priceCents,
              variant: "price",
              color: on.primary,
              numberOfLines: 1,
              adjustsFontSizeToFit: true,
              minimumFontScale: 0.6,
              style: styles9.backPrice
            }
          ),
          manner ? /* @__PURE__ */ jsx9(MartText, { variant: "meta", color: on.secondary, numberOfLines: 1, children: manner }) : null,
          stock !== null ? /* @__PURE__ */ jsxs7(
            View9,
            {
              style: [
                styles9.stockChip,
                out ? styles9.stockChipOut : { backgroundColor: on.wash, borderColor: on.hairline }
              ],
              children: [
                /* @__PURE__ */ jsx9(
                  Ionicons4,
                  {
                    name: out ? "alert-circle" : "checkmark-circle",
                    size: 10,
                    color: out ? MART.danger : on.primary
                  }
                ),
                /* @__PURE__ */ jsx9(
                  MartText,
                  {
                    variant: "meta",
                    color: out ? MART.danger : on.primary,
                    numberOfLines: 1,
                    adjustsFontSizeToFit: true,
                    minimumFontScale: 0.7,
                    style: styles9.stockChipText,
                    children: out ? "Out of stock" : `${formatQty(stock)} on hand`
                  }
                )
              ]
            }
          ) : null
        ] }),
        sku || barcode ? /* @__PURE__ */ jsxs7(
          Pressable4,
          {
            onPress: onTurn,
            disabled,
            accessibilityRole: "button",
            accessibilityLabel: "Turn back",
            style: [styles9.record, { bottom: stepH }],
            children: [
              sku ? /* @__PURE__ */ jsx9(MartText, { variant: "label", color: MART.ink, numberOfLines: 1, adjustsFontSizeToFit: true, minimumFontScale: 0.55, style: styles9.codeLine, children: `SKU ${sku}` }) : null,
              barcode ? /* @__PURE__ */ jsx9(MartText, { variant: "label", color: MART.inkMuted, numberOfLines: 1, adjustsFontSizeToFit: true, minimumFontScale: 0.5, style: styles9.codeLine, children: barcode }) : null
            ]
          }
        ) : null,
        /* @__PURE__ */ jsxs7(View9, { style: [styles9.stepper, styles9.backStepper, selected && styles9.backStepperOn, { bottom: SPACE.sm }], children: [
          /* @__PURE__ */ jsx9(
            Pressable4,
            {
              onPress: onRemove,
              disabled: disabled || !selected || !onRemove,
              hitSlop: 4,
              accessibilityRole: "button",
              accessibilityLabel: selected ? `One fewer ${item.name}` : void 0,
              style: ({ pressed }) => [styles9.stepHit, (!selected || !onRemove) && styles9.stepDim, pressed && styles9.stepPressed],
              children: /* @__PURE__ */ jsx9(Ionicons4, { name: "remove", size: 16, color: selected && onRemove ? MART.ink : MART.inkQuiet })
            }
          ),
          /* @__PURE__ */ jsx9(MartText, { variant: "heading", color: MART.ink, style: styles9.stepCount, children: count }),
          /* @__PURE__ */ jsx9(
            Pressable4,
            {
              onPress: onAdd,
              disabled,
              hitSlop: 4,
              accessibilityRole: "button",
              accessibilityLabel: `Add ${item.name}`,
              style: ({ pressed }) => [styles9.stepPlus, { backgroundColor: MART.fallbackPrimary }, pressed && styles9.stepPressed],
              children: /* @__PURE__ */ jsx9(Ionicons4, { name: "add", size: 16, color: onFill(MART.fallbackPrimary).primary })
            }
          )
        ] })
      ]
    }
  );
}
var EASE_TURN = Easing3.bezier(0.77, 0, 0.175, 1);
var FLIP_MS = 280;
var PERSPECTIVE = 1100;
function flipMotion(spin, pressScale) {
  const yaw = (from, to) => spin.interpolate({ inputRange: [0, 1], outputRange: [from, to] });
  const lift = spin.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.045, 1] });
  return {
    scale: [{ scale: Animated3.multiply(lift, pressScale) }],
    plate: { opacity: spin.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 0, 1] }) },
    ground: {
      opacity: spin.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 1, 0] }),
      transform: [{ scaleX: spin.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.82, 1, 0.82] }) }]
    },
    front: {
      opacity: spin.interpolate({ inputRange: [0, 0.47, 0.5, 1], outputRange: [1, 1, 0, 0] }),
      transform: [{ perspective: PERSPECTIVE }, { rotateY: yaw("0deg", "180deg") }]
    },
    back: {
      opacity: spin.interpolate({ inputRange: [0, 0.5, 0.53, 1], outputRange: [0, 0, 1, 1] }),
      transform: [{ perspective: PERSPECTIVE }, { rotateY: yaw("180deg", "360deg") }]
    }
  };
}
var styles9 = brandSheet3(() => StyleSheet11.create({
  // The selling face, and the only face when turning is off. Width constraints live on the stage when turning is on.
  tile: {
    flex: 1,
    borderRadius: RADIUS.md,
    backgroundColor: MART.paperElevated,
    overflow: "hidden",
    paddingBottom: SPACE.xs,
    borderWidth: 1.5,
    borderColor: "transparent",
    ...SHADOW.card
  },
  // Transparent so the card can swing past its own rectangle. The resting shadow sits on `plate`, which fades out
  // while the card is edge-on, and `ground` is the contact shadow that appears in its place.
  stage: { flex: 1 },
  plate: {
    ...StyleSheet11.absoluteFillObject,
    borderRadius: RADIUS.md,
    backgroundColor: MART.paperElevated,
    ...SHADOW.card
  },
  ground: {
    position: "absolute",
    left: 12,
    right: 12,
    bottom: -7,
    height: 12,
    borderRadius: RADIUS.pill,
    backgroundColor: tint(MART.shadowTint, 0.34)
  },
  above: { zIndex: 8 },
  face: { backfaceVisibility: "hidden" },
  faceFront: {
    flex: 1,
    borderRadius: RADIUS.md,
    backgroundColor: MART.paperElevated,
    overflow: "hidden",
    paddingBottom: SPACE.xs,
    borderWidth: 1.5,
    borderColor: "transparent"
  },
  faceBack: {
    ...StyleSheet11.absoluteFillObject,
    borderRadius: RADIUS.md,
    overflow: "hidden",
    borderWidth: 1.5,
    borderColor: "transparent"
  },
  tileTwo: { maxWidth: "48.5%" },
  tileThree: { maxWidth: "31.5%" },
  tileRail: { width: "100%", maxWidth: "100%", flexGrow: 0 },
  tileSelected: {
    borderColor: MART.fallbackPrimary
  },
  backFill: { ...StyleSheet11.absoluteFillObject, backgroundColor: MART.fallbackPrimary, overflow: "hidden" },
  // The tide: a soft blob and three offset rings, clipped by the card, behind everything.
  waveLayer: { ...StyleSheet11.absoluteFillObject, overflow: "hidden" },
  waveBlob: {
    position: "absolute",
    left: -56,
    top: 64,
    width: 118,
    height: 76,
    borderRadius: RADIUS.pill,
    opacity: 0.32,
    transform: [{ rotate: "-16deg" }]
  },
  waveArc: {
    position: "absolute",
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    opacity: 0.6,
    transform: [{ rotate: "-18deg" }]
  },
  waveArcA: { right: -150, top: 30, width: 244, height: 164, borderRadius: 122 },
  waveArcB: { right: -122, top: 44, width: 232, height: 152, borderRadius: 116 },
  waveArcC: { right: -94, top: 58, width: 220, height: 140, borderRadius: 110 },
  waveRule: { flexDirection: "row", alignItems: "center", width: 52, height: 10, marginTop: 4, marginLeft: 1 },
  waveSeg: { width: 5.2, height: 1.8, borderRadius: 1, marginLeft: -0.5 },
  // The paper stub under the green head. Its top edge is a run of overlapping circles, so the border is a wave.
  ticketFoot: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: MART.paperElevated
  },
  ticketCurveWrap: { position: "absolute", left: 0, right: 0, overflow: "visible" },
  ticketCurve: { position: "absolute", top: 0, backgroundColor: MART.paperElevated },
  // Bounds the name so a long one scrolls, and the code plate and the + stay inside the card.
  backScrollView: { position: "absolute", top: 0, left: 0, right: 0 },
  backBody: {
    paddingHorizontal: SPACE.sm,
    paddingTop: SPACE.sm,
    paddingBottom: SPACE.xs
  },
  backStepper: {
    position: "absolute",
    left: SPACE.sm,
    right: SPACE.sm,
    marginTop: 0,
    marginBottom: 0,
    borderWidth: StyleSheet11.hairlineWidth,
    borderColor: MART.border,
    backgroundColor: MART.paperSunken
  },
  backStepperOn: { borderColor: MART.fallbackPrimary, backgroundColor: tint(MART.fallbackPrimary, 0.1) },
  backTop: { flexDirection: "row", alignItems: "flex-start", gap: SPACE.xs },
  backName: { marginTop: SPACE.xs, fontSize: 14, lineHeight: 18, letterSpacing: -0.2 },
  backNameDense: { fontSize: 12, lineHeight: 15 },
  backOffer: { position: "absolute", left: 0, right: 0, paddingHorizontal: SPACE.sm, gap: 3 },
  backPrice: { fontSize: 21, lineHeight: 25, letterSpacing: -0.6 },
  stockChip: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    maxWidth: "100%",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.pill,
    borderWidth: StyleSheet11.hairlineWidth
  },
  stockChipOut: { backgroundColor: MART.dangerSurface, borderColor: tint(MART.danger, 0.3) },
  stockChipText: { fontSize: 9.5, lineHeight: 12, flexShrink: 1 },
  // The codes sit on the paper stub itself: the wave above is the edge, so no second box is needed.
  record: {
    position: "absolute",
    left: SPACE.sm,
    right: SPACE.sm,
    paddingHorizontal: SPACE.sm,
    paddingTop: 8,
    paddingBottom: 4,
    gap: 0
  },
  codeLine: {
    width: "100%",
    fontFamily: FONT.semibold,
    fontWeight: WEIGHT.semibold,
    fontSize: 11,
    lineHeight: 16,
    letterSpacing: 0.1,
    fontVariant: ["tabular-nums"]
  },
  stamp: {
    width: 28,
    height: 28,
    borderRadius: RADIUS.pill,
    borderWidth: StyleSheet11.hairlineWidth,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center"
  },
  turnHit: { position: "absolute", top: 8, left: 8, zIndex: 3 },
  turn: {
    width: 28,
    height: 28,
    borderRadius: RADIUS.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: MART.paperElevated,
    borderWidth: StyleSheet11.hairlineWidth,
    borderColor: MART.borderStrong,
    ...SHADOW.card
  },
  turnOnBrand: { ...SHADOW.card, shadowOpacity: 0, elevation: 0 },
  turnPressed: { opacity: 0.72 },
  off: { opacity: 0.5 },
  wellPad: { paddingHorizontal: SPACE.xs, paddingTop: SPACE.xs },
  well: {
    width: "100%",
    height: 52,
    borderRadius: RADIUS.sm,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden"
  },
  // The product is the card: a square photo, edge to edge, with the name underneath.
  poster: {
    width: "100%",
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden"
  },
  image: { ...StyleSheet11.absoluteFillObject },
  imageOut: { opacity: 0.45 },
  mark: { fontFamily: FONT.semibold, fontWeight: WEIGHT.semibold, letterSpacing: -0.3 },
  check: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: RADIUS.pill,
    backgroundColor: MART.fallbackPrimary,
    alignItems: "center",
    justifyContent: "center"
  },
  info: { paddingHorizontal: SPACE.sm, paddingTop: SPACE.xs, paddingBottom: 2, gap: 1 },
  name: {
    fontFamily: FONT.regular,
    fontWeight: WEIGHT.regular,
    fontSize: 13,
    lineHeight: 17,
    letterSpacing: -0.15
  },
  namePoster: { fontSize: 15, lineHeight: 19 },
  // In a rail every card keeps room for two lines of name, so a short name and a long one end at the same height.
  nameRail: { minHeight: 38 },
  price: {
    fontFamily: FONT.semibold,
    fontWeight: WEIGHT.semibold,
    fontSize: 14,
    lineHeight: 18,
    letterSpacing: -0.2
  },
  stock: { fontSize: 11, lineHeight: 14 },
  stockOut: { fontFamily: FONT.medium, fontWeight: WEIGHT.medium, fontSize: 11, lineHeight: 14 },
  stockSpacer: { height: 14 },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "stretch",
    marginHorizontal: SPACE.xs,
    marginTop: SPACE.xs,
    minHeight: 34,
    paddingLeft: 2,
    paddingRight: 2,
    borderRadius: RADIUS.pill,
    backgroundColor: MART.paperSunken
  },
  stepperOn: {
    backgroundColor: tint(MART.fallbackPrimary, 0.12)
  },
  stepHit: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center"
  },
  stepDim: { opacity: 0.35 },
  stepPressed: { opacity: 0.7 },
  stepCount: {
    flex: 1,
    textAlign: "center",
    fontFamily: FONT.semibold,
    fontWeight: WEIGHT.semibold,
    fontSize: 14,
    fontVariant: ["tabular-nums"]
  },
  stepPlus: {
    width: 28,
    height: 28,
    borderRadius: RADIUS.pill,
    backgroundColor: MART.fallbackPrimary,
    alignItems: "center",
    justifyContent: "center"
  }
}));

// src/store/auth-store.ts
import { create } from "zustand";
var useAuthStore = create((set) => ({
  tenant: null,
  branchId: null,
  branchName: null,
  email: null,
  isAuthenticated: false,
  setTenant: (tenant) => set({ tenant }),
  setBranch: (branch) => set({ branchId: branch?.id ?? null, branchName: branch?.name ?? null }),
  setEmail: (email) => set({ email }),
  setAuthenticated: (isAuthenticated) => set({ isAuthenticated }),
  reset: () => set({
    tenant: null,
    branchId: null,
    branchName: null,
    email: null,
    isAuthenticated: false
  })
}));

// src/hooks/useStaffBoot.ts
import { useCallback as useCallback2, useEffect as useEffect3, useState as useState5 } from "react";
import { Linking } from "react-native";
import {
  bootstrapTenant,
  getEmbeddedTenantSlug,
  isStaffDeepLinkIntent,
  resolveTenantFromDeepLink,
  StoreSwitchBlockedError,
  useTenantDeepLink
} from "@kiosk/core";

// src/lib/store-switch.ts
import { Alert } from "react-native";
import { getUnsentSummary, switchStore } from "@kiosk/core";
function describeUnsent(unsent) {
  const sales = `${unsent.total} unsent ${unsent.total === 1 ? "sale" : "sales"}`;
  const stuck = unsent.needsAttention;
  return stuck > 0 ? `${sales} (${stuck} ${stuck === 1 ? "needs" : "need"} attention)` : sales;
}
function confirmLeavingUnsent(unsent, storeName) {
  const name = storeName?.trim() || void 0;
  return new Promise((resolve) => {
    Alert.alert(
      "Sales not sent yet",
      `${name ?? "This store"} has ${describeUnsent(unsent)}. They stay on this phone and are sent the next time you sign in to ${name ?? "it"}. Switch anyway?`,
      [
        { text: "Cancel", style: "cancel", onPress: () => resolve(false) },
        { text: "Switch anyway", onPress: () => resolve(true) }
      ],
      { cancelable: true, onDismiss: () => resolve(false) }
    );
  });
}
function confirmSigningOutWithUnsent(unsent, storeName) {
  const name = storeName?.trim() || void 0;
  return new Promise((resolve) => {
    Alert.alert(
      "Sales not sent yet",
      `${name ?? "This store"} has ${describeUnsent(unsent)}. Whoever signs in next on this phone sends them, under their own name and shift. Sign out anyway?`,
      [
        { text: "Stay signed in", style: "cancel", onPress: () => resolve(false) },
        { text: "Sign out anyway", onPress: () => resolve(true) }
      ],
      { cancelable: true, onDismiss: () => resolve(false) }
    );
  });
}
async function confirmSignOut(storeName) {
  const unsent = await getUnsentSummary();
  if (unsent.total === 0) {
    return true;
  }
  return confirmSigningOutWithUnsent(unsent, storeName);
}
async function leaveStore(storeName) {
  const first = await switchStore(null);
  if (first.kind === "switched") {
    return true;
  }
  if (!await confirmLeavingUnsent(first.unsent, storeName)) {
    return false;
  }
  return (await switchStore(null, { keepUnsent: true })).kind === "switched";
}

// src/hooks/useStaffBoot.ts
async function tryResolveStaffDeepLink(url, baseURL, keepUnsent = false) {
  if (!url?.trim()) {
    return null;
  }
  const result = await resolveTenantFromDeepLink(url, baseURL, { audience: "staff", keepUnsent });
  if (!result || !isStaffDeepLinkIntent(result.intent)) {
    return null;
  }
  return result.tenant;
}
function useStaffBoot(baseURL, setTenant, mayFollowLink) {
  const [phase, setPhase] = useState5("loading");
  const [bootError, setBootError] = useState5(null);
  const applyDeepLinkTenant = useCallback2(
    (tenant) => {
      if (useAuthStore.getState().tenant?.slug !== tenant.slug) {
        useAuthStore.getState().reset();
      }
      setTenant(tenant);
      setBootError(null);
      setPhase("branch");
    },
    [setTenant]
  );
  const runBootstrap = useCallback2(async () => {
    setPhase("loading");
    setBootError(null);
    try {
      const initialUrl = await Linking.getInitialURL();
      let fromDeepLink = null;
      try {
        fromDeepLink = await tryResolveStaffDeepLink(initialUrl, baseURL);
      } catch (error) {
        if (!(error instanceof StoreSwitchBlockedError)) {
          throw error;
        }
      }
      if (fromDeepLink) {
        applyDeepLinkTenant(fromDeepLink);
        return;
      }
      const tenant = await bootstrapTenant(baseURL);
      if (tenant) {
        setTenant(tenant);
        setPhase("branch");
        return;
      }
      if (getEmbeddedTenantSlug()) {
        setBootError("Could not connect to your store. Check your network and try again.");
        setPhase("error");
        return;
      }
      setPhase("tenant");
    } catch (error) {
      if (getEmbeddedTenantSlug()) {
        setBootError(error instanceof Error ? error.message : "Could not load your store");
        setPhase("error");
      } else {
        setPhase("tenant");
      }
    }
  }, [applyDeepLinkTenant, baseURL, setTenant]);
  useEffect3(() => {
    void runBootstrap();
  }, [runBootstrap]);
  useTenantDeepLink(async (url) => {
    if (mayFollowLink && !mayFollowLink(url)) {
      return;
    }
    try {
      const tenant = await tryResolveStaffDeepLink(url, baseURL);
      if (!tenant) {
        return;
      }
      applyDeepLinkTenant(tenant);
    } catch (error) {
      if (error instanceof StoreSwitchBlockedError && await confirmLeavingUnsent(error.unsent)) {
        try {
          const tenant = await tryResolveStaffDeepLink(url, baseURL, true);
          if (tenant) {
            applyDeepLinkTenant(tenant);
          }
        } catch {
        }
      }
    }
  });
  return { phase, setPhase, bootError, retry: runBootstrap };
}

// src/hooks/useStaffAuthNavigation.ts
import { useCallback as useCallback3 } from "react";
import { getEmbeddedTenantSlug as getEmbeddedTenantSlug2 } from "@kiosk/core";
function useStaffAuthNavigation(setPhase, onLeaveStore) {
  const { reset, setBranch, tenant } = useAuthStore();
  const canChangeStore = !getEmbeddedTenantSlug2();
  const goToTenant = useCallback3(async () => {
    if (!canChangeStore) {
      return;
    }
    if (!await leaveStore(tenant?.displayName)) {
      return;
    }
    reset();
    onLeaveStore?.();
    setPhase("tenant");
  }, [canChangeStore, onLeaveStore, reset, setPhase, tenant?.displayName]);
  const goToBranch = useCallback3(() => {
    setBranch(null);
    setPhase("branch");
  }, [setBranch, setPhase]);
  return { canChangeStore, goToTenant, goToBranch };
}

// src/hooks/useKept.ts
import { useCallback as useCallback4, useEffect as useEffect4, useState as useState6, useSyncExternalStore } from "react";
function useKept(keeper) {
  const value = useSyncExternalStore(keeper.subscribe, keeper.get, keeper.get);
  const [state, setState] = useState6(keeper.isLoaded() ? "ready" : "loading");
  const [attempt, setAttempt] = useState6(0);
  useEffect4(() => {
    if (keeper.isLoaded()) {
      setState("ready");
      return void 0;
    }
    let live = true;
    setState("loading");
    keeper.load(Date.now()).then(
      () => {
        if (live) setState("ready");
      },
      () => {
        if (live) setState("failed");
      }
    );
    return () => {
      live = false;
    };
  }, [keeper, attempt]);
  const retry = useCallback4(() => setAttempt((n) => n + 1), []);
  return { value, ready: state === "ready", failed: state === "failed", retry };
}

// src/hooks/useFlushLoop.ts
import { useEffect as useEffect5, useRef as useRef4 } from "react";
import { AppState } from "react-native";
function useFlushLoop(flush, options = {}) {
  const { everyMs = 3e4, enabled = true } = options;
  const latest = useRef4(flush);
  latest.current = flush;
  useEffect5(() => {
    if (!enabled) return void 0;
    const run = () => {
      latest.current().catch(() => void 0);
    };
    run();
    const timer = setInterval(run, everyMs);
    const subscription = AppState.addEventListener("change", (next) => {
      if (next === "active") run();
    });
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, [everyMs, enabled]);
}

// src/hooks/useItemSearch.ts
import { useCallback as useCallback5, useEffect as useEffect6, useRef as useRef5, useState as useState7 } from "react";
import { ITEM_PAGE_SIZE, itemsPath, readItemsPage, searchTerms } from "@kiosk/core";
var TYPING_PAUSE_MS = 350;
function oneOfEach(items) {
  const seen = /* @__PURE__ */ new Set();
  return items.filter((item) => seen.has(item.id) ? false : (seen.add(item.id), true));
}
function useItemSearch(api, branchId, options = {}) {
  const { lowStock, zeroStock, categoryId, itemTypeId, idle } = options;
  const [query, setQuery] = useState7("");
  const [items, setItems] = useState7([]);
  const [loading, setLoading] = useState7(false);
  const [failed, setFailed] = useState7(null);
  const [total, setTotal] = useState7(null);
  const [more, setMore] = useState7(false);
  const [version, setVersion] = useState7(0);
  const sequence = useRef5(0);
  const page = useRef5(0);
  const run = useCallback5(
    async (wanted, append) => {
      const mine = ++sequence.current;
      setLoading(true);
      try {
        const terms = searchTerms(query);
        const path = itemsPath({
          branchId,
          ...terms ?? {},
          ...categoryId ? { categoryId } : {},
          ...itemTypeId ? { itemTypeId } : {},
          ...lowStock ? { lowStock } : {},
          ...zeroStock ? { zeroStock } : {},
          page: wanted
        });
        const raw = await api.get(path);
        if (mine !== sequence.current) return;
        const result = readItemsPage(raw, { page: wanted, size: ITEM_PAGE_SIZE });
        if (!result) {
          setFailed("unreadable");
          return;
        }
        page.current = wanted;
        setItems((before) => {
          if (!append) return oneOfEach(result.items);
          const known = new Set(before.map((item) => item.id));
          return [...before, ...result.items.filter((item) => !known.has(item.id))];
        });
        setMore(result.more);
        setTotal(result.total);
        setFailed(null);
      } catch {
        if (mine === sequence.current) setFailed("network");
      } finally {
        if (mine === sequence.current) setLoading(false);
      }
    },
    [api, branchId, query, lowStock, zeroStock, categoryId, itemTypeId]
  );
  useEffect6(() => {
    if (idle && searchTerms(query) === null) {
      sequence.current += 1;
      setItems([]);
      setMore(false);
      setTotal(null);
      setFailed(null);
      setLoading(false);
      return void 0;
    }
    const timer = setTimeout(() => void run(0, false), query ? TYPING_PAUSE_MS : 0);
    return () => clearTimeout(timer);
  }, [run, idle, query, version]);
  const loadMore = useCallback5(() => {
    if (more && !loading && failed === null) void run(page.current + 1, true);
  }, [more, loading, failed, run]);
  const reload = useCallback5(() => setVersion((n) => n + 1), []);
  const lookup = useCallback5(
    async (barcode) => {
      const terms = searchTerms(barcode);
      if (!terms) return null;
      try {
        const raw = await api.get(itemsPath({ branchId, ...terms, size: 5 }));
        return readItemsPage(raw, { page: 0, size: 5 })?.items ?? null;
      } catch {
        return null;
      }
    },
    [api, branchId]
  );
  return { query, setQuery, items, loading, failed, total, more, loadMore, reload, lookup };
}

// src/components/ItemPicker.tsx
import { useCallback as useCallback6, useEffect as useEffect7, useMemo as useMemo2, useRef as useRef6, useState as useState8 } from "react";

// src/lib/sellable-first.ts
function sellableFirst(items) {
  const ready = (item) => item.active !== false && item.sellable !== false && (item.onHandUnits === null || item.onHandUnits > 0);
  return [...items.filter(ready), ...items.filter((item) => !ready(item))];
}

// src/components/ItemPicker.tsx
import { ActivityIndicator as ActivityIndicator2, FlatList, Image as Image3, Modal as Modal2, Pressable as Pressable5, ScrollView as ScrollView2, StyleSheet as StyleSheet12, TextInput as TextInput2, View as View10, useWindowDimensions } from "react-native";
import { Ionicons as Ionicons5 } from "@expo/vector-icons";
import { formatQty as formatQty2, itemLabel } from "@kiosk/core";
import { Banner, Button, Chip, Text as Text2, brandSheet as brandSheet4 } from "@kiosk/ui";
import { jsx as jsx10, jsxs as jsxs8 } from "react/jsx-runtime";
var SAME_CODE_MS = 2500;
function shelfItem(item, inBasket) {
  const held = inBasket?.[item.id] ?? 0;
  return {
    name: itemLabel(item),
    priceCents: item.sellingCents,
    onHandUnits: item.onHandUnits,
    weighed: item.weighed,
    imageUrl: item.imageUrl,
    sku: item.sku,
    barcode: item.barcode,
    unitType: item.unitType,
    ...held > 0 ? { inBasket: held } : {}
  };
}
function ItemPicker({ api, branchId, onPick, onRemove, renderScanner, withFilters = false, initialFilter = "all", idle = false, continuous = false, scanNote = null, scanTone = "ok", placeholder = "Name, code or barcode", cards = false, columns = 3, nameLines = 2, featured, categories, categoryId, onCategory, itemTypeId, onPickRect, inBasket, flipCards = false, sellWhenOut = false, focusSignal = 0, showFilter = false, showAdd = false, accent }) {
  const [filter, setFilter] = useState8(initialFilter);
  const [scanning, setScanning] = useState8(false);
  const [message, setMessage] = useState8(null);
  const last = useRef6(null);
  const search = useItemSearch(api, branchId, {
    ...filter === "low" ? { lowStock: true } : {},
    ...filter === "out" ? { zeroStock: true } : {},
    ...categoryId ? { categoryId } : {},
    ...itemTypeId ? { itemTypeId } : {},
    idle
  });
  const { lookup, setQuery } = search;
  const input = useRef6(null);
  const featuredIds = useMemo2(() => new Set((featured ?? []).map((item) => item.id)), [featured]);
  const showFeatured = cards && !search.query && (featured?.length ?? 0) > 0;
  const rows = showFeatured ? search.items.filter((item) => !featuredIds.has(item.id)) : search.items;
  useEffect7(() => {
    if (focusSignal > 0) input.current?.focus();
  }, [focusSignal]);
  const onBarcode = useCallback6(
    async (value) => {
      const now = Date.now();
      if (last.current && last.current.code === value && now - last.current.at < SAME_CODE_MS) return;
      last.current = { code: value, at: now };
      if (!continuous) setScanning(false);
      const found = await lookup(value);
      if (found === null) setMessage("Could not look that code up. Check the signal and try again.");
      else if (found.length === 0) setMessage(`No item has the code ${value}.`);
      else if (found.length === 1 && found[0]) {
        setMessage(null);
        onPick(found[0]);
      } else {
        setMessage(null);
        setScanning(false);
        setQuery(value);
      }
    },
    [continuous, lookup, onPick, setQuery]
  );
  return /* @__PURE__ */ jsxs8(View10, { style: styles10.fill, children: [
    /* @__PURE__ */ jsxs8(View10, { style: styles10.searchRow, children: [
      /* @__PURE__ */ jsxs8(View10, { style: styles10.searchField, children: [
        /* @__PURE__ */ jsx10(Ionicons5, { name: "search", size: 17, color: MART.inkQuiet }),
        /* @__PURE__ */ jsx10(
          TextInput2,
          {
            ref: input,
            value: search.query,
            onChangeText: search.setQuery,
            placeholder,
            placeholderTextColor: MART.inkQuiet,
            autoCapitalize: "none",
            autoCorrect: false,
            returnKeyType: "search",
            style: styles10.searchInput,
            accessibilityLabel: placeholder
          }
        ),
        showFilter ? /* @__PURE__ */ jsx10(
          Pressable5,
          {
            onPress: () => setFilter(filter === "all" ? "low" : filter === "low" ? "out" : "all"),
            hitSlop: 8,
            accessibilityRole: "button",
            accessibilityLabel: filter === "all" ? "Filter: all items" : filter === "low" ? "Filter: low stock" : "Filter: out of stock",
            style: [styles10.filterDot, filter !== "all" && { backgroundColor: accent ?? MART.fallbackPrimary }],
            children: /* @__PURE__ */ jsx10(Ionicons5, { name: "options-outline", size: 15, color: filter === "all" ? MART.inkMuted : MART.paper })
          }
        ) : null,
        search.query ? /* @__PURE__ */ jsx10(Pressable5, { onPress: () => search.setQuery(""), hitSlop: 8, accessibilityLabel: "Clear search", children: /* @__PURE__ */ jsx10(Ionicons5, { name: "close-circle", size: 17, color: MART.inkQuiet }) }) : null
      ] }),
      renderScanner ? /* @__PURE__ */ jsx10(
        Pressable5,
        {
          onPress: () => setScanning(true),
          accessibilityRole: "button",
          accessibilityLabel: "Scan a barcode",
          style: ({ pressed }) => [styles10.scanBtn, pressed && styles10.scanPressed],
          children: /* @__PURE__ */ jsx10(Ionicons5, { name: "barcode-outline", size: 20, color: MART.paper })
        }
      ) : null
    ] }),
    categories && categories.length > 0 && onCategory ? /* @__PURE__ */ jsxs8(ScrollView2, { horizontal: true, showsHorizontalScrollIndicator: false, keyboardShouldPersistTaps: "handled", style: styles10.catRail, contentContainerStyle: styles10.cats, children: [
      /* @__PURE__ */ jsx10(
        Pressable5,
        {
          onPress: () => onCategory(null),
          accessibilityRole: "button",
          accessibilityState: { selected: !categoryId },
          style: [styles10.cat, !categoryId && styles10.catOn],
          children: /* @__PURE__ */ jsx10(MartText, { variant: "label", color: !categoryId ? onFill(MART.fallbackPrimary).primary : MART.inkMuted, children: "All" })
        }
      ),
      categories.map((category) => {
        const on = categoryId === category.id;
        return /* @__PURE__ */ jsx10(
          Pressable5,
          {
            onPress: () => onCategory(on ? null : category.id),
            accessibilityRole: "button",
            accessibilityState: { selected: on },
            style: [styles10.cat, on && styles10.catOn],
            children: /* @__PURE__ */ jsx10(MartText, { variant: "label", numberOfLines: 1, color: on ? onFill(MART.fallbackPrimary).primary : MART.inkMuted, children: category.name })
          },
          category.id
        );
      })
    ] }) : null,
    showAdd ? /* @__PURE__ */ jsx10(
      Pressable5,
      {
        onPress: () => renderScanner ? setScanning(true) : input.current?.focus(),
        accessibilityRole: "button",
        accessibilityLabel: "Add an item",
        style: ({ pressed }) => [styles10.fab, accent ? { backgroundColor: accent } : null, pressed && styles10.fabPressed],
        children: /* @__PURE__ */ jsx10(Ionicons5, { name: "add", size: 26, color: MART.paper })
      }
    ) : null,
    /* @__PURE__ */ jsx10(View10, { style: styles10.controls, children: withFilters ? /* @__PURE__ */ jsxs8(View10, { style: styles10.chips, children: [
      /* @__PURE__ */ jsx10(Chip, { label: "All", selected: filter === "all", onPress: () => setFilter("all") }),
      /* @__PURE__ */ jsx10(Chip, { label: "Low", selected: filter === "low", onPress: () => setFilter("low") }),
      /* @__PURE__ */ jsx10(Chip, { label: "Out", selected: filter === "out", onPress: () => setFilter("out") })
    ] }) : null }),
    message ? /* @__PURE__ */ jsx10(Banner, { tone: "warn", children: message }) : null,
    search.failed ? /* @__PURE__ */ jsxs8(Banner, { tone: "danger", children: [
      /* @__PURE__ */ jsx10(Text2, { variant: "caption", children: search.failed === "network" ? "Could not load items. Check the signal." : "The server sent something the app could not read." }),
      /* @__PURE__ */ jsx10(Button, { title: "Try again", variant: "secondary", onPress: search.reload, style: styles10.retry })
    ] }) : null,
    /* @__PURE__ */ jsx10(
      FlatList,
      {
        style: styles10.fill,
        data: rows,
        keyExtractor: (item, index) => `${item.id}:${index}`,
        keyboardShouldPersistTaps: "handled",
        onEndReachedThreshold: 0.4,
        onEndReached: search.loadMore,
        ...cards ? {
          numColumns: columns,
          columnWrapperStyle: styles10.gridRow,
          contentContainerStyle: styles10.grid
        } : {},
        ListHeaderComponent: showFeatured && featured ? /* @__PURE__ */ jsx10(
          BestSellers,
          {
            items: sellableFirst(featured),
            nameLines,
            inBasket,
            flip: flipCards,
            sellWhenOut,
            onPick,
            ...onRemove ? { onRemove } : {}
          }
        ) : null,
        renderItem: ({ item }) => cards ? /* @__PURE__ */ jsx10(
          ShelfTile,
          {
            item: shelfItem(item, inBasket),
            columns,
            nameLines,
            flip: flipCards,
            sellWhenOut,
            onPress: () => onPick(item),
            onAdd: () => onPick(item),
            ...onRemove ? { onRemove: () => onRemove(item) } : {},
            ...onPickRect ? { onPressRect: (rect) => onPickRect({ ...rect, name: itemLabel(item) }) } : {},
            disabled: !item.active || !item.sellable
          }
        ) : /* @__PURE__ */ jsx10(
          PickerRow,
          {
            item,
            disabled: !item.active || !item.sellable,
            onPress: () => onPick(item)
          }
        ),
        ListEmptyComponent: search.loading || search.failed || showFeatured ? null : /* @__PURE__ */ jsx10(Text2, { variant: "muted", style: styles10.empty, children: idle && !search.query ? "Type a name or scan a barcode." : "No items found." }),
        ListFooterComponent: search.loading ? /* @__PURE__ */ jsx10(ActivityIndicator2, { style: styles10.spinner, color: MART.fallbackPrimary }) : null
      },
      cards ? `cols-${columns}` : "rows"
    ),
    renderScanner ? /* @__PURE__ */ jsx10(Modal2, { visible: scanning, animationType: "slide", onRequestClose: () => setScanning(false), children: /* @__PURE__ */ jsxs8(View10, { style: styles10.fill, children: [
      renderScanner({ onBarcode: (value) => void onBarcode(value), onClose: () => setScanning(false) }),
      continuous && (scanNote || message) ? /* @__PURE__ */ jsx10(View10, { style: styles10.scanNote, pointerEvents: "none", children: /* @__PURE__ */ jsx10(Banner, { tone: message ? "warn" : scanTone, children: message ?? scanNote ?? "" }) }) : null
    ] }) }) : null
  ] });
}
function BestSellers({
  items,
  nameLines,
  inBasket,
  flip,
  sellWhenOut,
  onPick,
  onRemove
}) {
  const { width } = useWindowDimensions();
  const cardWidth = Math.max(96, Math.floor((width - SPACE.md * 2 - SPACE.sm * 2) / 3));
  return /* @__PURE__ */ jsxs8(View10, { style: styles10.feature, children: [
    /* @__PURE__ */ jsx10(MartText, { variant: "heading", style: styles10.featureTitle, children: "Best sellers" }),
    /* @__PURE__ */ jsx10(ScrollView2, { horizontal: true, showsHorizontalScrollIndicator: false, contentContainerStyle: styles10.featureRow, children: items.map((item) => /* @__PURE__ */ jsx10(View10, { style: { width: cardWidth }, children: /* @__PURE__ */ jsx10(
      ShelfTile,
      {
        frame: "rail",
        columns: 2,
        flip,
        sellWhenOut,
        nameLines: nameLines > 0 ? Math.min(nameLines, 2) : 2,
        item: shelfItem(item, inBasket),
        onPress: () => onPick(item),
        onAdd: () => onPick(item),
        ...onRemove ? { onRemove: () => onRemove(item) } : {},
        disabled: !item.active || !item.sellable
      }
    ) }, item.id)) }),
    /* @__PURE__ */ jsx10(MartText, { variant: "heading", style: styles10.featureTitle, children: "Everything else" })
  ] });
}
function PickerRow({
  item,
  disabled,
  onPress
}) {
  const zone = zoneFor(item.name);
  const words = [item.sku, item.barcode, item.active && item.sellable ? null : "Not for sale"].filter(Boolean).join(" \xB7 ");
  return /* @__PURE__ */ jsxs8(
    Pressable5,
    {
      onPress,
      disabled,
      accessibilityRole: "button",
      accessibilityLabel: `${itemLabel(item)}${item.onHandUnits === null ? "" : `, ${formatQty2(item.onHandUnits)} on hand`}`,
      style: ({ pressed }) => [styles10.pickerRow, disabled && styles10.pickerRowOff, pressed && styles10.pickerRowPressed],
      children: [
        /* @__PURE__ */ jsx10(View10, { style: [styles10.pickerMark, { backgroundColor: tint(zone, 0.16) }], children: item.imageUrl ? /* @__PURE__ */ jsx10(Image3, { source: { uri: item.imageUrl }, style: styles10.pickerPhoto, resizeMode: "cover" }) : /* @__PURE__ */ jsx10(MartText, { variant: "shelf", color: tint(MART.ink, 0.6), children: (itemLabel(item).trim().split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0]).join("") || "?").toUpperCase() }) }),
        /* @__PURE__ */ jsxs8(View10, { style: styles10.pickerBody, children: [
          /* @__PURE__ */ jsx10(MartText, { variant: "label", numberOfLines: 2, children: itemLabel(item) }),
          /* @__PURE__ */ jsx10(MartText, { variant: "meta", color: MART.inkQuiet, numberOfLines: 1, children: words || "No code" })
        ] }),
        /* @__PURE__ */ jsx10(View10, { style: styles10.pickerFigure, children: /* @__PURE__ */ jsx10(MartText, { variant: "shelf", color: MART.inkMuted, children: item.onHandUnits === null ? "NOT COUNTED" : `${formatQty2(item.onHandUnits)} ON HAND` }) })
      ]
    }
  );
}
var styles10 = brandSheet4(() => StyleSheet12.create({
  pickerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACE.sm,
    paddingVertical: 9,
    paddingHorizontal: SPACE.md,
    borderRadius: RADIUS.md,
    backgroundColor: MART.paperElevated,
    borderWidth: 1,
    borderColor: MART.border
  },
  pickerRowOff: { opacity: 0.5 },
  pickerRowPressed: { opacity: 0.9 },
  pickerMark: { width: 44, height: 44, borderRadius: RADIUS.sm, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  pickerPhoto: { width: "100%", height: "100%" },
  feature: { paddingTop: SPACE.xs, gap: SPACE.sm },
  featureTitle: {},
  featureRow: { gap: SPACE.sm, paddingVertical: SPACE.xs },
  // A horizontal scroller in a column grows to share the height with the list below it unless told not to, which made
  // the rail half the screen and every chip as tall as the rail.
  catRail: { flexGrow: 0, flexShrink: 0 },
  cats: { gap: SPACE.sm, paddingHorizontal: SPACE.md, paddingTop: SPACE.md, paddingBottom: SPACE.xs, alignItems: "center" },
  cat: {
    maxWidth: 180,
    paddingHorizontal: SPACE.lg,
    minHeight: 38,
    borderRadius: RADIUS.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: MART.paperSunken
  },
  catOn: { backgroundColor: MART.fallbackPrimary },
  pickerBody: { flex: 1, gap: 1 },
  pickerFigure: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, backgroundColor: MART.paperSunken },
  fill: { flex: 1 },
  grid: { paddingHorizontal: SPACE.md, paddingTop: SPACE.sm, gap: SPACE.sm, paddingBottom: SPACE.xxl },
  gridRow: { gap: SPACE.sm },
  filterDot: { width: 26, height: 26, borderRadius: 999, alignItems: "center", justifyContent: "center", backgroundColor: MART.paperSunken },
  fab: {
    position: "absolute",
    right: 18,
    bottom: 22,
    width: 54,
    height: 54,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: MART.fallbackPrimary,
    shadowColor: MART.ink,
    shadowOpacity: 0.28,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
    zIndex: 5
  },
  fabPressed: { opacity: 0.9, transform: [{ scale: 0.96 }] },
  searchRow: { flexDirection: "row", alignItems: "center", gap: SPACE.sm, paddingHorizontal: SPACE.md, paddingTop: SPACE.sm },
  searchField: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: SPACE.sm,
    minHeight: 44,
    paddingHorizontal: SPACE.md,
    borderRadius: RADIUS.pill,
    backgroundColor: MART.paperElevated,
    borderWidth: StyleSheet12.hairlineWidth,
    borderColor: MART.borderStrong
  },
  searchInput: { flex: 1, minHeight: 40, fontFamily: FONT.regular, fontWeight: WEIGHT.regular, fontSize: 15, color: MART.ink, paddingVertical: 0 },
  scanBtn: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: MART.fallbackPrimary
  },
  scanPressed: { opacity: 0.88, transform: [{ scale: 0.96 }] },
  controls: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", paddingHorizontal: SPACE.md },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: SPACE.xs, paddingTop: SPACE.xs },
  retry: { marginTop: SPACE.sm },
  empty: { textAlign: "center", padding: SPACE.xl, color: MART.inkQuiet },
  spinner: { padding: SPACE.md },
  scanNote: { position: "absolute", left: SPACE.md, right: SPACE.md, top: 56 }
}));

// src/lib/stock-calls.ts
import {
  allocationPreviewPath,
  READ_TIMEOUT_MS,
  readItemHistory,
  readStockItem,
  WRITE_TIMEOUT_MS,
  withTimeout
} from "@kiosk/core";
async function fetchFreshItem(api, branchId, itemId) {
  const raw = await withTimeout(api.get(`/api/v1/items/${encodeURIComponent(itemId)}?branchId=${encodeURIComponent(branchId)}`), READ_TIMEOUT_MS);
  return readStockItem(raw);
}
var HISTORY_LIMIT = 100;
async function fetchHistory(api, itemId, limit = HISTORY_LIMIT) {
  const raw = await withTimeout(api.get(`/api/v1/items/${encodeURIComponent(itemId)}/timeline?limit=${limit}`), READ_TIMEOUT_MS);
  return readItemHistory(raw, limit);
}
function postStockIncrease(api, body) {
  return withTimeout(api.post("/api/v1/inventory/stock-increase", body), WRITE_TIMEOUT_MS);
}
function fetchAllocation(api, itemId, branchId, units) {
  return withTimeout(api.get(allocationPreviewPath(itemId, branchId, units)), READ_TIMEOUT_MS);
}
function postBatchDecrease(api, body) {
  return withTimeout(api.post("/api/v1/inventory/batch-decrease", body), WRITE_TIMEOUT_MS);
}
function postWastage(api, body) {
  return withTimeout(api.post("/api/v1/inventory/wastage", body), WRITE_TIMEOUT_MS);
}

// src/screens/TenantEntryScreen.tsx
import { useCallback as useCallback7, useEffect as useEffect10, useMemo as useMemo4, useRef as useRef9, useState as useState11 } from "react";
import { AccessibilityInfo as AccessibilityInfo4, ActivityIndicator as ActivityIndicator3, Animated as Animated6, Easing as Easing6, Image as Image4, Keyboard, StyleSheet as StyleSheet16, View as View14 } from "react-native";
import { Ionicons as Ionicons9 } from "@expo/vector-icons";
import {
  describeStoreResult,
  listRememberedStores,
  openRememberedStore,
  openStore,
  findStoresByEmail,
  searchStores
} from "@kiosk/core";

// src/lib/shop-finder.ts
import { cleanSearchText, MIN_SEARCH_LENGTH, parseStoreInput } from "@kiosk/core";
var EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@.]{2,24}$/;
function readTyped(input) {
  const text = cleanSearchText(input);
  if (!text) return { kind: "empty" };
  if (text.includes("@")) {
    const email = text.replace(/\s+/g, "").toLowerCase();
    return EMAIL.test(email) ? { kind: "email", email } : { kind: "email_started" };
  }
  const query = parseStoreInput(text);
  if (query?.kind === "host") return { kind: "address", host: query.host };
  return { kind: "name", text, slug: query?.kind === "slug" ? query.slug : null };
}
function searchable(typed) {
  return typed.kind === "name" && typed.text.length >= MIN_SEARCH_LENGTH;
}
function typedHint(typed) {
  switch (typed.kind) {
    case "empty":
      return "Type the shop\u2019s name, its web address, or your work email.";
    case "email_started":
      return "Finish your email and we will find the shop it belongs to.";
    case "email":
      return "We will find the shop this email works at.";
    case "address":
      return "That looks like a web address. We will open the shop that lives there.";
    case "name":
      return typed.text.length < MIN_SEARCH_LENGTH ? "Keep typing\u2026" : "Shops with that name show below. Tap yours.";
  }
}
function shopInitials(name) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return ((words[0]?.[0] ?? "K") + (words[1]?.[0] ?? words[0]?.[1] ?? "")).toUpperCase();
}

// src/theme/AuthFrame.tsx
import { Platform as Platform3, Pressable as Pressable6, ScrollView as ScrollView3, StatusBar, StyleSheet as StyleSheet13, View as View11 } from "react-native";
import { Ionicons as Ionicons6 } from "@expo/vector-icons";
import { brandSheet as brandSheet5 } from "@kiosk/ui";

// src/theme/Entrance.tsx
import { useEffect as useEffect8, useRef as useRef7 } from "react";
import { AccessibilityInfo as AccessibilityInfo2, Animated as Animated4, Easing as Easing4 } from "react-native";
import { jsx as jsx11 } from "react/jsx-runtime";
function Entrance({
  delay = 0,
  rise = SPACE.lg,
  style,
  children,
  ...rest
}) {
  const t = useRef7(new Animated4.Value(0)).current;
  useEffect8(() => {
    let cancelled = false;
    const anim = Animated4.timing(t, {
      toValue: 1,
      duration: 360,
      delay,
      easing: Easing4.bezier(0.23, 1, 0.32, 1),
      useNativeDriver: true
    });
    void AccessibilityInfo2.isReduceMotionEnabled().catch(() => false).then((reduce) => {
      if (cancelled) return;
      if (reduce) t.setValue(1);
      else anim.start();
    });
    return () => {
      cancelled = true;
      anim.stop();
    };
  }, [t, delay]);
  return /* @__PURE__ */ jsx11(
    Animated4.View,
    {
      ...rest,
      style: [
        style,
        {
          opacity: t,
          transform: [
            {
              translateY: t.interpolate({ inputRange: [0, 1], outputRange: [rise, 0] })
            }
          ]
        }
      ],
      children
    }
  );
}

// src/theme/AuthFrame.tsx
import { jsx as jsx12, jsxs as jsxs9 } from "react/jsx-runtime";
function AuthFrame({
  name,
  initials,
  icon = "storefront-outline",
  action,
  title,
  subtitle,
  footerNote,
  footerExtra,
  overlay,
  cardStyle,
  children
}) {
  const brand = MART.fallbackPrimary;
  const on = onFill(brand);
  return /* @__PURE__ */ jsxs9(Screen, { style: styles11.container, children: [
    /* @__PURE__ */ jsx12(StatusBar, { barStyle: on === ON_BRAND ? "light-content" : "dark-content" }),
    /* @__PURE__ */ jsxs9(
      ScrollView3,
      {
        contentContainerStyle: styles11.scroll,
        keyboardShouldPersistTaps: "handled",
        keyboardDismissMode: "on-drag",
        automaticallyAdjustKeyboardInsets: true,
        showsVerticalScrollIndicator: false,
        children: [
          /* @__PURE__ */ jsxs9(Entrance, { delay: 0, rise: -SPACE.md, style: [styles11.pass, { backgroundColor: brand }], children: [
            /* @__PURE__ */ jsx12(View11, { style: [styles11.glow, { backgroundColor: on.wash }], pointerEvents: "none" }),
            /* @__PURE__ */ jsxs9(View11, { style: styles11.passTop, children: [
              /* @__PURE__ */ jsx12(View11, { style: [styles11.plaque, { backgroundColor: on.primary }], children: initials ? /* @__PURE__ */ jsx12(MartText, { variant: "label", color: brand, style: styles11.plaqueMark, children: initials }) : /* @__PURE__ */ jsx12(Ionicons6, { name: icon, size: 20, color: brand }) }),
              /* @__PURE__ */ jsx12(MartText, { variant: "label", color: on.primary, numberOfLines: 1, style: styles11.passName, children: name }),
              action ? /* @__PURE__ */ jsxs9(
                Pressable6,
                {
                  onPress: action.onPress,
                  accessibilityRole: "button",
                  accessibilityLabel: action.accessibilityLabel ?? action.label,
                  hitSlop: 8,
                  style: ({ pressed }) => [
                    styles11.chip,
                    { borderColor: on.hairline, backgroundColor: on.wash },
                    pressed && styles11.pressed
                  ],
                  children: [
                    /* @__PURE__ */ jsx12(Ionicons6, { name: action.icon, size: 14, color: on.primary }),
                    /* @__PURE__ */ jsx12(MartText, { variant: "meta", color: on.primary, style: styles11.chipText, children: action.label })
                  ]
                }
              ) : null
            ] }),
            /* @__PURE__ */ jsxs9(Entrance, { delay: 0, rise: SPACE.sm, children: [
              /* @__PURE__ */ jsx12(MartText, { variant: "display", color: on.primary, numberOfLines: 2, accessibilityRole: "header", style: styles11.title, children: title }),
              subtitle ? /* @__PURE__ */ jsx12(MartText, { variant: "body", color: on.secondary, children: subtitle }) : null
            ] }, title)
          ] }),
          /* @__PURE__ */ jsx12(Entrance, { delay: 80, rise: SPACE.xl, style: [styles11.card, cardStyle], children }),
          /* @__PURE__ */ jsxs9(Entrance, { delay: 340, style: styles11.footer, children: [
            footerExtra,
            footerNote ? /* @__PURE__ */ jsx12(MartText, { variant: "meta", color: MART.inkQuiet, style: styles11.footerText, children: footerNote }) : null,
            /* @__PURE__ */ jsx12(PoweredByKiosk, {})
          ] })
        ]
      }
    ),
    overlay
  ] });
}
function PoweredByKiosk() {
  return /* @__PURE__ */ jsxs9(View11, { style: styles11.footerMark, children: [
    /* @__PURE__ */ jsx12(View11, { style: [styles11.footerDot, { backgroundColor: MART.fallbackPrimary }] }),
    /* @__PURE__ */ jsx12(MartText, { variant: "shelf", color: MART.inkQuiet, children: "POWERED BY KIOSK" })
  ] });
}
function AuthMessage({
  tone,
  children
}) {
  const colour = tone === "problem" ? MART.danger : MART.info;
  return /* @__PURE__ */ jsxs9(
    View11,
    {
      accessibilityRole: tone === "problem" ? "alert" : void 0,
      accessibilityLiveRegion: "polite",
      style: [styles11.message, { backgroundColor: tone === "problem" ? MART.dangerSurface : MART.infoSurface }],
      children: [
        /* @__PURE__ */ jsx12(Ionicons6, { name: tone === "problem" ? "alert-circle" : "information-circle", size: 18, color: colour }),
        /* @__PURE__ */ jsx12(MartText, { variant: "body", color: tone === "problem" ? MART.danger : MART.ink, style: styles11.messageText, children })
      ]
    }
  );
}
var EDGE = SPACE.xxl;
var styles11 = brandSheet5(() => StyleSheet13.create({
  container: { paddingHorizontal: 0 },
  scroll: { flexGrow: 1, paddingBottom: SPACE.xl },
  pass: {
    paddingHorizontal: EDGE,
    // Clears the status bar on both platforms: an iPhone's Dynamic Island needs far more room than Android's bar.
    paddingTop: Platform3.select({ ios: 68, android: 36, default: 68 }),
    paddingBottom: 56,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    overflow: "hidden"
  },
  glow: {
    position: "absolute",
    width: 300,
    height: 300,
    borderRadius: 999,
    top: -150,
    right: -110,
    opacity: 0.6
  },
  passTop: { flexDirection: "row", alignItems: "center", gap: SPACE.md, marginBottom: SPACE.xxl },
  plaque: { width: 40, height: 40, borderRadius: RADIUS.sm, alignItems: "center", justifyContent: "center" },
  plaqueMark: { fontFamily: FONT.bold, fontWeight: WEIGHT.bold, letterSpacing: 0 },
  passName: { flex: 1 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACE.xs,
    minHeight: 32,
    paddingHorizontal: SPACE.md,
    borderWidth: StyleSheet13.hairlineWidth,
    borderRadius: RADIUS.pill
  },
  chipText: { fontFamily: FONT.medium, fontWeight: WEIGHT.medium },
  pressed: { opacity: 0.6 },
  title: { marginBottom: SPACE.xs },
  card: {
    gap: SPACE.lg,
    marginTop: -32,
    marginHorizontal: SPACE.lg,
    padding: SPACE.md,
    paddingVertical: SPACE.xl,
    backgroundColor: MART.paperElevated,
    borderRadius: RADIUS.xl,
    borderWidth: StyleSheet13.hairlineWidth,
    borderColor: MART.border,
    shadowColor: MART.ink,
    shadowOpacity: 0.07,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 3
  },
  message: { flexDirection: "row", alignItems: "flex-start", gap: SPACE.sm, padding: SPACE.md, borderRadius: RADIUS.md },
  messageText: { flex: 1 },
  footer: { marginTop: "auto", paddingTop: SPACE.xxl, paddingHorizontal: EDGE, alignItems: "center", gap: SPACE.md },
  footerText: { textAlign: "center", maxWidth: 300 },
  footerMark: { flexDirection: "row", alignItems: "center", gap: SPACE.sm },
  footerDot: { width: 8, height: 8, borderRadius: 999 }
}));

// src/theme/Playful.tsx
import { useEffect as useEffect9, useMemo as useMemo3, useRef as useRef8, useState as useState9 } from "react";
import { AccessibilityInfo as AccessibilityInfo3, Animated as Animated5, Easing as Easing5, StyleSheet as StyleSheet14, View as View12 } from "react-native";
import { Ionicons as Ionicons7 } from "@expo/vector-icons";
import { jsx as jsx13, jsxs as jsxs10 } from "react/jsx-runtime";
function useReducedMotion() {
  const [reduced, setReduced] = useState9(false);
  useEffect9(() => {
    let live = true;
    void AccessibilityInfo3.isReduceMotionEnabled().then((on) => {
      if (live) setReduced(on);
    });
    const sub = AccessibilityInfo3.addEventListener("reduceMotionChanged", setReduced);
    return () => {
      live = false;
      sub.remove();
    };
  }, []);
  return reduced;
}
function Breathe({ children, style, active = true }) {
  const reduced = useReducedMotion();
  const t = useRef8(new Animated5.Value(0)).current;
  useEffect9(() => {
    if (reduced || !active) {
      t.setValue(0);
      return void 0;
    }
    const loop = Animated5.loop(
      Animated5.sequence([
        Animated5.timing(t, { toValue: 1, duration: 1100, easing: Easing5.inOut(Easing5.sin), useNativeDriver: true }),
        Animated5.timing(t, { toValue: 0, duration: 1100, easing: Easing5.inOut(Easing5.sin), useNativeDriver: true })
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [t, reduced, active]);
  return /* @__PURE__ */ jsx13(Animated5.View, { style: [style, { transform: [{ scale: t.interpolate({ inputRange: [0, 1], outputRange: [1, 1.035] }) }] }], children });
}
function PopIn({
  show,
  children,
  style,
  delay = 0
}) {
  const reduced = useReducedMotion();
  const t = useRef8(new Animated5.Value(show ? 1 : 0)).current;
  useEffect9(() => {
    if (reduced) {
      t.setValue(show ? 1 : 0);
      return;
    }
    const spring = Animated5.spring(t, { toValue: show ? 1 : 0, friction: 5, tension: 160, useNativeDriver: true });
    const run = show && delay > 0 ? Animated5.sequence([Animated5.delay(delay), spring]) : spring;
    run.start();
    return () => run.stop();
  }, [show, t, reduced, delay]);
  return /* @__PURE__ */ jsx13(Animated5.View, { pointerEvents: show ? "auto" : "none", style: [style, { opacity: t, transform: [{ scale: t }] }], children });
}
function Bump({ cue, children, style }) {
  const reduced = useReducedMotion();
  const t = useRef8(new Animated5.Value(0)).current;
  const first = useRef8(true);
  useEffect9(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (reduced) return;
    t.setValue(0);
    Animated5.sequence([
      Animated5.timing(t, { toValue: 1, duration: 90, easing: Easing5.out(Easing5.quad), useNativeDriver: true }),
      Animated5.spring(t, { toValue: 0, friction: 4, tension: 200, useNativeDriver: true })
    ]).start();
  }, [cue, t, reduced]);
  return /* @__PURE__ */ jsx13(Animated5.View, { style: [style, { transform: [{ scale: t.interpolate({ inputRange: [0, 1], outputRange: [1, 1.025] }) }] }], children });
}
function SlideIn({
  from,
  children,
  style
}) {
  const reduced = useReducedMotion();
  const t = useRef8(new Animated5.Value(0)).current;
  useEffect9(() => {
    const anim = Animated5.timing(t, {
      toValue: 1,
      duration: reduced ? 160 : 380,
      easing: Easing5.bezier(0.23, 1, 0.32, 1),
      useNativeDriver: true
    });
    anim.start();
    return () => anim.stop();
  }, [t, reduced]);
  const offset = reduced ? 0 : from === "right" ? 36 : -36;
  return /* @__PURE__ */ jsx13(
    Animated5.View,
    {
      style: [style, { opacity: t, transform: [{ translateX: t.interpolate({ inputRange: [0, 1], outputRange: [offset, 0] }) }] }],
      children
    }
  );
}
function PulseRing({ size, colour }) {
  const reduced = useReducedMotion();
  const t = useRef8(new Animated5.Value(0)).current;
  useEffect9(() => {
    if (reduced) return void 0;
    const loop = Animated5.loop(
      Animated5.timing(t, { toValue: 1, duration: 1600, easing: Easing5.out(Easing5.quad), useNativeDriver: true })
    );
    loop.start();
    return () => loop.stop();
  }, [t, reduced]);
  if (reduced) return null;
  return /* @__PURE__ */ jsx13(
    Animated5.View,
    {
      pointerEvents: "none",
      style: {
        position: "absolute",
        width: size,
        height: size,
        borderRadius: size,
        borderWidth: 2,
        borderColor: colour,
        opacity: t.interpolate({ inputRange: [0, 1], outputRange: [0.55, 0] }),
        transform: [{ scale: t.interpolate({ inputRange: [0, 1], outputRange: [1, 1.6] }) }]
      }
    }
  );
}
function ProgressTrail({ stages, at }) {
  const reduced = useReducedMotion();
  const fill = useRef8(new Animated5.Value(at)).current;
  useEffect9(() => {
    if (reduced) {
      fill.setValue(at);
      return;
    }
    Animated5.timing(fill, { toValue: at, duration: 520, easing: Easing5.bezier(0.23, 1, 0.32, 1), useNativeDriver: false }).start();
  }, [at, fill, reduced]);
  const last = Math.max(1, stages.length - 1);
  return /* @__PURE__ */ jsxs10(View12, { style: trail.wrap, accessibilityRole: "progressbar", accessibilityLabel: `Step ${at + 1} of ${stages.length}: ${stages[at]?.label ?? ""}`, children: [
    /* @__PURE__ */ jsx13(View12, { style: trail.track, children: /* @__PURE__ */ jsx13(
      Animated5.View,
      {
        style: [
          trail.trackFill,
          { width: fill.interpolate({ inputRange: [0, last], outputRange: ["0%", "100%"], extrapolate: "clamp" }) }
        ]
      }
    ) }),
    stages.map((stage, i) => {
      const done = i < at;
      const now = i === at;
      return /* @__PURE__ */ jsxs10(View12, { style: trail.stage, children: [
        now ? /* @__PURE__ */ jsx13(View12, { style: trail.ringHost, pointerEvents: "none", children: /* @__PURE__ */ jsx13(PulseRing, { size: 36, colour: MART.fallbackPrimary }) }) : null,
        /* @__PURE__ */ jsx13(View12, { style: [trail.token, (done || now) && trail.tokenOn, now && trail.tokenNow], children: done ? /* @__PURE__ */ jsx13(PopIn, { show: true, children: /* @__PURE__ */ jsx13(Ionicons7, { name: "checkmark", size: 18, color: MART.paperElevated }) }) : /* @__PURE__ */ jsx13(Ionicons7, { name: stage.icon, size: 17, color: now ? MART.paperElevated : MART.inkQuiet }) }),
        /* @__PURE__ */ jsx13(MartText, { variant: "meta", color: now ? MART.ink : MART.inkQuiet, style: trail.label, children: stage.label })
      ] }, stage.label);
    })
  ] });
}
var CONFETTI_COLOURS = ["#F4B740", "#E8615A", "#4FB286", "#5B8DEF", "#B57EDC", "#FFFFFF"];
function Confetti({ pieces = 36 }) {
  const reduced = useReducedMotion();
  const t = useRef8(new Animated5.Value(0)).current;
  const bits = useMemo3(
    () => Array.from({ length: pieces }, (_, i) => {
      const angle = Math.PI * 2 * i / pieces + (Math.random() - 0.5) * 0.5;
      const reach = 120 + Math.random() * 140;
      return {
        dx: Math.cos(angle) * reach,
        // Up first, then gravity brings them down past where they started.
        dy: Math.sin(angle) * reach * 0.7 - 60,
        fall: 220 + Math.random() * 160,
        spin: (Math.random() > 0.5 ? 1 : -1) * (360 + Math.random() * 540),
        colour: CONFETTI_COLOURS[i % CONFETTI_COLOURS.length],
        wide: Math.random() > 0.5
      };
    }),
    [pieces]
  );
  useEffect9(() => {
    if (reduced) return;
    Animated5.timing(t, { toValue: 1, duration: 1600, easing: Easing5.out(Easing5.quad), useNativeDriver: true }).start();
  }, [t, reduced]);
  if (reduced) return null;
  return /* @__PURE__ */ jsx13(View12, { pointerEvents: "none", style: confetti.layer, children: bits.map((b, i) => /* @__PURE__ */ jsx13(
    Animated5.View,
    {
      style: [
        confetti.bit,
        {
          width: b.wide ? 10 : 6,
          height: b.wide ? 6 : 12,
          backgroundColor: b.colour,
          opacity: t.interpolate({ inputRange: [0, 0.75, 1], outputRange: [1, 1, 0] }),
          transform: [
            { translateX: t.interpolate({ inputRange: [0, 1], outputRange: [0, b.dx] }) },
            { translateY: t.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, b.dy, b.dy + b.fall] }) },
            { rotate: t.interpolate({ inputRange: [0, 1], outputRange: ["0deg", `${b.spin}deg`] }) }
          ]
        }
      ]
    },
    i
  )) });
}
var trail = StyleSheet14.create({
  wrap: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: SPACE.sm },
  track: {
    position: "absolute",
    left: SPACE.sm + 18,
    right: SPACE.sm + 18,
    top: 17,
    height: 3,
    borderRadius: RADIUS.pill,
    backgroundColor: MART.paperSunken,
    overflow: "hidden"
  },
  trackFill: { height: "100%", backgroundColor: MART.fallbackPrimary, borderRadius: RADIUS.pill },
  stage: { alignItems: "center", gap: SPACE.xs, width: 64 },
  ringHost: { position: "absolute", top: 0, width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  token: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: MART.paperElevated,
    borderWidth: 2,
    borderColor: MART.paperSunken
  },
  tokenOn: { backgroundColor: MART.fallbackPrimary, borderColor: MART.fallbackPrimary },
  tokenNow: {
    borderColor: tint(MART.fallbackPrimary, 0.3),
    shadowColor: MART.fallbackPrimary,
    shadowOpacity: 0.35,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 }
  },
  label: { textAlign: "center" }
});
var confetti = StyleSheet14.create({
  layer: { ...StyleSheet14.absoluteFillObject, alignItems: "center", justifyContent: "center" },
  bit: { position: "absolute", borderRadius: 2 }
});

// src/theme/Field.tsx
import { Ionicons as Ionicons8 } from "@expo/vector-icons";
import { forwardRef as forwardRef2, useState as useState10 } from "react";
import { StyleSheet as StyleSheet15, Text as Text3, TextInput as TextInput3, View as View13 } from "react-native";
import { jsx as jsx14, jsxs as jsxs11 } from "react/jsx-runtime";
var Field = forwardRef2(function Field2({ label, hint, error, icon, prefix, trailing, on = "water", containerStyle, style, multiline, onFocus, onBlur, ...input }, ref) {
  const [focused, setFocused] = useState10(false);
  return /* @__PURE__ */ jsxs11(View13, { style: containerStyle, children: [
    label ? /* @__PURE__ */ jsx14(Text3, { style: styles12.label, children: label }) : null,
    /* @__PURE__ */ jsxs11(
      View13,
      {
        style: [
          styles12.field,
          multiline && styles12.multiline,
          { backgroundColor: on === "tile" ? MART.paper : MART.paperElevated },
          focused && styles12.focused,
          error ? styles12.invalid : null
        ],
        children: [
          icon ? /* @__PURE__ */ jsx14(Ionicons8, { name: icon, size: 20, color: MART.inkMuted }) : null,
          prefix ? /* @__PURE__ */ jsx14(Text3, { style: styles12.prefix, children: prefix }) : null,
          /* @__PURE__ */ jsx14(
            TextInput3,
            {
              ref,
              placeholderTextColor: MART.inkQuiet,
              selectionColor: MART.ink,
              accessibilityLabel: label,
              multiline,
              ...input,
              onFocus: (event) => {
                setFocused(true);
                onFocus?.(event);
              },
              onBlur: (event) => {
                setFocused(false);
                onBlur?.(event);
              },
              style: [styles12.input, multiline && styles12.inputMultiline, style]
            }
          ),
          trailing
        ]
      }
    ),
    error ? /* @__PURE__ */ jsx14(Text3, { style: styles12.error, accessibilityLiveRegion: "polite", accessibilityRole: "alert", children: error }) : hint ? /* @__PURE__ */ jsx14(Text3, { style: styles12.hint, children: hint }) : null
  ] });
});
var styles12 = StyleSheet15.create({
  label: {
    ...TYPE.label,
    marginBottom: SPACE.sm,
    marginLeft: SPACE.xs,
    color: MART.ink
  },
  field: {
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    gap: SPACE.sm,
    paddingHorizontal: SPACE.lg,
    borderRadius: RADIUS.pill,
    borderWidth: 1.5,
    borderColor: MART.border
  },
  multiline: {
    alignItems: "flex-start",
    borderRadius: RADIUS.lg,
    paddingVertical: SPACE.md
  },
  focused: {
    borderColor: MART.ink
  },
  invalid: {
    borderColor: MART.danger
  },
  prefix: {
    ...TYPE.body,
    color: MART.inkMuted
  },
  input: {
    ...TYPE.body,
    lineHeight: void 0,
    flex: 1,
    minHeight: 50,
    paddingVertical: 0,
    color: MART.ink
  },
  inputMultiline: {
    minHeight: 84,
    lineHeight: TYPE.body.lineHeight,
    textAlignVertical: "top"
  },
  hint: {
    ...TYPE.meta,
    marginTop: SPACE.sm,
    marginLeft: SPACE.xs,
    color: MART.inkQuiet
  },
  error: {
    ...TYPE.meta,
    marginTop: SPACE.sm,
    marginLeft: SPACE.xs,
    color: MART.danger
  }
});

// src/screens/TenantEntryScreen.tsx
import { brandSheet as brandSheet6 } from "@kiosk/ui";
import { jsx as jsx15, jsxs as jsxs12 } from "react/jsx-runtime";
var TYPING_PAUSE_MS2 = 280;
var EASE_OUT = Easing6.bezier(0.23, 1, 0.32, 1);
var DOOR_HOLD_MS = 520;
function useReducedMotion2() {
  const [reduced, setReduced] = useState11(false);
  useEffect10(() => {
    let live = true;
    void AccessibilityInfo4.isReduceMotionEnabled().then((on) => {
      if (live) setReduced(on);
    });
    const sub = AccessibilityInfo4.addEventListener("reduceMotionChanged", setReduced);
    return () => {
      live = false;
      sub.remove();
    };
  }, []);
  return reduced;
}
function Arrive({ index, reduced, children }) {
  const t = useRef9(new Animated6.Value(0)).current;
  useEffect10(() => {
    const anim = Animated6.timing(t, { toValue: 1, duration: 220, delay: Math.min(index, 5) * 35, easing: EASE_OUT, useNativeDriver: true });
    anim.start();
    return () => anim.stop();
  }, [t, index]);
  return /* @__PURE__ */ jsx15(
    Animated6.View,
    {
      style: {
        opacity: t,
        transform: reduced ? [] : [{ translateY: t.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }]
      },
      children
    }
  );
}
function ShopMark({ name, logoUrl, size = 44 }) {
  const [broken, setBroken] = useState11(false);
  if (logoUrl && !broken) {
    return /* @__PURE__ */ jsx15(Image4, { source: { uri: logoUrl }, onError: () => setBroken(true), resizeMode: "contain", style: { width: size, height: size, borderRadius: RADIUS.sm, backgroundColor: MART.paperSunken } });
  }
  return /* @__PURE__ */ jsx15(View14, { style: [styles13.mark, { width: size, height: size }], children: /* @__PURE__ */ jsx15(MartText, { variant: size > 48 ? "title" : "label", color: MART.fallbackPrimary, children: shopInitials(name) }) });
}
function Choice({
  icon,
  mark,
  title,
  subtitle,
  busy,
  disabled,
  onPress
}) {
  return /* @__PURE__ */ jsxs12(
    PressableScale,
    {
      accessibilityRole: "button",
      accessibilityLabel: subtitle ? `${title}. ${subtitle}` : title,
      accessibilityState: { busy, disabled },
      disabled,
      onPress,
      style: [styles13.choice, disabled && !busy ? { opacity: 0.5 } : null],
      children: [
        mark ?? /* @__PURE__ */ jsx15(View14, { style: [styles13.mark, { width: 44, height: 44 }], children: /* @__PURE__ */ jsx15(Ionicons9, { name: icon ?? "storefront-outline", size: 20, color: MART.fallbackPrimary }) }),
        /* @__PURE__ */ jsxs12(View14, { style: styles13.choiceText, children: [
          /* @__PURE__ */ jsx15(MartText, { variant: "heading", numberOfLines: 1, children: title }),
          subtitle ? /* @__PURE__ */ jsx15(MartText, { variant: "meta", color: MART.inkMuted, numberOfLines: 1, children: subtitle }) : null
        ] }),
        busy ? /* @__PURE__ */ jsx15(ActivityIndicator3, { color: MART.fallbackPrimary }) : /* @__PURE__ */ jsx15(Ionicons9, { name: "arrow-forward", size: 18, color: MART.inkQuiet })
      ]
    }
  );
}
function TenantEntryScreen({ baseURL, appTitle, onTenantResolved, onCreateShop }) {
  const reduced = useReducedMotion2();
  const [input, setInput] = useState11("");
  const [found, setFound] = useState11({ state: "idle" });
  const [remembered, setRemembered] = useState11([]);
  const [opening, setOpening] = useState11(null);
  const [problem, setProblem] = useState11(null);
  const [emailShops, setEmailShops] = useState11(null);
  const [door, setDoor] = useState11(null);
  const doorT = useRef9(new Animated6.Value(0)).current;
  const alive = useRef9(true);
  useEffect10(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  const typed = useMemo4(() => readTyped(input), [input]);
  const brand = MART.fallbackPrimary;
  const on = onFill(brand);
  const greeting = useMemo4(() => {
    const hour = (/* @__PURE__ */ new Date()).getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  }, []);
  useEffect10(() => {
    let live = true;
    void listRememberedStores().then((stores) => {
      if (live) setRemembered(stores.slice(0, 4));
    }).catch(() => void 0);
    return () => {
      live = false;
    };
  }, []);
  const nameText = searchable(typed) ? typed.text : "";
  useEffect10(() => {
    if (!nameText) {
      setFound({ state: "idle" });
      return void 0;
    }
    let live = true;
    setFound((held) => held.state === "hits" ? held : { state: "searching" });
    const timer = setTimeout(() => {
      void searchStores(nameText, baseURL).then((result) => {
        if (!live) return;
        if (result.kind === "results") setFound({ state: "hits", hits: result.hits.slice(0, 6) });
        else if (result.kind === "rate_limited") setFound({ state: "trouble", words: "Too many searches just now. Wait a moment, or type the shop\u2019s web address." });
        else if (result.kind === "offline") setFound({ state: "trouble", words: "Cannot reach the server. Check your connection." });
        else setFound({ state: "hits", hits: [] });
      });
    }, TYPING_PAUSE_MS2);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [baseURL, nameText]);
  const walkIn = useCallback7(
    (store) => {
      Keyboard.dismiss();
      setDoor(store);
      doorT.setValue(0);
      Animated6.timing(doorT, { toValue: 1, duration: reduced ? 150 : 260, easing: EASE_OUT, useNativeDriver: true }).start();
      setTimeout(
        () => {
          if (alive.current) onTenantResolved(store);
        },
        reduced ? 200 : DOOR_HOLD_MS
      );
    },
    [doorT, onTenantResolved, reduced]
  );
  const attempt = useCallback7(
    async (key, label, run, follows = false) => {
      if (opening && !follows) return;
      setOpening(key);
      setProblem(null);
      try {
        let result = await run(false);
        if (result.kind === "blocked") {
          if (!await confirmLeavingUnsent(result.unsent)) return;
          result = await run(true);
        }
        if (!alive.current) return;
        if (result.kind === "opened") return walkIn(result.store);
        if (result.kind === "blocked") return;
        setProblem(describeStoreResult(result, label));
      } catch {
        if (alive.current) setProblem("Something went wrong opening that shop. Check your connection and try again.");
      } finally {
        if (alive.current) setOpening(null);
      }
    },
    [opening, walkIn]
  );
  const openTyped = (key, value, follows = false) => attempt(key, value, (keepUnsent) => openStore(value, baseURL, { audience: "staff", keepUnsent }), follows);
  const openEmail = async (email) => {
    if (opening) return;
    setOpening("email");
    setProblem(null);
    const found2 = await findStoresByEmail(email, baseURL);
    if (!alive.current) return;
    setOpening(null);
    if (found2.kind !== "shops") {
      setProblem(
        found2.kind === "not_found" ? "No shop has that email on its staff list. Check the spelling, or ask the owner to add you." : describeStoreResult(found2, email)
      );
      return;
    }
    const only = found2.hits.length === 1 ? found2.hits[0] : void 0;
    if (only) return openTyped(`hit:${only.slug}`, only.host ?? only.slug, true);
    setEmailShops({ email, hits: found2.hits });
  };
  const openRemembered = (store) => attempt(`known:${store.businessId}`, store.displayName, (keepUnsent) => openRememberedStore(store.businessId, baseURL, { audience: "staff", keepUnsent }));
  const submit = () => {
    if (typed.kind === "email") return void openEmail(typed.email);
    if (typed.kind === "address") return void openTyped("address", typed.host);
    if (typed.kind === "name") {
      if (found.state === "hits" && found.hits.length === 1 && found.hits[0]) return void openTyped(`hit:${found.hits[0].slug}`, found.hits[0].host ?? found.hits[0].slug);
      if (typed.slug) return void openTyped("slug", typed.slug);
    }
  };
  const busy = opening !== null;
  const hits = found.state === "hits" ? found.hits : [];
  const firstTime = Boolean(onCreateShop) && remembered.length === 0;
  return /* @__PURE__ */ jsxs12(
    AuthFrame,
    {
      name: appTitle,
      icon: "storefront-outline",
      title: greeting,
      subtitle: "Which shop are you working at today?",
      footerExtra: onCreateShop && !firstTime ? /* @__PURE__ */ jsx15(View14, { style: styles13.createShopWrap, children: /* @__PURE__ */ jsxs12(
        PressableScale,
        {
          accessibilityRole: "button",
          accessibilityLabel: "New to Kiosk? Create your shop",
          onPress: onCreateShop,
          disabled: busy,
          style: styles13.createShop,
          children: [
            /* @__PURE__ */ jsx15(View14, { style: styles13.createShopIcon, children: /* @__PURE__ */ jsx15(Ionicons9, { name: "add", size: 18, color: MART.fallbackPrimary }) }),
            /* @__PURE__ */ jsxs12(View14, { style: styles13.choiceText, children: [
              /* @__PURE__ */ jsx15(MartText, { variant: "label", children: "New to Kiosk?" }),
              /* @__PURE__ */ jsx15(MartText, { variant: "meta", color: MART.inkMuted, numberOfLines: 1, children: "Create your shop" })
            ] }),
            /* @__PURE__ */ jsx15(Ionicons9, { name: "arrow-forward", size: 18, color: MART.inkQuiet })
          ]
        }
      ) }) : null,
      overlay: door ? /* @__PURE__ */ jsx15(Animated6.View, { pointerEvents: "auto", accessibilityViewIsModal: true, style: [StyleSheet16.absoluteFill, styles13.door, { backgroundColor: brand, opacity: doorT }], children: /* @__PURE__ */ jsxs12(
        Animated6.View,
        {
          style: {
            alignItems: "center",
            gap: SPACE.lg,
            transform: reduced ? [] : [{ scale: doorT.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] }) }]
          },
          children: [
            /* @__PURE__ */ jsx15(View14, { style: [styles13.doorPlaque, { backgroundColor: on.primary }], children: /* @__PURE__ */ jsx15(MartText, { variant: "display", color: brand, children: shopInitials(door.displayName) }) }),
            /* @__PURE__ */ jsx15(MartText, { variant: "display", color: on.primary, style: { textAlign: "center" }, accessibilityRole: "header", children: door.displayName }),
            /* @__PURE__ */ jsx15(MartText, { variant: "body", color: on.secondary, children: "Opening the shop\u2026" })
          ]
        }
      ) }) : null,
      children: [
        firstTime && typed.kind === "empty" ? /* @__PURE__ */ jsx15(Arrive, { index: 0, reduced, children: /* @__PURE__ */ jsxs12(
          PressableScale,
          {
            scaleTo: 0.97,
            accessibilityRole: "button",
            accessibilityLabel: "New to Kiosk? Open your shop",
            onPress: onCreateShop,
            disabled: busy,
            style: styles13.hero,
            children: [
              /* @__PURE__ */ jsx15(View14, { style: styles13.heroGlow, pointerEvents: "none" }),
              /* @__PURE__ */ jsxs12(View14, { style: styles13.heroBadge, children: [
                /* @__PURE__ */ jsx15(Ionicons9, { name: "sparkles", size: 13, color: MART.fallbackPrimary }),
                /* @__PURE__ */ jsx15(MartText, { variant: "meta", color: MART.fallbackPrimary, style: styles13.heroBadgeText, children: "NEW TO KIOSK?" })
              ] }),
              /* @__PURE__ */ jsx15(MartText, { variant: "display", color: MART.paperElevated, style: styles13.heroTitle, children: "Open your shop" }),
              /* @__PURE__ */ jsx15(MartText, { variant: "body", color: "rgba(255,255,255,0.82)", children: "Three quick steps, right here on your phone." }),
              /* @__PURE__ */ jsx15(Breathe, { style: styles13.heroCtaWrap, children: /* @__PURE__ */ jsxs12(View14, { style: styles13.heroCta, children: [
                /* @__PURE__ */ jsx15(MartText, { variant: "label", color: MART.fallbackPrimary, style: styles13.heroCtaText, children: "Let's go" }),
                /* @__PURE__ */ jsx15(Ionicons9, { name: "arrow-forward", size: 18, color: MART.fallbackPrimary })
              ] }) }),
              /* @__PURE__ */ jsx15(View14, { style: styles13.heroStore, pointerEvents: "none", children: /* @__PURE__ */ jsx15(Ionicons9, { name: "storefront", size: 86, color: "rgba(255,255,255,0.12)" }) })
            ]
          }
        ) }) : null,
        firstTime && typed.kind === "empty" ? /* @__PURE__ */ jsxs12(View14, { style: styles13.orRow, children: [
          /* @__PURE__ */ jsx15(View14, { style: styles13.orRule }),
          /* @__PURE__ */ jsx15(MartText, { variant: "meta", color: MART.inkQuiet, children: "or join a shop you work at" }),
          /* @__PURE__ */ jsx15(View14, { style: styles13.orRule })
        ] }) : null,
        remembered.length > 0 && typed.kind === "empty" ? /* @__PURE__ */ jsxs12(View14, { style: { gap: SPACE.sm }, children: [
          /* @__PURE__ */ jsx15(MartText, { variant: "meta", color: MART.inkQuiet, style: styles13.sectionLabel, children: "ON THIS PHONE" }),
          remembered.map((store, index) => /* @__PURE__ */ jsx15(Arrive, { index, reduced, children: /* @__PURE__ */ jsx15(
            Choice,
            {
              mark: /* @__PURE__ */ jsx15(ShopMark, { name: store.displayName, logoUrl: typeof store.branding?.logoUrl === "string" ? store.branding.logoUrl : null }),
              title: store.displayName,
              subtitle: store.host,
              busy: opening === `known:${store.businessId}`,
              disabled: busy,
              onPress: () => void openRemembered(store)
            }
          ) }, store.businessId))
        ] }) : null,
        /* @__PURE__ */ jsxs12(View14, { style: { gap: SPACE.sm }, children: [
          /* @__PURE__ */ jsx15(
            Field,
            {
              on: "tile",
              label: remembered.length > 0 && typed.kind === "empty" ? "Or find another shop" : "Find your shop",
              icon: typed.kind === "email" || typed.kind === "email_started" ? "mail-outline" : typed.kind === "address" ? "globe-outline" : "search-outline",
              placeholder: "Shop name, web address or email",
              value: input,
              onChangeText: (next) => {
                setInput(next);
                setProblem(null);
              },
              autoCapitalize: "none",
              autoCorrect: false,
              returnKeyType: "go",
              onSubmitEditing: submit,
              editable: !busy,
              accessibilityLabel: "Shop name, web address or your work email"
            }
          ),
          /* @__PURE__ */ jsx15(MartText, { variant: "meta", color: MART.inkMuted, style: { marginLeft: SPACE.xs }, children: typedHint(typed) })
        ] }),
        problem ? /* @__PURE__ */ jsx15(AuthMessage, { tone: "problem", children: problem }) : null,
        typed.kind === "email" && emailShops?.email !== typed.email ? /* @__PURE__ */ jsx15(Arrive, { index: 0, reduced, children: /* @__PURE__ */ jsx15(Choice, { icon: "mail-outline", title: "Find my shop", subtitle: typed.email, busy: opening === "email", disabled: busy, onPress: () => void openEmail(typed.email) }) }) : null,
        typed.kind === "email" && emailShops?.email === typed.email ? /* @__PURE__ */ jsxs12(View14, { style: { gap: SPACE.sm }, children: [
          /* @__PURE__ */ jsxs12(MartText, { variant: "label", color: MART.inkMuted, children: [
            "This email works at ",
            emailShops.hits.length,
            " shops. Which one today?"
          ] }),
          emailShops.hits.map((hit, index) => /* @__PURE__ */ jsx15(Arrive, { index, reduced, children: /* @__PURE__ */ jsx15(
            Choice,
            {
              mark: /* @__PURE__ */ jsx15(ShopMark, { name: hit.name, logoUrl: hit.logoUrl ?? null }),
              title: hit.name,
              subtitle: hit.host ?? hit.slug,
              busy: opening === `hit:${hit.slug}`,
              disabled: busy,
              onPress: () => void openTyped(`hit:${hit.slug}`, hit.host ?? hit.slug)
            }
          ) }, hit.slug))
        ] }) : null,
        typed.kind === "address" ? /* @__PURE__ */ jsx15(Arrive, { index: 0, reduced, children: /* @__PURE__ */ jsx15(Choice, { icon: "globe-outline", title: "Open this shop", subtitle: typed.host, busy: opening === "address", disabled: busy, onPress: () => void openTyped("address", typed.host) }) }) : null,
        typed.kind === "name" ? /* @__PURE__ */ jsxs12(View14, { style: { gap: SPACE.sm }, children: [
          found.state === "searching" ? /* @__PURE__ */ jsx15(ActivityIndicator3, { color: brand, style: { paddingVertical: SPACE.md } }) : null,
          found.state === "trouble" ? /* @__PURE__ */ jsx15(MartText, { variant: "meta", color: MART.inkMuted, children: found.words }) : null,
          hits.map((hit, index) => /* @__PURE__ */ jsx15(Arrive, { index, reduced, children: /* @__PURE__ */ jsx15(
            Choice,
            {
              mark: /* @__PURE__ */ jsx15(ShopMark, { name: hit.name, logoUrl: hit.logoUrl ?? null }),
              title: hit.name,
              subtitle: hit.host ?? hit.slug,
              busy: opening === `hit:${hit.slug}`,
              disabled: busy,
              onPress: () => void openTyped(`hit:${hit.slug}`, hit.host ?? hit.slug)
            }
          ) }, hit.slug)),
          found.state === "hits" && hits.length === 0 ? /* @__PURE__ */ jsx15(MartText, { variant: "meta", color: MART.inkMuted, children: "No shop by that name is listed. Try its web address or your work email." }) : null,
          typed.slug && found.state === "hits" && hits.length === 0 ? /* @__PURE__ */ jsx15(Arrive, { index: hits.length, reduced, children: /* @__PURE__ */ jsx15(Choice, { icon: "link-outline", title: `Open \u201C${typed.slug}\u201D`, subtitle: "As the shop\u2019s exact web name", busy: opening === "slug", disabled: busy, onPress: () => void openTyped("slug", typed.slug) }) }) : null
        ] }) : null
      ]
    }
  );
}
var styles13 = brandSheet6(() => StyleSheet16.create({
  mark: { borderRadius: RADIUS.sm, alignItems: "center", justifyContent: "center", backgroundColor: tint(MART.fallbackPrimary, 0.1) },
  choice: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACE.md,
    minHeight: 64,
    paddingVertical: SPACE.sm,
    paddingHorizontal: SPACE.md,
    borderRadius: RADIUS.lg,
    backgroundColor: MART.paperElevated,
    borderWidth: 1,
    borderColor: MART.border
  },
  choiceText: { flex: 1, minWidth: 0, gap: 2 },
  sectionLabel: { letterSpacing: 0.8, marginLeft: SPACE.xs },
  createShopWrap: { alignSelf: "stretch" },
  hero: {
    overflow: "hidden",
    gap: SPACE.sm,
    padding: SPACE.xl,
    borderRadius: RADIUS.xl,
    backgroundColor: MART.fallbackPrimary,
    shadowColor: MART.fallbackPrimary,
    shadowOpacity: 0.35,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6
  },
  heroGlow: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 999,
    top: -90,
    right: -70,
    backgroundColor: "rgba(255,255,255,0.10)"
  },
  heroStore: { position: "absolute", right: -6, bottom: -10 },
  heroBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: SPACE.sm,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
    backgroundColor: MART.paperElevated
  },
  heroBadgeText: { letterSpacing: 0.8, fontWeight: "700" },
  heroTitle: { marginTop: SPACE.xs },
  heroCtaWrap: { alignSelf: "flex-start", marginTop: SPACE.sm },
  heroCta: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACE.sm,
    minHeight: 46,
    paddingHorizontal: SPACE.xl,
    borderRadius: RADIUS.pill,
    backgroundColor: MART.paperElevated
  },
  heroCtaText: { fontSize: 15 },
  orRow: { flexDirection: "row", alignItems: "center", gap: SPACE.sm },
  orRule: { flex: 1, height: StyleSheet16.hairlineWidth, backgroundColor: MART.borderStrong },
  createShop: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACE.md,
    minHeight: 60,
    paddingVertical: SPACE.sm,
    paddingHorizontal: SPACE.md,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: tint(MART.fallbackPrimary, 0.35),
    backgroundColor: tint(MART.fallbackPrimary, 0.04)
  },
  createShopIcon: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: tint(MART.fallbackPrimary, 0.1)
  },
  door: { alignItems: "center", justifyContent: "center", padding: SPACE.xxl },
  doorPlaque: { width: 96, height: 96, borderRadius: RADIUS.lg, alignItems: "center", justifyContent: "center" }
}));

// src/screens/PinLoginScreen.tsx
import { useState as useState12 } from "react";
import { StyleSheet as StyleSheet18, View as View16, TextInput as TextInput4, Alert as Alert2 } from "react-native";
import { Button as Button2, Text as Text5, theme as theme2 } from "@kiosk/ui";
import { loginWithPin, loginWithPassword, fetchBranches } from "@kiosk/core";

// src/components/AuthBackBar.tsx
import { useEffect as useEffect11 } from "react";
import {
  BackHandler,
  Platform as Platform4,
  Pressable as Pressable7,
  StatusBar as StatusBar2,
  StyleSheet as StyleSheet17,
  View as View15
} from "react-native";
import { Text as Text4, theme, brandSheet as brandSheet7 } from "@kiosk/ui";
import { jsx as jsx16, jsxs as jsxs13 } from "react/jsx-runtime";
function AuthBackBar({
  onBack,
  backLabel = "Back",
  onSecondary,
  secondaryLabel
}) {
  useEffect11(() => {
    if (!onBack) {
      return;
    }
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      onBack();
      return true;
    });
    return () => sub.remove();
  }, [onBack]);
  if (!onBack && !onSecondary) {
    return /* @__PURE__ */ jsx16(View15, { style: styles14.spacer });
  }
  return /* @__PURE__ */ jsxs13(View15, { style: styles14.bar, children: [
    onBack ? /* @__PURE__ */ jsx16(
      Pressable7,
      {
        onPress: onBack,
        accessibilityRole: "button",
        accessibilityLabel: backLabel,
        hitSlop: 8,
        style: ({ pressed }) => [styles14.hit, pressed && styles14.pressed],
        children: /* @__PURE__ */ jsx16(Text4, { style: styles14.label, children: backLabel })
      }
    ) : /* @__PURE__ */ jsx16(View15, {}),
    onSecondary && secondaryLabel ? /* @__PURE__ */ jsx16(
      Pressable7,
      {
        onPress: onSecondary,
        accessibilityRole: "button",
        accessibilityLabel: secondaryLabel,
        hitSlop: 8,
        style: ({ pressed }) => [styles14.hit, pressed && styles14.pressed],
        children: /* @__PURE__ */ jsx16(Text4, { style: styles14.secondary, children: secondaryLabel })
      }
    ) : null
  ] });
}
var styles14 = brandSheet7(() => StyleSheet17.create({
  spacer: {
    height: Platform4.OS === "android" ? StatusBar2.currentHeight ?? 16 : 48
  },
  bar: {
    paddingTop: Platform4.OS === "android" ? (StatusBar2.currentHeight ?? 12) + 8 : 52,
    paddingBottom: theme.spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 48
  },
  hit: {
    minHeight: 48,
    justifyContent: "center",
    paddingVertical: theme.spacing.sm,
    paddingRight: theme.spacing.md
  },
  pressed: {
    opacity: 0.6
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.colors.primaryDark
  },
  secondary: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.colors.primaryDark
  }
}));

// src/screens/PinLoginScreen.tsx
import { jsx as jsx17, jsxs as jsxs14 } from "react/jsx-runtime";
function PinLoginScreen({
  baseURL,
  branchId,
  onSuccess,
  allowPassword = false,
  storeName,
  branchName,
  onBack,
  onChangeStore
}) {
  const [email, setEmail] = useState12("");
  const [pin, setPin] = useState12("");
  const [password, setPassword] = useState12("");
  const [usePassword, setUsePassword] = useState12(false);
  const [loading, setLoading] = useState12(false);
  const login = async () => {
    if (!email.trim()) return;
    setLoading(true);
    try {
      if (usePassword && allowPassword) {
        await loginWithPassword(baseURL, email.trim(), password);
      } else {
        if (pin.length < 4) {
          Alert2.alert("Error", "Enter your PIN");
          return;
        }
        await loginWithPin(baseURL, email.trim(), pin, branchId);
      }
      const branches = await fetchBranches(baseURL);
      onSuccess(branches);
    } catch (e) {
      Alert2.alert("Login failed", e instanceof Error ? e.message : "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };
  const contextBits = [branchName, storeName].filter(Boolean).join(" \xB7 ");
  return /* @__PURE__ */ jsxs14(View16, { style: styles15.container, children: [
    /* @__PURE__ */ jsx17(
      AuthBackBar,
      {
        onBack,
        backLabel: "Back",
        onSecondary: onChangeStore,
        secondaryLabel: "Change store"
      }
    ),
    /* @__PURE__ */ jsxs14(View16, { style: styles15.form, children: [
      /* @__PURE__ */ jsx17(Text5, { variant: "h1", children: "Sign in" }),
      contextBits ? /* @__PURE__ */ jsx17(Text5, { variant: "muted", style: styles15.context, children: contextBits }) : null,
      /* @__PURE__ */ jsx17(
        TextInput4,
        {
          style: styles15.input,
          placeholder: "Email",
          value: email,
          onChangeText: setEmail,
          autoCapitalize: "none",
          keyboardType: "email-address",
          accessibilityLabel: "Email"
        }
      ),
      usePassword ? /* @__PURE__ */ jsx17(
        TextInput4,
        {
          style: styles15.input,
          placeholder: "Password",
          value: password,
          onChangeText: setPassword,
          secureTextEntry: true,
          accessibilityLabel: "Password"
        }
      ) : /* @__PURE__ */ jsx17(
        TextInput4,
        {
          style: styles15.input,
          placeholder: "PIN",
          value: pin,
          onChangeText: setPin,
          secureTextEntry: true,
          keyboardType: "number-pad",
          maxLength: 6,
          accessibilityLabel: "PIN"
        }
      ),
      /* @__PURE__ */ jsx17(Button2, { title: loading ? "Signing in..." : "Sign in", onPress: login, disabled: loading }),
      allowPassword && /* @__PURE__ */ jsx17(
        Button2,
        {
          title: usePassword ? "Use PIN instead" : "Use password instead",
          variant: "secondary",
          onPress: () => setUsePassword((v) => !v),
          style: styles15.secondary
        }
      )
    ] })
  ] });
}
var styles15 = StyleSheet18.create({
  container: {
    flex: 1,
    paddingHorizontal: theme2.spacing.lg,
    paddingBottom: theme2.spacing.lg,
    backgroundColor: theme2.colors.background
  },
  form: {
    flex: 1,
    justifyContent: "center"
  },
  context: {
    marginBottom: theme2.spacing.lg
  },
  input: {
    borderWidth: 1,
    borderColor: theme2.colors.border,
    borderRadius: theme2.borderRadius.md,
    padding: theme2.spacing.md,
    marginBottom: theme2.spacing.md,
    fontSize: 16,
    minHeight: 48
  },
  secondary: {
    marginTop: theme2.spacing.md
  }
});

// src/screens/BranchSelectScreen.tsx
import { useMemo as useMemo5 } from "react";
import { StyleSheet as StyleSheet19, View as View17 } from "react-native";
import { Ionicons as Ionicons10 } from "@expo/vector-icons";
import { brandSheet as brandSheet8 } from "@kiosk/ui";
import { jsx as jsx18, jsxs as jsxs15 } from "react/jsx-runtime";
function BranchSelectScreen({
  branches,
  onSelect,
  storeName,
  onChangeStore,
  title = "Pick a branch",
  backLabel = "Change store"
}) {
  const brand = MART.fallbackPrimary;
  const initials = useMemo5(() => {
    const parts = (storeName ?? "Kiosk").trim().split(/\s+/).filter(Boolean);
    return (parts[0]?.[0] ?? "K").toUpperCase() + (parts[1]?.[0] ?? "").toUpperCase();
  }, [storeName]);
  const storeWords = useMemo5(
    () => new Set(
      (storeName ?? "").toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter(Boolean)
    ),
    [storeName]
  );
  return /* @__PURE__ */ jsx18(
    AuthFrame,
    {
      name: storeName ?? "Your shop",
      initials,
      action: onChangeStore ? { label: backLabel, icon: backLabel === "Sign out" ? "log-out-outline" : "swap-horizontal", onPress: onChangeStore } : null,
      title,
      subtitle: branches.length === 1 ? "One branch is open to you." : `${branches.length} branches are open to you.`,
      footerNote: "Each branch keeps its own tills, stock and takings.",
      children: branches.map((item, index) => {
        const accent = zoneFor(item.id);
        const words = item.name.replace(/[^\p{L}\p{N}\s]/gu, " ").trim().split(/\s+/).filter(Boolean);
        const own = words.filter((word) => !storeWords.has(word.toLowerCase()));
        const mark = (own.length > 0 ? own : words).slice(0, 2).map((word) => word[0]?.toUpperCase() ?? "").join("");
        return /* @__PURE__ */ jsx18(Entrance, { delay: 140 + Math.min(index, 6) * 50, children: /* @__PURE__ */ jsxs15(
          PressableScale,
          {
            scaleTo: 0.98,
            onPress: () => onSelect(item),
            accessibilityRole: "button",
            accessibilityLabel: `Open branch ${item.name}`,
            style: styles16.place,
            children: [
              /* @__PURE__ */ jsx18(View17, { style: [styles16.placeMark, { backgroundColor: tint(accent, 0.18) }], children: /* @__PURE__ */ jsx18(MartText, { variant: "label", color: tint(MART.ink, 0.75), children: mark }) }),
              /* @__PURE__ */ jsxs15(View17, { style: styles16.placeText, children: [
                /* @__PURE__ */ jsx18(MartText, { variant: "heading", numberOfLines: 1, children: item.name }),
                /* @__PURE__ */ jsx18(MartText, { variant: "meta", color: MART.inkQuiet, numberOfLines: 1, children: item.code || "Open this till" })
              ] }),
              /* @__PURE__ */ jsx18(View17, { style: [styles16.placeGo, { backgroundColor: tint(brand, 0.1) }], children: /* @__PURE__ */ jsx18(Ionicons10, { name: "arrow-forward", size: 16, color: brand }) })
            ]
          }
        ) }, item.id);
      })
    }
  );
}
var styles16 = brandSheet8(() => StyleSheet19.create({
  place: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACE.md,
    minHeight: 64,
    paddingVertical: SPACE.sm,
    paddingHorizontal: SPACE.md,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: MART.border,
    backgroundColor: MART.paperElevated
  },
  placeMark: { width: 44, height: 44, borderRadius: RADIUS.sm, alignItems: "center", justifyContent: "center" },
  placeText: { flex: 1, minWidth: 0, gap: 2 },
  placeGo: { width: 32, height: 32, borderRadius: RADIUS.pill, alignItems: "center", justifyContent: "center" }
}));

// src/screens/WhiteLabelErrorScreen.tsx
import { StyleSheet as StyleSheet20, View as View18 } from "react-native";
import { Ionicons as Ionicons11 } from "@expo/vector-icons";
import { getTenantDisplayName } from "@kiosk/core";
import { jsx as jsx19, jsxs as jsxs16 } from "react/jsx-runtime";
function WhiteLabelErrorScreen({ message, onRetry }) {
  const displayName = getTenantDisplayName();
  return /* @__PURE__ */ jsx19(Screen, { children: /* @__PURE__ */ jsxs16(View18, { style: styles17.content, children: [
    /* @__PURE__ */ jsxs16(Entrance, { delay: 0, style: styles17.card, children: [
      /* @__PURE__ */ jsx19(View18, { style: [styles17.badge, { backgroundColor: tint(MART.danger, 0.12) }], children: /* @__PURE__ */ jsx19(Ionicons11, { name: "cloud-offline-outline", size: 30, color: MART.danger }) }),
      /* @__PURE__ */ jsx19(MartText, { variant: "title", accessibilityRole: "header", style: styles17.title, children: displayName ?? "Store unavailable" }),
      /* @__PURE__ */ jsx19(MartText, { variant: "body", color: MART.inkMuted, style: styles17.message, children: message }),
      /* @__PURE__ */ jsx19(MartButton, { label: "Try again", onPress: onRetry, style: styles17.retry })
    ] }),
    /* @__PURE__ */ jsx19(Entrance, { delay: 120, style: styles17.footerMark, children: /* @__PURE__ */ jsx19(PoweredByKiosk, {}) })
  ] }) });
}
var styles17 = StyleSheet20.create({
  content: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: SPACE.xl,
    gap: SPACE.xxl
  },
  card: {
    alignItems: "center",
    gap: SPACE.lg,
    padding: SPACE.xxl,
    backgroundColor: MART.paperElevated,
    borderRadius: RADIUS.xl,
    borderWidth: StyleSheet20.hairlineWidth,
    borderColor: MART.border,
    shadowColor: MART.ink,
    shadowOpacity: 0.07,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 3
  },
  badge: {
    width: 64,
    height: 64,
    borderRadius: RADIUS.pill,
    alignItems: "center",
    justifyContent: "center"
  },
  title: { textAlign: "center" },
  message: { textAlign: "center" },
  retry: { alignSelf: "stretch", marginTop: SPACE.sm },
  footerMark: { alignItems: "center" }
});

// src/screens/SetStockScreen.tsx
import { useCallback as useCallback8, useEffect as useEffect12, useRef as useRef10, useState as useState13 } from "react";
import { ScrollView as ScrollView4, StyleSheet as StyleSheet21, TextInput as TextInput5, View as View19 } from "react-native";
import { Ionicons as Ionicons12 } from "@expo/vector-icons";
import {
  batchDecreaseBody,
  classifyWrite,
  formatQty as formatQty3,
  itemLabel as itemLabel2,
  parseQty,
  planDecreaseCalls,
  planSetOnHand,
  QTY_SCALE,
  qtyProblemWords,
  stockIncreaseBody
} from "@kiosk/core";
import { brandSheet as brandSheet9 } from "@kiosk/ui";
import { Fragment as Fragment4, jsx as jsx20, jsxs as jsxs17 } from "react/jsx-runtime";
var PROBLEM_WORDS = {
  current_unknown: "The shelf count is not known for this item here, so it cannot be set.",
  pack_variant: "This is a pack. Change the stock of its main item instead."
};
function initialsOf2(name) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return ((words[0]?.[0] ?? "?") + (words[1]?.[0] ?? words[0]?.[1] ?? "")).toUpperCase();
}
async function perform(api, branchId, item, plan) {
  if (plan.kind === "increase") {
    try {
      await postStockIncrease(api, stockIncreaseBody(branchId, item.id, plan));
      return { ok: true };
    } catch (error) {
      const failure = classifyWrite(error);
      return failure.kind === "refused" ? { ok: false, kind: "refused", words: failure.words, removed: 0, of: 1 } : { ok: false, kind: "doubt", words: "", removed: 0, of: 1 };
    }
  }
  let preview;
  try {
    preview = await fetchAllocation(api, item.id, branchId, plan.units);
  } catch {
    return { ok: false, kind: "refused", words: "Could not ask the server which batches to take from. Nothing was changed.", removed: 0, of: 0 };
  }
  const calls = planDecreaseCalls(preview, plan.units);
  if (!calls.ok) {
    const words = calls.problem === "none" ? "The server has no batch to take this from. Nothing was changed." : `Only ${formatQty3(calls.coveredUnits)} can be taken from the item's batches. Nothing was changed.`;
    return { ok: false, kind: "refused", words, removed: 0, of: 0 };
  }
  let removed = 0;
  for (const call of calls.calls) {
    try {
      await postBatchDecrease(api, batchDecreaseBody(call, plan.note));
      removed += 1;
    } catch (error) {
      const failure = classifyWrite(error);
      return failure.kind === "refused" ? { ok: false, kind: "refused", words: failure.words, removed, of: calls.calls.length } : { ok: false, kind: "doubt", words: "", removed, of: calls.calls.length };
    }
  }
  return { ok: true };
}
function SetStockScreen({ api, branchId, renderScanner, itemId, inline = false }) {
  const [step, setStep] = useState13(itemId ? { name: "done", item: null, tone: "ok", words: "Loading\u2026" } : { name: "pick" });
  const [typed, setTyped] = useState13("");
  const [error, setError] = useState13(null);
  const [busy, setBusy] = useState13(false);
  const working = useRef10(false);
  const guard = useCallback8(async (job) => {
    if (working.current) return;
    working.current = true;
    setBusy(true);
    try {
      await job();
    } finally {
      working.current = false;
      setBusy(false);
    }
  }, []);
  const open = useCallback8(
    (id) => guard(async () => {
      setError(null);
      try {
        const item = await fetchFreshItem(api, branchId, id);
        if (!item) {
          setStep({ name: "pick" });
          setError("The server sent something the app could not read.");
          return;
        }
        setTyped("");
        setStep({ name: "edit", item });
      } catch {
        setStep({ name: "pick" });
        setError("Could not load the item. Check the signal and try again.");
      }
    }),
    [api, branchId, guard]
  );
  useEffect12(() => {
    if (itemId) void open(itemId);
  }, [itemId, open]);
  const review = useCallback8(
    (item) => guard(async () => {
      setError(null);
      const entry = parseQty(typed, { allowZero: true });
      if (!entry.ok) {
        setError(qtyProblemWords(entry.problem));
        return;
      }
      if (!item.weighed && entry.units % QTY_SCALE !== 0) {
        setError("This item is counted in whole numbers.");
        return;
      }
      let fresh;
      try {
        fresh = await fetchFreshItem(api, branchId, item.id);
      } catch {
        setError("Could not check the shelf. Check the signal and try again.");
        return;
      }
      if (!fresh) {
        setError("The server sent something the app could not read.");
        return;
      }
      const planned = planSetOnHand({
        currentUnits: fresh.onHandUnits,
        targetUnits: entry.units,
        buyingCents: fresh.buyingCents,
        packageVariant: fresh.packageVariant
      });
      if (!planned.ok) {
        setError(PROBLEM_WORDS[planned.problem]);
        return;
      }
      if (planned.plan.kind === "same") {
        setStep({
          name: "done",
          item: fresh,
          tone: "ok",
          words: `The shelf already holds ${formatQty3(entry.units)}. Nothing to change.`
        });
        return;
      }
      setStep({ name: "confirm", item: fresh, targetUnits: entry.units, basisUnits: fresh.onHandUnits ?? 0, plan: planned.plan });
    }),
    [api, branchId, guard, typed]
  );
  const apply = useCallback8(
    (current) => guard(async () => {
      let fresh;
      try {
        fresh = await fetchFreshItem(api, branchId, current.item.id);
      } catch {
        setError("Could not check the shelf. Nothing was changed. Check the signal and try again.");
        return;
      }
      if (!fresh || fresh.onHandUnits !== current.basisUnits) {
        setStep({ name: "edit", item: fresh ?? current.item });
        setError(
          fresh?.onHandUnits != null ? `The shelf changed to ${formatQty3(fresh.onHandUnits)} while you were deciding. Nothing was changed. Look again.` : "Could not check the shelf. Nothing was changed."
        );
        return;
      }
      const outcome = await perform(api, branchId, current.item, current.plan);
      let after = null;
      try {
        after = await fetchFreshItem(api, branchId, current.item.id);
      } catch {
        after = null;
      }
      const now = after?.onHandUnits != null ? ` The shelf now shows ${formatQty3(after.onHandUnits)}.` : "";
      if (outcome.ok) {
        setStep({ name: "done", item: after ?? current.item, tone: "ok", words: `Done.${now}` });
        return;
      }
      if (outcome.kind === "refused") {
        const partly2 = outcome.removed > 0 ? ` ${outcome.removed} of ${outcome.of} removals went through before that.` : "";
        setStep({ name: "done", item: after ?? current.item, tone: "danger", words: `${outcome.words}${partly2}${now}` });
        return;
      }
      const partly = outcome.removed > 0 ? ` ${outcome.removed} of ${outcome.of} removals had gone through.` : "";
      setStep({
        name: "done",
        item: after ?? current.item,
        tone: "warn",
        words: `There was no clear answer from the server.${partly}${now || " Could not read the shelf."} Look at the number before changing it again: it may already have been changed.`
      });
    }),
    [api, branchId, guard]
  );
  if (step.name === "pick") {
    return /* @__PURE__ */ jsxs17(View19, { style: inline ? styles18.fillInline : styles18.fill, children: [
      !inline ? /* @__PURE__ */ jsx20(Gloss, {}) : null,
      error ? /* @__PURE__ */ jsx20(View19, { style: styles18.banner, children: /* @__PURE__ */ jsx20(NoteLine, { tone: "danger", words: error }) }) : null,
      /* @__PURE__ */ jsx20(
        ItemPicker,
        {
          api,
          branchId,
          onPick: (item) => void open(item.id),
          withFilters: true,
          ...renderScanner ? { renderScanner } : {}
        }
      )
    ] });
  }
  const shown = step.item;
  return /* @__PURE__ */ jsxs17(View19, { style: inline ? styles18.fillInline : styles18.fill, children: [
    !inline ? /* @__PURE__ */ jsx20(Gloss, {}) : null,
    /* @__PURE__ */ jsxs17(ScrollView4, { contentContainerStyle: styles18.body, keyboardShouldPersistTaps: "handled", children: [
      shown ? /* @__PURE__ */ jsxs17(View19, { style: [styles18.card, styles18.itemCard], children: [
        /* @__PURE__ */ jsx20(View19, { style: [styles18.mark, { backgroundColor: tint(zoneFor(shown.name), 0.18) }], children: /* @__PURE__ */ jsx20(MartText, { variant: "label", color: tint(MART.ink, 0.66), children: initialsOf2(shown.name) }) }),
        /* @__PURE__ */ jsxs17(View19, { style: styles18.itemText, children: [
          /* @__PURE__ */ jsx20(MartText, { variant: "title", numberOfLines: 2, children: itemLabel2(shown) }),
          /* @__PURE__ */ jsx20(MartText, { variant: "meta", color: MART.inkQuiet, children: shown.onHandUnits === null ? "Shelf count not known" : `${formatQty3(shown.onHandUnits)} on the shelf now` })
        ] })
      ] }) : /* @__PURE__ */ jsx20(MartText, { variant: "meta", color: MART.inkQuiet, children: "Loading\u2026" }),
      error ? /* @__PURE__ */ jsx20(NoteLine, { tone: "danger", words: error }) : null,
      step.name === "edit" ? /* @__PURE__ */ jsxs17(Fragment4, { children: [
        /* @__PURE__ */ jsx20(MartText, { variant: "shelf", color: MART.inkQuiet, style: styles18.eyebrow, children: "HOW MANY DID YOU COUNT?" }),
        /* @__PURE__ */ jsxs17(View19, { style: styles18.countRow, children: [
          /* @__PURE__ */ jsx20(
            TextInput5,
            {
              value: typed,
              onChangeText: setTyped,
              keyboardType: "decimal-pad",
              placeholder: "0",
              placeholderTextColor: MART.inkQuiet,
              returnKeyType: "done",
              autoFocus: true,
              selectTextOnFocus: true,
              onSubmitEditing: () => void review(step.item),
              accessibilityLabel: "How many did you count",
              style: styles18.field
            }
          ),
          /* @__PURE__ */ jsx20(
            PressableScale,
            {
              onPress: () => void review(step.item),
              disabled: busy || typed.trim() === "",
              scaleTo: 0.94,
              style: [styles18.tick, (busy || typed.trim() === "") && styles18.tickOff],
              accessibilityRole: "button",
              accessibilityLabel: "Save this count",
              children: /* @__PURE__ */ jsx20(Ionicons12, { name: "checkmark", size: 26, color: MART.paper })
            }
          )
        ] }),
        /* @__PURE__ */ jsx20(MartText, { variant: "meta", color: MART.inkQuiet, children: step.item.weighed ? "Fractions are allowed for this item." : "Whole numbers only." }),
        /* @__PURE__ */ jsx20(
          PressableScale,
          {
            onPress: () => {
              setError(null);
              setStep({ name: "pick" });
            },
            scaleTo: 0.98,
            style: styles18.quietBtn,
            accessibilityRole: "button",
            accessibilityLabel: "Pick another item",
            children: /* @__PURE__ */ jsx20(MartText, { variant: "label", color: MART.inkMuted, style: styles18.quietLabel, children: "Pick another item" })
          }
        )
      ] }) : null,
      step.name === "confirm" ? /* @__PURE__ */ jsxs17(Fragment4, { children: [
        /* @__PURE__ */ jsxs17(View19, { style: styles18.changeCard, children: [
          /* @__PURE__ */ jsx20(MartText, { variant: "shelf", color: MART.inkQuiet, style: styles18.eyebrow, children: step.plan.kind === "increase" ? "COUNTED MORE THAN THE SYSTEM HELD" : "COUNTED LESS THAN THE SYSTEM HELD" }),
          /* @__PURE__ */ jsxs17(View19, { style: styles18.changeRow, children: [
            /* @__PURE__ */ jsx20(MartText, { variant: "display", color: step.plan.kind === "increase" ? MART.success : MART.warning, children: `${step.plan.kind === "increase" ? "+" : "\u2212"}${formatQty3(step.plan.units)}` }),
            /* @__PURE__ */ jsxs17(View19, { style: styles18.changeFrom, children: [
              /* @__PURE__ */ jsx20(MartText, { variant: "meta", color: MART.inkQuiet, children: `${formatQty3(step.basisUnits)} now` }),
              /* @__PURE__ */ jsx20(MartText, { variant: "meta", color: MART.inkQuiet, children: `${formatQty3(step.targetUnits)} after` })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsx20(MartText, { variant: "meta", color: MART.inkQuiet, style: styles18.note, children: "This changes the shop's stock records. The change is checked against the shelf once more just before it is sent." }),
        /* @__PURE__ */ jsx20(MartButton, { label: busy ? "Working\u2026" : "Confirm", onPress: () => void apply(step), disabled: busy, busy }),
        /* @__PURE__ */ jsx20(
          PressableScale,
          {
            onPress: () => setStep({ name: "edit", item: step.item }),
            disabled: busy,
            scaleTo: 0.98,
            style: [styles18.quietBtn, busy && styles18.dim],
            accessibilityRole: "button",
            accessibilityLabel: "Back",
            children: /* @__PURE__ */ jsx20(MartText, { variant: "label", color: MART.inkMuted, style: styles18.quietLabel, children: "Back" })
          }
        )
      ] }) : null,
      step.name === "done" ? /* @__PURE__ */ jsxs17(Fragment4, { children: [
        step.item ? /* @__PURE__ */ jsx20(NoteLine, { tone: step.tone, words: step.words }) : null,
        step.item ? /* @__PURE__ */ jsx20(
          MartButton,
          {
            label: "Set another item",
            onPress: () => {
              setError(null);
              setStep({ name: "pick" });
            }
          }
        ) : null
      ] }) : null
    ] })
  ] });
}
function NoteLine({ tone, words }) {
  const colour = tone === "danger" ? MART.danger : tone === "warn" ? MART.warning : tone === "ok" ? MART.success : MART.inkMuted;
  return /* @__PURE__ */ jsxs17(View19, { style: [styles18.noteLine, { backgroundColor: tint(colour, 0.08) }], children: [
    /* @__PURE__ */ jsx20(
      Ionicons12,
      {
        name: tone === "danger" ? "alert-circle" : tone === "warn" ? "warning" : tone === "ok" ? "checkmark-circle" : "information-circle",
        size: 15,
        color: colour
      }
    ),
    /* @__PURE__ */ jsx20(MartText, { variant: "meta", color: colour, style: { flex: 1 }, children: words })
  ] });
}
var styles18 = brandSheet9(() => StyleSheet21.create({
  noteLine: { flexDirection: "row", alignItems: "center", gap: 6, padding: 10, borderRadius: RADIUS.md },
  changeCard: {
    gap: 6,
    padding: SPACE.md,
    borderRadius: RADIUS.lg,
    backgroundColor: MART.paperElevated,
    borderWidth: 1,
    borderColor: MART.border
  },
  changeRow: { flexDirection: "row", alignItems: "flex-end", gap: SPACE.md },
  changeFrom: { flex: 1, gap: 1, paddingBottom: 6 },
  itemCard: { flexDirection: "row", alignItems: "center", gap: SPACE.sm },
  itemText: { flex: 1, gap: 2 },
  amountRow: { flexDirection: "row", alignItems: "baseline", gap: 8 },
  countRow: { flexDirection: "row", alignItems: "center", gap: SPACE.sm },
  tick: {
    width: 56,
    height: 56,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: MART.fallbackPrimary
  },
  tickOff: { backgroundColor: tint(MART.fallbackPrimary, 0.35) },
  mark: { width: 44, height: 44, borderRadius: RADIUS.md, alignItems: "center", justifyContent: "center" },
  fill: { flex: 1, backgroundColor: MART.paper },
  fillInline: { flex: 1 },
  body: { padding: GUTTER, gap: SPACE.md, paddingBottom: 116 },
  banner: { paddingHorizontal: GUTTER, paddingTop: SPACE.sm },
  card: {
    borderRadius: RADIUS.lg,
    backgroundColor: MART.paperElevated,
    padding: SPACE.md,
    gap: SPACE.sm,
    ...SHADOW.card
  },
  eyebrow: { letterSpacing: 1.1 },
  field: {
    flex: 1,
    minHeight: 56,
    textAlign: "center",
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.sm,
    borderRadius: RADIUS.md,
    backgroundColor: MART.paperSunken,
    color: MART.ink,
    fontFamily: FONT.regular,
    fontSize: 17,
    fontWeight: WEIGHT.regular
  },
  note: { marginBottom: SPACE.xs },
  quietBtn: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACE.lg
  },
  quietLabel: { fontFamily: FONT.medium, fontWeight: WEIGHT.medium },
  dim: { opacity: 0.5 }
}));

// src/screens/SpoilsScreen.tsx
import { useCallback as useCallback9, useEffect as useEffect13, useMemo as useMemo6, useRef as useRef11, useState as useState14 } from "react";
import { Pressable as Pressable8, ScrollView as ScrollView5, StyleSheet as StyleSheet22, TextInput as TextInput6, View as View20 } from "react-native";
import {
  addSpoil,
  beginSending,
  claimSpoils,
  classifyWrite as classifyWrite2,
  clearSpoils,
  decodeSpoils,
  emptySpoils,
  encodeSpoils,
  formatQty as formatQty4,
  itemLabel as itemLabel3,
  nextSpoil,
  parseQty as parseQty2,
  QTY_SCALE as QTY_SCALE2,
  qtyProblemWords as qtyProblemWords2,
  removeSpoil,
  setReason,
  setSpoilUnits,
  SPOIL_REASONS,
  spoilDone,
  spoilNotDone,
  spoilOperations,
  spoilVerdict,
  tenantKeeper,
  wastageBody
} from "@kiosk/core";
import { Banner as Banner2, brandSheet as brandSheet10 } from "@kiosk/ui";
import { Fragment as Fragment5, jsx as jsx21, jsxs as jsxs18 } from "react/jsx-runtime";
var CODEC = {
  initial: null,
  parse: (text, now) => decodeSpoils(text, now),
  serialize: (list) => encodeSpoils(list)
};
var ADD_WORDS = {
  bad_quantity: "Enter how many, as a number above zero.",
  too_big: "That is more than one line of the list can hold.",
  too_many: "The list is full. Write these off first.",
  busy: "That item is being written off right now."
};
function SpoilsScreen({ api, tenantId, branchId, ownerId, renderScanner, addItem }) {
  const keeper = useMemo6(() => tenantKeeper("spoils", tenantId, CODEC), [tenantId]);
  const kept = useKept(keeper);
  const owner = useMemo6(() => ({ ownerId, branchId }), [ownerId, branchId]);
  const [view, setView] = useState14("list");
  const [prompt, setPrompt] = useState14(null);
  const [typed, setTyped] = useState14("");
  const [note, setNote] = useState14(null);
  const [confirming, setConfirming] = useState14(false);
  const [choose, setChoose] = useState14(false);
  const [busy, setBusy] = useState14(false);
  const working = useRef11(false);
  const mounted = useRef11(true);
  useEffect13(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useEffect13(() => {
    if (!kept.ready) return;
    keeper.update((list2) => list2 && (list2.ownerId !== ownerId || list2.branchId !== branchId) ? claimSpoils(list2, owner, Date.now()) : list2);
  }, [kept.ready, keeper, ownerId, branchId, owner]);
  useEffect13(() => {
    if (kept.ready && addItem) {
      setPrompt({ kind: "add", item: addItem });
      setTyped("1");
      setView("add");
    }
  }, [kept.ready, addItem]);
  const list = kept.value && kept.value.ownerId === ownerId && kept.value.branchId === branchId ? kept.value : kept.value ? { ...emptySpoils(owner, 0), inFlight: kept.value.inFlight } : null;
  const lines = list?.lines ?? [];
  const flight = list?.inFlight ?? null;
  const reason = list?.reason ?? "SPOILAGE";
  const guard = useCallback9(async (job) => {
    if (working.current) return;
    working.current = true;
    setBusy(true);
    try {
      await job();
    } finally {
      working.current = false;
      setBusy(false);
    }
  }, []);
  const edit = useCallback9(
    (change) => {
      keeper.update((current) => change(claimSpoils(current, owner, Date.now())));
    },
    [keeper, owner]
  );
  const submitPrompt = useCallback9(() => {
    if (!prompt) return;
    const entry = parseQty2(typed);
    if (!entry.ok) {
      setNote({ tone: "danger", text: qtyProblemWords2(entry.problem) });
      return;
    }
    const weighed = prompt.kind === "add" ? prompt.item.weighed : prompt.line.weighed;
    if (!weighed && entry.units % QTY_SCALE2 !== 0) {
      setNote({ tone: "danger", text: "This item is counted in whole numbers." });
      return;
    }
    if (prompt.kind === "add") {
      const base = claimSpoils(keeper.get(), owner, Date.now());
      const added = addSpoil(base, { id: prompt.item.id, name: itemLabel3(prompt.item), weighed: prompt.item.weighed, buyingCents: prompt.item.buyingCents, sellingCents: prompt.item.sellingCents }, entry.units, Date.now());
      if (!added.ok) {
        setNote({ tone: "danger", text: ADD_WORDS[added.why] });
        return;
      }
      keeper.update(() => added.list);
    } else {
      edit((current) => setSpoilUnits(current, prompt.line.itemId, entry.units, Date.now()));
    }
    setNote(null);
    setPrompt(null);
    setTyped("");
    setView("list");
  }, [prompt, typed, keeper, owner, edit]);
  const sendAll = useCallback9(
    () => guard(async () => {
      setConfirming(false);
      setNote(null);
      let sent = 0;
      for (let turn = 0; turn < 200; turn += 1) {
        if (!mounted.current) return;
        const current = keeper.get();
        const line = current ? nextSpoil(current) : null;
        if (!current || !line) break;
        let baseline;
        try {
          const history = await fetchHistory(api, line.itemId);
          if (!history) {
            setNote({ tone: "danger", text: `${line.name}: the server sent a history the app could not read. Nothing was written off for this item.` });
            return;
          }
          baseline = [...spoilOperations(history.entries, branchId).keys()];
        } catch {
          setNote({ tone: "danger", text: `${line.name}: could not check the item first. Check the signal. Nothing was written off for this item.` });
          return;
        }
        if (!mounted.current) return;
        if (!beginSending(keeper, line, baseline, Date.now())) {
          setNote({ tone: "warn", text: "A write-off is already being sent. Wait for it to finish, then look at the list again." });
          return;
        }
        const started = keeper.get()?.inFlight ?? null;
        if (!started) return;
        const landed = await keeper.saved();
        if (!landed) {
          keeper.update((latest) => latest ? spoilNotDone(latest, Date.now()) : latest);
          setNote({ tone: "danger", text: "Could not save on this phone, so nothing was sent. Free some space and try again." });
          return;
        }
        try {
          await postWastage(api, wastageBody({ branchId: started.branchId, itemId: started.itemId, units: started.units, unitCostCents: started.unitCostCents, reason: started.reason }));
        } catch (error) {
          const failure = classifyWrite2(error);
          if (failure.kind === "refused") {
            keeper.update((latest) => latest ? spoilNotDone(latest, Date.now()) : latest);
            setNote({ tone: "danger", text: `${started.name}: ${failure.words} Nothing was written off for this item.` });
          } else {
            setNote({ tone: "warn", text: `${started.name}: there was no clear answer. It may or may not have been written off. Check it below before doing anything else.` });
          }
          return;
        }
        keeper.update((latest) => latest ? spoilDone(latest, Date.now()) : latest);
        sent += 1;
      }
      if (sent > 0) setNote({ tone: "ok", text: sent === 1 ? "Written off." : `${sent} items written off.` });
    }),
    [api, branchId, guard, keeper]
  );
  const checkNow = useCallback9(
    () => guard(async () => {
      const doubt = keeper.get()?.inFlight;
      if (!doubt) return;
      let history = null;
      try {
        history = await fetchHistory(api, doubt.itemId);
      } catch {
        history = null;
      }
      const verdict = spoilVerdict(history, doubt, Date.now());
      setChoose(verdict === "not_seen" || verdict === "too_busy");
      if (verdict === "done") {
        keeper.update((latest) => latest ? spoilDone(latest, Date.now()) : latest);
        setNote({ tone: "ok", text: `${doubt.name}: the write-off went through.` });
      } else if (verdict === "too_soon") {
        setNote({ tone: "warn", text: "It is not in the history yet. Give the server a minute, then check again." });
      } else if (verdict === "unknown") {
        setNote({ tone: "danger", text: "Could not read the item history. Check the signal and try again." });
      } else if (verdict === "too_busy") {
        setNote({ tone: "warn", text: "This item has had a lot of stock activity since, more than the phone can look back over, so it cannot tell whether the write-off went through. Look at the item's history in the back office, then choose below." });
      } else {
        setNote({ tone: "warn", text: "The write-off is not in the history. Choose what to do below." });
      }
    }),
    [api, guard, keeper]
  );
  if (kept.failed) {
    return /* @__PURE__ */ jsxs18(View20, { style: styles19.fill, children: [
      /* @__PURE__ */ jsx21(Gloss, {}),
      /* @__PURE__ */ jsxs18(View20, { style: styles19.body, children: [
        /* @__PURE__ */ jsx21(Banner2, { tone: "danger", children: "Could not read what is saved on this phone. Nothing was changed." }),
        /* @__PURE__ */ jsx21(MartButton, { label: "Try again", onPress: kept.retry })
      ] })
    ] });
  }
  if (!kept.ready) {
    return /* @__PURE__ */ jsxs18(View20, { style: styles19.fill, children: [
      /* @__PURE__ */ jsx21(Gloss, {}),
      /* @__PURE__ */ jsx21(MartText, { variant: "meta", color: MART.inkQuiet, style: styles19.body, children: "Reading what is saved on this phone\u2026" })
    ] });
  }
  if (view === "add") {
    if (prompt) {
      const name = prompt.kind === "add" ? itemLabel3(prompt.item) : prompt.line.name;
      const weighed = prompt.kind === "add" ? prompt.item.weighed : prompt.line.weighed;
      return /* @__PURE__ */ jsxs18(View20, { style: styles19.fill, children: [
        /* @__PURE__ */ jsx21(Gloss, {}),
        /* @__PURE__ */ jsxs18(ScrollView5, { contentContainerStyle: styles19.body, keyboardShouldPersistTaps: "handled", children: [
          /* @__PURE__ */ jsx21(View20, { style: styles19.card, children: /* @__PURE__ */ jsx21(MartText, { variant: "title", children: name }) }),
          note ? /* @__PURE__ */ jsx21(Banner2, { tone: note.tone, children: note.text }) : null,
          /* @__PURE__ */ jsxs18(View20, { style: styles19.card, children: [
            /* @__PURE__ */ jsx21(MartText, { variant: "label", color: MART.inkMuted, children: "How many are being written off?" }),
            /* @__PURE__ */ jsx21(
              TextInput6,
              {
                value: typed,
                onChangeText: setTyped,
                keyboardType: "decimal-pad",
                placeholder: "0",
                placeholderTextColor: MART.inkQuiet,
                style: styles19.field
              }
            ),
            /* @__PURE__ */ jsx21(MartText, { variant: "meta", color: MART.inkQuiet, children: weighed ? "This item can be counted in fractions." : "Whole numbers only." })
          ] }),
          /* @__PURE__ */ jsx21(MartButton, { label: prompt.kind === "add" ? "Add to the list" : "Save", onPress: submitPrompt }),
          prompt.kind === "edit" ? /* @__PURE__ */ jsx21(
            PressableScale,
            {
              onPress: () => {
                edit((current) => removeSpoil(current, prompt.line.itemId, Date.now()));
                setPrompt(null);
                setView("list");
              },
              scaleTo: 0.98,
              style: styles19.dangerBtn,
              accessibilityRole: "button",
              accessibilityLabel: "Take it off the list",
              children: /* @__PURE__ */ jsx21(MartText, { variant: "label", color: MART.danger, style: styles19.actionLabel, children: "Take it off the list" })
            }
          ) : null,
          /* @__PURE__ */ jsx21(
            PressableScale,
            {
              onPress: () => {
                setPrompt(null);
                setNote(null);
                setView("list");
              },
              scaleTo: 0.98,
              style: styles19.quietBtn,
              accessibilityRole: "button",
              accessibilityLabel: "Cancel",
              children: /* @__PURE__ */ jsx21(MartText, { variant: "label", color: MART.inkMuted, style: styles19.actionLabel, children: "Cancel" })
            }
          )
        ] })
      ] });
    }
    return /* @__PURE__ */ jsxs18(View20, { style: styles19.fill, children: [
      /* @__PURE__ */ jsx21(Gloss, {}),
      /* @__PURE__ */ jsxs18(View20, { style: styles19.pad, children: [
        /* @__PURE__ */ jsx21(PressableScale, { onPress: () => setView("list"), scaleTo: 0.98, style: styles19.quietBtn, accessibilityRole: "button", accessibilityLabel: "Back to the list", children: /* @__PURE__ */ jsx21(MartText, { variant: "label", color: MART.inkMuted, style: styles19.actionLabel, children: "Back to the list" }) }),
        note ? /* @__PURE__ */ jsx21(Banner2, { tone: note.tone, style: styles19.gap, children: note.text }) : null
      ] }),
      /* @__PURE__ */ jsx21(
        ItemPicker,
        {
          api,
          branchId,
          onPick: (item) => {
            if (item.packageVariant) {
              setNote({ tone: "danger", text: `${itemLabel3(item)} is a pack. Write off its main item instead.` });
              return;
            }
            setNote(null);
            setTyped("1");
            setPrompt({ kind: "add", item });
          },
          ...renderScanner ? { renderScanner } : {}
        }
      )
    ] });
  }
  return /* @__PURE__ */ jsxs18(View20, { style: styles19.fill, children: [
    /* @__PURE__ */ jsx21(Gloss, {}),
    /* @__PURE__ */ jsxs18(ScrollView5, { contentContainerStyle: styles19.body, keyboardShouldPersistTaps: "handled", children: [
      note ? /* @__PURE__ */ jsx21(Banner2, { tone: note.tone, children: note.text }) : null,
      flight ? /* @__PURE__ */ jsxs18(View20, { style: styles19.card, children: [
        /* @__PURE__ */ jsx21(MartText, { variant: "title", children: "Not sure this went through" }),
        /* @__PURE__ */ jsx21(MartText, { variant: "body", color: MART.inkMuted, children: `Writing off ${formatQty4(flight.units)} of ${flight.name} got no clear answer. It may already have been taken off the shelf. Check before doing anything else.` }),
        /* @__PURE__ */ jsx21(MartButton, { label: busy ? "Checking\u2026" : "Check now", onPress: () => void checkNow(), disabled: busy, busy }),
        choose ? /* @__PURE__ */ jsxs18(Fragment5, { children: [
          /* @__PURE__ */ jsx21(
            PressableScale,
            {
              onPress: () => {
                keeper.update((latest) => latest ? spoilNotDone(latest, Date.now()) : latest);
                setChoose(false);
                setNote(null);
              },
              scaleTo: 0.98,
              style: styles19.quietBtn,
              accessibilityRole: "button",
              accessibilityLabel: "It did not go through: put it back on the list",
              children: /* @__PURE__ */ jsx21(MartText, { variant: "label", color: MART.inkMuted, style: styles19.actionLabel, children: "It did not go through: put it back on the list" })
            }
          ),
          /* @__PURE__ */ jsx21(
            PressableScale,
            {
              onPress: () => {
                keeper.update((latest) => latest ? spoilDone(latest, Date.now()) : latest);
                setChoose(false);
                setNote(null);
              },
              scaleTo: 0.98,
              style: styles19.quietBtn,
              accessibilityRole: "button",
              accessibilityLabel: "It did go through: take it off the list",
              children: /* @__PURE__ */ jsx21(MartText, { variant: "label", color: MART.inkMuted, style: styles19.actionLabel, children: "It did go through: take it off the list" })
            }
          )
        ] }) : null
      ] }) : null,
      /* @__PURE__ */ jsx21(MartText, { variant: "shelf", color: MART.inkQuiet, style: styles19.eyebrow, children: "WHY WRITE OFF?" }),
      /* @__PURE__ */ jsx21(View20, { style: styles19.chips, children: SPOIL_REASONS.map((option) => {
        const on = reason === option.key;
        const off = busy || !!flight;
        return /* @__PURE__ */ jsx21(
          Pressable8,
          {
            onPress: () => edit((current) => setReason(current, option.key, Date.now())),
            disabled: off,
            accessibilityRole: "button",
            accessibilityState: { selected: on, disabled: off },
            style: [styles19.chip, on && styles19.chipOn, off && styles19.dim],
            children: /* @__PURE__ */ jsx21(
              MartText,
              {
                variant: "label",
                color: on ? onFill(MART.fallbackPrimary).primary : MART.inkMuted,
                style: [styles19.chipLabel, on && styles19.chipLabelOn],
                children: option.label
              }
            )
          },
          option.key
        );
      }) }),
      lines.length === 0 ? /* @__PURE__ */ jsxs18(View20, { style: styles19.empty, children: [
        /* @__PURE__ */ jsx21(MartText, { variant: "title", style: styles19.emptyTitle, children: "Nothing on the list yet" }),
        /* @__PURE__ */ jsx21(MartText, { variant: "meta", color: MART.inkQuiet, style: styles19.emptyCopy, children: "Add spoiled, expired or broken stock, then write it off." })
      ] }) : /* @__PURE__ */ jsx21(View20, { style: styles19.list, children: lines.map((line) => {
        const locked = busy || !!flight && flight.itemId === line.itemId;
        return /* @__PURE__ */ jsxs18(
          Pressable8,
          {
            disabled: locked,
            onPress: () => {
              setNote(null);
              setTyped(formatQty4(line.units).replace(/,/g, ""));
              setPrompt({ kind: "edit", line });
              setView("add");
            },
            accessibilityRole: "button",
            accessibilityLabel: `${line.name}, ${formatQty4(line.units)}`,
            style: [styles19.row, locked && styles19.dim],
            children: [
              /* @__PURE__ */ jsxs18(View20, { style: styles19.rowLeft, children: [
                /* @__PURE__ */ jsx21(MartText, { variant: "heading", numberOfLines: 2, children: line.name }),
                flight && flight.itemId === line.itemId ? /* @__PURE__ */ jsx21(MartText, { variant: "meta", color: MART.warning, children: "Being written off" }) : null
              ] }),
              /* @__PURE__ */ jsx21(MartText, { variant: "price", children: formatQty4(line.units) })
            ]
          },
          line.itemId
        );
      }) }),
      /* @__PURE__ */ jsx21(
        PressableScale,
        {
          onPress: () => {
            setNote(null);
            setPrompt(null);
            setView("add");
          },
          disabled: busy,
          scaleTo: 0.98,
          style: [styles19.quietBtn, styles19.quietFilled, busy && styles19.dim],
          accessibilityRole: "button",
          accessibilityLabel: "Add an item",
          children: /* @__PURE__ */ jsx21(MartText, { variant: "label", color: MART.ink, style: styles19.actionLabel, children: "Add an item" })
        }
      ),
      confirming ? /* @__PURE__ */ jsxs18(View20, { style: styles19.card, children: [
        /* @__PURE__ */ jsx21(MartText, { variant: "body", color: MART.inkMuted, children: `Write off ${lines.length} ${lines.length === 1 ? "item" : "items"} as \u201C${SPOIL_REASONS.find((option) => option.key === reason)?.label ?? ""}\u201D? This lowers the shop's stock records and cannot be undone from the phone.` }),
        /* @__PURE__ */ jsx21(MartButton, { label: busy ? "Working\u2026" : "Yes, write them off", onPress: () => void sendAll(), disabled: busy, busy }),
        /* @__PURE__ */ jsx21(
          PressableScale,
          {
            onPress: () => setConfirming(false),
            disabled: busy,
            scaleTo: 0.98,
            style: [styles19.quietBtn, busy && styles19.dim],
            accessibilityRole: "button",
            accessibilityLabel: "Not yet",
            children: /* @__PURE__ */ jsx21(MartText, { variant: "label", color: MART.inkMuted, style: styles19.actionLabel, children: "Not yet" })
          }
        )
      ] }) : /* @__PURE__ */ jsx21(
        MartButton,
        {
          label: `Write off ${lines.length || ""}`.trim(),
          onPress: () => setConfirming(true),
          disabled: busy || lines.length === 0 || !!flight
        }
      ),
      lines.length > 0 && !flight ? /* @__PURE__ */ jsx21(
        PressableScale,
        {
          onPress: () => edit((current) => clearSpoils(current, Date.now())),
          disabled: busy,
          scaleTo: 0.98,
          style: [styles19.quietBtn, busy && styles19.dim],
          accessibilityRole: "button",
          accessibilityLabel: "Clear the list",
          children: /* @__PURE__ */ jsx21(MartText, { variant: "label", color: MART.danger, style: styles19.actionLabel, children: "Clear the list" })
        }
      ) : null
    ] })
  ] });
}
var styles19 = brandSheet10(() => StyleSheet22.create({
  fill: { flex: 1, backgroundColor: MART.paper },
  body: { padding: SPACE.md, gap: SPACE.md, paddingBottom: SPACE.xxxl },
  pad: { padding: SPACE.md, gap: SPACE.sm },
  card: {
    borderRadius: RADIUS.lg,
    backgroundColor: MART.paperElevated,
    padding: SPACE.md,
    gap: SPACE.sm,
    ...SHADOW.card
  },
  gap: { marginTop: SPACE.sm },
  eyebrow: { letterSpacing: 1.1 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: SPACE.sm },
  chip: {
    minHeight: 36,
    paddingHorizontal: SPACE.lg,
    borderRadius: RADIUS.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: MART.paperSunken
  },
  chipOn: { backgroundColor: MART.fallbackPrimary },
  chipLabel: { fontFamily: FONT.medium, fontWeight: WEIGHT.medium },
  chipLabelOn: { fontFamily: FONT.semibold, fontWeight: WEIGHT.semibold },
  list: { gap: SPACE.sm },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACE.sm,
    minHeight: 56,
    paddingVertical: SPACE.sm,
    paddingHorizontal: SPACE.md,
    borderRadius: RADIUS.md,
    backgroundColor: MART.paperElevated,
    ...SHADOW.card
  },
  rowLeft: { flex: 1, gap: 2 },
  empty: { alignItems: "center", paddingVertical: SPACE.xl, gap: SPACE.sm },
  emptyTitle: { textAlign: "center" },
  emptyCopy: { textAlign: "center", maxWidth: 280 },
  field: {
    minHeight: 52,
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.sm,
    borderRadius: RADIUS.md,
    backgroundColor: MART.paperSunken,
    color: MART.ink,
    fontFamily: FONT.regular,
    fontSize: 17,
    fontWeight: WEIGHT.regular
  },
  quietBtn: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACE.lg
  },
  quietFilled: {
    borderRadius: RADIUS.pill,
    backgroundColor: MART.paperSunken
  },
  dangerBtn: {
    minHeight: 48,
    borderRadius: RADIUS.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: MART.dangerSurface
  },
  actionLabel: { fontFamily: FONT.semibold, fontWeight: WEIGHT.semibold },
  dim: { opacity: 0.5 }
}));

// src/screens/StaffShell.tsx
import React21, { useCallback as useCallback10, useEffect as useEffect18, useMemo as useMemo9, useRef as useRef16, useState as useState19 } from "react";
import { ActivityIndicator as ActivityIndicator4, Alert as Alert3, Linking as Linking3, StyleSheet as StyleSheet28, View as View26 } from "react-native";
import { useFonts } from "expo-font";
import {
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
  Poppins_800ExtraBold
} from "@expo-google-fonts/poppins";
import {
  SchibstedGrotesk_600SemiBold,
  SchibstedGrotesk_700Bold,
  SchibstedGrotesk_800ExtraBold
} from "@expo-google-fonts/schibsted-grotesk";
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold
} from "@expo-google-fonts/plus-jakarta-sans";
import { Text as Text6, theme as theme3, wearShopBrand } from "@kiosk/ui";
import {
  APP_NAMES as APP_NAMES2,
  checkTillRegistration,
  clearKnownStaff,
  createApiClient,
  endSession,
  fetchBranches as fetchBranches2,
  fetchMe,
  fetchPlatformConfig,
  fetchShiftsDisabled,
  forgetKnownStaff,
  forgetTillRegistered,
  getEmbeddedTenantSlug as getEmbeddedTenantSlug3,
  getOrCreateTillDeviceId as getOrCreateTillDeviceId2,
  getTenantDisplayName as getTenantDisplayName2,
  getUnsentSummary as getUnsentSummary2,
  loadKnownStaff,
  parseTenantDeepLink,
  rememberStaff,
  revalidateActive,
  removeKnownStaff,
  requestTillAccess,
  restoreStaffSession,
  shiftsAreDisabled
} from "@kiosk/core";

// src/lib/entry.ts
import {
  appsThatFit,
  fitsApp,
  isApiError,
  isBranchLockedRole
} from "@kiosk/core";

// src/lib/with-timeout.ts
function withTimeout2(work, ms, fallback) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => resolve(fallback), ms);
    work.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });
}

// src/lib/entry.ts
var ENTRY_TIMEOUT_MS = 2e4;
var SECONDARY_TIMEOUT_MS = 8e3;
function notifyOwnerAboutTill(questions, till, branchId) {
  if (!questions.askTillAccess) return;
  if (till !== "not_registered" && till !== "removed") return;
  void questions.askTillAccess(branchId).catch(() => void 0);
}
async function askTill(questions, branchId, limitMs) {
  if (!questions.checkTill) return "unknown";
  try {
    return await withTimeout2(questions.checkTill(branchId), limitMs, "unknown");
  } catch {
    return "unknown";
  }
}
async function shiftsAreOff(questions, limitMs) {
  if (!questions.loadShiftsDisabled) return false;
  try {
    return await withTimeout2(questions.loadShiftsDisabled(), limitMs, false) === true;
  } catch {
    return false;
  }
}
async function branchNameFor(questions, branchId, limitMs) {
  try {
    const branches = await withTimeout2(questions.loadBranches(), limitMs, []);
    return branches.find((branch) => branch.id === branchId)?.name?.trim() || null;
  } catch {
    return null;
  }
}
async function settle(questions, user, branchId, knownName, limitMs) {
  const atTill = questions.usesTill ? questions.usesTill(user) : true;
  const [till, branchName, shiftsDisabled] = await Promise.all([
    atTill ? askTill(questions, branchId, limitMs) : Promise.resolve("unknown"),
    knownName !== void 0 ? Promise.resolve(knownName) : branchNameFor(questions, branchId, limitMs),
    shiftsAreOff(questions, limitMs)
  ]);
  if (till === "removed") {
    notifyOwnerAboutTill(questions, till, branchId);
    return { name: "removed", user, branchId };
  }
  if (till === "shop_off") return { name: "shop_off" };
  if (atTill) notifyOwnerAboutTill(questions, till, branchId);
  return { name: "ready", user, branchId, branchName, shiftsDisabled };
}
async function begin(questions, limitMs) {
  let user;
  try {
    user = await questions.loadMe();
  } catch (error) {
    if (isApiError(error)) {
      if (error.status === 401) return { name: "signed_out" };
      if (error.status === 423) return { name: "shop_off" };
    }
    return { name: "check_failed" };
  }
  if (!user.roleKey) {
    return { name: "no_role", user };
  }
  const carried = [questions.app, ...questions.alsoFits ?? []];
  if (!carried.some((app) => fitsApp(app, user.permissions))) {
    return { name: "wrong_app", user, fits: appsThatFit(user.permissions) };
  }
  if (user.branchId) {
    return settle(questions, user, user.branchId, void 0, limitMs);
  }
  if (isBranchLockedRole(user.roleKey)) {
    return { name: "no_branch_assigned", user };
  }
  let branches;
  try {
    branches = await questions.loadBranches();
  } catch {
    return { name: "branches_failed", user };
  }
  const first = branches[0];
  if (!first) return { name: "no_branch", user };
  if (branches.length === 1) return settle(questions, user, first.id, first.name?.trim() || null, limitMs);
  return { name: "pick_branch", user, branches };
}
function enterApp(questions, limits = {}) {
  return withTimeout2(
    begin(questions, limits.secondaryTimeoutMs ?? SECONDARY_TIMEOUT_MS),
    limits.timeoutMs ?? ENTRY_TIMEOUT_MS,
    { name: "check_failed" }
  );
}
function enterBranch(questions, user, branch, limits = {}) {
  return withTimeout2(
    settle(questions, user, branch.id, branch.name?.trim() || null, limits.secondaryTimeoutMs ?? SECONDARY_TIMEOUT_MS),
    limits.timeoutMs ?? ENTRY_TIMEOUT_MS,
    { name: "check_failed" }
  );
}

// src/lib/notices.ts
import { APP_JOBS, APP_NAMES, describeSetup, plainHost, webHomeForRole } from "@kiosk/core";
function shopWebUrl(host, path = "/") {
  const clean = plainHost(host);
  if (!clean) return void 0;
  const safePath = /^\/(?!\/)[A-Za-z0-9/_?=&.-]*$/.test(path) ? path : "/";
  return `https://${clean}${safePath}`;
}
function joinNames(names) {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}
var TRY_AGAIN = { id: "retry", label: "Try again", primary: true };
var SIGN_OUT = { id: "sign_out", label: "Sign out" };
function describeEntryNotice(stage, context) {
  const shop = context.shopName?.trim() || "this shop";
  const host = plainHost(context.host) ?? void 0;
  switch (stage.name) {
    case "check_failed":
      return {
        title: "Couldn't check your account",
        body: "Check your connection, then try again.",
        actions: [TRY_AGAIN, SIGN_OUT]
      };
    case "branches_failed":
      return {
        title: "Couldn't load your branches",
        body: "Check your connection, then try again.",
        actions: [TRY_AGAIN, SIGN_OUT]
      };
    case "shop_off":
      return {
        title: `${shop} is switched off right now`,
        body: "Ask the owner to contact support.",
        actions: [TRY_AGAIN, SIGN_OUT]
      };
    case "no_role":
      return {
        title: "Your account has no role yet",
        body: "Ask your manager to give your account a role, then sign in again.",
        actions: [{ ...SIGN_OUT, primary: true }]
      };
    case "no_branch_assigned": {
      const step = describeSetup({ requirement: "branch", hint: "assign" }, { web: host });
      return { title: step.title, body: step.body, actions: [{ ...SIGN_OUT, primary: true }] };
    }
    case "no_branch": {
      const step = describeSetup({ requirement: "branch", hint: "none" }, { web: host });
      const webUrl = shopWebUrl(host);
      return {
        title: step.title,
        body: step.body,
        actions: [
          ...webUrl ? [{ id: "open_web", label: `Open ${host}` }] : [],
          { id: "retry", label: "Check again", primary: true },
          SIGN_OUT
        ],
        ...webUrl ? { webUrl } : {}
      };
    }
    case "wrong_app": {
      const home = webHomeForRole(stage.user.roleKey);
      const others = stage.fits.filter((app) => app !== context.app).map((app) => APP_NAMES[app]);
      const lines = [
        `The ${APP_NAMES[context.app]} app is for ${APP_JOBS[context.app]}.`,
        `Your role, ${stage.user.roleName}, works in ${home.where} on the web.`
      ];
      if (others.length > 0) {
        lines.push(`You can use the ${joinNames(others)} app${others.length === 1 ? "" : "s"} instead.`);
      }
      const webUrl = shopWebUrl(host, home.path);
      return {
        title: "This app isn't for your account",
        body: lines.join(" "),
        actions: [...webUrl ? [{ id: "open_web", label: `Open ${host}`, primary: true }] : [], SIGN_OUT],
        ...webUrl ? { webUrl } : {}
      };
    }
    case "removed": {
      const unsent = context.unsentCount ?? 0;
      return {
        title: `This phone was removed from ${shop}`,
        body: [
          "It is no longer a till here.",
          unsent > 0 ? `${unsent === 1 ? "1 sale was" : `${unsent} sales were`} not sent and ${unsent === 1 ? "is" : "are"} still on this phone. Save ${unsent === 1 ? "it" : "them"} before you go.` : "",
          context.pairingEnabled ? "To use it as a till again, pair it with a new code from your manager." : "Ask your manager if it should work as a till again."
        ].filter(Boolean).join(" "),
        actions: [
          ...unsent > 0 ? [{ id: "save_unsent", label: unsent === 1 ? "Save the unsent sale" : "Save the unsent sales", primary: true }] : [],
          ...context.pairingEnabled ? [{ id: "pair", label: "Pair this phone again", primary: unsent === 0 }] : [],
          SIGN_OUT
        ]
      };
    }
  }
}

// src/lib/shell-guards.ts
function sessionLossMatters(stage) {
  return stage !== "signin" && stage !== "pairing" && stage !== "signing_out" && stage !== "restoring";
}
function holdsWork(stage) {
  return stage === "ready" || stage === "checking" || stage === "pick_branch";
}
function mayFollowShopLink(stage, link, here) {
  if (!holdsWork(stage) || !here || !link) return true;
  const slug = link.slug?.trim().toLowerCase();
  const host = link.host?.trim().toLowerCase();
  const sameSlug = !!slug && slug === here.slug.trim().toLowerCase();
  const sameHost = !!host && host === here.host.trim().toLowerCase();
  return sameSlug || sameHost;
}
function judgeSignIn(answerShop, now) {
  if (!answerShop || answerShop !== now.shop) return "drop";
  return now.stage === "signin" ? "use" : "end";
}
function wantsEntryAnswer(started, now) {
  return started.attempt === now.attempt && started.shop === now.shop;
}
function endsSessionOn(stage) {
  return stage === "wrong_app" || stage === "removed" || stage === "no_role" || stage === "no_branch_assigned";
}

// src/screens/NoticeScreen.tsx
import { ScrollView as ScrollView6, StyleSheet as StyleSheet23, View as View21 } from "react-native";
import { Ionicons as Ionicons13 } from "@expo/vector-icons";
import { jsx as jsx22, jsxs as jsxs19 } from "react/jsx-runtime";
function NoticeScreen({ notice, onAction, busy = false }) {
  const brand = MART.fallbackPrimary;
  return /* @__PURE__ */ jsx22(Screen, { children: /* @__PURE__ */ jsxs19(ScrollView6, { contentContainerStyle: styles20.content, keyboardShouldPersistTaps: "handled", children: [
    /* @__PURE__ */ jsxs19(Entrance, { delay: 0, style: styles20.card, children: [
      /* @__PURE__ */ jsx22(View21, { style: [styles20.badge, { backgroundColor: tint(brand, 0.12) }], children: /* @__PURE__ */ jsx22(Ionicons13, { name: "information-circle-outline", size: 30, color: brand }) }),
      /* @__PURE__ */ jsx22(MartText, { variant: "title", accessibilityRole: "header", style: styles20.title, children: notice.title }),
      /* @__PURE__ */ jsx22(MartText, { variant: "body", color: MART.inkMuted, style: styles20.body, children: notice.body }),
      /* @__PURE__ */ jsx22(View21, { style: styles20.actions, children: notice.actions.map((action) => /* @__PURE__ */ jsx22(
        MartButton,
        {
          label: action.label,
          kind: action.primary ? "primary" : "quiet",
          onPress: () => onAction(action.id),
          disabled: busy,
          style: styles20.action
        },
        action.id
      )) })
    ] }),
    /* @__PURE__ */ jsx22(Entrance, { delay: 120, style: styles20.footerMark, children: /* @__PURE__ */ jsx22(PoweredByKiosk, {}) })
  ] }) });
}
var styles20 = StyleSheet23.create({
  content: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: SPACE.xl,
    paddingVertical: SPACE.xxxl,
    gap: SPACE.xxl
  },
  card: {
    alignItems: "center",
    gap: SPACE.lg,
    padding: SPACE.xxl,
    backgroundColor: MART.paperElevated,
    borderRadius: RADIUS.xl,
    borderWidth: StyleSheet23.hairlineWidth,
    borderColor: MART.border,
    shadowColor: MART.ink,
    shadowOpacity: 0.07,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 3
  },
  badge: {
    width: 64,
    height: 64,
    borderRadius: RADIUS.pill,
    alignItems: "center",
    justifyContent: "center"
  },
  title: { textAlign: "center" },
  body: { textAlign: "center" },
  actions: { alignSelf: "stretch", gap: SPACE.sm, marginTop: SPACE.sm },
  action: {},
  footerMark: { alignItems: "center" }
});

// src/screens/PairScreen.tsx
import { useEffect as useEffect14, useMemo as useMemo7, useRef as useRef12, useState as useState15 } from "react";
import { StyleSheet as StyleSheet24, View as View22 } from "react-native";
import { Ionicons as Ionicons14 } from "@expo/vector-icons";
import {
  getOrCreateTillDeviceId,
  parsePairingCode,
  parsePairingScan,
  previewPairing,
  redeemPairing,
  rememberTillRegistered
} from "@kiosk/core";

// src/lib/pair-copy.ts
import { isProvisionalId } from "@kiosk/core";
function describeCodeProblem(parse) {
  switch (parse.kind) {
    case "incomplete":
      return "Enter the whole code from your manager.";
    case "too_long":
      return "That code is too long. Check it and try again.";
    case "invalid_characters":
      return "Codes use letters and numbers, never I, L, O, 0 or 1.";
  }
}
function describePairingFailure(result) {
  switch (result.kind) {
    case "not_found":
      return "We couldn't find that code. Check it, or ask your manager for a new one.";
    case "expired":
      return "That code has expired. Ask your manager for a new one.";
    case "used":
      return "That code was already used. If you just paired this phone, go back and sign in. If not, ask your manager for a new one.";
    case "refused":
      return "That code didn't work. Check it, or ask your manager for a new one.";
    case "rate_limited":
      return result.retryAfterSec ? `Too many tries. Try again in ${result.retryAfterSec} ${result.retryAfterSec === 1 ? "second" : "seconds"}.` : "Too many tries. Try again in a minute.";
    case "offline":
      return "Couldn't reach the server. Check your internet and try again.";
  }
}
function describeWrongShop(codeShopName, openShopName) {
  return `This code is for ${codeShopName}, not ${openShopName}. Ask your manager for a code for ${openShopName}.`;
}
function isSameShop(codeShop, open, codeShopId) {
  const theirs = codeShopId?.trim();
  const ours = open.businessId?.trim();
  if (theirs && ours && !isProvisionalId(ours)) return theirs === ours;
  const named = codeShop.trim().toLowerCase();
  return named.length > 0 && (named === open.host.trim().toLowerCase() || named === open.slug.trim().toLowerCase());
}

// src/screens/PairScreen.tsx
import { brandSheet as brandSheet11 } from "@kiosk/ui";
import { Fragment as Fragment6, jsx as jsx23, jsxs as jsxs20 } from "react/jsx-runtime";
function PairScreen({ baseURL, tenant, renderScanner, onPaired, onCancel }) {
  const [step, setStep] = useState15("enter");
  const [text, setText] = useState15("");
  const [code, setCode] = useState15("");
  const [preview, setPreview] = useState15(null);
  const [message, setMessage] = useState15(null);
  const [busy, setBusy] = useState15(false);
  const mounted = useRef12(true);
  const sending = useRef12(false);
  const brand = MART.fallbackPrimary;
  const initials = useMemo7(() => {
    const parts = tenant.displayName.trim().split(/\s+/).filter(Boolean);
    return (parts[0]?.[0] ?? "K").toUpperCase() + (parts[1]?.[0] ?? "").toUpperCase();
  }, [tenant.displayName]);
  useEffect14(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const look = async (candidate) => {
    if (busy || sending.current) return;
    const parsed = parsePairingCode(candidate);
    if (parsed.kind !== "ok") {
      setMessage(describeCodeProblem(parsed));
      setStep("enter");
      return;
    }
    sending.current = true;
    setBusy(true);
    setMessage(null);
    const found = await previewPairing(parsed.code, baseURL);
    sending.current = false;
    if (!mounted.current) return;
    setBusy(false);
    if (found.kind !== "found") {
      setMessage(describePairingFailure(found));
      setStep("enter");
      return;
    }
    if (!isSameShop(found.preview.shop, tenant, found.preview.shopId)) {
      setMessage(describeWrongShop(found.preview.shopName, tenant.displayName));
      setStep("enter");
      return;
    }
    setCode(parsed.code);
    setPreview(found.preview);
    setStep("confirm");
  };
  const scanned = (scan) => {
    setStep("enter");
    const fromQr = parsePairingScan(scan);
    if (!fromQr) {
      setMessage("That QR code isn't a pairing code. Scan the one your manager made for this phone.");
      return;
    }
    setText(fromQr);
    void look(fromQr);
  };
  const pairNow = async () => {
    if (!preview || busy || sending.current) return;
    sending.current = true;
    setBusy(true);
    setMessage(null);
    try {
      const deviceKey = await getOrCreateTillDeviceId(tenant.businessId);
      if (!deviceKey.trim()) {
        sending.current = false;
        if (!mounted.current) return;
        setBusy(false);
        setMessage("Couldn't set this phone up as a till. Close the app, open it again and try again.");
        return;
      }
      const result = await redeemPairing(code, deviceKey, baseURL);
      sending.current = false;
      if (!mounted.current) return;
      if (result.kind !== "paired") {
        setBusy(false);
        setMessage(describePairingFailure(result));
        setStep(result.kind === "offline" || result.kind === "rate_limited" ? "confirm" : "enter");
        return;
      }
      await rememberTillRegistered(tenant.businessId, preview.branchId).catch(() => void 0);
      onPaired(preview.branchName);
    } catch {
      sending.current = false;
      if (!mounted.current) return;
      setBusy(false);
      setMessage("Couldn't pair this phone. Try again.");
    }
  };
  if (step === "scan" && renderScanner) {
    return /* @__PURE__ */ jsx23(View22, { style: styles21.fill, children: renderScanner({ onScanned: scanned, onCancel: () => setStep("enter") }) });
  }
  const back = step === "confirm" ? () => setStep("enter") : onCancel;
  const backLabel = step === "confirm" ? "Back" : "Cancel";
  return /* @__PURE__ */ jsxs20(
    AuthFrame,
    {
      name: tenant.displayName,
      initials,
      action: { label: backLabel, icon: "chevron-back", onPress: back },
      title: "Pair this phone",
      subtitle: step === "confirm" ? "Check the details, then confirm." : "Make this phone a till for the shop.",
      children: [
        step === "confirm" && preview ? /* @__PURE__ */ jsxs20(View22, { style: styles21.summary, accessibilityLabel: "Pairing details", children: [
          /* @__PURE__ */ jsx23(View22, { style: [styles21.summaryBadge, { backgroundColor: tint(brand, 0.12) }], children: /* @__PURE__ */ jsx23(Ionicons14, { name: "phone-portrait-outline", size: 22, color: brand }) }),
          /* @__PURE__ */ jsx23(MartText, { variant: "meta", color: MART.inkQuiet, children: "This phone will be a till at" }),
          /* @__PURE__ */ jsx23(MartText, { variant: "title", children: preview.shopName }),
          /* @__PURE__ */ jsxs20(View22, { style: styles21.summaryRows, children: [
            /* @__PURE__ */ jsx23(SummaryRow, { icon: "git-branch-outline", label: "Branch", value: preview.branchName }),
            /* @__PURE__ */ jsx23(SummaryRow, { icon: "person-outline", label: "You sign in as", value: preview.roleName }),
            preview.tillName ? /* @__PURE__ */ jsx23(SummaryRow, { icon: "pricetag-outline", label: "Till name", value: preview.tillName }) : null
          ] })
        ] }) : /* @__PURE__ */ jsx23(
          Field,
          {
            on: "tile",
            label: "Pairing code",
            icon: "key-outline",
            placeholder: "Enter the code",
            value: text,
            onChangeText: (value) => {
              setText(value);
              if (message) setMessage(null);
            },
            hint: `Your manager made this code${renderScanner ? ", or scan their QR code below" : " for this phone"}.`,
            autoCapitalize: "characters",
            autoCorrect: false,
            autoComplete: "off",
            maxLength: 24,
            returnKeyType: "go",
            onSubmitEditing: () => void look(text),
            editable: !busy,
            style: styles21.codeInput,
            accessibilityLabel: "Pairing code"
          }
        ),
        message ? /* @__PURE__ */ jsx23(AuthMessage, { tone: "problem", children: message }) : null,
        step === "confirm" ? /* @__PURE__ */ jsx23(
          MartButton,
          {
            label: busy ? "Pairing\u2026" : "Pair this phone",
            busy,
            onPress: () => void pairNow(),
            disabled: busy
          }
        ) : /* @__PURE__ */ jsxs20(Fragment6, { children: [
          /* @__PURE__ */ jsx23(
            MartButton,
            {
              label: busy ? "Checking\u2026" : "Continue",
              busy,
              onPress: () => void look(text),
              disabled: busy || text.trim().length === 0
            }
          ),
          renderScanner ? /* @__PURE__ */ jsx23(MartButton, { label: "Scan QR code", kind: "quiet", onPress: () => setStep("scan"), disabled: busy }) : null
        ] })
      ]
    }
  );
}
function SummaryRow({
  icon,
  label,
  value
}) {
  return /* @__PURE__ */ jsxs20(View22, { style: styles21.summaryRow, children: [
    /* @__PURE__ */ jsx23(Ionicons14, { name: icon, size: 18, color: MART.inkQuiet }),
    /* @__PURE__ */ jsx23(MartText, { variant: "meta", color: MART.inkQuiet, style: styles21.summaryRowLabel, children: label }),
    /* @__PURE__ */ jsx23(MartText, { variant: "label", numberOfLines: 1, style: styles21.summaryRowValue, children: value })
  ] });
}
var styles21 = brandSheet11(() => StyleSheet24.create({
  fill: { flex: 1 },
  codeInput: { letterSpacing: 2 },
  summary: {
    gap: SPACE.sm,
    padding: SPACE.lg,
    borderRadius: RADIUS.lg,
    backgroundColor: MART.paper
  },
  summaryBadge: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.pill,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACE.xs
  },
  summaryRows: { gap: SPACE.sm, marginTop: SPACE.sm },
  summaryRow: { flexDirection: "row", alignItems: "center", gap: SPACE.sm },
  summaryRowLabel: { width: 112 },
  summaryRowValue: { flex: 1, minWidth: 0, textAlign: "right" }
}));

// src/screens/SignInScreen.tsx
import { useEffect as useEffect15, useMemo as useMemo8, useRef as useRef13, useState as useState16 } from "react";
import { AccessibilityInfo as AccessibilityInfo5, Animated as Animated7, Pressable as Pressable9, StyleSheet as StyleSheet25, View as View23 } from "react-native";

// src/lib/till-request.ts
import { Linking as Linking2 } from "react-native";
function tillRequestMessage(ask) {
  const where = [ask.shopName, ask.branchName].filter(Boolean).join(" \xB7 ");
  return [
    `Hello \u2014 this phone is not registered as a till${where ? ` at ${where}` : ""}.`,
    `${ask.reason}`,
    "Please register it in Kiosk \u2192 Business \u2192 Tills, or send me a pairing code so I can add it here."
  ].join("\n\n");
}
function whatsappLink(ask) {
  const text = encodeURIComponent(tillRequestMessage(ask));
  const digits = (ask.ownerPhone ?? "").replace(/[^0-9]/g, "");
  return digits ? `https://wa.me/${digits}?text=${text}` : `https://wa.me/?text=${text}`;
}
function emailLink(ask) {
  const subject = encodeURIComponent(`Register this till${ask.shopName ? ` \u2014 ${ask.shopName}` : ""}`);
  const body = encodeURIComponent(tillRequestMessage(ask));
  return `mailto:?subject=${subject}&body=${body}`;
}
async function askOwner(channel, ask) {
  const url = channel === "whatsapp" ? whatsappLink(ask) : emailLink(ask);
  try {
    await Linking2.openURL(url);
    return true;
  } catch {
    return false;
  }
}

// src/screens/SignInScreen.tsx
import { Ionicons as Ionicons15 } from "@expo/vector-icons";
import {
  loginWithPassword as loginWithPassword2,
  loginWithPin as loginWithPin2,
  resendVerificationEmail
} from "@kiosk/core";

// src/lib/sign-in-form.ts
var PIN_MIN_LENGTH = 4;
var PIN_MAX_LENGTH = 6;
var EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function cleanPin(text) {
  return text.replace(/\D/g, "").slice(0, PIN_MAX_LENGTH);
}
function cleanEmail(text) {
  return text.trim().toLowerCase();
}
function isEmailComplete(text) {
  const email = cleanEmail(text);
  return email.length <= 191 && EMAIL_SHAPE.test(email);
}
function canSubmitSignIn(input) {
  if (!isEmailComplete(input.email)) return false;
  if (input.method === "pin") {
    return input.pin.length >= PIN_MIN_LENGTH && input.pin.length <= PIN_MAX_LENGTH && /^\d+$/.test(input.pin);
  }
  return input.password.length > 0;
}

// src/lib/sign-in-problems.ts
import { cleanDisplayText, isApiError as isApiError2 } from "@kiosk/core";
var LOCK_HINT_AFTER = 3;
var NO_WRONG_TRIES = { email: "", count: 0 };
function countWrongTries(before, email, kind) {
  if (kind !== "wrong_credentials") return before;
  return { email, count: (before.email === email ? before.count : 0) + 1 };
}
function isNetworkFailure(error) {
  if (error instanceof TypeError) return true;
  return error instanceof Error && error.name === "AbortError";
}
function describeSignInProblem(error, context) {
  const shop = cleanDisplayText(context.shopName, 60) || "this shop";
  if (!isApiError2(error)) {
    if (isNetworkFailure(error)) {
      return { kind: "no_connection", message: "No connection. Check your internet and try again.", clearSecret: false };
    }
    return { kind: "unknown", message: "Couldn't sign in. Try again.", clearSecret: false };
  }
  const { status, code } = error;
  if (code === "till_not_registered") {
    return {
      kind: "not_approved_till",
      message: `This phone isn't approved as a till at ${shop} yet. Your manager has been asked to approve it. Try again after they do.`,
      clearSecret: false,
      ...context.pairingEnabled ? { action: "pair" } : {}
    };
  }
  if (code === void 0 && status === 403 && context.method === "pin") {
    return {
      kind: "not_approved_till",
      message: `Your sign-in was refused. This phone may not be approved as a till at ${shop} yet (if so, your manager has been asked to approve it), or your account may not be active yet. Ask your manager if it keeps happening.`,
      clearSecret: false,
      ...context.pairingEnabled ? { action: "pair" } : {}
    };
  }
  if (code === "email_not_verified" || code === void 0 && status === 403 && context.method === "password") {
    return {
      kind: "email_not_verified",
      message: "Your email isn't verified yet. Open the link we sent you, then try again.",
      clearSecret: false,
      action: "resend_verification"
    };
  }
  if (status === 401) {
    const locked = (context.failedTries ?? 0) >= LOCK_HINT_AFTER;
    const said = context.method === "pin" ? "That email and PIN don't match." : "That email and password don't match.";
    return {
      kind: "wrong_credentials",
      message: locked ? `${said} If it keeps happening, your account may be locked: ask your manager.` : `${said} Try again.`,
      clearSecret: true
    };
  }
  if (status === 423) {
    return {
      kind: "shop_off",
      message: `${shop} is switched off right now. Ask the owner to contact support.`,
      clearSecret: false
    };
  }
  if (status === 429) {
    return { kind: "too_many", message: "Too many tries. Wait a minute, then try again.", clearSecret: false };
  }
  if (status >= 500 || status === 408) {
    return { kind: "server_down", message: "The server isn't answering right now. Try again in a moment.", clearSecret: false };
  }
  if (status === 400) {
    const said = cleanDisplayText(error.message, 160);
    if (said) {
      return { kind: "rejected", message: said, clearSecret: false };
    }
  }
  return { kind: "unknown", message: "Couldn't sign in. Try again.", clearSecret: false };
}

// src/screens/SignInScreen.tsx
import { brandSheet as brandSheet12 } from "@kiosk/ui";
import { jsx as jsx24, jsxs as jsxs21 } from "react/jsx-runtime";
function SignInScreen({
  baseURL,
  shop,
  shopName,
  allowPassword = false,
  pairingEnabled = false,
  knownStaff,
  notice,
  onSignedIn,
  onForgetStaff,
  onPair,
  onChangeStore
}) {
  const [email, setEmail] = useState16("");
  const [pin, setPin] = useState16("");
  const [password, setPassword] = useState16("");
  const [method, setMethod] = useState16("password");
  const [busy, setBusy] = useState16(false);
  const [problem, setProblem] = useState16(null);
  const [resent, setResent] = useState16(null);
  const secretInput = useRef13(null);
  const mounted = useRef13(true);
  const sending = useRef13(false);
  const wrongTries = useRef13(NO_WRONG_TRIES);
  const [showSecret, setShowSecret] = useState16(false);
  const shake = useRef13(new Animated7.Value(0)).current;
  useEffect15(() => {
    if (!problem) return;
    let cancelled = false;
    void AccessibilityInfo5.isReduceMotionEnabled().then((reduce) => {
      if (cancelled || reduce) return;
      shake.setValue(0);
      Animated7.sequence(
        [8, -7, 5, -3, 0].map(
          (toValue) => Animated7.timing(shake, { toValue, duration: 55, useNativeDriver: true })
        )
      ).start();
    });
    return () => {
      cancelled = true;
    };
  }, [problem, shake]);
  useEffect15(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const typed = cleanEmail(email);
  const known = knownStaff.find((person) => person.email === typed);
  const greeting = useMemo8(() => {
    const hour = (/* @__PURE__ */ new Date()).getHours();
    return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  }, []);
  const firstName = known?.name?.trim().split(/\s+/)[0] ?? null;
  const ask = {
    shopName: shopName ?? shop,
    branchName: null,
    reason: problem?.kind === "not_approved_till" ? problem.message : "This phone cannot sell until it is registered as a till."
  };
  const ready = canSubmitSignIn({ method, email, pin, password });
  const brand = MART.fallbackPrimary;
  const on = onFill(brand);
  const initials = useMemo8(() => {
    const parts = (shopName ?? "").trim().split(/\s+/).filter(Boolean);
    return (parts[0]?.[0] ?? "K").toUpperCase() + (parts[1]?.[0] ?? "").toUpperCase();
  }, [shopName]);
  const submit = async () => {
    if (!ready || busy || sending.current) return;
    sending.current = true;
    const startedFor = shop;
    setBusy(true);
    setProblem(null);
    setResent(null);
    try {
      const result = method === "pin" ? await loginWithPin2(baseURL, typed, pin) : await loginWithPassword2(baseURL, typed, password);
      onSignedIn({ user: result.user, email: typed, shop: startedFor });
    } catch (error) {
      if (!mounted.current) return;
      const context = { method, shopName: shopName ?? void 0, pairingEnabled };
      wrongTries.current = countWrongTries(wrongTries.current, typed, describeSignInProblem(error, context).kind);
      const found = describeSignInProblem(error, {
        ...context,
        failedTries: wrongTries.current.email === typed ? wrongTries.current.count : 0
      });
      setProblem(found);
      if (found.clearSecret) {
        setPin("");
        setPassword("");
        secretInput.current?.focus();
      }
    } finally {
      sending.current = false;
      if (mounted.current) setBusy(false);
    }
  };
  const resend = async () => {
    if (!isEmailComplete(typed) || busy) return;
    setBusy(true);
    try {
      await resendVerificationEmail(baseURL, typed);
      if (mounted.current) setResent("Sent. Check your email for the link.");
    } catch {
      if (mounted.current) setResent("Couldn't send it. Try again in a minute.");
    } finally {
      if (mounted.current) setBusy(false);
    }
  };
  const pick = (person) => {
    setEmail(person.email);
    setProblem(null);
    setResent(null);
    setTimeout(() => secretInput.current?.focus(), 0);
  };
  const notYou = () => {
    if (!known) return;
    onForgetStaff?.(known.email);
    setEmail("");
    setPin("");
    setPassword("");
    setProblem(null);
  };
  const switchMethod = () => {
    setMethod((current) => current === "pin" ? "password" : "pin");
    setPin("");
    setPassword("");
    setShowSecret(false);
    setProblem(null);
    setResent(null);
  };
  const title = firstName ? `${greeting}, ${firstName}` : greeting;
  const people = knownStaff.slice(0, 3);
  const secretTrailing = /* @__PURE__ */ jsx24(
    Pressable9,
    {
      onPress: () => setShowSecret((shown) => !shown),
      accessibilityRole: "button",
      accessibilityLabel: showSecret ? "Hide what you typed" : "Show what you typed",
      hitSlop: 10,
      style: ({ pressed }) => [styles22.eye, pressed && styles22.pressed],
      children: /* @__PURE__ */ jsx24(Ionicons15, { name: showSecret ? "eye-off-outline" : "eye-outline", size: 20, color: MART.inkQuiet })
    }
  );
  return /* @__PURE__ */ jsxs21(
    AuthFrame,
    {
      name: shopName ?? "Your shop",
      initials,
      action: onChangeStore ? { label: "Change", icon: "swap-horizontal", onPress: onChangeStore, accessibilityLabel: "Change store" } : null,
      title,
      subtitle: "Sign in to continue",
      footerNote: "Forgot your PIN? Ask the shop owner to reset it.",
      footerExtra: pairingEnabled && onPair && problem?.action !== "pair" ? /* @__PURE__ */ jsxs21(Pressable9, { onPress: onPair, accessibilityRole: "button", accessibilityLabel: "Pair this phone with a code", hitSlop: 8, style: styles22.pairLink, children: [
        /* @__PURE__ */ jsx24(Ionicons15, { name: "qr-code-outline", size: 15, color: MART.info }),
        /* @__PURE__ */ jsx24(MartText, { variant: "meta", style: styles22.link, children: "New phone? Pair it with a code" })
      ] }) : null,
      children: [
        notice ? /* @__PURE__ */ jsx24(AuthMessage, { tone: "info", children: notice }) : null,
        people.length > 0 ? /* @__PURE__ */ jsxs21(Entrance, { delay: 140, style: styles22.people, children: [
          /* @__PURE__ */ jsx24(MartText, { variant: "meta", color: MART.inkQuiet, style: styles22.sectionLabel, children: "ON THIS PHONE" }),
          people.map((person) => {
            const chosen = typed === person.email;
            const parts = (person.name || person.email).trim().split(/\s+/).filter(Boolean);
            const mark = (parts[0]?.[0] ?? "?").toUpperCase();
            return /* @__PURE__ */ jsxs21(
              PressableScale,
              {
                scaleTo: 0.98,
                onPress: () => pick(person),
                disabled: busy,
                accessibilityRole: "button",
                accessibilityLabel: `Sign in as ${person.name || person.email}`,
                accessibilityState: { selected: chosen },
                style: [styles22.person, chosen && { borderColor: brand, backgroundColor: tint(brand, 0.06) }],
                children: [
                  /* @__PURE__ */ jsx24(View23, { style: [styles22.personMark, chosen && { backgroundColor: brand }], children: /* @__PURE__ */ jsx24(MartText, { variant: "label", color: chosen ? on.primary : MART.inkMuted, children: mark }) }),
                  /* @__PURE__ */ jsxs21(View23, { style: styles22.personText, children: [
                    /* @__PURE__ */ jsx24(MartText, { variant: "label", numberOfLines: 1, children: person.name || person.email }),
                    person.name ? /* @__PURE__ */ jsx24(MartText, { variant: "meta", color: MART.inkQuiet, numberOfLines: 1, ellipsizeMode: "middle", children: person.email }) : null
                  ] }),
                  /* @__PURE__ */ jsx24(
                    Ionicons15,
                    {
                      name: chosen ? "checkmark-circle" : "chevron-forward",
                      size: chosen ? 20 : 16,
                      color: chosen ? brand : MART.inkQuiet
                    }
                  )
                ]
              },
              person.email
            );
          }),
          known ? /* @__PURE__ */ jsx24(
            Pressable9,
            {
              onPress: notYou,
              accessibilityRole: "button",
              accessibilityLabel: "Not you? Remove from this phone",
              hitSlop: 8,
              style: styles22.notYou,
              children: /* @__PURE__ */ jsx24(MartText, { variant: "meta", style: styles22.link, children: "Not you? Remove from this phone" })
            }
          ) : null
        ] }) : null,
        /* @__PURE__ */ jsx24(Entrance, { delay: people.length > 0 ? 190 : 140, children: /* @__PURE__ */ jsx24(
          Field,
          {
            on: "tile",
            label: "Email",
            icon: "mail-outline",
            placeholder: "you@shop.co.ke",
            value: email,
            onChangeText: (text) => {
              setEmail(text);
              if (problem) setProblem(null);
            },
            autoCapitalize: "none",
            autoCorrect: false,
            autoComplete: "email",
            keyboardType: "email-address",
            textContentType: "username",
            returnKeyType: "next",
            onSubmitEditing: () => secretInput.current?.focus(),
            editable: !busy,
            accessibilityLabel: "Email"
          }
        ) }),
        /* @__PURE__ */ jsx24(Entrance, { delay: people.length > 0 ? 240 : 190, children: method === "pin" ? /* @__PURE__ */ jsx24(
          Field,
          {
            ref: secretInput,
            on: "tile",
            label: "PIN",
            icon: "keypad-outline",
            placeholder: "\u2022\u2022\u2022\u2022",
            value: pin,
            onChangeText: (text) => {
              setPin(cleanPin(text));
              if (problem) setProblem(null);
            },
            secureTextEntry: !showSecret,
            keyboardType: "number-pad",
            maxLength: 6,
            autoComplete: "off",
            importantForAutofill: "no",
            returnKeyType: "go",
            onSubmitEditing: submit,
            editable: !busy,
            accessibilityLabel: "PIN",
            trailing: secretTrailing
          }
        ) : /* @__PURE__ */ jsx24(
          Field,
          {
            ref: secretInput,
            on: "tile",
            label: "Password",
            icon: "lock-closed-outline",
            placeholder: "Your password",
            value: password,
            onChangeText: (text) => {
              setPassword(text);
              if (problem) setProblem(null);
            },
            secureTextEntry: !showSecret,
            autoCapitalize: "none",
            autoCorrect: false,
            autoComplete: "off",
            textContentType: "none",
            importantForAutofill: "no",
            returnKeyType: "go",
            onSubmitEditing: submit,
            editable: !busy,
            accessibilityLabel: "Password",
            trailing: secretTrailing
          }
        ) }),
        problem ? /* @__PURE__ */ jsxs21(
          Animated7.View,
          {
            accessibilityLiveRegion: "polite",
            style: [styles22.problemBox, { transform: [{ translateX: shake }] }],
            children: [
              /* @__PURE__ */ jsxs21(View23, { style: styles22.problemHead, children: [
                /* @__PURE__ */ jsx24(Ionicons15, { name: "alert-circle", size: 18, color: MART.danger }),
                /* @__PURE__ */ jsx24(MartText, { variant: "body", color: MART.danger, style: styles22.boxText, children: problem.message })
              ] }),
              problem.kind === "not_approved_till" ? /* @__PURE__ */ jsxs21(View23, { style: styles22.askRow, children: [
                /* @__PURE__ */ jsxs21(
                  Pressable9,
                  {
                    onPress: () => void askOwner("whatsapp", ask),
                    accessibilityRole: "button",
                    accessibilityLabel: "Ask the owner on WhatsApp",
                    style: ({ pressed }) => [styles22.askBtn, pressed && styles22.pressed],
                    children: [
                      /* @__PURE__ */ jsx24(Ionicons15, { name: "logo-whatsapp", size: 16, color: MART.fallbackPrimary }),
                      /* @__PURE__ */ jsx24(MartText, { variant: "label", color: MART.fallbackPrimary, children: "WhatsApp the owner" })
                    ]
                  }
                ),
                /* @__PURE__ */ jsxs21(
                  Pressable9,
                  {
                    onPress: () => void askOwner("email", ask),
                    accessibilityRole: "button",
                    accessibilityLabel: "Ask the owner by email",
                    style: ({ pressed }) => [styles22.askBtn, pressed && styles22.pressed],
                    children: [
                      /* @__PURE__ */ jsx24(Ionicons15, { name: "mail-outline", size: 16, color: MART.fallbackPrimary }),
                      /* @__PURE__ */ jsx24(MartText, { variant: "label", color: MART.fallbackPrimary, children: "Email" })
                    ]
                  }
                )
              ] }) : null,
              problem.action === "resend_verification" ? /* @__PURE__ */ jsx24(MartButton, { label: "Send the link again", kind: "quiet", onPress: resend, disabled: busy }) : null,
              problem.action === "pair" && onPair ? /* @__PURE__ */ jsx24(MartButton, { label: "Pair this phone", kind: "quiet", onPress: onPair, disabled: busy }) : null,
              resent ? /* @__PURE__ */ jsx24(MartText, { variant: "meta", color: MART.inkQuiet, children: resent }) : null
            ]
          }
        ) : null,
        /* @__PURE__ */ jsxs21(Entrance, { delay: people.length > 0 ? 290 : 240, style: styles22.actions, children: [
          /* @__PURE__ */ jsx24(MartButton, { label: busy ? "Signing in\u2026" : "Sign in", busy, onPress: submit, disabled: !ready || busy }),
          allowPassword ? /* @__PURE__ */ jsxs21(
            Pressable9,
            {
              onPress: switchMethod,
              disabled: busy,
              accessibilityRole: "button",
              hitSlop: 6,
              style: ({ pressed }) => [styles22.switchLink, pressed && styles22.pressed],
              children: [
                /* @__PURE__ */ jsx24(
                  Ionicons15,
                  {
                    name: method === "pin" ? "lock-closed-outline" : "keypad-outline",
                    size: 15,
                    color: MART.inkMuted
                  }
                ),
                /* @__PURE__ */ jsx24(MartText, { variant: "label", color: MART.inkMuted, children: method === "pin" ? "Use password instead" : "Use PIN instead" })
              ]
            }
          ) : null
        ] })
      ]
    }
  );
}
var styles22 = brandSheet12(() => StyleSheet25.create({
  people: { gap: SPACE.sm },
  sectionLabel: { letterSpacing: 0.8, marginLeft: SPACE.xs },
  person: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACE.md,
    minHeight: 56,
    paddingVertical: SPACE.sm,
    paddingHorizontal: SPACE.md,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: MART.border,
    backgroundColor: MART.paperElevated
  },
  personMark: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: MART.paperSunken
  },
  personText: { flex: 1, minWidth: 0 },
  notYou: { alignSelf: "flex-start", minHeight: 28, justifyContent: "center", marginLeft: SPACE.xs },
  link: { color: MART.info, fontFamily: TYPE.label.fontFamily },
  eye: { padding: SPACE.xs },
  problemBox: {
    gap: SPACE.sm,
    padding: SPACE.md,
    borderRadius: RADIUS.md,
    backgroundColor: MART.dangerSurface
  },
  problemHead: { flexDirection: "row", alignItems: "flex-start", gap: SPACE.sm },
  boxText: { flex: 1 },
  askRow: { flexDirection: "row", flexWrap: "wrap", gap: SPACE.sm },
  askBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 44,
    paddingHorizontal: SPACE.md,
    borderRadius: RADIUS.pill,
    backgroundColor: tint(MART.fallbackPrimary, 0.08)
  },
  actions: { gap: SPACE.xs, marginTop: SPACE.xs },
  switchLink: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    gap: 6,
    minHeight: 44,
    paddingHorizontal: SPACE.md
  },
  pressed: { opacity: 0.6 },
  pairLink: { flexDirection: "row", alignItems: "center", gap: 6, minHeight: 44 }
}));

// src/screens/ShopSignUpScreen.tsx
import { useEffect as useEffect16, useRef as useRef14, useState as useState17 } from "react";
import { AccessibilityInfo as AccessibilityInfo6, Animated as Animated8, FlatList as FlatList2, Modal as Modal3, Pressable as Pressable10, StyleSheet as StyleSheet26, TextInput as TextInput8, View as View24 } from "react-native";
import { Ionicons as Ionicons16 } from "@expo/vector-icons";
import {
  ApiError,
  cleanShopHandle,
  createShop,
  fetchSelfServeCountries,
  isShopHandleUsable,
  loadActiveStore,
  loginWithPassword as loginWithPassword3,
  openStore as openStore2,
  registerAccount,
  resendVerificationEmail as resendVerificationEmail2,
  shopHandleFromName,
  tenantHostSuffix,
  verifyEmailCode
} from "@kiosk/core";
import { brandSheet as brandSheet13 } from "@kiosk/ui";
import { jsx as jsx25, jsxs as jsxs22 } from "react/jsx-runtime";
var PASSWORD_MIN = 8;
var CODE_LENGTH = 6;
var CELEBRATE_MS = 3200;
var WINS = ["Shop created", "You\u2019re the owner", "Ready to sell"];
var STAGES = [
  { icon: "storefront", label: "Shop" },
  { icon: "person", label: "You" },
  { icon: "mail", label: "Confirm" }
];
function problemWords(error, fallback) {
  if (error instanceof ApiError) {
    if (error.foreign) return "Cannot reach Kiosk. Check your connection and try again.";
    return error.message || fallback;
  }
  if (error instanceof Error && error.name === "AbortError") return "That took too long. Check your connection and try again.";
  if (error instanceof TypeError) return "Cannot reach Kiosk. Check your connection and try again.";
  return error instanceof Error && error.message ? error.message : fallback;
}
function ShopSignUpScreen({ baseURL, onCancel, onDone }) {
  const [step, setStepRaw] = useState17("shop");
  const [heading, setHeading] = useState17("right");
  const setStep = (next) => {
    const order = ["shop", "account", "code"];
    setHeading(order.indexOf(next) >= order.indexOf(step) ? "right" : "left");
    setStepRaw(next);
  };
  const [busy, setBusy] = useState17(false);
  const [problem, setProblem] = useState17(null);
  const [note, setNote] = useState17(null);
  const [shopName, setShopName] = useState17("");
  const [typedHandle, setTypedHandle] = useState17(null);
  const [countries, setCountries] = useState17([]);
  const [country, setCountry] = useState17("KE");
  const [pickingCountry, setPickingCountry] = useState17(false);
  const [countrySearch, setCountrySearch] = useState17("");
  const [name, setName] = useState17("");
  const [email, setEmail] = useState17("");
  const [password, setPassword] = useState17("");
  const [showPassword, setShowPassword] = useState17(false);
  const [code, setCode] = useState17("");
  const [opened, setOpened] = useState17(null);
  const codeInput = useRef14(null);
  const made = useRef14(null);
  const registered = useRef14(null);
  const sending = useRef14(false);
  const mounted = useRef14(true);
  const shake = useRef14(new Animated8.Value(0)).current;
  const nameInput = useRef14(null);
  const emailInput = useRef14(null);
  const passwordInput = useRef14(null);
  useEffect16(() => {
    mounted.current = true;
    void fetchSelfServeCountries(baseURL).then((list) => {
      if (mounted.current && list.length > 0) setCountries(list);
    });
    return () => {
      mounted.current = false;
    };
  }, [baseURL]);
  useEffect16(() => {
    if (!problem) return;
    let cancelled = false;
    void AccessibilityInfo6.isReduceMotionEnabled().then((reduce) => {
      if (cancelled || reduce) return;
      shake.setValue(0);
      Animated8.sequence(
        [8, -7, 5, -3, 0].map((toValue) => Animated8.timing(shake, { toValue, duration: 55, useNativeDriver: true }))
      ).start();
    });
    return () => {
      cancelled = true;
    };
  }, [problem, shake]);
  const handle = typedHandle !== null && typedHandle.trim() ? cleanShopHandle(typedHandle) : shopHandleFromName(shopName);
  const suffix = tenantHostSuffix().trim().replace(/^\./, "") || "kiosk.ke";
  const typedEmail = email.trim().toLowerCase();
  const shopReady = shopName.trim().length >= 2 && isShopHandleUsable(handle);
  const accountReady = name.trim().length >= 2 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(typedEmail) && password.length >= PASSWORD_MIN;
  const codeReady = new RegExp(`^\\d{${CODE_LENGTH}}$`).test(code);
  const chosen = countries.find((c) => c.countryCode === country);
  const run = async (work, fallback) => {
    if (busy || sending.current) return;
    sending.current = true;
    setBusy(true);
    setProblem(null);
    try {
      await work();
    } catch (error) {
      if (mounted.current) setProblem(problemWords(error, fallback));
    } finally {
      sending.current = false;
      if (mounted.current) setBusy(false);
    }
  };
  const toAccount = () => {
    if (!shopReady) return;
    setProblem(null);
    setStep("account");
    setTimeout(() => nameInput.current?.focus(), 350);
  };
  const stillOnNewShop = async (tenant) => {
    const open = await loadActiveStore();
    if (open?.businessId !== tenant.businessId) {
      throw new Error("Another shop was opened on this phone. Go back and start again.");
    }
  };
  const finish = async (tenant) => {
    if (mounted.current) setOpened(tenant);
  };
  const handedOver = useRef14(false);
  const stepInside = (tenant) => {
    if (handedOver.current || !mounted.current) return;
    handedOver.current = true;
    onDone(tenant);
  };
  useEffect16(() => {
    if (!opened) return void 0;
    const timer = setTimeout(() => stepInside(opened), CELEBRATE_MS);
    return () => clearTimeout(timer);
  }, [opened]);
  const createAccount = () => run(async () => {
    let current = made.current;
    if (!current) {
      const shop = await createShop(baseURL, { name: shopName, handle, countryCode: country });
      const opened2 = await openStore2(shop.slug, baseURL, { audience: "staff" });
      if (opened2.kind !== "opened" || opened2.store.businessId !== shop.tenantId) {
        throw new Error(`${shop.name} was created, but this phone could not open it. Find it by its address, ${shop.slug}.${suffix}.`);
      }
      current = { shop, tenant: opened2.store };
      made.current = current;
    }
    await stillOnNewShop(current.tenant);
    const done = registered.current;
    if (done) {
      if (done.email !== typedEmail) {
        throw new Error(`The owner account is ${done.email}. ${done.active ? "Sign in with it." : "Enter the code sent there."}`);
      }
      if (done.active) {
        await loginWithPassword3(baseURL, typedEmail, password);
        await finish(current.tenant);
      } else if (mounted.current) {
        setStep("code");
      }
      return;
    }
    const result = await registerAccount(baseURL, name.trim(), typedEmail, password, {
      ownerClaimToken: current.shop.ownerClaimToken
    });
    const active = result.status.toLowerCase() === "active";
    registered.current = { email: typedEmail, active };
    if (active) {
      await loginWithPassword3(baseURL, typedEmail, password);
      await finish(current.tenant);
      return;
    }
    if (!mounted.current) return;
    setNote(`We sent a ${CODE_LENGTH}-digit code to ${typedEmail}. Check your inbox and spam.`);
    setStep("code");
    setTimeout(() => codeInput.current?.focus(), 400);
  }, "Could not create your shop. Try again.");
  const verify = () => run(async () => {
    const current = made.current;
    if (!current) throw new Error("Start again from the shop name.");
    await stillOnNewShop(current.tenant);
    try {
      await verifyEmailCode(baseURL, typedEmail, code);
    } catch (error) {
      if (mounted.current) {
        setCode("");
        setTimeout(() => codeInput.current?.focus(), 250);
      }
      throw error;
    }
    await finish(current.tenant);
  }, "That code did not work. Check it and try again.");
  const lastSent = useRef14("");
  useEffect16(() => {
    if (code.length < CODE_LENGTH) lastSent.current = "";
    if (step !== "code" || !codeReady || busy || opened || lastSent.current === code) return;
    lastSent.current = code;
    void verify();
  }, [code, codeReady, step, busy, opened]);
  const resend = () => run(async () => {
    await resendVerificationEmail2(baseURL, typedEmail);
    if (mounted.current) setNote(`A new code is on its way to ${typedEmail}.`);
  }, "Couldn't send a new code. Try again in a minute.");
  const back = () => {
    if (busy || sending.current) return;
    setProblem(null);
    if (step === "code") {
      setStep("account");
      return;
    }
    if (step === "account") {
      setStep("shop");
      return;
    }
    onCancel();
  };
  const titles = {
    shop: { title: "Let's open your shop", subtitle: "Give it a name. We\u2019ll handle the rest." },
    account: { title: "Who\u2019s the boss?", subtitle: `That\u2019s you, the owner of ${shopName.trim() || "the shop"}.` },
    code: { title: "Last step!", subtitle: `Pop in the ${CODE_LENGTH}-digit code we sent to ${typedEmail}.` }
  };
  const stepIndex = step === "shop" ? 0 : step === "account" ? 1 : 2;
  const problemBox = problem ? /* @__PURE__ */ jsx25(Animated8.View, { style: { transform: [{ translateX: shake }] }, children: /* @__PURE__ */ jsx25(AuthMessage, { tone: "problem", children: problem }) }) : null;
  return /* @__PURE__ */ jsxs22(
    AuthFrame,
    {
      name: "Kiosk",
      icon: "storefront-outline",
      action: {
        label: step === "shop" ? "Cancel" : "Back",
        icon: "chevron-back",
        onPress: back,
        accessibilityLabel: step === "shop" ? "Cancel and go back to finding a shop" : "Back"
      },
      title: titles[step].title,
      subtitle: titles[step].subtitle,
      footerNote: step === "shop" ? "Already work at a shop? Go back and find it instead." : null,
      overlay: opened ? /* @__PURE__ */ jsxs22(View24, { style: styles23.party, accessibilityViewIsModal: true, accessibilityLiveRegion: "assertive", children: [
        /* @__PURE__ */ jsx25(Confetti, {}),
        /* @__PURE__ */ jsx25(PopIn, { show: true, style: styles23.partyBadge, children: /* @__PURE__ */ jsx25(Ionicons16, { name: "checkmark", size: 56, color: MART.fallbackPrimary }) }),
        /* @__PURE__ */ jsxs22(Entrance, { delay: 200, style: styles23.partyText, children: [
          /* @__PURE__ */ jsx25(MartText, { variant: "hero", color: MART.paperElevated, style: styles23.partyTitle, accessibilityRole: "header", children: "You're open!" }),
          /* @__PURE__ */ jsxs22(MartText, { variant: "body", color: "rgba(255,255,255,0.85)", style: styles23.partyBody, children: [
            opened.displayName,
            " is live at ",
            handle,
            ".",
            suffix
          ] })
        ] }),
        /* @__PURE__ */ jsx25(View24, { style: styles23.wins, children: WINS.map((win, i) => /* @__PURE__ */ jsxs22(PopIn, { show: true, delay: 500 + i * 280, style: styles23.win, children: [
          /* @__PURE__ */ jsx25(View24, { style: styles23.winTick, children: /* @__PURE__ */ jsx25(Ionicons16, { name: "checkmark", size: 14, color: MART.fallbackPrimary }) }),
          /* @__PURE__ */ jsx25(MartText, { variant: "label", color: MART.paperElevated, children: win })
        ] }, win)) }),
        /* @__PURE__ */ jsx25(Entrance, { delay: 1400, children: /* @__PURE__ */ jsxs22(
          Pressable10,
          {
            onPress: () => stepInside(opened),
            accessibilityRole: "button",
            style: ({ pressed }) => [styles23.partyCta, pressed && styles23.pressed],
            children: [
              /* @__PURE__ */ jsx25(MartText, { variant: "label", color: MART.fallbackPrimary, style: styles23.partyCtaText, children: "Step inside" }),
              /* @__PURE__ */ jsx25(Ionicons16, { name: "arrow-forward", size: 18, color: MART.fallbackPrimary })
            ]
          }
        ) })
      ] }) : null,
      children: [
        /* @__PURE__ */ jsx25(ProgressTrail, { stages: STAGES, at: opened ? STAGES.length : stepIndex }),
        step === "shop" ? /* @__PURE__ */ jsxs22(SlideIn, { from: heading, style: styles23.stepBody, children: [
          /* @__PURE__ */ jsx25(Bump, { cue: shopName.trim().length, style: styles23.sign, children: /* @__PURE__ */ jsxs22(View24, { style: styles23.signBody, children: [
            /* @__PURE__ */ jsx25(View24, { style: styles23.signPlaque, children: /* @__PURE__ */ jsx25(MartText, { variant: "label", color: MART.paperElevated, style: styles23.signInitials, children: shopName.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("") || "?" }) }),
            /* @__PURE__ */ jsxs22(View24, { style: styles23.signText, children: [
              /* @__PURE__ */ jsx25(MartText, { variant: "title", numberOfLines: 1, color: shopName.trim() ? MART.ink : MART.inkQuiet, children: shopName.trim() || "Your shop" }),
              /* @__PURE__ */ jsx25(MartText, { variant: "meta", color: MART.inkMuted, numberOfLines: 1, ellipsizeMode: "middle", children: handle ? `${handle}.${suffix}` : `yourshop.${suffix}` })
            ] }),
            /* @__PURE__ */ jsx25(PopIn, { show: shopReady, children: /* @__PURE__ */ jsx25(View24, { style: styles23.signOpen, children: /* @__PURE__ */ jsx25(MartText, { variant: "meta", color: MART.paperElevated, style: styles23.signOpenText, children: "READY" }) }) })
          ] }) }),
          /* @__PURE__ */ jsx25(
            Field,
            {
              on: "tile",
              label: "Business name",
              icon: "storefront-outline",
              placeholder: "Sunrise Bakery",
              value: shopName,
              onChangeText: (text) => {
                setShopName(text);
                setProblem(null);
              },
              autoCapitalize: "words",
              autoComplete: "off",
              textContentType: "none",
              autoCorrect: false,
              returnKeyType: "next",
              maxLength: 120,
              editable: !busy,
              trailing: /* @__PURE__ */ jsx25(PopIn, { show: shopName.trim().length >= 2, children: /* @__PURE__ */ jsx25(Ionicons16, { name: "checkmark-circle", size: 22, color: MART.fallbackPrimary }) })
            }
          ),
          /* @__PURE__ */ jsx25(
            Field,
            {
              on: "tile",
              label: "Web address",
              icon: "globe-outline",
              placeholder: "yourshop",
              value: handle,
              onChangeText: (text) => {
                setTypedHandle(text);
                setProblem(null);
              },
              autoCapitalize: "none",
              autoCorrect: false,
              maxLength: 63,
              editable: !busy,
              hint: handle ? null : "Letters and numbers. Customers type this.",
              trailing: /* @__PURE__ */ jsxs22(MartText, { variant: "meta", color: MART.inkQuiet, numberOfLines: 1, children: [
                ".",
                suffix
              ] })
            }
          ),
          countries.length > 1 ? /* @__PURE__ */ jsxs22(View24, { style: styles23.countries, children: [
            /* @__PURE__ */ jsx25(MartText, { variant: "label", style: styles23.countryLabel, children: "Country" }),
            /* @__PURE__ */ jsxs22(
              PressableScale,
              {
                scaleTo: 0.98,
                onPress: () => {
                  setCountrySearch("");
                  setPickingCountry(true);
                },
                disabled: busy,
                accessibilityRole: "button",
                accessibilityLabel: `Country: ${chosen?.label ?? country}. Change`,
                style: styles23.countryField,
                children: [
                  /* @__PURE__ */ jsx25(Ionicons16, { name: "flag-outline", size: 20, color: MART.inkMuted }),
                  /* @__PURE__ */ jsx25(MartText, { variant: "body", style: styles23.countryValue, numberOfLines: 1, children: chosen ? `${chosen.label}${chosen.currency ? ` \xB7 ${chosen.currency}` : ""}` : country }),
                  /* @__PURE__ */ jsx25(Ionicons16, { name: "chevron-down", size: 18, color: MART.inkQuiet })
                ]
              }
            )
          ] }) : null,
          chosen?.paymentHint ? /* @__PURE__ */ jsx25(MartText, { variant: "meta", color: MART.inkQuiet, style: styles23.hint, children: chosen.paymentHint }) : null,
          problemBox,
          /* @__PURE__ */ jsx25(Bump, { cue: shopReady, children: /* @__PURE__ */ jsx25(MartButton, { label: "Next: that's you", onPress: toAccount, disabled: !shopReady }) })
        ] }, "shop") : null,
        step === "account" ? /* @__PURE__ */ jsxs22(SlideIn, { from: heading, style: styles23.stepBody, children: [
          /* @__PURE__ */ jsx25(
            Field,
            {
              ref: nameInput,
              on: "tile",
              label: "Your name",
              icon: "person-outline",
              placeholder: "Wanjiku Kamau",
              value: name,
              onChangeText: setName,
              autoCapitalize: "words",
              autoComplete: "name",
              textContentType: "name",
              returnKeyType: "next",
              onSubmitEditing: () => emailInput.current?.focus(),
              editable: !busy
            }
          ),
          /* @__PURE__ */ jsx25(
            Field,
            {
              ref: emailInput,
              on: "tile",
              label: "Email",
              icon: "mail-outline",
              placeholder: "you@shop.co.ke",
              value: email,
              onChangeText: (text) => {
                setEmail(text);
                setProblem(null);
              },
              autoCapitalize: "none",
              autoCorrect: false,
              autoComplete: "email",
              keyboardType: "email-address",
              textContentType: "username",
              returnKeyType: "next",
              onSubmitEditing: () => passwordInput.current?.focus(),
              editable: !busy && registered.current === null,
              trailing: /* @__PURE__ */ jsx25(PopIn, { show: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(typedEmail), children: /* @__PURE__ */ jsx25(Ionicons16, { name: "checkmark-circle", size: 22, color: MART.fallbackPrimary }) })
            }
          ),
          /* @__PURE__ */ jsx25(
            Field,
            {
              ref: passwordInput,
              on: "tile",
              label: "Password",
              icon: "lock-closed-outline",
              placeholder: `At least ${PASSWORD_MIN} characters`,
              value: password,
              onChangeText: (text) => {
                setPassword(text);
                setProblem(null);
              },
              secureTextEntry: !showPassword,
              autoCapitalize: "none",
              autoCorrect: false,
              autoComplete: "new-password",
              textContentType: "newPassword",
              returnKeyType: "go",
              onSubmitEditing: () => void createAccount(),
              editable: !busy,
              trailing: /* @__PURE__ */ jsx25(
                Pressable10,
                {
                  onPress: () => setShowPassword((shown) => !shown),
                  accessibilityRole: "button",
                  accessibilityLabel: showPassword ? "Hide password" : "Show password",
                  hitSlop: 10,
                  style: ({ pressed }) => [styles23.eye, pressed && styles23.pressed],
                  children: /* @__PURE__ */ jsx25(Ionicons16, { name: showPassword ? "eye-off-outline" : "eye-outline", size: 20, color: MART.inkQuiet })
                }
              )
            }
          ),
          problemBox,
          /* @__PURE__ */ jsx25(Bump, { cue: accountReady, children: /* @__PURE__ */ jsx25(
            MartButton,
            {
              label: busy ? "Building your shop\u2026" : "Open my shop",
              busy,
              onPress: () => void createAccount(),
              disabled: !accountReady || busy
            }
          ) }),
          /* @__PURE__ */ jsxs22(View24, { style: styles23.perk, children: [
            /* @__PURE__ */ jsx25(Ionicons16, { name: "key", size: 14, color: MART.fallbackPrimary }),
            /* @__PURE__ */ jsxs22(MartText, { variant: "meta", color: MART.inkMuted, numberOfLines: 1, style: styles23.perkText, children: [
              "You get the keys to ",
              handle,
              ".",
              suffix
            ] })
          ] })
        ] }, "account") : null,
        step === "code" ? /* @__PURE__ */ jsxs22(SlideIn, { from: heading, style: styles23.stepBody, children: [
          note ? /* @__PURE__ */ jsx25(AuthMessage, { tone: "info", children: note }) : null,
          /* @__PURE__ */ jsx25(Animated8.View, { style: { transform: [{ translateX: shake }] }, children: /* @__PURE__ */ jsx25(
            Pressable10,
            {
              onPress: () => codeInput.current?.focus(),
              accessibilityRole: "none",
              style: styles23.codeRow,
              children: Array.from({ length: CODE_LENGTH }, (_, i) => {
                const digit = code[i];
                const current = i === code.length && !busy;
                return /* @__PURE__ */ jsx25(View24, { style: [styles23.codeBox, digit ? styles23.codeBoxFilled : null, current && styles23.codeBoxNow], children: /* @__PURE__ */ jsx25(PopIn, { show: Boolean(digit), children: /* @__PURE__ */ jsx25(MartText, { variant: "display", color: MART.ink, children: digit ?? "" }) }) }, i);
              })
            }
          ) }),
          /* @__PURE__ */ jsx25(
            TextInput8,
            {
              ref: codeInput,
              value: code,
              onChangeText: (text) => {
                const next = text.replace(/\D/g, "").slice(0, CODE_LENGTH);
                setCode(next);
                setProblem(null);
              },
              keyboardType: "number-pad",
              textContentType: "oneTimeCode",
              autoComplete: "one-time-code",
              maxLength: CODE_LENGTH,
              returnKeyType: "go",
              onSubmitEditing: () => void verify(),
              editable: !busy,
              caretHidden: true,
              accessibilityLabel: `${CODE_LENGTH}-digit code`,
              style: styles23.codeHidden
            }
          ),
          problemBox,
          /* @__PURE__ */ jsx25(
            MartButton,
            {
              label: busy ? "Unlocking\u2026" : "Unlock my shop",
              busy,
              onPress: () => void verify(),
              disabled: !codeReady || busy
            }
          ),
          /* @__PURE__ */ jsxs22(
            Pressable10,
            {
              onPress: () => void resend(),
              disabled: busy,
              accessibilityRole: "button",
              hitSlop: 6,
              style: ({ pressed }) => [styles23.link, pressed && styles23.pressed],
              children: [
                /* @__PURE__ */ jsx25(Ionicons16, { name: "refresh", size: 15, color: MART.inkMuted }),
                /* @__PURE__ */ jsx25(MartText, { variant: "label", color: MART.inkMuted, children: "Send a new code" })
              ]
            }
          )
        ] }, "code") : null,
        /* @__PURE__ */ jsx25(
          Modal3,
          {
            visible: pickingCountry,
            animationType: "slide",
            presentationStyle: "pageSheet",
            onRequestClose: () => setPickingCountry(false),
            children: /* @__PURE__ */ jsxs22(View24, { style: styles23.sheet, children: [
              /* @__PURE__ */ jsxs22(View24, { style: styles23.sheetHead, children: [
                /* @__PURE__ */ jsx25(MartText, { variant: "title", children: "Where is the shop?" }),
                /* @__PURE__ */ jsx25(
                  Pressable10,
                  {
                    onPress: () => setPickingCountry(false),
                    accessibilityRole: "button",
                    accessibilityLabel: "Close",
                    hitSlop: 10,
                    style: ({ pressed }) => [styles23.sheetClose, pressed && styles23.pressed],
                    children: /* @__PURE__ */ jsx25(Ionicons16, { name: "close", size: 22, color: MART.ink })
                  }
                )
              ] }),
              /* @__PURE__ */ jsx25(
                Field,
                {
                  on: "water",
                  icon: "search-outline",
                  placeholder: "Search countries",
                  value: countrySearch,
                  onChangeText: setCountrySearch,
                  autoCorrect: false,
                  autoCapitalize: "none",
                  accessibilityLabel: "Search countries"
                }
              ),
              /* @__PURE__ */ jsx25(
                FlatList2,
                {
                  data: (() => {
                    const q = countrySearch.trim().toLowerCase();
                    const list = q ? countries.filter((c) => c.label.toLowerCase().includes(q) || c.countryCode.toLowerCase() === q || c.currency.toLowerCase() === q) : countries;
                    return [...list].sort((x, y) => x.countryCode === "KE" ? -1 : y.countryCode === "KE" ? 1 : 0);
                  })(),
                  keyExtractor: (c) => c.countryCode,
                  keyboardShouldPersistTaps: "handled",
                  contentContainerStyle: styles23.sheetList,
                  renderItem: ({ item }) => {
                    const on = item.countryCode === country;
                    return /* @__PURE__ */ jsxs22(
                      Pressable10,
                      {
                        onPress: () => {
                          setCountry(item.countryCode);
                          setPickingCountry(false);
                        },
                        accessibilityRole: "button",
                        accessibilityState: { selected: on },
                        style: ({ pressed }) => [styles23.countryRow, pressed && styles23.pressed],
                        children: [
                          /* @__PURE__ */ jsx25(MartText, { variant: "body", style: styles23.countryValue, numberOfLines: 1, children: item.label }),
                          /* @__PURE__ */ jsx25(MartText, { variant: "meta", color: MART.inkQuiet, children: item.currency }),
                          on ? /* @__PURE__ */ jsx25(Ionicons16, { name: "checkmark-circle", size: 20, color: MART.fallbackPrimary }) : null
                        ]
                      }
                    );
                  },
                  ListEmptyComponent: /* @__PURE__ */ jsx25(MartText, { variant: "body", color: MART.inkMuted, style: styles23.sheetEmpty, children: "No country by that name." })
                }
              )
            ] })
          }
        )
      ]
    }
  );
}
var styles23 = brandSheet13(() => StyleSheet26.create({
  sign: {
    overflow: "hidden",
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: MART.border,
    backgroundColor: MART.paperElevated,
    shadowColor: MART.ink,
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 }
  },
  signBody: { flexDirection: "row", alignItems: "center", gap: SPACE.md, padding: SPACE.md },
  signPlaque: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.sm,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: MART.fallbackPrimary
  },
  signInitials: { fontSize: 16 },
  signText: { flex: 1, minWidth: 0 },
  signOpen: { paddingHorizontal: SPACE.sm, paddingVertical: 3, borderRadius: RADIUS.pill, backgroundColor: MART.fallbackPrimary },
  signOpenText: { letterSpacing: 0.8, fontWeight: "700" },
  perk: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  perkText: { flexShrink: 1 },
  codeRow: { flexDirection: "row", justifyContent: "space-between", gap: SPACE.sm },
  codeBox: {
    flex: 1,
    aspectRatio: 0.82,
    maxHeight: 64,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: MART.border,
    backgroundColor: MART.paper
  },
  codeBoxFilled: { borderColor: MART.fallbackPrimary, backgroundColor: tint(MART.fallbackPrimary, 0.06) },
  codeBoxNow: { borderColor: MART.ink },
  codeHidden: { position: "absolute", width: 1, height: 1, opacity: 0 },
  party: {
    ...StyleSheet26.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    gap: SPACE.xl,
    padding: SPACE.xxl,
    backgroundColor: MART.fallbackPrimary
  },
  partyBadge: {
    width: 112,
    height: 112,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: MART.paperElevated
  },
  partyText: { alignItems: "center", gap: SPACE.sm },
  partyTitle: { textAlign: "center" },
  partyBody: { textAlign: "center" },
  wins: { gap: SPACE.sm, alignSelf: "center" },
  win: { flexDirection: "row", alignItems: "center", gap: SPACE.sm },
  winTick: {
    width: 22,
    height: 22,
    borderRadius: RADIUS.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: MART.paperElevated
  },
  partyCta: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACE.sm,
    minHeight: 50,
    paddingHorizontal: SPACE.xxl,
    borderRadius: RADIUS.pill,
    backgroundColor: MART.paperElevated
  },
  partyCtaText: { fontSize: 16 },
  stepBody: { gap: SPACE.lg },
  countries: { gap: SPACE.sm },
  countryLabel: { ...TYPE.label, marginLeft: SPACE.xs, color: MART.ink },
  countryField: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACE.sm,
    minHeight: 54,
    paddingHorizontal: SPACE.lg,
    borderRadius: RADIUS.pill,
    borderWidth: 1.5,
    borderColor: MART.border,
    backgroundColor: MART.paper
  },
  countryValue: { flex: 1, minWidth: 0 },
  sheet: { flex: 1, backgroundColor: MART.paper, paddingHorizontal: SPACE.xl, paddingTop: SPACE.xl, gap: SPACE.md },
  sheetHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sheetClose: { padding: SPACE.xs },
  sheetList: { paddingBottom: SPACE.xxxl },
  sheetEmpty: { textAlign: "center", paddingVertical: SPACE.xl },
  countryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACE.md,
    minHeight: 52,
    borderBottomWidth: StyleSheet26.hairlineWidth,
    borderBottomColor: MART.border
  },
  hint: { marginLeft: SPACE.xs, marginTop: -SPACE.sm },
  eye: { padding: SPACE.xs },
  pressed: { opacity: 0.6 },
  link: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    gap: 6,
    minHeight: 44,
    paddingHorizontal: SPACE.md
  }
}));

// src/screens/OpeningScreen.tsx
import { useEffect as useEffect17, useRef as useRef15, useState as useState18 } from "react";
import { AccessibilityInfo as AccessibilityInfo7, Animated as Animated9, Easing as Easing7, Image as Image5, StyleSheet as StyleSheet27, View as View25 } from "react-native";
import { jsx as jsx26, jsxs as jsxs23 } from "react/jsx-runtime";
function initialsOf3(name) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return ((words[0]?.[0] ?? "K") + (words[1]?.[0] ?? words[0]?.[1] ?? "")).toUpperCase();
}
function OpeningScreen({ shopName, logoUrl, headline, detail }) {
  const brand = MART.fallbackPrimary;
  const on = onFill(brand);
  const arrive = useRef15(new Animated9.Value(0)).current;
  const breathe = useRef15(new Animated9.Value(0)).current;
  const [broken, setBroken] = useState18(false);
  useEffect17(() => {
    let live = true;
    let loop = null;
    void AccessibilityInfo7.isReduceMotionEnabled().catch(() => false).then((reduced) => {
      if (!live) return;
      if (reduced) {
        arrive.setValue(1);
        return;
      }
      Animated9.timing(arrive, { toValue: 1, duration: 320, easing: Easing7.bezier(0.23, 1, 0.32, 1), useNativeDriver: true }).start();
      loop = Animated9.loop(
        Animated9.sequence([
          Animated9.timing(breathe, { toValue: 1, duration: 900, easing: Easing7.bezier(0.77, 0, 0.175, 1), useNativeDriver: true }),
          Animated9.timing(breathe, { toValue: 0, duration: 900, easing: Easing7.bezier(0.77, 0, 0.175, 1), useNativeDriver: true })
        ])
      );
      loop.start();
    });
    return () => {
      live = false;
      loop?.stop();
    };
  }, [arrive, breathe]);
  return /* @__PURE__ */ jsx26(View25, { style: [styles24.fill, { backgroundColor: brand }], accessible: true, accessibilityLiveRegion: "polite", accessibilityLabel: `${headline}. ${detail}.`, children: /* @__PURE__ */ jsxs23(
    Animated9.View,
    {
      style: {
        alignItems: "center",
        gap: SPACE.lg,
        opacity: arrive,
        transform: [{ translateY: arrive.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }]
      },
      children: [
        /* @__PURE__ */ jsx26(Animated9.View, { style: [styles24.mark, { transform: [{ scale: breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] }) }] }], children: logoUrl && !broken ? /* @__PURE__ */ jsx26(Image5, { source: { uri: logoUrl }, onError: () => setBroken(true), resizeMode: "contain", style: styles24.logo }) : /* @__PURE__ */ jsx26(MartText, { variant: "display", color: brand, children: initialsOf3(shopName) }) }),
        /* @__PURE__ */ jsxs23(View25, { style: { alignItems: "center", gap: SPACE.xs }, children: [
          /* @__PURE__ */ jsx26(MartText, { variant: "title", color: on.primary, numberOfLines: 2, style: styles24.words, children: headline }),
          /* @__PURE__ */ jsx26(MartText, { variant: "meta", color: on.secondary, numberOfLines: 1, children: detail })
        ] })
      ]
    }
  ) });
}
var styles24 = StyleSheet27.create({
  fill: { flex: 1, alignItems: "center", justifyContent: "center", padding: SPACE.xl },
  mark: { width: 96, height: 96, borderRadius: RADIUS.xl, backgroundColor: "#ffffff", alignItems: "center", justifyContent: "center", overflow: "hidden" },
  logo: { width: 76, height: 76 },
  words: { textAlign: "center" }
});

// src/lib/welcome.ts
function greetingAt(hour) {
  if (hour >= 4 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 17) return "Good afternoon";
  return "Good evening";
}
function greetName(name) {
  const first = (name ?? "").trim().split(/\s+/)[0] ?? "";
  return first.includes("@") || first.length > 24 ? "" : first;
}
function greet(hour, name) {
  const first = greetName(name);
  return first ? `${greetingAt(hour)}, ${first}` : greetingAt(hour);
}
function welcomeBack(name) {
  const first = greetName(name);
  return first ? `Welcome back, ${first}` : "Welcome back";
}

// src/screens/StaffShell.tsx
import { jsx as jsx27, jsxs as jsxs24 } from "react/jsx-runtime";
var SESSION_ENDED = "You were signed out. Sign in again.";
var SESSION_EXPIRED = "Your session has ended. Sign in again to pick up where you left off.";
var RESTORE_UNREACHABLE = "Could not reach your shop just now. Sign in when the connection is back.";
function openShop() {
  return useAuthStore.getState().tenant?.slug;
}
function StaffShell({ app, alsoFits, baseURL, allowPassword = false, isTill = false, exportUnsent, onRemoved, renderScanner, rememberSession = false, allowShopSignUp = false, children }) {
  const [fontsLoaded, fontsError] = useFonts({
    SandeMore_400Regular: require_SandeMore_Regular(),
    SandeMore_500Medium: require_SandeMore_Medium(),
    SandeMore_700Bold: require_SandeMore_Bold(),
    SandeMore_800ExtraBold: require_SandeMore_ExtraBold(),
    DMSans_400Regular: require_DMSans_Regular(),
    DMSans_500Medium: require_DMSans_Medium(),
    DMSans_600SemiBold: require_DMSans_SemiBold(),
    DMSans_700Bold: require_DMSans_Bold(),
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
    SchibstedGrotesk_600SemiBold,
    SchibstedGrotesk_700Bold,
    SchibstedGrotesk_800ExtraBold,
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
    Poppins_800ExtraBold
  });
  const { tenant, setTenant, setBranch, setEmail, setAuthenticated, reset } = useAuthStore();
  const opening = rememberSession ? { name: "restoring" } : { name: "signin" };
  const stageRef = useRef16(opening);
  const { phase, setPhase, bootError, retry } = useStaffBoot(
    baseURL,
    setTenant,
    (url) => mayFollowShopLink(stageRef.current.name, parseTenantDeepLink(url), useAuthStore.getState().tenant)
  );
  const [stage, setStage] = useState19(opening);
  const [banner, setBanner] = useState19(null);
  const [known, setKnown] = useState19([]);
  const [platform, setPlatform] = useState19(null);
  const [unsent, setUnsent] = useState19(0);
  const [busy, setBusy] = useState19(false);
  const attempt = useRef16(0);
  const typedEmail = useRef16("");
  const go = useCallback10((next) => {
    stageRef.current = next;
    setStage(next);
  }, []);
  const wornFor = useRef16(null);
  const [lookEpoch, setLookEpoch] = useState19(0);
  if (stage.name !== "ready" || wornFor.current !== (tenant?.slug ?? null)) {
    wearShopBrand(phase === "tenant" ? null : staffBrandFor(tenant));
    wornFor.current = tenant?.slug ?? null;
  }
  const wearLookNow = useCallback10(() => {
    if (wearShopBrand(staffBrandFor(useAuthStore.getState().tenant))) setLookEpoch((epoch) => epoch + 1);
  }, []);
  const canChangeStore = !getEmbeddedTenantSlug3();
  const pairingEnabled = platform?.pairingEnabled === true;
  const tenantId = tenant?.businessId ?? null;
  const tenantSlug = tenant?.slug ?? null;
  const shopName = tenant?.displayName ?? getTenantDisplayName2() ?? void 0;
  const appTitle = `${shopName ?? "Kiosk"} ${APP_NAMES2[app]}`;
  const api = useMemo9(
    () => createApiClient({
      baseURL,
      onAuthFailed: () => {
        if (!sessionLossMatters(stageRef.current.name)) return;
        attempt.current += 1;
        setAuthenticated(false);
        setBanner(SESSION_ENDED);
        go({ name: "signin" });
      }
    }),
    [baseURL, go, setAuthenticated]
  );
  const coldStart = useRef16(true);
  const restoreTried = useRef16(false);
  const [returningName, setReturningName] = useState19(null);
  useEffect18(() => {
    if (!tenantSlug || !coldStart.current) return;
    coldStart.current = false;
    if (rememberSession) return;
    void endSession(baseURL).catch(() => void 0);
  }, [tenantSlug, baseURL, rememberSession]);
  useEffect18(() => {
    let alive = true;
    void fetchPlatformConfig(baseURL).then((config) => {
      if (alive) setPlatform(config);
    });
    return () => {
      alive = false;
    };
  }, [baseURL]);
  useEffect18(() => {
    attempt.current += 1;
    go(rememberSession && tenantSlug && !restoreTried.current ? { name: "restoring" } : { name: "signin" });
    setBanner(null);
    setAuthenticated(false);
    setKnown([]);
    setUnsent(0);
  }, [tenantSlug, go, setAuthenticated, rememberSession]);
  const signedUpTo = useRef16(null);
  const [signingUp, setSigningUp] = useState19(false);
  useEffect18(() => {
    if (stage.name === "ready" && tenantSlug === signedUpTo.current) signedUpTo.current = null;
    if (!tenantSlug || signedUpTo.current !== tenantSlug || stage.name !== "signin") return;
    signedUpTo.current = null;
    void enter();
  }, [tenantSlug, stage.name]);
  useEffect18(() => {
    if (!tenantId || stage.name !== "signin") return;
    let alive = true;
    void loadKnownStaff(tenantId).then((people) => {
      if (alive) setKnown(people);
    }).catch(() => void 0);
    return () => {
      alive = false;
    };
  }, [tenantId, stage.name]);
  useEffect18(() => {
    if (!tenantId || stage.name !== "removed") return;
    let alive = true;
    void getUnsentSummary2(tenantId).then((summary) => {
      if (alive) setUnsent(summary.total);
    }).catch(() => void 0);
    return () => {
      alive = false;
    };
  }, [tenantId, stage.name]);
  const questions = useCallback10(
    (id) => ({
      app,
      ...alsoFits && alsoFits.length > 0 ? { alsoFits } : {},
      loadMe: () => fetchMe(api),
      loadBranches: () => fetchBranches2(baseURL),
      ...isTill ? {
        ...typeof isTill === "function" ? { usesTill: isTill } : {},
        checkTill: (branchId) => checkTillRegistration(api, id, branchId),
        askTillAccess: async (branchId) => {
          const deviceKey = await getOrCreateTillDeviceId2(id);
          if (!deviceKey) return;
          await requestTillAccess(api, { branchId, deviceKey });
        },
        // A shop that runs without shifts says so in its public settings, which need no sign-in.
        loadShiftsDisabled: () => fetchShiftsDisabled(baseURL, useAuthStore.getState().tenant?.host)
      } : {}
    }),
    [api, app, alsoFits, baseURL, isTill]
  );
  const arrive = useCallback10(
    (next) => {
      if (next.name === "signed_out") {
        setAuthenticated(false);
        setBanner(SESSION_ENDED);
        go({ name: "signin" });
        return;
      }
      const id = useAuthStore.getState().tenant?.businessId;
      if (next.name === "ready") {
        const email = next.user.email || typedEmail.current;
        setBranch({ id: next.branchId, name: next.branchName ?? "" });
        setEmail(email);
        setAuthenticated(true);
        if (id && email) void rememberStaff({ email, name: next.user.name }, id).catch(() => void 0);
      } else {
        setAuthenticated(false);
        if (next.name === "removed" && id) {
          void clearKnownStaff(id).catch(() => void 0);
          if (onRemoved) void Promise.resolve(onRemoved(id)).catch(() => void 0);
        }
        if (endsSessionOn(next.name)) void endSession(baseURL).catch(() => void 0);
      }
      go(next);
    },
    [baseURL, go, onRemoved, setAuthenticated, setBranch, setEmail]
  );
  const enter = useCallback10(async () => {
    const shop = useAuthStore.getState().tenant;
    if (!shop) return;
    const mine = ++attempt.current;
    go({ name: "checking" });
    const next = await enterApp(questions(shop.businessId));
    if (wantsEntryAnswer({ attempt: mine, shop: shop.slug }, { attempt: attempt.current, shop: openShop() })) arrive(next);
  }, [arrive, go, questions]);
  useEffect18(() => {
    if (!rememberSession || !tenant || restoreTried.current) return;
    restoreTried.current = true;
    let alive = true;
    void loadKnownStaff(tenant.businessId).then((people) => {
      if (alive) setReturningName(people[0]?.name ?? null);
    }).catch(() => void 0);
    void (async () => {
      const outcome = await restoreStaffSession(baseURL, tenant);
      if (!alive) return;
      if (outcome === "restored") {
        void enter();
        return;
      }
      if (outcome === "expired") setBanner(SESSION_EXPIRED);
      else if (outcome === "offline") setBanner(RESTORE_UNREACHABLE);
      go({ name: "signin" });
    })();
    return () => {
      alive = false;
    };
  }, [rememberSession, tenant, baseURL, enter, go]);
  const refreshShop = useCallback10(async () => {
    const before = useAuthStore.getState().tenant;
    if (!before) return;
    const result = await revalidateActive(baseURL, { audience: "staff" }).catch(() => null);
    const now = useAuthStore.getState().tenant;
    if (result?.kind === "found" && now && now.slug === before.slug && result.store.slug === now.slug) setTenant(result.store);
  }, [baseURL, setTenant]);
  const entered = stage.name === "ready";
  useEffect18(() => {
    if (entered) void refreshShop();
  }, [entered, refreshShop]);
  const choose = useCallback10(
    async (user, branch) => {
      const shop = useAuthStore.getState().tenant;
      if (!shop) return;
      const mine = ++attempt.current;
      go({ name: "checking" });
      const next = await enterBranch(questions(shop.businessId), user, branch);
      if (wantsEntryAnswer({ attempt: mine, shop: shop.slug }, { attempt: attempt.current, shop: openShop() })) arrive(next);
    },
    [arrive, go, questions]
  );
  const leaving = useRef16(false);
  const signOut = useCallback10(async () => {
    if (leaving.current) return false;
    leaving.current = true;
    try {
      if (!await confirmSignOut(useAuthStore.getState().tenant?.displayName)) return false;
      attempt.current += 1;
      const id = useAuthStore.getState().tenant?.businessId;
      const wasRemoved = stageRef.current.name === "removed";
      go({ name: "signing_out" });
      try {
        await endSession(baseURL);
      } catch {
      }
      if (wasRemoved && id) await forgetTillRegistered(id).catch(() => void 0);
      setAuthenticated(false);
      setBanner(null);
      go({ name: "signin" });
      return true;
    } finally {
      leaving.current = false;
    }
  }, [baseURL, go, setAuthenticated]);
  const changeStore = useCallback10(async () => {
    if (!canChangeStore) return;
    if (!await leaveStore(useAuthStore.getState().tenant?.displayName)) return;
    attempt.current += 1;
    reset();
    go({ name: "signin" });
    setPhase("tenant");
  }, [canChangeStore, go, reset, setPhase]);
  const signedIn = useCallback10(
    (details) => {
      const verdict = judgeSignIn(details.shop, { shop: openShop(), stage: stageRef.current.name });
      if (verdict === "drop") return;
      if (verdict === "end") {
        void endSession(baseURL).catch(() => void 0);
        return;
      }
      typedEmail.current = details.email;
      setBanner(null);
      void enter();
    },
    [baseURL, enter]
  );
  const forget = useCallback10(
    (email) => {
      setKnown((people) => removeKnownStaff(people, email));
      if (tenantId) void forgetKnownStaff(email, tenantId).catch(() => void 0);
    },
    [tenantId]
  );
  if (!fontsLoaded && !fontsError || phase === "loading") return /* @__PURE__ */ jsx27(View26, { style: styles25.blank });
  if (phase === "error" && bootError) return /* @__PURE__ */ jsx27(WhiteLabelErrorScreen, { message: bootError, onRetry: retry });
  if (signingUp && (phase === "tenant" || !tenant)) {
    return /* @__PURE__ */ jsx27(
      ShopSignUpScreen,
      {
        baseURL,
        onCancel: () => setSigningUp(false),
        onDone: (opened) => {
          signedUpTo.current = opened.slug;
          setSigningUp(false);
          setTenant(opened);
          setPhase("branch");
        }
      }
    );
  }
  if (phase === "tenant" || !tenant) {
    return /* @__PURE__ */ jsx27(
      TenantEntryScreen,
      {
        onCreateShop: allowShopSignUp ? () => setSigningUp(true) : void 0,
        baseURL,
        appTitle,
        onTenantResolved: (resolved) => {
          setTenant(resolved);
          setPhase("branch");
        }
      }
    );
  }
  switch (stage.name) {
    case "checking":
    case "restoring":
      return /* @__PURE__ */ jsx27(
        OpeningScreen,
        {
          shopName: shopName ?? "your shop",
          logoUrl: typeof tenant.branding?.logoUrl === "string" ? tenant.branding.logoUrl : null,
          headline: stage.name === "restoring" ? welcomeBack(returningName) : `Opening ${shopName ?? "your shop"}`,
          detail: stage.name === "restoring" ? `Opening ${shopName ?? "your shop"}` : "Checking your account"
        }
      );
    case "signing_out":
      return /* @__PURE__ */ jsxs24(View26, { style: styles25.center, accessibilityLiveRegion: "polite", children: [
        /* @__PURE__ */ jsx27(ActivityIndicator4, { color: theme3.colors.primary }),
        /* @__PURE__ */ jsx27(Text6, { variant: "muted", style: styles25.checking, children: "Signing out..." })
      ] });
    case "signin":
      return /* @__PURE__ */ jsx27(
        SignInScreen,
        {
          baseURL,
          shop: tenantSlug ?? "",
          shopName,
          allowPassword,
          pairingEnabled,
          knownStaff: known,
          notice: banner,
          onSignedIn: signedIn,
          onForgetStaff: forget,
          onPair: pairingEnabled ? () => go({ name: "pairing" }) : void 0,
          onChangeStore: canChangeStore ? () => void changeStore() : void 0
        },
        tenantSlug ?? "none"
      );
    case "pairing":
      return /* @__PURE__ */ jsx27(
        PairScreen,
        {
          baseURL,
          tenant,
          renderScanner,
          onCancel: () => go({ name: "signin" }),
          onPaired: (branchName) => {
            setBanner(`This phone is now a till at ${branchName}. Sign in with your PIN.`);
            go({ name: "signin" });
          }
        }
      );
    case "pick_branch": {
      const { user, branches } = stage;
      return /* @__PURE__ */ jsx27(
        BranchSelectScreen,
        {
          branches,
          onSelect: (branch) => void choose(user, branch),
          storeName: shopName,
          title: "Which branch are you at?",
          backLabel: "Sign out",
          onChangeStore: () => void signOut()
        }
      );
    }
    case "ready":
      return /* @__PURE__ */ jsx27(React21.Fragment, { children: children({
        api,
        tenant,
        user: stage.user,
        branchId: stage.branchId,
        branchName: stage.branchName,
        shiftsDisabled: shiftsAreDisabled(tenant) || stage.shiftsDisabled,
        signOut,
        refreshShop,
        wearLookNow
      }) }, lookEpoch);
    default: {
      const noticeStage = stage;
      const notice = describeEntryNotice(noticeStage, {
        app,
        shopName,
        host: tenant.host,
        pairingEnabled,
        unsentCount: unsent
      });
      const actions = notice.actions.filter((action) => action.id !== "save_unsent" || exportUnsent !== void 0);
      const act = async (id) => {
        switch (id) {
          case "retry":
            await enter();
            return;
          case "sign_out":
            await signOut();
            return;
          case "open_web":
            if (notice.webUrl) await Linking3.openURL(notice.webUrl).catch(() => void 0);
            return;
          case "save_unsent":
            setBusy(true);
            try {
              await exportUnsent?.();
            } catch {
              Alert3.alert("Could not save the sales", "They are still on this phone. Try again.");
            } finally {
              setBusy(false);
            }
            return;
          case "pair":
            go({ name: "pairing" });
            return;
        }
      };
      return /* @__PURE__ */ jsx27(NoticeScreen, { notice: { ...notice, actions }, onAction: (id) => void act(id), busy });
    }
  }
}
var styles25 = StyleSheet28.create({
  blank: { flex: 1, backgroundColor: MART.paper },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: theme3.colors.background },
  checking: { marginTop: theme3.spacing.md }
});

// src/lib/work-tally.ts
import { readTenantValue, writeTenantValue } from "@kiosk/core";
var MAX_REMEMBERED = 300;
var MIN_EVENTS_FOR_RECORDS = 3;
var MIN_TIMED_MS = 4e3;
var COUNT_MILESTONES = [10, 25, 50, 75, 100];
var COUNT_MILESTONE_STEP_AFTER = 50;
var MONEY_MILESTONES_CENTS = [
  1e3,
  2e3,
  5e3,
  1e4,
  2e4,
  5e4,
  1e5,
  2e5,
  5e5,
  1e6,
  2e6,
  5e6
].map((kes2) => kes2 * 100);
function nairobiDay(at = /* @__PURE__ */ new Date()) {
  return new Date(at.getTime() + 3 * 36e5).toISOString().slice(0, 10);
}
function emptyTally(day) {
  return { day, count: 0, amountCents: 0, biggestCents: 0, quickestMs: null, events: [] };
}
function countMilestoneHit(count) {
  if (COUNT_MILESTONES.includes(count)) return true;
  const last = COUNT_MILESTONES[COUNT_MILESTONES.length - 1];
  return count > last && (count - last) % COUNT_MILESTONE_STEP_AFTER === 0;
}
function moneyMilestoneCrossed(before, after) {
  let hit = null;
  for (const m of MONEY_MILESTONES_CENTS) {
    if (before < m && after >= m) hit = m;
  }
  return hit;
}
function momentFor(before, after, amountCents, durationMs) {
  if (countMilestoneHit(after.count)) return { kind: "count", count: after.count };
  const passed = moneyMilestoneCrossed(before.amountCents, after.amountCents);
  if (passed != null) return { kind: "amount", cents: passed };
  const enough = before.count >= MIN_EVENTS_FOR_RECORDS - 1;
  if (enough && before.biggestCents > 0 && amountCents > before.biggestCents) return { kind: "biggest", cents: amountCents };
  if (enough && durationMs != null && durationMs >= MIN_TIMED_MS && before.quickestMs != null && durationMs < before.quickestMs) {
    return { kind: "quickest", ms: durationMs };
  }
  return null;
}
function tallyForToday(saved, now = /* @__PURE__ */ new Date()) {
  const day = nairobiDay(now);
  if (!saved || typeof saved !== "object") return emptyTally(day);
  const t = saved;
  if (t.day !== day) return emptyTally(day);
  const n = (v) => typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : 0;
  return {
    day,
    count: Math.trunc(n(t.count)),
    amountCents: Math.round(n(t.amountCents)),
    biggestCents: Math.round(n(t.biggestCents)),
    quickestMs: typeof t.quickestMs === "number" && t.quickestMs > 0 ? t.quickestMs : null,
    events: Array.isArray(t.events) ? t.events.filter((e) => Boolean(e) && typeof e.key === "string").slice(-MAX_REMEMBERED) : []
  };
}
function addToTally(before, input) {
  if (!input.key || before.events.some((e) => e.key === input.key)) return null;
  const amountCents = Math.max(0, Math.round(Number(input.amountCents) || 0));
  const durationMs = input.durationMs != null && Number.isFinite(input.durationMs) && input.durationMs > 0 ? Math.round(input.durationMs) : null;
  const timed = durationMs != null && durationMs >= MIN_TIMED_MS ? durationMs : null;
  const after = {
    day: before.day,
    count: before.count + 1,
    amountCents: before.amountCents + amountCents,
    biggestCents: Math.max(before.biggestCents, amountCents),
    quickestMs: timed == null ? before.quickestMs : before.quickestMs == null ? timed : Math.min(before.quickestMs, timed),
    events: [...before.events, { key: input.key, refId: input.refId ?? null, amountCents }].slice(-MAX_REMEMBERED)
  };
  return { after, moment: momentFor(before, after, amountCents, durationMs), durationMs, amountCents };
}
function removeFromTally(before, match) {
  const hit = before.events.find((e) => match.key != null && e.key === match.key || match.refId != null && e.refId === match.refId);
  if (!hit) return null;
  const rest = before.events.filter((e) => e !== hit);
  return {
    ...before,
    count: Math.max(0, before.count - 1),
    amountCents: Math.max(0, before.amountCents - hit.amountCents),
    // The biggest is recomputed from what is remembered; the quickest stays (it still happened that fast).
    biggestCents: rest.reduce((m, e) => Math.max(m, e.amountCents), 0),
    events: rest
  };
}
var books = /* @__PURE__ */ new Map();
var writing = /* @__PURE__ */ new Map();
var listeners = /* @__PURE__ */ new Set();
function slot(desk, branchId) {
  return `${desk}:${branchId}`;
}
function bookFor(tenantId) {
  let book = books.get(tenantId);
  if (!book) {
    book = readTenantValue("workTally", tenantId).then((raw) => {
      if (!raw) return {};
      try {
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === "object" ? parsed : {};
      } catch {
        return {};
      }
    }).catch(() => ({}));
    books.set(tenantId, book);
  }
  return book;
}
function keep(tenantId, book) {
  const before = writing.get(tenantId) ?? Promise.resolve();
  const next = before.then(() => writeTenantValue("workTally", JSON.stringify(book), tenantId)).then(
    () => void 0,
    () => void 0
  );
  writing.set(tenantId, next);
}
function emit(event) {
  for (const listener of Array.from(listeners)) {
    try {
      listener(event);
    } catch {
    }
  }
}
function onWorkTally(listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
async function readWorkTally(desk, tenantId, branchId, now = /* @__PURE__ */ new Date()) {
  if (!tenantId || !branchId) return emptyTally(nairobiDay(now));
  const book = await bookFor(tenantId);
  return tallyForToday(book[slot(desk, branchId)], now);
}
async function recordWork(input) {
  try {
    const { desk, tenantId, branchId } = input;
    if (!tenantId || !branchId || !input.key) return null;
    const book = await bookFor(tenantId);
    const before = tallyForToday(book[slot(desk, branchId)], input.now);
    const added = addToTally(before, input);
    if (!added) return null;
    book[slot(desk, branchId)] = added.after;
    keep(tenantId, book);
    const event = {
      desk,
      tenantId,
      branchId,
      tally: added.after,
      event: {
        number: added.after.count,
        amountCents: added.amountCents,
        durationMs: added.durationMs,
        label: input.label?.trim() || null,
        moment: added.moment
      }
    };
    emit(event);
    return event;
  } catch {
    return null;
  }
}
async function unrecordWork(input) {
  try {
    const { desk, tenantId, branchId } = input;
    if (!tenantId || !branchId || !input.key && !input.refId) return null;
    const book = await bookFor(tenantId);
    const before = tallyForToday(book[slot(desk, branchId)], input.now);
    const after = removeFromTally(before, input);
    if (!after) return null;
    book[slot(desk, branchId)] = after;
    keep(tenantId, book);
    emit({ desk, tenantId, branchId, tally: after });
    return after;
  } catch {
    return null;
  }
}
function formatDuration(ms) {
  const total = Math.max(0, Math.round(ms / 1e3));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}
function ordinal(n) {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}
var startedAt = /* @__PURE__ */ new Map();
function markBasketStarted(desk, basketId = "main", at = Date.now()) {
  const k = `${desk}:${basketId}`;
  if (!startedAt.has(k)) startedAt.set(k, at);
}
function clearBasketStarted(desk, basketId = "main") {
  startedAt.delete(`${desk}:${basketId}`);
}
function takeBasketDuration(desk, basketId = "main", now = Date.now()) {
  const k = `${desk}:${basketId}`;
  const at = startedAt.get(k);
  startedAt.delete(k);
  return at == null ? null : Math.max(0, now - at);
}

// src/components/WorkTally.tsx
import { useEffect as useEffect19, useRef as useRef17, useState as useState20 } from "react";
import { AccessibilityInfo as AccessibilityInfo8, Animated as Animated10, StyleSheet as StyleSheet29, View as View27 } from "react-native";
import { formatCents } from "@kiosk/core";
import { Fragment as Fragment7, jsx as jsx28, jsxs as jsxs25 } from "react/jsx-runtime";
var NOTE_MS = 2600;
var MILESTONE_MS = 4200;
function kes(cents, whole = false) {
  const text = formatCents(cents);
  return `KES ${whole ? text.replace(/\.00$/, "") : text}`;
}
function noteFor(desk, e, key) {
  const m = e.moment;
  const took = e.durationMs != null ? formatDuration(e.durationMs) : null;
  const milestone = (title, detail) => ({ key, title, detail, milestone: true });
  const plain = (title, detail) => ({ key, title, detail, milestone: false });
  if (desk === "till") {
    if (m?.kind === "count") return milestone(`${ordinal(m.count)} sale today`, took ? `Served in ${took}` : kes(e.amountCents));
    if (m?.kind === "amount") return milestone(`Past ${kes(m.cents, true)} today`, `Sale ${e.number}`);
    if (m?.kind === "biggest") return milestone("Biggest sale today", kes(m.cents));
    if (m?.kind === "quickest") return milestone("Quickest serve today", formatDuration(m.ms));
    return plain(`Sale ${e.number}`, took ? `Served in ${took}` : kes(e.amountCents));
  }
  const name = e.label ? `Invoice ${e.label}` : `Invoice ${e.number}`;
  if (m?.kind === "count") return milestone(`${ordinal(m.count)} invoice today`, took ? `Built in ${took}` : kes(e.amountCents));
  if (m?.kind === "amount") return milestone(`Past ${kes(m.cents, true)} invoiced today`, name);
  if (m?.kind === "biggest") return milestone("Biggest invoice today", kes(m.cents));
  if (m?.kind === "quickest") return milestone("Quickest invoice today", formatDuration(m.ms));
  return plain(name, took ? `Built in ${took} \xB7 ${kes(e.amountCents)}` : kes(e.amountCents));
}
function useTally(desk, tenantId, branchId) {
  const [tally, setTally] = useState20(null);
  useEffect19(() => {
    const tenant = tenantId?.trim() ?? "";
    const branch = branchId?.trim() ?? "";
    if (!tenant || !branch) {
      setTally(null);
      return void 0;
    }
    let live = true;
    const refresh = () => {
      void readWorkTally(desk, tenant, branch).then((t) => {
        if (live) setTally(t);
      });
    };
    refresh();
    const timer = setInterval(refresh, 6e4);
    const stop = onWorkTally((ev) => {
      if (ev.desk === desk && ev.tenantId === tenant && ev.branchId === branch && live) setTally(ev.tally);
    });
    return () => {
      live = false;
      clearInterval(timer);
      stop();
    };
  }, [desk, tenantId, branchId]);
  return tally;
}
function WorkTallyChip({
  desk,
  tenantId,
  branchId,
  style
}) {
  const tally = useTally(desk, tenantId, branchId);
  const pop = useRef17(new Animated10.Value(1)).current;
  const lastCount = useRef17(null);
  useEffect19(() => {
    if (!tally) return;
    if (lastCount.current != null && tally.count > lastCount.current) {
      pop.setValue(0.8);
      Animated10.spring(pop, { toValue: 1, friction: 4, tension: 160, useNativeDriver: true }).start();
    }
    lastCount.current = tally.count;
  }, [tally, pop]);
  if (!tally) return null;
  const noun = desk === "till" ? tally.count === 1 ? "sale today" : "sales today" : tally.count === 1 ? "invoice today" : "invoices today";
  const empty = desk === "till" ? "No sales yet today" : "No invoices yet today";
  const spoken = tally.count === 0 ? empty : `${tally.count} ${noun}, ${kes(tally.amountCents)}`;
  return /* @__PURE__ */ jsx28(View27, { style: [styles26.chip, style], accessible: true, accessibilityLabel: spoken, children: tally.count === 0 ? /* @__PURE__ */ jsx28(MartText, { variant: "meta", color: MART.inkQuiet, children: empty }) : /* @__PURE__ */ jsxs25(Fragment7, { children: [
    /* @__PURE__ */ jsx28(Animated10.View, { style: { transform: [{ scale: pop }] }, children: /* @__PURE__ */ jsx28(MartText, { variant: "label", color: MART.ink, children: tally.count }) }),
    /* @__PURE__ */ jsxs25(MartText, { variant: "meta", color: MART.inkMuted, numberOfLines: 1, children: [
      noun,
      " \xB7 ",
      kes(tally.amountCents)
    ] })
  ] }) });
}
function WorkTallyNotes({
  desk,
  tenantId,
  branchId,
  topInset = 0,
  milestonesOnly = false,
  onMilestone
}) {
  const [note, setNote] = useState20(null);
  const keyRef = useRef17(0);
  const show = useRef17(new Animated10.Value(0)).current;
  const reduced = useRef17(false);
  const milestoneRef = useRef17(onMilestone);
  milestoneRef.current = onMilestone;
  useEffect19(() => {
    void AccessibilityInfo8.isReduceMotionEnabled().then((on) => {
      reduced.current = on;
    });
    const sub = AccessibilityInfo8.addEventListener("reduceMotionChanged", (on) => {
      reduced.current = on;
    });
    return () => sub.remove();
  }, []);
  useEffect19(() => {
    const tenant = tenantId?.trim() ?? "";
    const branch = branchId?.trim() ?? "";
    return onWorkTally((ev) => {
      if (ev.desk !== desk || ev.tenantId !== tenant || ev.branchId !== branch || !ev.event) return;
      keyRef.current += 1;
      const next = noteFor(desk, ev.event, keyRef.current);
      if (next.milestone) milestoneRef.current?.();
      if (milestonesOnly && !next.milestone) return;
      AccessibilityInfo8.announceForAccessibility([next.title, next.detail].filter(Boolean).join(", "));
      setNote(next);
    });
  }, [desk, tenantId, branchId, milestonesOnly]);
  useEffect19(() => {
    if (!note) return void 0;
    show.setValue(0);
    const stay = note.milestone ? MILESTONE_MS : NOTE_MS;
    const run = Animated10.sequence([
      Animated10.timing(show, { toValue: 1, duration: MOTION.state, easing: MOTION.easeOut, useNativeDriver: true }),
      Animated10.delay(stay - MOTION.state - MOTION.exit),
      Animated10.timing(show, { toValue: 0, duration: MOTION.exit, easing: MOTION.easeIn, useNativeDriver: true })
    ]);
    run.start(({ finished }) => {
      if (finished) setNote((current) => current?.key === note.key ? null : current);
    });
    return () => run.stop();
  }, [note, show]);
  if (!note) return null;
  const fill = note.milestone ? MART.fallbackPrimary : MART.paperElevated;
  const ink = note.milestone ? onFill(MART.fallbackPrimary) : null;
  const translateY = reduced.current ? 0 : show.interpolate({ inputRange: [0, 1], outputRange: [-12, 0] });
  return /* @__PURE__ */ jsx28(View27, { pointerEvents: "none", style: [styles26.host, { top: topInset + SPACE.sm }], importantForAccessibility: "no-hide-descendants", children: /* @__PURE__ */ jsxs25(
    Animated10.View,
    {
      style: [
        styles26.note,
        { backgroundColor: fill, borderColor: note.milestone ? fill : MART.border, opacity: show, transform: [{ translateY }] }
      ],
      children: [
        /* @__PURE__ */ jsx28(MartText, { variant: note.milestone ? "heading" : "label", color: ink ? ink.primary : MART.ink, numberOfLines: 1, children: note.title }),
        note.detail ? /* @__PURE__ */ jsx28(MartText, { variant: "meta", color: ink ? ink.secondary : MART.inkMuted, numberOfLines: 1, children: note.detail }) : null
      ]
    }
  ) });
}
var styles26 = StyleSheet29.create({
  chip: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: SPACE.xs,
    paddingHorizontal: SPACE.sm,
    paddingVertical: SPACE.xxs,
    borderRadius: RADIUS.pill,
    borderWidth: StyleSheet29.hairlineWidth,
    borderColor: MART.borderStrong,
    backgroundColor: tint(MART.paperElevated, 0.9)
  },
  host: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 50,
    elevation: 50
  },
  note: {
    minWidth: 180,
    maxWidth: 320,
    alignItems: "center",
    gap: SPACE.xxs,
    paddingHorizontal: SPACE.lg,
    paddingVertical: SPACE.sm,
    borderRadius: RADIUS.md,
    borderWidth: StyleSheet29.hairlineWidth,
    ...SHADOW.card
  }
});

// src/index.ts
var DM_SANS = {
  DMSans_400Regular: require_DMSans_Regular(),
  DMSans_500Medium: require_DMSans_Medium(),
  DMSans_600SemiBold: require_DMSans_SemiBold(),
  DMSans_700Bold: require_DMSans_Bold()
};
export {
  BRAND,
  BranchSelectScreen,
  CardGloss,
  DM_SANS,
  ELEVATION,
  FONT,
  FlyToCart,
  GUTTER,
  Gloss,
  HAIRLINE,
  HISTORY_LIMIT,
  HeroMetric,
  ItemPicker,
  JAKARTA,
  MART,
  MOTION,
  MartButton,
  MartText,
  MiniTile,
  Money,
  ON_BRAND,
  PinLoginScreen,
  PressableScale,
  RADIUS,
  SETTLE,
  SHADOW,
  SPACE,
  SPRING,
  Screen,
  SectionHead,
  SetStockScreen,
  Sheet,
  ShelfTile,
  Sparkline,
  SpoilsScreen,
  StaffShell,
  StatTile,
  TILE,
  TYPE,
  TenantEntryScreen,
  TicketCard,
  TicketTag,
  Tile,
  VerifiedBadge,
  WEIGHT,
  WeightSheet,
  WhiteLabelErrorScreen,
  WorkTallyChip,
  WorkTallyNotes,
  ZONE,
  addToTally,
  clearBasketStarted,
  confirmLeavingUnsent,
  confirmSignOut,
  confirmSigningOutWithUnsent,
  describeUnsent,
  emptyTally,
  fetchAllocation,
  fetchFreshItem,
  fetchHistory,
  formatDuration,
  greet,
  greetName,
  greetingAt,
  leaveStore,
  markBasketStarted,
  martFromTenant,
  momentFor,
  moneyParts,
  moneyPartsFromText,
  moneyWords,
  nairobiDay,
  onFill,
  onWorkTally,
  ordinal,
  postBatchDecrease,
  postStockIncrease,
  postWastage,
  readWorkTally,
  recordWork,
  removeFromTally,
  setUiFace,
  setUiTypeface,
  staffBrandFor,
  takeBasketDuration,
  tallyForToday,
  tint,
  unrecordWork,
  useAuthStore,
  useFlushLoop,
  useItemSearch,
  useKept,
  useStaffAuthNavigation,
  useStaffBoot,
  welcomeBack,
  zoneFor
};
