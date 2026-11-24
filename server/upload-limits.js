import { database } from './firestore.js';

const LIMIT_PER_MINUTE = 12;
const LIMIT_PER_DAY = 100;

/** Account-scoped limits are shared across stateless server instances. */
export function uploadWindows(now) {
  return [
    { id: 'minute-' + Math.floor(now / 60000), end: (Math.floor(now / 60000) + 1) * 60000, limit: LIMIT_PER_MINUTE },
    { id: 'day-' + Math.floor(now / 86400000), end: (Math.floor(now / 86400000) + 1) * 86400000, limit: LIMIT_PER_DAY },
  ];
}

export async function limitRecordingUpload(req, res, next) {
  if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) return next();
  try {
    const db = database();
    const now = Date.now();
    const windows = uploadWindows(now);
    const collection = db.collection('users').doc(req.session.user.id).collection('uploadLimits');
    const retryAt = await db.runTransaction(async transaction => {
      const refs = windows.map(window => collection.doc(window.id));
      const snapshots = await Promise.all(refs.map(ref => transaction.get(ref)));
      const counts = snapshots.map(snapshot => Number(snapshot.data()?.count || 0));
      const blocked = windows.filter((window, index) => counts[index] >= window.limit);
      if (blocked.length) return Math.max(...blocked.map(window => window.end));
      windows.forEach((window, index) => transaction.set(refs[index], {
        count: counts[index] + 1,
        expiresAt: new Date(window.end + 86400000),
      }));
      return null;
    });
    if (retryAt !== null) {
      res.set('Retry-After', String(Math.max(1, Math.ceil((retryAt - Date.now()) / 1000))));
      return res.status(429).json({
        code: 'UPLOAD_RATE_LIMIT',
        error: 'Too many recording uploads. Your recording is still available locally. Please try again after the limit resets.',
      });
    }
    next();
  } catch (error) {
    next(error);
  }
}
