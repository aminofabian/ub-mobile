import assert from 'node:assert/strict';
import test from 'node:test';
import {
  attachBody,
  codeBody,
  marginPercent,
  nameBody,
  newProductBody,
  pricesBody,
  productRole,
  productsPath,
  productTitle,
  readProduct,
  readProductRow,
  readProductsPage,
  variantBody,
  weighedBody,
  EMPTY_NEW_PRODUCT,
  EMPTY_VARIANT,
} from '../src/lib/products';
import { writeFailureWords } from '../src/lib/products-api';
import { ApiError } from '@kiosk/core';

const ROW = { id: 'i1', name: 'Soda', sku: 'SOD-1', sellingPrice: 80, buyingPrice: '60.00', stockQty: 12, active: true, isSellable: true };

test('a list row says where it sits in a family, and a family heading is kept', () => {
  assert.equal(readProductRow(ROW)?.role, 'standalone');
  const heading = readProductRow({ ...ROW, groupLabelOnly: true });
  assert.equal(heading?.role, 'family');
  const variant = readProductRow({ ...ROW, id: 'i2', variantOfItemId: 'i1', variantName: '500ml', parentName: 'Soda' });
  assert.equal(variant?.role, 'variant');
  assert.equal(variant?.parentId, 'i1');
  assert.equal(readProductRow({ name: 'No id' }), null);
  assert.equal(readProductRow(null), null);
});

test('a variant whose stored name already carries its option is not named twice', () => {
  assert.equal(productTitle({ name: 'Soda 500ml', variantName: '500ml' }), 'Soda 500ml');
  assert.equal(productTitle({ name: 'Soda', variantName: '500ml' }), 'Soda (500ml)');
  assert.equal(productTitle({ name: 'Soda', variantName: null }), 'Soda');
});

test('an answer that is not a page is a failed read, not an empty shop', () => {
  assert.equal(readProductsPage({ oops: true }, { page: 0, size: 40 }), null);
  assert.equal(readProductsPage(null, { page: 0, size: 40 }), null);
  const page = readProductsPage({ content: [ROW, { junk: 1 }], totalElements: 90, last: false }, { page: 0, size: 40 });
  assert.equal(page?.rows.length, 1);
  assert.equal(page?.total, 90);
  assert.equal(page?.more, true);
  assert.equal(readProductsPage({ content: [], page: { totalElements: 0 } }, { page: 0, size: 40 })?.more, false);
});

test('the list path encodes what was typed, reads digits as a barcode and adds one lens', () => {
  assert.equal(productsPath({ branchId: 'b 1' }), '/api/v1/items?branchId=b%201&size=40&page=0');
  assert.match(productsPath({ branchId: 'b', typed: ' milk & honey ' }), /search=milk%20%26%20honey/);
  assert.match(productsPath({ branchId: 'b', typed: '6161100000000' }), /barcode=6161100000000/);
  assert.match(productsPath({ branchId: 'b', lens: 'weighed', page: 2 }), /isWeighed=true&size=40&page=2$/);
  assert.match(productsPath({ branchId: 'b', lens: 'hidden' }), /inactiveOnly=true&includeInactive=true/);
  assert.match(productsPath({ branchId: 'b', standaloneOnly: true }), /catalogRowTypes=STANDALONE/);
});

test('one product is read with its shelf price, its family link and its variants', () => {
  const product = readProduct({
    id: 'p1',
    name: 'Soda',
    bundlePrice: 80,
    buyingPrice: 60,
    isWeighed: false,
    active: true,
    webPublished: false,
    isClearance: true,
    stockQty: '3.5',
    variants: [{ ...ROW, id: 'v1', variantOfItemId: 'p1', variantName: '500ml' }, 'junk'],
  });
  assert.ok(product);
  assert.equal(product.sellingCents, 8000);
  assert.equal(product.buyingCents, 6000);
  assert.equal(product.onWeb, false);
  assert.equal(product.clearance, true);
  assert.equal(product.onHandUnits, 35000);
  assert.equal(product.variants.length, 1);
  assert.equal(productRole(product), 'family');
  assert.equal(productRole({ parentId: 'x', variants: [] }), 'variant');
  assert.equal(productRole({ parentId: null, variants: [] }), 'standalone');
  assert.equal(readProduct({ id: 'p1' }), null);
});

test('a missing price is unknown, never zero', () => {
  const product = readProduct({ id: 'p1', name: 'Soda' });
  assert.equal(product?.sellingCents, null);
  assert.equal(product?.buyingCents, null);
  assert.equal(product?.onHandUnits, null);
  assert.equal(marginPercent(null, 6000), null);
  assert.equal(marginPercent(8000, 6000), 25);
  assert.equal(marginPercent(5000, 6000), -20);
});

test('prices send only what was typed, and refuse zero, commas and nothing at all', () => {
  assert.deepEqual(pricesBody('250', ''), { ok: true, body: { bundlePrice: 250 } });
  assert.deepEqual(pricesBody('', '199.50'), { ok: true, body: { buyingPrice: 199.5 } });
  assert.deepEqual(pricesBody('250.00', '199.5'), { ok: true, body: { bundlePrice: 250, buyingPrice: 199.5 } });
  assert.equal(pricesBody('', '').ok, false);
  assert.equal(pricesBody('0', '').ok, false);
  assert.equal(pricesBody('1,250', '').ok, false);
  assert.equal(pricesBody('abc', '').ok, false);
  assert.equal(pricesBody('-5', '').ok, false);
});

test('sold by weight turns the unit to kilos, leaves it alone when turned off, and is refused for a pack', () => {
  assert.deepEqual(weighedBody({ packageVariant: false }, true), { ok: true, body: { isWeighed: true, unitType: 'kg' } });
  assert.deepEqual(weighedBody({ packageVariant: false }, false), { ok: true, body: { isWeighed: false } });
  assert.equal(weighedBody({ packageVariant: true }, true).ok, false);
  assert.equal(weighedBody({ packageVariant: true }, false).ok, true);
});

test('a product is renamed by its name and a variant by its option label', () => {
  assert.deepEqual(nameBody({ parentId: null }, '  Fanta  '), { ok: true, body: { name: 'Fanta' } });
  assert.deepEqual(nameBody({ parentId: 'p1' }, '1 litre'), { ok: true, body: { variantName: '1 litre' } });
  assert.equal(nameBody({ parentId: null }, '   ').ok, false);
});

test('an empty barcode clears it, an empty code is refused, and neither takes spaces', () => {
  assert.deepEqual(codeBody('barcode', ''), { ok: true, body: { barcode: '' } });
  assert.deepEqual(codeBody('barcode', ' 616110 '), { ok: true, body: { barcode: '616110' } });
  assert.equal(codeBody('sku', '').ok, false);
  assert.equal(codeBody('sku', 'A B').ok, false);
  assert.deepEqual(codeBody('sku', 'SOD-2'), { ok: true, body: { sku: 'SOD-2' } });
});

test('a variant needs a label and sends a price only when one was typed', () => {
  assert.equal(variantBody(EMPTY_VARIANT).ok, false);
  assert.deepEqual(variantBody({ ...EMPTY_VARIANT, label: ' 500ml ' }), { ok: true, body: { variantName: '500ml' } });
  assert.deepEqual(variantBody({ label: 'Red', selling: '120', buying: '90', barcode: '123456' }), {
    ok: true,
    body: { variantName: 'Red', bundlePrice: 120, buyingPrice: 90, barcode: '123456' },
  });
  assert.equal(variantBody({ ...EMPTY_VARIANT, label: 'Red', selling: 'x' }).ok, false);
});

test('a new product needs a name and a department, and a weighed one is in kilos', () => {
  assert.equal(newProductBody(EMPTY_NEW_PRODUCT).ok, false);
  assert.equal(newProductBody({ ...EMPTY_NEW_PRODUCT, name: 'Beef' }).ok, false);
  assert.deepEqual(newProductBody({ ...EMPTY_NEW_PRODUCT, name: 'Beef', itemTypeId: 't1', selling: '650', weighed: true }), {
    ok: true,
    body: { name: 'Beef', itemTypeId: 't1', bundlePrice: 650, isWeighed: true, unitType: 'kg' },
  });
});

test('linking needs a product and a label', () => {
  assert.deepEqual(attachBody('i2', ' 2 litre '), { ok: true, body: { items: [{ itemId: 'i2', variantName: '2 litre' }] } });
  assert.equal(attachBody('', 'x').ok, false);
  assert.equal(attachBody('i2', '  ').ok, false);
});

test('a refused change shows the server\'s reason; no answer says it may have been saved', () => {
  assert.equal(writeFailureWords(new ApiError('Barcode already in use', { status: 409 })), 'Barcode already in use');
  assert.match(writeFailureWords(new ApiError('Forbidden', { status: 403 })), /not allowed to change products/);
  assert.match(writeFailureWords(new ApiError('boom', { status: 500 })), /server had a problem/);
  assert.match(writeFailureWords(new Error('timeout')), /may or may not have been saved/);
});

test('a picked photo becomes a file to send, and anything else is not a photo', async () => {
  const { MAX_PHOTO_BYTES, photoProblem, readPickedAsset } = await import('../src/lib/product-photo');
  assert.deepEqual(readPickedAsset({ uri: 'file:///a/b.png', mimeType: 'image/PNG', fileSize: 2048 }), {
    uri: 'file:///a/b.png',
    name: 'product-photo.png',
    type: 'image/png',
    bytes: 2048,
  });
  // A picker that does not say what it is handing over is taken as a JPEG, which is what a cropped photo is.
  assert.deepEqual(readPickedAsset({ uri: 'file:///a/b' }), { uri: 'file:///a/b', name: 'product-photo.jpg', type: 'image/jpeg', bytes: null });
  assert.equal(readPickedAsset({ uri: 'file:///a/b', mimeType: 'video/mp4' })?.type, 'image/jpeg');
  assert.equal(readPickedAsset({ uri: '  ' }), null);
  assert.equal(readPickedAsset(null), null);
  assert.equal(photoProblem({ uri: 'x', name: 'n', type: 'image/jpeg', bytes: null }), null);
  assert.equal(photoProblem({ uri: 'x', name: 'n', type: 'image/jpeg', bytes: MAX_PHOTO_BYTES }), null);
  assert.match(photoProblem({ uri: 'x', name: 'n', type: 'image/jpeg', bytes: MAX_PHOTO_BYTES + 1 }) ?? '', /too large/);
});
