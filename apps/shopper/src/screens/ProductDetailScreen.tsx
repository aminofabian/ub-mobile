import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React, { useEffect, useLayoutEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useTenant } from '../lib/TenantContext';
import { useProduct } from '../hooks/useProduct';
import { useCart } from '../hooks/useCart';
import { Capsule } from '../components/Capsule';
import { Coast, COAST_SWELL } from '../components/Coast';
import { ProductDetailSkeleton } from '../components/Skeleton';
import { StateBlock } from '../components/StateBlock';
import { landFeel, stepFeel } from '../lib/haptics';
import { formatMoney } from '../lib/media';
import {
  GUTTER,
  MART,
  martFromTenant,
  onFill,
  RADIUS,
  SPACE,
  TILE,
  TYPE,
} from '../theme/mart';

type Props = NativeStackScreenProps<RootStackParamList, 'ProductDetail'>;

export function ProductDetailScreen({ route, navigation }: Props) {
  const { itemId } = route.params;
  const tenant = useTenant();
  const insets = useSafeAreaInsets();
  const mart = martFromTenant(tenant);
  const { data: product, isLoading, error, refetch } = useProduct(tenant.slug, itemId);
  const { addToBasket, refused, quantityFor } = useCart(tenant.slug);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariantId, setSelectedVariantId] = useState<string | undefined>();
  const [added, setAdded] = useState(false);
  const { width } = useWindowDimensions();
  // The product stands on the shop's own colour — the back of its card on the shelf, opened out to a whole stage.
  const stage = mart.primary;
  const on = mart.onPrimary;

  useLayoutEffect(() => {
    navigation.setOptions({ headerStyle: { backgroundColor: stage }, headerTintColor: on.primary });
  }, [navigation, stage, on.primary]);

  // The stage arrives once, as the screen opens: the plate swells into place and the shape behind it opens out.
  const still = useReducedMotion();
  const arrive = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    arrive.value = withTiming(1, { duration: 420, easing: Easing.bezier(0.23, 1, 0.32, 1) });
  }, [arrive]);
  const plateIn = useAnimatedStyle(() => ({
    opacity: interpolate(arrive.value, [0, 0.6], [0, 1], 'clamp'),
    transform: [{ scale: interpolate(arrive.value, [0, 1], [0.9, 1]) }],
  }));
  const discIn = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(arrive.value, [0, 1], [0.7, 1]) }],
  }));

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), 1800);
    return () => clearTimeout(timer);
  }, [added]);

  if (isLoading) {
    return <ProductDetailSkeleton />;
  }

  if (error || !product) {
    return (
      <View style={styles.shell}>
        <StateBlock
          tone="problem"
          icon="pricetag"
          title="We could not open this product"
          body="It may have sold out, or the shop may have stopped selling it."
          actionLabel="Try again"
          actionChip="refresh"
          onAction={() => void refetch()}
          fill={mart.primary}
        />
      </View>
    );
  }

  const variants = product.variants ?? [];
  const selectedVariant = variants.find((variant) => variant.id === selectedVariantId);
  const price = selectedVariant?.price ?? product.price ?? 0;
  const total = price * quantity;
  const currency = product.currency ?? 'KES';
  const name = product.name ?? 'Product';
  const image = selectedVariant?.imageUrl ?? product.images?.[0]?.url;
  const effectiveItemId = selectedVariantId ?? itemId;
  // What the shop said when it would not take this item, once the basket has told it.
  const refusal = refused[effectiveItemId];
  // How many are already in the basket: the page says so in the same turn of colours as the card's back.
  const inBasket = quantityFor(effectiveItemId);

  function handleAddToCart() {
    addToBasket(
      {
        itemId: effectiveItemId,
        name,
        variantName: selectedVariant?.variantName ?? selectedVariant?.name ?? product?.variantName ?? null,
        imageUrl: image ?? null,
        unitPrice: price,
      },
      quantity,
    );
    landFeel();
    setAdded(true);
  }

  const plateSize = Math.min(Math.round(width * 0.62), 280);
  const onInk = onFill(MART.ink);

  return (
    <View style={styles.shell}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={[styles.landAbove, { backgroundColor: stage }]} />
        <View style={[styles.stage, { backgroundColor: stage }]}>
          <Animated.View pointerEvents="none" style={[styles.disc, { backgroundColor: on.wash }, discIn]} />
          {/* The product on a round plate. A photograph is let stand a little proud of the plate's rim. */}
          <Animated.View
            style={[
              styles.plate,
              { width: plateSize, height: plateSize, backgroundColor: on.wash, borderColor: on.hairline },
              plateIn,
            ]}
          >
            {image ? (
              <Image
                source={{ uri: image }}
                style={styles.image}
                contentFit="contain"
                transition={180}
                accessibilityLabel={name}
              />
            ) : (
              <Text style={[styles.imageLetter, { color: on.primary }]}>{name.slice(0, 1).toUpperCase()}</Text>
            )}
          </Animated.View>
          <Text accessibilityRole="header" style={[styles.name, { color: on.primary }]}>
            {name}
          </Text>
          {product.variantName ? (
            <Text style={[styles.variantName, { color: on.secondary }]}>{product.variantName}</Text>
          ) : null}
          <View style={styles.priceRow}>
            <Text style={[styles.price, { color: on.primary, backgroundColor: on.wash }]}>
              {formatMoney(currency, price)}
            </Text>
            {inBasket > 0 ? (
              <Text
                accessibilityLiveRegion="polite"
                style={[styles.inBasket, { color: stage, backgroundColor: on.primary }]}
              >
                {`${inBasket} in your basket`}
              </Text>
            ) : null}
          </View>
        </View>
        {/* The stage ends in a coast, not a straight edge. */}
        <View style={styles.shore}>
          <Coast color={stage} height={COAST_SWELL} />
        </View>

        <View style={styles.content}>

          {variants.length > 0 ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Choose an option</Text>
              <View style={styles.variants}>
                {variants.map((variant) => {
                  const selected = selectedVariantId === variant.id;
                  return (
                    <Pressable
                      key={variant.id}
                      onPress={() => {
                        stepFeel();
                        setSelectedVariantId(variant.id);
                      }}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      accessibilityLabel={variant.name ?? 'Option'}
                      style={({ pressed }) => [
                        styles.variantChip,
                        selected && { backgroundColor: mart.primary, borderColor: mart.primary },
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text style={[styles.variantChipText, selected && { color: on.primary }]}>
                        {variant.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}

          {product.description ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>About this product</Text>
              <View style={styles.descriptionTile}>
                <Text style={styles.description}>{product.description}</Text>
              </View>
            </View>
          ) : null}

          {refusal ? (
            <View style={styles.addError}>
              <Ionicons name="alert-circle" size={20} color={MART.danger} />
              <Text accessibilityLiveRegion="polite" style={styles.addErrorText}>
                {refusal}
              </Text>
            </View>
          ) : null}
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, SPACE.md) }]}>
        <View style={styles.totalRow}>
          <Text style={[styles.totalLabel, { color: onInk.secondary }]}>Total</Text>
          <Text style={[styles.totalValue, { color: onInk.primary }]}>{formatMoney(currency, total)}</Text>
        </View>
        <View style={styles.actions}>
          <View style={styles.stepper}>
            <Pressable
              onPress={() => {
                stepFeel();
                setQuantity((q) => Math.max(1, q - 1));
              }}
              disabled={quantity <= 1}
              accessibilityRole="button"
              accessibilityLabel="One fewer"
              style={({ pressed }) => [
                styles.stepBtn,
                quantity <= 1 && styles.stepBtnDisabled,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons name="remove" size={22} color={MART.ink} />
            </Pressable>
            <Text style={styles.stepValue} accessibilityLiveRegion="polite">
              {quantity}
            </Text>
            <Pressable
              onPress={() => {
                stepFeel();
                setQuantity((q) => q + 1);
              }}
              accessibilityRole="button"
              accessibilityLabel="One more"
              style={({ pressed }) => [styles.stepBtn, pressed && styles.pressed]}
            >
              <Ionicons name="add" size={22} color={MART.ink} />
            </Pressable>
          </View>
          <Capsule
            label={added ? 'In your basket' : 'Add to basket'}
            chip={added ? 'checkmark' : 'add'}
            live={added}
            fill={mart.primary}
            onPress={handleAddToCart}
            style={styles.add}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
    backgroundColor: MART.paper,
  },
  scrollContent: {
    paddingBottom: SPACE.xxl,
  },
  /** Pulling down shows more land, not the water behind it. */
  landAbove: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: -800,
    height: 800,
  },
  stage: {
    paddingHorizontal: GUTTER,
    paddingTop: SPACE.sm,
    paddingBottom: SPACE.lg,
    overflow: 'hidden',
  },
  // One soft shape on the colour, the same one the card's back carries: a pale disc rising from a corner.
  disc: {
    position: 'absolute',
    width: '92%',
    aspectRatio: 1,
    borderRadius: 999,
    // Wholly below the stage's top edge, so the header never cuts a flat line across it.
    top: SPACE.md,
    right: '-38%',
  },
  plate: {
    alignSelf: 'center',
    borderRadius: 999,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '96%',
    height: '96%',
  },
  imageLetter: {
    ...TYPE.display,
    fontSize: 96,
    lineHeight: 104,
  },
  // Where the coast is drawn: the stage's colour running a little way into the page and ending in a curve.
  shore: {
    height: COAST_SWELL * 2,
  },
  content: {
    paddingHorizontal: GUTTER,
  },
  name: {
    ...TYPE.title,
    marginTop: SPACE.xl,
  },
  variantName: {
    ...TYPE.body,
    marginTop: SPACE.xs,
  },
  price: {
    ...TYPE.price,
    fontSize: 24,
    lineHeight: 36,
    letterSpacing: -0.6,
    paddingHorizontal: SPACE.lg,
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
  },
  priceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: SPACE.sm,
    marginTop: SPACE.md,
  },
  inBasket: {
    ...TYPE.label,
    lineHeight: 28,
    paddingHorizontal: SPACE.md,
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
  },
  section: {
    marginTop: SPACE.xl,
  },
  sectionTitle: {
    ...TYPE.heading,
    marginBottom: SPACE.md,
    color: MART.ink,
  },
  variants: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACE.sm,
  },
  variantChip: {
    minHeight: 44,
    paddingHorizontal: SPACE.lg,
    justifyContent: 'center',
    borderRadius: RADIUS.pill,
    borderWidth: 1.5,
    borderColor: MART.ink,
  },
  variantChipText: {
    ...TYPE.label,
    color: MART.ink,
  },
  pressed: {
    opacity: 0.6,
  },
  descriptionTile: {
    ...TILE,
  },
  description: {
    ...TYPE.body,
    color: MART.ink,
  },
  addError: {
    flexDirection: 'row',
    gap: SPACE.sm,
    marginTop: SPACE.xl,
    padding: SPACE.lg,
    borderRadius: RADIUS.lg,
    backgroundColor: MART.dangerSurface,
  },
  addErrorText: {
    ...TYPE.label,
    flex: 1,
    color: MART.danger,
  },
  footer: {
    paddingHorizontal: GUTTER,
    paddingTop: SPACE.lg,
    // A dark tab rising from the foot of the screen, so the one action on the page has a place of its own.
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    backgroundColor: MART.ink,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: SPACE.md,
    paddingHorizontal: SPACE.xs,
  },
  totalLabel: {
    ...TYPE.label,
  },
  totalValue: {
    ...TYPE.price,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.sm,
  },
  stepper: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.pill,
    backgroundColor: MART.paperElevated,
  },
  stepBtn: {
    width: 46,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnDisabled: {
    opacity: 0.3,
  },
  stepValue: {
    ...TYPE.heading,
    minWidth: 28,
    textAlign: 'center',
    color: MART.ink,
  },
  add: {
    flex: 1,
  },
});
