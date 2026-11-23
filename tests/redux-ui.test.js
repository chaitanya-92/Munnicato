import test from 'node:test';
import assert from 'node:assert/strict';
import { uiReducer, uiActions, THEMES } from '../src/store/uiStore.js';

test('Redux owns validated shared navigation and appearance state', () => {
  const first = uiReducer(undefined, { type: '@@INIT' });
  assert.equal(first.theme, 'munnicato');
  assert.equal(first.view, 'studio');
  assert.equal(first.sidebarCollapsed, false);
  assert.deepEqual(THEMES, ['munnicato', 'munnicato-light']);

  const light = uiReducer(first, uiActions.setTheme('munnicato-light'));
  assert.equal(light.theme, 'munnicato-light');
  assert.equal(first.theme, 'munnicato', 'reducer must be immutable');
  assert.strictEqual(uiReducer(light, uiActions.setTheme('invalid-theme')), light);
  assert.equal(uiReducer(light, uiActions.setView('audio-recordings')).view, 'audio-recordings');
  assert.strictEqual(uiReducer(light, uiActions.setView('dangerous-route')), light);

  const narrow = uiReducer(light, uiActions.setSidebarCollapsed(true));
  assert.equal(narrow.sidebarCollapsed, true);
  assert.equal(uiReducer(narrow, uiActions.setMobileNavOpen(true)).mobileNavOpen, true);
});
