import { useEffect } from 'react';
export default function useToastTimeout(error, message, setError, setMessage) {
  // Messages dismiss automatically; errors stay slightly longer to be readable.
  // Clearing the old timer on each change prevents a previous toast from
  // dismissing a newer notification.
  useEffect(() => {
    if (!error && !message) return undefined;
    const timeout = window.setTimeout(
      () => {
        setError('');
        setMessage('');
      },
      error ? 4500 : 3000,
    );
    return () => window.clearTimeout(timeout);
  }, [error, message]);

}
