export const request = async (path, options = {}) => {
  const response = await fetch(path, { credentials: 'same-origin', ...options });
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
};
