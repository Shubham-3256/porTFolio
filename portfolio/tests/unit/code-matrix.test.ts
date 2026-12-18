import test from 'node:test';
import assert from 'node:assert/strict';
import { DecodeEngine } from '../../src/features/hero/code-matrix/decodeEngine';
import { getSymbolMask } from '../../src/features/hero/code-matrix/bitmapGenerator';
import {
  getMatrixColors,
  MATRIX_RESOLUTIONS,
  selectMatrixResolution,
} from '../../src/features/hero/code-matrix/matrixConfig';
import { SYMBOL_REGISTRY } from '../../src/features/hero/code-matrix/symbolRegistry';
import {
  computePointerCellInfluence,
  createInitialPointer,
  stepPointerTelemetry,
} from '../../src/features/hero/code-matrix/pointerInteraction';
import { applyScrollDispersion } from '../../src/features/hero/code-matrix/scrollInfluence';

test('SYMBOL_REGISTRY has complete thematic categories starting with ./', () => {
  assert.equal(SYMBOL_REGISTRY.length, 23);
  assert.equal(SYMBOL_REGISTRY[0]?.glyph, './');
  assert.equal(SYMBOL_REGISTRY[0]?.category, 'brand');
  const categories = new Set(SYMBOL_REGISTRY.map((s) => s.category));
  assert.ok(categories.has('brand'));
  assert.ok(categories.has('programming'));
  assert.ok(categories.has('cs'));
  assert.ok(categories.has('math'));
});

test('getSymbolMask rasterizes every symbol cleanly with margins on all resolutions', () => {
  for (const dims of Object.values(MATRIX_RESOLUTIONS)) {
    for (const sym of SYMBOL_REGISTRY) {
      const mask = getSymbolMask(sym, dims);
      assert.equal(mask.length, dims.cols * dims.rows);
      let activeCount = 0;
      for (let r = 0; r < dims.rows; r++) {
        for (let c = 0; c < dims.cols; c++) {
          const v = mask[r * dims.cols + c] ?? 0;
          if (v > 0) {
            activeCount++;
            assert.ok(c > 0 && c < dims.cols - 1, `${sym.id} clipped horizontally`);
            assert.ok(r > 0 && r < dims.rows - 1, `${sym.id} clipped vertically`);
          }
        }
      }
      assert.ok(activeCount > 0, `${sym.id} has empty mask`);
    }
  }
});

test('selectMatrixResolution adapts to container width', () => {
  assert.deepEqual(selectMatrixResolution(700), MATRIX_RESOLUTIONS.desktop);
  assert.deepEqual(selectMatrixResolution(420), MATRIX_RESOLUTIONS.tablet);
  assert.deepEqual(selectMatrixResolution(280), MATRIX_RESOLUTIONS.narrow);
});

test('DecodeEngine state transitions, pause, and accelerated click interruption', () => {
  const engine = new DecodeEngine(MATRIX_RESOLUTIONS.desktop, false);
  assert.equal(engine.phase, 'INITIALIZING');

  engine.startInitialDecode();
  assert.equal(engine.phase, 'DECODING');

  engine.step(800);
  assert.equal(engine.phase, 'SETTLING');

  engine.step(200);
  assert.equal(engine.phase, 'HOLDING');

  engine.step(2100);
  assert.equal(engine.phase, 'DECONSTRUCTING');

  engine.triggerNext(true);
  assert.equal(engine.phase, 'DECODING');
  assert.equal(engine.targetSymbol.id, SYMBOL_REGISTRY[1]?.id);

  assert.equal(engine.togglePause(), true);
  assert.equal(engine.phase, 'PAUSED');
  assert.equal(engine.togglePause(), false);
  assert.equal(engine.phase, 'DECODING');
});

test('pointer ripple decays on leave and scroll dispersion attenuates & restores', () => {
  const ptr = createInitialPointer();
  ptr.active = true;
  ptr.targetX = 0.5;
  ptr.targetY = 0.5;
  stepPointerTelemetry(ptr, 0.05);
  const inf = computePointerCellInfluence(32, 17, MATRIX_RESOLUTIONS.desktop, ptr);
  assert.ok(inf > 0);

  ptr.active = false;
  for (let i = 0; i < 60; i++) stepPointerTelemetry(ptr, 0.05);
  assert.equal(ptr.strength, 0);

  const buf = new Float32Array(MATRIX_RESOLUTIONS.desktop.cols * MATRIX_RESOLUTIONS.desktop.rows);
  buf[0] = 1;
  applyScrollDispersion(buf, MATRIX_RESOLUTIONS.desktop, 0.8);
  assert.ok(buf[0] < 1);
});

test('getMatrixColors preserves electric blue and dark graphical #4068FF', () => {
  assert.equal(getMatrixColors('light').active, '#0009F2');
  assert.equal(getMatrixColors('dark').active, '#4068FF');
  assert.equal(getMatrixColors('dark').pointerHighlight, '#6674FF');
});
