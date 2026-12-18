'use client';

import { useEffect, useState } from 'react';

/**
 * Reactive native reduced-motion hook without heavyweight animation runtime dependencies.
 * Reads OS/user `prefers-reduced-motion: reduce` setting safely on client hydration.
 */
export function useMotionPreference(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  return reduced;
}
