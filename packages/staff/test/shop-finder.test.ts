import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readTyped, searchable, shopInitials, typedHint } from '../src/lib/shop-finder';

test('nothing typed is nothing to look up', () => {
  assert.deepEqual(readTyped(''), { kind: 'empty' });
  assert.deepEqual(readTyped('   '), { kind: 'empty' });
});

test('an email is looked up only once it is whole', () => {
  assert.deepEqual(readTyped(' Wanjiru@Shop.co.ke '), { kind: 'email', email: 'wanjiru@shop.co.ke' });
  assert.deepEqual(readTyped('wanjiru@'), { kind: 'email_started' });
  assert.deepEqual(readTyped('wanjiru@shop'), { kind: 'email_started' });
  assert.deepEqual(readTyped('@shop.co.ke'), { kind: 'email_started' });
});

test('a web address is opened as typed, whatever is wrapped around it', () => {
  assert.deepEqual(readTyped('tumaini.kiosk.ke'), { kind: 'address', host: 'tumaini.kiosk.ke' });
  assert.deepEqual(readTyped('https://Shop.Example.com/products?x=1'), { kind: 'address', host: 'shop.example.com' });
});

test('words are a name to search, and are also kept as a web name when they could be one', () => {
  assert.deepEqual(readTyped('Tumaini Mini Mart'), { kind: 'name', text: 'Tumaini Mini Mart', slug: null });
  assert.deepEqual(readTyped('tumaini-mini-mart'), { kind: 'name', text: 'tumaini-mini-mart', slug: 'tumaini-mini-mart' });
  // What looks like a poster code is only a name: the server has nothing to look a code up with.
  assert.deepEqual(readTyped('k7m4q'), { kind: 'name', text: 'k7m4q', slug: 'k7m4q' });
});

test('one letter is not enough to search, two are', () => {
  assert.equal(searchable(readTyped('t')), false);
  assert.equal(searchable(readTyped('tu')), true);
  assert.equal(searchable(readTyped('a@b.co')), false);
  assert.equal(searchable(readTyped('shop.example.com')), false);
});

test('the line under the box says what will happen for each kind', () => {
  assert.match(typedHint(readTyped('')), /name.*web address.*email/);
  assert.match(typedHint(readTyped('wanjiru@')), /Finish your email/);
  assert.match(typedHint(readTyped('wanjiru@shop.co.ke')), /shop this email works at/);
  assert.match(typedHint(readTyped('shop.example.com')), /web address/);
  assert.match(typedHint(readTyped('t')), /Keep typing/);
  assert.match(typedHint(readTyped('tumaini')), /Tap yours/);
});

test('a plaque has two letters', () => {
  assert.equal(shopInitials('Tumaini Mini Mart'), 'TM');
  assert.equal(shopInitials('palmart'), 'PA');
  assert.equal(shopInitials(''), 'K');
});
