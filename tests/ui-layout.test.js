import test from 'node:test';
import assert from 'node:assert/strict';
import { uiReducer, uiActions } from '../src/store/uiStore.js';

const initial = {
  theme: 'munnicato',
  view: 'studio',
  sidebarCollapsed: false,
  mobileNavOpen: false,
  tooltipEnabled: true,
  navigationMode: 'sidebar',
  motionIntensity: 70,
};

test('dock navigation can be selected and reset without modifying unrelated preferences', () => {
  const dock = uiReducer(initial, uiActions.setNavigationMode('dock'));
  assert.equal(dock.navigationMode, 'dock');
  assert.equal(dock.theme, initial.theme);
  assert.equal(dock.sidebarCollapsed, initial.sidebarCollapsed);
  const sidebar = uiReducer(dock, uiActions.setNavigationMode('sidebar'));
  assert.equal(sidebar.navigationMode, 'sidebar');
  assert.deepEqual(uiReducer(dock, uiActions.setNavigationMode('invalid')), dock);
});

test('motion intensity stays bounded and ignores nonnumeric values', () => {
  assert.equal(uiReducer(initial, uiActions.setMotionIntensity(50)).motionIntensity, 50);
  assert.equal(uiReducer(initial, uiActions.setMotionIntensity(-40)).motionIntensity, 0);
  assert.equal(uiReducer(initial, uiActions.setMotionIntensity(170)).motionIntensity, 100);
  assert.deepEqual(uiReducer(initial, uiActions.setMotionIntensity('broken')), initial);
});

test('welcome landing route is available without losing studio navigation', async () => {
  const { isView } = await import('../src/config/navigation.js');
  assert.equal(isView('welcome'), true);
  assert.equal(isView('studio'), true);
  assert.equal(isView('not-a-route'), false);
});
