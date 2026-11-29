import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Keyboard, Pressable, RefreshControl, StyleSheet, TextInput, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { isApiError, itemLabel, itemsPath, readFailureWords, readItemsPage, type ApiClient, type StockItem } from '@kiosk/core';
import { Banner, Button, Text, theme } from '@kiosk/ui';
import { addPadLine, fetchPad, removePadLine, setPadLineOrdered } from '../api/order-pad';
import {
  EMPTY_PAD_DRAFT,
  mayRemovePadLine,
  padAge,
  padLineBody,
  padQuantity,
  splitPad,
  type PadAccess,
  type PadDraft,
  type PadLine,
} from '../lib/order-pad';

type Props = {
  api: ApiClient;
  branchId: string;
  branchName?: string | null;
  /** Who is signed in: only they may take back a line they added. */
  userId: string;
  access: PadAccess;
  /** Leave the screen's own title off when the navigator above already shows one (the till's large header). */
  hideTitle?: boolean;
};

const TYPING_PAUSE_MS = 300;
const SUGGESTIONS = 6;

/** Why a change did not go through. A refusal shows the server's own reason; anything else, what the app can stand behind. */
function failureWords(error: unknown): string {
  if (isApiError(error) && !error.foreign) {
    if (error.status === 403) return 'Your role is not allowed to do that on the order pad.';
    if ((error.status === 400 || error.status === 409) && error.message.trim()) return error.message.trim();
  }
  return readFailureWords(error);
}

/**
 * The order pad: what has run out, written down where the person who orders will see it.
 *
 * The same screen serves both ends. Someone on the shop floor types what is missing (a product from the list, or a name
 * for something the shop does not sell yet), with how many and a note if they like. Whoever places the orders sees the
 * list and ticks a line once it has been ordered. What each person may do comes from their permissions; the rest is
 * left off the screen.
 *
 * Adding is kept to one field and one button, because it is done between customers.
 */
export function OrderPadScreen({ api, branchId, branchName, userId, access, hideTitle = false }: Props) {
  const [lines, setLines] = useState<PadLine[] | null>(null);
  const [loadProblem, setLoadProblem] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [showOrdered, setShowOrdered] = useState(false);
  const [draft, setDraft] = useState<PadDraft>(EMPTY_PAD_DRAFT);
  const [moreOpen, setMoreOpen] = useState(false);
  const [found, setFound] = useState<StockItem[]>([]);
  const [adding, setAdding] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [said, setSaid] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const latest = useRef(0);

  const load = useCallback(async () => {
    const mine = ++latest.current;
    try {
      const read = await fetchPad(api, branchId);
      if (mine !== latest.current) return;
      if (read === null) {
        setLoadProblem('The server answered with something this app does not understand. Try again in a minute.');
        return;
      }
      setLines(read);
      setLoadProblem(null);
      setNow(Date.now());
    } catch (error) {
      if (mine === latest.current) setLoadProblem(failureWords(error));
    }
  }, [api, branchId]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load])
  );

  // Products that match what is being typed, so a line is tied to the real product wherever there is one.
  const typed = draft.item ? '' : draft.typed.trim();
  useEffect(() => {
    if (typed.length < 2) {
      setFound([]);
      return undefined;
    }
    let current = true;
    const timer = setTimeout(() => {
      api
        .get<unknown>(itemsPath({ branchId, search: typed, size: SUGGESTIONS }))
        .then((raw) => {
          if (current) setFound(readItemsPage(raw, { page: 0, size: SUGGESTIONS })?.items ?? []);
        })
        .catch(() => {
          // Suggestions are a help, not a need: without them the name is still added as typed.
          if (current) setFound([]);
        });
    }, TYPING_PAUSE_MS);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [api, branchId, typed]);

  const add = async () => {
    const built = padLineBody(draft);
    if (!built.ok) return setProblem(built.words);
    setAdding(true);
    setProblem(null);
    setSaid(null);
    try {
      const line = await addPadLine(api, branchId, built.body);
      setDraft(EMPTY_PAD_DRAFT);
      setMoreOpen(false);
      setFound([]);
      Keyboard.dismiss();
      setSaid(`Added ${line?.name ?? built.body.itemName} to the pad.`);
      if (line) setLines((held) => (held ? [line, ...held.filter((l) => l.id !== line.id)] : [line]));
      void load();
    } catch (error) {
      if (isApiError(error) && !error.foreign && error.status < 500) {
        setProblem(failureWords(error));
      } else {
        // No answer is not "it did not happen". The pad is read again so the person can see whether it is there.
        setProblem('No answer from the server. Check the list below before adding it again, so it is not there twice.');
        void load();
      }
    } finally {
      setAdding(false);
    }
  };

  const tick = async (line: PadLine, ordered: boolean) => {
    if (busyId) return;
    setBusyId(line.id);
    setProblem(null);
    setSaid(null);
    try {
      const next = await setPadLineOrdered(api, line.id, ordered);
      setLines((held) => (held ? held.map((l) => (l.id === line.id ? next ?? { ...l, ordered } : l)) : held));
    } catch (error) {
      setProblem(failureWords(error));
      void load();
    } finally {
      setBusyId(null);
    }
  };

  const remove = (line: PadLine) => {
    Alert.alert('Take this off the pad?', line.name, [
      { text: 'Keep it', style: 'cancel' },
      {
        text: 'Take it off',
        style: 'destructive',
        onPress: () => {
          setBusyId(line.id);
          setProblem(null);
          setSaid(null);
          removePadLine(api, line.id)
            .then(() => setLines((held) => (held ? held.filter((l) => l.id !== line.id) : held)))
            .catch((error: unknown) => {
              // Gone already is what was wanted.
              if (isApiError(error) && error.status === 404) setLines((held) => (held ? held.filter((l) => l.id !== line.id) : held));
              else setProblem(failureWords(error));
            })
            .finally(() => setBusyId(null));
        },
      },
    ]);
  };

  const { open, ordered } = useMemo(() => splitPad(lines ?? []), [lines]);
  const shown = showOrdered ? ordered : open;

  const header = (
    <View style={styles.header}>
      <View style={{ gap: 2 }}>
        {hideTitle ? null : (
          <Text variant="h2" style={{ marginBottom: 0 }}>
            Order pad
          </Text>
        )}
        <Text variant="muted">{branchName ? `What has run out at ${branchName}` : 'What has run out and needs ordering'}</Text>
      </View>

      {access.write ? (
        <View style={styles.addBox}>
          {draft.item ? (
            <View style={styles.chosen}>
              <Ionicons name="pricetag-outline" size={18} color={theme.colors.primary} />
              <Text style={{ flex: 1 }} numberOfLines={2}>
                {draft.item.name}
              </Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Choose something else" hitSlop={10} onPress={() => setDraft((d) => ({ ...d, item: null }))}>
                <Ionicons name="close-circle" size={20} color={theme.colors.textQuiet} />
              </Pressable>
            </View>
          ) : (
            <TextInput
              accessibilityLabel="What has run out"
              value={draft.typed}
              onChangeText={(typedNow) => setDraft((d) => ({ ...d, typed: typedNow }))}
              placeholder="What has run out?"
              placeholderTextColor={theme.colors.textQuiet}
              editable={!adding}
              returnKeyType="done"
              onSubmitEditing={() => void add()}
              style={styles.input}
            />
          )}

          {!draft.item && found.length > 0 ? (
            <View style={styles.suggestions}>
              {found.map((item) => (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Choose ${itemLabel(item)}`}
                  onPress={() => {
                    setDraft((d) => ({ ...d, item: { id: item.id, name: itemLabel(item) } }));
                    setFound([]);
                  }}
                  style={({ pressed }) => [styles.suggestion, pressed && styles.pressed]}
                >
                  <Text style={{ flex: 1 }} numberOfLines={1}>
                    {itemLabel(item)}
                  </Text>
                  <Ionicons name="add" size={18} color={theme.colors.primary} />
                </Pressable>
              ))}
            </View>
          ) : null}

          {moreOpen ? (
            <View style={styles.more}>
              <TextInput
                accessibilityLabel="How many"
                value={draft.quantity}
                onChangeText={(quantity) => setDraft((d) => ({ ...d, quantity }))}
                placeholder="How many"
                placeholderTextColor={theme.colors.textQuiet}
                keyboardType="decimal-pad"
                editable={!adding}
                style={[styles.input, styles.quantity]}
              />
              <TextInput
                accessibilityLabel="Note"
                value={draft.note}
                onChangeText={(note) => setDraft((d) => ({ ...d, note }))}
                placeholder="Note (optional)"
                placeholderTextColor={theme.colors.textQuiet}
                editable={!adding}
                style={[styles.input, { flex: 1 }]}
              />
            </View>
          ) : (
            <Pressable accessibilityRole="button" onPress={() => setMoreOpen(true)} hitSlop={8} style={{ alignSelf: 'flex-start' }}>
              <Text variant="caption" style={{ color: theme.colors.primary }}>
                Add how many, or a note
              </Text>
            </Pressable>
          )}

          <Button title={adding ? 'Adding…' : 'Add to the pad'} onPress={() => void add()} disabled={adding} />
        </View>
      ) : (
        <Banner tone="info">You can see the pad. Adding to it is not part of your role.</Banner>
      )}

      {problem ? <Banner tone="danger">{problem}</Banner> : null}
      {said && !problem ? <Banner tone="ok">{said}</Banner> : null}
      {loadProblem && lines !== null ? <Banner tone="warn">{`Could not refresh. ${loadProblem}`}</Banner> : null}

      <View accessibilityRole="tablist" style={styles.tabs}>
        {[
          { key: false, label: `To order · ${open.length}` },
          { key: true, label: `Ordered · ${ordered.length}` },
        ].map((tab) => {
          const selected = showOrdered === tab.key;
          return (
            <Pressable
              key={String(tab.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              onPress={() => setShowOrdered(tab.key)}
              style={[styles.tab, selected && styles.tabOn]}
            >
              <Text variant="caption" style={{ color: selected ? theme.colors.text : theme.colors.textMuted }}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  if (lines === null && !loadProblem) {
    return (
      <View style={[styles.screen, styles.centre]}>
        <ActivityIndicator color={theme.colors.primary} />
      </View>
    );
  }
  if (lines === null) {
    return (
      <View style={[styles.screen, styles.centre]}>
        <Text style={{ textAlign: 'center' }}>{loadProblem}</Text>
        <Button title="Try again" variant="secondary" onPress={() => void load()} style={{ marginTop: theme.spacing.md }} />
      </View>
    );
  }

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.content}
      data={shown}
      keyExtractor={(line) => line.id}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      // Under a large or see-through navigation header, the list starts below it instead of behind it.
      contentInsetAdjustmentBehavior="automatic"
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            void load().finally(() => setRefreshing(false));
          }}
        />
      }
      ListHeaderComponent={header}
      ItemSeparatorComponent={() => <View style={{ height: theme.spacing.sm }} />}
      ListEmptyComponent={
        <Text variant="muted" style={styles.empty}>
          {showOrdered ? 'Nothing has been ticked as ordered yet.' : access.write ? 'Nothing on the pad. Add what runs out as you notice it.' : 'Nothing on the pad.'}
        </Text>
      }
      renderItem={({ item: line }) => {
        const quantity = padQuantity(line.quantityMilli);
        const by = line.ordered && line.orderedByName ? `ordered by ${line.orderedByName}` : line.createdByName ? `by ${line.createdByName}` : null;
        const meta = [line.itemId ? null : 'not in the product list', by, padAge(line.createdAt, now)].filter(Boolean).join(' · ');
        const busy = busyId === line.id;
        const removable = mayRemovePadLine(line, userId, access);
        return (
          <View style={[styles.line, line.ordered && { opacity: 0.7 }]}>
            {access.manage ? (
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: line.ordered, busy }}
                accessibilityLabel={line.ordered ? `${line.name}, ordered. Untick` : `${line.name}. Tick as ordered`}
                disabled={busy}
                hitSlop={8}
                onPress={() => void tick(line, !line.ordered)}
              >
                {busy ? (
                  <ActivityIndicator color={theme.colors.primary} />
                ) : (
                  <Ionicons name={line.ordered ? 'checkbox' : 'square-outline'} size={26} color={line.ordered ? theme.colors.primary : theme.colors.textQuiet} />
                )}
              </Pressable>
            ) : null}
            <View style={{ flex: 1, gap: 2 }}>
              <Text numberOfLines={2} style={line.ordered ? { textDecorationLine: 'line-through' } : undefined}>
                {quantity ? `${quantity} × ` : ''}
                {line.name}
              </Text>
              {line.note ? (
                <Text variant="caption" numberOfLines={2}>
                  {line.note}
                </Text>
              ) : null}
              {meta ? (
                <Text variant="muted" numberOfLines={1} style={{ fontSize: 12 }}>
                  {meta}
                </Text>
              ) : null}
            </View>
            {removable ? (
              <Pressable accessibilityRole="button" accessibilityLabel={`Take ${line.name} off the pad`} disabled={busy} hitSlop={10} onPress={() => remove(line)}>
                <Ionicons name="trash-outline" size={20} color={theme.colors.textQuiet} />
              </Pressable>
            ) : null}
          </View>
        );
      }}
    />
  );
}

const EDGE = { borderWidth: 1, borderColor: theme.colors.border } as const;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  centre: { alignItems: 'center', justifyContent: 'center', padding: theme.spacing.lg },
  content: { padding: theme.spacing.md, paddingBottom: theme.spacing.xl * 2 },
  header: { gap: theme.spacing.md, paddingBottom: theme.spacing.md },
  addBox: { gap: theme.spacing.sm, padding: theme.spacing.md, borderRadius: 16, backgroundColor: theme.colors.surface, ...EDGE },
  input: {
    minHeight: 48,
    paddingHorizontal: theme.spacing.md,
    borderRadius: 12,
    backgroundColor: theme.colors.background,
    color: theme.colors.text,
    fontSize: 16,
    ...EDGE,
  },
  quantity: { width: 110 },
  more: { flexDirection: 'row', gap: theme.spacing.sm },
  chosen: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    minHeight: 48,
    paddingHorizontal: theme.spacing.md,
    borderRadius: 12,
    backgroundColor: theme.colors.background,
    ...EDGE,
  },
  suggestions: { borderRadius: 12, overflow: 'hidden', ...EDGE },
  suggestion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    minHeight: 44,
    paddingHorizontal: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.border,
  },
  pressed: { opacity: 0.6 },
  tabs: { flexDirection: 'row', gap: 4, padding: 4, borderRadius: 999, backgroundColor: theme.colors.surfaceSunken },
  tab: { flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 999 },
  tabOn: { backgroundColor: theme.colors.surface },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
    minHeight: 60,
    padding: theme.spacing.md,
    borderRadius: 16,
    backgroundColor: theme.colors.surface,
    ...EDGE,
  },
  empty: { textAlign: 'center', paddingVertical: theme.spacing.xl },
});
