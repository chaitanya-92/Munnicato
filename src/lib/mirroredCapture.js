/** Record the same horizontal orientation as the selfie preview, at source
 * aspect ratio. The audio track is borrowed, not owned by the canvas pipeline. */
export function createMirroredCapture(video, inputStream, frameRate = 24) {
  if (!video || video.readyState < 2 || !video.videoWidth || !video.videoHeight)
    throw new Error('Wait until the camera preview is ready, then start again.');
  const canvas = document.createElement('canvas');
  if (typeof canvas.captureStream !== 'function')
    throw new Error('Mirrored recording is not supported by this browser. Try Chrome or Edge.');
  const scale = Math.min(1, 1280 / Math.max(video.videoWidth, video.videoHeight));
  canvas.width = Math.max(2, Math.round(video.videoWidth * scale / 2) * 2);
  canvas.height = Math.max(2, Math.round(video.videoHeight * scale / 2) * 2);
  const context = canvas.getContext('2d', { alpha: false });
  if (!context) throw new Error('Unable to initialize mirrored camera recording.');
  context.setTransform(-1, 0, 0, 1, canvas.width, 0);
  const paint = () => {
    if (video.readyState >= 2) context.drawImage(video, 0, 0, canvas.width, canvas.height);
  };
  paint();
  const captured = canvas.captureStream(frameRate);
  const tracks = captured.getVideoTracks();
  if (!tracks.length) throw new Error('Unable to capture the mirrored camera.');
  const output = new MediaStream([...tracks, ...inputStream.getAudioTracks()]);
  let stopped = false;
  let handle = null;
  const useVideoFrames = typeof video.requestVideoFrameCallback === 'function' && typeof video.cancelVideoFrameCallback === 'function';
  const next = () => {
    if (stopped) return;
    paint();
    handle = useVideoFrames ? video.requestVideoFrameCallback(next) : requestAnimationFrame(next);
  };
  next();
  return {
    stream: output,
    dispose() {
      if (stopped) return;
      stopped = true;
      if (handle !== null) {
        if (useVideoFrames) video.cancelVideoFrameCallback(handle);
        else cancelAnimationFrame(handle);
      }
      tracks.forEach(track => track.stop());
    },
  };
}
