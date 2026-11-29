import { cleanDisplayText } from '@kiosk/core';
import { signedCents } from './owner-money';

/**
 * What suppliers brought and what they are owed, read from the shop's posted supplier invoices
 * (`GET /api/v1/purchasing/supplies`, newest first). One read answers both questions on Today: what came in today, and
 * what is still unpaid to each supplier across everything that was ever delivered.
 */

export type SupplyPaid = 'paid' | 'part' | 'unpaid';

export type Supply = {
  id: string;
  supplierId: string;
  supplierName: string;
  /** The day it was received, in the shop's time (`YYYY-MM-DD`). Null when the server gave no usable time. */
  day: string | null;
  lineCount: number | null;
  totalCents: number | null;
  paidCents: number | null;
  /** What is still to pay on it. Null is "not known", never zero. */
  owedCents: number | null;
  paid: SupplyPaid;
};

const DAY = /^\d{4}-\d{2}-\d{2}$/;
/** Kenya keeps one clock all year: three hours ahead of UTC. */
const NAIROBI_OFFSET_MS = 3 * 60 * 60 * 1000;

/** The calendar day in Nairobi of a moment, as `YYYY-MM-DD`. */
export function nairobiDay(at: number | Date): string {
  const ms = typeof at === 'number' ? at : at.getTime();
  return new Date(ms + NAIROBI_OFFSET_MS).toISOString().slice(0, 10);
}

/**
 * The day a delivery counts for: when it was put into the system, in the shop's own time. A delivery entered at 1am
 * Nairobi time is today's, though it is still yesterday in UTC. The date written on the supplier's own invoice is the
 * fallback only, because that can be any day the supplier chose.
 */
function dayOf(row: Record<string, unknown>): string | null {
  if (typeof row.createdAt === 'string') {
    const at = Date.parse(row.createdAt);
    if (Number.isFinite(at)) return nairobiDay(at);
  }
  return typeof row.invoiceDate === 'string' && DAY.test(row.invoiceDate) ? row.invoiceDate : null;
}

function paidOf(row: Record<string, unknown>, owedCents: number | null): SupplyPaid {
  const said = typeof row.paymentStatus === 'string' ? row.paymentStatus.trim().toUpperCase() : '';
  if (said === 'PAID') return 'paid';
  if (said === 'PARTIAL') return 'part';
  if (said === 'UNPAID') return 'unpaid';
  return owedCents !== null && owedCents <= 0 ? 'paid' : 'unpaid';
}

export function readSupply(raw: unknown): Supply | null {
  if (!raw || typeof raw !== 'object') return null;
  const row = raw as Record<string, unknown>;
  const id = typeof row.supplierInvoiceId === 'string' ? row.supplierInvoiceId.trim() : '';
  if (!id) return null;
  const supplierId = typeof row.supplierId === 'string' ? row.supplierId.trim() : '';
  const owedCents = signedCents(row.balanceOpen);
  return {
    id,
    // Deliveries with no supplier on them are kept, grouped together, rather than dropped from what is owed.
    supplierId: supplierId || 'unknown',
    supplierName: cleanDisplayText(row.supplierName, 80) || 'Unknown supplier',
    day: dayOf(row),
    lineCount: typeof row.lineCount === 'number' && Number.isInteger(row.lineCount) && row.lineCount >= 0 ? row.lineCount : null,
    totalCents: signedCents(row.grandTotal),
    paidCents: signedCents(row.amountPaid),
    owedCents,
    paid: paidOf(row, owedCents),
  };
}

/** The most deliveries one read asks for. A shop with more has older ones left out, and the screen says so. */
export const SUPPLIES_LIMIT = 400;

export type Supplies = { rows: Supply[]; /** The read was full, so older deliveries may be missing from what is owed. */ cut: boolean };

/** The list. Null when the answer is not a list at all: a failed read, never "no deliveries". */
export function readSupplies(raw: unknown, limit = SUPPLIES_LIMIT): Supplies | null {
  if (!Array.isArray(raw)) return null;
  const rows: Supply[] = [];
  for (const entry of raw) {
    const supply = readSupply(entry);
    if (supply) rows.push(supply);
  }
  return { rows, cut: raw.length >= limit };
}

function sum(values: readonly (number | null)[]): number | null {
  let total: number | null = null;
  for (const value of values) if (value !== null) total = (total ?? 0) + value;
  return total;
}

export type SuppliedToday = {
  deliveries: Supply[];
  suppliers: number;
  totalCents: number | null;
  paidCents: number | null;
  owedCents: number | null;
};

/** What came in on one day (`YYYY-MM-DD`, the shop's own day), newest first as the server sent it. */
export function suppliedOn(supplies: Supplies, day: string): SuppliedToday {
  const deliveries = supplies.rows.filter((row) => row.day === day);
  return {
    deliveries,
    suppliers: new Set(deliveries.map((row) => row.supplierId)).size,
    totalCents: sum(deliveries.map((row) => row.totalCents)),
    paidCents: sum(deliveries.map((row) => row.paidCents)),
    owedCents: sum(deliveries.map((row) => (row.owedCents !== null && row.owedCents > 0 ? row.owedCents : 0))),
  };
}

export type SupplierOwed = { supplierId: string; name: string; owedCents: number; bills: number };

/**
 * What each supplier is still owed, across every delivery read, the largest debt first. A supplier who is paid up is
 * left out. A delivery that was overpaid does not reduce what is owed on another: each unpaid bill is its own debt.
 */
export function owedBySupplier(supplies: Supplies): { suppliers: SupplierOwed[]; totalCents: number } {
  const bySupplier = new Map<string, SupplierOwed>();
  for (const row of supplies.rows) {
    if (row.owedCents === null || row.owedCents <= 0) continue;
    const held = bySupplier.get(row.supplierId);
    if (held) {
      held.owedCents += row.owedCents;
      held.bills += 1;
    } else {
      bySupplier.set(row.supplierId, { supplierId: row.supplierId, name: row.supplierName, owedCents: row.owedCents, bills: 1 });
    }
  }
  const suppliers = [...bySupplier.values()].sort((a, b) => b.owedCents - a.owedCents || a.name.localeCompare(b.name));
  return { suppliers, totalCents: suppliers.reduce((total, s) => total + s.owedCents, 0) };
}

// ── paying a supplier ───────────────────────────────────────────────────────

export type PayMethod = 'cash' | 'mpesa' | 'bank';

export const PAY_METHODS: readonly { key: PayMethod; label: string }[] = [
  { key: 'cash', label: 'Cash' },
  { key: 'mpesa', label: 'M-Pesa' },
  { key: 'bank', label: 'Bank' },
];

/** One supplier's deliveries that still have something to pay, the oldest first: the order debts are usually cleared in. */
export function unpaidFor(supplies: Supplies, supplierId: string): Supply[] {
  return supplies.rows.filter((row) => row.supplierId === supplierId && row.owedCents !== null && row.owedCents > 0).reverse();
}

export type SupplierPaymentBody = {
  supplierId: string;
  paidAt: string;
  paymentMethod: PayMethod;
  paymentAmount: number;
  creditApplied: 0;
  reference?: string;
  allocations: { supplierInvoiceId: string; amount: number }[];
  notifySupplier: boolean;
};

export type PaymentPlan = { ok: true; body: SupplierPaymentBody; totalCents: number } | { ok: false; words: string };

/**
 * The record of a payment that settles the chosen deliveries in full. This writes down a payment the owner has made;
 * it sends no money. Each chosen delivery is paid exactly what is still owed on it, so the amount is never typed and
 * cannot be mistyped, and the server refuses it if a delivery was paid in the meantime.
 */
export function supplierPayment(input: {
  supplierId: string;
  unpaid: readonly Supply[];
  chosen: ReadonlySet<string>;
  method: PayMethod;
  reference: string;
  notifySupplier: boolean;
  paidAt: Date;
}): PaymentPlan {
  if (!input.supplierId || input.supplierId === 'unknown') {
    return { ok: false, words: 'These deliveries have no supplier on them. Put a supplier on them on the web first.' };
  }
  const picked = input.unpaid.filter((row) => input.chosen.has(row.id) && row.supplierId === input.supplierId && row.owedCents !== null && row.owedCents > 0);
  if (picked.length === 0) return { ok: false, words: 'Choose at least one delivery to mark as paid.' };
  const totalCents = picked.reduce((total, row) => total + (row.owedCents ?? 0), 0);
  const reference = input.reference.trim();
  if (reference.length > 60) return { ok: false, words: 'That reference is too long.' };
  if (!Number.isSafeInteger(totalCents) || totalCents <= 0) return { ok: false, words: 'The amount could not be worked out. Pull down to refresh.' };
  return {
    ok: true,
    totalCents,
    body: {
      supplierId: input.supplierId,
      paidAt: input.paidAt.toISOString(),
      paymentMethod: input.method,
      paymentAmount: totalCents / 100,
      creditApplied: 0,
      ...(reference ? { reference: reference.toUpperCase() } : {}),
      allocations: picked.map((row) => ({ supplierInvoiceId: row.id, amount: (row.owedCents ?? 0) / 100 })),
      notifySupplier: input.notifySupplier,
    },
  };
}
