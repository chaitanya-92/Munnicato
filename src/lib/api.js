// Share identical in-flight metadata reads. React StrictMode mounts effects twice
// in development and view transitions can overlap. This prevents duplicate GETs
// without caching stale/private data after a request finishes.
const pendingReads = new Map();
const SHAREABLE_READS = new Set(['/api/status', '/api/settings', '/api/recordings', '/api/question-academy', '/api/learning-journey']);
const isMetadataRead=path=>path.startsWith('/api/growth/')||path.startsWith('/api/playground/')||path==='/api/journey/style'||SHAREABLE_READS.has(path)||/^\/api\/(daily-practice|daily-learning)\/\d{4}-\d{2}-\d{2}$/.test(path)||/^\/api\/(?:dictionary|word-lookup)\/[^/]+$/.test(path);

async function performRequest(path, options) {
  // Bound session checks without adding artificial loading delays. Preserve in-flight deduplication.
  const bounded=String(options.method||'GET').toUpperCase()==='GET'&&isMetadataRead(path)&&!options.signal;
  // Never apply this short deadline to recordings, uploads or mutations.
  const controller=bounded?new AbortController():null;
  const timer=controller?setTimeout(()=>controller.abort(),path==='/api/status'?15000:25000):null;
  try {
  const response = await fetch(path, { credentials: 'same-origin', ...(controller?{signal:controller.signal,cache:'no-store'}:{}), ...options });
  let data;
  try{data=await response.json();}catch(cause){
    if(controller?.signal.aborted)throw cause;
    if(response.ok&&bounded)throw new Error('Unexpected service response. Please retry.');
    data={};
  }
  if (!response.ok) {
    const failure = new Error(data.error || 'Request unsuccessful');
    failure.code = typeof data.code === 'string' ? data.code : null;
    failure.action = typeof data.action === 'string' ? data.action : null;
    failure.helpUrl = typeof data.helpUrl === 'string' ? data.helpUrl : null;
    failure.httpStatus = response.status;
    throw failure;
  }
  return data;
  }catch(cause){if(controller?.signal.aborted)throw new Error('The service took too long to respond. Please retry.');throw cause;}
  finally{if(timer!==null)clearTimeout(timer);}
}

export function request(path, options = {}) {
  const method = String(options.method || 'GET').toUpperCase();
  // User-initiated POST/PATCH/DELETE or calls with custom headers, body or
  // abort signals must never be silently merged.
  const canShare =
    method === 'GET' &&
    isMetadataRead(path) &&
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
