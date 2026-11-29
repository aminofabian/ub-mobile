import assert from 'node:assert/strict';
import test from 'node:test';
import { pendingInvoiceCount } from '../src/lib/pending-invoices';

const invoice = (id: string, status: string) => ({ id, status, grandTotal: '100.00', lineCount: 1 });

test('only invoices waiting for payment count, from either shape the server sends', () => {
  assert.equal(pendingInvoiceCount([invoice('a', 'PENDING_PAYMENT'), invoice('b', 'PAID'), invoice('c', 'pending_payment')]), 2);
  assert.equal(pendingInvoiceCount({ invoices: [invoice('a', 'EXPIRED'), invoice('b', 'CANCELLED')] }), 0);
  assert.equal(pendingInvoiceCount({ invoices: [invoice('a', 'PENDING_PAYMENT')] }), 1);
});

test('an answer that is not a list has no count, rather than a wrong zero', () => {
  for (const raw of [undefined, null, {}, 'x', 5, { invoices: 'nope' }]) assert.equal(pendingInvoiceCount(raw), null, String(raw));
});

test('rows the app cannot read are left out, not counted', () => {
  assert.equal(pendingInvoiceCount([{ id: '' }, { status: 'PENDING_PAYMENT' }, invoice('a', 'PENDING_PAYMENT')]), 1);
});
