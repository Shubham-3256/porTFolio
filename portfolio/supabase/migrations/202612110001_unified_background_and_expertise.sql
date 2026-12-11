-- Additive migration for Unified Profile & Background + Compact Expertise Controls
-- Preserves all existing records, tables, media assets, and hidden disciplines.
--
-- Rollback instructions:
--   ALTER TABLE public.profile
--     DROP COLUMN IF EXISTS background_label,
--     DROP COLUMN IF EXISTS background_heading,
--     DROP COLUMN IF EXISTS portrait_alt;
--   ALTER TABLE public.disciplines
--     DROP COLUMN IF EXISTS action_label;

ALTER TABLE public.profile
  ADD COLUMN IF NOT EXISTS background_label text NOT NULL DEFAULT '01 / BACKGROUND',
  ADD COLUMN IF NOT EXISTS background_heading text NOT NULL DEFAULT 'Education & Experience.',
  ADD COLUMN IF NOT EXISTS portrait_alt text NOT NULL DEFAULT '';

ALTER TABLE public.disciplines
  ADD COLUMN IF NOT EXISTS action_label text NOT NULL DEFAULT '';

-- Disable legacy disciplines from public display without deleting records
UPDATE public.disciplines
SET published = false
WHERE slug IN ('agentic-ai', 'ai-research');
