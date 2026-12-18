export { CodeMatrix, type CodeMatrixHandle } from './CodeMatrix';
export { CodeMatrixStage } from './CodeMatrixStage';
export { DecodeEngine } from './decodeEngine';
export { getSymbolMask } from './bitmapGenerator';
export {
  getMatrixColors,
  MATRIX_RESOLUTIONS,
  MATRIX_TIMING,
  selectMatrixResolution,
} from './matrixConfig';
export { SYMBOL_REGISTRY } from './symbolRegistry';
export type {
  DecodePhase,
  GridDimensions,
  MatrixColors,
  PointerTelemetry,
  SymbolCategory,
  SymbolDefinition,
} from './types';
