'use client';

import dynamic from 'next/dynamic';
import { useMotionPreference } from '@/hooks/useMotionPreference';
import { cn } from '@/lib/cn';
import {
  resolveDisciplineExperimentKey,
  type DisciplineExperimentKey,
} from '@/lib/experiments/registry';
import type { DisciplineItem } from '@/types/portfolio';
import { DisciplineExperimentFrame } from './DisciplineExperimentFrame';

function ExperimentLoadingFrame() {
  return (
    <div
      className="flex h-[240px] w-full items-center justify-center rounded-sm border border-border bg-bg font-mono text-xs uppercase tracking-wider text-text-muted"
      aria-busy="true"
    >
      Initializing demonstration...
    </div>
  );
}

const LazyMachineLearningExperiment = dynamic(
  () =>
    import('./MachineLearningExperiment').then(
      (mod) => mod.MachineLearningExperiment,
    ),
  { ssr: false, loading: () => <ExperimentLoadingFrame /> },
);

const LazyDeepLearningExperiment = dynamic(
  () =>
    import('./DeepLearningExperiment').then(
      (mod) => mod.DeepLearningExperiment,
    ),
  { ssr: false, loading: () => <ExperimentLoadingFrame /> },
);

const LazyDataScienceExperiment = dynamic(
  () =>
    import('./DataScienceExperiment').then((mod) => mod.DataScienceExperiment),
  { ssr: false, loading: () => <ExperimentLoadingFrame /> },
);

const LazyAttentionExperiment = dynamic(
  () => import('./AttentionExperiment').then((mod) => mod.AttentionExperiment),
  { ssr: false, loading: () => <ExperimentLoadingFrame /> },
);

function renderActiveExperiment(
  key: DisciplineExperimentKey | null,
  discipline: DisciplineItem,
) {
  switch (key) {
    case 'machine-learning':
      return <LazyMachineLearningExperiment discipline={discipline} />;
    case 'deep-learning':
      return <LazyDeepLearningExperiment discipline={discipline} />;
    case 'data-science':
      return <LazyDataScienceExperiment discipline={discipline} />;
    case 'generative-ai-llms':
      return <LazyAttentionExperiment discipline={discipline} />;
    default:
      return (
        <DisciplineExperimentFrame
          discipline={discipline}
          controls={null}
          visualization={
            <div className="flex h-[200px] items-center justify-center rounded-sm border border-border bg-bg/70 p-4 text-center font-body text-sm text-text-secondary">
              {discipline.keywords.length > 0
                ? `Core technologies: ${discipline.keywords.join(' · ')}`
                : 'Dynamically managed domain overview.'}
            </div>
          }
        />
      );
  }
}

interface DisciplineStageProps {
  discipline: DisciplineItem;
  animateTransition?: boolean;
}

export function DisciplineStage({
  discipline,
  animateTransition = false,
}: DisciplineStageProps) {
  const reducedMotion = useMotionPreference();
  const experimentKey = resolveDisciplineExperimentKey(discipline);

  return (
    <div
      id={`discipline-panel-${discipline.id}`}
      role="tabpanel"
      aria-labelledby={`discipline-tab-${discipline.id}`}
      key={discipline.id}
      className={cn(
        'rounded-sm border border-border bg-surface p-4 sm:p-5',
        !reducedMotion && animateTransition && 'motion-panel-settle',
      )}
    >
      {renderActiveExperiment(experimentKey, discipline)}
    </div>
  );
}
