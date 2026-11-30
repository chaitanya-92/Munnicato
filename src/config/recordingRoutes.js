const RECORDING_ROUTES = new Set(['overview','journey','recordings', 'audio-recordings', 'insights', 'coach', 'daily-plan','daily-extras']);
export function needsRecordingLibrary(view) {
  return RECORDING_ROUTES.has(view);
}
