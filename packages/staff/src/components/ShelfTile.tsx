import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatQty } from '@kiosk/core';
import { FONT, MART, MOTION, RADIUS, SHADOW, SPACE, WEIGHT, onFill, tint, zoneFor } from '../theme/mart';
import { MartText, Money } from '../theme/mart-ui';
import { brandSheet } from '@kiosk/ui';
import { outOfStockLook } from '../lib/out-of-stock-look';

/** What a shelf tile needs to know about a product — the same few facts the till's tiles show. */
export type ShelfTileItem = {
  name: string;
  /** Whole shillings, or null when the shop has not priced it yet. */
  priceCents: number | null;
  /** Ten-thousandths on hand at this branch, or null when the server did not say. */
  onHandUnits: number | null;
  weighed: boolean;
  /** A photograph, when the catalogue has one. */
  imageUrl?: string | null;
  /** How many are already in the basket. */
  inBasket?: number;
  /** Catalogue code, shown on the back of a turning card. */
  sku?: string | null;
  /** Barcode, shown on the back of a turning card. */
  barcode?: string | null;
  /** The shop's name for the unit, when it has one. */
  unitType?: string | null;
};

/** Room the back of a card needs above the price for the close button and one line of the name. */
const BACK_HEAD_MIN = 64;

function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return ((words[0]?.[0] ?? '?') + (words[1]?.[0] ?? words[0]?.[1] ?? '')).toUpperCase();
}

function money(cents: number): string {
  return `KES ${(cents / 100).toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

type Fact = { label: string; value: string };

/** What the back of the card can say that the selling face does not. Missing facts are left out, never shown as zero. */
function shelfFacts(item: ShelfTileItem): Fact[] {
  const facts: Fact[] = [];
  if (item.onHandUnits !== null) {
    facts.push({
      label: 'On hand',
      value: item.onHandUnits <= 0 ? 'Out of stock' : formatQty(item.onHandUnits),
    });
  }
  const sku = item.sku?.trim();
  if (sku) facts.push({ label: 'SKU', value: sku });
  const barcode = item.barcode?.trim();
  if (barcode) facts.push({ label: 'Barcode', value: barcode });
  return facts.slice(0, 4);
}

function mannerOf(item: ShelfTileItem): string | null {
  if (!item.weighed) return null;
  const unit = item.unitType?.trim();
  return unit ? `Sold by weight · ${unit}` : 'Sold by weight';
}

/**
 * Retail POS product tile: compact media, strong name/price, −/qty/+, clear selected vs out-of-stock.
 * Selection = brand border + check + stepper count. Stock = quiet “Out” under the price — never the same mark.
 */
export function ShelfTile({
  item,
  onPress,
  onAdd,
  onRemove,
  onPressRect,
  disabled = false,
  columns = 3,
  nameLines = 2,
  frame = 'grid',
  flip = false,
  sellWhenOut = false,
}: {
  item: ShelfTileItem;
  onPress: () => void;
  onAdd?: () => void;
  onRemove?: () => void;
  onPressRect?: (rect: { x: number; y: number; w: number; h: number }) => void;
  disabled?: boolean;
  columns?: 2 | 3;
  /** How many lines the name may use. The rest wraps instead of ending in an ellipsis sooner than this. */
  nameLines?: number;
  /** `rail` fills a fixed-width card in a horizontal row. `grid` shares a column. */
  frame?: 'grid' | 'rail';
  /**
   * Offer a second face. A control on the card turns it over the vertical axis; tapping the back turns it face up.
   * Adding and removing stay on their own controls, so a turn never changes the basket. Off, there is only the
   * selling face.
   */
  flip?: boolean;
  /**
   * The shop sells from an empty shelf. An out-of-stock card then looks like any other, and says it is out only on
   * its back (or on its face, undimmed, when it cannot turn).
   */
  sellWhenOut?: boolean;
}) {
  const press = useRef(new Animated.Value(0)).current;
  const pressScale = useRef(press.interpolate({ inputRange: [0, 1], outputRange: [1, 0.985] })).current;
  const spin = useRef(new Animated.Value(0)).current;
  const motion = useRef(flipMotion(spin, pressScale)).current;
  const size = useRef({ w: 0, h: 0 });
  const photo = item.imageUrl?.trim() ? item.imageUrl : null;
  const [photoFailed, setPhotoFailed] = useState(false);
  useEffect(() => {
    setPhotoFailed(false);
  }, [photo]);
  const poster = frame === 'rail' || columns === 2;
  const report = (pageX?: number, pageY?: number) => {
    if (!onPressRect || pageX === undefined || pageY === undefined) return;
    const { w, h } = size.current;
    if (w === 0 || h === 0) return;
    onPressRect({ x: pageX - w / 2, y: pageY - h / 2, w, h });
  };
  const lift = (to: number) => {
    Animated.timing(press, {
      toValue: to,
      duration: to ? MOTION.feedback : MOTION.state,
      easing: MOTION.easeOut,
      useNativeDriver: true,
    }).start();
  };
  const out = item.onHandUnits !== null && item.onHandUnits <= 0;
  const look = outOfStockLook({ out, sellWhenOut, flip });
  const count = item.inBasket ?? 0;
  const selected = count > 0;
  const accent = zoneFor(item.name);
  const add = onAdd ?? onPress;

  // Which face is interactive. It changes when a turn lands, so a tap during the turn cannot add a unit through the
  // face that is swinging away. `target` is where the turn is going, including one that has not landed yet.
  const [shown, setShown] = useState<'front' | 'back'>('front');
  const [busy, setBusy] = useState(false);
  const target = useRef<'front' | 'back'>('front');
  const generation = useRef(0);
  const mounted = useRef(true);
  const reduced = useRef(false);
  useEffect(() => {
    mounted.current = true;
    const apply = (on: boolean) => {
      reduced.current = on;
    };
    let live = true;
    void AccessibilityInfo.isReduceMotionEnabled()
      .then((on) => {
        if (live) apply(on);
      })
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (on) => {
      if (live) apply(on);
    });
    return () => {
      live = false;
      mounted.current = false;
      sub.remove();
    };
  }, []);

  const turnTo = (next: 'front' | 'back') => {
    if (disabled) return;
    const id = ++generation.current;
    target.current = next;
    const dest = next === 'back' ? 1 : 0;
    if (reduced.current) {
      spin.setValue(dest);
      setShown(next);
      setBusy(false);
      return;
    }
    setBusy(true);
    spin.stopAnimation((value) => {
      if (!mounted.current || id !== generation.current) return;
      const distance = Math.abs(dest - value);
      if (distance < 0.02) {
        spin.setValue(dest);
        setShown(next);
        setBusy(false);
        return;
      }
      Animated.timing(spin, {
        toValue: dest,
        duration: Math.max(140, Math.round(FLIP_MS * distance)),
        easing: EASE_TURN,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (!finished || !mounted.current || id !== generation.current) return;
        setShown(next);
        setBusy(false);
      });
    });
  };
  const toggle = () => turnTo(target.current === 'front' ? 'back' : 'front');

  const frameStyle = frame === 'rail' ? styles.tileRail : columns === 2 ? styles.tileTwo : styles.tileThree;
  const body = (
    <>
      <Pressable
        onPressIn={(event) => {
          lift(1);
          report(event.nativeEvent.pageX, event.nativeEvent.pageY);
        }}
        onPressOut={() => lift(0)}
        onPress={add}
        disabled={disabled || (flip && busy)}
        accessibilityRole="button"
        accessibilityLabel={[
          item.name,
          item.priceCents === null ? 'no price' : money(item.priceCents),
          out ? 'out of stock' : item.onHandUnits === null ? null : `${formatQty(item.onHandUnits)} on hand`,
          selected ? `${count} in basket` : null,
        ]
          .filter(Boolean)
          .join(', ')}
      >
        <View style={poster ? undefined : styles.wellPad}>
          <View style={[poster ? styles.poster : styles.well, { backgroundColor: tint(accent, look.dim ? 0.08 : 0.12) }]}>
            {photo && !photoFailed ? (
              <Image
                source={{ uri: photo }}
                style={[styles.image, look.dim && styles.imageOut]}
                resizeMode="cover"
                onError={() => setPhotoFailed(true)}
              />
            ) : (
              <MartText variant={poster ? 'title' : 'label'} color={tint(MART.ink, look.dim ? 0.28 : 0.5)} style={styles.mark}>
                {initialsOf(item.name)}
              </MartText>
            )}
            {selected ? (
              <View style={styles.check} accessibilityElementsHidden>
                <Ionicons name="checkmark" size={12} color={onFill(MART.fallbackPrimary).primary} />
              </View>
            ) : null}
          </View>
        </View>

        <View style={styles.info}>
          <MartText variant="heading" {...(nameLines > 0 ? { numberOfLines: nameLines } : {})} style={[styles.name, poster && styles.namePoster, frame === 'rail' && styles.nameRail]}>
            {item.name}
          </MartText>
          {item.priceCents === null ? (
            <MartText variant="price" color={MART.inkQuiet} style={styles.price}>
              No price
            </MartText>
          ) : (
            <Money cents={item.priceCents} color={MART.ink} style={styles.price} />
          )}
          {look.onFront ? (
            <MartText variant="meta" color={MART.danger} style={styles.stockOut}>
              Out of stock
            </MartText>
          ) : item.weighed && item.onHandUnits === null ? (
            <MartText variant="meta" color={MART.inkQuiet} style={styles.stock}>
              by weight
            </MartText>
          ) : (
            <View style={styles.stockSpacer} />
          )}
        </View>
      </Pressable>

      <View style={[styles.stepper, selected && styles.stepperOn]}>
        <Pressable
          onPress={onRemove}
          disabled={disabled || !selected || !onRemove}
          hitSlop={4}
          accessibilityRole="button"
          accessibilityLabel={selected ? `One fewer ${item.name}` : undefined}
          style={({ pressed }) => [styles.stepHit, (!selected || !onRemove) && styles.stepDim, pressed && styles.stepPressed]}
        >
          <Ionicons name="remove" size={16} color={selected ? MART.ink : MART.inkQuiet} />
        </Pressable>
        <MartText variant="heading" color={MART.ink} style={styles.stepCount}>
          {count}
        </MartText>
        <Pressable
          onPress={add}
          disabled={disabled}
          hitSlop={4}
          accessibilityRole="button"
          accessibilityLabel={`Add ${item.name}`}
          style={({ pressed }) => [styles.stepPlus, pressed && styles.stepPressed]}
        >
          <Ionicons name="add" size={16} color={onFill(MART.fallbackPrimary).primary} />
        </Pressable>
      </View>
    </>
  );

  if (!flip) {
    return (
      <Animated.View
        onLayout={(event) => {
          const { width, height } = event.nativeEvent.layout;
          size.current = { w: width, h: height };
        }}
        style={[
          styles.tile,
          frameStyle,
          selected && styles.tileSelected,
          disabled && styles.off,
          { transform: [{ scale: pressScale }] },
        ]}
      >
        {body}
      </Animated.View>
    );
  }

  const frontHidden = shown !== 'front';
  const backHidden = shown !== 'back';
  const on = onFill(MART.fallbackPrimary);
  return (
    <Animated.View
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout;
        size.current = { w: width, h: height };
      }}
      style={[
        styles.stage,
        frameStyle,
        disabled && styles.off,
        busy && styles.above,
        { transform: motion.scale },
      ]}
    >
      <Animated.View pointerEvents="none" style={[styles.ground, motion.ground]} />
      <Animated.View pointerEvents="none" style={[styles.plate, motion.plate]} />
      <Animated.View
        collapsable={false}
        pointerEvents={frontHidden ? 'none' : 'auto'}
        accessibilityElementsHidden={frontHidden}
        importantForAccessibility={frontHidden ? 'no-hide-descendants' : 'auto'}
        style={[styles.face, styles.faceFront, selected && styles.tileSelected, motion.front]}
      >
        {body}
        <Pressable
          onPress={toggle}
          disabled={disabled}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={`Details for ${item.name}`}
          accessibilityHint="Turns the card over. Does not change the sale."
          style={({ pressed }) => [styles.turnHit, pressed && styles.turnPressed]}
        >
          <View style={styles.turn}>
            <Ionicons name="information-circle-outline" size={16} color={MART.ink} />
          </View>
        </Pressable>
      </Animated.View>
      <Animated.View
        collapsable={false}
        pointerEvents={backHidden ? 'none' : 'auto'}
        accessibilityElementsHidden={backHidden}
        importantForAccessibility={backHidden ? 'no-hide-descendants' : 'auto'}
        style={[styles.face, styles.faceBack, { borderColor: selected ? on.primary : on.hairline }, motion.back]}
      >
        <TileBack
          item={item}
          disabled={disabled}
          dense={frame === 'rail'}
          stamp={frame !== 'rail'}
          photo={photo && !photoFailed ? photo : null}
          onAdd={add}
          {...(onRemove ? { onRemove } : {})}
          onTurn={() => turnTo('front')}
        />
      </Animated.View>
    </Animated.View>
  );
}

/** Soft contour lines in the brand field: the tide the ticket sits on, not another thing to read. */
function WaveBackdrop({ hairline, wash }: { hairline: string; wash: string }) {
  return (
    <View pointerEvents="none" style={styles.waveLayer}>
      <View style={[styles.waveBlob, { backgroundColor: wash }]} />
      <View style={[styles.waveArc, styles.waveArcA, { borderColor: hairline }]} />
      <View style={[styles.waveArc, styles.waveArcB, { borderColor: hairline }]} />
      <View style={[styles.waveArc, styles.waveArcC, { borderColor: hairline }]} />
    </View>
  );
}

/** A small curved rule under the name: short strokes following one sine, so the eye reads a curve, not zig-zag. */
function WaveRule({ color }: { color: string }) {
  const count = 11;
  return (
    <View pointerEvents="none" style={styles.waveRule}>
      {Array.from({ length: count }, (_, index) => {
        const t = index / (count - 1);
        return (
          <View
            key={index}
            style={[
              styles.waveSeg,
              {
                backgroundColor: color,
                transform: [
                  { translateY: Math.sin(t * Math.PI * 2) * 2 },
                  { rotate: `${Math.cos(t * Math.PI * 2) * 16}deg` },
                ],
              },
            ]}
          />
        );
      })}
    </View>
  );
}

/**
 * The paper meets the green in one shallow circular arc. A single broad curve, not a row of scallops: the tangent
 * changes gradually across the card, which is what makes the edge read as a wave rather than a serration.
 */
function TicketCurve({ width }: { width: number }) {
  const sag = Math.min(18, Math.max(7, width * 0.08));
  const radius = (width * width) / (8 * sag) + sag / 2;
  return (
    <View pointerEvents="none" style={[styles.ticketCurveWrap, { top: -sag, height: sag * 2 }]}>
      <View
        style={[
          styles.ticketCurve,
          {
            width: radius * 2,
            height: radius * 2,
            borderRadius: radius,
            left: width / 2 - radius,
          },
        ]}
      />
    </View>
  );
}

/**
 * The reverse is a ticket, not a form. The brand field carries the name and the price — what you are selling.
 * Under the price, one line says what is left. A plate at the foot carries the codes that find it. The + stays
 * outside both, so counting never turns the card.
 */
function TileBack({
  item,
  onTurn,
  onAdd,
  onRemove,
  disabled,
  dense,
  stamp,
  photo,
}: {
  item: ShelfTileItem;
  onTurn: () => void;
  onAdd: () => void;
  onRemove?: () => void;
  disabled: boolean;
  /** Best-seller rail: the name is set a touch smaller, and still wraps in full. */
  dense: boolean;
  /** A round image stamp (the photo, or the initials). Left off the narrow rail, where it would leave the name one word wide. */
  stamp: boolean;
  photo: string | null;
}) {
  const on = onFill(MART.fallbackPrimary);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const width = size.width;
  const facts = shelfFacts(item);
  const manner = mannerOf(item);
  const stock = item.onHandUnits;
  const out = stock !== null && stock <= 0;
  const count = item.inBasket ?? 0;
  const selected = count > 0;
  // Price, an optional "by weight" line, and the stock chip. The code plate and stepper sit under it.
  const offerH = 30 + (stock !== null ? 24 : 0) + (manner ? 16 : 0);
  const stepH = 46;
  const fullCodeLines = (item.sku?.trim() ? 1 : 0) + (item.barcode?.trim() ? 1 : 0);
  const fullCodesH = fullCodeLines === 0 ? 0 : 12 + fullCodeLines * 18;
  // A short card (three across, small photo well) cannot hold the close button and name above everything else. It
  // gives up the code plate and the initials stamp first: both are on the front, while the name, price and whether
  // the shelf is empty are what the back is turned over for.
  const compact = size.height > 0 && size.height - (fullCodesH + offerH + stepH) < BACK_HEAD_MIN;
  const sku = compact ? null : item.sku?.trim() || null;
  const barcode = compact ? null : item.barcode?.trim() || null;
  const codesH = compact ? 0 : fullCodesH;
  const foot = codesH + offerH + stepH;
  // The paper stub starts just above the code plate; its top edge is the wave.
  const footerH = codesH + stepH + 10;
  return (
    <View
      style={[styles.backFill, { backgroundColor: MART.fallbackPrimary }]}
      onLayout={(event) => {
        const { width: w, height: h } = event.nativeEvent.layout;
        setSize((was) => (was.width === w && was.height === h ? was : { width: w, height: h }));
      }}
    >
      <WaveBackdrop hairline={on.hairline} wash={on.wash} />
      <View pointerEvents="none" style={[styles.ticketFoot, { height: footerH }]}>
        {width > 0 ? <TicketCurve width={width} /> : null}
      </View>
      <ScrollView
        style={[styles.backScrollView, { bottom: foot }]}
        contentContainerStyle={styles.backBody}
        showsVerticalScrollIndicator={false}
        bounces={false}
        nestedScrollEnabled
      >
          <Pressable
            onPress={onTurn}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityLabel={[
              item.name,
              item.priceCents === null ? 'no price' : money(item.priceCents),
              ...facts.map((fact) => `${fact.label}: ${fact.value}`),
              manner,
              'Turn back',
            ]
              .filter(Boolean)
              .join('. ')}
          >
            <View style={styles.backTop}>
              <View style={[styles.turn, styles.turnOnBrand, { backgroundColor: on.wash, borderColor: on.hairline }]}>
                <Ionicons name="close" size={16} color={on.primary} />
              </View>
              <View style={{ flex: 1 }} />
              {stamp && !compact ? (
                <View style={[styles.stamp, { borderColor: on.hairline, backgroundColor: on.wash }]}>
                  {photo ? (
                    <Image source={{ uri: photo }} style={styles.image} resizeMode="cover" />
                  ) : (
                    <MartText variant="label" color={on.primary}>
                      {initialsOf(item.name)}
                    </MartText>
                  )}
                </View>
              ) : null}
            </View>
            <MartText variant="heading" color={on.primary} style={[styles.backName, (dense || compact) && styles.backNameDense]}>
              {item.name}
            </MartText>
            <WaveRule color={on.hairline} />
          </Pressable>
        </ScrollView>
      <Pressable onPress={onTurn} disabled={disabled} style={[styles.backOffer, { bottom: codesH + stepH }]}>
        {item.priceCents === null ? (
          <MartText variant="price" color={on.secondary} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} style={styles.backPrice}>
            No price
          </MartText>
        ) : (
          <Money
            cents={item.priceCents}
            variant="price"
            color={on.primary}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.6}
            style={styles.backPrice}
          />
        )}
        {manner ? (
          <MartText variant="meta" color={on.secondary} numberOfLines={1}>
            {manner}
          </MartText>
        ) : null}
        {stock !== null ? (
          <View
            style={[
              styles.stockChip,
              out
                ? styles.stockChipOut
                : { backgroundColor: on.wash, borderColor: on.hairline },
            ]}
          >
            <Ionicons
              name={out ? 'alert-circle' : 'checkmark-circle'}
              size={10}
              color={out ? MART.danger : on.primary}
            />
            <MartText
              variant="meta"
              color={out ? MART.danger : on.primary}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
              style={styles.stockChipText}
            >
              {out ? 'Out of stock' : `${formatQty(stock)} on hand`}
            </MartText>
          </View>
        ) : null}
      </Pressable>
      {sku || barcode ? (
        <Pressable
          onPress={onTurn}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel="Turn back"
          style={[styles.record, { bottom: stepH }]}
        >
          {sku ? (
            <MartText variant="label" color={MART.ink} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.55} style={styles.codeLine}>
              {`SKU ${sku}`}
            </MartText>
          ) : null}
          {barcode ? (
            <MartText variant="label" color={MART.inkMuted} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.5} style={styles.codeLine}>
              {barcode}
            </MartText>
          ) : null}
        </Pressable>
      ) : null}
      <View style={[styles.stepper, styles.backStepper, selected && styles.backStepperOn, { bottom: SPACE.sm }]}>
        <Pressable
          onPress={onRemove}
          disabled={disabled || !selected || !onRemove}
          hitSlop={4}
          accessibilityRole="button"
          accessibilityLabel={selected ? `One fewer ${item.name}` : undefined}
          style={({ pressed }) => [styles.stepHit, (!selected || !onRemove) && styles.stepDim, pressed && styles.stepPressed]}
        >
          <Ionicons name="remove" size={16} color={selected && onRemove ? MART.ink : MART.inkQuiet} />
        </Pressable>
        <MartText variant="heading" color={MART.ink} style={styles.stepCount}>
          {count}
        </MartText>
        <Pressable
          onPress={onAdd}
          disabled={disabled}
          hitSlop={4}
          accessibilityRole="button"
          accessibilityLabel={`Add ${item.name}`}
          style={({ pressed }) => [styles.stepPlus, { backgroundColor: MART.fallbackPrimary }, pressed && styles.stepPressed]}
        >
          <Ionicons name="add" size={16} color={onFill(MART.fallbackPrimary).primary} />
        </Pressable>
      </View>
    </View>
  );
}

/** On-screen movement: slow at the edges, quick through the thin part, so the turn reads as one motion. */
const EASE_TURN = Easing.bezier(0.77, 0, 0.175, 1);
/** A full half-turn, in milliseconds. A reversal covers only the distance still left. */
const FLIP_MS = 280;
const PERSPECTIVE = 1100;

function flipMotion(spin: Animated.Value, pressScale: Animated.AnimatedInterpolation<number>) {
  const yaw = (from: string, to: string) =>
    spin.interpolate({ inputRange: [0, 1], outputRange: [from, to] });
  const lift = spin.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.045, 1] });
  return {
    scale: [{ scale: Animated.multiply(lift, pressScale) }],
    plate: { opacity: spin.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 0, 1] }) },
    ground: {
      opacity: spin.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 1, 0] }),
      transform: [{ scaleX: spin.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.82, 1, 0.82] }) }],
    },
    front: {
      opacity: spin.interpolate({ inputRange: [0, 0.47, 0.5, 1], outputRange: [1, 1, 0, 0] }),
      transform: [{ perspective: PERSPECTIVE }, { rotateY: yaw('0deg', '180deg') }],
    },
    back: {
      opacity: spin.interpolate({ inputRange: [0, 0.5, 0.53, 1], outputRange: [0, 0, 1, 1] }),
      transform: [{ perspective: PERSPECTIVE }, { rotateY: yaw('180deg', '360deg') }],
    },
  };
}

const styles = brandSheet(() => StyleSheet.create({
  // The selling face, and the only face when turning is off. Width constraints live on the stage when turning is on.
  tile: {
    flex: 1,
    borderRadius: RADIUS.md,
    backgroundColor: MART.paperElevated,
    overflow: 'hidden',
    paddingBottom: SPACE.xs,
    borderWidth: 1.5,
    borderColor: 'transparent',
    ...SHADOW.card,
  },
  // Transparent so the card can swing past its own rectangle. The resting shadow sits on `plate`, which fades out
  // while the card is edge-on, and `ground` is the contact shadow that appears in its place.
  stage: { flex: 1 },
  plate: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: RADIUS.md,
    backgroundColor: MART.paperElevated,
    ...SHADOW.card,
  },
  ground: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: -7,
    height: 12,
    borderRadius: RADIUS.pill,
    backgroundColor: tint(MART.shadowTint, 0.34),
  },
  above: { zIndex: 8 },
  face: { backfaceVisibility: 'hidden' },
  faceFront: {
    flex: 1,
    borderRadius: RADIUS.md,
    backgroundColor: MART.paperElevated,
    overflow: 'hidden',
    paddingBottom: SPACE.xs,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  faceBack: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  tileTwo: { maxWidth: '48.5%' },
  tileThree: { maxWidth: '31.5%' },
  tileRail: { width: '100%', maxWidth: '100%', flexGrow: 0 },
  tileSelected: {
    borderColor: MART.fallbackPrimary,
  },
  backFill: { ...StyleSheet.absoluteFillObject, backgroundColor: MART.fallbackPrimary, overflow: 'hidden' },
  // The tide: a soft blob and three offset rings, clipped by the card, behind everything.
  waveLayer: { ...StyleSheet.absoluteFillObject, overflow: 'hidden' },
  waveBlob: {
    position: 'absolute',
    left: -56,
    top: 64,
    width: 118,
    height: 76,
    borderRadius: RADIUS.pill,
    opacity: 0.32,
    transform: [{ rotate: '-16deg' }],
  },
  waveArc: {
    position: 'absolute',
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    opacity: 0.6,
    transform: [{ rotate: '-18deg' }],
  },
  waveArcA: { right: -150, top: 30, width: 244, height: 164, borderRadius: 122 },
  waveArcB: { right: -122, top: 44, width: 232, height: 152, borderRadius: 116 },
  waveArcC: { right: -94, top: 58, width: 220, height: 140, borderRadius: 110 },
  waveRule: { flexDirection: 'row', alignItems: 'center', width: 52, height: 10, marginTop: 4, marginLeft: 1 },
  waveSeg: { width: 5.2, height: 1.8, borderRadius: 1, marginLeft: -0.5 },
  // The paper stub under the green head. Its top edge is a run of overlapping circles, so the border is a wave.
  ticketFoot: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: MART.paperElevated,
  },
  ticketCurveWrap: { position: 'absolute', left: 0, right: 0, overflow: 'visible' },
  ticketCurve: { position: 'absolute', top: 0, backgroundColor: MART.paperElevated },
  // Bounds the name so a long one scrolls, and the code plate and the + stay inside the card.
  backScrollView: { position: 'absolute', top: 0, left: 0, right: 0 },
  backBody: {
    paddingHorizontal: SPACE.sm,
    paddingTop: SPACE.sm,
    paddingBottom: SPACE.xs,
  },
  backStepper: {
    position: 'absolute',
    left: SPACE.sm,
    right: SPACE.sm,
    marginTop: 0,
    marginBottom: 0,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: MART.border,
    backgroundColor: MART.paperSunken,
  },
  backStepperOn: { borderColor: MART.fallbackPrimary, backgroundColor: tint(MART.fallbackPrimary, 0.1) },
  backTop: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACE.xs },
  backName: { marginTop: SPACE.xs, fontSize: 14, lineHeight: 18, letterSpacing: -0.2 },
  backNameDense: { fontSize: 12, lineHeight: 15 },
  backOffer: { position: 'absolute', left: 0, right: 0, paddingHorizontal: SPACE.sm, gap: 3 },
  backPrice: { fontSize: 21, lineHeight: 25, letterSpacing: -0.6 },
  stockChip: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    maxWidth: '100%',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  stockChipOut: { backgroundColor: MART.dangerSurface, borderColor: tint(MART.danger, 0.3) },
  stockChipText: { fontSize: 9.5, lineHeight: 12, flexShrink: 1 },
  // The codes sit on the paper stub itself: the wave above is the edge, so no second box is needed.
  record: {
    position: 'absolute',
    left: SPACE.sm,
    right: SPACE.sm,
    paddingHorizontal: SPACE.sm,
    paddingTop: 8,
    paddingBottom: 4,
    gap: 0,
  },
  codeLine: {
    width: '100%',
    fontFamily: FONT.semibold,
    fontWeight: WEIGHT.semibold,
    fontSize: 11,
    lineHeight: 16,
    letterSpacing: 0.1,
    fontVariant: ['tabular-nums'],
  },
  stamp: {
    width: 28,
    height: 28,
    borderRadius: RADIUS.pill,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  turnHit: { position: 'absolute', top: 8, left: 8, zIndex: 3 },
  turn: {
    width: 28,
    height: 28,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: MART.paperElevated,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: MART.borderStrong,
    ...SHADOW.card,
  },
  turnOnBrand: { ...SHADOW.card, shadowOpacity: 0, elevation: 0 },
  turnPressed: { opacity: 0.72 },
  off: { opacity: 0.5 },
  wellPad: { paddingHorizontal: SPACE.xs, paddingTop: SPACE.xs },
  well: {
    width: '100%',
    height: 52,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  // The product is the card: a square photo, edge to edge, with the name underneath.
  poster: {
    width: '100%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: { ...StyleSheet.absoluteFillObject },
  imageOut: { opacity: 0.45 },
  mark: { fontFamily: FONT.semibold, fontWeight: WEIGHT.semibold, letterSpacing: -0.3 },
  check: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: RADIUS.pill,
    backgroundColor: MART.fallbackPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { paddingHorizontal: SPACE.sm, paddingTop: SPACE.xs, paddingBottom: 2, gap: 1 },
  name: {
    fontFamily: FONT.regular,
    fontWeight: WEIGHT.regular,
    fontSize: 13,
    lineHeight: 17,
    letterSpacing: -0.15,
  },
  namePoster: { fontSize: 15, lineHeight: 19 },
  // In a rail every card keeps room for two lines of name, so a short name and a long one end at the same height.
  nameRail: { minHeight: 38 },
  price: {
    fontFamily: FONT.semibold,
    fontWeight: WEIGHT.semibold,
    fontSize: 14,
    lineHeight: 18,
    letterSpacing: -0.2,
  },
  stock: { fontSize: 11, lineHeight: 14 },
  stockOut: { fontFamily: FONT.medium, fontWeight: WEIGHT.medium, fontSize: 11, lineHeight: 14 },
  stockSpacer: { height: 14 },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'stretch',
    marginHorizontal: SPACE.xs,
    marginTop: SPACE.xs,
    minHeight: 34,
    paddingLeft: 2,
    paddingRight: 2,
    borderRadius: RADIUS.pill,
    backgroundColor: MART.paperSunken,
  },
  stepperOn: {
    backgroundColor: tint(MART.fallbackPrimary, 0.12),
  },
  stepHit: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDim: { opacity: 0.35 },
  stepPressed: { opacity: 0.7 },
  stepCount: {
    flex: 1,
    textAlign: 'center',
    fontFamily: FONT.semibold,
    fontWeight: WEIGHT.semibold,
    fontSize: 14,
    fontVariant: ['tabular-nums'],
  },
  stepPlus: {
    width: 28,
    height: 28,
    borderRadius: RADIUS.pill,
    backgroundColor: MART.fallbackPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));
