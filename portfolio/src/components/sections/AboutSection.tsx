import { ProfileIdentity } from '@/components/profile';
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
    <Section
      id="about"
      aria-labelledby="heading-about"
      className="scroll-mt-20 !py-9 md:!py-12"
    >
      <Container>
        <MotionReveal>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center lg:gap-10">
            <div className="flex flex-col gap-4 lg:col-span-7">
              <div className="flex flex-col gap-2.5">
                <TechnicalLabel tone="signal">01 / ABOUT ME</TechnicalLabel>
                <h2
                  id="heading-about"
                  className="font-display text-3xl font-semibold tracking-tight text-text-primary md:text-4xl"
                >
                  Curiosity meets computation.
                </h2>
              </div>

              {profile.bio && (
                <p className="max-w-xl font-body text-base leading-relaxed text-text-secondary md:text-[1.0625rem]">
                  {profile.bio}
                </p>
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
