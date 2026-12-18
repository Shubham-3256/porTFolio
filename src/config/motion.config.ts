/**
 * Centralized Phase 07.5 motion tokens and transition definitions.
 * Designed for calm, high-precision scientific UI interactions.
 */

export const MOTION_DURATIONS_MS = {
  instant: 100,
  fast: 180,
  standard: 250,
  panel: 300,
  reveal: 450,
  cinematic: 600,
  stagger: 65,
} as const;

export const MOTION_DURATIONS_S = {
  instant: MOTION_DURATIONS_MS.instant / 1000,
  fast: MOTION_DURATIONS_MS.fast / 1000,
  standard: MOTION_DURATIONS_MS.standard / 1000,
  panel: MOTION_DURATIONS_MS.panel / 1000,
  reveal: MOTION_DURATIONS_MS.reveal / 1000,
  cinematic: MOTION_DURATIONS_MS.cinematic / 1000,
  stagger: MOTION_DURATIONS_MS.stagger / 1000,
} as const;

export const MOTION_EASING = {
  standard: [0.2, 0.8, 0.2, 1] as const,
  entrance: [0.16, 1, 0.3, 1] as const,
  exit: [0.4, 0, 1, 1] as const,
} as const;

export const MOTION_DISTANCES = {
  subtleY: 8,
  revealY: 12,
  arrowShiftX: 3,
  cardLiftY: -2,
} as const;

export const MOTION_VIEWPORT = {
  once: true,
  amount: 'some' as const,
} as const;

export function getStaggerDelaySeconds(
  index: number,
  baseDelaySeconds = 0,
): number {
  const boundedIndex = Math.max(0, Math.min(index, 8));
  return Number(
    (baseDelaySeconds + boundedIndex * MOTION_DURATIONS_S.stagger).toFixed(3),
  );
}

/**
 * Computes clamped [0, 1] normalized scroll progress from real DOM geometry.
 */
export function calculateDocumentScrollProgress(
  scrollY: number,
  scrollHeight: number,
  viewportHeight: number,
): number {
  const maxScroll = Math.max(0, scrollHeight - viewportHeight);
  if (maxScroll <= 1) return 0;
  const raw = scrollY / maxScroll;
  return Math.max(0, Math.min(1, raw));
}

export function buildMotionTransition(
  kind: keyof typeof MOTION_DURATIONS_S,
  delaySeconds = 0,
  reducedMotion = false,
) {
  if (reducedMotion) {
    return { duration: 0, delay: 0 };
  }
  return {
    duration: MOTION_DURATIONS_S[kind],
    delay: Math.max(0, delaySeconds),
    ease: MOTION_EASING.standard,
  };
}
