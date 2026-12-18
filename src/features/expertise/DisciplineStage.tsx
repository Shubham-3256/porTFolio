'use client';

import dynamic from 'next/dynamic';
import { motion } from 'motion/react';
import { BRUTALIST_MOTION } from '@/config/brutalist-theme.config';
import { useMotionPreference } from '@/hooks/useMotionPreference';
import {
  resolveDisciplineExperimentKey,
  type DisciplineExperimentKey,
} from '@/lib/experiments/registry';
import type { DisciplineItem } from '@/types/portfolio';
import { DisciplineExperimentFrame } from './DisciplineExperimentFrame';

function ExperimentLoadingFrame() {
  return (
    <div
      className="flex h-[320px] w-full items-center justify-center border border-[var(--vi-outline-variant,#BEB9BC)] bg-[var(--vi-surface-low,#E6E3DF)] font-mono text-xs uppercase tracking-[0.06em] text-[var(--vi-ink-variant,#4A4644)]"
      aria-busy="true"
    >
      Initializing mathematical lab...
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
          labTag="CUSTOM DISCIPLINE"
          formula="y = f(x; θ)"
          disclosure="Dynamically managed expertise module."
          controls={null}
          visualization={
            <div className="flex h-[240px] items-center justify-center p-4 text-center font-body text-sm text-[var(--vi-ink-variant,#4A4644)]">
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
  const content = renderActiveExperiment(experimentKey, discipline);

  if (reducedMotion || !animateTransition) {
    return (
      <div
        id={`discipline-panel-${discipline.id}`}
        role="tabpanel"
        aria-labelledby={`discipline-tab-${discipline.id}`}
      >
        {content}
      </div>
    );
  }

  return (
    <motion.div
      key={discipline.id}
      id={`discipline-panel-${discipline.id}`}
      role="tabpanel"
      aria-labelledby={`discipline-tab-${discipline.id}`}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: BRUTALIST_MOTION.panelExpand.durationS,
        ease: BRUTALIST_MOTION.panelExpand.ease,
      }}
    >
      {content}
    </motion.div>
  );
}
