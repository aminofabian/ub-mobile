import React, { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { useFonts } from 'expo-font';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  SchibstedGrotesk_400Regular,
  SchibstedGrotesk_500Medium,
  SchibstedGrotesk_600SemiBold,
  SchibstedGrotesk_700Bold,
  SchibstedGrotesk_800ExtraBold,
} from '@expo-google-fonts/schibsted-grotesk';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { BarcodeScanner, QrScanner } from '@kiosk/barcode';
import { CashierApp } from '@kiosk/cashier/src/CashierApp';
import { exportUnsent } from '@kiosk/cashier/src/lib/export-unsent';
import { forgetTillData } from '@kiosk/cashier/src/lib/forget-till';
import { dropTenantKeepers, type StaffApp, type StaffUser } from '@kiosk/core';
import { DM_SANS, StaffShell, type PairScannerRenderer, type ScannerRenderer, type StaffSession } from '@kiosk/staff';
import { GroceryApp } from '@kiosk/grocery/src/GroceryApp';
import { StockApp } from '@kiosk/stock/src/StockApp';
import { setupNotifications } from '@kiosk/notifications';
import * as Notifications from 'expo-notifications';
import { OwnerNavigator } from './navigation/OwnerNavigator';
import { API_BASE_URL } from './lib/config';
import { ALSO_CARRIED, homeFor } from './lib/home';
import { MART } from './theme/mart';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

// Drawn only when the person chooses to scan a pairing QR: the camera is asked for then, not at start.
const renderPairScanner: PairScannerRenderer = (props) => <QrScanner {...props} />;

/**
 * Whether this person will sell from this phone as their job. Only they are asked whether the phone is still a
 * registered till: an owner here for the reports must not be kept out because a phone was taken off as a till.
 */
const worksTheTill = (user: StaffUser): boolean => homeFor(user.permissions).home === 'cashier';

/** A shop that takes this phone off as a till: let go of what every carried set of screens kept for it. Must not throw. */
const forgetShop = (shopId: string): void => {
  void forgetTillData(shopId);
  try {
    dropTenantKeepers(shopId);
  } catch {
    // What could not be dropped is keyed by shop and is not read for another one.
  }
};

// Drawn only when the person taps Scan on an item or a stock take line: the camera is asked for then, not at start.
const renderItemScanner: ScannerRenderer = ({ onBarcode, onClose }) => (
  <BarcodeScanner onBarcode={({ value }) => onBarcode(value)} onClose={onClose} />
);

/**
 * What a signed-in person sees. This app carries the owner's screens, the till, the Grocery counter and the Stock
 * screens. A person lands on the screens of their own job (`homeFor`): someone who runs the shop gets the Admin screens
 * and may open the others from More; a cashier gets the till, a clerk the counter and a stock manager the Stock
 * screens, and nothing else. Each set of screens is a whole of its own, with its own
 * navigation, so only one is ever mounted.
 */
function Signed({ session }: { session: StaffSession }) {
  const { api, user } = session;

  useEffect(() => {
    void setupNotifications(api);
  }, [api]);

  const plan = useMemo(() => homeFor(user.permissions), [user.permissions]);
  const [showing, setShowing] = useState<StaffApp>(plan.home);
  // A different person, or a role that changed, starts from their own home again.
  useEffect(() => setShowing(plan.home), [plan.home]);

  // A push is about the shop, and only the Admin screens know how to open the part it names. If the person is in the
  // till, the counter or the stock room when they tap one, bring the Admin screens back; the router inside
  // `OwnerNavigator` then opens the tab or the More screen the notice is about. Without this, a tap while the till was
  // open was simply lost.
  const notificationTap = Notifications.useLastNotificationResponse();
  useEffect(() => {
    if (!notificationTap) return;
    if (notificationTap.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
    if (plan.home === 'admin') setShowing('admin');
  }, [notificationTap, plan.home]);

  // What is on screen is always something this person may have: their home, or one of the others they are offered. If
  // their permissions change while another set of screens is open, they are back on their home at the next draw, not
  // left on screens they no longer fit.
  const shown: StaffApp = showing === plan.home || plan.others.includes(showing) ? showing : plan.home;

  // Only someone who came from the Admin screens has anywhere to go back to. Kept the same between draws, so the
  // screens that hold it are not redrawn for nothing.
  const leave = useMemo(
    () => (plan.home === 'admin' ? { leave: { label: 'Back to Admin', go: () => setShowing('admin') } } : {}),
    [plan.home]
  );
  if (shown === 'stock') return <StockApp session={session} renderScanner={renderItemScanner} {...leave} />;
  if (shown === 'grocery') return <GroceryApp session={session} renderScanner={renderItemScanner} {...leave} />;
  if (shown === 'cashier') return <CashierApp session={session} {...leave} />;
  return (
    <OwnerNavigator
      session={session}
      {...(plan.others.includes('stock') ? { onOpenStockRoom: () => setShowing('stock') } : {})}
      {...(plan.others.includes('grocery') ? { onOpenCounter: () => setShowing('grocery') } : {})}
      {...(plan.others.includes('cashier') ? { onOpenTill: () => setShowing('cashier') } : {})}
    />
  );
}

export function App() {
  // The typeface is bundled, so this resolves in a frame or two. If it ever fails the app still
  // opens, in the system face.
  const [fontsLoaded, fontsError] = useFonts({
    ...DM_SANS,
    SchibstedGrotesk_400Regular,
    SchibstedGrotesk_500Medium,
    SchibstedGrotesk_600SemiBold,
    SchibstedGrotesk_700Bold,
    SchibstedGrotesk_800ExtraBold,
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });
  if (!fontsLoaded && !fontsError) {
    return <View style={{ flex: 1, backgroundColor: MART.paper }} />;
  }

  return (
    // The shop pulse and every sheet read the safe-area insets, and they sit outside the navigator's own provider.
    // Swiped rows need this at the root: without it a drag does nothing and says nothing.
    <GestureHandlerRootView style={{ flex: 1 }}>
    <SafeAreaProvider>
      <StaffShell
        app="admin"
        alsoFits={ALSO_CARRIED}
        baseURL={API_BASE_URL}
        allowPassword
        isTill={worksTheTill}
        exportUnsent={exportUnsent}
        onRemoved={forgetShop}
        renderScanner={renderPairScanner}
        // An owner's phone is theirs: it opens on the shop they left, not on a PIN pad. The till, the counter and the
        // back room keep signing in, because the next person to hold them is somebody else.
        rememberSession
        // The owner's app is where a new shop can be opened from a phone.
        allowShopSignUp
      >
        {(session) => <Signed session={session} />}
      </StaffShell>
    </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
