-- Phase 06: Row Level Security (RLS), Ownership Helper, Rate Limit RPC, and Storage Policies
-- Enforces strict single-owner write privileges and draft/private isolation at PostgreSQL level.

-- Immutable owner predicate checked at database layer.
-- Regular authenticated users and anon visitors cannot insert/modify admin_owners.
CREATE OR REPLACE FUNCTION public.is_portfolio_owner()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_owners o
    WHERE o.role = 'owner'
      AND (
        o.user_id = auth.uid()
        OR (
          coalesce(auth.jwt() ->> 'email', '') <> ''
          AND lower(o.email) = lower(auth.jwt() ->> 'email')
        )
      )
  );
$$;

REVOKE ALL ON FUNCTION public.is_portfolio_owner() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_portfolio_owner() TO anon, authenticated, service_role;

-- Durable rate limiting helper executed exclusively via server route / service role
CREATE OR REPLACE FUNCTION public.check_and_increment_contact_rate_limit(
  p_ip_hash text,
  p_max_requests integer DEFAULT 5,
  p_window_seconds integer DEFAULT 900
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_bucket timestamptz;
  v_count integer;
BEGIN
  v_bucket := to_timestamp(
    floor(extract(epoch FROM timezone('utc', now())) / p_window_seconds) * p_window_seconds
  );

  DELETE FROM public.contact_rate_limits
  WHERE bucket_window < timezone('utc', now()) - make_interval(secs => p_window_seconds * 4);

  INSERT INTO public.contact_rate_limits (ip_hash, bucket_window, request_count)
  VALUES (p_ip_hash, v_bucket, 1)
  ON CONFLICT (ip_hash, bucket_window)
  DO UPDATE SET request_count = public.contact_rate_limits.request_count + 1
  RETURNING request_count INTO v_count;

  RETURN v_count <= p_max_requests;
END;
$$;

REVOKE ALL ON FUNCTION public.check_and_increment_contact_rate_limit(text, integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_and_increment_contact_rate_limit(text, integer, integer) TO service_role;

-- Enable Row Level Security on every application table
ALTER TABLE public.admin_owners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_private ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.disciplines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experience ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.research_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.featured_github_repos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_rate_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- 1. admin_owners: owner can view own owner row; nobody via client roles can mutate
DROP POLICY IF EXISTS "admin_owners_owner_select" ON public.admin_owners;
CREATE POLICY "admin_owners_owner_select"
  ON public.admin_owners FOR SELECT
  TO authenticated
  USING (public.is_portfolio_owner());

-- 2. profile_private: strictly owner only
DROP POLICY IF EXISTS "profile_private_owner_all" ON public.profile_private;
CREATE POLICY "profile_private_owner_all"
  ON public.profile_private FOR ALL
  TO authenticated
  USING (public.is_portfolio_owner())
  WITH CHECK (public.is_portfolio_owner());

-- 3. contact_messages & contact_rate_limits: zero anon access; writes go through validated Next.js API server endpoint
DROP POLICY IF EXISTS "contact_messages_owner_select" ON public.contact_messages;
CREATE POLICY "contact_messages_owner_select"
  ON public.contact_messages FOR SELECT
  TO authenticated
  USING (public.is_portfolio_owner());

DROP POLICY IF EXISTS "contact_messages_owner_update" ON public.contact_messages;
CREATE POLICY "contact_messages_owner_update"
  ON public.contact_messages FOR UPDATE
  TO authenticated
  USING (public.is_portfolio_owner())
  WITH CHECK (public.is_portfolio_owner());

DROP POLICY IF EXISTS "contact_messages_owner_delete" ON public.contact_messages;
CREATE POLICY "contact_messages_owner_delete"
  ON public.contact_messages FOR DELETE
  TO authenticated
  USING (public.is_portfolio_owner());

-- 4. Projects & project_assets: public sees ONLY published projects and assets belonging to published projects
DROP POLICY IF EXISTS "projects_public_read_published" ON public.projects;
CREATE POLICY "projects_public_read_published"
  ON public.projects FOR SELECT
  TO anon, authenticated
  USING (publication_status = 'published' OR public.is_portfolio_owner());

DROP POLICY IF EXISTS "projects_owner_write" ON public.projects;
CREATE POLICY "projects_owner_write"
  ON public.projects FOR ALL
  TO authenticated
  USING (public.is_portfolio_owner())
  WITH CHECK (public.is_portfolio_owner());

DROP POLICY IF EXISTS "project_assets_public_read_published" ON public.project_assets;
CREATE POLICY "project_assets_public_read_published"
  ON public.project_assets FOR SELECT
  TO anon, authenticated
  USING (
    public.is_portfolio_owner()
    OR EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_assets.project_id
        AND p.publication_status = 'published'
    )
  );

DROP POLICY IF EXISTS "project_assets_owner_write" ON public.project_assets;
CREATE POLICY "project_assets_owner_write"
  ON public.project_assets FOR ALL
  TO authenticated
  USING (public.is_portfolio_owner())
  WITH CHECK (public.is_portfolio_owner());

-- 5. Research entries: public sees ONLY published research
DROP POLICY IF EXISTS "research_public_read_published" ON public.research_entries;
CREATE POLICY "research_public_read_published"
  ON public.research_entries FOR SELECT
  TO anon, authenticated
  USING (publication_status = 'published' OR public.is_portfolio_owner());

DROP POLICY IF EXISTS "research_owner_write" ON public.research_entries;
CREATE POLICY "research_owner_write"
  ON public.research_entries FOR ALL
  TO authenticated
  USING (public.is_portfolio_owner())
  WITH CHECK (public.is_portfolio_owner());

-- 6. Media assets: public sees ONLY explicitly public media in public bucket
DROP POLICY IF EXISTS "media_assets_public_read" ON public.media_assets;
CREATE POLICY "media_assets_public_read"
  ON public.media_assets FOR SELECT
  TO anon, authenticated
  USING ((is_public = true AND bucket = 'portfolio-public') OR public.is_portfolio_owner());

DROP POLICY IF EXISTS "media_assets_owner_write" ON public.media_assets;
CREATE POLICY "media_assets_owner_write"
  ON public.media_assets FOR ALL
  TO authenticated
  USING (public.is_portfolio_owner())
  WITH CHECK (public.is_portfolio_owner());

-- 7. Published-flag public tables + singleton site_settings
DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'profile',
    'social_links',
    'disciplines',
    'skill_categories',
    'skills',
    'education',
    'experience',
    'certifications',
    'achievements'
  ]
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS "%s_public_read" ON public.%I;', t, t);
    EXECUTE format(
      'CREATE POLICY "%s_public_read" ON public.%I FOR SELECT TO anon, authenticated USING (published = true OR public.is_portfolio_owner());',
      t, t
    );
    EXECUTE format('DROP POLICY IF EXISTS "%s_owner_write" ON public.%I;', t, t);
    EXECUTE format(
      'CREATE POLICY "%s_owner_write" ON public.%I FOR ALL TO authenticated USING (public.is_portfolio_owner()) WITH CHECK (public.is_portfolio_owner());',
      t, t
    );
  END LOOP;
END $$;

DROP POLICY IF EXISTS "featured_github_repos_public_read" ON public.featured_github_repos;
CREATE POLICY "featured_github_repos_public_read"
  ON public.featured_github_repos FOR SELECT
  TO anon, authenticated
  USING (visible = true OR public.is_portfolio_owner());

DROP POLICY IF EXISTS "featured_github_repos_owner_write" ON public.featured_github_repos;
CREATE POLICY "featured_github_repos_owner_write"
  ON public.featured_github_repos FOR ALL
  TO authenticated
  USING (public.is_portfolio_owner())
  WITH CHECK (public.is_portfolio_owner());

DROP POLICY IF EXISTS "site_settings_public_read" ON public.site_settings;
CREATE POLICY "site_settings_public_read"
  ON public.site_settings FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "site_settings_owner_write" ON public.site_settings;
CREATE POLICY "site_settings_owner_write"
  ON public.site_settings FOR ALL
  TO authenticated
  USING (public.is_portfolio_owner())
  WITH CHECK (public.is_portfolio_owner());

-- 8. Storage buckets & Storage RLS policies
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'portfolio-public',
    'portfolio-public',
    true,
    10485760,
    ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml', 'application/pdf']
  ),
  (
    'portfolio-private',
    'portfolio-private',
    false,
    15728640,
    ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml', 'application/pdf']
  )
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "storage_public_bucket_read" ON storage.objects;
CREATE POLICY "storage_public_bucket_read"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'portfolio-public');

DROP POLICY IF EXISTS "storage_private_bucket_owner_read" ON storage.objects;
CREATE POLICY "storage_private_bucket_owner_read"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'portfolio-private' AND public.is_portfolio_owner());

DROP POLICY IF EXISTS "storage_owner_insert" ON storage.objects;
CREATE POLICY "storage_owner_insert"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id IN ('portfolio-public', 'portfolio-private')
    AND public.is_portfolio_owner()
  );

DROP POLICY IF EXISTS "storage_owner_update" ON storage.objects;
CREATE POLICY "storage_owner_update"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id IN ('portfolio-public', 'portfolio-private')
    AND public.is_portfolio_owner()
  )
  WITH CHECK (
    bucket_id IN ('portfolio-public', 'portfolio-private')
    AND public.is_portfolio_owner()
  );

DROP POLICY IF EXISTS "storage_owner_delete" ON storage.objects;
CREATE POLICY "storage_owner_delete"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id IN ('portfolio-public', 'portfolio-private')
    AND public.is_portfolio_owner()
  );
