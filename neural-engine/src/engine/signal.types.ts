export type PropagationPhase =
  | 'Idle'
  | 'Input'
  | 'Propagating'
  | 'Hidden layer processing'
  | 'Output'
  | 'Backpropagating'
  | 'Cycle complete';

export type SignalDirection = 'forward' | 'backward';

export type NeuronActivationState = 'idle' | 'receiving' | 'activated' | 'decaying';

export interface SignalInstance {
  readonly id: number;
  active: boolean;
  connectionIndex: number;
  connectionId: string;
  sourceIndex: number;
  targetIndex: number;
  sourceLayer: number;
  targetLayer: number;
  /** Normalized progress along connection [0, 1] */
  progress: number;
  /** Speed in progress units per second */
  speed: number;
  /** Visual intensity [0, 1] — extensible for V3 weighted contributions */
  intensity: number;
  startTime: number;
  /** Optional V3 payload: weighted contribution */
  weightedContribution: number | null;
  /** V5 direction: forward activation or backward gradient */
  direction: SignalDirection;
}

export interface NeuronActivationRecord {
  state: NeuronActivationState;
  /** Normalized activation intensity [0, 1] */
  intensity: number;
  /** Remaining hold time in seconds before decay */
  holdRemaining: number;
}
