export type WorkflowNodeId =
  | 'input'
  | 'planner'
  | 'research'
  | 'analysis'
  | 'tool'
  | 'aggregator';

export type WorkflowNodeStatus =
  | 'pending'
  | 'active'
  | 'succeeded'
  | 'failed'
  | 'skipped';

export type WorkflowRunStatus =
  | 'idle'
  | 'running'
  | 'paused'
  | 'completed'
  | 'failed';

export type WorkflowScenarioId =
  | 'standard-pipeline'
  | 'conditional-retry'
  | 'tool-timeout-failure';

export interface WorkflowNodeMeta {
  readonly id: WorkflowNodeId;
  readonly label: string;
  readonly role: string;
  readonly x: number;
  readonly y: number;
}

export interface WorkflowTransitionSpec {
  readonly from: WorkflowNodeId | null;
  readonly target: WorkflowNodeId;
  readonly edgeId: string | null;
  readonly outcome: 'succeeded' | 'failed';
  readonly event: string;
  readonly markSkipped?: readonly WorkflowNodeId[];
}

export interface WorkflowScenarioSpec {
  readonly id: WorkflowScenarioId;
  readonly label: string;
  readonly summary: string;
  readonly expectedTerminal: 'completed' | 'failed';
  readonly steps: readonly WorkflowTransitionSpec[];
}

export interface WorkflowLogEntry {
  readonly seq: number;
  readonly nodeId: WorkflowNodeId;
  readonly nodeLabel: string;
  readonly outcome: 'succeeded' | 'failed';
  readonly event: string;
}

export interface WorkflowSimulatorState {
  readonly scenarioId: WorkflowScenarioId;
  readonly runStatus: WorkflowRunStatus;
  readonly stepIndex: number;
  readonly activeNodeId: WorkflowNodeId | null;
  readonly activeEdgeId: string | null;
  readonly nodeStatuses: Readonly<Record<WorkflowNodeId, WorkflowNodeStatus>>;
  readonly logs: readonly WorkflowLogEntry[];
}

export const WORKFLOW_NODES: readonly WorkflowNodeMeta[] = [
  { id: 'input', label: 'Input Task', role: 'Task envelope & constraints', x: 66, y: 120 },
  { id: 'planner', label: 'Planner', role: 'Decompose execution steps', x: 184, y: 120 },
  { id: 'research', label: 'Research Agent', role: 'Gather structured context', x: 306, y: 58 },
  { id: 'analysis', label: 'Analysis Agent', role: 'Synthesize & score evidence', x: 432, y: 120 },
  { id: 'tool', label: 'Tool Execution', role: 'Run deterministic validator', x: 306, y: 186 },
  { id: 'aggregator', label: 'Result Aggregator', role: 'Emit final trace summary', x: 554, y: 120 },
];

export interface WorkflowEdgeMeta {
  readonly id: string;
  readonly from: WorkflowNodeId;
  readonly to: WorkflowNodeId;
  readonly isConditional?: boolean;
  readonly label?: string;
}

export const WORKFLOW_EDGES: readonly WorkflowEdgeMeta[] = [
  { id: 'input->planner', from: 'input', to: 'planner' },
  { id: 'planner->research', from: 'planner', to: 'research' },
  { id: 'research->tool', from: 'research', to: 'tool' },
  { id: 'tool->research', from: 'tool', to: 'research', isConditional: true, label: 'retry' },
  { id: 'tool->analysis', from: 'tool', to: 'analysis' },
  { id: 'research->analysis', from: 'research', to: 'analysis' },
  { id: 'analysis->aggregator', from: 'analysis', to: 'aggregator' },
  { id: 'tool->aggregator', from: 'tool', to: 'aggregator', isConditional: true, label: 'abort' },
];

export const WORKFLOW_SCENARIOS: readonly WorkflowScenarioSpec[] = [
  {
    id: 'standard-pipeline',
    label: 'Standard Synthesis (Success)',
    summary: 'Nominal acyclic pass through planner, retrieval, tool check, analysis, and aggregation.',
    expectedTerminal: 'completed',
    steps: [
      {
        from: null,
        target: 'input',
        edgeId: null,
        outcome: 'succeeded',
        event: 'Validated task schema and latency budget (500ms mock quota).',
      },
      {
        from: 'input',
        target: 'planner',
        edgeId: 'input->planner',
        outcome: 'succeeded',
        event: 'Generated 4-stage DAG: retrieve -> validate -> analyze -> summarize.',
      },
      {
        from: 'planner',
        target: 'research',
        edgeId: 'planner->research',
        outcome: 'succeeded',
        event: 'Retrieved 3 synthetic candidate records with complete metadata.',
      },
      {
        from: 'research',
        target: 'tool',
        edgeId: 'research->tool',
        outcome: 'succeeded',
        event: 'Deterministic Python AST/schema tool passed all integrity checks.',
      },
      {
        from: 'tool',
        target: 'analysis',
        edgeId: 'tool->analysis',
        outcome: 'succeeded',
        event: 'Computed ranked variance scores and confidence intervals locally.',
      },
      {
        from: 'analysis',
        target: 'aggregator',
        edgeId: 'analysis->aggregator',
        outcome: 'succeeded',
        event: 'Packaged structured report and halted cleanly.',
      },
    ],
  },
  {
    id: 'conditional-retry',
    label: 'Conditional Branch Retry (Recovery)',
    summary: 'Tool validator rejects initial sparse batch, conditionally routing back before analysis.',
    expectedTerminal: 'completed',
    steps: [
      {
        from: null,
        target: 'input',
        edgeId: null,
        outcome: 'succeeded',
        event: 'Accepted multi-source synthesis task with strict schema invariant.',
      },
      {
        from: 'input',
        target: 'planner',
        edgeId: 'input->planner',
        outcome: 'succeeded',
        event: 'Scheduled research retrieval with conditional retry budget = 1.',
      },
      {
        from: 'planner',
        target: 'research',
        edgeId: 'planner->research',
        outcome: 'succeeded',
        event: 'Initial retrieval pass returned incomplete metric keys.',
      },
      {
        from: 'research',
        target: 'tool',
        edgeId: 'research->tool',
        outcome: 'failed',
        event: 'Validator flagged missing baseline column -> routing conditional retry.',
      },
      {
        from: 'tool',
        target: 'research',
        edgeId: 'tool->research',
        outcome: 'succeeded',
        event: 'Re-queried narrowed scope and recovered required baseline metrics.',
      },
      {
        from: 'research',
        target: 'analysis',
        edgeId: 'research->analysis',
        outcome: 'succeeded',
        event: 'Verified recovered payload and completed statistical comparison.',
      },
      {
        from: 'analysis',
        target: 'aggregator',
        edgeId: 'analysis->aggregator',
        outcome: 'succeeded',
        event: 'Merged retry diagnostics into verified final workflow output.',
      },
    ],
  },
  {
    id: 'tool-timeout-failure',
    label: 'Validator Timeout (Graceful Failure)',
    summary: 'Simulated external tool timeout aborts downstream analysis and routes degraded trace.',
    expectedTerminal: 'failed',
    steps: [
      {
        from: null,
        target: 'input',
        edgeId: null,
        outcome: 'succeeded',
        event: 'Initialized deterministic run with strict tool timeout invariant.',
      },
      {
        from: 'input',
        target: 'planner',
        edgeId: 'input->planner',
        outcome: 'succeeded',
        event: 'Planned retrieval + external validator execution sequence.',
      },
      {
        from: 'planner',
        target: 'research',
        edgeId: 'planner->research',
        outcome: 'succeeded',
        event: 'Prepared candidate context items for validator submission.',
      },
      {
        from: 'research',
        target: 'tool',
        edgeId: 'research->tool',
        outcome: 'failed',
        event: 'Simulated tool execution exceeded deadline; skipping analysis branch.',
        markSkipped: ['analysis'],
      },
      {
        from: 'tool',
        target: 'aggregator',
        edgeId: 'tool->aggregator',
        outcome: 'failed',
        event: 'Graceful fallback: emitted structured error diagnostics without crash.',
      },
    ],
  },
];

function findScenario(id: WorkflowScenarioId): WorkflowScenarioSpec {
  return WORKFLOW_SCENARIOS.find((s) => s.id === id) ?? WORKFLOW_SCENARIOS[0];
}

export function createWorkflowState(
  scenarioId: WorkflowScenarioId = 'standard-pipeline',
): WorkflowSimulatorState {
  return {
    scenarioId,
    runStatus: 'idle',
    stepIndex: 0,
    activeNodeId: null,
    activeEdgeId: null,
    nodeStatuses: {
      input: 'pending',
      planner: 'pending',
      research: 'pending',
      analysis: 'pending',
      tool: 'pending',
      aggregator: 'pending',
    },
    logs: [],
  };
}

export function stepWorkflowState(
  state: WorkflowSimulatorState,
): WorkflowSimulatorState {
  if (state.runStatus === 'completed' || state.runStatus === 'failed') {
    return state;
  }

  const scenario = findScenario(state.scenarioId);
  if (state.stepIndex >= scenario.steps.length) {
    return {
      ...state,
      runStatus: scenario.expectedTerminal,
      activeNodeId: null,
      activeEdgeId: null,
    };
  }

  const spec = scenario.steps[state.stepIndex];
  const nodeMeta = WORKFLOW_NODES.find((n) => n.id === spec.target);
  const nextStatuses: Record<WorkflowNodeId, WorkflowNodeStatus> = {
    ...state.nodeStatuses,
  };

  if (spec.markSkipped) {
    for (const skippedId of spec.markSkipped) {
      nextStatuses[skippedId] = 'skipped';
    }
  }
  nextStatuses[spec.target] = spec.outcome;

  const nextStepIndex = state.stepIndex + 1;
  const isFinal = nextStepIndex >= scenario.steps.length;
  const nextRunStatus: WorkflowRunStatus = isFinal
    ? scenario.expectedTerminal
    : state.runStatus === 'paused'
      ? 'paused'
      : 'running';

  const nextLogs: WorkflowLogEntry[] = [
    ...state.logs,
    {
      seq: nextStepIndex,
      nodeId: spec.target,
      nodeLabel: nodeMeta?.label ?? spec.target,
      outcome: spec.outcome,
      event: spec.event,
    },
  ];

  return {
    scenarioId: state.scenarioId,
    runStatus: nextRunStatus,
    stepIndex: nextStepIndex,
    activeNodeId: spec.target,
    activeEdgeId: spec.edgeId,
    nodeStatuses: nextStatuses,
    logs: nextLogs,
  };
}
