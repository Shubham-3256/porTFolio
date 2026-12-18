export type SymbolCategory = 'brand' | 'programming' | 'cs' | 'math';

export interface GridDimensions {
  readonly cols: number;
  readonly rows: number;
}

export interface SymbolDefinition {
  readonly id: string;
  readonly glyph: string;
  readonly meaning: string;
  readonly category: SymbolCategory;
  readonly bitmap: readonly string[];
}

export type DecodePhase =
  | 'INITIALIZING'
  | 'HOLDING'
  | 'DECONSTRUCTING'
  | 'DECODING'
  | 'SETTLING'
  | 'PAUSED';

export interface MatrixColors {
  readonly background: string;
  readonly inactive: string;
  readonly active: string;
  readonly transitional: string;
  readonly pointerHighlight: string;
}

export interface PointerTelemetry {
  active: boolean;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  vx: number;
  vy: number;
  strength: number;
}
