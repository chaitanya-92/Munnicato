import { chromium } from '@playwright/test';
const url = process.env.BENCHMARK_URL || 'http://127.0.0.1:4173/#welcome';
const browser = await chromium.launch({ headless: true });
try {
  for (let run = 1; run <= 3; run++) {
    const context = await browser.newContext({ viewport: { width: 360, height: 800 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2.75 });
    const page = await context.newPage();
    const session = await context.newCDPSession(page);
    await session.send('Network.enable');
    await session.send('Network.setCacheDisabled', { cacheDisabled: true });
    await session.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1600000 / 8, uploadThroughput: 750000 / 8 });
    await session.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    // A local deterministic auth response isolates frontend costs. Never use
    // this benchmark to claim real backend latency or field Core Web Vitals.
    await page.route('**/api/status', route => route.fulfill({ json: { connected: false, oauthConfigured: true } }));
    await page.addInitScript(() => {
      window.__perf = { lcp: null, cls: 0, longTasks: 0 };
      for (const [type, record] of [
        ['largest-contentful-paint', entries => { const last = entries.at(-1); if (last) window.__perf.lcp = last.startTime; }],
        ['layout-shift', entries => { for (const entry of entries) if (!entry.hadRecentInput) window.__perf.cls += entry.value; }],
        ['longtask', entries => { for (const entry of entries) window.__perf.longTasks += entry.duration; }],
      ]) {
        if (PerformanceObserver.supportedEntryTypes.includes(type)) new PerformanceObserver(list => record(list.getEntries())).observe({ type, buffered: true });
      }
    });
    await page.goto(url, { waitUntil: 'load' });
    await page.getByRole('heading', { name: /Speak with clarity/ }).waitFor();
    await page.waitForTimeout(3000);
    const result = await page.evaluate(() => ({
      ...window.__perf,
      jsResources: performance.getEntriesByType('resource').filter(entry => /\.js(?:\?|$)/.test(entry.name)).length,
      cssResources: performance.getEntriesByType('resource').filter(entry => /\.css(?:\?|$)/.test(entry.name)).length,
      transferredBytes: performance.getEntriesByType('resource').reduce((sum, entry) => sum + entry.transferSize, 0),
      canvasCount: document.querySelectorAll('.ml-performance-orb canvas').length,
    }));
    console.log(JSON.stringify({ run, ...result }));
    await context.close();
  }
} finally { await browser.close(); }
