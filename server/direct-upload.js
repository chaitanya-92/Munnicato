import crypto from 'node:crypto';
import multer from 'multer';
import { google } from 'googleapis';
import { database, firestoreLibrary } from './firestore.js';
import { findOrCreateFolder } from './drive-library.js';
import { detectRecordingMime, recordingExtension } from './media-validation.js';
import { MODES, metrics, safeReport, transcriptSegments, transcriptFindings } from './coach.js';
import { normalizeAudioAnalysis } from './audio.js';
import { classifyDriveUploadError, driveErrorDetails } from './drive-errors.js';
import { extractDriveResumableSessionUrl } from './drive-resumable.js';
import { limitRecordingUpload } from './upload-limits.js';

export const MAX_DIRECT_UPLOAD_BYTES = 125 * 1024 * 1024;
const ALLOWED_MIMES = new Set([
  'audio/webm',
  'audio/mp4',
  'audio/ogg',
  'audio/wav',
  'audio/mpeg',
  'video/webm',
  'video/mp4',
]);
const IDENTIFIER = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const max = (n, limit) =>
  String(n ?? '')
    .trim()
    .slice(0, limit);

export function validateDirectUpload(data) {
  const mime = max(data.mime, 100).split(';')[0].toLowerCase();
  const kind = data.kind === 'audio' ? 'audio' : data.kind === 'video' ? 'video' : null;
  const size = Number(data.size);
  if (!kind || !ALLOWED_MIMES.has(mime) || !mime.startsWith(kind + '/')) {
    throw new Error('Unsupported recording format');
  }
  if (!Number.isSafeInteger(size) || size < 12 || size > MAX_DIRECT_UPLOAD_BYTES) {
    throw new Error('Recording must be smaller than 125 MB');
  }
  if (!MODES.some((mode) => mode.id === data.mode)) throw new Error('Invalid practice mode');
  const duration = Number(data.duration);
  if (!Number.isFinite(duration) || duration < 1 || duration > 1800) {
    throw new Error('Invalid recording duration');
  }
  return {
    kind,
    mime,
    size,
    mode: data.mode,
    duration: Math.round(duration),
    title: max(data.title || 'Practice', 80) || 'Practice',
    prompt: max(data.prompt, 1000),
    topic: max(data.topic, 180),
    aiConsent: data.aiConsent === true,
    audioAnalysis: normalizeAudioAnalysis(
      typeof data.audioAnalysis === 'string'
        ? data.audioAnalysis
        : JSON.stringify(data.audioAnalysis || null),
    ),
  };
}

function pendingUploads(uid) {
  return database().collection('users').doc(uid).collection('pendingUploads');
}

function responseRecord(record) {
  return {
    id: record.id,
    kind: record.kind,
    mime: record.mime,
    mode: record.mode,
    title: record.title,
    prompt: record.prompt,
    topic: record.topic || '',
    duration: record.duration,
    createdAt: record.createdAt,
    driveUrl: 'https://drive.google.com/file/d/' + record.driveFileId + '/view',
    analysis: record.analysis,
    transcript: record.transcript,
    metrics: record.metrics,
    analysisError: record.analysisError,
    transcriptSegments: record.transcriptSegments || [],
    findings: record.findings || [],
    analysisVersion: record.analysisVersion || 2,
    audioAnalysis: record.audioAnalysis || null,
  };
}

async function analyzeAudio(record, drive, file, transcriptionAudio) {
  if (!file.aiConsent) {
    record.analysisError = 'Recording saved without AI analysis, as requested.';
    return;
  }
  if (!process.env.OPENAI_API_KEY) {
    record.analysisError = 'Recording saved; AI feedback is not configured.';
    return;
  }
  const sidecarMime = file.kind === 'video' ? detectRecordingMime(transcriptionAudio, 'audio') : null;
  if (file.kind === 'video' && !sidecarMime) {
    record.analysisError = 'Recording saved. Audio for transcription was unavailable or exceeded the upload limit.';
    return;
  }
  if (file.kind === 'audio' && file.size > 24 * 1024 * 1024) {
    record.analysisError = 'Recording saved. Audio is too large for the transcription provider.';
    return;
  }
  try {
    const mime = sidecarMime || file.mime;
    const buffer = sidecarMime
      ? transcriptionAudio.buffer
      : Buffer.from((await drive.files.get(
          { fileId: record.driveFileId, alt: 'media' },
          { responseType: 'arraybuffer', timeout: 60000, maxContentLength: 26 * 1024 * 1024 },
        )).data);
    const { default: OpenAI, toFile } = await import('openai');
    const ai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY, timeout: 90000 });
    const model = process.env.OPENAI_TRANSCRIPTION_MODEL || 'whisper-1';
    const transcription = await ai.audio.transcriptions.create({
      model,
      prompt: 'Transcribe verbatim, retaining spoken hesitation sounds, repetitions, and filler expressions when audible. Do not invent speech or correct grammar.',
      file: await toFile(buffer, 'audio.' + recordingExtension(mime), { type: mime }),
      ...(model === 'whisper-1'
        ? { response_format: 'verbose_json', timestamp_granularities: ['segment'] }
        : {}),
    });
    const text = transcription.text || '';
    record.transcript = text;
    record.transcriptSegments = transcriptSegments(transcription.segments);
    record.findings = transcriptFindings(record.transcriptSegments);
    record.metrics = metrics(text, file.duration);
    if (text.trim()) {
      const answer = await ai.chat.completions.create({
        model: process.env.OPENAI_EVALUATION_MODEL || 'gpt-4o-mini',
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'Evaluate TRANSCRIPT TEXT only; never claim to assess voice, confidence, pronunciation, emotion, or physical appearance. Subjective scores, not validated measures. Return JSON: summary, clarity, structure, grammar, vocabulary, relevance (0-100), strengths, improvements, nextExercise, corrections ({original,better,why}). Cite transcript evidence.',
          },
          {
            role: 'user',
            content:
              (file.topic ? 'Speaking topic: ' + file.topic : 'Prompt: ' + file.prompt) +
              '\nTranscript: ' +
              text.slice(0, 25000),
          },
        ],
      });
      record.analysis = safeReport(JSON.parse(answer.choices[0].message.content || '{}'));
    }
  } catch (error) {
    // Never log tokens, response body, or the session URL.
    console.error('Optional recording analysis failed:', error?.code || error?.name || 'unknown');
    record.analysisError = 'Recording saved; AI feedback is temporarily unavailable.';
  }
}

export function registerDirectUploadRoutes(app, guard, oauthClient, frontend) {
  app.post('/api/uploads/start', guard, limitRecordingUpload, async (req, res, next) => {
    let options;
    try {
      options = validateDirectUpload(req.body || {});
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
    let stage = 'create_folders';
    try {
      const id = crypto.randomUUID();
      const drive = google.drive({ version: 'v3', auth: oauthClient(req) });
      const root = await findOrCreateFolder(drive, 'Munnicato');
      const folder = await findOrCreateFolder(drive, 'Recordings', root);
      const name =
        new Date().toISOString().replace(/[:.]/g, '-') +
        '_' +
        id +
        '.' +
        recordingExtension(options.mime);
      // Google records the Origin when creating a resumable session. The
      // browser can then upload directly, avoiding the Vercel body limit.
      stage = 'start_resumable';
      const response = await oauthClient(req).request({
        url: 'https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,name,mimeType,size,parents',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json; charset=UTF-8',
          'X-Upload-Content-Type': options.mime,
          'X-Upload-Content-Length': String(options.size),
          Origin: frontend,
        },
        data: { name, mimeType: options.mime, parents: [folder] },
      });
      const sessionUrl = extractDriveResumableSessionUrl(response);
      if (!sessionUrl) {
        // Log only metadata, never the Location header: the URL itself is a
        // short-lived bearer capability that can upload to the user's Drive.
        console.error(
          '[Drive upload session] status=%s headersApi=%s locationPresent=%s',
          response.status,
          typeof response.headers?.get === 'function' ? 'Headers' : 'object',
          Boolean(
            response.headers?.get?.('location') ||
            response.headers?.location ||
            response.headers?.Location,
          ),
        );
        const unavailable = new Error(
          'Drive session endpoint did not return a valid Location header',
        );
        unavailable.code = 'DRIVE_SESSION_MISSING';
        throw unavailable;
      }
      stage = 'save_pending';
      await pendingUploads(req.session.user.id)
        .doc(id)
        .create({
          ...options,
          id,
          folder,
          name,
          startedAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 60 * 60 * 1000),
        });
      res.set('Cache-Control', 'no-store');
      res.json({ uploadId: id, sessionUrl });
    } catch (error) {
      const { httpStatus, reason } = driveErrorDetails(error);
      const issue = classifyDriveUploadError(error, stage);
      // Stage, HTTP status and recognized reason are safe; never log raw
      // OAuth errors or resumable session URLs.
      console.error(
        '[Drive upload] stage=%s http=%s reason=%s issue=%s',
        stage,
        httpStatus || 'n/a',
        reason || 'unspecified',
        issue.code,
      );
      if (stage === 'save_pending' && error?.code === 5) return next(error);
      res.status(issue.status).set('Cache-Control', 'no-store').json(issue);
    }
  });

  const audioSidecar = multer({ storage: multer.memoryStorage(), limits: { fileSize: 3 * 1024 * 1024, files: 1, fields: 2, fieldSize: 256, parts: 3 } }).single('transcriptionAudio');
  app.post('/api/uploads/complete', guard, audioSidecar, async (req, res, next) => {
    const uploadId = String(req.body?.uploadId || '');
    const fileId = String(req.body?.fileId || '');
    if (!IDENTIFIER.test(uploadId) || !/^[a-zA-Z0-9_-]{8,200}$/.test(fileId)) {
      return res.status(400).json({ error: 'Invalid uploaded recording reference' });
    }
    try {
      const uid = req.session.user.id;
      const snapshot = await pendingUploads(uid).doc(uploadId).get();
      if (!snapshot.exists) {
        const existing = await firestoreLibrary.recording(uid, uploadId);
        if (existing && existing.driveFileId === fileId) return res.json(responseRecord(existing));
        return res.status(404).json({ error: 'Upload session expired; please retry the upload.' });
      }
      const pending = snapshot.data();
      if (new Date(pending.expiresAt?.toDate?.() || pending.expiresAt).getTime() < Date.now()) {
        return res.status(410).json({ error: 'Upload session expired; please retry.' });
      }
      const drive = google.drive({ version: 'v3', auth: oauthClient(req) });
      const uploaded = (
        await drive.files.get({
          fileId,
          fields: 'id,name,mimeType,size,parents,trashed,ownedByMe',
        })
      ).data;
      if (
        uploaded.trashed ||
        uploaded.ownedByMe !== true ||
        uploaded.name !== pending.name ||
        uploaded.mimeType !== pending.mime ||
        !uploaded.parents?.includes(pending.folder) ||
        Number(uploaded.size) !== pending.size
      ) {
        return res
          .status(403)
          .json({ error: 'Uploaded Drive file does not match the authorized recording.' });
      }
      const record = {
        id: uploadId,
        userId: uid,
        title: pending.title,
        mode: pending.mode,
        prompt: pending.prompt,
        topic: pending.topic || '',
        duration: pending.duration,
        kind: pending.kind,
        mime: pending.mime,
        driveFileId: fileId,
        createdAt: new Date().toISOString(),
        transcript: null,
        transcriptSegments: [],
        findings: [],
        analysisVersion: 2,
        audioAnalysis: pending.audioAnalysis,
        analysis: null,
        metrics: null,
        analysisError: null,
      };
      await analyzeAudio(record, drive, pending, req.file);
      try {
        await firestoreLibrary.add(uid, record);
      } catch (error) {
        if (error.code !== 6 && error.code !== 'already-exists') throw error;
        const existing = await firestoreLibrary.recording(uid, uploadId);
        if (existing && existing.driveFileId === fileId) {
          await pendingUploads(uid).doc(uploadId).delete();
          return res.json(responseRecord(existing));
        }
        throw error;
      }
      await pendingUploads(uid).doc(uploadId).delete();
      res.status(201).json(responseRecord(record));
    } catch (error) {
      next(error);
    }
  });
}
