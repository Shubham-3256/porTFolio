'use client';

import { useRef, type ReactNode } from 'react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from 'motion/react';
import { BRUTALIST_MOTION } from '@/config/brutalist-theme.config';
import { useMotionPreference } from '@/hooks/useMotionPreference';
import { cn } from '@/lib/cn';

const VIEWPORT_ONCE = { once: true, amount: 'some' } as const;

interface MaskedTextRevealProps {
  children: ReactNode;
  delayMs?: number;
  immediate?: boolean;
  className?: string;
}

/**
 * Vertical clip-path + upward settle reveal for architectural display typography.
 * Collapses to instant static rendering when prefers-reduced-motion is active.
 */
export function MaskedTextReveal({
  children,
  delayMs = BRUTALIST_MOTION.heroTitle.delayMs,
  immediate = false,
  className,
}: MaskedTextRevealProps) {
  const reducedMotion = useMotionPreference();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const transition = {
    duration: BRUTALIST_MOTION.heroTitle.durationS,
    delay: delayMs / 1000,
    ease: BRUTALIST_MOTION.heroTitle.ease,
  };

  return (
    <motion.div
      initial={{ clipPath: 'inset(100% 0 0 0)', y: 18, opacity: 0.01 }}
      animate={
        immediate ? { clipPath: 'inset(0 0 0 0)', y: 0, opacity: 1 } : undefined
      }
      whileInView={
        immediate ? undefined : { clipPath: 'inset(0 0 0 0)', y: 0, opacity: 1 }
      }
      viewport={immediate ? undefined : VIEWPORT_ONCE}
      transition={transition}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface GridLineDrawProps {
  className?: string;
}

/**
 * Structural 1px horizontal divider drawing left-to-right on scroll entry.
 */
export function GridLineDraw({ className }: GridLineDrawProps) {
  const reducedMotion = useMotionPreference();

  if (reducedMotion) {
    return (
      <div
        aria-hidden="true"
        className={cn(
          'h-[1px] w-full bg-[var(--vi-outline-variant,#BEB9BC)]',
          className,
        )}
      />
    );
  }

  return (
    <motion.div
      aria-hidden="true"
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={VIEWPORT_ONCE}
      transition={{
        duration: BRUTALIST_MOTION.lineDraw.durationS,
        ease: BRUTALIST_MOTION.lineDraw.ease,
      }}
      style={{ transformOrigin: 'left' }}
      className={cn(
        'h-[1px] w-full bg-[var(--vi-outline-variant,#BEB9BC)]',
        className,
      )}
    />
  );
}

interface DirectionalImageRevealProps {
  children: ReactNode;
  immediate?: boolean;
  delayMs?: number;
  className?: string;
}

/**
 * Horizontal clip-path reveal + subtle scale settle for architectural frames.
 */
export function DirectionalImageReveal({
  children,
  immediate = false,
  delayMs = 0,
  className,
}: DirectionalImageRevealProps) {
  const reducedMotion = useMotionPreference();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const transition = {
    duration: BRUTALIST_MOTION.imageReveal.durationS,
    delay: delayMs / 1000,
    ease: BRUTALIST_MOTION.imageReveal.ease,
  };

  return (
    <motion.div
      initial={{ clipPath: 'inset(0 100% 0 0)', scale: 1.03 }}
      animate={
        immediate ? { clipPath: 'inset(0 0 0 0)', scale: 1 } : undefined
      }
      whileInView={
        immediate ? undefined : { clipPath: 'inset(0 0 0 0)', scale: 1 }
      }
      viewport={immediate ? undefined : VIEWPORT_ONCE}
      transition={transition}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface ScrollHighlightTextProps {
  children: ReactNode;
  className?: string;
}

/**
 * Scroll-progressive opacity emphasis for editorial statements without layout shift.
 */
export function ScrollHighlightText({
  children,
  className,
}: ScrollHighlightTextProps) {
  const reducedMotion = useMotionPreference();
  const ref = useRef<HTMLSpanElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.9', 'start 0.45'],
  });
  const opacity = useTransform(scrollYProgress, [0, 1], [0.42, 1]);

  if (reducedMotion) {
    return <span className={className}>{children}</span>;
  }

  return (
    <motion.span ref={ref} style={{ opacity }} className={className}>
      {children}
    </motion.span>
  );
}

interface BrutalistAccordionPanelProps {
  isOpen: boolean;
  children: ReactNode;
  className?: string;
}

/**
 * Crisp mechanical height/opacity panel transition for brutalist accordions.
 */
export function BrutalistAccordionPanel({
  isOpen,
  children,
  className,
}: BrutalistAccordionPanelProps) {
  const reducedMotion = useMotionPreference();

  if (reducedMotion) {
    return isOpen ? <div className={className}>{children}</div> : null;
  }

  return (
    <AnimatePresence initial={false}>
      {isOpen && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{
            duration: BRUTALIST_MOTION.panelExpand.durationS,
            ease: BRUTALIST_MOTION.panelExpand.ease,
          }}
          className={cn('overflow-hidden', className)}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
