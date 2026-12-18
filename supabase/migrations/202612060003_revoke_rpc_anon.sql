-- Phase 06 Security Patch Migration:
-- Supabase grants default function execution directly to anon and authenticated roles in schema public.
-- Explicitly revoke execute from anon and authenticated so rate-limit state can only be invoked via service_role.

REVOKE ALL ON FUNCTION public.check_and_increment_contact_rate_limit(text, integer, integer)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_and_increment_contact_rate_limit(text, integer, integer)
  TO service_role;
