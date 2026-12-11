-- Preserve historical rows while making the active admin writes atomic.
-- Rollback: deploy the previous app first, then DROP FUNCTION public.save_portfolio_profile(jsonb, jsonb).
-- The canonical settings backfill and fourth discipline can remain in place.

UPDATE public.site_settings AS settings
SET github_username = COALESCE(NULLIF(settings.github_username, ''), profile.github_username),
    github_profile_url = COALESCE(NULLIF(settings.github_profile_url, ''), profile.github_profile_url),
    availability_status = COALESCE(NULLIF(settings.availability_status, ''), profile.availability_status)
FROM public.profile AS profile
WHERE settings.setting_key = 'default' AND profile.profile_key = 'default';

INSERT INTO public.disciplines (slug, index_label, title, icon, description, keywords, display_order)
VALUES (
  'generative-ai-llms', '04', 'Generative AI & LLMs', 'genai',
  'Retrieval-augmented generation, vector indexing, embedding retrieval pipelines, and grounded language model orchestration.',
  ARRAY['LangChain', 'FAISS', 'RAG', 'Embeddings'], 4
)
ON CONFLICT (slug) DO NOTHING;

CREATE OR REPLACE FUNCTION public.save_portfolio_profile(profile_patch jsonb, links jsonb)
RETURNS void
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  patch public.profile;
BEGIN
  IF NOT public.is_portfolio_owner() THEN
    RAISE EXCEPTION 'Owner access required' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO patch FROM jsonb_populate_record(NULL::public.profile, profile_patch);
  INSERT INTO public.profile AS current_profile (
    profile_key, full_name, display_name, title,
    portrait_url, portrait_alt, background_label, background_heading,
    location, public_email, linkedin_url, contact_headline, contact_subtext
  )
  VALUES (
    'default', patch.full_name, patch.display_name, patch.title,
    patch.portrait_url, COALESCE(patch.portrait_alt, ''),
    COALESCE(patch.background_label, '01 / BACKGROUND'),
    COALESCE(patch.background_heading, 'Education & Experience.'),
    patch.location, patch.public_email, patch.linkedin_url, patch.contact_headline, patch.contact_subtext
  )
  ON CONFLICT (profile_key) DO UPDATE SET
    full_name = EXCLUDED.full_name,
    display_name = EXCLUDED.display_name,
    title = EXCLUDED.title,
    portrait_url = EXCLUDED.portrait_url,
    portrait_media_id = CASE WHEN current_profile.portrait_url = EXCLUDED.portrait_url THEN current_profile.portrait_media_id END,
    portrait_alt = COALESCE(patch.portrait_alt, current_profile.portrait_alt),
    background_label = COALESCE(patch.background_label, current_profile.background_label),
    background_heading = COALESCE(patch.background_heading, current_profile.background_heading),
    location = EXCLUDED.location,
    public_email = EXCLUDED.public_email,
    linkedin_url = EXCLUDED.linkedin_url,
    contact_headline = EXCLUDED.contact_headline,
    contact_subtext = EXCLUDED.contact_subtext;

  IF links IS NOT NULL THEN
    INSERT INTO public.social_links (slug, label, url, platform, display_order, published)
    SELECT slug, label, url, platform, display_order, published
    FROM jsonb_to_recordset(links)
      AS link(slug text, label text, url text, platform text, display_order integer, published boolean)
    ON CONFLICT (slug) DO UPDATE SET
      label = EXCLUDED.label, url = EXCLUDED.url, platform = EXCLUDED.platform,
      display_order = EXCLUDED.display_order, published = EXCLUDED.published;

    DELETE FROM public.social_links AS current_link
    WHERE NOT EXISTS (
      SELECT FROM jsonb_array_elements(links) AS submitted(link)
      WHERE submitted.link->>'slug' = current_link.slug
    );
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.save_portfolio_profile(jsonb, jsonb) FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.save_portfolio_profile(jsonb, jsonb) TO authenticated;

-- Public curation needs only the names excluded from the GitHub feed.
-- The view deliberately projects no private descriptions or URLs.
CREATE OR REPLACE VIEW public.hidden_github_repository_names WITH (security_barrier = true) AS
SELECT repo_name FROM public.featured_github_repos WHERE visible = false;
REVOKE ALL ON public.hidden_github_repository_names FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT ON public.hidden_github_repository_names TO anon, authenticated;

-- Match the application's existing 15 MiB PDF limit for both storage classes.
UPDATE storage.buckets
SET file_size_limit = 15728640
WHERE id = 'portfolio-public' AND file_size_limit < 15728640;
