'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import {
  NeuralHero,
  type NeuralHeroStatus,
} from '@/components/neural/NeuralHero';
import { SITE_CONFIG } from '@/config/site.config';
import { useMotionPreference } from '@/hooks/useMotionPreference';
import type { ProfileContent, SiteSettings } from '@/types/portfolio';
import { HeroContent } from './HeroContent';

interface HeroSectionProps {
  profile?: ProfileContent;
  settings?: SiteSettings;
  expertiseHref?: string;
}

const HERO_FRAME_CONTAINER =
  'mx-auto w-full max-w-[1360px] px-5 sm:px-8 min-[1720px]:max-w-[1620px] min-[1720px]:px-12 min-[2200px]:max-w-[1920px] min-[2200px]:px-16';

export function HeroSection({ profile, settings, expertiseHref }: HeroSectionProps = {}) {
  const reducedMotion = useMotionPreference();
  const sectionRef = useRef<HTMLElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const scrollProgressRef = useRef(0);

  const [isInView, setIsInView] = useState(true);
  const [isFinePointer, setIsFinePointer] = useState(true);
  const [neuralStatus, setNeuralStatus] =
    useState<NeuralHeroStatus>('initializing');
  const [activeNeuronLabel, setActiveNeuronLabel] = useState<string | null>(
    null,
  );

  const neuralModelSummary =
    settings?.neuralModelSummary || SITE_CONFIG.neuralModelSummary;

  // Detect fine pointer capability so touch scrolling stays unimpeded
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(pointer: fine)');
    const sync = () => setIsFinePointer(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Pause continuous 3D loop whenever hero scrolls completely outside viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.01 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Pointer parallax + scroll transformation driven strictly via refs & CSS custom properties
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof window === 'undefined') return;

    if (reducedMotion) {
      el.style.setProperty('--hero-px', '0');
      el.style.setProperty('--hero-py', '0');
      el.style.setProperty('--hero-scroll', '0');
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
      scrollProgressRef.current = 0;
      return;
    }

    let rafId = 0;
    let dirty = false;

    const flushStyles = () => {
      rafId = 0;
      dirty = false;
      el.style.setProperty('--hero-px', pointerRef.current.x.toFixed(4));
      el.style.setProperty('--hero-py', pointerRef.current.y.toFixed(4));
      el.style.setProperty(
        '--hero-scroll',
        scrollProgressRef.current.toFixed(4),
      );
    };

    const scheduleFlush = () => {
      if (dirty || rafId) return;
      dirty = true;
      rafId = window.requestAnimationFrame(flushStyles);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!isFinePointer || event.pointerType !== 'mouse') return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      pointerRef.current.x = Math.max(-1, Math.min(1, nx));
      pointerRef.current.y = Math.max(-1, Math.min(1, ny));
      scheduleFlush();
    };

    const handlePointerLeave = () => {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
      scheduleFlush();
    };

    const handleScroll = () => {
      const h = Math.max(480, el.offsetHeight || window.innerHeight);
      const progress = Math.max(0, Math.min(1, window.scrollY / (h * 0.85)));
      scrollProgressRef.current = progress;
      scheduleFlush();
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    if (isFinePointer) {
      el.addEventListener('pointermove', handlePointerMove, { passive: true });
      el.addEventListener('pointerleave', handlePointerLeave, {
        passive: true,
      });
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      el.removeEventListener('pointermove', handlePointerMove);
      el.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [isFinePointer, reducedMotion]);

  const interactionCue =
    neuralStatus !== 'ready'
      ? null
      : isFinePointer
        ? reducedMotion
          ? 'Hover nodes to inspect'
          : 'Hover nodes to inspect · Drag to orbit'
        : 'Tap nodes to inspect';

  return (
    <section
      id="top"
      ref={sectionRef}
      aria-label="Portfolio Introduction and Living Neural Architecture"
      className="relative flex flex-col justify-between overflow-x-clip pt-16 pb-5 sm:pt-20 sm:pb-6 lg:min-h-[100svh] lg:pt-24 lg:pb-8"
      style={
        {
          '--hero-px': '0',
          '--hero-py': '0',
          '--hero-scroll': '0',
        } as React.CSSProperties
      }
    >
      {/* Multi-scale scientific coordinate grid */}
      <div
        aria-hidden="true"
        className="bg-scientific-grid pointer-events-none absolute inset-0"
        style={{
          opacity: 'calc(0.85 - var(--hero-scroll, 0) * 0.55)',
          transform:
            'translate3d(calc(var(--hero-px, 0) * -6px), calc(var(--hero-py, 0) * -4px), 0)',
          maskImage:
            'radial-gradient(ellipse 88% 84% at 58% 48%, rgba(0,0,0,0.95) 28%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 88% 84% at 58% 48%, rgba(0,0,0,0.95) 28%, transparent 100%)',
        }}
      />

      {/* Restrained localized optical glow behind neural volume */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          opacity: 'calc(1 - var(--hero-scroll, 0) * 0.5)',
          background:
            'radial-gradient(640px circle at calc(66% + var(--hero-px, 0) * 28px) calc(46% + var(--hero-py, 0) * 22px), var(--hero-glow-color), var(--hero-glow-secondary) 40%, transparent 74%)',
        }}
      />

      {/* Bottom transition veil */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-bg/40 via-transparent to-bg"
      />

      {/* Desktop seamless left-column tonal legibility fade matching active theme color */}
      <div
        aria-hidden="true"
        className="hero-left-scrim pointer-events-none hidden lg:block lg:absolute lg:inset-y-0 lg:left-0 lg:z-[3] lg:w-[56%] min-[1900px]:w-[50%]"
      />

      {/* Desktop corner laboratory coordinate marker */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden xl:flex absolute right-8 min-[1720px]:right-12 min-[2200px]:right-16 top-24 z-10 items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-text-muted/65"
      >
        <span>MLP // 8→14→18→14→4</span>
        <span className="h-2.5 w-[1px] bg-border-strong" />
        <span>FWD PASS</span>
      </div>

      {/* Main hero stage: adaptive flow on mobile/tablet, asymmetric full-bleed on desktop via single NeuralHero */}
      <div className="mt-2 flex w-full flex-col gap-2.5 min-[375px]:mt-3 min-[375px]:gap-3 sm:mt-4 sm:gap-4 lg:my-auto">
        <div className={`${HERO_FRAME_CONTAINER} relative z-10 pointer-events-none`}>
          <div className="pointer-events-auto max-w-[590px] xl:max-w-[660px] min-[1900px]:max-w-[760px]">
            <HeroContent profile={profile} settings={settings} expertiseHref={expertiseHref} />
          </div>
        </div>

        {/* Single NeuralHero instance: stacked closely beneath CTAs on mobile/tablet, full-bleed stage at lg+ */}
        <div
          className="pointer-events-auto mx-auto w-full max-w-[1360px] px-4 sm:px-8 lg:max-w-none lg:px-0 lg:absolute lg:inset-0 lg:z-[1]"
          style={{
            transform:
              'translate3d(0, calc(var(--hero-scroll, 0) * 22px), 0) scale(calc(1 - var(--hero-scroll, 0) * 0.032))',
            opacity: 'calc(1 - var(--hero-scroll, 0) * 0.45)',
          }}
        >
          <NeuralHero
            className="h-[180px] min-[375px]:h-[300px] sm:h-[360px] md:h-[420px] lg:h-full"
            pointerRef={pointerRef}
            scrollProgressRef={scrollProgressRef}
            isInView={isInView}
            isFinePointer={isFinePointer}
            reducedMotion={reducedMotion}
            onActiveNeuronChange={setActiveNeuronLabel}
            onStatusChange={setNeuralStatus}
          />
        </div>
      </div>

      {/* Bottom model telemetry + scroll explore anchor */}
      <div className={`${HERO_FRAME_CONTAINER} relative z-10 mt-3 sm:mt-4`}>
        <div
          className="hero-settle-enter flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5 border-t border-border pt-2.5 font-mono text-[10.5px] text-text-muted sm:pt-3 sm:text-[11px]"
          style={{ '--hero-delay': '880ms' } as React.CSSProperties}
        >
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-1.5 uppercase tracking-wider text-signal">
              <span
                className="inline-block h-1.5 w-1.5 rounded-full bg-signal"
                aria-hidden="true"
              />
              <span>Live Neural Model</span>
            </span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span className="w-full sm:w-auto">{neuralModelSummary}</span>
            {activeNeuronLabel ? (
              <>
                <span aria-hidden="true" className="hidden sm:inline">
                  ·
                </span>
                <span className="hidden sm:inline text-accent">
                  Inspecting {activeNeuronLabel}
                </span>
              </>
            ) : interactionCue ? (
              <span className="hidden md:inline text-text-muted/80">
                · {interactionCue}
              </span>
            ) : null}
          </div>

          <a
            href="#about"
            className="inline-flex min-h-[36px] items-center gap-2 uppercase tracking-[0.12em] text-text-secondary transition-colors hover:text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent rounded-sm sm:min-h-0"
          >
            <span>Scroll to explore</span>
            <ArrowDown
              className="hero-scroll-cue h-3.5 w-3.5 text-signal"
              aria-hidden="true"
            />
          </a>
        </div>
      </div>
    </section>
  );
}
