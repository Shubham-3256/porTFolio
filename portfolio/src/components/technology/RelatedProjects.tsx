import Link from 'next/link';
import { ArrowUpRight, Layers } from 'lucide-react';
import type { ProjectItem } from '@/types/portfolio';

export interface RelatedProjectLinkItem {
  readonly project: ProjectItem;
  readonly matchedLabels: readonly string[];
}

interface RelatedProjectsProps {
  items: readonly RelatedProjectLinkItem[];
  subjectLabel: string;
  emptyMessage?: string;
}

export function RelatedProjects({
  items,
  subjectLabel,
  emptyMessage,
}: RelatedProjectsProps) {
  return (
    <div className="flex flex-col gap-2.5 border-t border-border pt-4">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-text-muted">
          Related Published Projects
        </span>
        <span className="font-mono text-[10.5px] tabular-nums text-signal">
          {items.length} {items.length === 1 ? 'match' : 'matches'}
        </span>
      </div>

      {items.length === 0 ? (
        <p className="rounded-sm border border-border bg-bg/60 px-3 py-2.5 font-body text-xs text-text-muted">
          {emptyMessage ||
            `No published project case studies currently declare ${subjectLabel} in their verified tech stack metadata.`}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {items.map(({ project, matchedLabels }) => (
            <li key={project.id}>
              <Link
                href={`/projects/${project.slug}`}
                className="group flex flex-col gap-1.5 rounded-sm border border-border bg-bg/70 px-3.5 py-2.5 transition-colors hover:border-signal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-headline text-sm font-semibold text-text-primary transition-colors group-hover:text-signal">
                      {project.title}
                    </p>
                    <p className="font-mono text-[10.5px] text-text-muted">
                      {project.category} · {project.status}
                    </p>
                  </div>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-text-muted transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-signal"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Layers aria-hidden="true" className="h-3 w-3 text-signal" />
                  <span className="font-mono text-[10px] text-text-secondary">
                    Metadata: {matchedLabels.join(', ')}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
