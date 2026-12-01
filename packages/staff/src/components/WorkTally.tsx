import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { formatCents } from '@kiosk/core';

import { MART, MOTION, RADIUS, SHADOW, SPACE, onFill, tint } from '../theme/mart';
import { MartText } from '../theme/mart-ui';
import {
  formatDuration,
  onWorkTally,
  ordinal,
  readWorkTally,
  type WorkDesk,
  type WorkTally,
  type WorkTallyEvent,
} from '../lib/work-tally';

/** How long a note stays; a milestone stays a little longer. */
const NOTE_MS = 2600;
const MILESTONE_MS = 4200;

type Note = { key: number; title: string; detail: string | null; milestone: boolean };

function kes(cents: number, whole = false): string {
  const text = formatCents(cents);
  return `KES ${whole ? text.replace(/\.00$/, '') : text}`;
}

/** The words for each desk: a till rings up sales, a grocery counter sends invoices forward. */
function noteFor(desk: WorkDesk, e: NonNullable<WorkTallyEvent['event']>, key: number): Note {
  const m = e.moment;
  const took = e.durationMs != null ? formatDuration(e.durationMs) : null;
  const milestone = (title: string, detail: string | null): Note => ({ key, title, detail, milestone: true });
  const plain = (title: string, detail: string | null): Note => ({ key, title, detail, milestone: false });
  if (desk === 'till') {
    if (m?.kind === 'count') return milestone(`${ordinal(m.count)} sale today`, took ? `Served in ${took}` : kes(e.amountCents));
    if (m?.kind === 'amount') return milestone(`Past ${kes(m.cents, true)} today`, `Sale ${e.number}`);
    if (m?.kind === 'biggest') return milestone('Biggest sale today', kes(m.cents));
    if (m?.kind === 'quickest') return milestone('Quickest serve today', formatDuration(m.ms));
    return plain(`Sale ${e.number}`, took ? `Served in ${took}` : kes(e.amountCents));
  }
  const name = e.label ? `Invoice ${e.label}` : `Invoice ${e.number}`;
  if (m?.kind === 'count') return milestone(`${ordinal(m.count)} invoice today`, took ? `Built in ${took}` : kes(e.amountCents));
  if (m?.kind === 'amount') return milestone(`Past ${kes(m.cents, true)} invoiced today`, name);
  if (m?.kind === 'biggest') return milestone('Biggest invoice today', kes(m.cents));
  if (m?.kind === 'quickest') return milestone('Quickest invoice today', formatDuration(m.ms));
  return plain(name, took ? `Built in ${took} · ${kes(e.amountCents)}` : kes(e.amountCents));
}

function useTally(desk: WorkDesk, tenantId: string | null | undefined, branchId: string | null | undefined): WorkTally | null {
  const [tally, setTally] = useState<WorkTally | null>(null);
  useEffect(() => {
    const tenant = tenantId?.trim() ?? '';
    const branch = branchId?.trim() ?? '';
    if (!tenant || !branch) {
      setTally(null);
      return undefined;
    }
    let live = true;
    const refresh = () => {
      void readWorkTally(desk, tenant, branch).then((t) => {
        if (live) setTally(t);
      });
    };
    refresh();
    // The day may turn with the app open (a till left on overnight).
    const timer = setInterval(refresh, 60_000);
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

/**
 * Today at this desk, for a screen's header: "9 sales today · KES 8,340.00". The count pops when it changes.
 * Counted on this phone; the reports stay the record.
 */
export function WorkTallyChip({
  desk,
  tenantId,
  branchId,
  style,
}: {
  desk: WorkDesk;
  tenantId: string | null | undefined;
  branchId: string | null | undefined;
  style?: StyleProp<ViewStyle>;
}) {
  const tally = useTally(desk, tenantId, branchId);
  const pop = useRef(new Animated.Value(1)).current;
  const lastCount = useRef<number | null>(null);

  useEffect(() => {
    if (!tally) return;
    if (lastCount.current != null && tally.count > lastCount.current) {
      pop.setValue(0.8);
      Animated.spring(pop, { toValue: 1, friction: 4, tension: 160, useNativeDriver: true }).start();
    }
    lastCount.current = tally.count;
  }, [tally, pop]);

  if (!tally) return null;
  const noun = desk === 'till' ? (tally.count === 1 ? 'sale today' : 'sales today') : tally.count === 1 ? 'invoice today' : 'invoices today';
  const empty = desk === 'till' ? 'No sales yet today' : 'No invoices yet today';
  const spoken = tally.count === 0 ? empty : `${tally.count} ${noun}, ${kes(tally.amountCents)}`;

  return (
    <View style={[styles.chip, style]} accessible accessibilityLabel={spoken}>
      {tally.count === 0 ? (
        <MartText variant="meta" color={MART.inkQuiet}>
          {empty}
        </MartText>
      ) : (
        <>
          <Animated.View style={{ transform: [{ scale: pop }] }}>
            <MartText variant="label" color={MART.ink}>
              {tally.count}
            </MartText>
          </Animated.View>
          <MartText variant="meta" color={MART.inkMuted} numberOfLines={1}>
            {noun} · {kes(tally.amountCents)}
          </MartText>
        </>
      )}
    </View>
  );
}

/**
 * Shows a short note at the top of the screen after each sale or invoice: its number and how quickly it was done, or a
 * milestone when it earned one. Mount once near the root of an app. It never takes a touch, says the note aloud for
 * screen readers, and only fades when the phone asks for less motion. `onMilestone` is the app's own tick (haptics).
 */
export function WorkTallyNotes({
  desk,
  tenantId,
  branchId,
  topInset = 0,
  milestonesOnly = false,
  onMilestone,
}: {
  desk: WorkDesk;
  tenantId: string | null | undefined;
  branchId: string | null | undefined;
  /** The safe-area top inset, so the note clears the notch. */
  topInset?: number;
  /** The screen already confirms each one: only milestones get a note. */
  milestonesOnly?: boolean;
  onMilestone?: () => void;
}) {
  const [note, setNote] = useState<Note | null>(null);
  const keyRef = useRef(0);
  const show = useRef(new Animated.Value(0)).current;
  const reduced = useRef(false);
  const milestoneRef = useRef(onMilestone);
  milestoneRef.current = onMilestone;

  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then((on) => {
      reduced.current = on;
    });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (on) => {
      reduced.current = on;
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    const tenant = tenantId?.trim() ?? '';
    const branch = branchId?.trim() ?? '';
    return onWorkTally((ev) => {
      if (ev.desk !== desk || ev.tenantId !== tenant || ev.branchId !== branch || !ev.event) return;
      keyRef.current += 1;
      const next = noteFor(desk, ev.event, keyRef.current);
      if (next.milestone) milestoneRef.current?.();
      if (milestonesOnly && !next.milestone) return;
      AccessibilityInfo.announceForAccessibility([next.title, next.detail].filter(Boolean).join(', '));
      setNote(next);
    });
  }, [desk, tenantId, branchId, milestonesOnly]);

  useEffect(() => {
    if (!note) return undefined;
    show.setValue(0);
    const stay = note.milestone ? MILESTONE_MS : NOTE_MS;
    const run = Animated.sequence([
      Animated.timing(show, { toValue: 1, duration: MOTION.state, easing: MOTION.easeOut, useNativeDriver: true }),
      Animated.delay(stay - MOTION.state - MOTION.exit),
      Animated.timing(show, { toValue: 0, duration: MOTION.exit, easing: MOTION.easeIn, useNativeDriver: true }),
    ]);
    run.start(({ finished }) => {
      if (finished) setNote((current) => (current?.key === note.key ? null : current));
    });
    return () => run.stop();
  }, [note, show]);

  if (!note) return null;
  const fill = note.milestone ? MART.fallbackPrimary : MART.paperElevated;
  const ink = note.milestone ? onFill(MART.fallbackPrimary) : null;
  const translateY = reduced.current ? 0 : show.interpolate({ inputRange: [0, 1], outputRange: [-12, 0] });

  return (
    <View pointerEvents="none" style={[styles.host, { top: topInset + SPACE.sm }]} importantForAccessibility="no-hide-descendants">
      <Animated.View
        style={[
          styles.note,
          { backgroundColor: fill, borderColor: note.milestone ? fill : MART.border, opacity: show, transform: [{ translateY }] },
        ]}
      >
        <MartText variant={note.milestone ? 'heading' : 'label'} color={ink ? ink.primary : MART.ink} numberOfLines={1}>
          {note.title}
        </MartText>
        {note.detail ? (
          <MartText variant="meta" color={ink ? ink.secondary : MART.inkMuted} numberOfLines={1}>
            {note.detail}
          </MartText>
        ) : null}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: SPACE.xs,
    paddingHorizontal: SPACE.sm,
    paddingVertical: SPACE.xxs,
    borderRadius: RADIUS.pill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: MART.borderStrong,
    backgroundColor: tint(MART.paperElevated, 0.9),
  },
  host: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 50,
    elevation: 50,
  },
  note: {
    minWidth: 180,
    maxWidth: 320,
    alignItems: 'center',
    gap: SPACE.xxs,
    paddingHorizontal: SPACE.lg,
    paddingVertical: SPACE.sm,
    borderRadius: RADIUS.md,
    borderWidth: StyleSheet.hairlineWidth,
    ...SHADOW.card,
  },
});
