'use client';

import { useCallback, useEffect, useRef, type PointerEvent } from 'react';
import { useMotionPreference } from './useMotionPreference';

/**
 * Local fine-pointer sheen tracker driven exclusively through CSS custom properties
 * inside requestAnimationFrame. Produces zero React state updates during pointer travel
 * and is disabled automatically on coarse touch devices or reduced motion.
 */
export function useLocalPointerHighlight<T extends HTMLElement>() {
  const elementRef = useRef<T>(null);
  const reducedMotion = useMotionPreference();
  const finePointerRef = useRef(false);
  const rafIdRef = useRef(0);
  const pendingCoordsRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(pointer: fine)');
    const sync = () => {
      finePointerRef.current = mq.matches;
    };
    sync();
    mq.addEventListener('change', sync);
    return () => {
      mq.removeEventListener('change', sync);
      if (rafIdRef.current) {
        window.cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, []);

  const flushCoords = useCallback(() => {
    rafIdRef.current = 0;
    const el = elementRef.current;
    if (!el) return;
    const { x, y, active } = pendingCoordsRef.current;
    el.style.setProperty('--ptr-x', `${x.toFixed(1)}%`);
    el.style.setProperty('--ptr-y', `${y.toFixed(1)}%`);
    el.style.setProperty('--ptr-active', active ? '1' : '0');
  }, []);

  const scheduleFlush = useCallback(() => {
    if (rafIdRef.current || typeof window === 'undefined') return;
    rafIdRef.current = window.requestAnimationFrame(flushCoords);
  }, [flushCoords]);

  const onPointerMove = useCallback(
    (event: PointerEvent<T>) => {
      if (
        reducedMotion ||
        !finePointerRef.current ||
        event.pointerType !== 'mouse'
      ) {
        return;
      }
      const el = elementRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const x = Math.max(
        0,
        Math.min(100, ((event.clientX - rect.left) / rect.width) * 100),
      );
      const y = Math.max(
        0,
        Math.min(100, ((event.clientY - rect.top) / rect.height) * 100),
      );
      pendingCoordsRef.current = { x, y, active: true };
      scheduleFlush();
    },
    [reducedMotion, scheduleFlush],
  );

  const onPointerLeave = useCallback(() => {
    if (reducedMotion) return;
    pendingCoordsRef.current.active = false;
    scheduleFlush();
  }, [reducedMotion, scheduleFlush]);

  return {
    elementRef,
    pointerHandlers: reducedMotion
      ? {}
      : {
          onPointerMove,
          onPointerLeave,
        },
  };
}
