/**
 * Convert server-side Firestore failures into actionable, credential-safe API
 * responses. Missing documents do not produce gRPC NOT_FOUND on .get(); this
 * code indicates that the database or project itself could not be found.
 */
export function classifyFirestoreError(error) {
  const code = error?.code;
  const message = String(error?.message || '');
  const databaseMissing =
    code === 5 ||
    code === '5' ||
    (/(firestore|database|project)/i.test(message) && /NOT_FOUND|does not exist/i.test(message));

  if (databaseMissing)
    return {
      status: 503,
      code: 'FIRESTORE_DATABASE_NOT_FOUND',
      error:
        'Firestore database not found. Verify the Firebase project and create its (default) Firestore database in Firebase Console.',
    };
  if (code === 7 || code === '7')
    return {
      status: 503,
      code: 'FIRESTORE_PERMISSION_DENIED',
      error:
        'Firestore access was denied. Verify the server service-account permissions for the configured Firebase project.',
    };
  if ([4,14,'4','14','DEADLINE_EXCEEDED','UNAVAILABLE'].includes(code)) return {status:503,code:'FIRESTORE_TEMPORARILY_UNAVAILABLE',error:'The practice database is temporarily unavailable. Keep your recording and retry. Do not discard the local copy.'};
  if (code === 16 || code === '16')
    return {
      status: 503,
      code: 'FIRESTORE_AUTH_FAILED',
      error:
        'Firestore authentication failed. Check the server credentials and Firebase project configuration.',
    };
  return null;
}
