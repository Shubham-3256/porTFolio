import { Layers, Microscope } from 'lucide-react';
import {
  filterPublicResearchScreenshots,
  isAcousticTrajectoryResearch,
} from '@/lib/projects/researchHelpers';
import type { ResearchEntry } from '@/types/portfolio';
import { ResearchMethodology } from './ResearchMethodology';
import { ResearchResults } from './ResearchResults';
import { ResearchTrajectory } from './ResearchTrajectory';

interface ResearchExhibitProps {
  entries: readonly ResearchEntry[];
}

export function ResearchExhibit({ entries }: ResearchExhibitProps) {
  return (
    <div className="flex flex-col gap-8">
      {entries.map((entry) => {
        const publicScreenshots = filterPublicResearchScreenshots(
          entry.supportingScreenshots,
        );
        const isAcoustic = isAcousticTrajectoryResearch(entry);

        return (
          <article
            key={entry.id}
            className="motion-surface-theme rounded-sm border border-border bg-surface/80 p-5 hover:border-border-strong sm:p-7"
          >
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
              <div className="flex flex-col gap-4 lg:col-span-6">
                <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-wider">
                  <span className="inline-flex items-center gap-1.5 text-violet">
                    <Microscope className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{entry.status}</span>
                  </span>
                  {entry.domain && (
                    <>
                      <span aria-hidden="true" className="text-border-strong">
                        ·
                      </span>
                      <span className="text-text-muted">{entry.domain}</span>
                    </>
                  )}
                  {entry.publicationDate && (
                    <>
                      <span aria-hidden="true" className="text-border-strong">
                        ·
                      </span>
                      <span className="text-text-muted">
                        {entry.publicationDate}
                      </span>
                    </>
                  )}
                </div>

                <h3 className="font-headline text-2xl font-semibold tracking-tight text-text-primary">
                  {entry.title}
                </h3>

                {(entry.authors?.length || entry.venue || entry.doi) && (
                  <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-text-muted">
                    {entry.authors && entry.authors.length > 0 && (
                      <span>Authors: {entry.authors.join(', ')}</span>
                    )}
                    {entry.venue && <span>Venue: {entry.venue}</span>}
                    {entry.doi && <span>DOI: {entry.doi}</span>}
                  </div>
                )}

                {entry.summary && (
                  <p className="font-body text-sm leading-relaxed text-text-secondary md:text-base">
                    {entry.summary}
                  </p>
                )}

                {entry.concepts.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {entry.concepts.map((concept) => (
                      <span
                        key={concept}
                        className="rounded-sm border border-border bg-bg px-2.5 py-1 font-mono text-[10.5px] text-text-muted"
                      >
                        {concept}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="lg:col-span-6">
                {publicScreenshots.length > 0 ? (
                  <figure className="overflow-hidden rounded-sm border border-border bg-surface">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={publicScreenshots[0].src}
                      alt={publicScreenshots[0].alt || entry.title}
                      className="aspect-[16/10] w-full object-cover"
                    />
                    {publicScreenshots[0].caption && (
                      <figcaption className="border-t border-border px-4 py-2 font-mono text-[11px] text-text-muted">
                        {publicScreenshots[0].caption}
                      </figcaption>
                    )}
                  </figure>
                ) : isAcoustic ? (
                  <ResearchTrajectory />
                ) : (
                  <div className="flex flex-col gap-3 rounded-sm border border-border bg-bg/70 p-5">
                    <div className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-wider text-signal">
                      <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Research Domain &amp; Key Concepts</span>
                    </div>
                    <p className="font-headline text-base font-semibold text-text-primary">
                      {entry.domain || entry.status}
                    </p>
                    <p className="font-body text-xs leading-relaxed text-text-secondary">
                      {entry.methodology || entry.summary}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <ResearchMethodology entry={entry} />
            <ResearchResults entry={entry} />
          </article>
        );
      })}
    </div>
  );
}
