const RECORDING_ROUTES = new Set(['journey','recordings', 'audio-recordings', 'insights', 'coach', 'daily-plan']);
export function needsRecordingLibrary(view) {
  return RECORDING_ROUTES.has(view);
}
