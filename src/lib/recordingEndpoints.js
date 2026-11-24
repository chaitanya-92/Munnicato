export const RECORDINGS_ENDPOINT = '/api/recordings';
export const recordingEndpoint = id => RECORDINGS_ENDPOINT + '/' + encodeURIComponent(id);
export const recordingMediaEndpoint = id => recordingEndpoint(id) + '/media';
