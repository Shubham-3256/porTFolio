import { ArrowRight } from 'lucide-react';
import { isAcousticTrajectoryResearch } from '@/lib/projects/researchHelpers';
import type { ResearchEntry } from '@/types/portfolio';

interface ResearchMethodologyProps {
  entry: ResearchEntry;
}

export function ResearchMethodology({ entry }: ResearchMethodologyProps) {
  const isAcoustic = isAcousticTrajectoryResearch(entry);
  const conceptSet = new Set(entry.concepts.map((c) => c.toLowerCase()));

  const acousticStages = isAcoustic
    ? [
        {
          step: '01',
          title: 'Multichannel Acoustic Signals',
          detail: conceptSet.has('multichannel acoustic signals')
            ? 'Passive ground array capture'
            : 'Synchronized multi-mic waveforms',
        },
        {
          step: '02',
          title: 'Feature Extraction',
          detail:
            [
              conceptSet.has('log-spectrograms') ? 'Log-Spectrograms' : null,
              conceptSet.has('gcc-phat') ? 'GCC-PHAT' : null,
              conceptSet.has('tdoa') ? 'TDOA' : null,
            ]
              .filter(Boolean)
              .join(' · ') || 'Spectral & delay cues',
        },
        {
          step: '03',
          title: 'Spatial Model',
          detail:
            [
              conceptSet.has('cnn / resnet') ? 'CNN / ResNet' : null,
              conceptSet.has('lstm') ? 'LSTM' : null,
              conceptSet.has('transformer') ? 'Transformer' : null,
            ]
              .filter(Boolean)
              .join(' · ') || 'Spatiotemporal encoders',
        },
        {
          step: '04',
          title: 'Trajectory Regression',
          detail: conceptSet.has('3d spatial regression')
            ? '3D Spatial Regression (x, y, z)'
            : 'Continuous position estimate',
        },
      ]
    : [];

  return (
    <div className="flex flex-col gap-4 border-t border-border pt-4">
      {entry.methodology && (
        <div>
          <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-text-muted">
            Methodology Focus
          </span>
          <p className="mt-1.5 font-body text-sm leading-relaxed text-text-secondary">
            {entry.methodology}
          </p>
        </div>
      )}

      {acousticStages.length > 0 && (
        <ol
          aria-label="Documented acoustic localization pipeline stages"
          className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {acousticStages.map((stage, idx) => (
            <li
              key={stage.step}
              className="flex flex-col justify-between gap-1.5 rounded-sm border border-border bg-bg/70 p-3"
            >
              <div className="flex items-center justify-between gap-1 font-mono text-[10px] text-signal">
                <span>STAGE {stage.step}</span>
                {idx < acousticStages.length - 1 && (
                  <ArrowRight className="h-3 w-3 text-text-muted" aria-hidden="true" />
                )}
              </div>
              <p className="font-headline text-xs font-semibold text-text-primary">
                {stage.title}
              </p>
              <p className="font-mono text-[10px] text-text-muted">
                {stage.detail}
              </p>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
