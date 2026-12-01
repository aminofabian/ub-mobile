import assert from 'node:assert/strict';
import test from 'node:test';
import type { ApiClient } from '@kiosk/core';
import type { OwnerAccess } from '../src/lib/owner-access';
import {
  clockWords,
  fetchBranchShifts,
  lengthWords,
  openLine,
  readShiftDetail,
  readShiftList,
  shiftsOffered,
  splitShifts,
  takingsWords,
  varianceView,
  whenWords,
  type ShiftRow,
} from '../src/lib/shifts';

const NOTHING: OwnerAccess = { takings: false, orders: false, stock: false, editProducts: false, writeStock: false, credit: false, recordPayments: false, receive: false, supplies: false, paySuppliers: false, look: false, sell: false, invoices: false, shifts: false, approveDrawouts: false };

/** 30 Nov 2026, 08:00 in Nairobi. */
const MORNING = Date.parse('2026-11-30T05:00:00Z');

function row(overrides: Partial<ShiftRow> & { id: string }): ShiftRow {
  return {
    status: 'closed',
    cashierName: 'Wanjiku',
    tillLabel: 'Front till',
    openedAt: MORNING,
    closedAt: null,
    floatCents: 200_000,
    expectedCents: 500_000,
    countedCents: null,
    varianceCents: null,
    takenOutCents: null,
    takingsCents: null,
    saleCount: null,
    automatic: false,
    ...overrides,
  };
}

test('the Shifts screen is offered only with shifts.read, and never when the shop runs without shifts', () => {
  assert.equal(shiftsOffered({ ...NOTHING, shifts: true }, false), true);
  assert.equal(shiftsOffered({ ...NOTHING, shifts: true }, true), false);
  assert.equal(shiftsOffered({ ...NOTHING, takings: true }, false), false);
  assert.equal(shiftsOffered(NOTHING, true), false);
});

test('a page of shifts is read with amounts in cents and the till name', () => {
  const rows = readShiftList({
    shifts: [
      {
        id: 's-1',
        status: 'OPEN',
        cashierName: ' Wanjiku ',
        registerName: 'Front till',
        openedAt: '2026-11-30T05:00:00Z',
        closedAt: null,
        openingFloat: 2000,
        expectedCash: '5250.50',
        actualCountedCash: null,
        variance: null,
        cashTakenOut: 0,
        transactionCount: 12,
        totalSales: '4200.00',
        autoManaged: false,
      },
      { status: 'open' },
      'junk',
    ],
  });
  assert.deepEqual(rows, [
    {
      id: 's-1',
      status: 'open',
      cashierName: 'Wanjiku',
      tillLabel: 'Front till',
      openedAt: MORNING,
      closedAt: null,
      floatCents: 200_000,
      expectedCents: 525_050,
      countedCents: null,
      varianceCents: null,
      takenOutCents: 0,
      takingsCents: 420_000,
      saleCount: 12,
      automatic: false,
    },
  ]);
});

test('an answer that is not a page of shifts is a failed read, not an empty list', () => {
  assert.equal(readShiftList(null), null);
  assert.equal(readShiftList([]), null);
  assert.equal(readShiftList({ content: [] }), null);
  assert.deepEqual(readShiftList({ shifts: [] }), []);
});

test('the detail keeps the till name from the list and reads notes and drawouts', () => {
  const detail = readShiftDetail(
    {
      id: 's-2',
      status: 'closed',
      openedByName: 'Otieno',
      closedByName: 'Amina',
      openedAt: '2026-11-30T05:00:00Z',
      closedAt: '2026-11-30T15:00:00Z',
      openingFloat: 1000,
      expectedCash: 8000,
      actualCountedCash: 7800,
      variance: -200,
      varianceReason: 'Change given twice',
      blindClosing: true,
      cashTakenOut: 3000,
      expenses: [{ type: 'DRAWOUT', amount: 3000, description: 'Banked', authorisedByName: 'Amina', createdAt: '2026-11-30T12:00:00Z' }],
    },
    'Back till'
  );
  if (detail === null) throw new Error('the detail was not read');
  assert.equal(detail.cashierName, 'Otieno');
  assert.equal(detail.tillLabel, 'Back till');
  assert.equal(detail.varianceCents, -20_000);
  assert.equal(detail.countedCents, 780_000);
  assert.equal(detail.blindClosing, true);
  assert.equal(detail.varianceReason, 'Change given twice');
  assert.deepEqual(detail.money, [{ type: 'DRAWOUT', amountCents: 300_000, description: 'Banked', byName: 'Amina', at: Date.parse('2026-11-30T12:00:00Z') }]);
  assert.equal(readShiftDetail({ status: 'open' }), null);
});

test('open shifts are listed oldest first, and closed ones newest close first, without repeating an open one', () => {
  const open = [row({ id: 'b', status: 'open', openedAt: MORNING + 3_600_000 }), row({ id: 'a', status: 'open', openedAt: MORNING - 86_400_000 })];
  const recent = [
    row({ id: 'b', status: 'open' }),
    row({ id: 'c', status: 'closed', closedAt: MORNING - 1000 }),
    row({ id: 'd', status: 'reconciled', closedAt: MORNING }),
    row({ id: 'e', status: 'suspended' }),
  ];
  const split = splitShifts(open, recent);
  assert.deepEqual(split.open.map((s) => s.id), ['a', 'b']);
  assert.deepEqual(split.closed.map((s) => s.id), ['d', 'c']);
});

test('the closed list is capped', () => {
  const recent = Array.from({ length: 20 }, (_, i) => row({ id: `c${i}`, closedAt: MORNING + i }));
  assert.equal(splitShifts([], recent, 15).closed.length, 15);
  assert.equal(splitShifts([], recent, 15).closed[0]?.id, 'c19');
});

test('a variance says short or over in KES, and is loud from KES 500', () => {
  assert.deepEqual(varianceView(null), { label: 'Not counted', tone: 'quiet', spoken: 'not counted' });
  assert.equal(varianceView(0).label, 'Exact');
  assert.equal(varianceView(0).tone, 'ok');
  const short = varianceView(-20_000);
  assert.equal(short.tone, 'warn');
  assert.match(short.label, /^Short KES/);
  assert.match(short.label, /200/);
  assert.match(varianceView(5_000).label, /^Over KES/);
  assert.equal(varianceView(-50_000).tone, 'bad');
  assert.equal(varianceView(49_999).tone, 'warn');
});

test('times are in Nairobi whatever the phone says', () => {
  assert.equal(clockWords(MORNING), '8:00am');
  assert.equal(clockWords(Date.parse('2026-11-30T09:30:00Z')), '12:30pm');
  assert.equal(clockWords(Date.parse('2026-11-29T21:05:00Z')), '12:05am');
  // 22:30 UTC on the 29th is already the 30th in Nairobi.
  assert.equal(whenWords(Date.parse('2026-11-29T22:30:00Z'), MORNING), 'today 1:30am');
  assert.equal(whenWords(Date.parse('2026-11-29T15:00:00Z'), MORNING), 'yesterday 6:00pm');
  assert.equal(whenWords(Date.parse('2026-11-27T05:00:00Z'), MORNING), 'Fri 27 Nov 8:00am');
  assert.equal(whenWords(null, MORNING), '—');
});

test('how long a shift ran', () => {
  assert.equal(lengthWords(MORNING, MORNING + 45 * 60_000), '45 min');
  assert.equal(lengthWords(MORNING, MORNING + 3 * 3_600_000), '3 h');
  assert.equal(lengthWords(MORNING, MORNING + 200 * 60_000), '3 h 20 min');
  assert.equal(lengthWords(MORNING, MORNING + 28 * 3_600_000), '1 day 4 h');
  assert.equal(lengthWords(null, MORNING), null);
  assert.equal(lengthWords(MORNING, MORNING - 1), null);
});

test('an open shift says where and since when, and one open since yesterday morning looks left open', () => {
  const fresh = openLine(row({ id: 'a', status: 'open' }), MORNING + 2 * 3_600_000);
  assert.equal(fresh.line, 'Front till · since today 8:00am · open 2 h');
  assert.equal(fresh.leftOpen, false);
  const stale = openLine(row({ id: 'a', status: 'open', openedAt: MORNING - 24 * 3_600_000, tillLabel: null }), MORNING);
  assert.equal(stale.line, 'since yesterday 8:00am · open 1 day');
  assert.equal(stale.leftOpen, true);
});

test('the branch is asked for its open shifts and its newest shifts, and a bad answer to either is a failed read', async () => {
  const paths: string[] = [];
  const answer = (path: string) => (path.includes('status=open') ? { shifts: [{ id: 'o', status: 'open' }] } : { shifts: [{ id: 'c', status: 'closed' }] });
  const api = { get: async (path: string) => (paths.push(path), answer(path)) } as unknown as ApiClient;
  const read = await fetchBranchShifts(api, 'b 1');
  assert.deepEqual(read?.open.map((s) => s.id), ['o']);
  assert.deepEqual(read?.closed.map((s) => s.id), ['c']);
  assert.deepEqual(paths.sort(), ['/api/v1/shifts?branchId=b%201&size=30', '/api/v1/shifts?branchId=b%201&status=open&size=50']);

  const broken = { get: async (path: string) => (path.includes('status=open') ? { shifts: [] } : 'nope') } as unknown as ApiClient;
  assert.equal(await fetchBranchShifts(broken, 'b1'), null);
});

test('takings say the amount and how many sales, and nothing when the server did not say', () => {
  assert.match(takingsWords({ takingsCents: 420_000, saleCount: 12 }) ?? '', /^KES 4,200\.00 from 12 sales$/);
  assert.match(takingsWords({ takingsCents: 50_000, saleCount: 1 }) ?? '', /from 1 sale$/);
  assert.equal(takingsWords({ takingsCents: 0, saleCount: 0 }), 'No sales yet');
  assert.equal(takingsWords({ takingsCents: null, saleCount: null }), null);
  assert.equal(readShiftList({ shifts: [{ id: 'x', transactionCount: -1, totalSales: 'lots' }] })?.[0]?.saleCount, null);
  assert.equal(readShiftList({ shifts: [{ id: 'x', transactionCount: -1, totalSales: 'lots' }] })?.[0]?.takingsCents, null);
});
