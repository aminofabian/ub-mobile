/**
 * How a shelf card shows an empty shelf.
 *
 * When the shop does not sell from an empty shelf, the card is dimmed and says "Out of stock" on its face, as it always
 * has. When the shop does (`inventory.stockLevels.allowNegativeStock`), the card looks like any other: the shelf being
 * empty is said on the back, so it is still there for whoever turns the card. A card that cannot turn keeps the words
 * on its face, undimmed, because otherwise nobody would ever see them.
 */
export function outOfStockLook(input: { out: boolean; sellWhenOut: boolean; flip: boolean }): {
  /** Fade the photo and the colour well. */
  dim: boolean;
  /** Say "Out of stock" on the selling face. */
  onFront: boolean;
} {
  if (!input.out) return { dim: false, onFront: false };
  if (!input.sellWhenOut) return { dim: true, onFront: true };
  return { dim: false, onFront: !input.flip };
}
