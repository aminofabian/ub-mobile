import React, { useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { ApiClient } from '@kiosk/core';
import { Chip, FigureRow, Notice, NumberTile, Panel, RecentSalesFeed, Row, SectionHead, SkeletonRows } from '../../components/owner-ui';
import { mapLoaded, type Loaded } from '../../lib/loaded';
import type { OwnerAccess } from '../../lib/owner-access';
import { fetchPendingDrawouts } from '../../lib/drawouts';
import { fetchBreakdown, fetchCreditSummary, fetchOrders, fetchPulse, fetchStockCounts, fetchSupplierBills, fetchSupplies } from '../../lib/owner-api';
import { dayStory, hourWords } from '../../lib/day-story';
import { fetchRecentSales, fetchSalesByHour, isoDaysAgo } from '../../lib/sales-intelligence';
import { kesOrDash } from '../../lib/owner-money';
import { onLiveRefresh } from '../../lib/live-refresh';
import type { Breakdown } from '../../lib/payments';
import { dayBefore, dayWords, type Pulse } from '../../lib/pulse';
import { nairobiDay, owedBySupplier, suppliedOn, SUPPLIES_LIMIT, type Supply } from '../../lib/supplies';
import type { TileView } from '../../lib/today';
import { breakdownLines, creditView, drawoutsView, ordersView, plural, shiftsView, stockView, suppliersOwedView, suppliersView, takingsView } from '../../lib/today';
import { useLoaded } from '../../lib/use-loaded';
import { GUTTER, MART, SPACE, tint } from '../../theme/mart';
import { Appear, MartText } from '../../theme/mart-ui';
import { greet, Money } from '@kiosk/staff';
import { SwipeRow } from '../../components/SwipeRow';

/** The figures are looked at again this often while the screen is open. */
const REFRESH_MS = 60_000;
/** The recent-sales feed is read more often than the figures, so new sales show up quickly. */
const FEED_REFRESH_MS = 20_000;

type Props = {
  api: ApiClient;
  shopName: string;
  /** The name of whoever is signed in, for the greeting. Left out, nobody is named. */
  personName?: string;
  branchId: string;
  branchName: string | null;
  /** The shop runs without shifts: there is no count of open tills to show. */
  shiftsDisabled: boolean;
  access: OwnerAccess;
  onOpenTab: (tab: 'Orders' | 'Stock' | 'Credit') => void;
  onReceive: () => void;
  /** Opens one supplier's unpaid deliveries, where a payment can be written down. */
  onOpenSupplier: (supplier: { supplierId: string; name: string }) => void;
  /** Opens the branch's shifts. Absent when the shop runs without shifts or the person may not read them. */
  onOpenShifts?: () => void;
  /** Opens the drawouts waiting for an OK. Absent when the person may not approve them. */
  onOpenDrawouts?: () => void;
};

/**
 * What the owner wants first: today's takings, the tills that are open, web orders waiting for them, stock that needs
 * buying and what customers owe. Every figure is read on its own, so one that cannot be had never hides the others,
 * and a role that may not see a figure is told so on that figure alone.
 */
export function TodayScreen({ api, shopName, personName, branchId, shiftsDisabled, access, onOpenTab, onReceive, onOpenSupplier, onOpenShifts, onOpenDrawouts }: Props) {
  const [pulling, setPulling] = useState(false);

  const pulse = useLoaded<{ today: Pulse; yesterday: Pulse | null; breakdown: Breakdown | null }>(
    async () => {
      const today = await fetchPulse(api);
      if (today === null) return null;
      const before = dayBefore(today.date);
      let yesterday: Pulse | null = null;
      if (before !== null) {
        try {
          yesterday = await fetchPulse(api, before);
        } catch {
          // Yesterday is only a comparison. Not having it never takes today's figure away.
          yesterday = null;
        }
      }
      let breakdown: Breakdown | null = null;
      try {
        breakdown = await fetchBreakdown(api, today.date);
      } catch {
        // The split is an extra; a figure for takings never waits on it.
        breakdown = null;
      }
      return { today, yesterday, breakdown };
    },
    REFRESH_MS,
    access.takings
  );
  const orders = useLoaded(() => fetchOrders(api), REFRESH_MS, access.orders);
  const drawouts = useLoaded(() => fetchPendingDrawouts(api), REFRESH_MS, access.approveDrawouts);
  const stock = useLoaded(() => fetchStockCounts(api, branchId), REFRESH_MS, access.stock);
  const credit = useLoaded(() => fetchCreditSummary(api), REFRESH_MS, access.credit);
  // The pending-invoice count is only the tile's source for a role that cannot read deliveries. One that can gets the
  // tile from the deliveries, the same figures as the per-supplier list, so the two never disagree.
  const billsWanted = access.receive && !access.supplies;
  const bills = useLoaded(() => fetchSupplierBills(api), REFRESH_MS, billsWanted);
  const supplies = useLoaded(() => fetchSupplies(api), REFRESH_MS, access.supplies);
  const [allOwed, setAllOwed] = useState(false);
  // The sales tape is the closest thing to live: it is read more often than the figures above.
  const recent = useLoaded(() => fetchRecentSales(api), FEED_REFRESH_MS, access.takings);
  // The day by the hour, and the same weekday last week, for the sentence that leads the screen. Last week is one
  // more request and is allowed to fail on its own: without it the day is still described, just not compared.
  const hours = useLoaded(
    async () => {
      const [today, lastWeek] = await Promise.all([fetchSalesByHour(api), fetchSalesByHour(api, isoDaysAgo(7)).catch(() => null)]);
      return today === null ? null : { today, lastWeek };
    },
    FEED_REFRESH_MS,
    access.takings
  );
  const story =
    hours.loaded.state === 'ok'
      ? dayStory({
          hourNow: new Date().getHours(),
          today: hours.loaded.value.today,
          lastWeek: hours.loaded.value.lastWeek,
          weekday: new Date().toLocaleDateString('en-KE', { weekday: 'long' }),
        })
      : null;

  const pull = async () => {
    setPulling(true);
    try {
      await Promise.all([pulse.reload(), orders.reload(), drawouts.reload(), stock.reload(), credit.reload(), bills.reload(), supplies.reload(), recent.reload()]);
    } finally {
      setPulling(false);
    }
  };

  // Live: when a sale or a supplier change arrives over the WebSocket, re-read just the figures it touches,
  // so takings, the sales feed and what is owed to suppliers update without waiting for the next poll.
  useEffect(
    () =>
      onLiveRefresh((topic) => {
        if (topic === 'sales') {
          if (access.takings) {
            void pulse.reload();
            void recent.reload();
          }
        } else if (topic === 'suppliers') {
          if (billsWanted) void bills.reload();
          if (access.supplies) void supplies.reload();
        }
      }),
    // The loaders' reload identities are stable for a given screen instance.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [access.takings, billsWanted, access.supplies]
  );

  const day = pulse.loaded.state === 'ok' ? dayWords(pulse.loaded.value.today.date) : '';
  const anything = access.takings || access.orders || access.stock || access.credit || access.supplies || access.approveDrawouts;
  // "Today" is the shop's own day: the one the server's takings are for when that is known, Nairobi's otherwise.
  const today = pulse.loaded.state === 'ok' ? pulse.loaded.value.today.date : nairobiDay(Date.now());
  const supplied = supplies.loaded.state === 'ok' ? suppliedOn(supplies.loaded.value, today) : null;
  const owed = supplies.loaded.state === 'ok' ? owedBySupplier(supplies.loaded.value) : null;
  const owedShown = owed ? (allOwed ? owed.suppliers : owed.suppliers.slice(0, OWED_SHOWN)) : [];

  // The supporting figures, as one list to read down: only the ones this person's role may see.
  const figures: { label: string; state: Loaded<TileView>; onPress?: () => void; onRetry: () => void }[] = [];
  if (access.takings && !shiftsDisabled) {
    figures.push({
      label: 'Open tills',
      state: mapLoaded(pulse.loaded, (p) => shiftsView(p.today)),
      ...(onOpenShifts ? { onPress: onOpenShifts } : {}),
      onRetry: () => void pulse.reload(),
    });
  }
  if (access.approveDrawouts) {
    figures.push({
      label: 'Drawouts to approve',
      state: mapLoaded(drawouts.loaded, (list) => drawoutsView(list, Date.now())),
      ...(onOpenDrawouts ? { onPress: onOpenDrawouts } : {}),
      onRetry: () => void drawouts.reload(),
    });
  }
  if (access.orders) {
    figures.push({ label: 'Web orders', state: mapLoaded(orders.loaded, ordersView), onPress: () => onOpenTab('Orders'), onRetry: () => void orders.reload() });
  }
  if (access.stock) {
    figures.push({ label: 'Stock to buy', state: mapLoaded(stock.loaded, stockView), onPress: () => onOpenTab('Stock'), onRetry: () => void stock.reload() });
  }
  if (access.credit) {
    figures.push({ label: 'Owed by customers', state: mapLoaded(credit.loaded, creditView), onPress: () => onOpenTab('Credit'), onRetry: () => void credit.reload() });
  }
  if (access.supplies) {
    figures.push({
      label: 'Owed to suppliers',
      state: mapLoaded(supplies.loaded, (read) => suppliersOwedView(owedBySupplier(read))),
      onRetry: () => void supplies.reload(),
    });
  } else if (billsWanted) {
    figures.push({ label: 'Owed to suppliers', state: mapLoaded(bills.loaded, suppliersView), onRetry: () => void bills.reload() });
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={pulling} onRefresh={() => void pull()} />}
    >
      <Appear delay={0} style={{ gap: SPACE.xs }}>
        <MartText variant="meta" color={MART.inkQuiet}>
          {[greet(new Date().getHours(), personName), day].filter(Boolean).join(' · ')}
        </MartText>
        <MartText variant="display" numberOfLines={2}>
          {shopName}
        </MartText>
        {story ? (
          <MartText variant="body" color={MART.inkMuted} style={styles.storyLine}>
            {story.line}
          </MartText>
        ) : null}
      </Appear>

      {!anything ? (
        <Notice tone="info">Your role does not include any of these figures. Ask the owner of the shop to allow them.</Notice>
      ) : null}

      {access.takings ? (
        <Appear delay={70}>
          <NumberTile
            label="Takings today"
            state={mapLoaded(pulse.loaded, (p) => ({ ...takingsView(p.today, p.yesterday), breakdown: breakdownLines(p.breakdown) }))}
            onRetry={pulse.reload}
          />
        </Appear>
      ) : null}

      {story && story.bars.length > 1 && story.firstHour !== null ? (
        <Panel style={styles.dayPanel}>
          <View style={styles.dayHead}>
            <MartText variant="label">Through the day</MartText>
            {story.aside ? (
              <MartText variant="meta" color={MART.inkMuted} numberOfLines={1}>
                {story.aside}
              </MartText>
            ) : null}
          </View>
          <View accessible accessibilityLabel={`Takings by the hour from ${hourWords(story.firstHour)} to now. ${story.aside ?? ''}`}>
            <View style={styles.dayBars}>
              {story.bars.map((cents, index) => {
                const top = Math.max(1, ...story.bars);
                const now = index === story.bars.length - 1;
                return (
                  <View
                    key={index}
                    style={[
                      styles.dayBar,
                      // A quiet hour keeps a sliver, so the row still reads as a run of hours.
                      { height: cents > 0 ? Math.max(6, Math.round((cents / top) * 56)) : 3, backgroundColor: now ? MART.fallbackPrimary : tint(MART.fallbackPrimary, cents > 0 ? 0.4 : 0.16) },
                    ]}
                  />
                );
              })}
            </View>
          </View>
          <View style={styles.dayAxis}>
            <MartText variant="shelf" color={MART.inkQuiet}>
              {hourWords(story.firstHour)}
            </MartText>
            <MartText variant="shelf" color={MART.inkQuiet}>
              NOW
            </MartText>
          </View>
        </Panel>
      ) : null}

      {figures.length > 0 ? (
        <Appear delay={140}>
          <Panel style={styles.ledger}>
            {figures.map((figure, index) => (
              <FigureRow key={figure.label} first={index === 0} {...figure} />
            ))}
          </Panel>
        </Appear>
      ) : null}

      {access.takings && recent.loaded.state === 'ok' ? (
        <Appear delay={210} style={{ gap: SPACE.md }}>
          <SectionHead>Recent sales</SectionHead>
          <RecentSalesFeed
            sales={recent.loaded.value.map((s) => ({
              id: s.id,
              soldAt: s.soldAt,
              itemName: s.itemName,
              quantity: s.quantity,
              amount: kesOrDash(s.totalCents),
              cashierName: s.cashierName,
              method: s.method,
            }))}
          />
        </Appear>
      ) : null}

      {access.supplies ? (
        <Appear delay={245} style={{ gap: SPACE.md }}>
          <SectionHead>Supplied today</SectionHead>
          {supplies.loaded.state === 'loading' ? <SkeletonRows count={2} /> : null}
          {supplies.loaded.state === 'denied' || supplies.loaded.state === 'failed' ? (
            <Notice
              tone={supplies.loaded.state === 'denied' ? 'info' : 'warn'}
              {...(supplies.loaded.state === 'failed' ? { action: { label: 'Try again', onPress: () => void supplies.reload() } } : {})}
            >
              {supplies.loaded.words}
            </Notice>
          ) : null}
          {supplies.loaded.state === 'ok' && supplies.loaded.stale ? <Notice tone="warn">Could not refresh. These are the last figures read.</Notice> : null}
          {supplied ? (
            supplied.deliveries.length === 0 ? (
              <Panel style={styles.quiet}>
                <MartText variant="meta" color={MART.inkQuiet}>
                  Nothing has been received from a supplier today.
                </MartText>
              </Panel>
            ) : (
              <Panel style={{ gap: 0 }}>
                <View style={styles.supplyHead}>
                  <View style={{ flex: 1, gap: SPACE.xxs }}>
                    <Money variant="title" text={kesOrDash(supplied.totalCents)} />
                    <MartText variant="meta" color={MART.inkMuted}>
                      {`${plural(supplied.deliveries.length, 'delivery', 'deliveries')} from ${plural(supplied.suppliers, 'supplier', 'suppliers')}`}
                    </MartText>
                  </View>
                  <View style={{ alignItems: 'flex-end', gap: SPACE.xxs }}>
                    <MartText variant="meta" color={MART.inkMuted}>
                      {`Paid ${kesOrDash(supplied.paidCents ?? 0)}`}
                    </MartText>
                    <MartText variant="label" color={(supplied.owedCents ?? 0) > 0 ? MART.warning : MART.success}>
                      {(supplied.owedCents ?? 0) > 0 ? `Still owed ${kesOrDash(supplied.owedCents)}` : 'All paid'}
                    </MartText>
                  </View>
                </View>
                {supplied.deliveries.map((delivery) => (
                  <SupplyLine key={delivery.id} delivery={delivery} />
                ))}
              </Panel>
            )
          ) : null}
        </Appear>
      ) : null}

      {access.supplies && owed ? (
        <Appear delay={260} style={{ gap: SPACE.md }}>
          <SectionHead>What each supplier is owed</SectionHead>
          {owed.suppliers.length === 0 ? (
            <Panel style={styles.quiet}>
              <MartText variant="meta" color={MART.inkQuiet}>
                No supplier is owed anything on a delivery.
              </MartText>
            </Panel>
          ) : (
            <Panel style={{ gap: 0 }}>
              <View style={styles.supplyHead}>
                <View style={{ flex: 1, gap: SPACE.xxs }}>
                  <Money variant="title" text={kesOrDash(owed.totalCents)} />
                  <MartText variant="meta" color={MART.inkMuted}>
                    {`Owed to ${plural(owed.suppliers.length, 'supplier', 'suppliers')}, on deliveries not yet paid in full`}
                  </MartText>
                </View>
              </View>
              {owedShown.map((supplier) => (
                <SwipeRow
                  key={supplier.supplierId}
                  radius={0}
                  action={{ label: 'Pay', icon: 'cash-outline', onPress: () => onOpenSupplier({ supplierId: supplier.supplierId, name: supplier.name }) }}
                >
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${supplier.name} is owed ${kesOrDash(supplier.owedCents)} on ${plural(supplier.bills, 'delivery', 'deliveries')}. Open`}
                    onPress={() => onOpenSupplier({ supplierId: supplier.supplierId, name: supplier.name })}
                    style={({ pressed }) => [styles.supplyLine, pressed && { opacity: 0.6 }]}
                  >
                    <View style={{ flex: 1, gap: SPACE.xxs }}>
                      <MartText variant="label" numberOfLines={1}>
                        {supplier.name}
                      </MartText>
                      <MartText variant="meta" color={MART.inkQuiet}>
                        {plural(supplier.bills, 'unpaid delivery', 'unpaid deliveries')}
                      </MartText>
                    </View>
                    <Money variant="price" text={kesOrDash(supplier.owedCents)} />
                    <Ionicons name="chevron-forward" size={18} color={MART.inkQuiet} />
                  </Pressable>
                </SwipeRow>
              ))}
              {owed.suppliers.length > OWED_SHOWN ? (
                <Pressable accessibilityRole="button" onPress={() => setAllOwed((on) => !on)} style={styles.more}>
                  <MartText variant="label" color={MART.info}>
                    {allOwed ? 'Show fewer' : `Show all ${owed.suppliers.length} suppliers`}
                  </MartText>
                </Pressable>
              ) : null}
            </Panel>
          )}
          {supplies.loaded.state === 'ok' && supplies.loaded.value.cut ? (
            <MartText variant="meta" color={MART.inkQuiet}>
              {`Worked out from the newest ${SUPPLIES_LIMIT} deliveries. Older unpaid ones are on the web.`}
            </MartText>
          ) : null}
        </Appear>
      ) : null}

      {access.receive ? (
        <Appear delay={280} style={{ gap: SPACE.md }}>
          <Row icon="cube-outline" title="Receive a delivery" subtitle="Check a supplier's order in against what arrived" onPress={onReceive} />
        </Appear>
      ) : null}
    </ScrollView>
  );
}

/** How many suppliers the owed list shows before "show all". */
const OWED_SHOWN = 6;

const PAID_CHIP = { paid: { label: 'PAID', tone: 'ok' }, part: { label: 'PART PAID', tone: 'warn' }, unpaid: { label: 'NOT PAID', tone: 'bad' } } as const;

/** One of today's deliveries: who brought it, how many lines, what it came to and whether it is paid. */
function SupplyLine({ delivery }: { delivery: Supply }) {
  const chip = PAID_CHIP[delivery.paid];
  const lines = delivery.lineCount === null ? null : plural(delivery.lineCount, 'item', 'items');
  return (
    <View
      accessible
      accessibilityLabel={`${delivery.supplierName}, ${kesOrDash(delivery.totalCents)}, ${chip.label.toLowerCase()}${lines ? `, ${lines}` : ''}`}
      style={styles.supplyLine}
    >
      <View style={{ flex: 1, gap: SPACE.xxs }}>
        <MartText variant="label" numberOfLines={1}>
          {delivery.supplierName}
        </MartText>
        <MartText variant="meta" color={MART.inkQuiet}>
          {[lines, delivery.paid === 'part' && delivery.owedCents !== null ? `${kesOrDash(delivery.owedCents)} left to pay` : null].filter(Boolean).join(' · ') || ' '}
        </MartText>
      </View>
      <View style={{ alignItems: 'flex-end', gap: SPACE.xs }}>
        <Money variant="price" text={kesOrDash(delivery.totalCents)} />
        <Chip label={chip.label} tone={chip.tone} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  quiet: { paddingVertical: SPACE.lg },
  supplyHead: { flexDirection: 'row', alignItems: 'flex-end', gap: SPACE.md, paddingBottom: SPACE.md },
  supplyLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.md,
    minHeight: 56,
    paddingVertical: SPACE.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: MART.border,
  },
  more: { minHeight: 44, justifyContent: 'center', borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: MART.border },
  storyLine: { marginTop: SPACE.xs },
  dayPanel: { gap: SPACE.md },
  dayHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: SPACE.sm },
  dayBars: { flexDirection: 'row', alignItems: 'flex-end', gap: 4, height: 56 },
  dayBar: { flex: 1, borderRadius: 4 },
  dayAxis: { flexDirection: 'row', justifyContent: 'space-between' },
  screen: {
    flex: 1,
    backgroundColor: MART.paper,
  },
  content: {
    padding: GUTTER,
    paddingBottom: SPACE.xxxl,
    gap: SPACE.lg,
  },
  ledger: { gap: 0, paddingVertical: SPACE.xs },
});
