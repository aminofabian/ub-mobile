import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { MART, RADIUS, SHADOW, SPACE, tint } from '../theme/mart';
import { MartText } from '../theme/mart-ui';
import { feel } from '../lib/feel';
import { useReducedMotion } from '../lib/reduced-motion';

/**
 * A sheet that rises from the foot of the screen on a spring, dims the page behind it, and can be pulled back down by
 * its head. It is the Admin app's own sheet: the shared one is still a plain modal slide, and the small drag / spring /
 * scrim details are the difference between a panel that appears and a panel that feels held.
 *
 * The pan lives on the grabber and title only, never the body, so a form field, a scrolling list or the keyboard keeps
 * its own gestures. Tapping the scrim, the close mark or dragging the head far enough closes it; a small pull springs
 * back. The same travel value drives the dim and the sheet's scale, so pulling it down makes the page come back up
 * under the thumb. A phone set to reduce motion gets the sheet in place without the travel.
 */
export function Sheet({
  visible,
  onClose,
  children,
  title,
  maxHeight = '88%',
}: {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
  maxHeight?: `${number}%`;
}) {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const reduced = useReducedMotion();
  const [mounted, setMounted] = useState(visible);
  const [height, setHeight] = useState(0);
  const opened = useRef(false);
  const startY = useRef(0);
  const translateY = useRef(new Animated.Value(windowHeight)).current;
  const closedAt = height || windowHeight;

  // Mount before opening, and keep the sheet mounted until the close animation has finished.
  useEffect(() => {
    if (visible) {
      setMounted(true);
      return;
    }
    if (!mounted) return;
    opened.current = false;
    const closing = Animated.timing(translateY, {
      toValue: closedAt,
      duration: reduced ? 0 : 220,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    });
    closing.start(({ finished }) => {
      if (finished) setMounted(false);
    });
    return () => closing.stop();
  }, [closedAt, mounted, reduced, translateY, visible]);

  // Open once the sheet has a measured height, so it can start below the fold instead of flashing at its final place.
  useEffect(() => {
    if (!visible || !mounted || height === 0 || opened.current) return;
    opened.current = true;
    translateY.setValue(height);
    feel.tap();
    if (reduced) {
      translateY.setValue(0);
      return;
    }
    const opening = Animated.spring(translateY, {
      toValue: 0,
      stiffness: 260,
      damping: 28,
      mass: 0.9,
      useNativeDriver: true,
    });
    opening.start();
    return () => opening.stop();
  }, [height, mounted, reduced, translateY, visible]);

  const close = useCallback(() => {
    onClose();
  }, [onClose]);

  // Pulling the head down follows the finger; a short pull springs home, a long or fast one closes the sheet.
  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_, gesture) => gesture.dy > 3,
        onPanResponderGrant: () => {
          translateY.stopAnimation((value) => {
            startY.current = value;
          });
        },
        onPanResponderMove: (_, gesture) => {
          translateY.setValue(Math.max(0, startY.current + gesture.dy));
        },
        onPanResponderRelease: (_, gesture) => {
          if (gesture.dy > 96 || gesture.vy > 0.85) {
            close();
            return;
          }
          Animated.spring(translateY, { toValue: 0, stiffness: 320, damping: 28, useNativeDriver: true }).start();
        },
        onPanResponderTerminate: () => {
          Animated.spring(translateY, { toValue: 0, stiffness: 320, damping: 28, useNativeDriver: true }).start();
        },
      }),
    [close, translateY]
  );

  if (!mounted) return null;

  const fade = translateY.interpolate({
    inputRange: [0, closedAt],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      onRequestClose={close}
      statusBarTranslucent
      presentationStyle="overFullScreen"
    >
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        <Animated.View style={[StyleSheet.absoluteFill, styles.scrim, { opacity: fade }]}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={close}
            accessibilityRole="button"
            accessibilityLabel="Close"
          />
        </Animated.View>
        <Animated.View
          accessibilityViewIsModal
          onLayout={(event) => setHeight(event.nativeEvent.layout.height)}
          style={[
            styles.sheet,
            {
              maxHeight,
              paddingBottom: Math.max(SPACE.lg, insets.bottom + SPACE.sm),
              transform: [
                { translateY },
                { scale: translateY.interpolate({ inputRange: [0, closedAt], outputRange: [1, 0.985], extrapolate: 'clamp' }) },
              ],
            },
          ]}
        >
          <View style={styles.head}>
            <View style={styles.headText} {...pan.panHandlers}>
              <View style={styles.grabber} />
              {title ? (
                <MartText variant="title" style={styles.title} numberOfLines={2}>
                  {title}
                </MartText>
              ) : null}
            </View>
            <Pressable onPress={close} hitSlop={10} accessibilityRole="button" accessibilityLabel="Close" style={styles.close}>
              <Ionicons name="close" size={20} color={MART.inkMuted} />
            </Pressable>
          </View>
          {children}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end' },
  scrim: { backgroundColor: tint(MART.ink, 0.42) },
  sheet: {
    width: '100%',
    maxWidth: 620,
    alignSelf: 'center',
    backgroundColor: MART.paperElevated,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    paddingTop: SPACE.sm,
    paddingHorizontal: SPACE.lg,
    ...SHADOW.floating,
  },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACE.sm, paddingBottom: SPACE.xs },
  headText: { flex: 1, paddingBottom: SPACE.xs },
  grabber: {
    alignSelf: 'center',
    width: 38,
    height: 5,
    borderRadius: RADIUS.pill,
    backgroundColor: MART.borderStrong,
    marginBottom: SPACE.sm,
  },
  title: { flex: 1 },
  close: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
});
