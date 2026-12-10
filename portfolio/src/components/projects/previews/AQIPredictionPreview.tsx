'use client';

import { useState } from 'react';
import { Wind } from 'lucide-react';
import { cn } from '@/lib/cn';

interface PollutantRegime {
  readonly id: string;
  readonly label: string;
  readonly category: string;
  readonly features: readonly { name: string; unit: string; norm: number }[];
}

const ILLUSTRATIVE_REGIMES: readonly PollutantRegime[] = [
  {
    id: 'good',
    label: 'Sample A · Low Load',
    category: 'Good Tier (Illustrative)',
    features: [
      { name: 'PM2.5', unit: 'Low', norm: 0.22 },
      { name: 'PM10', unit: 'Low', norm: 0.28 },
      { name: 'NO2', unit: 'Low', norm: 0.18 },
      { name: 'O3', unit: 'Normal', norm: 0.34 },
    ],
  },
  {
    id: 'moderate',
    label: 'Sample B · Urban Moderate',
    category: 'Moderate Tier (Illustrative)',
    features: [
      { name: 'PM2.5', unit: 'Elevated', norm: 0.56 },
      { name: 'PM10', unit: 'Moderate', norm: 0.61 },
      { name: 'NO2', unit: 'Moderate', norm: 0.48 },
      { name: 'O3', unit: 'Normal', norm: 0.42 },
    ],
  },
  {
    id: 'sensitive',
    label: 'Sample C · Peak Episode',
    category: 'Sensitive Tier (Illustrative)',
    features: [
      { name: 'PM2.5', unit: 'High', norm: 0.86 },
      { name: 'PM10', unit: 'High', norm: 0.78 },
      { name: 'NO2', unit: 'Elevated', norm: 0.71 },
      { name: 'O3', unit: 'Elevated', norm: 0.66 },
    ],
  },
];

export function AQIPredictionPreview(_props: { isFilteredOut?: boolean }) {
  const [regimeIdx, setRegimeIdx] = useState(1);
  const regime = ILLUSTRATIVE_REGIMES[regimeIdx];

  return (
    <div className="flex flex-col gap-3 rounded-sm border border-border bg-bg/75 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-violet">
          <Wind className="h-3 w-3" aria-hidden="true" />
          <span>Illustrative Feature Example · Verification Pending</span>
        </span>
        <button
          type="button"
          onClick={() =>
            setRegimeIdx((prev) => (prev + 1) % ILLUSTRATIVE_REGIMES.length)
          }
          className="inline-flex min-h-[28px] items-center rounded-sm border border-border bg-surface px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-text-secondary transition-colors hover:border-signal hover:text-signal focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
        >
          Cycle Sample Regime
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-center">
        <div className="flex flex-col gap-2 sm:col-span-7">
          {regime.features.map((feat) => (
            <div key={feat.name} className="flex flex-col gap-1">
              <div className="flex justify-between font-mono text-[10.5px]">
                <span className="text-text-primary">{feat.name}</span>
                <span className="text-text-muted">{feat.unit}</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-sm border border-border bg-surface">
                <div
                  style={{ width: `${Math.round(feat.norm * 100)}%` }}
                  className={cn(
                    'h-full transition-all duration-300',
                    feat.norm >= 0.75
                      ? 'bg-violet'
                      : feat.norm >= 0.5
                        ? 'bg-accent'
                        : 'bg-signal',
                  )}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-col justify-between gap-2 rounded-sm border border-border bg-surface p-3 sm:col-span-5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
            Scikit-learn Output Class
          </span>
          <strong className="font-headline text-sm font-semibold text-signal">
            {regime.category}
          </strong>
          <span className="font-mono text-[10px] text-text-muted">
            Input profile: {regime.label}
          </span>
        </div>
      </div>
    </div>
  );
}
