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

The initial Coach view offers a focused recommendation based on **existing** transcript scores and filler metrics, an exercise library that sends prompts to the **existing** Studio, and a flexible practice roadmap. These are introductory coaching features: the Story Bank, advanced timestamped/audio/visual analysis and longitudinal comparison described in the longer coaching specification are not yet implemented.
