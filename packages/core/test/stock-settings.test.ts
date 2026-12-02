import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  fetchAllowNegativeStock,
  maySellOutOfStock,
  readAllowNegativeStock,
  setAllowNegativeStock,
  type ApiClient,
} from '../src/index.ts';

const shop = (allowNegativeStock: unknown) => ({ name: 'Shop', inventory: { stockLevels: { allowNegativeStock } } });

test('only a real boolean is the shop stating its rule', () => {
  assert.equal(readAllowNegativeStock(shop(true)), true);
  assert.equal(readAllowNegativeStock(shop(false)), false);
  assert.equal(readAllowNegativeStock(shop('false')), null);
  assert.equal(readAllowNegativeStock(shop(0)), null);
  assert.equal(readAllowNegativeStock({ name: 'Shop' }), null);
  assert.equal(readAllowNegativeStock({ inventory: [] }), null);
  assert.equal(readAllowNegativeStock(null), null);
  assert.equal(readAllowNegativeStock('nonsense'), null);
});

test('like the web, only an explicit "no" stops selling from an empty shelf', () => {
  assert.equal(maySellOutOfStock(shop(false)), false);
  assert.equal(maySellOutOfStock(shop(true)), true);
  assert.equal(maySellOutOfStock({ name: 'Shop' }), true);
  assert.equal(maySellOutOfStock(shop('no')), true);
});

test('fetchAllowNegativeStock reads the business record', async () => {
  const paths: string[] = [];
  const api = {
    get: async (path: string) => {
      paths.push(path);
      return shop(false);
    },
  } as unknown as ApiClient;
  assert.equal(await fetchAllowNegativeStock(api), false);
  assert.deepEqual(paths, ['/api/v1/businesses/me']);
});

test('fetchAllowNegativeStock passes a failed read on rather than guessing', async () => {
  const api = {
    get: async () => {
      throw new Error('offline');
    },
  } as unknown as ApiClient;
  await assert.rejects(fetchAllowNegativeStock(api), /offline/);
});

test('setAllowNegativeStock sends only this one field, nested as the record holds it', async () => {
  const calls: { path: string; body: unknown }[] = [];
  const api = {
    patch: async (path: string, body: unknown) => {
      calls.push({ path, body });
      return shop(true);
    },
  } as unknown as ApiClient;
  assert.equal(await setAllowNegativeStock(api, true), true);
  assert.deepEqual(calls, [
    { path: '/api/v1/businesses/me', body: { inventory: { stockLevels: { allowNegativeStock: true } } } },
  ]);
});

test('setAllowNegativeStock believes the server over what was sent', async () => {
  const api = { patch: async () => shop(false) } as unknown as ApiClient;
  assert.equal(await setAllowNegativeStock(api, true), false);
});

test('setAllowNegativeStock keeps what was sent when the answer does not carry the field', async () => {
  const api = { patch: async () => undefined } as unknown as ApiClient;
  assert.equal(await setAllowNegativeStock(api, false), false);
});
