import { test } from 'node:test';
import assert from 'node:assert/strict';
import { restoreOutcomeFor } from '../src/restore-decision';

test('a refresh that landed picks the session up', () => {
  assert.equal(restoreOutcomeFor({ kind: 'ok' }, true), 'restored');
});

test('no answer is not a sign-out: the session is left where it is', () => {
  assert.equal(restoreOutcomeFor({ kind: 'network' }, true), 'offline');
});

test('a refusal with a token is an ended session, said plainly', () => {
  assert.equal(restoreOutcomeFor({ kind: 'rejected' }, true), 'expired');
});

test('a refusal with no token on this phone is not an ended session', () => {
  assert.equal(restoreOutcomeFor({ kind: 'rejected' }, false), 'none');
});

test('an answer overtaken by something else in the app changes nothing', () => {
  assert.equal(restoreOutcomeFor({ kind: 'superseded' }, true), 'none');
  assert.equal(restoreOutcomeFor({ kind: 'superseded' }, false), 'none');
});
