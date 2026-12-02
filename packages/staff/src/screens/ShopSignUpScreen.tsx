import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, FlatList, Modal, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  ApiError,
  cleanShopHandle,
  createShop,
  fetchSelfServeCountries,
  isShopHandleUsable,
  loadActiveStore,
  loginWithPassword,
  openStore,
  registerAccount,
  resendVerificationEmail,
  shopHandleFromName,
  tenantHostSuffix,
  verifyEmailCode,
  type CreatedShop,
  type SelfServeCountry,
  type TenantContext,
} from '@kiosk/core';
import { brandSheet } from '@kiosk/ui';
import { MART, RADIUS, SPACE, tint, TYPE } from '../theme/mart';
import { MartButton, MartText, PressableScale } from '../theme/mart-ui';
import { Field } from '../theme/Field';
import { Entrance } from '../theme/Entrance';
import { AuthFrame, AuthMessage } from '../theme/AuthFrame';
import { Bump, Confetti, PopIn, ProgressTrail, SlideIn, type TrailStage } from '../theme/Playful';

interface ShopSignUpScreenProps {
  baseURL: string;
  /** Back to finding a shop. */
  onCancel: () => void;
  /** The shop is open and its new owner is signed in on this phone. */
  onDone: (tenant: TenantContext) => void;
}

type Step = 'shop' | 'account' | 'code';

const PASSWORD_MIN = 8;
const CODE_LENGTH = 6;
/** How long the "your shop is open" moment holds before the shop itself takes over. */
const CELEBRATE_MS = 3200;
/** What the owner now has, ticked off one after another. */
const WINS = ['Shop created', 'You’re the owner', 'Ready to sell'];
const STAGES: TrailStage[] = [
  { icon: 'storefront', label: 'Shop' },
  { icon: 'person', label: 'You' },
  { icon: 'mail', label: 'Confirm' },
];

/** What went wrong, in words an owner can act on. */
function problemWords(error: unknown, fallback: string): string {
  if (error instanceof ApiError) {
    if (error.foreign) return 'Cannot reach Kiosk. Check your connection and try again.';
    return error.message || fallback;
  }
  if (error instanceof Error && error.name === 'AbortError') return 'That took too long. Check your connection and try again.';
  if (error instanceof TypeError) return 'Cannot reach Kiosk. Check your connection and try again.';
  return error instanceof Error && error.message ? error.message : fallback;
}

/**
 * A new owner opens their shop from the phone, in the same three moves as the web: name the shop and its address,
 * make the owner's account, then confirm the email with its 6-digit code. The shop is made once: going back to fix
 * the account, or trying the account again, reuses it rather than making a second shop.
 */
export function ShopSignUpScreen({ baseURL, onCancel, onDone }: ShopSignUpScreenProps) {
  const [step, setStepRaw] = useState<Step>('shop');
  /** Which way the owner last moved, so the next step slides in from that side. */
  const [heading, setHeading] = useState<'right' | 'left'>('right');
  const setStep = (next: Step) => {
    const order: Step[] = ['shop', 'account', 'code'];
    setHeading(order.indexOf(next) >= order.indexOf(step) ? 'right' : 'left');
    setStepRaw(next);
  };
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const [shopName, setShopName] = useState('');
  const [typedHandle, setTypedHandle] = useState<string | null>(null);
  const [countries, setCountries] = useState<SelfServeCountry[]>([]);
  const [country, setCountry] = useState('KE');
  const [pickingCountry, setPickingCountry] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [code, setCode] = useState('');
  /** The shop is open: the moment is on screen, then the shop takes over. */
  const [opened, setOpened] = useState<TenantContext | null>(null);
  const codeInput = useRef<TextInput>(null);

  /** The shop once the server has made it, and the store record this phone opened for it. */
  const made = useRef<{ shop: CreatedShop; tenant: TenantContext } | null>(null);
  /** The email the owner account was registered with. A second account at the new shop would not be its owner. */
  const registered = useRef<{ email: string; active: boolean } | null>(null);
  const sending = useRef(false);
  const mounted = useRef(true);
  const shake = useRef(new Animated.Value(0)).current;
  const nameInput = useRef<TextInput>(null);
  const emailInput = useRef<TextInput>(null);
  const passwordInput = useRef<TextInput>(null);

  useEffect(() => {
    mounted.current = true;
    void fetchSelfServeCountries(baseURL).then((list) => {
      if (mounted.current && list.length > 0) setCountries(list);
    });
    return () => {
      mounted.current = false;
    };
  }, [baseURL]);

  useEffect(() => {
    if (!problem) return;
    let cancelled = false;
    void AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (cancelled || reduce) return;
      shake.setValue(0);
      Animated.sequence(
        [8, -7, 5, -3, 0].map((toValue) => Animated.timing(shake, { toValue, duration: 55, useNativeDriver: true }))
      ).start();
    });
    return () => {
      cancelled = true;
    };
  }, [problem, shake]);

  // An address the owner typed wins; an empty one goes back to following the name.
  const handle = typedHandle !== null && typedHandle.trim() ? cleanShopHandle(typedHandle) : shopHandleFromName(shopName);
  const suffix = tenantHostSuffix().trim().replace(/^\./, '') || 'kiosk.ke';
  const typedEmail = email.trim().toLowerCase();
  const shopReady = shopName.trim().length >= 2 && isShopHandleUsable(handle);
  const accountReady = name.trim().length >= 2 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(typedEmail) && password.length >= PASSWORD_MIN;
  const codeReady = new RegExp(`^\\d{${CODE_LENGTH}}$`).test(code);
  const chosen = countries.find((c) => c.countryCode === country);

  const run = async (work: () => Promise<void>, fallback: string) => {
    if (busy || sending.current) return;
    sending.current = true;
    setBusy(true);
    setProblem(null);
    try {
      await work();
    } catch (error) {
      if (mounted.current) setProblem(problemWords(error, fallback));
    } finally {
      sending.current = false;
      if (mounted.current) setBusy(false);
    }
  };

  /** The shop is only checked here; it is made with the account, so an owner who stops halfway leaves nothing behind. */
  const toAccount = () => {
    if (!shopReady) return;
    setProblem(null);
    setStep('account');
    setTimeout(() => nameInput.current?.focus(), 350);
  };

  /**
   * Every call below finds the shop by the one open on this phone. Nothing here switches it, but the account must land
   * on the shop just made and nowhere else, so that is checked before each one rather than trusted.
   */
  const stillOnNewShop = async (tenant: TenantContext) => {
    const open = await loadActiveStore();
    if (open?.businessId !== tenant.businessId) {
      throw new Error('Another shop was opened on this phone. Go back and start again.');
    }
  };

  const finish = async (tenant: TenantContext) => {
    if (mounted.current) setOpened(tenant);
  };

  /** The shop is handed over once, whether the owner taps through or the moment runs out. */
  const handedOver = useRef(false);
  const stepInside = (tenant: TenantContext) => {
    if (handedOver.current || !mounted.current) return;
    handedOver.current = true;
    onDone(tenant);
  };

  useEffect(() => {
    if (!opened) return undefined;
    const timer = setTimeout(() => stepInside(opened), CELEBRATE_MS);
    return () => clearTimeout(timer);
    // `stepInside` only reads refs and the latest `onDone`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opened]);

  const createAccount = () =>
    run(async () => {
      let current = made.current;
      if (!current) {
        const shop = await createShop(baseURL, { name: shopName, handle, countryCode: country });
        const opened = await openStore(shop.slug, baseURL, { audience: 'staff' });
        if (opened.kind !== 'opened' || opened.store.businessId !== shop.tenantId) {
          throw new Error(`${shop.name} was created, but this phone could not open it. Find it by its address, ${shop.slug}.${suffix}.`);
        }
        current = { shop, tenant: opened.store };
        made.current = current;
      }
      await stillOnNewShop(current.tenant);
      const done = registered.current;
      if (done) {
        if (done.email !== typedEmail) {
          throw new Error(`The owner account is ${done.email}. ${done.active ? 'Sign in with it.' : 'Enter the code sent there.'}`);
        }
        if (done.active) {
          // Registered, but the sign-in after it failed: only the sign-in is tried again.
          await loginWithPassword(baseURL, typedEmail, password);
          await finish(current.tenant);
        } else if (mounted.current) {
          setStep('code');
        }
        return;
      }
      // The one-time claim the shop was made with: the server lets only it register the shop's first account, its owner.
      const result = await registerAccount(baseURL, name.trim(), typedEmail, password, {
        ownerClaimToken: current.shop.ownerClaimToken,
      });
      const active = result.status.toLowerCase() === 'active';
      registered.current = { email: typedEmail, active };
      if (active) {
        // No email check on this platform: the account works now.
        await loginWithPassword(baseURL, typedEmail, password);
        await finish(current.tenant);
        return;
      }
      if (!mounted.current) return;
      setNote(`We sent a ${CODE_LENGTH}-digit code to ${typedEmail}. Check your inbox and spam.`);
      setStep('code');
      setTimeout(() => codeInput.current?.focus(), 400);
    }, 'Could not create your shop. Try again.');

  const verify = () =>
    run(async () => {
      const current = made.current;
      if (!current) throw new Error('Start again from the shop name.');
      await stillOnNewShop(current.tenant);
      try {
        await verifyEmailCode(baseURL, typedEmail, code);
      } catch (error) {
        // A wrong code is cleared so the next try starts on an empty row.
        if (mounted.current) {
          setCode('');
          setTimeout(() => codeInput.current?.focus(), 250);
        }
        throw error;
      }
      await finish(current.tenant);
    }, 'That code did not work. Check it and try again.');

  // The sixth digit sends the code: there is nothing left to decide, so there is nothing to tap.
  const lastSent = useRef('');
  useEffect(() => {
    // A row being typed again may send the same digits again.
    if (code.length < CODE_LENGTH) lastSent.current = '';
    if (step !== 'code' || !codeReady || busy || opened || lastSent.current === code) return;
    lastSent.current = code;
    void verify();
    // `verify` reads the latest state through `run`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, codeReady, step, busy, opened]);

  const resend = () =>
    run(async () => {
      await resendVerificationEmail(baseURL, typedEmail);
      if (mounted.current) setNote(`A new code is on its way to ${typedEmail}.`);
    }, "Couldn't send a new code. Try again in a minute.");

  const back = () => {
    // A request still running would finish for a screen that is gone.
    if (busy || sending.current) return;
    setProblem(null);
    if (step === 'code') {
      setStep('account');
      return;
    }
    if (step === 'account') {
      setStep('shop');
      return;
    }
    onCancel();
  };

  const titles: Record<Step, { title: string; subtitle: string }> = {
    shop: { title: "Let's open your shop", subtitle: 'Give it a name. We’ll handle the rest.' },
    account: { title: 'Who’s the boss?', subtitle: `That’s you, the owner of ${shopName.trim() || 'the shop'}.` },
    code: { title: 'Last step!', subtitle: `Pop in the ${CODE_LENGTH}-digit code we sent to ${typedEmail}.` },
  };
  const stepIndex = step === 'shop' ? 0 : step === 'account' ? 1 : 2;

  const problemBox = problem ? (
    <Animated.View style={{ transform: [{ translateX: shake }] }}>
      <AuthMessage tone="problem">{problem}</AuthMessage>
    </Animated.View>
  ) : null;

  return (
    <AuthFrame
      name="Kiosk"
      icon="storefront-outline"
      action={{
        label: step === 'shop' ? 'Cancel' : 'Back',
        icon: 'chevron-back',
        onPress: back,
        accessibilityLabel: step === 'shop' ? 'Cancel and go back to finding a shop' : 'Back',
      }}
      title={titles[step].title}
      subtitle={titles[step].subtitle}
      footerNote={step === 'shop' ? 'Already work at a shop? Go back and find it instead.' : null}
      overlay={
        opened ? (
          <View style={styles.party} accessibilityViewIsModal accessibilityLiveRegion="assertive">
            <Confetti />
            <PopIn show style={styles.partyBadge}>
              <Ionicons name="checkmark" size={56} color={MART.fallbackPrimary} />
            </PopIn>
            <Entrance delay={200} style={styles.partyText}>
              <MartText variant="hero" color={MART.paperElevated} style={styles.partyTitle} accessibilityRole="header">
                You're open!
              </MartText>
              <MartText variant="body" color="rgba(255,255,255,0.85)" style={styles.partyBody}>
                {opened.displayName} is live at {handle}.{suffix}
              </MartText>
            </Entrance>
            <View style={styles.wins}>
              {WINS.map((win, i) => (
                <PopIn key={win} show delay={500 + i * 280} style={styles.win}>
                  <View style={styles.winTick}>
                    <Ionicons name="checkmark" size={14} color={MART.fallbackPrimary} />
                  </View>
                  <MartText variant="label" color={MART.paperElevated}>
                    {win}
                  </MartText>
                </PopIn>
              ))}
            </View>
            <Entrance delay={1400}>
              <Pressable
                onPress={() => stepInside(opened)}
                accessibilityRole="button"
                style={({ pressed }) => [styles.partyCta, pressed && styles.pressed]}
              >
                <MartText variant="label" color={MART.fallbackPrimary} style={styles.partyCtaText}>
                  Step inside
                </MartText>
                <Ionicons name="arrow-forward" size={18} color={MART.fallbackPrimary} />
              </Pressable>
            </Entrance>
          </View>
        ) : null
      }
    >
      <ProgressTrail stages={STAGES} at={opened ? STAGES.length : stepIndex} />

      {step === 'shop' ? (
        <SlideIn key="shop" from={heading} style={styles.stepBody}>
          {/* The shop's sign, built as the owner types: the first thing they own. */}
          <Bump cue={shopName.trim().length} style={styles.sign}>
            <View style={styles.signBody}>
              <View style={styles.signPlaque}>
                <MartText variant="label" color={MART.paperElevated} style={styles.signInitials}>
                  {(shopName.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('') || '?')}
                </MartText>
              </View>
              <View style={styles.signText}>
                <MartText variant="title" numberOfLines={1} color={shopName.trim() ? MART.ink : MART.inkQuiet}>
                  {shopName.trim() || 'Your shop'}
                </MartText>
                <MartText variant="meta" color={MART.inkMuted} numberOfLines={1} ellipsizeMode="middle">
                  {handle ? `${handle}.${suffix}` : `yourshop.${suffix}`}
                </MartText>
              </View>
              <PopIn show={shopReady}>
                <View style={styles.signOpen}>
                  <MartText variant="meta" color={MART.paperElevated} style={styles.signOpenText}>
                    READY
                  </MartText>
                </View>
              </PopIn>
            </View>
          </Bump>
          <Field
            on="tile"
            label="Business name"
            icon="storefront-outline"
            placeholder="Sunrise Bakery"
            value={shopName}
            onChangeText={(text) => {
              setShopName(text);
              setProblem(null);
            }}
            autoCapitalize="words"
            // No contact autofill: iOS offers the owner's employer here, and its bubble steals the typing.
            autoComplete="off"
            textContentType="none"
            autoCorrect={false}
            returnKeyType="next"
            maxLength={120}
            editable={!busy}
            trailing={
              <PopIn show={shopName.trim().length >= 2}>
                <Ionicons name="checkmark-circle" size={22} color={MART.fallbackPrimary} />
              </PopIn>
            }
          />
          <Field
            on="tile"
            label="Web address"
            icon="globe-outline"
            placeholder="yourshop"
            value={handle}
            onChangeText={(text) => {
              setTypedHandle(text);
              setProblem(null);
            }}
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={63}
            editable={!busy}
            hint={handle ? null : 'Letters and numbers. Customers type this.'}
            trailing={
              <MartText variant="meta" color={MART.inkQuiet} numberOfLines={1}>
                .{suffix}
              </MartText>
            }
          />
          {countries.length > 1 ? (
            <View style={styles.countries}>
              <MartText variant="label" style={styles.countryLabel}>
                Country
              </MartText>
              <PressableScale
                scaleTo={0.98}
                onPress={() => {
                  setCountrySearch('');
                  setPickingCountry(true);
                }}
                disabled={busy}
                accessibilityRole="button"
                accessibilityLabel={`Country: ${chosen?.label ?? country}. Change`}
                style={styles.countryField}
              >
                <Ionicons name="flag-outline" size={20} color={MART.inkMuted} />
                <MartText variant="body" style={styles.countryValue} numberOfLines={1}>
                  {chosen ? `${chosen.label}${chosen.currency ? ` · ${chosen.currency}` : ''}` : country}
                </MartText>
                <Ionicons name="chevron-down" size={18} color={MART.inkQuiet} />
              </PressableScale>
            </View>
          ) : null}
          {chosen?.paymentHint ? (
            <MartText variant="meta" color={MART.inkQuiet} style={styles.hint}>
              {chosen.paymentHint}
            </MartText>
          ) : null}
          {problemBox}
          <Bump cue={shopReady}>
            <MartButton label="Next: that's you" onPress={toAccount} disabled={!shopReady} />
          </Bump>
        </SlideIn>
      ) : null}

      {step === 'account' ? (
        <SlideIn key="account" from={heading} style={styles.stepBody}>
          <Field
            ref={nameInput}
            on="tile"
            label="Your name"
            icon="person-outline"
            placeholder="Wanjiku Kamau"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            autoComplete="name"
            textContentType="name"
            returnKeyType="next"
            onSubmitEditing={() => emailInput.current?.focus()}
            editable={!busy}
          />
          <Field
            ref={emailInput}
            on="tile"
            label="Email"
            icon="mail-outline"
            placeholder="you@shop.co.ke"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              setProblem(null);
            }}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            keyboardType="email-address"
            textContentType="username"
            returnKeyType="next"
            onSubmitEditing={() => passwordInput.current?.focus()}
            editable={!busy && registered.current === null}
            trailing={
              <PopIn show={/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(typedEmail)}>
                <Ionicons name="checkmark-circle" size={22} color={MART.fallbackPrimary} />
              </PopIn>
            }
          />
          <Field
            ref={passwordInput}
            on="tile"
            label="Password"
            icon="lock-closed-outline"
            placeholder={`At least ${PASSWORD_MIN} characters`}
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              setProblem(null);
            }}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="go"
            onSubmitEditing={() => void createAccount()}
            editable={!busy}
            trailing={
              <Pressable
                onPress={() => setShowPassword((shown) => !shown)}
                accessibilityRole="button"
                accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                hitSlop={10}
                style={({ pressed }) => [styles.eye, pressed && styles.pressed]}
              >
                <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={MART.inkQuiet} />
              </Pressable>
            }
          />
          {problemBox}
          <Bump cue={accountReady}>
            <MartButton
              label={busy ? 'Building your shop…' : 'Open my shop'}
              busy={busy}
              onPress={() => void createAccount()}
              disabled={!accountReady || busy}
            />
          </Bump>
          <View style={styles.perk}>
            <Ionicons name="key" size={14} color={MART.fallbackPrimary} />
            <MartText variant="meta" color={MART.inkMuted} numberOfLines={1} style={styles.perkText}>
              You get the keys to {handle}.{suffix}
            </MartText>
          </View>
        </SlideIn>
      ) : null}

      {step === 'code' ? (
        <SlideIn key="code" from={heading} style={styles.stepBody}>
          {note ? <AuthMessage tone="info">{note}</AuthMessage> : null}
          {/* Six boxes that fill as the code is typed; one hidden field takes the typing (and the code iOS offers). */}
          <Animated.View style={{ transform: [{ translateX: shake }] }}>
          <Pressable
            onPress={() => codeInput.current?.focus()}
            accessibilityRole="none"
            style={styles.codeRow}
          >
            {Array.from({ length: CODE_LENGTH }, (_, i) => {
              const digit = code[i];
              const current = i === code.length && !busy;
              return (
                <View key={i} style={[styles.codeBox, digit ? styles.codeBoxFilled : null, current && styles.codeBoxNow]}>
                  <PopIn show={Boolean(digit)}>
                    <MartText variant="display" color={MART.ink}>
                      {digit ?? ''}
                    </MartText>
                  </PopIn>
                </View>
              );
            })}
          </Pressable>
          </Animated.View>
          <TextInput
            ref={codeInput}
            value={code}
            onChangeText={(text) => {
              const next = text.replace(/\D/g, '').slice(0, CODE_LENGTH);
              setCode(next);
              setProblem(null);
            }}
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            autoComplete="one-time-code"
            maxLength={CODE_LENGTH}
            returnKeyType="go"
            onSubmitEditing={() => void verify()}
            editable={!busy}
            caretHidden
            accessibilityLabel={`${CODE_LENGTH}-digit code`}
            style={styles.codeHidden}
          />
          {problemBox}
          <MartButton
            label={busy ? 'Unlocking…' : 'Unlock my shop'}
            busy={busy}
            onPress={() => void verify()}
            disabled={!codeReady || busy}
          />
          <Pressable
            onPress={() => void resend()}
            disabled={busy}
            accessibilityRole="button"
            hitSlop={6}
            style={({ pressed }) => [styles.link, pressed && styles.pressed]}
          >
            <Ionicons name="refresh" size={15} color={MART.inkMuted} />
            <MartText variant="label" color={MART.inkMuted}>
              Send a new code
            </MartText>
          </Pressable>
        </SlideIn>
      ) : null}
      <Modal
        visible={pickingCountry}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setPickingCountry(false)}
      >
        <View style={styles.sheet}>
          <View style={styles.sheetHead}>
            <MartText variant="title">Where is the shop?</MartText>
            <Pressable
              onPress={() => setPickingCountry(false)}
              accessibilityRole="button"
              accessibilityLabel="Close"
              hitSlop={10}
              style={({ pressed }) => [styles.sheetClose, pressed && styles.pressed]}
            >
              <Ionicons name="close" size={22} color={MART.ink} />
            </Pressable>
          </View>
          <Field
            on="water"
            icon="search-outline"
            placeholder="Search countries"
            value={countrySearch}
            onChangeText={setCountrySearch}
            autoCorrect={false}
            autoCapitalize="none"
            accessibilityLabel="Search countries"
          />
          <FlatList
            data={(() => {
              const q = countrySearch.trim().toLowerCase();
              const list = q
                ? countries.filter((c) => c.label.toLowerCase().includes(q) || c.countryCode.toLowerCase() === q || c.currency.toLowerCase() === q)
                : countries;
              // The shop's likely home first: Kenya, then the rest as the server lists them.
              return [...list].sort((x, y) => (x.countryCode === 'KE' ? -1 : y.countryCode === 'KE' ? 1 : 0));
            })()}
            keyExtractor={(c) => c.countryCode}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.sheetList}
            renderItem={({ item }) => {
              const on = item.countryCode === country;
              return (
                <Pressable
                  onPress={() => {
                    setCountry(item.countryCode);
                    setPickingCountry(false);
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  style={({ pressed }) => [styles.countryRow, pressed && styles.pressed]}
                >
                  <MartText variant="body" style={styles.countryValue} numberOfLines={1}>
                    {item.label}
                  </MartText>
                  <MartText variant="meta" color={MART.inkQuiet}>
                    {item.currency}
                  </MartText>
                  {on ? <Ionicons name="checkmark-circle" size={20} color={MART.fallbackPrimary} /> : null}
                </Pressable>
              );
            }}
            ListEmptyComponent={
              <MartText variant="body" color={MART.inkMuted} style={styles.sheetEmpty}>
                No country by that name.
              </MartText>
            }
          />
        </View>
      </Modal>
    </AuthFrame>
  );
}

const styles = brandSheet(() => StyleSheet.create({
  sign: {
    overflow: 'hidden',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: MART.border,
    backgroundColor: MART.paperElevated,
    shadowColor: MART.ink,
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  signBody: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md, padding: SPACE.md },
  signPlaque: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: MART.fallbackPrimary,
  },
  signInitials: { fontSize: 16 },
  signText: { flex: 1, minWidth: 0 },
  signOpen: { paddingHorizontal: SPACE.sm, paddingVertical: 3, borderRadius: RADIUS.pill, backgroundColor: MART.fallbackPrimary },
  signOpenText: { letterSpacing: 0.8, fontWeight: '700' },
  perk: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  perkText: { flexShrink: 1 },
  codeRow: { flexDirection: 'row', justifyContent: 'space-between', gap: SPACE.sm },
  codeBox: {
    flex: 1,
    aspectRatio: 0.82,
    maxHeight: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: MART.border,
    backgroundColor: MART.paper,
  },
  codeBoxFilled: { borderColor: MART.fallbackPrimary, backgroundColor: tint(MART.fallbackPrimary, 0.06) },
  codeBoxNow: { borderColor: MART.ink },
  codeHidden: { position: 'absolute', width: 1, height: 1, opacity: 0 },
  party: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACE.xl,
    padding: SPACE.xxl,
    backgroundColor: MART.fallbackPrimary,
  },
  partyBadge: {
    width: 112,
    height: 112,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: MART.paperElevated,
  },
  partyText: { alignItems: 'center', gap: SPACE.sm },
  partyTitle: { textAlign: 'center' },
  partyBody: { textAlign: 'center' },
  wins: { gap: SPACE.sm, alignSelf: 'center' },
  win: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm },
  winTick: {
    width: 22,
    height: 22,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: MART.paperElevated,
  },
  partyCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.sm,
    minHeight: 50,
    paddingHorizontal: SPACE.xxl,
    borderRadius: RADIUS.pill,
    backgroundColor: MART.paperElevated,
  },
  partyCtaText: { fontSize: 16 },
  stepBody: { gap: SPACE.lg },
  countries: { gap: SPACE.sm },
  countryLabel: { ...TYPE.label, marginLeft: SPACE.xs, color: MART.ink },
  countryField: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.sm,
    minHeight: 54,
    paddingHorizontal: SPACE.lg,
    borderRadius: RADIUS.pill,
    borderWidth: 1.5,
    borderColor: MART.border,
    backgroundColor: MART.paper,
  },
  countryValue: { flex: 1, minWidth: 0 },
  sheet: { flex: 1, backgroundColor: MART.paper, paddingHorizontal: SPACE.xl, paddingTop: SPACE.xl, gap: SPACE.md },
  sheetHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sheetClose: { padding: SPACE.xs },
  sheetList: { paddingBottom: SPACE.xxxl },
  sheetEmpty: { textAlign: 'center', paddingVertical: SPACE.xl },
  countryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.md,
    minHeight: 52,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: MART.border,
  },
  hint: { marginLeft: SPACE.xs, marginTop: -SPACE.sm },
  eye: { padding: SPACE.xs },
  pressed: { opacity: 0.6 },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    gap: 6,
    minHeight: 44,
    paddingHorizontal: SPACE.md,
  },
}));
