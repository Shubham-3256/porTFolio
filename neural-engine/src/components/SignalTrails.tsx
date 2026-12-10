import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  ANIMATION_CONFIG,
  SIGNAL_THEME_CONFIG,
} from '../config/animation.config';
import type { ThemeMode } from '../config/visual.config';
import type { PropagationScheduler } from '../engine/propagationScheduler';

interface SignalTrailsProps {
  scheduler: PropagationScheduler;
  theme: ThemeMode;
}

const TRAIL_COLOR = new THREE.Color();
const OUTPUT_TRAIL_COLOR = new THREE.Color();

export function SignalTrails({ scheduler, theme }: SignalTrailsProps) {
  const capacity = scheduler.pool.capacity;
  const outputLayerIdx = scheduler.topology.layers.length - 1;
  const themeCfg = SIGNAL_THEME_CONFIG[theme];

  const { geometry, material } = useMemo(() => {
    const positions = new Float32Array(capacity * 2 * 3);
    const colors = new Float32Array(capacity * 2 * 3);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: themeCfg.useAdditive ? THREE.AdditiveBlending : THREE.NormalBlending,
    });

    return { geometry: geo, material: mat };
  }, [capacity]);

  useEffect(() => {
    material.blending = themeCfg.useAdditive
      ? THREE.AdditiveBlending
      : THREE.NormalBlending;
    material.needsUpdate = true;
  }, [themeCfg, material]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame(() => {
    const posAttr = geometry.getAttribute('position') as THREE.BufferAttribute;
    const colAttr = geometry.getAttribute('color') as THREE.BufferAttribute;
    const positions = posAttr.array as Float32Array;
    const colors = colAttr.array as Float32Array;

    TRAIL_COLOR.set(themeCfg.trailColor);
    OUTPUT_TRAIL_COLOR.set(themeCfg.outputColor);

    const signals = scheduler.pool.signals;
    const neurons = scheduler.topology.neurons;

    for (let i = 0; i < capacity; i++) {
      const s = signals[i];
      const offset = i * 6;

      if (!s.active || s.progress < 0) {
        positions[offset] = 0;
        positions[offset + 1] = 0;
        positions[offset + 2] = 0;
        positions[offset + 3] = 0;
        positions[offset + 4] = 0;
        positions[offset + 5] = 0;
        continue;
      }

      const src =
        s.direction === 'backward'
          ? neurons[s.targetIndex].position
          : neurons[s.sourceIndex].position;
      const dst =
        s.direction === 'backward'
          ? neurons[s.sourceIndex].position
          : neurons[s.targetIndex].position;

      const tHead = s.progress;
      const headEased = tHead * tHead * (3 - 2 * tHead);
      const tTail = Math.max(0, tHead - ANIMATION_CONFIG.trailLength);
      const tailEased = tTail * tTail * (3 - 2 * tTail);

      positions[offset] = src[0] + (dst[0] - src[0]) * tailEased;
      positions[offset + 1] = src[1] + (dst[1] - src[1]) * tailEased;
      positions[offset + 2] = src[2] + (dst[2] - src[2]) * tailEased;

      positions[offset + 3] = src[0] + (dst[0] - src[0]) * headEased;
      positions[offset + 4] = src[1] + (dst[1] - src[1]) * headEased;
      positions[offset + 5] = src[2] + (dst[2] - src[2]) * headEased;

      const isNegative =
        s.weightedContribution !== null && s.weightedContribution < 0;
      const c =
        s.direction === 'backward' ||
        isNegative ||
        s.targetLayer === outputLayerIdx
          ? OUTPUT_TRAIL_COLOR
          : TRAIL_COLOR;
      // Fading tail (dim) to bright head
      colors[offset] = c.r * 0.08;
      colors[offset + 1] = c.g * 0.08;
      colors[offset + 2] = c.b * 0.08;

      colors[offset + 3] = c.r * s.intensity;
      colors[offset + 4] = c.g * s.intensity;
      colors[offset + 5] = c.b * s.intensity;
    }

    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
  });

  return <lineSegments geometry={geometry} material={material} raycast={() => null} />;
}
