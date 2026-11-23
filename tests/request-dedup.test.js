import test from 'node:test';
import assert from 'node:assert/strict';
import { request } from '../src/lib/api.js';

test('identical in-flight library/status/settings reads share one network request', async () => {
  const originalFetch = globalThis.fetch;
  let count = 0;
  let release;
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  globalThis.fetch = async () => {
    count += 1;
    await gate;
    return { ok: true, json: async () => ({ success: true }) };
  };
  try {
    const a = request('/api/settings');
    const b = request('/api/settings');
    assert.strictEqual(a, b);
    assert.equal(count, 1, 'only one GET before the first response');
    release();
    const [first, second] = await Promise.all([a, b]);
    assert.deepEqual(first, second);
    // A completed read is never cached; a future intentional Refresh is real.
    await request('/api/settings');
    assert.equal(count, 2);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('settings writes are never deduplicated and are never sent implicitly', async () => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (path, options) => {
    calls.push({ path, method: options.method });
    return { ok: true, json: async () => ({ enabled: true }) };
  };
  try {
    assert.deepEqual(calls, []);
    await Promise.all([
      request('/api/settings', { method: 'PUT', body: '{"enabled":true}' }),
      request('/api/settings', { method: 'PUT', body: '{"enabled":false}' }),
    ]);
    assert.equal(calls.length, 2);
    assert.ok(calls.every((item) => item.method === 'PUT'));
  } finally {
    globalThis.fetch = originalFetch;
  }
});
