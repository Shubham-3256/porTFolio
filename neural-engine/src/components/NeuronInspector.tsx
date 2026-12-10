import { useState } from 'react';
import type { ForwardPassTrace } from '../engine/model/model.types';
import type { PropagationPhase } from '../engine/signal.types';
import type { NetworkTopology } from '../engine/types';
import { ConnectionInspector } from './ConnectionInspector';

interface NeuronInspectorProps {
  neuronIndex: number;
  topology: NetworkTopology;
  trace: ForwardPassTrace;
  phase: PropagationPhase;
  inspectedConnectionIndex: number | null;
  onSelectConnection: (connIndex: number | null) => void;
  onOpenInputEditor: () => void;
  onClose: () => void;
}

const LAYER_REVEAL_ORDER: Record<PropagationPhase, number> = {
  Idle: -1,
  Input: 0,
  Propagating: 1,
  'Hidden layer processing': 3,
  Output: 4,
  Backpropagating: 4,
  'Cycle complete': 4,
};

export function NeuronInspector({
  neuronIndex,
  topology,
  trace,
  phase,
  inspectedConnectionIndex,
  onSelectConnection,
  onOpenInputEditor,
  onClose,
}: NeuronInspectorProps) {
  const [showBreakdown, setShowBreakdown] = useState(false);

  const neuron = topology.neurons[neuronIndex];
  const nTrace = trace.neuronTraces[neuronIndex];
  const adj = topology.adjacencyByNeuronIndex[neuronIndex];
  if (!neuron || !nTrace || !adj) return null;

  const isInput = neuron.layerIndex === 0;
  const isOutput = neuron.layerIndex === topology.layers.length - 1;
  const isRevealed = LAYER_REVEAL_ORDER[phase] >= neuron.layerIndex;
  const incomingIndices = adj.incomingConnectionIndices;

  const inspectedConnTrace =
    inspectedConnectionIndex !== null
      ? trace.connectionTraces[inspectedConnectionIndex]
      : null;

  return (
    <aside className="neuron-inspector" aria-label="Mathematical Neuron Inspector">
      <div className="input-panel-header">
        <div>
          <div className="input-panel-title">{neuron.id}</div>
          <div className="neuron-inspector-sub">
            {isOutput
              ? `Output · Class ${neuron.neuronIndex}`
              : `${neuron.layerLabel} · Layer ${neuron.layerIndex}`}
            {' · '}
            {isRevealed ? 'Revealed' : 'Pending'}
          </div>
        </div>
        <button
          type="button"
          className="hud-button hud-button-xs"
          onClick={onClose}
        >
          Close
        </button>
      </div>

      <div className="inspector-metrics">
        {isInput && (
          <>
            <div>
              <span>Input Value</span>
              <strong>{nTrace.activationValue.toFixed(4)}</strong>
            </div>
            <div>
              <span>Outgoing</span>
              <strong>{adj.outgoingConnectionIndices.length}</strong>
            </div>
          </>
        )}

        {!isInput && !isOutput && (
          <>
            <div>
              <span>Bias (b)</span>
              <strong>{(nTrace.bias ?? 0).toFixed(4)}</strong>
            </div>
            <div>
              <span>Incoming</span>
              <strong>{incomingIndices.length}</strong>
            </div>
            <div>
              <span>Weighted Sum (z)</span>
              <strong>{(nTrace.weightedSum ?? 0).toFixed(4)}</strong>
            </div>
            <div>
              <span>ReLU(z)</span>
              <strong>{nTrace.activationValue.toFixed(4)}</strong>
            </div>
          </>
        )}

        {isOutput && (
          <>
            <div>
              <span>Logit (z)</span>
              <strong>{(nTrace.weightedSum ?? 0).toFixed(4)}</strong>
            </div>
            <div>
              <span>Softmax</span>
              <strong>{(nTrace.activationValue * 100).toFixed(2)}%</strong>
            </div>
            <div>
              <span>Status</span>
              <strong>
                {trace.predictedClass === neuron.neuronIndex
                  ? 'Predicted Class'
                  : 'Non-max'}
              </strong>
            </div>
          </>
        )}
      </div>

      {isInput && (
        <button
          type="button"
          className="hud-button hud-button-xs"
          onClick={onOpenInputEditor}
        >
          Edit Input in Panel
        </button>
      )}

      {!isInput && incomingIndices.length > 0 && (
        <div className="inspector-breakdown">
          <button
            type="button"
            className="hud-button hud-button-xs"
            onClick={() => setShowBreakdown((p) => !p)}
            aria-expanded={showBreakdown}
          >
            {showBreakdown ? 'Hide' : 'Show'} Incoming Weights ({incomingIndices.length})
          </button>

          {showBreakdown && (
            <div className="breakdown-list">
              {incomingIndices.map((connIdx) => {
                const cTrace = trace.connectionTraces[connIdx];
                const srcId = topology.neurons[cTrace.sourceIndex]?.id ?? '';
                const isSelected = inspectedConnectionIndex === connIdx;
                return (
                  <button
                    key={cTrace.id}
                    type="button"
                    className={`breakdown-item ${isSelected ? 'breakdown-item-active' : ''}`}
                    onClick={() =>
                      onSelectConnection(isSelected ? null : connIdx)
                    }
                  >
                    <span>{srcId}</span>
                    <span>
                      {cTrace.weightedContribution >= 0 ? '+' : ''}
                      {cTrace.weightedContribution.toFixed(3)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {inspectedConnTrace && (
        <ConnectionInspector
          connectionTrace={inspectedConnTrace}
          sourceActivation={
            trace.neuronTraces[inspectedConnTrace.sourceIndex]?.activationValue ?? 0
          }
          topology={topology}
          onClose={() => onSelectConnection(null)}
        />
      )}
    </aside>
  );
}
