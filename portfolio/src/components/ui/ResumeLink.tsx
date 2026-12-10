import { ArrowUpRight, Download, FileText } from 'lucide-react';
import type { ProfileContent } from '@/types/portfolio';
import { PROFILE_CONTENT } from '@/content/profile';
import { cn } from '@/lib/cn';
import { isValidHttpUrl } from '@/lib/validation/contact';

export type ResumeLinkVariant = 'buttons' | 'compact' | 'inline';

interface ResumeLinkProps {
  profile?: ProfileContent;
  variant?: ResumeLinkVariant;
  className?: string;
  showMetadata?: boolean;
}

function isSafeResumeHref(path: string): boolean {
  const trimmed = path.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true;
  }
  return isValidHttpUrl(trimmed);
}

export function ResumeLink({
  profile = PROFILE_CONTENT,
  variant = 'buttons',
  className,
  showMetadata = false,
}: ResumeLinkProps) {
  const resumeHref = profile.resumePath.trim();
  if (!isSafeResumeHref(resumeHref)) {
    return null;
  }

  const version = profile.resumeVersion?.trim();
  const lastUpdated = profile.resumeLastUpdated?.trim();
  const metadataParts = [
    version ? `v${version}` : null,
    lastUpdated ? `Updated ${lastUpdated}` : null,
  ].filter(Boolean);

  if (variant === 'inline') {
    return (
      <a
        href={resumeHref}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          'inline-flex items-center gap-1.5 font-mono text-xs text-text-secondary transition-colors hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
          className,
        )}
      >
        <FileText className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
        <span>Résumé</span>
      </a>
    );
  }

  if (variant === 'compact') {
    return (
      <div className={cn('inline-flex flex-wrap items-center gap-2', className)}>
        <a
          href={resumeHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-sm border border-border-strong bg-surface px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-text-primary transition-colors hover:border-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <FileText className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
          <span>View Résumé</span>
        </a>
        <a
          href={resumeHref}
          download
          aria-label="Download résumé PDF"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-sm border border-border bg-surface px-3 py-2.5 font-mono text-xs uppercase tracking-wider text-text-secondary transition-colors hover:border-accent hover:text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">PDF</span>
        </a>
      </div>
    );
  }

  return (
    <div className={cn('flex flex-col gap-2.5', className)}>
      <div className="flex flex-wrap items-center gap-3">
        <a
          href={resumeHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[42px] items-center gap-2 rounded-sm border border-border-strong bg-surface-elevated px-4 py-2 font-mono text-xs uppercase tracking-wider text-text-primary transition-colors hover:border-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <FileText className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
          <span>View Résumé</span>
          <ArrowUpRight className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />
        </a>

        <a
          href={resumeHref}
          download
          className="inline-flex min-h-[42px] items-center gap-2 rounded-sm border border-border bg-transparent px-4 py-2 font-mono text-xs uppercase tracking-wider text-text-secondary transition-colors hover:border-accent hover:text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Download PDF</span>
        </a>
      </div>

      {showMetadata && metadataParts.length > 0 && (
        <p className="font-mono text-[11px] text-text-muted">
          {metadataParts.join(' · ')}
        </p>
      )}
    </div>
  );
}
