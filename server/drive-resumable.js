/**
 * Resolve the Google Drive resumable upload Location header across Gaxios,
 * WHATWG Headers, and plain header maps. Session URLs are bearer capabilities:
 * never log or persist them, and never allow an arbitrary destination.
 */
export function extractDriveResumableSessionUrl(response) {
  const headers = response?.headers;
  const location =
    (typeof headers?.get === 'function'
      ? headers.get('Location') || headers.get('location')
      : null) ||
    headers?.location ||
    headers?.Location ||
    headers?.LOCATION;

  if (typeof location !== 'string' || !location.trim()) return null;

  try {
    const value = new URL(location.trim());
    if (
      value.protocol !== 'https:' ||
      value.hostname !== 'www.googleapis.com' ||
      value.username ||
      value.password ||
      value.port ||
      value.pathname !== '/upload/drive/v3/files' ||
      !value.searchParams.has('upload_id') ||
      !value.searchParams.get('upload_id')
    )
      return null;
    return value.href;
  } catch {
    return null;
  }
}
