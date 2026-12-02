import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { MART, onFill, RADIUS, SPACE, tint, TYPE } from '../theme/mart';

/**
 * The pieces every sign-in, join and shop-finding screen shares: a brand header with one soft glow, a white
 * card that overlaps it, messages in tinted boxes, and a calm entrance. Motion uses the built-in `Animated`
 * API on the native driver and is skipped when the phone asks for reduced motion.
 */

type IconName = React.ComponentProps<typeof Ionicons>['name'];

export const AUTH_EASE = Easing.bezier(0.23, 1, 0.32, 1);
export const AUTH_DURATION = 360;
/** How far apart the pieces of a screen arrive. */
export const STAGGER = 50;

/** Fades a block in while it slides `from` points into place. Shown at once when motion is reduced. */
export function Rise({
  delay = 0,
  from = 12,
  style,
  children,
}: {
  delay?: number;
  /** Start offset on the y axis; negative slides down from above. */
  from?: number;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}) {
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let alive = true;
    const show = () => progress.setValue(1);
    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduce) => {
        if (!alive) return;
        if (reduce) {
          show();
          return;
        }
        Animated.timing(progress, {
          toValue: 1,
          duration: AUTH_DURATION,
          delay,
          easing: AUTH_EASE,
          useNativeDriver: true,
        }).start();
      })
      .catch(show);
    return () => {
      alive = false;
    };
    // Plays once, when the block first appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [from, 0] });
  return <Animated.View style={[style, { opacity: progress, transform: [{ translateY }] }]}>{children}</Animated.View>;
}

/** A short sideways nudge each time `trigger` changes to a new non-empty value. */
export function useShake(trigger: string | null | undefined): Animated.Value {
  const shake = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!trigger) return undefined;
    let alive = true;
    void AccessibilityInfo.isReduceMotionEnabled()
      .then((reduce) => {
        if (!alive || reduce) return;
        shake.setValue(0);
        Animated.sequence(
          [8, -7, 5, -3, 0].map((toValue) => Animated.timing(shake, { toValue, duration: 55, useNativeDriver: true }))
        ).start();
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [trigger, shake]);
  return shake;
}

/** Up to two initials for a name, for the header plaque. */
export function initialsOf(name: string | null | undefined, fallback = 'K'): string {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? fallback) + (parts[1]?.[0] ?? '')).toUpperCase();
}

/** The status bar style that reads on a fill. */
export function barStyleOn(fill: string): 'light-content' | 'dark-content' {
  return onFill(fill).primary === MART.ink ? 'dark-content' : 'light-content';
}

export type HeaderAction = {
  label: string;
  icon: IconName;
  onPress: () => void;
  accessibilityLabel?: string;
  disabled?: boolean;
};

/**
 * The brand header: the shop's colour with a rounded bottom, one soft glow in the top-right corner, a compact
 * row (initials or logo, the name, one small pill action), a short title and a one-line subtitle.
 */
export function BrandHeader({
  fill,
  name,
  title,
  subtitle,
  logoUrl,
  action,
  topInset = 0,
  children,
  style,
}: {
  fill: string;
  name: string;
  title: string;
  subtitle?: string | null;
  logoUrl?: string | null;
  action?: HeaderAction | null;
  /** Room above the top row, usually the safe-area top inset. */
  topInset?: number;
  /** Extra content under the subtitle. */
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const on = onFill(fill);
  const [logoFailed, setLogoFailed] = useState(false);
  return (
    <Rise from={-SPACE.md} style={[styles.header, { backgroundColor: fill, paddingTop: topInset + SPACE.lg }, style]}>
      <View style={[styles.glow, { backgroundColor: on.wash }]} pointerEvents="none" />
      <View style={styles.top}>
        <View style={[styles.plaque, { backgroundColor: on.primary }]}>
          {logoUrl && !logoFailed ? (
            <Image
              source={{ uri: logoUrl }}
              style={styles.logo}
              contentFit="contain"
              onError={() => setLogoFailed(true)}
              accessible={false}
            />
          ) : (
            <Text style={[styles.plaqueText, { color: fill }]}>{initialsOf(name)}</Text>
          )}
        </View>
        <Text numberOfLines={1} style={[styles.name, { color: on.primary }]}>
          {name}
        </Text>
        {action ? (
          <Pressable
            onPress={action.onPress}
            disabled={action.disabled}
            accessibilityRole="button"
            accessibilityLabel={action.accessibilityLabel ?? action.label}
            accessibilityState={{ disabled: Boolean(action.disabled) }}
            hitSlop={8}
            style={({ pressed }) => [
              styles.pill,
              { borderColor: on.hairline, backgroundColor: on.wash },
              (pressed || action.disabled) && styles.pressed,
            ]}
          >
            <Ionicons name={action.icon} size={14} color={on.primary} />
            <Text numberOfLines={1} style={[styles.pillText, { color: on.primary }]}>
              {action.label}
            </Text>
          </Pressable>
        ) : null}
      </View>
      <Text accessibilityRole="header" numberOfLines={2} style={[styles.title, { color: on.primary }]}>
        {title}
      </Text>
      {subtitle ? (
        <Text numberOfLines={2} style={[styles.subtitle, { color: on.secondary }]}>
          {subtitle}
        </Text>
      ) : null}
      {children}
    </Rise>
  );
}

/** The one white card that overlaps the header. */
export function AuthCard({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <Rise delay={80} from={SPACE.xl} style={[styles.card, style]}>
      {children}
    </Rise>
  );
}

/**
 * A message in a tinted rounded box: `error` with an alert icon (and a nudge when it changes), `info` with an
 * information icon. `children` go under the text, for actions.
 */
export function MessageBox({
  tone,
  title,
  message,
  children,
  style,
}: {
  tone: 'error' | 'info';
  /** A bold first line, when the message needs one. */
  title?: string;
  message: string;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const shake = useShake(tone === 'error' ? `${title ?? ''}${message}` : null);
  const colour = tone === 'error' ? MART.danger : MART.info;
  return (
    <Animated.View
      accessibilityLiveRegion="polite"
      accessibilityRole={tone === 'error' ? 'alert' : undefined}
      style={[
        styles.box,
        { backgroundColor: tint(colour, tone === 'error' ? 0.07 : 0.08), transform: [{ translateX: shake }] },
        style,
      ]}
    >
      <View style={styles.boxHead}>
        <Ionicons
          name={tone === 'error' ? 'alert-circle' : 'information-circle'}
          size={18}
          color={colour}
          style={styles.boxIcon}
        />
        {title ? (
          <View style={styles.boxCopy}>
            <Text style={styles.boxTitle}>{title}</Text>
            <Text style={[styles.boxText, { color: MART.ink }]}>{message}</Text>
          </View>
        ) : (
          <Text style={[styles.boxText, { color: tone === 'error' ? MART.danger : MART.ink }]}>{message}</Text>
        )}
      </View>
      {children}
    </Animated.View>
  );
}

/** The show/hide control at the end of a secret field. */
export function EyeToggle({ shown, onToggle }: { shown: boolean; onToggle: () => void }) {
  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="button"
      accessibilityLabel={shown ? 'Hide what you typed' : 'Show what you typed'}
      hitSlop={10}
      style={({ pressed }) => [styles.eye, pressed && styles.pressed]}
    >
      <Ionicons name={shown ? 'eye-off-outline' : 'eye-outline'} size={20} color={MART.inkQuiet} />
    </Pressable>
  );
}

/** A quiet text link with an optional leading icon. */
export function TextLink({
  label,
  onPress,
  icon,
  disabled,
  accessibilityLabel,
  style,
}: {
  label: string;
  onPress: () => void;
  icon?: IconName;
  disabled?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      hitSlop={6}
      style={({ pressed }) => [styles.link, (pressed || disabled) && styles.pressed, style]}
    >
      {icon ? <Ionicons name={icon} size={15} color={MART.inkMuted} /> : null}
      <Text numberOfLines={1} style={styles.linkText}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: SPACE.xl,
    paddingBottom: 56,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    overflow: 'hidden',
  },
  glow: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    top: -150,
    right: -110,
    opacity: 0.6,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.md,
    marginBottom: SPACE.xl,
  },
  plaque: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  plaqueText: {
    ...TYPE.label,
    fontFamily: TYPE.title.fontFamily,
  },
  logo: {
    width: 30,
    height: 30,
  },
  name: {
    ...TYPE.label,
    flex: 1,
    minWidth: 0,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.xs,
    minHeight: 32,
    maxWidth: 160,
    paddingHorizontal: SPACE.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: RADIUS.pill,
  },
  pillText: {
    ...TYPE.meta,
    fontFamily: TYPE.label.fontFamily,
    flexShrink: 1,
  },
  title: {
    ...TYPE.display,
    marginBottom: SPACE.xs,
  },
  subtitle: {
    ...TYPE.body,
  },
  card: {
    gap: SPACE.lg,
    marginTop: -32,
    marginHorizontal: SPACE.lg,
    paddingHorizontal: SPACE.lg,
    paddingVertical: SPACE.xl,
    backgroundColor: MART.paperElevated,
    borderRadius: 28,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: MART.border,
    shadowColor: MART.shadowTint,
    shadowOpacity: 0.07,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 3,
  },
  box: {
    gap: SPACE.sm,
    padding: SPACE.md,
    borderRadius: RADIUS.md,
  },
  boxHead: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACE.sm,
  },
  boxIcon: {
    marginTop: 1,
  },
  boxText: {
    ...TYPE.body,
    flex: 1,
    minWidth: 0,
  },
  boxCopy: {
    flex: 1,
    minWidth: 0,
    gap: SPACE.xxs,
  },
  boxTitle: {
    ...TYPE.heading,
    color: MART.ink,
  },
  eye: {
    padding: SPACE.xs,
  },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    gap: 6,
    minHeight: 44,
    maxWidth: '100%',
    paddingHorizontal: SPACE.md,
  },
  linkText: {
    ...TYPE.label,
    flexShrink: 1,
    color: MART.inkMuted,
  },
  pressed: {
    opacity: 0.6,
  },
});
