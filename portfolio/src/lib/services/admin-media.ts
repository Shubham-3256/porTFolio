import { getResumeDownloadHref } from '@/lib/storage/resume';
import { isSafeHttpOrLocalAssetPath } from '@/lib/validation/contact';
import type { SupabaseClient } from '@supabase/supabase-js';
import { requireOwnerSession } from '@/lib/supabase/auth';
import {
  buildSafeStoragePath,
  validateUploadedFile,
} from '@/lib/storage/validation';
import type { ActiveResume, MediaAssetRecord, MediaCategory } from '@/types/portfolio';
import { mapMediaAssetRow } from './mappers';
import { revalidatePublicPortfolio } from './revalidate';

export class MediaValidationError extends Error {
  readonly statusCode = 400;
  constructor(message: string) {
    super(message);
    this.name = 'MediaValidationError';
  }
}

function assertOk(error: { message: string } | null, action: string): void {
  if (error) {
    throw new Error(`${action}: ${error.message}`);
  }
}

export async function listAdminMediaAssets(
  existingClient?: SupabaseClient,
): Promise<readonly MediaAssetRecord[]> {
  const supabase = existingClient ?? (await requireOwnerSession()).supabase;
  const { data, error } = await supabase
    .from('media_assets')
    .select('*')
    .order('created_at', { ascending: false });
  assertOk(error, 'List media assets');
  return (data ?? []).map(mapMediaAssetRow);
}

export async function uploadAdminMediaAsset(input: {
  supabase: SupabaseClient;
  bytes: Uint8Array;
  fileName: string;
  mimeType: string;
  category: MediaCategory;
  altText?: string;
  caption?: string;
  isPublic?: boolean;
}): Promise<MediaAssetRecord> {
  const validation = validateUploadedFile({
    bytes: input.bytes,
    mimeType: input.mimeType,
    fileName: input.fileName,
    category: input.category,
  });

  if (!validation.valid || !validation.normalizedExtension) {
    throw new MediaValidationError(
      validation.error || 'File upload failed validation.',
    );
  }

  const isPublic = input.isPublic ?? true;
  const bucket = isPublic ? 'portfolio-public' : 'portfolio-private';
  const storagePath = buildSafeStoragePath({
    category: input.category,
    originalName: input.fileName,
    extension: validation.normalizedExtension,
  });

  const { error: uploadErr } = await input.supabase.storage
    .from(bucket)
    .upload(storagePath, input.bytes, {
      contentType: input.mimeType,
      upsert: false,
    });
  assertOk(uploadErr, 'Upload file to Supabase Storage');

  let publicUrl = '';
  if (isPublic) {
    const { data: pubData } = input.supabase.storage
      .from(bucket)
      .getPublicUrl(storagePath);
    publicUrl = pubData.publicUrl;
  }

  const { data: inserted, error: dbErr } = await input.supabase
    .from('media_assets')
    .insert({
      bucket,
      storage_path: storagePath,
      public_url: publicUrl,
      file_name: input.fileName,
      mime_type: input.mimeType,
      byte_size: input.bytes.byteLength,
      category: input.category,
      alt_text: (input.altText ?? '').trim(),
      caption: (input.caption ?? '').trim(),
      is_public: isPublic,
    })
    .select('*')
    .single();

  if (dbErr) {
    await input.supabase.storage.from(bucket).remove([storagePath]);
    throw new Error(`Save media metadata: ${dbErr.message}`);
  }

  return mapMediaAssetRow(inserted);
}

async function loadMediaReferences(supabase: SupabaseClient) {
  const [
    profileRes,
    projectsCoverRes,
    projectAssetsRes,
    researchRes,
    certsRes,
    achievementsRes,
    settingsRes,
  ] = await Promise.all([
    supabase
      .from('profile')
      .select('id, portrait_url, resume_url, portrait_media_id, resume_media_id')
      .eq('profile_key', 'default')
      .maybeSingle(),
    supabase
      .from('projects')
      .select('title, publication_status, cover_image, cover_media_id, custom_diagram_url'),
    supabase
      .from('project_assets')
      .select('project_id, url, media_asset_id'),
    supabase
      .from('research_entries')
      .select('title, publication_status, paper_pdf_url'),
    supabase
      .from('certifications')
      .select('title, published, image_url, credential_url, media_asset_id'),
    supabase
      .from('achievements')
      .select('title, published, supporting_doc_url, link_url, media_asset_id'),
    supabase
      .from('site_settings')
      .select('social_preview_image')
      .eq('setting_key', 'default')
      .maybeSingle(),
  ]);

  for (const result of [profileRes, projectsCoverRes, projectAssetsRes, researchRes, certsRes, achievementsRes, settingsRes]) {
    assertOk(result.error, 'Check media references');
  }

  return { profileRes, projectsCoverRes, projectAssetsRes, researchRes, certsRes, achievementsRes, settingsRes };
}

function referencesForAsset(asset: MediaAssetRecord, sources: Awaited<ReturnType<typeof loadMediaReferences>>) {
  const { profileRes, projectsCoverRes, projectAssetsRes, researchRes, certsRes, achievementsRes, settingsRes } = sources;
  const refs: string[] = [];
  const url = asset.publicUrl.split(/[?#]/, 1)[0];
  const matches = (value: string | null | undefined) => Boolean(url && value?.split(/[?#]/, 1)[0] === url);
  const p = profileRes.data;
  if (p) {
    if (p.portrait_media_id === asset.id || matches(p.portrait_url)) {
      refs.push('Profile portrait');
    }
    if (p.resume_media_id === asset.id || matches(p.resume_url)) {
      refs.push('Published résumé');
    }
  }

  for (const proj of projectsCoverRes.data ?? []) {
    if (
      proj.cover_media_id === asset.id ||
      matches(proj.cover_image) || matches(proj.custom_diagram_url)
    ) {
      refs.push(
        `Project "${proj.title}" (${proj.publication_status})`,
      );
    }
  }

  for (const pa of projectAssetsRes.data ?? []) {
    if (pa.media_asset_id === asset.id || matches(pa.url)) {
      refs.push('Project gallery / diagram asset');
    }
  }

  for (const res of researchRes.data ?? []) {
    if (matches(res.paper_pdf_url)) {
      refs.push(`Research "${res.title}" (${res.publication_status})`);
    }
  }

  for (const c of certsRes.data ?? []) {
    if (c.media_asset_id === asset.id || matches(c.image_url) || matches(c.credential_url)) {
      refs.push(`Certification "${c.title}"`);
    }
  }

  for (const a of achievementsRes.data ?? []) {
    if (
      a.media_asset_id === asset.id ||
      matches(a.supporting_doc_url) || matches(a.link_url)
    ) {
      refs.push(`Achievement "${a.title}"`);
    }
  }

  if (matches(settingsRes.data?.social_preview_image)) {
    refs.push('Site settings social preview image');
  }

  return Array.from(new Set(refs));
}

export async function listAdminMediaWithReferences(existingClient?: SupabaseClient) {
  const supabase = existingClient ?? (await requireOwnerSession()).supabase;
  const [assets, sources] = await Promise.all([listAdminMediaAssets(supabase), loadMediaReferences(supabase)]);
  return assets.map((asset) => ({ ...asset, references: referencesForAsset(asset, sources) }));
}

export class MediaReferencedError extends Error {}

export async function deleteAdminMediaAsset(
  supabase: SupabaseClient,
  id: string,
): Promise<{ references: string[] }> {
  const { data: row, error: fetchErr } = await supabase
    .from('media_assets')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  assertOk(fetchErr, 'Find media asset');

  if (!row) {
    throw new Error('Media asset not found.');
  }

  const asset = mapMediaAssetRow(row);
  const refs = referencesForAsset(asset, await loadMediaReferences(supabase));

  if (refs.length > 0) {
    throw new MediaReferencedError(
      `Cannot delete asset while referenced by: ${refs.join(', ')}. Replace or unlink it first.`,
    );
  }

  const { error: storageErr } = await supabase.storage
    .from(asset.bucket)
    .remove([asset.storagePath]);
  assertOk(storageErr, 'Remove object from storage');

  const { error: dbErr } = await supabase
    .from('media_assets')
    .delete()
    .eq('id', id);
  assertOk(dbErr, 'Delete media metadata record');

  return { references: refs };
}

export async function getPrivateMediaSignedUrl(
  supabase: SupabaseClient,
  storagePath: string,
  expiresInSeconds = 300,
): Promise<string> {
  const { data, error } = await supabase.storage
    .from('portfolio-private')
    .createSignedUrl(storagePath, expiresInSeconds);
  assertOk(error, 'Create signed private asset URL');
  if (!data?.signedUrl) {
    throw new Error('Signed URL was not returned.');
  }
  return data.signedUrl;
}

function describeResume(url: string, updatedAt: string, asset?: MediaAssetRecord): ActiveResume {
  if (asset) {
    return { url, downloadUrl: getResumeDownloadHref(url, asset.fileName), filename: asset.fileName, updatedAt };
  }
  const path = new URL(url, 'https://portfolio.invalid').pathname;
  const name = path.split('/').pop() || 'resume.pdf';
  let filename = name;
  try { filename = decodeURIComponent(name); } catch { /* Keep the stored path segment. */ }
  return { url, downloadUrl: getResumeDownloadHref(url, filename), filename, updatedAt };
}

export async function getActiveResume(): Promise<ActiveResume | null> {
  const { supabase } = await requireOwnerSession();
  const { data: profile, error } = await supabase.from('profile')
    .select('resume_url, resume_media_id, resume_last_updated')
    .eq('profile_key', 'default').maybeSingle();
  assertOk(error, 'Load résumé');
  const url = profile?.resume_url;
  if (!url || !isSafeHttpOrLocalAssetPath(url)) return null;

  const { data, error: mediaError } = await supabase.from('media_assets').select('*')
    .eq('is_public', true).eq('public_url', url).limit(1).maybeSingle();
  assertOk(mediaError, 'Load résumé metadata');
  const asset = data ? mapMediaAssetRow(data) : undefined;
  return describeResume(url, profile.resume_last_updated || asset?.createdAt.slice(0, 10) || '', asset);
}

export async function publishActiveResume(supabase: SupabaseClient, asset: MediaAssetRecord): Promise<ActiveResume> {
  const updatedAt = asset.createdAt.slice(0, 10);
  const { error } = await supabase.from('profile').upsert({
    profile_key: 'default', resume_media_id: asset.id, resume_url: asset.publicUrl,
    resume_version: '', resume_last_updated: updatedAt,
  }, { onConflict: 'profile_key' });
  assertOk(error, 'Publish résumé. The uploaded PDF is available in the Media Library');
  revalidatePublicPortfolio();
  return describeResume(asset.publicUrl, updatedAt, asset);
}

export async function removeActiveResume(supabase: SupabaseClient): Promise<void> {
  const { error } = await supabase.from('profile').update({
    resume_media_id: null, resume_url: '', resume_version: '', resume_last_updated: '',
  }).eq('profile_key', 'default');
  assertOk(error, 'Unpublish résumé');
  revalidatePublicPortfolio();
}
