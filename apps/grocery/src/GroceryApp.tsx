import React from 'react';
import type { ScannerRenderer, StaffSession } from '@kiosk/staff';
import { AppNavigator } from './navigation/AppNavigator';
import { ForwardSenderProvider } from './lib/sender';
import { GrocerySessionProvider, type GroceryLeave } from './lib/session';

/**
 * The Grocery counter's screens for a signed-in person at a branch: everything this app shows after the sign-in.
 *
 * It is its own piece so that it can be opened from two places: this app's own start, and the Admin app, which carries
 * these screens for the clerks. Whoever opens it has already signed the person in and found their branch; this needs
 * the session, the camera when the build has one, and a way back when there is somewhere to go back to.
 */
export function GroceryApp({ session, renderScanner, leave }: { session: StaffSession; renderScanner?: ScannerRenderer; leave?: GroceryLeave }) {
  return (
    <GrocerySessionProvider session={session} {...(renderScanner ? { renderScanner } : {})} {...(leave ? { leave } : {})}>
      <ForwardSenderProvider>
        <AppNavigator />
      </ForwardSenderProvider>
    </GrocerySessionProvider>
  );
}
