import { cleanDisplayText, isApiError, READ_TIMEOUT_MS, WRITE_TIMEOUT_MS, withTimeout, type ApiClient } from '@kiosk/core';
import { kesOrDash, signedCents } from './owner-money';

/**
 * Drawouts waiting for the owner's OK: cash a cashier took out of the drawer above what they may take alone (a supplier
 * paid at the door, a float topped up elsewhere). Read from `GET /api/v1/drawouts/pending` and decided with
 * `POST /api/v1/drawouts/{id}/approve` or `/reject`, all three `shifts.drawouts.approve`.
 *
 * The cash has already left the drawer when the cashier records it: the drawer's expected cash is lowered at once.
 * Approving books it as spent; rejecting, or letting it run out (30 minutes), puts it back in the expected drawer cash,
 * and the cashier is expected to return it to the till.
 */

export type PendingDrawout = {
  id: string;
  shiftId: string | null;
  amountCents: number | null;
  /** What it was for, in words ("Supplier payment"), or null. */
  category: string | null;
  description: string | null;
  recipientName: string | null;
  askedBy: string;
  askedAt: number | null;
  /** When it stops waiting and is put back. Null when the server did not say. */
  expiresAt: number | null;
};

/** The longest reason the server keeps for a rejection. */
export const REJECT_REASON_MAX = 500;
/** What the phone tells the server about how the OK was given; it is kept in the shift's activity log. */
export const APPROVAL_METHOD = 'MOBILE_APP';

function text(value: unknown, max = 120): string | null {
  if (typeof value !== 'string') return null;
  const clean = cleanDisplayText(value).trim();
  return clean && clean !== '-' ? clean.slice(0, max) : null;
}

function moment(value: unknown): number | null {
  if (typeof value !== 'string') return null;
  const at = Date.parse(value);
  return Number.isFinite(at) ? at : null;
}

/** "SUPPLIER_PAYMENT" or "supplier_payment" → "Supplier payment". */
export function categoryWords(category: unknown): string | null {
  const said = text(category, 40);
  if (!said) return null;
  const words = said.replace(/_/g, ' ').toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** The pending list, oldest first so the one about to run out is on top. Null when the answer is not a list. */
export function readPendingDrawouts(raw: unknown): PendingDrawout[] | null {
  if (!Array.isArray(raw)) return null;
  const out: PendingDrawout[] = [];
  for (const row of raw) {
    if (!row || typeof row !== 'object') continue;
    const d = row as Record<string, unknown>;
    if (typeof d.id !== 'string' || !d.id.trim()) continue;
    // Only what is still waiting is listed here; anything already decided is not this screen's business.
    if (typeof d.status === 'string' && d.status.trim().toUpperCase() !== 'PENDING_APPROVAL') continue;
    out.push({
      id: d.id,
      shiftId: typeof d.shiftId === 'string' ? d.shiftId : null,
      amountCents: signedCents(d.amount),
      category: categoryWords(d.category),
      description: text(d.description, 200),
      recipientName: text(d.recipientName, 80),
      askedBy: text(d.initiatedByName, 60) ?? 'A cashier',
      askedAt: moment(d.createdAt),
      expiresAt: moment(d.expiresAt),
    });
  }
  return out.sort((a, b) => (a.expiresAt ?? a.askedAt ?? 0) - (b.expiresAt ?? b.askedAt ?? 0));
}

/** "12 min left", "under a minute left", "Run out", or null when the server gave no deadline. */
export function timeLeftWords(expiresAt: number | null, now: number): { words: string; urgent: boolean; over: boolean } | null {
  if (expiresAt === null) return null;
  const ms = expiresAt - now;
  if (ms <= 0) return { words: 'Run out: the cash goes back in the drawer', urgent: true, over: true };
  const minutes = Math.floor(ms / 60_000);
  if (minutes < 1) return { words: 'Under a minute left', urgent: true, over: false };
  return { words: `${minutes} min left`, urgent: minutes <= 5, over: false };
}

/** One line saying what the drawout is: "KES 1,500.00 · Supplier payment · to Mama Njeri". */
export function drawoutLine(d: Pick<PendingDrawout, 'amountCents' | 'category' | 'recipientName'>): string {
  return [kesOrDash(d.amountCents), d.category, d.recipientName ? `to ${d.recipientName}` : null].filter(Boolean).join(' · ');
}

/** A reason that can be sent, trimmed, or null with what is wrong with it. */
export function checkRejectReason(typed: string): { ok: true; reason: string } | { ok: false; words: string } {
  const reason = typed.trim();
  if (!reason) return { ok: false, words: 'Say why, so the cashier knows what to do with the cash.' };
  if (reason.length > REJECT_REASON_MAX) return { ok: false, words: `Keep it under ${REJECT_REASON_MAX} letters.` };
  return { ok: true, reason };
}

/**
 * What to say when an approve or reject did not go through, and whether the list on screen is now out of date. A
 * second tap, or another manager deciding first, is answered 409; one that ran out, 410. Both are safe: nothing was
 * done twice.
 */
export function describeDecisionFailure(error: unknown): { reload: boolean; words: string } {
  if (isApiError(error) && !error.foreign) {
    if (error.status === 409) return { reload: true, words: 'Someone has already decided this one. The list has been refreshed.' };
    if (error.status === 410) {
      return { reload: true, words: 'This one ran out before you decided. The cash counts as back in the drawer; the cashier should return it to the till.' };
    }
    if (error.status === 404) return { reload: true, words: 'This drawout is no longer there. The list has been refreshed.' };
    if (error.status === 403) return { reload: false, words: 'Your role is not allowed to approve drawouts.' };
    if (error.status >= 400 && error.status < 500) {
      const said = cleanDisplayText(error.hint || error.message, 120);
      if (said) return { reload: false, words: `The server said no: ${said}` };
    }
  }
  return { reload: true, words: 'Could not tell whether that went through. The list has been refreshed: look at it again before deciding.' };
}

// ─── Calls ──────────────────────────────────────────────────────────────────

const DRAWOUTS = '/api/v1/drawouts';

export async function fetchPendingDrawouts(api: ApiClient): Promise<PendingDrawout[] | null> {
  return readPendingDrawouts(await withTimeout(api.get<unknown>(`${DRAWOUTS}/pending`), READ_TIMEOUT_MS));
}

/** Approves a pending drawout. A repeat is refused with 409 rather than done twice. */
export async function approveDrawout(api: ApiClient, drawoutId: string): Promise<void> {
  await withTimeout(api.post<unknown>(`${DRAWOUTS}/${encodeURIComponent(drawoutId)}/approve`, { approvalMethod: APPROVAL_METHOD }), WRITE_TIMEOUT_MS);
}

/** Rejects a pending drawout with a reason the cashier will see. A repeat is refused with 409 rather than done twice. */
export async function rejectDrawout(api: ApiClient, drawoutId: string, reason: string): Promise<void> {
  await withTimeout(api.post<unknown>(`${DRAWOUTS}/${encodeURIComponent(drawoutId)}/reject`, { rejectionReason: reason }), WRITE_TIMEOUT_MS);
}
