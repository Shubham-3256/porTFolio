import type { SupabaseClient } from '@supabase/supabase-js';
import { requireOwnerSession } from '@/lib/supabase/auth';
import {
  buildSafeStoragePath,
  validateUploadedFile,
} from '@/lib/storage/validation';
import type { MediaAssetRecord, MediaCategory } from '@/types/portfolio';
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

export async function findMediaAssetReferences(
  supabase: SupabaseClient,
  asset: MediaAssetRecord,
): Promise<string[]> {
  const refs: string[] = [];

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
      .select('title, published, image_url, media_asset_id'),
    supabase
      .from('achievements')
      .select('title, published, supporting_doc_url, media_asset_id'),
    supabase
      .from('site_settings')
      .select('social_preview_image')
      .eq('setting_key', 'default')
      .maybeSingle(),
  ]);

  const url = asset.publicUrl;
  const p = profileRes.data;
  if (p) {
    if (p.portrait_media_id === asset.id || (url && p.portrait_url === url)) {
      refs.push('Profile portrait');
    }
    if (p.resume_media_id === asset.id || (url && p.resume_url === url)) {
      refs.push('Published résumé');
    }
  }

  for (const proj of projectsCoverRes.data ?? []) {
    if (
      proj.cover_media_id === asset.id ||
      (url &&
        (proj.cover_image === url || proj.custom_diagram_url === url))
    ) {
      refs.push(
        `Project "${proj.title}" (${proj.publication_status})`,
      );
    }
  }

  for (const pa of projectAssetsRes.data ?? []) {
    if (pa.media_asset_id === asset.id || (url && pa.url === url)) {
      refs.push('Project gallery / diagram asset');
    }
  }

  for (const res of researchRes.data ?? []) {
    if (url && res.paper_pdf_url === url) {
      refs.push(`Research "${res.title}" (${res.publication_status})`);
    }
  }

  for (const c of certsRes.data ?? []) {
    if (c.media_asset_id === asset.id || (url && c.image_url === url)) {
      refs.push(`Certification "${c.title}"`);
    }
  }

  for (const a of achievementsRes.data ?? []) {
    if (
      a.media_asset_id === asset.id ||
      (url && a.supporting_doc_url === url)
    ) {
      refs.push(`Achievement "${a.title}"`);
    }
  }

  if (
    settingsRes.data &&
    url &&
    settingsRes.data.social_preview_image === url
  ) {
    refs.push('Site settings social preview image');
  }

  return Array.from(new Set(refs));
}

export async function deleteAdminMediaAsset(
  supabase: SupabaseClient,
  id: string,
  allowUnlinkPublished = false,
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
  const refs = await findMediaAssetReferences(supabase, asset);

  if (refs.length > 0 && !allowUnlinkPublished) {
    throw new Error(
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

export async function publishActiveResume(
  supabase: SupabaseClient,
  input: {
    mediaAssetId?: string | null;
    resumeUrl: string;
    version: string;
    lastUpdated: string;
  },
): Promise<void> {
  const { error } = await supabase
    .from('profile')
    .update({
      resume_media_id: input.mediaAssetId ?? null,
      resume_url: input.resumeUrl.trim(),
      resume_version: input.version.trim(),
      resume_last_updated: input.lastUpdated.trim(),
    })
    .eq('profile_key', 'default');

  assertOk(error, 'Publish active résumé');
  revalidatePublicPortfolio();
}

export async function removeActiveResume(
  supabase: SupabaseClient,
  options?: { deletePublicAsset?: boolean },
): Promise<{ deletedStorageAsset: boolean }> {
  let resumeMediaId: string | null = null;
  if (options?.deletePublicAsset) {
    const { data: profileRow } = await supabase
      .from('profile')
      .select('resume_media_id')
      .eq('profile_key', 'default')
      .maybeSingle();
    resumeMediaId =
      typeof profileRow?.resume_media_id === 'string'
        ? profileRow.resume_media_id
        : null;
  }

  const { error } = await supabase
    .from('profile')
    .update({
      resume_media_id: null,
      resume_url: '',
      resume_version: '',
      resume_last_updated: '',
    })
    .eq('profile_key', 'default');

  assertOk(error, 'Remove public résumé');

  let deletedStorageAsset = false;
  if (options?.deletePublicAsset && resumeMediaId) {
    await deleteAdminMediaAsset(supabase, resumeMediaId, true);
    deletedStorageAsset = true;
  }

  revalidatePublicPortfolio();
  return { deletedStorageAsset };
}
