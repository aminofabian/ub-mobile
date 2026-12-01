import assert from 'node:assert/strict';
import test from 'node:test';
import { ApiError, type ApiClient } from '@kiosk/core';
import {
  APPROVAL_METHOD,
  approveDrawout,
  categoryWords,
  checkRejectReason,
  describeDecisionFailure,
  drawoutLine,
  fetchPendingDrawouts,
  readPendingDrawouts,
  rejectDrawout,
  REJECT_REASON_MAX,
  timeLeftWords,
} from '../src/lib/drawouts';
import { moreSections, type OwnerAccess } from '../src/lib/owner-access';
import { tapTab } from '../src/lib/tap-route';
import { drawoutsView } from '../src/lib/today';

const NOW = Date.parse('2026-12-01T17:00:00Z');
const NOTHING: OwnerAccess = { takings: false, orders: false, stock: false, editProducts: false, writeStock: false, credit: false, recordPayments: false, receive: false, supplies: false, paySuppliers: false, look: false, sell: false, invoices: false, shifts: false, approveDrawouts: false };

const apiError = (status: number, message = 'nope') => new ApiError(message, { status });

test('the pending list keeps only what is waiting, soonest to run out first, with amounts in cents', () => {
  const list = readPendingDrawouts([
    { id: 'late', status: 'PENDING_APPROVAL', amount: '1500.00', category: 'SUPPLIER_PAYMENT', recipientName: 'Mama Njeri', initiatedByName: 'Wanjiku', createdAt: '2026-12-01T16:50:00Z', expiresAt: '2026-12-01T17:20:00Z' },
    { id: 'soon', status: 'PENDING_APPROVAL', amount: 200, category: null, recipientName: '-', initiatedByName: null, createdAt: '2026-12-01T16:35:00Z', expiresAt: '2026-12-01T17:05:00Z' },
    { id: 'done', status: 'APPROVED', amount: 50 },
    { status: 'PENDING_APPROVAL' },
    'junk',
  ]);
  assert.deepEqual(list?.map((d) => d.id), ['soon', 'late']);
  assert.equal(list?.[1]?.amountCents, 150_000);
  assert.equal(list?.[1]?.category, 'Supplier payment');
  assert.equal(list?.[1]?.recipientName, 'Mama Njeri');
  assert.equal(list?.[0]?.askedBy, 'A cashier');
  assert.equal(list?.[0]?.recipientName, null);
  assert.equal(readPendingDrawouts({ content: [] }), null);
  assert.deepEqual(readPendingDrawouts([]), []);
});

test('the time left counts down, warns near the end, and says when it has run out', () => {
  assert.deepEqual(timeLeftWords(NOW + 20 * 60_000, NOW), { words: '20 min left', urgent: false, over: false });
  assert.equal(timeLeftWords(NOW + 4 * 60_000, NOW)?.urgent, true);
  assert.equal(timeLeftWords(NOW + 30_000, NOW)?.words, 'Under a minute left');
  assert.equal(timeLeftWords(NOW - 1, NOW)?.over, true);
  assert.equal(timeLeftWords(null, NOW), null);
});

test('a drawout reads as amount, what for and to whom', () => {
  assert.match(drawoutLine({ amountCents: 150_000, category: 'Supplier payment', recipientName: 'Mama Njeri' }), /^KES 1,500\.00 · Supplier payment · to Mama Njeri$/);
  assert.match(drawoutLine({ amountCents: 20_000, category: null, recipientName: null }), /^KES 200\.00$/);
  assert.equal(categoryWords('float_top_up'), 'Float top up');
  assert.equal(categoryWords(''), null);
});

test('a rejection needs a reason the cashier can act on, and not a novel', () => {
  assert.deepEqual(checkRejectReason('  Not agreed  '), { ok: true, reason: 'Not agreed' });
  assert.equal(checkRejectReason('   ').ok, false);
  assert.equal(checkRejectReason('x'.repeat(REJECT_REASON_MAX + 1)).ok, false);
  assert.equal(checkRejectReason('x'.repeat(REJECT_REASON_MAX)).ok, true);
});

test('a decision that was already made, or ran out, is said plainly and the list is read again', () => {
  assert.equal(describeDecisionFailure(apiError(409)).reload, true);
  assert.match(describeDecisionFailure(apiError(409)).words, /already decided/);
  assert.match(describeDecisionFailure(apiError(410)).words, /ran out/);
  assert.equal(describeDecisionFailure(apiError(403)).reload, false);
  assert.equal(describeDecisionFailure(new TypeError('Network request failed')).reload, true);
  assert.match(describeDecisionFailure(new TypeError('x')).words, /Could not tell/);
});

test('approve and reject call the right paths with what the server asks for', async () => {
  const calls: { path: string; body: unknown }[] = [];
  const api = {
    get: async () => [],
    post: async (path: string, body: unknown) => {
      calls.push({ path, body });
      return {};
    },
  } as unknown as ApiClient;
  await approveDrawout(api, 'd 1');
  await rejectDrawout(api, 'd/2', 'Not agreed');
  assert.deepEqual(calls, [
    { path: '/api/v1/drawouts/d%201/approve', body: { approvalMethod: APPROVAL_METHOD } },
    { path: '/api/v1/drawouts/d%2F2/reject', body: { rejectionReason: 'Not agreed' } },
  ]);
  assert.deepEqual(await fetchPendingDrawouts(api), []);
});

test('Today counts what is waiting and says how long the most pressing one has', () => {
  assert.deepEqual(drawoutsView([], NOW), { value: '0', note: 'Nothing waiting for you', tone: 'quiet' });
  const two = drawoutsView([{ expiresAt: NOW + 25 * 60_000 }, { expiresAt: NOW + 8 * 60_000 }], NOW);
  assert.equal(two.value, '2');
  assert.equal(two.tone, 'ask');
  assert.equal(two.note, 'Waiting for your OK · 8 min left');
  assert.equal(drawoutsView([{ expiresAt: null }], NOW).note, 'Waiting for your OK');
});

test('only someone who may approve gets the drawouts screen, and the approval push opens it', () => {
  assert.deepEqual(moreSections(NOTHING), []);
  assert.deepEqual(moreSections({ ...NOTHING, approveDrawouts: true }), ['Drawouts']);
  assert.equal(tapTab({ kind: 'drawout.approval_requested' }), 'Drawouts');
  // A drawout already recorded has nothing to decide.
  assert.equal(tapTab({ kind: 'drawout.recorded' }), 'Today');
});
