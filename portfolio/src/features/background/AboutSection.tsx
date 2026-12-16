import { BackgroundAccordionList } from './BackgroundAccordionList';
import { ProfilePortrait } from './ProfilePortrait';
import {
  Container,
  MotionReveal,
  Section,
  TechnicalLabel,
} from '@/components/ui';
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

  const sectionLabel = profile.backgroundLabel?.trim() || '01 / BACKGROUND';
  const sectionHeading =
    profile.backgroundHeading?.trim() || 'Education & Experience.';

  return (
    <Section
      id="about"
      aria-labelledby="heading-about"
      className="scroll-mt-20 !py-10 md:!py-14"
    >
      <Container>
        <MotionReveal>
          <div className="mb-5">
            <TechnicalLabel tone="signal">{sectionLabel}</TechnicalLabel>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
            <div className="lg:col-span-4">
              <ProfilePortrait profile={profile} />
            </div>

            <div className="min-w-0 [overflow-wrap:anywhere] lg:col-span-8">
              <div className="border-b border-border pb-4">
                <h2
                  id="heading-about"
                  className="font-display text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl"
                >
                  {sectionHeading}
                </h2>
              </div>

              <BackgroundAccordionList
                education={visibleEdu}
                experience={visibleExp}
                certifications={visibleCerts}
                achievements={visibleAchievements}
              />
            </div>
          </div>
        </MotionReveal>
      </Container>
    </Section>
  );
}
