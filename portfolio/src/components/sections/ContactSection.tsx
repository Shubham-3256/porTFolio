import { Mail, MapPin } from 'lucide-react';
import { ContactForm } from '@/components/contact';
import {
  Container,
  MotionReveal,
  ResumeLink,
  Section,
  SectionHeading,
  SocialLinks,
} from '@/components/ui';
import { PROFILE_CONTENT } from '@/content/profile';
import { isServiceRoleConfigured } from '@/lib/supabase/config';
import { isValidEmail, isValidHttpUrl } from '@/lib/validation/contact';
import type { ProfileContent, SiteSettings } from '@/types/portfolio';

interface ContactSectionProps {
  profile?: ProfileContent;
  settings?: SiteSettings;
}

export function ContactSection({
  profile = PROFILE_CONTENT,
  settings,
}: ContactSectionProps = {}) {
  const email =
    profile.email && isValidEmail(profile.email) ? profile.email.trim() : '';
  const location = profile.location.trim();
  const availabilityStatus =
    settings?.availabilityStatus ?? profile.availabilityStatus;
  const hasResume = Boolean(profile.resumePath.trim());
  const hasExternalSocial = Boolean(
    (profile.githubProfileUrl && isValidHttpUrl(profile.githubProfileUrl)) ||
      profile.githubUsername.trim() ||
      (profile.linkedinUrl && isValidHttpUrl(profile.linkedinUrl)) ||
      profile.socialLinks.some(
        (l) => !l.isPlaceholder && l.url && isValidHttpUrl(l.url),
      ),
  );

  // Contact form activates strictly when service-role persistence is ready AND setting permits
  const contactBackendActive = Boolean(
    isServiceRoleConfigured() && (settings?.contactEnabled ?? true),
  );

  const sectionEyebrow =
    settings && !settings.showGitHubSection ? '03 / CONTACT' : '04 / CONTACT';

  return (
    <Section id="contact" aria-labelledby="heading-contact" className="scroll-mt-20">
      <Container>
        <MotionReveal>
          <div className="flex flex-col gap-10">
            <SectionHeading
              id="heading-contact"
              eyebrow={sectionEyebrow}
              title={profile.contactHeadline || "Let's build something intelligent."}
              description={profile.contactSubtext}
            />

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
              <div className="flex flex-col gap-6 lg:col-span-5">
                {availabilityStatus && (
                  <div className="rounded-sm border border-border bg-surface p-5">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-text-muted">
                      Availability
                    </span>
                    <div className="mt-2 flex items-start gap-2.5">
                      <span
                        className="mt-1.5 inline-block h-2 w-2 shrink-0 rounded-full bg-signal"
                        aria-hidden="true"
                      />
                      <p className="font-body text-sm leading-relaxed text-text-primary">
                        {availabilityStatus}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex flex-col gap-5 rounded-sm border border-border bg-surface p-5 sm:p-6">
                  <div className="flex flex-col gap-1">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-text-muted">
                      Professional Identity
                    </span>
                    <p className="font-headline text-base font-semibold text-text-primary">
                      {profile.fullName || profile.displayName || profile.title}
                    </p>
                    <p className="font-mono text-xs text-text-secondary">
                      {profile.title}
                    </p>
                  </div>

                  {location && (
                    <div className="flex items-center gap-2.5 border-t border-border pt-4 font-body text-sm text-text-secondary">
                      <MapPin
                        className="h-4 w-4 shrink-0 text-signal"
                        aria-hidden="true"
                      />
                      <span>{location}</span>
                    </div>
                  )}

                  {email && (
                    <div className="flex items-center gap-2.5 border-t border-border pt-4">
                      <Mail
                        className="h-4 w-4 shrink-0 text-signal"
                        aria-hidden="true"
                      />
                      <a
                        href={`mailto:${email}`}
                        className="font-mono text-xs text-text-primary transition-colors hover:text-accent hover:underline underline-offset-4 break-all"
                      >
                        {email}
                      </a>
                    </div>
                  )}

                  {hasExternalSocial && (
                    <div className="flex flex-col gap-2.5 border-t border-border pt-4">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-text-muted">
                        External Profiles
                      </span>
                      <SocialLinks
                        profile={profile}
                        variant="labeled"
                        includeEmail={false}
                      />
                    </div>
                  )}

                  {hasResume && (
                    <div className="flex flex-col gap-2.5 border-t border-border pt-4">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-text-muted">
                        Curriculum Vitae
                      </span>
                      <ResumeLink
                        profile={profile}
                        variant="buttons"
                        showMetadata
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="lg:col-span-7">
                <ContactForm
                  backendEnabled={contactBackendActive}
                  contactEmail={email}
                />
              </div>
            </div>
          </div>
        </MotionReveal>
      </Container>
    </Section>
  );
}
