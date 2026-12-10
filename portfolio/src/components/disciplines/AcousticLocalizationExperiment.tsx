'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pause, Play, StepForward } from 'lucide-react';
import {
  ACOUSTIC_FIELD,
  computeAcousticSummary,
  DEFAULT_ACOUSTIC_CONFIG,
  MICROPHONE_ARRAY,
  stepAcousticLocalization,
  type LocalizationSample,
} from '@/lib/experiments/acousticLocalization';
import {
  ExperimentControlButton,
  ExperimentResetButton,
  ExperimentSlider,
} from './ExperimentControls';
import { ExperimentMetrics } from './ExperimentMetrics';
import { useExperimentActive } from './useExperimentActive';

const SVG_W = 440;
const SVG_H = 264;
const PAD = 24;

function toSvgX(x: number): number {
  const norm =
    (x - ACOUSTIC_FIELD.min) / (ACOUSTIC_FIELD.max - ACOUSTIC_FIELD.min);
  return PAD + norm * (SVG_W - PAD * 2);
}

function toSvgY(y: number): number {
  const norm =
    (y - ACOUSTIC_FIELD.min) / (ACOUSTIC_FIELD.max - ACOUSTIC_FIELD.min);
  return SVG_H - PAD - norm * (SVG_H - PAD * 2);
}

const INITIAL_HISTORY: LocalizationSample[] = Array.from({ length: 8 }, (_, idx) =>
  stepAcousticLocalization({
    tick: idx,
    t: idx * DEFAULT_ACOUSTIC_CONFIG.dt,
    noiseMeters: DEFAULT_ACOUSTIC_CONFIG.noiseMeters,
    previousEstimate: idx === 0 ? { x: 0, y: 0 } : undefined,
  }),
);

export function AcousticLocalizationExperiment() {
  const { containerRef, canRunTimer } = useExperimentActive();

  const [noiseMeters, setNoiseMeters] = useState<number>(
    DEFAULT_ACOUSTIC_CONFIG.noiseMeters,
  );
  const [speedMult, setSpeedMult] = useState<number>(
    DEFAULT_ACOUSTIC_CONFIG.speedMultiplier,
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [history, setHistory] = useState<LocalizationSample[]>(INITIAL_HISTORY);

  const advanceOneStep = useCallback(
    (currentNoise: number, currentSpeed: number) => {
      setHistory((prev) => {
        const last = prev[prev.length - 1];
        const nextTick = (last?.tick ?? -1) + 1;
        const nextT = (last?.t ?? 0) + DEFAULT_ACOUSTIC_CONFIG.dt * currentSpeed;
        const nextSample = stepAcousticLocalization({
          tick: nextTick,
          t: nextT,
          noiseMeters: currentNoise,
          previousEstimate: last?.estimatedPos,
        });
        const combined = [...prev, nextSample];
        return combined.length > 44
          ? combined.slice(combined.length - 44)
          : combined;
      });
    },
    [],
  );

  // Stop background simulation cleanly when scrolled offscreen or paused
  useEffect(() => {
    if (!isPlaying || !canRunTimer) return;
    const timer = window.setInterval(() => {
      advanceOneStep(noiseMeters, speedMult);
    }, 140);
    return () => window.clearInterval(timer);
  }, [isPlaying, canRunTimer, noiseMeters, speedMult, advanceOneStep]);

  // Re-evaluate noisy estimates over current path timestamps when noise slider moves
  const handleNoiseChange = (nextNoise: number) => {
    setNoiseMeters(nextNoise);
    setHistory((prev) => {
      let prevEst: { x: number; y: number } | undefined = undefined;
      return prev.map((entry) => {
        const recomputed = stepAcousticLocalization({
          tick: entry.tick,
          t: entry.t,
          noiseMeters: nextNoise,
          previousEstimate: prevEst,
        });
        prevEst = recomputed.estimatedPos;
        return recomputed;
      });
    });
  };

  const handleReset = () => {
    setIsPlaying(false);
    setNoiseMeters(DEFAULT_ACOUSTIC_CONFIG.noiseMeters);
    setSpeedMult(DEFAULT_ACOUSTIC_CONFIG.speedMultiplier);
    setHistory(INITIAL_HISTORY);
  };

  const summary = useMemo(() => computeAcousticSummary(history), [history]);
  const latest = history[history.length - 1];

  const truePathPoints = history
    .map((s) => `${toSvgX(s.truePos.x).toFixed(1)},${toSvgY(s.truePos.y).toFixed(1)}`)
    .join(' ');
  const estPathPoints = history
    .map(
      (s) =>
        `${toSvgX(s.estimatedPos.x).toFixed(1)},${toSvgY(s.estimatedPos.y).toFixed(1)}`,
    )
    .join(' ');

  return (
    <div ref={containerRef} className="flex flex-col gap-4">
      <div className="overflow-hidden rounded-sm border border-border bg-bg">
        <svg
          role="img"
          aria-label="Planar 4-microphone array TDOA simulation plotting ground-truth acoustic source trajectory versus estimated positions"
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="block h-auto w-full select-none"
        >
          {/* Coordinate bounds & center cross */}
          <rect
            x={PAD}
            y={PAD}
            width={SVG_W - PAD * 2}
            height={SVG_H - PAD * 2}
            fill="none"
            stroke="var(--color-border)"
            strokeWidth={1}
          />
          <circle
            cx={toSvgX(0)}
            cy={toSvgY(0)}
            r={62}
            fill="none"
            stroke="var(--color-border)"
            strokeDasharray="3 4"
          />

          {/* Array perimeter connecting M0..M3 */}
          <polygon
            points={MICROPHONE_ARRAY.map(
              (m) => `${toSvgX(m.x).toFixed(1)},${toSvgY(m.y).toFixed(1)}`,
            ).join(' ')}
            fill="var(--color-accent)"
            fillOpacity={0.03}
            stroke="var(--color-border)"
            strokeDasharray="4 4"
          />

          {/* Ground-truth & Estimated trajectory polylines */}
          {truePathPoints && (
            <polyline
              fill="none"
              stroke="var(--color-violet)"
              strokeWidth={1.8}
              strokeOpacity={0.85}
              points={truePathPoints}
            />
          )}
          {estPathPoints && (
            <polyline
              fill="none"
              stroke="var(--color-signal)"
              strokeWidth={1.6}
              strokeDasharray="4 2"
              points={estPathPoints}
            />
          )}

          {/* Error vector connecting ground-truth and TDOA estimate */}
          {latest && (
            <line
              x1={toSvgX(latest.truePos.x)}
              y1={toSvgY(latest.truePos.y)}
              x2={toSvgX(latest.estimatedPos.x)}
              y2={toSvgY(latest.estimatedPos.y)}
              stroke="#F43F5E"
              strokeWidth={1.4}
              strokeDasharray="2 2"
            />
          )}

          {/* Microphones */}
          {MICROPHONE_ARRAY.map((mic) => {
            const mx = toSvgX(mic.x);
            const my = toSvgY(mic.y);
            return (
              <g key={mic.id}>
                <rect
                  x={mx - 4}
                  y={my - 4}
                  width={8}
                  height={8}
                  fill="var(--color-surface)"
                  stroke="var(--color-accent)"
                  strokeWidth={1.5}
                />
                <text
                  x={mx + (mic.x < 0 ? 8 : -8)}
                  y={my + (mic.y < 0 ? -7 : 12)}
                  textAnchor={mic.x < 0 ? 'start' : 'end'}
                  className="font-mono text-[8.5px]"
                  fill="var(--color-text-muted)"
                >
                  {mic.id}
                </text>
              </g>
            );
          })}

          {/* Ground-truth target & estimated target markers */}
          {latest && (
            <>
              <circle
                cx={toSvgX(latest.truePos.x)}
                cy={toSvgY(latest.truePos.y)}
                r={5.2}
                fill="var(--color-violet)"
              />
              <circle
                cx={toSvgX(latest.estimatedPos.x)}
                cy={toSvgY(latest.estimatedPos.y)}
                r={7}
                fill="none"
                stroke="var(--color-signal)"
                strokeWidth={1.8}
              />
            </>
          )}

          {/* Top legend */}
          <g className="font-mono text-[9px]" fill="var(--color-text-muted)">
            <text x={PAD + 6} y={14} fill="var(--color-violet)">
              ● True Path
            </text>
            <text x={PAD + 82} y={14} fill="var(--color-signal)">
              ○ TDOA Estimate
            </text>
            <text x={SVG_W - PAD} y={14} textAnchor="end">
              27m × 27m Synthetic Array Field
            </text>
          </g>
        </svg>
      </div>

      <ExperimentMetrics
        columns={4}
        metrics={[
          {
            label: 'Instant Error',
            value: `${summary.latestError.toFixed(2)} m`,
            tone: 'signal',
          },
          {
            label: 'Trajectory RMSE',
            value: `${summary.rmse.toFixed(2)} m`,
            tone: 'accent',
          },
          {
            label: 'Mean Error',
            value: `${summary.meanError.toFixed(2)} m`,
            tone: 'violet',
          },
          {
            label: 'True Source (x,y)',
            value: latest
              ? `${latest.truePos.x.toFixed(1)}, ${latest.truePos.y.toFixed(1)}`
              : '0.0, 0.0',
            tone: 'default',
          },
        ]}
      />

      <div className="grid grid-cols-1 gap-4 rounded-sm border border-border bg-bg/50 p-3.5 sm:grid-cols-2">
        <ExperimentSlider
          id="ac-noise-slider"
          label="TDOA Range Noise (σ m)"
          value={noiseMeters}
          min={0}
          max={1.5}
          step={0.05}
          valueDisplay={`${noiseMeters.toFixed(2)} m`}
          onChange={handleNoiseChange}
        />
        <ExperimentSlider
          id="ac-speed-slider"
          label="Source Speed"
          value={speedMult}
          min={0.5}
          max={2.0}
          step={0.1}
          valueDisplay={`${speedMult.toFixed(1)}×`}
          onChange={setSpeedMult}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <ExperimentControlButton
            variant="primary"
            onClick={() => setIsPlaying((prev) => !prev)}
          >
            {isPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pause Trajectory</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Move Source</span>
              </>
            )}
          </ExperimentControlButton>

          <ExperimentControlButton
            onClick={() => {
              setIsPlaying(false);
              advanceOneStep(noiseMeters, speedMult);
            }}
          >
            <StepForward className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Step Δt</span>
          </ExperimentControlButton>
        </div>

        <ExperimentResetButton onReset={handleReset} />
      </div>
    </div>
  );
}
