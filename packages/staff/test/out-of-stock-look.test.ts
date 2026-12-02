import { test } from 'node:test';
import assert from 'node:assert/strict';
import { outOfStockLook } from '../src/lib/out-of-stock-look';

test('a product in stock is never dimmed or marked out', () => {
  for (const sellWhenOut of [true, false]) {
    for (const flip of [true, false]) {
      assert.deepEqual(outOfStockLook({ out: false, sellWhenOut, flip }), { dim: false, onFront: false });
    }
  }
});

test('a shop that does not sell from an empty shelf keeps the dimmed card with the words on its face', () => {
  assert.deepEqual(outOfStockLook({ out: true, sellWhenOut: false, flip: true }), { dim: true, onFront: true });
  assert.deepEqual(outOfStockLook({ out: true, sellWhenOut: false, flip: false }), { dim: true, onFront: true });
});

test('a shop that sells from an empty shelf shows a normal card and says it only on the back', () => {
  assert.deepEqual(outOfStockLook({ out: true, sellWhenOut: true, flip: true }), { dim: false, onFront: false });
});

test('a card that cannot turn keeps the words on its face, undimmed, so they are not lost', () => {
  assert.deepEqual(outOfStockLook({ out: true, sellWhenOut: true, flip: false }), { dim: false, onFront: true });
});
