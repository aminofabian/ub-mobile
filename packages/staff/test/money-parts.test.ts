import { test } from 'node:test';
import assert from 'node:assert/strict';
import { moneyParts, moneyPartsFromText, moneyWords } from '../src/lib/money-parts';

test('whole shillings show no cents, and thousands are grouped', () => {
  assert.deepEqual(moneyParts(45500), { sign: '', unit: 'KES', whole: '455', cents: '' });
  assert.deepEqual(moneyParts(123456700), { sign: '', unit: 'KES', whole: '1,234,567', cents: '' });
  assert.deepEqual(moneyParts(0), { sign: '', unit: 'KES', whole: '0', cents: '' });
});

test('an amount with cents always shows them, in two digits', () => {
  assert.deepEqual(moneyParts(45550), { sign: '', unit: 'KES', whole: '455', cents: '.50' });
  assert.deepEqual(moneyParts(5), { sign: '', unit: 'KES', whole: '0', cents: '.05' });
  assert.equal(moneyWords(moneyParts(438501)), 'KES 4,385.01');
});

test('an amount below zero keeps its sign, and nothing is ever minus zero', () => {
  assert.equal(moneyWords(moneyParts(-25000)), 'KES -250');
  assert.equal(moneyParts(-0.2).sign, '');
  assert.equal(moneyWords(moneyParts(Number.NaN)), 'KES 0');
});

test('a written amount is read back into the same parts', () => {
  assert.deepEqual(moneyPartsFromText('KES 4,385.00'), { sign: '', unit: 'KES', whole: '4,385', cents: '' });
  assert.deepEqual(moneyPartsFromText(' KES 1,860.50 '), { sign: '', unit: 'KES', whole: '1,860', cents: '.50' });
  assert.deepEqual(moneyPartsFromText('KES -400.00'), { sign: '-', unit: 'KES', whole: '400', cents: '' });
  assert.deepEqual(moneyPartsFromText('-KES 400.00'), { sign: '-', unit: 'KES', whole: '400', cents: '' });
});

test('words that are not an amount are left alone', () => {
  for (const text of ['—', '5', '5 items', 'KES', 'KES 12.5', 'About KES 400.00', '']) assert.equal(moneyPartsFromText(text), null, text);
});
