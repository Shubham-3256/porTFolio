import {
  GridLineDraw,
  MaskedTextReveal,
  ScrollHighlightText,
} from '@/components/motion';
import {
  EditorialHeading,
  StructuralContainer,
  StructuralGrid,
  TechnicalIndex,
} from '@/components/ui/brutalist';
import { ACHIEVEMENTS_CONTENT } from '@/content/achievements';
import { CERTIFICATIONS_CONTENT } from '@/content/certifications';
import { EDUCATION_CONTENT } from '@/content/education';
import { EXPERIENCE_CONTENT } from '@/content/experience';
import { PROFILE_CONTENT } from '@/content/profile';
import {
  getVisibleAchievements,
  getVisibleCertifications,
  getVisibleEducationEntries,
  getVisibleExperienceEntries,
} from '@/lib/identityAndJourney';
import type {
  AchievementEntry,
  CertificationEntry,
  EducationEntry,
  ExperienceEntry,
  ProfileContent,
} from '@/types/portfolio';
import { BackgroundAccordionList } from './BackgroundAccordionList';
import { ProfilePortrait } from './ProfilePortrait';

interface AboutSectionProps {
  profile?: ProfileContent;
  education?: readonly EducationEntry[];
  experience?: readonly ExperienceEntry[];
  certifications?: readonly CertificationEntry[];
  achievements?: readonly AchievementEntry[];
  showCertifications?: boolean;
  showAchievements?: boolean;
}

export function AboutSection({
  profile = PROFILE_CONTENT,
  education = EDUCATION_CONTENT,
  experience = EXPERIENCE_CONTENT,
  certifications = CERTIFICATIONS_CONTENT,
  achievements = ACHIEVEMENTS_CONTENT,
  showCertifications = true,
  showAchievements = true,
}: AboutSectionProps = {}) {
  const visibleEdu = getVisibleEducationEntries(education);
  const visibleExp = getVisibleExperienceEntries(experience);
  const visibleCerts = getVisibleCertifications(certifications, showCertifications);
  const visibleAchievements = getVisibleAchievements(
    achievements,
    showAchievements,
  );

  const sectionLabel = profile.backgroundLabel?.trim() || '01 — BACKGROUND';
  const sectionHeading =
    profile.backgroundHeading?.trim() || 'Education & Experience.';
  const recordCount = visibleExp.length + visibleEdu.length;

  return (
    <section
      id="about"
      aria-labelledby="heading-about"
      className="scroll-mt-20 border-b border-[var(--vi-outline-variant,var(--color-border))] bg-[var(--vi-surface,var(--color-bg))] transition-colors duration-[300ms]"
    >
      <StructuralContainer className="py-12 sm:py-16">
        {/* Top Split Header */}
        <StructuralGrid
          gap="lg"
          className="border-b border-[var(--vi-outline-variant,var(--color-border))] pb-8"
        >
          <div className="col-span-4 md:col-span-8 lg:col-span-3">
            <TechnicalIndex>{sectionLabel}</TechnicalIndex>
          </div>
          <div className="col-span-4 md:col-span-8 lg:col-span-9">
            <MaskedTextReveal>
              <EditorialHeading
                as="h2"
                id="heading-about"
                variant="display-lg"
                className="text-balance"
              >
                {sectionHeading}
              </EditorialHeading>
            </MaskedTextReveal>
          </div>
        </StructuralGrid>

        {/* Asymmetric Split: Portrait + Summary | Chronological Accordions */}
        <StructuralGrid gap="lg" className="pt-8">
          <div className="col-span-4 flex flex-col gap-6 md:col-span-8 lg:col-span-4 lg:border-r lg:border-[var(--vi-outline-variant,var(--color-border))] lg:pr-6">
            <ProfilePortrait profile={profile} />

            {profile.bio && (
              <p className="font-body text-[15px] leading-relaxed text-[var(--vi-ink-variant,var(--color-text-secondary))]">
                <ScrollHighlightText>{profile.bio}</ScrollHighlightText>
              </p>
            )}

            <div className="grid grid-cols-2 gap-4 border-t border-[var(--vi-outline-variant,var(--color-border))] pt-4">
              <div>
                <p className="font-display text-2xl font-medium text-[var(--vi-ink,#000000)] tabular-nums sm:text-[28px]">
                  04
                </p>
                <p className="font-mono text-[11px] uppercase tracking-[0.04em] text-[var(--vi-ink-variant,#4A4644)]">
                  Core Disciplines
                </p>
              </div>
              <div>
                <p className="font-display text-2xl font-medium text-[var(--vi-accent,#0009F2)] tabular-nums sm:text-[28px]">
                  {String(recordCount).padStart(2, '0')}
                </p>
                <p className="font-mono text-[11px] uppercase tracking-[0.04em] text-[var(--vi-ink-variant,#4A4644)]">
                  Verified Records
                </p>
              </div>
            </div>
          </div>

          <div className="col-span-4 min-w-0 md:col-span-8 lg:col-span-8">
            <BackgroundAccordionList
              education={visibleEdu}
              experience={visibleExp}
              certifications={visibleCerts}
              achievements={visibleAchievements}
            />
          </div>
        </StructuralGrid>
      </StructuralContainer>

      <GridLineDraw />
    </section>
  );
}
