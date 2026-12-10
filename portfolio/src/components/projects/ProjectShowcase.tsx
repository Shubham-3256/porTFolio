'use client';

import { useMemo, useState } from 'react';
import { getPublishedProjects } from '@/content/projects';
import {
  computeProjectCategoryFilterOptions,
  filterPublishedProjectsByCategory,
  splitFeaturedAndSupportingProjects,
} from '@/lib/projects/previewRegistry';
import { getPublishedProjectsOnly } from '@/lib/technologyRelationships';
import type { ProjectCategory, ProjectItem } from '@/types/portfolio';
import { FeaturedProject } from './FeaturedProject';
import { ProjectCard } from './ProjectCard';
import { ProjectFilter } from './ProjectFilter';

interface ProjectShowcaseProps {
  projects?: readonly ProjectItem[];
}

export function ProjectShowcase({ projects }: ProjectShowcaseProps) {
  const allPublished = useMemo(
    () =>
      projects ? getPublishedProjectsOnly(projects) : getPublishedProjects(),
    [projects],
  );

  const filterOptions = useMemo(
    () => computeProjectCategoryFilterOptions(allPublished),
    [allPublished],
  );

  const [activeCategory, setActiveCategory] = useState<'All' | ProjectCategory>(
    'All',
  );

  const filteredProjects = useMemo(
    () => filterPublishedProjectsByCategory(allPublished, activeCategory),
    [allPublished, activeCategory],
  );

  const { featured, supporting } = useMemo(
    () => splitFeaturedAndSupportingProjects(filteredProjects),
    [filteredProjects],
  );

  return (
    <div className="flex flex-col gap-8">
      <ProjectFilter
        options={filterOptions}
        activeCategory={activeCategory}
        filteredCount={filteredProjects.length}
        totalCount={allPublished.length}
        onSelectCategory={setActiveCategory}
        onReset={() => setActiveCategory('All')}
      />

      {filteredProjects.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-sm border border-border bg-surface p-8 text-center">
          <p className="font-mono text-xs text-text-muted">
            No published projects match the selected category filter.
          </p>
          <button
            type="button"
            onClick={() => setActiveCategory('All')}
            className="min-h-[36px] rounded-sm border border-border-strong bg-surface-elevated px-4 py-1.5 font-mono text-xs uppercase tracking-wider text-text-primary transition-colors hover:border-signal hover:text-signal focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            Reset to All Projects
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-10">
          {featured.length > 0 && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {featured.map((project, idx) => {
                const isSoleFeatured = featured.length === 1;
                const isPrimary = (idx === 0 && activeCategory === 'All') || isSoleFeatured;
                const remainingCount = featured.length - 1;
                let colSpanClass = 'lg:col-span-6';
                if (isPrimary) {
                  colSpanClass = 'lg:col-span-12';
                } else if (
                  activeCategory === 'All' &&
                  featured.length === 4 &&
                  idx > 0
                ) {
                  colSpanClass = 'lg:col-span-4';
                } else if (
                  activeCategory === 'All' &&
                  remainingCount % 2 === 1 &&
                  idx === featured.length - 1
                ) {
                  colSpanClass = 'lg:col-span-12';
                }

                return (
                  <FeaturedProject
                    key={project.id}
                    project={project}
                    isPrimary={isPrimary}
                    colSpanClass={colSpanClass}
                  />
                );
              })}
            </div>
          )}

          {supporting.length > 0 && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.12em] text-text-muted">
                <span>Additional Engineering Systems</span>
                <span className="tabular-nums">
                  {supporting.length}{' '}
                  {supporting.length === 1 ? 'system' : 'systems'}
                </span>
              </div>
              <div className="divide-y divide-border rounded-sm border border-border bg-surface/50">
                {supporting.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    variant="row"
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
