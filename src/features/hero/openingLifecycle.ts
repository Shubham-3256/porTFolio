'use client';

export const OPENING_SESSION_KEY = 'vi_opening_seen';
export const OPENING_RETRACT_MS = 740;
export const OPENING_TOTAL_MS = 1480;
export const OPENING_RETRACT_EVENT = 'vi:opening-retract';

export function shouldPlayOpeningSequence(reducedMotion: boolean): boolean {
  if (typeof window === 'undefined' || reducedMotion) return false;
  try {
    return window.sessionStorage.getItem(OPENING_SESSION_KEY) !== '1';
  } catch {
    return false;
  }
}

export function emitOpeningRetract(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(OPENING_RETRACT_EVENT));
}

export function subscribeOpeningRetract(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback();
  window.addEventListener(OPENING_RETRACT_EVENT, handler, { once: true });
  return () => window.removeEventListener(OPENING_RETRACT_EVENT, handler);
}
