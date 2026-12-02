import type { ApiClient } from './create-api-client';

const BUSINESS_ME = '/api/v1/businesses/me';

function record(raw: unknown): Record<string, unknown> {
  return raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
}

/**
 * Whether the shop lets a sale go through when the shelf is empty (`inventory.stockLevels.allowNegativeStock`), or
 * null when the record does not say.
 *
 * Only a real boolean counts: text, a number or a missing field says nothing. The web and the server read a missing
 * setting as "allowed"; `maySellOutOfStock` applies that default.
 */
export function readAllowNegativeStock(business: unknown): boolean | null {
  const value = record(record(record(business).inventory).stockLevels).allowNegativeStock;
  return typeof value === 'boolean' ? value : null;
}

/** The shop's rule with the web's default: anything but an explicit "no" allows selling from an empty shelf. */
export function maySellOutOfStock(business: unknown): boolean {
  return readAllowNegativeStock(business) !== false;
}

/** Reads the shop's rule from `GET /api/v1/businesses/me`, with the web's default for a shop that never set it. */
export async function fetchAllowNegativeStock(api: ApiClient): Promise<boolean> {
  return maySellOutOfStock(await api.get<unknown>(BUSINESS_ME));
}

/**
 * Sets whether a sale may go through when the shelf is empty: the same `PATCH /api/v1/businesses/me` the web settings
 * page sends. Only this one field is sent, so other stock settings someone is changing at the same time are left
 * alone, and sending it twice is the same as once. Answers with the rule as the server now holds it.
 */
export async function setAllowNegativeStock(api: ApiClient, allowed: boolean): Promise<boolean> {
  const answer = await api.patch<unknown>(BUSINESS_ME, {
    inventory: { stockLevels: { allowNegativeStock: allowed } },
  });
  // The server answers with the whole business. If the answer does not carry the field, what was sent stands.
  return readAllowNegativeStock(answer) ?? allowed;
}
