'use client';

import { useEffect, useMemo, useState } from 'react';
import { Pause, Play, RefreshCw, StepForward } from 'lucide-react';
import {
  createInitialLogisticState,
  DEFAULT_LOGISTIC_CONFIG,
  generateBinaryDataset,
  getDecisionBoundarySegment,
  LOGISTIC_DOMAIN,
  stepLogisticGradientDescent,
  type LogisticParams,
  type LogisticTrainingState,
} from '@/lib/experiments/logisticRegression';
import {
  ExperimentControlButton,
  ExperimentResetButton,
  ExperimentSlider,
} from './ExperimentControls';
import { ExperimentMetrics } from './ExperimentMetrics';
import { useExperimentActive } from './useExperimentActive';

const SVG_W = 420;
const SVG_H = 264;
const PAD = 24;

function toSvgX(x1: number): number {
  const norm =
    (x1 - LOGISTIC_DOMAIN.min) / (LOGISTIC_DOMAIN.max - LOGISTIC_DOMAIN.min);
  return PAD + norm * (SVG_W - PAD * 2);
}

function toSvgY(x2: number): number {
  const norm =
    (x2 - LOGISTIC_DOMAIN.min) / (LOGISTIC_DOMAIN.max - LOGISTIC_DOMAIN.min);
  return SVG_H - PAD - norm * (SVG_H - PAD * 2);
}

function computeHalfPlanePolygons(params: LogisticParams): {
  posPoly: string;
  negPoly: string;
} | null {
  const seg = getDecisionBoundarySegment(params);
  if (!seg) return null;

  const corners: readonly [number, number][] = [
    [LOGISTIC_DOMAIN.min, LOGISTIC_DOMAIN.max],
    [LOGISTIC_DOMAIN.max, LOGISTIC_DOMAIN.max],
    [LOGISTIC_DOMAIN.max, LOGISTIC_DOMAIN.min],
    [LOGISTIC_DOMAIN.min, LOGISTIC_DOMAIN.min],
  ];

  const evalFn = (x1: number, x2: number) =>
    params.w1 * x1 + params.w2 * x2 + params.bias;

  const posPts: [number, number][] = [];
  const negPts: [number, number][] = [];

  for (const c of corners) {
    if (evalFn(c[0], c[1]) >= 0) posPts.push(c);
    else negPts.push(c);
  }

  const lineA: [number, number] = [seg.x1A, seg.x2A];
  const lineB: [number, number] = [seg.x1B, seg.x2B];

  const sortPolygon = (pts: [number, number][]) => {
    const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
    const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    return [...pts]
      .sort((a, b) => Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx))
      .map(([px, py]) => `${toSvgX(px).toFixed(1)},${toSvgY(py).toFixed(1)}`)
      .join(' ');
  };

  return {
    posPoly: sortPolygon([...posPts, lineA, lineB]),
    negPoly: sortPolygon([...negPts, lineA, lineB]),
  };
}

export function MachineLearningExperiment() {
  const { containerRef, canRunTimer, canAnimate } = useExperimentActive();

  const [seed, setSeed] = useState<number>(DEFAULT_LOGISTIC_CONFIG.seed);
  const [separation, setSeparation] = useState<number>(
    DEFAULT_LOGISTIC_CONFIG.separation,
  );
  const [noise, setNoise] = useState<number>(DEFAULT_LOGISTIC_CONFIG.noise);
  const [learningRate, setLearningRate] = useState<number>(
    DEFAULT_LOGISTIC_CONFIG.learningRate,
  );
  const [isTraining, setIsTraining] = useState(false);

  const points = useMemo(
    () =>
      generateBinaryDataset({
        seed,
        separation,
        noise,
        samplesPerClass: DEFAULT_LOGISTIC_CONFIG.samplesPerClass,
      }),
    [seed, separation, noise],
  );

  const [state, setState] = useState<LogisticTrainingState>(() =>
    createInitialLogisticState(points),
  );

  // Reset classifier cleanly whenever dataset configuration changes
  useEffect(() => {
    setIsTraining(false);
    setState(createInitialLogisticState(points));
  }, [points]);

  // Auto-pause training when scrolled offscreen or once converged
  useEffect(() => {
    if (!isTraining || !canRunTimer) return;

    const timer = window.setInterval(() => {
      setState((prev) => {
        if (prev.epoch >= 140) {
          setIsTraining(false);
          return prev;
        }
        return stepLogisticGradientDescent(prev, points, learningRate, 2);
      });
    }, 95);

    return () => window.clearInterval(timer);
  }, [isTraining, canRunTimer, points, learningRate]);

  const boundarySeg = useMemo(
    () => getDecisionBoundarySegment(state.params),
    [state.params],
  );

  const halfPlanes = useMemo(
    () => computeHalfPlanePolygons(state.params),
    [state.params],
  );

  const lossPolyline = useMemo(() => {
    const pts = state.history;
    if (pts.length <= 1) return '';
    const maxLoss = Math.max(1.1, ...pts.map((p) => p.loss));
    return pts
      .map((snap, idx) => {
        const x = 6 + (idx / Math.max(1, pts.length - 1)) * 128;
        const y = 34 - Math.min(1, snap.loss / maxLoss) * 26;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [state.history]);

  const handleReset = () => {
    setIsTraining(false);
    setSeed(DEFAULT_LOGISTIC_CONFIG.seed);
    setSeparation(DEFAULT_LOGISTIC_CONFIG.separation);
    setNoise(DEFAULT_LOGISTIC_CONFIG.noise);
    setLearningRate(DEFAULT_LOGISTIC_CONFIG.learningRate);
    setState(
      createInitialLogisticState(
        generateBinaryDataset({
          seed: DEFAULT_LOGISTIC_CONFIG.seed,
          separation: DEFAULT_LOGISTIC_CONFIG.separation,
          noise: DEFAULT_LOGISTIC_CONFIG.noise,
          samplesPerClass: DEFAULT_LOGISTIC_CONFIG.samplesPerClass,
        }),
      ),
    );
  };

  return (
    <div ref={containerRef} className="flex flex-col gap-4">
      <div className="relative overflow-hidden rounded-sm border border-border bg-bg">
        <svg
          role="img"
          aria-label="2D synthetic binary classification feature space with trained logistic regression decision boundary"
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="block h-auto w-full select-none"
        >
          {/* Decision half-plane shading */}
          {halfPlanes && (
            <>
              <polygon
                points={halfPlanes.negPoly}
                fill="var(--color-signal)"
                fillOpacity={0.07}
              />
              <polygon
                points={halfPlanes.posPoly}
                fill="var(--color-violet)"
                fillOpacity={0.07}
              />
            </>
          )}

          {/* Plot frame & zero axes */}
          <rect
            x={PAD}
            y={PAD}
            width={SVG_W - PAD * 2}
            height={SVG_H - PAD * 2}
            fill="none"
            stroke="var(--color-border)"
            strokeWidth={1}
          />
          <line
            x1={toSvgX(0)}
            y1={PAD}
            x2={toSvgX(0)}
            y2={SVG_H - PAD}
            stroke="var(--color-border)"
            strokeWidth={1}
            strokeDasharray="3 4"
          />
          <line
            x1={PAD}
            y1={toSvgY(0)}
            x2={SVG_W - PAD}
            y2={toSvgY(0)}
            stroke="var(--color-border)"
            strokeWidth={1}
            strokeDasharray="3 4"
          />

          {/* Data scatter (shape + color differentiated) */}
          {points.map((pt) => {
            const cx = toSvgX(pt.x1);
            const cy = toSvgY(pt.x2);
            return pt.label === 0 ? (
              <circle
                key={pt.id}
                cx={cx}
                cy={cy}
                r={3.8}
                fill="var(--color-signal)"
                fillOpacity={0.9}
              />
            ) : (
              <rect
                key={pt.id}
                x={cx - 3.3}
                y={cy - 3.3}
                width={6.6}
                height={6.6}
                rx={1}
                fill="var(--color-violet)"
                fillOpacity={0.9}
              />
            );
          })}

          {/* Computed decision boundary line */}
          {boundarySeg && (
            <line
              x1={toSvgX(boundarySeg.x1A)}
              y1={toSvgY(boundarySeg.x2A)}
              x2={toSvgX(boundarySeg.x1B)}
              y2={toSvgY(boundarySeg.x2B)}
              stroke="var(--color-accent)"
              strokeWidth={2}
              className={canAnimate ? 'transition-all duration-150 ease-out' : undefined}
            />
          )}

          {/* Legend */}
          <g className="font-mono text-[9px]" fill="var(--color-text-muted)">
            <circle cx={PAD + 10} cy={13} r={3} fill="var(--color-signal)" />
            <text x={PAD + 17} y={16}>
              Class 0
            </text>
            <rect
              x={PAD + 68}
              y={10}
              width={6}
              height={6}
              rx={1}
              fill="var(--color-violet)"
            />
            <text x={PAD + 78} y={16}>
              Class 1
            </text>
            <text x={SVG_W - PAD} y={16} textAnchor="end">
              x₂ vs x₁ · Boundary σ(w·x + b) = 0.5
            </text>
          </g>
        </svg>

        {lossPolyline && (
          <div className="absolute bottom-7 right-7 hidden rounded-sm border border-border bg-bg/90 px-2 py-1 sm:block">
            <div className="font-mono text-[9px] uppercase tracking-wider text-text-muted">
              BCE Loss Trend
            </div>
            <svg width={140} height={38} aria-hidden="true">
              <polyline
                fill="none"
                stroke="var(--color-accent)"
                strokeWidth={1.6}
                points={lossPolyline}
              />
            </svg>
          </div>
        )}
      </div>

      <ExperimentMetrics
        columns={3}
        metrics={[
          { label: 'Epoch', value: String(state.epoch), tone: 'default' },
          {
            label: 'Accuracy',
            value: `${(state.accuracy * 100).toFixed(1)}%`,
            tone: 'signal',
          },
          {
            label: 'BCE Loss',
            value: state.loss.toFixed(4),
            tone: 'accent',
          },
        ]}
      />

      <div className="grid grid-cols-1 gap-4 rounded-sm border border-border bg-bg/50 p-3.5 sm:grid-cols-3">
        <ExperimentSlider
          id="ml-sep-slider"
          label="Separation"
          value={separation}
          min={0.6}
          max={2.6}
          step={0.1}
          valueDisplay={separation.toFixed(1)}
          onChange={setSeparation}
        />
        <ExperimentSlider
          id="ml-noise-slider"
          label="Noise σ"
          value={noise}
          min={0.25}
          max={1.35}
          step={0.05}
          valueDisplay={noise.toFixed(2)}
          onChange={setNoise}
        />
        <ExperimentSlider
          id="ml-lr-slider"
          label="Learning Rate"
          value={learningRate}
          min={0.05}
          max={0.8}
          step={0.05}
          valueDisplay={learningRate.toFixed(2)}
          onChange={setLearningRate}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <ExperimentControlButton
            variant="primary"
            onClick={() => setIsTraining((prev) => !prev)}
          >
            {isTraining ? (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Train Gradient Descent</span>
              </>
            )}
          </ExperimentControlButton>

          <ExperimentControlButton
            onClick={() => {
              setIsTraining(false);
              setState((prev) =>
                stepLogisticGradientDescent(prev, points, learningRate, 1),
              );
            }}
          >
            <StepForward className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Step +1</span>
          </ExperimentControlButton>

          <ExperimentControlButton
            onClick={() => {
              setIsTraining(false);
              setSeed((prev) => prev + 17);
            }}
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Regenerate</span>
          </ExperimentControlButton>
        </div>

        <ExperimentResetButton onReset={handleReset} />
      </div>
    </div>
  );
}
