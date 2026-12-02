import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { BranchOption } from '@kiosk/core';
import { MART, RADIUS, SPACE, tint, zoneFor } from '../theme/mart';
import { MartText, PressableScale } from '../theme/mart-ui';
import { AuthFrame } from '../theme/AuthFrame';
import { Entrance } from '../theme/Entrance';
import { brandSheet } from '@kiosk/ui';

interface BranchSelectScreenProps {
  branches: BranchOption[];
  onSelect: (branch: BranchOption) => void;
  storeName?: string | null;
  onChangeStore?: () => void;
  /** The heading. Defaults to "Select branch". */
  title?: string;
  /** The label of the way out at the top. Defaults to "Change store"; after sign-in it is "Sign out". */
  backLabel?: string;
}

export function BranchSelectScreen({
  branches,
  onSelect,
  storeName,
  onChangeStore,
  title = 'Pick a branch',
  backLabel = 'Change store',
}: BranchSelectScreenProps) {
  const brand = MART.fallbackPrimary;
  const initials = useMemo(() => {
    const parts = (storeName ?? 'Kiosk').trim().split(/\s+/).filter(Boolean);
    return (parts[0]?.[0] ?? 'K').toUpperCase() + (parts[1]?.[0] ?? '').toUpperCase();
  }, [storeName]);
  const storeWords = useMemo(
    () =>
      new Set(
        (storeName ?? '')
          .toLowerCase()
          .replace(/[^\p{L}\p{N}\s]/gu, ' ')
          .split(/\s+/)
          .filter(Boolean)
      ),
    [storeName]
  );

  return (
    <AuthFrame
      name={storeName ?? 'Your shop'}
      initials={initials}
      action={onChangeStore ? { label: backLabel, icon: backLabel === 'Sign out' ? 'log-out-outline' : 'swap-horizontal', onPress: onChangeStore } : null}
      title={title}
      subtitle={branches.length === 1 ? 'One branch is open to you.' : `${branches.length} branches are open to you.`}
      footerNote="Each branch keeps its own tills, stock and takings."
    >
      {branches.map((item, index) => {
        const accent = zoneFor(item.id);
        const words = item.name
          .replace(/[^\p{L}\p{N}\s]/gu, ' ')
          .trim()
          .split(/\s+/)
          .filter(Boolean);
        // "Tumaini Mini Mart — Town" is the shop's own name plus a place: the place is what tells them apart.
        const own = words.filter((word) => !storeWords.has(word.toLowerCase()));
        const mark = (own.length > 0 ? own : words)
          .slice(0, 2)
          .map((word) => word[0]?.toUpperCase() ?? '')
          .join('');
        return (
          <Entrance key={item.id} delay={140 + Math.min(index, 6) * 50}>
            <PressableScale
              scaleTo={0.98}
              onPress={() => onSelect(item)}
              accessibilityRole="button"
              accessibilityLabel={`Open branch ${item.name}`}
              style={styles.place}
            >
              {/* Each branch keeps its own colour, so the place is recognised before the name is read. */}
              <View style={[styles.placeMark, { backgroundColor: tint(accent, 0.18) }]}>
                <MartText variant="label" color={tint(MART.ink, 0.75)}>
                  {mark}
                </MartText>
              </View>
              <View style={styles.placeText}>
                <MartText variant="heading" numberOfLines={1}>
                  {item.name}
                </MartText>
                <MartText variant="meta" color={MART.inkQuiet} numberOfLines={1}>
                  {item.code || 'Open this till'}
                </MartText>
              </View>
              <View style={[styles.placeGo, { backgroundColor: tint(brand, 0.1) }]}>
                <Ionicons name="arrow-forward" size={16} color={brand} />
              </View>
            </PressableScale>
          </Entrance>
        );
      })}
    </AuthFrame>
  );
}

const styles = brandSheet(() => StyleSheet.create({
  place: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.md,
    minHeight: 64,
    paddingVertical: SPACE.sm,
    paddingHorizontal: SPACE.md,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: MART.border,
    backgroundColor: MART.paperElevated,
  },
  placeMark: { width: 44, height: 44, borderRadius: RADIUS.sm, alignItems: 'center', justifyContent: 'center' },
  placeText: { flex: 1, minWidth: 0, gap: 2 },
  placeGo: { width: 32, height: 32, borderRadius: RADIUS.pill, alignItems: 'center', justifyContent: 'center' },
}));
