import assert from 'node:assert/strict';
import test from 'node:test';
import {
  EMPTY_PAD_DRAFT,
  mayRemovePadLine,
  padAccess,
  padAge,
  padAtTill,
  padLineBody,
  padQuantity,
  readPad,
  readPadLine,
  splitPad,
  type PadLine,
} from '../src/lib/order-pad';

const row = (over: Record<string, unknown> = {}) => ({
  id: 'p1',
  itemId: 'i1',
  itemName: 'Milk 500ml',
  quantity: '24.0000',
  note: 'shelf is empty',
  ordered: false,
  createdById: 'u1',
  createdByName: 'Wanjiru',
  createdAt: '2026-11-29T06:00:00Z',
  ...over,
});

test('a line is read with its quantity as said, and a missing quantity is unknown, never zero', () => {
  const line = readPadLine(row());
  assert.ok(line);
  assert.equal(line.name, 'Milk 500ml');
  assert.equal(line.quantityMilli, 24000);
  assert.equal(padQuantity(line.quantityMilli), '24');
  assert.equal(padQuantity(readPadLine(row({ quantity: 1.5 }))?.quantityMilli ?? null), '1.5');
  for (const quantity of [null, undefined, '', 0, '0', -3, 'lots']) {
    assert.equal(readPadLine(row({ quantity }))?.quantityMilli, null, String(quantity));
  }
  assert.equal(padQuantity(null), null);
});

test('a typed line has no product, and something that is not a line is left out', () => {
  assert.equal(readPadLine(row({ itemId: null }))?.itemId, null);
  assert.equal(readPadLine(row({ itemName: '   ' })), null);
  assert.equal(readPadLine({ itemName: 'No id' }), null);
  assert.equal(readPadLine(null), null);
});

test('an answer that is not a list is a failed read, not an empty pad', () => {
  assert.equal(readPad({ content: [] }), null);
  assert.equal(readPad(null), null);
  assert.deepEqual(readPad([]), []);
  assert.equal(readPad([row(), 'junk', { id: 'x' }])?.length, 1);
});

test('the pad splits into what is still to order and what was ordered, newest first', () => {
  const lines = readPad([
    row({ id: 'old', createdAt: '2026-11-28T06:00:00Z' }),
    row({ id: 'new', createdAt: '2026-11-29T09:00:00Z' }),
    row({ id: 'done', ordered: true, orderedByName: 'Fabian' }),
  ]);
  assert.ok(lines);
  const { open, ordered } = splitPad(lines);
  assert.deepEqual(open.map((l) => l.id), ['new', 'old']);
  assert.deepEqual(ordered.map((l) => l.id), ['done']);
});

test('how long ago a line was added is said shortly', () => {
  const now = Date.parse('2026-11-29T12:00:00Z');
  assert.equal(padAge(now - 20_000, now), 'just now');
  assert.equal(padAge(now - 5 * 60_000, now), '5 min ago');
  assert.equal(padAge(now - 3 * 3_600_000, now), '3 h ago');
  assert.equal(padAge(now - 2 * 86_400_000, now), '2 d ago');
  assert.equal(padAge(null, now), '');
});

test('access follows the three pad permissions, and a missing list is none', () => {
  assert.deepEqual(padAccess(['order_pad.read', 'order_pad.write']), { read: true, write: true, manage: false });
  assert.deepEqual(padAccess(['order_pad.manage']), { read: false, write: false, manage: true });
  assert.deepEqual(padAccess(['order_pad', 'ORDER_PAD.READ', 'purchasing.path_a.write']), { read: false, write: false, manage: false });
  assert.deepEqual(padAccess(undefined), { read: false, write: false, manage: false });
});

test('the pad is offered at the till unless the shop switched it off there or the person may not see it', () => {
  const cashier = ['sales.sell', 'order_pad.read', 'order_pad.write'];
  assert.equal(padAtTill(cashier, {}), true);
  assert.equal(padAtTill(cashier, null), true);
  assert.equal(padAtTill(cashier, { 'pos.cashier_order_pad': true }), true);
  assert.equal(padAtTill(cashier, { 'pos.cashier_order_pad': false }), false);
  assert.equal(padAtTill(['sales.sell'], {}), false);
});

test('a person takes back only their own line while it is open, and a manager removes any', () => {
  const mine = readPadLine(row()) as PadLine;
  const theirs = readPadLine(row({ createdById: 'u2' })) as PadLine;
  const done = readPadLine(row({ ordered: true })) as PadLine;
  const cashier = padAccess(['order_pad.read', 'order_pad.write']);
  const manager = padAccess(['order_pad.read', 'order_pad.write', 'order_pad.manage']);
  const reader = padAccess(['order_pad.read']);
  assert.equal(mayRemovePadLine(mine, 'u1', cashier), true);
  assert.equal(mayRemovePadLine(theirs, 'u1', cashier), false);
  assert.equal(mayRemovePadLine(done, 'u1', cashier), false);
  assert.equal(mayRemovePadLine(mine, 'u1', reader), false);
  assert.equal(mayRemovePadLine(theirs, 'u1', manager), true);
  assert.equal(mayRemovePadLine(done, 'u9', manager), true);
});

test('a line to add needs a product or a typed name, and sends a quantity and note only when given', () => {
  assert.equal(padLineBody(EMPTY_PAD_DRAFT).ok, false);
  assert.equal(padLineBody({ ...EMPTY_PAD_DRAFT, typed: '   ' }).ok, false);
  assert.deepEqual(padLineBody({ ...EMPTY_PAD_DRAFT, typed: '  Brown sugar 1kg ' }), { ok: true, body: { itemName: 'Brown sugar 1kg' } });
  assert.deepEqual(padLineBody({ item: { id: 'i1', name: 'Milk 500ml' }, typed: 'mil', quantity: ' 24 ', note: ' shelf is empty ' }), {
    ok: true,
    body: { itemId: 'i1', itemName: 'Milk 500ml', quantity: 24, note: 'shelf is empty' },
  });
  assert.deepEqual(padLineBody({ ...EMPTY_PAD_DRAFT, typed: 'Rice', quantity: '1.5' }), { ok: true, body: { itemName: 'Rice', quantity: 1.5 } });
});

test('a quantity that is zero, negative, worded or written with a comma is refused', () => {
  for (const quantity of ['0', '-2', 'two', '1,5', '1.2345', '12345678']) {
    assert.equal(padLineBody({ ...EMPTY_PAD_DRAFT, typed: 'Rice', quantity }).ok, false, quantity);
  }
});
