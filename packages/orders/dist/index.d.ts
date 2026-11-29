import { ApiClient } from '@kiosk/core';
import * as react_jsx_runtime from 'react/jsx-runtime';

type SupplierRecord = {
    id: string;
    name: string;
    code: string | null;
    supplierType: string;
    status: string;
    notes: string | null;
    deletedAt?: string | null;
};
/** Response from GET /api/v1/suppliers/{id}/item-links */
type SupplierItemLinkRecord = {
    id: string;
    itemId: string;
    itemName: string;
    sku: string;
    barcode?: string | null;
    thumbnailUrl?: string | null;
    currentStock?: number | string | null;
    primary: boolean;
    supplierSku?: string | null;
    defaultCostPrice?: number | string | null;
    lastCostPrice?: number | string | null;
    catalogBuyingPrice?: number | string | null;
    reorderLevel?: number | string | null;
    packSize?: number | string | null;
    packUnit?: string | null;
    active: boolean;
    variantOfItemId?: string | null;
    parentItemName?: string | null;
    variantName?: string | null;
    /** Catalog department (item type) of the linked item. */
    itemTypeId?: string | null;
};
type PurchaseOrderLine = {
    id: string;
    sortOrder: number;
    itemId: string;
    itemName?: string | null;
    qtyOrdered: number | string;
    qtyReceived: number | string;
    unitEstimatedCost: number | string;
};
type PurchaseOrderDetail = {
    id: string;
    supplierId: string;
    branchId: string;
    poNumber: string;
    expectedDate: string;
    status: string;
    notes: string | null;
    lines: PurchaseOrderLine[];
};
type PurchaseOrderListRow = {
    id: string;
    supplierId: string;
    branchId: string;
    poNumber: string;
    expectedDate: string;
    status: string;
    lineCount: number;
    totalOrdered: number | string;
    totalReceived: number | string;
};
type GoodsReceiptResult = {
    goodsReceiptId: string;
    grniAmount: number | string;
    lineCount: number;
};
type GrnSupplierInvoiceResult = {
    supplierInvoiceId: string;
    invoiceNumber: string;
    journalEntryId: string;
    grandTotal: number | string;
};
declare function fetchSuppliers(api: ApiClient, opts?: {
    itemTypeIds?: readonly string[];
}): Promise<SupplierRecord[]>;
declare function fetchSupplierItemLinks(api: ApiClient, supplierId: string, opts?: {
    branchId?: string | null;
}): Promise<SupplierItemLinkRecord[]>;
declare function fetchPurchaseOrders(api: ApiClient, opts?: {
    supplierId?: string;
    status?: string;
}): Promise<PurchaseOrderListRow[]>;
declare function fetchPurchaseOrder(api: ApiClient, purchaseOrderId: string): Promise<PurchaseOrderDetail>;
declare function createPurchaseOrder(api: ApiClient, body: {
    supplierId: string;
    branchId: string;
    expectedDate?: string | null;
    poNumber?: string | null;
    notes?: string | null;
}): Promise<PurchaseOrderDetail>;
declare function addPurchaseOrderLine(api: ApiClient, purchaseOrderId: string, body: {
    itemId: string;
    qtyOrdered: number | string;
    unitEstimatedCost: number | string;
}): Promise<PurchaseOrderLine>;
declare function sendPurchaseOrder(api: ApiClient, purchaseOrderId: string): Promise<PurchaseOrderDetail>;
declare function sendPurchaseOrderToSupplier(api: ApiClient, purchaseOrderId: string): Promise<PurchaseOrderDetail>;
declare function cancelPurchaseOrder(api: ApiClient, purchaseOrderId: string): Promise<PurchaseOrderDetail>;
declare function postGoodsReceipt(api: ApiClient, body: {
    purchaseOrderId: string;
    branchId: string;
    receivedAt: string;
    notes?: string | null;
    lines: {
        purchaseOrderLineId: string;
        qtyReceived: number;
    }[];
}, 
/**
 * The key the server remembers this receipt by. Without one a new key is made for every call, so a second call is a
 * second receipt; a screen that may send the same receipt again passes the one key for the whole attempt.
 */
opts?: {
    idempotencyKey?: string;
}): Promise<GoodsReceiptResult>;
declare function postGrnSupplierInvoice(api: ApiClient, goodsReceiptId: string, body: {
    invoiceNumber: string;
    invoiceDate: string;
    dueDate?: string | null;
    lines: {
        itemId: string;
        qty: number;
        unitCost: number;
        lineTotal: number;
    }[];
}, 
/** The key the server remembers this invoice by; see `postGoodsReceipt`. */
opts?: {
    idempotencyKey?: string;
}): Promise<GrnSupplierInvoiceResult>;
/**
 * Says the delivery has arrived, before anything is unpacked.
 *
 * The shop runs on two steps: marking arrived records that the lorry came, and the goods receipt afterwards says what
 * was actually in it and moves the stock. A shop with two-step delivery off does the same in one call (`overrideArrival`
 * on the receipt), which is why this is a separate, optional step rather than part of the count.
 */
declare function markPurchaseOrderArrived(api: ApiClient, purchaseOrderId: string): Promise<PurchaseOrderDetail | null>;
/**
 * Puts part of a delivery into the **store room** instead of the shelf.
 *
 * The web counter offers the same two put-away choices at unpacking: *Sellable stock* — "Ready to sell, the till rises"
 * — and *Store room* — "Back room, the till does not rise". Stock lines go through the goods receipt; store lines go
 * here, and the shelf count is deliberately left alone.
 */
declare function postStoreRoomInheritOrder(api: ApiClient, body: {
    purchaseOrderId: string;
    lines: {
        purchaseOrderLineId: string;
        quantity: number;
    }[];
}): Promise<unknown>;

type TillPrintCashier = {
    id: string;
    name: string;
};
type TillPrintSlipLine = {
    name: string;
    qty: number;
    unitCost: number;
    lineTotal: number;
};
type TillPrintSlip = {
    reference: string;
    supplierName?: string | null;
    businessName?: string | null;
    branchName?: string | null;
    placedByName?: string | null;
    currency?: string | null;
    lines: TillPrintSlipLine[];
};
type TillPrintTarget = {
    userId: string;
    name: string;
    online: boolean;
};
type DispatchTillPrintResult = {
    jobIds: string[];
    tills: TillPrintTarget[];
};
declare function fetchTillCashiers(api: ApiClient, branchId?: string | null): Promise<TillPrintCashier[]>;
declare function dispatchTillPrint(api: ApiClient, body: {
    kind: 'order' | 'receipt';
    branchId?: string | null;
    targetUserIds: string[];
    slip: TillPrintSlip;
}): Promise<DispatchTillPrintResult>;
type TillPrintPendingJob = {
    id: string;
    kind: 'order' | 'receipt' | string;
    reference: string;
    createdAt?: string | null;
    slip: TillPrintSlip;
};
declare function fetchPendingTillPrints(api: ApiClient): Promise<TillPrintPendingJob[]>;
declare function claimTillPrint(api: ApiClient, jobId: string): Promise<void>;

/**
 * The order pad: the shop's shared list of what has run out and needs ordering. Anyone on the shop floor adds to it;
 * whoever places the orders ticks a line once it has been ordered.
 *
 * It is the same pad the web shows (`/api/v1/inventory/order-pad/items`). This file is the reading and the rules, with
 * no request in it, so they can be tested without a server.
 */
type PadLine = {
    id: string;
    /** The product in the catalogue, or null for something typed by hand. */
    itemId: string | null;
    name: string;
    /** How many to get, in thousandths, when someone said. Null is "did not say", never zero. */
    quantityMilli: number | null;
    note: string | null;
    ordered: boolean;
    orderedByName: string | null;
    createdById: string | null;
    createdByName: string | null;
    /** When it was added, in milliseconds. Null when the server sent no usable time. */
    createdAt: number | null;
};
/** One line of the pad. Null for anything that is not a line with an id and a name. */
declare function readPadLine(raw: unknown): PadLine | null;
/** The pad. Null when the answer is not a list at all: a failed read, never "the pad is empty". */
declare function readPad(raw: unknown): PadLine[] | null;
/** What is still to order, newest first, and what has been ordered, newest first. */
declare function splitPad(lines: readonly PadLine[]): {
    open: PadLine[];
    ordered: PadLine[];
};
/** "24", "1.5": a quantity as people write it, with no trailing zeros. */
declare function padQuantity(quantityMilli: number | null): string | null;
/** "just now", "5 min ago", "3 h ago", "2 d ago". Empty when the time is not known. */
declare function padAge(createdAt: number | null, now: number): string;
type PadAccess = {
    /** See the pad (`order_pad.read`). */
    read: boolean;
    /** Add to it, and take back one's own line (`order_pad.write`). */
    write: boolean;
    /** Tick a line as ordered, and remove anyone's (`order_pad.manage`). */
    manage: boolean;
};
/**
 * What a person may do with the pad, from their permissions. The server decides on every request; this only keeps a
 * button that is certain to be refused off the screen.
 */
declare function padAccess(permissions: readonly string[] | null | undefined): PadAccess;
/** The shop's switch for the pad at the till: on unless the owner turned it off. */
declare const PAD_TILL_FLAG = "pos.cashier_order_pad";
/** Whether the pad is offered at the till: the person may see it, and the shop has not switched it off there. */
declare function padAtTill(permissions: readonly string[] | null | undefined, flags: Readonly<Record<string, boolean>> | null | undefined): boolean;
/**
 * Whether this person may remove this line. A manager may remove any. Anyone else may take back their own, until it
 * has been ordered: the server refuses the rest, so the button is left off.
 */
declare function mayRemovePadLine(line: PadLine, userId: string, access: PadAccess): boolean;
type PadDraft = {
    /** The product chosen from the catalogue, when one was. */
    item: {
        id: string;
        name: string;
    } | null;
    /** What was typed. Used as the name when no product was chosen. */
    typed: string;
    quantity: string;
    note: string;
};
declare const EMPTY_PAD_DRAFT: PadDraft;
type PadLineBody = {
    itemId?: string;
    itemName: string;
    quantity?: number;
    note?: string;
};
/**
 * The line to send. It needs a product or a typed name. A quantity is optional, and when given must be a plain number
 * above zero: a comma is refused, not guessed at, because "1,5" is one and a half to one reader and fifteen to another.
 */
declare function padLineBody(draft: PadDraft): {
    ok: true;
    body: PadLineBody;
} | {
    ok: false;
    words: string;
};

/** Every line at a branch: still to order, and ordered. */
declare function fetchPad(api: ApiClient, branchId: string): Promise<PadLine[] | null>;
declare function addPadLine(api: ApiClient, branchId: string, body: PadLineBody): Promise<PadLine | null>;
/** Ticks a line as ordered, or unticks it. Setting it to what it already is changes nothing, so a repeat is harmless. */
declare function setPadLineOrdered(api: ApiClient, lineId: string, ordered: boolean): Promise<PadLine | null>;
declare function removePadLine(api: ApiClient, lineId: string): Promise<void>;

declare function toNum(value: unknown): number;
/** "KES 1,250.50" — manual grouping so it works on any Hermes build. */
declare function formatMoney(amount: number): string;
declare function formatQty(value: number | string | null | undefined): string;

/**
 * How a delivery line was counted, and where it goes afterwards — the same model the web counter's unpack sheet uses.
 *
 * Stock does not move until put-away, and two of the four decisions never move it at all: a line that **didn't come** or
 * arrived **damaged** stays off the shelf, and the order stays partially delivered so the supplier can be shown the
 * difference. That is why the decision is kept beside the quantity rather than folded into it.
 */
declare const ARRIVAL_AS_ORDERED = "as_ordered";
declare const ARRIVAL_MISSING = "missing";
declare const ARRIVAL_SHORT = "short";
declare const ARRIVAL_DAMAGED = "damaged";
type ArrivalDecision = typeof ARRIVAL_AS_ORDERED | typeof ARRIVAL_MISSING | typeof ARRIVAL_SHORT | typeof ARRIVAL_DAMAGED;
declare const PUT_AWAY_STOCK = "stock";
declare const PUT_AWAY_STORE = "store";
type PutAwayDestination = typeof PUT_AWAY_STOCK | typeof PUT_AWAY_STORE;
type ArrivalMap = Record<string, ArrivalDecision | undefined>;
/** The decisions, in the order the sheet offers them. */
declare const ARRIVAL_DECISIONS: readonly {
    id: ArrivalDecision;
    label: string;
}[];
/**
 * What the count implies, when the clerk has not chosen.
 *
 * Nothing counted is "didn't come"; less than the rest is "short"; the rest is "as ordered". A line already marked
 * damaged stays damaged whatever the number says — the damage is a fact the count cannot overrule.
 */
declare function retargetArrival(current: ArrivalMap, lineId: string, qty: number, remaining: number): ArrivalMap;
/** Mark a line damaged, or clear that mark. */
declare function toggleDamaged(current: ArrivalMap, lineId: string, remaining: number, qty: number): ArrivalMap;
/** What the line says under its name. */
declare function arrivalLabel(decision: ArrivalDecision | undefined, qty: number, ordered: number): string | null;
type PutAwayPlan = {
    stockLines: {
        id: string;
        qty: number;
    }[];
    storeLines: {
        id: string;
        qty: number;
    }[];
};
/**
 * Which lines leave the dock, and where to. Missing and damaged lines are in neither list: they are held, and the shelf
 * is left alone. The web's copy keeps shelf lines as ids only and can default a whole pass to the store room; this one
 * keeps the quantity, and a line with no destination goes to the shelf. `test/put-away-agreement.test.ts` checks the split.
 */
declare function planPutAway(openLineIds: readonly string[], decisions: ArrivalMap, qtyByLine: Record<string, number>, destByLine: Record<string, PutAwayDestination>): PutAwayPlan;
/** How the delivery came in, as one line: "12 as ordered · 2 short · 1 didn't come". */
declare function tallyWords(openLineIds: readonly string[], decisions: ArrivalMap): string;

/**
 * What to tell the clerk after an order/receipt slip was queued for one or more
 * tills (web `describeTillSend`).
 */
declare function describeTillSend(kind: 'order' | 'receipt', tills: readonly TillPrintTarget[]): string;

/**
 * Purchase-order / goods-receipt slip bytes for a thermal printer.
 * Same layout as web `frontend/lib/till-slip.ts` so desk and phone slips match.
 */
type TillSlipKind = 'order' | 'receipt';
type TillSlipLine = {
    name: string;
    qty: number;
    unitCost: number;
    lineTotal: number;
};
type TillSlip = {
    reference: string;
    supplierName?: string | null;
    businessName?: string | null;
    branchName?: string | null;
    placedByName?: string | null;
    currency?: string | null;
    lines: TillSlipLine[];
};
/** `widthMm` 58 → 32 cols, 80 → 48 cols (matches grocery/cashier paper widths). */
declare function buildTillSlipEscPos(slip: TillSlip, kind: TillSlipKind, widthMm?: number): Uint8Array;

declare function OrdersScreen({ api, branchId, itemTypeIds, shopName, branchName, clerkName, printLocal, hasLocalPrinter, }: {
    api: ApiClient;
    branchId: string;
    /**
     * When set, only suppliers (and links) for these departments. Pass `[]` for
     * an explicit empty scope (grocery clerk with no assignments).
     */
    itemTypeIds?: readonly string[];
    /** Shop name on the till slip. */
    shopName?: string | null;
    /** Branch name on the till slip. */
    branchName?: string | null;
    /** Who placed the order — shown on the till slip. */
    clerkName?: string | null;
    /**
     * Print the slip on this phone's paired thermal printer (grocery clerk BLE).
     * When set, Review order shows "Print here".
     */
    printLocal?: (slip: {
        reference: string;
        supplierName: string;
        lines: TillPrintSlipLine[];
        businessName: string;
        branchName: string;
        placedByName: string;
    }) => Promise<void>;
    /** True when a printer is paired so "Print here" is offered. */
    hasLocalPrinter?: boolean;
}): react_jsx_runtime.JSX.Element;

type Props$2 = {
    api: ApiClient;
    /** Called when the user taps an open purchase order. */
    onOpenOrder: (purchaseOrderId: string) => void;
};
declare function ReceiveScreen({ api, onOpenOrder }: Props$2): react_jsx_runtime.JSX.Element;

type Props$1 = {
    /** Height of the bar under this screen (a tab bar), so the confirm bar and the last line clear it. */
    bottomInset?: number;
    api: ApiClient;
    branchId: string;
    purchaseOrderId: string;
    /** Called when the user finishes (confirm receipt or cancel) and leaves the screen. */
    onDone: () => void;
};
declare function ReceiveOrderScreen({ api, branchId, purchaseOrderId, onDone, bottomInset }: Props$1): react_jsx_runtime.JSX.Element;

type Props = {
    api: ApiClient;
    branchId: string;
    branchName?: string | null;
    /** Who is signed in: only they may take back a line they added. */
    userId: string;
    access: PadAccess;
    /** Leave the screen's own title off when the navigator above already shows one (the till's large header). */
    hideTitle?: boolean;
};
/**
 * The order pad: what has run out, written down where the person who orders will see it.
 *
 * The same screen serves both ends. Someone on the shop floor types what is missing (a product from the list, or a name
 * for something the shop does not sell yet), with how many and a note if they like. Whoever places the orders sees the
 * list and ticks a line once it has been ordered. What each person may do comes from their permissions; the rest is
 * left off the screen.
 *
 * Adding is kept to one field and one button, because it is done between customers.
 */
declare function OrderPadScreen({ api, branchId, branchName, userId, access, hideTitle }: Props): react_jsx_runtime.JSX.Element;

export { ARRIVAL_AS_ORDERED, ARRIVAL_DAMAGED, ARRIVAL_DECISIONS, ARRIVAL_MISSING, ARRIVAL_SHORT, type ArrivalDecision, type ArrivalMap, type DispatchTillPrintResult, EMPTY_PAD_DRAFT, type GoodsReceiptResult, type GrnSupplierInvoiceResult, OrderPadScreen, OrdersScreen, PAD_TILL_FLAG, PUT_AWAY_STOCK, PUT_AWAY_STORE, type PadAccess, type PadDraft, type PadLine, type PadLineBody, type PurchaseOrderDetail, type PurchaseOrderLine, type PurchaseOrderListRow, type PutAwayDestination, type PutAwayPlan, ReceiveOrderScreen, ReceiveScreen, type SupplierItemLinkRecord, type SupplierRecord, type TillPrintCashier, type TillPrintPendingJob, type TillPrintSlip, type TillPrintSlipLine, type TillPrintTarget, type TillSlip, type TillSlipKind, type TillSlipLine, addPadLine, addPurchaseOrderLine, arrivalLabel, buildTillSlipEscPos, cancelPurchaseOrder, claimTillPrint, createPurchaseOrder, describeTillSend, dispatchTillPrint, fetchPad, fetchPendingTillPrints, fetchPurchaseOrder, fetchPurchaseOrders, fetchSupplierItemLinks, fetchSuppliers, fetchTillCashiers, formatMoney, formatQty, markPurchaseOrderArrived, mayRemovePadLine, padAccess, padAge, padAtTill, padLineBody, padQuantity, planPutAway, postGoodsReceipt, postGrnSupplierInvoice, postStoreRoomInheritOrder, readPad, readPadLine, removePadLine, retargetArrival, sendPurchaseOrder, sendPurchaseOrderToSupplier, setPadLineOrdered, splitPad, tallyWords, toNum, toggleDamaged };
