'use client';

import { useEffect, useState } from 'react';
import { Check, Pause, Play, StepForward, X } from 'lucide-react';
import {
  createWorkflowState,
  stepWorkflowState,
  WORKFLOW_EDGES,
  WORKFLOW_NODES,
  WORKFLOW_SCENARIOS,
  type WorkflowNodeId,
  type WorkflowNodeStatus,
  type WorkflowScenarioId,
  type WorkflowSimulatorState,
} from '@/lib/experiments/agentWorkflow';
import {
  ExperimentControlButton,
  ExperimentResetButton,
} from './ExperimentControls';
import { ExperimentMetrics } from './ExperimentMetrics';
import { useExperimentActive } from './useExperimentActive';

const NODE_WIDTH = 104;
const NODE_HEIGHT = 44;

function getNodeColors(status: WorkflowNodeStatus, isActiveNode: boolean) {
  if (isActiveNode && status === 'failed') {
    return { stroke: '#F43F5E', fill: 'rgba(244, 63, 94, 0.14)', text: '#F43F5E' };
  }
  if (status === 'failed') {
    return { stroke: '#E11D48', fill: 'rgba(225, 29, 72, 0.10)', text: '#E11D48' };
  }
  if (isActiveNode) {
    return {
      stroke: 'var(--color-signal)',
      fill: 'rgba(6, 182, 212, 0.14)',
      text: 'var(--color-signal)',
    };
  }
  if (status === 'succeeded') {
    return {
      stroke: 'var(--color-accent)',
      fill: 'rgba(37, 99, 235, 0.10)',
      text: 'var(--color-accent)',
    };
  }
  if (status === 'skipped') {
    return {
      stroke: 'var(--color-border)',
      fill: 'transparent',
      text: 'var(--color-text-muted)',
    };
  }
  return {
    stroke: 'var(--color-border-strong)',
    fill: 'var(--color-surface)',
    text: 'var(--color-text-secondary)',
  };
}

export function AgentWorkflowExperiment() {
  const { containerRef, canRunTimer, canAnimate } = useExperimentActive();

  const [scenarioId, setScenarioId] =
    useState<WorkflowScenarioId>('standard-pipeline');
  const [simState, setSimState] = useState<WorkflowSimulatorState>(() =>
    createWorkflowState('standard-pipeline'),
  );
  const [isPlaying, setIsPlaying] = useState(false);

  const activeScenario =
    WORKFLOW_SCENARIOS.find((s) => s.id === scenarioId) ?? WORKFLOW_SCENARIOS[0];

  // Auto-advance workflow deterministically while running and visible in viewport
  useEffect(() => {
    if (!isPlaying || !canRunTimer) return;
    if (
      simState.runStatus === 'completed' ||
      simState.runStatus === 'failed'
    ) {
      setIsPlaying(false);
      return;
    }

    const timer = window.setInterval(() => {
      setSimState((prev) => {
        const next = stepWorkflowState(prev);
        if (next.runStatus === 'completed' || next.runStatus === 'failed') {
          setIsPlaying(false);
        }
        return next;
      });
    }, 620);

    return () => window.clearInterval(timer);
  }, [isPlaying, canRunTimer, simState.runStatus]);

  const handleSelectScenario = (nextId: WorkflowScenarioId) => {
    setIsPlaying(false);
    setScenarioId(nextId);
    setSimState(createWorkflowState(nextId));
  };

  const handleStep = () => {
    setIsPlaying(false);
    setSimState((prev) => stepWorkflowState(prev));
  };

  const handleToggleRun = () => {
    if (
      simState.runStatus === 'completed' ||
      simState.runStatus === 'failed'
    ) {
      setSimState(createWorkflowState(scenarioId));
      setIsPlaying(true);
      return;
    }
    setIsPlaying((prev) => !prev);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setSimState(createWorkflowState(scenarioId));
  };

  const nodeLookup = new Map<WorkflowNodeId, (typeof WORKFLOW_NODES)[number]>();
  for (const n of WORKFLOW_NODES) nodeLookup.set(n.id, n);

  const completedCount = Object.values(simState.nodeStatuses).filter(
    (s) => s === 'succeeded',
  ).length;

  return (
    <div ref={containerRef} className="flex flex-col gap-4">
      {/* Deterministic Scenario Selector */}
      <div className="flex flex-wrap items-center gap-2">
        {WORKFLOW_SCENARIOS.map((sc) => {
          const active = sc.id === scenarioId;
          return (
            <button
              key={sc.id}
              type="button"
              aria-pressed={active}
              onClick={() => handleSelectScenario(sc.id)}
              className={`min-h-[34px] rounded-sm border px-2.5 py-1 font-mono text-[11px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                active
                  ? 'border-accent-fill bg-accent-fill text-accent-foreground'
                  : 'border-border bg-bg text-text-secondary hover:border-border-strong hover:text-text-primary'
              }`}
            >
              {sc.label}
            </button>
          );
        })}
      </div>

      {/* Directed Workflow Graph SVG */}
      <div className="overflow-hidden rounded-sm border border-border bg-bg">
        <svg
          role="img"
          aria-label="Agentic finite-state workflow graph showing Input Task, Planner, Research Agent, Tool Execution, Analysis Agent, and Result Aggregator"
          viewBox="0 0 620 238"
          className="block h-auto w-full select-none"
        >
          <defs>
            <marker
              id="wf-arrow"
              markerWidth="7"
              markerHeight="7"
              refX="6"
              refY="3.5"
              orient="auto"
            >
              <polygon points="0 0, 7 3.5, 0 7" fill="var(--color-text-muted)" />
            </marker>
            <marker
              id="wf-arrow-active"
              markerWidth="7"
              markerHeight="7"
              refX="6"
              refY="3.5"
              orient="auto"
            >
              <polygon points="0 0, 7 3.5, 0 7" fill="var(--color-signal)" />
            </marker>
          </defs>

          {/* Workflow transitions */}
          {WORKFLOW_EDGES.map((edge) => {
            const src = nodeLookup.get(edge.from);
            const dst = nodeLookup.get(edge.to);
            if (!src || !dst) return null;

            const isEdgeActive = simState.activeEdgeId === edge.id;
            const curveShift = edge.id === 'tool->research' ? -24 : 0;
            const mx = (src.x + dst.x) * 0.5 + curveShift;
            const my = (src.y + dst.y) * 0.5;
            const d = `M ${src.x} ${src.y} Q ${mx} ${my} ${dst.x} ${dst.y}`;

            return (
              <g key={edge.id}>
                <path
                  d={d}
                  fill="none"
                  stroke={
                    isEdgeActive
                      ? 'var(--color-signal)'
                      : 'var(--color-border-strong)'
                  }
                  strokeWidth={isEdgeActive ? 2.2 : 1.1}
                  strokeDasharray={edge.isConditional ? '4 3' : undefined}
                  markerEnd={
                    isEdgeActive ? 'url(#wf-arrow-active)' : 'url(#wf-arrow)'
                  }
                  opacity={isEdgeActive ? 1 : 0.65}
                  className={
                    canAnimate && isEdgeActive ? 'transition-all duration-200' : undefined
                  }
                />
                {edge.label && (
                  <text
                    x={mx}
                    y={my - 6}
                    textAnchor="middle"
                    className="font-mono text-[8.5px]"
                    fill={isEdgeActive ? 'var(--color-signal)' : 'var(--color-text-muted)'}
                  >
                    {edge.label}
                  </text>
                )}
              </g>
            );
          })}

          {/* 6 Architecture Nodes */}
          {WORKFLOW_NODES.map((node) => {
            const st = simState.nodeStatuses[node.id];
            const isActive = simState.activeNodeId === node.id;
            const palette = getNodeColors(st, isActive);

            return (
              <g
                key={node.id}
                transform={`translate(${node.x - NODE_WIDTH / 2}, ${node.y - NODE_HEIGHT / 2})`}
              >
                <rect
                  width={NODE_WIDTH}
                  height={NODE_HEIGHT}
                  rx={3}
                  fill="var(--color-bg)"
                  stroke="var(--color-border)"
                  strokeWidth={1}
                />
                <rect
                  width={NODE_WIDTH}
                  height={NODE_HEIGHT}
                  rx={3}
                  fill={palette.fill}
                  stroke={palette.stroke}
                  strokeWidth={isActive ? 1.8 : 1.1}
                  strokeDasharray={st === 'skipped' ? '3 3' : undefined}
                />
                <text
                  x={NODE_WIDTH / 2}
                  y={19}
                  textAnchor="middle"
                  className="font-mono text-[9.5px] font-bold"
                  fill="var(--color-text-primary)"
                >
                  {node.label}
                </text>
                <text
                  x={NODE_WIDTH / 2}
                  y={33}
                  textAnchor="middle"
                  className="font-mono text-[8.5px] uppercase"
                  fill={palette.text}
                >
                  {isActive && st !== 'failed' ? 'active' : st}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <ExperimentMetrics
        columns={4}
        metrics={[
          {
            label: 'Status',
            value: simState.runStatus.toUpperCase(),
            tone:
              simState.runStatus === 'failed'
                ? 'violet'
                : simState.runStatus === 'completed'
                  ? 'signal'
                  : 'accent',
          },
          {
            label: 'Step',
            value: `${simState.stepIndex} / ${activeScenario.steps.length}`,
            tone: 'default',
          },
          {
            label: 'Active Node',
            value: simState.activeNodeId
              ? nodeLookup.get(simState.activeNodeId)?.label ?? '—'
              : 'Idle',
            tone: 'signal',
          },
          {
            label: 'Succeeded',
            value: `${completedCount} / 6`,
            tone: 'accent',
          },
        ]}
      />

      {/* Execution Event Log */}
      <div className="rounded-sm border border-border bg-bg/70 p-3">
        <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-text-muted">
          <span>Deterministic State Transition Log</span>
          <span>{activeScenario.summary}</span>
        </div>

        <div className="max-h-[120px] space-y-1 overflow-y-auto font-mono text-[11px]">
          {simState.logs.length === 0 ? (
            <div className="text-text-muted">
              Press Run Workflow or Step to inspect deterministic transitions.
            </div>
          ) : (
            simState.logs.map((entry) => (
              <div
                key={entry.seq}
                className="flex items-start gap-2 border-b border-border/50 pb-1 last:border-b-0"
              >
                <span className="mt-0.5 shrink-0">
                  {entry.outcome === 'succeeded' ? (
                    <Check className="h-3 w-3 text-signal" aria-hidden="true" />
                  ) : (
                    <X className="h-3 w-3 text-rose-500" aria-hidden="true" />
                  )}
                </span>
                <span className="shrink-0 text-text-muted">
                  #{entry.seq} [{entry.nodeLabel}]
                </span>
                <span className="text-text-secondary">{entry.event}</span>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <ExperimentControlButton variant="primary" onClick={handleToggleRun}>
            {isPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {simState.runStatus === 'completed' ||
                  simState.runStatus === 'failed'
                    ? 'Replay Workflow'
                    : 'Run Workflow'}
                </span>
              </>
            )}
          </ExperimentControlButton>

          <ExperimentControlButton
            onClick={handleStep}
            disabled={
              simState.runStatus === 'completed' ||
              simState.runStatus === 'failed'
            }
          >
            <StepForward className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Step</span>
          </ExperimentControlButton>
        </div>

        <ExperimentResetButton onReset={handleReset} />
      </div>
    </div>
  );
}
