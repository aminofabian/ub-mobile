import React, { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Notice, Row, SectionHead } from '../../components/owner-ui';
import { useConfirm } from '../../components/confirm';
import type { OwnerAccess } from '../../lib/owner-access';
import { GUTTER, MART, RADIUS, SPACE, tint } from '../../theme/mart';
import { Appear, MartText } from '../../theme/mart-ui';

type Props = {
  shopName: string;
  host: string;
  personName: string;
  roleName: string;
  branchName: string | null;
  access: OwnerAccess;
  onReceive: () => void;
  onOrderFromSuppliers: () => void;
  onOpenStaff: () => void;
  onOpenReports: () => void;
  onOpenProducts: () => void;
  /** Opens the counter invoices. They sit here, not on the bar, so the bar keeps five readable places. */
  onOpenInvoices: () => void;
  /** Opens the credit book. It sits here, not on the bar, so the bar keeps five readable places. */
  onOpenCredit: () => void;
  /** Opens the order pad: what staff say has run out. Absent when the person's permissions do not cover it. */
  onOpenOrderPad?: () => void;
  /** Opens the Stock screens: counting, transfers, the store room. Absent when the person's permissions do not cover them. */
  onOpenStockRoom?: () => void;
  /** Opens the Grocery counter's screens. Absent when the person's permissions do not cover them. */
  onOpenCounter?: () => void;
  /** Opens the full till: shifts, receipts, held baskets, the printer. Absent when the person's permissions do not cover it. */
  onOpenTill?: () => void;
  /** Opens the shop's look: name, logo and colours. Absent for someone who may not change the shop's settings. */
  onOpenLook?: () => void;
  /** Opens the branch's shifts, to look at. Absent when the shop runs without shifts or the person may not read them. */
  onOpenShifts?: () => void;
  /** Opens the drawouts waiting for an OK. Absent when the person may not approve them. */
  onOpenDrawouts?: () => void;
  onOpenSettings: () => void;
  /** Ends the session. Resolves true once it has ended, false when the person chose to stay signed in. */
  onSignOut: () => Promise<boolean>;
};

/**
 * What is not a figure or a list: who is signed in, the two purchasing screens, the parts of the shop that are managed on
 * the web (each a plain link, opened in the phone's browser where the owner signs in again) and signing out.
 */
export function OwnerMoreScreen({
  shopName,
  host,
  personName,
  roleName,
  branchName,
  access,
  onReceive,
  onOrderFromSuppliers,
  onOpenStaff,
  onOpenReports,
  onOpenProducts,
  onOpenInvoices,
  onOpenCredit,
  onOpenOrderPad,
  onOpenStockRoom,
  onOpenCounter,
  onOpenTill,
  onOpenLook,
  onOpenShifts,
  onOpenDrawouts,
  onOpenSettings,
  onSignOut,
}: Props) {
  const [leaving, setLeaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const confirm = useConfirm();

  const signOut = async () => {
    if (leaving) return;
    const yes = await confirm({
      title: 'Sign out?',
      message: `You will be signed out of ${shopName} on this phone.`,
      confirmLabel: 'Sign out',
      cancelLabel: 'Stay signed in',
      tone: 'danger',
      icon: 'log-out-outline',
    });
    if (!yes) return;
    setLeaving(true);
    setProblem(null);
    onSignOut()
      .catch(() => {
        setProblem('Could not sign out. Try again.');
        return false;
      })
      .finally(() => setLeaving(false));
  };

  const initials =
    (personName.trim().split(/\s+/)[0]?.[0] ?? '?').toUpperCase() + (personName.trim().split(/\s+/)[1]?.[0] ?? '').toUpperCase();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Appear delay={0} style={styles.who}>
        <View style={[styles.avatar, { backgroundColor: tint(MART.fallbackPrimary, 0.12) }]}>
          <MartText variant="title" color={MART.fallbackPrimary}>
            {initials}
          </MartText>
        </View>
        <View style={{ flex: 1, gap: SPACE.xxs }}>
          <MartText variant="meta" color={MART.inkQuiet}>
            Signed in
          </MartText>
          <MartText variant="heading" numberOfLines={2}>
            {personName}
          </MartText>
          <MartText variant="meta" color={MART.inkMuted} numberOfLines={2}>
            {[roleName, branchName, shopName]
              .filter((part): part is string => Boolean(part && part.length > 0))
              .filter((part, i, all) => all.indexOf(part) === i)
              .join(' · ')}
          </MartText>
        </View>
      </Appear>

      {access.receive ? (
        <Appear delay={70} style={{ gap: SPACE.md }}>
          <SectionHead>Suppliers</SectionHead>
          <Row compact icon="cube-outline" title="Receive a delivery" subtitle="Check a supplier's order in against what arrived" onPress={onReceive} />
          <Row compact icon="cart-outline" title="Order from suppliers" subtitle="Make up an order to send to a supplier" onPress={onOrderFromSuppliers} />
        </Appear>
      ) : null}

      <Appear delay={140} style={{ gap: SPACE.md }}>
        <SectionHead>Manage</SectionHead>
        {access.invoices ? (
          <Row compact
            icon="receipt-outline"
            title="Counter invoices"
            subtitle="What the counter has raised, and what is still owed on it"
            onPress={onOpenInvoices}
          />
        ) : null}
        {access.credit ? (
          <Row compact
            icon="wallet-outline"
            title="Credit book"
            subtitle="Who owes the shop, and recording what they pay"
            onPress={onOpenCredit}
          />
        ) : null}
        {access.stock ? (
          <Row compact
            icon="pricetags-outline"
            title="Products"
            subtitle={access.editProducts ? 'Find, price, weigh and group what the shop sells' : 'Look up what the shop sells and its prices'}
            onPress={onOpenProducts}
          />
        ) : null}
        {onOpenOrderPad ? (
          <Row compact icon="clipboard-outline" title="Order pad" subtitle="What staff say has run out, to tick off as you order" onPress={onOpenOrderPad} />
        ) : null}
        {onOpenShifts ? (
          <Row compact icon="time-outline" title="Shifts" subtitle="Who has a till open, and how closed drawers counted" onPress={onOpenShifts} />
        ) : null}
        {onOpenDrawouts ? (
          <Row compact icon="cash-outline" title="Drawouts to approve" subtitle="Cash taken out of a till, waiting for your OK" onPress={onOpenDrawouts} />
        ) : null}
        {onOpenTill ? (
          <Row compact icon="pricetag-outline" title="Till" subtitle="The full till: shifts, receipts, held baskets and the printer" onPress={onOpenTill} />
        ) : null}
        {onOpenCounter ? (
          <Row compact icon="receipt-outline" title="Grocery counter" subtitle="Make up a counter invoice and send it to the till" onPress={onOpenCounter} />
        ) : null}
        {onOpenStockRoom ? (
          <Row compact icon="cube-outline" title="Stock room" subtitle="Count stock, move it between branches and write it off" onPress={onOpenStockRoom} />
        ) : null}
        <Row compact icon="bar-chart-outline" title="Reports" subtitle="Takings, profit and your best sellers" onPress={onOpenReports} />
        <Row compact icon="people-outline" title="Staff" subtitle="Who works here and their roles" onPress={onOpenStaff} />
        {onOpenLook ? <Row compact icon="color-palette-outline" title="App look" subtitle="Your shop's name, logo and colours on every phone" onPress={onOpenLook} /> : null}
        <Row compact icon="settings-outline" title="Shop settings" subtitle="Prices, receipts, branches and payments" onPress={onOpenSettings} />
      </Appear>

      <Appear delay={210} style={{ gap: SPACE.md }}>
        {problem ? <Notice tone="bad">{problem}</Notice> : null}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sign out"
          accessibilityState={{ busy: leaving, disabled: leaving }}
          disabled={leaving}
          onPress={() => void signOut()}
          style={({ pressed }) => [styles.signOut, pressed && !leaving ? styles.signOutPressed : null]}
        >
          {leaving ? (
            <ActivityIndicator color={MART.danger} />
          ) : (
            <>
              <Ionicons name="log-out-outline" size={18} color={MART.danger} />
              <MartText variant="label" color={MART.danger}>
                Sign out
              </MartText>
            </>
          )}
        </Pressable>
      </Appear>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: MART.paper,
  },
  content: {
    padding: GUTTER,
    paddingBottom: SPACE.xxxl,
    gap: SPACE.xl,
  },
  who: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.lg,
    padding: SPACE.lg,
    borderRadius: RADIUS.md,
    backgroundColor: MART.paperElevated,
    borderWidth: 1,
    borderColor: MART.border,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Restrained but unmistakable: a bordered pill in a muted danger tint, centred with room around it.
  signOut: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACE.sm,
    minHeight: 48,
    paddingHorizontal: SPACE.xl,
    marginTop: SPACE.sm,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: tint(MART.danger, 0.35),
    backgroundColor: tint(MART.danger, 0.06),
  },
  signOutPressed: {
    backgroundColor: tint(MART.danger, 0.12),
  },
});
