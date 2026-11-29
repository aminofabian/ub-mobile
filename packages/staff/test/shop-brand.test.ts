import { test } from 'node:test';
import assert from 'node:assert/strict';
import { brandFromLook, brandSheet, KIOSK_BRAND, shopBrand, wearShopBrand } from '../../ui/src/brand';

test('a shop with no look, or a malformed one, wears the Kiosk green', () => {
  assert.deepEqual(brandFromLook(null), KIOSK_BRAND);
  assert.deepEqual(brandFromLook({ primaryColor: '' }), KIOSK_BRAND);
  assert.deepEqual(brandFromLook({ primaryColor: 'green', accentColor: '#f2c438' }), KIOSK_BRAND);
});

test('a shop wears its own colours, with a deeper shade worked out and the second colour following the first', () => {
  assert.deepEqual(brandFromLook({ primaryColor: '#15803D' }), { primary: '#15803d', primaryDeep: '#10602e', accent: '#15803d' });
  assert.equal(brandFromLook({ primaryColor: '#0b5c7a', accentColor: '#F08A4B' }).accent, '#f08a4b');
});

test('a main colour that would vanish on the cream ground is not worn', () => {
  assert.deepEqual(brandFromLook({ primaryColor: '#f5f5f0' }), KIOSK_BRAND);
  assert.deepEqual(brandFromLook({ primaryColor: '#f2c438' }), KIOSK_BRAND);
  // A second colour as pale as the ground follows the main colour instead.
  assert.equal(brandFromLook({ primaryColor: '#0b5c7a', accentColor: '#f7f6f0' }).accent, '#0b5c7a');
});

test('a style sheet built from the brand is rebuilt when the brand changes, and only then', () => {
  wearShopBrand(null);
  let builds = 0;
  const styles = brandSheet(() => {
    builds += 1;
    return { button: { backgroundColor: shopBrand().primary }, plain: { padding: 4 } };
  });
  assert.equal(styles.button.backgroundColor, KIOSK_BRAND.primary);
  assert.equal(styles.plain.padding, 4);
  assert.equal(styles.button, styles.button);
  assert.equal(builds, 1);

  assert.equal(wearShopBrand(brandFromLook({ primaryColor: '#0b5c7a' })), true);
  assert.equal(styles.button.backgroundColor, '#0b5c7a');
  assert.equal(builds, 2);
  // The same brand again changes nothing and rebuilds nothing.
  assert.equal(wearShopBrand(brandFromLook({ primaryColor: '#0B5C7A' })), false);
  assert.equal(styles.button.backgroundColor, '#0b5c7a');
  assert.equal(builds, 2);
  assert.deepEqual(Object.keys(styles), ['button', 'plain']);

  assert.equal(wearShopBrand(null), true);
  assert.equal(styles.button.backgroundColor, KIOSK_BRAND.primary);
});
