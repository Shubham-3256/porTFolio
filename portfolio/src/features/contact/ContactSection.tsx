import { ArrowUpRight, Mail, MapPin } from 'lucide-react';
import { GridLineDraw, MaskedTextReveal } from '@/components/motion';
import { ResumeLink, SocialLinks } from '@/components/ui';
import { StructuralContainer } from '@/components/ui/brutalist';
import { PROFILE_CONTENT } from '@/content/profile';
import { isServiceRoleConfigured } from '@/lib/supabase/config';
import { isValidEmail, isValidHttpUrl } from '@/lib/validation/contact';
import type { ProfileContent, SiteSettings } from '@/types/portfolio';
import { ContactForm } from './ContactForm';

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

  const sectionIndex = settings && !settings.showGitHubSection ? '03' : '04';

  return (
    <section
      id="contact"
      aria-labelledby="heading-contact"
      className="scroll-mt-20 border-b border-[var(--vi-outline-variant)] bg-[var(--vi-surface)]"
    >
      {/* Electric-blue architectural headline band */}
      <div className="border-b border-[#FFFFFF]/20 bg-[#0009F2] text-[#FFFFFF]">
        <StructuralContainer className="py-14 lg:py-20">
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#FFFFFF]/80">
            {sectionIndex} — CONTACT
          </span>
          <MaskedTextReveal delayMs={40}>
            <h2
              id="heading-contact"
              className="mt-3 max-w-5xl font-display text-[clamp(2.25rem,6vw,5.25rem)] font-medium uppercase leading-[0.94] tracking-[-0.03em] text-[#FFFFFF] text-balance"
            >
              {profile.contactHeadline || "LET'S BUILD SOMETHING INTELLIGENT."}
            </h2>
          </MaskedTextReveal>
          {profile.contactSubtext && (
            <p className="mt-5 max-w-2xl font-body text-base leading-relaxed text-[#FFFFFF]/90 sm:text-lg">
              {profile.contactSubtext}
            </p>
          )}
        </StructuralContainer>
      </div>

      <StructuralContainer className="py-14 lg:py-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left 5-col: Identity, Availability, Channels & Résumé */}
          <div className="flex flex-col justify-between gap-8 lg:col-span-5 lg:border-r lg:border-[var(--vi-outline-variant)] lg:pr-10">
            <div className="flex flex-col gap-6">
              {availabilityStatus && (
                <div className="border border-[var(--vi-outline-variant)] bg-[var(--vi-surface-low)] p-5">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--vi-ink-variant)]">
                    Availability
                  </span>
                  <div className="mt-2 flex items-start gap-2.5">
                    <span
                      className="mt-1.5 inline-block h-2 w-2 shrink-0 bg-[var(--vi-accent)]"
                      aria-hidden="true"
                    />
                    <p className="font-body text-sm leading-relaxed text-[var(--vi-ink)]">
                      {availabilityStatus}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-1 border-b border-[var(--vi-outline-variant)] pb-5">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--vi-ink-variant)]">
                  Principal Contact
                </span>
                <p className="font-display text-xl font-medium text-[var(--vi-ink)]">
                  {profile.fullName || profile.displayName || profile.title}
                </p>
                <p className="font-mono text-xs text-[var(--vi-ink-variant)]">
                  {profile.title}
                </p>
              </div>

              {location && (
                <div className="flex items-center gap-2.5 font-body text-sm text-[var(--vi-ink-variant)]">
                  <MapPin
                    className="h-4 w-4 shrink-0 text-[var(--vi-accent)]"
                    aria-hidden="true"
                  />
                  <span>{location}</span>
                </div>
              )}

              {email && (
                <a
                  href={`mailto:${email}`}
                  className="group inline-flex items-center gap-2.5 font-mono text-sm text-[var(--vi-ink)] transition-colors hover:text-[var(--vi-accent)] break-all"
                >
                  <Mail
                    className="h-4 w-4 shrink-0 text-[var(--vi-accent)]"
                    aria-hidden="true"
                  />
                  <span>{email}</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-[2px] group-hover:-translate-y-[2px] motion-reduce:transition-none"
                    aria-hidden="true"
                  />
                </a>
              )}

              {hasExternalSocial && (
                <div className="flex flex-col gap-3 border-t border-[var(--vi-outline-variant)] pt-5">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--vi-ink-variant)]">
                    External Profiles
                  </span>
                  <SocialLinks
                    profile={profile}
                    variant="inline"
                    includeEmail={false}
                  />
                </div>
              )}
            </div>

            {hasResume && (
              <div className="flex flex-col gap-3 border-t border-[var(--vi-outline-variant)] pt-5">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--vi-ink-variant)]">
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

          {/* Right 7-col: Brutalist Contact Form */}
          <div className="lg:col-span-7">
            <ContactForm
              backendEnabled={contactBackendActive}
              contactEmail={email}
            />
          </div>
        </div>

        <GridLineDraw className="mt-14 lg:mt-16" />
      </StructuralContainer>
    </section>
  );
}
