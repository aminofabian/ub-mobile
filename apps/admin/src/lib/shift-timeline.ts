import { cleanDisplayText } from '@kiosk/core';
import { categoryWords } from './drawouts';
import { kesOrDash, signedCents } from './owner-money';

/**
 * What happened during a shift, from the activity log the shift detail already carries (`auditLog` on
 * `GET /api/v1/shifts/{id}`): opened, float changed, moved to another till, handed over, drawouts asked for and decided,
 * closed. Read only. The server writes each entry's details as a small JSON object; some are built without escaping,
 * so a detail that does not parse is simply left out and the line still says what happened.
 */

export type ShiftEvent = {
  id: string;
  type: string;
  byName: string | null;
  at: number | null;
  meta: Record<string, unknown> | null;
};

export type TimelineTone = 'ok' | 'warn' | 'bad' | 'quiet';

export type TimelineLine = {
  id: string;
  at: number | null;
  title: string;
  /** The line under the title: amounts, reasons, who did it. */
  detail: string | null;
  tone: TimelineTone;
  /** A handover links the two shifts it joins: the one before or after this one. */
  link: { shiftId: string; label: string } | null;
};

function text(value: unknown, max = 160): string | null {
  if (typeof value !== 'string') return null;
  const clean = cleanDisplayText(value).trim();
  return clean && clean !== '-' && clean !== 'null' ? clean.slice(0, max) : null;
}

function parseMeta(raw: unknown): Record<string, unknown> | null {
  if (typeof raw !== 'string' || !raw.trim().startsWith('{')) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** The detail's `auditLog`, oldest first. Anything that is not an entry is skipped; an absent log is an empty one. */
export function readShiftEvents(raw: unknown): ShiftEvent[] {
  if (!Array.isArray(raw)) return [];
  const out: ShiftEvent[] = [];
  for (const row of raw) {
    if (!row || typeof row !== 'object') continue;
    const e = row as Record<string, unknown>;
    const type = typeof e.eventType === 'string' ? e.eventType.trim().toUpperCase() : '';
    if (!type) continue;
    const at = typeof e.createdAt === 'string' ? Date.parse(e.createdAt) : NaN;
    out.push({
      id: typeof e.id === 'string' && e.id ? e.id : `${type}-${out.length}`,
      type,
      byName: text(e.performedByName, 60),
      at: Number.isFinite(at) ? at : null,
      meta: parseMeta(e.metadata),
    });
  }
  return out.sort((a, b) => (a.at ?? 0) - (b.at ?? 0));
}

function money(meta: Record<string, unknown> | null, key: string): string | null {
  if (!meta) return null;
  const cents = signedCents(meta[key]);
  return cents === null ? null : kesOrDash(cents);
}

function join(...parts: (string | null | undefined)[]): string | null {
  const kept = parts.filter((part): part is string => typeof part === 'string' && part.length > 0);
  return kept.length ? kept.join(' · ') : null;
}

function by(event: ShiftEvent): string | null {
  return event.byName ? `by ${event.byName}` : null;
}

/** "SHIFT_NOTE_ADDED" → "Shift note added", for an entry this app has no words for. */
function plainWords(type: string): string {
  const words = type.replace(/_/g, ' ').toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** One entry as a line. `shiftId` is the shift being looked at, so a handover can say which way it went. */
export function timelineLine(event: ShiftEvent, shiftId: string): TimelineLine {
  const m = event.meta;
  const base = { id: event.id, at: event.at, link: null };
  switch (event.type) {
    case 'SHIFT_OPENED':
      return { ...base, title: 'Opened', detail: join(money(m, 'openingCash') ? `float ${money(m, 'openingCash')}` : null, by(event)), tone: 'quiet' };
    case 'SHIFT_OPENING_UPDATED':
      return {
        ...base,
        title: 'Float changed',
        detail: join(money(m, 'oldOpening') && money(m, 'newOpening') ? `${money(m, 'oldOpening')} → ${money(m, 'newOpening')}` : null, text(m?.reason), by(event)),
        tone: 'warn',
      };
    case 'SHIFT_TRANSFERRED': {
      const bills = typeof m?.billsMoved === 'number' && m.billsMoved > 0 ? `${m.billsMoved} open ${m.billsMoved === 1 ? 'bill' : 'bills'} moved with it` : null;
      return { ...base, title: 'Moved to another till', detail: join(bills, by(event)), tone: 'quiet' };
    }
    case 'SHIFT_HANDED_OVER': {
      const from = typeof m?.fromShiftId === 'string' ? m.fromShiftId : null;
      const to = typeof m?.toShiftId === 'string' ? m.toShiftId : null;
      const counted = money(m, 'counted');
      const outgoing = from === shiftId;
      const other = outgoing ? to : from;
      return {
        ...base,
        title: outgoing ? 'Handed over to the next cashier' : 'Taken over from the last cashier',
        detail: join(counted ? `counted ${counted} on taking over` : null, by(event)),
        tone: 'quiet',
        link: other && other !== shiftId ? { shiftId: other, label: outgoing ? 'Open the next shift' : 'Open the shift before' } : null,
      };
    }
    case 'DRAWOUT_INITIATED': {
      const waiting = typeof m?.status === 'string' && m.status.toUpperCase() === 'PENDING_APPROVAL';
      return {
        ...base,
        title: waiting ? 'Drawout asked for' : 'Drawout',
        detail: join(money(m, 'amount'), categoryWords(m?.category), text(m?.recipient) ? `to ${text(m?.recipient)}` : null, by(event)),
        tone: waiting ? 'warn' : 'quiet',
      };
    }
    case 'DRAWOUT_APPROVED':
      return { ...base, title: 'Drawout approved', detail: join(money(m, 'amount'), by(event)), tone: 'ok' };
    case 'DRAWOUT_REJECTED':
      return { ...base, title: 'Drawout rejected', detail: join(money(m, 'amount'), text(m?.rejectionReason), by(event)), tone: 'bad' };
    case 'DRAWOUT_VOIDED':
      return { ...base, title: 'Drawout voided', detail: join(money(m, 'amountReversed'), text(m?.voidReason), by(event)), tone: 'bad' };
    case 'DRAWOUT_EXPIRED':
      return { ...base, title: 'Drawout ran out before anyone decided', detail: join(money(m, 'originalAmount'), 'cash back in the drawer'), tone: 'warn' };
    case 'SHIFT_SUSPENDED':
      return { ...base, title: 'Paused', detail: by(event), tone: 'quiet' };
    case 'SHIFT_RESUMED':
      return { ...base, title: 'Resumed', detail: by(event), tone: 'quiet' };
    case 'PAID_IN':
      return { ...base, title: 'Cash paid in', detail: join(money(m, 'amount'), by(event)), tone: 'quiet' };
    case 'PAID_OUT':
      return { ...base, title: 'Cash paid out', detail: join(money(m, 'amount'), by(event)), tone: 'quiet' };
    case 'CASH_DROP':
      return { ...base, title: 'Cash dropped to the safe', detail: join(money(m, 'amount'), by(event)), tone: 'quiet' };
    case 'SHIFT_CLOSED': {
      const variance = m ? signedCents(m.variance) : null;
      const off = variance === null ? null : variance === 0 ? 'exact' : `${variance < 0 ? 'short' : 'over'} ${kesOrDash(Math.abs(variance))}`;
      return {
        ...base,
        title: m?.autoManaged === true ? 'Closed when shifts were switched on' : 'Closed',
        detail: join(money(m, 'counted') ? `counted ${money(m, 'counted')}` : null, off, by(event)),
        tone: variance === null || variance === 0 ? 'quiet' : 'warn',
      };
    }
    case 'VARIANCE_APPROVED':
      return { ...base, title: 'Variance accepted', detail: by(event), tone: 'ok' };
    case 'RECONCILIATION_COMPLETE':
      return { ...base, title: 'Reconciled', detail: by(event), tone: 'ok' };
    default:
      return { ...base, title: plainWords(event.type), detail: by(event), tone: 'quiet' };
  }
}

/** The whole log as lines, oldest first. */
export function shiftTimeline(events: readonly ShiftEvent[], shiftId: string): TimelineLine[] {
  return events.map((event) => timelineLine(event, shiftId));
}
