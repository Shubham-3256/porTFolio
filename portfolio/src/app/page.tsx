import { SiteFooter, SiteHeader } from '@/components/layout';
import {
  AboutSection,
  ContactSection,
  CoreDisciplinesSection,
  GitHubSection,
  HeroSection,
  ProfessionalJourneySection,
  ProjectsSection,
  ResearchSection,
  TechnicalStackSection,
} from '@/components/sections';
import { Container, Divider, Section } from '@/components/ui';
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

  const hasConfiguredGithub = Boolean(
    bundle.settings.showGitHubSection &&
      (bundle.settings.githubUsername ||
        bundle.profile.githubUsername ||
        process.env.GITHUB_USERNAME ||
        '').trim(),
  );

  const hasResearch = Boolean(
    bundle.settings.showResearchSection &&
      bundle.research.some((r) => r.published),
  );

  const sectionElements: Record<string, React.ReactNode> = {
    about: <AboutSection profile={bundle.profile} />,
    disciplines: <CoreDisciplinesSection disciplines={bundle.disciplines} />,
    stack: (
      <TechnicalStackSection
        skillGroups={bundle.skillGroups}
        projects={bundle.projects}
      />
    ),
    journey: (
      <ProfessionalJourneySection
        education={bundle.education}
        experience={bundle.experience}
        certifications={bundle.certifications}
        achievements={bundle.achievements}
        showCertifications={bundle.settings.showCertificationsSection}
        showAchievements={bundle.settings.showAchievementsSection}
      />
    ),
    projects: <ProjectsSection projects={bundle.projects} />,
    research: hasResearch ? (
      <ResearchSection
        research={bundle.research}
        showSection={bundle.settings.showResearchSection}
      />
    ) : null,
    'open-source': hasConfiguredGithub ? (
      <GitHubSection
        profile={bundle.profile}
        settings={bundle.settings}
        featuredRepos={bundle.featuredGitHubRepos}
      />
    ) : null,
    contact: (
      <ContactSection profile={bundle.profile} settings={bundle.settings} />
    ),
  };

  const orderedKeys = bundle.settings.sectionOrder.filter(
    (k) => sectionElements[k] != null,
  );

  return (
    <>
      <SiteHeader
        brandName={bundle.settings.brandName}
        resumePath={bundle.profile.resumePath}
      />

      <main id="main-content" tabIndex={-1} className="focus:outline-none">
        <HeroSection profile={bundle.profile} settings={bundle.settings} />

        {orderedKeys.map((key) => (
          <div key={key}>
            <Divider />
            {sectionElements[key]}
          </div>
        ))}
      </main>

      <SiteFooter profile={bundle.profile} settings={bundle.settings} />
    </>
  );
}
