import assert from 'node:assert/strict';
import test from 'node:test';
import { nairobiDay, owedBySupplier, readSupplies, readSupply, suppliedOn } from '../src/lib/supplies';

const row = (over: Record<string, unknown> = {}) => ({
  supplierInvoiceId: 'inv1',
  supplierId: 's1',
  supplierName: 'Brookside',
  createdAt: '2026-11-29T06:00:00Z',
  invoiceDate: '2026-11-29',
  lineCount: 4,
  grandTotal: 1200,
  amountPaid: '200.00',
  balanceOpen: 1000,
  paymentStatus: 'PARTIAL',
  ...over,
});

test('the day is the shop\'s own: a delivery entered after midnight in Nairobi is today\'s, though it is yesterday in UTC', () => {
  assert.equal(nairobiDay(Date.parse('2026-11-28T21:30:00Z')), '2026-11-29');
  assert.equal(nairobiDay(Date.parse('2026-11-28T20:59:59Z')), '2026-11-28');
  assert.equal(readSupply(row({ createdAt: '2026-11-28T22:10:00Z', invoiceDate: '2026-11-20' }))?.day, '2026-11-29');
  // With no usable time, the date on the supplier's invoice is all there is.
  assert.equal(readSupply(row({ createdAt: 'soon', invoiceDate: '2026-11-20' }))?.day, '2026-11-20');
  assert.equal(readSupply(row({ createdAt: null, invoiceDate: 'x' }))?.day, null);
});

test('a delivery is read with its money in cents, and a missing figure is unknown, never zero', () => {
  const supply = readSupply(row());
  assert.deepEqual(supply, {
    id: 'inv1',
    supplierId: 's1',
    supplierName: 'Brookside',
    day: '2026-11-29',
    lineCount: 4,
    totalCents: 120000,
    paidCents: 20000,
    owedCents: 100000,
    paid: 'part',
  });
  const bare = readSupply({ supplierInvoiceId: 'inv2' });
  assert.equal(bare?.owedCents, null);
  assert.equal(bare?.totalCents, null);
  assert.equal(bare?.supplierName, 'Unknown supplier');
  assert.equal(bare?.paid, 'unpaid');
  assert.equal(readSupply({ supplierId: 's1' }), null);
  assert.equal(readSupply(null), null);
});

test('an answer that is not a list is a failed read, and a full read says older ones may be missing', () => {
  assert.equal(readSupplies({ content: [] }), null);
  assert.equal(readSupplies(null), null);
  assert.deepEqual(readSupplies([]), { rows: [], cut: false });
  assert.equal(readSupplies([row(), 'junk'], 400)?.rows.length, 1);
  assert.equal(readSupplies([row(), row({ supplierInvoiceId: 'b' })], 2)?.cut, true);
});

test('supplied today adds up only that day, counts each supplier once and never lets an overpayment hide a debt', () => {
  const supplies = readSupplies([
    row(),
    row({ supplierInvoiceId: 'inv2', grandTotal: 500, amountPaid: 500, balanceOpen: 0, paymentStatus: 'PAID' }),
    row({ supplierInvoiceId: 'inv3', supplierId: 's2', supplierName: 'Kapa', grandTotal: 300, amountPaid: 350, balanceOpen: -50, paymentStatus: 'PAID' }),
    row({ supplierInvoiceId: 'old', createdAt: '2026-11-20T08:00:00Z', grandTotal: 9000, amountPaid: 0, balanceOpen: 9000, paymentStatus: 'UNPAID' }),
  ]);
  assert.ok(supplies);
  const today = suppliedOn(supplies, '2026-11-29');
  assert.equal(today.deliveries.length, 3);
  assert.equal(today.suppliers, 2);
  assert.equal(today.totalCents, 200000);
  assert.equal(today.paidCents, 105000);
  assert.equal(today.owedCents, 100000);
  const none = suppliedOn(supplies, '2026-12-01');
  assert.equal(none.deliveries.length, 0);
  assert.equal(none.totalCents, null);
});

test('what each supplier is owed sums their unpaid deliveries, largest first, and leaves out the paid up', () => {
  const supplies = readSupplies([
    row(),
    row({ supplierInvoiceId: 'old', createdAt: '2026-11-20T08:00:00Z', balanceOpen: 9000, paymentStatus: 'UNPAID' }),
    row({ supplierInvoiceId: 'k1', supplierId: 's2', supplierName: 'Kapa', balanceOpen: 20000, paymentStatus: 'UNPAID' }),
    row({ supplierInvoiceId: 'k2', supplierId: 's2', supplierName: 'Kapa', balanceOpen: -50, paymentStatus: 'PAID' }),
    row({ supplierInvoiceId: 'p1', supplierId: 's3', supplierName: 'Paid Up Ltd', balanceOpen: 0, paymentStatus: 'PAID' }),
    row({ supplierInvoiceId: 'u1', supplierId: 's4', supplierName: 'No Figure', balanceOpen: undefined }),
  ]);
  assert.ok(supplies);
  const owed = owedBySupplier(supplies);
  assert.deepEqual(owed.suppliers, [
    { supplierId: 's2', name: 'Kapa', owedCents: 2000000, bills: 1 },
    { supplierId: 's1', name: 'Brookside', owedCents: 1000000, bills: 2 },
  ]);
  assert.equal(owed.totalCents, 3000000);
  assert.deepEqual(owedBySupplier({ rows: [], cut: false }), { suppliers: [], totalCents: 0 });
});

test('the owed tile says the same total as the list, and "nothing to pay" when no supplier is owed', async () => {
  const { suppliersOwedView } = await import('../src/lib/today');
  assert.deepEqual(suppliersOwedView({ suppliers: [], totalCents: 0 }), { value: 'KES 0.00', note: 'Nothing to pay', tone: 'ok' });
  const one = [{ supplierId: 's1', name: 'Kapa', owedCents: 186000, bills: 1 }];
  assert.deepEqual(suppliersOwedView({ suppliers: one, totalCents: 186000 }), { value: 'KES 1,860.00', note: '1 supplier to pay', tone: 'warn' });
});

test('paying a supplier settles each chosen delivery for exactly what is owed on it, oldest first', async () => {
  const { supplierPayment, unpaidFor } = await import('../src/lib/supplies');
  const supplies = readSupplies([
    row({ supplierInvoiceId: 'new', balanceOpen: 1000 }),
    row({ supplierInvoiceId: 'paid', balanceOpen: 0, paymentStatus: 'PAID' }),
    row({ supplierInvoiceId: 'old', balanceOpen: '250.50', paymentStatus: 'UNPAID' }),
    row({ supplierInvoiceId: 'other', supplierId: 's2', balanceOpen: 999 }),
  ]);
  assert.ok(supplies);
  const unpaid = unpaidFor(supplies, 's1');
  assert.deepEqual(unpaid.map((r) => r.id), ['old', 'new']);
  const paidAt = new Date('2026-11-29T09:00:00Z');
  const plan = supplierPayment({ supplierId: 's1', unpaid, chosen: new Set(['old', 'new']), method: 'mpesa', reference: ' qk12ab ', notifySupplier: false, paidAt });
  assert.deepEqual(plan, {
    ok: true,
    totalCents: 125050,
    body: {
      supplierId: 's1',
      paidAt: '2026-11-29T09:00:00.000Z',
      paymentMethod: 'mpesa',
      paymentAmount: 1250.5,
      creditApplied: 0,
      reference: 'QK12AB',
      allocations: [
        { supplierInvoiceId: 'old', amount: 250.5 },
        { supplierInvoiceId: 'new', amount: 1000 },
      ],
      notifySupplier: false,
    },
  });
  const one = supplierPayment({ supplierId: 's1', unpaid, chosen: new Set(['old']), method: 'cash', reference: '', notifySupplier: true, paidAt });
  assert.ok(one.ok);
  assert.equal(one.totalCents, 25050);
  assert.equal('reference' in one.body, false);
  assert.equal(one.body.notifySupplier, true);
});

test('a payment is refused with nothing chosen, another supplier\'s delivery, or no supplier at all', async () => {
  const { supplierPayment, unpaidFor } = await import('../src/lib/supplies');
  const supplies = readSupplies([row(), row({ supplierInvoiceId: 'other', supplierId: 's2' }), row({ supplierInvoiceId: 'lost', supplierId: '' })]);
  assert.ok(supplies);
  const base = { method: 'cash' as const, reference: '', notifySupplier: false, paidAt: new Date(0) };
  assert.equal(supplierPayment({ ...base, supplierId: 's1', unpaid: unpaidFor(supplies, 's1'), chosen: new Set() }).ok, false);
  // A delivery of another supplier cannot ride along, even if it was somehow chosen.
  assert.equal(supplierPayment({ ...base, supplierId: 's1', unpaid: supplies.rows, chosen: new Set(['other']) }).ok, false);
  assert.equal(supplierPayment({ ...base, supplierId: 'unknown', unpaid: unpaidFor(supplies, 'unknown'), chosen: new Set(['lost']) }).ok, false);
  assert.equal(supplierPayment({ ...base, supplierId: 's1', unpaid: unpaidFor(supplies, 's1'), chosen: new Set(['inv1']), reference: 'x'.repeat(61) }).ok, false);
});
