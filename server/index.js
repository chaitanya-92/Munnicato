import 'dotenv/config';
import express from 'express';
import session from 'express-session';
import sessionFileStore from 'session-file-store';
import multer from 'multer';
import { google } from 'googleapis';
import { Readable } from 'node:stream';
import crypto from 'node:crypto';
import { ACCESS_MODE, DRIVE_SCOPE, safeDestination, emailAllowed, newOAuthAttempt, validOAuthAttempt, hasDriveScope } from './auth-policy.js';
import { existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { MODES, metrics, safeReport, transcriptSegments, transcriptFindings } from './coach.js';
import { findOrCreateFolder } from './drive-library.js';
import { firestoreLibrary, firebaseConfigured } from './firestore.js';
import { normalizeAudioAnalysis } from './audio.js';
import { detectRecordingMime, recordingExtension } from './media-validation.js';
import { classifyFirestoreError } from './firestore-errors.js';
import { FirestoreSessionStore } from './session-store.js';
import { registerDirectUploadRoutes } from './direct-upload.js';
import { limitRecordingUpload } from './upload-limits.js';
import { classifyDriveUploadError, driveErrorDetails } from './drive-errors.js';
import { serializeRecording as out } from './recording-response.js';
import { registerRecordingLibraryRoutes } from './routes/recording-library.js';
import { registerSettingsRoutes } from './routes/settings.js';
import { registerDailyPracticeRoutes } from './routes/daily-practice.js';
import { registerDailyLearningRoutes } from './routes/daily-learning.js';
import { registerQuestionAcademyRoutes } from './routes/question-academy.js';
import { registerStoryRoutes } from './routes/stories.js';
import { registerAdminRoutes } from './routes/admin.js';
import { registerDictionaryRoutes } from './dictionary.js';
import { isAdmin, accountAccess } from './admin-policy.js';
import { getAccount, observeAccount } from './account-directory.js';

const onVercel = Boolean(process.env.VERCEL);
const canonicalUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
const defaultBase = onVercel && canonicalUrl ? 'https://' + canonicalUrl : 'http://localhost:3000';
const app = express(),
  port = +(process.env.PORT || 3000),
  base = (process.env.BASE_URL || defaultBase).replace(/\/$/, '');
const prod = process.env.NODE_ENV === 'production' || onVercel;
const frontend = (
  process.env.FRONTEND_URL || (onVercel || prod ? base : 'http://localhost:5173')
).replace(/\/$/, '');
const home = (code, destination) => frontend + '/?' +
  new URLSearchParams({ auth_error: code }).toString() + '#' + safeDestination(destination);
if (prod && (new URL(base).protocol !== 'https:' || new URL(frontend).protocol !== 'https:'))
  throw Error('Production OAuth requires HTTPS BASE_URL and FRONTEND_URL');
if (prod && (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32))
  throw Error('Production needs a 32+ character SESSION_SECRET');
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '128kb' }));
app.use((req, res, next) => {
  // Refuse cross-site session-authenticated writes, even if a browser
  // misconfigures sameSite or sends a credentialed cross-origin request.
  if (prod && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const origin = req.get('Origin');
    if ((origin && origin !== frontend) || req.get('Sec-Fetch-Site') === 'cross-site') {
      return res.status(403).json({ error: 'Cross-origin request rejected' });
    }
  }
  next();
});
app.use(['/api', '/auth'], (req, res, next) => {
  res.set('Cache-Control', 'private, no-store');
  next();
});
const sessionSecret = process.env.SESSION_SECRET || 'local-dev-secret-change-me-before-deployment';
const sessionDir = resolve(process.env.SESSION_DIR || '.sessions');
if (!onVercel) mkdirSync(sessionDir, { recursive: true, mode: 0o700 });
const FileStore = sessionFileStore(session);
app.use(
  session({
    name: 'munnicato.sid',
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    store: onVercel
      ? new FirestoreSessionStore(sessionSecret)
      : new FileStore({ path: sessionDir, secret: sessionSecret, ttl: 604800, retries: 1 }),
    cookie: { httpOnly: true, sameSite: 'lax', secure: prod, maxAge: 604800000 },
  }),
);
const approvedEmails = new Set(
  (process.env.ALLOWED_GOOGLE_EMAILS || '')
    .split(',')
    .map((x) => x.trim().toLowerCase())
    .filter(Boolean),
);
const approved = (email) => emailAllowed(email, ACCESS_MODE, approvedEmails);
const configured = () => !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
const oauth = () =>
  new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    base + '/auth/google/callback',
  );
const client = (req) => {
  const c = oauth();
  c.setCredentials(req.session.tokens);
  c.on('tokens', (x) => {
    req.session.tokens = { ...req.session.tokens, ...x };
    req.session.save(() => {});
  });
  return c;
};
const guard = async (req,res,next) => {
  if(!req.session.user||!req.session.tokens)return res.status(401).json({error:'Connect Google Drive first'});
  if(!approved(req.session.user.email))return res.status(403).json({error:'This Google account is not approved for Munnicato'});
  if(!firebaseConfigured())return res.status(503).json({error:'Set up Firebase Firestore credentials in the backend .env first'});
  try{
    const denied=accountAccess(await getAccount(req.session.user.id),req.session.authenticatedAt);
    if(denied)return res.status(403).json({code:denied,error:denied==='ACCOUNT_SUSPENDED'?'This account is suspended. Contact Munnicato support.':'Your session expired. Sign in again.'});
    next();
  }catch(error){next(error);}
};
app.post('/api/activity',guard,async(req,res,next)=>{
  try{
    const result=await observeAccount(req.session.user,{authenticatedAt:req.session.authenticatedAt});
    if(result.denied)return res.status(403).json({code:result.denied,error:'Account access changed. Sign in again.'});
    res.json({ok:true});
  }catch(error){next(error);}
});
app.get('/api/drive/readiness', guard, async (req, res) => {
  try {
    // This read-only probe checks the *user's OAuth Drive grant and the
    // project-level Drive API*, before recording a large media file.
    const drive = google.drive({ version: 'v3', auth: client(req) });
    await drive.files.list({ pageSize: 1, fields: 'nextPageToken,files(id)' });
    res.set('Cache-Control', 'no-store').json({ ready: true });
  } catch (error) {
    const problem = classifyDriveUploadError(error, 'readiness');
    const info = driveErrorDetails(error);
    console.error(
      '[Drive readiness] http=%s reason=%s issue=%s',
      info.httpStatus || 'n/a',
      info.reason || 'unspecified',
      problem.code,
    );
    res.status(problem.status).set('Cache-Control', 'no-store').json(problem);
  }
});

app.get('/api/status',async(req,res,next)=>{
  let valid=!!(req.session.user&&req.session.tokens&&approved(req.session.user.email));
  let accessError=null;
  try{
    if(valid&&firebaseConfigured()){
      const result=await observeAccount(req.session.user,{authenticatedAt:req.session.authenticatedAt});
      if(result.denied){valid=false;accessError=result.denied;}
    }
    res.set('Cache-Control','private,no-store').json({
      connected:valid,user:valid?req.session.user:null,admin:valid&&isAdmin(req.session.user),
      accessError,oauthConfigured:configured(),accessMode:ACCESS_MODE,aiConfigured:!!process.env.OPENAI_API_KEY,
      persistent:firebaseConfigured(),storage:'firestore',modes:MODES
    });
  }catch(error){next(error);}
});
app.get('/auth/google', (req, res) => {
  const destination = safeDestination(req.query.next);
  if (!configured()) return res.redirect(home('oauth_unconfigured', destination));
  if (ACCESS_MODE !== 'public' && !approvedEmails.size)
    return res.redirect(home('no_approved_emails', destination));
  const attempt = newOAuthAttempt(destination);
  req.session.oauthAttempt = attempt;
  req.session.save((err) => {
    if (err) return res.redirect(home('session_error', destination));
    res.redirect(oauth().generateAuthUrl({
      access_type: 'offline',
      prompt: 'consent select_account',
      scope: ['openid', 'email', 'profile', DRIVE_SCOPE],
      state: attempt.state,
      code_challenge: attempt.challenge,
      code_challenge_method: 'S256',
    }));
  });
});
app.get('/auth/google/callback', async (req, res) => {
  const attempt = req.session.oauthAttempt;
  const destination = safeDestination(attempt?.destination);
  if (!validOAuthAttempt(attempt, req.query.state))
    return res.redirect(home('invalid_state', destination));
  delete req.session.oauthAttempt;
  try {
    await new Promise((resolve, reject) => req.session.save(err => err ? reject(err) : resolve()));
    if (req.query.error) return res.redirect(home('google_denied', destination));
    if (typeof req.query.code !== 'string' || !req.query.code)
      return res.redirect(home('login_failed', destination));
    const c = oauth();
    const { tokens } = await c.getToken({ code: req.query.code, codeVerifier: attempt.verifier });
    if (!tokens.access_token || !tokens.refresh_token)
      return res.redirect(home('drive_permission', destination));
    c.setCredentials(tokens);
    const scope = tokens.scope || (await c.getTokenInfo(tokens.access_token)).scopes.join(' ');
    if (!hasDriveScope(scope)) return res.redirect(home('drive_permission', destination));
    const info = (await google.oauth2({ version: 'v2', auth: c }).userinfo.get()).data;
    if (!info.id || info.verified_email !== true || !approved(info.email))
      return res.redirect(home('not_approved', destination));
    const authenticatedAt=Date.now();
    const user={id:String(info.id),name:info.given_name||info.name||'Speaker',email:info.email,picture:info.picture,verifiedEmail:true};
    if(!firebaseConfigured())return res.redirect(home('session_error',destination));
    const observation=await observeAccount(user,{login:true,authenticatedAt});
    if(observation.denied)return res.redirect(home('account_suspended',destination));
    req.session.regenerate((err) => {
      if (err) return res.redirect(home('session_error', destination));
      req.session.tokens = tokens;
      req.session.user=user;
      req.session.authenticatedAt=authenticatedAt;
      req.session.save((saveErr) => res.redirect(saveErr ? home('session_error', destination) : frontend + '/#' + destination));
    });
  } catch (error) {
    console.error('Google login failed:', error?.code || error?.name || 'unknown');
    res.redirect(home('login_failed', destination));
  }
});
app.post('/api/logout', (req, res) =>
  req.session.destroy((err) => {
    if (err) return res.status(503).json({ error: 'Unable to end your session. Please retry.' });
    res.clearCookie('munnicato.sid', { httpOnly: true, sameSite: 'lax', secure: prod, path: '/' });
    res.json({ ok: true });
  }),
);
registerAdminRoutes(app, guard, frontend);
registerDictionaryRoutes(app, guard);
registerSettingsRoutes(app, guard);
registerDailyLearningRoutes(app, guard);
registerDailyPracticeRoutes(app, guard);
registerQuestionAcademyRoutes(app, guard);
registerStoryRoutes(app, guard);

registerRecordingLibraryRoutes(app, guard, client);
if (onVercel) registerDirectUploadRoutes(app, guard, client, frontend);
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 125 * 1024 * 1024, files: 2 },
});
app.post(
  '/api/recordings',
  guard,
  limitRecordingUpload,
  upload.fields([
    { name: 'video', maxCount: 1 },
    { name: 'audio', maxCount: 1 },
    { name: 'voice', maxCount: 1 },
  ]),
  async (req, res, next) => {
    let drive, fileId;
    let uploadStage = 'validate';
    try {
      const video = req.files?.video?.[0];
      const voice = req.files?.voice?.[0];
      const audio = voice || req.files?.audio?.[0];
      const media = voice || video;
      const kind = voice ? 'audio' : 'video';
      if (video && voice) return res.status(400).json({ error: 'Choose one recording type' });
      const validatedMime = detectRecordingMime(media, kind);
      if (!validatedMime)
        return res
          .status(400)
          .json({ error: 'Invalid or unsupported recording file. Please record again.' });
      const mode = String(req.body.mode || 'free');
      if (!MODES.some((m) => m.id === mode)) return res.status(400).json({ error: 'Invalid mode' });
      const title = String(req.body.title || 'Practice').slice(0, 80),
        prompt = String(req.body.prompt || '').slice(0, 1000),
        topic = String(req.body.topic || '')
          .trim()
          .slice(0, 180),
        duration = Math.max(1, Math.min(1800, Number(req.body.duration) || 300)),
        id = crypto.randomUUID();
      uploadStage = 'drive_folder';
      drive = google.drive({ version: 'v3', auth: client(req) });
      const root = await findOrCreateFolder(drive, 'Munnicato');
      const sub = await findOrCreateFolder(drive, 'Recordings', root);
      uploadStage = 'drive_upload';
      fileId = (
        await drive.files.create(
          {
            requestBody: {
              name:
                new Date().toISOString().replace(/[:.]/g, '-') +
                '_' +
                id +
                '.' +
                recordingExtension(validatedMime),
              parents: [sub],
            },
            media: { mimeType: validatedMime, body: Readable.from(media.buffer) },
            fields: 'id',
          },
          { timeout: 180000 },
        )
      ).data.id;
      const r = {
        id,
        userId: req.session.user.id,
        title,
        mode,
        prompt,
        topic,
        duration,
        kind,
        mime: validatedMime,
        driveFileId: fileId,
        createdAt: new Date().toISOString(),
        transcript: null,
        transcriptSegments: [],
        findings: [],
        analysisVersion: 2,
        audioAnalysis: normalizeAudioAnalysis(req.body.audioAnalysis),
        analysis: null,
        metrics: null,
        analysisError: null,
      };
      if (process.env.OPENAI_API_KEY && audio && req.body.aiConsent === 'true') {
        try {
          const { default: OpenAI, toFile } = await import('openai');
          const ai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY, timeout: 90000 });
          const ext = audio.mimetype.includes('mp4') ? 'm4a' : 'webm';
          const model = process.env.OPENAI_TRANSCRIPTION_MODEL || 'whisper-1';
          const transcription = await ai.audio.transcriptions.create({
            model,
            prompt: 'Transcribe verbatim, retaining audible hesitation sounds, repetitions and filler expressions. Do not invent speech or correct grammar.',
            file: await toFile(audio.buffer, 'audio.' + ext, { type: audio.mimetype }),
            ...(model === 'whisper-1'
              ? {
                  response_format: 'verbose_json',
                  timestamp_granularities: ['segment'],
                }
              : {}),
          });
          const text = transcription.text || '';
          r.transcript = text;
          r.transcriptSegments = transcriptSegments(transcription.segments);
          r.findings = transcriptFindings(r.transcriptSegments);
          r.metrics = metrics(text, duration);
          if (text.trim()) {
            const response = await ai.chat.completions.create({
              model: process.env.OPENAI_EVALUATION_MODEL || 'gpt-4o-mini',
              response_format: { type: 'json_object' },
              messages: [
                {
                  role: 'system',
                  content:
                    'You are a thoughtful communication coach. Evaluate TEXT only, never claim to assess voice, pronunciation, confidence, emotions, posture or face. Subjective scores, not validated measures. Return JSON: summary, clarity, structure, grammar, vocabulary, relevance (0-100), strengths (array), improvements (array), nextExercise, corrections (array {original,better,why}). Use only transcript evidence.',
                },
                {
                  role: 'user',
                  content:
                    (topic ? 'Speaking topic: ' + topic : 'Prompt: ' + prompt) +
                    '\nTranscript: ' +
                    text.slice(0, 25000),
                },
              ],
            });
            r.analysis = safeReport(JSON.parse(response.choices[0].message.content || '{}'));
          }
        } catch (e) {
          console.error('AI:', e.message);
          r.analysisError = 'Recording saved; AI feedback unavailable.';
        }
      } else
        r.analysisError =
          req.body.aiConsent === 'true'
            ? 'Recording saved; AI feedback not configured or audio unavailable.'
            : 'Recording saved without AI analysis, as requested.';
      uploadStage = 'firestore';
      await firestoreLibrary.add(req.session.user.id, r);
      res.status(201).json(out(r));
    } catch (e) {
      // Never send OAuth tokens, Google SDK payloads or service account details to browsers.
      console.error('Recording save failed at', uploadStage, {
        status: e?.response?.status || e?.code || null,
        message: e?.message || 'Unknown error',
      });
      if (drive && fileId) await drive.files.delete({ fileId }).catch(() => {});
      const descriptions = {
        validate: 'Could not validate the recording. Please record or export it again.',
        drive_folder:
          'Could not access the Munnicato folder in Google Drive. Reconnect your Google account and retry.',
        drive_upload:
          'Google Drive rejected the recording upload. Check your Drive access and available storage, then retry.',
        firestore:
          'The video reached Drive, but its library entry could not be saved to Firestore. Check Firestore permissions and service credentials.',
      };
      return res.status(uploadStage === 'validate' ? 400 : 502).json({
        error: descriptions[uploadStage],
        code: 'RECORDING_SAVE_FAILED',
        stage: uploadStage,
      });
    }
  },
);
app.get('/api/health', (req, res) =>
  res.json({ ok: true, persistent: firebaseConfigured(), storage: 'firestore' }),
);
const dist = resolve('dist');
if (existsSync(dist)) {
  app.use(
    express.static(dist, {
      setHeaders(res, path) {
        if (/[/\\]assets[/\\][^/\\]+-[\w-]{8,}\.(js|css|woff2?|png|svg|webp|jpg|avif)$/.test(path))
          res.setHeader('Cache-Control', 'public,max-age=31536000,immutable');
      },
    }),
  );
  app.get('*', (req, res, next) =>
    req.path.startsWith('/api/') || req.path.startsWith('/auth/')
      ? next()
      : res.sendFile(resolve(dist, 'index.html')),
  );
} else {
  // In development Vite serves the single-page UI on 5173, not Express on 3000.
  app.get('/', (req, res) => res.redirect(frontend + '/'));
}

app.use((err, req, res, next) => {
  const firestore = classifyFirestoreError(err);
  if (firestore) {
    // Log the stable category, not service-account contents or SDK payloads.
    console.error('[Firestore]', firestore.code, 'Check Firebase project/database setup.');
    if (res.headersSent) return next(err);
    return res.status(firestore.status).json({
      error: firestore.error,
      code: firestore.code,
    });
  }
  console.error(err.message);
  if (res.headersSent) return next(err);
  res
    .status(err instanceof multer.MulterError ? 413 : 500)
    .json({ error: 'Operation failed; retry or check server configuration.' });
});
if (!onVercel) app.listen(port, () => console.log('Munnicato running on ' + base));
export default app;
