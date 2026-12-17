import assert from 'node:assert/strict';
import {
  BRUTALIST_COLORS,
  BRUTALIST_MOTION,
  BRUTALIST_RADII,
} from '@/config/brutalist-theme.config';
import {
  buildMotionTransition,
  calculateDocumentScrollProgress,
  getStaggerDelaySeconds,
  MOTION_DURATIONS_MS,
  MOTION_DURATIONS_S,
  MOTION_EASING,
} from '@/config/motion.config';

export async function runPhase07_5Tests(): Promise<{
  passed: number;
  checks: string[];
}> {
  const checks: string[] = [];

  // 1. Duration & easing tokens stay ordered and finite
  assert.ok(MOTION_DURATIONS_MS.instant < MOTION_DURATIONS_MS.fast);
  assert.ok(MOTION_DURATIONS_MS.fast < MOTION_DURATIONS_MS.standard);
  assert.ok(MOTION_DURATIONS_MS.standard < MOTION_DURATIONS_MS.panel);
  assert.ok(MOTION_DURATIONS_MS.panel < MOTION_DURATIONS_MS.reveal);
  assert.ok(MOTION_DURATIONS_MS.reveal < MOTION_DURATIONS_MS.cinematic);
  assert.equal(MOTION_DURATIONS_S.reveal, 0.45);
  assert.deepEqual(MOTION_EASING.standard, [0.2, 0.8, 0.2, 1]);
  checks.push('Centralized motion durations & easing curve ordering');

  // 2. Bounded stagger delay helper prevents runaway cascade delays
  assert.equal(getStaggerDelaySeconds(0), 0);
  assert.equal(getStaggerDelaySeconds(2, 0.05), 0.18);
  assert.equal(
    getStaggerDelaySeconds(50),
    getStaggerDelaySeconds(8),
    'Stagger index must clamp at upper bound to avoid long sluggish waterfalls',
  );
  checks.push('Bounded stagger timing calculation');

  // 3. Reduced-motion transition neutralization
  const reduced = buildMotionTransition('reveal', 0.2, true);
  assert.equal(reduced.duration, 0);
  assert.equal(reduced.delay, 0);
  const normal = buildMotionTransition('panel', 0.06, false);
  assert.equal(normal.duration, 0.3);
  assert.equal(normal.delay, 0.06);
  checks.push('Reduced-motion transition neutralization');

  // 4. Scroll progress clamping across short, top, mid, and end scroll documents
  assert.equal(calculateDocumentScrollProgress(0, 800, 900), 0);
  assert.equal(calculateDocumentScrollProgress(-50, 2000, 900), 0);
  assert.equal(calculateDocumentScrollProgress(550, 2000, 900), 0.5);
  assert.equal(calculateDocumentScrollProgress(5000, 2000, 900), 1);
  checks.push('Document scroll progress normalization and clamping');

  // 5. Phase 02 architectural brutalism token & motion contracts
  assert.equal(BRUTALIST_COLORS.light.background, '#EEECE9');
  assert.equal(BRUTALIST_COLORS.light.onBackground, '#000000');
  assert.equal(BRUTALIST_COLORS.electricBlue, '#0009F2');
  assert.equal(BRUTALIST_COLORS.concreteGrey, '#BEB9BC');
  assert.equal(BRUTALIST_COLORS.dark.background, '#111111');
  assert.equal(BRUTALIST_RADII.none, '0px');
  assert.equal(BRUTALIST_MOTION.stateChange.durationMs, 120);
  assert.equal(BRUTALIST_MOTION.gridReveal.durationMs, 420);
  assert.equal(BRUTALIST_MOTION.imageReveal.durationMs, 600);
  checks.push('Architectural brutalism palette, zero-radius & motion tokens');

  return { passed: checks.length, checks };
}
