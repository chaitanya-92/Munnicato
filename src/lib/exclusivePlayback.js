// Only explicitly registered review players participate, never live capture.
let active = null;
export function claimPlayback(element) {
  if (!element || active === element) return;
  const previous = active;
  active = element;
  if (previous) {
    previous.removeEventListener('pause', release);
    previous.removeEventListener('ended', release);
    previous.pause();
  }
  element.addEventListener('pause', release);
  element.addEventListener('ended', release);
}
function release(event) { releasePlayback(event.currentTarget); }
export function releasePlayback(element) {
  if (!element) return;
  element.removeEventListener('pause', release);
  element.removeEventListener('ended', release);
  if (active === element) active = null;
}
export function handleExclusivePlay(event) { claimPlayback(event.currentTarget); }
