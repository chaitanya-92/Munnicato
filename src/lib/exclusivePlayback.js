// Only explicitly registered review players participate, never live capture.
let activeRef = null;
const getActive = () => activeRef?.deref() || null;
export function claimPlayback(element) {
  const previous = getActive();
  if (!element || previous === element) return;
  activeRef = typeof WeakRef === 'function' ? new WeakRef(element) : {deref:()=>element};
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
  if (getActive() === element) activeRef = null;
}
export function handleExclusivePlay(event) { claimPlayback(event.currentTarget); }
