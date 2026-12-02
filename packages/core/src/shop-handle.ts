/** Shop addresses for a new shop, by the server's own rules, so what the owner sees is what they get. */

/** The longest shop address the server takes. */
export const SHOP_HANDLE_MAX = 63;

/**
 * The shop address the server would make from a business name when none is typed: letters and numbers only, no
 * hyphen (the server's own rule, so what the owner sees is what they get).
 */
export function shopHandleFromName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .slice(0, SHOP_HANDLE_MAX);
}

/** A shop address the owner typed: lower case, letters, numbers and single hyphens, none at either end. */
export function cleanShopHandle(typed: string): string {
  return typed
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-{2,}/g, '-')
    .replace(/^-+/, '')
    .slice(0, SHOP_HANDLE_MAX);
}

/** Whether an address can be sent: two letters or numbers at least, as the web asks. */
export function isShopHandleUsable(handle: string): boolean {
  return handle.replace(/-/g, '').length >= 2 && !handle.endsWith('-');
}
