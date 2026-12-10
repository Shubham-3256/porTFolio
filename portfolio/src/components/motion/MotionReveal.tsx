'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { MOTION_DISTANCES } from '@/config/motion.config';
import { useMotionPreference } from '@/hooks/useMotionPreference';
import { cn } from '@/lib/cn';

interface MotionRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  distance?: number;
}

/**
 * Section reveal container that renders immediately at full visibility in SSR and
 * no-JS environments, applies subtle scroll-triggered transform settling via native
 * IntersectionObserver, and honors `prefers-reduced-motion: reduce`.
 */
export function MotionReveal({
  children,
  className,
  delay = 0,
  distance = MOTION_DISTANCES.revealY,
}: MotionRevealProps) {
  const reducedMotion = useMotionPreference();
  const ref = useRef<HTMLDivElement>(null);
  const [settled, setSettled] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (reducedMotion || !el || typeof IntersectionObserver === 'undefined') {
      setSettled(true);
      return undefined;
    }

    // Only stage reveal translation if the section currently sits below the initial fold
    const rect = el.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.92) {
      setSettled(true);
      return undefined;
    }

    setSettled(false);

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setSettled(true);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -36px 0px', threshold: 0.01 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion]);

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div
      ref={ref}
      className={cn(
        'transition-transform duration-[450ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none',
        className,
      )}
      style={{
        transitionDelay: delay > 0 ? `${Math.round(delay * 1000)}ms` : undefined,
        transform: settled ? 'translate3d(0, 0, 0)' : `translate3d(0, ${distance}px, 0)`,
      }}
    >
      {children}
    </div>
  );
}
