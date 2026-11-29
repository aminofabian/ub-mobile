import React from 'react';
import type { ScannerRenderer, StaffSession } from '@kiosk/staff';
import { AppNavigator } from './navigation/AppNavigator';
import { CountSenderProvider } from './lib/sender';
import { StockSessionProvider, type StockLeave } from './lib/session';

/**
 * The Stock screens for a signed-in person at a branch: everything this app shows after the sign-in.
 *
 * It is its own piece so that it can be opened from two places: this app's own start, and the Admin app, which carries
 * the Stock screens for the people whose job is stock. Whoever opens it has already signed the person in and found their
 * branch; this only needs the session, the camera when the build has one, and a way back when there is somewhere to go
 * back to.
 */
export function StockApp({ session, renderScanner, leave }: { session: StaffSession; renderScanner?: ScannerRenderer; leave?: StockLeave }) {
  return (
    <StockSessionProvider session={session} {...(renderScanner ? { renderScanner } : {})} {...(leave ? { leave } : {})}>
      <CountSenderProvider>
        <AppNavigator />
      </CountSenderProvider>
    </StockSessionProvider>
  );
}
