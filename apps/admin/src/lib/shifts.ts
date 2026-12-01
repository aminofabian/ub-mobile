import { cleanDisplayText, READ_TIMEOUT_MS, withTimeout, type ApiClient } from '@kiosk/core';
import type { OwnerAccess } from './owner-access';
import { kesOrDash, signedCents } from './owner-money';
import { readShiftEvents, type ShiftEvent } from './shift-timeline';

/**
 * The branch's shifts as the owner looks at them from the phone: who has a till open now, and how the last shifts
 * counted out. Read from `GET /api/v1/shifts` and `GET /api/v1/shifts/{id}` (both `shifts.read`). Looking only:
 * opening, closing and counting a drawer are done at the till.
 *
 * The server keeps the drawer's expected cash up to date with every cash sale, refund and drawout, so it is the live
 * figure for an open shift. Takings are every sale rung up in the shift, by any payment method, less refunds on them
 * (`totalSales`, `transactionCount`). The detail's `salesSummary` is still always empty, so it is not read.
 */

export type ShiftStatus = 'open' | 'closed' | 'reconciled' | 'suspended' | 'other';

export type ShiftRow = {
  id: string;
  status: ShiftStatus;
  cashierName: string;
  /** The till's name as the server gives it; null when the shift is not tied to a named till. */
  tillLabel: string | null;
  openedAt: number | null;
  closedAt: number | null;
  floatCents: number | null;
  /** What should be in the drawer: the float, plus cash taken, less refunds and drawouts. Live while open. */
  expectedCents: number | null;
  countedCents: number | null;
  /** Counted less expected: below zero is short, above is over. Null until the drawer is counted. */
  varianceCents: number | null;
  /** Cash moved out of the drawer during the shift (drawouts), when the server says. */
  takenOutCents: number | null;
  /** What the shift's sales came to, any payment method, less refunds; tips left out. Null when the server did not say. */
  takingsCents: number | null;
  /** How many sales were rung up in the shift. Null when the server did not say. */
  saleCount: number | null;
  /** A shift the system kept for a till while the shop ran without shifts. */
  automatic: boolean;
};

export type ShiftMoney = { type: string; amountCents: number | null; description: string | null; byName: string | null; at: number | null };

export type ShiftDetail = ShiftRow & {
  closedByName: string | null;
  openingNotes: string | null;
  closingNotes: string | null;
  varianceReason: string | null;
  /** The cashier counted without seeing the expected figure. */
  blindClosing: boolean;
  /** Paid in, paid out and safe drops written against the shift, newest first. */
  money: ShiftMoney[];
  /** What happened during the shift, oldest first: see `shift-timeline.ts`. */
  events: ShiftEvent[];
};

/** How many open shifts one read asks for. A branch with more open at once is not a shop this phone screen is for. */
export const OPEN_SHIFTS_SIZE = 50;
/** How many of the branch's newest shifts are read for the closed list. */
export const RECENT_SHIFTS_SIZE = 30;
/** How many closed shifts the screen lists. */
export const CLOSED_SHOWN = 15;
/** At or above this many shillings off, a variance is called loudly, as the web's shifts page does. */
export const VARIANCE_LOUD_CENTS = 500_00;

// ─── Who may see it ─────────────────────────────────────────────────────────

/**
 * Whether the Shifts screen, and the ways to it, are offered. A shop that runs without shifts has no shifts to show
 * (the server keeps a hidden one per till, which means nothing to the owner), and a role without `shifts.read` would
 * only be refused.
 */
export function shiftsOffered(access: OwnerAccess, shiftsDisabled: boolean): boolean {
  return access.shifts && !shiftsDisabled;
}

// ─── Reading the server's answer ───────────────────────────────────────────

function text(value: unknown, max = 80): string | null {
  if (typeof value !== 'string') return null;
  const clean = cleanDisplayText(value).trim();
  return clean ? clean.slice(0, max) : null;
}

function moment(value: unknown): number | null {
  if (typeof value !== 'string') return null;
  const at = Date.parse(value);
  return Number.isFinite(at) ? at : null;
}

function statusOf(value: unknown): ShiftStatus {
  const said = typeof value === 'string' ? value.trim().toLowerCase() : '';
  return said === 'open' || said === 'closed' || said === 'reconciled' || said === 'suspended' ? said : 'other';
}

function rowOf(raw: Record<string, unknown>, nameKey: 'cashierName' | 'openedByName'): ShiftRow | null {
  const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id : null;
  if (id === null) return null;
  return {
    id,
    status: statusOf(raw.status),
    cashierName: text(raw[nameKey]) ?? 'Someone',
    tillLabel: text(raw.registerName) ?? text(raw.tillLabel),
    openedAt: moment(raw.openedAt),
    closedAt: moment(raw.closedAt),
    floatCents: signedCents(raw.openingFloat),
    expectedCents: signedCents(raw.expectedCash),
    countedCents: signedCents(raw.actualCountedCash),
    varianceCents: signedCents(raw.variance),
    takenOutCents: signedCents(raw.cashTakenOut),
    takingsCents: signedCents(raw.totalSales),
    saleCount: typeof raw.transactionCount === 'number' && Number.isInteger(raw.transactionCount) && raw.transactionCount >= 0 ? raw.transactionCount : null,
    automatic: raw.autoManaged === true,
  };
}

/** A page of `GET /api/v1/shifts`. Null when the answer is not a page of shifts, so a failed read never reads as "none". */
export function readShiftList(raw: unknown): ShiftRow[] | null {
  if (!raw || typeof raw !== 'object') return null;
  const rows = (raw as { shifts?: unknown }).shifts;
  if (!Array.isArray(rows)) return null;
  const out: ShiftRow[] = [];
  for (const row of rows) {
    if (!row || typeof row !== 'object') continue;
    const shift = rowOf(row as Record<string, unknown>, 'cashierName');
    if (shift) out.push(shift);
  }
  return out;
}

/** `GET /api/v1/shifts/{id}`. The till's name is not in it, so the caller passes the one the list gave. */
export function readShiftDetail(raw: unknown, tillLabel: string | null = null): ShiftDetail | null {
  if (!raw || typeof raw !== 'object') return null;
  const body = raw as Record<string, unknown>;
  const row = rowOf(body, 'openedByName');
  if (row === null) return null;
  const money: ShiftMoney[] = [];
  if (Array.isArray(body.expenses)) {
    for (const entry of body.expenses) {
      if (!entry || typeof entry !== 'object') continue;
      const e = entry as Record<string, unknown>;
      money.push({
        type: text(e.type, 32) ?? 'entry',
        amountCents: signedCents(e.amount),
        description: text(e.description, 160),
        byName: text(e.authorisedByName),
        at: moment(e.createdAt),
      });
    }
  }
  return {
    ...row,
    // The detail names the till only through the list; the list's `registerName` is not in this answer.
    tillLabel: row.tillLabel ?? tillLabel,
    closedByName: text(body.closedByName),
    openingNotes: text(body.openingNotes, 400),
    closingNotes: text(body.closingNotes, 400),
    varianceReason: text(body.varianceReason, 400),
    blindClosing: body.blindClosing === true,
    money,
    events: readShiftEvents(body.auditLog),
  };
}

// ─── Putting the screen together ───────────────────────────────────────────

/**
 * The open shifts, oldest first (the one open longest is the one to ask about), and the closed ones, newest close first.
 * The open list is its own read, so a shift left open for days is never pushed out by newer ones; the closed list is
 * the closed and reconciled shifts among the newest read. A shift in both reads is shown once, as the open read says.
 */
export function splitShifts(open: readonly ShiftRow[], recent: readonly ShiftRow[], limit = CLOSED_SHOWN): { open: ShiftRow[]; closed: ShiftRow[] } {
  const openNow = open.filter((s) => s.status === 'open');
  const openIds = new Set(openNow.map((s) => s.id));
  const closed = recent
    .filter((s) => !openIds.has(s.id) && (s.status === 'closed' || s.status === 'reconciled'))
    .sort((a, b) => (b.closedAt ?? b.openedAt ?? 0) - (a.closedAt ?? a.openedAt ?? 0))
    .slice(0, limit);
  return { open: [...openNow].sort((a, b) => (a.openedAt ?? 0) - (b.openedAt ?? 0)), closed };
}

export type VarianceTone = 'ok' | 'warn' | 'bad' | 'quiet';
export type VarianceView = { label: string; tone: VarianceTone; spoken: string };

/** How a counted drawer came out against what was expected: exact, short or over, and how loudly to say it. */
export function varianceView(varianceCents: number | null): VarianceView {
  if (varianceCents === null) return { label: 'Not counted', tone: 'quiet', spoken: 'not counted' };
  if (varianceCents === 0) return { label: 'Exact', tone: 'ok', spoken: 'counted exactly' };
  const off = Math.abs(varianceCents);
  const tone: VarianceTone = off >= VARIANCE_LOUD_CENTS ? 'bad' : 'warn';
  const amount = kesOrDash(off);
  return varianceCents < 0
    ? { label: `Short ${amount}`, tone, spoken: `short by ${amount}` }
    : { label: `Over ${amount}`, tone, spoken: `over by ${amount}` };
}

/** "KES 4,200.00 from 12 sales", "No sales yet", or null when the server gave no takings (an older server). */
export function takingsWords(shift: Pick<ShiftRow, 'takingsCents' | 'saleCount'>): string | null {
  if (shift.takingsCents === null) return null;
  if (shift.saleCount === 0) return 'No sales yet';
  const amount = kesOrDash(shift.takingsCents);
  return shift.saleCount === null ? amount : `${amount} from ${shift.saleCount} ${shift.saleCount === 1 ? 'sale' : 'sales'}`;
}

export const STATUS_WORDS: Record<ShiftStatus, string> = {
  open: 'Open',
  closed: 'Closed',
  reconciled: 'Reconciled',
  suspended: 'Paused',
  other: 'Unknown',
};

// ─── Time, in the shop's own clock ─────────────────────────────────────────

/** Kenya keeps one clock all year: three hours ahead of UTC. */
const NAIROBI_OFFSET_MS = 3 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "8:05am", "12:30pm", in Nairobi time whatever the phone's own zone. */
export function clockWords(at: number): string {
  const local = new Date(at + NAIROBI_OFFSET_MS);
  const h = local.getUTCHours();
  const m = String(local.getUTCMinutes()).padStart(2, '0');
  return `${h % 12 === 0 ? 12 : h % 12}:${m}${h < 12 ? 'am' : 'pm'}`;
}

function nairobiDayNumber(at: number): number {
  return Math.floor((at + NAIROBI_OFFSET_MS) / DAY_MS);
}

/** "today 8:05am", "yesterday 6:40pm", "Mon 30 Nov 8:05am". Null time is a dash. */
export function whenWords(at: number | null, now: number): string {
  if (at === null) return '—';
  const days = nairobiDayNumber(now) - nairobiDayNumber(at);
  if (days === 0) return `today ${clockWords(at)}`;
  if (days === 1) return `yesterday ${clockWords(at)}`;
  const local = new Date(at + NAIROBI_OFFSET_MS);
  return `${WEEKDAYS[local.getUTCDay()]} ${local.getUTCDate()} ${MONTHS[local.getUTCMonth()]} ${clockWords(at)}`;
}

/** How long a shift has been open, or ran: "45 min", "3 h 20 min", "2 days 4 h". Null when either end is not known. */
export function lengthWords(from: number | null, to: number | null): string | null {
  if (from === null || to === null || to < from) return null;
  const minutes = Math.floor((to - from) / 60_000);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return minutes % 60 === 0 ? `${hours} h` : `${hours} h ${minutes % 60} min`;
  const days = Math.floor(hours / 24);
  return `${days} ${days === 1 ? 'day' : 'days'}${hours % 24 ? ` ${hours % 24} h` : ''}`;
}

/** A shift open this long is said to have been left open: nobody works a till for longer than a day. */
export const LEFT_OPEN_MS = 18 * 60 * 60 * 1000;

/** The line under an open shift: where and since when, and a warning when it looks forgotten. */
export function openLine(shift: ShiftRow, now: number): { line: string; leftOpen: boolean } {
  const since = shift.openedAt === null ? null : `since ${whenWords(shift.openedAt, now)}`;
  const length = lengthWords(shift.openedAt, now);
  const leftOpen = shift.openedAt !== null && now - shift.openedAt >= LEFT_OPEN_MS;
  const line = [shift.tillLabel, since, length ? `open ${length}` : null].filter((part): part is string => part !== null).join(' · ');
  return { line: line || 'Open', leftOpen };
}

// ─── Calls ──────────────────────────────────────────────────────────────────

const SHIFTS = '/api/v1/shifts';

function read(api: ApiClient, path: string): Promise<unknown> {
  return withTimeout(api.get<unknown>(path), READ_TIMEOUT_MS);
}

/** The branch's open shifts and its newest shifts, read together. Null when either answer is not a list of shifts. */
export async function fetchBranchShifts(api: ApiClient, branchId: string): Promise<{ open: ShiftRow[]; closed: ShiftRow[] } | null> {
  const branch = encodeURIComponent(branchId);
  const [open, recent] = await Promise.all([
    read(api, `${SHIFTS}?branchId=${branch}&status=open&size=${OPEN_SHIFTS_SIZE}`).then(readShiftList),
    read(api, `${SHIFTS}?branchId=${branch}&size=${RECENT_SHIFTS_SIZE}`).then(readShiftList),
  ]);
  if (open === null || recent === null) return null;
  return splitShifts(open, recent);
}

/** One shift in full. */
export async function fetchShift(api: ApiClient, shiftId: string, tillLabel: string | null): Promise<ShiftDetail | null> {
  return readShiftDetail(await read(api, `${SHIFTS}/${encodeURIComponent(shiftId)}`), tillLabel);
}
