'use client';

import { useEffect, useRef } from 'react';

const NATIVE_CURSOR_TARGET = 'input, textarea, select, button:disabled, [contenteditable]:not([contenteditable="false"]), [data-portfolio-native-cursor]';
const LINK_OR_BUTTON = 'a[href], button:enabled, summary';

export function PortfolioPointer() {
  const pointerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const pointer = pointerRef.current;
    if (!pointer) return;

    const media = window.matchMedia('(hover: hover) and (pointer: fine) and (forced-colors: none) and (prefers-reduced-motion: no-preference)');
    const controller = new AbortController();
    const { signal } = controller;

    const hide = () => {
      delete pointer.dataset.variant;
    };

    const move = (event: PointerEvent) => {
      const { target } = event;
      if (
        !media.matches || event.pointerType !== 'mouse' || !(target instanceof Element) ||
        !document.body.contains(target) || target.closest(NATIVE_CURSOR_TARGET)
      ) {
        hide();
        return;
      }

      pointer.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      const variant = target.closest(LINK_OR_BUTTON) ? 'ring' : 'dot';
      if (pointer.dataset.variant !== variant) pointer.dataset.variant = variant;
    };

    window.addEventListener('pointermove', move, { passive: true, signal });
    window.addEventListener('pointerover', move, { passive: true, signal });
    window.addEventListener('pointerout', (event) => {
      if (!event.relatedTarget) hide();
    }, { passive: true, signal });
    window.addEventListener('blur', hide, { signal });
    window.addEventListener('contextmenu', hide, { signal });
    media.addEventListener('change', hide, { signal });

    return () => {
      controller.abort();
      hide();
    };
  }, []);

  return <span ref={pointerRef} className="portfolio-pointer" aria-hidden="true" />;
}
