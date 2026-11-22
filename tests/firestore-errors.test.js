import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { classifyFirestoreError } from '../server/firestore-errors.js';

describe('Firestore backend error handling', () => {
  it('identifies gRPC code 5 without exposing SDK internals', () => {
    const response = classifyFirestoreError({ code: 5, message: '5 NOT_FOUND: ' });
    assert.equal(response.status, 503);
    assert.equal(response.code, 'FIRESTORE_DATABASE_NOT_FOUND');
    assert.match(response.error, /\(default\)/);
    assert.doesNotMatch(response.error, /private_key|token/i);
  });
  it('handles permission and authentication errors', () => {
    assert.equal(classifyFirestoreError({ code: 7 }).code, 'FIRESTORE_PERMISSION_DENIED');
    assert.equal(classifyFirestoreError({ code: 16 }).code, 'FIRESTORE_AUTH_FAILED');
  });
  it('does not misclassify unrelated errors', () => {
    assert.equal(classifyFirestoreError(new Error('Network timeout')), null);
  });
});
