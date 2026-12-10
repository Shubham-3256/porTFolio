'use client';

import Link from 'next/link';
import { ArrowRight, ExternalLink, Github } from 'lucide-react';
import { useLocalPointerHighlight } from '@/hooks/useLocalPointerHighlight';
import { cn } from '@/lib/cn';
import { isValidHttpUrl } from '@/lib/validation/contact';
import type { ProjectItem } from '@/types/portfolio';
import { ProjectPreview } from './ProjectPreview';

interface FeaturedProjectProps {
  project: ProjectItem;
  isPrimary?: boolean;
  colSpanClass?: string;
}

export function FeaturedProject({
  project,
  isPrimary = false,
  colSpanClass = 'lg:col-span-6',
}: FeaturedProjectProps) {
  const { elementRef, pointerHandlers } = useLocalPointerHighlight<HTMLElement>();

  return (
    <article
      ref={elementRef}
      {...pointerHandlers}
      className={cn(
        'group motion-surface-theme scientific-pointer-card flex h-full flex-col justify-between gap-6 rounded-sm border border-border bg-surface/80 p-5 hover:-translate-y-[2px] hover:border-border-strong motion-reduce:hover:translate-y-0 sm:p-6',
        colSpanClass,
      )}
    >
      <div
        className={cn(
          'grid grid-cols-1 gap-6',
          isPrimary ? 'lg:grid-cols-12 lg:items-center' : 'flex-1',
        )}
      >
        <div className={isPrimary ? 'lg:col-span-7' : ''}>
          <ProjectPreview project={project} compact={!isPrimary} />
        </div>

        <div
          className={cn(
            'flex flex-col justify-between gap-4',
            isPrimary ? 'lg:col-span-5' : '',
          )}
        >
          <div className="flex flex-col gap-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider">
              <span className="text-signal">{project.category}</span>
              <span className="text-text-muted">
                {project.date &&
                project.date.toLowerCase() !== project.status.toLowerCase()
                  ? `${project.status} · ${project.date}`
                  : project.status}
              </span>
            </div>

            <div>
              <h3
                className={cn(
                  'font-headline font-semibold tracking-tight text-text-primary',
                  isPrimary ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl',
                )}
              >
                {project.title}
              </h3>
              {project.subtitle && (
                <p className="mt-1 font-mono text-xs text-text-muted">
                  {project.subtitle}
                </p>
              )}
            </div>

            <p className="font-body text-sm leading-relaxed text-text-secondary">
              {project.summary}
            </p>

            {project.highlights.length > 0 && (
              <ul className="flex flex-col gap-1.5 border-l border-accent/50 pl-3 font-mono text-[11px] text-text-secondary">
                {project.highlights.slice(0, 2).map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            )}

            <div className="flex flex-wrap gap-1.5">
              {project.techStack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-sm border border-border bg-bg px-2 py-0.5 font-mono text-[10.5px] text-text-muted"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 border-t border-border/80 pt-3">
            <Link
              href={`/projects/${project.slug}`}
              className="group/link inline-flex min-h-[36px] items-center gap-1.5 rounded-sm font-mono text-xs uppercase tracking-wider text-accent underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            >
              <span>View Case Study</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-150 group-hover/link:translate-x-1"
                aria-hidden="true"
              />
            </Link>

            {isValidHttpUrl(project.githubUrl) && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[36px] items-center gap-1.5 font-mono text-xs text-text-secondary hover:text-text-primary"
              >
                <Github className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Source</span>
              </a>
            )}

            {isValidHttpUrl(project.liveDemoUrl) && (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[36px] items-center gap-1.5 font-mono text-xs text-text-secondary hover:text-text-primary"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Demo</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
