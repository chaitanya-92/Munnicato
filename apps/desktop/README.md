# Munnicato Offline — production candidate (not yet verified)
Independent Tauri application in the original monorepo. The web build is unchanged. No AI, games, account, global leaderboard, cloud sync or mandatory network access.

## macOS Apple Silicon
From the repository root, with Node 22+, pnpm 10, Rust and Xcode command-line tools:
```sh
git fetch origin
git switch feat/offline-desktop
git pull --ff-only
pnpm install --frozen-lockfile
pnpm run vocabulary:compile
pnpm run catalog:compile
pnpm exec node --test tests/offline-progress.test.js tests/offline-curriculum.test.js
cd apps/desktop
pnpm dlx @tauri-apps/cli@2 dev
```
The first native launch copies existing IndexedDB progress/recordings to SQLite and app-owned media files. Legacy data is not deleted. Do not clear website/app data before migration. The first build with bundled SQLite needs Rust dependency downloads; the installed application does not.
 
## Check and package
From repository root:
```sh
pnpm exec vite build --config apps/desktop/vite.config.mjs
pnpm exec playwright install webkit
pnpm exec playwright test --config apps/desktop/playwright.config.mjs
cd apps/desktop
pnpm dlx @tauri-apps/cli@2 build --target aarch64-apple-darwin
```
DMG output: src-tauri/target/aarch64-apple-darwin/release/bundle/dmg/. Signing/notarization needs the owner's Apple credentials.
 
Daily curriculum is level-specific editorial content supplemented with complete practical dictionary and conversation lessons. Written assessment and key-based questions are objective; speaking observations and recall ratings are self-reported. Some themes recur deliberately. Offline system voices must be installed; external speaking-inspiration videos and online dictionary requests are not included.
 
Native backups are created via Settings & data. Restore merges missing entries only, never overwrites existing ones. Copy backup folders outside the Mac for protection from hardware failure. Existing data, private recordings and backups are not sent to any service.
 
See PRODUCTION.md for the remaining acceptance gates and known limitations. Native compile, migration, backup/restore and hardware recording tests must pass before release. Browser previews retain IndexedDB.
