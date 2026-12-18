import type { SupabaseClient } from '@supabase/supabase-js';
import { ACTIVE_DISCIPLINE_SLUGS } from '@/lib/experiments/active';
import type { z } from 'zod';
import { requireOwnerSession } from '@/lib/supabase/auth';
import type {
  achievementUpsertSchema,
  certificationUpsertSchema,
  disciplineUpsertSchema,
  educationUpsertSchema,
  experienceUpsertSchema,


} from '@/lib/validation/schemas';
import type {
  AchievementEntry,
  CertificationEntry,
  DisciplineItem,
  EducationEntry,
  ExperienceEntry,


} from '@/types/portfolio';
import {
  mapAchievementRow,
  mapCertificationRow,
  mapDisciplineRow,
  mapEducationRow,
  mapExperienceRow,

} from './mappers';
import { revalidatePublicPortfolio } from './revalidate';

type DisciplineInput = z.infer<typeof disciplineUpsertSchema>;


type EducationInput = z.infer<typeof educationUpsertSchema>;
type ExperienceInput = z.infer<typeof experienceUpsertSchema>;
type CertificationInput = z.infer<typeof certificationUpsertSchema>;
type AchievementInput = z.infer<typeof achievementUpsertSchema>;

function assertOk(error: { message: string } | null, action: string): void {
  if (error) {
    throw new Error(`${action}: ${error.message}`);
  }
}

export async function listAdminDisciplines(
  existingClient?: SupabaseClient,
): Promise<readonly DisciplineItem[]> {
  const supabase = existingClient ?? (await requireOwnerSession()).supabase;
  const { data, error } = await supabase
    .from('disciplines')
    .select('*')
    .in('slug', ACTIVE_DISCIPLINE_SLUGS)
    .order('display_order', { ascending: true });
  assertOk(error, 'List disciplines');
  return (data ?? []).map(mapDisciplineRow);
}

export async function upsertAdminDiscipline(
  supabase: SupabaseClient,
  input: DisciplineInput,
): Promise<DisciplineItem> {
  const { data, error } = await supabase
    .from('disciplines')
    .update({
      title: input.title, description: input.description, keywords: input.keywords,
      action_label: input.actionLabel, display_order: input.displayOrder, published: input.published,
    })
    .eq('slug', input.slug)
    .select('*').single();
  assertOk(error, 'Save expertise discipline');
  revalidatePublicPortfolio();
  return mapDisciplineRow(data);
}

export async function listAdminEducation(
  existingClient?: SupabaseClient,
): Promise<readonly EducationEntry[]> {
  const supabase = existingClient ?? (await requireOwnerSession()).supabase;
  const { data, error } = await supabase
    .from('education')
    .select('*')
    .order('display_order', { ascending: true });
  assertOk(error, 'List education');
  return (data ?? []).map(mapEducationRow);
}

export async function upsertAdminEducation(
  supabase: SupabaseClient,
  input: EducationInput,
): Promise<EducationEntry> {
  const payload = {
    slug: input.slug,
    qualification: input.qualification,
    institution: input.institution,
    start_date: input.startDate ?? '',
    end_date: input.endDate ?? '',
    period: input.period,
    performance: input.performance,
    description: input.description ?? '',
    coursework: input.coursework,
    achievements: input.achievements,
    display_order: input.displayOrder,
    published: input.published,
  };
  const { data, error } = input.id
    ? await supabase
        .from('education')
        .update(payload)
        .eq('id', input.id)
        .select('*')
        .single()
    : await supabase.from('education').insert(payload).select('*').single();
  assertOk(error, 'Save education entry');
  revalidatePublicPortfolio();
  return mapEducationRow(data);
}

export async function deleteAdminEducation(
  supabase: SupabaseClient,
  id: string,
): Promise<void> {
  const { error } = await supabase.from('education').delete().eq('id', id);
  assertOk(error, 'Delete education entry');
  revalidatePublicPortfolio();
}

export async function listAdminExperience(
  existingClient?: SupabaseClient,
): Promise<readonly ExperienceEntry[]> {
  const supabase = existingClient ?? (await requireOwnerSession()).supabase;
  const { data, error } = await supabase
    .from('experience')
    .select('*')
    .order('display_order', { ascending: true });
  assertOk(error, 'List experience');
  return (data ?? []).map(mapExperienceRow);
}

export async function upsertAdminExperience(
  supabase: SupabaseClient,
  input: ExperienceInput,
): Promise<ExperienceEntry> {
  const isCurrent = Boolean(input.isCurrent);
  const startDate = input.startDate ?? '';
  const endDate = isCurrent ? '' : (input.endDate ?? '');
  const payload = {
    slug: input.slug,
    role: input.role,
    organization: input.organization,
    start_date: startDate,
    end_date: endDate,
    is_current: isCurrent,
    location: input.location ?? '',
    period: input.period,
    summary: input.summary,
    responsibilities: input.responsibilities,
    technologies: input.technologies ?? [],
    display_order: input.displayOrder,
    published: input.published,
  };
  const { data, error } = input.id
    ? await supabase
        .from('experience')
        .update(payload)
        .eq('id', input.id)
        .select('*')
        .single()
    : await supabase.from('experience').insert(payload).select('*').single();
  assertOk(error, 'Save experience entry');
  revalidatePublicPortfolio();
  return mapExperienceRow(data);
}

export async function deleteAdminExperience(
  supabase: SupabaseClient,
  id: string,
): Promise<void> {
  const { error } = await supabase.from('experience').delete().eq('id', id);
  assertOk(error, 'Delete experience entry');
  revalidatePublicPortfolio();
}

export async function listAdminCertifications(
  existingClient?: SupabaseClient,
): Promise<readonly CertificationEntry[]> {
  const supabase = existingClient ?? (await requireOwnerSession()).supabase;
  const { data, error } = await supabase
    .from('certifications')
    .select('*')
    .order('display_order', { ascending: true });
  assertOk(error, 'List certifications');
  return (data ?? []).map(mapCertificationRow);
}

export async function upsertAdminCertification(
  supabase: SupabaseClient,
  input: CertificationInput,
): Promise<CertificationEntry> {
  const payload = {
    slug: input.slug,
    title: input.title,
    issuer: input.issuer ?? '',
    issue_date: input.date ?? '',
    credential_id: input.credentialId ?? '',
    credential_url: input.credentialUrl ?? '',
    document_storage_path: input.documentStoragePath ?? '',
    document_mime_type: input.documentMimeType ?? '',
    document_public: Boolean(input.documentPublic),
    display_order: input.displayOrder,
    published: input.published,
  };
  const { data, error } = input.id
    ? await supabase
        .from('certifications')
        .update(payload)
        .eq('id', input.id)
        .select('*')
        .single()
    : await supabase
        .from('certifications')
        .insert(payload)
        .select('*')
        .single();
  assertOk(error, 'Save certification');
  revalidatePublicPortfolio();
  return mapCertificationRow(data);
}

export async function deleteAdminCertification(
  supabase: SupabaseClient,
  id: string,
): Promise<void> {
  const { error } = await supabase.from('certifications').delete().eq('id', id);
  assertOk(error, 'Delete certification');
  revalidatePublicPortfolio();
}

export async function listAdminAchievements(
  existingClient?: SupabaseClient,
): Promise<readonly AchievementEntry[]> {
  const supabase = existingClient ?? (await requireOwnerSession()).supabase;
  const { data, error } = await supabase
    .from('achievements')
    .select('*')
    .order('display_order', { ascending: true });
  assertOk(error, 'List achievements');
  return (data ?? []).map(mapAchievementRow);
}

export async function upsertAdminAchievement(
  supabase: SupabaseClient,
  input: AchievementInput,
): Promise<AchievementEntry> {
  const payload = {
    slug: input.slug,
    title: input.title,
    description: input.description,
    achievement_date: input.date,
    link_url: input.linkUrl ?? '',
    supporting_doc_url: input.supportingDocUrl ?? '',
    display_order: input.displayOrder,
    published: input.published,
  };
  const { data, error } = input.id
    ? await supabase
        .from('achievements')
        .update(payload)
        .eq('id', input.id)
        .select('*')
        .single()
    : await supabase.from('achievements').insert(payload).select('*').single();
  assertOk(error, 'Save achievement');
  revalidatePublicPortfolio();
  return mapAchievementRow(data);
}

export async function deleteAdminAchievement(
  supabase: SupabaseClient,
  id: string,
): Promise<void> {
  const { error } = await supabase.from('achievements').delete().eq('id', id);
  assertOk(error, 'Delete achievement');
  revalidatePublicPortfolio();
}
