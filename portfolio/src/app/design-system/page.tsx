import type { Metadata } from 'next';
import {
  Button,
  Container,
  Divider,
  Section,
  SectionHeading,
  TechnicalLabel,
  TextLink,
  ThemeToggle,
} from '@/components/ui';
import Image from 'next/image';
import { ArchitecturalFrame } from '@/components/ui/brutalist';
import { SITE_CONFIG } from '@/config/site.config';

const COLOR_SWATCHES = [
  { name: 'Background', varName: '--color-bg', className: 'bg-bg' },
  { name: 'Surface', varName: '--color-surface', className: 'bg-surface' },
  {
    name: 'Elevated',
    varName: '--color-surface-elevated',
    className: 'bg-surface-elevated',
  },
  { name: 'Accent Blue', varName: '--color-accent', className: 'bg-accent' },
  { name: 'Signal Cyan', varName: '--color-signal', className: 'bg-signal' },
  { name: 'Accent Violet', varName: '--color-violet', className: 'bg-violet' },
];

export const metadata: Metadata = {
  title: 'Internal Design System — Visible Intelligence',
  robots: {
    index: false,
    follow: false,
  },
};

export default function DesignSystemPreviewPage() {
  return (
    <main className="min-h-screen bg-bg text-text-primary">
      <header className="sticky top-0 z-30 border-b border-border bg-bg/85 backdrop-blur-md">
        <Container className="flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span
              className="inline-block h-2 w-2 rounded-full bg-signal"
              aria-hidden="true"
            />
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-text-primary">
              {SITE_CONFIG.brand}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <TechnicalLabel tone="signal">Internal Design System</TechnicalLabel>
            <ThemeToggle />
          </div>
        </Container>
      </header>

      <Container>
        <Section aria-labelledby="neural-integration-heading">
          <SectionHeading
            id="neural-integration-heading"
            eyebrow="REUSABLE VISUALIZATION"
            title="Bounded NeuralExperience Integration"
            description="Live embed from Neural Engine synchronized with the portfolio theme provider and scroll-safe container controls."
            className="mb-6"
          />
          <div className="h-[400px] sm:h-[460px] md:h-[520px]">
            <ArchitecturalFrame className="h-full w-full">
              <Image
                src="/images/hero-sculpture-fallback.jpg"
                alt="Modular architectural concrete and ceramic interlocking sculpture"
                fill
                sizes="(min-width: 1024px) 60vw, 100vw"
                className="object-cover"
              />
            </ArchitecturalFrame>
          </div>
        </Section>

        <Divider />

        <Section aria-labelledby="typography-heading">
          <SectionHeading
            id="typography-heading"
            eyebrow="TYPOGRAPHY"
            title="Stitch Editorial Type Scale"
            className="mb-6"
          />
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="flex flex-col gap-3 rounded-sm border border-border bg-surface p-6">
              <TechnicalLabel tone="accent">
                Display &amp; Headings · Space Grotesk
              </TechnicalLabel>
              <p className="font-display text-3xl font-semibold tracking-tight">
                Engineering Intelligence from Data
              </p>
              <p className="font-headline text-xl font-medium">
                Section Heading Sample (Headline Medium)
              </p>
            </div>

            <div className="flex flex-col gap-3 rounded-sm border border-border bg-surface p-6">
              <TechnicalLabel tone="signal">
                Body &amp; Technical · Instrument Sans / Space Mono
              </TechnicalLabel>
              <p className="font-body text-base leading-relaxed text-text-secondary">
                Body copy uses Instrument Sans for comfortable editorial reading.
              </p>
              <p className="font-mono text-xs text-text-muted">
                SPACE MONO · {SITE_CONFIG.neuralModelSummary}
              </p>
            </div>
          </div>
        </Section>

        <Divider />

        <Section aria-labelledby="tokens-heading">
          <SectionHeading
            id="tokens-heading"
            eyebrow="COLOUR TOKENS"
            title="Semantic Light & Dark Palette"
            className="mb-6"
          />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {COLOR_SWATCHES.map((swatch) => (
              <div
                key={swatch.name}
                className="flex flex-col gap-2 rounded-sm border border-border bg-surface p-3"
              >
                <div
                  className={`h-12 w-full rounded-sm border border-border ${swatch.className}`}
                />
                <span className="font-headline text-xs font-semibold text-text-primary">
                  {swatch.name}
                </span>
                <span className="font-mono text-[10px] text-text-muted">
                  {swatch.varName}
                </span>
              </div>
            ))}
          </div>
        </Section>

        <Divider />

        <Section aria-labelledby="controls-heading">
          <SectionHeading
            id="controls-heading"
            eyebrow="UI PRIMITIVES"
            title="Reusable Controls"
            className="mb-6"
          />
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary">Primary Action</Button>
            <Button variant="secondary">Secondary Action</Button>
            <Button variant="ghost">Ghost Action</Button>
            <TextLink href="/">Back to Portfolio ↑</TextLink>
          </div>
        </Section>
      </Container>
    </main>
  );
}
