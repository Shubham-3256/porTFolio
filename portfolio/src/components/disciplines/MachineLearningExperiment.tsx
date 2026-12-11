'use client';

import { useEffect, useMemo, useState } from 'react';
import { Pause, Play } from 'lucide-react';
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
import type { DisciplineItem } from '@/types/portfolio';
import { DisciplineExperimentFrame } from './DisciplineExperimentFrame';
import {
  ExperimentControlButton,
  ExperimentResetButton,
} from './ExperimentControls';
import { useExperimentActive } from './useExperimentActive';

const SVG_W = 440;
const SVG_H = 240;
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
      .sort(
        (a, b) =>
          Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx),
      )
      .map(([px, py]) => `${toSvgX(px).toFixed(1)},${toSvgY(py).toFixed(1)}`)
      .join(' ');
  };

  return {
    posPoly: sortPolygon([...posPts, lineA, lineB]),
    negPoly: sortPolygon([...negPts, lineA, lineB]),
  };
}

export function MachineLearningExperiment({
  discipline,
}: {
  discipline: DisciplineItem;
}) {
  const { containerRef, canRunTimer, canAnimate } = useExperimentActive();
  const [isTraining, setIsTraining] = useState(false);

  const points = useMemo(
    () =>
      generateBinaryDataset({
        seed: DEFAULT_LOGISTIC_CONFIG.seed,
        separation: DEFAULT_LOGISTIC_CONFIG.separation,
        noise: DEFAULT_LOGISTIC_CONFIG.noise,
        samplesPerClass: DEFAULT_LOGISTIC_CONFIG.samplesPerClass,
      }),
    [],
  );

  const [state, setState] = useState<LogisticTrainingState>(() =>
    createInitialLogisticState(points),
  );

  useEffect(() => {
    if (!isTraining || !canRunTimer) return;

    const timer = window.setInterval(() => {
      setState((prev) => {
        if (prev.epoch >= 140) {
          setIsTraining(false);
          return prev;
        }
        return stepLogisticGradientDescent(
          prev,
          points,
          DEFAULT_LOGISTIC_CONFIG.learningRate,
          2,
        );
      });
    }, 90);

    return () => window.clearInterval(timer);
  }, [isTraining, canRunTimer, points]);

  const boundarySeg = useMemo(
    () => getDecisionBoundarySegment(state.params),
    [state.params],
  );
  const halfPlanes = useMemo(
    () => computeHalfPlanePolygons(state.params),
    [state.params],
  );

  const handleTrainToggle = () => {
    if (!isTraining && state.epoch >= 140) {
      setState(createInitialLogisticState(points));
    }
    setIsTraining((prev) => !prev);
  };

  const handleReset = () => {
    setIsTraining(false);
    setState(createInitialLogisticState(points));
  };

  return (
    <div ref={containerRef}>
      <DisciplineExperimentFrame
        discipline={discipline}
        controls={
          <>
            <ExperimentControlButton variant="primary" onClick={handleTrainToggle}>
              {isTraining ? (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{discipline.actionLabel?.trim() || 'Train Model'}</span>
                </>
              )}
            </ExperimentControlButton>

            <ExperimentResetButton onReset={handleReset} />
          </>
        }
        visualization={
          <div className="overflow-hidden rounded-sm border border-border bg-bg">
            <svg
              role="img"
              aria-label="2D binary classification scatterplot with trained logistic regression decision boundary"
              viewBox={`0 0 ${SVG_W} ${SVG_H}`}
              className="block h-auto w-full select-none"
            >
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

              {boundarySeg && (
                <line
                  x1={toSvgX(boundarySeg.x1A)}
                  y1={toSvgY(boundarySeg.x2A)}
                  x2={toSvgX(boundarySeg.x1B)}
                  y2={toSvgY(boundarySeg.x2B)}
                  stroke="var(--color-accent)"
                  strokeWidth={2}
                  className={
                    canAnimate ? 'transition-all duration-150 ease-out' : undefined
                  }
                />
              )}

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
                  σ(w·x + b) = 0.5
                </text>
              </g>
            </svg>
          </div>
        }
        readout={
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tabular-nums text-text-muted">
            <span>Epoch {state.epoch}</span>
            <span>
              Accuracy{' '}
              <strong className="text-signal">
                {(state.accuracy * 100).toFixed(1)}%
              </strong>
              {' · '}
              Loss <strong className="text-text-primary">{state.loss.toFixed(4)}</strong>
            </span>
          </div>
        }
      />
    </div>
  );
}
