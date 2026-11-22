/**
 * Validate uploaded browser recordings by their container signature, not solely
 * by the browser-supplied multipart MIME header. Some edited MediaRecorder
 * streams are sent as application/octet-stream even when their bytes are WebM.
 */
export function detectRecordingMime(file, kind) {
  const bytes = file?.buffer;
  if (!Buffer.isBuffer(bytes) || bytes.length < 12) return null;
  const webm = bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3;
  if (webm) return kind === 'audio' ? 'audio/webm' : 'video/webm';

  const mp4 = bytes.toString('ascii', 4, 8) === 'ftyp';
  if (mp4) return kind === 'audio' ? 'audio/mp4' : 'video/mp4';

  if (kind === 'audio') {
    if (bytes.toString('ascii', 0, 4) === 'OggS') return 'audio/ogg';
    if (bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WAVE')
      return 'audio/wav';
    if (
      bytes.toString('ascii', 0, 3) === 'ID3' ||
      (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0)
    )
      return 'audio/mpeg';
  }
  return null;
}

export function recordingExtension(mime) {
  return (
    {
      'video/webm': 'webm',
      'video/mp4': 'mp4',
      'audio/webm': 'webm',
      'audio/mp4': 'm4a',
      'audio/ogg': 'ogg',
      'audio/wav': 'wav',
      'audio/mpeg': 'mp3',
    }[mime] || null
  );
}
