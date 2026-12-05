#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
pnpm run vocabulary:compile
pnpm run catalog:compile
node --test tests/offline-progress.test.js tests/offline-curriculum.test.js
pnpm exec vite build --config apps/desktop/vite.config.mjs
pnpm exec playwright test --config apps/desktop/playwright.config.mjs
cargo check --manifest-path apps/desktop/src-tauri/Cargo.toml
