import type { NavigatorScreenParams } from '@react-navigation/native';
import type { OwnerTab } from '../lib/owner-access';

/** The bottom tabs of the Owner app. A person sees only the ones their role allows (see `visibleTabs`). */
export type OwnerTabParamList = Record<OwnerTab, undefined>;

/** What sits above the tabs: the screens that are opened from them. */
export type OwnerStackParamList = {
  Main: NavigatorScreenParams<OwnerTabParamList> | undefined;
  /** What the counter has raised, and what is still owed on it. Reached from More, not the bar. */
  Invoices: undefined;
  /** Who owes the shop, and recording what they pay. Reached from More, not the bar. */
  Credit: undefined;
  /** Says how many of an item are on the shelf. */
  SetStock: { itemId: string };
  /** One customer's tab. The figures are what the list said when it was opened; the screen reads them again. */
  CreditTab: { customerId: string; name: string; owedCents: number; phone: string | null };
  OrderPortal: undefined;
  ReceiveOrders: undefined;
  ReceiveOrderDetail: { purchaseOrderId: string };
  /** Who works at the shop. */
  Staff: undefined;
  /** The shop's last days of takings and profit. */
  Reports: undefined;
  /** The shop's details and the way through to the settings managed on the web. */
  Settings: undefined;
  /** The shop's products: the list, with search and the shelves of things to put right. */
  Catalogue: undefined;
  /** One product: its switches, details and family. A variant opens above its family, so the way back is the way it came. */
  /** `open` asks the page to arrive with one of its sheets already up (a swipe on the list goes straight to the price). */
  Product: { itemId: string; open?: 'prices' };
  /** One supplier: the deliveries still owed on, and writing down that they were paid. */
  Supplier: { supplierId: string; name: string };
  /** The shop's shared list of what has run out: staff add to it, the owner ticks what was ordered. */
  OrderPad: undefined;
  /** The shop's name, logo and colours, tried on a preview and saved for every phone. */
  Look: undefined;
  /** The shops under this business. */
  Branches: undefined;
  /** The branch's shifts: open tills now and recently closed ones. Looking only. */
  Shifts: undefined;
  /** Drawouts a cashier asked for, waiting for the owner's OK. Reached from Today, Shifts, More and the push. */
  Drawouts: undefined;
  /** One shift. The name and till are what the list said, shown while the shift is read. */
  Shift: { shiftId: string; cashierName: string; tillLabel: string | null };
};
