import React from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { ApiClient } from '@kiosk/core';
import { Money } from '@kiosk/staff';
import { Chip, Message, Notice, Panel, Row, ScreenHeader, SectionHead, SkeletonRows } from '../../components/owner-ui';
import { fetchPendingDrawouts } from '../../lib/drawouts';
import { kesOrDash } from '../../lib/owner-money';
import { fetchBranchShifts, openLine, takingsWords, varianceView, whenWords, type ShiftRow } from '../../lib/shifts';
import { useLoaded } from '../../lib/use-loaded';
import { GUTTER, MART, SPACE } from '../../theme/mart';
import { Appear, MartText } from '../../theme/mart-ui';

/** Open drawers change with every cash sale, so the list is read again this often while it is on screen. */
const REFRESH_MS = 60_000;

type Props = {
  api: ApiClient;
  branchId: string;
  branchName: string | null;
  onOpenShift: (shift: { shiftId: string; cashierName: string; tillLabel: string | null }) => void;
  /** Opens the drawouts waiting for an OK. Absent when the person may not approve them. */
  onOpenDrawouts?: () => void;
};

/**
 * The branch's shifts: who has a till open now, the float and the cash the drawer should hold, and how the last shifts
 * counted out. Looking only. Opening, closing and counting a drawer are done at the till, by the person whose drawer it is.
 */
export function OwnerShiftsScreen({ api, branchId, branchName, onOpenShift, onOpenDrawouts }: Props) {
  // Only a count, to say there is something to decide; the decisions are made on their own screen.
  const drawouts = useLoaded(() => fetchPendingDrawouts(api), REFRESH_MS, onOpenDrawouts !== undefined);
  const waiting = drawouts.loaded.state === 'ok' ? drawouts.loaded.value.length : 0;
  const shifts = useLoaded(() => fetchBranchShifts(api, branchId), REFRESH_MS, true, branchId);
  const loaded = shifts.loaded;
  const now = Date.now();

  const header = (
    <Appear delay={0}>
      <ScreenHeader title="Shifts" eyebrow={branchName ?? null} />
    </Appear>
  );

  if (loaded.state === 'loading') {
    return (
      <View style={[styles.screen, styles.content]}>
        {header}
        <SkeletonRows count={4} />
      </View>
    );
  }

  if (loaded.state === 'denied' || loaded.state === 'failed') {
    return (
      <View style={styles.screen}>
        <View style={styles.content}>{header}</View>
        <Message
          icon={loaded.state === 'denied' ? 'lock-closed-outline' : 'cloud-offline-outline'}
          title={loaded.state === 'denied' ? 'Not allowed' : 'Could not load shifts'}
          body={loaded.words}
          {...(loaded.state === 'failed' ? { action: { label: 'Try again', onPress: () => void shifts.reload() } } : {})}
        />
      </View>
    );
  }

  const { open, closed } = loaded.value;
  const open1 = (shift: ShiftRow) => onOpenShift({ shiftId: shift.id, cashierName: shift.cashierName, tillLabel: shift.tillLabel });

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={shifts.refreshing}
          onRefresh={() => {
            void shifts.refresh();
            void drawouts.reload();
          }}
        />
      }
    >
      {header}
      {loaded.stale ? <Notice tone="warn">Could not refresh. These are the last figures read.</Notice> : null}

      {onOpenDrawouts && waiting > 0 ? (
        <Appear delay={35}>
          <Row
            icon="cash-outline"
            title={waiting === 1 ? '1 drawout needs your OK' : `${waiting} drawouts need your OK`}
            subtitle="Cash taken out of a till. Each one runs out after 30 minutes."
            onPress={onOpenDrawouts}
          />
        </Appear>
      ) : null}

      <Appear delay={70} style={{ gap: SPACE.md }}>
        <SectionHead>Open now</SectionHead>
        {open.length === 0 ? (
          <Panel style={styles.quiet}>
            <MartText variant="meta" color={MART.inkQuiet}>
              No till is open at this branch.
            </MartText>
          </Panel>
        ) : (
          <Panel style={{ gap: 0 }}>
            {open.map((shift, index) => {
              const { line, leftOpen } = openLine(shift, now);
              const took = takingsWords(shift);
              return (
                <Pressable
                  key={shift.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${shift.cashierName}, ${line}.${took ? ` Takings ${took}.` : ''} Float ${kesOrDash(shift.floatCents)}. Expected in the drawer ${kesOrDash(shift.expectedCents)}.${leftOpen ? ' Open a long time.' : ''} Open`}
                  onPress={() => open1(shift)}
                  style={({ pressed }) => [styles.line, index === 0 && styles.firstLine, pressed && styles.pressed]}
                >
                  <View style={{ flex: 1, gap: SPACE.xxs }}>
                    <MartText variant="label" numberOfLines={1}>
                      {shift.cashierName}
                    </MartText>
                    <MartText variant="meta" color={MART.inkMuted} numberOfLines={2}>
                      {line}
                    </MartText>
                    {took ? (
                      <MartText variant="meta" color={MART.ink} numberOfLines={2}>
                        {`Takings ${took}`}
                      </MartText>
                    ) : null}
                    <MartText variant="meta" color={MART.inkQuiet} numberOfLines={1}>
                      {`Float ${kesOrDash(shift.floatCents)}`}
                    </MartText>
                  </View>
                  <View style={styles.figure}>
                    <Money variant="price" text={kesOrDash(shift.expectedCents)} />
                    <MartText variant="shelf" color={MART.inkQuiet}>
                      IN DRAWER
                    </MartText>
                    {leftOpen ? <Chip label="LEFT OPEN?" tone="warn" /> : null}
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={MART.inkQuiet} />
                </Pressable>
              );
            })}
          </Panel>
        )}
        {open.length > 0 ? (
          <MartText variant="meta" color={MART.inkQuiet}>
            Takings are every sale on the shift, M-Pesa and cash, less refunds. In drawer is the cash the till expects: the float, plus cash sales, less refunds and drawouts.
          </MartText>
        ) : null}
      </Appear>

      <Appear delay={140} style={{ gap: SPACE.md }}>
        <SectionHead>Recently closed</SectionHead>
        {closed.length === 0 ? (
          <Panel style={styles.quiet}>
            <MartText variant="meta" color={MART.inkQuiet}>
              No shift has been closed at this branch yet.
            </MartText>
          </Panel>
        ) : (
          <Panel style={{ gap: 0 }}>
            {closed.map((shift, index) => {
              const variance = varianceView(shift.varianceCents);
              const took = takingsWords(shift);
              const when = whenWords(shift.closedAt ?? shift.openedAt, now);
              const sub = [shift.tillLabel, shift.closedAt !== null ? `closed ${when}` : when, shift.automatic ? 'automatic' : null]
                .filter((part): part is string => part !== null)
                .join(' · ');
              return (
                <Pressable
                  key={shift.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${shift.cashierName}, ${sub}.${took ? ` Takings ${took}.` : ''} Expected ${kesOrDash(shift.expectedCents)}, counted ${kesOrDash(shift.countedCents)}, ${variance.spoken}. Open`}
                  onPress={() => open1(shift)}
                  style={({ pressed }) => [styles.line, index === 0 && styles.firstLine, pressed && styles.pressed]}
                >
                  <View style={{ flex: 1, gap: SPACE.xxs }}>
                    <MartText variant="label" numberOfLines={1}>
                      {shift.cashierName}
                    </MartText>
                    <MartText variant="meta" color={MART.inkMuted} numberOfLines={2}>
                      {sub}
                    </MartText>
                    {took ? (
                      <MartText variant="meta" color={MART.ink} numberOfLines={2}>
                        {`Takings ${took}`}
                      </MartText>
                    ) : null}
                    <MartText variant="meta" color={MART.inkQuiet} numberOfLines={2}>
                      {`Expected ${kesOrDash(shift.expectedCents)} · counted ${kesOrDash(shift.countedCents)}`}
                    </MartText>
                  </View>
                  <Chip label={variance.label.toUpperCase()} tone={variance.tone} />
                  <Ionicons name="chevron-forward" size={18} color={MART.inkQuiet} />
                </Pressable>
              );
            })}
          </Panel>
        )}
        <MartText variant="meta" color={MART.inkQuiet}>
          Shifts are opened, counted and closed at the till. Older shifts are on the web.
        </MartText>
      </Appear>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: MART.paper },
  content: { padding: GUTTER, paddingBottom: SPACE.xxxl, gap: SPACE.lg },
  quiet: { paddingVertical: SPACE.lg },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.md,
    minHeight: 64,
    paddingVertical: SPACE.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: MART.border,
  },
  firstLine: { borderTopWidth: 0 },
  pressed: { opacity: 0.6 },
  figure: { alignItems: 'flex-end', gap: SPACE.xxs },
});
