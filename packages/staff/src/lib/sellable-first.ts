/**
 * Best sellers with the ones that can be sold now in front. A best seller that has run out is still worth showing (it
 * says what to reorder, and a shop may sell it anyway), but it does not get to be the first thing on the selling
 * screen. The order within each group is kept, so the list is still the shop's own ranking.
 */
export function sellableFirst<T extends { onHandUnits: number | null; active?: boolean; sellable?: boolean }>(items: readonly T[]): T[] {
  const ready = (item: T) => item.active !== false && item.sellable !== false && (item.onHandUnits === null || item.onHandUnits > 0);
  return [...items.filter(ready), ...items.filter((item) => !ready(item))];
}
