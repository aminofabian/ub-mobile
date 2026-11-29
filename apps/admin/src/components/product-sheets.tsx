import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { generateIdempotencyKey, type ApiClient, type DepartmentOption } from '@kiosk/core';
import { Sheet } from './MotionSheet';
import { kesOrDash, typedCents } from '../lib/owner-money';
import {
  attachBody,
  EMPTY_NEW_PRODUCT,
  EMPTY_VARIANT,
  marginPercent,
  newProductBody,
  productTitle,
  variantBody,
  type Built,
  type NewProductDraft,
  type ProductRow,
  type VariantDraft,
} from '../lib/products';
import { pickPhoto, uploadProductPhoto } from '../lib/product-photo';
import { attachVariant, createProduct, createVariant, fetchProducts, writeFailureWords, type Created, type Saved } from '../lib/products-api';
import { HAIRLINE, MART, RADIUS, SPACE, onFill } from '../theme/mart';
import { MartText, PressableScale } from '../theme/mart-ui';
import { feel } from '../lib/feel';
import { Field, Notice, OwnerButton } from './owner-ui';
import { brandSheet, ListSkeleton } from '@kiosk/ui';

/**
 * The small pieces the Products screens share: a product's picture, a switch row, and the sheets that each change one
 * thing. A sheet asks for as little as the change needs and keeps its one button above the keyboard, so a product can
 * be put right with a thumb while standing at the shelf.
 */

/** A product's photo, or a quiet tile with its first letter when it has none. */
export function ProductThumb({ name, imageUrl, size = 48 }: { name: string; imageUrl: string | null; size?: number }) {
  const [broken, setBroken] = useState(false);
  const radius = size >= 72 ? RADIUS.md : RADIUS.sm;
  if (imageUrl && !broken) {
    return (
      <Image
        source={{ uri: imageUrl }}
        onError={() => setBroken(true)}
        style={{ width: size, height: size, borderRadius: radius, backgroundColor: MART.paperSunken }}
        accessibilityIgnoresInvertColors
      />
    );
  }
  return (
    <View style={[styles.thumb, { width: size, height: size, borderRadius: radius }]}>
      <MartText variant={size >= 72 ? 'display' : 'title'} color={MART.inkQuiet}>
        {(name.trim()[0] ?? '?').toUpperCase()}
      </MartText>
    </View>
  );
}

/** A setting that is on or off, with a line saying what on means. Shows it is working while the change is sent. */
export function ToggleRow({
  icon,
  title,
  subtitle,
  value,
  busy,
  disabled,
  onChange,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  value: boolean;
  busy?: boolean;
  disabled?: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <View style={styles.toggle}>
      <Ionicons name={icon} size={22} color={value ? MART.fallbackPrimary : MART.inkQuiet} style={styles.toggleIcon} />
      <View style={{ flex: 1, gap: SPACE.xxs }}>
        <MartText variant="label">{title}</MartText>
        <MartText variant="meta" color={MART.inkMuted}>
          {subtitle}
        </MartText>
      </View>
      {busy ? <ActivityIndicator color={MART.fallbackPrimary} /> : null}
      <Switch
        accessibilityLabel={title}
        value={value}
        disabled={disabled === true || busy === true}
        onValueChange={onChange}
        trackColor={{ true: MART.fallbackPrimary, false: MART.borderStrong }}
        thumbColor={MART.paperElevated}
        ios_backgroundColor={MART.borderStrong}
      />
    </View>
  );
}

/** A tappable chip in a row of choices. */
export function ChoiceChip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={() => {
        if (!selected) feel.select();
        onPress();
      }}
      style={[styles.choice, selected && styles.choiceOn]}
    >
      <MartText variant="label" color={selected ? onFill(MART.fallbackPrimary).primary : MART.inkMuted}>
        {label}
      </MartText>
    </PressableScale>
  );
}

/** The live sum under a price and a cost: what one sale leaves, and whether it is a loss. */
function MarginLine({ selling, buying }: { selling: string; buying: string }) {
  const sell = typedCents(selling);
  const buy = typedCents(buying);
  if (sell === null || buy === null || sell === 0) return null;
  const margin = marginPercent(sell, buy);
  const loss = sell < buy;
  return (
    <Notice tone={loss ? 'bad' : 'ok'}>
      {loss
        ? `That sells below cost: a loss of ${kesOrDash(buy - sell)} each.`
        : `Each sale leaves ${kesOrDash(sell - buy)}${margin !== null ? ` (${margin}% margin)` : ''}.`}
    </Notice>
  );
}

type SheetBase = { visible: boolean; onClose: () => void };

/**
 * A product's photo: take one now, or choose one already on the phone. The picture is cropped square, sent, and made
 * the product's main photo. While it is on its way the sheet stays up and says so, because a photo over a weak signal
 * takes long enough that silence reads as a failure.
 */
export function PhotoSheet({
  visible,
  onClose,
  baseURL,
  itemId,
  productName,
  hasPhoto,
  onSent,
}: SheetBase & {
  baseURL: string;
  itemId: string;
  productName: string;
  hasPhoto: boolean;
  /** The photo is on the server. The page should read the product again. */
  onSent: () => void;
}) {
  const [busy, setBusy] = useState<'camera' | 'library' | null>(null);
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  useEffect(() => {
    if (visible) setProblem(null);
  }, [visible]);

  const go = async (source: 'camera' | 'library') => {
    if (busy !== null) return;
    setBusy(source);
    setProblem(null);
    const pick = await pickPhoto(source);
    if (pick.kind === 'cancelled') return setBusy(null);
    if (pick.kind !== 'picked') {
      setBusy(null);
      return setProblem(pick.words);
    }
    setSending(true);
    const sent = await uploadProductPhoto(baseURL, itemId, pick.photo);
    setSending(false);
    setBusy(null);
    if (!sent.ok) return setProblem(sent.words);
    onClose();
    onSent();
  };

  return (
    <Sheet visible={visible} onClose={() => busy === null && onClose()} title={hasPhoto ? 'Change the photo' : 'Add a photo'}>
      <View style={styles.body}>
        <MartText variant="meta" color={MART.inkMuted}>
          {`A clear, square shot of ${productName} on a plain surface works best. It shows at the till and on the website.`}
        </MartText>
        {sending ? (
          <View style={styles.sending} accessibilityRole="progressbar" accessibilityLabel="Sending the photo">
            <ActivityIndicator color={MART.fallbackPrimary} />
            <MartText variant="label">Sending the photo…</MartText>
          </View>
        ) : (
          <>
            <PhotoChoice icon="camera-outline" title="Take a photo" subtitle="Use the phone's camera now" busy={busy === 'camera'} disabled={busy !== null} onPress={() => void go('camera')} />
            <PhotoChoice icon="images-outline" title="Choose from library" subtitle="Use a picture already on the phone" busy={busy === 'library'} disabled={busy !== null} onPress={() => void go('library')} />
          </>
        )}
        {problem ? <Notice tone="bad">{problem}</Notice> : null}
      </View>
    </Sheet>
  );
}

function PhotoChoice({
  icon,
  title,
  subtitle,
  busy,
  disabled,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  busy: boolean;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <PressableScale accessibilityRole="button" accessibilityLabel={`${title}. ${subtitle}`} accessibilityState={{ busy, disabled }} disabled={disabled} onPress={onPress} style={styles.photoChoice}>
      <Ionicons name={icon} size={24} color={MART.fallbackPrimary} style={styles.toggleIcon} />
      <View style={{ flex: 1, gap: SPACE.xxs }}>
        <MartText variant="heading">{title}</MartText>
        <MartText variant="meta" color={MART.inkMuted}>
          {subtitle}
        </MartText>
      </View>
      {busy ? <ActivityIndicator color={MART.fallbackPrimary} /> : <Ionicons name="chevron-forward" size={18} color={MART.inkQuiet} />}
    </PressableScale>
  );
}

/** One line of text to change: a name, a barcode, a code. `build` says whether what was typed will do. */
export function TextSheet({
  visible,
  onClose,
  title,
  label,
  hint,
  initial,
  placeholder,
  multiline,
  plainCode,
  build,
  onSave,
}: SheetBase & {
  title: string;
  label: string;
  hint?: string;
  initial: string;
  placeholder?: string;
  multiline?: boolean;
  /** A code or barcode: no capitals or corrections from the keyboard. */
  plainCode?: boolean;
  build: (typed: string) => Built<Record<string, unknown>>;
  onSave: (body: Record<string, unknown>) => Promise<Saved>;
}) {
  const [typed, setTyped] = useState(initial);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (visible) {
      setTyped(initial);
      setProblem(null);
    }
  }, [visible, initial]);

  const save = async () => {
    const built = build(typed);
    if (!built.ok) return setProblem(built.words);
    setBusy(true);
    setProblem(null);
    const saved = await onSave(built.body);
    setBusy(false);
    if (saved.ok) onClose();
    else setProblem(saved.words);
  };

  return (
    <Sheet visible={visible} onClose={() => !busy && onClose()} title={title}>
      <View style={styles.body}>
        <Field
          label={label}
          value={typed}
          onChangeText={setTyped}
          placeholder={placeholder}
          autoFocus
          editable={!busy}
          multiline={multiline}
          autoCapitalize={plainCode ? 'none' : 'sentences'}
          autoCorrect={!plainCode}
          returnKeyType={multiline ? 'default' : 'done'}
          onSubmitEditing={multiline ? undefined : () => void save()}
          style={multiline ? { minHeight: 110, paddingVertical: SPACE.md, textAlignVertical: 'top' } : undefined}
        />
        {hint ? (
          <MartText variant="meta" color={MART.inkMuted}>
            {hint}
          </MartText>
        ) : null}
        {problem ? <Notice tone="bad">{problem}</Notice> : null}
        <OwnerButton label="Save" busy={busy} onPress={() => void save()} />
      </View>
    </Sheet>
  );
}

/** The selling price and the cost together, because one is rarely changed without looking at the other. */
export function PriceSheet({
  visible,
  onClose,
  perKilo,
  initialSelling,
  initialBuying,
  build,
  onSave,
}: SheetBase & {
  perKilo: boolean;
  initialSelling: string;
  initialBuying: string;
  build: (selling: string, buying: string) => Built<Record<string, unknown>>;
  onSave: (body: Record<string, unknown>) => Promise<Saved>;
}) {
  const [selling, setSelling] = useState(initialSelling);
  const [buying, setBuying] = useState(initialBuying);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (visible) {
      setSelling(initialSelling);
      setBuying(initialBuying);
      setProblem(null);
    }
  }, [visible, initialSelling, initialBuying]);

  const save = async () => {
    const built = build(selling, buying);
    if (!built.ok) return setProblem(built.words);
    setBusy(true);
    setProblem(null);
    const saved = await onSave(built.body);
    setBusy(false);
    if (saved.ok) onClose();
    else setProblem(saved.words);
  };

  const per = perKilo ? ' per kg' : '';
  return (
    <Sheet visible={visible} onClose={() => !busy && onClose()} title="Price & cost">
      <View style={styles.body}>
        <Field label={`Selling price${per} (KES)`} value={selling} onChangeText={setSelling} keyboardType="decimal-pad" placeholder="0.00" autoFocus editable={!busy} />
        <Field label={`Cost${per} (KES)`} value={buying} onChangeText={setBuying} keyboardType="decimal-pad" placeholder="0.00" editable={!busy} />
        <MarginLine selling={selling} buying={buying} />
        {problem ? <Notice tone="bad">{problem}</Notice> : null}
        <OwnerButton label="Save prices" busy={busy} onPress={() => void save()} />
      </View>
    </Sheet>
  );
}

export type PickOption = { id: string; label: string };

/** One choice from a list (a category, a department). A long list gets a box to narrow it. */
export function PickSheet({
  visible,
  onClose,
  title,
  options,
  selectedId,
  noneLabel,
  emptyWords,
  onPick,
}: SheetBase & {
  title: string;
  options: readonly PickOption[];
  selectedId: string | null;
  /** When set, "none" is a choice and this is what it is called. */
  noneLabel?: string;
  emptyWords: string;
  onPick: (id: string | null) => Promise<Saved>;
}) {
  const [typed, setTyped] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  useEffect(() => {
    if (visible) {
      setTyped('');
      setProblem(null);
    }
  }, [visible]);

  const shown = useMemo(() => {
    const needle = typed.trim().toLowerCase();
    const list = needle ? options.filter((o) => o.label.toLowerCase().includes(needle)) : options;
    return noneLabel && !needle ? [{ id: '', label: noneLabel }, ...list] : list;
  }, [options, typed, noneLabel]);

  const pick = async (id: string) => {
    if (busyId !== null) return;
    setBusyId(id);
    setProblem(null);
    const saved = await onPick(id || null);
    setBusyId(null);
    if (saved.ok) onClose();
    else setProblem(saved.words);
  };

  return (
    <Sheet visible={visible} onClose={() => busyId === null && onClose()} title={title}>
      <View style={[styles.body, { flexShrink: 1 }]}>
        {options.length > 8 ? (
          <Field icon="search-outline" label="Find" value={typed} onChangeText={setTyped} placeholder="Type to narrow the list" autoCorrect={false} />
        ) : null}
        {problem ? <Notice tone="bad">{problem}</Notice> : null}
        <FlatList
          data={shown}
          keyExtractor={(o) => o.id || 'none'}
          keyboardShouldPersistTaps="handled"
          style={{ flexGrow: 0 }}
          ListEmptyComponent={
            <MartText variant="body" color={MART.inkMuted} style={{ paddingVertical: SPACE.lg }}>
              {options.length === 0 ? emptyWords : 'Nothing matches that.'}
            </MartText>
          }
          renderItem={({ item }) => {
            const selected = (selectedId ?? '') === item.id;
            return (
              <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={() => void pick(item.id)} style={styles.option}>
                <MartText variant="heading" style={{ flex: 1 }} numberOfLines={1} color={item.id ? MART.ink : MART.inkMuted}>
                  {item.label}
                </MartText>
                {busyId === item.id ? (
                  <ActivityIndicator color={MART.fallbackPrimary} />
                ) : selected ? (
                  <Ionicons name="checkmark-circle" size={22} color={MART.fallbackPrimary} />
                ) : null}
              </Pressable>
            );
          }}
        />
      </View>
    </Sheet>
  );
}

/**
 * A new variant, or a sibling of the one being looked at: a label, and a price only when it differs from the family's.
 * `like` is what it starts from (the family or the sibling it was opened from), so the usual case is one word and Save.
 */
export function VariantSheet({
  visible,
  onClose,
  api,
  parentId,
  familyName,
  sibling,
  like,
  onAdded,
}: SheetBase & {
  api: ApiClient;
  parentId: string;
  familyName: string;
  /** Opened from a variant, so the new one is its sibling. */
  sibling: boolean;
  like: { sellingCents: number | null; buyingCents: number | null };
  onAdded: (made: Extract<Created, { ok: true }>) => void;
}) {
  const [draft, setDraft] = useState<VariantDraft>(EMPTY_VARIANT);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (visible) {
      setDraft(EMPTY_VARIANT);
      setProblem(null);
    }
  }, [visible]);
  const set = (patch: Partial<VariantDraft>) => setDraft((d) => ({ ...d, ...patch }));

  const save = async () => {
    const built = variantBody(draft);
    if (!built.ok) return setProblem(built.words);
    setBusy(true);
    setProblem(null);
    const made = await createVariant(api, parentId, built.body);
    setBusy(false);
    if (!made.ok) return setProblem(made.words);
    onClose();
    onAdded(made);
  };

  return (
    <Sheet visible={visible} onClose={() => !busy && onClose()} title={sibling ? 'Add a sibling' : 'Add a variant'}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.body}>
        <MartText variant="meta" color={MART.inkMuted}>
          {`Another option of ${familyName}. It gets its own code, barcode and stock.`}
        </MartText>
        <Field label="Option label" value={draft.label} onChangeText={(label) => set({ label })} placeholder="500ml, Red, Large…" autoFocus editable={!busy} />
        <View style={styles.pair}>
          <View style={{ flex: 1 }}>
            <Field
              label="Selling price"
              value={draft.selling}
              onChangeText={(selling) => set({ selling })}
              keyboardType="decimal-pad"
              placeholder={like.sellingCents !== null ? `Same: ${kesOrDash(like.sellingCents)}` : '0.00'}
              editable={!busy}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Field
              label="Cost"
              value={draft.buying}
              onChangeText={(buying) => set({ buying })}
              keyboardType="decimal-pad"
              placeholder={like.buyingCents !== null ? `Same: ${kesOrDash(like.buyingCents)}` : '0.00'}
              editable={!busy}
            />
          </View>
        </View>
        <MarginLine selling={draft.selling} buying={draft.buying} />
        <Field label="Barcode (optional)" value={draft.barcode} onChangeText={(barcode) => set({ barcode })} keyboardType="number-pad" placeholder="Type the digits under the bars" editable={!busy} />
        {problem ? <Notice tone="bad">{problem}</Notice> : null}
        <OwnerButton label={sibling ? 'Add sibling' : 'Add variant'} busy={busy} onPress={() => void save()} />
      </ScrollView>
    </Sheet>
  );
}

const TYPING_PAUSE_MS = 350;

/**
 * Links a product that is already in the shop into this family, in two steps on one sheet: find it, then say what it
 * is called here. Nothing about the product is lost: its code, stock and sales history stay with it.
 */
export function LinkProductSheet({
  visible,
  onClose,
  api,
  branchId,
  parentId,
  familyName,
  parentSellsAlone,
  onLinked,
}: SheetBase & {
  api: ApiClient;
  branchId: string;
  parentId: string;
  familyName: string;
  /** The parent is itself sold today. Linking can keep that, or turn it into a heading only. */
  parentSellsAlone: boolean;
  onLinked: () => void;
}) {
  const [typed, setTyped] = useState('');
  const [query, setQuery] = useState('');
  const [found, setFound] = useState<ProductRow[] | null>(null);
  const [searchProblem, setSearchProblem] = useState<string | null>(null);
  const [chosen, setChosen] = useState<ProductRow | null>(null);
  const [label, setLabel] = useState('');
  const [keepOnSale, setKeepOnSale] = useState(true);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setTyped('');
    setQuery('');
    setFound(null);
    setChosen(null);
    setLabel('');
    setKeepOnSale(true);
    setProblem(null);
  }, [visible]);

  useEffect(() => {
    const t = setTimeout(() => setQuery(typed.trim()), TYPING_PAUSE_MS);
    return () => clearTimeout(t);
  }, [typed]);

  useEffect(() => {
    if (!visible) return undefined;
    let current = true;
    setSearchProblem(null);
    fetchProducts(api, { branchId, typed: query, standaloneOnly: true })
      .then((page) => {
        if (!current) return;
        if (!page) return setSearchProblem('The list could not be read. Try again.');
        setFound(page.rows.filter((row) => row.id !== parentId));
      })
      .catch((error: unknown) => {
        if (current) setSearchProblem(writeFailureWords(error));
      });
    return () => {
      current = false;
    };
  }, [api, branchId, parentId, query, visible]);

  const link = async () => {
    if (!chosen) return;
    const built = attachBody(chosen.id, label);
    if (!built.ok) return setProblem(built.words);
    setBusy(true);
    setProblem(null);
    const saved = await attachVariant(api, parentId, built.body, parentSellsAlone ? keepOnSale : true);
    setBusy(false);
    if (!saved.ok) return setProblem(saved.words);
    onClose();
    onLinked();
  };

  return (
    <Sheet visible={visible} onClose={() => !busy && onClose()} title={chosen ? 'Name it in this family' : 'Link a product'}>
      {chosen ? (
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.body}>
          <View style={styles.chosen}>
            <ProductThumb name={chosen.name} imageUrl={chosen.imageUrl} size={40} />
            <View style={{ flex: 1 }}>
              <MartText variant="heading" numberOfLines={1}>
                {productTitle(chosen)}
              </MartText>
              <MartText variant="meta" color={MART.inkMuted}>
                {`Becomes an option of ${familyName}`}
              </MartText>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Choose a different product" hitSlop={10} onPress={() => !busy && setChosen(null)}>
              <MartText variant="label" color={MART.info}>
                Change
              </MartText>
            </Pressable>
          </View>
          <Field label="Option label" value={label} onChangeText={setLabel} placeholder="500ml, Red, Large…" autoFocus editable={!busy} />
          {parentSellsAlone ? (
            <ToggleRow
              icon="pricetag-outline"
              title={`Keep selling ${familyName} itself`}
              subtitle={keepOnSale ? 'It stays on sale with its own stock.' : 'It becomes a heading only: off sale, and its stock is no longer counted.'}
              value={keepOnSale}
              disabled={busy}
              onChange={setKeepOnSale}
            />
          ) : null}
          {problem ? <Notice tone="bad">{problem}</Notice> : null}
          <OwnerButton label="Link into family" busy={busy} onPress={() => void link()} />
        </ScrollView>
      ) : (
        <View style={[styles.body, { flexShrink: 1 }]}>
          <Field icon="search-outline" label="Find the product" value={typed} onChangeText={setTyped} placeholder="Name, code or barcode" autoCapitalize="none" autoCorrect={false} autoFocus />
          {searchProblem ? <Notice tone="bad">{searchProblem}</Notice> : null}
          {found === null && !searchProblem ? <ListSkeleton rows={3} /> : null}
          {found !== null ? (
            <FlatList
              data={found}
              keyExtractor={(row) => row.id}
              keyboardShouldPersistTaps="handled"
              style={{ flexGrow: 0 }}
              ListEmptyComponent={
                <MartText variant="body" color={MART.inkMuted} style={{ paddingVertical: SPACE.lg }}>
                  {query ? 'No product on its own matches that. One already in a family cannot be linked again.' : 'No products on their own to link.'}
                </MartText>
              }
              renderItem={({ item }) => (
                <PressableScale
                  accessibilityRole="button"
                  accessibilityLabel={`Link ${productTitle(item)}`}
                  onPress={() => {
                    setChosen(item);
                    setLabel('');
                    setProblem(null);
                  }}
                  style={styles.option}
                >
                  <ProductThumb name={item.name} imageUrl={item.imageUrl} size={40} />
                  <View style={{ flex: 1 }}>
                    <MartText variant="heading" numberOfLines={1}>
                      {productTitle(item)}
                    </MartText>
                    <MartText variant="meta" color={MART.inkQuiet} numberOfLines={1}>
                      {[item.sku, kesOrDash(item.sellingCents)].filter(Boolean).join(' · ')}
                    </MartText>
                  </View>
                  <Ionicons name="add-circle-outline" size={22} color={MART.fallbackPrimary} />
                </PressableScale>
              )}
            />
          ) : null}
        </View>
      )}
    </Sheet>
  );
}

/** A new product in five boxes. The rest (photo, category, description) is set on the product once it exists. */
export function NewProductSheet({
  visible,
  onClose,
  api,
  departments,
  startName,
  onAdded,
}: SheetBase & {
  api: ApiClient;
  departments: readonly DepartmentOption[];
  /** What was in the search box, so a search that found nothing turns straight into the new product's name. */
  startName: string;
  onAdded: (made: Extract<Created, { ok: true }>) => void;
}) {
  const [draft, setDraft] = useState<NewProductDraft>(EMPTY_NEW_PRODUCT);
  const [key, setKey] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const onlyDepartment = departments.length === 1 ? departments[0]?.id ?? '' : '';

  useEffect(() => {
    if (!visible) return;
    const digits = /^\d{6,14}$/.test(startName);
    setDraft({ ...EMPTY_NEW_PRODUCT, name: digits ? '' : startName, barcode: digits ? startName : '' });
    setKey(generateIdempotencyKey());
    setProblem(null);
  }, [visible, startName]);
  // The departments can arrive after the sheet is open. A shop with one has it chosen, without touching what was typed.
  useEffect(() => {
    if (visible && onlyDepartment) setDraft((d) => (d.itemTypeId ? d : { ...d, itemTypeId: onlyDepartment }));
  }, [visible, onlyDepartment]);
  // A changed form is a different product: it must not be answered with the first attempt's result.
  const set = (patch: Partial<NewProductDraft>) => {
    setDraft((d) => ({ ...d, ...patch }));
    setKey(generateIdempotencyKey());
  };

  const save = async () => {
    const built = newProductBody(draft);
    if (!built.ok) return setProblem(built.words);
    setBusy(true);
    setProblem(null);
    const made = await createProduct(api, built.body, key);
    setBusy(false);
    if (!made.ok) return setProblem(made.words);
    onClose();
    onAdded(made);
  };

  const per = draft.weighed ? ' per kg' : '';
  return (
    <Sheet visible={visible} onClose={() => !busy && onClose()} title="New product" maxHeight="92%">
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.body}>
        <Field label="Name" value={draft.name} onChangeText={(name) => set({ name })} placeholder="What the shelf label says" autoFocus={!draft.name} editable={!busy} />
        {departments.length === 0 ? (
          <Notice tone="warn">The shop has no departments yet. Add one on the web first: every product is filed under one.</Notice>
        ) : departments.length > 1 ? (
          <View style={{ gap: SPACE.sm }}>
            <MartText variant="label" style={{ marginLeft: SPACE.xs }}>
              Department
            </MartText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: SPACE.sm }}>
              {departments.map((d) => (
                <ChoiceChip key={d.id} label={d.label} selected={draft.itemTypeId === d.id} onPress={() => set({ itemTypeId: d.id })} />
              ))}
            </ScrollView>
          </View>
        ) : null}
        <ToggleRow
          icon="scale-outline"
          title="Sold by weight"
          subtitle={draft.weighed ? 'Priced per kilo and weighed at the till.' : 'Sold by the piece.'}
          value={draft.weighed}
          disabled={busy}
          onChange={(weighed) => set({ weighed })}
        />
        <View style={styles.pair}>
          <View style={{ flex: 1 }}>
            <Field label={`Selling price${per}`} value={draft.selling} onChangeText={(selling) => set({ selling })} keyboardType="decimal-pad" placeholder="0.00" editable={!busy} />
          </View>
          <View style={{ flex: 1 }}>
            <Field label={`Cost${per}`} value={draft.buying} onChangeText={(buying) => set({ buying })} keyboardType="decimal-pad" placeholder="0.00" editable={!busy} />
          </View>
        </View>
        <MarginLine selling={draft.selling} buying={draft.buying} />
        <Field label="Barcode (optional)" value={draft.barcode} onChangeText={(barcode) => set({ barcode })} keyboardType="number-pad" placeholder="Type the digits under the bars" editable={!busy} />
        {problem ? <Notice tone="bad">{problem}</Notice> : null}
        <OwnerButton label="Add product" busy={busy} disabled={departments.length === 0} onPress={() => void save()} />
      </ScrollView>
    </Sheet>
  );
}

const styles = brandSheet(() => StyleSheet.create({
  thumb: { alignItems: 'center', justifyContent: 'center', backgroundColor: MART.paperSunken },
  body: { gap: SPACE.lg, paddingTop: SPACE.md, paddingBottom: SPACE.sm },
  pair: { flexDirection: 'row', gap: SPACE.md },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md, minHeight: 56 },
  toggleIcon: { width: 28, textAlign: 'center' },
  choice: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: SPACE.lg,
    borderRadius: RADIUS.pill,
    backgroundColor: MART.paperElevated,
    borderWidth: 1,
    borderColor: MART.borderStrong,
  },
  choiceOn: { backgroundColor: MART.fallbackPrimary, borderColor: MART.fallbackPrimary },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.md,
    minHeight: 56,
    paddingVertical: SPACE.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: MART.border,
  },
  photoChoice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.md,
    minHeight: 68,
    padding: SPACE.md,
    borderRadius: RADIUS.md,
    backgroundColor: MART.paper,
    borderWidth: 1,
    borderColor: MART.border,
  },
  sending: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACE.md, minHeight: 68 },
  chosen: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.md,
    padding: SPACE.md,
    borderRadius: RADIUS.md,
    backgroundColor: MART.paper,
    ...HAIRLINE,
  },
}));
