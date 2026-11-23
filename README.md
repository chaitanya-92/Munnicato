# Munnicato 🎙️

**Record. Reflect. Improve.** A responsive **single-page** pink-and-white React + daisyUI communication studio.

## Architecture

- **Google Drive:** original video files under `Munnicato / Recordings`, owned by each signed-in user.
- **Cloud Firestore:** recording history, video file IDs, transcripts, feedback, metrics, scores, and progress. All entries are scoped to `users/{googleUserId}/recordings/{recordingId}`.
- **Node + Express:** secure OAuth token handling, browser uploads, AI analysis and server-side Firestore Admin SDK.
- **Local sessions only:** encrypted session files in `.sessions/` for development and a single persistent backend instance. This folder is not a database. For multi-instance production, move sessions to a shared server-side store.
- **No PostgreSQL, SQLite, or database server installation required.**

## Features

- Webcam Studio plus separate **Voice Recorder** top tab for audio-only practice
- Camera and microphone selection, timed recording, playback, review and retake
- Google sign-in, Drive uploads of **videos and audio**, private playback, recording deletion, unified media gallery
- Optional audio transcription and evidence-based transcript feedback with consent
- AI reports and progress dashboard with durable Firestore history
- Single-page daisyUI styling (pink + white) with **Studio, Voice Recorder, Insights and Recordings** as internally switched views; no promotional footers\n- Motion for React animated view transitions (Framer Motion successor), not separate HTML pages\n- daisyUI dropdown menus for recording duration, webcam and microphone; daisyUI modal dialogs and toast notifications\n- Recordings page displays playable videos from private authenticated Google Drive streams, with search, pagination and feedback details

## Audio and video libraries, privacy and request efficiency

- **Video Recordings** (`#recordings`) and **Audio Recordings** (`#audio-recordings`) are separate sidebar pages with in-page tabs. Both filter the already-loaded authenticated library; switching tabs does not fetch recordings again.
- Audio uses a dark custom player with seek, duration and speed. Audio files are **not fetched until the user initiates playback or seeks**. Video cards load a preview only near the viewport.
- The browser's native video download and Picture-in-Picture controls are suppressed with `controlsList` and `disablePictureInPicture`; right-click media menus are disabled. **These are interface controls, not DRM**. A signed-in user who can stream a file can still obtain the bytes, and Google Drive remains the source of truth.
- Learning preferences are now **drafted locally**. Switches, frequency controls, presentation style, and Restore defaults never submit an API request. **Save settings** sends one validated `PUT /api/settings` for the full snapshot; Discard reverts to the saved state. The profile menu routes to Settings instead of silently saving.
- Identical in-flight metadata reads for status, library and settings share one request without caching data after completion. Manual recording-library refresh requests only the list unless session authentication has expired.
- Recording previews no longer trigger a second full-media retry automatically on error; Retry is explicitly initiated by the user.
- DaisyUI progress indicators include `loading-dots` for library retrieval, `loading-ring` for audio preparation, `loading-bars` for loading preferences, and `loading-spinner` for saving and refresh actions.

## Tooltip controls and vocabulary layout

- **Settings → Workspace appearance → Tooltip preferences** has a `Show tooltips` switch. Changes remain draft-only until the user clicks the existing **Save settings** button. **Discard changes** restores the saved value.
- Tooltip visibility is local UI state managed by Redux and persisted in browser storage only when saved. **Tooltip-only saves never call `PUT /api/settings`**, so they do not cause unnecessary API requests. Accessibility labels remain present even when cosmetic hints are hidden.
- After five separate tooltip entries (hover or keyboard focus) within 60 seconds, an unobtrusive **Want to turn off tooltips?** card appears at the bottom for 8.5 seconds. It is dismissible, links directly to the tooltip preference section, and appears only once per browser session. It never disables hints without explicit user action.
- Daily Vocabulary uses responsive DaisyUI `card` surfaces with decorative stacked backplates. The `stack` utility was removed from the card grid because its nested grid algorithm collapsed individual cards to narrow letter columns.
- The solid **Settings save/status header** and **toast** start flush below the 64px navbar with zero top gap, no translucent backdrop over content, and only normal button-state opacity.
- Browser regression cases in `e2e/tooltip-layout.spec.js` cover word-card widths, persisted tooltip preference, zero settings PUTs, the five-tooltip suggestion, and no-gap notification positioning.

## Drive access and motion policy

- Visiting **Studio**, **Voice Recorder**, or other pages **does not call** `GET /api/drive/readiness`. The optional check now lives in **Settings → Account and privacy → Check Drive access** and runs only when clicked. Saving still performs normal server-side Drive permission checks; upload failure actions and recovery links remain available.
- On desktop the **Munnicato logo stays in the top-left header row**, aligned with the 64px DaisyUI navbar. The expanded sidebar shows labels without browser-title popups; collapsed destination icons show only short page-name tooltips. The collapse/expand button has an accessible name but no tooltip.
- DaisyUI menus, dropdowns, drawer, native toggles, alerts, modals, tabs, progress, cards and stacks share compact colors, focus states and sequential "plate" reveal motion. Motion applies only to suitable appearing content; active media/record controls never wait for an animation. Reduced-motion preferences disable decorative effects.
- Device menus have a bounded scroll container and lock background scrolling while open. The new regressions in `e2e/navigation-drive-polish.spec.js` check the logo alignment, short tooltips, reduced motion and absence of unsolicited Drive checks.

## Playback reliability and Settings save controls

- Video previews retain their skeleton while Drive is slow. A timeout is not treated as proof of a corrupt file; after 20 seconds a manual Retry option appears. Genuine media errors explain loading/decoding uncertainty and allow opening the original in Drive.
- Audio playback is user-initiated and assigns its source only once. Audio cards grow vertically to fit the timeline, playback speed/mute controls and error text; none should be clipped by a 16:9 preview constraint.
- The authenticated media proxy forwards Drive byte ranges and partial-content headers. On abort or disconnect it tears down the upstream stream, avoiding continued Drive downloads.
- New video uploads are validated locally for a decodable frame before opening a Google Drive upload session. This prevents newly saved blank/corrupt recordings, but **cannot repair a previously corrupted video**.
- Settings uses a compact sticky page header containing **Save settings** and **Discard changes** buttons. The previous full-width bottom overlay is removed, along with excess bottom padding. The existing single explicit settings-save API call remains unchanged.
- Regression checks: `tests/local-playback-validation.test.js` and `e2e/media-layout.spec.js`. Authenticated playback still requires browser/device testing with the actual recording file and connected Drive account.

## DaisyUI design system and Redux UI state

- Shared navigation now uses **DaisyUI navbar, dropdown, menu, tooltips, and mobile drawer**. Dropdown options appear sequentially (with reduced-motion support). While a dropdown is open the document stops scrolling and only the dropdown's bounded menu can scroll.
- The sidebar remains accessible in expanded and collapsed layouts. Icon-only entries show tooltip labels; the old selected-item dot is removed.
- **Two first-class DaisyUI themes** are included: `munnicato` (dark) and `munnicato-light`. Select either in Settings → Workspace appearance. The theme applies instantly to the workspace, portal modals and invite-only gate; it is remembered locally and does not send an API request.
- **Redux 5** owns shared interface state (theme, current hash route, desktop/sidebar collapse and mobile drawer). Components subscribe through React's built-in `useSyncExternalStore` hook. Sensitive recording streams, browser media and Google credentials are intentionally not placed in Redux. Existing authenticated settings remain a validated explicit Save operation.
- Type is compact (~15 px root), with accessible contrast and visible focus states. Vocabulary uses animated DaisyUI `stack` backplates; Coach baseline uses factual DaisyUI `progress` and `radial-progress`; audio uses a functional DaisyUI `swap` mute control; feedback messages use DaisyUI `alert` states.
- New regression cases: `tests/redux-ui.test.js` and `e2e/ui-system.spec.js`. These cover reducer behavior, selected-theme persistence, menu scrolling, sidebar tooltips, vocabulary stacks and zero extra API saves for theme changes.

## Speaking topics, learning pop-ups and Settings

- **Speaking Topics** (`#topics`) is a standalone catalogue of 66 five-minute discussion subjects with category, difficulty, a daily spotlight, a non-repeating random picker and saved topics. Subjects are **not coaching prompts**. Choose a topic, then choose video or voice in the existing recording-mode dialog.
- A selected subject is carried into Studio or Voice Recorder and saved as the independent `topic` property in Firestore. It is shown in Recordings and recording review. Traditional coaching exercises continue using `prompt`.
- **Learning pop-ups** use the curated vocabulary from Daily Vocabulary, existing questioning skills from Better Questions and an additional library of useful conversation phrases. Each card includes meaning, an example sentence and a link to a learning page.
- **Settings** (`#settings`) is linked from the sidebar and the Google profile menu. Users can switch reminders on/off, choose words / phrases / better questions, set a 20–300 second interval, select a floating card or bottom ticker, change the display duration, preview a sample, and pause learning pop-ups during recording. A **Turn off** action is always present on each card.
- Pop-ups are off by default and never use browser push notifications. They disappear when signing out, opening a dialog, or when paused for active recording. Reduced-motion preferences are respected.
- Authenticated `GET /api/settings` and `PUT /api/settings` persist validated settings in `users/{googleUserId}/preferences/learning` in Firestore. Settings are scoped to each signed-in account; no new secrets or API keys are needed.
- Topic bookmarks use per-user **local browser storage**, rather than being synced between devices. Compact-sidebar state remains session-local.

## Set up Firebase Firestore (cloud)

1. Open [Firebase Console](https://console.firebase.google.com/), create a project **or add Firebase to your existing Munnicato Google Cloud project**.
2. Open **Build → Firestore Database → Create database**, select **Standard edition / Native mode**, and choose a region. Review the Spark plan's no-cost quota and project eligibility; billing requirements may differ by account and service. Firestore is not unlimited.
3. In **Project settings → Service accounts → Firebase Admin SDK**, generate a private key **for the Munnicato project** (or use Google Application Default Credentials).
4. Add a **single-line JSON string** to `FIREBASE_SERVICE_ACCOUNT_JSON` in the server's local `.env`. You can alternatively set `GOOGLE_APPLICATION_CREDENTIALS` to an absolute path pointing to the downloaded JSON. Never commit or share service account credentials.
5. Set `FIREBASE_PROJECT_ID` (optional when using the JSON key, but recommended).
6. Keep `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `BASE_URL=http://localhost:3000` for Google OAuth video uploads. Register `http://localhost:3000/auth/google/callback` in Google's authorized redirect URIs.

**Important:** The Admin SDK uses privileged server credentials. Never expose these in the frontend; all Firestore access must go through the Express backend with session authentication.

## Restrict sign-in to approved Google accounts

Set `ALLOWED_GOOGLE_EMAILS=approved@gmail.com` in the backend `.env` (comma-separate additional emails). Munnicato rejects all Google logins when this list is empty and checks the email on every authenticated API request. Also configure the same accounts in **Google Auth Platform → Audience → External → Testing → Test users**. Google Workspace `Internal` mode will reject regular Gmail addresses. Never trust the OAuth test-user list as your sole access control. If an account was previously signed in, the API guard rejects it after its address is removed from the list.

## Run locally

Requires Node.js 20+, npm, Google OAuth credentials, and Firebase Firestore credentials. **No local database installation.**

```bash
git pull
npm install
# Update existing .env from .env.example, preserving your existing secrets.
# Generate SESSION_SECRET via: openssl rand -hex 32
npm run dev
```

Open **http://localhost:5173** (Vite). Express runs on **http://localhost:3000** for OAuth and API only. In development the backend root redirects to Vite, and Google OAuth returns to `FRONTEND_URL` (defaults to `http://localhost:5173`). The redirect URI registered with Google remains **http://localhost:3000/auth/google/callback**. Set `FRONTEND_URL=http://localhost:5173` in `.env` if desired. Sign-in errors are shown inside the one-page UI.

```bash
npm test
npm run check
```

To serve the built frontend from Express: `npm run build && npm start`.

## Data and lifecycle

1. Google OAuth authenticates a user and authorizes Drive file access using `drive.file`.
2. User records in browser. The server uploads video to their personal Drive.
3. Optional audio transcription and text-only AI analysis run with explicit consent.
4. The recording record, Drive file ID, metrics and feedback are written to cloud Firestore.
5. History is retrieved from Firestore after restart, and playback streams the associated Drive video via the authenticated backend.
6. Deletion removes the Drive video and Firestore document.

The previous database-free prototype used `Munnicato/history.json` in Drive. **Existing records in that file are not migrated automatically**; the Firestore version begins with an empty database unless history is migrated separately. Videos already in Drive remain untouched.

## Security and deployment limitations

- Never commit `.env`, private keys, Google tokens or `.sessions/`.
- Firebase Spark/no-cost quotas and Google Drive storage quotas apply.
- Cloud Firestore stores metadata and reports, not original video binaries.
- This simple server is intended for local or a **single durable Node.js backend**. Session files must persist across restarts. For scalable deployments, implement shared sessions, resumable Drive uploads, and a background AI job queue.
- Google OAuth consent verification may be needed before public use.
- AI feedback evaluates transcript content only; it cannot reliably score confidence, pronunciation, eye contact or body language.
- API access may incur costs and requires an OpenAI API key.
- Video uploads are memory-buffered (125 MB limit) and use request retries manually. Avoid promising unlimited videos or storage.

## Scripts

`npm run dev`: Vite + Node backend · `npm test`: tests · `npm run check`: syntax checks + UI build.

The complete user interface is **one React SPA**. Studio, Voice Recorder, Insights and Recordings use in-place animated view transitions. Each view uses a shareable URL hash (`#studio`, `#voice`, `#insights`, `#recordings`), so browser back/forward works. An unsubmitted recording must be saved or discarded before navigating away. Recordings use authenticated `/api/recordings/:id/media` streaming (the older `/video` route remains compatible). Audio-only sessions upload using the `voice` form-data field; the backend stores their MIME type and `kind: 'audio'` in Firestore. Access requires a valid approved-user session. OAuth callbacks remain backend endpoints.

## Frontend maintainability

The UI is separated into `src/views/` (Studio, Voice Recorder, Insights, Recordings), `src/components/` (header, logo, dropdowns, player/report dialog, confirmation dialog), `src/hooks/useVoiceRecorder.js` (microphone lifecycle), `src/lib/` (HTTP and formatting), and `src/config/` (practice modes). Run `npm run format` for consistent Prettier formatting and `npm run format:check` to verify style.

## Recording studio editing

The Studio now shows **Start recording** and **Stop recording** at all times (disabled until the correct stage), while **Enable camera** lives separately in the studio header. Its badge reports **Camera off / Camera ready / Recording / Review** rather than showing Ready before camera permission.

After stopping a recording, use **Retake**, **Edit video**, or **Save video to Drive**. The editor supports trim start/end, centred aspect-ratio crops (original, 1:1, 9:16, 16:9), horizontal/vertical flip, five lightweight filters, and extracting **audio only**. After applying edits, review the generated media and choose Save. Audio-only output is uploaded with the `voice` field and stored in the unified Recordings library.

Editing uses browser-native canvas, MediaRecorder and Web Audio: Chrome-compatible browsers are recommended, exports run in approximately real time, and saved edited video is commonly WebM. Original media is not uploaded or overwritten until the user explicitly saves. Cropping is centred (not a drag-to-select region); unsupported browsers display an error instead of pretending the edit succeeded. Unit tests cover crop geometry, but browser media editing, device access and Google Drive integration still require live browser testing.

## Runtime stability and navigation

The Vite config uses React's automatic JSX transform for all reusable components. The navigation regression test uses Vite SSR and ReactDOMServer to render the actual Header and Sidebar, protecting against the reported `React is not defined` runtime crash.

The application has one white/pink single-page layout with a **collapsible desktop sidebar** and a **daisyUI mobile drawer**, driven by the same shared `src/config/navigation.js` route list. It supports Studio, Voice Recorder, Coach, Insights and Recordings without loading separate webpages.

The Coach view offers a focus based on stored transcript scores/filler metrics, exercise prompts that open the existing Studio, and a flexible practice roadmap. An authenticated **Story Bank** stores personal notes under `users/{googleUserId}/storyBank/{storyId}`.

## Daily communication learning

The same SPA has two additional sidebar tabs:

- **Daily Vocabulary** (`#vocabulary`): three curated words, meanings, examples, pronunciation playback and a prompt that opens Studio.
- **Better Questions** (`#questions`): a new questioning technique each day, example wording, a writing exercise and speaking practice.

The material changes deterministically with the user's local calendar date. When signed in, completion state is saved under `users/{googleUserId}/dailyLearning/{YYYY-MM-DD}`. Practice remains accessible in preview mode when signed out, but progress is not saved. This is a curated, repeating review rotation, not generated vocabulary or an AI assessment of sentence quality.

## Enhanced recording review and audio metrics

Recording details now support **Original**, **Listen only**, **Watch muted** (video only) and **Transcript review**. New recordings transcribed using `whisper-1` request segment timestamps; if available, transcript timestamps and evidence links allow seeking in the audio player. Earlier Firestore records continue to open without segments.

- Transcript word count, words/minute and fillers remain derived from transcription text.
- Optional browser-side Web Audio decoding estimates speech/silence, pause count and duration, and relative loudness variation. These are **RMS-energy heuristics**, not validated speech/pause detection. Browser support and recording quality affect availability.
- No pitch measurement or automated posture, gesture, face orientation, emotion, eye contact or confidence recognition is claimed. Muted playback supports manual self-observation.
- The existing Insight dashboard now contains a focus recommendation and two-recording comparison. Metrics missing from older recordings remain unavailable.

The new learning, Story Bank, and optional audio-metric APIs use authenticated Express endpoints with existing allowlisted Google sessions and user-scoped Firestore documents. The database and Drive file IDs are unchanged.

## Testing

```bash
npm install
npm test
npm run check
npm run format:check
npm run build
npx playwright install chromium
npm run test:e2e
```

Playwright smoke tests cover browser startup, SPA navigation, the learning tabs, and sidebar interactions. This detects missing React JSX globals in a real Chromium browser. It does **not** exercise Google consent, a real webcam/microphone, OpenAI quota, Firestore credentials, or live uploads; perform those checks manually with your approved Google account.

### Remaining work for a complete communication-analysis specification

A production-quality validated VAD/pitch pipeline, optional pose/gesture landmark analysis with quality thresholds, word-level transcript confidence, full longitudinal training goals/attempt history, and a robust background media-analysis job system are not yet implemented. These need careful accuracy/security evaluation and real-user integration testing; missing results are displayed as unavailable rather than invented.
