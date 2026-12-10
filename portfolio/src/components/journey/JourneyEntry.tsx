'use client';

import { useState } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';
import {
  classifyExperienceCategory,
  formatPeriodLabel,
} from '@/lib/identityAndJourney';
import { isValidHttpUrl } from '@/lib/validation/contact';
import type { EducationEntry, ExperienceEntry } from '@/types/portfolio';

export type JourneyEntryItem =
  | { readonly kind: 'education'; readonly data: EducationEntry }
  | { readonly kind: 'experience'; readonly data: ExperienceEntry };

interface JourneyEntryProps {
  entry: JourneyEntryItem;
  index: number;
}

export function JourneyEntry({ entry }: JourneyEntryProps) {
  const [expanded, setExpanded] = useState(false);

  if (entry.kind === 'education') {
    const edu = entry.data;
    const periodLabel = formatPeriodLabel(edu);
    const hasDetails =
      edu.coursework.length > 0 || edu.achievements.length > 0;
    const shouldCollapseExtras =
      edu.coursework.length + edu.achievements.length > 6;
    const showExtras = !shouldCollapseExtras || expanded;

    return (
      <article className="group relative pl-6">
        {/* Geometric square marker on vertical track distinguishing Education */}
        <span
          aria-hidden="true"
          className="absolute -left-[5px] top-2 h-2.5 w-2.5 rotate-45 border border-signal bg-bg transition-colors group-hover:bg-signal/20"
        />

        <div className="rounded-sm border border-border bg-surface/65 p-4 transition-colors hover:border-border-strong sm:p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-signal">
              Academic Qualification
            </span>
            {periodLabel && (
              <span className="font-mono text-[11px] text-text-muted tabular-nums">
                {periodLabel}
              </span>
            )}
          </div>

          <h4 className="mt-1.5 font-headline text-lg font-semibold leading-snug text-text-primary">
            {edu.qualification}
          </h4>

          {edu.institution && (
            <p className="mt-0.5 font-body text-sm text-text-secondary">
              {edu.institution}
            </p>
          )}

          {edu.performance && (
            <div className="mt-2.5 inline-flex items-center rounded-sm border border-border bg-bg px-2.5 py-1 font-mono text-xs font-medium text-signal tabular-nums">
              {edu.performance}
            </div>
          )}

          {edu.description && (
            <p className="mt-3 font-body text-sm leading-relaxed text-text-secondary">
              {edu.description}
            </p>
          )}

          {hasDetails && shouldCollapseExtras && (
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => setExpanded((prev) => !prev)}
              className="mt-3 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-accent hover:text-signal focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            >
              <span>{expanded ? 'Hide details' : 'Show coursework & notes'}</span>
              <ChevronDown
                aria-hidden="true"
                className={cn(
                  'h-3.5 w-3.5 transition-transform duration-150',
                  expanded && 'rotate-180',
                )}
              />
            </button>
          )}

          {hasDetails && showExtras && (
            <div className="mt-3 flex flex-col gap-2.5 border-t border-border/80 pt-3">
              {edu.coursework.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {edu.coursework.map((course) => (
                    <span
                      key={course}
                      className="rounded-sm border border-border bg-bg px-2 py-0.5 font-mono text-[10.5px] text-text-secondary"
                    >
                      {course}
                    </span>
                  ))}
                </div>
              )}
              {edu.achievements.length > 0 && (
                <ul className="flex flex-col gap-1 font-body text-xs leading-relaxed text-text-secondary">
                  {edu.achievements.map((ach) => (
                    <li key={ach} className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-signal"
                      />
                      <span>{ach}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </article>
    );
  }

  const exp = entry.data;
  const periodLabel = formatPeriodLabel(exp);
  const categoryBadge = classifyExperienceCategory(exp);
  const validLinks = (exp.supportingLinks ?? []).filter((l) =>
    isValidHttpUrl(l.url),
  );
  const hasCollapsibleBody = exp.responsibilities.length > 4;
  const visibleResponsibilities =
    hasCollapsibleBody && !expanded
      ? exp.responsibilities.slice(0, 3)
      : exp.responsibilities;

  return (
    <article className="group relative pl-6">
      {/* Circular marker on vertical track distinguishing Practical Experience */}
      <span
        aria-hidden="true"
        className="absolute -left-[5px] top-2 h-2.5 w-2.5 rounded-full border border-accent bg-bg transition-colors group-hover:bg-accent/25"
      />

      <div className="rounded-sm border border-border bg-surface/65 p-4 transition-colors hover:border-border-strong sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="rounded-sm border border-border bg-bg px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-accent">
            {categoryBadge}
          </span>
          {periodLabel && (
            <span className="font-mono text-xs text-text-muted tabular-nums">
              {periodLabel}
            </span>
          )}
        </div>

        <h4 className="mt-2 font-headline text-lg font-semibold leading-snug text-text-primary">
          {exp.role}
        </h4>

        <p className="mt-0.5 font-mono text-xs uppercase tracking-wider text-text-secondary">
          {[exp.organization, exp.location].filter(Boolean).join(' · ')}
        </p>

        {exp.summary && (
          <p className="mt-3 font-body text-sm leading-relaxed text-text-secondary">
            {exp.summary}
          </p>
        )}

        {visibleResponsibilities.length > 0 && (
          <ul className="mt-3 flex flex-col gap-1.5 border-t border-border/80 pt-3 font-body text-sm text-text-secondary">
            {visibleResponsibilities.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span
                  aria-hidden="true"
                  className="mt-2 h-1 w-1 shrink-0 rounded-full bg-signal"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}

        {hasCollapsibleBody && (
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((prev) => !prev)}
            className="mt-2.5 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-accent hover:text-signal focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            <span>
              {expanded
                ? 'Collapse details'
                : `Show all ${exp.responsibilities.length} responsibilities`}
            </span>
            <ChevronDown
              aria-hidden="true"
              className={cn(
                'h-3.5 w-3.5 transition-transform duration-150',
                expanded && 'rotate-180',
              )}
            />
          </button>
        )}

        {exp.technologies && exp.technologies.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5 pt-1">
            {exp.technologies.map((tech) => (
              <span
                key={tech}
                className="rounded-sm border border-border bg-bg px-2 py-0.5 font-mono text-[10.5px] text-text-muted"
              >
                {tech}
              </span>
            ))}
          </div>
        )}

        {validLinks.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-3 border-t border-border/80 pt-2.5 font-mono text-xs">
            {validLinks.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-accent hover:text-signal hover:underline underline-offset-4"
              >
                <span>{link.label}</span>
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
