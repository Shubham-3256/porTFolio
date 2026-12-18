import { SiteFooter, SiteHeader } from '@/components/layout';
import { HeroSection, OpeningSequence } from '@/features/hero';
import { AboutSection } from '@/features/background';
import { CoreDisciplinesSection } from '@/features/expertise';
import { GitHubSection } from '@/features/github';
import { ContactSection } from '@/features/contact';
import { Container, Divider, Section } from '@/components/ui';
import { PortfolioPointer } from '@/components/ui/PortfolioPointer';
import { HOME_SECTIONS, normalizeSectionOrder } from '@/config/navigation.config';
import { isActiveDiscipline } from '@/lib/experiments/active';
import { getGitHubPortfolioData } from '@/lib/github/client';
import {
  DatabaseQueryError,
  getPublicPortfolioBundle,
} from '@/lib/services/public-content';

export const revalidate = 3600;

export default async function HomePage() {
  let bundle;
  try {
    bundle = await getPublicPortfolioBundle();
  } catch (error) {
    if (error instanceof DatabaseQueryError) {
      return (
        <main
          id="main-content"
          tabIndex={-1}
          className="flex min-h-screen items-center justify-center bg-bg px-6 focus:outline-none"
        >
          <Container>
            <Section aria-label="Service notice">
              <div className="mx-auto max-w-xl rounded-sm border border-border bg-surface p-8">
                <p className="font-mono text-xs uppercase tracking-wider text-signal">
                  Service Unavailable
                </p>
                <h1 className="mt-2 font-headline text-2xl font-semibold text-text-primary">
                  Portfolio data could not be loaded right now.
                </h1>
                <p className="mt-2 font-body text-sm text-text-secondary">
                  Please check database connectivity or retry shortly.
                </p>
              </div>
            </Section>
          </Container>
        </main>
      );
    }
    throw error;
  }

  const github = bundle.settings.showGitHubSection && bundle.settings.githubUsername
    ? await getGitHubPortfolioData({
      username: bundle.settings.githubUsername,
      featuredRepositories: bundle.featuredGitHubRepos.map((repo) => ({
        name: repo.repoName, displayOrder: repo.displayOrder, featured: repo.featured,
        customDescription: repo.customDescription, liveWebsiteUrl: repo.liveWebsiteUrl ?? undefined,
      })),
      hiddenRepositories: bundle.hiddenGitHubRepositories,
    })
    : null;
  const hasGitHub = github?.status === 'ok' && Boolean(github.profile);
  const hasExpertise = bundle.disciplines.some((item) => item.published !== false && isActiveDiscipline(item.slug || item.id));

  const sectionElements: Record<string, React.ReactNode> = {
    about: (
      <AboutSection
        profile={bundle.profile}
        education={bundle.education}
        experience={bundle.experience}
        certifications={bundle.certifications}
        achievements={bundle.achievements}
        showCertifications={bundle.settings.showCertificationsSection}
        showAchievements={bundle.settings.showAchievementsSection}
      />
    ),
    disciplines: hasExpertise ? <CoreDisciplinesSection disciplines={bundle.disciplines} /> : null,
    'open-source': hasGitHub && github ? <GitHubSection data={github} /> : null,
    contact: (
      <ContactSection profile={bundle.profile} settings={{ ...bundle.settings, showGitHubSection: hasGitHub }} />
    ),
  };

  const orderedKeys = normalizeSectionOrder(bundle.settings.sectionOrder).filter(
    (k) => sectionElements[k] != null,
  );

  const navigation = orderedKeys.map((key) => HOME_SECTIONS[key]);

  return (
    <>
      <OpeningSequence />
      <SiteHeader
        brandName={bundle.settings.brandName}
        ownerName={bundle.profile.fullName || bundle.profile.displayName}
        resumePath={bundle.profile.resumePath}
        navigation={navigation}
      />

      <main id="main-content" data-portfolio-home tabIndex={-1} className="focus:outline-none">
        <HeroSection profile={bundle.profile} settings={bundle.settings} expertiseHref={hasExpertise ? "#skills" : "#about"} />

        {orderedKeys.map((key) => (
          <div key={key}>
            <Divider />
            {sectionElements[key]}
          </div>
        ))}
      </main>

      <SiteFooter profile={bundle.profile} settings={bundle.settings} navigation={navigation} />
      <PortfolioPointer />
    </>
  );
}
