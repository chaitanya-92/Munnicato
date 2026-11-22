# Munnicato 🎙️

**Record. Reflect. Improve.** A single-page, pink-and-white communication training studio using React, daisyUI and a small Express backend. It stores original recordings in each user's own Google Drive and optionally produces AI transcript-based feedback.

## Features

- Single-page responsive recording studio with eight speaking modes and five daily prompts
- Webcam/microphone device selection, configurable timer, retake and in-browser review
- Google OAuth 2.0 with limited `drive.file` permission
- Automatic upload to a private **Munnicato / Recordings** folder in the signed-in user's Google Drive
- Personal recordings library, private playback proxy, deletion from Drive and app records
- AI speech-to-text and actionable feedback (requires OpenAI API key)
- Transcript, word count, words per minute, filler counts, example corrections
- Daily practice tracker, streaks and history-based feedback chart
- DaisyUI 5 components, Tailwind CSS 4, responsive pink/white design

## Run locally

Prerequisites: Node.js 20+, npm, Google Cloud project. PostgreSQL is not required. Recording metadata and feedback are stored in a history.json file in your Google Drive; original videos are stored separately in Munnicato/Recordings. Local session files are kept in .sessions/.

```bash
npm install
cp .env.example .env
# Fill in variables; never commit .env
npm run dev
```

Open **http://localhost:5173**. The frontend proxies `/api` and `/auth` to Express at `http://localhost:3000`.

To run as a single backend-hosted application:

```bash
npm run build
npm start
# open http://localhost:3000
```

## Configure Google OAuth

1. In Google Cloud Console, create/select a project, enable the **Google Drive API**, and configure the OAuth consent screen.
2. Create **OAuth Client ID → Web application**. Add authorized redirect URI `http://localhost:3000/auth/google/callback`. For production use `https://YOUR_DOMAIN/auth/google/callback`.
3. Configure `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `BASE_URL` in `.env`.
4. Add test users while the consent screen is in Testing mode. Production may require Google OAuth verification.
5. Use a strong random `SESSION_SECRET`. No DATABASE_URL is required. Login sessions are stored in local `.sessions/` and recordings/analysis in your own Google Drive.
6. For AI transcription and text-only feedback, set `OPENAI_API_KEY` and optional model names. If it isn't configured, uploads still work but feedback is clearly shown as unavailable.

## Production deployment

Build with `npm run build` and start with `npm start` on a Node.js hosting provider supporting **long-lived Express processes**, up to 125 MB multipart uploads, and a persistent writable session directory (e.g. Render or Railway with a persistent disk). Configure HTTPS, `NODE_ENV=production`, `BASE_URL`, environment variables and the corresponding Google redirect URI. Deploying to Vercel's static frontend alone will **not** run the Express backend. OAuth credentials and billing must be provided by the operator.

For publicly accessible use, plan OAuth app verification, privacy policy, retention policy, abuse controls, quota monitoring, and stronger upload infrastructure. Uploads currently go through the backend to avoid exposing OAuth tokens to frontend JavaScript; they are never deliberately written to persistent server disk. Production-scale workloads should use resumable uploads and a background analysis queue.

## Privacy, limitations and honesty

- Google Drive has **finite user quotas**. Munnicato does not promise unlimited storage.
- Video files live in a folder owned by the connected Google account; Munnicato stores metadata/transcripts/feedback in a `Munnicato/history.json` file in the same Google Drive.
- Audio used for transcription is sent to the configured AI provider; original video is not sent for LLM analysis. User must consent before using AI-enabled recording.
- AI feedback evaluates **transcript content only**. It does not measure true confidence, eye contact, accent, pronunciation or facial emotion.
- Numeric scores are **subjective coaching estimates**, not standardised measurements.
- Videos are initially held in browser and server memory while uploading. If upload fails, the recording remains available in the browser until you retake or reload.
- Browser recording requires HTTPS (or localhost) and camera/microphone permission. Safari codec support may vary.
- Recordings and analysis persist in Drive without a database. Login sessions are stored locally in `.sessions/`; production requires a secure secret and durable session storage. Concurrent writes from multiple server replicas are not supported by the simple JSON index.

## Scripts

`npm run dev` — dev frontend + backend  
`npm run build` — production UI bundle  
`npm test` — unit tests for feedback helpers  
`npm run check` — backend syntax and Vite build  

## Scope

The entire **user-facing product is one page**. Sign-in returns to the same page; video details and AI feedback appear in a modal. The OAuth callback and API endpoints are backend handlers, not additional pages.
## Database-free storage notes

The Drive-based storage adapter saves a history index as `Munnicato/history.json` (video metadata, text transcript, AI feedback) and video files under `Munnicato/Recordings`. These files consume your Google Drive quota. There is no PostgreSQL requirement. The local `.sessions/` folder keeps login cookies alive across development server restarts; keep it out of Git. For multi-instance hosting or heavy concurrent usage, replace JSON indexing and local sessions with a managed database/session service such as Firebase Firestore.
