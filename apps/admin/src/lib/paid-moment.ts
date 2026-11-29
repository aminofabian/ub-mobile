/**
 * What the "sale taken" moment says first.
 *
 * For a second after a sale, one figure matters and which one depends on how it was paid. Cash with change to give:
 * the change, because that is what the person at the till does next. Anything else: the amount, as confirmation. On a
 * tab it is said as owed, not paid. This file only chooses the words; it has no screen in it, so it can be tested.
 */
export type PaidMethod = 'cash' | 'mpesa_manual' | 'customer_credit';

export type PaidMoment = {
  /** The small line above the figure. */
  label: string;
  /** The figure, in cents. */
  cents: number;
  /** The quiet line under it: how it was paid, and anything worth reading back. */
  detail: string;
  /** Whether the figure is something to hand over now (change), which is drawn in the accent colour. */
  handBack: boolean;
};

export function paidMoment(sale: { totalCents: number; method: PaidMethod; changeCents: number; code: string }, kes: (cents: number) => string): PaidMoment {
  if (sale.method === 'cash') {
    return sale.changeCents > 0
      ? { label: 'Change to give', cents: sale.changeCents, detail: `${kes(sale.totalCents + sale.changeCents)} in cash for a ${kes(sale.totalCents)} sale`, handBack: true }
      : { label: 'Paid in cash', cents: sale.totalCents, detail: 'Exact money, no change', handBack: false };
  }
  if (sale.method === 'customer_credit') {
    return { label: 'Put on the tab', cents: sale.totalCents, detail: 'Nothing was paid now', handBack: false };
  }
  return { label: 'Paid by M-Pesa', cents: sale.totalCents, detail: sale.code ? `Code ${sale.code}` : 'No code written down', handBack: false };
}
