/**
 * Check that a locally recorded video contains a decodable first frame before
 * it is uploaded to private Drive. No network request or remote analysis.
 * An empty/corrupt MediaRecorder blob should never become a library entry.
 */
export function verifyPlayableVideoBlob(blob, timeoutMs = 14000) {
  if (!(blob instanceof Blob) || blob.size < 512) {
    return Promise.reject(new Error('The recording contains no usable video data. Retake it.'));
  }
  if (!blob.type.startsWith('video/')) {
    return Promise.reject(new Error('The selected recording is not a video file.'));
  }
  if (typeof document === 'undefined' || !URL.createObjectURL) {
    return Promise.resolve();
  }
  return new Promise((resolve, reject) => {
    const element = document.createElement('video');
    let finished = false;
    const source = URL.createObjectURL(blob);
    let timeout;
    const finish = (error) => {
      if (finished) return;
      finished = true;
      clearTimeout(timeout);
      element.pause();
      element.removeAttribute('src');
      element.load();
      URL.revokeObjectURL(source);
      if (error) reject(error);
      else resolve();
    };
    element.muted = true;
    element.playsInline = true;
    element.preload = 'auto';
    element.onloadeddata = () => {
      if (element.videoWidth && element.videoHeight) finish(null);
      else finish(new Error('The recording contains no decodable video frame. Retake it.'));
    };
    element.onerror = () =>
      finish(
        new Error(
          'This video is not playable in your browser. Retake it or re-export it before saving.',
        ),
      );
    timeout = setTimeout(() => {
      finish(
        new Error(
          'The local video preview could not be prepared. Review the recording before uploading.',
        ),
      );
    }, timeoutMs);
    element.src = source;
    element.load();
  });
}
