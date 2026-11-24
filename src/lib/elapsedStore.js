export function createElapsedStore() {
  let elapsed = 0;
  const subscribers = new Set();
  return {
    getSnapshot: () => elapsed,
    subscribe(listener) {
      subscribers.add(listener);
      return () => subscribers.delete(listener);
    },
    set(value) {
      if (!Number.isFinite(value) || value < 0 || value === elapsed) return;
      elapsed = value;
      for (const listener of subscribers) listener();
    },
  };
}
