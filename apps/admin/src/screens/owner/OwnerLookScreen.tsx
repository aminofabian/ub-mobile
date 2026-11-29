import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { ApiClient } from '@kiosk/core';
import { Field, Message, Notice, OwnerButton, Panel, ScreenHeader, SectionHead, SkeletonRows } from '../../components/owner-ui';
import { useConfirm } from '../../components/confirm';
import { fetchBusiness, patchLook } from '../../lib/owner-api';
import { pickPhoto, uploadShopLogo } from '../../lib/product-photo';
import { writeFailureWords } from '../../lib/products-api';
import {
  accentOf,
  cleanHex,
  colourFamilies,
  companions,
  familyOf,
  DEFAULT_LOOK_COLORS,
  hasChanges,
  inkOn,
  LOOK_PRESETS,
  lookChanges,
  presetFor,
  primaryCaution,
  readLook,
  statusWords,
  type ColourFamily,
  type LookStatus,
  type ShopLook,
} from '../../lib/shop-look';
import { useLoaded } from '../../lib/use-loaded';
import { GUTTER, MART, RADIUS, SPACE, tint } from '../../theme/mart';
import { Money } from '@kiosk/staff';
import { MartText } from '../../theme/mart-ui';

type Props = {
  api: ApiClient;
  baseURL: string;
  /** The name the phone already has for the shop, shown while the saved look is read. */
  shopName: string;
  /** Called after a save, so this phone reads the shop again and wears what was saved. */
  onSaved: () => void | Promise<void>;
  /** Draws the app again in the saved colours. It starts from the first screen, so it is offered, never done unasked. */
  onWearNow: () => void;
};

type Role = 'admin' | 'till' | 'stock' | 'counter' | 'receipt';

const ROLES: readonly { key: Role; label: string }[] = [
  { key: 'admin', label: 'Admin' },
  { key: 'till', label: 'Till' },
  { key: 'stock', label: 'Stock' },
  { key: 'counter', label: 'Counter' },
  { key: 'receipt', label: 'Receipt' },
];

/** What each job's screen is mostly made of, so the preview shows the colours where that person will meet them. */
const SCENES: Record<Exclude<Role, 'receipt'>, { title: string; rows: readonly [string, string][]; action: string; chip: string }> = {
  admin: { title: 'Today', rows: [['Sales today', 'KES 48,250'], ['Owed to suppliers', 'KES 12,400'], ['Low on the shelf', '6 items']], action: 'See the full report', chip: '3 shifts open' },
  till: { title: 'Sell', rows: [['Unga 2kg', 'KES 210'], ['Milk 500ml', 'KES 65'], ['Sugar 1kg', 'KES 180']], action: 'Charge KES 455', chip: 'Best seller' },
  stock: { title: 'Stock room', rows: [['Rice 5kg', '14 on shelf'], ['Cooking oil 1L', '3 on shelf'], ['Bread', 'Out']], action: 'Start a count', chip: 'Count due' },
  counter: { title: 'Counter', rows: [['Tomatoes', '1.2 kg'], ['Onions', '0.8 kg'], ['Sukuma wiki', '2 bunches']], action: 'Send to the till', chip: 'Invoice 0142' },
};

function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return ((words[0]?.[0] ?? 'K') + (words[1]?.[0] ?? words[0]?.[1] ?? '')).toUpperCase();
}

/** The shop's screens in miniature, wearing the look being tried. Nothing in it can be tapped. */
function Preview({ look, role, logoUri }: { look: ShopLook; role: Role; logoUri: string | null }) {
  const accent = accentOf(look);
  const onPrimary = inkOn(look.primary);
  const onAccent = inkOn(accent);
  // A change of colour settles rather than snaps: the old look fades under the new one.
  const settle = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    settle.setValue(0.55);
    Animated.timing(settle, { toValue: 1, duration: 180, easing: Easing.bezier(0.23, 1, 0.32, 1), useNativeDriver: true }).start();
  }, [look.primary, look.accent, role, settle]);

  if (role === 'receipt') return <ReceiptPreview look={look} logoUri={logoUri} settle={settle} />;
  const scene = SCENES[role];

  return (
    <View style={styles.phone} accessible accessibilityLabel={`Preview of the ${scene.title} screen in the colours being tried`} importantForAccessibility="no-hide-descendants">
      <Animated.View style={{ opacity: settle }}>
        <View style={[styles.phoneHeader, { backgroundColor: look.primary }]}>
          <View style={styles.phoneMark}>
            {logoUri ? (
              <Image source={{ uri: logoUri }} resizeMode="contain" style={styles.phoneLogo} />
            ) : (
              <MartText variant="label" color={look.primary}>
                {initials(look.name)}
              </MartText>
            )}
          </View>
          <View style={{ flex: 1 }}>
            <MartText variant="shelf" color={onPrimary} numberOfLines={1} style={{ opacity: 0.8 }}>
              {(look.name || 'Your shop').toUpperCase()}
            </MartText>
            <MartText variant="title" color={onPrimary} numberOfLines={1}>
              {scene.title}
            </MartText>
          </View>
        </View>
        <View style={styles.phoneBody}>
          <View style={[styles.phoneChip, { backgroundColor: accent }]}>
            <MartText variant="shelf" color={onAccent}>
              {scene.chip}
            </MartText>
          </View>
          {scene.rows.map(([left, right]) => (
            <View key={left} style={styles.phoneRow}>
              <MartText variant="label" numberOfLines={1} style={{ flex: 1 }}>
                {left}
              </MartText>
              <Money variant="label" color={MART.inkMuted} text={right} />
            </View>
          ))}
          <View style={[styles.phoneButton, { backgroundColor: look.primary }]}>
            <MartText variant="label" color={onPrimary}>
              {scene.action}
            </MartText>
          </View>
        </View>
      </Animated.View>
    </View>
  );
}

/** The slip a customer is handed, as far as the look reaches it: the shop's mark and name at the head, its colour on the total. */
function ReceiptPreview({ look, logoUri, settle }: { look: ShopLook; logoUri: string | null; settle: Animated.Value }) {
  const rows: readonly [string, string][] = [['Unga 2kg', '210'], ['Milk 500ml × 2', '130'], ['Sugar 1kg', '180']];
  return (
    <View style={styles.slip} accessible accessibilityLabel="Preview of a receipt in the look being tried" importantForAccessibility="no-hide-descendants">
      <Animated.View style={{ opacity: settle, gap: SPACE.sm }}>
        <View style={styles.slipHead}>
          <View style={[styles.phoneMark, { backgroundColor: look.primary }]}>
            {logoUri ? (
              <Image source={{ uri: logoUri }} resizeMode="contain" style={styles.phoneLogo} />
            ) : (
              <MartText variant="label" color={inkOn(look.primary)}>
                {initials(look.name)}
              </MartText>
            )}
          </View>
          <MartText variant="title" numberOfLines={1}>
            {look.name || 'Your shop'}
          </MartText>
          <MartText variant="meta" color={MART.inkQuiet}>
            Receipt 0142 · Sun 29 Nov, 16:05
          </MartText>
        </View>
        <View style={styles.slipRule} />
        {rows.map(([left, right]) => (
          <View key={left} style={styles.slipRow}>
            <MartText variant="meta" color={MART.inkMuted} style={{ flex: 1 }}>
              {left}
            </MartText>
            <Money variant="meta" text={`KES ${right}`} />
          </View>
        ))}
        <View style={styles.slipRule} />
        <View style={styles.slipRow}>
          <MartText variant="label" style={{ flex: 1 }}>
            Total
          </MartText>
          <Money variant="title" text="KES 520" color={look.primary} />
        </View>
        <MartText variant="meta" color={MART.inkQuiet} style={{ textAlign: 'center' }}>
          Thank you for shopping with us
        </MartText>
      </Animated.View>
    </View>
  );
}

/**
 * A colour chosen by tapping: a row of families, then five shades of the one in use. `none` adds a first choice that
 * clears the colour (the second colour may be absent; the main one may not).
 */
function Palette({
  families,
  value,
  onPick,
  none,
}: {
  families: readonly ColourFamily[];
  value: string | null;
  onPick: (hex: string | null) => void;
  none?: { label: string; shows: string };
}) {
  const held = familyOf(value, families);
  const [open, setOpen] = useState<string | null>(held);
  // A colour picked some other way (a starting look, a typed code) moves the row of shades to where it belongs.
  useEffect(() => {
    if (held) setOpen(held);
  }, [held]);
  const family = families.find((row) => row.name === open) ?? null;
  return (
    <View style={{ gap: SPACE.sm }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.familyRow}>
        {none ? (
          <Pressable accessibilityRole="button" accessibilityLabel={none.label} accessibilityState={{ selected: value === null }} onPress={() => {
            // With no colour chosen there are no shades to offer.
            setOpen(null);
            onPick(null);
          }} hitSlop={4} style={[styles.swatchRing, value === null && { borderColor: MART.ink }]}>
            <View style={[styles.swatch, styles.swatchNone, { borderColor: none.shows }]}>
              <View style={[styles.swatchNoneDot, { backgroundColor: none.shows }]} />
            </View>
          </Pressable>
        ) : null}
        {families.map((row) => (
          <Swatch key={row.name} color={row.swatch} selected={open === row.name && value !== null && held === row.name} label={`${row.name} colours`} onPress={() => {
            setOpen(row.name);
            onPick(row.swatch);
          }} />
        ))}
      </ScrollView>
      {family ? (
        <View style={styles.shadeRow} accessibilityLabel={`Shades of ${family.name.toLowerCase()}`}>
          {family.shades.map((shade, index) => {
            const selected = value?.toLowerCase() === shade;
            return (
              <Pressable
                key={shade}
                accessibilityRole="button"
                accessibilityLabel={`${family.name}, shade ${index + 1} of ${family.shades.length}`}
                accessibilityState={{ selected }}
                onPress={() => onPick(shade)}
                style={[styles.shade, { backgroundColor: shade }, index === 0 && styles.shadeFirst, index === family.shades.length - 1 && styles.shadeLast]}
              >
                {selected ? <Ionicons name="checkmark" size={18} color={inkOn(shade)} /> : null}
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

function Swatch({ color, selected, label, onPress }: { color: string; selected: boolean; label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected }} onPress={onPress} hitSlop={6} style={[styles.swatchRing, selected && { borderColor: MART.ink }]}>
      <View style={[styles.swatch, { backgroundColor: color }]}>{selected ? <Ionicons name="checkmark" size={16} color={inkOn(color)} /> : null}</View>
    </Pressable>
  );
}

/**
 * The shop's look, set from the phone: its name, its logo and its two colours, tried on a small copy of the screens
 * before anything is saved.
 *
 * Nothing here is kept on the phone alone. Colours and the name go to the server in one save, and only the parts that
 * changed; a logo is sent the moment it is chosen, because a picture cannot be half-saved. Until Save is pressed the
 * preview is the only thing wearing the new colours.
 */
export function OwnerLookScreen({ api, baseURL, shopName, onSaved, onWearNow }: Props) {
  const handle = useLoaded(() => fetchBusiness(api));
  const business = handle.loaded.state === 'ok' ? handle.loaded.value : null;
  const [saved, setSaved] = useState<ShopLook | null>(null);
  const [draft, setDraft] = useState<ShopLook | null>(null);
  const [role, setRole] = useState<Role>('admin');
  const [primaryText, setPrimaryText] = useState('');
  /** The box for typing a colour code is tucked away: most people pick, a few are handed a code by a designer. */
  const [typing, setTyping] = useState(false);
  const [saving, setSaving] = useState(false);
  const [sendingLogo, setSendingLogo] = useState(false);
  const [pickedLogo, setPickedLogo] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  /** A save of colours has landed, so there is a new look this phone could put on. */
  const [wearable, setWearable] = useState(false);
  const confirm = useConfirm();

  // The saved look is taken up once. A later re-read (pull to refresh is not offered here) must not wipe what is being tried.
  useEffect(() => {
    if (saved || !business) return;
    const look = readLook(business.branding, business.name || shopName);
    setSaved(look);
    setDraft(look);
    setPrimaryText(look.primary);
  }, [business, saved, shopName]);

  const status: LookStatus = saving ? 'saving' : saved && draft && hasChanges(saved, draft) ? 'changed' : 'saved';
  const caution = draft ? primaryCaution(draft.primary) : null;
  const suggestions = useMemo(() => (draft ? companions(draft.primary) : []), [draft]);
  const primaryBad = primaryText.trim() !== '' && cleanHex(primaryText) === null;
  const mainFamilies = useMemo(() => colourFamilies('main'), []);
  const secondFamilies = useMemo(() => colourFamilies('second'), []);

  if (!draft || !saved) {
    return (
      <ScrollView contentContainerStyle={styles.content} contentInsetAdjustmentBehavior="automatic">
        <ScreenHeader title="App look" eyebrow="Your shop's name, logo and colours" />
        {handle.loaded.state === 'denied' || handle.loaded.state === 'failed' ? (
          <Message icon="cloud-offline-outline" title="Could not read the shop's look" body={handle.loaded.words} action={{ label: 'Try again', onPress: () => void handle.reload() }} />
        ) : (
          <SkeletonRows count={4} />
        )}
      </ScrollView>
    );
  }

  const change = (next: Partial<ShopLook>) => {
    setDraft({ ...draft, ...next });
    setProblem(null);
    setDone(null);
  };
  const setPrimary = (hex: string) => {
    setPrimaryText(hex);
    change({ primary: hex });
  };
  const setAccent = (hex: string | null) => change({ accent: hex });

  const save = async () => {
    if (saving) return;
    const patch = lookChanges(saved, draft);
    if (Object.keys(patch).length === 0) return;
    setSaving(true);
    setProblem(null);
    try {
      const answer = await patchLook(api, patch);
      const look = answer ? readLook(answer.branding, answer.name) : draft;
      setSaved(look);
      setDraft(look);
      setPrimaryText(look.primary);
        // This phone reads the shop again before "wear it here" is offered, so the offer is of the look just saved.
      await Promise.resolve(onSaved()).catch(() => undefined);
      setDone('Saved. Staff phones take the new look up the next time someone signs in.');
      setWearable(true);
    } catch (error) {
      setProblem(writeFailureWords(error));
    } finally {
      setSaving(false);
    }
  };

  const chooseLogo = async () => {
    if (sendingLogo) return;
    const pick = await pickPhoto('library');
    if (pick.kind === 'cancelled') return;
    if (pick.kind !== 'picked') {
      setProblem(pick.words);
      return;
    }
    setSendingLogo(true);
    setProblem(null);
    const sent = await uploadShopLogo(baseURL, pick.photo);
    setSendingLogo(false);
    if (!sent.ok) {
      setProblem(sent.words);
      return;
    }
    setPickedLogo(pick.photo.uri);
    setDone('Logo saved.');
    await Promise.resolve(onSaved()).catch(() => undefined);
  };

  const reset = async () => {
    const yes = await confirm({
      title: 'Go back to the Kiosk look?',
      message: 'The preview changes now. Nothing is saved until you press Save.',
      confirmLabel: 'Use Kiosk look',
      cancelLabel: 'Cancel',
      icon: 'color-palette-outline',
    });
    if (!yes) return;
    setPrimaryText(DEFAULT_LOOK_COLORS.primary);
    change({ ...DEFAULT_LOOK_COLORS });
  };

  const chosenPreset = presetFor(draft);
  const logoUri = pickedLogo ?? draft.logoUrl;

  return (
    <View style={styles.fill}>
      <ScrollView contentContainerStyle={styles.content} contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled">
        <ScreenHeader title="App look" eyebrow="Try it here first. Staff see it once you save." />

        <Preview look={draft} role={role} logoUri={logoUri} />
        {/* Five choices do not fit a segmented control at this size, so they are chips that scroll if they must. */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.roleRow} accessibilityRole="tablist">
          {ROLES.map((option) => {
            const selected = option.key === role;
            return (
              <Pressable
                key={option.key}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                onPress={() => setRole(option.key)}
                hitSlop={4}
                style={[styles.roleChip, selected && { backgroundColor: MART.ink }]}
              >
                <MartText variant="label" color={selected ? MART.paperElevated : MART.inkMuted} numberOfLines={1}>
                  {option.label}
                </MartText>
              </Pressable>
            );
          })}
        </ScrollView>

        {problem ? <Notice tone="bad">{problem}</Notice> : null}
        {done && status === 'saved' ? (
          <Notice tone="ok" {...(wearable ? { action: { label: 'Wear it here now', onPress: onWearNow } } : {})}>
            {done}
          </Notice>
        ) : null}

        <SectionHead>Start from a look</SectionHead>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.presets}>
          {LOOK_PRESETS.map((preset) => {
            const selected = chosenPreset === preset.id;
            return (
              <Pressable
                key={preset.id}
                accessibilityRole="button"
                accessibilityLabel={`${preset.name} look`}
                accessibilityState={{ selected }}
                onPress={() => {
                  setPrimaryText(preset.primary);
                  change({ primary: preset.primary, accent: preset.accent });
                }}
                style={[styles.preset, selected && { borderColor: MART.ink }]}
              >
                <View style={styles.presetColors}>
                  <View style={[styles.presetMain, { backgroundColor: preset.primary }]} />
                  {preset.accent ? <View style={[styles.presetSide, { backgroundColor: preset.accent }]} /> : null}
                </View>
                <MartText variant="meta" color={selected ? MART.ink : MART.inkMuted}>
                  {preset.name}
                </MartText>
              </Pressable>
            );
          })}
        </ScrollView>

        <SectionHead>Main colour</SectionHead>
        <Panel style={{ gap: SPACE.md }}>
          <Palette families={mainFamilies} value={draft.primary} onPick={(hex) => hex && setPrimary(hex)} />
          {caution ? <Notice tone="warn">{caution}</Notice> : null}
          {typing ? (
            <Field
              label="Colour code"
              value={primaryText}
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={7}
              placeholder="#014b10"
              error={primaryBad ? 'A colour is six letters and numbers after a #, like #014b10.' : null}
              onChangeText={(text) => {
                setPrimaryText(text);
                const hex = cleanHex(text);
                if (hex && text.trim().length >= 6) change({ primary: hex });
              }}
            />
          ) : (
            <Pressable accessibilityRole="button" onPress={() => setTyping(true)} hitSlop={8} style={styles.typeIt}>
              <MartText variant="meta" color={MART.inkMuted}>
                {`Have a colour code? Now ${draft.primary}`}
              </MartText>
            </Pressable>
          )}
        </Panel>

        <SectionHead>Second colour</SectionHead>
        <Panel style={{ gap: SPACE.md }}>
          <MartText variant="meta" color={MART.inkMuted}>
            For small highlights. Leave it off and they follow your main colour.
          </MartText>
          <Palette families={secondFamilies} value={draft.accent} onPick={setAccent} none={{ label: 'No second colour', shows: draft.primary }} />
          <View style={{ gap: SPACE.sm }}>
            <MartText variant="meta" color={MART.inkMuted}>
              Goes well with your main colour
            </MartText>
            <View style={styles.swatches}>
              {suggestions.map((hex) => (
                <Swatch key={hex} color={hex} selected={draft.accent?.toLowerCase() === hex} label={`Use ${hex} as the second colour`} onPress={() => setAccent(hex)} />
              ))}
            </View>
          </View>
        </Panel>

        <SectionHead>Name and logo</SectionHead>
        <Panel style={{ gap: SPACE.lg }}>
          <Field label="Name on the screens" value={draft.name} maxLength={60} onChangeText={(name) => change({ name })} />
          <View style={styles.logoRow}>
            <View style={styles.logoWell}>
              {logoUri ? <Image source={{ uri: logoUri }} resizeMode="contain" style={styles.logo} /> : <Ionicons name="image-outline" size={22} color={MART.inkQuiet} />}
            </View>
            <View style={{ flex: 1, gap: SPACE.xs }}>
              <MartText variant="label">{logoUri ? 'Your logo' : 'No logo yet'}</MartText>
              <MartText variant="meta" color={MART.inkMuted}>
                A square picture works best. It is saved as soon as you choose it.
              </MartText>
            </View>
          </View>
          <OwnerButton kind="quiet" label={logoUri ? 'Change the logo' : 'Choose a logo'} busy={sendingLogo} onPress={() => void chooseLogo()} />
        </Panel>

        <Pressable accessibilityRole="button" onPress={() => void reset()} hitSlop={8} style={styles.reset}>
          <MartText variant="meta" color={MART.inkMuted}>
            Go back to the Kiosk look
          </MartText>
        </Pressable>
      </ScrollView>

      <View style={styles.bar}>
        <View style={styles.status} accessibilityLiveRegion="polite">
          <View style={[styles.statusDot, { backgroundColor: status === 'saved' ? MART.success : status === 'saving' ? MART.inkQuiet : MART.gold }]} />
          <MartText variant="meta" color={MART.inkMuted}>
            {statusWords(status)}
          </MartText>
        </View>
        <OwnerButton label="Save for every phone" busy={saving} disabled={status === 'saved' || primaryBad} onPress={() => void save()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: MART.paper },
  content: { padding: GUTTER, gap: SPACE.lg, paddingBottom: SPACE.xl * 2 },
  phone: { alignSelf: 'center', width: 250, borderRadius: 28, borderWidth: 6, borderColor: MART.ink, backgroundColor: MART.paper, overflow: 'hidden' },
  phoneHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm, paddingHorizontal: SPACE.md, paddingTop: SPACE.xl, paddingBottom: SPACE.lg },
  phoneMark: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#ffffff', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  phoneLogo: { width: 30, height: 30 },
  phoneBody: { padding: SPACE.md, gap: SPACE.sm },
  phoneChip: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  phoneRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm, paddingVertical: 9, paddingHorizontal: SPACE.sm, borderRadius: 10, backgroundColor: MART.paperElevated, borderWidth: 1, borderColor: MART.border },
  phoneButton: { marginTop: SPACE.xs, paddingVertical: 11, borderRadius: 999, alignItems: 'center' },
  presets: { gap: SPACE.sm, paddingRight: GUTTER },
  preset: { width: 92, gap: SPACE.xs, padding: 6, borderRadius: RADIUS.md, borderWidth: 2, borderColor: 'transparent', backgroundColor: MART.paperElevated },
  presetColors: { flexDirection: 'row', height: 46, borderRadius: 10, overflow: 'hidden' },
  presetMain: { flex: 3 },
  presetSide: { flex: 1 },
  slip: { alignSelf: 'center', width: 250, padding: SPACE.lg, borderRadius: RADIUS.md, backgroundColor: MART.paperElevated, borderWidth: 1, borderColor: MART.border },
  slipHead: { alignItems: 'center', gap: SPACE.xs },
  slipRule: { height: 1, backgroundColor: MART.border },
  slipRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm },
  familyRow: { gap: 2, paddingRight: SPACE.sm },
  shadeRow: { flexDirection: 'row', height: 46 },
  shade: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  shadeFirst: { borderTopLeftRadius: 12, borderBottomLeftRadius: 12 },
  shadeLast: { borderTopRightRadius: 12, borderBottomRightRadius: 12 },
  swatchNone: { backgroundColor: MART.paperElevated, borderWidth: 2 },
  swatchNoneDot: { width: 10, height: 10, borderRadius: 5, opacity: 0.5 },
  typeIt: { alignSelf: 'flex-start', paddingVertical: SPACE.xs },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.sm },
  swatchRing: { padding: 3, borderRadius: 999, borderWidth: 2, borderColor: 'transparent' },
  swatch: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: tint(MART.ink, 0.12) },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md },
  logoWell: { width: 60, height: 60, borderRadius: RADIUS.md, backgroundColor: MART.paperSunken, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  logo: { width: 52, height: 52 },
  reset: { alignSelf: 'center', paddingVertical: SPACE.sm },
  bar: { gap: SPACE.sm, paddingHorizontal: GUTTER, paddingTop: SPACE.md, paddingBottom: SPACE.xl, backgroundColor: MART.paperElevated, borderTopWidth: 1, borderTopColor: MART.border },
  status: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  roleRow: { gap: 6 },
  roleChip: { paddingHorizontal: 13, paddingVertical: 10, borderRadius: 999, backgroundColor: MART.paperSunken },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
});
