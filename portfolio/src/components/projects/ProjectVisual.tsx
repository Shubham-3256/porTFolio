import type { ProjectItem } from '@/types/portfolio';
import { ProjectDiagram } from './ProjectDiagram';

interface ProjectVisualProps {
  project: ProjectItem;
  compact?: boolean;
}

export function ProjectVisual({ project, compact = false }: ProjectVisualProps) {
  if (project.coverImage) {
    return (
      <div className="group/img relative overflow-hidden rounded-sm border border-border bg-surface">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={project.coverImage}
          alt={project.coverAlt ?? `${project.title} screenshot`}
          className={`w-full object-cover transition-transform duration-300 group-hover/img:scale-[1.015] ${
            compact ? 'aspect-[16/9]' : 'max-h-[480px]'
          }`}
        />
        <div className="border-t border-border bg-surface/90 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-text-muted">
          Application Screenshot
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-sm">
      <ProjectDiagram
        diagramKey={project.diagramKey}
        customDiagramUrl={project.customDiagramUrl}
        title={`Conceptual Architecture — ${project.title}`}
      />
    </div>
  );
}
