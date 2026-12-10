import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SiteFooter, SiteHeader } from '@/components/layout';
import { ProjectCaseStudyView } from '@/components/projects/ProjectCaseStudyView';
import { getCanonicalSiteUrl, SITE_CONFIG } from '@/config/site.config';
import {
  getPublishedProjectBySlug,
  getPublishedProjectSlugs,
} from '@/lib/services/public-content';

export const revalidate = 3600;
export const dynamicParams = true;

interface ProjectPageProps {
  params: { slug: string };
}

export async function generateStaticParams() {
  try {
    const slugs = await getPublishedProjectSlugs();
    return slugs.map((slug) => ({ slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  try {
    const { project, settings } = await getPublishedProjectBySlug(params.slug);
    if (!project) {
      return { title: `Project Not Found — ${settings.brandName}` };
    }
    const canonicalOrigin = getCanonicalSiteUrl();
    return {
      title: `${project.title} — ${settings.brandName}`,
      description: project.summary,
      ...(canonicalOrigin
        ? { alternates: { canonical: `${canonicalOrigin}/projects/${params.slug}` } }
        : {}),
      openGraph: project.coverImage
        ? {
            title: `${project.title} — ${settings.brandName}`,
            description: project.summary,
            images: [{ url: project.coverImage }],
          }
        : {
            title: `${project.title} — ${settings.brandName}`,
            description: project.summary,
          },
    };
  } catch {
    return { title: `Project Case Study — ${SITE_CONFIG.brand}` };
  }
}

export default async function ProjectCaseStudyPage({
  params,
}: ProjectPageProps) {
  const { project, relatedProjects, settings, profile } =
    await getPublishedProjectBySlug(params.slug);

  if (!project || !project.published) {
    notFound();
  }

  return (
    <>
      <SiteHeader
        brandName={settings.brandName}
        resumePath={profile.resumePath}
      />

      <ProjectCaseStudyView
        project={project}
        relatedProjects={relatedProjects}
      />

      <SiteFooter profile={profile} settings={settings} />
    </>
  );
}
