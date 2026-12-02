import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MART, RADIUS, SPACE, tint } from './mart';
import { MartText } from './mart-ui';

type IconName = keyof typeof Ionicons.glyphMap;

/**
 * The small motions that make opening a shop feel like play rather than a form: a button that breathes, a tick that
 * pops, a trail that fills, a burst of confetti at the end. Built on the `Animated` API every staff app already runs,
 * and every one of them stands still for someone who has asked for less motion.
 */

/** Whether the phone asks for less motion, kept up to date. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let live = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((on) => {
      if (live) setReduced(on);
    });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => {
      live = false;
      sub.remove();
    };
  }, []);
  return reduced;
}

/** A slow, gentle swell that draws the eye to the one thing worth tapping. */
export function Breathe({ children, style, active = true }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; active?: boolean }) {
  const reduced = useReducedMotion();
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduced || !active) {
      t.setValue(0);
      return undefined;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(t, { toValue: 1, duration: 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(t, { toValue: 0, duration: 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [t, reduced, active]);
  return (
    <Animated.View style={[style, { transform: [{ scale: t.interpolate({ inputRange: [0, 1], outputRange: [1, 1.035] }) }] }]}>
      {children}
    </Animated.View>
  );
}

/** Springs in when `show` turns on: a tick beside a field that is right, a stage that is done. */
export function PopIn({
  show,
  children,
  style,
  delay = 0,
}: {
  show: boolean;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Wait this long before springing in, so a row of them can arrive one after another. */
  delay?: number;
}) {
  const reduced = useReducedMotion();
  const t = useRef(new Animated.Value(show ? 1 : 0)).current;
  useEffect(() => {
    if (reduced) {
      t.setValue(show ? 1 : 0);
      return;
    }
    const spring = Animated.spring(t, { toValue: show ? 1 : 0, friction: 5, tension: 160, useNativeDriver: true });
    const run = show && delay > 0 ? Animated.sequence([Animated.delay(delay), spring]) : spring;
    run.start();
    return () => run.stop();
  }, [show, t, reduced, delay]);
  return (
    <Animated.View pointerEvents={show ? 'auto' : 'none'} style={[style, { opacity: t, transform: [{ scale: t }] }]}>
      {children}
    </Animated.View>
  );
}

/** A quick swell whenever `cue` changes: the shop sign answering each letter typed. */
export function Bump({ cue, children, style }: { cue: unknown; children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const reduced = useReducedMotion();
  const t = useRef(new Animated.Value(0)).current;
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (reduced) return;
    t.setValue(0);
    Animated.sequence([
      Animated.timing(t, { toValue: 1, duration: 90, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.spring(t, { toValue: 0, friction: 4, tension: 200, useNativeDriver: true }),
    ]).start();
  }, [cue, t, reduced]);
  return (
    <Animated.View style={[style, { transform: [{ scale: t.interpolate({ inputRange: [0, 1], outputRange: [1, 1.025] }) }] }]}>
      {children}
    </Animated.View>
  );
}

/** Arrives from the side the owner is heading: forward from the right, back from the left. */
export function SlideIn({
  from,
  children,
  style,
}: {
  from: 'right' | 'left';
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const reduced = useReducedMotion();
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const anim = Animated.timing(t, {
      toValue: 1,
      duration: reduced ? 160 : 380,
      easing: Easing.bezier(0.23, 1, 0.32, 1),
      useNativeDriver: true,
    });
    anim.start();
    return () => anim.stop();
  }, [t, reduced]);
  const offset = reduced ? 0 : from === 'right' ? 36 : -36;
  return (
    <Animated.View
      style={[style, { opacity: t, transform: [{ translateX: t.interpolate({ inputRange: [0, 1], outputRange: [offset, 0] }) }] }]}
    >
      {children}
    </Animated.View>
  );
}

/** A soft ring that keeps spreading from the thing that is happening now. */
function PulseRing({ size, colour }: { size: number; colour: string }) {
  const reduced = useReducedMotion();
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduced) return undefined;
    const loop = Animated.loop(
      Animated.timing(t, { toValue: 1, duration: 1600, easing: Easing.out(Easing.quad), useNativeDriver: true })
    );
    loop.start();
    return () => loop.stop();
  }, [t, reduced]);
  if (reduced) return null;
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        width: size,
        height: size,
        borderRadius: size,
        borderWidth: 2,
        borderColor: colour,
        opacity: t.interpolate({ inputRange: [0, 1], outputRange: [0.55, 0] }),
        transform: [{ scale: t.interpolate({ inputRange: [0, 1], outputRange: [1, 1.6] }) }],
      }}
    />
  );
}

export interface TrailStage {
  icon: IconName;
  label: string;
}

/**
 * Where the owner is on the way to an open shop. Each stage is a token; the line between them fills as the owner moves
 * on, and a finished stage turns into a tick with a little spring.
 */
export function ProgressTrail({ stages, at }: { stages: TrailStage[]; at: number }) {
  const reduced = useReducedMotion();
  const fill = useRef(new Animated.Value(at)).current;
  useEffect(() => {
    if (reduced) {
      fill.setValue(at);
      return;
    }
    Animated.timing(fill, { toValue: at, duration: 520, easing: Easing.bezier(0.23, 1, 0.32, 1), useNativeDriver: false }).start();
  }, [at, fill, reduced]);
  const last = Math.max(1, stages.length - 1);
  return (
    <View style={trail.wrap} accessibilityRole="progressbar" accessibilityLabel={`Step ${at + 1} of ${stages.length}: ${stages[at]?.label ?? ''}`}>
      <View style={trail.track}>
        <Animated.View
          style={[
            trail.trackFill,
            { width: fill.interpolate({ inputRange: [0, last], outputRange: ['0%', '100%'], extrapolate: 'clamp' }) },
          ]}
        />
      </View>
      {stages.map((stage, i) => {
        const done = i < at;
        const now = i === at;
        return (
          <View key={stage.label} style={trail.stage}>
            {now ? (
              <View style={trail.ringHost} pointerEvents="none">
                <PulseRing size={36} colour={MART.fallbackPrimary} />
              </View>
            ) : null}
            <View style={[trail.token, (done || now) && trail.tokenOn, now && trail.tokenNow]}>
              {done ? (
                <PopIn show>
                  <Ionicons name="checkmark" size={18} color={MART.paperElevated} />
                </PopIn>
              ) : (
                <Ionicons name={stage.icon} size={17} color={now ? MART.paperElevated : MART.inkQuiet} />
              )}
            </View>
            <MartText variant="meta" color={now ? MART.ink : MART.inkQuiet} style={trail.label}>
              {stage.label}
            </MartText>
          </View>
        );
      })}
    </View>
  );
}

const CONFETTI_COLOURS = ['#F4B740', '#E8615A', '#4FB286', '#5B8DEF', '#B57EDC', '#FFFFFF'];

/** A one-off burst of paper from the middle of the screen, for the moment the shop opens. */
export function Confetti({ pieces = 36 }: { pieces?: number }) {
  const reduced = useReducedMotion();
  const t = useRef(new Animated.Value(0)).current;
  const bits = useMemo(
    () =>
      Array.from({ length: pieces }, (_, i) => {
        const angle = (Math.PI * 2 * i) / pieces + (Math.random() - 0.5) * 0.5;
        const reach = 120 + Math.random() * 140;
        return {
          dx: Math.cos(angle) * reach,
          // Up first, then gravity brings them down past where they started.
          dy: Math.sin(angle) * reach * 0.7 - 60,
          fall: 220 + Math.random() * 160,
          spin: (Math.random() > 0.5 ? 1 : -1) * (360 + Math.random() * 540),
          colour: CONFETTI_COLOURS[i % CONFETTI_COLOURS.length] as string,
          wide: Math.random() > 0.5,
        };
      }),
    [pieces]
  );
  useEffect(() => {
    if (reduced) return;
    Animated.timing(t, { toValue: 1, duration: 1600, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  }, [t, reduced]);
  if (reduced) return null;
  return (
    <View pointerEvents="none" style={confetti.layer}>
      {bits.map((b, i) => (
        <Animated.View
          key={i}
          style={[
            confetti.bit,
            {
              width: b.wide ? 10 : 6,
              height: b.wide ? 6 : 12,
              backgroundColor: b.colour,
              opacity: t.interpolate({ inputRange: [0, 0.75, 1], outputRange: [1, 1, 0] }),
              transform: [
                { translateX: t.interpolate({ inputRange: [0, 1], outputRange: [0, b.dx] }) },
                { translateY: t.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, b.dy, b.dy + b.fall] }) },
                { rotate: t.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${b.spin}deg`] }) },
              ],
            },
          ]}
        />
      ))}
    </View>
  );
}

const trail = StyleSheet.create({
  wrap: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: SPACE.sm },
  track: {
    position: 'absolute',
    left: SPACE.sm + 18,
    right: SPACE.sm + 18,
    top: 17,
    height: 3,
    borderRadius: RADIUS.pill,
    backgroundColor: MART.paperSunken,
    overflow: 'hidden',
  },
  trackFill: { height: '100%', backgroundColor: MART.fallbackPrimary, borderRadius: RADIUS.pill },
  stage: { alignItems: 'center', gap: SPACE.xs, width: 64 },
  ringHost: { position: 'absolute', top: 0, width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  token: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: MART.paperElevated,
    borderWidth: 2,
    borderColor: MART.paperSunken,
  },
  tokenOn: { backgroundColor: MART.fallbackPrimary, borderColor: MART.fallbackPrimary },
  tokenNow: {
    borderColor: tint(MART.fallbackPrimary, 0.3),
    shadowColor: MART.fallbackPrimary,
    shadowOpacity: 0.35,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  label: { textAlign: 'center' },
});

const confetti = StyleSheet.create({
  layer: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  bit: { position: 'absolute', borderRadius: 2 },
});
