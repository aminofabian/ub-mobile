import React, { useCallback, useEffect, useState } from 'react';
import { AppState, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getUnsentSummary } from '@kiosk/core';
import { unsentLine, type UnsentCount } from '../lib/unsent-words';
import { MART, RADIUS, SPACE } from '../theme/mart';
import { Appear, MartText } from '../theme/mart-ui';

/** How often the queue on this phone is counted while the Admin screens are open. It is a read of the phone, not a request. */
const COUNT_EVERY_MS = 8_000;

/**
 * A line above the tab bar for as long as sales are waiting on this phone, on every Admin tab, and nothing at all when
 * none are. It does not come and go with the connection: it is there while the thing it describes is true.
 */
export function UnsentBar({ onOpenTill }: { onOpenTill?: () => void }) {
  const [count, setCount] = useState<UnsentCount | null>(null);

  const read = useCallback(() => {
    void getUnsentSummary()
      .then((summary) => setCount({ total: summary.total, needsAttention: summary.needsAttention }))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    read();
    const timer = setInterval(read, COUNT_EVERY_MS);
    // Coming back to the app is when the answer is most likely to have changed.
    const listening = AppState.addEventListener('change', (state) => {
      if (state === 'active') read();
    });
    return () => {
      clearInterval(timer);
      listening.remove();
    };
  }, [read]);

  const line = unsentLine(count);
  if (!line) return null;
  const ink = line.tone === 'warn' ? MART.warning : MART.ink;
  const body = (
    <>
      <Ionicons name={line.tone === 'warn' ? 'alert-circle-outline' : 'cloud-upload-outline'} size={18} color={ink} />
      <MartText variant="meta" color={ink} style={styles.words} numberOfLines={2}>
        {line.words}
      </MartText>
      {onOpenTill ? (
        <MartText variant="label" color={ink}>
          {line.action}
        </MartText>
      ) : null}
    </>
  );
  const style = [styles.bar, { backgroundColor: line.tone === 'warn' ? MART.warningSurface : MART.paperSunken }];
  return (
    <Appear rise={8}>
      {onOpenTill ? (
        <Pressable onPress={onOpenTill} accessibilityRole="button" accessibilityLabel={`${line.words} ${line.action}.`} style={style}>
          {body}
        </Pressable>
      ) : (
        <View accessible accessibilityRole="alert" accessibilityLabel={line.words} style={style}>
          {body}
        </View>
      )}
    </Appear>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.sm,
    marginHorizontal: SPACE.md,
    marginBottom: SPACE.xs,
    paddingHorizontal: SPACE.lg,
    paddingVertical: SPACE.sm,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: MART.border,
  },
  words: { flex: 1 },
});
