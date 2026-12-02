/**
 * What one tap on an out-of-stock tile does.
 *
 * An empty shelf is the one tap worth a second look: the till asks "sell anyway?" before it puts a product in, so a
 * slipped finger never rings up stock the shop does not have. When the shop itself allows selling from an empty shelf,
 * that question has already been answered by the owner, and the tap simply adds.
 */
export function stockTap(input: { out: boolean; armed: boolean; allowOutOfStock: boolean }): 'arm' | 'add' {
  return input.out && !input.armed && !input.allowOutOfStock ? 'arm' : 'add';
}

/**
 * How an out-of-stock tile looks on its face.
 *
 * When the shop has not allowed selling from an empty shelf, the face is dimmed (until the cashier arms "sell anyway?")
 * and carries the OUT mark. When the shop allows it, the tile looks like any other and the OUT mark is on the back,
 * which the tile shows once the product is in the basket. A tile that does not turn keeps the mark on its face,
 * undimmed, so it is never lost.
 */
export function outFace(input: { out: boolean; armed: boolean; allowOutOfStock: boolean; flip: boolean }): {
  dim: boolean;
  mark: boolean;
} {
  if (!input.out) return { dim: false, mark: false };
  if (!input.allowOutOfStock) return { dim: !input.armed, mark: true };
  return { dim: false, mark: !input.flip };
}
