// Share identical in-flight metadata reads. React StrictMode mounts effects twice
// in development and view transitions can overlap. This prevents duplicate GETs
// without caching stale/private data after a request finishes.
const pendingReads = new Map();
const SHAREABLE_READS = new Set(['/api/status', '/api/settings', '/api/recordings']);

async function performRequest(path, options) {
  // Bound session checks without adding artificial loading delays. Preserve in-flight deduplication.
  const sessionOptions=path==='/api/status'&&!options.signal?{signal:AbortSignal.timeout(15000),cache:'no-store'}:{};
  const response = await fetch(path, { credentials: 'same-origin', ...sessionOptions, ...options });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const failure = new Error(data.error || 'Request unsuccessful');
    failure.code = typeof data.code === 'string' ? data.code : null;
    failure.action = typeof data.action === 'string' ? data.action : null;
    failure.helpUrl = typeof data.helpUrl === 'string' ? data.helpUrl : null;
    failure.httpStatus = response.status;
    throw failure;
  }
  return data;
}

export function request(path, options = {}) {
  const method = String(options.method || 'GET').toUpperCase();
  // User-initiated POST/PATCH/DELETE or calls with custom headers, body or
  // abort signals must never be silently merged.
  const canShare =
    method === 'GET' &&
    SHAREABLE_READS.has(path) &&
    !options.signal &&
    !options.body &&
    !options.headers &&
    !options.cache &&
    Object.keys(options).every((key) => key === 'method');
  if (!canShare) return performRequest(path, options);
  if (pendingReads.has(path)) return pendingReads.get(path);
  const task = performRequest(path, options);
  pendingReads.set(path, task);
  // Clean up on both success and error without producing an unhandled rejection.
  void task.then(
    () => {
      if (pendingReads.get(path) === task) pendingReads.delete(path);
    },
    () => {
      if (pendingReads.get(path) === task) pendingReads.delete(path);
    },
  );
  return task;
}
