let observer;
const callbacks = new Map();
export function observePreview(node, onVisible) {
  if (!node) return () => {};
  if (typeof IntersectionObserver === 'undefined') {
    onVisible();
    return () => {};
  }
  if (!observer)
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const callback = callbacks.get(entry.target);
          callbacks.delete(entry.target);
          observer.unobserve(entry.target);
          callback?.();
        }
        if (!callbacks.size) {
          observer.disconnect();
          observer = undefined;
        }
      },
      { rootMargin: '80px 0px' },
    );
  callbacks.set(node, onVisible);
  observer.observe(node);
  return () => {
    callbacks.delete(node);
    observer?.unobserve(node);
    if (!callbacks.size) {
      observer?.disconnect();
      observer = undefined;
    }
  };
}
