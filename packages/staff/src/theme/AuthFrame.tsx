import React from 'react';
import { Platform, Pressable, ScrollView, StatusBar, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { brandSheet } from '@kiosk/ui';
import { FONT, MART, ON_BRAND, onFill, RADIUS, SPACE, WEIGHT } from './mart';
import { MartText, Screen } from './mart-ui';
import { Entrance } from './Entrance';

type IconName = keyof typeof Ionicons.glyphMap;

/** The small pill at the top right of the header: a way out or a way back. */
export interface AuthFrameAction {
  label: string;
  icon: IconName;
  onPress: () => void;
  /** What a screen reader says, when the short label is not enough on its own. */
  accessibilityLabel?: string;
}

interface AuthFrameProps {
  /** Who the screen is for, beside the plaque: the shop's name, or the app's. */
  name: string;
  /** Letters struck into the plaque. Without them the plaque shows `icon`. */
  initials?: string | null;
  icon?: IconName;
  action?: AuthFrameAction | null;
  title: string;
  subtitle?: string | null;
  /** A line above "Powered by Kiosk", for help that belongs to no single field. */
  footerNote?: string | null;
  /** Something tappable above the footer note, such as pairing a new phone. */
  footerExtra?: React.ReactNode;
  /** Drawn over the whole screen, such as the moment a shop opens. */
  overlay?: React.ReactNode;
  cardStyle?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}

/**
 * The one frame every way into a shop wears: the brand colour across the top with a single soft light in its corner,
 * a white card riding up into its curve, and "Powered by Kiosk" at the foot. The header settles down a little and the
 * card rises after it; the screen's own rows stagger in with `Entrance` inside the card.
 */
export function AuthFrame({
  name,
  initials,
  icon = 'storefront-outline',
  action,
  title,
  subtitle,
  footerNote,
  footerExtra,
  overlay,
  cardStyle,
  children,
}: AuthFrameProps) {
  const brand = MART.fallbackPrimary;
  const on = onFill(brand);
  return (
    <Screen style={styles.container}>
      <StatusBar barStyle={on === ON_BRAND ? 'light-content' : 'dark-content'} />
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets
        showsVerticalScrollIndicator={false}
      >
        <Entrance delay={0} rise={-SPACE.md} style={[styles.pass, { backgroundColor: brand }]}>
          <View style={[styles.glow, { backgroundColor: on.wash }]} pointerEvents="none" />
          <View style={styles.passTop}>
            <View style={[styles.plaque, { backgroundColor: on.primary }]}>
              {initials ? (
                <MartText variant="label" color={brand} style={styles.plaqueMark}>
                  {initials}
                </MartText>
              ) : (
                <Ionicons name={icon} size={20} color={brand} />
              )}
            </View>
            <MartText variant="label" color={on.primary} numberOfLines={1} style={styles.passName}>
              {name}
            </MartText>
            {action ? (
              <Pressable
                onPress={action.onPress}
                accessibilityRole="button"
                accessibilityLabel={action.accessibilityLabel ?? action.label}
                hitSlop={8}
                style={({ pressed }) => [
                  styles.chip,
                  { borderColor: on.hairline, backgroundColor: on.wash },
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons name={action.icon} size={14} color={on.primary} />
                <MartText variant="meta" color={on.primary} style={styles.chipText}>
                  {action.label}
                </MartText>
              </Pressable>
            ) : null}
          </View>
          {/* Keyed on the words, so a screen that moves through steps lets each new title rise in. */}
          <Entrance key={title} delay={0} rise={SPACE.sm}>
            <MartText variant="display" color={on.primary} numberOfLines={2} accessibilityRole="header" style={styles.title}>
              {title}
            </MartText>
            {subtitle ? (
              <MartText variant="body" color={on.secondary}>
                {subtitle}
              </MartText>
            ) : null}
          </Entrance>
        </Entrance>

        <Entrance delay={80} rise={SPACE.xl} style={[styles.card, cardStyle]}>
          {children}
        </Entrance>

        <Entrance delay={340} style={styles.footer}>
          {footerExtra}
          {footerNote ? (
            <MartText variant="meta" color={MART.inkQuiet} style={styles.footerText}>
              {footerNote}
            </MartText>
          ) : null}
          <PoweredByKiosk />
        </Entrance>
      </ScrollView>
      {overlay}
    </Screen>
  );
}

/** The platform's quiet signature at the foot of the screens a person meets before the shop. */
export function PoweredByKiosk() {
  return (
    <View style={styles.footerMark}>
      <View style={[styles.footerDot, { backgroundColor: MART.fallbackPrimary }]} />
      <MartText variant="shelf" color={MART.inkQuiet}>
        POWERED BY KIOSK
      </MartText>
    </View>
  );
}

/** A tinted box with an icon for something the person must read: what went wrong, or what happened. */
export function AuthMessage({
  tone,
  children,
}: {
  tone: 'problem' | 'info';
  children: React.ReactNode;
}) {
  const colour = tone === 'problem' ? MART.danger : MART.info;
  return (
    <View
      accessibilityRole={tone === 'problem' ? 'alert' : undefined}
      accessibilityLiveRegion="polite"
      style={[styles.message, { backgroundColor: tone === 'problem' ? MART.dangerSurface : MART.infoSurface }]}
    >
      <Ionicons name={tone === 'problem' ? 'alert-circle' : 'information-circle'} size={18} color={colour} />
      <MartText variant="body" color={tone === 'problem' ? MART.danger : MART.ink} style={styles.messageText}>
        {children}
      </MartText>
    </View>
  );
}

/** One page inset for the header and the card's content, so everything shares a left line. */
const EDGE = SPACE.xxl;

const styles = brandSheet(() => StyleSheet.create({
  container: { paddingHorizontal: 0 },
  scroll: { flexGrow: 1, paddingBottom: SPACE.xl },
  pass: {
    paddingHorizontal: EDGE,
    // Clears the status bar on both platforms: an iPhone's Dynamic Island needs far more room than Android's bar.
    paddingTop: Platform.select({ ios: 68, android: 36, default: 68 }),
    paddingBottom: 56,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    overflow: 'hidden',
  },
  glow: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 999,
    top: -150,
    right: -110,
    opacity: 0.6,
  },
  passTop: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md, marginBottom: SPACE.xxl },
  plaque: { width: 40, height: 40, borderRadius: RADIUS.sm, alignItems: 'center', justifyContent: 'center' },
  plaqueMark: { fontFamily: FONT.bold, fontWeight: WEIGHT.bold, letterSpacing: 0 },
  passName: { flex: 1 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.xs,
    minHeight: 32,
    paddingHorizontal: SPACE.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: RADIUS.pill,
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
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: MART.border,
    shadowColor: MART.ink,
    shadowOpacity: 0.07,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 3,
  },
  message: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACE.sm, padding: SPACE.md, borderRadius: RADIUS.md },
  messageText: { flex: 1 },
  footer: { marginTop: 'auto', paddingTop: SPACE.xxl, paddingHorizontal: EDGE, alignItems: 'center', gap: SPACE.md },
  footerText: { textAlign: 'center', maxWidth: 300 },
  footerMark: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm },
  footerDot: { width: 8, height: 8, borderRadius: 999 },
}));
