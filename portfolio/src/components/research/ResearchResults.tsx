import Link from 'next/link';
import { ArrowRight, FileText } from 'lucide-react';
import { resolvePublicResearchPdfUrl } from '@/lib/projects/researchHelpers';
import { isValidHttpUrl } from '@/lib/validation/contact';
import type { ResearchEntry } from '@/types/portfolio';

interface ResearchResultsProps {
  entry: ResearchEntry;
}

export function ResearchResults({ entry }: ResearchResultsProps) {
  const safePdfUrl = resolvePublicResearchPdfUrl(entry.paperPdfUrl);
  const hasPaperUrl = isValidHttpUrl(entry.paperUrl);
  const hasRepoUrl = isValidHttpUrl(entry.repoUrl);

  return (
    <div className="flex flex-col gap-4 border-t border-border pt-4">
      {(entry.datasetInfo || entry.experimentalResultsSummary) && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {entry.datasetInfo && (
            <div className="rounded-sm border border-border bg-bg/65 p-3.5">
              <span className="font-mono text-[10.5px] uppercase tracking-wider text-text-muted">
                Dataset Configuration
              </span>
              <p className="mt-1 font-body text-xs leading-relaxed text-text-secondary">
                {entry.datasetInfo}
              </p>
            </div>
          )}
          {entry.experimentalResultsSummary && (
            <div className="rounded-sm border border-border bg-bg/65 p-3.5">
              <span className="font-mono text-[10.5px] uppercase tracking-wider text-text-muted">
                Verified Findings
              </span>
              <p className="mt-1 font-body text-xs leading-relaxed text-text-secondary">
                {entry.experimentalResultsSummary}
              </p>
            </div>
          )}
        </div>
      )}

      {!entry.experimentalResultsSummary && (
        <div className="rounded-sm border border-border bg-bg/50 px-3.5 py-2.5 font-mono text-[11px] leading-relaxed text-text-muted">
          Scope Note: Quantitative model benchmarks, dataset sizes, and publication
          venues are intentionally omitted until verified experimental outputs are finalized.
        </div>
      )}

      {(entry.relatedProjectSlug || hasPaperUrl || safePdfUrl || hasRepoUrl) && (
        <div className="flex flex-wrap items-center gap-4 pt-1">
          {entry.relatedProjectSlug && (
            <Link
              href={`/projects/${entry.relatedProjectSlug}`}
              className="group inline-flex min-h-[36px] items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-accent hover:underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            >
              <span>View Research Case Study</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          )}
          {hasPaperUrl && (
            <a
              href={entry.paperUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-xs text-text-secondary hover:text-text-primary hover:underline underline-offset-4"
            >
              Manuscript ↗
            </a>
          )}
          {safePdfUrl && (
            <a
              href={safePdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-text-secondary hover:text-text-primary hover:underline underline-offset-4"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Paper PDF</span>
            </a>
          )}
          {hasRepoUrl && (
            <a
              href={entry.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-xs text-text-secondary hover:text-text-primary hover:underline underline-offset-4"
            >
              Repository ↗
            </a>
          )}
        </div>
      )}
    </div>
  );
}
