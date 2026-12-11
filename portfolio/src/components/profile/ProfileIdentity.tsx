import { ResumeLink, SocialLinks } from '@/components/ui';
import type { ProfileContent } from '@/types/portfolio';
import { ProfilePortrait } from './ProfilePortrait';

interface ProfileIdentityProps {
  profile: ProfileContent;
}

export function ProfileIdentity({ profile }: ProfileIdentityProps) {
  const hasActionLinks = Boolean(
    profile.resumePath ||
      profile.githubProfileUrl ||
      profile.githubUsername ||
      profile.linkedinUrl ||
      profile.email ||
      profile.socialLinks.some((s) => !s.isPlaceholder && s.url),
  );

  const hasAcademic = Boolean(profile.qualification || profile.cgpa);
  const hasFooterRow = Boolean(profile.location || hasActionLinks);

  return (
    <aside
      aria-label="Personal and academic identity details"
      className="flex flex-col gap-3.5 lg:pl-2"
    >
      <ProfilePortrait profile={profile} />

      {(hasAcademic || profile.availabilityStatus || hasFooterRow) && (
        <div className="rounded-sm border border-border bg-surface/65 p-4 sm:p-5">
          <div className="flex flex-col gap-3">
            {hasAcademic && (
              <div
                className={
                  profile.availabilityStatus || hasFooterRow
                    ? 'flex flex-col gap-1.5 border-b border-border pb-3'
                    : 'flex flex-col gap-1.5'
                }
              >
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-text-muted">
                  {profile.qualification ? 'Academic Qualification' : 'Academic Performance'}
                </span>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {profile.qualification && (
                    <span className="font-headline text-sm font-semibold text-text-primary sm:text-[15px]">
                      {profile.qualification}
                    </span>
                  )}
                  {profile.cgpa && (
                    <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-sm border border-border bg-bg px-2 py-0.5 font-mono text-[11px] tabular-nums text-signal">
                      <span>CGPA</span>
                      <span className="font-semibold text-text-primary">
                        {profile.cgpa}
                      </span>
                    </span>
                  )}
                </div>
              </div>
            )}

            {profile.availabilityStatus && (
              <div
                className={
                  hasFooterRow
                    ? 'flex flex-col gap-1 border-b border-border pb-3'
                    : 'flex flex-col gap-1'
                }
              >
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-text-muted">
                  Status
                </span>
                <div className="flex items-start gap-2">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-signal"
                  />
                  <span className="font-body text-xs leading-snug text-text-secondary sm:text-sm">
                    {profile.availabilityStatus}
                  </span>
                </div>
              </div>
            )}

            {profile.location && (
              <div
                className={
                  hasActionLinks
                    ? 'flex flex-col gap-1 border-b border-border pb-3'
                    : 'flex flex-col gap-1'
                }
              >
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-text-muted">
                  Location
                </span>
                <span className="font-mono text-xs text-text-secondary">
                  {profile.location}
                </span>
              </div>
            )}

            {hasActionLinks && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5">
                <ResumeLink profile={profile} variant="inline" />
                <SocialLinks profile={profile} variant="icons" />
              </div>
            )}
          </div>
        </div>
      )}
    </aside>
  );
}
