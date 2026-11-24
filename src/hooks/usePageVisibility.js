import { useSyncExternalStore } from 'react';
const subscribe = (listener) => {
  document.addEventListener('visibilitychange', listener);
  return () => document.removeEventListener('visibilitychange', listener);
};
const visible = () => !document.hidden;
export default function usePageVisibility() {
  return useSyncExternalStore(subscribe, visible, () => true);
}
