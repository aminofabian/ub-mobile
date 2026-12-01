import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  addToTally,
  emptyTally,
  formatDuration,
  nairobiDay,
  ordinal,
  removeFromTally,
  tallyForToday,
  takeBasketDuration,
  markBasketStarted,
  type WorkTally,
} from '../src/lib/work-tally';

// 10:00 in Nairobi on 1 Dec 2026.
const MORNING = new Date('2026-12-01T07:00:00Z');
const DAY = nairobiDay(MORNING);

function run(events: Array<{ key: string; cents?: number; ms?: number | null; refId?: string }>, start: WorkTally = emptyTally(DAY)) {
  let t = start;
  const moments = [];
  for (const e of events) {
    const r = addToTally(t, { key: e.key, amountCents: e.cents ?? 0, durationMs: e.ms ?? null, refId: e.refId });
    assert.ok(r, `counted ${e.key}`);
    t = r.after;
    moments.push(r.moment);
  }
  return { tally: t, moments };
}

test('counts events and money for the day, once per key', () => {
  const { tally } = run([{ key: 'a', cents: 12_000 }, { key: 'b', cents: 8_050 }]);
  assert.equal(tally.count, 2);
  assert.equal(tally.amountCents, 20_050);
  assert.equal(addToTally(tally, { key: 'a', amountCents: 12_000 }), null);
});

test('a new Nairobi day starts at zero; unreadable data starts at zero', () => {
  const { tally } = run([{ key: 'a', cents: 100 }]);
  // 21:30 UTC on 1 Dec is 00:30 on 2 Dec in Nairobi.
  const nextDay = new Date('2026-12-01T21:30:00Z');
  assert.equal(nairobiDay(nextDay), '2026-12-02');
  assert.equal(tallyForToday(tally, nextDay).count, 0);
  assert.equal(tallyForToday(tally, MORNING).count, 1);
  assert.equal(tallyForToday('nonsense', MORNING).count, 0);
  assert.equal(tallyForToday({ day: DAY, count: -3, events: 'x' }, MORNING).count, 0);
});

test('round counts are moments', () => {
  const events = Array.from({ length: 10 }, (_, i) => ({ key: `k${i + 1}` }));
  const { moments } = run(events);
  assert.deepEqual(moments[9], { kind: 'count', count: 10 });
  assert.equal(moments[8], null);
});

test('money passing a round figure is a moment, the biggest one passed', () => {
  const { moments } = run([{ key: 'a', cents: 90_000 }, { key: 'b', cents: 450_000 }]);
  assert.deepEqual(moments[1], { kind: 'amount', cents: 500_000 });
});

test('the biggest only once there is something to beat', () => {
  const { moments } = run([{ key: 'a', cents: 50 }, { key: 'b', cents: 60 }, { key: 'c', cents: 70 }, { key: 'd', cents: 20 }]);
  assert.deepEqual(moments, [null, null, { kind: 'biggest', cents: 70 }, null]);
});

test('the quickest ignores untimed and implausibly short ones', () => {
  const { moments, tally } = run([
    { key: 'a', ms: 60_000 },
    { key: 'b', ms: 50_000 },
    { key: 'c', ms: 1_000 },
    { key: 'd', ms: 30_000 },
  ]);
  assert.equal(moments[2], null);
  assert.deepEqual(moments[3], { kind: 'quickest', ms: 30_000 });
  assert.equal(tally.quickestMs, 30_000);
});

test('a void takes a sale back out by record id, an undo by key', () => {
  const { tally } = run([{ key: 'a', cents: 10_000, refId: 'sale-1' }, { key: 'b', cents: 25_000, refId: 'sale-2' }]);
  const voided = removeFromTally(tally, { refId: 'sale-2' });
  assert.ok(voided);
  assert.equal(voided.count, 1);
  assert.equal(voided.amountCents, 10_000);
  assert.equal(voided.biggestCents, 10_000);
  assert.equal(removeFromTally(tally, { refId: 'nope' }), null);
  assert.equal(removeFromTally(tally, { key: 'a' })?.count, 1);
});

test('basket timing is taken once', () => {
  markBasketStarted('till', 'main', 1_000);
  markBasketStarted('till', 'main', 5_000);
  assert.equal(takeBasketDuration('till', 'main', 43_000), 42_000);
  assert.equal(takeBasketDuration('till', 'main', 50_000), null);
});

test('formats durations and ordinals', () => {
  assert.equal(formatDuration(42_000), '0:42');
  assert.equal(formatDuration(65_400), '1:05');
  assert.equal(ordinal(1), '1st');
  assert.equal(ordinal(12), '12th');
  assert.equal(ordinal(22), '22nd');
  assert.equal(ordinal(113), '113th');
});
