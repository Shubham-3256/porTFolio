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

  if (portraitSrc) {
    return (
      <figure className="relative overflow-hidden rounded-sm border border-border bg-surface">
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={portraitSrc}
            alt={ownerName ? `${ownerName} portrait` : 'Author portrait'}
            loading="lazy"
            className="h-auto max-h-56 w-full object-cover"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-bg/70 to-transparent"
          />
        </div>
        {ownerName && (
          <figcaption className="flex items-center justify-between gap-3 border-t border-border bg-surface/95 px-4 py-2 font-mono text-[11px] text-text-secondary">
            <span className="truncate font-medium text-text-primary">
              {ownerName}
            </span>
            {profile.title && (
              <span className="hidden truncate text-text-muted sm:inline">
                {profile.title}
              </span>
            )}
          </figcaption>
        )}
      </figure>
    );
  }

  return (
    <div
      className="relative overflow-hidden rounded-sm border border-border bg-surface p-4 sm:p-5"
      aria-label={ownerName ? `Identity plate for ${ownerName}` : 'Technical identity plate'}
    >
      {/* Subtle coordinate calibration background without decorative bloat */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-scientific-grid opacity-60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 h-24 w-24 bg-[radial-gradient(circle_at_top_right,var(--hero-glow-secondary),transparent_70%)]"
      />

      <div className="relative flex flex-col gap-3.5">
        <div className="flex items-center justify-between gap-3 font-mono text-[10.5px] uppercase tracking-[0.14em] text-text-muted">
          <span className="inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden="true" />
            <span>Identity Index</span>
          </span>
          {profile.availabilityStatus && (
            <span className="truncate text-right text-[10px] text-signal">
              Active
            </span>
          )}
        </div>

        <div className="flex items-center gap-4">
          {monogram && (
            <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-sm border border-border-strong bg-surface-elevated">
              <span
                aria-hidden="true"
                className="font-display text-xl font-semibold tracking-tight text-text-primary"
              >
                {monogram}
              </span>
              <span
                aria-hidden="true"
                className="absolute -right-1 -top-1 h-2 w-2 border-r border-t border-signal"
              />
              <span
                aria-hidden="true"
                className="absolute -bottom-1 -left-1 h-2 w-2 border-b border-l border-accent"
              />
            </div>
          )}

          <div className="min-w-0 flex-1">
            {ownerName && (
              <p className="font-display text-lg font-semibold tracking-tight text-text-primary sm:text-xl">
                {ownerName}
              </p>
            )}
            {profile.title && (
              <p className="mt-0.5 font-body text-xs leading-snug text-text-secondary sm:text-sm">
                {profile.title}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
