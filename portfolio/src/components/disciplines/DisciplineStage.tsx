'use client';

import dynamic from 'next/dynamic';
import { TechnicalLabel } from '@/components/ui';
import { useMotionPreference } from '@/hooks/useMotionPreference';
import { cn } from '@/lib/cn';
import {
  getDisciplineExperimentMeta,
  resolveDisciplineExperimentKey,
  type DisciplineExperimentKey,
} from '@/lib/experiments/registry';
import type { DisciplineItem } from '@/types/portfolio';

function ExperimentLoadingFrame() {
  return (
    <div
      className="flex h-[268px] w-full items-center justify-center rounded-sm border border-border bg-bg font-mono text-xs uppercase tracking-wider text-text-muted"
      aria-busy="true"
    >
      Initializing experiment stage...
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

const LazyAgentWorkflowExperiment = dynamic(
  () =>
    import('./AgentWorkflowExperiment').then(
      (mod) => mod.AgentWorkflowExperiment,
    ),
  { ssr: false, loading: () => <ExperimentLoadingFrame /> },
);

const LazyAcousticLocalizationExperiment = dynamic(
  () =>
    import('./AcousticLocalizationExperiment').then(
      (mod) => mod.AcousticLocalizationExperiment,
    ),
  { ssr: false, loading: () => <ExperimentLoadingFrame /> },
);

function renderActiveExperiment(key: DisciplineExperimentKey | null) {
  switch (key) {
    case 'machine-learning':
      return <LazyMachineLearningExperiment />;
    case 'deep-learning':
      return <LazyDeepLearningExperiment />;
    case 'data-science':
      return <LazyDataScienceExperiment />;
    case 'generative-ai-llms':
      return <LazyAttentionExperiment />;
    case 'agentic-ai':
      return <LazyAgentWorkflowExperiment />;
    case 'ai-research':
      return <LazyAcousticLocalizationExperiment />;
    default:
      return null;
  }
}

interface DisciplineStageProps {
  discipline: DisciplineItem;
  animateTransition?: boolean;
  isAccordionPanel?: boolean;
}

export function DisciplineStage({
  discipline,
  animateTransition = false,
  isAccordionPanel = false,
}: DisciplineStageProps) {
  const reducedMotion = useMotionPreference();
  const experimentKey = resolveDisciplineExperimentKey(discipline);
  const meta = getDisciplineExperimentMeta(experimentKey);

  const stageBody = (
    <div className="flex flex-col gap-4 rounded-sm border border-border bg-surface p-4 sm:p-6">
      {/* Header row */}
      <div className="flex flex-col gap-2 border-b border-border pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <TechnicalLabel tone="signal">
            {meta?.labTag ?? `${discipline.index} / DISCIPLINE OVERVIEW`}
          </TechnicalLabel>

          <div className="flex flex-wrap gap-1.5">
            {discipline.keywords.map((kw) => (
              <span
                key={kw}
                className="rounded-sm border border-border bg-bg px-2 py-0.5 font-mono text-[10px] text-text-muted"
              >
                {kw}
              </span>
            ))}
          </div>
        </div>

        <h3 className="font-headline text-xl font-semibold text-text-primary sm:text-2xl">
          {discipline.title}
        </h3>

        <p className="max-w-prose font-body text-sm leading-relaxed text-text-secondary">
          {discipline.description}
        </p>
      </div>

      {/* Single mounted interactive visualization or custom-slug graceful fallback */}
      {experimentKey ? (
        <div key={discipline.id}>{renderActiveExperiment(experimentKey)}</div>
      ) : (
        <div className="rounded-sm border border-border bg-bg/70 p-4 font-body text-sm text-text-secondary">
          <p className="font-mono text-xs uppercase tracking-wider text-signal">
            Informational Domain View
          </p>
          <p className="mt-1.5">
            This discipline is managed dynamically via the portfolio database and
            highlights core competencies across{' '}
            {discipline.keywords.length > 0
              ? discipline.keywords.join(', ')
              : 'research and engineering'}
            .
          </p>
        </div>
      )}

      {/* Explanation + grounded scientific disclosure */}
      {meta && (
        <div className="flex flex-col gap-1 border-t border-border pt-3">
          <p className="font-body text-xs leading-relaxed text-text-secondary sm:text-[13px]">
            <strong className="font-mono text-[10.5px] uppercase tracking-wider text-text-primary">
              What this demonstrates:{' '}
            </strong>
            {meta.demonstrates}
          </p>
          <p className="font-mono text-[10.5px] text-text-muted">
            Note: {meta.disclosure}
          </p>
        </div>
      )}
    </div>
  );

  const panelProps = isAccordionPanel
    ? {
        id: `discipline-accordion-panel-${discipline.id}`,
        role: 'region' as const,
        'aria-labelledby': `discipline-accordion-btn-${discipline.id}`,
      }
    : {
        id: `discipline-panel-${discipline.id}`,
        role: 'tabpanel' as const,
        'aria-labelledby': `discipline-tab-${discipline.id}`,
      };

  return (
    <div
      {...panelProps}
      key={discipline.id}
      className={cn(!reducedMotion && animateTransition && 'motion-panel-settle')}
    >
      {stageBody}
    </div>
  );
}
