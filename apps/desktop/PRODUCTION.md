# Desktop production acceptance
Scope: offline communication practice, no games, AI or external cloud APIs.
 
Implemented in the development branch: reusable layouts, contained motion, complete daily curriculum from shared editorial content, objective grammar/listening checks, self-reported production exercises, 12-week plan, retention scheduling, staged media review, native SQLite and original media, non-destructive legacy migration, backup/merge restore, active-window practice timer, local analytics, command palette, device selection and live audio levels.

Before public release:
- Run content audit for all 84 days at all three bands; review examples, pronunciation and repeated themes. Do not infer CEFR certification.
- Run unit and WebKit tests and test the real macOS application at multiple window sizes, with no network.
- Test native migration against a copy of real IndexedDB data; test persistence, backup integrity and restore, crash/power-loss interruption, camera/mic permissions, disk-full behavior and long recordings. Legacy data is not deleted by migration.
- Verify unsigned DMG on Apple Silicon; measure startup, CPU/RAM, size and storage performance. Sign/notarize using owner-provided Apple credentials for public distribution.
- Remaining: full TypeScript migration, visual snapshots approved against reference UI, crash-safe recording checkpoints, automatic backup scheduling, external restore/import picker, native reminders, window restoration, Windows package, signed updates. No release or merge before evidence is available.
