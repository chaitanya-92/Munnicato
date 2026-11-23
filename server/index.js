import 'dotenv/config';
import express from 'express';
import session from 'express-session';
import sessionFileStore from 'session-file-store';
import multer from 'multer';
import { google } from 'googleapis';
import OpenAI, { toFile } from 'openai';
import { Readable } from 'node:stream';
import crypto from 'node:crypto';
import { existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { MODES, metrics, safeReport, transcriptSegments, transcriptFindings } from './coach.js';
import { findOrCreateFolder } from './drive-library.js';
import {
  firestoreLibrary,
  firestoreLearning,
  firestoreQuestionAcademy,
  firestoreStories,
  firestorePreferences,
  firebaseConfigured,
} from './firestore.js';
import { normalizeAudioAnalysis } from './audio.js';
import { detectRecordingMime, recordingExtension } from './media-validation.js';
import { classifyFirestoreError } from './firestore-errors.js';
import { FirestoreSessionStore } from './session-store.js';
import { registerDirectUploadRoutes } from './direct-upload.js';
import { classifyDriveUploadError, driveErrorDetails } from './drive-errors.js';
import { gradeVerifiedQuestion } from './question-grading.js';
import { BUILTIN_QUESTIONS } from '../src/config/questionAcademy.js';
import { validateRecordingMetadata } from './recording-metadata.js';
import {
  validateLearningSettings,
  normalizeLearningSettings,
} from '../src/config/learningNudges.js';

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
const home = (code) => frontend + '/?' + new URLSearchParams({ auth_error: code }).toString();
if (prod && (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32))
  throw Error('Production needs a 32+ character SESSION_SECRET');
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '128kb' }));
app.use((req, res, next) => {
  // Refuse cross-site session-authenticated writes, even if a browser
  // misconfigures sameSite or sends a credentialed cross-origin request.
  if (onVercel && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const origin = req.get('Origin');
    if (origin && origin !== frontend) {
      return res.status(403).json({ error: 'Cross-origin request rejected' });
    }
  }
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
const approved = (email) =>
  typeof email === 'string' && approvedEmails.has(email.trim().toLowerCase());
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
const guard = (req, res, next) =>
  !req.session.user || !req.session.tokens
    ? res.status(401).json({ error: 'Connect Google Drive first' })
    : !approved(req.session.user.email)
      ? res.status(403).json({ error: 'This Google account is not approved for Munnicato' })
      : !firebaseConfigured()
        ? res
            .status(503)
            .json({ error: 'Set up Firebase Firestore credentials in the backend .env first' })
        : next();
const out = (r) => ({
  id: r.id,
  title: r.title,
  kind: r.kind || (r.mime?.startsWith('audio/') ? 'audio' : 'video'),
  mode: r.mode,
  prompt: r.prompt,
  topic: r.topic || '',
  notes: r.notes || '',
  updatedAt: r.updatedAt || null,
  duration: r.duration,
  createdAt: r.created_at || r.createdAt,
  mime: r.mime,
  driveUrl: 'https://drive.google.com/file/d/' + (r.drive_file_id || r.driveFileId) + '/view',
  analysis: r.analysis,
  transcript: r.transcript,
  metrics: r.metrics,
  analysisError: r.analysis_error || r.analysisError,
  transcriptSegments: r.transcriptSegments || [],
  findings: r.findings || [],
  analysisVersion: r.analysisVersion || 1,
  audioAnalysis: r.audioAnalysis || null,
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

app.get('/api/status', (req, res) => {
  const valid = !!(req.session.user && req.session.tokens && approved(req.session.user.email));
  res.set('Cache-Control', 'no-store');
  res.json({
    connected: valid,
    user: valid ? req.session.user : null,
    oauthConfigured: configured(),
    aiConfigured: !!process.env.OPENAI_API_KEY,
    persistent: firebaseConfigured(),
    storage: 'firestore',
    modes: MODES,
  });
});
app.get('/auth/google', (req, res) => {
  if (!configured()) return res.redirect(home('oauth_unconfigured'));
  if (!approvedEmails.size) return res.redirect(home('no_approved_emails'));
  req.session.oauthState = crypto.randomBytes(24).toString('hex');
  req.session.save((err) => {
    if (err) return res.redirect(home('session_error'));
    res.redirect(
      oauth().generateAuthUrl({
        access_type: 'offline',
        prompt: 'consent',
        scope: ['openid', 'email', 'profile', 'https://www.googleapis.com/auth/drive.file'],
        state: req.session.oauthState,
      }),
    );
  });
});
app.get('/auth/google/callback', async (req, res) => {
  if (req.query.error) return res.redirect(home('google_denied'));
  const expected = req.session.oauthState;
  delete req.session.oauthState;
  if (!expected || typeof req.query.state !== 'string' || req.query.state !== expected)
    return res.redirect(home('invalid_state'));
  try {
    const c = oauth();
    const { tokens } = await c.getToken(String(req.query.code || ''));
    c.setCredentials(tokens);
    const info = (await google.oauth2({ version: 'v2', auth: c }).userinfo.get()).data;
    if (info.verified_email !== true || !approved(info.email))
      return res.redirect(home('not_approved'));
    req.session.regenerate((err) => {
      if (err) return res.redirect(home('session_error'));
      req.session.tokens = tokens;
      req.session.user = {
        id: String(info.id),
        name: info.given_name || info.name || 'Speaker',
        email: info.email,
        picture: info.picture,
      };
      req.session.save((saveErr) => res.redirect(saveErr ? home('session_error') : frontend + '/'));
    });
  } catch (e) {
    console.error('Google login failed:', e?.message || e);
    res.redirect(home('login_failed'));
  }
});
app.post('/api/logout', (req, res) =>
  req.session.destroy(() => {
    res.clearCookie('munnicato.sid');
    res.json({ ok: true });
  }),
);
app.get('/api/settings', guard, async (req, res, next) => {
  try {
    res
      .set('Cache-Control', 'no-store')
      .json(normalizeLearningSettings(await firestorePreferences.getLearning(req.session.user.id)));
  } catch (error) {
    next(error);
  }
});
app.put('/api/settings', guard, async (req, res, next) => {
  let clean;
  try {
    clean = validateLearningSettings(req.body);
  } catch (error) {
    return res.status(400).json({ error: error.message, code: 'INVALID_LEARNING_SETTINGS' });
  }
  try {
    await firestorePreferences.saveLearning(req.session.user.id, clean);
    res.set('Cache-Control', 'no-store').json(clean);
  } catch (error) {
    next(error);
  }
});
const validDate = (date) =>
  typeof date === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(date) &&
  !Number.isNaN(new Date(date + 'T12:00:00Z').getTime()) &&
  new Date(date + 'T12:00:00Z').toISOString().startsWith(date);

app.get('/api/daily-learning/:date', guard, async (req, res, next) => {
  if (!validDate(req.params.date)) return res.status(400).json({ error: 'Invalid practice date' });
  try {
    res.json(await firestoreLearning.get(req.session.user.id, req.params.date));
  } catch (error) {
    next(error);
  }
});
app.put('/api/daily-learning/:date', guard, async (req, res, next) => {
  if (!validDate(req.params.date)) return res.status(400).json({ error: 'Invalid practice date' });
  const words = req.body?.practicedWords;
  if (
    !Array.isArray(words) ||
    words.length > 10 ||
    words.some((word) => typeof word !== 'string' || word.length > 40) ||
    typeof req.body?.questionPracticed !== 'boolean'
  ) {
    return res.status(400).json({ error: 'Invalid daily practice status' });
  }
  try {
    const clean = {
      practicedWords: [...new Set(words.map((word) => word.trim().toLowerCase()))],
      questionPracticed: req.body.questionPracticed,
    };
    await firestoreLearning.save(req.session.user.id, req.params.date, clean);
    res.json({ date: req.params.date, ...clean });
  } catch (error) {
    next(error);
  }
});

// Question Academy: source-of-truth is the existing daily skills + these
// account-scoped imports and submissions. Auth, size and ownership enforced.
// Reuse the existing dailyLearning document for account-wide stable selection.
// A transaction preserves the first selection for an entire calendar day.
app.post('/api/daily-learning/:date/academy-queue', guard, async (req, res, next) => {
  if (!validDate(req.params.date)) return res.status(400).json({ error: 'Invalid practice date.' });
  const ids = req.body?.questionIds;
  if (
    !Array.isArray(ids) ||
    ids.length < 1 ||
    ids.length > 6 ||
    ids.some((id) => typeof id !== 'string' || !/^[a-z0-9][a-z0-9_-]{2,79}$/i.test(id)) ||
    new Set(ids).size !== ids.length
  )
    return res.status(400).json({ error: 'Provide one to six unique question IDs.' });
  try {
    const questionIds = await firestoreLearning.pinAcademyQueue(
      req.session.user.id,
      req.params.date,
      ids,
    );
    res.set('Cache-Control', 'no-store').json({ date: req.params.date, questionIds });
  } catch (error) {
    next(error);
  }
});
const academyId = (value) => typeof value === 'string' && /^[a-z0-9][a-z0-9_-]{2,79}$/i.test(value);
const academyString = (value, max = 400) =>
  String(value ?? '')
    .trim()
    .slice(0, max);
const academyTypes = new Set(['communication', 'multiple-choice', 'fill-blank', 'expression']);
const academyDifficulty = new Set(['Foundation', 'Intermediate', 'Advanced']);
function cleanAcademyImport(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input))
    throw new Error('Question must be an object.');
  const text = academyString(input.text, 650);
  const title = academyString(input.title, 110) || text.slice(0, 90);
  if (text.length < 9) throw new Error('Question text must contain at least nine characters.');
  const type = academyTypes.has(input.type) ? input.type : 'communication';
  const source = academyString(input.source, 90) || 'Manual import';
  const options = Array.isArray(input.options)
    ? [
        ...new Set(
          input.options
            .slice(0, 6)
            .map((choice) => academyString(choice, 180))
            .filter(Boolean),
        ),
      ]
    : [];
  if (type === 'multiple-choice' && options.length < 2)
    throw new Error('Multiple-choice questions require at least two options.');
  const topic = academyString(input.topic, 95) || 'Imported questions';
  const category = academyString(input.category, 65) || 'Communication';
  const difficulty = academyDifficulty.has(input.difficulty) ? input.difficulty : 'Foundation';
  // Content-based IDs prevent duplicate imports even when the file name or
  // source label changes. User-supplied answer metadata is retained but never
  // treated as an official answer key without explicit verification metadata.
  const normalized = [type, text.toLowerCase().replace(/\s+/g, ' ')].join('|');
  const id = 'import-' + crypto.createHash('sha256').update(normalized).digest('hex').slice(0, 32);
  const sourceType =
    input.sourceType === 'ai'
      ? 'ai'
      : input.sourceType === 'grammar-book'
        ? 'grammar-book'
        : 'import';
  const answerKey =
    typeof input.answerKey === 'string' ? academyString(input.answerKey, 180) || null : null;
  const verificationSource = academyString(input.verificationSource, 150) || null;
  const keyVerified = Boolean(answerKey && input.keyVerified === true && verificationSource);
  const collections = ['Question Library'];
  if (sourceType === 'grammar-book') collections.push('Grammar Book');
  if (sourceType === 'ai') collections.push('AI-Generated Questions');
  return {
    id,
    title,
    text,
    type,
    topic,
    category,
    difficulty,
    source,
    sourceType,
    options,
    date: null,
    answerKey,
    keyVerified,
    verificationSource: keyVerified ? verificationSource : null,
    explanation: academyString(input.explanation, 1200) || null,
    relatedMaterial: academyString(input.relatedMaterial, 200) || null,
    collections,
  };
}
app.get('/api/question-academy', guard, async (req, res, next) => {
  try {
    res
      .set('Cache-Control', 'no-store')
      .json(await firestoreQuestionAcademy.list(req.session.user.id));
  } catch (error) {
    next(error);
  }
});
app.patch('/api/question-academy/:id', guard, async (req, res, next) => {
  if (!academyId(req.params.id)) return res.status(400).json({ error: 'Invalid question ID.' });
  const { bookmarked, draft } = req.body || {};
  if (bookmarked !== undefined && typeof bookmarked !== 'boolean')
    return res.status(400).json({ error: 'Bookmark must be boolean.' });
  if (draft !== undefined && (typeof draft !== 'string' || draft.length > 2500))
    return res.status(400).json({ error: 'Draft exceeds 2,500 characters.' });
  if (bookmarked === undefined && draft === undefined)
    return res.status(400).json({ error: 'No supported question preference.' });
  try {
    const changes = {};
    if (bookmarked !== undefined) changes.bookmarked = bookmarked;
    if (draft !== undefined) changes.draft = draft;
    res
      .set('Cache-Control', 'no-store')
      .json(
        await firestoreQuestionAcademy.savePreference(req.session.user.id, req.params.id, changes),
      );
  } catch (error) {
    next(error);
  }
});
app.post('/api/question-academy/:id/attempts', guard, async (req, res, next) => {
  if (!academyId(req.params.id)) return res.status(400).json({ error: 'Invalid question ID.' });
  const response = req.body?.response;
  if (typeof response !== 'string' || !response.trim() || response.length > 2500)
    return res.status(400).json({ error: 'Provide a response of at most 2,500 characters.' });
  try {
    const question =
      BUILTIN_QUESTIONS.find((item) => item.id === req.params.id) ||
      (await firestoreQuestionAcademy.question(req.session.user.id, req.params.id));
    if (!question) return res.status(404).json({ error: 'Question not found in your library.' });
    const result = gradeVerifiedQuestion(question, response);
    res
      .status(201)
      .set('Cache-Control', 'no-store')
      .json(
        await firestoreQuestionAcademy.addAttempt(
          req.session.user.id,
          req.params.id,
          response.trim(),
          result,
        ),
      );
  } catch (error) {
    next(error);
  }
});
app.get('/api/question-academy/:id/attempts', guard, async (req, res, next) => {
  if (!academyId(req.params.id)) return res.status(400).json({ error: 'Invalid question ID.' });
  try {
    res
      .set('Cache-Control', 'no-store')
      .json(await firestoreQuestionAcademy.attempts(req.session.user.id, req.params.id));
  } catch (error) {
    next(error);
  }
});
app.post('/api/question-academy/import', guard, async (req, res, next) => {
  const rows = req.body?.questions;
  if (!Array.isArray(rows) || rows.length < 1 || rows.length > 35)
    return res.status(400).json({ error: 'Import between one and 35 questions at a time.' });
  let clean;
  try {
    clean = [
      ...new Map(
        rows.map((question) => {
          const parsed = cleanAcademyImport(question);
          return [parsed.id, parsed];
        }),
      ).values(),
    ];
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
  try {
    res
      .status(201)
      .set('Cache-Control', 'no-store')
      .json(await firestoreQuestionAcademy.import(req.session.user.id, clean));
  } catch (error) {
    next(error);
  }
});

const storyId = (value) => typeof value === 'string' && /^[0-9a-f-]{36}$/i.test(value);
const cleanStory = (body = {}) => ({
  title: String(body.title || '')
    .trim()
    .slice(0, 100),
  who: String(body.who || '').slice(0, 500),
  what: String(body.what || '').slice(0, 2000),
  where: String(body.where || '').slice(0, 500),
  when: String(body.when || '').slice(0, 300),
  meaning: String(body.meaning || '').slice(0, 2000),
  tags: Array.isArray(body.tags)
    ? body.tags
        .filter((tag) => typeof tag === 'string')
        .slice(0, 8)
        .map((tag) => tag.slice(0, 35))
    : [],
});
app.get('/api/stories', guard, async (req, res, next) => {
  try {
    res.json(await firestoreStories.list(req.session.user.id));
  } catch (error) {
    next(error);
  }
});
app.put('/api/stories/:id', guard, async (req, res, next) => {
  if (!storyId(req.params.id)) return res.status(400).json({ error: 'Invalid story ID' });
  const data = cleanStory(req.body);
  if (!data.title) return res.status(400).json({ error: 'Story title required' });
  try {
    await firestoreStories.save(req.session.user.id, req.params.id, data);
    res.json({ id: req.params.id, ...data });
  } catch (error) {
    next(error);
  }
});
app.delete('/api/stories/:id', guard, async (req, res, next) => {
  if (!storyId(req.params.id)) return res.status(400).json({ error: 'Invalid story ID' });
  try {
    await firestoreStories.remove(req.session.user.id, req.params.id);
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

app.get('/api/recordings/:id', guard, async (req, res, next) => {
  try {
    const recording = await firestoreLibrary.recording(req.session.user.id, req.params.id);
    if (!recording) return res.status(404).json({ error: 'Recording not found.' });
    res.set('Cache-Control', 'no-store').json(out(recording));
  } catch (error) {
    next(error);
  }
});

app.patch('/api/recordings/:id', guard, async (req, res, next) => {
  let changes;
  try {
    changes = validateRecordingMetadata(req.body);
  } catch (error) {
    return res.status(400).json({ error: error.message, code: 'INVALID_RECORDING_METADATA' });
  }
  try {
    const updated = await firestoreLibrary.update(req.session.user.id, req.params.id, changes);
    if (!updated) return res.status(404).json({ error: 'Recording not found.' });
    res.set('Cache-Control', 'no-store').json(out(updated));
  } catch (error) {
    next(error);
  }
});

app.get('/api/recordings', guard, async (req, res, next) => {
  try {
    res.json((await firestoreLibrary.recordings(req.session.user.id)).map(out));
  } catch (e) {
    next(e);
  }
});
if (onVercel) registerDirectUploadRoutes(app, guard, client, frontend);
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 125 * 1024 * 1024, files: 2 },
});
app.post(
  '/api/recordings',
  guard,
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
          const ai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY, timeout: 90000 });
          const ext = audio.mimetype.includes('mp4') ? 'm4a' : 'webm';
          const model = process.env.OPENAI_TRANSCRIPTION_MODEL || 'whisper-1';
          const transcription = await ai.audio.transcriptions.create({
            model,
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
app.get(
  ['/api/recordings/:id/video', '/api/recordings/:id/media'],
  guard,
  async (req, res, next) => {
    try {
      const r = await firestoreLibrary.recording(req.session.user.id, req.params.id);
      if (!r) return res.sendStatus(404);
      const drive = google.drive({ version: 'v3', auth: client(req) });
      // Media clients seek with Range. Proxy the exact upstream range bytes
      // and headers; do not transform a 206 response into a JSON download.
      const range = req.headers.range;
      if (range && (typeof range !== 'string' || !/^bytes=\d*-\d*$/.test(range))) {
        return res.status(416).set('Cache-Control', 'no-store').end();
      }
      const response = await drive.files.get(
        { fileId: r.driveFileId, alt: 'media' },
        {
          responseType: 'stream',
          headers: range ? { Range: range } : {},
        },
      );
      const upstream = response.data;
      if (!upstream || typeof upstream.pipe !== 'function') {
        return res.status(502).json({ error: 'Media stream is unavailable.' });
      }
      res.status(response.status === 206 ? 206 : 200);
      res.set('Content-Type', r.mime || 'video/webm');
      res.set('Content-Disposition', 'inline');
      res.set('X-Content-Type-Options', 'nosniff');
      res.set('Cache-Control', 'private,no-store');
      for (const key of ['content-length', 'content-range', 'accept-ranges']) {
        const value = response.headers?.[key] || response.headers?.get?.(key);
        if (value) res.set(key, String(value));
      }
      // A closed media player must not keep downloading from private Drive.
      // A stream failure after headers have been sent cannot become JSON.
      const cleanup = () => upstream.destroy?.();
      req.once('aborted', cleanup);
      res.once('close', cleanup);
      upstream.once('error', (error) => {
        console.error('Private media stream failed:', error?.code || 'STREAM_ERROR');
        if (res.headersSent) res.destroy(error);
        else next(error);
      });
      upstream.pipe(res);
    } catch (e) {
      next(e);
    }
  },
);
app.delete('/api/recordings/:id', guard, async (req, res, next) => {
  try {
    const r = await firestoreLibrary.recording(req.session.user.id, req.params.id);
    if (!r) return res.sendStatus(404);
    const drive = google.drive({ version: 'v3', auth: client(req) });
    try {
      await drive.files.delete({ fileId: r.driveFileId });
    } catch (e) {
      if (e.code !== 404) throw e;
    }
    await firestoreLibrary.remove(req.session.user.id, r.id);
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});
app.get('/api/health', (req, res) =>
  res.json({ ok: true, persistent: firebaseConfigured(), storage: 'firestore' }),
);
const dist = resolve('dist');
if (existsSync(dist)) {
  app.use(express.static(dist));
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
