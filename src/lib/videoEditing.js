/**
 * Render an edited media file locally using the browser's native media APIs.
 * Rendering happens at playback speed. No media is uploaded by this function.
 * Chrome/Edge with canvas.captureStream, MediaRecorder and Web Audio are supported.
 */
const VIDEO_MIMES = ['video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'];
const AUDIO_MIMES = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'];

export const FILTERS = [
  { id: 'none', label: 'Original', css: 'none' },
  { id: 'grayscale', label: 'Black & white', css: 'grayscale(1)' },
  { id: 'sepia', label: 'Warm sepia', css: 'sepia(.85)' },
  { id: 'contrast', label: 'High contrast', css: 'contrast(1.22) saturate(1.15)' },
  { id: 'bright', label: 'Brighter', css: 'brightness(1.15) saturate(1.08)' },
];

export const CROP_RATIOS = [
  { id: 'original', label: 'Original frame', ratio: null },
  { id: 'square', label: 'Square · 1:1', ratio: 1 },
  { id: 'portrait', label: 'Portrait · 9:16', ratio: 9 / 16 },
  { id: 'wide', label: 'Landscape · 16:9', ratio: 16 / 9 },
  { id: 'free', label: 'Free crop · drag anywhere', ratio: null },
];

export const chooseMime = (options) => options.find((mime) => MediaRecorder.isTypeSupported(mime));

export function cropRect(width, height, ratio) {
  if (!ratio) return { x: 0, y: 0, width, height };
  const sourceRatio = width / height;
  if (sourceRatio > ratio) {
    const cropWidth = height * ratio;
    return { x: (width - cropWidth) / 2, y: 0, width: cropWidth, height };
  }
  const cropHeight = width / ratio;
  return { x: 0, y: (height - cropHeight) / 2, width, height: cropHeight };
}

/**
 * Convert a user-selected normalized crop to source pixels. Keep the selection
 * inside the frame and ensure a nonempty result even for malformed UI input.
 */
export function normalizedCropRect(width, height, selection) {
  if (!selection) return cropRect(width, height, null);
  const finite = (v, fallback) => (Number.isFinite(Number(v)) ? Number(v) : fallback);
  const x = Math.max(0, Math.min(0.99, finite(selection.x, 0)));
  const y = Math.max(0, Math.min(0.99, finite(selection.y, 0)));
  const w = Math.max(0.01, Math.min(1 - x, finite(selection.width, 1)));
  const h = Math.max(0.01, Math.min(1 - y, finite(selection.height, 1)));
  return { x: x * width, y: y * height, width: w * width, height: h * height };
}

/**
 * Free-crop coordinates are selected on the *displayed* (possibly flipped)
 * preview. Mirror the rectangle back into source coordinates for export.
 */
export function sourceSelection(selection, flipX = false, flipY = false) {
  if (!selection) return null;
  return {
    ...selection,
    x: flipX ? 1 - selection.x - selection.width : selection.x,
    y: flipY ? 1 - selection.y - selection.height : selection.y,
  };
}

function waitFor(element, event, onError) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(fail, 10000);
    function done() {
      cleanup();
      resolve();
    }
    function fail() {
      cleanup();
      reject(new Error(onError));
    }
    function cleanup() {
      clearTimeout(timeout);
      element.removeEventListener(event, done);
      element.removeEventListener('error', fail);
    }
    element.addEventListener(event, done, { once: true });
    element.addEventListener('error', fail, { once: true });
  });
}

function recordChunks(recorder) {
  const parts = [];
  const completed = new Promise((resolve, reject) => {
    recorder.ondataavailable = (event) => {
      if (event.data.size) parts.push(event.data);
    };
    recorder.onerror = () => reject(new Error('Could not export this recording.'));
    recorder.onstop = () => {
      const blob = new Blob(parts, { type: recorder.mimeType });
      blob.size ? resolve(blob) : reject(new Error('The exported recording was empty.'));
    };
  });
  return completed;
}

/**
 * @returns {Promise<{blob: Blob, audioBlob: Blob|null, kind: 'video'|'audio', duration: number}>}
 */
export async function exportEditedMedia(input, options, onProgress = () => {}) {
  if (!input?.size) throw new Error('Record a video before opening the editor.');
  if (!window.MediaRecorder || (!options.audioOnly && !HTMLCanvasElement.prototype.captureStream) || !window.AudioContext) {
    throw new Error('This browser does not support local editing. Try the latest Chrome.');
  }
  const videoMime = chooseMime(VIDEO_MIMES);
  const audioMime = chooseMime(AUDIO_MIMES);
  const audioOnly = options.audioOnly === true;
  if ((!audioOnly && !videoMime) || !audioMime) {
    throw new Error('Your browser does not support the required recording format.');
  }

  const sourceUrl = URL.createObjectURL(input);
  const video = document.createElement('video');
  video.src = sourceUrl;
  video.preload = 'auto';
  video.playsInline = true;
  video.muted = false;

  let context;
  let canvasStream;
  let frameId;
  let watchdog;
  let recorder;
  let audioRecorder;

  try {
    await waitFor(video, 'loadedmetadata', 'Unable to read the original video.');
    // Chrome sometimes reports Infinity for WebM recordings without duration metadata.
    // The actual recorded length is passed from the Studio as a fallback.
    const total =
      Number.isFinite(video.duration) && video.duration > 0
        ? video.duration
        : Number(options.duration);
    if (!Number.isFinite(total) || total <= 0)
      throw new Error('The original video has no valid duration.');

    const start = Math.max(0, Math.min(total - 0.15, Number(options.start) || 0));
    const end = Math.min(total, Number(options.end) || total);
    if (end - start < 0.15) throw new Error('Choose at least 0.15 seconds to export.');

    if (Math.abs(video.currentTime - start) > 0.01) {
      const seeked = waitFor(video, 'seeked', 'Could not seek to the selected start time.');
      video.currentTime = start;
      await seeked;
    }

    context = new AudioContext();
    const sourceNode = context.createMediaElementSource(video);
    const destination = context.createMediaStreamDestination();
    sourceNode.connect(destination);
    await context.resume();

    let outputStream;
    let draw;
    if (audioOnly) {
      outputStream = destination.stream;
    } else {
      const originalRatio =
        options.crop === 'original' ? null : CROP_RATIOS.find((r) => r.id === options.crop)?.ratio;
      const crop =
        options.crop === 'free'
          ? normalizedCropRect(
              video.videoWidth,
              video.videoHeight,
              sourceSelection(options.cropSelection, options.flipX, options.flipY),
            )
          : cropRect(video.videoWidth, video.videoHeight, originalRatio);
      if (!crop.width || !crop.height) throw new Error('The video dimensions are invalid.');
      const canvas = document.createElement('canvas');
      const shrink = Math.min(1, 1280 / crop.width, 720 / crop.height);
      canvas.width = Math.max(2, Math.round(crop.width * shrink));
      canvas.height = Math.max(2, Math.round(crop.height * shrink));
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) throw new Error('Could not initialise the video editor.');

      const selectedFilter = FILTERS.find((f) => f.id === options.filter);
      draw = () => {
        ctx.save();
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.filter = selectedFilter?.css || 'none';
        ctx.translate(options.flipX ? canvas.width : 0, options.flipY ? canvas.height : 0);
        ctx.scale(options.flipX ? -1 : 1, options.flipY ? -1 : 1);
        ctx.drawImage(
          video,
          crop.x,
          crop.y,
          crop.width,
          crop.height,
          0,
          0,
          canvas.width,
          canvas.height,
        );
        ctx.restore();
        frameId = requestAnimationFrame(draw);
      };
      canvasStream = canvas.captureStream(30);
      outputStream = new MediaStream([
        ...canvasStream.getVideoTracks(),
        ...destination.stream.getAudioTracks(),
      ]);
    }

    recorder = new MediaRecorder(outputStream, {
      mimeType: audioOnly ? audioMime : videoMime,
      ...(audioOnly ? {audioBitsPerSecond:48000} : { videoBitsPerSecond: 1700000 }),
    });
    const exported = recordChunks(recorder);

    if (!audioOnly) {
      audioRecorder = new MediaRecorder(destination.stream, { mimeType: audioMime, audioBitsPerSecond: 48000 });
    }
    const exportedAudio = audioRecorder ? recordChunks(audioRecorder) : null;

    let stopping = false;
    const stop = () => {
      if (stopping) return;
      stopping = true;
      video.pause();
      if (recorder.state !== 'inactive') recorder.stop();
      if (audioRecorder?.state !== 'inactive') audioRecorder.stop();
    };

    recorder.start(250);
    audioRecorder?.start(250);
    if (draw) draw();

    const startTime = performance.now();
    watchdog = setInterval(() => {
      const current = Number.isFinite(video.currentTime) ? video.currentTime : start;
      onProgress(Math.min(100, Math.round(((current - start) / (end - start)) * 100)));
      if (
        current >= end - 0.045 ||
        video.ended ||
        performance.now() - startTime > (end - start + 5) * 1000
      )
        stop();
    }, 40);
    video.addEventListener('ended', stop, { once: true });

    try {
      await video.play();
    } catch {
      stop();
      throw new Error('Playback was blocked. Click Export again.');
    }

    const blob = await exported;
    const audioBlob = exportedAudio ? await exportedAudio : null;
    onProgress(100);
    return { blob, audioBlob, kind: audioOnly ? 'audio' : 'video', duration: end - start };
  } finally {
    clearInterval(watchdog);
    cancelAnimationFrame(frameId);
    if (recorder?.state === 'recording') recorder.stop();
    if (audioRecorder?.state === 'recording') audioRecorder.stop();
    canvasStream?.getTracks().forEach((track) => track.stop());
    video.pause();
    video.removeAttribute('src');
    video.load();
    await context?.close().catch(() => {});
    URL.revokeObjectURL(sourceUrl);
  }
}
