import React, { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import {
  loginWithPassword,
  loginWithPin,
  logout,
  registerAccount,
  resendVerificationEmail,
  clearTokens,
} from '@kiosk/core';
import { API_BASE_URL } from '../lib/config';
import { doneFeel, failFeel } from '../lib/haptics';
import { FONT, MART, RADIUS, SPACE } from '../theme/mart';
import { AuthCard, BrandHeader, EyeToggle, Rise, STAGGER, TextLink } from './AuthChrome';
import { Capsule } from './Capsule';
import { Field } from './Field';

type AuthMode = 'login' | 'register';

/** Same rule as the website: 4–6 digits is a till PIN; anything else is a password. */
function looksLikeStaffPin(secret: string): boolean {
  return /^\d{4,6}$/.test(secret.trim());
}

function PinSlots({ value, accent }: { value: string; accent: string }) {
  const digits = value.replace(/\D/g, '').slice(0, 6);
  return (
    <View style={styles.slots} accessibilityElementsHidden>
      {Array.from({ length: 6 }, (_, i) => (
        <View key={i} style={[styles.slot, Boolean(digits[i]) && { backgroundColor: accent }]} />
      ))}
    </View>
  );
}

export function AccountAuthPanel({
  signedIn,
  primary,
  storeName,
  logoUrl,
  onAuthChange,
}: {
  signedIn: boolean;
  primary: string;
  storeName: string;
  logoUrl?: string | null;
  onAuthChange: () => void;
}) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [secret, setSecret] = useState('');
  const [showSecret, setShowSecret] = useState(false);
  const [loading, setLoading] = useState(false);

  const pinMode = mode === 'login' && looksLikeStaffPin(secret);

  const submit = async () => {
    if (!email.trim() || !secret.trim()) {
      Alert.alert(
        'Missing fields',
        mode === 'login' ? 'Enter email and your PIN or password.' : 'Enter email and password.'
      );
      return;
    }
    if (mode === 'register' && !name.trim()) {
      Alert.alert('Missing name', 'Enter your name to create an account.');
      return;
    }
    if (mode === 'register' && secret.trim().length < 8) {
      Alert.alert('Password too short', 'Password must be at least 8 characters.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'register') {
        const result = await registerAccount(API_BASE_URL, name.trim(), email.trim(), secret);
        Alert.alert(
          'Account created',
          result.verificationUrl
            ? `Check your email to verify your account.\n\nDev link:\n${result.verificationUrl}`
            : 'Check your email to verify your account before signing in.'
        );
        setMode('login');
        setSecret('');
      } else if (looksLikeStaffPin(secret)) {
        await loginWithPin(API_BASE_URL, email.trim(), secret.trim(), '');
        doneFeel();
        onAuthChange();
      } else {
        await loginWithPassword(API_BASE_URL, email.trim(), secret);
        doneFeel();
        onAuthChange();
      }
    } catch (e) {
      failFeel();
      const message = e instanceof Error ? e.message : 'Something went wrong';
      const needsVerification = /email not verified|verify/i.test(message);
      if (needsVerification && email.trim()) {
        Alert.alert('Sign in failed', message, [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Resend verification',
            onPress: () => {
              void resendVerificationEmail(API_BASE_URL, email.trim())
                .then((result) => {
                  Alert.alert(
                    'Verification sent',
                    result.verificationUrl
                      ? `Open this link to verify:\n\n${result.verificationUrl}`
                      : 'Check your email for a new verification link.'
                  );
                })
                .catch((err) => {
                  Alert.alert(
                    'Could not resend',
                    err instanceof Error ? err.message : 'Try again later.'
                  );
                });
            },
          },
        ]);
      } else {
        Alert.alert(mode === 'register' ? 'Sign up failed' : 'Sign in failed', message);
      }
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      await logout(API_BASE_URL);
    } catch {
      await clearTokens();
    }
    onAuthChange();
  };

  if (signedIn) {
    return (
      <Capsule
        label="Sign out"
        kind="quiet"
        size="md"
        chip="log-out-outline"
        onPress={() => void signOut()}
      />
    );
  }

  return (
    <View style={styles.gate}>
      <BrandHeader
        fill={primary}
        name={storeName}
        logoUrl={logoUrl}
        title={mode === 'login' ? 'Sign in' : 'Create an account'}
        subtitle={mode === 'login' ? 'Use your email and PIN or password.' : 'We’ll email you a link to verify.'}
        style={styles.header}
      />

      <AuthCard>
        <Rise delay={140} style={styles.fields}>
          {mode === 'register' ? (
            <Field
              on="tile"
              icon="person-outline"
              placeholder="Full name"
              value={name}
              onChangeText={setName}
              accessibilityLabel="Full name"
              autoComplete="name"
            />
          ) : null}

          <Field
            on="tile"
            icon="mail-outline"
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
            textContentType="username"
            accessibilityLabel="Email"
          />

          <Field
            on="tile"
            icon={pinMode ? 'keypad-outline' : 'lock-closed-outline'}
            placeholder={mode === 'login' ? (pinMode ? '' : 'PIN or password') : 'Password'}
            value={secret}
            onChangeText={setSecret}
            secureTextEntry={!showSecret && !pinMode}
            keyboardType={pinMode ? 'number-pad' : 'default'}
            autoComplete={mode === 'login' ? 'password' : 'new-password'}
            textContentType="password"
            accessibilityLabel={mode === 'login' ? 'PIN or password' : 'Password'}
            style={pinMode ? styles.pinInput : undefined}
            trailing={<EyeToggle shown={showSecret} onToggle={() => setShowSecret((open) => !open)} />}
          />

          {pinMode ? <PinSlots value={secret} accent={primary} /> : null}
        </Rise>

        <Rise delay={140 + STAGGER} style={styles.actions}>
          <Capsule
            label={mode === 'login' ? 'Sign in' : 'Create account'}
            chip="arrow-forward"
            fill={primary}
            busy={loading}
            onPress={() => void submit()}
          />
          <TextLink
            label={mode === 'login' ? 'New here? Create an account' : 'Have an account? Sign in'}
            onPress={() => {
              setMode((current) => (current === 'login' ? 'register' : 'login'));
              setSecret('');
              setShowSecret(false);
            }}
          />
        </Rise>
      </AuthCard>
    </View>
  );
}

const styles = StyleSheet.create({
  gate: {
    paddingBottom: SPACE.xs,
  },
  header: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  fields: {
    gap: SPACE.md,
  },
  actions: {
    gap: SPACE.xs,
  },
  pinInput: {
    fontFamily: FONT.black,
    fontSize: 22,
    letterSpacing: 8,
  },
  slots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACE.sm,
  },
  slot: {
    width: 14,
    height: 14,
    borderRadius: RADIUS.pill,
    backgroundColor: MART.paperSunken,
  },
});
