import { READ_TIMEOUT_MS, WRITE_TIMEOUT_MS, withTimeout, type ApiClient } from '@kiosk/core';
import { readPad, readPadLine, type PadLine, type PadLineBody } from '../lib/order-pad';

/**
 * The calls for the order pad. A read throws when the server cannot be reached and returns null when its answer is not
 * a pad. A change is sent once.
 *
 * Adding a line is not something the server can recognise a repeat of: sent twice, it is two lines. So after an add
 * that got no answer the screen reads the pad again and shows it, and the person decides whether it is there, instead
 * of the app sending it again on its own.
 */

const PAD = '/api/v1/inventory/order-pad/items';

/** Every line at a branch: still to order, and ordered. */
export async function fetchPad(api: ApiClient, branchId: string): Promise<PadLine[] | null> {
  return readPad(await withTimeout(api.get<unknown>(`${PAD}?branchId=${encodeURIComponent(branchId)}`), READ_TIMEOUT_MS));
}

export async function addPadLine(api: ApiClient, branchId: string, body: PadLineBody): Promise<PadLine | null> {
  return readPadLine(await withTimeout(api.post<unknown>(PAD, { branchId, ...body }), WRITE_TIMEOUT_MS));
}

/** Ticks a line as ordered, or unticks it. Setting it to what it already is changes nothing, so a repeat is harmless. */
export async function setPadLineOrdered(api: ApiClient, lineId: string, ordered: boolean): Promise<PadLine | null> {
  return readPadLine(await withTimeout(api.post<unknown>(`${PAD}/${encodeURIComponent(lineId)}/ordered`, { ordered }), WRITE_TIMEOUT_MS));
}

export async function removePadLine(api: ApiClient, lineId: string): Promise<void> {
  await withTimeout(api.delete<unknown>(`${PAD}/${encodeURIComponent(lineId)}`), WRITE_TIMEOUT_MS);
}
