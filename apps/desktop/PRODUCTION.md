# Desktop production acceptance
Scope: offline communication practice, no games, AI or external cloud APIs.
 
Implemented in the development branch: reusable layouts, contained motion, complete daily curriculum from shared editorial content, objective grammar/listening checks, self-reported production exercises, 12-week plan, retention scheduling, staged media review, native SQLite and original media, non-destructive legacy migration, backup/merge restore, active-window practice timer, local analytics, command palette, device selection and live audio levels.

Before public release:
- Run content audit for all 84 days at all three bands; review examples, pronunciation and repeated themes. Do not infer CEFR certification.
- Run unit and WebKit tests and test the real macOS application at multiple window sizes, with no network.
- Test native migration against a copy of real IndexedDB data; test persistence, backup integrity and restore, crash/power-loss interruption, camera/mic permissions, disk-full behavior and long recordings. Legacy data is not deleted by migration.
- Verify unsigned DMG on Apple Silicon; measure startup, CPU/RAM, size and storage performance. Sign/notarize using owner-provided Apple credentials for public distribution.
- Remaining: full TypeScript migration, visual snapshots approved against reference UI, crash-safe recording checkpoints, automatic backup scheduling, external restore/import picker, native reminders, window restoration, Windows package, signed updates. No release or merge before evidence is available.

## Additional release work
- Recording chunks checkpoint to native files; interrupted sessions can be recovered or discarded from Local recordings. Some interrupted media formats may not be playable; recovery does not count towards daily completion.
- Automatic backups and native notifications are opt-in, checked while the app is open; backup ceiling seven, no automatic deletion. Closed-app scheduling is not included.
- Strict TypeScript covers domain contracts, native storage adapter and maintenance; legacy React views and shared JavaScript are not fully migrated.
- WebKit timing harness and Mac process benchmark added. Run bash apps/desktop/benchmark-mac.sh /path/to/Munnicato\\ Offline.app; native results are not yet measured.
- Signed macOS workflow is manually triggered, requires six Apple credentials in the macos-release environment, verifies the app and DMG before uploading. Configure environment protections before using it. No credentials are committed. Do not release before hardware acceptance passes.

## Finalization pass
Revision lab includes real incorrect-answer review, spaced recall mastery, original speaking and listening drills, name recall and a repeatable self-rating rubric. Daily item/step resumption and cross-mount write serialization, external snapshot import/export, database and media size integrity checks, focus mode and native window state were added. Structural audit uses the actual compiled vocabulary library across 84 days × 3 bands and each selected inspiration at each band. The WebKit suite blocks external requests in representative routes. This is not a manual linguistic audit or a native hardware test. Closed-app reminders, full strict TS conversion of shared views, complete visual baseline approval and signed releases remain pending. Native backup imports merge missing records only; a partial recording container may not play. Native package testing is required before marking production-ready.

Packaged frontend smoke suite, screenshot artifacts, native snapshot validator tests, cached navigation imports and a split-pane recording workspace are now included. Native build and hardware tests are still mandatory; screenshot artifacts are not approved visual baselines. Personal macOS release excludes Windows and paid notarization until explicitly needed.

Daily transfer now adds 84 original conversation situations and 12 rotating sound, rhythm and articulation drills; original question lessons are preserved. Explicit British/American preferences select matching installed system voices when available, not cloned speaker audio. Planned study minutes are estimates and do not shorten full review playback.

## 0.2.0 acceptance update
90 daily assignments × 3 bands (270) plus inspiration profiles; a finite 90-day desktop programme, seven benchmark days, recap gate and correction/reflection. Existing legacy sessions retain their evidence. Windows x64 NSIS offline WebView2 packaging and platform-specific permission guidance added. The prior native macOS job was cancelled; native Mac and Windows acceptance and manual linguistic review remain open until actually tested. The frontend WebKit suite does not prove device capture or OS permissions. Test installed bundles, camera and mic, local speech, backup/restore, restart, offline recording playback and a full day with recap on each OS before release. Do not delete application data when replacing installers.
