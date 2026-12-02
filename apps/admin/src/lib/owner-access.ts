import { stockAppMayWrite, type AccessUser } from '@kiosk/core';

/**
 * Which parts of the Owner app a person is offered. The server is the authority and refuses what a role may not do;
 * this only decides which tabs and buttons to show, so nobody is offered a job that is certain to be turned down. It
 * reads the person's permission list (`StaffUser.permissions`), never a role name: a shop can change what a role may do.
 */

export type OwnerAccess = {
  /** Today's takings and the count of open shifts (`finance.reports.read`). */
  takings: boolean;
  /**
   * The list of web orders, and moving a paid order along (`storefront.orders.read`). The server also lets anyone who
   * can sell move an order along, but without the list there is nothing on this phone to move.
   */
  orders: boolean;
  /** The low and out of stock lists (`catalog.items.read`). */
  stock: boolean;
  /** Changing products: prices, barcodes, sold by weight, variants (`catalog.items.write`). Looking needs only `stock`. */
  editProducts: boolean;
  /** Setting how much of an item is on the shelf (`inventory.write`, or a stock manager). */
  writeStock: boolean;
  /** Who owes the shop what (`credits.customers.read`). */
  credit: boolean;
  /** Recording a payment against a tab (`credits.claims.review`). */
  recordPayments: boolean;
  /**
   * Receiving a delivery against a purchase order, and ordering from suppliers. Both need `purchasing.path_a.read` (to
   * list and open the orders) and `purchasing.path_a.write` (to place one and to confirm what arrived). With only one of
   * the two the screen opens and then fails, so neither alone is offered.
   */
  receive: boolean;
  /**
   * What suppliers delivered and what each is still owed (`purchasing.path_b.read` or `purchasing.payment.read`, either
   * of which the server accepts for the list of deliveries).
   */
  supplies: boolean;
  /** Writing down a payment made to a supplier (`purchasing.payment.write`). */
  paySuppliers: boolean;
  /**
   * Changing how the shop's apps look: its name, logo and colours (`business.manage_settings`). The same permission
   * changes the shop's own settings, such as selling when out of stock.
   */
  look: boolean;
  /** Selling from the back office: the till's own permission, `sales.sell`. */
  sell: boolean;
  /** The counter invoices, and what is owed on them (`grocery.invoices.read`). */
  invoices: boolean;
  /**
   * The branch's shifts: who has a till open, the float, and how closed shifts counted out (`shifts.read`). Looking
   * only; opening, closing and counting a drawer stay in the till.
   */
  shifts: boolean;
  /**
   * Approving or rejecting a drawout a cashier asked for (`shifts.drawouts.approve`). Not tied to shifts being on: a shop
   * without shifts still has drawouts, on the till's hidden shift.
   */
  approveDrawouts: boolean;
};

function has(user: AccessUser, permission: string): boolean {
  return user.permissions.includes(permission);
}

export function ownerAccess(person: AccessUser): OwnerAccess {
  // A person from the server always has a list. One built some other way (a preview with a made-up person) may not, and
  // gets no access rather than a crash.
  const user: AccessUser = { roleKey: person.roleKey, permissions: Array.isArray(person.permissions) ? person.permissions : [] };
  return {
    takings: has(user, 'finance.reports.read'),
    orders: has(user, 'storefront.orders.read'),
    stock: has(user, 'catalog.items.read'),
    editProducts: has(user, 'catalog.items.write'),
    writeStock: stockAppMayWrite(user),
    credit: has(user, 'credits.customers.read'),
    recordPayments: has(user, 'credits.claims.review'),
    receive: has(user, 'purchasing.path_a.read') && has(user, 'purchasing.path_a.write'),
    supplies: has(user, 'purchasing.path_b.read') || has(user, 'purchasing.payment.read'),
    paySuppliers: has(user, 'purchasing.payment.write'),
    look: has(user, 'business.manage_settings'),
    sell: has(user, 'sales.sell'),
    invoices: has(user, 'grocery.invoices.read'),
    shifts: has(user, 'shifts.read'),
    approveDrawouts: has(user, 'shifts.drawouts.approve'),
  };
}

export type OwnerTab = 'Sell' | 'Today' | 'Orders' | 'Stock' | 'More';

/**
 * Screens that used to be tabs. Keeping them off the bar is what makes a five-slot bar possible: at seven, the labels
 * were set at 10.5pt with Dynamic Type switched off, and "Invoices" still clipped. They are opened from More now.
 */
export type OwnerSection = 'Invoices' | 'Credit' | 'Drawouts';

/** Anywhere the owner screens can send a person: a tab, or a screen reached from More. */
export type OwnerPlace = OwnerTab | OwnerSection;

/**
 * The tabs this person gets, in order. Today and More are always there: Today says what it cannot show, and More signs
 * out. The bar never holds more than five places, so Invoices and Credit never appear here; see `moreSections`.
 */
export function visibleTabs(access: OwnerAccess): OwnerTab[] {
  // Selling comes first for anyone who may: it is the job the shop actually does.
  const tabs: OwnerTab[] = access.sell ? ['Sell', 'Today'] : ['Today'];
  if (access.orders) tabs.push('Orders');
  if (access.stock) tabs.push('Stock');
  tabs.push('More');
  return tabs;
}

/** The screens that live inside More, in the order More should list them. */
export function moreSections(access: OwnerAccess): OwnerSection[] {
  const sections: OwnerSection[] = [];
  if (access.invoices) sections.push('Invoices');
  if (access.credit) sections.push('Credit');
  if (access.approveDrawouts) sections.push('Drawouts');
  return sections;
}
