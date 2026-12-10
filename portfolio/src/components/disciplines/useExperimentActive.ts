'use client';

import { useEffect, useRef, useState } from 'react';
import { useMotionPreference } from '@/hooks/useMotionPreference';
import { usePageVisibility } from '@/hooks/usePageVisibility';

/**
 * Coordinates intersection visibility, tab visibility, and user reduced-motion
 * settings so active experiment simulations pause immediately when offscreen.
 */
export function useExperimentActive() {
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useMotionPreference();
  const tabVisible = usePageVisibility();
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return {
    containerRef,
    inView,
    tabVisible,
    reducedMotion,
    canAnimate: inView && tabVisible && !reducedMotion,
    canRunTimer: inView && tabVisible,
  };
}
