import {
  fetchCategories,
  fetchDepartments,
  isApiError,
  priceToCents,
  READ_TIMEOUT_MS,
  readFailureWords,
  WRITE_TIMEOUT_MS,
  withTimeout,
  type ApiClient,
  type CategoryOption,
  type DepartmentOption,
} from '@kiosk/core';
import {
  productsPath,
  PRODUCTS_PAGE_SIZE,
  readProduct,
  readProductsPage,
  type NewProductBody,
  type Product,
  type ProductsPage,
  type ProductsQuery,
  type VariantBody,
} from './products';

/**
 * The calls the Products screens make. A read throws when the server cannot be reached and returns null when the
 * answer is not what was asked for. A change is sent once and answers with the product as the server now holds it, so
 * the screen shows what was saved and not what was typed.
 */

const ITEMS = '/api/v1/items';

function itemPath(itemId: string): string {
  return `${ITEMS}/${encodeURIComponent(itemId)}`;
}

export async function fetchProducts(api: ApiClient, query: ProductsQuery): Promise<ProductsPage | null> {
  const raw = await withTimeout(api.get<unknown>(productsPath(query)), READ_TIMEOUT_MS);
  return readProductsPage(raw, { page: query.page ?? 0, size: PRODUCTS_PAGE_SIZE });
}

/**
 * One product, with its variants. The price in force at the till is asked for beside it and wins when it answers: it
 * can differ from the shelf price on the product when a price was set for a date. A role that may not ask, or a failed
 * ask, leaves the shelf price, which is what a save from this phone sets anyway.
 */
export async function fetchProduct(api: ApiClient, branchId: string, itemId: string): Promise<Product | null> {
  const branch = `branchId=${encodeURIComponent(branchId)}`;
  const [item, price] = await Promise.allSettled([
    withTimeout(api.get<unknown>(`${itemPath(itemId)}?${branch}`), READ_TIMEOUT_MS),
    withTimeout(api.get<unknown>(`/api/v1/pricing/current-selling-price?itemId=${encodeURIComponent(itemId)}&${branch}`), READ_TIMEOUT_MS),
  ]);
  if (item.status === 'rejected') throw item.reason;
  const product = readProduct(item.value);
  if (!product) return null;
  if (price.status === 'fulfilled' && price.value && typeof price.value === 'object') {
    const inForce = priceToCents((price.value as { price?: unknown }).price);
    if (inForce !== null && inForce > 0) return { ...product, sellingCents: inForce };
  }
  return product;
}

/** The family a variant belongs to, for its siblings. */
export function fetchFamily(api: ApiClient, branchId: string, parentId: string): Promise<Product | null> {
  return fetchProduct(api, branchId, parentId);
}

export type Saved = { ok: true; product: Product | null } | { ok: false; words: string };

/**
 * Why a change did not go through. For a refused change the server's own sentence is the useful one ("Barcode already
 * in use"), so it is shown; for everything else the app says what it can stand behind.
 */
export function writeFailureWords(error: unknown): string {
  if (isApiError(error) && !error.foreign) {
    if (error.status === 403) return 'Your role is not allowed to change products.';
    if ((error.status === 400 || error.status === 409 || error.status === 422) && error.message.trim()) return error.message.trim();
    return readFailureWords(error);
  }
  return 'No answer from the server, so this may or may not have been saved. Pull down to check before trying again.';
}

async function send(run: () => Promise<unknown>): Promise<Saved> {
  try {
    return { ok: true, product: readProduct(await withTimeout(run(), WRITE_TIMEOUT_MS)) };
  } catch (error) {
    return { ok: false, words: writeFailureWords(error) };
  }
}

/** Changes the fields given and no others. */
export function patchProduct(api: ApiClient, itemId: string, body: Record<string, unknown>): Promise<Saved> {
  return send(() => api.patch<unknown>(itemPath(itemId), body));
}

export type Created = { ok: true; id: string; priceSet: boolean } | { ok: false; words: string };

/**
 * The server keeps a price given at creation on the product but does not put it in force at the till (and for a
 * variant ignores it, copying the family's), so the price is set by a change straight after. If only that second step
 * fails, the product exists: the screen opens it and says the price still needs setting.
 */
async function created(api: ApiClient, saved: Saved, bundlePrice: number | undefined): Promise<Created> {
  if (!saved.ok) return saved;
  if (!saved.product) return { ok: false, words: 'It may have been added, but the answer could not be read. Pull down to check.' };
  if (bundlePrice === undefined) return { ok: true, id: saved.product.id, priceSet: true };
  const priced = await patchProduct(api, saved.product.id, { bundlePrice });
  return { ok: true, id: saved.product.id, priceSet: priced.ok };
}

/** Adds a product. `key` names this one attempt, so a second tap or a retry of the same form cannot add it twice. */
export async function createProduct(api: ApiClient, body: NewProductBody, key: string): Promise<Created> {
  return created(api, await send(() => api.post<unknown>(ITEMS, body, { idempotencyKey: key })), body.bundlePrice);
}

/** Adds a variant under a family (or under a standalone product, which makes it one). */
export async function createVariant(api: ApiClient, parentId: string, body: VariantBody): Promise<Created> {
  return created(api, await send(() => api.post<unknown>(`${itemPath(parentId)}/variants`, body)), body.bundlePrice);
}

/**
 * Links a product that already exists under a family. `keepParentOnSale` matters for a standalone product that is
 * becoming a family: left to its default the server takes the parent off sale and stops counting its stock.
 */
export function attachVariant(
  api: ApiClient,
  parentId: string,
  body: { items: { itemId: string; variantName: string }[] },
  keepParentOnSale: boolean
): Promise<Saved> {
  return send(() => api.post<unknown>(`${itemPath(parentId)}/variants/attach`, { ...body, makeParentNonSellable: !keepParentOnSale }));
}

export async function deleteProduct(api: ApiClient, itemId: string, withVariants: boolean): Promise<{ ok: true } | { ok: false; words: string }> {
  try {
    await withTimeout(api.delete<unknown>(`${itemPath(itemId)}${withVariants ? '?cascadeVariants=true' : ''}`), WRITE_TIMEOUT_MS);
    return { ok: true };
  } catch (error) {
    return { ok: false, words: writeFailureWords(error) };
  }
}

export type Shelves = { categories: CategoryOption[]; departments: DepartmentOption[] };

/** The categories and departments a product can be filed under. Either list may come back empty; neither failing fails the other. */
export async function fetchShelves(api: ApiClient): Promise<Shelves> {
  const [categories, departments] = await Promise.allSettled([
    withTimeout(fetchCategories(api), READ_TIMEOUT_MS),
    withTimeout(fetchDepartments(api), READ_TIMEOUT_MS),
  ]);
  return {
    categories: categories.status === 'fulfilled' ? categories.value : [],
    departments: departments.status === 'fulfilled' ? departments.value : [],
  };
}
