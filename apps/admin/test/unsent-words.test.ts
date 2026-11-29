import { test } from 'node:test';
import assert from 'node:assert/strict';
import { unsentLine } from '../src/lib/unsent-words';

test('with nothing waiting, nothing is said', () => {
  assert.equal(unsentLine(null), null);
  assert.equal(unsentLine({ total: 0, needsAttention: 0 }), null);
  assert.equal(unsentLine({ total: Number.NaN, needsAttention: 2 }), null);
});

test('waiting sales are counted, and the owner is told the figures leave them out', () => {
  assert.deepEqual(unsentLine({ total: 1, needsAttention: 0 }), { tone: 'info', words: "1 sale is waiting to send. Today's figures do not count it yet.", action: 'Send from the till' });
  assert.equal(unsentLine({ total: 3, needsAttention: 0 })?.words, "3 sales are waiting to send. Today's figures do not count them yet.");
});

test('a sale that cannot go by itself is said louder', () => {
  const line = unsentLine({ total: 3, needsAttention: 1 });
  assert.equal(line?.tone, 'warn');
  assert.equal(line?.words, '3 sales are still on this phone, and 1 needs you to look.');
  assert.equal(unsentLine({ total: 2, needsAttention: 2 })?.words, '2 sales are still on this phone, and 2 need you to look.');
  // More stuck than there are sales is a miscount: it is capped, never repeated.
  assert.equal(unsentLine({ total: 1, needsAttention: 5 })?.words, '1 sale is still on this phone, and 1 needs you to look.');
});
