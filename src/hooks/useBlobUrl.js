import { useEffect, useState } from 'react';

// Create/revoke inside the same effect, including StrictMode's second setup.
export default function useBlobUrl(blob) {
  const [entry, setEntry] = useState(null);
  useEffect(() => {
    if (!blob) {
      setEntry(null);
      return;
    }
    const url = URL.createObjectURL(blob);
    setEntry({ blob, url });
    return () => URL.revokeObjectURL(url);
  }, [blob]);
  return entry?.blob === blob ? entry?.url || null : null;
}
