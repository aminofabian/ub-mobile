import React, { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import type { ApiClient } from '@kiosk/core';
import { MART, MartText, RADIUS, SPACE, tint } from '@kiosk/staff';
import {
  acceptHandover,
  cancelHandover,
  fetchHandoverCandidates,
  fetchIncomingHandovers,
  requestHandover,
  type HandoverCandidate,
  type ShiftHandover,
} from '../api/pos-api';
import { feel } from '../lib/feel';
import { formatMoney, parseMoney } from '../lib/money';
import { usePosStore } from '../store/pos-store';
import { CashierButton, CashierField, TABULAR_NUMS } from './CashierPrimitives';
import { DenominationCounter } from './DenominationCounter';
import { Prompt } from './Prompt';

function said(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

/**
 * The outgoing cashier hands this phone's till to a colleague. Nothing closes yet: the colleague
 * signs in on this phone, counts the drawer and confirms with their PIN, and only then does this
 * shift close on their count.
 */
export function HandoverSheet({
  visible,
  api,
  branchId,
  shiftId,
  onClose,
}: {
  visible: boolean;
  api: ApiClient;
  branchId: string;
  shiftId: string;
  onClose: () => void;
}) {
  const [people, setPeople] = useState<HandoverCandidate[] | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const [sent, setSent] = useState<ShiftHandover | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setPeople(null);
    setChosen(null);
    setSent(null);
    let alive = true;
    fetchHandoverCandidates(api, branchId)
      .then((rows) => {
        if (alive) setPeople(rows);
      })
      .catch(() => {
        if (alive) setPeople([]);
      });
    return () => {
      alive = false;
    };
  }, [visible, api, branchId]);

  const send = async () => {
    if (!chosen || busy) return;
    setBusy(true);
    try {
      setSent(await requestHandover(api, shiftId, chosen));
      feel.success();
    } catch (error) {
      Alert.alert('Could not send the handover', said(error, 'The shop did not answer. Try again.'));
    } finally {
      setBusy(false);
    }
  };

  const callOff = async () => {
    if (!sent || busy) return;
    setBusy(true);
    try {
      await cancelHandover(api, sent.id);
      setSent(null);
    } catch (error) {
      Alert.alert('Could not call it off', said(error, 'The shop did not answer. Try again.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Prompt visible={visible} title="Hand over this till" onClose={onClose}>
      <View style={styles.body}>
        {sent ? (
          <>
            <MartText variant="heading">Waiting for {sent.toUserName}</MartText>
            <MartText variant="body" color={MART.inkMuted}>
              Sign out so {sent.toUserName} can sign in on this phone. They count the drawer and confirm with their PIN.
              Until then this is still your shift. The handover waits 30 minutes.
            </MartText>
            <CashierButton title="Call it off" variant="secondary" disabled={busy} onPress={() => void callOff()} />
            <CashierButton title="Done" variant="ghost" onPress={onClose} />
          </>
        ) : (
          <>
            <MartText variant="body" color={MART.inkMuted}>
              Your colleague counts the drawer and confirms with their PIN. Your shift closes on their count, and theirs
              opens with the same cash.
            </MartText>
            {people === null ? (
              <MartText variant="meta" color={MART.inkQuiet}>
                Loading colleagues…
              </MartText>
            ) : people.length === 0 ? (
              <MartText variant="body" color={MART.inkMuted}>
                Nobody else at this branch can take a till yet. They need shift access and a till PIN.
              </MartText>
            ) : (
              people.map((p) => (
                <Pressable
                  key={p.userId}
                  onPress={() => setChosen(p.userId)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: chosen === p.userId }}
                  style={[styles.person, chosen === p.userId && styles.personChosen]}
                >
                  <MartText variant="body">{p.name?.trim() || 'Unnamed staff'}</MartText>
                </Pressable>
              ))
            )}
            <CashierButton
              title={busy ? 'Sending…' : 'Send handover'}
              busy={busy}
              disabled={busy || !chosen}
              onPress={() => void send()}
              style={styles.gap}
            />
            <CashierButton title="Not now" variant="ghost" onPress={onClose} disabled={busy} />
          </>
        )}
      </View>
    </Prompt>
  );
}

/**
 * The incoming cashier, signed in on this phone: a colleague is handing the till over. Count the
 * drawer blind and confirm with your PIN. Looks whenever it is shown and the person or the shift
 * changes; shows nothing when no handover is waiting.
 */
export function IncomingHandoverSheet({
  api,
  branchId,
  enabled,
  lookKey,
}: {
  api: ApiClient;
  branchId: string;
  enabled: boolean;
  /** Change it to look again (the signed-in person, the open shift). */
  lookKey: string;
}) {
  const [handover, setHandover] = useState<ShiftHandover | null>(null);
  const [cashText, setCashText] = useState('');
  const [pin, setPin] = useState('');
  const [counting, setCounting] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!enabled || !branchId) {
      setHandover(null);
      return;
    }
    let alive = true;
    fetchIncomingHandovers(api, branchId)
      .then((rows) => {
        if (!alive) return;
        setHandover(rows[0] ?? null);
        setCashText('');
        setPin('');
      })
      .catch(() => {
        if (alive) setHandover(null);
      });
    return () => {
      alive = false;
    };
  }, [enabled, api, branchId, lookKey]);

  const counted = parseMoney(cashText);

  const accept = async () => {
    if (!handover || busy) return;
    if (counted === null) {
      Alert.alert('Cash in the drawer', 'Type what you counted, or count by note and coin.');
      return;
    }
    if (!/^\d{4,8}$/.test(pin.trim())) {
      Alert.alert('Your PIN', 'Enter your till PIN to confirm.');
      return;
    }
    setBusy(true);
    try {
      const shift = await acceptHandover(api, handover.id, counted / 100, pin.trim());
      usePosStore.getState().setShift(shift);
      feel.success();
      setHandover(null);
    } catch (error) {
      setPin('');
      Alert.alert('Could not take over the till', said(error, 'The shop did not answer. Try again.'));
    } finally {
      setBusy(false);
    }
  };

  const decline = async () => {
    if (!handover || busy) return;
    setBusy(true);
    try {
      await cancelHandover(api, handover.id);
      setHandover(null);
    } catch (error) {
      Alert.alert('Could not decline', said(error, 'The shop did not answer. Try again.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Prompt
      visible={handover !== null}
      title={counting ? 'Count the drawer' : `${handover?.fromUserName ?? 'A colleague'} is handing you this till`}
      onClose={counting ? () => setCounting(false) : () => setHandover(null)}
    >
      {counting ? (
        <DenominationCounter
          mode="close"
          embedded
          doneLabel="Use this count"
          onCancel={() => setCounting(false)}
          onDone={(total) => {
            setCashText(String(total));
            setCounting(false);
          }}
        />
      ) : (
        <View style={styles.body}>
          <MartText variant="body" color={MART.inkMuted}>
            Count the cash in the drawer, then confirm with your PIN. Their shift closes on your count and yours opens
            with it.
          </MartText>
          <CashierField
            label="Cash in the drawer"
            value={cashText}
            onChangeText={setCashText}
            keyboardType="decimal-pad"
            placeholder="0"
            accessibilityLabel="Cash in the drawer"
            style={TABULAR_NUMS}
          />
          <CashierButton
            title="Count by note & coin"
            icon="calculator-outline"
            variant="secondary"
            onPress={() => setCounting(true)}
          />
          <CashierField
            label="Your PIN"
            value={pin}
            onChangeText={(t) => setPin(t.replace(/\D/g, ''))}
            keyboardType="number-pad"
            secureTextEntry
            maxLength={8}
            accessibilityLabel="Your PIN"
          />
          <CashierButton
            title={busy ? 'Confirming…' : `Take over (${formatMoney(counted ?? 0)})`}
            busy={busy}
            disabled={busy}
            onPress={() => void accept()}
            style={styles.gap}
          />
          <CashierButton title="Decline" variant="ghost" disabled={busy} onPress={() => void decline()} />
        </View>
      )}
    </Prompt>
  );
}

const styles = StyleSheet.create({
  body: { gap: SPACE.sm },
  gap: { marginTop: SPACE.sm },
  person: {
    padding: SPACE.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: MART.border,
  },
  personChosen: {
    borderColor: MART.fallbackPrimary,
    backgroundColor: tint(MART.fallbackPrimary, 0.08),
  },
});
