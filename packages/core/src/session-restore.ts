import { getRefreshToken } from './auth';
import { refreshAccessToken, type RefreshOutcome } from './auth-service';
import { restoreOutcomeFor, type RestoreOutcome } from './restore-decision';
import type { TenantContext } from './tenant-types';

export { restoreOutcomeFor, type RestoreOutcome } from './restore-decision';

/** An answer this slow is no answer: a launch must not sit on a spinner while a network hangs. */
export const RESTORE_TIMEOUT_MS = 8_000;

/**
 * Picks up the session this phone kept for a shop, if there is one.
 *
 * Reads no password and shows nothing: it asks the server to turn the refresh token already in the keychain into a new
 * access token, and says what happened. A shop with no token on this phone is `none` before any request goes out, so a
 * first visit (or a visit after signing out) never waits on the network.
 *
 * Only a refusal ends the session, and the refresh does that itself. A network that never answered leaves the token
 * where it is, so the next launch is still a returning one.
 */
export async function restoreStaffSession(baseURL: string, tenant: TenantContext): Promise<RestoreOutcome> {
  const token = await getRefreshToken(tenant.businessId);
  if (!token) {
    return 'none';
  }
  const answer = await Promise.race<RefreshOutcome>([
    refreshAccessToken(baseURL, tenant),
    new Promise<RefreshOutcome>((resolve) => {
      setTimeout(() => resolve({ kind: 'network' }), RESTORE_TIMEOUT_MS);
    }),
  ]);
  return restoreOutcomeFor(answer, true);
}
