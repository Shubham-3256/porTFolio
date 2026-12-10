'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Eye, Plus, Save, Trash2 } from 'lucide-react';
import { Button, SafeMarkdown } from '@/components/ui';
import {
  PROJECT_CATEGORIES,
  PROJECT_DIAGRAM_KEYS,
} from '@/lib/validation/schemas';
import type {
  MediaAssetRecord,
  MetricDefinitionItem,
  ProjectCategory,
  ProjectDiagramKey,
  ProjectGalleryItem,
  ProjectItem,
  ProjectMetricItem,
  PublicationStatus,
} from '@/types/portfolio';
import {
  ADMIN_INPUT_CLASS,
  ADMIN_SELECT_CLASS,
  AdminField,
  AdminStatusBanner,
  StringListInput,
} from './ui';

function slugifyTitle(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const DEFAULT_PROJECT: ProjectItem = {
  id: '',
  slug: '',
  title: '',
  subtitle: '',
  summary: '',
  category: 'Machine Learning',
  categories: ['Machine Learning'],
  tags: [],
  techStack: ['Python'],
  featured: false,
  status: 'Preliminary',
  publicationStatus: 'draft',
  date: 'Preliminary',
  coverImage: '',
  coverAlt: '',
  gallery: [],
  videoUrl: '',
  diagramKey: 'neural-engine',
  customDiagramUrl: '',
  highlights: [],
  problemStatement: '',
  objectives: [],
  systemArchitecture: '',
  methodology: '',
  implementationDetails: [],
  experimentalResults: undefined,
  metricDefinitions: [],
  datasetInfo: '',
  challenges: [],
  lessonsLearned: [],
  limitations: [],
  githubUrl: '',
  liveDemoUrl: '',
  paperUrl: '',
  docsUrl: '',
  order: 10,
  published: false,
};

export function ProjectEditorForm({
  initialProject,
  mediaImages,
}: {
  initialProject?: ProjectItem;
  mediaImages: readonly MediaAssetRecord[];
}) {
  const router = useRouter();
  const seed = initialProject ?? DEFAULT_PROJECT;
  const isNew = !initialProject?.id;

  const [title, setTitle] = useState(seed.title);
  const [slug, setSlug] = useState(seed.slug);
  const [subtitle, setSubtitle] = useState(seed.subtitle);
  const [summary, setSummary] = useState(seed.summary);
  const [category, setCategory] = useState<ProjectCategory>(seed.category);
  const [categories, setCategories] = useState<ProjectCategory[]>([
    ...seed.categories,
  ]);
  const [tags, setTags] = useState<string[]>([...(seed.tags ?? [])]);
  const [techStack, setTechStack] = useState<string[]>([...seed.techStack]);
  const [featured, setFeatured] = useState(seed.featured);
  const [publicationStatus, setPublicationStatus] = useState<PublicationStatus>(
    seed.publicationStatus ?? (seed.published ? 'published' : 'draft'),
  );
  const [status, setStatus] = useState<ProjectItem['status']>(seed.status);
  const [date, setDate] = useState(seed.date);
  const [order, setOrder] = useState(seed.order);

  const [coverImage, setCoverImage] = useState(seed.coverImage ?? '');
  const [coverAlt, setCoverAlt] = useState(seed.coverAlt ?? '');
  const [videoUrl, setVideoUrl] = useState(seed.videoUrl ?? '');
  const [diagramKey, setDiagramKey] = useState<ProjectDiagramKey>(
    seed.diagramKey,
  );
  const [customDiagramUrl, setCustomDiagramUrl] = useState(
    seed.customDiagramUrl ?? '',
  );
  const [githubUrl, setGithubUrl] = useState(seed.githubUrl ?? '');
  const [liveDemoUrl, setLiveDemoUrl] = useState(seed.liveDemoUrl ?? '');
  const [docsUrl, setDocsUrl] = useState(seed.docsUrl ?? '');
  const [paperUrl, setPaperUrl] = useState(seed.paperUrl ?? '');

  const [gallery, setGallery] = useState<ProjectGalleryItem[]>([...seed.gallery]);
  const [highlights, setHighlights] = useState<string[]>([...seed.highlights]);
  const [problemStatement, setProblemStatement] = useState(
    seed.problemStatement,
  );
  const [objectives, setObjectives] = useState<string[]>([...seed.objectives]);
  const [systemArchitecture, setSystemArchitecture] = useState(
    seed.systemArchitecture,
  );
  const [methodology, setMethodology] = useState(seed.methodology);
  const [implementationDetails, setImplementationDetails] = useState<string[]>([
    ...seed.implementationDetails,
  ]);
  const [datasetInfo, setDatasetInfo] = useState(seed.datasetInfo ?? '');
  const [metricDefinitions, setMetricDefinitions] = useState<
    MetricDefinitionItem[]
  >([...(seed.metricDefinitions ?? [])]);

  const [hasResults, setHasResults] = useState(
    Boolean(seed.experimentalResults),
  );
  const [isSynthetic, setIsSynthetic] = useState(
    seed.experimentalResults?.isSynthetic ?? false,
  );
  const [disclaimer, setDisclaimer] = useState(
    seed.experimentalResults?.disclaimer ?? '',
  );
  const [metrics, setMetrics] = useState<ProjectMetricItem[]>([
    ...(seed.experimentalResults?.metrics ?? []),
  ]);
  const [splitsEnabled, setSplitsEnabled] = useState(
    Boolean(seed.experimentalResults?.datasetSplits),
  );
  const [splitTotal, setSplitTotal] = useState(
    seed.experimentalResults?.datasetSplits?.total ?? 0,
  );
  const [splitTrain, setSplitTrain] = useState(
    seed.experimentalResults?.datasetSplits?.train ?? 0,
  );
  const [splitVal, setSplitVal] = useState(
    seed.experimentalResults?.datasetSplits?.validation ?? 0,
  );
  const [splitTest, setSplitTest] = useState(
    seed.experimentalResults?.datasetSplits?.test ?? 0,
  );
  const [splitNote, setSplitNote] = useState(
    seed.experimentalResults?.datasetSplits?.note ?? '',
  );

  const [challenges, setChallenges] = useState<string[]>([...seed.challenges]);
  const [lessonsLearned, setLessonsLearned] = useState<string[]>([
    ...seed.lessonsLearned,
  ]);
  const [limitations, setLimitations] = useState<string[]>([
    ...seed.limitations,
  ]);

  const [previewMarkdown, setPreviewMarkdown] = useState(false);
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const toggleCategory = (cat: ProjectCategory) => {
    setCategories((prev) => {
      if (prev.includes(cat)) {
        return prev.length > 1 ? prev.filter((c) => c !== cat) : prev;
      }
      return [...prev, cat];
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setBanner(null);
    setFieldErrors({});

    const experimentalResults = hasResults
      ? {
          isSynthetic,
          disclaimer,
          metrics: metrics.filter((m) => m.label.trim() && m.value.trim()),
          ...(splitsEnabled
            ? {
                datasetSplits: {
                  total: Number(splitTotal),
                  train: Number(splitTrain),
                  validation: Number(splitVal),
                  test: Number(splitTest),
                  note: splitNote,
                },
              }
            : {}),
          ...(seed.experimentalResults?.confusionMatrix
            ? { confusionMatrix: seed.experimentalResults.confusionMatrix }
            : {}),
        }
      : null;

    try {
      const res = await fetch('/api/admin/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(seed.id ? { id: seed.id } : {}),
          slug,
          title,
          subtitle,
          summary,
          category,
          categories: categories.includes(category)
            ? categories
            : [category, ...categories],
          tags,
          techStack,
          featured,
          publicationStatus,
          status,
          date,
          order: Number(order),
          coverImage,
          coverAlt,
          videoUrl,
          diagramKey,
          customDiagramUrl,
          highlights,
          problemStatement,
          objectives,
          systemArchitecture,
          methodology,
          implementationDetails,
          experimentalResults,
          metricDefinitions: metricDefinitions.filter(
            (m) => m.term.trim() && m.definition.trim(),
          ),
          datasetInfo,
          challenges,
          lessonsLearned,
          limitations,
          githubUrl,
          liveDemoUrl,
          docsUrl,
          paperUrl,
          gallery: gallery
            .filter((g) => g.src.trim())
            .map((g, idx) => ({
              src: g.src.trim(),
              alt: g.alt.trim() || `${title} image ${idx + 1}`,
              caption: g.caption.trim(),
              assetType: g.assetType ?? 'screenshot',
              displayOrder: idx,
            })),
        }),
      });

      const body = (await res.json()) as {
        ok?: boolean;
        project?: ProjectItem;
        error?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!res.ok) {
        setFieldErrors(body.fieldErrors ?? {});
        throw new Error(body.error || 'Failed saving project.');
      }

      setBanner({
        kind: 'success',
        text: `Saved "${title}" (${publicationStatus}) cleanly.`,
      });

      if (isNew && body.project?.id) {
        router.replace(`/admin/projects/${body.project.id}/edit`);
      } else {
        router.refresh();
      }
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Unable to save project.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-border bg-surface p-4">
        <Link
          href="/admin/projects"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-text-secondary hover:text-accent"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Projects</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setPreviewMarkdown((v) => !v)}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {previewMarkdown ? 'Hide Markdown Preview' : 'Preview Markdown'}
            </span>
          </Button>

          {seed.id && (
            <Link
              href={`/admin/projects/${seed.id}/preview`}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-sm border border-border-strong bg-bg px-3 py-1.5 font-mono text-xs text-text-primary hover:border-accent"
            >
              <Eye className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
              <span>Authenticated Preview</span>
            </Link>
          )}

          <Button type="submit" variant="primary" size="sm" disabled={saving}>
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{saving ? 'Saving...' : 'Save Project'}</span>
          </Button>
        </div>
      </div>

      {banner && <AdminStatusBanner kind={banner.kind} message={banner.text} />}

      {/* Core Metadata */}
      <section className="flex flex-col gap-5 rounded-sm border border-border bg-surface p-6">
        <h2 className="font-headline text-base font-semibold text-text-primary">
          Core Metadata &amp; Lifecycle
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <AdminField
            label="Project Title"
            htmlFor="proj-title"
            error={fieldErrors.title}
          >
            <input
              id="proj-title"
              type="text"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (isNew) setSlug(slugifyTitle(e.target.value));
              }}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          <AdminField
            label="URL Slug"
            htmlFor="proj-slug"
            hint="Public URL: /projects/[slug]"
            error={fieldErrors.slug}
          >
            <input
              id="proj-slug"
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(slugifyTitle(e.target.value))}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          <AdminField
            label="Subtitle"
            htmlFor="proj-subtitle"
            error={fieldErrors.subtitle}
            className="md:col-span-2"
          >
            <input
              id="proj-subtitle"
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          <AdminField
            label="Summary"
            htmlFor="proj-summary"
            error={fieldErrors.summary}
            className="md:col-span-2"
          >
            <textarea
              id="proj-summary"
              rows={3}
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          <AdminField label="Primary Category" htmlFor="proj-category">
            <select
              id="proj-category"
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as ProjectCategory)
              }
              className={ADMIN_SELECT_CLASS}
            >
              {PROJECT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </AdminField>

          <AdminField label="Publication Status" htmlFor="proj-pub-status">
            <select
              id="proj-pub-status"
              value={publicationStatus}
              onChange={(e) =>
                setPublicationStatus(e.target.value as PublicationStatus)
              }
              className={ADMIN_SELECT_CLASS}
            >
              <option value="draft">Draft (Hidden from public)</option>
              <option value="published">Published (Live on portfolio)</option>
              <option value="archived">Archived (Hidden &amp; retained)</option>
            </select>
          </AdminField>

          <AdminField label="Development Status" htmlFor="proj-dev-status">
            <select
              id="proj-dev-status"
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as ProjectItem['status'])
              }
              className={ADMIN_SELECT_CLASS}
            >
              <option value="Completed">Completed</option>
              <option value="In Progress">In Progress</option>
              <option value="Preliminary">Preliminary</option>
            </select>
          </AdminField>

          <div className="grid grid-cols-2 gap-3">
            <AdminField label="Project Date" htmlFor="proj-date">
              <input
                id="proj-date"
                type="text"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="Display Order" htmlFor="proj-order">
              <input
                id="proj-order"
                type="number"
                min={0}
                value={order}
                onChange={(e) => setOrder(Number(e.target.value))}
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 border-t border-border pt-4">
          <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-xs text-text-primary">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="h-4 w-4 accent-[var(--color-accent)]"
            />
            <span>Feature prominently in Selected Work grid</span>
          </label>
        </div>

        <div className="flex flex-col gap-2">
          <span className="font-mono text-[11px] uppercase tracking-wider text-text-secondary">
            Filter Categories
          </span>
          <div className="flex flex-wrap gap-2">
            {PROJECT_CATEGORIES.map((c) => {
              const checked = categories.includes(c);
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggleCategory(c)}
                  className={`rounded-sm border px-3 py-1 font-mono text-[11px] ${
                    checked
                      ? 'border-accent bg-accent text-accent-foreground'
                      : 'border-border bg-bg text-text-secondary'
                  }`}
                >
                  {c}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <StringListInput
            label="Technologies"
            values={techStack}
            onChange={setTechStack}
            placeholder="Add technology (e.g. PyTorch)..."
          />
          <StringListInput
            label="Technical Tags"
            values={tags}
            onChange={setTags}
            placeholder="Add tag (e.g. Neural Architecture)..."
          />
        </div>
      </section>

      {/* Visuals, Diagrams & External Links */}
      <section className="flex flex-col gap-5 rounded-sm border border-border bg-surface p-6">
        <h2 className="font-headline text-base font-semibold text-text-primary">
          Visuals, Diagrams &amp; Links
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <AdminField
            label="Cover Image Path / URL"
            htmlFor="proj-cover"
            error={fieldErrors.coverImage}
          >
            <input
              id="proj-cover"
              type="text"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          {mediaImages.length > 0 && (
            <AdminField
              label="Select Cover from Media Library"
              htmlFor="proj-cover-select"
            >
              <select
                id="proj-cover-select"
                value=""
                onChange={(e) => {
                  if (e.target.value) setCoverImage(e.target.value);
                }}
                className={ADMIN_SELECT_CLASS}
              >
                <option value="">Choose uploaded image...</option>
                {mediaImages.map((img) => (
                  <option key={img.id} value={img.publicUrl}>
                    {img.fileName} ({img.category})
                  </option>
                ))}
              </select>
            </AdminField>
          )}

          <AdminField label="Cover Alt Text" htmlFor="proj-cover-alt">
            <input
              id="proj-cover-alt"
              type="text"
              value={coverAlt}
              onChange={(e) => setCoverAlt(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          <AdminField
            label="Demonstration Video URL"
            htmlFor="proj-video"
            error={fieldErrors.videoUrl}
          >
            <input
              id="proj-video"
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          <AdminField label="Architecture Diagram Style" htmlFor="proj-diag-key">
            <select
              id="proj-diag-key"
              value={diagramKey}
              onChange={(e) =>
                setDiagramKey(e.target.value as ProjectDiagramKey)
              }
              className={ADMIN_SELECT_CLASS}
            >
              {PROJECT_DIAGRAM_KEYS.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </AdminField>

          <AdminField
            label="Custom Diagram Image URL (overrides SVG)"
            htmlFor="proj-custom-diag"
            error={fieldErrors.customDiagramUrl}
          >
            <input
              id="proj-custom-diag"
              type="text"
              value={customDiagramUrl}
              onChange={(e) => setCustomDiagramUrl(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          <AdminField
            label="GitHub Repository URL"
            htmlFor="proj-github"
            error={fieldErrors.githubUrl}
          >
            <input
              id="proj-github"
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          <AdminField
            label="Live Demo URL"
            htmlFor="proj-demo"
            error={fieldErrors.liveDemoUrl}
          >
            <input
              id="proj-demo"
              type="url"
              value={liveDemoUrl}
              onChange={(e) => setLiveDemoUrl(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          <AdminField
            label="Documentation URL"
            htmlFor="proj-docs"
            error={fieldErrors.docsUrl}
          >
            <input
              id="proj-docs"
              type="url"
              value={docsUrl}
              onChange={(e) => setDocsUrl(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          <AdminField
            label="Paper URL"
            htmlFor="proj-paper"
            error={fieldErrors.paperUrl}
          >
            <input
              id="proj-paper"
              type="url"
              value={paperUrl}
              onChange={(e) => setPaperUrl(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>
        </div>

        {/* Screenshot Gallery */}
        <div className="flex flex-col gap-3 border-t border-border pt-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-wider text-text-secondary">
              Screenshot Gallery ({gallery.length})
            </span>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() =>
                setGallery((prev) => [
                  ...prev,
                  { src: '', alt: '', caption: '', assetType: 'screenshot' },
                ])
              }
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Screenshot</span>
            </Button>
          </div>

          {gallery.map((item, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 gap-2 rounded-sm border border-border bg-bg p-3 md:grid-cols-12"
            >
              <input
                type="text"
                placeholder="Image URL or /projects/..."
                value={item.src}
                onChange={(e) => {
                  const copy = [...gallery];
                  copy[idx] = { ...copy[idx], src: e.target.value };
                  setGallery(copy);
                }}
                className={`${ADMIN_INPUT_CLASS} text-xs md:col-span-4`}
              />
              <input
                type="text"
                placeholder="Alt text"
                value={item.alt}
                onChange={(e) => {
                  const copy = [...gallery];
                  copy[idx] = { ...copy[idx], alt: e.target.value };
                  setGallery(copy);
                }}
                className={`${ADMIN_INPUT_CLASS} text-xs md:col-span-3`}
              />
              <input
                type="text"
                placeholder="Caption"
                value={item.caption}
                onChange={(e) => {
                  const copy = [...gallery];
                  copy[idx] = { ...copy[idx], caption: e.target.value };
                  setGallery(copy);
                }}
                className={`${ADMIN_INPUT_CLASS} text-xs md:col-span-4`}
              />
              <button
                type="button"
                aria-label="Remove screenshot"
                onClick={() =>
                  setGallery((prev) => prev.filter((_, i) => i !== idx))
                }
                className="inline-flex h-9 items-center justify-center rounded-sm border border-border text-text-muted hover:border-accent hover:text-accent md:col-span-1"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Case Study Content */}
      <section className="flex flex-col gap-5 rounded-sm border border-border bg-surface p-6">
        <h2 className="font-headline text-base font-semibold text-text-primary">
          Structured Case-Study Sections (Markdown Supported)
        </h2>

        <StringListInput
          label="Key Highlights"
          values={highlights}
          onChange={setHighlights}
          placeholder="Add concise key highlight..."
        />

        <AdminField
          label="Problem Statement"
          htmlFor="proj-problem"
          hint="Supports safe headings, lists, bold, code spans, and HTTPS links"
        >
          <textarea
            id="proj-problem"
            rows={4}
            value={problemStatement}
            onChange={(e) => setProblemStatement(e.target.value)}
            className={ADMIN_INPUT_CLASS}
          />
        </AdminField>
        {previewMarkdown && problemStatement && (
          <div className="rounded-sm border border-border bg-bg p-4">
            <SafeMarkdown content={problemStatement} />
          </div>
        )}

        <StringListInput
          label="Technical Objectives"
          values={objectives}
          onChange={setObjectives}
          multiline
          placeholder="Add technical objective..."
        />

        <AdminField label="System Architecture Narrative" htmlFor="proj-arch">
          <textarea
            id="proj-arch"
            rows={4}
            value={systemArchitecture}
            onChange={(e) => setSystemArchitecture(e.target.value)}
            className={ADMIN_INPUT_CLASS}
          />
        </AdminField>

        <AdminField label="Methodology" htmlFor="proj-method">
          <textarea
            id="proj-method"
            rows={4}
            value={methodology}
            onChange={(e) => setMethodology(e.target.value)}
            className={ADMIN_INPUT_CLASS}
          />
        </AdminField>

        <StringListInput
          label="Implementation Details"
          values={implementationDetails}
          onChange={setImplementationDetails}
          multiline
          placeholder="Add implementation detail..."
        />

        <AdminField label="Dataset Context" htmlFor="proj-dataset">
          <textarea
            id="proj-dataset"
            rows={2}
            value={datasetInfo}
            onChange={(e) => setDatasetInfo(e.target.value)}
            className={ADMIN_INPUT_CLASS}
          />
        </AdminField>

        {/* Metric Definitions */}
        <div className="flex flex-col gap-3 border-t border-border pt-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-wider text-text-secondary">
              Metric Definitions
            </span>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() =>
                setMetricDefinitions((prev) => [
                  ...prev,
                  { term: '', definition: '' },
                ])
              }
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Definition</span>
            </Button>
          </div>
          {metricDefinitions.map((item, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 gap-2 rounded-sm border border-border bg-bg p-3 sm:grid-cols-12"
            >
              <input
                type="text"
                placeholder="Metric Term (e.g. MAE)"
                value={item.term}
                onChange={(e) => {
                  const copy = [...metricDefinitions];
                  copy[idx] = { ...copy[idx], term: e.target.value };
                  setMetricDefinitions(copy);
                }}
                className={`${ADMIN_INPUT_CLASS} text-xs sm:col-span-4`}
              />
              <input
                type="text"
                placeholder="Formal definition or formula note"
                value={item.definition}
                onChange={(e) => {
                  const copy = [...metricDefinitions];
                  copy[idx] = { ...copy[idx], definition: e.target.value };
                  setMetricDefinitions(copy);
                }}
                className={`${ADMIN_INPUT_CLASS} text-xs sm:col-span-7`}
              />
              <button
                type="button"
                aria-label="Remove metric definition"
                onClick={() =>
                  setMetricDefinitions((prev) =>
                    prev.filter((_, i) => i !== idx),
                  )
                }
                className="inline-flex h-9 items-center justify-center rounded-sm border border-border text-text-muted hover:border-accent hover:text-accent sm:col-span-1"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>

        <StringListInput
          label="Technical Challenges"
          values={challenges}
          onChange={setChallenges}
          multiline
        />
        <StringListInput
          label="Lessons Learned"
          values={lessonsLearned}
          onChange={setLessonsLearned}
          multiline
        />
        <StringListInput
          label="Known Limitations"
          values={limitations}
          onChange={setLimitations}
          multiline
        />
      </section>

      {/* Structured Experimental Results */}
      <section className="flex flex-col gap-5 rounded-sm border border-border bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-headline text-base font-semibold text-text-primary">
              Experimental Results
            </h2>
            <p className="font-body text-xs text-text-secondary">
              Include structured quantitative metrics only when verified.
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-xs text-text-primary">
            <input
              type="checkbox"
              checked={hasResults}
              onChange={(e) => setHasResults(e.target.checked)}
              className="h-4 w-4 accent-[var(--color-accent)]"
            />
            <span>Include Experimental Results</span>
          </label>
        </div>

        {hasResults && (
          <div className="flex flex-col gap-4 border-t border-border pt-4">
            <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-xs text-text-primary">
              <input
                type="checkbox"
                checked={isSynthetic}
                onChange={(e) => setIsSynthetic(e.target.checked)}
                className="h-4 w-4 accent-[var(--color-accent)]"
              />
              <span>Synthetic demonstration dataset disclosure</span>
            </label>

            <AdminField
              label="Scientific Disclaimer"
              htmlFor="proj-res-disclaimer"
            >
              <textarea
                id="proj-res-disclaimer"
                rows={2}
                value={disclaimer}
                onChange={(e) => setDisclaimer(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-text-secondary">
                  Recorded Metrics
                </span>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setMetrics((prev) => [
                      ...prev,
                      { label: '', value: '', note: '' },
                    ])
                  }
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Metric</span>
                </Button>
              </div>
              {metrics.map((m, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 gap-2 rounded-sm border border-border bg-bg p-3 sm:grid-cols-12"
                >
                  <input
                    type="text"
                    placeholder="Metric Label"
                    value={m.label}
                    onChange={(e) => {
                      const copy = [...metrics];
                      copy[idx] = { ...copy[idx], label: e.target.value };
                      setMetrics(copy);
                    }}
                    className={`${ADMIN_INPUT_CLASS} text-xs sm:col-span-4`}
                  />
                  <input
                    type="text"
                    placeholder="Value (e.g. 99.6%)"
                    value={m.value}
                    onChange={(e) => {
                      const copy = [...metrics];
                      copy[idx] = { ...copy[idx], value: e.target.value };
                      setMetrics(copy);
                    }}
                    className={`${ADMIN_INPUT_CLASS} text-xs sm:col-span-3`}
                  />
                  <input
                    type="text"
                    placeholder="Note (e.g. Loss: 0.0177)"
                    value={m.note ?? ''}
                    onChange={(e) => {
                      const copy = [...metrics];
                      copy[idx] = { ...copy[idx], note: e.target.value };
                      setMetrics(copy);
                    }}
                    className={`${ADMIN_INPUT_CLASS} text-xs sm:col-span-4`}
                  />
                  <button
                    type="button"
                    aria-label="Remove metric"
                    onClick={() =>
                      setMetrics((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="inline-flex h-9 items-center justify-center rounded-sm border border-border text-text-muted hover:border-accent hover:text-accent sm:col-span-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-3 border-t border-border pt-3">
              <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-xs text-text-primary">
                <input
                  type="checkbox"
                  checked={splitsEnabled}
                  onChange={(e) => setSplitsEnabled(e.target.checked)}
                  className="h-4 w-4 accent-[var(--color-accent)]"
                />
                <span>Include Dataset Splits Summary</span>
              </label>

              {splitsEnabled && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <AdminField label="Total Samples" htmlFor="split-total">
                    <input
                      id="split-total"
                      type="number"
                      min={0}
                      value={splitTotal}
                      onChange={(e) => setSplitTotal(Number(e.target.value))}
                      className={ADMIN_INPUT_CLASS}
                    />
                  </AdminField>
                  <AdminField label="Train" htmlFor="split-train">
                    <input
                      id="split-train"
                      type="number"
                      min={0}
                      value={splitTrain}
                      onChange={(e) => setSplitTrain(Number(e.target.value))}
                      className={ADMIN_INPUT_CLASS}
                    />
                  </AdminField>
                  <AdminField label="Validation" htmlFor="split-val">
                    <input
                      id="split-val"
                      type="number"
                      min={0}
                      value={splitVal}
                      onChange={(e) => setSplitVal(Number(e.target.value))}
                      className={ADMIN_INPUT_CLASS}
                    />
                  </AdminField>
                  <AdminField label="Test" htmlFor="split-test">
                    <input
                      id="split-test"
                      type="number"
                      min={0}
                      value={splitTest}
                      onChange={(e) => setSplitTest(Number(e.target.value))}
                      className={ADMIN_INPUT_CLASS}
                    />
                  </AdminField>
                  <AdminField
                    label="Split Methodology Note"
                    htmlFor="split-note"
                    className="col-span-2 sm:col-span-4"
                  >
                    <input
                      id="split-note"
                      type="text"
                      value={splitNote}
                      onChange={(e) => setSplitNote(e.target.value)}
                      className={ADMIN_INPUT_CLASS}
                    />
                  </AdminField>
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </form>
  );
}
