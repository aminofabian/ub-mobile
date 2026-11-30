import assert from 'node:assert/strict';
import test from 'node:test';
import type { ApiClient } from '@kiosk/core';
import { findMovableShift, moveShiftHere } from '../src/lib/shift-move';

type Call = { method: string; path: string; body?: unknown; options?: unknown };

function fakeApi(answer: () => unknown) {
  const calls: Call[] = [];
  const api = {
    get: async (path: string) => {
      calls.push({ method: 'GET', path });
      const reply = answer();
      if (reply instanceof Error) throw reply;
      return reply;
    },
    post: async (path: string, body?: unknown, options?: unknown) => {
      calls.push({ method: 'POST', path, body, options });
      return {};
    },
  } as unknown as ApiClient;
  return { api, calls };
}

test("the owner's shift on another till is found for this branch, with the till's name", async () => {
  const { api, calls } = fakeApi(() => [{ id: 's-1', tillLabel: ' Front till ', openedAt: '2026-11-30T05:00:00Z' }]);
  assert.deepEqual(await findMovableShift(api, 'b 1'), {
    id: 's-1',
    tillLabel: 'Front till',
    openedAt: '2026-11-30T05:00:00Z',
  });
  assert.deepEqual(calls, [{ method: 'GET', path: '/api/v1/shifts/transferable?branchId=b%201' }]);
});

test('no shift, an odd answer, or a failed read all mean nothing to move', async () => {
  assert.equal(await findMovableShift(fakeApi(() => []).api, 'b-1'), null);
  assert.equal(await findMovableShift(fakeApi(() => ({})).api, 'b-1'), null);
  assert.equal(await findMovableShift(fakeApi(() => [{ tillLabel: 'x' }]).api, 'b-1'), null);
  assert.equal(await findMovableShift(fakeApi(() => new Error('down')).api, 'b-1'), null);
});

test('a till with no name is called another till', async () => {
  assert.equal((await findMovableShift(fakeApi(() => [{ id: 's-1', tillLabel: null }]).api, 'b-1'))?.tillLabel, 'another till');
});

test('the move is sent once per shift, safe to repeat', async () => {
  const { api, calls } = fakeApi(() => ({}));
  await moveShiftHere(api, 's 1');
  assert.deepEqual(calls, [
    { method: 'POST', path: '/api/v1/shifts/s%201/transfer', body: undefined, options: { idempotent: true } },
  ]);
});
