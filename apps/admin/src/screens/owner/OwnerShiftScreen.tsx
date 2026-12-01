import React from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import type { ApiClient } from '@kiosk/core';
import { Money } from '@kiosk/staff';
import { Chip, Message, Notice, Panel, ScreenHeader, SectionHead, SkeletonRows } from '../../components/owner-ui';
import { kesOrDash } from '../../lib/owner-money';
import { fetchShift, lengthWords, STATUS_WORDS, varianceView, whenWords, type ShiftDetail } from '../../lib/shifts';
import { shiftTimeline, type TimelineTone } from '../../lib/shift-timeline';
import { plural } from '../../lib/today';
import { useLoaded } from '../../lib/use-loaded';
import { GUTTER, MART, SPACE } from '../../theme/mart';
import { Appear, MartText } from '../../theme/mart-ui';

/** An open drawer moves with every cash sale; a closed one does not, but reading it again costs little. */
const REFRESH_MS = 60_000;

type Props = {
  api: ApiClient;
  shiftId: string;
  /** What the list said, shown while the shift is read. */
  cashierName: string;
  tillLabel: string | null;
  /** Opens another shift: the one a handover came from or went to. */
  onOpenShift?: (shiftId: string) => void;
};

const MONEY_WORDS: Record<string, string> = {
  paid_in: 'Paid in',
  paid_out: 'Paid out',
  safe_drop: 'Safe drop',
  drawout: 'Drawout',
};

function moneyWords(type: string): string {
  return MONEY_WORDS[type.toLowerCase()] ?? type.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
}

/** One shift: when it ran, the float, what the drawer should hold and, once counted, what it held. Looking only. */
export function OwnerShiftScreen({ api, shiftId, cashierName, tillLabel, onOpenShift }: Props) {
  const shift = useLoaded(() => fetchShift(api, shiftId, tillLabel), REFRESH_MS, true, shiftId);
  const loaded = shift.loaded;
  const now = Date.now();

  if (loaded.state === 'loading') {
    return (
      <View style={[styles.screen, styles.content]}>
        <ScreenHeader title={cashierName} eyebrow={tillLabel} />
        <SkeletonRows count={3} />
      </View>
    );
  }

  if (loaded.state === 'denied' || loaded.state === 'failed') {
    return (
      <View style={styles.screen}>
        <View style={styles.content}>
          <ScreenHeader title={cashierName} eyebrow={tillLabel} />
        </View>
        <Message
          icon={loaded.state === 'denied' ? 'lock-closed-outline' : 'cloud-offline-outline'}
          title={loaded.state === 'denied' ? 'Not allowed' : 'Could not load this shift'}
          body={loaded.words}
          {...(loaded.state === 'failed' ? { action: { label: 'Try again', onPress: () => void shift.reload() } } : {})}
        />
      </View>
    );
  }

  const s: ShiftDetail = loaded.value;
  const isOpen = s.status === 'open';
  const variance = varianceView(s.varianceCents);
  const ran = lengthWords(s.openedAt, isOpen ? now : s.closedAt);
  const timeline = shiftTimeline(s.events, s.id);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={shift.refreshing} onRefresh={() => void shift.refresh()} />}
    >
      <Appear delay={0} style={{ gap: SPACE.sm }}>
        <ScreenHeader title={s.cashierName} eyebrow={s.tillLabel} trailing={<Chip label={STATUS_WORDS[s.status].toUpperCase()} tone={isOpen ? 'ok' : 'quiet'} />} />
        {s.automatic ? <Notice tone="info">Kept by the system while the shop ran without shifts.</Notice> : null}
      </Appear>
      {loaded.stale ? <Notice tone="warn">Could not refresh. These are the last figures read.</Notice> : null}

      <Appear delay={70}>
        <Panel style={{ gap: 0 }}>
          <Line label="Opened" value={whenWords(s.openedAt, now)} first />
          {isOpen ? null : <Line label="Closed" value={whenWords(s.closedAt, now)} />}
          {ran ? <Line label={isOpen ? 'Open for' : 'Ran for'} value={ran} /> : null}
          {s.closedByName && s.closedByName !== s.cashierName ? <Line label="Closed by" value={s.closedByName} /> : null}
        </Panel>
      </Appear>

      {s.takingsCents !== null ? (
        <Appear delay={105}>
          <Panel style={{ gap: SPACE.xxs }}>
            <MartText variant="meta" color={MART.inkMuted}>
              {isOpen ? 'Takings so far' : 'Takings'}
            </MartText>
            <Money variant="title" text={kesOrDash(s.takingsCents)} />
            <MartText variant="meta" color={MART.inkQuiet}>
              {s.saleCount === null ? 'Every payment method, less refunds' : `${plural(s.saleCount, 'sale', 'sales')}, every payment method, less refunds`}
            </MartText>
          </Panel>
        </Appear>
      ) : null}

      <Appear delay={140} style={{ gap: SPACE.md }}>
        <SectionHead>Cash</SectionHead>
        <Panel style={{ gap: 0 }}>
          <MoneyLine label="Float" cents={s.floatCents} first />
          {s.takenOutCents !== null && s.takenOutCents > 0 ? <MoneyLine label="Drawouts" cents={s.takenOutCents} /> : null}
          <MoneyLine label={isOpen ? 'Expected in drawer now' : 'Expected'} cents={s.expectedCents} />
          {isOpen ? null : <MoneyLine label="Counted" cents={s.countedCents} />}
          {isOpen ? null : (
            <View
              accessible
              accessibilityLabel={`Variance: ${variance.spoken}`}
              style={styles.line}
            >
              <MartText variant="label" style={{ flex: 1 }}>
                Variance
              </MartText>
              <Chip label={variance.label.toUpperCase()} tone={variance.tone} />
            </View>
          )}
        </Panel>
        {isOpen ? (
          <MartText variant="meta" color={MART.inkQuiet}>
            The cashier counts the drawer at the till when they close the shift.
          </MartText>
        ) : null}
        {s.blindClosing && !isOpen ? (
          <MartText variant="meta" color={MART.inkQuiet}>
            Counted blind: the cashier did not see the expected figure.
          </MartText>
        ) : null}
      </Appear>

      {timeline.length > 0 ? (
        <Appear delay={160} style={{ gap: SPACE.md }}>
          <SectionHead>What happened</SectionHead>
          <Panel style={{ gap: 0 }}>
            {timeline.map((line, index) => (
              <View
                key={line.id}
                accessible={line.link === null}
                accessibilityLabel={[line.title, line.detail, line.at !== null ? whenWords(line.at, now) : null].filter(Boolean).join('. ')}
                style={[styles.event, index === 0 && styles.firstLine]}
              >
                <View style={[styles.dot, { backgroundColor: TONE_INK[line.tone] }]} />
                <View style={{ flex: 1, gap: SPACE.xxs }}>
                  <View style={styles.eventHead}>
                    <MartText variant="label" style={{ flex: 1 }}>
                      {line.title}
                    </MartText>
                    {line.at !== null ? (
                      <MartText variant="meta" color={MART.inkQuiet}>
                        {whenWords(line.at, now)}
                      </MartText>
                    ) : null}
                  </View>
                  {line.detail ? (
                    <MartText variant="meta" color={MART.inkMuted}>
                      {line.detail}
                    </MartText>
                  ) : null}
                  {line.link && onOpenShift ? (
                    <Pressable
                      accessibilityRole="link"
                      accessibilityLabel={`${line.title}. ${line.link.label}`}
                      hitSlop={8}
                      onPress={() => onOpenShift(line.link!.shiftId)}
                      style={({ pressed }) => [styles.link, pressed && { opacity: 0.6 }]}
                    >
                      <MartText variant="label" color={MART.info}>
                        {line.link.label}
                      </MartText>
                    </Pressable>
                  ) : null}
                </View>
              </View>
            ))}
          </Panel>
        </Appear>
      ) : null}

      {s.varianceReason || s.closingNotes || s.openingNotes ? (
        <Appear delay={180} style={{ gap: SPACE.md }}>
          <SectionHead>Notes</SectionHead>
          <Panel style={{ gap: SPACE.md }}>
            {s.varianceReason ? <Note label="Why it was off" text={s.varianceReason} /> : null}
            {s.closingNotes ? <Note label="At closing" text={s.closingNotes} /> : null}
            {s.openingNotes ? <Note label="At opening" text={s.openingNotes} /> : null}
          </Panel>
        </Appear>
      ) : null}

      {s.money.length > 0 ? (
        <Appear delay={210} style={{ gap: SPACE.md }}>
          <SectionHead>Cash taken out</SectionHead>
          <Panel style={{ gap: 0 }}>
            {s.money.map((entry, index) => (
              <View
                key={`${entry.type}-${entry.at ?? index}-${index}`}
                accessible
                accessibilityLabel={`${moneyWords(entry.type)} ${kesOrDash(entry.amountCents)}${entry.description ? `, ${entry.description}` : ''}`}
                style={[styles.line, index === 0 && styles.firstLine]}
              >
                <View style={{ flex: 1, gap: SPACE.xxs }}>
                  <MartText variant="label">{moneyWords(entry.type)}</MartText>
                  <MartText variant="meta" color={MART.inkMuted} numberOfLines={2}>
                    {[entry.description, entry.byName, entry.at !== null ? whenWords(entry.at, now) : null].filter(Boolean).join(' · ') || ' '}
                  </MartText>
                </View>
                <Money variant="price" text={kesOrDash(entry.amountCents)} />
              </View>
            ))}
          </Panel>
        </Appear>
      ) : null}
    </ScrollView>
  );
}

function Line({ label, value, first }: { label: string; value: string; first?: boolean }) {
  return (
    <View accessible accessibilityLabel={`${label}: ${value}`} style={[styles.line, first && styles.firstLine]}>
      <MartText variant="meta" color={MART.inkMuted} style={{ flex: 1 }}>
        {label}
      </MartText>
      <MartText variant="label">{value}</MartText>
    </View>
  );
}

function MoneyLine({ label, cents, first }: { label: string; cents: number | null; first?: boolean }) {
  return (
    <View accessible accessibilityLabel={`${label}: ${kesOrDash(cents)}`} style={[styles.line, first && styles.firstLine]}>
      <MartText variant="label" style={{ flex: 1 }}>
        {label}
      </MartText>
      <Money variant="price" text={kesOrDash(cents)} />
    </View>
  );
}

function Note({ label, text }: { label: string; text: string }) {
  return (
    <View style={{ gap: SPACE.xxs }}>
      <MartText variant="meta" color={MART.inkQuiet}>
        {label}
      </MartText>
      <MartText variant="body">{text}</MartText>
    </View>
  );
}

/** The dot beside each step: the words say what happened, the colour only how much it matters. */
const TONE_INK: Record<TimelineTone, string> = {
  get ok() {
    return MART.success;
  },
  get warn() {
    return MART.warning;
  },
  get bad() {
    return MART.danger;
  },
  get quiet() {
    return MART.border;
  },
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: MART.paper },
  event: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACE.md,
    paddingVertical: SPACE.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: MART.border,
  },
  eventHead: { flexDirection: 'row', alignItems: 'baseline', gap: SPACE.sm },
  dot: { width: 8, height: 8, borderRadius: 4, marginTop: 7 },
  link: { minHeight: 32, justifyContent: 'center', alignSelf: 'flex-start' },
  content: { padding: GUTTER, paddingBottom: SPACE.xxxl, gap: SPACE.lg },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.md,
    minHeight: 48,
    paddingVertical: SPACE.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: MART.border,
  },
  firstLine: { borderTopWidth: 0 },
});
