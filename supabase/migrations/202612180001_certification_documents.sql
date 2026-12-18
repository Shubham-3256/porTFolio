-- Backward-compatible document attachment support for certifications
alter table public.certifications
  alter column issuer set default '',
  add column if not exists document_storage_path text not null default '',
  add column if not exists document_mime_type text not null default '',
  add column if not exists document_public boolean not null default false;
