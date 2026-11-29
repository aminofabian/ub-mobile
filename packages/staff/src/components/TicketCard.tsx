import React, { useState } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { FONT, MART, RADIUS, SHADOW, SPACE, onFill, tint } from '../theme/mart';
import { MartText, PressableScale } from '../theme/mart-ui';
import { brandSheet } from '@kiosk/ui';

export type TicketTone = 'quiet' | 'ok' | 'warn' | 'danger';

const TAG: Record<TicketTone, { bg: string; ink: string }> = {
  quiet: { bg: MART.paperSunken, ink: MART.inkMuted },
  ok: { bg: MART.successSurface, ink: MART.success },
  warn: { bg: MART.warningSurface, ink: MART.warning },
  danger: { bg: MART.dangerSurface, ink: MART.danger },
};

/** A short status on a ticket: the count, the difference, or where the line stands. */
export function TicketTag({ label, tone = 'quiet' }: { label: string; tone?: TicketTone }) {
  const look = TAG[tone];
  return (
    <View style={[styles.tag, { backgroundColor: look.bg }]}>
      <MartText variant="shelf" color={look.ink} style={styles.tagText} numberOfLines={1}>
        {label}
      </MartText>
    </View>
  );
}

/** The same smooth paper curve the shelf card wears, sized to the card it is in: one arc, not a row of bumps. */
function WaveEdge() {
  const [width, setWidth] = useState(0);
  const sag = Math.min(18, Math.max(7, width * 0.08));
  const radius = width > 0 ? (width * width) / (8 * sag) + sag / 2 : 0;
  return (
    <View
      pointerEvents="none"
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={[styles.wave, { top: -sag, height: sag * 2 }]}
    >
      {width > 0 ? (
        <View
          style={[
            styles.curve,
            {
              width: radius * 2,
              height: radius * 2,
              borderRadius: radius,
              left: width / 2 - radius,
            },
          ]}
        />
      ) : null}
    </View>
  );
}

export type TicketCardProps = {
  title: string;
  subtitle?: string | null;
  /** A status in the green head: usually a `TicketTag`. */
  right?: React.ReactNode;
  /** The paper stub. Its top edge is the wave. */
  children?: React.ReactNode;
  onPress?: () => void;
  selected?: boolean;
  disabled?: boolean;
  dense?: boolean;
  titleLines?: number;
  style?: StyleProp<ViewStyle>;
};

/**
 * The ticket shape used across the staff apps: a brand-green head with the name and a status, then a paper stub
 * whose top edge is a wave. The stub is where the numbers or the next step live, so the card reads name first and
 * figures second. `dense` is for long count lists; the full size is for a summary card.
 */
export function TicketCard({
  title,
  subtitle,
  right,
  children,
  onPress,
  selected = false,
  disabled = false,
  dense = false,
  titleLines = 2,
  style,
}: TicketCardProps) {
  const on = onFill(MART.fallbackPrimary);
  const content = (
    <>
      <View style={[styles.head, dense && styles.headDense, disabled && styles.dim]}>
        <View style={styles.headCopy}>
          <MartText
            variant={dense ? 'label' : 'heading'}
            color={on.primary}
            numberOfLines={titleLines}
            style={dense ? styles.titleDense : undefined}
          >
            {title}
          </MartText>
          {subtitle ? (
            <MartText variant="meta" color={on.secondary} numberOfLines={2}>
              {subtitle}
            </MartText>
          ) : null}
        </View>
        {right ? <View style={styles.right}>{right}</View> : null}
      </View>
      {children ? (
        <View style={styles.stub}>
          <WaveEdge />
          <View style={[styles.body, dense && styles.bodyDense]}>{children}</View>
        </View>
      ) : null}
    </>
  );

  const shell = [styles.card, selected && styles.selected, disabled && styles.off, style];
  if (!onPress) {
    return <View style={shell}>{content}</View>;
  }
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${title}. ${subtitle}` : title}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={shell}
    >
      {content}
    </PressableScale>
  );
}

const styles = brandSheet(() => StyleSheet.create({
  card: {
    overflow: 'hidden',
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: 'transparent',
    backgroundColor: MART.paperElevated,
    ...SHADOW.card,
  },
  selected: { borderColor: MART.fallbackPrimary },
  off: { opacity: 0.5 },
  dim: { opacity: 0.7 },
  head: {
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.sm + 2,
    gap: SPACE.xs,
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: MART.fallbackPrimary,
  },
  headDense: { paddingVertical: SPACE.sm },
  headCopy: { flex: 1, gap: 1 },
  titleDense: { fontFamily: FONT.semibold, fontSize: 15, lineHeight: 19, letterSpacing: -0.2 },
  right: { paddingTop: 1 },
  stub: { backgroundColor: MART.paperElevated },
  wave: { position: 'absolute', left: 0, right: 0, overflow: 'visible' },
  curve: { position: 'absolute', top: 0, backgroundColor: MART.paperElevated },
  body: { padding: SPACE.md, paddingTop: SPACE.lg, gap: SPACE.sm },
  bodyDense: { padding: SPACE.sm, paddingTop: SPACE.md, gap: SPACE.xs },
  tag: {
    paddingHorizontal: SPACE.sm,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
    maxWidth: 150,
  },
  tagText: { letterSpacing: 0.2, fontSize: 10 },
}));
