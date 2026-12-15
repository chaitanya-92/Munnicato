import {WORKSPACE_SUBROUTES} from '../src/config/workspaceSubroutes.js';
import crypto from 'node:crypto';

export const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file';
export const ACCESS_MODE = process.env.ACCESS_MODE === 'public' ? 'public' : 'invite';
const WORKSPACE_ROUTES = new Set(['reading-academy','grammar-lessons','references','playground','leaderboards','activity-insights','admin','inspirations','overview','journey','body-language','presentations','listening','conversation-practice','live-coach','vocal-delivery','daily-plan','daily-extras','studio','voice','coach','pronunciation','topics','vocabulary','grammar','questions','telephonic-conversations','growth-journal','insights','recordings','audio-recordings','feedback','settings',...WORKSPACE_SUBROUTES.map(x=>x.id)]);
export function safeDestination(value) {
  return typeof value === 'string' && WORKSPACE_ROUTES.has(value) ? value : 'daily-plan';
}
export function emailAllowed(email, mode, allowlist) {
  return typeof email === 'string' && email.trim().length > 0 &&
    (mode === 'public' || allowlist.has(email.trim().toLowerCase()));
}
export function newOAuthAttempt(destination, now = Date.now()) {
  const verifier = crypto.randomBytes(48).toString('base64url');
  return {
    state: crypto.randomBytes(32).toString('base64url'),
    verifier,
    challenge: crypto.createHash('sha256').update(verifier).digest('base64url'),
    destination: safeDestination(destination),
    createdAt: now,
  };
}
export function validOAuthAttempt(attempt, state, now = Date.now()) {
  if (!attempt || typeof state !== 'string' || typeof attempt.state !== 'string' ||
      !Number.isFinite(attempt.createdAt) || now < attempt.createdAt ||
      now - attempt.createdAt > 10 * 60 * 1000) return false;
  const expected = Buffer.from(attempt.state);
  const received = Buffer.from(state);
  return expected.length === received.length && crypto.timingSafeEqual(expected, received);
}
export function hasDriveScope(scope) {
  return typeof scope === 'string' && scope.split(/\s+/).includes(DRIVE_SCOPE);
}
