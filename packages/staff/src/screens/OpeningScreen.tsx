import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Image, StyleSheet, View } from 'react-native';
import { MART, RADIUS, SPACE, onFill } from '../theme/mart';
import { MartText } from '../theme/mart-ui';

function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return ((words[0]?.[0] ?? 'K') + (words[1]?.[0] ?? words[0]?.[1] ?? '')).toUpperCase();
}

/**
 * The shop's front door while someone is let in: its own colour edge to edge, its mark, and one line for the person.
 *
 * It replaces a spinner on a blank page. The mark settles into place once and then breathes very slightly, so the
 * screen reads as working without a spinner. With motion reduced it is still. It never delays anything: it is drawn for
 * exactly as long as the check behind it takes.
 */
export function OpeningScreen({ shopName, logoUrl, headline, detail }: { shopName: string; logoUrl: string | null; headline: string; detail: string }) {
  const brand = MART.fallbackPrimary;
  const on = onFill(brand);
  const arrive = useRef(new Animated.Value(0)).current;
  const breathe = useRef(new Animated.Value(0)).current;
  const [broken, setBroken] = useState(false);

  useEffect(() => {
    let live = true;
    let loop: Animated.CompositeAnimation | null = null;
    void AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduced) => {
        if (!live) return;
        if (reduced) {
          arrive.setValue(1);
          return;
        }
        Animated.timing(arrive, { toValue: 1, duration: 320, easing: Easing.bezier(0.23, 1, 0.32, 1), useNativeDriver: true }).start();
        loop = Animated.loop(
          Animated.sequence([
            Animated.timing(breathe, { toValue: 1, duration: 900, easing: Easing.bezier(0.77, 0, 0.175, 1), useNativeDriver: true }),
            Animated.timing(breathe, { toValue: 0, duration: 900, easing: Easing.bezier(0.77, 0, 0.175, 1), useNativeDriver: true }),
          ])
        );
        loop.start();
      });
    return () => {
      live = false;
      loop?.stop();
    };
  }, [arrive, breathe]);

  return (
    <View style={[styles.fill, { backgroundColor: brand }]} accessible accessibilityLiveRegion="polite" accessibilityLabel={`${headline}. ${detail}.`}>
      <Animated.View
        style={{
          alignItems: 'center',
          gap: SPACE.lg,
          opacity: arrive,
          transform: [{ translateY: arrive.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }],
        }}
      >
        <Animated.View style={[styles.mark, { transform: [{ scale: breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] }) }] }]}>
          {logoUrl && !broken ? (
            <Image source={{ uri: logoUrl }} onError={() => setBroken(true)} resizeMode="contain" style={styles.logo} />
          ) : (
            <MartText variant="display" color={brand}>
              {initialsOf(shopName)}
            </MartText>
          )}
        </Animated.View>
        <View style={{ alignItems: 'center', gap: SPACE.xs }}>
          <MartText variant="title" color={on.primary} numberOfLines={2} style={styles.words}>
            {headline}
          </MartText>
          <MartText variant="meta" color={on.secondary} numberOfLines={1}>
            {detail}
          </MartText>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACE.xl },
  mark: { width: 96, height: 96, borderRadius: RADIUS.xl, backgroundColor: '#ffffff', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  logo: { width: 76, height: 76 },
  words: { textAlign: 'center' },
});
