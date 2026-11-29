import { test } from 'node:test';
import assert from 'node:assert/strict';
import { paidMoment } from '../src/lib/paid-moment';

const kes = (cents: number) => `KES ${cents / 100}`;

test('cash with change leads with the change, because that is what happens next', () => {
  assert.deepEqual(paidMoment({ totalCents: 45500, method: 'cash', changeCents: 4500, code: '' }, kes), {
    label: 'Change to give',
    cents: 4500,
    detail: 'KES 500 in cash for a KES 455 sale',
    handBack: true,
  });
});

test('exact cash confirms the amount and says there is no change', () => {
  const moment = paidMoment({ totalCents: 20000, method: 'cash', changeCents: 0, code: '' }, kes);
  assert.equal(moment.label, 'Paid in cash');
  assert.equal(moment.cents, 20000);
  assert.equal(moment.handBack, false);
  assert.match(moment.detail, /no change/);
});

test('M-Pesa reads the code back, and says so when none was written', () => {
  assert.equal(paidMoment({ totalCents: 20000, method: 'mpesa_manual', changeCents: 0, code: 'QK12ABC' }, kes).detail, 'Code QK12ABC');
  assert.equal(paidMoment({ totalCents: 20000, method: 'mpesa_manual', changeCents: 0, code: '' }, kes).detail, 'No code written down');
});

test('a sale on a tab is never called paid', () => {
  const moment = paidMoment({ totalCents: 40000, method: 'customer_credit', changeCents: 0, code: '' }, kes);
  assert.equal(moment.label, 'Put on the tab');
  assert.doesNotMatch(`${moment.label} ${moment.detail}`, /\bpaid by\b|\bPaid in\b/);
});
