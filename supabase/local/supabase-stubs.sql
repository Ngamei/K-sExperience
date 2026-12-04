-- LOCAL TESTING ONLY: minimal stand-ins for objects that exist in every Supabase project.
create schema if not exists auth;
create table if not exists auth.users (id uuid primary key);
-- Like Supabase: the user id comes from the JWT 'sub' claim of the current request.
create or replace function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
  -- 0042: Edge Functions call the webhook / e-mail seams as service_role (the server-side key; never in the browser).
  if not exists (select 1 from pg_roles where rolname = 'service_role') then create role service_role nologin; end if;
end $$;
-- Storage schema stand-in (Supabase provides the real one).
create schema if not exists storage;
create table if not exists storage.buckets (id text primary key, name text not null, public boolean default false, file_size_limit bigint, allowed_mime_types text[]);
create table if not exists storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets(id), name text, owner uuid);
alter table storage.objects enable row level security;
-- storage.foldername stand-in (Supabase built-in)
create or replace function storage.foldername(name text) returns text[] language sql immutable as $$ select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
alter table auth.users add column if not exists email text;
-- 0020: confirmation stamps used by my_contact_status() (Supabase GoTrue columns).
alter table auth.users add column if not exists email_confirmed_at timestamptz;
alter table auth.users add column if not exists phone text;
alter table auth.users add column if not exists phone_confirmed_at timestamptz;
-- Like Supabase: functions created in public are executable by the API roles by default (default privileges apply
-- at create time, so a migration's later REVOKE sticks — the same order of events as a real Supabase project).
alter default privileges in schema public grant execute on functions to anon, authenticated;
