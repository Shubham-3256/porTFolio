import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { ThemeMode } from '../config/visual.config';
import { createSeededRng } from '../engine/model/initialization';

interface NeuralAtmosphereProps {
  theme: ThemeMode;
  particleCount: number;
  enabled: boolean;
}

export function NeuralAtmosphere({
  theme,
  particleCount,
  enabled,
}: NeuralAtmosphereProps) {
  const { geometry, material } = useMemo(() => {
    const count = Math.max(1, particleCount);
    const positions = new Float32Array(count * 3);
    const rng = createSeededRng(9001);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rng() - 0.5) * 34;
      positions[i * 3 + 1] = (rng() - 0.5) * 20;
      positions[i * 3 + 2] = (rng() - 0.5) * 22 - 4;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      color: theme === 'dark' ? '#38BDF8' : '#004AC6',
      size: 0.045,
      transparent: true,
      opacity: theme === 'dark' ? 0.18 : 0.12,
      depthWrite: false,
      sizeAttenuation: true,
    });

    return { geometry: geo, material: mat };
  }, [particleCount]);

  useEffect(() => {
    material.color.set(theme === 'dark' ? '#38BDF8' : '#004AC6');
    material.opacity = theme === 'dark' ? 0.18 : 0.12;
  }, [theme, material]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  if (!enabled || particleCount <= 0) return null;

  return <points geometry={geometry} material={material} raycast={() => null} />;
}
