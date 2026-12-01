import React, { useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import type { ApiClient } from '@kiosk/core';
import { Money } from '@kiosk/staff';
import { useConfirm } from '../../components/confirm';
import { Sheet } from '../../components/MotionSheet';
import { Chip, Field, Message, Notice, OwnerButton, Panel, ScreenHeader, SkeletonRows } from '../../components/owner-ui';
import {
  approveDrawout,
  checkRejectReason,
  describeDecisionFailure,
  drawoutLine,
  fetchPendingDrawouts,
  rejectDrawout,
  REJECT_REASON_MAX,
  timeLeftWords,
  type PendingDrawout,
} from '../../lib/drawouts';
import { feel } from '../../lib/feel';
import { kesOrDash } from '../../lib/owner-money';
import { whenWords } from '../../lib/shifts';
import { useLoaded } from '../../lib/use-loaded';
import { GUTTER, MART, SPACE } from '../../theme/mart';
import { Appear, MartText } from '../../theme/mart-ui';

/** A drawout runs out after 30 minutes, so the list is read often and the time left ticks while it is open. */
const REFRESH_MS = 20_000;
const TICK_MS = 15_000;

type Props = { api: ApiClient };

/**
 * Cash a cashier took out of the drawer above what they may take alone, waiting for the owner's OK. Approve books it as
 * spent; reject says why and puts the cash back in what the drawer should hold. Each is sent once: a second tap, or a
 * manager who decided first on another phone, is refused by the server and the list is read again.
 */
export function OwnerDrawoutsScreen({ api }: Props) {
  const pending = useLoaded(() => fetchPendingDrawouts(api), REFRESH_MS);
  const confirm = useConfirm();
  const [now, setNow] = useState(() => Date.now());
  const [busyId, setBusyId] = useState<string | null>(null);
  const [said, setSaid] = useState<{ tone: 'ok' | 'warn' | 'bad'; words: string } | null>(null);
  const [rejecting, setRejecting] = useState<PendingDrawout | null>(null);
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), TICK_MS);
    return () => clearInterval(timer);
  }, []);

  const failed = (error: unknown) => {
    const { reload, words } = describeDecisionFailure(error);
    setSaid({ tone: 'warn', words });
    feel.warn();
    if (reload) void pending.reload();
  };

  const approve = async (d: PendingDrawout) => {
    if (busyId) return;
    const yes = await confirm({
      title: `Approve ${kesOrDash(d.amountCents)}?`,
      message: `${d.askedBy} took this out of the drawer${d.category ? ` for ${d.category.toLowerCase()}` : ''}${d.recipientName ? `, to ${d.recipientName}` : ''}. Approving books it as spent.`,
      confirmLabel: 'Approve',
      cancelLabel: 'Not yet',
      icon: 'checkmark-circle-outline',
    });
    if (!yes) return;
    setBusyId(d.id);
    setSaid(null);
    try {
      await approveDrawout(api, d.id);
      feel.success();
      setSaid({ tone: 'ok', words: `Approved ${kesOrDash(d.amountCents)} for ${d.askedBy}.` });
      void pending.reload();
    } catch (error) {
      failed(error);
    } finally {
      setBusyId(null);
    }
  };

  const openReject = (d: PendingDrawout) => {
    if (busyId) return;
    setReason('');
    setReasonError(null);
    setRejecting(d);
  };

  const sendReject = async () => {
    if (!rejecting || busyId) return;
    const checked = checkRejectReason(reason);
    if (!checked.ok) {
      setReasonError(checked.words);
      return;
    }
    const d = rejecting;
    setBusyId(d.id);
    setSaid(null);
    try {
      await rejectDrawout(api, d.id, checked.reason);
      setRejecting(null);
      setSaid({ tone: 'ok', words: `Rejected. ${d.askedBy} should put ${kesOrDash(d.amountCents)} back in the till.` });
      void pending.reload();
    } catch (error) {
      setRejecting(null);
      failed(error);
    } finally {
      setBusyId(null);
    }
  };

  const loaded = pending.loaded;
  const header = (
    <Appear delay={0}>
      <ScreenHeader title="Drawouts to approve" eyebrow="Cash taken out of a till, waiting for your OK" />
    </Appear>
  );

  if (loaded.state === 'loading') {
    return (
      <View style={[styles.screen, styles.content]}>
        {header}
        <SkeletonRows count={2} />
      </View>
    );
  }

  if (loaded.state === 'denied' || loaded.state === 'failed') {
    return (
      <View style={styles.screen}>
        <View style={styles.content}>{header}</View>
        <Message
          icon={loaded.state === 'denied' ? 'lock-closed-outline' : 'cloud-offline-outline'}
          title={loaded.state === 'denied' ? 'Not allowed' : 'Could not load drawouts'}
          body={loaded.words}
          {...(loaded.state === 'failed' ? { action: { label: 'Try again', onPress: () => void pending.reload() } } : {})}
        />
      </View>
    );
  }

  const list = loaded.value;

  return (
    <>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={pending.refreshing} onRefresh={() => void pending.refresh()} />}
      >
        {header}
        {said ? <Notice tone={said.tone}>{said.words}</Notice> : null}
        {loaded.stale ? <Notice tone="warn">Could not refresh. This is the last list read.</Notice> : null}

        {list.length === 0 ? (
          <Panel style={styles.quiet}>
            <MartText variant="meta" color={MART.inkQuiet}>
              Nothing is waiting for your OK.
            </MartText>
          </Panel>
        ) : (
          list.map((d, index) => {
            const left = timeLeftWords(d.expiresAt, now);
            const busy = busyId === d.id;
            return (
              <Appear key={d.id} delay={Math.min(index, 5) * 40}>
                <Panel style={{ gap: SPACE.md }}>
                  <View style={styles.top}>
                    <View style={{ flex: 1, gap: SPACE.xxs }}>
                      <MartText variant="label" numberOfLines={1}>
                        {d.askedBy}
                      </MartText>
                      <MartText variant="meta" color={MART.inkMuted} numberOfLines={2}>
                        {drawoutLine(d)}
                      </MartText>
                    </View>
                    <Money variant="title" text={kesOrDash(d.amountCents)} />
                  </View>
                  {d.description ? (
                    <MartText variant="body" color={MART.ink}>
                      {d.description}
                    </MartText>
                  ) : null}
                  <View style={styles.when}>
                    <MartText variant="meta" color={MART.inkQuiet} style={{ flex: 1 }}>
                      {d.askedAt !== null ? `Asked ${whenWords(d.askedAt, now)}` : ' '}
                    </MartText>
                    {left ? <Chip label={left.words.toUpperCase()} tone={left.over ? 'bad' : left.urgent ? 'warn' : 'quiet'} /> : null}
                  </View>
                  <View style={styles.actions}>
                    <View style={{ flex: 1 }}>
                      <OwnerButton label="Reject" kind="quiet" disabled={busyId !== null} onPress={() => openReject(d)} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <OwnerButton label="Approve" busy={busy} disabled={busyId !== null && !busy} onPress={() => void approve(d)} />
                    </View>
                  </View>
                </Panel>
              </Appear>
            );
          })
        )}

        <MartText variant="meta" color={MART.inkQuiet}>
          The cash left the drawer when the cashier wrote it down. Approving books it as spent. Rejecting, or not deciding
          within 30 minutes, puts it back in what the drawer should hold, and the cashier should return it to the till.
        </MartText>
      </ScrollView>

      <Sheet visible={rejecting !== null} onClose={() => busyId === null && setRejecting(null)} title="Reject this drawout?">
        {rejecting ? (
          <View style={{ gap: SPACE.lg }}>
            <MartText variant="body" color={MART.inkMuted}>
              {`${rejecting.askedBy} took out ${kesOrDash(rejecting.amountCents)}. Say why it is rejected: they will see this, and the cash counts as back in the drawer.`}
            </MartText>
            <Field
              label="Why"
              value={reason}
              onChangeText={(value) => {
                setReason(value);
                if (reasonError) setReasonError(null);
              }}
              placeholder="Not agreed. Put it back in the till."
              maxLength={REJECT_REASON_MAX}
              multiline
              error={reasonError}
              autoFocus
            />
            <View style={styles.actions}>
              <View style={{ flex: 1 }}>
                <OwnerButton label="Cancel" kind="quiet" disabled={busyId !== null} onPress={() => setRejecting(null)} />
              </View>
              <View style={{ flex: 1 }}>
                <OwnerButton label="Reject" busy={busyId === rejecting.id} onPress={() => void sendReject()} />
              </View>
            </View>
          </View>
        ) : null}
      </Sheet>
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: MART.paper },
  content: { padding: GUTTER, paddingBottom: SPACE.xxxl, gap: SPACE.lg },
  quiet: { paddingVertical: SPACE.lg },
  top: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACE.md },
  when: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md },
  actions: { flexDirection: 'row', gap: SPACE.md },
});
