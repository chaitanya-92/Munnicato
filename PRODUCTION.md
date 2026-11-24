# Production launch checklist

Deploy this branch to a staging environment and test with two Google accounts before enabling public registration.

- Configure the production Google OAuth web client and enable Drive API in the same Cloud project. Register the exact HTTPS callback: `https://YOUR-DOMAIN/auth/google/callback`.
- Publish the external Google Auth Platform application to production, register your domain, homepage and privacy notice (`/privacy.html`), supply a real support contact, and complete any requested verification. Keep the test project separate.
- Configure `BASE_URL` and `FRONTEND_URL` to the same canonical HTTPS deployment origin; set a random `SESSION_SECRET` (32+ characters), Google client ID and secret, and Firebase Admin credentials. Never expose credentials in client variables. Leave OPENAI_API_KEY unset if optional AI is not offered.
- Set `ACCESS_MODE=public` for public Google registration only after Google publishing and integration checks. Default invite mode still checks ALLOWED_GOOGLE_EMAILS on every protected request.
- Configure Firestore rules to deny direct browser access (Admin SDK only), and enable TTL on `serverSessions.expiresAt`, `pendingUploads.expiresAt`, and `uploadLimits.expiresAt` (collection-group TTL policies).
- Ensure the site operator's real privacy contact and deletion process are in place; review the privacy notice against actual operational practices and provider terms. Do not represent the app as end-to-end encrypted or zero-access.
- Run npm test, npm run check, npm run test:e2e in CI. Real browser checks: first-time registration, returning login, cancelled consent, missing Drive permission, expired state, logout, session persistence, account switch, camera and microphone, private upload and range playback, deletion, quota failure, two-account isolation, and AI opt-in/out.
- Verify files are created in each test account's own My Drive, never in an operator account. Firestore stores app data only, not original media. A user may share their Drive folder independently.
- Review Vercel function runtime limits and upload retry behavior, and verify the new shared per-account recording upload limits (12 starts per UTC minute, 100 per UTC day). Add broader abuse protection and monitoring before unrestricted rollout. Test the actual production domain with OAuth and Drive CORS; preview URLs may require separate OAuth configuration.
