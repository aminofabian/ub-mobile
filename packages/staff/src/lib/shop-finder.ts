import { cleanSearchText, MIN_SEARCH_LENGTH, parseStoreInput } from '@kiosk/core';

/**
 * What a person typed into the one "find your shop" box, read as what they most likely meant.
 *
 * Nobody should have to know what kind of thing they are holding. A staff member may know the shop's name, the address
 * on its website, or only their own email. The box takes any of them, and this decides
 * what to do with it. It is plain reading with no request in it, so the guessing can be tested.
 */
export type Typed =
  | { kind: 'empty' }
  /** A whole email address: the shop it belongs to is looked up. */
  | { kind: 'email'; email: string }
  /** The start of an email: nothing is looked up until it is whole. */
  | { kind: 'email_started' }
  /** A web address ("shop.example.com", "https://acme.kiosk.ke/…"): opened as typed. */
  | { kind: 'address'; host: string }
  /**
   * Words: the directory is searched for a shop by that name. When the words could also be the shop's short web name
   * (`slug`), that is offered when the search finds nothing, for a shop the directory does not list. A shop's short
   * poster code is not read here: the server has no lookup for one yet, so offering it would be a dead end.
   */
  | { kind: 'name'; text: string; slug: string | null };

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@.]{2,24}$/;

export function readTyped(input: string): Typed {
  const text = cleanSearchText(input);
  if (!text) return { kind: 'empty' };
  if (text.includes('@')) {
    const email = text.replace(/\s+/g, '').toLowerCase();
    return EMAIL.test(email) ? { kind: 'email', email } : { kind: 'email_started' };
  }
  const query = parseStoreInput(text);
  if (query?.kind === 'host') return { kind: 'address', host: query.host };
  return { kind: 'name', text, slug: query?.kind === 'slug' ? query.slug : null };
}

/** Whether there is enough typed to search the directory by name. */
export function searchable(typed: Typed): typed is Extract<Typed, { kind: 'name' }> {
  return typed.kind === 'name' && typed.text.length >= MIN_SEARCH_LENGTH;
}

/** One quiet line under the box that says what will happen, so the box never feels like a guess. */
export function typedHint(typed: Typed): string {
  switch (typed.kind) {
    case 'empty':
      return 'Type the shop’s name, its web address, or your work email.';
    case 'email_started':
      return 'Finish your email and we will find the shop it belongs to.';
    case 'email':
      return 'We will find the shop this email works at.';
    case 'address':
      return 'That looks like a web address. We will open the shop that lives there.';
    case 'name':
      return typed.text.length < MIN_SEARCH_LENGTH ? 'Keep typing…' : 'Shops with that name show below. Tap yours.';
  }
}

/** The two letters on a shop's plaque when it has no logo. */
export function shopInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return ((words[0]?.[0] ?? 'K') + (words[1]?.[0] ?? words[0]?.[1] ?? '')).toUpperCase();
}
