'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui';
import type { MediaAssetRecord, SiteSettings } from '@/types/portfolio';
import { HOME_SECTIONS, normalizeSectionOrder } from '@/config/navigation.config';
import { useTheme } from '@/hooks/useTheme';
import { adminSave } from './request';
import { ADMIN_INPUT_CLASS, ADMIN_SELECT_CLASS, AdminField, AdminStatusBanner } from './ui';

export function SiteSettingsForm({ initialSettings: settings, mediaImages }: {
  initialSettings: SiteSettings;
  mediaImages: readonly MediaAssetRecord[];
}) {
  const [order, setOrder] = useState(() => normalizeSectionOrder(settings.sectionOrder));
  const [image, setImage] = useState(settings.socialPreviewImage ?? '');
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<{ kind: 'success' | 'error'; message: string }>();
  const { followsSiteDefault, followSiteDefault } = useTheme();
  const router = useRouter();

  function move(index: number, offset: number) {
    const next = [...order];
    [next[index], next[index + offset]] = [next[index + offset], next[index]];
    setOrder(next);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setBanner(undefined);
    try {
      await adminSave('/api/admin/settings', {
        ...Object.fromEntries(fields),
        heroHeadline: String(fields.get('heroHeadline') ?? '').split(/\r?\n/).map((line) => line.trim()).filter(Boolean),
        socialPreviewImage: image,
        sectionOrder: order,
        contactEnabled: fields.has('contactEnabled'),
        showCertificationsSection: fields.has('showCertificationsSection'),
        showAchievementsSection: fields.has('showAchievementsSection'),
      });
      if (fields.get('defaultTheme') !== settings.defaultTheme) {
        followSiteDefault();
        router.refresh();
      }
      setBanner({ kind: 'success', message: 'Site settings saved.' });
    } catch (error) {
      setBanner({ kind: 'error', message: error instanceof Error ? error.message : 'Could not save site settings.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-5">
      {banner && <AdminStatusBanner {...banner} />}
      <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-3 font-headline font-semibold">Brand and appearance</legend>
        <AdminField label="Site brand" htmlFor="brandName">
          <input id="brandName" name="brandName" defaultValue={settings.brandName} required maxLength={80} className={ADMIN_INPUT_CLASS} />
        </AdminField>
        <AdminField label="Default theme" htmlFor="defaultTheme" hint="Applies to visitors who haven’t chosen a theme.">
          <select id="defaultTheme" name="defaultTheme" defaultValue={settings.defaultTheme} className={ADMIN_SELECT_CLASS}>
            <option value="dark">Dark</option><option value="light">Light</option>
          </select>
          {!followsSiteDefault && (
            <Button type="button" size="sm" variant="secondary" className="self-start" onClick={followSiteDefault}>
              Use site default in this browser
            </Button>
          )}
        </AdminField>
        <AdminField label="Hero headline" htmlFor="heroHeadline" hint="One line per row, up to four.">
          <textarea id="heroHeadline" name="heroHeadline" defaultValue={settings.heroHeadline.join('\n')} rows={3} required className={ADMIN_INPUT_CLASS} />
        </AdminField>
        <AdminField label="Hero introduction" htmlFor="heroDescription">
          <textarea id="heroDescription" name="heroDescription" rows={3} maxLength={500} defaultValue={settings.heroDescription} className={ADMIN_INPUT_CLASS} />
        </AdminField>
        <div className="grid gap-3 sm:col-span-2 sm:grid-cols-2">
          {([['roleIdentity', 'Hero role label', 80], ['neuralModelSummary', 'Neural model caption', 120], ['footerText', 'Footer text', 240]] as const).map(([name, label, maxLength]) => (
            <AdminField key={name} label={label} htmlFor={name}>
              <input id={name} name={name} defaultValue={settings[name]} maxLength={maxLength} className={ADMIN_INPUT_CLASS} />
            </AdminField>
          ))}
        </div>
      </fieldset>

      <fieldset disabled={busy} className="grid gap-4 border-t border-[var(--vi-outline-variant,var(--color-border))] pt-4 sm:grid-cols-2">
        <legend className="pr-3 font-headline font-semibold">Search and social previews</legend>
        <AdminField label="Page title" htmlFor="seoTitle">
          <input id="seoTitle" name="seoTitle" defaultValue={settings.seoTitle} required maxLength={120} className={ADMIN_INPUT_CLASS} />
        </AdminField>
        <AdminField label="Social preview image URL" htmlFor="socialPreviewImage">
          <input id="socialPreviewImage" value={image} onChange={(event) => setImage(event.target.value)} maxLength={600} className={ADMIN_INPUT_CLASS} />
        </AdminField>
        <AdminField label="Page description" htmlFor="seoDescription">
          <textarea id="seoDescription" name="seoDescription" defaultValue={settings.seoDescription} required rows={2} maxLength={320} className={ADMIN_INPUT_CLASS} />
        </AdminField>
        {mediaImages.length > 0 && <AdminField label="Choose from Media Library" htmlFor="preview-media">
          <select id="preview-media" value={mediaImages.some((asset) => asset.publicUrl === image) ? image : ''} onChange={(event) => setImage(event.target.value)} className={ADMIN_SELECT_CLASS}>
            <option value="">Select an image</option>
            {mediaImages.map((asset) => <option key={asset.id} value={asset.publicUrl}>{asset.fileName}</option>)}
          </select>
        </AdminField>}
      </fieldset>

      <fieldset disabled={busy} className="space-y-3 border-t border-[var(--vi-outline-variant,var(--color-border))] pt-4">
        <legend className="pr-3 font-headline font-semibold">Homepage</legend>
        <AdminField label="Availability" htmlFor="availabilityStatus">
          <input id="availabilityStatus" name="availabilityStatus" defaultValue={settings.availabilityStatus} maxLength={200} className={ADMIN_INPUT_CLASS} />
        </AdminField>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {([
            ['contactEnabled', 'Enable contact form'],
            ['showCertificationsSection', 'Show certifications'],
            ['showAchievementsSection', 'Show achievements'],
          ] as const).map(([name, label]) => (
            <label key={name} className="flex items-center gap-2 text-sm"><input type="checkbox" name={name} defaultChecked={settings[name]} />{label}</label>
          ))}
        </div>
        <ol aria-label="Section order" className="max-w-xl divide-y divide-[var(--vi-outline-variant,var(--color-border))] border-y border-[var(--vi-outline-variant,var(--color-border))]">
          {order.map((key, index) => (
            <li key={key} className="flex items-center justify-between gap-2 py-1.5">
              <span className="text-sm">{HOME_SECTIONS[key].label}</span>
              <div className="flex gap-1">
                <Button type="button" size="sm" variant="ghost" aria-label={`Move ${HOME_SECTIONS[key].label} up`} disabled={index === 0} onClick={() => move(index, -1)}>↑</Button>
                <Button type="button" size="sm" variant="ghost" aria-label={`Move ${HOME_SECTIONS[key].label} down`} disabled={index === order.length - 1} onClick={() => move(index, 1)}>↓</Button>
              </div>
            </li>
          ))}
        </ol>
      </fieldset>
      <Button type="submit" size="sm" disabled={busy}>{busy ? 'Saving…' : 'Save settings'}</Button>
    </form>
  );
}
