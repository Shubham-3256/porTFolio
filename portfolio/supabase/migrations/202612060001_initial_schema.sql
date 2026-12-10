-- Phase 06: Initial Portfolio Schema Migration
-- Creates tables, constraints, indexes, and updated_at triggers for single-owner dynamic portfolio management.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Updated-at timestamp maintenance trigger
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = timezone('utc', now());
  RETURN NEW;
END;
$$;

-- Authorized portfolio owner registry (service-role managed; never modifiable by anon/regular authenticated users)
CREATE TABLE IF NOT EXISTS public.admin_owners (
  user_id uuid PRIMARY KEY,
  email text NOT NULL UNIQUE,
  role text NOT NULL DEFAULT 'owner' CHECK (role = 'owner'),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- Media assets backed by Supabase Storage buckets
CREATE TABLE IF NOT EXISTS public.media_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bucket text NOT NULL CHECK (bucket IN ('portfolio-public', 'portfolio-private')),
  storage_path text NOT NULL,
  public_url text NOT NULL DEFAULT '',
  file_name text NOT NULL,
  mime_type text NOT NULL,
  byte_size bigint NOT NULL CHECK (byte_size > 0),
  category text NOT NULL CHECK (
    category IN (
      'project-screenshot',
      'portrait',
      'architecture-diagram',
      'certificate',
      'research-pdf',
      'resume-pdf',
      'other'
    )
  ),
  alt_text text NOT NULL DEFAULT '',
  caption text NOT NULL DEFAULT '',
  is_public boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT media_assets_bucket_path_unique UNIQUE (bucket, storage_path)
);

-- Publicly displayable profile record (singleton key = 'default')
CREATE TABLE IF NOT EXISTS public.profile (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_key text NOT NULL UNIQUE DEFAULT 'default',
  full_name text NOT NULL DEFAULT '',
  display_name text NOT NULL DEFAULT 'Visible Intelligence',
  title text NOT NULL DEFAULT '',
  hero_headline jsonb NOT NULL DEFAULT '["Engineering","Intelligence","from Data."]'::jsonb,
  hero_description text NOT NULL DEFAULT '',
  bio text NOT NULL DEFAULT '',
  extended_bio text NOT NULL DEFAULT '',
  research_focus text NOT NULL DEFAULT '',
  qualification text NOT NULL DEFAULT '',
  cgpa text NOT NULL DEFAULT '',
  interests text[] NOT NULL DEFAULT '{}',
  portrait_url text NOT NULL DEFAULT '',
  portrait_media_id uuid NULL REFERENCES public.media_assets(id) ON DELETE SET NULL,
  location text NOT NULL DEFAULT '',
  public_email text NOT NULL DEFAULT '',
  github_username text NOT NULL DEFAULT '',
  github_profile_url text NOT NULL DEFAULT '',
  linkedin_url text NOT NULL DEFAULT '',
  availability_status text NOT NULL DEFAULT '',
  contact_headline text NOT NULL DEFAULT '',
  contact_subtext text NOT NULL DEFAULT '',
  resume_url text NOT NULL DEFAULT '',
  resume_media_id uuid NULL REFERENCES public.media_assets(id) ON DELETE SET NULL,
  resume_version text NOT NULL DEFAULT '',
  resume_last_updated text NOT NULL DEFAULT '',
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- Strictly private owner profile notes & notification metadata (blocked from anon via RLS)
CREATE TABLE IF NOT EXISTS public.profile_private (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL UNIQUE REFERENCES public.profile(id) ON DELETE CASCADE,
  private_notes text NOT NULL DEFAULT '',
  notification_email text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.social_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  label text NOT NULL,
  url text NOT NULL CHECK (url ~* '^https?://'),
  platform text NOT NULL DEFAULT 'website',
  display_order integer NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.disciplines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  index_label text NOT NULL,
  title text NOT NULL,
  icon text NOT NULL CHECK (icon IN ('ml', 'dl', 'ds', 'genai', 'agentic', 'research')),
  description text NOT NULL,
  keywords text[] NOT NULL DEFAULT '{}',
  related_project_ids text[] NOT NULL DEFAULT '{}',
  display_order integer NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.skill_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  display_order integer NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES public.skill_categories(id) ON DELETE CASCADE,
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  keywords text[] NOT NULL DEFAULT '{}',
  related_project_ids text[] NOT NULL DEFAULT '{}',
  display_order integer NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.education (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  qualification text NOT NULL,
  institution text NOT NULL DEFAULT '',
  start_date text NOT NULL DEFAULT '',
  end_date text NOT NULL DEFAULT '',
  period text NOT NULL DEFAULT '',
  performance text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  coursework text[] NOT NULL DEFAULT '{}',
  achievements text[] NOT NULL DEFAULT '{}',
  display_order integer NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.experience (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  role text NOT NULL,
  organization text NOT NULL,
  start_date text NOT NULL DEFAULT '',
  end_date text NOT NULL DEFAULT '',
  is_current boolean NOT NULL DEFAULT false,
  location text NOT NULL DEFAULT '',
  period text NOT NULL DEFAULT '',
  summary text NOT NULL DEFAULT '',
  responsibilities text[] NOT NULL DEFAULT '{}',
  technologies text[] NOT NULL DEFAULT '{}',
  supporting_links jsonb NOT NULL DEFAULT '[]'::jsonb,
  display_order integer NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  subtitle text NOT NULL DEFAULT '',
  summary text NOT NULL,
  category text NOT NULL,
  categories text[] NOT NULL DEFAULT '{}',
  tags text[] NOT NULL DEFAULT '{}',
  tech_stack text[] NOT NULL DEFAULT '{}',
  featured boolean NOT NULL DEFAULT false,
  publication_status text NOT NULL DEFAULT 'draft' CHECK (publication_status IN ('draft', 'published', 'archived')),
  development_status text NOT NULL DEFAULT 'Preliminary' CHECK (development_status IN ('Completed', 'In Progress', 'Preliminary')),
  project_date text NOT NULL DEFAULT '',
  cover_image text NOT NULL DEFAULT '',
  cover_alt text NOT NULL DEFAULT '',
  cover_media_id uuid NULL REFERENCES public.media_assets(id) ON DELETE SET NULL,
  video_url text NOT NULL DEFAULT '',
  diagram_key text NOT NULL DEFAULT 'neural-engine' CHECK (
    diagram_key IN ('neural-engine', 'uav-trajectory', 'multi-agent', 'ecotrack', 'aqi', 'fastdrop', 'custom')
  ),
  custom_diagram_url text NOT NULL DEFAULT '',
  highlights text[] NOT NULL DEFAULT '{}',
  problem_statement text NOT NULL DEFAULT '',
  objectives text[] NOT NULL DEFAULT '{}',
  system_architecture text NOT NULL DEFAULT '',
  methodology text NOT NULL DEFAULT '',
  implementation_details text[] NOT NULL DEFAULT '{}',
  experimental_results jsonb NULL,
  metric_definitions jsonb NOT NULL DEFAULT '[]'::jsonb,
  dataset_info text NOT NULL DEFAULT '',
  challenges text[] NOT NULL DEFAULT '{}',
  lessons_learned text[] NOT NULL DEFAULT '{}',
  limitations text[] NOT NULL DEFAULT '{}',
  github_url text NOT NULL DEFAULT '',
  live_demo_url text NOT NULL DEFAULT '',
  docs_url text NOT NULL DEFAULT '',
  paper_url text NOT NULL DEFAULT '',
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.project_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  media_asset_id uuid NULL REFERENCES public.media_assets(id) ON DELETE SET NULL,
  asset_type text NOT NULL CHECK (asset_type IN ('screenshot', 'diagram', 'document')),
  url text NOT NULL,
  alt text NOT NULL DEFAULT '',
  caption text NOT NULL DEFAULT '',
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.research_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  research_area text NOT NULL DEFAULT '',
  research_status text NOT NULL DEFAULT 'Ongoing Research' CHECK (
    research_status IN ('Ongoing Research', 'Manuscript in Preparation', 'Preprint', 'Under Review', 'Published')
  ),
  summary text NOT NULL DEFAULT '',
  methodology text NOT NULL DEFAULT '',
  dataset_info text NOT NULL DEFAULT '',
  experimental_results_summary text NOT NULL DEFAULT '',
  concepts text[] NOT NULL DEFAULT '{}',
  authors text[] NOT NULL DEFAULT '{}',
  publication_venue text NOT NULL DEFAULT '',
  doi text NOT NULL DEFAULT '',
  paper_url text NOT NULL DEFAULT '',
  paper_pdf_url text NOT NULL DEFAULT '',
  supporting_screenshots jsonb NOT NULL DEFAULT '[]'::jsonb,
  repo_url text NOT NULL DEFAULT '',
  related_project_slug text NOT NULL DEFAULT '',
  publication_date text NOT NULL DEFAULT '',
  publication_status text NOT NULL DEFAULT 'draft' CHECK (publication_status IN ('draft', 'published', 'archived')),
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.certifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  issuer text NOT NULL,
  issue_date text NOT NULL DEFAULT '',
  credential_id text NOT NULL DEFAULT '',
  credential_url text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  media_asset_id uuid NULL REFERENCES public.media_assets(id) ON DELETE SET NULL,
  display_order integer NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  achievement_date text NOT NULL DEFAULT '',
  supporting_doc_url text NOT NULL DEFAULT '',
  link_url text NOT NULL DEFAULT '',
  media_asset_id uuid NULL REFERENCES public.media_assets(id) ON DELETE SET NULL,
  display_order integer NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.featured_github_repos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  repo_name text NOT NULL UNIQUE,
  custom_description text NOT NULL DEFAULT '',
  related_project_slug text NOT NULL DEFAULT '',
  cover_image text NOT NULL DEFAULT '',
  display_order integer NOT NULL DEFAULT 0,
  featured boolean NOT NULL DEFAULT true,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE IF NOT EXISTS public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_name text NOT NULL CHECK (char_length(sender_name) BETWEEN 2 AND 120),
  sender_email text NOT NULL CHECK (char_length(sender_email) BETWEEN 3 AND 254),
  subject text NOT NULL DEFAULT '' CHECK (char_length(subject) <= 160),
  message_body text NOT NULL CHECK (char_length(message_body) BETWEEN 10 AND 3000),
  status text NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'archived')),
  ip_hash text NOT NULL DEFAULT '',
  user_agent text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  read_at timestamptz NULL,
  archived_at timestamptz NULL
);

CREATE TABLE IF NOT EXISTS public.contact_rate_limits (
  ip_hash text NOT NULL,
  bucket_window timestamptz NOT NULL,
  request_count integer NOT NULL DEFAULT 1,
  PRIMARY KEY (ip_hash, bucket_window)
);

CREATE TABLE IF NOT EXISTS public.site_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key text NOT NULL UNIQUE DEFAULT 'default',
  brand_name text NOT NULL DEFAULT 'Visible Intelligence',
  monogram text NOT NULL DEFAULT 'VI',
  role_identity text NOT NULL DEFAULT 'AI / ML / DATA SCIENCE',
  hero_headline jsonb NOT NULL DEFAULT '["Engineering","Intelligence","from Data."]'::jsonb,
  hero_description text NOT NULL DEFAULT 'Building intelligent systems through machine learning, research and data-driven engineering.',
  neural_model_summary text NOT NULL DEFAULT '5 Layers · 58 Neurons · 672 Connections',
  default_theme text NOT NULL DEFAULT 'dark' CHECK (default_theme IN ('dark', 'light')),
  footer_text text NOT NULL DEFAULT 'Artificial Intelligence, Machine Learning and Data Science',
  seo_title text NOT NULL DEFAULT 'Visible Intelligence — AI/ML & Data Science Portfolio',
  seo_description text NOT NULL DEFAULT 'Building intelligent systems through machine learning, research and data-driven engineering.',
  social_preview_image text NOT NULL DEFAULT '',
  availability_status text NOT NULL DEFAULT 'Open to opportunities & research collaboration',
  contact_enabled boolean NOT NULL DEFAULT true,
  github_username text NOT NULL DEFAULT '',
  github_profile_url text NOT NULL DEFAULT '',
  show_github_section boolean NOT NULL DEFAULT true,
  show_research_section boolean NOT NULL DEFAULT true,
  show_certifications_section boolean NOT NULL DEFAULT true,
  show_achievements_section boolean NOT NULL DEFAULT true,
  section_order text[] NOT NULL DEFAULT ARRAY[
    'about',
    'disciplines',
    'stack',
    'journey',
    'projects',
    'research',
    'open-source',
    'contact'
  ],
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- Indexes for fast public queries & admin filtering
CREATE INDEX IF NOT EXISTS idx_projects_pub_order ON public.projects (publication_status, display_order);
CREATE INDEX IF NOT EXISTS idx_projects_featured ON public.projects (featured, display_order);
CREATE INDEX IF NOT EXISTS idx_project_assets_project_order ON public.project_assets (project_id, display_order);
CREATE INDEX IF NOT EXISTS idx_research_pub_order ON public.research_entries (publication_status, display_order);
CREATE INDEX IF NOT EXISTS idx_skills_cat_order ON public.skills (category_id, display_order);
CREATE INDEX IF NOT EXISTS idx_contact_messages_status_created ON public.contact_messages (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_media_assets_category ON public.media_assets (category, created_at DESC);

-- Attach updated_at triggers idempotently
DO $$
DECLARE
  tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'media_assets',
    'profile',
    'profile_private',
    'social_links',
    'disciplines',
    'skill_categories',
    'skills',
    'education',
    'experience',
    'projects',
    'project_assets',
    'research_entries',
    'certifications',
    'achievements',
    'featured_github_repos',
    'site_settings'
  ]
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();',
      tbl,
      tbl
    );
  END LOOP;
END $$;
