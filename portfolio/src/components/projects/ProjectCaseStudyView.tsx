import Link from 'next/link';
import {
  ArrowLeft,
  ExternalLink,
  Eye,
  FileText,
  Github,
  Video,
} from 'lucide-react';
import { PageEntrance } from '@/components/motion';
import {
  Container,
  Divider,
  SafeMarkdown,
  Section,
  TechnicalLabel,
} from '@/components/ui';
import {
  buildCaseStudySections,
  filterPublicGalleryItems,
  hasRenderableExperimentalResults,
} from '@/lib/projects/resultValidation';
import { isValidHttpUrl } from '@/lib/validation/contact';
import type { ProjectItem } from '@/types/portfolio';
import { ArchitectureExplorer } from './ArchitectureExplorer';
import { CaseStudyNavigation } from './CaseStudyNavigation';
import { ExperimentalResults } from './ExperimentalResults';
import { NeuralExperienceStage } from './NeuralExperienceStage';
import { ProjectGallery } from './ProjectGallery';
import { ProjectPreview } from './ProjectPreview';
import { RelatedProjects } from './RelatedProjects';

interface ProjectCaseStudyViewProps {
  project: ProjectItem;
  relatedProjects?: readonly ProjectItem[];
  isDraftPreview?: boolean;
  backHref?: string;
  backLabel?: string;
}

export function ProjectCaseStudyView({
  project,
  relatedProjects = [],
  isDraftPreview = false,
  backHref = '/#projects',
  backLabel = 'Back to Projects',
}: ProjectCaseStudyViewProps) {
  const Wrapper = isDraftPreview ? 'div' : 'main';
  const navSections = buildCaseStudySections(project, relatedProjects);
  const publicGallery = filterPublicGalleryItems(project.gallery);
  const showResults = hasRenderableExperimentalResults(project.experimentalResults);
  const hasDatasetOrDefs = Boolean(
    project.datasetInfo ||
      (project.metricDefinitions && project.metricDefinitions.length > 0),
  );
  const hasDecisions =
    project.challenges.length > 0 ||
    project.lessonsLearned.length > 0 ||
    project.limitations.length > 0;
  const hasAnyResourceUrl =
    isValidHttpUrl(project.githubUrl) ||
    isValidHttpUrl(project.liveDemoUrl) ||
    isValidHttpUrl(project.paperUrl) ||
    isValidHttpUrl(project.docsUrl) ||
    isValidHttpUrl(project.videoUrl);

  const content = (
    <Wrapper
      id={isDraftPreview ? undefined : 'main-content'}
      tabIndex={isDraftPreview ? undefined : -1}
      className={isDraftPreview ? 'pt-2' : 'pt-20 focus:outline-none'}
    >
      <Container>
        {isDraftPreview && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-sm border border-accent bg-surface-elevated px-4 py-3 font-mono text-xs text-text-primary">
            <span className="inline-flex items-center gap-2">
              <Eye className="h-4 w-4 text-accent" aria-hidden="true" />
              <span>
                Authenticated Preview Mode — Status:{' '}
                <strong className="uppercase text-accent">
                  {project.publicationStatus ?? 'draft'}
                </strong>
              </span>
            </span>
            <Link
              href={`/admin/projects/${project.id}/edit`}
              className="text-accent underline underline-offset-4 hover:opacity-85"
            >
              Return to Project Editor →
            </Link>
          </div>
        )}

        {/* Section A: Introduction */}
        <Section aria-labelledby="case-study-title">
          <div className="mb-8">
            <Link
              href={backHref}
              className="inline-flex min-h-[36px] items-center gap-2 font-mono text-xs uppercase tracking-wider text-text-secondary transition-colors hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{backLabel}</span>
            </Link>
          </div>

          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center gap-3">
              <TechnicalLabel tone="signal">{project.category}</TechnicalLabel>
              <span aria-hidden="true" className="text-border-strong">
                ·
              </span>
              <TechnicalLabel>
                {project.date &&
                project.date.toLowerCase() !== project.status.toLowerCase()
                  ? `${project.status} · ${project.date}`
                  : project.status}
              </TechnicalLabel>
            </div>

            <h1
              id="case-study-title"
              className="font-display text-3xl font-semibold tracking-tight text-text-primary md:text-5xl"
            >
              {project.title}
            </h1>

            {project.subtitle && (
              <p className="font-mono text-sm text-accent">{project.subtitle}</p>
            )}

            <p className="max-w-3xl font-body text-base leading-relaxed text-text-secondary md:text-lg">
              {project.summary}
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              {project.techStack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-sm border border-border bg-surface px-2.5 py-1 font-mono text-xs text-text-secondary"
                >
                  {tech}
                </span>
              ))}
              {project.tags?.map((tag) => (
                <span
                  key={`tag-${tag}`}
                  className="rounded-sm border border-border bg-bg px-2.5 py-1 font-mono text-[11px] text-text-muted"
                >
                  #{tag}
                </span>
              ))}
            </div>

            {hasAnyResourceUrl && (
              <div className="flex flex-wrap gap-3 pt-2">
                {isValidHttpUrl(project.githubUrl) && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[38px] items-center gap-2 rounded-sm border border-border-strong bg-surface px-4 py-2 font-mono text-xs text-text-primary transition-colors hover:border-accent"
                  >
                    <Github className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Source Code</span>
                  </a>
                )}
                {isValidHttpUrl(project.liveDemoUrl) && (
                  <a
                    href={project.liveDemoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[38px] items-center gap-2 rounded-sm border border-accent-fill bg-accent-fill px-4 py-2 font-mono text-xs text-accent-foreground transition-opacity hover:opacity-90"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {project.slug === 'neural-engine'
                        ? 'Launch Full Laboratory'
                        : 'Live Demo'}
                    </span>
                  </a>
                )}
                {isValidHttpUrl(project.paperUrl) && (
                  <a
                    href={project.paperUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[38px] items-center gap-2 rounded-sm border border-border-strong bg-surface px-4 py-2 font-mono text-xs text-text-primary transition-colors hover:border-accent"
                  >
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Paper</span>
                  </a>
                )}
                {isValidHttpUrl(project.docsUrl) && (
                  <a
                    href={project.docsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[38px] items-center gap-2 rounded-sm border border-border-strong bg-surface px-4 py-2 font-mono text-xs text-text-primary transition-colors hover:border-accent"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Documentation</span>
                  </a>
                )}
                {isValidHttpUrl(project.videoUrl) && (
                  <a
                    href={project.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[38px] items-center gap-2 rounded-sm border border-border-strong bg-surface px-4 py-2 font-mono text-xs text-text-primary transition-colors hover:border-accent"
                  >
                    <Video className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Demo Video</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </Section>

        <Divider />

        {/* Case Study Body with Sticky Contents Sidebar (Desktop) & Jump Menu (Mobile) */}
        <div className="py-10 md:py-14 lg:grid lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-3">
            <CaseStudyNavigation sections={navSections} />
          </div>

          <div className="flex flex-col gap-12 lg:col-span-9">
            {/* Section B: Interactive Experience & Overview */}
            <section
              id="overview"
              aria-labelledby="heading-cs-overview"
              className="scroll-mt-24 flex flex-col gap-8"
            >
              <div>
                <h2
                  id="heading-cs-overview"
                  className="mb-4 font-headline text-2xl font-semibold text-text-primary"
                >
                  Interactive System Experience &amp; Overview
                </h2>

                {project.slug === 'neural-engine' ? (
                  <NeuralExperienceStage
                    coverImage={project.coverImage}
                    coverAlt={project.coverAlt}
                  />
                ) : (
                  <ProjectPreview project={project} />
                )}
              </div>

              {(project.problemStatement || project.objectives.length > 0) && (
                <div className="grid grid-cols-1 gap-8 border-t border-border pt-6 lg:grid-cols-12">
                  {project.problemStatement && (
                    <div
                      className={
                        project.objectives.length > 0
                          ? 'lg:col-span-6'
                          : 'lg:col-span-12'
                      }
                    >
                      <TechnicalLabel tone="accent" className="mb-3">
                        Problem Statement
                      </TechnicalLabel>
                      <SafeMarkdown content={project.problemStatement} />
                    </div>
                  )}

                  {project.objectives.length > 0 && (
                    <div
                      className={
                        project.problemStatement
                          ? 'lg:col-span-6'
                          : 'lg:col-span-12'
                      }
                    >
                      <TechnicalLabel tone="signal" className="mb-3">
                        Technical Objectives
                      </TechnicalLabel>
                      <ul className="flex flex-col gap-2 font-body text-sm leading-relaxed text-text-secondary">
                        {project.objectives.map((obj) => (
                          <li key={obj} className="flex items-start gap-2.5">
                            <span
                              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-signal"
                              aria-hidden="true"
                            />
                            <span>{obj}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* Section C: Interactive Architecture Explorer */}
            <section
              id="architecture"
              aria-labelledby="heading-cs-architecture"
              className="scroll-mt-24 border-t border-border pt-10 flex flex-col gap-5"
            >
              <TechnicalLabel tone="signal">
                System Architecture Explorer
              </TechnicalLabel>
              <h2
                id="heading-cs-architecture"
                className="font-headline text-2xl font-semibold text-text-primary"
              >
                Component Breakdown &amp; Data Flow
              </h2>
              {project.systemArchitecture && (
                <div className="max-w-3xl">
                  <SafeMarkdown content={project.systemArchitecture} />
                </div>
              )}
              <ArchitectureExplorer project={project} />
            </section>

            {/* Section D: Methodology & Implementation Details */}
            {(project.methodology || project.implementationDetails.length > 0) && (
              <section
                id="methodology"
                aria-labelledby="heading-cs-methodology"
                className="scroll-mt-24 border-t border-border pt-10 flex flex-col gap-6"
              >
                <div>
                  <TechnicalLabel tone="accent" className="mb-2">
                    Engineering Approach
                  </TechnicalLabel>
                  <h2
                    id="heading-cs-methodology"
                    className="font-headline text-2xl font-semibold text-text-primary"
                  >
                    Methodology &amp; Implementation
                  </h2>
                </div>

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                  {project.methodology && (
                    <div className="rounded-sm border border-border bg-surface/75 p-5">
                      <h3 className="mb-2 font-mono text-xs uppercase tracking-wider text-text-muted">
                        Modeling &amp; Workflow Method
                      </h3>
                      <SafeMarkdown content={project.methodology} />
                    </div>
                  )}

                  {project.implementationDetails.length > 0 && (
                    <div className="rounded-sm border border-border bg-surface/75 p-5">
                      <h3 className="mb-2 font-mono text-xs uppercase tracking-wider text-text-muted">
                        Implementation Specifics
                      </h3>
                      <ul className="flex flex-col gap-2 font-body text-sm leading-relaxed text-text-secondary">
                        {project.implementationDetails.map((detail) => (
                          <li key={detail} className="flex items-start gap-2">
                            <span
                              className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent"
                              aria-hidden="true"
                            />
                            <span>{detail}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Dataset Context & Metric Definitions */}
            {hasDatasetOrDefs && (
              <section
                id="dataset-metrics"
                aria-labelledby="heading-cs-dataset"
                className="scroll-mt-24 border-t border-border pt-10 flex flex-col gap-5"
              >
                <h2
                  id="heading-cs-dataset"
                  className="font-headline text-2xl font-semibold text-text-primary"
                >
                  Dataset Context &amp; Metric Definitions
                </h2>
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                  {project.datasetInfo && (
                    <div>
                      <TechnicalLabel tone="signal" className="mb-3">
                        Dataset Context
                      </TechnicalLabel>
                      <SafeMarkdown content={project.datasetInfo} />
                    </div>
                  )}

                  {project.metricDefinitions &&
                    project.metricDefinitions.length > 0 && (
                      <div>
                        <TechnicalLabel tone="accent" className="mb-3">
                          Metric Definitions
                        </TechnicalLabel>
                        <dl className="flex flex-col gap-3 rounded-sm border border-border bg-surface p-4">
                          {project.metricDefinitions.map((m) => (
                            <div key={m.term}>
                              <dt className="font-mono text-xs font-semibold text-text-primary">
                                {m.term}
                              </dt>
                              <dd className="mt-0.5 font-body text-xs text-text-secondary">
                                {m.definition}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    )}
                </div>
              </section>
            )}

            {/* Section E: Experimental Results */}
            {showResults && project.experimentalResults && (
              <section
                id="results"
                aria-labelledby="heading-cs-results"
                className="scroll-mt-24 border-t border-border pt-10 flex flex-col gap-6"
              >
                <h2
                  id="heading-cs-results"
                  className="font-headline text-2xl font-semibold text-text-primary"
                >
                  Experimental Results
                </h2>
                <ExperimentalResults data={project.experimentalResults} />
              </section>
            )}

            {/* Section F: Engineering Decisions, Challenges & Limitations */}
            {hasDecisions && (
              <section
                id="decisions"
                aria-labelledby="heading-cs-decisions"
                className="scroll-mt-24 border-t border-border pt-10 flex flex-col gap-6"
              >
                <div>
                  <TechnicalLabel tone="violet" className="mb-2">
                    Trade-offs &amp; Scope Boundaries
                  </TechnicalLabel>
                  <h2
                    id="heading-cs-decisions"
                    className="font-headline text-2xl font-semibold text-text-primary"
                  >
                    Engineering Decisions &amp; Limitations
                  </h2>
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                  {project.challenges.length > 0 && (
                    <div className="rounded-sm border border-border bg-surface/75 p-4">
                      <h3 className="mb-2.5 font-mono text-xs uppercase tracking-wider text-text-muted">
                        Technical Challenges
                      </h3>
                      <ul className="flex flex-col gap-2 font-body text-sm text-text-secondary">
                        {project.challenges.map((c) => (
                          <li key={c}>· {c}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {project.lessonsLearned.length > 0 && (
                    <div className="rounded-sm border border-border bg-surface/75 p-4">
                      <h3 className="mb-2.5 font-mono text-xs uppercase tracking-wider text-text-muted">
                        Design Trade-offs &amp; Takeaways
                      </h3>
                      <ul className="flex flex-col gap-2 font-body text-sm text-text-secondary">
                        {project.lessonsLearned.map((l) => (
                          <li key={l}>· {l}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {project.limitations.length > 0 && (
                    <div className="rounded-sm border border-border bg-surface/75 p-4">
                      <h3 className="mb-2.5 font-mono text-xs uppercase tracking-wider text-text-muted">
                        Known Limitations
                      </h3>
                      <ul className="flex flex-col gap-2 font-body text-sm text-text-secondary">
                        {project.limitations.map((lim) => (
                          <li key={lim}>· {lim}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Section G: Accessible Application Gallery */}
            {publicGallery.length > 0 && (
              <section
                id="gallery"
                aria-labelledby="heading-cs-gallery"
                className="scroll-mt-24 border-t border-border pt-10 flex flex-col gap-5"
              >
                <h2
                  id="heading-cs-gallery"
                  className="font-headline text-2xl font-semibold text-text-primary"
                >
                  Application Gallery
                </h2>
                <ProjectGallery
                  gallery={publicGallery}
                  projectTitle={project.title}
                />
              </section>
            )}

            {/* Section H & I: Project Resources & Related Published Systems */}
            {(hasAnyResourceUrl || relatedProjects.length > 0) && (
              <section
                id="related"
                aria-labelledby="heading-cs-related"
                className="scroll-mt-24 border-t border-border pt-10 flex flex-col gap-8"
              >
                {hasAnyResourceUrl && (
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-border bg-surface/75 p-5">
                    <div>
                      <span className="font-mono text-[10.5px] uppercase tracking-wider text-text-muted">
                        Project Resources
                      </span>
                      <p className="mt-1 font-body text-sm text-text-secondary">
                        Verified external repository, demo, and documentation links.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-3 font-mono text-xs">
                      {isValidHttpUrl(project.githubUrl) && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-accent hover:underline underline-offset-4"
                        >
                          GitHub Source ↗
                        </a>
                      )}
                      {isValidHttpUrl(project.liveDemoUrl) && (
                        <a
                          href={project.liveDemoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-accent hover:underline underline-offset-4"
                        >
                          Live Demo ↗
                        </a>
                      )}
                      {isValidHttpUrl(project.paperUrl) && (
                        <a
                          href={project.paperUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-accent hover:underline underline-offset-4"
                        >
                          Paper ↗
                        </a>
                      )}
                      {isValidHttpUrl(project.docsUrl) && (
                        <a
                          href={project.docsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-accent hover:underline underline-offset-4"
                        >
                          Documentation ↗
                        </a>
                      )}
                    </div>
                  </div>
                )}

                {relatedProjects.length > 0 && (
                  <div>
                    <h2
                      id="heading-cs-related"
                      className="mb-5 font-headline text-2xl font-semibold text-text-primary"
                    >
                      Related Systems
                    </h2>
                    <RelatedProjects projects={relatedProjects} />
                  </div>
                )}
              </section>
            )}
          </div>
        </div>
      </Container>
    </Wrapper>
  );

  return isDraftPreview ? content : <PageEntrance>{content}</PageEntrance>;
}
