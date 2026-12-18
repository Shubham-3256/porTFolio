'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { BrutalistButton } from '@/components/ui/brutalist';
import { useMotionPreference } from '@/hooks/useMotionPreference';
import {
  createInitialLogisticState,
  DEFAULT_LOGISTIC_CONFIG,
  evaluateLogisticModel,
  generateBinaryDataset,
  getDecisionBoundarySegment,
  LOGISTIC_DOMAIN,
  stepLogisticGradientDescent,
  type DataPoint2D,
  type LogisticParams,
  type LogisticTrainingState,
} from '@/lib/experiments/logisticRegression';
import type { DisciplineItem } from '@/types/portfolio';
import { DisciplineExperimentFrame } from './DisciplineExperimentFrame';
import { useExperimentActive } from './useExperimentActive';

const SVG_W = 640;
const SVG_H = 360;
const PAD = 38;
const PLOT_W = SVG_W - PAD * 2;
const PLOT_H = SVG_H - PAD * 2;

function toSvgX(x1: number): number {
  const ratio =
    (x1 - LOGISTIC_DOMAIN.min) / (LOGISTIC_DOMAIN.max - LOGISTIC_DOMAIN.min);
  return PAD + ratio * PLOT_W;
}

function toSvgY(x2: number): number {
  const ratio =
    (x2 - LOGISTIC_DOMAIN.min) / (LOGISTIC_DOMAIN.max - LOGISTIC_DOMAIN.min);
  return SVG_H - PAD - ratio * PLOT_H;
}

export function MachineLearningExperiment({
  discipline,
}: {
  discipline: DisciplineItem;
}) {
  const reducedMotion = useMotionPreference();
  const containerRef = useRef<HTMLDivElement>(null);
  const isActive = useExperimentActive();

  const [seed, setSeed] = useState<number>(DEFAULT_LOGISTIC_CONFIG.seed);
  const [points, setPoints] = useState<DataPoint2D[]>(() =>
    generateBinaryDataset({
      seed: DEFAULT_LOGISTIC_CONFIG.seed,
      samplesPerClass: DEFAULT_LOGISTIC_CONFIG.samplesPerClass,
      separation: DEFAULT_LOGISTIC_CONFIG.separation,
      noise: DEFAULT_LOGISTIC_CONFIG.noise,
    }),
  );
  const [trainingState, setTrainingState] = useState<LogisticTrainingState>(() =>
    createInitialLogisticState(points),
  );
  const [manualParams, setManualParams] = useState<LogisticParams | null>(null);
  const [isTraining, setIsTraining] = useState(false);

  const activeParams = manualParams ?? trainingState.params;
  const metrics = useMemo(
    () => evaluateLogisticModel(activeParams, points),
    [activeParams, points],
  );
  const boundary = useMemo(
    () => getDecisionBoundarySegment(activeParams),
    [activeParams],
  );

  useEffect(() => {
    if (!isTraining || !isActive) return undefined;
    if (reducedMotion) {
      setTrainingState((prev) =>
        stepLogisticGradientDescent(
          prev,
          points,
          DEFAULT_LOGISTIC_CONFIG.learningRate,
          40,
        ),
      );
      setIsTraining(false);
      return undefined;
    }

    const id = window.setInterval(() => {
      setTrainingState((prev) => {
        const next = stepLogisticGradientDescent(
          prev,
          points,
          DEFAULT_LOGISTIC_CONFIG.learningRate,
          1,
        );
        if (next.epoch >= 80) {
          setIsTraining(false);
        }
        return next;
      });
    }, 55);

    return () => window.clearInterval(id);
  }, [isTraining, isActive, reducedMotion, points]);

  const handleTrain = () => {
    setManualParams(null);
    setIsTraining((prev) => !prev);
  };

  const handleResample = () => {
    setIsTraining(false);
    setManualParams(null);
    const nextSeed = seed + 17;
    const nextPoints = generateBinaryDataset({
      seed: nextSeed,
      samplesPerClass: DEFAULT_LOGISTIC_CONFIG.samplesPerClass,
      separation: DEFAULT_LOGISTIC_CONFIG.separation,
      noise: DEFAULT_LOGISTIC_CONFIG.noise,
    });
    setSeed(nextSeed);
    setPoints(nextPoints);
    setTrainingState(createInitialLogisticState(nextPoints));
  };

  const handleReset = () => {
    setIsTraining(false);
    setManualParams(null);
    const baseSeed = DEFAULT_LOGISTIC_CONFIG.seed;
    const basePoints = generateBinaryDataset({
      seed: baseSeed,
      samplesPerClass: DEFAULT_LOGISTIC_CONFIG.samplesPerClass,
      separation: DEFAULT_LOGISTIC_CONFIG.separation,
      noise: DEFAULT_LOGISTIC_CONFIG.noise,
    });
    setSeed(baseSeed);
    setPoints(basePoints);
    setTrainingState(createInitialLogisticState(basePoints));
  };

  const gridTicks = [-2, -1, 0, 1, 2];

  const controls = (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 border-b border-[var(--vi-outline-variant,#BEB9BC)] pb-3">
        <div>
          <span className="block font-mono text-[10.5px] uppercase text-[var(--vi-ink-variant,#4A4644)]">
            Accuracy
          </span>
          <span
            data-testid="ml-accuracy-readout"
            className="font-display text-2xl font-medium text-[var(--vi-accent,#0009F2)] tabular-nums"
          >
            {(metrics.accuracy * 100).toFixed(1)}%
          </span>
        </div>
        <div>
          <span className="block font-mono text-[10.5px] uppercase text-[var(--vi-ink-variant,#4A4644)]">
            BCE Loss · Epoch {trainingState.epoch}
          </span>
          <span className="font-display text-2xl font-medium text-[var(--vi-ink,#000000)] tabular-nums">
            {metrics.loss.toFixed(3)}
          </span>
        </div>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="flex justify-between font-mono text-[11px] uppercase tracking-[0.04em] text-[var(--vi-ink,#000000)]">
          <span>Weight w₁</span>
          <span className="tabular-nums">{activeParams.w1.toFixed(2)}</span>
        </span>
        <input
          aria-label="Weight w1"
          type="range"
          min="-3"
          max="3"
          step="0.1"
          value={Number(activeParams.w1.toFixed(2))}
          onChange={(e) => {
            setIsTraining(false);
            setManualParams({
              ...activeParams,
              w1: Number(e.target.value),
            });
          }}
          className="h-2 w-full cursor-pointer accent-[#0009F2]"
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="flex justify-between font-mono text-[11px] uppercase tracking-[0.04em] text-[var(--vi-ink,#000000)]">
          <span>Bias b</span>
          <span className="tabular-nums">{activeParams.bias.toFixed(2)}</span>
        </span>
        <input
          aria-label="Intercept bias"
          type="range"
          min="-2"
          max="2"
          step="0.1"
          value={Number(activeParams.bias.toFixed(2))}
          onChange={(e) => {
            setIsTraining(false);
            setManualParams({
              ...activeParams,
              bias: Number(e.target.value),
            });
          }}
          className="h-2 w-full cursor-pointer accent-[#0009F2]"
        />
      </label>

      <div className="grid grid-cols-2 gap-2">
        <BrutalistButton
          variant="primary"
          onClick={handleTrain}
          className="w-full px-3 py-2.5"
        >
          {isTraining ? 'Pause' : 'Train Model'}
        </BrutalistButton>
        <BrutalistButton
          variant="secondary"
          onClick={handleResample}
          className="w-full px-3 py-2.5"
        >
          Resample
        </BrutalistButton>
      </div>
      <BrutalistButton
        variant="secondary"
        onClick={handleReset}
        className="w-full py-2"
      >
        Reset
      </BrutalistButton>
    </div>
  );

  const visualization = (
    <div ref={containerRef} className="w-full">
      <svg
        viewBox={`0 0 ${SVG_W} ${SVG_H}`}
        className="h-[260px] w-full sm:h-[340px]"
        role="img"
        aria-label="Logistic regression 2D scatter plot and computed decision boundary"
      >
        <rect
          x={PAD}
          y={PAD}
          width={PLOT_W}
          height={PLOT_H}
          fill="none"
          stroke="var(--vi-outline-variant, #BEB9BC)"
          strokeWidth="1"
        />

        {gridTicks.map((tick) => {
          const x = toSvgX(tick);
          const y = toSvgY(tick);
          return (
            <g key={tick}>
              <line
                x1={x}
                y1={PAD}
                x2={x}
                y2={SVG_H - PAD}
                stroke="var(--vi-outline-variant, #BEB9BC)"
                strokeOpacity={tick === 0 ? 0.8 : 0.35}
                strokeWidth={tick === 0 ? 1 : 0.75}
              />
              <line
                x1={PAD}
                y1={y}
                x2={SVG_W - PAD}
                y2={y}
                stroke="var(--vi-outline-variant, #BEB9BC)"
                strokeOpacity={tick === 0 ? 0.8 : 0.35}
                strokeWidth={tick === 0 ? 1 : 0.75}
              />
              <text
                x={x}
                y={SVG_H - PAD + 16}
                textAnchor="middle"
                className="fill-[var(--vi-ink-variant,#4A4644)] font-mono text-[10px]"
              >
                {tick}
              </text>
              <text
                x={PAD - 10}
                y={y + 3}
                textAnchor="end"
                className="fill-[var(--vi-ink-variant,#4A4644)] font-mono text-[10px]"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {boundary && (
          <line
            x1={toSvgX(boundary.x1A)}
            y1={toSvgY(boundary.x2A)}
            x2={toSvgX(boundary.x1B)}
            y2={toSvgY(boundary.x2B)}
            stroke="var(--vi-accent-graphic, #0009F2)"
            strokeWidth="2.5"
            style={{
              transition: reducedMotion
                ? 'none'
                : 'all 220ms cubic-bezier(0.2, 0, 0, 1)',
            }}
          />
        )}

        {points.map((pt, i) => {
          const cx = toSvgX(pt.x1);
          const cy = toSvgY(pt.x2);
          const isClassOne = pt.label === 1;
          return (
            <rect
              key={`${seed}-${i}`}
              x={cx - 4}
              y={cy - 4}
              width="8"
              height="8"
              fill={
                isClassOne
                  ? 'var(--vi-accent-graphic, #0009F2)'
                  : 'var(--vi-ink, #000000)'
              }
              fillOpacity={isClassOne ? 0.92 : 0.82}
            />
          );
        })}
      </svg>
    </div>
  );

  return (
    <DisciplineExperimentFrame
      discipline={discipline}
      labTag="01 — MACHINE LEARNING"
      formula="ŷ = σ(w₁x₁ + w₂x₂ + b) · L = −[y log ŷ + (1−y) log(1−ŷ)]"
      disclosure="Synthetic Gaussian 2D dataset · Real gradient descent"
      footerMeta={`N = ${points.length} SAMPLES · SEED ${seed}`}
      controls={controls}
      visualization={visualization}
    />
  );
}
