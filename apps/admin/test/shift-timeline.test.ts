import assert from 'node:assert/strict';
import test from 'node:test';
import { readShiftDetail } from '../src/lib/shifts';
import { readShiftEvents, shiftTimeline, timelineLine, type ShiftEvent } from '../src/lib/shift-timeline';

function event(type: string, meta: Record<string, unknown> | null, byName: string | null = 'Wanjiku', at = '2026-12-01T05:00:00Z'): ShiftEvent {
  return { id: `${type}-1`, type, byName, at: Date.parse(at), meta };
}

test('the activity log is read oldest first, and a detail that is not JSON is left out, not fatal', () => {
  const events = readShiftEvents([
    { id: 'b', eventType: 'shift_closed', performedByName: 'Otieno', metadata: '{"counted":"900","variance":"-100"}', createdAt: '2026-12-01T15:00:00Z' },
    { id: 'a', eventType: 'SHIFT_OPENED', performedByName: 'Wanjiku', metadata: '{"openingCash":"1000.00"}', createdAt: '2026-12-01T05:00:00Z' },
    { id: 'c', eventType: 'DRAWOUT_INITIATED', metadata: '{"recipient":"Mama "Njeri""}', createdAt: '2026-12-01T09:00:00Z' },
    { eventType: '' },
    'junk',
  ]);
  assert.deepEqual(events.map((e) => e.type), ['SHIFT_OPENED', 'DRAWOUT_INITIATED', 'SHIFT_CLOSED']);
  assert.equal(events[1]?.meta, null);
  assert.deepEqual(readShiftEvents(undefined), []);
});

test('opening, float changes and closing read in plain words with their amounts', () => {
  assert.deepEqual(
    { title: timelineLine(event('SHIFT_OPENED', { openingCash: '1000.00' }), 's').title, detail: timelineLine(event('SHIFT_OPENED', { openingCash: '1000.00' }), 's').detail },
    { title: 'Opened', detail: 'float KES 1,000.00 · by Wanjiku' }
  );
  const changed = timelineLine(event('SHIFT_OPENING_UPDATED', { oldOpening: '1000', newOpening: '1500', reason: 'Miscounted' }), 's');
  assert.equal(changed.detail, 'KES 1,000.00 → KES 1,500.00 · Miscounted · by Wanjiku');
  assert.equal(changed.tone, 'warn');
  const short = timelineLine(event('SHIFT_CLOSED', { counted: '900', variance: '-100' }), 's');
  assert.equal(short.detail, 'counted KES 900.00 · short KES 100.00 · by Wanjiku');
  assert.equal(short.tone, 'warn');
  assert.equal(timelineLine(event('SHIFT_CLOSED', { counted: '1000', variance: '0' }), 's').tone, 'quiet');
  assert.equal(timelineLine(event('SHIFT_CLOSED', { autoManaged: true, variance: '0' }), 's').title, 'Closed when shifts were switched on');
});

test('a move to another till says so, with the open bills that went with it', () => {
  const moved = timelineLine(event('SHIFT_TRANSFERRED', { fromTill: 'a', toTill: 'b', billsMoved: 2 }), 's');
  assert.equal(moved.title, 'Moved to another till');
  assert.equal(moved.detail, '2 open bills moved with it · by Wanjiku');
  assert.equal(timelineLine(event('SHIFT_TRANSFERRED', { billsMoved: 0 }, null), 's').detail, null);
});

test('a handover says which way it went and links to the shift on the other side', () => {
  const meta = { fromShiftId: 'old', toShiftId: 'new', counted: '5200.00' };
  const out = timelineLine(event('SHIFT_HANDED_OVER', meta, 'Otieno'), 'old');
  assert.equal(out.title, 'Handed over to the next cashier');
  assert.equal(out.detail, 'counted KES 5,200.00 on taking over · by Otieno');
  assert.deepEqual(out.link, { shiftId: 'new', label: 'Open the next shift' });
  const into = timelineLine(event('SHIFT_HANDED_OVER', meta, 'Otieno'), 'new');
  assert.equal(into.title, 'Taken over from the last cashier');
  assert.deepEqual(into.link, { shiftId: 'old', label: 'Open the shift before' });
  assert.equal(timelineLine(event('SHIFT_HANDED_OVER', null), 'old').link, null);
});

test('drawouts are followed from the ask to the decision', () => {
  const asked = timelineLine(event('DRAWOUT_INITIATED', { category: 'SUPPLIER_PAYMENT', amount: '1500', recipient: 'Mama Njeri', status: 'PENDING_APPROVAL' }), 's');
  assert.equal(asked.title, 'Drawout asked for');
  assert.equal(asked.detail, 'KES 1,500.00 · Supplier payment · to Mama Njeri · by Wanjiku');
  assert.equal(asked.tone, 'warn');
  assert.equal(timelineLine(event('DRAWOUT_INITIATED', { amount: '100', status: 'APPROVED' }), 's').title, 'Drawout');
  assert.equal(timelineLine(event('DRAWOUT_APPROVED', { amount: '1500' }, 'Owner'), 's').tone, 'ok');
  const rejected = timelineLine(event('DRAWOUT_REJECTED', { amount: '1500', rejectionReason: 'Not agreed' }, 'Owner'), 's');
  assert.equal(rejected.detail, 'KES 1,500.00 · Not agreed · by Owner');
  assert.equal(rejected.tone, 'bad');
  assert.equal(timelineLine(event('DRAWOUT_EXPIRED', { originalAmount: '1500' }), 's').detail, 'KES 1,500.00 · cash back in the drawer');
});

test('an entry this app has no words for still shows, in plain words', () => {
  assert.equal(timelineLine(event('NOTE_ADDED', null), 's').title, 'Note added');
});

test('the shift detail carries its timeline', () => {
  const detail = readShiftDetail({
    id: 's-1',
    status: 'open',
    openedByName: 'Wanjiku',
    auditLog: [{ id: 'a', eventType: 'SHIFT_OPENED', performedByName: 'Wanjiku', metadata: '{"openingCash":"1000"}', createdAt: '2026-12-01T05:00:00Z' }],
  });
  if (detail === null) throw new Error('the detail was not read');
  assert.deepEqual(shiftTimeline(detail.events, detail.id).map((line) => line.title), ['Opened']);
});
