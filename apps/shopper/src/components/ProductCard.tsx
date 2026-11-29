import { Image } from 'expo-image';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { phase_15_storefront_public } from '@kiosk/types';
import { FONT, MART, onFill, RADIUS, SPACE, TYPE } from '../theme/mart';
import { useCart } from '../hooks/useCart';
import { useTenant } from '../lib/TenantContext';
import { formatMoney } from '../lib/media';
import { PressScale } from './Capsule';
import { QuickAddButton } from './QuickAddButton';

type Item = phase_15_storefront_public.components['schemas']['PublicCatalogItemCard'];

interface ProductCardProps {
  item: Item;
  currency?: string;
  /** The shop's colour, for the add control. */
  accent?: string;
  onPress: (item: Item) => void;
}

/** Half a turn, in milliseconds: edge-on, then flat again. The whole flip is twice this. */
const FLIP_HALF = 130;
/** How much larger the card is at the middle of its turn. */
const FLIP_LIFT = 0.05;

/**
 * A product on the shelf: its photograph on a white tile, with the add control riding the tile's corner,
 * then the name and the price set straight on the page. No box around the words.
 *
 * In the basket, the card turns over: the back is the shop's colour, the product on a round plate, the words
 * reversed out of the colour. It turns face up again when the last one is taken out.
 */
export function ProductCard({
  item,
  currency = 'KES',
  accent = MART.fallbackPrimary,
  onPress,
}: ProductCardProps) {
  const price = item.price ?? 0;
  const name = item.name ?? 'Product';
  const tenant = useTenant();
  const { quantityFor } = useCart(tenant.slug);
  const inCart = item.id ? quantityFor(item.id) > 0 : false;
  const on = onFill(accent);

  // Which side is drawn. It trails `inCart` by half a turn: the card swings edge-on, changes sides while it is too
  // thin to see, and swings flat again — so it comes to rest untransformed and one tree of views serves both sides.
  const [back, setBack] = useState(inCart);
  // The tile's own width, so the stepper never opens wider than the photo it rides on.
  const [tileWidth, setTileWidth] = useState(0);
  const turn = useSharedValue(0);
  const still = useReducedMotion();
  useEffect(() => {
    if (back === inCart) {
      // The second half of a turn, or a turn called off part-way: settle flat from wherever the card is.
      turn.value = withTiming(0, { duration: FLIP_HALF, easing: Easing.out(Easing.cubic) });
      return;
    }
    if (still) {
      setBack(inCart);
      return;
    }
    turn.value = withTiming(1, { duration: FLIP_HALF, easing: Easing.in(Easing.cubic) }, (finished) => {
      if (!finished) return;
      turn.value = -1;
      runOnJS(setBack)(inCart);
    });
  }, [back, inCart, still, turn]);

  const flip = useAnimatedStyle(() => ({
    // The card lifts a little as it turns and sets down as it lands, so the turn reads as a thing picked up.
    transform: [
      { perspective: 900 },
      { rotateY: `${turn.value * 90}deg` },
      { scale: 1 + FLIP_LIFT * Math.abs(turn.value) },
    ],
  }));
  // The arriving side settles as the card comes flat: the product swells into its plate and the shape behind it
  // opens out. Driven by the turn itself, so it can never fall out of step with it.
  const settle = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(turn.value, [-1, 0], [0.8, 1], 'clamp') }],
  }));
  const bloom = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(turn.value, [-1, 0], [0.55, 1], 'clamp') }],
  }));

  return (
    <PressScale
      onPress={() => onPress(item)}
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${formatMoney(currency, price)}${inCart ? ', in your basket' : ''}`}
      style={styles.card}
    >
      <Animated.View style={[styles.face, flip]}>
      {back ? (
        <View style={[styles.backFill, { backgroundColor: accent }]} pointerEvents="none">
          <Animated.View style={[styles.backArc, { backgroundColor: on.wash }, bloom]} />
        </View>
      ) : null}
      {back ? (
        <View pointerEvents="none" style={styles.ticketFoot}>
          <View style={styles.ticketWave}>
            {Array.from({ length: Math.max(6, Math.ceil(tileWidth / 22) + 2) }, (_, index) => (
              <View key={index} style={[styles.ticketBump, { left: index * 22 - 6 }]} />
            ))}
          </View>
        </View>
      ) : null}
      <View
        style={[styles.tile, back && styles.tileBack]}
        onLayout={(event) => setTileWidth(Math.round(event.nativeEvent.layout.width))}
      >
        {/* On the back the product sits on a round plate, lifted off the colour, rather than on a white tile. */}
        <Animated.View
          style={[back ? styles.plate : styles.plateFlat, back && { backgroundColor: on.wash, borderColor: on.hairline }, settle]}
        >
          {item.imageUrl ? (
            <Image
              source={{ uri: item.imageUrl }}
              style={styles.image}
              contentFit="contain"
              transition={180}
              recyclingKey={item.id ?? item.imageUrl}
              accessible={false}
            />
          ) : (
            <Text style={[styles.placeholderLetter, back && styles.letterBack, back && { color: on.primary }]}>{name.slice(0, 1).toUpperCase()}</Text>
          )}
        </Animated.View>
        {item.id ? (
          <View style={styles.add}>
            <QuickAddButton
              itemId={item.id}
              name={name}
              accent={accent}
              price={item.price}
              imageUrl={item.imageUrl}
              variantName={item.variantName}
              inverted={back}
              {...(tileWidth > 0 ? { maxOpen: tileWidth - SPACE.sm * 2 } : {})}
            />
          </View>
        ) : null}
      </View>
      {item.variantName ? (
        <Text numberOfLines={2} style={[styles.name, back && styles.wordsBack, back && { color: on.primary }]}>
          {name}
        </Text>
      ) : (
        <Text numberOfLines={3} style={[styles.name, back && styles.wordsBack, back && { color: on.primary }]}>
          {name}
        </Text>
      )}
      {item.variantName ? (
        <Text numberOfLines={1} style={[styles.variant, back && styles.wordsBack, back && { color: on.secondary }]}>
          {item.variantName}
        </Text>
      ) : null}
      <Text style={[styles.price, back && styles.pricePill, back && { color: on.primary, backgroundColor: on.wash }]}>
        {formatMoney(currency, price)}
      </Text>
      </Animated.View>
    </PressScale>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
  },
  // The whole card turns as one piece; the corners are the tile's own, so the back's colour is cut to the same shape.
  face: { flex: 1, borderRadius: RADIUS.lg, overflow: 'hidden' },
  backFill: { ...StyleSheet.absoluteFillObject },
  // One soft shape on the colour, so the back has depth instead of being a flat slab: a pale disc rising from a corner.
  backArc: { position: 'absolute', width: '125%', aspectRatio: 1, borderRadius: 999, top: '-30%', right: '-50%' },
  // The paper edge under the colour: the same wave the staff tickets wear, so a basket card belongs to the family.
  ticketFoot: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 8,
    backgroundColor: MART.paperElevated,
    overflow: 'visible',
  },
  ticketWave: { position: 'absolute', top: -8, left: 0, right: 0, height: 16 },
  ticketBump: {
    position: 'absolute',
    top: 0,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: MART.paperElevated,
  },
  // The plate sits high on the back, clear of the stepper that opens along the tile's foot.
  tileBack: { backgroundColor: 'transparent', justifyContent: 'flex-start', paddingTop: SPACE.sm },
  letterBack: { fontSize: 28, lineHeight: 32 },
  plateFlat: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' },
  plate: {
    width: '56%',
    aspectRatio: 1,
    borderRadius: 999,
    borderWidth: 1.5,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // On the back the words are inside a coloured card, so they stand a little further in from its edge.
  wordsBack: { paddingHorizontal: SPACE.sm },
  pricePill: {
    alignSelf: 'flex-start',
    marginLeft: SPACE.sm - SPACE.xs,
    paddingHorizontal: SPACE.sm,
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
  },
  tile: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: RADIUS.lg,
    backgroundColor: MART.paperElevated,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: {
    width: '78%',
    height: '78%',
  },
  placeholderLetter: {
    ...TYPE.display,
    fontSize: 44,
    lineHeight: 48,
    color: MART.paperSunken,
  },
  add: {
    position: 'absolute',
    right: SPACE.sm,
    bottom: SPACE.sm,
  },
  name: {
    ...TYPE.label,
    fontFamily: FONT.medium,
    marginTop: SPACE.sm + 2,
    paddingHorizontal: SPACE.xs,
    color: MART.ink,
  },
  // The size/variant, set small and quiet under the name, so "500g" or "Large" is read at a glance.
  variant: {
    ...TYPE.meta,
    marginTop: 1,
    paddingHorizontal: SPACE.xs,
    color: MART.inkQuiet,
  },
  price: {
    ...TYPE.price,
    marginTop: SPACE.xxs,
    // Room for the paper wave at the foot, on both faces so the card does not change height when it turns.
    marginBottom: 22,
    paddingHorizontal: SPACE.xs,
    color: MART.ink,
  },
});
