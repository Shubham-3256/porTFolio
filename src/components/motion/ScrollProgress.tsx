'use client';

import { useEffect, useRef } from 'react';
import { calculateDocumentScrollProgress } from '@/config/motion.config';
import { cn } from '@/lib/cn';

interface ScrollProgressProps {
  className?: string;
}

/**
 * 1.5px GPU-composited reading progress indicator embedded along SiteHeader's bottom edge.
 * Drives scaleX directly via requestAnimationFrame and DOM ref with zero React re-renders.
 */
export function ScrollProgress({ className }: ScrollProgressProps) {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = barRef.current;
    if (!el || typeof window === 'undefined') return;

    let rafId = 0;

    const updateBar = () => {
      rafId = 0;
      const doc = document.documentElement;
      const maxScroll = Math.max(0, doc.scrollHeight - window.innerHeight);
      if (maxScroll <= 80) {
        el.style.opacity = '0';
        el.style.transform = 'scaleX(0)';
        return;
      }
      const progress = calculateDocumentScrollProgress(
        window.scrollY,
        doc.scrollHeight,
        window.innerHeight,
      );
      el.style.opacity = progress > 0.004 ? '1' : '0';
      el.style.transform = `scaleX(${progress.toFixed(4)})`;
    };

    const scheduleUpdate = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateBar);
    };

    updateBar();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] overflow-hidden bg-transparent',
        className,
      )}
    >
      <div
        ref={barRef}
        style={{ transform: 'scaleX(0)', opacity: 0 }}
        className="h-full w-full origin-left bg-gradient-to-r from-accent via-signal to-signal transition-opacity duration-150"
      />
    </div>
  );
}
