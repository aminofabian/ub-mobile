import { test } from 'node:test';
import assert from 'node:assert/strict';
import { greet, greetingAt, greetName, welcomeBack } from '../src/lib/welcome';

test('the greeting follows the clock, and the small hours are still evening', () => {
  assert.equal(greetingAt(4), 'Good morning');
  assert.equal(greetingAt(11), 'Good morning');
  assert.equal(greetingAt(12), 'Good afternoon');
  assert.equal(greetingAt(16), 'Good afternoon');
  assert.equal(greetingAt(17), 'Good evening');
  assert.equal(greetingAt(2), 'Good evening');
});

test('a person is greeted by their first name only', () => {
  assert.equal(greet(15, '  Fabian Amino '), 'Good afternoon, Fabian');
  assert.equal(welcomeBack('Wanjiru'), 'Welcome back, Wanjiru');
});

test('with no name, or only an email for one, nobody is named', () => {
  assert.equal(greet(9, ''), 'Good morning');
  assert.equal(greet(9, null), 'Good morning');
  assert.equal(welcomeBack(undefined), 'Welcome back');
  assert.equal(greetName('amina@example.com'), '');
  assert.equal(greetName('x'.repeat(40)), '');
});
