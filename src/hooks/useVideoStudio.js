import {audioConstraints,captureOptions,normalizeAudioProfile} from '../lib/vocalCapture.js';
import { preferredRecorderMime } from '../lib/mediaTracks.js';
import { useEffect, useRef, useState } from 'react';
import { PRACTICE_MODES } from '../config/practice.js';
import {
  VIDEO_CAPTURE_MIMES,
  AUDIO_CAPTURE_MIMES,
  VIDEO_BITS_PER_SECOND,
  DEFAULT_PRACTICE_SECONDS,
  RECORDER_CHUNK_MS,
  TIMER_TICK_MS,
} from '../config/mediaCapture.js';
import { request } from '../lib/api.js';
import { uploadViaServer } from '../lib/uploadProgress.js';
import useBlobUrl from './useBlobUrl.js';
import { createElapsedStore } from '../lib/elapsedStore.js';
import { createMirroredCapture } from '../lib/mirroredCapture.js';

export default function useVideoStudio({
  status,
  view,
  speakingTopic,
  setError,
  setMessage,
  onSaved,
  onNavigate,
}) {
  const [audioProfile,setAudioProfileState]=useState('speech');
  const [aiConsent, setAiConsent] = useState(false);
  const [uploadStatus,setUploadStatus] = useState(null);
  const [mode, setMode] = useState('free'),
    [topic, setTopic] = useState(''),
    [duration, setDuration] = useState(DEFAULT_PRACTICE_SECONDS),
    [phase, setPhase] = useState('idle'),
    [stream, setStream] = useState(null),
    [seconds, setSeconds] = useState(0),
    [videoBlob, setVideoBlob] = useState(null),
    [exportKind, setExportKind] = useState('video'),
    [editing, setEditing] = useState(false),
    [audioBlob, setAudioBlob] = useState(null);
  const [saving, setSaving] = useState(false),
    [uploadFailure, setUploadFailure] = useState(null),
    [cameras, setCameras] = useState([]),
    [mics, setMics] = useState([]),
    [cameraId, setCameraId] = useState(''),
    [micId, setMicId] = useState(''),
    [cameraBusy, setCameraBusy] = useState(false);
  const [timer] = useState(createElapsedStore);
  const cameraGeneration = useRef(0);
  const recordingActive = useRef(false);
  const saveLock = useRef(false);
  const captureGeneration = useRef(0);
  const mirroredCapture = useRef(null);
  const player = useRef(),
    media = useRef(),
    videoRec = useRef(),
    audioRec = useRef(),
    videoParts = useRef([]),
    audioParts = useRef([]),
    interval = useRef(),
    startAt = useRef(0);

  const videoUrl = useBlobUrl(videoBlob);
  const audioUrl = useBlobUrl(exportKind === 'audio' ? audioBlob : null);
  useEffect(
    () => () => {
      cameraGeneration.current += 1;
      captureGeneration.current += 1;
      clearInterval(interval.current);
      mirroredCapture.current?.dispose();
      media.current?.getTracks().forEach((track) => track.stop());
    },
    [],
  );
  const modes = status?.modes || PRACTICE_MODES,
    chosen = modes.find((m) => m.id === mode) || modes[0];
  const release = () => {
    cameraGeneration.current += 1;
    captureGeneration.current += 1;
    mirroredCapture.current?.dispose();
    mirroredCapture.current = null;
    media.current?.getTracks().forEach((t) => t.stop());
    media.current = null;
    setStream(null);
    setCameraBusy(false);
    setPhase('idle');
  };
  const setAudioProfile=id=>{if(id===audioProfile)return;if(recordingActive.current||cameraBusy||saving||['review','processing'].includes(phase))return;release();setAudioProfileState(normalizeAudioProfile(id));};
  const openCamera = async () => {
    if (cameraBusy || recordingActive.current || saving || ['review', 'processing'].includes(phase))
      return;
    const generation = ++cameraGeneration.current;
    setCameraBusy(true);
    setError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Camera access requires HTTPS or localhost and a supported browser.');
      setCameraBusy(false);
      return;
    }
    try {
      const nextStream = await navigator.mediaDevices.getUserMedia({
        video: cameraId
          ? { deviceId: { ideal: cameraId } }
          : { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
        audio: audioConstraints(audioProfile,micId),
      });
      if (generation !== cameraGeneration.current) {
        nextStream.getTracks().forEach((track) => track.stop());
        return;
      }
      media.current?.getTracks().forEach((track) => track.stop());
      media.current = nextStream;
      setStream(nextStream);
      setPhase('ready');
      for (const track of nextStream.getTracks()) {
        track.addEventListener(
          'ended',
          () => {
            if (media.current === nextStream && !recordingActive.current) release();
          },
          { once: true },
        );
      }
      const devices = await navigator.mediaDevices.enumerateDevices();
      if (generation !== cameraGeneration.current) return;
      setCameras(devices.filter((device) => device.kind === 'videoinput'));
      setMics(devices.filter((device) => device.kind === 'audioinput'));
    } catch (cause) {
      if (generation === cameraGeneration.current) {
        setError('Could not enable your camera and microphone: ' + cause.message);
        if (!media.current?.active) {
          setStream(null);
          setPhase('idle');
        }
      }
    } finally {
      if (generation === cameraGeneration.current) setCameraBusy(false);
    }
  };
  useEffect(() => {
    if (player.current && stream) {
      player.current.srcObject = stream;
      player.current.play().catch(() => {});
    }
  }, [stream, phase, view]);
  const finish = () => {
    if (!recordingActive.current) return;
    recordingActive.current = false;
    clearInterval(interval.current);
    const finalElapsed = Math.min(duration, Math.max(1, Math.round((Date.now() - startAt.current) / 1000)));
    timer.set(finalElapsed);
    setSeconds(finalElapsed);
    setPhase('processing');
    if (videoRec.current?.state === 'recording') videoRec.current.stop();
    if (audioRec.current?.state === 'recording') audioRec.current.stop();
  };

  const start = () => {
    if (!media.current?.active || phase !== 'ready' || recordingActive.current || cameraBusy)
      return;
    const generation = ++captureGeneration.current;
    try {
      if (!window.MediaRecorder) throw new Error('This browser does not support recording.');
      videoParts.current = [];
      audioParts.current = [];
      setVideoBlob(null);
      setAudioBlob(null);
      setExportKind('video');
      const vm = preferredRecorderMime(VIDEO_CAPTURE_MIMES);
      const am = preferredRecorderMime(AUDIO_CAPTURE_MIMES);
      mirroredCapture.current?.dispose();
      mirroredCapture.current = createMirroredCapture(player.current, media.current);
      const vr = new MediaRecorder(
        mirroredCapture.current.stream,
        captureOptions(audioProfile,vm,VIDEO_BITS_PER_SECOND),
      );
      const ar = new MediaRecorder(
        new MediaStream(media.current.getAudioTracks()),
        captureOptions(audioProfile,am),
      );
      let completed = 0;
      let videoResult = null;
      let audioResult = null;
      const conclude = () => {
        if (generation !== captureGeneration.current) return;
        completed += 1;
        if (completed !== 2) return;
        mirroredCapture.current?.dispose();
        mirroredCapture.current = null;
        media.current?.getTracks().forEach((track) => track.stop());
        media.current = null;
        setStream(null);
        videoRec.current = null;
        audioRec.current = null;
        if (!videoResult?.size) {
          setError('No video frames were captured. Check camera permissions and retry.');
          setPhase('idle');
          return;
        }
        setVideoBlob(videoResult);
        setAudioBlob(audioResult?.size ? audioResult : null);
        setPhase('review');
      };
      vr.ondataavailable = (event) => {
        if (generation === captureGeneration.current && event.data.size) videoParts.current.push(event.data);
      };
      ar.ondataavailable = (event) => {
        if (generation === captureGeneration.current && event.data.size) audioParts.current.push(event.data);
      };
      vr.onstop = () => {
        videoResult = new Blob(videoParts.current, { type: vr.mimeType || 'video/webm' });
        conclude();
      };
      ar.onstop = () => {
        audioResult = new Blob(audioParts.current, { type: ar.mimeType || 'audio/webm' });
        conclude();
      };
      const failed = () => {
        if (generation !== captureGeneration.current) return;
        setError('Recording failed. Please try again.');
        finish();
      };
      vr.onerror = failed;
      ar.onerror = failed;
      videoRec.current = vr;
      audioRec.current = ar;
      recordingActive.current = true;
      vr.start(RECORDER_CHUNK_MS);
      ar.start(RECORDER_CHUNK_MS);
      startAt.current = Date.now();
      timer.set(0);
      setSeconds(0);
      setPhase('recording');
      interval.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startAt.current) / 1000);
        timer.set(Math.min(duration, elapsed));
        if (elapsed >= duration) finish();
      }, TIMER_TICK_MS);
    } catch (cause) {
      captureGeneration.current += 1;
      recordingActive.current = false;
      clearInterval(interval.current);
      try {
        if (videoRec.current?.state === 'recording') videoRec.current.stop();
        if (audioRec.current?.state === 'recording') audioRec.current.stop();
      } catch {
        /* Recorder may not have started. */
      }
      mirroredCapture.current?.dispose();
      mirroredCapture.current = null;
      setError('Unable to start recording: ' + cause.message);
      setPhase(media.current?.active ? 'ready' : 'idle');
    }
  };
  const retake = () => {
    setAiConsent(false);
    setUploadStatus(null);
    setUploadFailure(null);
    setVideoBlob(null);
    setAudioBlob(null);
    setExportKind('video');
    setSeconds(0);
    setPhase('idle');
  };
  const save = async () => {
    if (saveLock.current||audioProfile!=='speech') return;
    if (!status?.connected) return setError('Connect your Google account first');
    if(status.aiConfigured===false)return setError('Transcription service is unavailable. Download your local recording or retry when available.');
    if(!aiConsent)return setError('Confirm required transcription before saving.');
    const isAudioOnly = exportKind === 'audio';
    if (isAudioOnly ? !audioBlob : !videoBlob) return;
    saveLock.current = true;
    setSaving(true);
    setUploadStatus({stage:'preparing'});
    setUploadFailure(null);
    setError('');
    setMessage('');
    const fd = new FormData();
    if (isAudioOnly) {
      fd.append('voice', audioBlob, audioBlob.type.includes('mp4') ? 'voice.m4a' : 'voice.webm');
    } else {
      fd.append('video', videoBlob, videoBlob.type.includes('mp4') ? 'video.mp4' : 'video.webm');
      if (audioBlob)
        fd.append(
          'audio',
          audioBlob,
          audioBlob.type.includes('mp4') ? 'speech.m4a' : 'speech.webm',
        );
    }
    const topicTitle = speakingTopic?.title || '';
    const sessionTitle = topicTitle
      ? topicTitle.slice(0, 80)
      : isAudioOnly
        ? 'Extracted voice recording'
        : chosen.name;
    const sessionPrompt = topicTitle ? '' : topic || chosen.prompt;
    fd.append('mode', mode);
    fd.append('title', sessionTitle);
    fd.append('prompt', sessionPrompt);
    if (topicTitle) fd.append('topic', topicTitle);

    fd.append('duration', String(Math.max(1, seconds)));
    fd.append('aiConsent', aiConsent ? 'true' : 'false');
    try {
      const { measureAudioBlob } = await import('../lib/audioAnalysis.js');
      if (!isAudioOnly) {
        const { verifyPlayableVideoBlob } = await import('../lib/mediaValidation.js');
        setUploadStatus({stage:'preparing'});
        await verifyPlayableVideoBlob(videoBlob);
      }
      setUploadStatus({stage:'preparing'});
      const measurement = await measureAudioBlob(audioBlob);
      if (measurement) fd.append('audioAnalysis', JSON.stringify(measurement));
      const saved = import.meta.env.PROD
        ? await (
            await import('../lib/directUpload.js')
          ).uploadRecordingDirect({
            blob: isAudioOnly ? audioBlob : videoBlob,
            kind: isAudioOnly ? 'audio' : 'video',
            title: sessionTitle,
            prompt: sessionPrompt,
            topic: topicTitle,
            mode,
            duration: Math.max(1, seconds),
            aiConsent,
            transcriptionAudio: !isAudioOnly && aiConsent ? audioBlob : null,
            audioAnalysis: measurement,
            onStatus:setUploadStatus,
          })
        : await uploadViaServer(fd,{onStatus:setUploadStatus});
      onSaved(saved);
      setMessage(isAudioOnly ? 'Audio saved to Google Drive.' : 'Video saved to Google Drive.');
      retake();
      release();
      onNavigate(isAudioOnly ? 'audio-recordings' : 'recordings');
    } catch (e) {
      setUploadStatus(null);
      setUploadFailure({
        message: e.message || 'Could not save this recording. Please retry.',
        code: e.code || null,
        action: e.action || 'retry',
        helpUrl: e.helpUrl || null,
      });
      setMessage('');
    } finally {
      saveLock.current = false;
      setSaving(false);
    }
  };
  const applyVideoEdit = ({ blob, audioBlob: editedAudio, kind, duration: editedDuration }) => {
    if (kind === 'audio') {
      setVideoBlob(null);
      setAudioBlob(blob);
      setExportKind('audio');
    } else {
      setVideoBlob(blob);
      setAudioBlob(editedAudio);
      setExportKind('video');
    }
    setSeconds(Math.max(1, Math.round(editedDuration)));
    setEditing(false);
    setMessage(
      kind === 'audio' ? 'Extracted audio is ready to save.' : 'Edited video is ready to save.',
    );
  };

  return {
    audioProfile,setAudioProfile,
    aiConsent,
    setAiConsent,
    mode,
    setMode,
    topic,
    setTopic,
    duration,
    setDuration,
    phase,
    setPhase,
    stream,
    setStream,
    seconds,
    timer,
    videoBlob,
    exportKind,
    editing,
    setEditing,
    audioBlob,
    saving,
    uploadStatus,
    uploadFailure,
    cameras,
    mics,
    cameraId,
    setCameraId,
    micId,
    setMicId,
    cameraBusy,
    cameraGeneration,
    player,
    media,
    videoUrl,
    audioUrl,
    chosen,
    release,
    openCamera,
    finish,
    start,
    retake,
    save,
    applyVideoEdit,
  };
}
