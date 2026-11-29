import React from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { BottomTabNavigationOptions } from '@react-navigation/bottom-tabs';
import type { RouteProp } from '@react-navigation/native';
import type { ParamListBase } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FONT, MART, WEIGHT } from '@kiosk/staff';

/** The two faces of one tab mark: the quiet outline at rest, the filled mark when it is the place you are in. */
export type IconSpec = {
  rest: keyof typeof Ionicons.glyphMap;
  live: keyof typeof Ionicons.glyphMap;
};

/** A filled capsule behind the focused mark, as the counter and the stock room wear it. */
export type FocusedMark = {
  background: string;
  foreground: string;
  /** The capsule's side. The mark inside is drawn smaller so it keeps its air. */
  size?: number;
};

export type MartTabConfig<T extends string> = {
  /** One spec per tab route. A route with no spec falls back to a plain dot rather than crashing. */
  icons: Record<T, IconSpec>;
  /** The focused colour. The shop's own accent by default. */
  tint?: string;
  /** The resting colour. */
  inactive?: string;
  /** The label's point size before Dynamic Type. */
  labelSize?: number;
  backgroundColor?: string;
  borderColor?: string;
  /** Default true: a person who reads large text gets large tab labels. */
  allowFontScaling?: boolean;
  focusedMark?: FocusedMark;
};

/**
 * The tab options the staff apps share: the same tint pair, the same bar, the same outline-to-filled switch, and labels
 * that follow Dynamic Type. Returns the `screenOptions` callback itself, so each app keeps its own tab set, stacks and
 * headers — the usual mistake is to wrap `Tab.Navigator`, which fights React Navigation's typing and needs an escape
 * hatch in every app.
 *
 * ```tsx
 * <Tab.Navigator screenOptions={martTabOptions({ icons: TAB_ICONS })}>
 * ```
 */
export function martTabOptions<T extends string>(config: MartTabConfig<T>) {
  return ({ route }: { route: RouteProp<ParamListBase> }): BottomTabNavigationOptions => ({
    tabBarActiveTintColor: config.tint ?? MART.fallbackPrimary,
    tabBarInactiveTintColor: config.inactive ?? MART.inkQuiet,
    tabBarStyle: {
      backgroundColor: config.backgroundColor ?? MART.paper,
      borderTopColor: config.borderColor ?? MART.border,
    },
    tabBarLabelStyle: {
      fontFamily: FONT.medium,
      fontWeight: WEIGHT.medium,
      fontSize: config.labelSize ?? 11,
      letterSpacing: 0,
    },
    // React Navigation's default is true; this keeps an app from quietly turning Dynamic Type off for the whole bar.
    tabBarAllowFontScaling: config.allowFontScaling ?? true,
    tabBarIcon: ({ color, size, focused }) => (
      <TabIcon
        spec={config.icons[route.name as T]}
        focused={focused}
        color={color}
        size={size}
        {...(config.focusedMark ? { focusedMark: config.focusedMark } : {})}
      />
    ),
  });
}

/**
 * One tab's mark. Filled on the tab you are in, its outline everywhere else, with an optional capsule behind the
 * focused one. Drawn by `martTabOptions`, but exported for a bar that has to place its marks itself.
 */
export function TabIcon({
  spec,
  focused,
  color,
  size,
  focusedMark,
}: {
  spec: IconSpec | undefined;
  focused: boolean;
  color: string;
  size: number;
  focusedMark?: FocusedMark;
}) {
  const mark = spec ?? { rest: 'ellipse-outline', live: 'ellipse' };
  const name = focused ? mark.live : mark.rest;
  if (!focused || !focusedMark) {
    return <Ionicons name={name} size={size} color={color} />;
  }
  const side = focusedMark.size ?? 34;
  return (
    <View
      style={{
        width: side,
        height: side,
        borderRadius: 999,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: focusedMark.background,
      }}
    >
      <Ionicons name={name} size={Math.min(size, 19)} color={focusedMark.foreground} />
    </View>
  );
}

/**
 * How tall a bottom bar has to be so it sits above the home indicator rather than under it. The apps that let React
 * Navigation draw its own bar do not need this; the ones with a hand-built bar use it instead of repeating the
 * `base + Math.max(insets.bottom, 8)` sum (and getting it wrong in one place).
 */
export function useTabBarInset(baseHeight = 56): number {
  const insets = useSafeAreaInsets();
  return baseHeight + Math.max(insets.bottom, 8);
}
