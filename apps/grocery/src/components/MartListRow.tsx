import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MART, SPACE, TicketCard, TicketTag } from '@kiosk/staff';
import type { Tone } from '../lib/sale-words';
import { brandSheet } from '@kiosk/ui';

type Props = {
  title: string;
  subtitle?: string;
  right?: string;
  rightTone?: Tone;
  onPress?: () => void;
  selected?: boolean;
};

/** One sale in the MART ticket language: brand head, wave, paper foot with its state. */
export function MartListRow({ title, subtitle, right, rightTone = 'normal', onPress, selected = false }: Props) {
  return (
    <TicketCard
      dense
      title={title}
      subtitle={subtitle}
      selected={selected}
      {...(onPress ? { onPress } : {})}
    >
      <View style={styles.foot}>
        {right ? (
          <TicketTag label={right} tone={rightTone === 'normal' ? 'quiet' : rightTone} />
        ) : (
          <View />
        )}
        {onPress ? <Ionicons name="chevron-forward" size={17} color={MART.inkQuiet} /> : null}
      </View>
    </TicketCard>
  );
}

const styles = brandSheet(() => StyleSheet.create({
  foot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: SPACE.sm },
}));
