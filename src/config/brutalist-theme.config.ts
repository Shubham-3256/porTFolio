/**
 * porTFolio — Architectural Brutalism Design System Tokens
 * Derived from Stitch Design System Specification (Phase 02).
 * Kept isolated from legacy tokens until Phase 03 presentation swap.
 */

export const BRUTALIST_COLORS = {
  electricBlue: '#0009F2',
  concreteGrey: '#BEB9BC',
  materialGrey: '#9C9390',
  light: {
    primary: '#0009F2',
    primaryGraphic: '#0009F2',
    primaryFill: '#0009F2',
    onPrimary: '#FFFFFF',
    primaryContainer: '#E0E0FF',
    onPrimaryContainer: '#0005AA',
    secondary: '#1A1A1A',
    onSecondary: '#EEECE9',
    background: '#EEECE9',
    onBackground: '#000000',
    surface: '#EEECE9',
    surfaceLow: '#E6E3DF',
    surfaceContainer: '#DCD8D4',
    surfaceHigh: '#BEB9BC',
    onSurface: '#000000',
    onSurfaceVariant: '#4A4644',
    outline: '#9C9390',
    outlineVariant: '#BEB9BC',
    error: '#BA1A1A',
    onError: '#FFFFFF',
  },
  dark: {
    primary: '#6674FF',
    primaryGraphic: '#4068FF',
    primaryFill: '#0009F2',
    primaryInteractive: '#4068FF',
    onPrimary: '#FFFFFF',
    primaryContainer: '#0009F2',
    onPrimaryContainer: '#FFFFFF',
    secondary: '#EEECE9',
    onSecondary: '#111111',
    background: '#111111',
    onBackground: '#EEECE9',
    surface: '#111111',
    surfaceLow: '#1A1A1A',
    surfaceContainer: '#222222',
    surfaceHigh: '#2E2E2E',
    onSurface: '#EEECE9',
    onSurfaceVariant: '#BEB9BC',
    outline: '#76716E',
    outlineVariant: '#383635',
    error: '#FFB4AB',
    onError: '#690005',
  },
} as const;

export const BRUTALIST_TYPOGRAPHY = {
  fonts: {
    display: 'var(--font-inter-tight), "Inter Tight", system-ui, sans-serif',
    body: 'var(--font-inter-tight), "Inter Tight", system-ui, sans-serif',
    mono: 'var(--font-source-code-pro), "Source Code Pro", monospace',
  },
  scale: {
    displayXl: { size: 'clamp(2.75rem, 8.3vw, 7.5rem)', lineHeight: '0.9', tracking: '-0.04em', weight: 500 },
    displayLg: { size: 'clamp(2.25rem, 5vw, 4.5rem)', lineHeight: '0.94', tracking: '-0.03em', weight: 500 },
    headlineLg: { size: 'clamp(1.75rem, 2.8vw, 2.5rem)', lineHeight: '1.05', tracking: '-0.02em', weight: 500 },
    headlineMd: { size: '1.75rem', lineHeight: '1.14', tracking: '-0.015em', weight: 500 },
    titleLg: { size: '1.375rem', lineHeight: '1.18', tracking: '-0.01em', weight: 500 },
    titleMd: { size: '1.125rem', lineHeight: '1.28', tracking: '-0.008em', weight: 500 },
    bodyLg: { size: '1.125rem', lineHeight: '1.5', tracking: '0em', weight: 400 },
    bodyMd: { size: '0.9375rem', lineHeight: '1.46', tracking: '0em', weight: 400 },
    bodySm: { size: '0.8125rem', lineHeight: '1.46', tracking: '0em', weight: 400 },
    labelMd: { size: '0.75rem', lineHeight: '1.33', tracking: '0.06em', weight: 500 },
    labelSm: { size: '0.6875rem', lineHeight: '1.27', tracking: '0.08em', weight: 500 },
  },
} as const;

export const BRUTALIST_SPACING = {
  gutterXs: '4px',
  gutterSm: '8px',
  gutterMd: '16px',
  gutterLg: '24px',
  gutterXl: '32px',
  sectionSm: '48px',
  sectionMd: '64px',
  sectionLg: '96px',
  pageMargin: '24px',
} as const;

export const BRUTALIST_RADII = {
  none: '0px',
} as const;

export const BRUTALIST_MOTION = {
  stateChange: {
    durationMs: 120,
    durationS: 0.12,
    ease: [0.2, 0, 0, 1] as const,
  },
  navUnderline: {
    durationMs: 180,
    durationS: 0.18,
    ease: [0.2, 0, 0, 1] as const,
  },
  panelExpand: {
    durationMs: 280,
    durationS: 0.28,
    ease: [0.2, 0, 0, 1] as const,
  },
  gridReveal: {
    durationMs: 420,
    durationS: 0.42,
    ease: [0.16, 1, 0.3, 1] as const,
  },
  heroTitle: {
    durationMs: 520,
    mobileDurationMs: 460,
    delayMs: 80,
    durationS: 0.52,
    ease: [0.16, 1, 0.3, 1] as const,
  },
  lineDraw: {
    durationMs: 520,
    durationS: 0.52,
    ease: [0.16, 1, 0.3, 1] as const,
  },
  imageReveal: {
    durationMs: 600,
    heroDelayMs: 140,
    durationS: 0.6,
    ease: [0.16, 1, 0.3, 1] as const,
  },
} as const;
