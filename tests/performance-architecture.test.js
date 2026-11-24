import test from 'node:test';
import assert from 'node:assert/strict';
import { createElapsedStore } from '../src/lib/elapsedStore.js';
import { needsRecordingLibrary } from '../src/config/recordingRoutes.js';
test('recording elapsed store updates subscribers only when time changes', () => {
  const store = createElapsedStore();
  let count = 0;
  const unsubscribe = store.subscribe(() => count++);
  store.set(0);
  store.set(1);
  store.set(1);
  store.set(2);
  store.set(NaN);
  assert.equal(store.getSnapshot(), 2);
  assert.equal(count, 2);
  unsubscribe();
  store.set(3);
  assert.equal(count, 2);
});
test('recording list is required only by the library and history-dependent views', () => {
  for (const route of ['recordings', 'audio-recordings', 'insights', 'coach'])
    assert.equal(needsRecordingLibrary(route), true);
  for (const route of [
    'welcome',
    'studio',
    'voice',
    'topics',
    'questions',
    'pronunciation',
    'vocabulary',
    'settings',
  ])
    assert.equal(needsRecordingLibrary(route), false);
});
