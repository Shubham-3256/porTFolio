'use client';

import Image from 'next/image';
import { DirectionalImageReveal } from '@/components/motion';
import { ArchitecturalFrame } from '@/components/ui/brutalist';

interface HeroSculpturePreviewProps {
  className?: string;
}

/**
 * Clean architectural sculpture stage using the generated local fallback asset.
 * Replaced by the interactive R3F modular concrete sculpture in Phase 03.
 */
export function HeroSculpturePreview({ className }: HeroSculpturePreviewProps) {
  return (
    <DirectionalImageReveal immediate delayMs={140} className={className}>
      <ArchitecturalFrame className="h-full w-full">
        <Image
          src="/images/hero-sculpture-fallback.jpg"
          alt="Modular architectural concrete and ceramic interlocking sculpture with recessed electric-blue light seam"
          fill
          priority
          sizes="(min-width: 1024px) 52vw, 100vw"
          className="object-cover"
        />
      </ArchitecturalFrame>
    </DirectionalImageReveal>
  );
}
