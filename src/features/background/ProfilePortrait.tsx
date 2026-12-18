'use client';

import { useEffect, useRef } from 'react';
import { DirectionalImageReveal } from '@/components/motion';
import { ArchitecturalFrame } from '@/components/ui/brutalist';
import { useMotionPreference } from '@/hooks/useMotionPreference';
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
  const reducedMotion = useMotionPreference();
  const imgRef = useRef<HTMLImageElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  const portraitSrc = resolveConfiguredPortraitUrl(profile.portraitUrl);
  const ownerName = resolveOwnerHeadingName(profile);
  const monogram = deriveProfileMonogram(profile);
  const altText =
    profile.portraitAlt?.trim() ||
    (ownerName ? `${ownerName} portrait` : 'Author portrait');

  useEffect(() => {
    const frame = frameRef.current;
    const img = imgRef.current;
    if (!frame || !img || reducedMotion) return undefined;
    if (typeof window === 'undefined') return undefined;
    const mq = window.matchMedia('(pointer: fine)');
    if (!mq.matches) return undefined;

    const handleMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const rect = frame.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      img.style.transform = `scale(1.03) translate3d(${(-nx * 4).toFixed(2)}px, ${(-ny * 4).toFixed(2)}px, 0)`;
    };

    const handleLeave = () => {
      img.style.transform = 'scale(1) translate3d(0, 0, 0)';
    };

    frame.addEventListener('pointermove', handleMove, { passive: true });
    frame.addEventListener('pointerleave', handleLeave, { passive: true });
    return () => {
      frame.removeEventListener('pointermove', handleMove);
      frame.removeEventListener('pointerleave', handleLeave);
    };
  }, [reducedMotion]);

  return (
    <aside
      ref={frameRef}
      aria-label={
        ownerName ? `Identity card for ${ownerName}` : 'Identity index card'
      }
      className="flex flex-col gap-3"
    >
      <DirectionalImageReveal>
        <ArchitecturalFrame className="aspect-[4/4.2] w-full">
          {portraitSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              ref={imgRef}
              src={portraitSrc}
              alt={altText}
              loading="lazy"
              className="h-full w-full object-cover grayscale contrast-[1.06] transition-[transform,filter] duration-[420ms] ease-[cubic-bezier(0.16,1,0.3,1)] hover:grayscale-0 motion-reduce:transition-none"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[var(--vi-surface-low,#E6E3DF)]">
              <div className="flex h-24 w-24 items-center justify-center border border-[var(--vi-outline,#9C9390)] bg-[var(--vi-surface,#EEECE9)]">
                <span
                  aria-hidden="true"
                  className="font-display text-3xl font-medium tracking-tight text-[var(--vi-ink,#000000)]"
                >
                  {monogram || 'VI'}
                </span>
              </div>
            </div>
          )}
        </ArchitecturalFrame>
      </DirectionalImageReveal>

      <div className="flex items-baseline justify-between gap-3 border-b border-[var(--vi-outline-variant,#BEB9BC)] pb-3">
        <div>
          {ownerName && (
            <p className="font-display text-lg font-medium tracking-[-0.01em] text-[var(--vi-ink,#000000)]">
              {ownerName}
            </p>
          )}
          {profile.title && (
            <p className="font-mono text-[11px] uppercase tracking-[0.05em] text-[var(--vi-ink-variant,#4A4644)]">
              {profile.title}
            </p>
          )}
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--vi-accent,#0009F2)]">
          ID // 01
        </span>
      </div>
    </aside>
  );
}
