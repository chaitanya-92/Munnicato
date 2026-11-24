# Mobile rendering performance

Baseline screenshot: local development server, 360 × 800 viewport, unthrottled CPU and network, LCP 1.39 s, CLS 0. A production benchmark is not directly comparable to this screenshot.

## Verify
```bash
npm ci
npm run build
npx playwright install chromium
npx vite preview --host 127.0.0.1 --port 4173
```
In another terminal:
```bash
npm run benchmark:mobile
npx playwright test e2e/mobile-critical-path.spec.js
```

The benchmark runs three cold Chromium contexts with 4× CPU slowdown, 150 ms simulated latency, 1.6 Mbps download and 0.75 Mbps upload. It records LCP, CLS, total observed long-task duration, JS/CSS resource counts and resource transfer sizes. Auth is mocked; field performance and INP require separate real-user measurements. Compare the median of repeated runs on the same machine and settings. Do not compare a throttled production run directly with an unthrottled development screenshot.
