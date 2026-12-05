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
