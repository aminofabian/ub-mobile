import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatQty, type ApiClient, type DepartmentOption } from '@kiosk/core';
import { Field, Message, Notice, ScreenHeader, SkeletonRows } from '../../components/owner-ui';
import { ActionMenu, type ActionItem } from '../../components/ActionMenu';
import { ChoiceChip, NewProductSheet, ProductThumb } from '../../components/product-sheets';
import { feel } from '../../lib/feel';
import { kesOrDash } from '../../lib/owner-money';
import { marginPercent, PRODUCT_LENSES, productTitle, type ProductLens, type ProductRow } from '../../lib/products';
import { fetchProducts, fetchShelves, writeFailureWords } from '../../lib/products-api';
import { useLoaded } from '../../lib/use-loaded';
import { GUTTER, MART, RADIUS, SHADOW, SPACE, onFill, tint } from '../../theme/mart';
import { Appear, MartText, PressableScale } from '../../theme/mart-ui';
import { brandSheet } from '@kiosk/ui';
import { SwipeRow } from '../../components/SwipeRow';

const TYPING_PAUSE_MS = 350;

type Props = {
  api: ApiClient;
  branchId: string;
  /** The person may change products (`catalog.items.write`). Without it the list is still there to look things up in. */
  canEdit: boolean;
  onOpenProduct: (itemId: string) => void;
  /** Opens a product with its price sheet up. Absent, the rows have nothing behind them. */
  onEditPrice?: (itemId: string) => void;
  /** Opens the "set stock" screen for a product. Absent when the person may not change stock. */
  onSetStock?: (itemId: string) => void;
};

/**
 * Every product the shop sells: found by name, code or barcode, narrowed to one shelf of problems at a time (no price,
 * no barcode, out of stock…), and opened with a tap to be put right. The first page is re-read whenever the screen
 * comes back into view, so a change made on a product shows on the way back; further pages are fetched as the list is
 * scrolled.
 */
export function OwnerCatalogueScreen({ api, branchId, canEdit, onOpenProduct, onEditPrice, onSetStock }: Props) {
  const insets = useSafeAreaInsets();
  const [typed, setTyped] = useState('');
  const [query, setQuery] = useState('');
  const [lens, setLens] = useState<ProductLens>('all');
  const [actionsFor, setActionsFor] = useState<ProductRow | null>(null);
  useEffect(() => {
    const t = setTimeout(() => setQuery(typed.trim()), TYPING_PAUSE_MS);
    return () => clearTimeout(t);
  }, [typed]);

  const key = `${lens}\n${query}`;
  const first = useLoaded(() => fetchProducts(api, { branchId, typed: query, lens, page: 0 }), null, true, key);

  // Pages after the first belong to one search. A new search drops them, and a page that comes back late for an old
  // search is ignored.
  const [later, setLater] = useState<{ key: string; rows: ProductRow[]; nextPage: number; more: boolean } | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreProblem, setMoreProblem] = useState<string | null>(null);
  const keyRef = useRef(key);
  useEffect(() => {
    keyRef.current = key;
    setLater(null);
    setMoreProblem(null);
  }, [key]);

  const page0 = first.loaded.state === 'ok' ? first.loaded.value : null;
  const mine = later && later.key === key ? later : null;
  const rows = useMemo(() => {
    if (!page0) return [];
    if (!mine) return page0.rows;
    const seen = new Set(page0.rows.map((row) => row.id));
    return [...page0.rows, ...mine.rows.filter((row) => !seen.has(row.id))];
  }, [page0, mine]);
  const more = mine ? mine.more : page0?.more ?? false;

  const loadMore = useCallback(async () => {
    if (!page0 || !more || loadingMore) return;
    const asked = key;
    const page = mine ? mine.nextPage : 1;
    setLoadingMore(true);
    setMoreProblem(null);
    try {
      const next = await fetchProducts(api, { branchId, typed: query, lens, page });
      if (keyRef.current !== asked) return;
      if (!next) return setMoreProblem('The rest of the list could not be read.');
      setLater((held) => ({
        key: asked,
        rows: [...(held && held.key === asked ? held.rows : []), ...next.rows],
        nextPage: page + 1,
        more: next.more,
      }));
    } catch (error) {
      if (keyRef.current === asked) setMoreProblem(writeFailureWords(error));
    } finally {
      setLoadingMore(false);
    }
  }, [api, branchId, key, lens, loadingMore, mine, more, page0, query]);

  // The departments are only needed to add a product, so they are read the first time that is asked for.
  const [adding, setAdding] = useState(false);
  const [departments, setDepartments] = useState<DepartmentOption[] | null>(null);
  const startAdding = () => {
    setAdding(true);
    if (departments === null) void fetchShelves(api).then((shelves) => setDepartments(shelves.departments));
  };

  const total = page0?.total ?? null;
  const header = (
    <Appear delay={0} style={{ gap: SPACE.lg, paddingBottom: SPACE.lg }}>
      <View style={styles.padded}>
        <ScreenHeader title="Products" />
        <MartText variant="meta" color={MART.inkMuted} style={{ marginTop: SPACE.xs }}>
          {page0 ? `${total ?? `${rows.length}${more ? '+' : ''}`} ${lens === 'all' && !query ? 'in the shop' : 'found'}` : ' '}
        </MartText>
      </View>
      <View style={styles.padded}>
        <Field
          icon="search-outline"
          label="Find a product"
          placeholder="Name, code or barcode"
          value={typed}
          onChangeText={setTyped}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.lenses}>
        {PRODUCT_LENSES.map((option) => (
          <ChoiceChip key={option.key} label={option.label} selected={lens === option.key} onPress={() => setLens(option.key)} />
        ))}
      </ScrollView>
      {first.loaded.state === 'ok' && first.loaded.stale ? (
        <View style={styles.padded}>
          <Notice tone="warn">Could not refresh. This is the last list read.</Notice>
        </View>
      ) : null}
    </Appear>
  );

  const addButton = canEdit ? (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel="Add a new product"
      onPress={startAdding}
      // Clear the floating bar (62) and leave a breath above it, so the button never sits on the tabs.
      style={[styles.fab, { bottom: Math.max(SPACE.xl, insets.bottom + 78) }]}
    >
      <Ionicons name="add" size={22} color={onFill(MART.fallbackPrimary).primary} />
      <MartText variant="label" color={onFill(MART.fallbackPrimary).primary}>
        New product
      </MartText>
    </PressableScale>
  ) : null;

  const sheet = (
    <NewProductSheet
      visible={adding}
      onClose={() => setAdding(false)}
      api={api}
      departments={departments ?? []}
      startName={rows.length === 0 ? query : ''}
      onAdded={(made) => onOpenProduct(made.id)}
    />
  );

  const productActions: ActionItem[] = actionsFor
    ? [
        {
          label: 'Open product',
          subtitle: 'Prices, switches and family',
          icon: 'open-outline',
          onPress: () => onOpenProduct(actionsFor.id),
        },
        ...(canEdit && onEditPrice
          ? [{ label: 'Change price', subtitle: 'The shelf price and cost', icon: 'pricetag-outline' as const, onPress: () => onEditPrice(actionsFor.id) }]
          : []),
        ...(onSetStock && actionsFor.role !== 'family'
          ? [{ label: 'Set stock', subtitle: 'How many are on the shelf', icon: 'cube-outline' as const, onPress: () => onSetStock(actionsFor.id) }]
          : []),
      ]
    : [];

  // One list for every state, with the search box always in its header: swapping the whole screen for a skeleton
  // on each new search would take the keyboard away in the middle of a word.
  const state = first.loaded.state;
  const empty =
    state === 'loading' ? (
      <View style={styles.padded}>
        <SkeletonRows count={6} />
      </View>
    ) : state === 'denied' || state === 'failed' ? (
      <Message
        icon={state === 'denied' ? 'lock-closed-outline' : 'cloud-offline-outline'}
        title={state === 'denied' ? 'Not allowed' : 'Could not load the products'}
        body={first.loaded.state === 'denied' || first.loaded.state === 'failed' ? first.loaded.words : null}
        {...(state === 'failed' ? { action: { label: 'Try again', onPress: () => void first.reload() } } : {})}
      />
    ) : query ? (
      <Message
        icon="search-outline"
        title="Nothing matches that"
        body={`No product's name, code or barcode matches "${query}"${lens === 'all' ? '' : ' on this shelf'}.`}
        {...(canEdit ? { action: { label: `Add "${query}" as a new product`, onPress: startAdding } } : {})}
      />
    ) : lens === 'all' ? (
      <Message
        icon="pricetags-outline"
        title="No products yet"
        body={canEdit ? 'Add the first thing the shop sells.' : 'Products added to the shop will show here.'}
        {...(canEdit ? { action: { label: 'Add a product', onPress: startAdding } } : {})}
      />
    ) : (
      <Message icon="checkmark-circle-outline" title="Nothing on this shelf" body="No product needs this put right." />
    );

  return (
    <View style={styles.screen}>
      <FlatList
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 96 }]}
        data={rows}
        keyExtractor={(row) => row.id}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        refreshControl={<RefreshControl refreshing={first.refreshing} onRefresh={() => void first.refresh()} />}
        onEndReachedThreshold={0.6}
        onEndReached={() => void loadMore()}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        ListFooterComponent={
          <View style={styles.footer}>
            {loadingMore ? <ActivityIndicator color={MART.fallbackPrimary} /> : null}
            {moreProblem ? <Notice tone="warn" action={{ label: 'Try again', onPress: () => void loadMore() }}>{moreProblem}</Notice> : null}
          </View>
        }
        ItemSeparatorComponent={() => <View style={{ height: SPACE.sm }} />}
        renderItem={({ item }) => (
          <View style={styles.padded}>
            <SwipeRow action={canEdit && onEditPrice ? { label: 'Edit price', icon: 'pricetag-outline', onPress: () => onEditPrice(item.id) } : null}>
              <ProductListRow
                row={item}
                onPress={() => onOpenProduct(item.id)}
                onLongPress={() => {
                  feel.tap();
                  setActionsFor(item);
                }}
              />
            </SwipeRow>
          </View>
        )}
      />
      <ActionMenu
        visible={actionsFor !== null}
        title={actionsFor ? productTitle(actionsFor) : 'Product'}
        onClose={() => setActionsFor(null)}
        actions={productActions}
      />
      {addButton}
      {sheet}
    </View>
  );
}

function Tag({ label, tone = 'quiet' }: { label: string; tone?: 'quiet' | 'brand' | 'bad' }) {
  const ink = tone === 'brand' ? MART.fallbackPrimaryLift : tone === 'bad' ? MART.danger : MART.inkMuted;
  const surface = tone === 'brand' ? tint(MART.fallbackPrimary, 0.14) : tone === 'bad' ? MART.dangerSurface : tint(MART.inkQuiet, 0.14);
  return (
    <View style={[styles.tag, { backgroundColor: surface }]}>
      <MartText variant="shelf" color={ink}>
        {label}
      </MartText>
    </View>
  );
}

function ProductListRow({ row, onPress, onLongPress }: { row: ProductRow; onPress: () => void; onLongPress: () => void }) {
  const held = useRef(false);
  const title = productTitle(row);
  const family = row.role === 'family';
  const margin = marginPercent(row.sellingCents, row.buyingCents);
  const loss = row.sellingCents !== null && row.buyingCents !== null && row.sellingCents < row.buyingCents;
  const price = row.sellingCents === null ? null : `${kesOrDash(row.sellingCents)}${row.weighed ? '/kg' : ''}`;
  const stock = row.onHandUnits === null || family ? null : `${formatQty(row.onHandUnits)}${row.weighed ? ' kg' : ''} in stock`;
  const spoken = [
    title,
    family ? 'a family of options' : price ?? 'no price',
    stock,
    row.weighed ? 'sold by weight' : null,
    row.active ? null : 'switched off',
  ]
    .filter(Boolean)
    .join(', ');
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={spoken}
      accessibilityHint="Long press for more actions"
      accessibilityActions={[{ name: 'more', label: 'More actions' }]}
      onAccessibilityAction={(event) => {
        if (event.nativeEvent.actionName === 'more') onLongPress();
      }}
      onPressIn={() => {
        held.current = false;
      }}
      onPress={() => {
        if (held.current) return;
        onPress();
      }}
      onLongPress={() => {
        held.current = true;
        onLongPress();
      }}
      style={[styles.row, !row.active && { opacity: 0.6 }]}
    >
      <ProductThumb name={row.name} imageUrl={row.imageUrl} />
      <View style={{ flex: 1, gap: SPACE.xs }}>
        <MartText variant="heading" numberOfLines={2}>
          {title}
        </MartText>
        <View style={styles.meta}>
          {family ? <Tag label="FAMILY" tone="brand" /> : null}
          {row.weighed ? <Tag label="BY WEIGHT" tone="brand" /> : null}
          {row.packageVariant ? <Tag label="PACK" /> : null}
          {!row.active ? <Tag label="OFF" /> : null}
          {!family && !row.barcode ? <Tag label="NO BARCODE" /> : null}
          {row.categoryName ? (
            <MartText variant="meta" color={MART.inkQuiet} numberOfLines={1}>
              {row.categoryName}
            </MartText>
          ) : null}
        </View>
      </View>
      {family ? (
        <Ionicons name="chevron-forward" size={18} color={MART.inkQuiet} />
      ) : (
        <View style={styles.prices}>
          {price ? <MartText variant="price">{price}</MartText> : <Tag label="NO PRICE" tone="bad" />}
          {loss ? (
            <MartText variant="meta" color={MART.danger}>
              below cost
            </MartText>
          ) : margin !== null ? (
            <MartText variant="meta" color={MART.inkQuiet}>
              {margin}% margin
            </MartText>
          ) : null}
          {stock ? (
            <MartText variant="meta" color={row.onHandUnits !== null && row.onHandUnits <= 0 ? MART.danger : MART.inkQuiet}>
              {stock}
            </MartText>
          ) : null}
        </View>
      )}
    </PressableScale>
  );
}

const styles = brandSheet(() => StyleSheet.create({
  screen: { flex: 1, backgroundColor: MART.paper },
  padded: { paddingHorizontal: GUTTER },
  content: { paddingTop: GUTTER },
  lenses: { gap: SPACE.sm, paddingHorizontal: GUTTER },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.md,
    padding: SPACE.md,
    minHeight: 72,
    borderRadius: RADIUS.md,
    backgroundColor: MART.paperElevated,
    borderWidth: 1,
    borderColor: MART.border,
  },
  meta: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: SPACE.xs },
  tag: { paddingHorizontal: SPACE.sm, paddingVertical: 2, borderRadius: RADIUS.pill },
  prices: { alignItems: 'flex-end', gap: SPACE.xxs, maxWidth: '42%' },
  footer: { paddingHorizontal: GUTTER, paddingTop: SPACE.lg, gap: SPACE.md },
  fab: {
    position: 'absolute',
    right: GUTTER,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.sm,
    minHeight: 52,
    paddingHorizontal: SPACE.xl,
    borderRadius: RADIUS.pill,
    backgroundColor: MART.fallbackPrimary,
    ...SHADOW.floating,
  },
}));
