import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import type { ApiClient } from '@kiosk/core';
import type { phase_1 } from '@kiosk/types';
import { MART, MartText, RADIUS, SPACE, tint } from '@kiosk/staff';
import { fetchMovableShifts, moveShiftHere } from '../api/pos-api';
import { feel } from '../lib/feel';
import { formatMoney, toCents } from '../lib/money';
import { formatWhen } from '../lib/when';
import { usePosStore } from '../store/pos-store';
import { CashierButton } from './CashierPrimitives';

/** The generated shift type predates the till's name on it; the server sends it all the same. */
type ShiftResponse = phase_1.components['schemas']['ShiftResponse'] & { tillLabel?: string | null };

type Props = {
  /** Looks only while true: the sheet or card that asks for a shift is showing. */
  active: boolean;
  api: ApiClient;
  branchId: string;
  onMoved: (shift: ShiftResponse) => void;
};

/**
 * Your shift, still open on a till that lost power or broke.
 *
 * Opening a new shift here would split one drawer in two. This offers the shift that is already open instead: one tap
 * and this phone carries on with the same float and sales, no recount. Shows nothing when there is none, or when the
 * shop could not be asked — opening a shift stays possible either way.
 */
export function MoveShiftOffer({ active, api, branchId, onMoved }: Props) {
  const [movable, setMovable] = useState<ShiftResponse[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!active || !branchId) {
      setMovable([]);
      return;
    }
    let alive = true;
    fetchMovableShifts(api, branchId)
      .then((rows) => {
        if (alive) setMovable(rows);
      })
      .catch(() => {
        if (alive) setMovable([]);
      });
    return () => {
      alive = false;
    };
  }, [active, api, branchId]);

  const move = async (shiftId: string) => {
    if (busy) return;
    setBusy(true);
    try {
      const shift = await moveShiftHere(api, shiftId);
      usePosStore.getState().setShift(shift);
      feel.success();
      setMovable([]);
      onMoved(shift);
    } catch (error) {
      Alert.alert(
        'Could not move the shift',
        error instanceof Error && error.message
          ? error.message
          : 'The shop did not answer. Check the connection and try again.'
      );
    } finally {
      setBusy(false);
    }
  };

  if (movable.length === 0) return null;

  return (
    <View style={styles.list}>
      {movable.filter((shift): shift is ShiftResponse & { id: string } => Boolean(shift.id)).map((shift) => (
        <View key={shift.id} style={styles.card}>
          <MartText variant="heading">
            Your shift is still open on {shift.tillLabel?.trim() || 'another till'}
          </MartText>
          <MartText variant="body" color={MART.inkMuted}>
            Opened {formatWhen(shift.openedAt)} with {formatMoney(toCents(shift.openingCash ?? 0) ?? 0)}. Move it to this
            phone to keep selling on the same drawer. No new count.
          </MartText>
          <CashierButton
            title={busy ? 'Moving…' : 'Move my shift here'}
            icon="swap-horizontal-outline"
            busy={busy}
            disabled={busy}
            onPress={() => void move(shift.id)}
            style={styles.button}
          />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: SPACE.sm },
  card: {
    gap: SPACE.xs,
    padding: SPACE.md,
    borderRadius: RADIUS.md,
    backgroundColor: tint(MART.fallbackPrimary, 0.08),
  },
  button: { marginTop: SPACE.xs },
});
