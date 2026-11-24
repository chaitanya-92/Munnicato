import { google } from 'googleapis';
import { firestoreLibrary } from '../firestore.js';
import { validateRecordingMetadata } from '../recording-metadata.js';
import { serializeRecording as out } from '../recording-response.js';

export function registerRecordingLibraryRoutes(app, guard, client) {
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
      res
        .set('Cache-Control', 'private,no-store')
        .json((await firestoreLibrary.recordings(req.session.user.id)).map(out));
    } catch (e) {
      next(e);
    }
  });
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
}
