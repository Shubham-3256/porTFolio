import type { ConnectionTrace } from '../engine/model/model.types';
import type { NetworkTopology } from '../engine/types';

interface ConnectionInspectorProps {
  connectionTrace: ConnectionTrace;
  sourceActivation: number;
  topology: NetworkTopology;
  onClose: () => void;
}

export function ConnectionInspector({
  connectionTrace,
  sourceActivation,
  topology,
  onClose,
}: ConnectionInspectorProps) {
  const srcId = topology.neurons[connectionTrace.sourceIndex]?.id ?? '—';
  const dstId = topology.neurons[connectionTrace.targetIndex]?.id ?? '—';
  const isPositive = connectionTrace.weight >= 0;

  return (
    <div className="connection-inspector">
      <div className="inspector-subheader">
        <span>Connection {connectionTrace.id}</span>
        <button
          type="button"
          className="hud-button hud-button-xs"
          onClick={onClose}
        >
          Close
        </button>
      </div>
      <div className="inspector-metrics">
        <div>
          <span>Source</span>
          <strong>{srcId}</strong>
        </div>
        <div>
          <span>Target</span>
          <strong>{dstId}</strong>
        </div>
        <div>
          <span>Weight (w)</span>
          <strong>
            {connectionTrace.weight.toFixed(4)} ({isPositive ? '+' : '−'})
          </strong>
        </div>
        <div>
          <span>Source Act (a)</span>
          <strong>{sourceActivation.toFixed(4)}</strong>
        </div>
        <div>
          <span>Contribution (w·a)</span>
          <strong>{connectionTrace.weightedContribution.toFixed(4)}</strong>
        </div>
      </div>
    </div>
  );
}
