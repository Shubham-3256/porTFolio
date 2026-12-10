import type { SupabaseClient } from '@supabase/supabase-js';
import type { z } from 'zod';
import { requireOwnerSession } from '@/lib/supabase/auth';
import type {
  achievementUpsertSchema,
  certificationUpsertSchema,
  disciplineUpsertSchema,
  educationUpsertSchema,
  experienceUpsertSchema,
  skillCategoryUpsertSchema,
  skillUpsertSchema,
} from '@/lib/validation/schemas';
import type {
  AchievementEntry,
  CertificationEntry,
  DisciplineItem,
  EducationEntry,
  ExperienceEntry,
  SkillGroup,
  SkillItem,
} from '@/types/portfolio';
import {
  mapAchievementRow,
  mapCertificationRow,
  mapDisciplineRow,
  mapEducationRow,
  mapExperienceRow,
  mapSkillGroups,
} from './mappers';
import { revalidatePublicPortfolio } from './revalidate';

type DisciplineInput = z.infer<typeof disciplineUpsertSchema>;
type SkillCategoryInput = z.infer<typeof skillCategoryUpsertSchema>;
type SkillInput = z.infer<typeof skillUpsertSchema>;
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
    .order('display_order', { ascending: true });
  assertOk(error, 'List disciplines');
  return (data ?? []).map(mapDisciplineRow);
}

export async function upsertAdminDiscipline(
  supabase: SupabaseClient,
  input: DisciplineInput,
): Promise<DisciplineItem> {
  const payload = {
    slug: input.slug,
    index_label: input.index,
    title: input.title,
    icon: input.icon,
    description: input.description,
    keywords: input.keywords,
    related_project_ids: input.relatedProjectIds ?? [],
    display_order: input.displayOrder,
    published: input.published,
  };
  const { data, error } = input.id
    ? await supabase
        .from('disciplines')
        .update(payload)
        .eq('id', input.id)
        .select('*')
        .single()
    : await supabase.from('disciplines').insert(payload).select('*').single();
  assertOk(error, 'Save discipline');
  revalidatePublicPortfolio();
  return mapDisciplineRow(data);
}

export async function deleteAdminDiscipline(
  supabase: SupabaseClient,
  id: string,
): Promise<void> {
  const { error } = await supabase.from('disciplines').delete().eq('id', id);
  assertOk(error, 'Delete discipline');
  revalidatePublicPortfolio();
}

export async function listAdminSkillGroups(
  existingClient?: SupabaseClient,
): Promise<readonly SkillGroup[]> {
  const supabase = existingClient ?? (await requireOwnerSession()).supabase;
  const [catsRes, skillsRes] = await Promise.all([
    supabase
      .from('skill_categories')
      .select('*')
      .order('display_order', { ascending: true }),
    supabase
      .from('skills')
      .select('*')
      .order('display_order', { ascending: true }),
  ]);
  assertOk(catsRes.error, 'List skill categories');
  assertOk(skillsRes.error, 'List skills');
  return mapSkillGroups(catsRes.data ?? [], skillsRes.data ?? []);
}

export async function upsertAdminSkillCategory(
  supabase: SupabaseClient,
  input: SkillCategoryInput,
): Promise<{ id: string }> {
  const payload = {
    slug: input.slug,
    name: input.name,
    description: input.description ?? '',
    display_order: input.displayOrder,
    published: input.published,
  };
  const { data, error } = input.id
    ? await supabase
        .from('skill_categories')
        .update(payload)
        .eq('id', input.id)
        .select('id')
        .single()
    : await supabase
        .from('skill_categories')
        .insert(payload)
        .select('id')
        .single();
  assertOk(error, 'Save skill category');
  if (!data) {
    throw new Error('Save skill category returned no record.');
  }
  revalidatePublicPortfolio();
  return { id: data.id as string };
}

export async function deleteAdminSkillCategory(
  supabase: SupabaseClient,
  id: string,
): Promise<void> {
  const { error } = await supabase
    .from('skill_categories')
    .delete()
    .eq('id', id);
  assertOk(error, 'Delete skill category');
  revalidatePublicPortfolio();
}

export async function upsertAdminSkill(
  supabase: SupabaseClient,
  input: SkillInput,
): Promise<SkillItem> {
  const payload = {
    category_id: input.categoryId,
    slug: input.slug,
    name: input.name,
    keywords: input.keywords ?? [],
    related_project_ids: input.relatedProjectIds ?? [],
    display_order: input.displayOrder,
    published: input.published,
  };
  const { data, error } = input.id
    ? await supabase
        .from('skills')
        .update(payload)
        .eq('id', input.id)
        .select('*')
        .single()
    : await supabase.from('skills').insert(payload).select('*').single();
  assertOk(error, 'Save skill');
  revalidatePublicPortfolio();
  return {
    id: data.id,
    categoryId: data.category_id,
    slug: data.slug,
    name: data.name,
    keywords: data.keywords ?? [],
    relatedProjectIds: data.related_project_ids ?? [],
    displayOrder: data.display_order ?? 0,
    published: data.published ?? true,
  };
}

export async function deleteAdminSkill(
  supabase: SupabaseClient,
  id: string,
): Promise<void> {
  const { error } = await supabase.from('skills').delete().eq('id', id);
  assertOk(error, 'Delete skill');
  revalidatePublicPortfolio();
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
  const payload = {
    slug: input.slug,
    role: input.role,
    organization: input.organization,
    start_date: input.startDate ?? '',
    end_date: input.endDate ?? '',
    is_current: Boolean(input.isCurrent),
    location: input.location ?? '',
    period: input.period,
    summary: input.summary,
    responsibilities: input.responsibilities,
    technologies: input.technologies ?? [],
    supporting_links: input.supportingLinks ?? [],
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
    issuer: input.issuer,
    issue_date: input.date,
    credential_id: input.credentialId ?? '',
    credential_url: input.credentialUrl ?? '',
    image_url: input.imageUrl ?? '',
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
