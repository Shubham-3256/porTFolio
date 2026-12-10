import { ResumeLink, SocialLinks } from '@/components/ui';
import type { ProfileContent } from '@/types/portfolio';
import { ProfilePortrait } from './ProfilePortrait';

interface ProfileIdentityProps {
  profile: ProfileContent;
}

export function ProfileIdentity({ profile }: ProfileIdentityProps) {
  const hasLinksOrLocation = Boolean(
    profile.location ||
      profile.resumePath ||
      profile.githubProfileUrl ||
      profile.githubUsername ||
      profile.linkedinUrl ||
      profile.email ||
      profile.socialLinks.some((s) => !s.isPlaceholder && s.url),
  );

  return (
    <aside
      aria-label="Personal and academic identity details"
      className="flex flex-col gap-5 lg:pl-4"
    >
      <ProfilePortrait profile={profile} />

      <div className="rounded-sm border border-border bg-surface/65 p-5 sm:p-6">
        <div className="flex flex-col gap-4">
          {profile.qualification && (
            <div className="flex flex-col gap-1 border-b border-border pb-4">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-text-muted">
                Academic Qualification
              </span>
              <span className="font-headline text-base font-semibold text-text-primary">
                {profile.qualification}
              </span>
              {profile.cgpa && (
                <div className="mt-1 inline-flex w-fit items-center gap-2 rounded-sm border border-border bg-bg px-2.5 py-0.5 font-mono text-[11px] tabular-nums text-signal">
                  <span>CGPA</span>
                  <span className="font-semibold text-text-primary">
                    {profile.cgpa}
                  </span>
                </div>
              )}
            </div>
          )}

          {!profile.qualification && profile.cgpa && (
            <div className="flex flex-col gap-1 border-b border-border pb-4">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-text-muted">
                Academic Performance
              </span>
              <span className="font-mono text-sm font-medium tabular-nums text-signal">
                CGPA {profile.cgpa}
              </span>
            </div>
          )}

          {profile.availabilityStatus && (
            <div className="flex flex-col gap-1.5 border-b border-border pb-4">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-text-muted">
                Status
              </span>
              <div className="flex items-start gap-2">
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-signal"
                />
                <span className="font-body text-sm text-text-secondary">
                  {profile.availabilityStatus}
                </span>
              </div>
            </div>
          )}

          {profile.location && (
            <div className="flex flex-col gap-1 border-b border-border pb-4">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-text-muted">
                Location
              </span>
              <span className="font-mono text-xs text-text-secondary">
                {profile.location}
              </span>
            </div>
          )}

          {hasLinksOrLocation && (
            <div className="flex flex-col gap-3 pt-1">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-text-muted">
                Links &amp; Dossier
              </span>
              <div className="flex flex-wrap items-center gap-3">
                <SocialLinks profile={profile} variant="icons" />
                <ResumeLink profile={profile} variant="inline" />
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
