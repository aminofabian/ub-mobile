/**
 * The words that greet someone coming back: the time of day, and their first name when the phone knows it.
 *
 * The name comes from the people who have signed in on this phone at this shop, never from a guess. On a phone that
 * does not know who is coming back, the greeting is for no one in particular rather than for the wrong person.
 *
 * No imports, so node can test it directly.
 */
export function greetingAt(hour: number): 'Good morning' | 'Good afternoon' | 'Good evening' {
  if (hour >= 4 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  return 'Good evening';
}

/** The first word of a name, tidied, or empty: an email address, or nothing at all, is not a name to greet by. */
export function greetName(name: string | null | undefined): string {
  const first = (name ?? '').trim().split(/\s+/)[0] ?? '';
  return first.includes('@') || first.length > 24 ? '' : first;
}

/** "Good afternoon, Fabian" or just "Good afternoon". */
export function greet(hour: number, name?: string | null): string {
  const first = greetName(name);
  return first ? `${greetingAt(hour)}, ${first}` : greetingAt(hour);
}

/** What the opening screen says while a returning person's session is picked up. */
export function welcomeBack(name?: string | null): string {
  const first = greetName(name);
  return first ? `Welcome back, ${first}` : 'Welcome back';
}
