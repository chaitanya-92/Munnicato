const RECORDING_ROUTES = new Set(['recordings', 'audio-recordings', 'insights', 'coach']);
export function needsRecordingLibrary(view) {
  return RECORDING_ROUTES.has(view);
}
