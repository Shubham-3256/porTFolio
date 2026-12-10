import { Html } from '@react-three/drei';
import type { NeuronTrace } from '../engine/model/model.types';
import type { NeuronNode } from '../engine/types';

interface NeuronTooltipProps {
  neuron: NeuronNode;
  neuronTrace?: NeuronTrace;
  totalLayers: number;
}

function fmt(val: number | null | undefined, digits = 4): string {
  if (val === null || val === undefined || !Number.isFinite(val)) return '—';
  return val.toFixed(digits);
}

export function NeuronTooltip({
  neuron,
  neuronTrace,
  totalLayers,
}: NeuronTooltipProps) {
  const isInput = neuron.layerIndex === 0;
  const isOutput = neuron.layerIndex === totalLayers - 1;

  return (
    <Html
      position={neuron.position}
      center={false}
      style={{ pointerEvents: 'none' }}
      zIndexRange={[20, 0]}
    >
      <div className="neuron-tooltip" role="status" aria-live="polite">
        <div className="neuron-tooltip-id">{neuron.id}</div>
        <div className="neuron-tooltip-layer">
          {isOutput
            ? `Output · Class ${neuron.neuronIndex}`
            : `${neuron.layerLabel} · Layer ${neuron.layerIndex}`}
        </div>

        {neuronTrace && (
          <div className="neuron-tooltip-metrics">
            {isInput && (
              <div>Input: {fmt(neuronTrace.activationValue, 3)}</div>
            )}
            {!isInput && !isOutput && (
              <>
                <div>Bias: {fmt(neuronTrace.bias, 3)}</div>
                <div>Weighted Sum (z): {fmt(neuronTrace.weightedSum, 4)}</div>
                <div>
                  ReLU(z): {fmt(neuronTrace.activationValue, 4)}
                </div>
              </>
            )}
            {isOutput && (
              <>
                <div>Logit (z): {fmt(neuronTrace.weightedSum, 4)}</div>
                <div>
                  Softmax: {(neuronTrace.activationValue * 100).toFixed(2)}%
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </Html>
  );
}
