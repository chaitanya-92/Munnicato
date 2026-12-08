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
pnpm exec node --test tests/offline-*.test.js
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
pnpm exec playwright test --config apps/desktop/playwright.package.config.mjs
cargo test --manifest-path apps/desktop/src-tauri/Cargo.toml
cd apps/desktop
pnpm dlx @tauri-apps/cli@2 build --target aarch64-apple-darwin
```
DMG output: src-tauri/target/aarch64-apple-darwin/release/bundle/dmg/. Signing/notarization needs the owner's Apple credentials.
 
Daily curriculum is level-specific editorial content supplemented with complete practical dictionary and conversation lessons. Written assessment and key-based questions are objective; speaking observations and recall ratings are self-reported. Some themes recur deliberately. Offline system voices must be installed; external speaking-inspiration videos and online dictionary requests are not included.
 
Native backups are created via Settings & data. Restore merges missing entries only, never overwrites existing ones. Copy backup folders outside the Mac for protection from hardware failure. Existing data, private recordings and backups are not sent to any service.
 
See PRODUCTION.md for the remaining acceptance gates and known limitations. Native compile, migration, backup/restore and hardware recording tests must pass before release. Browser previews retain IndexedDB.

## Personal Mac acceptance
Open Settings & data, create a backup, export it to a folder outside the app, and run Check storage integrity. Test import with a copy of a backup (missing data only). Record a short test video and a five-minute practice video, quit and reopen, then check playback and staged review. Test interrupted recording recovery using a disposable test clip, not important data. Check the reminder picker and installed local English voice. Install the DMG, quit the development app, disconnect Wi-Fi and launch the installed app. Check all learning modules and data persistence. Run bash apps/desktop/benchmark-mac.sh with the installed app path. No Apple developer signing is required for personal local use; follow macOS security prompts for your own built app.

## One-command personal installer
From the repository root after pulling the offline branch, run `bash apps/desktop/build-mac.sh`. It selects the current Mac architecture, checks types and offline unit tests, creates an ad-hoc signed app and DMG, verifies the bundle and opens the output folder. It is not a Developer ID notarized release. The first build requires internet. Export a backup before replacing the installed application. Test data persistence and recordings on the installed build before going offline. See CONTENT-SOURCES.md for the new research-informed practice materials.

### Recover from Finder AppleEvent timeout (-1712)
If the .app was already built and signed, run `bash apps/desktop/build-mac.sh --package-only` from the root. This creates a verified compressed DMG with an Applications shortcut using hdiutil, without Finder AppleScript or recompiling. It uses the existing app, not necessarily the latest source. To build the latest source, omit the flag. The installer uses the default Finder appearance rather than a customized layout. No notarization is performed for this personal-use path.

### Camera and microphone on macOS
The installed application requests native permission only when you enable a device. Settings & data → Camera & microphone can test each device independently and open its privacy settings. If permission was denied previously, quit Munnicato, enable it in System Settings → Privacy & Security → Camera and Microphone, and reopen. For a fresh prompt after a local ad-hoc-signed rebuild, quit the app and run `tccutil reset Camera app.munnicato.offline` and `tccutil reset Microphone app.munnicato.offline` (resets only this app's consent; it does not grant access). Build without --package-only after updating code. The build validates the signed entitlements and usage descriptions before packaging. The icon is generated from app-icon.svg by Tauri during the build.

## 0.2.0: 90-day programme and installers
The desktop Learning Journey is a finite 90-day course (six 15-day phases). Existing session keys and app identifier remain unchanged. New planned sessions include a daily transfer task, a correction/repetition reflection and seven comparable speaking checkpoints. Recap must be finished before advancing newly created intensive sessions; older completed sessions remain valid. Ratings are self-reported, not language certification. Real conversation and recording review can add time beyond the selected daily target. Existing daily sessions without a journey remain standalone practice.

Apple Silicon: `bash apps/desktop/build-mac.sh`. Windows x64: in PowerShell at repo root run `./apps/desktop/build-windows.ps1` (Node, pnpm, Rust stable MSVC, Visual Studio C++ Build Tools and Windows SDK required). Both builds require internet to fetch dependencies. Windows NSIS installer embeds the WebView2 offline installer; Windows system English voices may need to be installed beforehand. Windows installer is unsigned; Mac is ad-hoc signed, not notarized. CI publishes checksum and installer artifacts only after the frontend acceptance job passes. Hardware permission and offline install acceptance are separate manual gates; no claim of signed public distribution.
