export const SPRING = { type: 'spring', stiffness: 420, damping: 36, mass: 0.8 };
export const NO_MOTION = { duration: 0 };
export const ARC_RADIUS = 68;

export function readFavorites(userId) {
  try {
    const raw = JSON.parse(localStorage.getItem('munnicato-topic-saved:' + userId) || '[]');
    return Array.isArray(raw) ? raw.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}
export function wrapIndex(index, length) {
  return ((index % length) + length) % length;
}

/**
 * An original, accessible Motion-built arc browser. The Pro registry component
 * isn't bundled with this project, so this visual uses only our licensed Motion
 * dependency. Pointer drag uses velocity-based snapping; it never asks for an
 * independent data source or auto-advances. Wheel scrolling stays inside the arc.
 */
