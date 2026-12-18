'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui';
import type { MediaAssetRecord, ProfileContent, SocialLink } from '@/types/portfolio';
import { SOCIAL_PLATFORMS, resolveSocialPlatform } from '@/lib/socialPlatforms';
import { adminRequest, adminSave } from './request';
import { ADMIN_INPUT_CLASS, ADMIN_SELECT_CLASS, AdminField, AdminStatusBanner } from './ui';

export function ProfileEditorForm({ initialProfile: profile, mediaImages }: {
  initialProfile: ProfileContent;
  mediaImages: readonly MediaAssetRecord[];
}) {
  const [portrait, setPortrait] = useState(profile.portraitUrl);
  const [portraitAlt, setPortraitAlt] = useState(profile.portraitAlt ?? '');
  const [images, setImages] = useState(mediaImages);
  const [pendingPortrait, setPendingPortrait] = useState<{ file: File; preview: string }>();
  const portraitInput = useRef<HTMLInputElement>(null);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>(profile.socialLinks.map((link) => ({ ...link, platform: resolveSocialPlatform(link.platform, link.label, link.url) })));
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<{ kind: 'success' | 'error'; message: string }>();

  const portraitPreview = pendingPortrait?.preview;
  useEffect(() => {
    if (portraitPreview) return () => URL.revokeObjectURL(portraitPreview);
  }, [portraitPreview]);

  function clearPortraitUpload() {
    if (portraitInput.current) portraitInput.current.value = '';
    setPendingPortrait(undefined);
  }

  function updateLink(index: number, patch: Partial<SocialLink>) {
    setSocialLinks((list) => list.map((link, i) => i === index ? { ...link, ...patch } : link));
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget).entries());
    setBusy(true);
    setBanner(undefined);
    let portraitUrl = portrait;
    let uploaded = false;
    try {
      if (pendingPortrait) {
        const upload = new FormData();
        upload.set('file', pendingPortrait.file);
        upload.set('category', 'portrait');
        upload.set('altText', portraitAlt);
        const { asset } = await adminRequest<{ asset: MediaAssetRecord }>('/api/admin/media', {
          method: 'POST', body: upload,
        });
        portraitUrl = asset.publicUrl;
        setPortrait(portraitUrl);
        setImages((library) => [asset, ...library]);
        clearPortraitUpload();
        uploaded = true;
      }
      await adminSave('/api/admin/profile', {
        ...fields,
        portraitUrl,
        portraitAlt,
        socialLinks: socialLinks.map((link, displayOrder) => ({ ...link, displayOrder })),
      });
      setBanner({ kind: 'success', message: 'Profile saved.' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not save the profile.';
      setBanner({ kind: 'error', message: uploaded ? `Portrait uploaded. Profile save failed. ${message}` : message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-5">
      {banner && <AdminStatusBanner {...banner} />}
      <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-3 font-headline font-semibold">Identity</legend>
        {([
          ['fullName', 'Full name', 120], ['displayName', 'Display name', 120], ['title', 'Professional specialization', 180],
          ['backgroundHeading', 'Background heading', 120], ['backgroundLabel', 'Background label', 60],
        ] as const).map(([name, label, maxLength]) => (
          <AdminField key={name} label={label} htmlFor={name}>
            <input name={name} id={name} maxLength={maxLength} required={name !== 'fullName'} defaultValue={profile[name]} className={ADMIN_INPUT_CLASS} />
          </AdminField>
        ))}
      </fieldset>

      <fieldset disabled={busy} className="grid items-start gap-4 border-t border-[var(--vi-outline-variant,var(--color-border))] pt-4 sm:grid-cols-[8rem_minmax(0,1fr)]">
        <legend className="pr-3 font-headline font-semibold">Portrait</legend>
        <div className="grid h-32 w-28 place-items-center overflow-hidden rounded-none border border-[var(--vi-outline-variant,var(--color-border))] bg-[var(--vi-surface-low,var(--color-surface))] text-sm text-[var(--vi-ink-variant,var(--color-text-muted))]">
          {portraitPreview || portrait ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={portraitPreview ?? portrait} alt={portraitAlt || 'Portrait preview'} className="h-full w-full object-cover" />
          ) : 'No portrait'}
        </div>
        <div className="grid min-w-0 gap-4 sm:grid-cols-2">
          <AdminField label="Upload new portrait" htmlFor="portrait-upload" hint="JPEG, PNG, or WebP. Save your profile to publish the new portrait." className="sm:col-span-2">
            <input id="portrait-upload" ref={portraitInput} type="file" accept="image/jpeg,image/png,image/webp" className={ADMIN_INPUT_CLASS} onChange={(event) => {
              const file = event.target.files?.[0];
              setPendingPortrait(file ? { file, preview: URL.createObjectURL(file) } : undefined);
            }} />
            {pendingPortrait && <Button type="button" size="sm" variant="secondary" className="self-start" onClick={clearPortraitUpload}>Cancel upload</Button>}
          </AdminField>
          <AdminField label="Portrait URL" htmlFor="portraitUrl">
            <input id="portraitUrl" value={portrait} onChange={(event) => {
              clearPortraitUpload();
              setPortrait(event.target.value);
            }} maxLength={600} className={ADMIN_INPUT_CLASS} />
          </AdminField>
          <AdminField label="Portrait alt text" htmlFor="portraitAlt">
            <input id="portraitAlt" value={portraitAlt} onChange={(event) => setPortraitAlt(event.target.value)} maxLength={240} className={ADMIN_INPUT_CLASS} />
          </AdminField>
          {images.length > 0 && <AdminField label="Choose from Media Library" htmlFor="portrait-media">
            <select id="portrait-media" className={ADMIN_SELECT_CLASS} value={!pendingPortrait && images.some((asset) => asset.publicUrl === portrait) ? portrait : ''} onChange={(event) => {
              const asset = images.find((item) => item.publicUrl === event.target.value);
              if (asset) {
                clearPortraitUpload();
                setPortrait(asset.publicUrl);
                if (asset.altText) setPortraitAlt(asset.altText);
              }
            }}>
              <option value="">Select an image</option>
              {images.map((asset) => <option key={asset.id} value={asset.publicUrl}>{asset.fileName}</option>)}
            </select>
          </AdminField>}
        </div>
      </fieldset>

      <fieldset disabled={busy} className="grid gap-4 border-t border-[var(--vi-outline-variant,var(--color-border))] pt-4 sm:grid-cols-2">
        <legend className="pr-3 font-headline font-semibold">Contact</legend>
        {([
          ['location', 'Location', 120, 'text'], ['email', 'Public email', 254, 'email'],
          ['linkedinUrl', 'LinkedIn URL', 600, 'url'], ['contactHeadline', 'Contact heading', 160, 'text'],
        ] as const).map(([name, label, maxLength, type]) => (
          <AdminField key={name} label={label} htmlFor={name}>
            <input name={name} id={name} type={type} maxLength={maxLength} defaultValue={profile[name]} className={ADMIN_INPUT_CLASS} />
          </AdminField>
        ))}
        <AdminField label="Contact introduction" htmlFor="contactSubtext" className="sm:col-span-2">
          <textarea id="contactSubtext" name="contactSubtext" rows={2} maxLength={500} defaultValue={profile.contactSubtext} className={ADMIN_INPUT_CLASS} />
        </AdminField>
      </fieldset>

      <fieldset disabled={busy} className="space-y-3 border-t border-[var(--vi-outline-variant,var(--color-border))] pt-4">
        <legend className="pr-3 font-headline font-semibold">Additional social links</legend>
        {socialLinks.map((link, index) => (
          <div key={link.slug ?? index} className="grid gap-2 border-b border-[var(--vi-outline-variant,var(--color-border))] pb-3 sm:grid-cols-[8rem_1fr_2fr_auto] sm:items-end">
            <AdminField label="Platform" htmlFor={`platform-${index}`}>
              <select id={`platform-${index}`} value={link.platform} onChange={(event) => updateLink(index, { platform: event.target.value })} className={ADMIN_SELECT_CLASS}>
                {SOCIAL_PLATFORMS.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
              </select>
            </AdminField>
            <AdminField label="Label" htmlFor={`label-${index}`}>
              <input id={`label-${index}`} required maxLength={60} value={link.label} onChange={(event) => updateLink(index, { label: event.target.value })} className={ADMIN_INPUT_CLASS} />
            </AdminField>
            <AdminField label="URL" htmlFor={`url-${index}`}>
              <input id={`url-${index}`} type="url" required maxLength={500} value={link.url} onChange={(event) => updateLink(index, { url: event.target.value })} className={ADMIN_INPUT_CLASS} />
            </AdminField>
            <Button type="button" size="sm" variant="secondary" onClick={() => setSocialLinks((links) => links.filter((_, i) => i !== index))} aria-label={`Remove social link ${index + 1}`}>Remove</Button>
            <label className="flex items-center gap-2 text-sm text-text-secondary sm:col-span-4">
              <input type="checkbox" checked={link.published ?? true} onChange={(event) => updateLink(index, { published: event.target.checked })} /> Published
            </label>
          </div>
        ))}
        <Button type="button" size="sm" variant="secondary" disabled={socialLinks.length >= 20} onClick={() => setSocialLinks((links) => [...links, { slug: crypto.randomUUID(), label: '', url: '', platform: 'website', published: true, isPlaceholder: false }])}>Add social link</Button>
      </fieldset>
      <Button type="submit" size="sm" disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</Button>
    </form>
  );
}
