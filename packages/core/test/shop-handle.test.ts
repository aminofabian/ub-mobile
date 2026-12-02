import assert from 'node:assert/strict';
import test from 'node:test';
import { cleanShopHandle, isShopHandleUsable, SHOP_HANDLE_MAX, shopHandleFromName } from '../src/shop-handle';

test('the address made from a name keeps letters and numbers only, as the server does', () => {
  assert.equal(shopHandleFromName('  Mama Njeri’s Shop 2 '), 'mamanjerisshop2');
  assert.equal(shopHandleFromName('Duka-La Juma'), 'dukalajuma');
  assert.equal(shopHandleFromName('!!!'), '');
  assert.equal(shopHandleFromName('a'.repeat(100)).length, SHOP_HANDLE_MAX);
});

test('a typed address keeps the hyphens the owner chose, one at a time, none in front', () => {
  assert.equal(cleanShopHandle(' Duka  La--Juma '), 'duka-la-juma');
  assert.equal(cleanShopHandle('--sunrise'), 'sunrise');
  assert.equal(cleanShopHandle('SUNRISE.co.ke'), 'sunrisecoke');
});

test('an address needs two letters or numbers and cannot end on a hyphen', () => {
  assert.equal(isShopHandleUsable('ab'), true);
  assert.equal(isShopHandleUsable('a'), false);
  assert.equal(isShopHandleUsable('a-'), false);
  assert.equal(isShopHandleUsable('sun-'), false);
  assert.equal(isShopHandleUsable(''), false);
});
