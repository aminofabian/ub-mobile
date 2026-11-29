import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MART, RADIUS, SPACE, tint } from '../theme/mart';
import { Appear, MartText, PressableScale } from '../theme/mart-ui';
import { feel } from '../lib/feel';
import { Sheet } from './MotionSheet';

export type ActionItem = {
  label: string;
  subtitle?: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  tone?: 'default' | 'danger';
  disabled?: boolean;
};

/**
 * A short list of things that can be done to the thing that was pressed: the mobile version of a context menu, raised
 * from the bottom where the thumb already is. Each row is a full-width target; the sheet is dismissed before the action
 * runs, so a screen can open without a panel lingering over it.
 */
export function ActionMenu({
  visible,
  title,
  actions,
  onClose,
}: {
  visible: boolean;
  title: string;
  actions: ActionItem[];
  onClose: () => void;
}) {
  return (
    <Sheet visible={visible} onClose={onClose} title={title} maxHeight="70%">
      <View style={styles.list}>
        {actions.map((action, index) => {
          const danger = action.tone === 'danger';
          return (
            <Appear key={`${action.label}:${action.icon}`} delay={index * 35} rise={6}>
              <PressableScale
                accessibilityRole="button"
                accessibilityLabel={action.subtitle ? `${action.label}. ${action.subtitle}` : action.label}
                accessibilityState={{ disabled: action.disabled === true }}
                disabled={action.disabled}
                onPress={() => {
                  if (action.disabled) return;
                  feel.tap();
                  onClose();
                  action.onPress();
                }}
                style={[styles.action, action.disabled === true && { opacity: 0.5 }]}
              >
                <View style={[styles.mark, { backgroundColor: tint(danger ? MART.danger : MART.fallbackPrimary, 0.11) }]}>
                  <Ionicons name={action.icon} size={20} color={danger ? MART.danger : MART.fallbackPrimary} />
                </View>
                <View style={styles.copy}>
                  <MartText variant="heading" color={danger ? MART.danger : MART.ink} numberOfLines={1}>
                    {action.label}
                  </MartText>
                  {action.subtitle ? (
                    <MartText variant="meta" color={MART.inkMuted} numberOfLines={2}>
                      {action.subtitle}
                    </MartText>
                  ) : null}
                </View>
                <Ionicons name="chevron-forward" size={18} color={MART.inkQuiet} />
              </PressableScale>
            </Appear>
          );
        })}
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  list: { gap: SPACE.sm, paddingTop: SPACE.xs },
  action: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.md,
    minHeight: 66,
    padding: SPACE.md,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: MART.border,
    backgroundColor: MART.paper,
  },
  mark: { width: 42, height: 42, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, gap: SPACE.xxs },
});
