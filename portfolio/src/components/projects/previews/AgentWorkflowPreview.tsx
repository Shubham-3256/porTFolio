'use client';

import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import { useExperimentActive } from '@/components/disciplines/useExperimentActive';
import {
  createWorkflowState,
  stepWorkflowState,
  WORKFLOW_EDGES,
  WORKFLOW_NODES,
  type WorkflowSimulatorState,
} from '@/lib/experiments/agentWorkflow';

interface AgentWorkflowPreviewProps {
  isFilteredOut?: boolean;
}

export function AgentWorkflowPreview({
  isFilteredOut = false,
}: AgentWorkflowPreviewProps) {
  const { containerRef, canRunTimer } = useExperimentActive();
  const [wf, setWf] = useState<WorkflowSimulatorState>(() =>
    createWorkflowState('standard-pipeline'),
  );
  const [running, setRunning] = useState(false);

  const canStep =
    running &&
    canRunTimer &&
    !isFilteredOut &&
    wf.runStatus !== 'completed' &&
    wf.runStatus !== 'failed';

  useEffect(() => {
    if (!canStep) return;
    const id = window.setInterval(() => {
      setWf((prev) => stepWorkflowState(prev));
    }, 450);
    return () => window.clearInterval(id);
  }, [canStep]);

  return (
    <div
      ref={containerRef}
      className="flex flex-col gap-2.5 rounded-sm border border-border bg-bg/75 p-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-wider text-violet">
          Conceptual State-Machine Preview · No Live LLM Execution
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              if (wf.runStatus === 'completed') {
                setWf(createWorkflowState('standard-pipeline'));
              }
              setRunning((r) => !r);
            }}
            aria-pressed={running}
            className="inline-flex min-h-[28px] items-center gap-1 rounded-sm border border-border bg-surface px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-text-secondary transition-colors hover:border-signal hover:text-signal focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            {running ? (
              <>
                <Pause className="h-2.5 w-2.5" aria-hidden="true" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-2.5 w-2.5" aria-hidden="true" />
                <span>Trace</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => setWf((prev) => stepWorkflowState(prev))}
            aria-label="Step agent graph transition"
            className="inline-flex min-h-[28px] items-center rounded-sm border border-border bg-surface px-2 py-0.5 text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            <StepForward className="h-2.5 w-2.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setWf(createWorkflowState('standard-pipeline'));
            }}
            aria-label="Reset conceptual workflow preview"
            className="inline-flex min-h-[28px] items-center rounded-sm border border-border bg-surface px-2 py-0.5 text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            <RotateCcw className="h-2.5 w-2.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <svg
        viewBox="0 0 620 230"
        role="img"
        aria-label="Conceptual LangGraph stateful orchestration DAG from Input Task to Result Aggregator"
        className="h-auto w-full rounded-sm border border-border bg-surface/50"
      >
        {WORKFLOW_EDGES.map((edge) => {
          const from = WORKFLOW_NODES.find((n) => n.id === edge.from)!;
          const to = WORKFLOW_NODES.find((n) => n.id === edge.to)!;
          const isActive = wf.activeEdgeId === edge.id;
          return (
            <line
              key={edge.id}
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              stroke={isActive ? 'var(--color-signal)' : 'var(--color-border-strong)'}
              strokeWidth={isActive ? 2 : 1.1}
              strokeDasharray={edge.isConditional ? '4 3' : undefined}
              opacity={isActive ? 0.95 : 0.45}
            />
          );
        })}

        {WORKFLOW_NODES.map((node) => {
          const st = wf.nodeStatuses[node.id];
          const isCurrent = wf.activeNodeId === node.id;
          const stroke =
            st === 'succeeded' || isCurrent
              ? 'var(--color-signal)'
              : st === 'failed'
                ? 'var(--color-violet)'
                : 'var(--color-border-strong)';

          return (
            <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
              <rect
                x={-48}
                y={-20}
                width={96}
                height={40}
                rx={3}
                fill={
                  isCurrent
                    ? 'var(--color-surface-elevated)'
                    : 'var(--color-surface)'
                }
                stroke={stroke}
                strokeWidth={isCurrent ? 1.8 : 1}
              />
              <text
                y={-2}
                textAnchor="middle"
                fill="var(--color-text-primary)"
                fontSize="9.5"
                fontWeight="600"
                style={{ fontFamily: 'var(--font-space-grotesk), sans-serif' }}
              >
                {node.label}
              </text>
              <text
                y={12}
                textAnchor="middle"
                fill={st === 'succeeded' ? 'var(--color-signal)' : 'var(--color-text-muted)'}
                fontSize="8"
                style={{ fontFamily: 'var(--font-space-mono), monospace' }}
              >
                {st.toUpperCase()}
              </text>
            </g>
          );
        })}
      </svg>

      <p className="font-mono text-[10px] text-text-muted">
        State: <span className="uppercase text-text-primary">{wf.runStatus}</span> ·
        {wf.logs[wf.logs.length - 1]?.event || 'Press Trace or Step to step FastAPI -> LangGraph orchestration states.'}
      </p>
    </div>
  );
}
