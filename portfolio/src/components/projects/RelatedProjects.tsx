import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { ProjectItem } from '@/types/portfolio';

interface RelatedProjectsProps {
  projects: readonly ProjectItem[];
}

export function RelatedProjects({ projects }: RelatedProjectsProps) {
  if (projects.length === 0) return null;

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
      {projects.map((rel) => (
        <Link
          key={rel.id}
          href={`/projects/${rel.slug}`}
          className="group flex flex-col justify-between gap-4 rounded-sm border border-border bg-surface/80 p-5 transition-colors hover:border-signal focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
        >
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px] uppercase tracking-wider">
              <span className="text-signal">{rel.category}</span>
              <span className="text-text-muted">{rel.status}</span>
            </div>
            <h3 className="font-headline text-lg font-semibold text-text-primary transition-colors group-hover:text-signal">
              {rel.title}
            </h3>
            <p className="font-body text-xs leading-relaxed text-text-secondary sm:text-sm">
              {rel.summary}
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {rel.techStack.slice(0, 4).map((tech) => (
                <span
                  key={tech}
                  className="rounded-sm border border-border bg-bg px-2 py-0.5 font-mono text-[10px] text-text-muted"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-accent">
            <span>View Case Study</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </span>
        </Link>
      ))}
    </div>
  );
}
