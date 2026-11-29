import { cleanDisplayText } from '@kiosk/core';

/**
 * The order pad: the shop's shared list of what has run out and needs ordering. Anyone on the shop floor adds to it;
 * whoever places the orders ticks a line once it has been ordered.
 *
 * It is the same pad the web shows (`/api/v1/inventory/order-pad/items`). This file is the reading and the rules, with
 * no request in it, so they can be tested without a server.
 */

export type PadLine = {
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

function id(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed && trimmed.length <= 64 ? trimmed : null;
}

function milli(value: unknown): number | null {
  const n = typeof value === 'number' ? value : typeof value === 'string' && value.trim() ? Number(value) : NaN;
  if (!Number.isFinite(n) || n <= 0 || n > 9_999_999) return null;
  return Math.round(n * 1000);
}

function time(value: unknown): number | null {
  if (typeof value !== 'string') return null;
  const at = Date.parse(value);
  return Number.isFinite(at) ? at : null;
}

/** One line of the pad. Null for anything that is not a line with an id and a name. */
export function readPadLine(raw: unknown): PadLine | null {
  if (!raw || typeof raw !== 'object') return null;
  const row = raw as Record<string, unknown>;
  const lineId = id(row.id);
  const name = cleanDisplayText(row.itemName, 200);
  if (!lineId || !name) return null;
  return {
    id: lineId,
    itemId: id(row.itemId),
    name,
    quantityMilli: milli(row.quantity),
    note: cleanDisplayText(row.note, 300) || null,
    ordered: row.ordered === true,
    orderedByName: cleanDisplayText(row.orderedByName, 80) || null,
    createdById: id(row.createdById),
    createdByName: cleanDisplayText(row.createdByName, 80) || null,
    createdAt: time(row.createdAt),
  };
}

/** The pad. Null when the answer is not a list at all: a failed read, never "the pad is empty". */
export function readPad(raw: unknown): PadLine[] | null {
  if (!Array.isArray(raw)) return null;
  const lines: PadLine[] = [];
  for (const entry of raw) {
    const line = readPadLine(entry);
    if (line) lines.push(line);
  }
  return lines;
}

/** What is still to order, newest first, and what has been ordered, newest first. */
export function splitPad(lines: readonly PadLine[]): { open: PadLine[]; ordered: PadLine[] } {
  const newest = (a: PadLine, b: PadLine) => (b.createdAt ?? 0) - (a.createdAt ?? 0);
  return {
    open: lines.filter((line) => !line.ordered).sort(newest),
    ordered: lines.filter((line) => line.ordered).sort(newest),
  };
}

/** "24", "1.5": a quantity as people write it, with no trailing zeros. */
export function padQuantity(quantityMilli: number | null): string | null {
  if (quantityMilli === null) return null;
  return String(quantityMilli / 1000);
}

/** "just now", "5 min ago", "3 h ago", "2 d ago". Empty when the time is not known. */
export function padAge(createdAt: number | null, now: number): string {
  if (createdAt === null) return '';
  const minutes = Math.max(0, Math.round((now - createdAt) / 60_000));
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  return `${Math.round(hours / 24)} d ago`;
}

// ── who may do what ─────────────────────────────────────────────────────────

export type PadAccess = {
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
export function padAccess(permissions: readonly string[] | null | undefined): PadAccess {
  const held = Array.isArray(permissions) ? permissions : [];
  return {
    read: held.includes('order_pad.read'),
    write: held.includes('order_pad.write'),
    manage: held.includes('order_pad.manage'),
  };
}

/** The shop's switch for the pad at the till: on unless the owner turned it off. */
export const PAD_TILL_FLAG = 'pos.cashier_order_pad';

/** Whether the pad is offered at the till: the person may see it, and the shop has not switched it off there. */
export function padAtTill(permissions: readonly string[] | null | undefined, flags: Readonly<Record<string, boolean>> | null | undefined): boolean {
  const access = padAccess(permissions);
  return (access.read || access.write) && flags?.[PAD_TILL_FLAG] !== false;
}

/**
 * Whether this person may remove this line. A manager may remove any. Anyone else may take back their own, until it
 * has been ordered: the server refuses the rest, so the button is left off.
 */
export function mayRemovePadLine(line: PadLine, userId: string, access: PadAccess): boolean {
  if (access.manage) return true;
  return access.write && !line.ordered && line.createdById !== null && line.createdById === userId;
}

// ── adding ──────────────────────────────────────────────────────────────────

export type PadDraft = {
  /** The product chosen from the catalogue, when one was. */
  item: { id: string; name: string } | null;
  /** What was typed. Used as the name when no product was chosen. */
  typed: string;
  quantity: string;
  note: string;
};

export const EMPTY_PAD_DRAFT: PadDraft = { item: null, typed: '', quantity: '', note: '' };

export type PadLineBody = { itemId?: string; itemName: string; quantity?: number; note?: string };

const QUANTITY = /^\d{1,6}(?:\.\d{1,3})?$/;

/**
 * The line to send. It needs a product or a typed name. A quantity is optional, and when given must be a plain number
 * above zero: a comma is refused, not guessed at, because "1,5" is one and a half to one reader and fifteen to another.
 */
export function padLineBody(draft: PadDraft): { ok: true; body: PadLineBody } | { ok: false; words: string } {
  const name = draft.item ? cleanDisplayText(draft.item.name, 500) : cleanDisplayText(draft.typed, 500);
  if (!name) return { ok: false, words: 'Say what has run out: pick a product or type its name.' };
  const typedQuantity = draft.quantity.trim();
  let quantity: number | undefined;
  if (typedQuantity) {
    if (!QUANTITY.test(typedQuantity) || Number(typedQuantity) <= 0) {
      return { ok: false, words: 'How many must be a plain number above zero, like 24 or 1.5. Leave it empty if you are not sure.' };
    }
    quantity = Number(typedQuantity);
  }
  const note = draft.note.trim().slice(0, 500);
  return {
    ok: true,
    body: {
      ...(draft.item ? { itemId: draft.item.id } : {}),
      itemName: name,
      ...(quantity !== undefined ? { quantity } : {}),
      ...(note ? { note } : {}),
    },
  };
}
