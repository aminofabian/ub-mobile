import { useEffect, useState } from 'react';
import { invoicesPath, readInvoices, type ApiClient } from '@kiosk/core';

/** How often the badge's count is read again while the Admin screens are open. */
const REFRESH_MS = 60_000;

/**
 * How many counter invoices are still waiting for payment. Null when the answer is not a list the app can read; a badge
 * must never say "0" because the server sent something else.
 */
export function pendingInvoiceCount(raw: unknown): number | null {
  const invoices = readInvoices(raw);
  if (invoices === null) return null;
  return invoices.reduce((count, invoice) => count + (invoice.state === 'pending_payment' ? 1 : 0), 0);
}

/**
 * The pending-invoice count behind the badge on More. Invoices live inside More now (the bar keeps five places), so the
 * badge is how the owner knows a counter invoice is waiting without opening More first. It is one read of a list the
 * Invoices screen already asks for; a failure leaves the badge as it was rather than showing a wrong number.
 */
export function usePendingInvoiceCount(api: ApiClient, branchId: string, enabled: boolean): number | null {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    if (!enabled) {
      setCount(null);
      return;
    }
    let alive = true;
    const read = () => {
      api
        .get<unknown>(invoicesPath(branchId))
        .then((raw) => {
          const next = pendingInvoiceCount(raw);
          if (alive && next !== null) setCount(next);
        })
        .catch(() => undefined);
    };
    read();
    const timer = setInterval(read, REFRESH_MS);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [api, branchId, enabled]);

  return count;
}
