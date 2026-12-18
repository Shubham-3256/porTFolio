'use client';

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { SITE_NAME } from '@/config/site.config';
import { useMotionPreference } from '@/hooks/useMotionPreference';
import {
  emitOpeningRetract,
  OPENING_RETRACT_MS,
  OPENING_SESSION_KEY,
  OPENING_TOTAL_MS,
  shouldPlayOpeningSequence,
} from './openingLifecycle';

/**
 * Architectural initialization sequence (~1.48s, once per browser session):
 * 1. Electric-blue (#0009F2) canvas
 * 2. White square dot scales into position (220ms)
 * 3. White forward slash reveals from bottom-left to top-right (440ms @ 180ms)
 * 4. porTFolio wordmark settles
 * 5. Horizontal 1px structural line draws across
 * 6. Coordinated retract signal (vi:opening-retract) + directional upward mask retraction
 */
export function OpeningSequence() {
  const reducedMotion = useMotionPreference();
  const [phase, setPhase] = useState<'idle' | 'active' | 'done'>('idle');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!shouldPlayOpeningSequence(reducedMotion)) {
      setPhase('done');
      emitOpeningRetract();
      return;
    }

    try {
      window.sessionStorage.setItem(OPENING_SESSION_KEY, '1');
    } catch {
      // Ignore storage access restrictions
    }

    setPhase('active');
    const retractTimer = window.setTimeout(() => {
      emitOpeningRetract();
    }, OPENING_RETRACT_MS);

    const doneTimer = window.setTimeout(() => {
      setPhase('done');
    }, OPENING_TOTAL_MS);

    return () => {
      window.clearTimeout(retractTimer);
      window.clearTimeout(doneTimer);
    };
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
        duration: 0.68,
        delay: OPENING_RETRACT_MS / 1000,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="pointer-events-none fixed inset-0 z-50 flex flex-col justify-between bg-[#0009F2] px-6 py-8 text-white"
    >
      <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.12em] text-white/80">
        <span>{SITE_NAME}</span>
        <span className="uppercase">00 // INIT</span>
      </div>

      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5">
        <div className="flex items-center gap-4">
          <svg
            width="44"
            height="44"
            viewBox="0 0 64 64"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="64" height="64" fill="#0009F2" />
            <motion.rect
              x="9"
              y="41"
              width="11"
              height="11"
              fill="#FFFFFF"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformOrigin: '14.5px 46.5px' }}
            />
            <motion.path
              d="M43 12H54L37 52H26Z"
              fill="#FFFFFF"
              initial={{ clipPath: 'inset(100% 0 0 0)', opacity: 0.2 }}
              animate={{ clipPath: 'inset(0% 0 0 0)', opacity: 1 }}
              transition={{
                duration: 0.44,
                delay: 0.18,
                ease: [0.16, 1, 0.3, 1],
              }}
            />
          </svg>

          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="font-display text-2xl font-medium tracking-[-0.03em] sm:text-4xl"
          >
            {SITE_NAME}
          </motion.span>
        </div>

        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.42, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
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
