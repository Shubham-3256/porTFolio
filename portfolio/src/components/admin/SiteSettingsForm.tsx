'use client';

import { useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Save } from 'lucide-react';
import { Button } from '@/components/ui';
import type { MediaAssetRecord, SiteSettings } from '@/types/portfolio';
import {
  ADMIN_INPUT_CLASS,
  ADMIN_SELECT_CLASS,
  AdminField,
  AdminStatusBanner,
  StringListInput,
} from './ui';

export function SiteSettingsForm({
  initialSettings,
  mediaImages,
}: {
  initialSettings: SiteSettings;
  mediaImages: readonly MediaAssetRecord[];
}) {
  const [brandName, setBrandName] = useState(initialSettings.brandName);
  const [monogram, setMonogram] = useState(initialSettings.monogram);
  const [roleIdentity, setRoleIdentity] = useState(
    initialSettings.roleIdentity,
  );
  const [heroHeadline, setHeroHeadline] = useState<string[]>([
    ...initialSettings.heroHeadline,
  ]);
  const [heroDescription, setHeroDescription] = useState(
    initialSettings.heroDescription,
  );
  const [neuralModelSummary, setNeuralModelSummary] = useState(
    initialSettings.neuralModelSummary,
  );
  const [defaultTheme, setDefaultTheme] = useState<'dark' | 'light'>(
    initialSettings.defaultTheme,
  );
  const [footerText, setFooterText] = useState(initialSettings.footerText);
  const [seoTitle, setSeoTitle] = useState(initialSettings.seoTitle);
  const [seoDescription, setSeoDescription] = useState(
    initialSettings.seoDescription,
  );
  const [socialPreviewImage, setSocialPreviewImage] = useState(
    initialSettings.socialPreviewImage,
  );
  const [availabilityStatus, setAvailabilityStatus] = useState(
    initialSettings.availabilityStatus,
  );
  const [contactEnabled, setContactEnabled] = useState(
    initialSettings.contactEnabled,
  );
  const githubUsername = initialSettings.githubUsername;
  const githubProfileUrl = initialSettings.githubProfileUrl;
  const [showGitHubSection, setShowGitHubSection] = useState(
    initialSettings.showGitHubSection,
  );
  const [showResearchSection, setShowResearchSection] = useState(
    initialSettings.showResearchSection,
  );
  const [showCertificationsSection, setShowCertificationsSection] = useState(
    initialSettings.showCertificationsSection,
  );
  const [showAchievementsSection, setShowAchievementsSection] = useState(
    initialSettings.showAchievementsSection,
  );
  const [sectionOrder, setSectionOrder] = useState<string[]>([
    ...initialSettings.sectionOrder,
  ]);

  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);

  const moveSection = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sectionOrder.length) return;
    const copy = [...sectionOrder];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setSectionOrder(copy);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setBanner(null);

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brandName,
          monogram,
          roleIdentity,
          heroHeadline,
          heroDescription,
          neuralModelSummary,
          defaultTheme,
          footerText,
          seoTitle,
          seoDescription,
          socialPreviewImage,
          availabilityStatus,
          contactEnabled,
          githubUsername,
          githubProfileUrl,
          showGitHubSection,
          showResearchSection,
          showCertificationsSection,
          showAchievementsSection,
          sectionOrder,
        }),
      });
      const body = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(body.error || 'Failed saving site settings.');
      setBanner({
        kind: 'success',
        text: 'Site settings saved and public layout revalidated.',
      });
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Unable to save settings.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {banner && <AdminStatusBanner kind={banner.kind} message={banner.text} />}

      <section className="flex flex-col gap-5 rounded-sm border border-border bg-surface p-6">
        <h2 className="font-headline text-base font-semibold text-text-primary">
          Identity, Hero &amp; Default Theme
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <AdminField label="Website Brand" htmlFor="set-brand">
            <input
              id="set-brand"
              type="text"
              required
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          <AdminField label="Monogram" htmlFor="set-mono">
            <input
              id="set-mono"
              type="text"
              required
              value={monogram}
              onChange={(e) => setMonogram(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          <AdminField label="Default Theme Mode" htmlFor="set-theme">
            <select
              id="set-theme"
              value={defaultTheme}
              onChange={(e) =>
                setDefaultTheme(e.target.value as 'dark' | 'light')
              }
              className={ADMIN_SELECT_CLASS}
            >
              <option value="dark">Dark Obsidian (Recommended)</option>
              <option value="light">Light Editorial</option>
            </select>
          </AdminField>

          <AdminField
            label="Role Identity Eyebrow"
            htmlFor="set-role"
            className="md:col-span-2"
          >
            <input
              id="set-role"
              type="text"
              value={roleIdentity}
              onChange={(e) => setRoleIdentity(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          <AdminField label="Neural Model Caption" htmlFor="set-neural">
            <input
              id="set-neural"
              type="text"
              value={neuralModelSummary}
              onChange={(e) => setNeuralModelSummary(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>
        </div>

        <StringListInput
          label="Hero Headline Lines"
          values={heroHeadline}
          onChange={setHeroHeadline}
        />

        <AdminField label="Hero Introduction" htmlFor="set-hero-desc">
          <textarea
            id="set-hero-desc"
            rows={2}
            value={heroDescription}
            onChange={(e) => setHeroDescription(e.target.value)}
            className={ADMIN_INPUT_CLASS}
          />
        </AdminField>
      </section>

      <section className="flex flex-col gap-5 rounded-sm border border-border bg-surface p-6">
        <h2 className="font-headline text-base font-semibold text-text-primary">
          SEO, Footer &amp; Availability
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <AdminField label="SEO Title" htmlFor="set-seo-title">
            <input
              id="set-seo-title"
              type="text"
              required
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          <AdminField label="Footer Role Text" htmlFor="set-footer">
            <input
              id="set-footer"
              type="text"
              value={footerText}
              onChange={(e) => setFooterText(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          <AdminField
            label="SEO Meta Description"
            htmlFor="set-seo-desc"
            className="md:col-span-2"
          >
            <textarea
              id="set-seo-desc"
              rows={2}
              required
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          <AdminField label="Social Preview Image URL" htmlFor="set-og-img">
            <div className="flex flex-col gap-2">
              <input
                id="set-og-img"
                type="text"
                value={socialPreviewImage}
                onChange={(e) => setSocialPreviewImage(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
              {mediaImages.length > 0 && (
                <select
                  aria-label="Choose social preview image"
                  value=""
                  onChange={(e) => {
                    if (e.target.value) setSocialPreviewImage(e.target.value);
                  }}
                  className={ADMIN_SELECT_CLASS}
                >
                  <option value="">Select uploaded image...</option>
                  {mediaImages.map((img) => (
                    <option key={img.id} value={img.publicUrl}>
                      {img.fileName}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </AdminField>

          <AdminField label="Availability Headline" htmlFor="set-avail">
            <input
              id="set-avail"
              type="text"
              value={availabilityStatus}
              onChange={(e) => setAvailabilityStatus(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>
        </div>
      </section>

      <section className="flex flex-col gap-5 rounded-sm border border-border bg-surface p-6">
        <h2 className="font-headline text-base font-semibold text-text-primary">
          Section Visibility &amp; Ordering
        </h2>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="flex cursor-pointer items-center gap-2 font-mono text-xs">
            <input
              type="checkbox"
              checked={contactEnabled}
              onChange={(e) => setContactEnabled(e.target.checked)}
              className="h-4 w-4 accent-[var(--color-accent)]"
            />
            <span>Enable public contact form submissions</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2 font-mono text-xs">
            <input
              type="checkbox"
              checked={showGitHubSection}
              onChange={(e) => setShowGitHubSection(e.target.checked)}
              className="h-4 w-4 accent-[var(--color-accent)]"
            />
            <span>Show Open Source / GitHub section</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2 font-mono text-xs">
            <input
              type="checkbox"
              checked={showResearchSection}
              onChange={(e) => setShowResearchSection(e.target.checked)}
              className="h-4 w-4 accent-[var(--color-accent)]"
            />
            <span>Show Research section</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2 font-mono text-xs">
            <input
              type="checkbox"
              checked={showCertificationsSection}
              onChange={(e) => setShowCertificationsSection(e.target.checked)}
              className="h-4 w-4 accent-[var(--color-accent)]"
            />
            <span>Show Certifications block (when non-empty)</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2 font-mono text-xs">
            <input
              type="checkbox"
              checked={showAchievementsSection}
              onChange={(e) => setShowAchievementsSection(e.target.checked)}
              className="h-4 w-4 accent-[var(--color-accent)]"
            />
            <span>Show Achievements block (when non-empty)</span>
          </label>
        </div>

        <div className="border-t border-border pt-4">
          <span className="mb-2 block font-mono text-[11px] uppercase tracking-wider text-text-muted">
            Homepage Section Sequence
          </span>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {sectionOrder.map((key, idx) => (
              <div
                key={key}
                className="flex items-center justify-between rounded-sm border border-border bg-bg px-3 py-2 font-mono text-xs"
              >
                <span>
                  {idx + 1}. {key}
                </span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    aria-label={`Move ${key} up`}
                    disabled={idx === 0}
                    onClick={() => moveSection(idx, -1)}
                    className="rounded-sm border border-border p-1 text-text-secondary hover:border-accent disabled:opacity-40"
                  >
                    <ArrowUp className="h-3 w-3" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move ${key} down`}
                    disabled={idx === sectionOrder.length - 1}
                    onClick={() => moveSection(idx, 1)}
                    className="rounded-sm border border-border p-1 text-text-secondary hover:border-accent disabled:opacity-40"
                  >
                    <ArrowDown className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <Button type="submit" variant="primary" size="md" disabled={saving}>
          <Save className="h-4 w-4" aria-hidden="true" />
          <span>{saving ? 'Saving...' : 'Save Site Settings'}</span>
        </Button>
      </div>
    </form>
  );
}
