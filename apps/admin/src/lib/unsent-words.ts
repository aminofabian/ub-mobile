/**
 * What the Admin screens say about sales still waiting on this phone.
 *
 * The till sends its queue only while its own screens are open (ADR 0056). An owner who rings up a sale with no
 * connection and comes back to the Admin screens has left it waiting, and Today's figures do not include it. This is
 * the line that says so, for as long as it is true, and it says nothing at all when nothing is waiting.
 *
 * No imports, so node can test it directly.
 */
export type UnsentCount = { total: number; needsAttention: number };

export type UnsentLine = {
  /** `warn` when a sale cannot go by itself and a person has to look. */
  tone: 'info' | 'warn';
  words: string;
  /** The words on the way out, when there is a till to open. */
  action: string;
};

export function unsentLine(count: UnsentCount | null): UnsentLine | null {
  const total = count && Number.isFinite(count.total) ? Math.max(0, Math.floor(count.total)) : 0;
  if (total === 0) return null;
  const stuck = Math.min(total, Math.max(0, Math.floor(count?.needsAttention ?? 0)));
  const sales = total === 1 ? '1 sale is' : `${total} sales are`;
  if (stuck > 0) {
    return {
      tone: 'warn',
      words: `${sales} still on this phone, and ${stuck === 1 ? '1 needs' : `${stuck} need`} you to look.`,
      action: 'Open the till',
    };
  }
  return { tone: 'info', words: `${sales} waiting to send. Today's figures do not count ${total === 1 ? 'it' : 'them'} yet.`, action: 'Send from the till' };
}
