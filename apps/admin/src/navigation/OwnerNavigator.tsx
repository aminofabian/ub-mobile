import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';
import * as Notifications from 'expo-notifications';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNavigationContainerRef, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { ApiClient } from '@kiosk/core';
import { martTabOptions, type IconSpec } from '@kiosk/nav';
import { OrderPadScreen, OrdersScreen, padAccess, ReceiveOrderScreen, ReceiveScreen } from '@kiosk/orders';
import { createRealtimeClient } from '@kiosk/realtime';
import { SetStockScreen, WorkTallyNotes, type StaffSession } from '@kiosk/staff';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { feel } from '@kiosk/cashier/src/lib/feel';
import { API_BASE_URL } from '../lib/config';
import { emitLiveRefresh, type LiveTopic } from '../lib/live-refresh';
import { moreSections, ownerAccess, visibleTabs, type OwnerAccess, type OwnerPlace, type OwnerTab } from '../lib/owner-access';
import { usePendingInvoiceCount } from '../lib/pending-invoices';
import { shiftsOffered } from '../lib/shifts';
import { OwnerCreditScreen } from '../screens/owner/OwnerCreditScreen';
import { OwnerCreditTabScreen } from '../screens/owner/OwnerCreditTabScreen';
import { OwnerDrawoutsScreen } from '../screens/owner/OwnerDrawoutsScreen';
import { OwnerMoreScreen } from '../screens/owner/OwnerMoreScreen';
import { OwnerOrdersScreen } from '../screens/owner/OwnerOrdersScreen';
import { OwnerBranchesScreen } from '../screens/owner/OwnerBranchesScreen';
import { OwnerCatalogueScreen } from '../screens/owner/OwnerCatalogueScreen';
import { OwnerProductScreen } from '../screens/owner/OwnerProductScreen';
import { OwnerReportsScreen } from '../screens/owner/OwnerReportsScreen';
import { OwnerSettingsScreen } from '../screens/owner/OwnerSettingsScreen';
import { OwnerShiftScreen } from '../screens/owner/OwnerShiftScreen';
import { OwnerShiftsScreen } from '../screens/owner/OwnerShiftsScreen';
import { OwnerStaffScreen } from '../screens/owner/OwnerStaffScreen';
import { OwnerStockScreen } from '../screens/owner/OwnerStockScreen';
import { UnsentBar } from '../components/UnsentBar';
import { OwnerLookScreen } from '../screens/owner/OwnerLookScreen';
import { OwnerSupplierScreen } from '../screens/owner/OwnerSupplierScreen';
import { InvoicesScreen } from '../screens/InvoicesScreen';
import { SellScreen } from '../screens/SellScreen';
import { TodayScreen } from '../screens/owner/TodayScreen';
import { FONT, MART } from '../theme/mart';
import { ensurePushChannels } from '../lib/push-channels';
import { ConfirmProvider } from '../components/confirm';
import { NotificationTapRouter } from './NotificationTapRouter';
import { OwnerTabBar } from './OwnerTabBar';
import { ShopPulse } from './ShopPulse';
import type { OwnerStackParamList, OwnerTabParamList } from './owner-types';

const NAV_THEME = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    // Read when the navigation draws, not when this file loads: the tint follows the shop that is open.
    get primary(): string {
      return MART.fallbackPrimary;
    },
    background: MART.paper,
    card: MART.paper,
    text: MART.ink,
    border: MART.border,
  },
};

const screenChrome = {
  headerStyle: { backgroundColor: MART.paper },
  headerShadowVisible: false,
  headerTintColor: MART.ink,
  // The arrow alone: the label would name the tab bar's container ("Main"), which means nothing to the person.
  headerBackButtonDisplayMode: 'minimal',
  headerTitleStyle: { fontFamily: FONT.bold, fontSize: 18, color: MART.ink },
  contentStyle: { backgroundColor: MART.paper },
} as const;

const TAB_ICONS: Record<OwnerTab, IconSpec> = {
  Sell: { rest: 'pricetag-outline', live: 'pricetag' },
  Today: { rest: 'pulse-outline', live: 'pulse' },
  Orders: { rest: 'cart-outline', live: 'cart' },
  Stock: { rest: 'cube-outline', live: 'cube' },
  // The ellipsis has no outline face; the same mark simply takes the active tint.
  More: { rest: 'ellipsis-horizontal', live: 'ellipsis-horizontal' },
};

const TAB_TITLES: Record<OwnerTab, string> = {
  Sell: 'Sell',
  Today: 'Today',
  Orders: 'Orders',
  Stock: 'Stock',
  More: 'More',
};

const Tab = createBottomTabNavigator<OwnerTabParamList>();
const Stack = createNativeStackNavigator<OwnerStackParamList>();

/** A notice while the app is open is our own card. In the background, the phone shows it. */
function showAlertsWhileOpen(): void {
  void ensurePushChannels();
  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => {
        const here = AppState.currentState === 'active';
        return {
          shouldShowBanner: !here,
          shouldShowList: true,
          shouldPlaySound: true,
          shouldSetBadge: false,
        };
      },
    });
  } catch {
    // Alerts are an extra. An app that cannot set them up still works.
  }
}

type Go = {
  place: (place: OwnerPlace) => void;
};

type Shop = {
  api: ApiClient;
  /** The shop's id, for today's tally on this phone. */
  tenantId: string;
  name: string;
  host: string;
  branchId: string;
  branchName: string | null;
  shiftsDisabled: boolean;
};

/**
 * The Owner app: Today, web orders, stock, credit and More, with the screens those open above them. A person sees the
 * tabs their role allows and no others (`visibleTabs`), and each screen asks the server for what it needs, so a part
 * a role may not see costs no request. The sign-in, the check that the app fits the person and the choice of branch
 * are `StaffShell`'s, and have happened before this is drawn.
 */
export function OwnerNavigator({
  session,
  onOpenStockRoom,
  onOpenCounter,
  onOpenTill,
}: {
  session: StaffSession;
  /** Opens the Stock screens, for someone whose permissions cover them. */
  onOpenStockRoom?: () => void;
  /** Opens the Grocery counter's screens, for someone whose permissions cover them. */
  onOpenCounter?: () => void;
  /** Opens the full till, for someone whose permissions cover it. */
  onOpenTill?: () => void;
}) {
  const { api, tenant, user, branchId, branchName, shiftsDisabled, signOut, refreshShop, wearLookNow } = session;
  const access = useMemo(() => ownerAccess(user), [user]);
  const tabs = useMemo(() => visibleTabs(access), [access]);
  const pad = useMemo(() => padAccess(user.permissions), [user.permissions]);
  const navigationRef = useMemo(() => createNavigationContainerRef<OwnerStackParamList>(), []);
  const insets = useSafeAreaInsets();
  const [ready, setReady] = useState(false);

  useEffect(showAlertsWhileOpen, []);

  // Live updates: the backend already broadcasts sale.completed, supply.posted and the grocery-invoice
  // events to the "pos" channel (an owner has sales.read, so the ticket carries it). We connect, and when
  // one of these fires we nudge the open screen to re-read the figure it affects. Events can arrive in a
  // burst (several sales at once), so a nudge waits a moment and coalesces them into one refresh.
  useEffect(() => {
    const client = createRealtimeClient(API_BASE_URL, api);
    const timers: Partial<Record<LiveTopic, ReturnType<typeof setTimeout>>> = {};
    const nudge = (topic: LiveTopic) => {
      if (timers[topic]) return;
      timers[topic] = setTimeout(() => {
        timers[topic] = undefined;
        emitLiveRefresh(topic);
      }, 600);
    };
    const subs = [
      client.subscribe('sale.completed', () => nudge('sales')),
      client.subscribe('supply.posted', () => nudge('suppliers')),
      client.subscribe('grocery.invoice.paid', () => nudge('suppliers')),
      client.subscribe('grocery.invoice.created', () => nudge('suppliers')),
      client.subscribe('grocery.invoice.cancelled', () => nudge('suppliers')),
    ];
    void client.connect();
    return () => {
      for (const unsub of subs) unsub();
      for (const t of Object.values(timers)) if (t) clearTimeout(t);
      client.disconnect();
    };
  }, [api]);

  const shop = useMemo<Shop>(
    () => ({ api, tenantId: tenant.businessId, name: tenant.displayName, host: tenant.host, branchId, branchName, shiftsDisabled }),
    [api, tenant.businessId, tenant.displayName, tenant.host, branchId, branchName, shiftsDisabled]
  );

  const sections = useMemo(() => moreSections(access), [access]);
  // A shop without shifts, or a role that may not read them, gets no way to the Shifts screen and no screen.
  const showShifts = shiftsOffered(access, shiftsDisabled);
  // Invoices live inside More, so More carries their count; see `usePendingInvoiceCount`.
  const pendingInvoices = usePendingInvoiceCount(api, branchId, access.invoices);

  const openPlace = useCallback<Go['place']>(
    (place) => {
      if (!navigationRef.isReady()) return;
      // Invoices, Credit and Drawouts are not tabs; they are ordinary screens above them, reached from More.
      if (place === 'Invoices' || place === 'Credit' || place === 'Drawouts') {
        if (!sections.includes(place)) {
          navigationRef.navigate('Main', { screen: 'Today' }, { pop: true });
          return;
        }
        navigationRef.navigate(place);
        return;
      }
      navigationRef.navigate('Main', { screen: place }, { pop: true });
    },
    [navigationRef, sections]
  );

  return (
    <ConfirmProvider>
      <NavigationContainer ref={navigationRef} theme={NAV_THEME} onReady={() => setReady(true)}>
      <NotificationTapRouter ready={ready} navigationRef={navigationRef} tabs={tabs} sections={sections} />
      <ShopPulse onOpen={openPlace} />
      <Stack.Navigator screenOptions={screenChrome}>
        <Stack.Screen name="Main" options={{ headerShown: false }}>
          {() => (
            <MainTabs
              shop={shop}
              access={access}
              tabs={tabs}
              personName={(typeof user.name === 'string' ? user.name.trim() : '') || user.email || 'Signed in'}
              greetingName={typeof user.name === 'string' ? user.name.trim() : ''}
              roleName={user.roleName || ''}
              openPlace={openPlace}
              moreBadge={pendingInvoices ?? undefined}
              onSignOut={signOut}
              {...(onOpenStockRoom ? { onOpenStockRoom } : {})}
              {...(onOpenCounter ? { onOpenCounter } : {})}
              {...(onOpenTill ? { onOpenTill } : {})}
              open={{
                receive: () => navigationRef.isReady() && navigationRef.navigate('ReceiveOrders'),
                orderFromSuppliers: () => navigationRef.isReady() && navigationRef.navigate('OrderPortal'),
                item: (itemId) => navigationRef.isReady() && navigationRef.navigate('SetStock', { itemId }),
                tab: (found) =>
                  navigationRef.isReady() &&
                  navigationRef.navigate('CreditTab', { customerId: found.customerId, name: found.name, owedCents: found.owedCents, phone: found.phone }),
                invoices: () => navigationRef.isReady() && navigationRef.navigate('Invoices'),
                credit: () => navigationRef.isReady() && navigationRef.navigate('Credit'),
                staff: () => navigationRef.isReady() && navigationRef.navigate('Staff'),
                reports: () => navigationRef.isReady() && navigationRef.navigate('Reports'),
                products: () => navigationRef.isReady() && navigationRef.navigate('Catalogue'),
                ...(pad.read || pad.manage ? { orderPad: () => navigationRef.isReady() && navigationRef.navigate('OrderPad') } : {}),
                supplier: (supplier) => navigationRef.isReady() && navigationRef.navigate('Supplier', supplier),
                ...(access.look ? { look: () => navigationRef.isReady() && navigationRef.navigate('Look') } : {}),
                ...(showShifts ? { shifts: () => navigationRef.isReady() && navigationRef.navigate('Shifts') } : {}),
                ...(access.approveDrawouts ? { drawouts: () => navigationRef.isReady() && navigationRef.navigate('Drawouts') } : {}),
                settings: () => navigationRef.isReady() && navigationRef.navigate('Settings'),
              }}
            />
          )}
        </Stack.Screen>
        {/* These two used to be tabs. They are still one tap from More, and a push about either opens them here. */}
        <Stack.Screen name="Invoices" options={{ title: 'Invoices' }}>
          {() => <InvoicesScreen api={api} branchId={branchId} />}
        </Stack.Screen>
        <Stack.Screen name="Credit" options={{ title: 'Credit' }}>
          {({ navigation }) => (
            <OwnerCreditScreen
              api={api}
              onOpenTab={(found) =>
                navigation.navigate('CreditTab', {
                  customerId: found.customerId,
                  name: found.name,
                  owedCents: found.owedCents,
                  phone: found.phone,
                })
              }
            />
          )}
        </Stack.Screen>
        <Stack.Screen name="SetStock" options={{ title: 'Set stock' }}>
          {({ route }) => <SetStockScreen api={api} branchId={branchId} itemId={route.params.itemId} />}
        </Stack.Screen>
        <Stack.Screen name="CreditTab" options={{ title: 'Credit tab' }}>
          {({ route }) => (
            <OwnerCreditTabScreen
              api={api}
              shopName={shop.name}
              host={shop.host}
              customerId={route.params.customerId}
              name={route.params.name}
              owedCents={route.params.owedCents}
              phone={route.params.phone}
              canRecord={access.recordPayments}
            />
          )}
        </Stack.Screen>
        <Stack.Screen name="OrderPortal" options={{ title: 'Order from suppliers' }}>
          {() => <OrdersScreen api={api} branchId={branchId} />}
        </Stack.Screen>
        <Stack.Screen name="ReceiveOrders" options={{ title: 'Receive a delivery' }}>
          {({ navigation }) => (
            <ReceiveScreen api={api} onOpenOrder={(purchaseOrderId) => navigation.navigate('ReceiveOrderDetail', { purchaseOrderId })} />
          )}
        </Stack.Screen>
        <Stack.Screen name="ReceiveOrderDetail" options={{ title: 'Confirm receipt' }}>
          {({ route, navigation }) => (
            <ReceiveOrderScreen api={api} branchId={branchId} purchaseOrderId={route.params.purchaseOrderId} onDone={() => navigation.goBack()} />
          )}
        </Stack.Screen>
        {/* These three carry their own large in-screen header (ScreenHeader), so the nav bar shows only the
            back control — no duplicate title. The `title` still names the route for screen readers and back. */}
        <Stack.Screen name="Staff" options={{ title: 'Staff', headerTitle: '' }}>
          {() => <OwnerStaffScreen api={api} />}
        </Stack.Screen>
        <Stack.Screen name="Reports" options={{ title: 'Reports', headerTitle: '' }}>
          {() => <OwnerReportsScreen api={api} />}
        </Stack.Screen>
        <Stack.Screen name="Settings" options={{ title: 'Settings', headerTitle: '' }}>
          {() => (
            <OwnerSettingsScreen
              api={api}
              host={tenant.host}
              shopName={tenant.displayName}
              branchName={branchName}
              canChangeSettings={access.look}
              onOpenCatalogue={() => navigationRef.isReady() && navigationRef.navigate('Catalogue')}
              onOpenBranches={() => navigationRef.isReady() && navigationRef.navigate('Branches')}
            />
          )}
        </Stack.Screen>
        <Stack.Screen name="Catalogue" options={{ title: 'Products', headerTitle: '' }}>
          {({ navigation }) => (
            <OwnerCatalogueScreen
              api={api}
              branchId={branchId}
              canEdit={access.editProducts}
              onOpenProduct={(itemId) => navigation.navigate('Product', { itemId })}
              onEditPrice={(itemId) => navigation.navigate('Product', { itemId, open: 'prices' })}
              {...(access.writeStock ? { onSetStock: (itemId: string) => navigation.navigate('SetStock', { itemId }) } : {})}
            />
          )}
        </Stack.Screen>
        <Stack.Screen name="Product" options={{ title: 'Product', headerTitle: '' }} getId={({ params }) => params.itemId}>
          {({ route, navigation }) => (
            <OwnerProductScreen
              api={api}
              branchId={branchId}
              itemId={route.params.itemId}
              {...(route.params.open ? { openOnArrival: route.params.open } : {})}
              canEdit={access.editProducts}
              canSetStock={access.writeStock}
              onOpenProduct={(itemId) => navigation.push('Product', { itemId })}
              onSetStock={(itemId) => navigation.navigate('SetStock', { itemId })}
              onDeleted={() => navigation.goBack()}
            />
          )}
        </Stack.Screen>
        <Stack.Screen name="Supplier" options={{ title: 'Supplier', headerTitle: '' }}>
          {({ route, navigation }) => (
            <OwnerSupplierScreen
              api={api}
              supplierId={route.params.supplierId}
              name={route.params.name}
              canPay={access.paySuppliers}
              onDone={() => navigation.goBack()}
            />
          )}
        </Stack.Screen>
        <Stack.Screen name="OrderPad" options={{ title: 'Order pad', headerTitle: '' }}>
          {() => <OrderPadScreen api={api} branchId={branchId} branchName={branchName} userId={user.id} access={pad} />}
        </Stack.Screen>
        <Stack.Screen name="Look" options={{ title: 'App look', headerTitle: '' }}>
          {() => <OwnerLookScreen api={api} baseURL={API_BASE_URL} shopName={tenant.displayName} onSaved={refreshShop} onWearNow={wearLookNow} />}
        </Stack.Screen>
        <Stack.Screen name="Branches" options={{ title: 'Branches', headerTitle: '' }}>
          {() => <OwnerBranchesScreen api={api} currentBranchId={branchId} />}
        </Stack.Screen>
        {showShifts ? (
          <>
            <Stack.Screen name="Shifts" options={{ title: 'Shifts', headerTitle: '' }}>
              {({ navigation }) => (
                <OwnerShiftsScreen
                  api={api}
                  branchId={branchId}
                  branchName={branchName}
                  onOpenShift={(shift) => navigation.navigate('Shift', shift)}
                  {...(access.approveDrawouts ? { onOpenDrawouts: () => navigation.navigate('Drawouts') } : {})}
                />
              )}
            </Stack.Screen>
            <Stack.Screen name="Shift" options={{ title: 'Shift', headerTitle: '' }} getId={({ params }) => params.shiftId}>
              {({ route, navigation }) => (
                <OwnerShiftScreen
                  api={api}
                  shiftId={route.params.shiftId}
                  cashierName={route.params.cashierName}
                  tillLabel={route.params.tillLabel}
                  onOpenShift={(shiftId) => navigation.push('Shift', { shiftId, cashierName: 'Shift', tillLabel: null })}
                />
              )}
            </Stack.Screen>
          </>
        ) : null}
        {/* Not tied to shifts being on: a shop without shifts still has drawouts, on the till's hidden shift. */}
        {access.approveDrawouts ? (
          <Stack.Screen name="Drawouts" options={{ title: 'Drawouts', headerTitle: '' }}>
            {() => <OwnerDrawoutsScreen api={api} />}
          </Stack.Screen>
        ) : null}
      </Stack.Navigator>
    </NavigationContainer>
    {/* Today's milestones from the Sell tab. The Paid moment already marks every sale, so only milestones get a note. */}
    <WorkTallyNotes
      desk="till"
      tenantId={tenant.businessId}
      branchId={branchId}
      topInset={insets.top}
      milestonesOnly
      onMilestone={feel.success}
    />
    </ConfirmProvider>
  );
}

type Opener = {
  receive: () => void;
  orderFromSuppliers: () => void;
  item: (itemId: string) => void;
  tab: (tab: { customerId: string; name: string; owedCents: number; phone: string | null }) => void;
  /** Opens the counter's invoices, which sit in More so the bar stays at five places. */
  invoices: () => void;
  /** Opens the credit book, which sits in More so the bar stays at five places. */
  credit: () => void;
  staff: () => void;
  reports: () => void;
  products: () => void;
  /** Absent when the person's permissions do not cover the order pad. */
  orderPad?: () => void;
  look?: () => void;
  /** Absent when the shop runs without shifts or the person may not read them. */
  shifts?: () => void;
  /** Absent when the person may not approve drawouts. */
  drawouts?: () => void;
  supplier: (supplier: { supplierId: string; name: string }) => void;
  settings: () => void;
};

function MainTabs({
  shop,
  access,
  tabs,
  personName,
  greetingName,
  roleName,
  openPlace,
  moreBadge,
  onSignOut,
  onOpenStockRoom,
  onOpenCounter,
  onOpenTill,
  open,
}: {
  shop: Shop;
  access: OwnerAccess;
  tabs: readonly OwnerTab[];
  personName: string;
  /** The person's own name and nothing else (never the email or a stand-in), for the greeting on Today. */
  greetingName: string;
  roleName: string;
  openPlace: Go['place'];
  /** Counter invoices waiting for payment. Shown on More, where the invoices live. */
  moreBadge?: number;
  onSignOut: () => Promise<boolean>;
  onOpenStockRoom?: () => void;
  onOpenCounter?: () => void;
  onOpenTill?: () => void;
  open: Opener;
}) {
  const { api, tenantId, name, host, branchId, branchName, shiftsDisabled } = shop;
  return (
    <Tab.Navigator
      // Sales still waiting on this phone are said above the tabs, on every one of them, for as long as they wait.
      tabBar={(props) => (
        <>
          <UnsentBar {...(onOpenTill ? { onOpenTill } : {})} />
          <OwnerTabBar {...props} icons={TAB_ICONS} />
        </>
      )}
      screenOptions={({ route }) => ({
        ...screenChrome,
        // Five places at most, so the labels can be a readable size and follow Dynamic Type again. The old bar held
        // seven, set them at 10.5pt and disabled scaling; "Invoices" still clipped.
        ...martTabOptions<OwnerTab>({
          icons: TAB_ICONS,
          backgroundColor: MART.paper,
          borderColor: MART.border,
          labelSize: 11,
        })({ route }),
        // A change of place is a soft horizontal shift, not a hard cut.
        animation: 'shift',
      })}
    >
      {tabs.includes('Sell') ? (
        <Tab.Screen name="Sell" options={{ title: TAB_TITLES.Sell }}>
          {() => (
            <SellScreen
              api={api}
              tenantId={tenantId}
              shopName={name}
              branchId={branchId}
              canCredit={access.credit}
            />
          )}
        </Tab.Screen>
      ) : null}
      {tabs.includes('Today') ? (
        <Tab.Screen name="Today" options={{ title: TAB_TITLES.Today }}>
          {() => (
            <TodayScreen
              api={api}
              shopName={name}
              personName={greetingName}
              branchId={branchId}
              branchName={branchName}
              shiftsDisabled={shiftsDisabled}
              access={access}
              onOpenTab={openPlace}
              onReceive={open.receive}
              onOpenSupplier={open.supplier}
              {...(open.shifts ? { onOpenShifts: open.shifts } : {})}
              {...(open.drawouts ? { onOpenDrawouts: open.drawouts } : {})}
            />
          )}
        </Tab.Screen>
      ) : null}
      {tabs.includes('Orders') ? (
        <Tab.Screen name="Orders" options={{ title: TAB_TITLES.Orders }}>
          {() => <OwnerOrdersScreen api={api} />}
        </Tab.Screen>
      ) : null}
      {tabs.includes('Stock') ? (
        <Tab.Screen name="Stock" options={{ title: TAB_TITLES.Stock }}>
          {() => <OwnerStockScreen api={api} branchId={branchId} branchName={branchName} access={access} onOpenItem={open.item} />}
        </Tab.Screen>
      ) : null}
      <Tab.Screen
        name="More"
        options={{
          title: TAB_TITLES.More,
          // Only the invoices waiting for payment are counted. A zero is no badge at all; a large count is capped so it
          // does not run into the tab's label.
          ...(moreBadge && moreBadge > 0 ? { tabBarBadge: moreBadge > 9 ? '9+' : moreBadge } : {}),
        }}
      >
        {() => (
          <OwnerMoreScreen
            shopName={name}
            host={host}
            personName={personName}
            roleName={roleName}
            branchName={branchName}
            access={access}
            onReceive={open.receive}
            onOrderFromSuppliers={open.orderFromSuppliers}
            onOpenStaff={open.staff}
            onOpenReports={open.reports}
            onOpenProducts={open.products}
            onOpenInvoices={open.invoices}
            onOpenCredit={open.credit}
            {...(open.orderPad ? { onOpenOrderPad: open.orderPad } : {})}
            {...(open.look ? { onOpenLook: open.look } : {})}
            {...(open.shifts ? { onOpenShifts: open.shifts } : {})}
            {...(open.drawouts ? { onOpenDrawouts: open.drawouts } : {})}
            {...(onOpenStockRoom ? { onOpenStockRoom } : {})}
            {...(onOpenCounter ? { onOpenCounter } : {})}
            {...(onOpenTill ? { onOpenTill } : {})}
            onOpenSettings={open.settings}
            onSignOut={onSignOut}
          />
        )}
      </Tab.Screen>
    </Tab.Navigator>
  );
}
