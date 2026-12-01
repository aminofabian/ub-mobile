import assert from 'node:assert/strict';
import test from 'node:test';
import { moreSections, ownerAccess, visibleTabs, type OwnerAccess } from '../src/lib/owner-access';

const NOTHING: OwnerAccess = { takings: false, orders: false, stock: false, editProducts: false, writeStock: false, credit: false, recordPayments: false, receive: false, supplies: false, paySuppliers: false, look: false, sell: false, invoices: false, shifts: false, approveDrawouts: false };
const user = (permissions: string[], roleKey: string | null = null) => ({ roleKey, permissions });

test('a person with no permissions is offered nothing', () => {
  assert.deepEqual(ownerAccess(user([])), NOTHING);
});

test('each permission opens exactly the part it is for', () => {
  assert.deepEqual(ownerAccess(user(['finance.reports.read'])), { ...NOTHING, takings: true });
  assert.deepEqual(ownerAccess(user(['storefront.orders.read'])), { ...NOTHING, orders: true });
  assert.deepEqual(ownerAccess(user(['catalog.items.read'])), { ...NOTHING, stock: true });
  assert.deepEqual(ownerAccess(user(['catalog.items.write'])), { ...NOTHING, editProducts: true });
  assert.deepEqual(ownerAccess(user(['inventory.write'])), { ...NOTHING, writeStock: true });
  assert.deepEqual(ownerAccess(user(['purchasing.payment.read'])), { ...NOTHING, supplies: true });
  assert.deepEqual(ownerAccess(user(['purchasing.path_b.read'])), { ...NOTHING, supplies: true });
  assert.deepEqual(ownerAccess(user(['purchasing.payment.write'])), { ...NOTHING, paySuppliers: true });
  assert.deepEqual(ownerAccess(user(['business.manage_settings'])), { ...NOTHING, look: true });
  assert.deepEqual(ownerAccess(user(['credits.customers.read'])), { ...NOTHING, credit: true });
  assert.deepEqual(ownerAccess(user(['credits.claims.review'])), { ...NOTHING, recordPayments: true });
  assert.deepEqual(ownerAccess(user(['purchasing.path_a.read', 'purchasing.path_a.write'])), { ...NOTHING, receive: true });
  assert.deepEqual(ownerAccess(user(['shifts.read'])), { ...NOTHING, shifts: true });
  assert.deepEqual(ownerAccess(user(['shifts.drawouts.approve'])), { ...NOTHING, approveDrawouts: true });
});

test('a permission that only sounds alike opens nothing', () => {
  const near = ['finance.reports', 'storefront.orders', 'catalog.items', 'inventory.read', 'credits.customers', 'credits.claims.read', 'purchasing.path_b', 'purchasing.payment', 'FINANCE.REPORTS.READ', 'sales.selling'];
  assert.deepEqual(ownerAccess(user(near)), NOTHING);
});

test('a stock manager may set stock whatever the list says, and a clerk may not', () => {
  assert.equal(ownerAccess(user([], 'stock_manager')).writeStock, true);
  assert.equal(ownerAccess(user([], 'cashier')).writeStock, false);
  assert.equal(ownerAccess(user(['inventory.write'], 'cashier')).writeStock, true);
});

test('the tabs are Today and More always, and the rest only when the permission is there', () => {
  assert.deepEqual(visibleTabs(NOTHING), ['Today', 'More']);
  assert.deepEqual(visibleTabs({ ...NOTHING, sell: true }), ['Sell', 'Today', 'More']);
  assert.deepEqual(visibleTabs({ ...NOTHING, orders: true }), ['Today', 'Orders', 'More']);
  assert.deepEqual(visibleTabs({ ...NOTHING, invoices: true }), ['Today', 'More']);
  assert.deepEqual(visibleTabs({ ...NOTHING, stock: true }), ['Today', 'Stock', 'More']);
  assert.deepEqual(visibleTabs({ ...NOTHING, credit: true }), ['Today', 'More']);
  assert.deepEqual(visibleTabs({ ...NOTHING, orders: true, stock: true, credit: true }), ['Today', 'Orders', 'Stock', 'More']);
});

test('invoices and credit sit in More, so the bar never holds more than five places', () => {
  assert.deepEqual(moreSections(NOTHING), []);
  assert.deepEqual(moreSections({ ...NOTHING, invoices: true }), ['Invoices']);
  assert.deepEqual(moreSections({ ...NOTHING, credit: true }), ['Credit']);
  assert.deepEqual(moreSections({ ...NOTHING, invoices: true, credit: true }), ['Invoices', 'Credit']);
  // Every permission at once: the old bar held seven and had to switch Dynamic Type off. This one holds five.
  const all: OwnerAccess = { ...NOTHING, sell: true, invoices: true, orders: true, stock: true, credit: true };
  assert.deepEqual(visibleTabs(all), ['Sell', 'Today', 'Orders', 'Stock', 'More']);
  assert.deepEqual(moreSections(all), ['Invoices', 'Credit']);
});

test('what only changes a button does not add or remove a tab', () => {
  assert.deepEqual(visibleTabs({ ...NOTHING, takings: true, writeStock: true, recordPayments: true, receive: true }), ['Today', 'More']);
});

test('a person built without a permission list gets no access and no crash', () => {
  for (const bad of [undefined, null, 'finance.reports.read', { includes: () => true }, 5]) {
    const person = { roleKey: undefined, permissions: bad as unknown as string[] };
    assert.deepEqual(ownerAccess(person), NOTHING, String(bad));
    assert.deepEqual(visibleTabs(ownerAccess(person)), ['Today', 'More']);
  }
  // A stock manager's role still counts even when the list is missing: the role is read as well as the list.
  assert.equal(ownerAccess({ roleKey: 'stock_manager', permissions: undefined as unknown as string[] }).writeStock, true);
});

test('receiving a delivery and ordering need both the read and the write permission, because either alone opens a screen that then fails', () => {
  assert.equal(ownerAccess(user(['purchasing.path_a.read'])).receive, false);
  assert.equal(ownerAccess(user(['purchasing.path_a.write'])).receive, false);
  assert.equal(ownerAccess(user(['purchasing.path_a.read', 'purchasing.path_a.write'])).receive, true);
});
