export function stopTracks(stream) {
  stream?.getTracks().forEach(track => track.stop());
}
export function preferredRecorderMime(types, recorder = globalThis.MediaRecorder) {
  return types.find(type => recorder?.isTypeSupported?.(type));
}
