import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { theme } from '../theme';

/**
 * The shape of a list while it is being read: a few rows of grey bones where the real rows will land.
 *
 * A spinner in the middle of a blank page says only "wait". Bones say what is coming and hold the page still, so the
 * rows arrive where the eye already is. They breathe slowly so the page reads as working; with motion reduced they are
 * still. A screen reader is told once that the list is loading and is not walked through the bones.
 */
export function ListSkeleton({ rows = 5, leading = true, style }: { rows?: number; leading?: boolean; style?: StyleProp<ViewStyle> }) {
  const pulse = useRef(new Animated.Value(0.55)).current;
  useEffect(() => {
    let live = true;
    let loop: Animated.CompositeAnimation | null = null;
    void AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduced) => {
        if (!live || reduced) return;
        loop = Animated.loop(
          Animated.sequence([
            Animated.timing(pulse, { toValue: 1, duration: 700, easing: Easing.bezier(0.77, 0, 0.175, 1), useNativeDriver: true }),
            Animated.timing(pulse, { toValue: 0.55, duration: 700, easing: Easing.bezier(0.77, 0, 0.175, 1), useNativeDriver: true }),
          ])
        );
        loop.start();
      });
    return () => {
      live = false;
      loop?.stop();
    };
  }, [pulse]);

  return (
    <Animated.View style={[styles.list, { opacity: pulse }, style]} accessible accessibilityRole="progressbar" accessibilityLabel="Loading" importantForAccessibility="yes">
      {Array.from({ length: rows }).map((_, index) => (
        <View key={index} style={styles.row} importantForAccessibility="no-hide-descendants">
          {leading ? <View style={styles.square} /> : null}
          <View style={styles.lines}>
            {/* Widths vary a little, so the bones read as rows of words and not as a striped block. */}
            <View style={[styles.line, { width: `${72 - (index % 3) * 14}%` }]} />
            <View style={[styles.line, styles.lineShort, { width: `${44 - (index % 2) * 10}%` }]} />
          </View>
          <View style={styles.tail} />
        </View>
      ))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  list: { alignSelf: 'stretch', padding: theme.spacing.md, gap: theme.spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  square: { width: 40, height: 40, borderRadius: theme.borderRadius.sm, backgroundColor: theme.colors.surfaceSunken },
  lines: { flex: 1, gap: 8 },
  line: { height: 12, borderRadius: 6, backgroundColor: theme.colors.surfaceSunken },
  lineShort: { height: 10 },
  tail: { width: 48, height: 14, borderRadius: 7, backgroundColor: theme.colors.surfaceSunken },
});
