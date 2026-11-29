import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sellableFirst } from '../src/lib/sellable-first';

const item = (id: string, onHandUnits: number | null, extra: { active?: boolean; sellable?: boolean } = {}) => ({ id, onHandUnits, ...extra });
const ids = (items: { id: string }[]) => items.map((row) => row.id).join(' ');

test('what can be sold now comes first, and each group keeps its ranking', () => {
  const ranked = [item('out1', 0), item('ok1', 5), item('minus', -4), item('ok2', 1), item('out2', 0)];
  assert.equal(ids(sellableFirst(ranked)), 'ok1 ok2 out1 minus out2');
});

test('a product whose count the server did not give is treated as sellable', () => {
  assert.equal(ids(sellableFirst([item('out', 0), item('unknown', null)])), 'unknown out');
});

test('a product that is switched off or not for sale goes behind, whatever its count', () => {
  assert.equal(ids(sellableFirst([item('off', 9, { active: false }), item('held', 9, { sellable: false }), item('ok', 1)])), 'ok off held');
});

test('the list given is not changed, and nothing is dropped', () => {
  const ranked = [item('a', 0), item('b', 2)];
  const out = sellableFirst(ranked);
  assert.equal(ids(ranked), 'a b');
  assert.equal(out.length, 2);
  assert.deepEqual(sellableFirst([]), []);
});
