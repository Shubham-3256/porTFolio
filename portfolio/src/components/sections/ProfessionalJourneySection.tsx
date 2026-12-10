import { CredentialCard } from '@/components/journey';
import {
  Container,
  MotionReveal,
  Section,
  SectionHeading,
} from '@/components/ui';
import { ACHIEVEMENTS_CONTENT } from '@/content/achievements';
import { CERTIFICATIONS_CONTENT } from '@/content/certifications';
import { EDUCATION_CONTENT } from '@/content/education';
import { EXPERIENCE_CONTENT } from '@/content/experience';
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
} from '@/types/portfolio';
import { EducationSection } from './EducationSection';
import { ExperienceSection } from './ExperienceSection';

interface ProfessionalJourneySectionProps {
  education?: readonly EducationEntry[];
  experience?: readonly ExperienceEntry[];
  certifications?: readonly CertificationEntry[];
  achievements?: readonly AchievementEntry[];
  showCertifications?: boolean;
  showAchievements?: boolean;
}

export function ProfessionalJourneySection({
  education = EDUCATION_CONTENT,
  experience = EXPERIENCE_CONTENT,
  certifications = CERTIFICATIONS_CONTENT,
  achievements = ACHIEVEMENTS_CONTENT,
  showCertifications = true,
  showAchievements = true,
}: ProfessionalJourneySectionProps = {}) {
  const visibleEdu = getVisibleEducationEntries(education);
  const visibleExp = getVisibleExperienceEntries(experience);
  const visibleCerts = getVisibleCertifications(certifications, showCertifications);
  const visibleAchievements = getVisibleAchievements(
    achievements,
    showAchievements,
  );

  if (
    visibleEdu.length === 0 &&
    visibleExp.length === 0 &&
    visibleCerts.length === 0 &&
    visibleAchievements.length === 0
  ) {
    return null;
  }

  const hasBothTracks = visibleEdu.length > 0 && visibleExp.length > 0;

  return (
    <Section id="journey" aria-labelledby="heading-journey" className="scroll-mt-20">
      <Container>
        <MotionReveal>
          <div className="mb-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading
              id="heading-journey"
              eyebrow="04 / BACKGROUND"
              title="Education & Experience."
            />

            <div className="flex flex-wrap items-center gap-4 font-mono text-[10.5px] uppercase tracking-[0.1em] text-text-muted">
              {visibleEdu.length > 0 && (
                <span className="inline-flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rotate-45 border border-signal bg-bg"
                  />
                  <span>Academic Track</span>
                </span>
              )}
              {visibleExp.length > 0 && (
                <span className="inline-flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full border border-accent bg-bg"
                  />
                  <span>Internships &amp; Practice</span>
                </span>
              )}
            </div>
          </div>

          {(visibleEdu.length > 0 || visibleExp.length > 0) && (
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
              {visibleEdu.length > 0 && (
                <div className={hasBothTracks ? 'lg:col-span-5' : 'lg:col-span-12'}>
                  <EducationSection entries={visibleEdu} />
                </div>
              )}
              {visibleExp.length > 0 && (
                <div className={hasBothTracks ? 'lg:col-span-7' : 'lg:col-span-12'}>
                  <ExperienceSection entries={visibleExp} />
                </div>
              )}
            </div>
          )}

          {visibleCerts.length > 0 && (
            <div className="mt-12 border-t border-border pt-8">
              <div className="mb-4 flex items-center justify-between gap-2">
                <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-text-muted">
                  Certifications
                </h3>
                <span className="font-mono text-[10.5px] tabular-nums text-text-muted">
                  {visibleCerts.length}{' '}
                  {visibleCerts.length === 1 ? 'entry' : 'entries'}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {visibleCerts.map((cert) => (
                  <CredentialCard
                    key={cert.id}
                    kind="certification"
                    item={cert}
                  />
                ))}
              </div>
            </div>
          )}

          {visibleAchievements.length > 0 && (
            <div className="mt-12 border-t border-border pt-8">
              <div className="mb-4 flex items-center justify-between gap-2">
                <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-text-muted">
                  Achievements
                </h3>
                <span className="font-mono text-[10.5px] tabular-nums text-text-muted">
                  {visibleAchievements.length}{' '}
                  {visibleAchievements.length === 1 ? 'entry' : 'entries'}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {visibleAchievements.map((ach) => (
                  <CredentialCard
                    key={ach.id}
                    kind="achievement"
                    item={ach}
                  />
                ))}
              </div>
            </div>
          )}
        </MotionReveal>
      </Container>
    </Section>
  );
}
