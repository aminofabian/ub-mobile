import { test } from 'node:test';
import assert from 'node:assert/strict';
import { outFace, stockTap } from '../src/lib/stock-tap';

test('a product on the shelf is added on the first tap', () => {
  assert.equal(stockTap({ out: false, armed: false, allowOutOfStock: false }), 'add');
  assert.equal(stockTap({ out: false, armed: false, allowOutOfStock: true }), 'add');
});

test('an empty shelf asks first when the shop has not allowed overselling', () => {
  assert.equal(stockTap({ out: true, armed: false, allowOutOfStock: false }), 'arm');
  // already asked: the second tap sells it
  assert.equal(stockTap({ out: true, armed: true, allowOutOfStock: false }), 'add');
});

test('an empty shelf is one tap when the shop allows selling it', () => {
  assert.equal(stockTap({ out: true, armed: false, allowOutOfStock: true }), 'add');
  assert.equal(stockTap({ out: true, armed: true, allowOutOfStock: true }), 'add');
});

test('a product on the shelf is never dimmed or marked out', () => {
  for (const allowOutOfStock of [true, false]) {
    for (const flip of [true, false]) {
      assert.deepEqual(outFace({ out: false, armed: false, allowOutOfStock, flip }), { dim: false, mark: false });
    }
  }
});

test('an empty shelf the shop will not sell from is dimmed and marked on its face until it is armed', () => {
  assert.deepEqual(outFace({ out: true, armed: false, allowOutOfStock: false, flip: true }), { dim: true, mark: true });
  assert.deepEqual(outFace({ out: true, armed: true, allowOutOfStock: false, flip: true }), { dim: false, mark: true });
});

test('an empty shelf the shop sells from looks normal, and says so only on the back', () => {
  assert.deepEqual(outFace({ out: true, armed: false, allowOutOfStock: true, flip: true }), { dim: false, mark: false });
});

test('a tile that does not turn keeps the out mark on its face, undimmed', () => {
  assert.deepEqual(outFace({ out: true, armed: false, allowOutOfStock: true, flip: false }), { dim: false, mark: true });
});
