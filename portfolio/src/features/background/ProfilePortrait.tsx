'use client';

import {
  deriveProfileMonogram,
  resolveConfiguredPortraitUrl,
  resolveOwnerHeadingName,
} from '@/lib/identityAndJourney';
import type { ProfileContent } from '@/types/portfolio';

interface ProfilePortraitProps {
  profile: ProfileContent;
}

export function ProfilePortrait({ profile }: ProfilePortraitProps) {
  const portraitSrc = resolveConfiguredPortraitUrl(profile.portraitUrl);
  const ownerName = resolveOwnerHeadingName(profile);
  const monogram = deriveProfileMonogram(profile);
  const altText =
    profile.portraitAlt?.trim() ||
    (ownerName ? `${ownerName} portrait` : 'Author portrait');

  return (
    <aside
      aria-label={ownerName ? `Identity card for ${ownerName}` : 'Identity index card'}
      className="flex flex-col gap-4 rounded-sm border border-border bg-surface/70 p-5"
    >
      <div className="flex items-center justify-between gap-3 font-mono text-[10.5px] uppercase tracking-[0.14em] text-text-muted">
        <span>Identity Index</span>
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full bg-signal"
        />
      </div>

      <div className="relative flex aspect-[4/3.6] w-full items-center justify-center overflow-hidden rounded-sm border border-border bg-bg/75">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-scientific-grid opacity-65"
        />

        {portraitSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={portraitSrc}
            alt={altText}
            loading="lazy"
            className="relative h-full w-full object-cover"
          />
        ) : (
          <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-border-strong bg-surface-elevated/90">
            {monogram ? (
              <span
                aria-hidden="true"
                className="font-display text-3xl font-semibold tracking-tight text-text-primary"
              >
                {monogram}
              </span>
            ) : (
              <span
                aria-hidden="true"
                className="h-10 w-10 rounded-full border border-border-strong bg-surface"
              />
            )}
          </div>
        )}

        {/* Scientific 4-corner reticle brackets */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-3 h-4 w-4 border-l-2 border-t-2 border-signal"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-3 h-4 w-4 border-r-2 border-t-2 border-signal"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b-2 border-l-2 border-signal"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b-2 border-r-2 border-signal"
        />
      </div>

      <div className="flex flex-col gap-1 pt-0.5">
        {ownerName && (
          <p className="font-display text-xl font-semibold tracking-tight text-text-primary">
            {ownerName}
          </p>
        )}
        {profile.title && (
          <p className="font-body text-xs leading-relaxed text-text-secondary sm:text-sm">
            {profile.title}
          </p>
        )}
      </div>
    </aside>
  );
}
