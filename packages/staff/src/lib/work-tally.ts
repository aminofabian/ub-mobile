import { readTenantValue, writeTenantValue } from '@kiosk/core';

/**
 * Today's tally at one desk on this phone: sales rung up at the till (or the owner's Sell screen), invoices sent
 * forward at the grocery counter. Kept on the phone for the shop, by desk, branch and the Nairobi calendar day, so it
 * works with no signal and with shifts switched off. It is a scoreboard for the person working, not a report: the
 * shift close and the reports stay the record. The web till and counter keep the same tally with the same rules.
 *
 * Each finished thing may earn one "moment" (a round count, money passing a round figure, the biggest or the quickest
 * of the day), which the phone shows for a few seconds. Each is counted once by its key (an idempotency key, an
 * invoice id), so a retry cannot count twice, and an undo takes it back out.
 */

export type WorkDesk = 'till' | 'clerk';

export type WorkTally = {
  day: string;
  count: number;
  /** Money, in cents. */
  amountCents: number;
  biggestCents: number;
  quickestMs: number | null;
  /** Remembered events: key, optional record id (a sale id for a void), amount. */
  events: { key: string; refId?: string | null; amountCents: number }[];
};

export type WorkMoment =
  | { kind: 'count'; count: number }
  | { kind: 'amount'; cents: number }
  | { kind: 'biggest'; cents: number }
  | { kind: 'quickest'; ms: number };

export type WorkTallyEvent = {
  desk: WorkDesk;
  tenantId: string;
  branchId: string;
  tally: WorkTally;
  /** Set for an event just recorded; absent for an undo or a refresh. */
  event?: {
    number: number;
    amountCents: number;
    durationMs: number | null;
    /** What it was: an invoice code. Shown, never stored. */
    label: string | null;
    moment: WorkMoment | null;
  };
};

/** Events remembered for de-duplication and undo; older ones only stay in the totals. */
const MAX_REMEMBERED = 300;
/** Biggest and quickest moments start once the day has this many events to compare. */
const MIN_EVENTS_FOR_RECORDS = 3;
/** Anything quicker than this was not really timed (a one-tap repeat sale); it never counts as a record. */
const MIN_TIMED_MS = 4000;
const COUNT_MILESTONES = [10, 25, 50, 75, 100];
const COUNT_MILESTONE_STEP_AFTER = 50;
/** KES 1,000, 2,000, 5,000 ... 5,000,000, in cents. */
const MONEY_MILESTONES_CENTS = [
  1_000, 2_000, 5_000, 10_000, 20_000, 50_000, 100_000, 200_000, 500_000, 1_000_000, 2_000_000, 5_000_000,
].map((kes) => kes * 100);

/** YYYY-MM-DD in Africa/Nairobi. Nairobi is UTC+3 all year, so this needs no time-zone data on the phone. */
export function nairobiDay(at: Date = new Date()): string {
  return new Date(at.getTime() + 3 * 3600_000).toISOString().slice(0, 10);
}

export function emptyTally(day: string): WorkTally {
  return { day, count: 0, amountCents: 0, biggestCents: 0, quickestMs: null, events: [] };
}

function countMilestoneHit(count: number): boolean {
  if (COUNT_MILESTONES.includes(count)) return true;
  const last = COUNT_MILESTONES[COUNT_MILESTONES.length - 1];
  return count > last && (count - last) % COUNT_MILESTONE_STEP_AFTER === 0;
}

function moneyMilestoneCrossed(before: number, after: number): number | null {
  let hit: number | null = null;
  for (const m of MONEY_MILESTONES_CENTS) {
    if (before < m && after >= m) hit = m;
  }
  return hit;
}

/** Which moment, if any, an event earns. One per event, in this order. */
export function momentFor(before: WorkTally, after: WorkTally, amountCents: number, durationMs: number | null): WorkMoment | null {
  if (countMilestoneHit(after.count)) return { kind: 'count', count: after.count };
  const passed = moneyMilestoneCrossed(before.amountCents, after.amountCents);
  if (passed != null) return { kind: 'amount', cents: passed };
  const enough = before.count >= MIN_EVENTS_FOR_RECORDS - 1;
  if (enough && before.biggestCents > 0 && amountCents > before.biggestCents) return { kind: 'biggest', cents: amountCents };
  if (enough && durationMs != null && durationMs >= MIN_TIMED_MS && before.quickestMs != null && durationMs < before.quickestMs) {
    return { kind: 'quickest', ms: durationMs };
  }
  return null;
}

/** A tally for today, read back from what was kept; anything from another day or unreadable starts at zero. */
export function tallyForToday(saved: unknown, now: Date = new Date()): WorkTally {
  const day = nairobiDay(now);
  if (!saved || typeof saved !== 'object') return emptyTally(day);
  const t = saved as Partial<WorkTally>;
  if (t.day !== day) return emptyTally(day);
  const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : 0);
  return {
    day,
    count: Math.trunc(n(t.count)),
    amountCents: Math.round(n(t.amountCents)),
    biggestCents: Math.round(n(t.biggestCents)),
    quickestMs: typeof t.quickestMs === 'number' && t.quickestMs > 0 ? t.quickestMs : null,
    events: Array.isArray(t.events)
      ? t.events
          .filter((e): e is WorkTally['events'][number] => Boolean(e) && typeof e.key === 'string')
          .slice(-MAX_REMEMBERED)
      : [],
  };
}

/** Adds one finished thing. Null when its key was already counted. Pure, for tests. */
export function addToTally(
  before: WorkTally,
  input: { key: string; refId?: string | null; amountCents?: number; durationMs?: number | null }
): { after: WorkTally; moment: WorkMoment | null; durationMs: number | null; amountCents: number } | null {
  if (!input.key || before.events.some((e) => e.key === input.key)) return null;
  const amountCents = Math.max(0, Math.round(Number(input.amountCents) || 0));
  const durationMs =
    input.durationMs != null && Number.isFinite(input.durationMs) && input.durationMs > 0 ? Math.round(input.durationMs) : null;
  const timed = durationMs != null && durationMs >= MIN_TIMED_MS ? durationMs : null;
  const after: WorkTally = {
    day: before.day,
    count: before.count + 1,
    amountCents: before.amountCents + amountCents,
    biggestCents: Math.max(before.biggestCents, amountCents),
    quickestMs: timed == null ? before.quickestMs : before.quickestMs == null ? timed : Math.min(before.quickestMs, timed),
    events: [...before.events, { key: input.key, refId: input.refId ?? null, amountCents }].slice(-MAX_REMEMBERED),
  };
  return { after, moment: momentFor(before, after, amountCents, durationMs), durationMs, amountCents };
}

/** Takes one back out by key or record id. Null when it is not in today's tally. Pure, for tests. */
export function removeFromTally(before: WorkTally, match: { key?: string | null; refId?: string | null }): WorkTally | null {
  const hit = before.events.find((e) => (match.key != null && e.key === match.key) || (match.refId != null && e.refId === match.refId));
  if (!hit) return null;
  const rest = before.events.filter((e) => e !== hit);
  return {
    ...before,
    count: Math.max(0, before.count - 1),
    amountCents: Math.max(0, before.amountCents - hit.amountCents),
    // The biggest is recomputed from what is remembered; the quickest stays (it still happened that fast).
    biggestCents: rest.reduce((m, e) => Math.max(m, e.amountCents), 0),
    events: rest,
  };
}

// ── Kept on the phone, one record per shop: { "till:<branch>": tally, "clerk:<branch>": tally } ──────────────────────

type Book = Record<string, unknown>;
const books = new Map<string, Promise<Book>>();
/** Writes for a shop go one after another, so a slow early write never lands after a later one. */
const writing = new Map<string, Promise<void>>();
const listeners = new Set<(event: WorkTallyEvent) => void>();

function slot(desk: WorkDesk, branchId: string): string {
  return `${desk}:${branchId}`;
}

function bookFor(tenantId: string): Promise<Book> {
  let book = books.get(tenantId);
  if (!book) {
    book = readTenantValue('workTally', tenantId)
      .then((raw) => {
        if (!raw) return {};
        try {
          const parsed: unknown = JSON.parse(raw);
          return parsed && typeof parsed === 'object' ? (parsed as Book) : {};
        } catch {
          return {};
        }
      })
      .catch(() => ({}));
    books.set(tenantId, book);
  }
  return book;
}

function keep(tenantId: string, book: Book): void {
  const before = writing.get(tenantId) ?? Promise.resolve();
  const next = before
    .then(() => writeTenantValue('workTally', JSON.stringify(book), tenantId))
    .then(
      () => undefined,
      () => undefined
    );
  writing.set(tenantId, next);
}

function emit(event: WorkTallyEvent): void {
  for (const listener of Array.from(listeners)) {
    try {
      listener(event);
    } catch {
      // A screen that fails to draw a note must not stop the next one, or the sale.
    }
  }
}

/** Hears every recorded event and undo, on any desk. Returns the way to stop. */
export function onWorkTally(listener: (event: WorkTallyEvent) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export async function readWorkTally(desk: WorkDesk, tenantId: string, branchId: string, now: Date = new Date()): Promise<WorkTally> {
  if (!tenantId || !branchId) return emptyTally(nairobiDay(now));
  const book = await bookFor(tenantId);
  return tallyForToday(book[slot(desk, branchId)], now);
}

/**
 * Counts a finished sale or invoice. Never throws and never waits on anything but the phone's own storage: it is
 * called after the work is done, and a scoreboard must not hold up the next customer.
 */
export async function recordWork(input: {
  desk: WorkDesk;
  tenantId: string;
  branchId: string;
  key: string;
  refId?: string | null;
  amountCents?: number;
  durationMs?: number | null;
  label?: string | null;
  now?: Date;
}): Promise<WorkTallyEvent | null> {
  try {
    const { desk, tenantId, branchId } = input;
    if (!tenantId || !branchId || !input.key) return null;
    const book = await bookFor(tenantId);
    const before = tallyForToday(book[slot(desk, branchId)], input.now);
    const added = addToTally(before, input);
    if (!added) return null;
    book[slot(desk, branchId)] = added.after;
    keep(tenantId, book);
    const event: WorkTallyEvent = {
      desk,
      tenantId,
      branchId,
      tally: added.after,
      event: {
        number: added.after.count,
        amountCents: added.amountCents,
        durationMs: added.durationMs,
        label: input.label?.trim() || null,
        moment: added.moment,
      },
    };
    emit(event);
    return event;
  } catch {
    return null;
  }
}

/** Takes a voided sale back off today's tally, when this phone counted it today. */
export async function unrecordWork(input: {
  desk: WorkDesk;
  tenantId: string;
  branchId: string;
  key?: string | null;
  refId?: string | null;
  now?: Date;
}): Promise<WorkTally | null> {
  try {
    const { desk, tenantId, branchId } = input;
    if (!tenantId || !branchId || (!input.key && !input.refId)) return null;
    const book = await bookFor(tenantId);
    const before = tallyForToday(book[slot(desk, branchId)], input.now);
    const after = removeFromTally(before, input);
    if (!after) return null;
    book[slot(desk, branchId)] = after;
    keep(tenantId, book);
    emit({ desk, tenantId, branchId, tally: after });
    return after;
  } catch {
    return null;
  }
}

/** "0:42", "1:05", "12:30". */
export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

/** "10th", "21st", "52nd", "113th". */
export function ordinal(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

/**
 * When each basket got its first product, per desk, for "served in 0:42". The screen that owns the basket marks it;
 * the code that finishes the sale takes it (and so clears it).
 */
const startedAt = new Map<string, number>();

export function markBasketStarted(desk: WorkDesk, basketId = 'main', at: number = Date.now()): void {
  const k = `${desk}:${basketId}`;
  if (!startedAt.has(k)) startedAt.set(k, at);
}

export function clearBasketStarted(desk: WorkDesk, basketId = 'main'): void {
  startedAt.delete(`${desk}:${basketId}`);
}

/** How long since the basket started, and forget it. Null when it was never marked. */
export function takeBasketDuration(desk: WorkDesk, basketId = 'main', now: number = Date.now()): number | null {
  const k = `${desk}:${basketId}`;
  const at = startedAt.get(k);
  startedAt.delete(k);
  return at == null ? null : Math.max(0, now - at);
}
