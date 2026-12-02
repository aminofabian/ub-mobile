import { NATIVE_KIOSK_CLIENT_HEADER, NATIVE_KIOSK_CLIENT_VALUE } from './auth-tokens';
import { tenantHostSuffix } from './mobile-config';
import { readApiError } from './problem';

const SIGNUP_TIMEOUT_MS = 20_000;

export { SHOP_HANDLE_MAX, cleanShopHandle, isShopHandleUsable, shopHandleFromName } from './shop-handle';

export interface SelfServeCountry {
  countryCode: string;
  label: string;
  currency: string;
  paymentHint: string | null;
}

export interface CreatedShop {
  tenantId: string;
  slug: string;
  name: string;
  /**
   * One-time proof that this phone created the shop. The shop's first account must send it to `registerAccount`
   * (ADR 0069). Kept in memory only; null if an older server did not return one.
   */
  ownerClaimToken: string | null;
}

function readCountries(body: unknown): SelfServeCountry[] {
  if (!Array.isArray(body)) return [];
  const out: SelfServeCountry[] = [];
  for (const row of body) {
    if (!row || typeof row !== 'object') continue;
    const r = row as Record<string, unknown>;
    if (typeof r.countryCode !== 'string' || !/^[A-Za-z]{2}$/.test(r.countryCode)) continue;
    out.push({
      countryCode: r.countryCode.toUpperCase(),
      label: typeof r.label === 'string' && r.label.trim() ? r.label.trim() : r.countryCode.toUpperCase(),
      currency: typeof r.currency === 'string' ? r.currency : '',
      paymentHint: typeof r.paymentHint === 'string' && r.paymentHint.trim() ? r.paymentHint.trim() : null,
    });
  }
  return out;
}

async function send(url: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SIGNUP_TIMEOUT_MS);
  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        [NATIVE_KIOSK_CLIENT_HEADER]: NATIVE_KIOSK_CLIENT_VALUE,
        ...(init.headers as Record<string, string> | undefined),
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

/** The countries a shop can be opened in from a phone. Empty when the list cannot be read; Kenya is the default. */
export async function fetchSelfServeCountries(baseURL: string): Promise<SelfServeCountry[]> {
  try {
    const response = await send(`${baseURL}/api/v1/public/host/selfserve-countries`, { method: 'GET' });
    if (!response.ok) return [];
    return readCountries(await response.json());
  } catch {
    return [];
  }
}

/**
 * Opens a new shop on the platform: the business, its `{handle}.kiosk.ke` address and its books. It is the same
 * public call the web sign-up makes. The platform's own host is sent as the place the request came from; the
 * server maps only the shop's new address, never that host. The first account then registered at the shop becomes
 * its owner, and must present the returned `ownerClaimToken`.
 */
export async function createShop(
  baseURL: string,
  input: { name: string; handle: string; countryCode?: string | null }
): Promise<CreatedShop> {
  const host = tenantHostSuffix().trim().toLowerCase().replace(/^\./, '') || 'kiosk.ke';
  const response = await send(`${baseURL}/api/v1/public/host/onboard`, {
    method: 'POST',
    body: JSON.stringify({
      name: input.name.trim(),
      host,
      countryCode: input.countryCode?.trim().toUpperCase() ?? '',
      slug: input.handle,
    }),
  });
  if (!response.ok) {
    throw await readApiError(response);
  }
  const body = (await response.json()) as {
    tenantId?: unknown;
    slug?: unknown;
    tenantName?: unknown;
    ownerClaimToken?: unknown;
  };
  if (typeof body.tenantId !== 'string' || typeof body.slug !== 'string') {
    throw new Error('The shop was not created. Try again.');
  }
  return {
    tenantId: body.tenantId,
    slug: body.slug,
    name: typeof body.tenantName === 'string' && body.tenantName.trim() ? body.tenantName.trim() : input.name.trim(),
    ownerClaimToken:
      typeof body.ownerClaimToken === 'string' && body.ownerClaimToken.trim() ? body.ownerClaimToken.trim() : null,
  };
}
