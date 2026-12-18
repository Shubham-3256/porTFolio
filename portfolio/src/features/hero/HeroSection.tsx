'use client';

import { useEffect, useRef, useState } from 'react';
import {
  GridLineDraw,
  MaskedTextReveal,
} from '@/components/motion';
import {
  EditorialHeading,
  StructuralContainer,
  StructuralGrid,
  TechnicalIndex,
} from '@/components/ui/brutalist';
import { SITE_CONFIG } from '@/config/site.config';
import { PROFILE_CONTENT } from '@/content/profile';
import { useMotionPreference } from '@/hooks/useMotionPreference';
import type { ProfileContent, SiteSettings } from '@/types/portfolio';
import { ArchitecturalSculptureStage } from './ArchitecturalSculptureStage';
import { HeroContent } from './HeroContent';
import {
  OPENING_RETRACT_MS,
  shouldPlayOpeningSequence,
  subscribeOpeningRetract,
} from './openingLifecycle';

interface HeroSectionProps {
  profile?: ProfileContent;
  settings?: SiteSettings;
  expertiseHref?: string;
}

export function HeroSection({
  profile = PROFILE_CONTENT,
  settings,
  expertiseHref = '#skills',
}: HeroSectionProps = {}) {
  const reducedMotion = useMotionPreference();
  const sectionRef = useRef<HTMLElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const scrollProgressRef = useRef(0);

  const [isInView, setIsInView] = useState(true);
  const [isFinePointer, setIsFinePointer] = useState(true);
  const [heroReady, setHeroReady] = useState(true);

  useEffect(() => {
    if (!shouldPlayOpeningSequence(reducedMotion)) {
      setHeroReady(true);
      return undefined;
    }
    setHeroReady(false);
    const unsubscribe = subscribeOpeningRetract(() => setHeroReady(true));
    const safetyTimer = window.setTimeout(
      () => setHeroReady(true),
      OPENING_RETRACT_MS + 120,
    );
    return () => {
      unsubscribe();
      window.clearTimeout(safetyTimer);
    };
  }, [reducedMotion]);

  const ownerName = (
    profile.fullName ||
    profile.displayName ||
    SITE_CONFIG.brand
  ).trim();
  const roleIdentity = (settings?.roleIdentity || SITE_CONFIG.roleIdentity).trim();
  const availability = (
    settings?.availabilityStatus ||
    profile.availabilityStatus ||
    'Available for AI/ML Systems'
  ).trim();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(pointer: fine)');
    const sync = () => setIsFinePointer(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.01 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof window === 'undefined') return;

    if (reducedMotion) {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
      scrollProgressRef.current = 0;
      return;
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (!isFinePointer || event.pointerType !== 'mouse') return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      pointerRef.current.x = Math.max(-1, Math.min(1, nx));
      pointerRef.current.y = Math.max(-1, Math.min(1, ny));
    };

    const handlePointerLeave = () => {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
    };

    const handleScroll = () => {
      const h = Math.max(480, el.offsetHeight || window.innerHeight);
      scrollProgressRef.current = Math.max(
        0,
        Math.min(1, window.scrollY / (h * 0.9)),
      );
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    if (isFinePointer) {
      el.addEventListener('pointermove', handlePointerMove, { passive: true });
      el.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    }

    return () => {
      window.removeEventListener('scroll', handleScroll);
      el.removeEventListener('pointermove', handlePointerMove);
      el.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [isFinePointer, reducedMotion]);

  return (
    <section
      id="top"
      ref={sectionRef}
      aria-label="Portfolio Introduction and Architectural Sculpture"
      className="border-b border-[var(--vi-outline-variant,var(--color-border))] bg-[var(--vi-surface,var(--color-bg))] transition-colors duration-[300ms]"
    >
      <StructuralContainer className="py-8 sm:py-12">
        {/* Top Metadata Bar */}
        <StructuralGrid className="border-b border-[var(--vi-outline-variant,var(--color-border))] pb-4 sm:pb-6">
          <div className="col-span-4 md:col-span-4 lg:col-span-6">
            <TechnicalIndex accent={false}>{roleIdentity}</TechnicalIndex>
          </div>
          <div className="col-span-4 md:col-span-4 lg:col-span-4">
            <TechnicalIndex>STATUS: {availability}</TechnicalIndex>
          </div>
          <div className="hidden lg:col-span-2 lg:block lg:text-right">
            <TechnicalIndex accent={false}>GRID // 12-COL</TechnicalIndex>
          </div>
        </StructuralGrid>

        {/* Oversized Architectural Wordmark */}
        <div className="overflow-hidden border-b border-[var(--vi-outline-variant,var(--color-border))] py-6 sm:py-8">
          <MaskedTextReveal key={heroReady ? 'hero-ready' : 'hero-wait'} immediate delayMs={heroReady ? 40 : 780}>
            <EditorialHeading
              as="h1"
              variant="display-xl"
              className="uppercase text-balance"
            >
              {ownerName}
            </EditorialHeading>
          </MaskedTextReveal>
        </div>

        {/* Asymmetric Split: Editorial Statement + Actions | Modular R3F Sculpture */}
        <StructuralGrid gap="lg" className="items-stretch pt-6 sm:pt-8">
          <div className="col-span-4 md:col-span-8 lg:col-span-5 lg:border-r lg:border-[var(--vi-outline-variant,var(--color-border))] lg:pr-6">
            <HeroContent
              profile={profile}
              settings={settings}
              expertiseHref={expertiseHref}
            />
          </div>

          <div className="col-span-4 flex flex-col gap-2 md:col-span-8 lg:col-span-7">
            <ArchitecturalSculptureStage
              pointerRef={pointerRef}
              scrollProgressRef={scrollProgressRef}
              isInView={isInView}
              isFinePointer={isFinePointer}
              reducedMotion={reducedMotion}
              heroReady={heroReady}
              className="h-[240px] min-[375px]:h-[280px] sm:h-[360px] md:h-[420px] lg:h-[460px]"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.05em] text-[var(--vi-ink-variant,var(--color-text-muted))]">
              <span>FIG 0.1 — MODULAR COMPUTATIONAL SYSTEM</span>
              <span className="tabular-nums">CONCRETE / CERAMIC / 0009F2</span>
            </div>
          </div>
        </StructuralGrid>
      </StructuralContainer>

      <GridLineDraw />
    </section>
  );
}
