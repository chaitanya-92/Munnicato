import test from 'node:test';
import assert from 'node:assert/strict';
import config from '../vite.config.js';
import { NAV_ITEMS, isView } from '../src/config/navigation.js';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

test('Vite uses the automatic React JSX runtime in every component', () => {
  assert.equal(config.esbuild.jsx, 'automatic');
  assert.equal(config.esbuild.jsxImportSource, 'react');
});

test('sidebar entries are unique and have real routes', () => {
  const values = NAV_ITEMS.map((item) => item.id);
  for (const id of ['overview','daily-plan','journey','studio','voice','coach','recordings','audio-recordings','settings']) assert.ok(values.includes(id));
  assert.equal(new Set(values).size, values.length);
  for (const entry of NAV_ITEMS) assert.equal(isView(entry.id), true);
  assert.equal(isView('unknown'), false);
});

test('Header and sidebar render without a missing React global', async () => {
  const server = await createServer({
    configFile: false,
    esbuild: { jsx: 'automatic', jsxImportSource: 'react' },
    server: { middlewareMode: true, hmr: false },
  });
  try {
    const [{ default: Header }, { default: Sidebar }] = await Promise.all([
      server.ssrLoadModule('/src/components/Header.jsx'),
      server.ssrLoadModule('/src/components/Sidebar.jsx'),
    ]);
    const header = renderToString(
      React.createElement(Header, {
        status: { connected: false, oauthConfigured: true },
        logout: () => {},
        navigate: () => {},
        openSidebar: () => {},
      }),
    );
    const sidebar = renderToString(
      React.createElement(Sidebar, {
        view: 'studio',
        navigate: () => {},
        collapsed: false,
        toggleCollapsed: () => {},
        mobileOpen: false,
        setMobileOpen: () => {},
      }),
    );
    assert.match(header, /Munnicato/);
    assert.match(sidebar, /Voice Recorder/);
    assert.match(sidebar, /Coach/);
    assert.match(sidebar, /Speaking Inspirations/);
    assert.match(sidebar, /Video Recorder/);
    assert.match(sidebar, /References/);
    assert.match(sidebar, /Telephonic Conversations/);
    assert.match(sidebar, /The Growth Journal/);
    assert.doesNotMatch(sidebar, /Speaking Topics/);
    assert.match(sidebar, /Settings/);
    assert.match(sidebar, /Audio Recordings/);
  } finally {
    await server.close();
  }
});
