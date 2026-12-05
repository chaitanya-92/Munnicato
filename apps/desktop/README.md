# Munnicato Offline (development preview)

Independent desktop entry point in the existing monorepo. No cloud authentication, AI model, cloud API or sync. The existing web build is unchanged. Shared vocabulary, grammar, English academy, telephone and pronunciation views are reused; local recording and journal use device-only IndexedDB. Storage is not SQLite yet. Recordings are not automatically backed up or synced; export important originals. Some shared lesson interactions (online dictionary, cloud assessments, remote media) are not available. Existing online recordings are not imported.

## macOS Apple Silicon
From the repository root with Node 22+, pnpm 10, Xcode command-line tools and Rust installed:
```sh
pnpm install --frozen-lockfile
pnpm run vocabulary:compile
pnpm run catalog:compile
cd apps/desktop
pnpm dlx @tauri-apps/cli@2 dev
# Native package (macOS only):
pnpm dlx @tauri-apps/cli@2 build --target aarch64-apple-darwin
```
The dev command runs the desktop Vite entry on localhost; the packaged build embeds frontend assets. DMG output is under src-tauri/target/aarch64-apple-darwin/release/bundle/dmg/. An unsigned package is for local development; public distribution requires signing/notarization. Windows packaging is not configured.

## Acceptance checks before release
- Native macOS build and first launch with Wi-Fi off; no sign-in, cloud API or AI.
- Camera/microphone permission prompt, recording and playback with actual hardware.
- Save, quit, reopen, play all three review modes and export originals.
- Daily vocabulary and grammar completion survives restart; telephone reflections persist.
- Verify pronunciation audio uses installed local voices; disable remote-only shared actions and verify no external requests.
- Confirm storage persistence and quota behavior; add native filesystem storage, backup/restore, complete offline modules (games, question academy, full learning journey, assessments, listening, body language, presentation, inspirations), Windows packaging and release testing before claiming full parity.

This is an implementation preview, not a verified production release.
