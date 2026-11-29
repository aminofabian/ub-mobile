import assert from 'node:assert/strict';
import test from 'node:test';
import { ALSO_CARRIED, homeFor } from '../src/lib/home';

test('someone who runs the shop lands on Admin and may open the job screens their permissions cover', () => {
  assert.deepEqual(homeFor(['finance.reports.read', 'inventory.write', 'stocktake.run']), { home: 'admin', others: ['stock'] });
  assert.deepEqual(homeFor(['business.manage_settings']), { home: 'admin', others: [] });
  assert.deepEqual(homeFor(['users.list', 'inventory.read']), { home: 'admin', others: ['stock'] });
});

test('a stock manager lands on the Stock screens and is offered nothing else, even holding a report', () => {
  assert.deepEqual(homeFor(['inventory.read', 'inventory.write', 'stocktake.run']), { home: 'stock', others: [] });
  // The stock report fits the Admin's entry rule, but reading one report is not running the shop.
  assert.deepEqual(homeFor(['inventory.write', 'reports.inventory.read']), { home: 'stock', others: [] });
});

test('a clerk lands on the counter and is offered nothing else, even when they may also edit stock', () => {
  assert.deepEqual(homeFor(['grocery.invoices.create', 'grocery.invoices.read']), { home: 'grocery', others: [] });
  assert.deepEqual(homeFor(['grocery.invoices.create', 'inventory.write']), { home: 'grocery', others: [] });
});

test('a cashier lands on the till and is offered nothing else, even though they take payment for counter invoices', () => {
  assert.deepEqual(homeFor(['sales.sell', 'shifts.open', 'shifts.close']), { home: 'cashier', others: [] });
  assert.deepEqual(homeFor(['sales.sell', 'grocery.invoices.read', 'grocery.invoices.pay']), { home: 'cashier', others: [] });
});

test('a clerk who holds a till permission but may not sell stays on the counter', () => {
  assert.deepEqual(homeFor(['grocery.invoices.create', 'pos.drafts.write']), { home: 'grocery', others: [] });
  // With nothing but a till permission, the till is all there is to open.
  assert.deepEqual(homeFor(['pos.drafts.write']), { home: 'cashier', others: [] });
});

test('an owner may open the till, the counter and the stock room', () => {
  assert.deepEqual(homeFor(['business.manage_settings', 'sales.sell', 'grocery.invoices.read', 'inventory.write']), {
    home: 'admin',
    others: ['cashier', 'grocery', 'stock'],
  });
});

test('an owner may open both the counter and the stock room', () => {
  assert.deepEqual(homeFor(['finance.reports.read', 'grocery.invoices.read', 'inventory.write']), { home: 'admin', others: ['grocery', 'stock'] });
});

test('someone who fits only the Admin entry rule gets the Admin screens', () => {
  assert.deepEqual(homeFor(['reports.sales.read']), { home: 'admin', others: [] });
  assert.deepEqual(homeFor(['storefront.orders.read']), { home: 'admin', others: [] });
});

test('screens this build does not carry are never offered, and a missing list is no permissions', () => {
  assert.deepEqual(homeFor(['finance.reports.read', 'barber.chairs.read']), { home: 'admin', others: [] });
  assert.deepEqual(homeFor(undefined as unknown as string[]), { home: 'admin', others: [] });
  assert.deepEqual(ALSO_CARRIED, ['cashier', 'grocery', 'stock']);
});
