import {
  EngineeringPhilosophy,
  ProfileIdentity,
} from '@/components/profile';
import {
  Container,
  MotionReveal,
  Section,
  TechnicalLabel,
} from '@/components/ui';
import { PROFILE_CONTENT } from '@/content/profile';
import type { ProfileContent } from '@/types/portfolio';

interface AboutSectionProps {
  profile?: ProfileContent;
}

export function AboutSection({
  profile = PROFILE_CONTENT,
}: AboutSectionProps = {}) {
  return (
    <Section id="about" aria-labelledby="heading-about" className="scroll-mt-20">
      <Container>
        <MotionReveal>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
            <div className="flex flex-col gap-6 lg:col-span-7">
              <div className="flex flex-col gap-3">
                <TechnicalLabel tone="signal">01 / ABOUT ME</TechnicalLabel>
                <h2
                  id="heading-about"
                  className="font-display text-3xl font-semibold tracking-tight text-text-primary md:text-4xl"
                >
                  Curiosity meets computation.
                </h2>
              </div>

              {profile.bio && (
                <p className="max-w-prose font-body text-base leading-relaxed text-text-secondary md:text-lg">
                  {profile.bio}
                </p>
              )}

              {profile.extendedBio && (
                <p className="max-w-prose font-body text-sm leading-relaxed text-text-muted md:text-base">
                  {profile.extendedBio}
                </p>
              )}

              {profile.researchFocus && (
                <div className="border-l-2 border-signal pl-4">
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-text-muted">
                    Primary Research Direction
                  </span>
                  <p className="mt-1 font-body text-sm leading-relaxed text-text-primary md:text-base">
                    {profile.researchFocus}
                  </p>
                </div>
              )}

              <EngineeringPhilosophy />

              {profile.interests.length > 0 && (
                <div className="flex flex-col gap-2.5 pt-1">
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-text-muted">
                    Focus Areas
                  </span>
                  <ul className="flex flex-wrap gap-2">
                    {profile.interests.map((interest) => (
                      <li
                        key={interest}
                        className="rounded-sm border border-border bg-surface px-3 py-1 font-mono text-[11px] text-text-secondary"
                      >
                        {interest}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="lg:col-span-5">
              <ProfileIdentity profile={profile} />
            </div>
          </div>
        </MotionReveal>
      </Container>
    </Section>
  );
}
