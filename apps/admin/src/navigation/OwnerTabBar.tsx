import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { IconSpec } from '@kiosk/nav';
import { FONT, MART, RADIUS, SHADOW, SPACE, onFill, tint } from '../theme/mart';
import { MartText } from '../theme/mart-ui';
import { feel } from '../lib/feel';
import { useReducedMotion } from '../lib/reduced-motion';

type TabName = string;

/**
 * The Admin app's bar. A floating capsule with one soft lobe that travels to the place you chose; the icon it lands on
 * lifts and fills, the others stay quiet. It replaces the stock bar so the five places can be compact without losing
 * their labels, and so a tab press can answer with both a spring and a tick.
 *
 * The motion is deliberately small: a lobe that slides, icons that breathe by a tenth. A bar that performs on every
 * glance becomes noise; a bar that answers once, under the thumb, becomes furniture you trust.
 */
export function OwnerTabBar({
  state,
  descriptors,
  navigation,
  icons,
}: BottomTabBarProps & { icons: Record<TabName, IconSpec> }) {
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const [width, setWidth] = useState(0);
  const at = useRef(new Animated.Value(state.index)).current;

  useEffect(() => {
    if (reduced) {
      at.setValue(state.index);
      return;
    }
    const move = Animated.spring(at, { toValue: state.index, stiffness: 320, damping: 30, mass: 0.8, useNativeDriver: true });
    move.start();
    return () => move.stop();
  }, [at, reduced, state.index]);

  const slot = width > 0 ? (width - 12) / state.routes.length : 0;

  return (
    <View style={[styles.dock, { paddingBottom: Math.max(insets.bottom, SPACE.sm) }]}>
      <View
        accessibilityRole="tablist"
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        style={styles.bar}
      >
        {slot > 0 ? (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.lobe,
              {
                width: slot - 4,
                transform: [{ translateX: Animated.multiply(at, slot) }],
              },
            ]}
          />
        ) : null}
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const { options } = descriptors[route.key];
          const label =
            typeof options.tabBarLabel === 'string'
              ? options.tabBarLabel
              : options.title ?? route.name;
          return (
            <TabButton
              key={route.key}
              index={index}
              at={at}
              focused={focused}
              icon={icons[route.name] ?? { rest: 'ellipse-outline', live: 'ellipse' }}
              label={label}
              badge={options.tabBarBadge}
              accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
              onPress={() => {
                const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (event.defaultPrevented) return;
                feel.select();
                navigation.navigate(route.name, route.params);
              }}
              onLongPress={() => navigation.emit({ type: 'tabLongPress', target: route.key })}
            />
          );
        })}
      </View>
    </View>
  );
}

function TabButton({
  index,
  at,
  focused,
  icon,
  label,
  badge,
  accessibilityLabel,
  onPress,
  onLongPress,
}: {
  index: number;
  at: Animated.Value;
  focused: boolean;
  icon: IconSpec;
  label: string;
  badge: string | number | undefined;
  accessibilityLabel: string;
  onPress: () => void;
  onLongPress: () => void;
}) {
  const pressed = useRef(new Animated.Value(0)).current;
  const focusScale = at.interpolate({
    inputRange: [index - 1, index, index + 1],
    outputRange: [1, 1.08, 1],
    extrapolate: 'clamp',
  });
  const lift = at.interpolate({
    inputRange: [index - 1, index, index + 1],
    outputRange: [0, -2, 0],
    extrapolate: 'clamp',
  });
  const pressScale = pressed.interpolate({ inputRange: [0, 1], outputRange: [1, 0.92] });
  const scale = Animated.multiply(focusScale, pressScale);
  const color = focused ? MART.fallbackPrimary : MART.inkQuiet;

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={() =>
        Animated.spring(pressed, { toValue: 1, stiffness: 500, damping: 30, mass: 0.6, useNativeDriver: true }).start()
      }
      onPressOut={() =>
        Animated.spring(pressed, { toValue: 0, stiffness: 320, damping: 20, mass: 0.7, useNativeDriver: true }).start()
      }
      style={styles.tab}
    >
      <Animated.View style={{ transform: [{ scale }, { translateY: lift }] }}>
        <Ionicons name={focused ? icon.live : icon.rest} size={21} color={color} />
        <Badge value={badge} />
      </Animated.View>
      <MartText
        variant="shelf"
        color={color}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.8}
        style={styles.label}
      >
        {label}
      </MartText>
    </Pressable>
  );
}

function Badge({ value }: { value: string | number | undefined }) {
  const pop = useRef(new Animated.Value(1)).current;
  const shown = value === undefined || value === null || value === '' || value === 0 ? null : value;

  useEffect(() => {
    if (shown === null) return;
    pop.setValue(0.4);
    Animated.spring(pop, { toValue: 1, stiffness: 420, damping: 18, mass: 0.6, useNativeDriver: true }).start();
  }, [pop, shown]);

  if (shown === null) return null;
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.badge, { transform: [{ scale: pop }] }]}
    >
      <MartText variant="shelf" color={onFill(MART.fallbackAccent).primary} style={styles.badgeText}>
        {typeof shown === 'number' && shown > 99 ? '99+' : String(shown)}
      </MartText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  dock: {
    backgroundColor: MART.paper,
    paddingHorizontal: SPACE.md,
    paddingTop: SPACE.xs,
  },
  bar: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    height: 62,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 5,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: MART.border,
    backgroundColor: MART.paperElevated,
    ...SHADOW.hero,
  },
  lobe: {
    position: 'absolute',
    top: 7,
    bottom: 7,
    left: 8,
    borderRadius: 18,
    backgroundColor: tint(MART.fallbackPrimary, 0.11),
    borderWidth: 1,
    borderColor: tint(MART.fallbackPrimary, 0.12),
  },
  tab: {
    flex: 1,
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    zIndex: 1,
  },
  label: {
    fontFamily: FONT.semibold,
    fontSize: 10.5,
    lineHeight: 14,
    letterSpacing: 0,
  },
  badge: {
    position: 'absolute',
    top: -7,
    right: -13,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: MART.fallbackAccent,
    borderWidth: 1.5,
    borderColor: MART.paperElevated,
  },
  badgeText: { fontSize: 9.5, lineHeight: 12, letterSpacing: 0 },
});
