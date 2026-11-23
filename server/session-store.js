import session from 'express-session';
import crypto from 'node:crypto';
import { database } from './firestore.js';

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Shared encrypted sessions for stateless Vercel Functions.
 *
 * Refresh tokens are never sent to the browser or written as plaintext to
 * Firestore. Documents are keyed by SHA-256(session ID), not raw cookies.
 * Expiration is checked on every read; Firestore TTL can additionally be
 * enabled on the expiresAt field to remove old documents automatically.
 */
export class FirestoreSessionStore extends session.Store {
  constructor(secret) {
    super();
    if (typeof secret !== 'string' || secret.length < 32) {
      throw new Error('Production sessions require SESSION_SECRET (32+ characters)');
    }
    this.key = crypto.createHash('sha256').update(secret, 'utf8').digest();
  }

  document(sid) {
    const id = crypto.createHash('sha256').update(String(sid)).digest('hex');
    return database().collection('serverSessions').doc(id);
  }

  encode(value) {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', this.key, iv);
    const ciphertext = Buffer.concat([
      cipher.update(JSON.stringify(value), 'utf8'),
      cipher.final(),
    ]);
    return [iv, cipher.getAuthTag(), ciphertext]
      .map((part) => part.toString('base64url'))
      .join('.');
  }

  decode(value) {
    const [iv, tag, body] = String(value).split('.');
    if (!iv || !tag || !body) throw new Error('Invalid encrypted session');
    const decipher = crypto.createDecipheriv('aes-256-gcm', this.key, Buffer.from(iv, 'base64url'));
    decipher.setAuthTag(Buffer.from(tag, 'base64url'));
    return JSON.parse(
      Buffer.concat([decipher.update(Buffer.from(body, 'base64url')), decipher.final()]).toString(
        'utf8',
      ),
    );
  }

  expiry(data) {
    const expires = data?.cookie?.expires ? new Date(data.cookie.expires).getTime() : NaN;
    return Number.isFinite(expires) ? expires : Date.now() + WEEK_MS;
  }

  get(sid, callback) {
    this.document(sid)
      .get()
      .then((snapshot) => {
        if (!snapshot.exists) return callback(null, null);
        const doc = snapshot.data();
        if (
          (typeof doc.expiresAt?.toDate === 'function'
            ? doc.expiresAt.toDate().getTime()
            : new Date(doc.expiresAt).getTime()) <= Date.now()
        ) {
          this.destroy(sid, () => {});
          return callback(null, null);
        }
        return callback(null, this.decode(doc.payload));
      })
      .catch((error) => callback(error));
  }

  set(sid, data, callback = () => {}) {
    this.document(sid)
      .set({
        payload: this.encode(data),
        expiresAt: new Date(this.expiry(data)),
        updatedAt: new Date(),
      })
      .then(() => callback(null))
      .catch((error) => callback(error));
  }

  touch(sid, data, callback = () => {}) {
    // Extend the expiry without re-encrypting unchanged OAuth tokens.
    this.document(sid)
      .update({ expiresAt: new Date(this.expiry(data)) })
      .then(() => callback(null))
      .catch((error) => callback(error));
  }

  destroy(sid, callback = () => {}) {
    this.document(sid)
      .delete()
      .then(() => callback(null))
      .catch((error) => callback(error));
  }
}
