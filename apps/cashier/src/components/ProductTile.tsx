import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Image, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CardGloss, FONT, MART, MOTION, RADIUS, SPACE, tint, zoneFor, MartText, onFill, WEIGHT } from '@kiosk/staff';
import type { CartItem } from '../lib/cart';
import { itemWords } from '../lib/item-words';

import { CARD_SURFACE, TABULAR_NUMS } from './CashierPrimitives';
import { feel } from '../lib/feel';
import { outFace, stockTap } from '../lib/stock-tap';
import { brandSheet } from '@kiosk/ui';

type Props = {
  item: CartItem & { imageUrl?: string | null };
  /** How many of this item are in the basket now (0 when none). For weighed items this is kilograms. */
  quantity: number;
  /** Sold by weight: the tile taps through to the weigh prompt rather than showing a unit stepper. */
  weighed: boolean;
  /**
   * The shop allows an empty shelf to be sold from: one tap puts the product in, with no "sell anyway?" step, and the
   * tile is not dimmed. That it is out is said on the back of the card (on its face when the tile does not turn).
   */
  oneTapWhenOut?: boolean;
  /** How many tiles share a row on this screen — the tile takes its share and no more. */
  columns?: number;
  /** Put one in the basket (or open the weigh prompt). */
  onAdd: () => void;
  /** Set the exact number in the basket; 0 takes it out. Only for unit items. */
  onSetQuantity: (quantity: number) => void;
  /**
   * Where the tile was when it was pressed, in window coordinates, with what it looks like. Used to fly a
   * ghost of it to the basket — measured on press-in so the tap itself is never delayed.
   */
  onPressRect?: (hit: { x: number; y: number; w: number; h: number; initials: string; colour: string }) => void;
  /**
   * Turn the card over when it goes into the basket: the back is the shop's colour with the writing reversed out of
   * it, and it turns face up again when the last one is taken out.
   */
  flip?: boolean;
};

/** The first letter or two of a product name, for the placeholder when there is no photo. */
function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '?') + (parts[1]?.[0] ?? '')).toUpperCase();
}

/**
 * One product in the grid. When it is not in the basket it is a single tap to add. Once it is in, the tile grows a
 * −/＋ stepper with the count in the middle — tap the count to type an exact number — so the cashier changes amounts
 * without a cart list covering the grid. Weighed items always tap through to the scale.
 */
export const ProductTile = React.memo(ProductTileInner);

function ProductTileInner({ item, quantity, weighed, oneTapWhenOut = false, columns = 3, onAdd, onSetQuantity, onPressRect, flip = false }: Props) {
  const words = itemWords(item);
  const accent = zoneFor(item.name);
  const blocked = Boolean(words.blocked);
  const out = words.stock === 'Out of stock';
  const inCart = quantity > 0;
  const [editing, setEditing] = useState(false);
  const [typed, setTyped] = useState('');
  // Out-of-stock items can still be rung up (the shop may allow negative stock), but the first tap
  // only arms a "sell anyway?" state so a cashier never sells an empty shelf by a slip of the finger.
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!inCart && editing) setEditing(false);
  }, [inCart, editing]);
  useEffect(() => {
    if (!out && armed) setArmed(false);
  }, [out, armed]);

  // The one authored moment: when the count climbs (a tap landed in the basket), the tile gives a
  // quick spring — a physical "got it" the cashier feels without looking at the cart. Only on an
  // increase, so lowering a quantity stays quiet.
  const pop = useRef(new Animated.Value(1)).current;
  /** Pressed: the surface catches the light. 0 at rest, 1 under the finger. */
  const lit = useRef(new Animated.Value(0)).current;
  const lightUp = (on: boolean) => {
    Animated.timing(lit, {
      toValue: on ? 1 : 0,
      duration: on ? 130 : 260,
      easing: MOTION.easeOut,
      useNativeDriver: true,
    }).start();
  };
  const prevQty = useRef(quantity);
  useEffect(() => {
    if (quantity > prevQty.current) {
      pop.setValue(0.92);
      Animated.spring(pop, { toValue: 1, friction: 4, tension: 180, useNativeDriver: true }).start();
    }
    prevQty.current = quantity;
  }, [quantity, pop]);

  // Which side is drawn. It trails `inCart` by half a turn: the card swings edge-on, changes sides while it is too
  // thin to see, and swings flat again — so it comes to rest untransformed and one tree of views serves both sides.
  const [turned, setTurned] = useState(inCart);
  const turn = useRef(new Animated.Value(0)).current;
  const still = useRef(false);
  useEffect(() => {
    let live = true;
    void AccessibilityInfo.isReduceMotionEnabled()
      .then((on) => {
        if (live) still.current = on;
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  useEffect(() => {
    if (!flip) return;
    if (turned === inCart) {
      // The second half of a turn, or a turn called off part-way: settle flat from wherever the card is.
      Animated.timing(turn, { toValue: 0, duration: FLIP_HALF, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
      return;
    }
    if (still.current) {
      setTurned(inCart);
      return;
    }
    const away = Animated.timing(turn, { toValue: 1, duration: FLIP_HALF, easing: Easing.in(Easing.cubic), useNativeDriver: true });
    away.start(({ finished }) => {
      if (!finished) return;
      turn.setValue(-1);
      setTurned(inCart);
    });
    return () => away.stop();
  }, [flip, inCart, turned, turn]);
  const back = flip && turned;
  const face = outFace({ out, armed, allowOutOfStock: oneTapWhenOut, flip });
  // The arriving side settles as the card comes flat: the product swells into its plate and the shapes behind it
  // open out. Driven by the turn itself, so it costs nothing and can never fall out of step with it.
  const settle = turn.interpolate({ inputRange: [-1, 0, 1], outputRange: [0.8, 1, 1] });
  const bloom = turn.interpolate({ inputRange: [-1, 0, 1], outputRange: [0.55, 1, 1] });
  const on = onFill(MART.fallbackPrimary);
  // While the card is still turning over, each side keeps what it had: the stepper arrives with the back and leaves
  // with it, showing the last count rather than a nought on the way out.
  const lastQty = useRef(quantity);
  if (inCart) lastQty.current = quantity;
  const shownQty = inCart ? quantity : lastQty.current;
  const stepperShown = (flip ? turned : inCart) && !weighed;

  const commit = () => {
    const n = Math.max(0, Math.trunc(Number(typed.replace(/[^0-9]/g, '')) || 0));
    onSetQuantity(n);
    setEditing(false);
    setTyped('');
  };

  // Tapping the tile body: add when there's no unit stepper (weighed, or not yet in cart as a unit item).
  const tapsToAdd = weighed || !inCart;

  const onTap = () => {
    // Out of stock is a warning worth a second look — unless the shop has said it may be sold, and then it is one tap.
    if (stockTap({ out, armed, allowOutOfStock: oneTapWhenOut }) === 'arm') {
      feel.warn();
      setArmed(true);
      return;
    }
    setArmed(false);
    feel.tap();
    onAdd();
  };

  const shell = useRef<View>(null);
  const tellRect = () => {
    if (!onPressRect) return;
    shell.current?.measureInWindow((x, y, w, h) => {
      if (w > 0 && h > 0) onPressRect({ x, y, w, h, initials: initials(item.name), colour: accent });
    });
  };

  return (
    <Animated.View
      ref={shell}
      style={[
        styles.tile,
        { maxWidth: `${Math.floor(100 / columns) - 1.5}%` },
        blocked && styles.dim,
        face.dim && !back && styles.dim,
        armed && styles.armed,
        back && styles.back,
        {
          transform: [
            // perspective first, so the tilt below reads as depth rather than a skew
            { perspective: 900 },
            { translateY: lit.interpolate({ inputRange: [0, 1], outputRange: [0, -5] }) },
            { rotateX: lit.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-7deg'] }) },
            { rotateY: lit.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '4deg'] }) },
            { rotateY: turn.interpolate({ inputRange: [-1, 1], outputRange: ['-90deg', '90deg'] }) },
            // the card lifts a little as it turns and sets down as it lands
            { scale: turn.interpolate({ inputRange: [-1, 0, 1], outputRange: [1.05, 1, 1.05] }) },
            { scale: pop },
            { scale: lit.interpolate({ inputRange: [0, 1], outputRange: [1, 1.02] }) },
          ],
        },
      ]}
    >
      {/* The gloss of the tile itself: clipped to the card's radius, painted under the content so no letter
          sits under it. What you see is the white of the card catching light, not a wash over the words. */}
      <CardGloss />
      {/* The back's own colour goes over the gloss's ivory body and under everything the cashier reads. */}
      {back ? (
        <View style={styles.backFill} pointerEvents="none">
          <Animated.View style={[styles.backArc, { backgroundColor: on.wash, transform: [{ scale: bloom }] }]} />
        </View>
      ) : null}
      <View style={styles.gloss} pointerEvents="none">
        <Animated.View
          style={[styles.pressStreak, { opacity: lit.interpolate({ inputRange: [0, 1], outputRange: [0, 0.5] }) }]}
        />
        <Animated.View
          style={[styles.pressRim, { opacity: lit.interpolate({ inputRange: [0, 1], outputRange: [0, 0.95] }) }]}
        />
      </View>

      <Pressable
        onPressIn={() => {
          tellRect();
          lightUp(true);
        }}
        onPressOut={() => lightUp(false)}
        onPress={tapsToAdd ? onTap : undefined}
        disabled={blocked}
        accessibilityRole="button"
        accessibilityLabel={[
          item.name,
          words.price,
          words.stock,
          words.blocked,
          inCart ? (weighed ? 'in basket' : `${quantity} in basket`) : null,
        ]
          .filter(Boolean)
          .join(', ')}
        style={styles.body}
      >
        <View style={[styles.well, { backgroundColor: back ? 'transparent' : tint(accent, 0.16) }]}>
          {/* the same view-based light as the card, so the well shines identically at any tile size */}
          {back ? null : (
            <>
              <View style={styles.wellLight} pointerEvents="none" />
              <View style={styles.wellRim} pointerEvents="none" />
            </>
          )}
          <Animated.Image
            source={SHEEN}
            style={[
              StyleSheet.absoluteFill,
              {
                opacity: lit.interpolate({ inputRange: [0, 1], outputRange: [0, 1] }),
                transform: [{ translateY: lit.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }],
              },
            ]}
            resizeMode="stretch"
          />
          {/* On the back the product sits on a round plate, lifted off the colour, rather than filling a box. */}
          <Animated.View
            style={[
              back ? styles.plate : styles.plateFlat,
              back && { backgroundColor: on.wash, borderColor: on.hairline },
              { transform: [{ scale: settle }] },
            ]}
          >
            {item.imageUrl ? (
              <Image source={{ uri: item.imageUrl }} style={styles.image} resizeMode="cover" />
            ) : (
              <MartText variant="title" color={back ? on.primary : tint(MART.ink, 0.62)}>
                {initials(item.name)}
              </MartText>
            )}
          </Animated.View>
          {weighed ? (
            <View style={styles.badge}>
              <Ionicons name="scale-outline" size={13} color={MART.inkMuted} />
            </View>
          ) : null}
          {(flip ? turned : inCart) ? (
            <View style={[styles.cartBadge, back && { backgroundColor: on.primary }]}>
              <MartText variant="shelf" color={back ? MART.fallbackPrimary : on.primary} style={TABULAR_NUMS}>
                {weighed ? '✓' : `${shownQty}`}
              </MartText>
            </View>
          ) : null}
          {out ? (
            back ? (
              // On the back the product stays in view; "out" is a tag at the foot of the plate, not a veil over it.
              <View style={[styles.outTag, { backgroundColor: on.primary }]}>
                <MartText variant="shelf" color={MART.danger}>
                  OUT
                </MartText>
              </View>
            ) : !face.mark ? null : (
              <View style={[styles.outVeil, armed && styles.outVeilArmed]}>
                <MartText variant="shelf" color={armed ? MART.warning : MART.danger}>
                  {armed ? 'SELL ANYWAY?' : 'OUT'}
                </MartText>
              </View>
            )
          ) : null}
        </View>

        <View style={styles.info}>
        <MartText variant="label" numberOfLines={3} {...(back ? { color: on.primary } : {})} style={styles.name}>
          {item.name}
        </MartText>
        {item.variantParent ? (
          // A family parent: no price of its own — tap to choose a size.
          <View style={styles.sizesPill}>
            <MartText variant="shelf" color={MART.fallbackPrimary}>
              CHOOSE SIZE
            </MartText>
            <Ionicons name="chevron-forward" size={12} color={MART.fallbackPrimary} />
          </View>
        ) : (
          // Pinned to the foot of the tile, so the price sits on one line across a row however long the
          // names above it run.
          <View style={styles.foot}>
            <View style={[styles.priceRow, back && styles.pricePill, back && { backgroundColor: on.wash }]}>
              {words.price === '-' ? (
                <MartText variant="price" color={back ? on.secondary : MART.inkQuiet}>
                  —
                </MartText>
              ) : (
                <>
                  <MartText variant="shelf" color={back ? on.secondary : MART.inkQuiet} style={styles.currency}>
                    KES
                  </MartText>
                  <MartText variant="price" color={back ? on.primary : MART.ink} style={[TABULAR_NUMS, styles.price]}>
                    {words.byWeight ? words.price.replace(/\s+per kg$/i, '') : words.price}
                  </MartText>
                  {words.byWeight ? (
                    <MartText variant="shelf" color={back ? on.secondary : MART.inkQuiet} style={styles.currency}>
                      /kg
                    </MartText>
                  ) : null}
                </>
              )}
            </View>
            {words.blocked ? (
              <MartText variant="meta" color={MART.danger} numberOfLines={1}>
                {words.blocked}
              </MartText>
            ) : words.stock && !out && !inCart ? (
              // Amber when stock is low, quiet otherwise — a glance tells the cashier what to reorder.
              <View style={styles.stockRow}>
                {words.stockLevel === 'low' ? <View style={styles.lowDot} /> : null}
                <MartText
                  variant="meta"
                  color={back ? on.secondary : words.stockLevel === 'low' ? MART.warning : MART.inkQuiet}
                  numberOfLines={1}
                >
                  {words.stock}
                </MartText>
              </View>
            ) : null}
          </View>
        )}
        </View>
      </Pressable>

      {/* Unit stepper: shown only once a unit item is in the basket. */}
      {stepperShown ? (
        <View style={[styles.stepper, back && styles.stepperBack, back && { backgroundColor: on.primary }]} pointerEvents={inCart ? 'auto' : 'none'}>
          <Pressable
            onPress={() => {
              feel.select();
              onSetQuantity(quantity - 1);
            }}
            style={({ pressed }) => [styles.stepBtn, back && styles.stepBtnBack, pressed && (back ? styles.stepBtnBackPressed : styles.stepBtnPressed)]}
            accessibilityLabel={`One fewer ${item.name}`}
            hitSlop={6}
          >
            <Ionicons name={shownQty <= 1 ? 'trash-outline' : 'remove'} size={16} color={shownQty <= 1 ? MART.danger : back ? MART.fallbackPrimary : MART.ink} />
          </Pressable>
          {editing ? (
            <TextInput
              value={typed}
              onChangeText={setTyped}
              keyboardType="number-pad"
              autoFocus
              placeholder={String(quantity)}
              placeholderTextColor={MART.inkQuiet}
              style={[styles.qtyInput, TABULAR_NUMS, back && { color: MART.fallbackPrimary }]}
              onBlur={commit}
              onSubmitEditing={commit}
              returnKeyType="done"
            />
          ) : (
            <Pressable
              onPress={() => { setEditing(true); setTyped(String(quantity)); }}
              style={styles.qtyTap}
              hitSlop={4}
              accessibilityLabel={`${quantity}, tap to type`}
            >
              <MartText variant="heading" {...(back ? { color: MART.fallbackPrimary } : {})} style={TABULAR_NUMS}>{shownQty}</MartText>
            </Pressable>
          )}
          <Pressable
            onPress={() => {
              feel.select();
              onSetQuantity(quantity + 1);
            }}
            style={({ pressed }) => [styles.stepBtn, back && styles.stepBtnBack, pressed && (back ? styles.stepBtnBackPressed : styles.stepBtnPressed)]}
            accessibilityLabel={`One more ${item.name}`}
            hitSlop={6}
          >
            <Ionicons name="add" size={16} color={back ? MART.fallbackPrimary : MART.ink} />
          </Pressable>
        </View>
      ) : null}
    </Animated.View>
  );
}

/** Half a turn, in milliseconds: edge-on, then flat again. The whole flip is twice this. */
const FLIP_HALF = 130;

const SHEEN = require('../../assets/gloss-sheen.png');

const styles = brandSheet(() => StyleSheet.create({
  tile: {
    flex: 1,
    // A tile has to look like it is above the shelf, not printed on it: a real drop shadow, not the token's whisper.
    ...CARD_SURFACE,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.24,
    shadowRadius: 20,
    elevation: 9,
    padding: 0,
  },
  // The body fills what the stepper leaves, so a long name pushes down inside its own tile and every
  // price sits on the same line across a row.
  body: { flex: 1 },
  dim: { opacity: 0.55 },
  // The back of the card: the shop's colour all over, written on with whatever `onFill` says clears it.
  back: { backgroundColor: MART.fallbackPrimary, borderColor: MART.fallbackPrimary },
  backFill: { ...StyleSheet.absoluteFillObject, borderRadius: RADIUS.lg, backgroundColor: MART.fallbackPrimary, overflow: 'hidden' },
  // One soft shape on the colour, so the back has depth instead of being a flat slab: a pale disc rising from a corner.
  backArc: { position: 'absolute', width: '125%', aspectRatio: 1, borderRadius: 999, top: '-34%', right: '-50%' },
  plateFlat: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' },
  plate: {
    height: '80%',
    aspectRatio: 1,
    borderRadius: 999,
    borderWidth: 1.5,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  outTag: { position: 'absolute', bottom: 2, alignSelf: 'center', paddingHorizontal: 7, paddingVertical: 1, borderRadius: RADIUS.pill },
  pricePill: { alignSelf: 'flex-start', paddingHorizontal: SPACE.sm, paddingVertical: 1, borderRadius: RADIUS.pill, marginLeft: -3 },
  stepperBack: { marginHorizontal: SPACE.xs, marginBottom: SPACE.xs },
  stepBtnBack: { backgroundColor: 'transparent', borderColor: 'transparent' },
  stepBtnBackPressed: { backgroundColor: tint(MART.fallbackPrimary, 0.14) },
  // Armed to sell an out-of-stock item: full opacity with an amber edge, so the override is obvious.
  armed: { borderColor: MART.warning, borderWidth: 1.5 },
  gloss: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
  },
  // Pressed: a hard white sweep across the card and a lit top edge — the surface catching the light as it lifts.
  pressStreak: {
    position: 'absolute',
    top: '-16%',
    left: '-30%',
    right: '-30%',
    height: '46%',
    backgroundColor: '#ffffff',
    transform: [{ rotate: '-14deg' }],
  },
  pressRim: { position: 'absolute', top: 0, left: 0, right: 0, height: 3, backgroundColor: '#ffffff' },
  thumbGloss: { opacity: 0.95 },
  // The product takes the whole top of the card, edge to edge and under its own rounded corners: the card is the
  // product, not a white box with a picture inside it.
  well: {
    width: '100%',
    aspectRatio: 1.42,
    borderTopLeftRadius: RADIUS.lg,
    borderTopRightRadius: RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  wellLight: {
    position: 'absolute',
    top: '-30%',
    left: '-30%',
    right: '-30%',
    height: '95%',
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    transform: [{ rotate: '-13deg' }],
  },
  wellRim: { position: 'absolute', top: 0, left: 0, right: 0, height: 2, backgroundColor: 'rgba(255, 255, 255, 0.55)' },
  // Everything the cashier reads, on the card below the product.
  info: { flex: 1, paddingHorizontal: SPACE.sm, paddingTop: SPACE.xs, paddingBottom: SPACE.sm, gap: SPACE.xs },
  image: { width: '100%', height: '100%' },
  badge: {
    position: 'absolute',
    top: SPACE.xs,
    left: SPACE.xs,
    width: 24,
    height: 24,
    borderRadius: RADIUS.pill,
    backgroundColor: MART.paperElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBadge: {
    position: 'absolute',
    top: SPACE.xs,
    right: SPACE.xs,
    minWidth: 24,
    height: 24,
    paddingHorizontal: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: MART.fallbackPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outVeil: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: tint(MART.paperElevated, 0.78),
  },
  outVeilArmed: { backgroundColor: 'rgba(253,242,196,0.82)' },
  // Room for up to three lines of name, so a variant ("…First & last days blue-16") is read, not cut.
  // It grows to fill the tile, so the price and the stepper sit on one line across a row of tiles.
  // A shelf tag, not a headline: small enough that the price and the shelf count still lead.
  name: { minHeight: 48, flex: 1, fontSize: 12.5, lineHeight: 18, letterSpacing: -0.1 },
  foot: { marginTop: 'auto', gap: 3 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 3, flexWrap: 'wrap' },
  // Money: the currency is a mark beside the figure, on the same line box — no nested leading to clip.
  price: { lineHeight: 22 },
  currency: { fontSize: 10.5, letterSpacing: 0.5 },
  stockRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  lowDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: MART.warning },
  sizesPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    alignSelf: 'flex-start',
    paddingHorizontal: SPACE.sm,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
    backgroundColor: tint(MART.fallbackPrimary, 0.12),
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACE.xxs,
    backgroundColor: tint(MART.fallbackPrimary, 0.08),
    borderRadius: RADIUS.pill,
    padding: 3,
  },
  stepBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.pill,
    backgroundColor: MART.paperElevated,
    borderWidth: 1,
    borderColor: MART.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnPressed: {
    backgroundColor: MART.paperSunken,
  },
  qtyTap: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 36 },
  qtyInput: {
    flex: 1,
    textAlign: 'center',
    fontFamily: FONT.semibold,
    fontWeight: WEIGHT.semibold,
    fontSize: 15,
    color: MART.ink,
    minHeight: 36,
    paddingVertical: 0,
  },
}));
