import { request } from './api.js';
import { transferState } from './uploadProgress.js';

// Keep a completed Drive receipt only in memory while the local Blob is alive.
// Retrying a failed library write must not upload another copy of the recording.
const uploadedReceipts = new WeakMap();

const MAX_TRANSCRIPTION_AUDIO = 3 * 1024 * 1024;

async function finalizeUpload(blob, receipt, transcriptionAudio) {
  let options = {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(receipt),
  };
  // Vercel's request cap applies only to this small audio sidecar, never video.
  // A required video audio sidecar is validated before starting the Drive transfer.
  if (transcriptionAudio instanceof Blob && transcriptionAudio.size > 0 && transcriptionAudio.size <= MAX_TRANSCRIPTION_AUDIO) {
    const form = new FormData();
    form.append('uploadId', receipt.uploadId);
    form.append('fileId', receipt.fileId);
    form.append('transcriptionAudio', transcriptionAudio, transcriptionAudio.type.includes('mp4') ? 'speech.m4a' : 'speech.webm');
    options = { method: 'POST', body: form };
  }
  const result = await request('/api/uploads/complete', options);
  uploadedReceipts.delete(blob);
  return result;
}

/**
 * Large files travel directly from the approved user's browser to that user's
 * Drive resumable session. OAuth access/refresh tokens never enter the browser.
 * The short-lived session URL is an upload capability: keep it in memory only.
 */
export async function uploadRecordingDirect({
  blob,
  kind,
  title,
  mode,
  prompt,
  topic = '',
  duration,
  aiConsent = false,
  manualReview = false,
  transcriptionAudio = null,
  audioAnalysis = null,
  onProgress = () => {},
  onStatus = () => {},
}) {
  if (!(blob instanceof Blob) || !blob.size) {
    throw new Error('Record audio or video before saving.');
  }
  if(!manualReview&&aiConsent!==true)throw new Error('Confirm required transcription before saving.');
  if(!manualReview&&kind==='video'&&(!(transcriptionAudio instanceof Blob)||!transcriptionAudio.size||transcriptionAudio.size>MAX_TRANSCRIPTION_AUDIO))throw new Error('The microphone audio is missing or exceeds the transcription upload limit. Download a backup or shorten the recording.');
  const finish = async receipt => {
    onStatus({stage:'feedback', loaded:blob.size,total:blob.size,percent:100});
    const result = await finalizeUpload(blob, receipt, aiConsent ? transcriptionAudio : null);
    onStatus({stage:'complete',loaded:blob.size,total:blob.size,percent:100});
    return result;
  };
  const existing = uploadedReceipts.get(blob);
  if (existing) {
    onProgress(100);
    return finish(existing);
  }
  const mime = (blob.type || (kind === 'audio' ? 'audio/webm' : 'video/webm'))
    .split(';')[0]
    .toLowerCase();
  onStatus({stage:'connecting'});
  const started = await request('/api/uploads/start', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      mime,
      size: blob.size,
      kind,
      title,
      mode,
      prompt,
      topic,
      duration,
      aiConsent: Boolean(aiConsent),
      manualReview: manualReview===true,
      audioAnalysis,
    }),
  });
  const uploaded = await new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', started.sessionUrl);
    xhr.responseType = 'json';
    xhr.timeout = 180000;
    xhr.setRequestHeader('Content-Type', mime);
    onStatus(transferState(0,blob.size));
    xhr.upload.addEventListener('progress', (event) => {
      const state=transferState(event.loaded,blob.size);
      onProgress(state.percent);
      onStatus(state);
    });
    xhr.upload.addEventListener('load',()=>onStatus({stage:'confirming',loaded:blob.size,total:blob.size,percent:100}));
    xhr.addEventListener('load', () => {
      if (xhr.status < 200 || xhr.status >= 300) {
        reject(
          new Error(
            'Google Drive upload failed (HTTP ' +
              xhr.status +
              '). Your local recording is still available; try saving again.',
          ),
        );
        return;
      }
      const data =
        typeof xhr.response === 'object' ? xhr.response : JSON.parse(xhr.responseText || '{}');
      if (!data?.id) return reject(new Error('Google Drive did not confirm the uploaded file.'));
      resolve(data);
    });
    xhr.addEventListener('error', () =>
      reject(
        new Error(
          'Unable to upload directly to Google Drive. Check the network and your browser cross-origin permissions, then retry.',
        ),
      ),
    );
    xhr.addEventListener('timeout', () =>
      reject(
        new Error('The Google Drive upload timed out. Your local recording is still available.'),
      ),
    );
    xhr.addEventListener('abort',()=>reject(new Error('Drive upload interrupted. Your local recording is still available.')));
    xhr.send(blob);
  });
  onProgress(100);
  const receipt = { uploadId: started.uploadId, fileId: uploaded.id };
  uploadedReceipts.set(blob, receipt);
  return finish(receipt);
}
