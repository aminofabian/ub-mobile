import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { askOwner } from '../lib/till-request';
import { Ionicons } from '@expo/vector-icons';
import { MART, onFill, RADIUS, SPACE, tint, TYPE } from '../theme/mart';
import { MartButton, MartText, PressableScale } from '../theme/mart-ui';
import { AuthFrame, AuthMessage } from '../theme/AuthFrame';
import { Field } from '../theme/Field';
import { Entrance } from '../theme/Entrance';
import {
  loginWithPassword,
  loginWithPin,
  resendVerificationEmail,
  type KnownStaff,
  type SignedInUser,
} from '@kiosk/core';
import { canSubmitSignIn, cleanEmail, cleanPin, isEmailComplete, type SignInMethod } from '../lib/sign-in-form';
import { NO_WRONG_TRIES, countWrongTries, describeSignInProblem, type SignInProblem, type WrongTries } from '../lib/sign-in-problems';
import { brandSheet } from '@kiosk/ui';

export interface SignedInDetails {
  /** The person the server named, when it did. */
  user: SignedInUser | null;
  /** What was typed, tidied. */
  email: string;
  /** The shop the sign-in was sent for. The shell uses the answer only if that shop is still the one open. */
  shop: string;
}

interface SignInScreenProps {
  baseURL: string;
  /** The shop this screen is for (its slug). A sign-in is bound to it from the moment it is sent. */
  shop: string;
  shopName?: string | null;
  /** A password beside the PIN (the Cashier and Admin offer it). */
  allowPassword?: boolean;
  /** The platform says pairing works. */
  pairingEnabled?: boolean;
  /** People who signed in on this phone at this shop before, newest first. */
  knownStaff: KnownStaff[];
  /** Why the person is here again, for example that the session ended. */
  notice?: string | null;
  onSignedIn: (details: SignedInDetails) => void;
  /** "Not you?": take one person off the list. */
  onForgetStaff?: (email: string) => void;
  onPair?: () => void;
  onChangeStore?: () => void;
}

export function SignInScreen({
  baseURL,
  shop,
  shopName,
  allowPassword = false,
  pairingEnabled = false,
  knownStaff,
  notice,
  onSignedIn,
  onForgetStaff,
  onPair,
  onChangeStore,
}: SignInScreenProps) {
  const [email, setEmail] = useState('');
  const [pin, setPin] = useState('');
  const [password, setPassword] = useState('');
  const [method, setMethod] = useState<SignInMethod>('password');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<SignInProblem | null>(null);
  const [resent, setResent] = useState<string | null>(null);
  const secretInput = useRef<TextInput>(null);
  const mounted = useRef(true);
  // Two quick taps must not send two attempts: the server counts each wrong PIN.
  const sending = useRef(false);
  // Wrong PINs or passwords in a row for one person: after a few the account may be locked, and the server says
  // the same "doesn't match" even to the right PIN.
  const wrongTries = useRef<WrongTries>(NO_WRONG_TRIES);
  const [showSecret, setShowSecret] = useState(false);
  // A wrong PIN nudges the message sideways once, so the eye goes to it.
  const shake = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!problem) return;
    let cancelled = false;
    void AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (cancelled || reduce) return;
      shake.setValue(0);
      Animated.sequence(
        [8, -7, 5, -3, 0].map((toValue) =>
          Animated.timing(shake, { toValue, duration: 55, useNativeDriver: true })
        )
      ).start();
    });
    return () => {
      cancelled = true;
    };
  }, [problem, shake]);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const typed = cleanEmail(email);
  const known = knownStaff.find((person) => person.email === typed);
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  }, []);
  const firstName = known?.name?.trim().split(/\s+/)[0] ?? null;
  const ask = {
    shopName: shopName ?? shop,
    branchName: null,
    reason:
      problem?.kind === 'not_approved_till'
        ? problem.message
        : 'This phone cannot sell until it is registered as a till.',
  };
  const ready = canSubmitSignIn({ method, email, pin, password });

  // The brand green fills the pass header; its text colour is worked out from it.
  const brand = MART.fallbackPrimary;
  const on = onFill(brand);
  const initials = useMemo(() => {
    const parts = (shopName ?? '').trim().split(/\s+/).filter(Boolean);
    return (parts[0]?.[0] ?? 'K').toUpperCase() + (parts[1]?.[0] ?? '').toUpperCase();
  }, [shopName]);

  const submit = async () => {
    if (!ready || busy || sending.current) return;
    sending.current = true;
    const startedFor = shop;
    setBusy(true);
    setProblem(null);
    setResent(null);
    try {
      const result =
        method === 'pin' ? await loginWithPin(baseURL, typed, pin) : await loginWithPassword(baseURL, typed, password);
      // Not held back when the person has left this screen: the shell decides what an answer for a screen that
      // is gone, or a shop that is closed, is worth.
      onSignedIn({ user: result.user, email: typed, shop: startedFor });
    } catch (error) {
      if (!mounted.current) return;
      const context = { method, shopName: shopName ?? undefined, pairingEnabled };
      wrongTries.current = countWrongTries(wrongTries.current, typed, describeSignInProblem(error, context).kind);
      const found = describeSignInProblem(error, {
        ...context,
        failedTries: wrongTries.current.email === typed ? wrongTries.current.count : 0,
      });
      setProblem(found);
      if (found.clearSecret) {
        setPin('');
        setPassword('');
        secretInput.current?.focus();
      }
    } finally {
      sending.current = false;
      if (mounted.current) setBusy(false);
    }
  };

  const resend = async () => {
    if (!isEmailComplete(typed) || busy) return;
    setBusy(true);
    try {
      await resendVerificationEmail(baseURL, typed);
      if (mounted.current) setResent('Sent. Check your email for the link.');
    } catch {
      if (mounted.current) setResent("Couldn't send it. Try again in a minute.");
    } finally {
      if (mounted.current) setBusy(false);
    }
  };

  const pick = (person: KnownStaff) => {
    setEmail(person.email);
    setProblem(null);
    setResent(null);
    setTimeout(() => secretInput.current?.focus(), 0);
  };

  const notYou = () => {
    if (!known) return;
    onForgetStaff?.(known.email);
    setEmail('');
    setPin('');
    setPassword('');
    setProblem(null);
  };

  const switchMethod = () => {
    setMethod((current) => (current === 'pin' ? 'password' : 'pin'));
    setPin('');
    setPassword('');
    setShowSecret(false);
    setProblem(null);
    setResent(null);
  };

  const title = firstName ? `${greeting}, ${firstName}` : greeting;
  const people = knownStaff.slice(0, 3);
  const secretTrailing = (
    <Pressable
      onPress={() => setShowSecret((shown) => !shown)}
      accessibilityRole="button"
      accessibilityLabel={showSecret ? 'Hide what you typed' : 'Show what you typed'}
      hitSlop={10}
      style={({ pressed }) => [styles.eye, pressed && styles.pressed]}
    >
      <Ionicons name={showSecret ? 'eye-off-outline' : 'eye-outline'} size={20} color={MART.inkQuiet} />
    </Pressable>
  );

  return (
    <AuthFrame
      name={shopName ?? 'Your shop'}
      initials={initials}
      action={onChangeStore ? { label: 'Change', icon: 'swap-horizontal', onPress: onChangeStore, accessibilityLabel: 'Change store' } : null}
      title={title}
      subtitle="Sign in to continue"
      footerNote="Forgot your PIN? Ask the shop owner to reset it."
      footerExtra={
        pairingEnabled && onPair && problem?.action !== 'pair' ? (
          <Pressable onPress={onPair} accessibilityRole="button" accessibilityLabel="Pair this phone with a code" hitSlop={8} style={styles.pairLink}>
            <Ionicons name="qr-code-outline" size={15} color={MART.info} />
            <MartText variant="meta" style={styles.link}>
              New phone? Pair it with a code
            </MartText>
          </Pressable>
        ) : null
      }
    >
      {notice ? <AuthMessage tone="info">{notice}</AuthMessage> : null}

      {people.length > 0 ? (
        <Entrance delay={140} style={styles.people}>
          <MartText variant="meta" color={MART.inkQuiet} style={styles.sectionLabel}>
            ON THIS PHONE
          </MartText>
          {people.map((person) => {
            const chosen = typed === person.email;
            const parts = (person.name || person.email).trim().split(/\s+/).filter(Boolean);
            const mark = (parts[0]?.[0] ?? '?').toUpperCase();
            return (
              <PressableScale
                key={person.email}
                scaleTo={0.98}
                onPress={() => pick(person)}
                disabled={busy}
                accessibilityRole="button"
                accessibilityLabel={`Sign in as ${person.name || person.email}`}
                accessibilityState={{ selected: chosen }}
                style={[styles.person, chosen && { borderColor: brand, backgroundColor: tint(brand, 0.06) }]}
              >
                <View style={[styles.personMark, chosen && { backgroundColor: brand }]}>
                  <MartText variant="label" color={chosen ? on.primary : MART.inkMuted}>
                    {mark}
                  </MartText>
                </View>
                <View style={styles.personText}>
                  <MartText variant="label" numberOfLines={1}>
                    {person.name || person.email}
                  </MartText>
                  {person.name ? (
                    <MartText variant="meta" color={MART.inkQuiet} numberOfLines={1} ellipsizeMode="middle">
                      {person.email}
                    </MartText>
                  ) : null}
                </View>
                <Ionicons
                  name={chosen ? 'checkmark-circle' : 'chevron-forward'}
                  size={chosen ? 20 : 16}
                  color={chosen ? brand : MART.inkQuiet}
                />
              </PressableScale>
            );
          })}
          {known ? (
            <Pressable
              onPress={notYou}
              accessibilityRole="button"
              accessibilityLabel="Not you? Remove from this phone"
              hitSlop={8}
              style={styles.notYou}
            >
              <MartText variant="meta" style={styles.link}>
                Not you? Remove from this phone
              </MartText>
            </Pressable>
          ) : null}
        </Entrance>
      ) : null}

      <Entrance delay={people.length > 0 ? 190 : 140}>
        <Field
          on="tile"
          label="Email"
          icon="mail-outline"
          placeholder="you@shop.co.ke"
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            if (problem) setProblem(null);
          }}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          keyboardType="email-address"
          textContentType="username"
          returnKeyType="next"
          onSubmitEditing={() => secretInput.current?.focus()}
          editable={!busy}
          accessibilityLabel="Email"
        />
      </Entrance>

      <Entrance delay={people.length > 0 ? 240 : 190}>
        {method === 'pin' ? (
          <Field
            ref={secretInput}
            on="tile"
            label="PIN"
            icon="keypad-outline"
            placeholder="••••"
            value={pin}
            onChangeText={(text) => {
              setPin(cleanPin(text));
              if (problem) setProblem(null);
            }}
            secureTextEntry={!showSecret}
            keyboardType="number-pad"
            maxLength={6}
            autoComplete="off"
            importantForAutofill="no"
            returnKeyType="go"
            onSubmitEditing={submit}
            editable={!busy}
            accessibilityLabel="PIN"
            trailing={secretTrailing}
          />
        ) : (
          <Field
            ref={secretInput}
            on="tile"
            label="Password"
            icon="lock-closed-outline"
            placeholder="Your password"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (problem) setProblem(null);
            }}
            secureTextEntry={!showSecret}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="off"
            textContentType="none"
            importantForAutofill="no"
            returnKeyType="go"
            onSubmitEditing={submit}
            editable={!busy}
            accessibilityLabel="Password"
            trailing={secretTrailing}
          />
        )}
      </Entrance>

      {problem ? (
        <Animated.View
          accessibilityLiveRegion="polite"
          style={[styles.problemBox, { transform: [{ translateX: shake }] }]}
        >
          <View style={styles.problemHead}>
            <Ionicons name="alert-circle" size={18} color={MART.danger} />
            <MartText variant="body" color={MART.danger} style={styles.boxText}>
              {problem.message}
            </MartText>
          </View>
          {problem.kind === 'not_approved_till' ? (
            <View style={styles.askRow}>
              <Pressable
                onPress={() => void askOwner('whatsapp', ask)}
                accessibilityRole="button"
                accessibilityLabel="Ask the owner on WhatsApp"
                style={({ pressed }) => [styles.askBtn, pressed && styles.pressed]}
              >
                <Ionicons name="logo-whatsapp" size={16} color={MART.fallbackPrimary} />
                <MartText variant="label" color={MART.fallbackPrimary}>
                  WhatsApp the owner
                </MartText>
              </Pressable>
              <Pressable
                onPress={() => void askOwner('email', ask)}
                accessibilityRole="button"
                accessibilityLabel="Ask the owner by email"
                style={({ pressed }) => [styles.askBtn, pressed && styles.pressed]}
              >
                <Ionicons name="mail-outline" size={16} color={MART.fallbackPrimary} />
                <MartText variant="label" color={MART.fallbackPrimary}>
                  Email
                </MartText>
              </Pressable>
            </View>
          ) : null}
          {problem.action === 'resend_verification' ? (
            <MartButton label="Send the link again" kind="quiet" onPress={resend} disabled={busy} />
          ) : null}
          {problem.action === 'pair' && onPair ? (
            <MartButton label="Pair this phone" kind="quiet" onPress={onPair} disabled={busy} />
          ) : null}
          {resent ? (
            <MartText variant="meta" color={MART.inkQuiet}>
              {resent}
            </MartText>
          ) : null}
        </Animated.View>
      ) : null}

      <Entrance delay={people.length > 0 ? 290 : 240} style={styles.actions}>
        <MartButton label={busy ? 'Signing in…' : 'Sign in'} busy={busy} onPress={submit} disabled={!ready || busy} />
        {allowPassword ? (
          <Pressable
            onPress={switchMethod}
            disabled={busy}
            accessibilityRole="button"
            hitSlop={6}
            style={({ pressed }) => [styles.switchLink, pressed && styles.pressed]}
          >
            <Ionicons
              name={method === 'pin' ? 'lock-closed-outline' : 'keypad-outline'}
              size={15}
              color={MART.inkMuted}
            />
            <MartText variant="label" color={MART.inkMuted}>
              {method === 'pin' ? 'Use password instead' : 'Use PIN instead'}
            </MartText>
          </Pressable>
        ) : null}
      </Entrance>
    </AuthFrame>
  );
}

const styles = brandSheet(() => StyleSheet.create({
  people: { gap: SPACE.sm },
  sectionLabel: { letterSpacing: 0.8, marginLeft: SPACE.xs },
  person: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.md,
    minHeight: 56,
    paddingVertical: SPACE.sm,
    paddingHorizontal: SPACE.md,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: MART.border,
    backgroundColor: MART.paperElevated,
  },
  personMark: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: MART.paperSunken,
  },
  personText: { flex: 1, minWidth: 0 },
  notYou: { alignSelf: 'flex-start', minHeight: 28, justifyContent: 'center', marginLeft: SPACE.xs },
  link: { color: MART.info, fontFamily: TYPE.label.fontFamily },
  eye: { padding: SPACE.xs },
  problemBox: {
    gap: SPACE.sm,
    padding: SPACE.md,
    borderRadius: RADIUS.md,
    backgroundColor: MART.dangerSurface,
  },
  problemHead: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACE.sm },
  boxText: { flex: 1 },
  askRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.sm },
  askBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 44,
    paddingHorizontal: SPACE.md,
    borderRadius: RADIUS.pill,
    backgroundColor: tint(MART.fallbackPrimary, 0.08),
  },
  actions: { gap: SPACE.xs, marginTop: SPACE.xs },
  switchLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    gap: 6,
    minHeight: 44,
    paddingHorizontal: SPACE.md,
  },
  pressed: { opacity: 0.6 },
  pairLink: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44 },
}));
