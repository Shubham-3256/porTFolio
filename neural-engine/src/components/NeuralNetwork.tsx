import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ThemeMode, VISUAL_CONFIG } from '../config/visual.config';
import type { NetworkTopology } from '../engine/types';
import type { PropagationControls } from '../hooks/usePropagation';
import {
  NeuralConnections,
  type ConnectionDisplayMode,
} from './NeuralConnections';
import { NeuralSignals } from './NeuralSignals';
import { NeuronLayer } from './NeuronLayer';
import { NeuronTooltip } from './NeuronTooltip';
import { SignalTrails } from './SignalTrails';

interface NeuralNetworkProps {
  topology: NetworkTopology;
  propagation: PropagationControls;
  connectionMode: ConnectionDisplayMode;
  hoveredIndex: number | null;
  selectedIndex: number | null;
  inspectedConnectionIndex: number | null;
  theme: ThemeMode;
  haloEnabled?: boolean;
  reducedMotion: boolean;
  onHoverChange: (index: number | null) => void;
  onSelectChange: (index: number | null) => void;
}

export function NeuralNetwork({
  topology,
  propagation,
  connectionMode,
  hoveredIndex,
  selectedIndex,
  inspectedConnectionIndex,
  theme,
  haloEnabled = true,
  reducedMotion,
  onHoverChange,
  onSelectChange,
}: NeuralNetworkProps) {
  const groupRef = useRef<THREE.Group>(null);
  const activeNeuronIndex = hoveredIndex ?? selectedIndex;
  const activeNeuron =
    activeNeuronIndex !== null ? topology.neurons[activeNeuronIndex] : null;

  useFrame(({ clock }, delta) => {
    const clampedDelta = Math.min(delta, 0.05);
    const shouldStep =
      propagation.isPlaying && !propagation.isDocumentHidden && !reducedMotion;

    if (shouldStep) {
      propagation.scheduler.step(
        clampedDelta * propagation.speed,
        true,
        propagation.loop,
        propagation.setPhase,
      );
    }

    if (reducedMotion || !groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.rotation.y =
      Math.sin(t * VISUAL_CONFIG.camera.idleDriftSpeed) * 0.032;
    groupRef.current.position.y =
      Math.sin(t * VISUAL_CONFIG.camera.idleDriftSpeed * 1.4) *
      VISUAL_CONFIG.camera.idleDriftAmplitude;
  });

  return (
    <group ref={groupRef}>
      <NeuralConnections
        topology={topology}
        connectionTraces={propagation.scheduler.trace.connectionTraces}
        connectionMode={connectionMode}
        activeNeuronIndex={activeNeuronIndex}
        inspectedConnectionIndex={inspectedConnectionIndex}
        theme={theme}
        reducedMotion={reducedMotion}
      />
      <SignalTrails scheduler={propagation.scheduler} theme={theme} />
      <NeuralSignals scheduler={propagation.scheduler} theme={theme} />
      <NeuronLayer
        topology={topology}
        neuronActivations={propagation.scheduler.neuronActivations}
        hoveredIndex={hoveredIndex}
        selectedIndex={selectedIndex}
        theme={theme}
        haloEnabled={haloEnabled}
        reducedMotion={reducedMotion}
        onHoverChange={onHoverChange}
        onSelectChange={onSelectChange}
      />
      {activeNeuron && (
        <NeuronTooltip
          neuron={activeNeuron}
          neuronTrace={
            activeNeuronIndex !== null
              ? propagation.scheduler.trace.neuronTraces[activeNeuronIndex]
              : undefined
          }
          totalLayers={topology.layers.length}
        />
      )}
    </group>
  );
}
