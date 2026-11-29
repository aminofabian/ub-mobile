import React, { useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatQty, type ApiClient } from '@kiosk/core';
import { Message, Notice, OwnerButton, Panel, SectionHead, SkeletonRows } from '../../components/owner-ui';
import { useConfirm } from '../../components/confirm';
import { LinkProductSheet, PhotoSheet, PickSheet, PriceSheet, ProductThumb, TextSheet, ToggleRow, VariantSheet } from '../../components/product-sheets';
import { API_BASE_URL } from '../../lib/config';
import { centsToTyped, kesOrDash } from '../../lib/owner-money';
import { codeBody, marginPercent, nameBody, pricesBody, productRole, productTitle, weighedBody, type Product, type ProductRow } from '../../lib/products';
import { deleteProduct, fetchFamily, fetchProduct, fetchShelves, patchProduct, type Saved, type Shelves } from '../../lib/products-api';
import { useLoaded } from '../../lib/use-loaded';
import { GUTTER, MART, RADIUS, SPACE, tint } from '../../theme/mart';
import { Appear, MartText, PressableScale } from '../../theme/mart-ui';

type Props = {
  api: ApiClient;
  branchId: string;
  itemId: string;
  /** A sheet to have open as soon as the product is read (the list's swipe goes straight to the price). */
  openOnArrival?: 'prices';
  /** May change products (`catalog.items.write`). Without it the page is read-only. */
  canEdit: boolean;
  /** May say how many are on the shelf, which opens the stock screen. */
  canSetStock: boolean;
  onOpenProduct: (itemId: string) => void;
  onSetStock: (itemId: string) => void;
  /** The product is gone: leave the page. */
  onDeleted: () => void;
};

type Editing = 'photo' | 'name' | 'prices' | 'barcode' | 'sku' | 'category' | 'department' | 'description' | 'variant' | 'link' | null;
type Flag = 'weighed' | 'active' | 'onWeb' | 'clearance';

/**
 * One product, laid out for a thumb. What changes most is at the top and changes in one tap: the switches (sold by
 * weight, on sale, on the website, clearance) save as they are flipped. Everything else is a row that opens a small
 * sheet for that one thing, so there is never a long form to scroll or a Save button to lose. Below that is the
 * family: a product's variants, or a variant's siblings, each a tap away, with adding one and linking an existing
 * product in.
 */
export function OwnerProductScreen({ api, branchId, itemId, openOnArrival, canEdit, canSetStock, onOpenProduct, onSetStock, onDeleted }: Props) {
  const handle = useLoaded(() => fetchProduct(api, branchId, itemId), null, true, itemId);
  const product = handle.loaded.state === 'ok' ? handle.loaded.value : null;
  const parentId = product?.parentId ?? null;
  const family = useLoaded(() => (parentId ? fetchFamily(api, branchId, parentId) : Promise.resolve(null)), null, parentId !== null, parentId ?? '');
  const parent = parentId && family.loaded.state === 'ok' ? family.loaded.value : null;

  // Arriving from a swipe on the list, the price sheet is already asked for; it shows once the product has been read.
  const [editing, setEditing] = useState<Editing>(openOnArrival && canEdit ? openOnArrival : null);
  const [shelves, setShelves] = useState<Shelves | null>(null);
  useEffect(() => {
    let current = true;
    void fetchShelves(api).then((read) => {
      if (current) setShelves(read);
    });
    return () => {
      current = false;
    };
  }, [api]);

  // A switch shows where it was flipped to while the change is on its way, and falls back if the server says no.
  const [flipping, setFlipping] = useState<Partial<Record<Flag, boolean>>>({});
  const [problem, setProblem] = useState<string | null>(null);
  const [said, setSaid] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const confirm = useConfirm();

  /** Sends a change and then reads the product again, so the page shows what the server holds and not what was typed. */
  const save = async (body: Record<string, unknown>): Promise<Saved> => {
    setSaid(null);
    const saved = await patchProduct(api, itemId, body);
    if (saved.ok) await Promise.all([handle.reload(), parentId ? family.reload() : Promise.resolve()]);
    return saved;
  };

  const flip = async (flag: Flag, next: boolean, body: Record<string, unknown>) => {
    setProblem(null);
    setFlipping((held) => ({ ...held, [flag]: next }));
    const saved = await save(body);
    setFlipping((held) => {
      const { [flag]: _done, ...rest } = held;
      return rest;
    });
    if (!saved.ok) setProblem(saved.words);
  };

  if (handle.loaded.state === 'loading') {
    return (
      <View style={[styles.screen, styles.content]}>
        <SkeletonRows count={5} />
      </View>
    );
  }
  if (!product) {
    const denied = handle.loaded.state === 'denied';
    return (
      <View style={styles.screen}>
        <Message
          icon={denied ? 'lock-closed-outline' : 'cloud-offline-outline'}
          title={denied ? 'Not allowed' : 'Could not load this product'}
          body={handle.loaded.state === 'denied' || handle.loaded.state === 'failed' ? handle.loaded.words : null}
          {...(denied ? {} : { action: { label: 'Try again', onPress: () => void handle.reload() } })}
        />
      </View>
    );
  }

  const role = productRole(product);
  const isVariant = role === 'variant';
  const title = productTitle(product);
  const shown = (flag: Flag, held: boolean) => flipping[flag] ?? held;
  const weighed = shown('weighed', product.weighed);
  const active = shown('active', product.active);
  const margin = marginPercent(product.sellingCents, product.buyingCents);
  const loss = product.sellingCents !== null && product.buyingCents !== null && product.sellingCents < product.buyingCents;
  const per = product.weighed ? ' per kg' : '';
  const categoryName = shelves?.categories.find((c) => c.id === product.categoryId)?.name ?? null;
  const departmentName = shelves?.departments.find((d) => d.id === product.itemTypeId)?.label ?? null;
  const familyName = isVariant ? parent?.name ?? 'this family' : product.name;
  const relatives: ProductRow[] = isVariant ? (parent?.variants ?? []).filter((v) => v.id !== product.id) : product.variants;
  const familyParentId = isVariant ? parentId : product.id;
  // A heading for a family is not itself sold, so it has no price, barcode or stock of its own to manage.
  const heading = role === 'family' && !product.sellable;

  const toggleWeighed = (next: boolean) => {
    const built = weighedBody(product, next);
    if (!built.ok) return setProblem(built.words);
    void flip('weighed', next, built.body);
  };

  const confirmDelete = async () => {
    const count = product.variants.length;
    const yes = await confirm({
      title: `Delete ${title}?`,
      message:
        count > 0
          ? `Its ${count} ${count === 1 ? 'variant goes' : 'variants go'} with it. Past sales keep their records. This cannot be undone from the phone.`
          : 'It comes off the shelves and the till. Past sales keep their records. This cannot be undone from the phone.',
      confirmLabel: count > 0 ? `Delete all ${count + 1}` : 'Delete',
      cancelLabel: 'Keep it',
      tone: 'danger',
      icon: 'trash-outline',
    });
    if (!yes) return;
    setDeleting(true);
    setProblem(null);
    void deleteProduct(api, product.id, count > 0).then((done) => {
      setDeleting(false);
      if (done.ok) onDeleted();
      else setProblem(done.words);
    });
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={handle.refreshing} onRefresh={() => void Promise.all([handle.refresh(), parentId ? family.reload() : Promise.resolve()])} />}
      >
        <Appear delay={0}>
          <Panel style={styles.hero}>
            {canEdit ? (
              <PressableScale
                accessibilityRole="button"
                accessibilityLabel={product.imageUrl ? 'Change the photo' : 'Add a photo'}
                onPress={() => setEditing('photo')}
              >
                <ProductThumb name={product.name} imageUrl={product.imageUrl} size={84} />
                <View style={styles.cameraBadge}>
                  <Ionicons name="camera" size={15} color={MART.paperElevated} />
                </View>
              </PressableScale>
            ) : (
              <ProductThumb name={product.name} imageUrl={product.imageUrl} size={84} />
            )}
            <View style={{ flex: 1, gap: SPACE.xs }}>
              <MartText variant="title" numberOfLines={3}>
                {title}
              </MartText>
              {isVariant ? (
                <MartText variant="meta" color={MART.inkMuted} numberOfLines={1}>
                  {`An option of ${parent?.name ?? 'a family'}`}
                </MartText>
              ) : null}
              {heading ? (
                <MartText variant="meta" color={MART.inkMuted}>
                  {`A heading for ${product.variants.length} ${product.variants.length === 1 ? 'option' : 'options'}. The options are what is sold.`}
                </MartText>
              ) : (
                <>
                  <MartText variant="hero" color={product.sellingCents === null ? MART.danger : MART.ink} numberOfLines={1} adjustsFontSizeToFit>
                    {product.sellingCents === null ? 'No price' : kesOrDash(product.sellingCents)}
                    {product.sellingCents !== null && product.weighed ? (
                      <MartText variant="label" color={MART.inkMuted}>
                        {'  /kg'}
                      </MartText>
                    ) : null}
                  </MartText>
                  <MartText variant="meta" color={loss ? MART.danger : MART.inkMuted}>
                    {product.buyingCents === null
                      ? 'Cost not set'
                      : `Cost ${kesOrDash(product.buyingCents)}${loss ? ' · sells below cost' : margin !== null ? ` · ${margin}% margin` : ''}`}
                  </MartText>
                </>
              )}
            </View>
          </Panel>
        </Appear>

        {handle.loaded.state === 'ok' && handle.loaded.stale ? <Notice tone="warn">Could not refresh. This is the last answer.</Notice> : null}
        {problem ? <Notice tone="bad">{problem}</Notice> : null}
        {said ? <Notice tone="ok">{said}</Notice> : null}
        {!canEdit ? <Notice tone="info">Your role can look at products but not change them.</Notice> : null}

        {canEdit ? (
          <Appear delay={60} style={{ gap: SPACE.md }}>
            <SectionHead>Quick switches</SectionHead>
            <Panel style={{ gap: SPACE.md }}>
              {!heading ? (
                <ToggleRow
                  icon="scale-outline"
                  title="Sold by weight"
                  subtitle={
                    product.packageVariant
                      ? 'A pack cannot be weighed.'
                      : weighed
                        ? 'Weighed at the till. The price is per kilo.'
                        : 'Sold by the piece. Flip for meat, produce, cereals…'
                  }
                  value={weighed}
                  busy={flipping.weighed !== undefined}
                  disabled={product.packageVariant}
                  onChange={toggleWeighed}
                />
              ) : null}
              <ToggleRow
                icon="power-outline"
                title="Switched on"
                subtitle={active ? 'In the catalogue and at the till.' : 'Hidden everywhere until it is switched back on.'}
                value={active}
                busy={flipping.active !== undefined}
                onChange={(next) => void flip('active', next, { active: next })}
              />
              <ToggleRow
                icon="globe-outline"
                title="On the website"
                subtitle={shown('onWeb', product.onWeb) ? 'Shoppers can find and order it online.' : 'Sold in the shop only.'}
                value={shown('onWeb', product.onWeb)}
                busy={flipping.onWeb !== undefined}
                onChange={(next) => void flip('onWeb', next, { webPublished: next })}
              />
              {!heading ? (
                <ToggleRow
                  icon="flame-outline"
                  title="Clearance"
                  subtitle={shown('clearance', product.clearance) ? 'May be sold below cost to clear it.' : 'Protected from being sold below cost.'}
                  value={shown('clearance', product.clearance)}
                  busy={flipping.clearance !== undefined}
                  onChange={(next) => void flip('clearance', next, { isClearance: next })}
                />
              ) : null}
            </Panel>
          </Appear>
        ) : null}

        <Appear delay={120} style={{ gap: SPACE.md }}>
          <SectionHead>Details</SectionHead>
          <Panel style={{ gap: 0, paddingVertical: SPACE.xs }}>
            <DetailRow
              icon="text-outline"
              label={isVariant ? 'Option label' : 'Name'}
              value={isVariant ? product.variantName ?? product.name : product.name}
              onPress={canEdit ? () => setEditing('name') : undefined}
              first
            />
            {!heading ? (
              <>
                <DetailRow
                  icon="cash-outline"
                  label={`Price & cost${per}`}
                  value={`${kesOrDash(product.sellingCents)}  ·  cost ${kesOrDash(product.buyingCents)}`}
                  warn={product.sellingCents === null}
                  onPress={canEdit ? () => setEditing('prices') : undefined}
                />
                <DetailRow
                  icon="barcode-outline"
                  label="Barcode"
                  value={product.barcode ?? 'None yet'}
                  warn={!product.barcode}
                  onPress={canEdit ? () => setEditing('barcode') : undefined}
                />
                <DetailRow icon="pricetag-outline" label="Code" value={product.sku ?? '—'} onPress={canEdit ? () => setEditing('sku') : undefined} />
                <DetailRow
                  icon="cube-outline"
                  label="In stock here"
                  value={
                    product.packageVariant
                      ? 'Shares the base product’s stock'
                      : product.onHandUnits === null
                        ? '—'
                        : `${formatQty(product.onHandUnits)}${product.weighed ? ' kg' : ''}`
                  }
                  warn={product.onHandUnits !== null && product.onHandUnits <= 0 && !product.packageVariant}
                  onPress={canSetStock && !product.packageVariant ? () => onSetStock(product.id) : undefined}
                />
              </>
            ) : null}
            <DetailRow icon="folder-outline" label="Category" value={categoryName ?? (product.categoryId ? '…' : 'Not filed')} onPress={canEdit ? () => setEditing('category') : undefined} />
            {!isVariant ? (
              <DetailRow icon="grid-outline" label="Department" value={departmentName ?? '…'} onPress={canEdit ? () => setEditing('department') : undefined} />
            ) : null}
            <DetailRow
              icon="document-text-outline"
              label="Description"
              value={product.description ?? 'None yet'}
              onPress={canEdit ? () => setEditing('description') : undefined}
            />
          </Panel>
        </Appear>

        <Appear delay={180} style={{ gap: SPACE.md }}>
          <SectionHead>{isVariant ? 'Siblings' : 'Variants'}</SectionHead>
          <MartText variant="meta" color={MART.inkMuted}>
            {isVariant
              ? `Other options of ${familyName}: sizes, flavours or colours that sit together at the till.`
              : relatives.length > 0
                ? 'The sizes, flavours or colours of this product. Each has its own code, barcode and stock.'
                : 'Comes in more than one size, flavour or colour? Add each as a variant and they sit together at the till.'}
          </MartText>
          {isVariant && parent ? (
            <FamilyRow
              name={parent.name}
              note="The family this belongs to"
              imageUrl={parent.imageUrl}
              right={<Ionicons name="arrow-up-circle-outline" size={20} color={MART.inkQuiet} />}
              onPress={() => onOpenProduct(parent.id)}
            />
          ) : null}
          {isVariant && family.loaded.state === 'loading' ? <SkeletonRows count={2} /> : null}
          {isVariant && family.loaded.state === 'failed' ? (
            <Notice tone="warn" action={{ label: 'Try again', onPress: () => void family.reload() }}>
              The rest of the family could not be read.
            </Notice>
          ) : null}
          {relatives.map((row) => (
            <FamilyRow
              key={row.id}
              name={row.variantName ?? row.name}
              note={[row.weighed ? 'by weight' : null, row.active ? null : 'switched off', row.barcode ? null : 'no barcode'].filter(Boolean).join(' · ') || row.sku || ''}
              imageUrl={row.imageUrl}
              right={
                <MartText variant="price" color={row.sellingCents === null ? MART.danger : MART.ink}>
                  {row.sellingCents === null ? 'No price' : kesOrDash(row.sellingCents)}
                </MartText>
              }
              onPress={() => onOpenProduct(row.id)}
            />
          ))}
          {canEdit && familyParentId && !product.packageVariant ? (
            <View style={styles.familyActions}>
              <View style={{ flex: 1 }}>
                <OwnerButton label={isVariant ? 'Add a sibling' : 'Add a variant'} onPress={() => setEditing('variant')} />
              </View>
              <View style={{ flex: 1 }}>
                <OwnerButton kind="quiet" label="Link existing" onPress={() => setEditing('link')} />
              </View>
            </View>
          ) : null}
        </Appear>

        {canEdit ? (
          <Appear delay={240} style={{ alignItems: 'center', paddingTop: SPACE.md }}>
            <PressableScale accessibilityRole="button" accessibilityLabel={`Delete ${title}`} disabled={deleting} onPress={() => void confirmDelete()} style={styles.delete}>
              <Ionicons name="trash-outline" size={18} color={MART.danger} />
              <MartText variant="label" color={MART.danger}>
                {deleting ? 'Deleting…' : 'Delete this product'}
              </MartText>
            </PressableScale>
          </Appear>
        ) : null}
      </ScrollView>

      <PhotoSheet
        visible={editing === 'photo'}
        onClose={() => setEditing(null)}
        baseURL={API_BASE_URL}
        itemId={product.id}
        productName={title}
        hasPhoto={product.imageUrl !== null}
        onSent={() => {
          setSaid('Photo saved.');
          void handle.reload();
        }}
      />
      <TextSheet
        visible={editing === 'name'}
        onClose={() => setEditing(null)}
        title={isVariant ? 'Option label' : 'Name'}
        label={isVariant ? 'Option label' : 'Product name'}
        hint={isVariant ? `Shown after the family name: "${familyName} …".` : role === 'family' ? 'Its variants take the new name too.' : undefined}
        initial={isVariant ? product.variantName ?? '' : product.name}
        build={(typed) => nameBody(product, typed)}
        onSave={save}
      />
      <PriceSheet
        visible={editing === 'prices'}
        onClose={() => setEditing(null)}
        perKilo={product.weighed}
        initialSelling={product.sellingCents !== null ? centsToTyped(product.sellingCents) : ''}
        initialBuying={product.buyingCents !== null ? centsToTyped(product.buyingCents) : ''}
        build={pricesBody}
        onSave={save}
      />
      <TextSheet
        visible={editing === 'barcode'}
        onClose={() => setEditing(null)}
        title="Barcode"
        label="Barcode"
        hint="The digits under the bars on the pack. Leave it empty to remove the barcode."
        placeholder="e.g. 6161100000000"
        initial={product.barcode ?? ''}
        plainCode
        build={(typed) => codeBody('barcode', typed)}
        onSave={save}
      />
      <TextSheet
        visible={editing === 'sku'}
        onClose={() => setEditing(null)}
        title="Code"
        label="Product code (SKU)"
        hint="The shop's own code for it. No two products can share one."
        initial={product.sku ?? ''}
        plainCode
        build={(typed) => codeBody('sku', typed)}
        onSave={save}
      />
      <TextSheet
        visible={editing === 'description'}
        onClose={() => setEditing(null)}
        title="Description"
        label="Description"
        hint="Shown to shoppers on the website."
        initial={product.description ?? ''}
        multiline
        build={(typed) => ({ ok: true, body: { description: typed.trim().slice(0, 10_000) } })}
        onSave={save}
      />
      <PickSheet
        visible={editing === 'category'}
        onClose={() => setEditing(null)}
        title="Category"
        options={(shelves?.categories ?? []).map((c) => ({ id: c.id, label: c.name }))}
        selectedId={product.categoryId}
        noneLabel="Not filed"
        emptyWords="The shop has no categories yet. They are made on the web."
        onPick={(id) => save({ categoryId: id ?? '' })}
      />
      <PickSheet
        visible={editing === 'department'}
        onClose={() => setEditing(null)}
        title="Department"
        options={(shelves?.departments ?? []).map((d) => ({ id: d.id, label: d.label }))}
        selectedId={product.itemTypeId}
        emptyWords="The shop has no departments yet. They are made on the web."
        onPick={(id) => (id ? save({ itemTypeId: id }) : Promise.resolve({ ok: false, words: 'A product must have a department.' }))}
      />
      {familyParentId ? (
        <>
          <VariantSheet
            visible={editing === 'variant'}
            onClose={() => setEditing(null)}
            api={api}
            parentId={familyParentId}
            familyName={familyName}
            sibling={isVariant}
            like={{ sellingCents: product.sellingCents, buyingCents: product.buyingCents }}
            onAdded={(made) => {
              setSaid(made.priceSet ? 'Added.' : 'Added, but its price could not be set. Open it and set the price.');
              void Promise.all([handle.reload(), parentId ? family.reload() : Promise.resolve()]);
              if (!made.priceSet) onOpenProduct(made.id);
            }}
          />
          <LinkProductSheet
            visible={editing === 'link'}
            onClose={() => setEditing(null)}
            api={api}
            branchId={branchId}
            parentId={familyParentId}
            familyName={familyName}
            parentSellsAlone={!isVariant && product.sellable}
            onLinked={() => {
              setSaid('Linked into the family.');
              void Promise.all([handle.reload(), parentId ? family.reload() : Promise.resolve()]);
            }}
          />
        </>
      ) : null}
    </View>
  );
}

/** One fact about the product: what it is, what it is now, and a pencil when it can be changed. */
function DetailRow({
  icon,
  label,
  value,
  warn,
  first,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  warn?: boolean;
  first?: boolean;
  onPress?: (() => void) | undefined;
}) {
  const content = (
    <>
      <Ionicons name={icon} size={20} color={MART.inkMuted} />
      <View style={{ flex: 1, gap: SPACE.xxs }}>
        <MartText variant="meta" color={MART.inkQuiet}>
          {label}
        </MartText>
        <MartText variant="label" color={warn ? MART.danger : MART.ink} numberOfLines={2}>
          {value}
        </MartText>
      </View>
      {onPress ? <Ionicons name="create-outline" size={18} color={MART.fallbackPrimaryLift} /> : null}
    </>
  );
  const style = [styles.detail, !first && styles.detailRule];
  if (!onPress) {
    return (
      <View accessible accessibilityLabel={`${label}: ${value}`} style={style}>
        {content}
      </View>
    );
  }
  return (
    <PressableScale accessibilityRole="button" accessibilityLabel={`${label}: ${value}. Change`} onPress={onPress} style={style}>
      {content}
    </PressableScale>
  );
}

function FamilyRow({
  name,
  note,
  imageUrl,
  right,
  onPress,
}: {
  name: string;
  note: string;
  imageUrl: string | null;
  right: React.ReactNode;
  onPress: () => void;
}) {
  return (
    <PressableScale accessibilityRole="button" accessibilityLabel={`${name}${note ? `, ${note}` : ''}. Open`} onPress={onPress} style={styles.familyRow}>
      <ProductThumb name={name} imageUrl={imageUrl} size={40} />
      <View style={{ flex: 1, gap: SPACE.xxs }}>
        <MartText variant="heading" numberOfLines={1}>
          {name}
        </MartText>
        {note ? (
          <MartText variant="meta" color={MART.inkQuiet} numberOfLines={1}>
            {note}
          </MartText>
        ) : null}
      </View>
      {right}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: MART.paper },
  content: { padding: GUTTER, paddingBottom: SPACE.xxxl, gap: SPACE.xl },
  hero: { flexDirection: 'row', alignItems: 'center', gap: SPACE.lg },
  cameraBadge: {
    position: 'absolute',
    right: -6,
    bottom: -6,
    width: 30,
    height: 30,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: MART.ink,
    borderWidth: 2,
    borderColor: MART.paperElevated,
  },
  detail: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md, minHeight: 60, paddingVertical: SPACE.sm },
  detailRule: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: MART.border },
  familyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.md,
    minHeight: 64,
    padding: SPACE.md,
    borderRadius: RADIUS.md,
    backgroundColor: MART.paperElevated,
    borderWidth: 1,
    borderColor: MART.border,
  },
  familyActions: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md },
  delete: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.sm,
    minHeight: 48,
    paddingHorizontal: SPACE.xl,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: tint(MART.danger, 0.35),
    backgroundColor: tint(MART.danger, 0.06),
  },
});
