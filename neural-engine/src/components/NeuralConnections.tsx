import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { THEME_PALETTES, ThemeMode } from '../config/visual.config';
import type { ConnectionTrace } from '../engine/model/model.types';
import type { NetworkTopology } from '../engine/types';

export type ConnectionDisplayMode = 'full' | 'significant' | 'active';

interface NeuralConnectionsProps {
  topology: NetworkTopology;
  connectionTraces?: readonly ConnectionTrace[];
  connectionMode?: ConnectionDisplayMode;
  activeNeuronIndex: number | null;
  inspectedConnectionIndex?: number | null;
  theme: ThemeMode;
  reducedMotion: boolean;
}

const BASE_COLOR = new THREE.Color();
const HIGHLIGHT_COLOR = new THREE.Color();
const NEGATIVE_COLOR = new THREE.Color();
const DIM_COLOR = new THREE.Color();

export function NeuralConnections({
  topology,
  connectionTraces,
  connectionMode = 'full',
  activeNeuronIndex,
  inspectedConnectionIndex = null,
  theme,
  reducedMotion,
}: NeuralConnectionsProps) {
  const palette = THEME_PALETTES[theme];
  const connectionCount = topology.connections.length;
  const activeSetRef = useRef<Set<number> | null>(null);

  useEffect(() => {
    if (inspectedConnectionIndex !== null) {
      activeSetRef.current = new Set<number>([inspectedConnectionIndex]);
    } else if (activeNeuronIndex === null) {
      activeSetRef.current = null;
    } else {
      const adjacency = topology.adjacencyByNeuronIndex[activeNeuronIndex];
      activeSetRef.current = new Set<number>([
        ...adjacency.incomingConnectionIndices,
        ...adjacency.outgoingConnectionIndices,
      ]);
    }
  }, [topology, activeNeuronIndex, inspectedConnectionIndex]);

  const { geometry, material } = useMemo(() => {
    const positions = new Float32Array(connectionCount * 2 * 3);
    const colors = new Float32Array(connectionCount * 2 * 3);

    BASE_COLOR.set(palette.connectionBase);

    for (let i = 0; i < connectionCount; i++) {
      const conn = topology.connections[i];
      const src = topology.neurons[conn.sourceIndex].position;
      const dst = topology.neurons[conn.targetIndex].position;

      const pOffset = i * 6;
      positions[pOffset] = src[0];
      positions[pOffset + 1] = src[1];
      positions[pOffset + 2] = src[2];

      positions[pOffset + 3] = dst[0];
      positions[pOffset + 4] = dst[1];
      positions[pOffset + 5] = dst[2];

      colors[pOffset] = BASE_COLOR.r;
      colors[pOffset + 1] = BASE_COLOR.g;
      colors[pOffset + 2] = BASE_COLOR.b;
      colors[pOffset + 3] = BASE_COLOR.r;
      colors[pOffset + 4] = BASE_COLOR.g;
      colors[pOffset + 5] = BASE_COLOR.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: palette.connectionBaseOpacity,
      depthWrite: false,
      blending: theme === 'dark' ? THREE.AdditiveBlending : THREE.NormalBlending,
    });

    return { geometry: geo, material: mat };
  }, [topology, connectionCount]);

  useEffect(() => {
    material.blending =
      theme === 'dark' ? THREE.AdditiveBlending : THREE.NormalBlending;
    material.needsUpdate = true;
  }, [theme, material]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((_, delta) => {
    const colorAttr = geometry.getAttribute('color') as THREE.BufferAttribute;
    const colors = colorAttr.array as Float32Array;
    const lerpFactor = reducedMotion ? 1 : Math.min(1, delta * 9);

    BASE_COLOR.set(palette.connectionBase);
    HIGHLIGHT_COLOR.set(palette.connectionHighlight);
    NEGATIVE_COLOR.set(theme === 'dark' ? '#8B5CF6' : '#6A1EDB');
    DIM_COLOR.set(palette.connectionDim);

    const activeSet = activeSetRef.current;
    const targetOpacity =
      activeSet !== null
        ? palette.connectionHighlightOpacity
        : connectionMode === 'significant'
          ? palette.connectionBaseOpacity * 2.1
          : connectionMode === 'active'
            ? palette.connectionBaseOpacity * 2.5
            : palette.connectionBaseOpacity;

    let needsUpdate = false;
    if (Math.abs(material.opacity - targetOpacity) > 0.001) {
      material.opacity = THREE.MathUtils.lerp(
        material.opacity,
        targetOpacity,
        lerpFactor,
      );
      needsUpdate = true;
    }

    for (let i = 0; i < connectionCount; i++) {
      const offset = i * 6;
      const cTrace = connectionTraces?.[i];
      const mag = cTrace?.visualIntensity ?? 0.4;
      const isNeg = cTrace ? cTrace.weightedContribution < 0 : false;

      let tr: number;
      let tg: number;
      let tb: number;

      if (activeSet !== null) {
        if (activeSet.has(i)) {
          const activeColor = isNeg ? NEGATIVE_COLOR : HIGHLIGHT_COLOR;
          tr = activeColor.r;
          tg = activeColor.g;
          tb = activeColor.b;
        } else {
          const dimFactor = theme === 'dark' ? 0.08 : 0.2;
          tr = DIM_COLOR.r * dimFactor;
          tg = DIM_COLOR.g * dimFactor;
          tb = DIM_COLOR.b * dimFactor;
        }
      } else if (connectionMode === 'significant') {
        if (mag >= 0.34) {
          const c = isNeg ? NEGATIVE_COLOR : HIGHLIGHT_COLOR;
          const strength = 0.25 + mag * 0.65;
          tr = c.r * strength;
          tg = c.g * strength;
          tb = c.b * strength;
        } else {
          const faint = theme === 'dark' ? 0.12 : 0.18;
          tr = BASE_COLOR.r * faint;
          tg = BASE_COLOR.g * faint;
          tb = BASE_COLOR.b * faint;
        }
      } else if (connectionMode === 'active') {
        if (mag >= 0.52) {
          const c = isNeg ? NEGATIVE_COLOR : HIGHLIGHT_COLOR;
          tr = c.r * (0.35 + mag * 0.6);
          tg = c.g * (0.35 + mag * 0.6);
          tb = c.b * (0.35 + mag * 0.6);
        } else {
          const faint = theme === 'dark' ? 0.05 : 0.1;
          tr = BASE_COLOR.r * faint;
          tg = BASE_COLOR.g * faint;
          tb = BASE_COLOR.b * faint;
        }
      } else {
        // Full Network mode: show all 672 edges cleanly with subtle weight emphasis
        const weightFactor = 0.55 + mag * 0.65;
        tr = BASE_COLOR.r * weightFactor;
        tg = BASE_COLOR.g * weightFactor;
        tb = BASE_COLOR.b * weightFactor;
      }

      const nr = THREE.MathUtils.lerp(colors[offset], tr, lerpFactor);
      const ng = THREE.MathUtils.lerp(colors[offset + 1], tg, lerpFactor);
      const nb = THREE.MathUtils.lerp(colors[offset + 2], tb, lerpFactor);

      if (
        Math.abs(nr - colors[offset]) > 0.0008 ||
        Math.abs(ng - colors[offset + 1]) > 0.0008 ||
        Math.abs(nb - colors[offset + 2]) > 0.0008
      ) {
        needsUpdate = true;
      }

      colors[offset] = nr;
      colors[offset + 1] = ng;
      colors[offset + 2] = nb;
      colors[offset + 3] = nr;
      colors[offset + 4] = ng;
      colors[offset + 5] = nb;
    }

    if (needsUpdate) {
      colorAttr.needsUpdate = true;
    }
  });

  return <lineSegments geometry={geometry} material={material} raycast={() => null} />;
}
