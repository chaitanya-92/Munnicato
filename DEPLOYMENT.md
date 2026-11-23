# Private Vercel deployment for Munnicato

This project is designed as an **invite-only** Google Drive speaking practice app.
The production UI shows an access gate until an approved Google session is verified.
All recording, learning, and upload endpoints are checked by the Express server;
the frontend gate alone is **not** an access-control boundary.

## Vercel project

- Production domain: `https://munnicato.vercel.app`
- Production branch: `main`
- Vite frontend, Express serverless handler at `api/index.js`
- Cloud Firestore for per-user data **and encrypted shared login sessions**
- Recording binaries in the signed-in user's Google Drive, not the Vercel filesystem

### Required Vercel environment variables (Production)

Set these in **Vercel → Munnicato → Settings → Environment Variables**.
Use *Sensitive/Encrypted* values for secrets, do not paste them in chats or GitHub.

| Variable | Meaning |
| --- | --- |
| `BASE_URL` | `https://munnicato.vercel.app` |
| `FRONTEND_URL` | `https://munnicato.vercel.app` |
| `SESSION_SECRET` | New unique secret with at least 32 characters. Generate with `openssl rand -hex 32` |
| `GOOGLE_CLIENT_ID` | Google OAuth **Web application** client ID |
| `GOOGLE_CLIENT_SECRET` | Rotated OAuth client secret; don't reuse an exposed secret |
| `ALLOWED_GOOGLE_EMAILS` | Comma-separated exact approved email addresses; empty list denies all |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Full Firebase Admin service-account JSON as a private environment value |
| `FIREBASE_PROJECT_ID` | Same project ID as the Firebase Admin JSON service-account |

Optional: `OPENAI_API_KEY`, `OPENAI_TRANSCRIPTION_MODEL`, `OPENAI_EVALUATION_MODEL`.
If the OpenAI key is absent, users can still record but cannot receive AI feedback.
Leave `GOOGLE_APPLICATION_CREDENTIALS` unset in Vercel; that local absolute path
won't exist in a serverless instance. Never add `PORT`, `SESSION_DIR`, or `NODE_ENV`
to fix deployment; Vercel sets runtime defaults.

**Important:** In Firebase project settings → Service Accounts, generate or rotate a
server credential, and paste its JSON only into Vercel's secret value field.
If any secret previously appeared in a screenshot, rotate it.

### Google OAuth settings

In [Google Cloud Console](https://console.cloud.google.com/apis/credentials), open
the OAuth 2.0 **Web application** client and add:

- Authorized JavaScript origin: `https://munnicato.vercel.app`
- Authorized redirect URI: `https://munnicato.vercel.app/auth/google/callback`

Keep localhost entries for local development if using the same client. On the
OAuth consent screen, use **External → Testing** and explicitly add only your
approved Google accounts as Test users. The app's separate
`ALLOWED_GOOGLE_EMAILS` environment variable is the real server-side access
check. Changing this allowlist on Vercel requires a redeploy; revoked accounts
will then be rejected even if they have an old cookie.

Google OAuth tokens are stored encrypted in Firestore documents at
`serverSessions/{sha256(sessionId)}`. Enable Firestore TTL on `expiresAt`
to clean up expired session documents automatically.

### Google Drive authorization and one-time API activation

Munnicato uses two independent requirements. **Users do not enable a Google
Cloud API for each upload.** The project owner enables Drive once in the Google
Cloud project that owns `GOOGLE_CLIENT_ID`:

1. Open [Google Drive API in Google Cloud Console](https://console.cloud.google.com/apis/library/drive.googleapis.com).
2. Switch to the Google Cloud project of the **OAuth Web Application client**
   configured in Vercel (this can differ from the Firebase project).
3. Click **Enable** once. If the page shows **Manage**, the API is already enabled.
4. Under Google Auth Platform → Data Access, ensure the app requests
   `https://www.googleapis.com/auth/drive.file` and the OAuth consent screen is
   properly configured. Add invited accounts as OAuth Test users while in Testing.
5. The app also requires each user's email in `ALLOWED_GOOGLE_EMAILS`, so an
   unapproved user cannot access the workspace or Drive upload endpoints.

Each invited user approves the Drive file permission on Google's normal OAuth
consent screen. If a token is revoked, Munnicato offers **Reconnect Google
Drive** in a new browser tab to preserve their unsaved recording. Managed Google
Workspace accounts can also be restricted by their organization's admin.

The app checks `GET /api/drive/readiness` before recording, and returns safe,
actionable errors on `POST /api/uploads/start`. When troubleshooting, inspect
Vercel runtime logs for `[Drive upload] stage=... http=... reason=... issue=...`.
Do not log raw Google responses, access tokens, resumable URLs or credentials.

### Important upload behavior

Vercel Functions cannot receive 125-MB multipart recordings directly. Production
Studio and Voice Recorder therefore:

1. Ask the authenticated backend to initiate a resumable upload session with
   Google Drive.
2. Upload directly from the browser to Google Drive (no refresh token exposed).
3. Ask the backend to verify the uploaded file's name, MIME, size, folder, and
   ownership before writing the user-scoped Firestore recording document.

The upload session URL is short-lived and is never persisted to local storage.
In development the original Express multipart upload path remains available.

For direct uploads in production, **voice-only** recordings can be transcribed
when the user opts in, the OpenAI key is configured, and file size is within
provider limits. Video recordings are saved normally; transcript analysis of
videos is not yet implemented in the direct upload path. Do not promise AI video
feedback until a separate upload/audio-processing pipeline is added.

### Before sharing the URL

1. Add every required production variable, then trigger a fresh Vercel deployment.
2. Confirm `/api/health` returns success and `/api/status` reports the app
   configuration without leaking credentials.
3. Sign in using an approved Google account and refresh the browser.
4. Test Daily Vocabulary, Coach, Recordings, Studio and Voice Recorder.
5. Test a recording larger than 4.5 MB, preview, and deletion.
6. Test an unapproved Google account: it must not access protected endpoints.
7. Revoke an email in the allowlist, redeploy, then verify old sessions are
   denied immediately.

**Privacy guarantee:** This is app-level authentication, not Vercel
Deployment Protection for production. The public URL shows a login gate,
but the private workspace and data require approved Google accounts. If the
whole website, including the login gate, must be invisible to unauthorized
visitors, configure Vercel Deployment Protection separately (plan-dependent),
with access for intended visitors.

### Local development

Use `npm run dev`, visit `http://localhost:5173`, and continue using your
local `.env`. Local files must remain outside git.
