-- =============================================================================
-- Window of the World — CMS: translations, admin rules, media bucket
-- Safe to re-run. Run it in the Supabase SQL Editor before deploying the app.
-- =============================================================================

begin;

-- 1) Translated text per row
alter table public.realms add column if not exists translations jsonb;
alter table public.specimens add column if not exists translations jsonb;

-- 2) Who may write. Rows are added by the owner in the SQL Editor only:
--    no insert/update/delete policy exists, so the API cannot change this table.
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.admins enable row level security;
-- anon needs the grant because the storage rules below read this table; RLS
-- still shows anon no rows.
grant select on public.admins to anon, authenticated;

-- Permissive policies are OR'ed together, so one old "anyone can write" rule
-- would override everything below. Drop all of them, then recreate.
do $$
declare
  old record;
begin
  for old in
    select tablename, policyname from pg_policies
    where schemaname = 'public' and tablename in ('realms', 'specimens', 'admins')
  loop
    execute format('drop policy %I on public.%I', old.policyname, old.tablename);
  end loop;
end $$;

create policy "admins read own row" on public.admins
  for select to authenticated
  using (user_id = auth.uid());

-- 3) Catalog: everyone reads, only admins write
alter table public.realms enable row level security;
alter table public.specimens enable row level security;

create policy "realms public read" on public.realms
  for select using (true);

create policy "realms admin insert" on public.realms
  for insert to authenticated
  with check (exists (select 1 from public.admins where user_id = auth.uid()));

create policy "realms admin update" on public.realms
  for update to authenticated
  using (exists (select 1 from public.admins where user_id = auth.uid()))
  with check (exists (select 1 from public.admins where user_id = auth.uid()));

create policy "realms admin delete" on public.realms
  for delete to authenticated
  using (exists (select 1 from public.admins where user_id = auth.uid()));

create policy "specimens public read" on public.specimens
  for select using (true);

create policy "specimens admin insert" on public.specimens
  for insert to authenticated
  with check (exists (select 1 from public.admins where user_id = auth.uid()));

create policy "specimens admin update" on public.specimens
  for update to authenticated
  using (exists (select 1 from public.admins where user_id = auth.uid()))
  with check (exists (select 1 from public.admins where user_id = auth.uid()));

create policy "specimens admin delete" on public.specimens
  for delete to authenticated
  using (exists (select 1 from public.admins where user_id = auth.uid()));

-- Table privileges. New Supabase projects no longer grant these automatically;
-- without them every save fails with "permission denied". The policies above
-- still decide which rows each visitor may touch.
grant select on public.realms, public.specimens to anon, authenticated;
grant insert, update, delete on public.realms, public.specimens to authenticated;
grant usage, select on sequence public.realms_id_seq, public.specimens_id_seq to authenticated;

-- 4) Uploads: public read through the bucket's public URL, 20 MB, admin writes
insert into storage.buckets (id, name, public, file_size_limit)
values ('media', 'media', true, 20971520)
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit;

-- Listing, replacing and removing files through the API also need select.
drop policy if exists "media admin select" on storage.objects;
create policy "media admin select" on storage.objects
  for select to authenticated
  using (bucket_id = 'media' and exists (select 1 from public.admins where user_id = auth.uid()));

drop policy if exists "media admin insert" on storage.objects;
create policy "media admin insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'media' and exists (select 1 from public.admins where user_id = auth.uid()));

drop policy if exists "media admin update" on storage.objects;
create policy "media admin update" on storage.objects
  for update to authenticated
  using (bucket_id = 'media' and exists (select 1 from public.admins where user_id = auth.uid()))
  with check (bucket_id = 'media' and exists (select 1 from public.admins where user_id = auth.uid()));

drop policy if exists "media admin delete" on storage.objects;
create policy "media admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'media' and exists (select 1 from public.admins where user_id = auth.uid()));

-- Other buckets may have their own policies, so those stay. Restrictive rules are
-- AND'ed with them: no leftover rule can open "media" to anyone but an admin.
drop policy if exists "media restrict insert" on storage.objects;
create policy "media restrict insert" on storage.objects
  as restrictive for insert to public
  with check (bucket_id <> 'media' or exists (select 1 from public.admins where user_id = auth.uid()));

drop policy if exists "media restrict update" on storage.objects;
create policy "media restrict update" on storage.objects
  as restrictive for update to public
  using (bucket_id <> 'media' or exists (select 1 from public.admins where user_id = auth.uid()))
  with check (bucket_id <> 'media' or exists (select 1 from public.admins where user_id = auth.uid()));

drop policy if exists "media restrict delete" on storage.objects;
create policy "media restrict delete" on storage.objects
  as restrictive for delete to public
  using (bucket_id <> 'media' or exists (select 1 from public.admins where user_id = auth.uid()));

commit;

-- Review this list. Policies on other tables and buckets are left untouched.
select tablename, policyname, permissive, cmd, roles, qual, with_check
from pg_policies where schemaname in ('public','storage');
