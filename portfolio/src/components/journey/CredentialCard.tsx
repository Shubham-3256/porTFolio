import { ArrowUpRight, Award, FileCheck2 } from 'lucide-react';
import { resolvePublicSupportingAssetUrl } from '@/lib/identityAndJourney';
import { isValidHttpUrl } from '@/lib/validation/contact';
import type { AchievementEntry, CertificationEntry } from '@/types/portfolio';

type CredentialCardProps =
  | { readonly kind: 'certification'; readonly item: CertificationEntry }
  | { readonly kind: 'achievement'; readonly item: AchievementEntry };

function isImageAssetUrl(url: string): boolean {
  return /\.(png|jpe?g|webp|avif|gif)(?:[?#].*)?$/i.test(url);
}

export function CredentialCard(props: CredentialCardProps) {
  if (props.kind === 'certification') {
    const cert = props.item;
    const publicAssetUrl = resolvePublicSupportingAssetUrl(cert.imageUrl);
    const hasCredentialUrl = isValidHttpUrl(cert.credentialUrl);

    const hasLinks = Boolean(
      hasCredentialUrl || (publicAssetUrl && !isImageAssetUrl(publicAssetUrl)),
    );

    return (
      <article
        className={`motion-surface-theme flex flex-col justify-between gap-4 rounded-sm border border-border bg-surface/75 p-5 ${
          hasLinks
            ? 'hover:-translate-y-[2px] hover:border-border-strong motion-reduce:hover:translate-y-0'
            : ''
        }`}
      >
        <div className="flex flex-col gap-2">
          {publicAssetUrl && isImageAssetUrl(publicAssetUrl) && (
            <div className="mb-1 overflow-hidden rounded-sm border border-border bg-bg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={publicAssetUrl}
                alt={cert.title}
                className="h-36 w-full object-cover"
              />
            </div>
          )}

          <div className="flex items-center justify-between gap-2 font-mono text-[10.5px] uppercase tracking-[0.12em] text-signal">
            <span className="inline-flex items-center gap-1.5">
              <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Certification</span>
            </span>
            {cert.date && (
              <span className="text-text-muted tabular-nums">{cert.date}</span>
            )}
          </div>

          <h4 className="font-headline text-base font-semibold text-text-primary">
            {cert.title}
          </h4>

          {cert.issuer && (
            <p className="font-mono text-xs text-text-secondary">
              {cert.issuer}
            </p>
          )}

          {cert.credentialId && (
            <p className="font-mono text-[11px] text-text-muted">
              Credential ID: {cert.credentialId}
            </p>
          )}
        </div>

        {(hasCredentialUrl || (publicAssetUrl && !isImageAssetUrl(publicAssetUrl))) && (
          <div className="flex flex-wrap gap-3 border-t border-border pt-3 font-mono text-xs">
            {hasCredentialUrl && (
              <a
                href={cert.credentialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-accent hover:text-signal hover:underline underline-offset-4"
              >
                <span>Verify Credential</span>
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
            {publicAssetUrl && !isImageAssetUrl(publicAssetUrl) && (
              <a
                href={publicAssetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-text-secondary hover:text-text-primary hover:underline underline-offset-4"
              >
                <span>Supporting Asset</span>
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
          </div>
        )}
      </article>
    );
  }

  const ach = props.item;
  const publicDocUrl = resolvePublicSupportingAssetUrl(ach.supportingDocUrl);
  const hasLinkUrl = isValidHttpUrl(ach.linkUrl);

  const hasLinks = Boolean(hasLinkUrl || publicDocUrl);

  return (
    <article
      className={`motion-surface-theme flex flex-col justify-between gap-4 rounded-sm border border-border bg-surface/75 p-5 ${
        hasLinks
          ? 'hover:-translate-y-[2px] hover:border-border-strong motion-reduce:hover:translate-y-0'
          : ''
      }`}
    >
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 font-mono text-[10.5px] uppercase tracking-[0.12em] text-violet">
          <span className="inline-flex items-center gap-1.5">
            <Award className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Achievement</span>
          </span>
          {ach.date && (
            <span className="text-text-muted tabular-nums">{ach.date}</span>
          )}
        </div>

        <h4 className="font-headline text-base font-semibold text-text-primary">
          {ach.title}
        </h4>

        {ach.description && (
          <p className="font-body text-sm leading-relaxed text-text-secondary">
            {ach.description}
          </p>
        )}
      </div>

      {(hasLinkUrl || publicDocUrl) && (
        <div className="flex flex-wrap gap-3 border-t border-border pt-3 font-mono text-xs">
          {hasLinkUrl && (
            <a
              href={ach.linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-accent hover:text-signal hover:underline underline-offset-4"
            >
              <span>Details</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </a>
          )}
          {publicDocUrl && (
            <a
              href={publicDocUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-text-secondary hover:text-text-primary hover:underline underline-offset-4"
            >
              <span>Supporting Document</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </a>
          )}
        </div>
      )}
    </article>
  );
}
