import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { generateIdempotencyKey, isApiError, type ApiClient } from '@kiosk/core';
import { Field, Message, Notice, OwnerButton, Panel, ScreenHeader, SectionHead, Segmented, SkeletonRows } from '../../components/owner-ui';
import { useConfirm } from '../../components/confirm';
import { ToggleRow } from '../../components/product-sheets';
import { emitLiveRefresh } from '../../lib/live-refresh';
import { fetchSupplies, postSupplierPayment } from '../../lib/owner-api';
import { kesOrDash } from '../../lib/owner-money';
import { writeFailureWords } from '../../lib/products-api';
import { PAY_METHODS, supplierPayment, unpaidFor, type PayMethod, type SupplierPaymentBody, type Supply } from '../../lib/supplies';
import { plural } from '../../lib/today';
import { useLoaded } from '../../lib/use-loaded';
import { GUTTER, MART, RADIUS, SPACE, tint } from '../../theme/mart';
import { Appear, MartText } from '../../theme/mart-ui';
import { brandSheet } from '@kiosk/ui';
import { Money } from '@kiosk/staff';

type Props = {
  api: ApiClient;
  supplierId: string;
  /** The name the list showed. The screen keeps it while it reads, and when nothing is owed any more. */
  name: string;
  /** May write down a payment (`purchasing.payment.write`). Without it the debts are shown and nothing can be marked. */
  canPay: boolean;
  onDone: () => void;
};

/** "Sat 28 Nov", from a `YYYY-MM-DD` day. No time zone is involved: the day is already the shop's own. */
function dayLabel(day: string | null): string {
  if (!day) return 'Date not known';
  const [year = 0, month = 1, date = 1] = day.split('-').map(Number);
  const at = new Date(Date.UTC(year, month - 1, date));
  return Number.isNaN(at.getTime()) ? day : at.toLocaleDateString('en-KE', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
}

/**
 * What one supplier is owed, delivery by delivery, and the way to write down that it has been paid.
 *
 * This records a payment the owner has already made, in cash, by M-Pesa or through the bank. The phone sends no money.
 * Every unpaid delivery starts ticked, so the usual case (paid them everything) is: choose how, and confirm. A delivery
 * is always settled for exactly what is owed on it, so there is no amount to type and none to get wrong.
 *
 * A payment goes into the shop's books and cannot be taken back from the phone, so it is confirmed in words that say
 * the amount, the supplier and the method. If the answer is lost, trying again sends the very same payment under the
 * same key, and the server records it once.
 */
export function OwnerSupplierScreen({ api, supplierId, name, canPay, onDone }: Props) {
  const handle = useLoaded(() => fetchSupplies(api), null, true, supplierId);
  const supplies = handle.loaded.state === 'ok' ? handle.loaded.value : null;
  const unpaid = useMemo<Supply[]>(() => (supplies ? unpaidFor(supplies, supplierId) : []), [supplies, supplierId]);
  const unpaidIds = unpaid.map((row) => row.id).join(',');

  // Every unpaid delivery is chosen to begin with, and again whenever the list of them changes.
  const [chosen, setChosen] = useState<ReadonlySet<string>>(new Set());
  useEffect(() => {
    setChosen(new Set(unpaidIds ? unpaidIds.split(',') : []));
  }, [unpaidIds]);

  const [method, setMethod] = useState<PayMethod>('cash');
  const [reference, setReference] = useState('');
  const [notify, setNotify] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [paid, setPaid] = useState<string | null>(null);
  const confirm = useConfirm();

  // One payment, one key, one body. A retry after a lost answer must send exactly what was sent before, time included,
  // or the server would see a different payment under the same key. Anything the person changes makes it a new payment.
  const sent = useRef<{ fingerprint: string; key: string; body: SupplierPaymentBody } | null>(null);

  const plan = supplierPayment({ supplierId, unpaid, chosen, method, reference, notifySupplier: notify, paidAt: new Date() });
  const totalCents = plan.ok ? plan.totalCents : 0;
  const owedCents = unpaid.reduce((total, row) => total + (row.owedCents ?? 0), 0);
  const shownName = unpaid[0]?.supplierName ?? name;

  const toggle = (id: string) => {
    if (busy) return;
    setProblem(null);
    setChosen((held) => {
      const next = new Set(held);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const send = async () => {
    if (!plan.ok) return setProblem(plan.words);
    const fingerprint = JSON.stringify({ ...plan.body, paidAt: null });
    if (!sent.current || sent.current.fingerprint !== fingerprint) {
      sent.current = { fingerprint, key: generateIdempotencyKey(), body: plan.body };
    }
    const { key, body } = sent.current;
    setBusy(true);
    setProblem(null);
    try {
      await postSupplierPayment(api, body, key);
      sent.current = null;
      setPaid(`Recorded: ${kesOrDash(plan.totalCents)} paid to ${shownName}.`);
      setReference('');
      emitLiveRefresh('suppliers');
      await handle.reload();
    } catch (error) {
      if (isApiError(error) && !error.foreign && error.status < 500) {
        // The server said no: nothing was recorded. What it holds may have moved on (someone else paid), so read again.
        sent.current = null;
        setProblem(writeFailureWords(error));
        void handle.reload();
      } else {
        setProblem('No answer from the server. Tap "Mark as paid" again: it is the same payment and will not be recorded twice.');
      }
    } finally {
      setBusy(false);
    }
  };

  const askMarkPaid = async () => {
    if (!plan.ok) return setProblem(plan.words);
    const how = PAY_METHODS.find((option) => option.key === method)?.label ?? method;
    const yes = await confirm({
      title: `Mark ${kesOrDash(plan.totalCents)} as paid?`,
      message: `To ${shownName}, by ${how}, for ${plural(plan.body.allocations.length, 'delivery', 'deliveries')}. This goes into the shop's books and cannot be undone from the phone. No money is sent.${notify ? ' The supplier gets a text to say so.' : ''}`,
      confirmLabel: 'Mark as paid',
      cancelLabel: 'Not yet',
      icon: 'checkmark-done-outline',
    });
    if (yes) void send();
  };

  if (handle.loaded.state === 'loading') {
    return (
      <View style={[styles.screen, styles.content]}>
        <ScreenHeader title={name} />
        <SkeletonRows count={3} />
      </View>
    );
  }
  if (!supplies) {
    const denied = handle.loaded.state === 'denied';
    return (
      <View style={styles.screen}>
        <Message
          icon={denied ? 'lock-closed-outline' : 'cloud-offline-outline'}
          title={denied ? 'Not allowed' : 'Could not load what is owed'}
          body={handle.loaded.state === 'denied' || handle.loaded.state === 'failed' ? handle.loaded.words : null}
          {...(denied ? {} : { action: { label: 'Try again', onPress: () => void handle.reload() } })}
        />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={handle.refreshing} onRefresh={() => void handle.refresh()} />}
    >
      <Appear delay={0}>
        <ScreenHeader title={shownName} />
      </Appear>

      {handle.loaded.state === 'ok' && handle.loaded.stale ? <Notice tone="warn">Could not refresh. These are the last figures read.</Notice> : null}
      {paid ? <Notice tone="ok">{paid}</Notice> : null}

      {unpaid.length === 0 ? (
        <Message
          icon="checkmark-circle-outline"
          title="Nothing owed"
          body={`${shownName} is paid up on every delivery.`}
          action={{ label: 'Back to Today', onPress: onDone }}
        />
      ) : (
        <>
          <Appear delay={60}>
            <Panel style={{ gap: SPACE.xs }}>
              <MartText variant="label" color={MART.inkMuted}>
                Owed in all
              </MartText>
              <Money variant="hero" text={kesOrDash(owedCents)} />
              <MartText variant="meta" color={MART.inkMuted}>
                {`On ${plural(unpaid.length, 'delivery', 'deliveries')} not yet paid in full`}
              </MartText>
            </Panel>
          </Appear>

          <Appear delay={120} style={{ gap: SPACE.md }}>
            <SectionHead>{canPay ? 'Which deliveries did you pay?' : 'Unpaid deliveries'}</SectionHead>
            <Panel style={{ gap: 0, paddingVertical: SPACE.xs }}>
              {unpaid.map((row, index) => {
                const on = chosen.has(row.id);
                const words = `${dayLabel(row.day)}, ${kesOrDash(row.owedCents)} owed${row.paid === 'part' ? ' after a part payment' : ''}`;
                const line = (
                  <>
                    {canPay ? <Ionicons name={on ? 'checkbox' : 'square-outline'} size={24} color={on ? MART.fallbackPrimary : MART.inkQuiet} /> : null}
                    <View style={{ flex: 1, gap: SPACE.xxs }}>
                      <MartText variant="label">{dayLabel(row.day)}</MartText>
                      <MartText variant="meta" color={MART.inkQuiet}>
                        {[
                          row.lineCount !== null ? plural(row.lineCount, 'item', 'items') : null,
                          row.paid === 'part' && row.totalCents !== null ? `part paid, of ${kesOrDash(row.totalCents)}` : null,
                        ]
                          .filter(Boolean)
                          .join(' · ') || 'Delivery'}
                      </MartText>
                    </View>
                    <Money variant="price" text={kesOrDash(row.owedCents)} />
                  </>
                );
                const style = [styles.line, index > 0 && styles.lineRule];
                return canPay ? (
                  <Pressable
                    key={row.id}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: on, disabled: busy }}
                    accessibilityLabel={words}
                    disabled={busy}
                    onPress={() => toggle(row.id)}
                    style={style}
                  >
                    {line}
                  </Pressable>
                ) : (
                  <View key={row.id} accessible accessibilityLabel={words} style={style}>
                    {line}
                  </View>
                );
              })}
            </Panel>
          </Appear>

          {canPay ? (
            <Appear delay={180} style={{ gap: SPACE.md }}>
              <SectionHead>How did you pay?</SectionHead>
              <Segmented options={PAY_METHODS} value={method} onChange={setMethod} disabled={busy} />
              {method !== 'cash' ? (
                <Field
                  label={method === 'mpesa' ? 'M-Pesa code (optional)' : 'Bank reference (optional)'}
                  value={reference}
                  onChangeText={setReference}
                  placeholder={method === 'mpesa' ? 'e.g. SKJ4X9ABCD' : 'e.g. the transfer number'}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  editable={!busy}
                />
              ) : null}
              <Panel>
                <ToggleRow
                  icon="chatbubble-ellipses-outline"
                  title="Text the supplier"
                  subtitle={notify ? 'They get a text saying the payment was made.' : 'Nothing is sent to the supplier.'}
                  value={notify}
                  disabled={busy}
                  onChange={setNotify}
                />
              </Panel>
              {problem ? <Notice tone="bad">{problem}</Notice> : null}
              <View style={styles.total}>
                <MartText variant="meta" color={MART.inkMuted}>
                  {chosen.size === 0 ? 'Nothing chosen' : `${plural(plan.ok ? plan.body.allocations.length : 0, 'delivery', 'deliveries')} chosen`}
                </MartText>
                <Money variant="title" text={kesOrDash(totalCents)} />
              </View>
              <OwnerButton label={totalCents > 0 ? `Mark ${kesOrDash(totalCents)} as paid` : 'Mark as paid'} busy={busy} disabled={!plan.ok} onPress={() => void askMarkPaid()} />
              <MartText variant="meta" color={MART.inkQuiet} style={{ textAlign: 'center' }}>
                This writes down a payment you have already made. It does not send money.
              </MartText>
            </Appear>
          ) : (
            <Notice tone="info">Your role can see what is owed but cannot mark a supplier as paid.</Notice>
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = brandSheet(() => StyleSheet.create({
  screen: { flex: 1, backgroundColor: MART.paper },
  content: { padding: GUTTER, paddingBottom: SPACE.xxxl, gap: SPACE.xl },
  line: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md, minHeight: 60, paddingVertical: SPACE.sm },
  lineRule: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: MART.border },
  total: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACE.lg,
    borderRadius: RADIUS.md,
    backgroundColor: tint(MART.fallbackPrimary, 0.08),
  },
}));
