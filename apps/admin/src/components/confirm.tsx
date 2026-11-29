import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MART, RADIUS, SPACE, onFill, tint } from '../theme/mart';
import { Appear, MartText, PressableScale } from '../theme/mart-ui';
import { feel } from '../lib/feel';
import { Sheet } from './MotionSheet';

export type ConfirmOptions = {
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'default' | 'danger';
  icon?: keyof typeof Ionicons.glyphMap;
};

type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>;
const ConfirmContext = createContext<ConfirmFn | null>(null);

/** Ask a yes/no question in the app's own voice, and get the answer when the sheet closes. */
export function useConfirm(): ConfirmFn {
  const ask = useContext(ConfirmContext);
  if (!ask) throw new Error('useConfirm must be used inside ConfirmProvider');
  return ask;
}

/**
 * The app's confirmation surface: a short sheet with the question, a line of consequence, and one real choice. Native
 * `Alert.alert` cannot wear the shop's type, its colour, a spring or a drag; this can. Only one question is open at a
 * time: a second ask while one is up resolves false, so a double tap cannot raise two sheets.
 */
export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [request, setRequest] = useState<{ options: ConfirmOptions; resolve: (value: boolean) => void } | null>(null);
  const last = useRef<ConfirmOptions | null>(null);
  const open = useRef(false);

  const ask = useCallback<ConfirmFn>((options) => {
    if (open.current) return Promise.resolve(false);
    open.current = true;
    last.current = options;
    return new Promise<boolean>((resolve) => setRequest({ options, resolve }));
  }, []);

  const finish = useCallback(
    (value: boolean) => {
      if (!open.current) return;
      const held = request;
      open.current = false;
      setRequest(null);
      if (value) {
        if (held?.options.tone === 'danger') feel.warn();
        else feel.success();
      } else {
        feel.tap();
      }
      held?.resolve(value);
    },
    [request]
  );

  // Keep the last question while the sheet animates out; `visible` is what tells it to go.
  const options = request?.options ?? last.current;
  const danger = options?.tone === 'danger';

  return (
    <ConfirmContext.Provider value={ask}>
      {children}
      <Sheet visible={request !== null} onClose={() => finish(false)} title={options?.title}>
        {options ? (
          <Appear key={`${options.title}:${options.message ?? ''}`} style={styles.body} rise={6}>
            <View style={[styles.mark, { backgroundColor: tint(danger ? MART.danger : MART.fallbackPrimary, 0.12) }]}>
              <Ionicons
                name={options.icon ?? (danger ? 'alert-circle-outline' : 'help-circle-outline')}
                size={24}
                color={danger ? MART.danger : MART.fallbackPrimary}
              />
            </View>
            {options.message ? (
              <MartText variant="body" color={MART.inkMuted} style={styles.message}>
                {options.message}
              </MartText>
            ) : null}
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel={options.confirmLabel ?? 'Confirm'}
              onPress={() => finish(true)}
              style={[styles.confirm, { backgroundColor: danger ? MART.danger : MART.fallbackPrimary }]}
            >
              <MartText variant="label" color={onFill(danger ? MART.danger : MART.fallbackPrimary).primary}>
                {options.confirmLabel ?? 'Confirm'}
              </MartText>
            </PressableScale>
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel={options.cancelLabel ?? 'Cancel'}
              onPress={() => finish(false)}
              style={styles.cancel}
            >
              <MartText variant="label" color={MART.inkMuted}>
                {options.cancelLabel ?? 'Cancel'}
              </MartText>
            </PressableScale>
          </Appear>
        ) : null}
      </Sheet>
    </ConfirmContext.Provider>
  );
}

const styles = StyleSheet.create({
  body: { gap: SPACE.md, paddingTop: SPACE.xs },
  mark: {
    alignSelf: 'center',
    width: 56,
    height: 56,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACE.xs,
  },
  message: { textAlign: 'center', paddingHorizontal: SPACE.sm },
  confirm: {
    minHeight: 52,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACE.xl,
    marginTop: SPACE.sm,
  },
  cancel: {
    minHeight: 48,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
