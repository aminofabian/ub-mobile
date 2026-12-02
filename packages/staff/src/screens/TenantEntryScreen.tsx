import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, ActivityIndicator, Animated, Easing, Image, Keyboard, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  describeStoreResult,
  listRememberedStores,
  openRememberedStore,
  openStore,
  findStoresByEmail,
  searchStores,
  type OpenStoreResult,
  type StoreHit,
  type StoreSnapshot,
  type TenantContext,
} from '@kiosk/core';
import { confirmLeavingUnsent } from '../lib/store-switch';
import { readTyped, searchable, shopInitials, typedHint, type Typed } from '../lib/shop-finder';
import { MART, onFill, RADIUS, SPACE, tint } from '../theme/mart';
import { MartText, PressableScale } from '../theme/mart-ui';
import { AuthFrame, AuthMessage } from '../theme/AuthFrame';
import { Breathe } from '../theme/Playful';
import { Field } from '../theme/Field';
import { brandSheet } from '@kiosk/ui';

interface TenantEntryScreenProps {
  baseURL: string;
  appTitle: string;
  onTenantResolved: (tenant: TenantContext) => void;
  /** Offered to someone with no shop yet: open a new one here (the Admin app, which owners use). */
  onCreateShop?: () => void;
}

const TYPING_PAUSE_MS = 280;
/** The curve every entrance here uses: fast off the mark, settling once. */
const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);
/** How long the "opening the shop" moment is held before the sign-in takes over. */
const DOOR_HOLD_MS = 520;

/** Whether the phone asks for less motion. Read once and kept up to date. */
function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let live = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((on) => {
      if (live) setReduced(on);
    });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => {
      live = false;
      sub.remove();
    };
  }, []);
  return reduced;
}

/**
 * A choice that arrives: it fades in and rises a little, each one a beat after the one above it. With less motion
 * asked for, it only fades. Opacity and position alone, on the native side, so typing never stutters behind it.
 */
function Arrive({ index, reduced, children }: { index: number; reduced: boolean; children: React.ReactNode }) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const anim = Animated.timing(t, { toValue: 1, duration: 220, delay: Math.min(index, 5) * 35, easing: EASE_OUT, useNativeDriver: true });
    anim.start();
    return () => anim.stop();
  }, [t, index]);
  return (
    <Animated.View
      style={{
        opacity: t,
        transform: reduced ? [] : [{ translateY: t.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }],
      }}
    >
      {children}
    </Animated.View>
  );
}

/** A shop's mark: its logo when it has one, its initials on its own colour when it does not. */
function ShopMark({ name, logoUrl, size = 44 }: { name: string; logoUrl?: string | null; size?: number }) {
  const [broken, setBroken] = useState(false);
  if (logoUrl && !broken) {
    return <Image source={{ uri: logoUrl }} onError={() => setBroken(true)} resizeMode="contain" style={{ width: size, height: size, borderRadius: RADIUS.sm, backgroundColor: MART.paperSunken }} />;
  }
  return (
    <View style={[styles.mark, { width: size, height: size }]}>
      <MartText variant={size > 48 ? 'title' : 'label'} color={MART.fallbackPrimary}>
        {shopInitials(name)}
      </MartText>
    </View>
  );
}

/** One thing the person can tap to get into a shop. */
function Choice({
  icon,
  mark,
  title,
  subtitle,
  busy,
  disabled,
  onPress,
}: {
  icon?: keyof typeof Ionicons.glyphMap;
  mark?: React.ReactNode;
  title: string;
  subtitle?: string | null;
  busy: boolean;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${title}. ${subtitle}` : title}
      accessibilityState={{ busy, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.choice, disabled && !busy ? { opacity: 0.5 } : null]}
    >
      {mark ?? (
        <View style={[styles.mark, { width: 44, height: 44 }]}>
          <Ionicons name={icon ?? 'storefront-outline'} size={20} color={MART.fallbackPrimary} />
        </View>
      )}
      <View style={styles.choiceText}>
        <MartText variant="heading" numberOfLines={1}>
          {title}
        </MartText>
        {subtitle ? (
          <MartText variant="meta" color={MART.inkMuted} numberOfLines={1}>
            {subtitle}
          </MartText>
        ) : null}
      </View>
      {busy ? <ActivityIndicator color={MART.fallbackPrimary} /> : <Ionicons name="arrow-forward" size={18} color={MART.inkQuiet} />}
    </PressableScale>
  );
}

type Found = { state: 'idle' } | { state: 'searching' } | { state: 'hits'; hits: StoreHit[] } | { state: 'trouble'; words: string };

/**
 * The way into a shop, for staff. One box takes whatever the person happens to know: the shop's name, its web address,
 * or their own work email. What they type is read as they type it (`readTyped`), a line under
 * the box says what will happen, and the choices appear underneath to be tapped. A shop this phone has worked in
 * before is one tap, with no typing at all.
 *
 * The motion has two jobs. Choices arrive with a short rise so the list reads as an answer to the typing, and when a
 * shop opens its name fills the screen for half a second before the sign-in takes over, so the person sees which shop
 * they walked into. This screen is seen rarely, which is what earns it that moment.
 */
export function TenantEntryScreen({ baseURL, appTitle, onTenantResolved, onCreateShop }: TenantEntryScreenProps) {
  const reduced = useReducedMotion();
  const [input, setInput] = useState('');
  const [found, setFound] = useState<Found>({ state: 'idle' });
  const [remembered, setRemembered] = useState<StoreSnapshot[]>([]);
  /** Which choice is being opened, so only that one spins and the rest wait. */
  const [opening, setOpening] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  /** The shops an email turned out to work at, kept with the email so it is dropped when the box changes. */
  const [emailShops, setEmailShops] = useState<{ email: string; hits: StoreHit[] } | null>(null);
  const [door, setDoor] = useState<TenantContext | null>(null);
  const doorT = useRef(new Animated.Value(0)).current;
  // Whether the screen is still there when an answer comes back. Set on every mount, not only at first: a screen that
  // is taken down and put back (a development reload does this) must not go on believing it is gone.
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const typed = useMemo<Typed>(() => readTyped(input), [input]);
  const brand = MART.fallbackPrimary;
  const on = onFill(brand);
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  useEffect(() => {
    let live = true;
    void listRememberedStores()
      .then((stores) => {
        if (live) setRemembered(stores.slice(0, 4));
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, []);

  // The directory is asked a moment after the typing stops, and an answer for older text is dropped.
  const nameText = searchable(typed) ? typed.text : '';
  useEffect(() => {
    if (!nameText) {
      setFound({ state: 'idle' });
      return undefined;
    }
    let live = true;
    setFound((held) => (held.state === 'hits' ? held : { state: 'searching' }));
    const timer = setTimeout(() => {
      void searchStores(nameText, baseURL).then((result) => {
        if (!live) return;
        if (result.kind === 'results') setFound({ state: 'hits', hits: result.hits.slice(0, 6) });
        else if (result.kind === 'rate_limited') setFound({ state: 'trouble', words: 'Too many searches just now. Wait a moment, or type the shop’s web address.' });
        else if (result.kind === 'offline') setFound({ state: 'trouble', words: 'Cannot reach the server. Check your connection.' });
        else setFound({ state: 'hits', hits: [] });
      });
    }, TYPING_PAUSE_MS);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [baseURL, nameText]);

  /** The shop is open on this phone: show whose door it is, then hand over to the sign-in. */
  const walkIn = useCallback(
    (store: TenantContext) => {
      Keyboard.dismiss();
      setDoor(store);
      doorT.setValue(0);
      Animated.timing(doorT, { toValue: 1, duration: reduced ? 150 : 260, easing: EASE_OUT, useNativeDriver: true }).start();
      setTimeout(
        () => {
          if (alive.current) onTenantResolved(store);
        },
        reduced ? 200 : DOOR_HOLD_MS
      );
    },
    [doorT, onTenantResolved, reduced]
  );

  /** Runs one way of opening a shop and deals with every way it can end. `again` repeats it, keeping unsent sales. */
  const attempt = useCallback(
    async (key: string, label: string, run: (keepUnsent: boolean) => Promise<OpenStoreResult>, follows = false) => {
      // `follows`: this continues a lookup that has just finished, so the "something is opening" it left is its own.
      if (opening && !follows) return;
      setOpening(key);
      setProblem(null);
      try {
        let result = await run(false);
        if (result.kind === 'blocked') {
          if (!(await confirmLeavingUnsent(result.unsent))) return;
          result = await run(true);
        }
        if (!alive.current) return;
        if (result.kind === 'opened') return walkIn(result.store);
        if (result.kind === 'blocked') return;
        setProblem(describeStoreResult(result, label));
      } catch {
        if (alive.current) setProblem('Something went wrong opening that shop. Check your connection and try again.');
      } finally {
        if (alive.current) setOpening(null);
      }
    },
    [opening, walkIn]
  );

  const openTyped = (key: string, value: string, follows = false) =>
    attempt(key, value, (keepUnsent) => openStore(value, baseURL, { audience: 'staff', keepUnsent }), follows);

  /**
   * An email can be on the staff list of more than one shop. One shop is opened straight away; several are laid out
   * for the person to pick, because the phone cannot know which one they are standing in.
   */
  const openEmail = async (email: string) => {
    if (opening) return;
    setOpening('email');
    setProblem(null);
    const found = await findStoresByEmail(email, baseURL);
    if (!alive.current) return;
    setOpening(null);
    if (found.kind !== 'shops') {
      setProblem(
        found.kind === 'not_found'
          ? 'No shop has that email on its staff list. Check the spelling, or ask the owner to add you.'
          : describeStoreResult(found, email)
      );
      return;
    }
    const only = found.hits.length === 1 ? found.hits[0] : undefined;
    if (only) return openTyped(`hit:${only.slug}`, only.host ?? only.slug, true);
    setEmailShops({ email, hits: found.hits });
  };

  const openRemembered = (store: StoreSnapshot) =>
    attempt(`known:${store.businessId}`, store.displayName, (keepUnsent) => openRememberedStore(store.businessId, baseURL, { audience: 'staff', keepUnsent }));

  /** Enter on the keyboard does the obvious thing for what is in the box. */
  const submit = () => {
    if (typed.kind === 'email') return void openEmail(typed.email);
    if (typed.kind === 'address') return void openTyped('address', typed.host);
    if (typed.kind === 'name') {
      if (found.state === 'hits' && found.hits.length === 1 && found.hits[0]) return void openTyped(`hit:${found.hits[0].slug}`, found.hits[0].host ?? found.hits[0].slug);
      if (typed.slug) return void openTyped('slug', typed.slug);
    }
  };

  const busy = opening !== null;
  const hits = found.state === 'hits' ? found.hits : [];
  /** Nobody has used a shop on this phone yet: opening one is most likely why they are here, so it leads. */
  const firstTime = Boolean(onCreateShop) && remembered.length === 0;

  return (
    <AuthFrame
      name={appTitle}
      icon="storefront-outline"
      title={greeting}
      subtitle="Which shop are you working at today?"
      footerExtra={
        onCreateShop && !firstTime ? (
          <View style={styles.createShopWrap}>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel="New to Kiosk? Create your shop"
            onPress={onCreateShop}
            disabled={busy}
            style={styles.createShop}
          >
            <View style={styles.createShopIcon}>
              <Ionicons name="add" size={18} color={MART.fallbackPrimary} />
            </View>
            <View style={styles.choiceText}>
              <MartText variant="label">New to Kiosk?</MartText>
              <MartText variant="meta" color={MART.inkMuted} numberOfLines={1}>
                Create your shop
              </MartText>
            </View>
            <Ionicons name="arrow-forward" size={18} color={MART.inkQuiet} />
          </PressableScale>
          </View>
        ) : null
      }
      // The shop's door: its name over its own colour, for the half second before the sign-in appears.
      overlay={
        door ? (
          <Animated.View pointerEvents="auto" accessibilityViewIsModal style={[StyleSheet.absoluteFill, styles.door, { backgroundColor: brand, opacity: doorT }]}>
            <Animated.View
              style={{
                alignItems: 'center',
                gap: SPACE.lg,
                transform: reduced ? [] : [{ scale: doorT.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] }) }],
              }}
            >
              <View style={[styles.doorPlaque, { backgroundColor: on.primary }]}>
                <MartText variant="display" color={brand}>
                  {shopInitials(door.displayName)}
                </MartText>
              </View>
              <MartText variant="display" color={on.primary} style={{ textAlign: 'center' }} accessibilityRole="header">
                {door.displayName}
              </MartText>
              <MartText variant="body" color={on.secondary}>
                Opening the shop…
              </MartText>
            </Animated.View>
          </Animated.View>
        ) : null
      }
    >
      {firstTime && typed.kind === 'empty' ? (
        <Arrive index={0} reduced={reduced}>
          <PressableScale
            scaleTo={0.97}
            accessibilityRole="button"
            accessibilityLabel="New to Kiosk? Open your shop"
            onPress={onCreateShop}
            disabled={busy}
            style={styles.hero}
          >
            <View style={styles.heroGlow} pointerEvents="none" />
            <View style={styles.heroBadge}>
              <Ionicons name="sparkles" size={13} color={MART.fallbackPrimary} />
              <MartText variant="meta" color={MART.fallbackPrimary} style={styles.heroBadgeText}>
                NEW TO KIOSK?
              </MartText>
            </View>
            <MartText variant="display" color={MART.paperElevated} style={styles.heroTitle}>
              Open your shop
            </MartText>
            <MartText variant="body" color="rgba(255,255,255,0.82)">
              Three quick steps, right here on your phone.
            </MartText>
            <Breathe style={styles.heroCtaWrap}>
              <View style={styles.heroCta}>
                <MartText variant="label" color={MART.fallbackPrimary} style={styles.heroCtaText}>
                  Let's go
                </MartText>
                <Ionicons name="arrow-forward" size={18} color={MART.fallbackPrimary} />
              </View>
            </Breathe>
            <View style={styles.heroStore} pointerEvents="none">
              <Ionicons name="storefront" size={86} color="rgba(255,255,255,0.12)" />
            </View>
          </PressableScale>
        </Arrive>
      ) : null}

      {firstTime && typed.kind === 'empty' ? (
        <View style={styles.orRow}>
          <View style={styles.orRule} />
          <MartText variant="meta" color={MART.inkQuiet}>
            or join a shop you work at
          </MartText>
          <View style={styles.orRule} />
        </View>
      ) : null}

      {remembered.length > 0 && typed.kind === 'empty' ? (
        <View style={{ gap: SPACE.sm }}>
          <MartText variant="meta" color={MART.inkQuiet} style={styles.sectionLabel}>
            ON THIS PHONE
          </MartText>
          {remembered.map((store, index) => (
            <Arrive key={store.businessId} index={index} reduced={reduced}>
              <Choice
                mark={<ShopMark name={store.displayName} logoUrl={typeof store.branding?.logoUrl === 'string' ? store.branding.logoUrl : null} />}
                title={store.displayName}
                subtitle={store.host}
                busy={opening === `known:${store.businessId}`}
                disabled={busy}
                onPress={() => void openRemembered(store)}
              />
            </Arrive>
          ))}
        </View>
      ) : null}

      <View style={{ gap: SPACE.sm }}>
        <Field
          on="tile"
          label={remembered.length > 0 && typed.kind === 'empty' ? 'Or find another shop' : 'Find your shop'}
          icon={typed.kind === 'email' || typed.kind === 'email_started' ? 'mail-outline' : typed.kind === 'address' ? 'globe-outline' : 'search-outline'}
          placeholder="Shop name, web address or email"
          value={input}
          onChangeText={(next) => {
            setInput(next);
            setProblem(null);
          }}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="go"
          onSubmitEditing={submit}
          editable={!busy}
          accessibilityLabel="Shop name, web address or your work email"
        />
        <MartText variant="meta" color={MART.inkMuted} style={{ marginLeft: SPACE.xs }}>
          {typedHint(typed)}
        </MartText>
      </View>

      {problem ? <AuthMessage tone="problem">{problem}</AuthMessage> : null}

      {typed.kind === 'email' && emailShops?.email !== typed.email ? (
        <Arrive index={0} reduced={reduced}>
          <Choice icon="mail-outline" title="Find my shop" subtitle={typed.email} busy={opening === 'email'} disabled={busy} onPress={() => void openEmail(typed.email)} />
        </Arrive>
      ) : null}

      {typed.kind === 'email' && emailShops?.email === typed.email ? (
        <View style={{ gap: SPACE.sm }}>
          <MartText variant="label" color={MART.inkMuted}>
            This email works at {emailShops.hits.length} shops. Which one today?
          </MartText>
          {emailShops.hits.map((hit, index) => (
            <Arrive key={hit.slug} index={index} reduced={reduced}>
              <Choice
                mark={<ShopMark name={hit.name} logoUrl={hit.logoUrl ?? null} />}
                title={hit.name}
                subtitle={hit.host ?? hit.slug}
                busy={opening === `hit:${hit.slug}`}
                disabled={busy}
                onPress={() => void openTyped(`hit:${hit.slug}`, hit.host ?? hit.slug)}
              />
            </Arrive>
          ))}
        </View>
      ) : null}

      {typed.kind === 'address' ? (
        <Arrive index={0} reduced={reduced}>
          <Choice icon="globe-outline" title="Open this shop" subtitle={typed.host} busy={opening === 'address'} disabled={busy} onPress={() => void openTyped('address', typed.host)} />
        </Arrive>
      ) : null}

      {typed.kind === 'name' ? (
        <View style={{ gap: SPACE.sm }}>
          {found.state === 'searching' ? <ActivityIndicator color={brand} style={{ paddingVertical: SPACE.md }} /> : null}
          {found.state === 'trouble' ? (
            <MartText variant="meta" color={MART.inkMuted}>
              {found.words}
            </MartText>
          ) : null}
          {hits.map((hit, index) => (
            <Arrive key={hit.slug} index={index} reduced={reduced}>
              <Choice
                mark={<ShopMark name={hit.name} logoUrl={hit.logoUrl ?? null} />}
                title={hit.name}
                subtitle={hit.host ?? hit.slug}
                busy={opening === `hit:${hit.slug}`}
                disabled={busy}
                onPress={() => void openTyped(`hit:${hit.slug}`, hit.host ?? hit.slug)}
              />
            </Arrive>
          ))}
          {found.state === 'hits' && hits.length === 0 ? (
            <MartText variant="meta" color={MART.inkMuted}>
              No shop by that name is listed. Try its web address or your work email.
            </MartText>
          ) : null}
          {/* A shop the directory does not list can still be reached by its exact web name. It is
              offered only when the search found nothing: beside real matches, half a word is noise. */}
          {typed.slug && found.state === 'hits' && hits.length === 0 ? (
            <Arrive index={hits.length} reduced={reduced}>
              <Choice icon="link-outline" title={`Open “${typed.slug}”`} subtitle="As the shop’s exact web name" busy={opening === 'slug'} disabled={busy} onPress={() => void openTyped('slug', typed.slug as string)} />
            </Arrive>
          ) : null}
        </View>
      ) : null}
    </AuthFrame>
  );
}

const styles = brandSheet(() => StyleSheet.create({
  mark: { borderRadius: RADIUS.sm, alignItems: 'center', justifyContent: 'center', backgroundColor: tint(MART.fallbackPrimary, 0.1) },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.md,
    minHeight: 64,
    paddingVertical: SPACE.sm,
    paddingHorizontal: SPACE.md,
    borderRadius: RADIUS.lg,
    backgroundColor: MART.paperElevated,
    borderWidth: 1,
    borderColor: MART.border,
  },
  choiceText: { flex: 1, minWidth: 0, gap: 2 },
  sectionLabel: { letterSpacing: 0.8, marginLeft: SPACE.xs },
  createShopWrap: { alignSelf: 'stretch' },
  hero: {
    overflow: 'hidden',
    gap: SPACE.sm,
    padding: SPACE.xl,
    borderRadius: RADIUS.xl,
    backgroundColor: MART.fallbackPrimary,
    shadowColor: MART.fallbackPrimary,
    shadowOpacity: 0.35,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  heroGlow: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 999,
    top: -90,
    right: -70,
    backgroundColor: 'rgba(255,255,255,0.10)',
  },
  heroStore: { position: 'absolute', right: -6, bottom: -10 },
  heroBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: SPACE.sm,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
    backgroundColor: MART.paperElevated,
  },
  heroBadgeText: { letterSpacing: 0.8, fontWeight: '700' },
  heroTitle: { marginTop: SPACE.xs },
  heroCtaWrap: { alignSelf: 'flex-start', marginTop: SPACE.sm },
  heroCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.sm,
    minHeight: 46,
    paddingHorizontal: SPACE.xl,
    borderRadius: RADIUS.pill,
    backgroundColor: MART.paperElevated,
  },
  heroCtaText: { fontSize: 15 },
  orRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm },
  orRule: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: MART.borderStrong },
  createShop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.md,
    minHeight: 60,
    paddingVertical: SPACE.sm,
    paddingHorizontal: SPACE.md,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: tint(MART.fallbackPrimary, 0.35),
    backgroundColor: tint(MART.fallbackPrimary, 0.04),
  },
  createShopIcon: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: tint(MART.fallbackPrimary, 0.1),
  },
  door: { alignItems: 'center', justifyContent: 'center', padding: SPACE.xxl },
  doorPlaque: { width: 96, height: 96, borderRadius: RADIUS.lg, alignItems: 'center', justifyContent: 'center' },
}));
