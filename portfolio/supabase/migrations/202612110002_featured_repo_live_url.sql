-- Additive migration: Manual Live Website URL for Featured GitHub Repositories
-- Preserves all existing repository curation rows.
--
-- Rollback instructions:
--   ALTER TABLE public.featured_github_repos
--     DROP COLUMN IF EXISTS live_website_url;

ALTER TABLE public.featured_github_repos
  ADD COLUMN IF NOT EXISTS live_website_url text NULL;
