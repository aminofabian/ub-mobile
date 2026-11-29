import { cleanDisplayText, qtyToUnits, readStockItem, type StockItem } from '@kiosk/core';
import { centsToAmount, typedCents } from './owner-money';

/**
 * The products of the shop as the owner manages them on the phone: the list (with its filters), one product with its
 * family, and the bodies of the changes the phone can send. Everything here is plain reading and building, with no
 * request in it, so the rules can be tested without a server.
 *
 * Words: a *family* is a product with *variants* under it (Soda → 300ml, 500ml). Two variants of the same family are
 * *siblings*. A product with no family is *standalone*.
 */

// ── the list ────────────────────────────────────────────────────────────────

export type ProductRole = 'standalone' | 'family' | 'variant';

/** One row of the products list: an item, and where it sits in a family. */
export type ProductRow = StockItem & {
  role: ProductRole;
  parentId: string | null;
  parentName: string | null;
  categoryName: string | null;
  clearance: boolean;
  onWeb: boolean;
};

function idOf(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const id = value.trim();
  return id && id.length <= 64 ? id : null;
}

/** A row of `GET /api/v1/items`, family headings included (the stock screens leave those out; here they are the way in). */
export function readProductRow(raw: unknown): ProductRow | null {
  if (!raw || typeof raw !== 'object') return null;
  const row = raw as Record<string, unknown>;
  const item = readStockItem({ ...row, groupLabelOnly: false });
  if (!item) return null;
  const parentId = idOf(row.variantOfItemId);
  return {
    ...item,
    role: parentId ? 'variant' : row.groupLabelOnly === true ? 'family' : 'standalone',
    parentId,
    parentName: cleanDisplayText(row.parentName, 120) || null,
    categoryName: cleanDisplayText(row.categoryName, 60) || null,
    clearance: row.isClearance === true,
    onWeb: row.webPublished !== false,
  };
}

/**
 * What to call a row. The server stores a variant's name already joined to its family ("Soda 500ml"), so the option is
 * added only when the name does not carry it.
 */
export function productTitle(item: { name: string; variantName: string | null }): string {
  if (!item.variantName) return item.name;
  return item.name.toLowerCase().includes(item.variantName.toLowerCase()) ? item.name : `${item.name} (${item.variantName})`;
}

export type ProductsPage = { rows: ProductRow[]; total: number | null; more: boolean };

function whole(value: unknown): number | null {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 ? value : null;
}

/** A page of the list. Null when the answer is not a page: a failed read, never "no products". */
export function readProductsPage(raw: unknown, asked: { page: number; size: number }): ProductsPage | null {
  if (!raw || typeof raw !== 'object') return null;
  const body = raw as Record<string, unknown>;
  if (!Array.isArray(body.content)) return null;
  const nested = body.page && typeof body.page === 'object' ? (body.page as Record<string, unknown>) : {};
  const total = whole(body.totalElements) ?? whole(nested.totalElements);
  const rows: ProductRow[] = [];
  for (const entry of body.content as unknown[]) {
    const row = readProductRow(entry);
    if (row) rows.push(row);
  }
  const sent = (body.content as unknown[]).length;
  const more =
    typeof body.last === 'boolean' ? !body.last : total !== null ? (asked.page + 1) * asked.size < total : sent >= asked.size && sent > 0;
  return { rows, total, more };
}

/** The shelves the list can be narrowed to. One at a time: on a phone a single clear lens beats a filter form. */
export type ProductLens = 'all' | 'weighed' | 'noPrice' | 'noBarcode' | 'out' | 'hidden';

export const PRODUCT_LENSES: readonly { key: ProductLens; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'weighed', label: 'Sold by weight' },
  { key: 'noPrice', label: 'No price' },
  { key: 'noBarcode', label: 'No barcode' },
  { key: 'out', label: 'Out of stock' },
  { key: 'hidden', label: 'Switched off' },
];

const LENS_QUERY: Record<ProductLens, string> = {
  all: '',
  weighed: 'isWeighed=true',
  noPrice: 'noPrice=true',
  noBarcode: 'noBarcode=true',
  out: 'zeroStock=true',
  hidden: 'inactiveOnly=true&includeInactive=true',
};

export const PRODUCTS_PAGE_SIZE = 40;

export type ProductsQuery = {
  branchId: string;
  typed?: string;
  lens?: ProductLens;
  page?: number;
  /** Only products that are not in a family: what can be linked into one. */
  standaloneOnly?: boolean;
};

/** The path of one page of the list. A run of six to fourteen digits is looked up as a barcode, anything else as words. */
export function productsPath(query: ProductsQuery): string {
  const parts = [`branchId=${encodeURIComponent(query.branchId)}`];
  const typed = cleanDisplayText(query.typed ?? '', 80);
  if (typed) parts.push(/^\d{6,14}$/.test(typed) ? `barcode=${encodeURIComponent(typed)}` : `search=${encodeURIComponent(typed)}`);
  const lens = LENS_QUERY[query.lens ?? 'all'];
  if (lens) parts.push(lens);
  if (query.standaloneOnly) parts.push('catalogRowTypes=STANDALONE');
  parts.push(`size=${PRODUCTS_PAGE_SIZE}`, `page=${Math.max(0, Math.floor(query.page ?? 0))}`);
  return `/api/v1/items?${parts.join('&')}`;
}

// ── one product ─────────────────────────────────────────────────────────────

export type Product = {
  id: string;
  name: string;
  variantName: string | null;
  parentId: string | null;
  sku: string | null;
  barcode: string | null;
  description: string | null;
  categoryId: string | null;
  itemTypeId: string | null;
  unitType: string | null;
  weighed: boolean;
  clearance: boolean;
  sellable: boolean;
  /** A pack of another product: its stock is the base product's, and it can never be sold by weight. */
  packageVariant: boolean;
  active: boolean;
  onWeb: boolean;
  sellingCents: number | null;
  buyingCents: number | null;
  /** On hand at the branch asked for, in ten-thousandths. Null when the server did not say. */
  onHandUnits: number | null;
  imageUrl: string | null;
  variants: ProductRow[];
};

function words(value: unknown, max: number): string | null {
  return cleanDisplayText(value, max) || null;
}

/** `GET /api/v1/items/{id}`. The shelf price is the server's `bundlePrice`: saving it also sets the selling price. */
export function readProduct(raw: unknown): Product | null {
  if (!raw || typeof raw !== 'object') return null;
  const row = raw as Record<string, unknown>;
  const base = readStockItem({ ...row, groupLabelOnly: false, sellingPrice: row.bundlePrice });
  if (!base) return null;
  const variants: ProductRow[] = [];
  if (Array.isArray(row.variants)) {
    for (const entry of row.variants) {
      const variant = readProductRow(entry);
      if (variant) variants.push(variant);
    }
  }
  return {
    id: base.id,
    name: base.name,
    variantName: base.variantName,
    parentId: idOf(row.variantOfItemId),
    sku: base.sku,
    barcode: base.barcode,
    description: typeof row.description === 'string' && row.description.trim() ? row.description.trim().slice(0, 10_000) : null,
    categoryId: idOf(row.categoryId),
    itemTypeId: base.itemTypeId,
    unitType: base.unitType,
    weighed: base.weighed,
    clearance: row.isClearance === true,
    sellable: base.sellable,
    packageVariant: base.packageVariant,
    active: base.active,
    onWeb: row.webPublished !== false,
    sellingCents: base.sellingCents,
    buyingCents: base.buyingCents,
    onHandUnits: row.stockQty === undefined || row.stockQty === null ? null : qtyToUnits(row.stockQty),
    imageUrl: base.imageUrl,
    variants,
  };
}

export function productRole(product: Pick<Product, 'parentId' | 'variants'>): ProductRole {
  if (product.parentId) return 'variant';
  return product.variants.length > 0 ? 'family' : 'standalone';
}

/** What is left of the selling price after the cost, as a whole percentage of the selling price. Null when either is not known. */
export function marginPercent(sellingCents: number | null, buyingCents: number | null): number | null {
  if (sellingCents === null || buyingCents === null || sellingCents <= 0) return null;
  return Math.round(((sellingCents - buyingCents) / sellingCents) * 100);
}

// ── changes ─────────────────────────────────────────────────────────────────

export type Built<T> = { ok: true; body: T } | { ok: false; words: string };

/**
 * A typed price for the server. Empty means "leave it": the server reads a missing price as no change and has no way
 * to clear one, so the phone never pretends to. Zero is refused, because a product that rings up at nothing is a slip.
 */
function typedPrice(text: string, what: string): { ok: true; amount: number | null } | { ok: false; words: string } {
  if (!text.trim()) return { ok: true, amount: null };
  const cents = typedCents(text);
  if (cents === null) return { ok: false, words: `${what} must be a plain amount, like 250 or 249.50.` };
  if (cents === 0) return { ok: false, words: `${what} cannot be zero.` };
  const amount = centsToAmount(cents);
  return amount === null ? { ok: false, words: `${what} is too large.` } : { ok: true, amount };
}

/** The selling price and the cost, as one change. Only what was typed is sent. */
export function pricesBody(sellingText: string, buyingText: string): Built<{ bundlePrice?: number; buyingPrice?: number }> {
  const selling = typedPrice(sellingText, 'The selling price');
  if (!selling.ok) return selling;
  const buying = typedPrice(buyingText, 'The cost');
  if (!buying.ok) return buying;
  if (selling.amount === null && buying.amount === null) return { ok: false, words: 'Type a selling price or a cost.' };
  return {
    ok: true,
    body: {
      ...(selling.amount !== null ? { bundlePrice: selling.amount } : {}),
      ...(buying.amount !== null ? { buyingPrice: buying.amount } : {}),
    },
  };
}

/**
 * Turning "sold by weight" on or off. On, the unit becomes kilos, which is what the till sells weighed goods in and
 * what the server insists on. Off, the unit is left as it is. A pack can never be weighed, so it is refused here
 * with the reason rather than sent to be refused.
 */
export function weighedBody(product: Pick<Product, 'packageVariant'>, weighed: boolean): Built<{ isWeighed: boolean; unitType?: string }> {
  if (weighed && product.packageVariant) {
    return { ok: false, words: 'This sells as a pack, not by weight. Mark the base product as sold by weight instead.' };
  }
  return { ok: true, body: weighed ? { isWeighed: true, unitType: 'kg' } : { isWeighed: false } };
}

/** The name of a product, or the option label when it is a variant (a variant's own name is made from the two). */
export function nameBody(product: Pick<Product, 'parentId'>, typed: string): Built<{ name: string } | { variantName: string }> {
  const text = cleanDisplayText(typed, product.parentId ? 255 : 500);
  if (!text) return { ok: false, words: product.parentId ? 'The option needs a label, like 500ml or Red.' : 'The product needs a name.' };
  return { ok: true, body: product.parentId ? { variantName: text } : { name: text } };
}

/** A barcode or a code. Empty clears a barcode; a code cannot be cleared, so an empty one is refused. */
export function codeBody(field: 'barcode' | 'sku', typed: string): Built<{ barcode: string } | { sku: string }> {
  const text = typed.trim();
  if (text.length > 191) return { ok: false, words: 'That is too long.' };
  if (/\s/.test(text)) return { ok: false, words: 'No spaces, please.' };
  if (field === 'sku') return text ? { ok: true, body: { sku: text } } : { ok: false, words: 'The code cannot be empty.' };
  return { ok: true, body: { barcode: text } };
}

export type VariantDraft = { label: string; selling: string; buying: string; barcode: string };

export const EMPTY_VARIANT: VariantDraft = { label: '', selling: '', buying: '', barcode: '' };

export type VariantBody = { variantName: string; bundlePrice?: number; buyingPrice?: number; barcode?: string };

/** A new variant under a family. It needs a label; the rest it takes from the family when left empty. */
export function variantBody(draft: VariantDraft): Built<VariantBody> {
  const label = cleanDisplayText(draft.label, 255);
  if (!label) return { ok: false, words: 'Give the option a label, like 500ml or Red.' };
  const selling = typedPrice(draft.selling, 'The selling price');
  if (!selling.ok) return selling;
  const buying = typedPrice(draft.buying, 'The cost');
  if (!buying.ok) return buying;
  const barcode = draft.barcode.trim();
  if (/\s/.test(barcode) || barcode.length > 191) return { ok: false, words: 'That barcode will not do.' };
  return {
    ok: true,
    body: {
      variantName: label,
      ...(selling.amount !== null ? { bundlePrice: selling.amount } : {}),
      ...(buying.amount !== null ? { buyingPrice: buying.amount } : {}),
      ...(barcode ? { barcode } : {}),
    },
  };
}

export type NewProductDraft = { name: string; itemTypeId: string; selling: string; buying: string; barcode: string; weighed: boolean };

export const EMPTY_NEW_PRODUCT: NewProductDraft = { name: '', itemTypeId: '', selling: '', buying: '', barcode: '', weighed: false };

export type NewProductBody = {
  name: string;
  itemTypeId: string;
  bundlePrice?: number;
  buyingPrice?: number;
  barcode?: string;
  isWeighed?: boolean;
  unitType?: string;
};

/** A new product: a name and a department, which the server requires, and whatever else was filled in. */
export function newProductBody(draft: NewProductDraft): Built<NewProductBody> {
  const name = cleanDisplayText(draft.name, 500);
  if (!name) return { ok: false, words: 'The product needs a name.' };
  if (!draft.itemTypeId.trim()) return { ok: false, words: 'Choose a department for it.' };
  const selling = typedPrice(draft.selling, 'The selling price');
  if (!selling.ok) return selling;
  const buying = typedPrice(draft.buying, 'The cost');
  if (!buying.ok) return buying;
  const barcode = draft.barcode.trim();
  if (/\s/.test(barcode) || barcode.length > 191) return { ok: false, words: 'That barcode will not do.' };
  return {
    ok: true,
    body: {
      name,
      itemTypeId: draft.itemTypeId.trim(),
      ...(selling.amount !== null ? { bundlePrice: selling.amount } : {}),
      ...(buying.amount !== null ? { buyingPrice: buying.amount } : {}),
      ...(barcode ? { barcode } : {}),
      ...(draft.weighed ? { isWeighed: true, unitType: 'kg' } : {}),
    },
  };
}

/** Linking a product that already exists into a family, under a label. It keeps its code, stock and history. */
export function attachBody(itemId: string, label: string): Built<{ items: { itemId: string; variantName: string }[] }> {
  const id = idOf(itemId);
  const variantName = cleanDisplayText(label, 255);
  if (!id) return { ok: false, words: 'Choose a product to link.' };
  if (!variantName) return { ok: false, words: 'Give it a label in this family, like 500ml or Red.' };
  return { ok: true, body: { items: [{ itemId: id, variantName }] } };
}
