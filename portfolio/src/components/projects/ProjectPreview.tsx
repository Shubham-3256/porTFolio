'use client';

import dynamic from 'next/dynamic';
import { Layers } from 'lucide-react';
import {
  resolveProjectPreviewKind,
  resolvePublicProjectAsset,
} from '@/lib/projects/previewRegistry';
import type { ProjectItem } from '@/types/portfolio';

const LazyNeuralEnginePreview = dynamic(
  () =>
    import('./previews/NeuralEnginePreview').then(
      (m) => m.NeuralEnginePreview,
    ),
  { loading: () => <div className="h-44 rounded-sm border border-border bg-bg/60" aria-hidden="true" /> },
);

const LazyUAVTrajectoryPreview = dynamic(
  () =>
    import('./previews/UAVTrajectoryPreview').then(
      (m) => m.UAVTrajectoryPreview,
    ),
  { loading: () => <div className="h-44 rounded-sm border border-border bg-bg/60" aria-hidden="true" /> },
);

const LazyAgentWorkflowPreview = dynamic(
  () =>
    import('./previews/AgentWorkflowPreview').then(
      (m) => m.AgentWorkflowPreview,
    ),
  { loading: () => <div className="h-44 rounded-sm border border-border bg-bg/60" aria-hidden="true" /> },
);

const LazyEnergyForecastPreview = dynamic(
  () =>
    import('./previews/EnergyForecastPreview').then(
      (m) => m.EnergyForecastPreview,
    ),
  { loading: () => <div className="h-44 rounded-sm border border-border bg-bg/60" aria-hidden="true" /> },
);

const LazyAQIPredictionPreview = dynamic(
  () =>
    import('./previews/AQIPredictionPreview').then(
      (m) => m.AQIPredictionPreview,
    ),
  { loading: () => <div className="h-44 rounded-sm border border-border bg-bg/60" aria-hidden="true" /> },
);

const LazyFileTransferPreview = dynamic(
  () =>
    import('./previews/FileTransferPreview').then(
      (m) => m.FileTransferPreview,
    ),
  { loading: () => <div className="h-44 rounded-sm border border-border bg-bg/60" aria-hidden="true" /> },
);

interface ProjectPreviewProps {
  project: ProjectItem;
  compact?: boolean;
  isFilteredOut?: boolean;
}

export function ProjectPreview({
  project,
  compact = false,
  isFilteredOut = false,
}: ProjectPreviewProps) {
  const kind = resolveProjectPreviewKind(project);
  const safeCover = resolvePublicProjectAsset(project.coverImage);
  const safeDiagramUrl = resolvePublicProjectAsset(project.customDiagramUrl);

  switch (kind) {
    case 'neural-engine':
      return (
        <LazyNeuralEnginePreview
          coverImage={safeCover}
          coverAlt={project.coverAlt}
          compact={compact}
          isFilteredOut={isFilteredOut}
        />
      );
    case 'uav-trajectory':
      return <LazyUAVTrajectoryPreview isFilteredOut={isFilteredOut} />;
    case 'multi-agent':
      return <LazyAgentWorkflowPreview isFilteredOut={isFilteredOut} />;
    case 'ecotrack':
      return <LazyEnergyForecastPreview isFilteredOut={isFilteredOut} />;
    case 'aqi':
      return <LazyAQIPredictionPreview isFilteredOut={isFilteredOut} />;
    case 'fastdrop':
      return (
        <LazyFileTransferPreview
          coverImage={safeCover}
          coverAlt={project.coverAlt}
          isFilteredOut={isFilteredOut}
        />
      );
    case 'generic':
    default: {
      const assetUrl = safeCover || safeDiagramUrl;
      if (assetUrl) {
        return (
          <figure className="overflow-hidden rounded-sm border border-border bg-surface">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={assetUrl}
              alt={project.coverAlt || `${project.title} preview`}
              className={`w-full object-cover ${compact ? 'aspect-[16/9]' : 'max-h-[380px]'}`}
            />
            <figcaption className="border-t border-border px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-text-muted">
              {safeCover ? 'Project Visual' : 'System Architecture Asset'}
            </figcaption>
          </figure>
        );
      }

      return (
        <div className="flex flex-col justify-between gap-4 rounded-sm border border-border bg-bg/75 p-4">
          <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider text-text-muted">
            <span className="inline-flex items-center gap-1.5 text-signal">
              <Layers className="h-3 w-3" aria-hidden="true" />
              <span>{project.category}</span>
            </span>
            <span>{project.status}</span>
          </div>
          <p className="font-body text-xs leading-relaxed text-text-secondary">
            {project.systemArchitecture || project.summary}
          </p>
          {project.techStack.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {project.techStack.slice(0, 6).map((tech) => (
                <span
                  key={tech}
                  className="rounded-sm border border-border bg-surface px-2 py-0.5 font-mono text-[10px] text-text-muted"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}
        </div>
      );
    }
  }
}
