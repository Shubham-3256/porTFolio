'use client';

import Link from 'next/link';
import { ArrowRight, ExternalLink, Github } from 'lucide-react';
import { useLocalPointerHighlight } from '@/hooks/useLocalPointerHighlight';
import { isValidHttpUrl } from '@/lib/validation/contact';
import type { ProjectItem } from '@/types/portfolio';
import { ProjectPreview } from './ProjectPreview';

interface ProjectCardProps {
  project: ProjectItem;
  variant?: 'row' | 'grid';
}

export function ProjectCard({ project, variant = 'row' }: ProjectCardProps) {
  const { elementRef, pointerHandlers } = useLocalPointerHighlight<HTMLElement>();

  if (variant === 'grid') {
    return (
      <article
        ref={elementRef}
        {...pointerHandlers}
        className="group motion-surface-theme scientific-pointer-card flex h-full flex-col justify-between gap-5 rounded-sm border border-border bg-surface/80 p-5 hover:-translate-y-[2px] hover:border-border-strong motion-reduce:hover:translate-y-0"
      >
        <div className="flex flex-col gap-4">
          <ProjectPreview project={project} compact />

          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px] uppercase tracking-wider">
            <span className="text-signal">{project.category}</span>
            <span className="text-text-muted">{project.status}</span>
          </div>

          <div>
            <h3 className="font-headline text-xl font-semibold text-text-primary">
              {project.title}
            </h3>
            {project.subtitle && (
              <p className="mt-0.5 font-mono text-xs text-text-muted">
                {project.subtitle}
              </p>
            )}
          </div>

          <p className="font-body text-sm leading-relaxed text-text-secondary">
            {project.summary}
          </p>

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
            className="group/link inline-flex min-h-[36px] items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-accent hover:underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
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
        </div>
      </article>
    );
  }

  return (
    <article
      ref={elementRef}
      {...pointerHandlers}
      className="group motion-surface-theme scientific-pointer-card grid grid-cols-1 gap-6 py-6 hover:bg-surface/40 lg:grid-cols-12 lg:items-center lg:px-4"
    >
      <div className="lg:col-span-5">
        <ProjectPreview project={project} compact />
      </div>

      <div className="flex flex-col gap-3 lg:col-span-5">
        <div className="flex flex-wrap items-center gap-2 font-mono text-[10.5px] uppercase tracking-wider">
          <span className="text-signal">{project.category}</span>
          <span aria-hidden="true" className="text-border-strong">
            ·
          </span>
          <span className="text-text-muted">{project.status}</span>
        </div>

        <div>
          <h3 className="font-headline text-xl font-semibold text-text-primary">
            {project.title}
          </h3>
          {project.subtitle && (
            <p className="mt-0.5 font-mono text-xs text-text-muted">
              {project.subtitle}
            </p>
          )}
        </div>

        <p className="font-body text-sm leading-relaxed text-text-secondary">
          {project.summary}
        </p>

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

      <div className="flex flex-wrap items-center gap-4 lg:col-span-2 lg:flex-col lg:items-end lg:justify-center">
        <Link
          href={`/projects/${project.slug}`}
          className="group/link inline-flex min-h-[38px] items-center gap-1.5 rounded-sm border border-border-strong bg-surface px-3.5 py-1.5 font-mono text-xs uppercase tracking-wider text-accent transition-colors hover:border-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
        >
          <span>Case Study</span>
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
            className="inline-flex items-center gap-1.5 font-mono text-xs text-text-secondary hover:text-text-primary"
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
            className="inline-flex items-center gap-1.5 font-mono text-xs text-text-secondary hover:text-text-primary"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Demo</span>
          </a>
        )}
      </div>
    </article>
  );
}
