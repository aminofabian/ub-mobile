import React, { useRef } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Swipeable from 'react-native-gesture-handler/Swipeable';
import { feel } from '../lib/feel';
import { MART, RADIUS, SPACE, onFill } from '../theme/mart';
import { MartText } from '../theme/mart-ui';

export type SwipeAction = {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  /** The fill behind the action. Left out, the shop's main colour. */
  color?: string;
};

const ACTION_WIDTH = 92;

/**
 * A list row with one thing hiding behind it. Dragging the row to the left uncovers the action; tapping the action
 * does it and the row slides shut. Tapping the row itself still does what it always did, so the swipe is a shortcut and
 * never the only way: the same action is offered to a screen reader by name, where there is nothing to drag.
 *
 * The drag follows the finger, carries its speed when let go, and resists past the action's width. One light tap is
 * felt when the row opens, and none while it is dragged.
 */
export function SwipeRow({ action, children, radius = RADIUS.lg }: { action: SwipeAction | null; children: React.ReactNode; radius?: number }) {
  const row = useRef<Swipeable>(null);
  if (!action) return <>{children}</>;
  const fill = action.color ?? MART.fallbackPrimary;
  const ink = onFill(fill).primary;
  const act = () => {
    row.current?.close();
    feel.tap();
    action.onPress();
  };
  return (
    <View
      accessibilityActions={[{ name: 'activate', label: action.label }]}
      onAccessibilityAction={(event) => {
        if (event.nativeEvent.actionName === 'activate') act();
      }}
    >
      <Swipeable
        ref={row}
        friction={1.6}
        rightThreshold={ACTION_WIDTH / 2.5}
        overshootRight={false}
        onSwipeableWillOpen={() => feel.tap()}
        renderRightActions={(progress) => (
          <View style={[styles.behind, { width: ACTION_WIDTH + SPACE.sm }]}>
            <Animated.View
              style={{
                flex: 1,
                opacity: progress.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 0.6, 1], extrapolate: 'clamp' }),
                transform: [{ scale: progress.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1], extrapolate: 'clamp' }) }],
              }}
            >
              <Pressable accessibilityRole="button" accessibilityLabel={action.label} onPress={act} style={[styles.action, { backgroundColor: fill, borderRadius: radius }]}>
                <Ionicons name={action.icon} size={20} color={ink} />
                <MartText variant="meta" color={ink} numberOfLines={1}>
                  {action.label}
                </MartText>
              </Pressable>
            </Animated.View>
          </View>
        )}
      >
        {children}
      </Swipeable>
    </View>
  );
}

const styles = StyleSheet.create({
  behind: { paddingLeft: SPACE.sm },
  action: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4 },
});
