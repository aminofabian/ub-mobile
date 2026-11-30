import type { ApiClient } from '@kiosk/core';

/** A shift of the owner's still open on another till: enough to ask whether to carry it on here. */
export type MovableShift = { id: string; tillLabel: string; openedAt: string | null };

/**
 * The owner's own shift still open on another till at this branch (a till that lost power or broke), or null. Read so
 * a sale from this phone can carry that drawer on instead of opening a second one. A failed or odd answer is null:
 * opening a shift stays possible either way.
 */
export async function findMovableShift(api: ApiClient, branchId: string): Promise<MovableShift | null> {
  let rows: unknown;
  try {
    rows = await api.get<unknown>(`/api/v1/shifts/transferable?branchId=${encodeURIComponent(branchId)}`);
  } catch {
    return null;
  }
  if (!Array.isArray(rows)) return null;
  for (const row of rows) {
    if (!row || typeof row !== 'object') continue;
    const { id, tillLabel, openedAt } = row as Record<string, unknown>;
    if (typeof id !== 'string' || !id.trim()) continue;
    return {
      id,
      tillLabel: typeof tillLabel === 'string' && tillLabel.trim() ? tillLabel.trim() : 'another till',
      openedAt: typeof openedAt === 'string' ? openedAt : null,
    };
  }
  return null;
}

/** Moves that shift onto this phone: same drawer, float and sales. Safe to send twice. */
export async function moveShiftHere(api: ApiClient, shiftId: string): Promise<void> {
  await api.post(`/api/v1/shifts/${encodeURIComponent(shiftId)}/transfer`, undefined, { idempotent: true });
}
