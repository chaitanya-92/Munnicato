#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
pnpm run vocabulary:compile
pnpm run catalog:compile
pnpm exec tsc -p apps/desktop/tsconfig.json
node --test tests/offline-*.test.js
pnpm exec vite build --config apps/desktop/vite.config.mjs
pnpm exec playwright test --config apps/desktop/playwright.config.mjs
pnpm exec playwright test --config apps/desktop/playwright.package.config.mjs
cargo test --manifest-path apps/desktop/src-tauri/Cargo.toml
