'use client';

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { useMotionPreference } from '@/hooks/useMotionPreference';

const SESSION_KEY = 'vi_opening_seen';

/**
 * Architectural initialization sequence (~1.55s, once per browser session):
 * 1. Electric-blue (#0009F2) canvas
 * 2. Original Visible Intelligence geometric mark
 * 3. Horizontal 1px structural line draw
 * 4. Directional upward mask retraction revealing the hero stage
 */
export function OpeningSequence() {
  const reducedMotion = useMotionPreference();
  const [phase, setPhase] = useState<'idle' | 'active' | 'done'>('idle');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (reducedMotion) {
      setPhase('done');
      return;
    }

    try {
      if (window.sessionStorage.getItem(SESSION_KEY) === '1') {
        setPhase('done');
        return;
      }
      window.sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignore storage access restrictions
    }

    setPhase('active');
    const timer = window.setTimeout(() => {
      setPhase('done');
    }, 1580);

    return () => window.clearTimeout(timer);
  }, [reducedMotion]);

  if (phase !== 'active' || reducedMotion) {
    return null;
  }

  return (
    <motion.div
      aria-hidden="true"
      data-testid="opening-sequence"
      initial={{ clipPath: 'inset(0 0 0% 0)' }}
      animate={{ clipPath: 'inset(0 0 100% 0)' }}
      transition={{
        duration: 0.72,
        delay: 0.78,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="pointer-events-none fixed inset-0 z-50 flex flex-col justify-between bg-[#0009F2] px-6 py-8 text-white"
    >
      <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em] text-white/80">
        <span>VISIBLE INTELLIGENCE</span>
        <span>00 // INIT</span>
      </div>

      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="flex items-center gap-4"
        >
          <svg
            width="36"
            height="36"
            viewBox="0 0 36 36"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <rect x="2" y="2" width="32" height="32" />
            <line x1="2" y1="34" x2="34" y2="2" />
            <rect x="13" y="13" width="10" height="10" fill="currentColor" />
          </svg>
          <span className="font-display text-2xl font-medium uppercase tracking-[-0.03em] sm:text-4xl">
            Visible Intelligence
          </span>
        </motion.div>

        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.44, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
          style={{ transformOrigin: 'left' }}
          className="h-[1px] w-full bg-white/80"
        />
      </div>

      <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em] text-white/75">
        <span>ARCHITECTURAL GRID // 12-COL</span>
        <span>SYSTEM READY</span>
      </div>
    </motion.div>
  );
}
