import type { RefreshOutcome } from './auth-service';

/**
 * What a launch does with the session this phone kept for a shop.
 *
 * - `restored` — the refresh landed, so the person is picked up where they left off.
 * - `none` — nothing was kept, or something else in the app already settled the session.
 * - `expired` — the server refused it. The person is told in words and asked to sign in.
 * - `offline` — no answer. Being unreachable is not being signed out, so the session is left alone.
 */
export type RestoreOutcome = 'restored' | 'none' | 'expired' | 'offline';

/**
 * The meaning of a refresh answer at launch. Pure, and free of native imports, so the rules are tested without a
 * network or a phone: the token the phone held decides whether a refusal is "you were signed out" or "there was
 * nothing to restore".
 */
export function restoreOutcomeFor(outcome: RefreshOutcome, hadToken: boolean): RestoreOutcome {
  if (outcome.kind === 'ok') return 'restored';
  if (outcome.kind === 'network') return 'offline';
  // Something else in the app signed in, signed out or left the shop while this was out; its answer stands.
  if (outcome.kind === 'superseded') return 'none';
  return hadToken ? 'expired' : 'none';
}
