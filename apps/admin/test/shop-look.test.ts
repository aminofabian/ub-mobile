import { test } from 'node:test';
import assert from 'node:assert/strict';
import { accentOf, cleanHex, colourFamilies, companions, contrast, DEFAULT_LOOK_COLORS, familyOf, hasChanges, inkOn, LOOK_PRESETS, lookChanges, presetFor, primaryCaution, readLook } from '../src/lib/shop-look';

test('a colour is tidied into the form the server takes, or refused', () => {
  assert.equal(cleanHex(' 014B10 '), '#014b10');
  assert.equal(cleanHex('#ABC'), '#aabbcc');
  assert.equal(cleanHex('#15803D'), '#15803d');
  assert.equal(cleanHex(''), null);
  assert.equal(cleanHex('green'), null);
  assert.equal(cleanHex('#12345'), null);
  assert.equal(cleanHex('#1234567'), null);
});

test('the saved look is read from the server, and what is missing or malformed is the default', () => {
  assert.deepEqual(readLook({ displayName: ' Tumaini Mini Mart ', primaryColor: '#15803D', accentColor: null, logoUrl: 'https://cdn.example/l.png' }, 'Tumaini'), {
    name: 'Tumaini Mini Mart',
    primary: '#15803d',
    accent: null,
    logoUrl: 'https://cdn.example/l.png',
  });
  assert.deepEqual(readLook(null, 'Sunrise'), { name: 'Sunrise', ...DEFAULT_LOOK_COLORS, logoUrl: null });
  assert.deepEqual(readLook({ primaryColor: 'red', accentColor: 'javascript:', logoUrl: 'javascript:alert(1)' }, 'Sunrise'), { name: 'Sunrise', ...DEFAULT_LOOK_COLORS, logoUrl: null });
});

test('only what changed is sent', () => {
  const saved = readLook({ displayName: 'Tumaini', primaryColor: '#15803d', accentColor: '#f2c438' }, 'Tumaini');
  assert.deepEqual(lookChanges(saved, saved), {});
  assert.equal(hasChanges(saved, saved), false);
  assert.deepEqual(lookChanges(saved, { ...saved, primary: '#0B5C7A' }), { primaryColor: '#0B5C7A' });
  assert.deepEqual(lookChanges(saved, { ...saved, primary: '#15803D' }), {});
  assert.deepEqual(lookChanges(saved, { ...saved, name: '  Tumaini Mart ', accent: '#111111' }), { displayName: 'Tumaini Mart', accentColor: '#111111' });
  // An emptied name is not a change: a shop is never left without one.
  assert.deepEqual(lookChanges(saved, { ...saved, name: '   ' }), {});
});

test('words on a colour are white or ink, whichever reads better', () => {
  assert.equal(inkOn('#014b10'), '#ffffff');
  assert.equal(inkOn('#f2c438'), '#16180f');
  assert.ok(contrast('#000000', '#ffffff') > 20.9);
});

test('a colour that would hide the header is cautioned, and the starting points never are', () => {
  assert.match(primaryCaution('#f5f5f0') ?? '', /close to the background/);
  assert.equal(primaryCaution('#014b10'), null);
  for (const preset of LOOK_PRESETS) {
    assert.equal(primaryCaution(preset.primary), null, preset.name);
    assert.ok(contrast(preset.primary, '#ffffff') >= 4.5, preset.name);
  }
});

test('a look that is exactly a starting point is named as one', () => {
  assert.equal(presetFor({ primary: '#014B10', accent: null }), 'kiosk');
  assert.equal(presetFor({ primary: '#014b10', accent: '#000000' }), null);
});

test('companion colours are real colours, and never the main colour again', () => {
  const list = companions('#15803d');
  assert.ok(list.length >= 3);
  for (const hex of list) assert.match(hex, /^#[0-9a-f]{6}$/);
  assert.equal(list.includes('#15803d'), false);
});

test('a shop with no second colour draws highlights in its main colour, and one can be cleared again', () => {
  const none = readLook({ primaryColor: '#15803d' }, 'Tumaini');
  assert.equal(none.accent, null);
  assert.equal(accentOf(none), '#15803d');
  // The main colour changes and the highlights follow it: nothing about the second colour is sent.
  assert.deepEqual(lookChanges(none, { ...none, primary: '#0b5c7a' }), { primaryColor: '#0b5c7a' });
  const some = readLook({ primaryColor: '#15803d', accentColor: '#f2c438' }, 'Tumaini');
  assert.deepEqual(lookChanges(some, { ...some, accent: null }), { accentColor: '' });
  assert.deepEqual(lookChanges(none, { ...none, accent: '#f2c438' }), { accentColor: '#f2c438' });
});

test('every main colour offered to pick carries white words and shows on the ground', () => {
  const families = colourFamilies('main');
  assert.equal(families.length, 10);
  for (const family of families) {
    assert.equal(family.shades.length, 5, family.name);
    assert.ok(family.shades.includes(family.swatch), family.name);
    for (const shade of family.shades) {
      assert.match(shade, /^#[0-9a-f]{6}$/);
      assert.equal(primaryCaution(shade), null, `${family.name} ${shade}`);
      assert.ok(contrast(shade, '#ffffff') >= 4.5, `${family.name} ${shade}`);
    }
  }
  const every = families.flatMap((family) => family.shades);
  assert.equal(new Set(every).size, every.length);
});

test('a picked colour is traced back to its family, and a typed one to none', () => {
  const families = colourFamilies('second');
  const blue = families.find((family) => family.name === 'Blue');
  assert.equal(familyOf(blue?.shades[1]?.toUpperCase() ?? null, families), 'Blue');
  assert.equal(familyOf('#123456', families), null);
  assert.equal(familyOf(null, families), null);
});
