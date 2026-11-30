import test from 'node:test';
import assert from 'node:assert/strict';
import { safeDestination, emailAllowed, newOAuthAttempt, validOAuthAttempt, hasDriveScope, DRIVE_SCOPE } from '../server/auth-policy.js';

test('redirects only to known workspace routes', () => {
  assert.equal(safeDestination('voice'), 'voice');
  for (const invalid of ['https://evil.example', '//evil.example', '../settings', 'welcome', ['voice'], undefined]) assert.equal(safeDestination(invalid), 'daily-plan');
});
test('public registration and invite mode remain distinct', () => {
  const list = new Set(['a@example.com']);
  assert.equal(emailAllowed(' A@example.com ', 'invite', list), true);
  assert.equal(emailAllowed('b@example.com', 'invite', list), false);
  assert.equal(emailAllowed('b@example.com', 'public', list), true);
  assert.equal(emailAllowed('', 'public', list), false);
  assert.equal(emailAllowed('a@example.com', 'invite', new Set()), false);
});
test('OAuth state is time-bounded and PKCE is unique', () => {
  const a = newOAuthAttempt('voice', 1000);
  const b = newOAuthAttempt('voice', 1000);
  assert.notEqual(a.state, b.state);
  assert.notEqual(a.verifier, b.verifier);
  assert.equal(validOAuthAttempt(a, a.state, 1001), true);
  assert.equal(validOAuthAttempt(a, b.state, 1001), false);
  assert.equal(validOAuthAttempt(a, a.state, 601001), false);
  assert.equal(validOAuthAttempt(a, [a.state], 1001), false);
});
test('requires the narrow Drive grant', () => {
  assert.equal(hasDriveScope('openid email ' + DRIVE_SCOPE), true);
  assert.equal(hasDriveScope('openid email'), false);
});
