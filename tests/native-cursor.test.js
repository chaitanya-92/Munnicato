import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
const styles = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');

test('Munnicato uses OS-native cursor rendering without synthetic overlays', () => {
  assert.doesNotMatch(app, /PointerHand|munnicato-pointer-hand/);
  assert.equal(existsSync(new URL('../src/components/PointerHand.jsx', import.meta.url)), false);
  assert.doesNotMatch(styles, /cursor:\s*none\b/i);
  assert.doesNotMatch(styles, /cursor:\s*url\s*\(/i);
  assert.doesNotMatch(styles, /data-munnicato-pointer-hand|munnicato-pointer-hand/i);
});

test('native cursor affordances remain available for enabled and disabled controls', () => {
  // These selectors are intentionally shared by the studio, sidebars,
  // dropdowns, modals, learning pop-ups and account controls.
  assert.match(styles, /button:not\(:disabled\)/);
  assert.match(styles, /a\[href\]/);
  assert.match(styles, /select:not\(:disabled\)/);
  assert.match(styles, /cursor:\s*pointer\b/);
  assert.match(styles, /button:disabled/);
  assert.match(styles, /cursor:\s*not-allowed\b/);
  assert.match(styles, /cursor:\s*(?:move|grab)\b/);
  assert.match(styles, /cursor:\s*nwse-resize\b/);
});
