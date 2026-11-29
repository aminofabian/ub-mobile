/**
 * An amount of money, split into the parts a screen sets differently.
 *
 * A price is the most-read thing in the app, and most of "KES 455.00" is not the price: the currency is the same on
 * every line and the cents are nearly always nothing. So the currency is set small and quiet, the shillings carry the
 * weight, and cents appear only when there are some. Nothing is rounded: an amount with cents always shows them.
 *
 * No imports, so node can test it directly.
 */
export type MoneyParts = {
  /** "-" for an amount below zero, otherwise empty. */
  sign: '' | '-';
  /** "KES". */
  unit: string;
  /** Whole shillings with thousands separators: "1,234". */
  whole: string;
  /** ".50", or empty when the cents are zero. */
  cents: string;
};

function group(digits: string): string {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** The parts of an amount given in cents. Cents that are not a whole number are rounded to the nearest one. */
export function moneyParts(cents: number): MoneyParts {
  const all = Math.round(Math.abs(Number.isFinite(cents) ? cents : 0));
  const rest = all % 100;
  return {
    sign: cents < 0 && all > 0 ? '-' : '',
    unit: 'KES',
    whole: group(String(Math.floor(all / 100))),
    cents: rest === 0 ? '' : `.${String(rest).padStart(2, '0')}`,
  };
}

const WRITTEN = /^(-)?\s*KES\s*(-)?([\d,]+)(?:\.(\d{2}))?$/;

/**
 * The parts of an amount that is already written out ("KES 4,385.00"), or null when the text is not one: a dash for
 * "not known", a count, a sentence. Screens that hold their figures as words use this, so they can set an amount well
 * without being rewritten to carry numbers.
 */
export function moneyPartsFromText(text: string): MoneyParts | null {
  const match = WRITTEN.exec(text.trim());
  if (!match) return null;
  const [, before, after, whole = '0', cents] = match;
  return { sign: before || after ? '-' : '', unit: 'KES', whole, cents: cents && cents !== '00' ? `.${cents}` : '' };
}

/** The amount as one plain string, for a screen reader or a line of text: "KES 1,234" or "KES 1,234.50". */
export function moneyWords(parts: MoneyParts): string {
  return `${parts.unit} ${parts.sign}${parts.whole}${parts.cents}`;
}
