import { google } from 'googleapis';
import multer from 'multer';
import { limitRecordingUpload } from '../upload-limits.js';
import { requireTranscription, transcribeAudio, evaluateStoredTranscript, sendTranscriptionError, transcriptionError, MAX_SPEECH_BYTES } from '../transcription.js';
import { firestoreLibrary } from '../firestore.js';
import { validateRecordingMetadata } from '../recording-metadata.js';
import { serializeRecording as out } from '../recording-response.js';

export function registerRecordingLibraryRoutes(app, guard, client) {
  const sidecar=multer({storage:multer.memoryStorage(),limits:{fileSize:3*1024*1024,files:1,fields:1,fieldSize:32,parts:2}}).single('transcriptionAudio');
  app.post('/api/recordings/:id/transcribe',guard,limitRecordingUpload,sidecar,async(req,res,next)=>{
    try{
      const uid=req.session.user.id;
      const record=await firestoreLibrary.recording(uid,req.params.id);
      if(!record)return res.status(404).json({error:'Recording not found.'});
      if(record.manualReview)return res.status(409).json({error:'This call is saved for manual review only.'});
      if(record.transcript?.trim())return res.json(out(record));
      requireTranscription(req.body?.consent===true||req.body?.consent==='true');
      console.info('Transcript recovery started:',record.kind||'legacy');
      let speech=req.file;
      if(!speech){
        if(record.kind!=='audio'&&!record.mime?.startsWith('audio/'))throw transcriptionError('TRANSCRIPTION_AUDIO_REQUIRED','Prepare the video audio before requesting transcription.');
        const drive=google.drive({version:'v3',auth:client(req)});
        const info=(await drive.files.get({fileId:record.driveFileId,fields:'size,ownedByMe,trashed'})).data;
        if(info.trashed||info.ownedByMe!==true)return res.status(403).json({error:'The original Drive file is unavailable.'});
        if(!Number.isFinite(Number(info.size))||Number(info.size)>MAX_SPEECH_BYTES)throw transcriptionError('TRANSCRIPTION_AUDIO_TOO_LARGE','This recording exceeds the transcription size limit.');
        speech={buffer:Buffer.from((await drive.files.get({fileId:record.driveFileId,alt:'media'},{responseType:'arraybuffer',timeout:35000,maxContentLength:MAX_SPEECH_BYTES+1024})).data),mimetype:record.mime};
      }
      const fields=await transcribeAudio(speech,record.duration);
      const updated=await firestoreLibrary.update(uid,record.id,{...fields,analysis:null,analysisStatus:'pending',analysisError:'Transcript saved. Generate coaching feedback from this transcript.'});
      if(!updated)return res.status(404).json({error:'Recording was removed.'});
      console.info('Transcript recovery persisted');
      res.json(out(updated));
    }catch(error){if(error.publicTranscriptionError)return sendTranscriptionError(res,error);next(error);}
  });
  app.post('/api/recordings/:id/analyze',guard,limitRecordingUpload,async(req,res,next)=>{
    try{
      const uid=req.session.user.id;
      const record=await firestoreLibrary.recording(uid,req.params.id);
      if(!record)return res.status(404).json({error:'Recording not found.'});
      if(record.manualReview)return res.status(409).json({error:'This call is saved for manual review only.'});
      if(record.analysis&&record.transcript?.trim())return res.json(out(record));
      requireTranscription(req.body?.consent===true);
      if(!record.transcript?.trim())throw transcriptionError('TRANSCRIPTION_REQUIRED','Generate the transcript first.');
      const feedback=await evaluateStoredTranscript(record);
      const updated=await firestoreLibrary.update(uid,record.id,feedback);
      if(!updated)return res.status(404).json({error:'Recording was removed.'});
      res.json(out(updated));
    }catch(error){if(error.publicTranscriptionError)return sendTranscriptionError(res,error);next(error);}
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
