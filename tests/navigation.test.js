import test from 'node:test';
import assert from 'node:assert/strict';
import config from '../vite.config.js';
import { NAV_ITEMS, isView } from '../src/config/navigation.js';

test('Vite uses the automatic React JSX runtime in every component', () => {
  assert.equal(config.esbuild.jsx, 'automatic');
  assert.equal(config.esbuild.jsxImportSource, 'react');
});

test('sidebar entries are unique and have real routes', () => {
  const values = NAV_ITEMS.map((item) => item.id);
  assert.deepEqual(values, ['studio', 'voice', 'coach', 'insights', 'recordings']);
  assert.equal(new Set(values).size, values.length);
  for (const entry of NAV_ITEMS) assert.equal(isView(entry.id), true);
  assert.equal(isView('unknown'), false);
});
