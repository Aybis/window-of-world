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
grant select on public.admins to authenticated;

drop policy if exists "admins read own row" on public.admins;
create policy "admins read own row" on public.admins
  for select to authenticated
  using (user_id = auth.uid());

-- 3) Catalog: everyone reads, only admins write
alter table public.realms enable row level security;
alter table public.specimens enable row level security;

drop policy if exists "realms public read" on public.realms;
create policy "realms public read" on public.realms
  for select using (true);

drop policy if exists "realms admin insert" on public.realms;
create policy "realms admin insert" on public.realms
  for insert to authenticated
  with check (exists (select 1 from public.admins where user_id = auth.uid()));

drop policy if exists "realms admin update" on public.realms;
create policy "realms admin update" on public.realms
  for update to authenticated
  using (exists (select 1 from public.admins where user_id = auth.uid()))
  with check (exists (select 1 from public.admins where user_id = auth.uid()));

drop policy if exists "realms admin delete" on public.realms;
create policy "realms admin delete" on public.realms
  for delete to authenticated
  using (exists (select 1 from public.admins where user_id = auth.uid()));

drop policy if exists "specimens public read" on public.specimens;
create policy "specimens public read" on public.specimens
  for select using (true);

drop policy if exists "specimens admin insert" on public.specimens;
create policy "specimens admin insert" on public.specimens
  for insert to authenticated
  with check (exists (select 1 from public.admins where user_id = auth.uid()));

drop policy if exists "specimens admin update" on public.specimens;
create policy "specimens admin update" on public.specimens
  for update to authenticated
  using (exists (select 1 from public.admins where user_id = auth.uid()))
  with check (exists (select 1 from public.admins where user_id = auth.uid()));

drop policy if exists "specimens admin delete" on public.specimens;
create policy "specimens admin delete" on public.specimens
  for delete to authenticated
  using (exists (select 1 from public.admins where user_id = auth.uid()));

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

commit;

-- Review this list: any other write policy (left over from before) must be dropped by hand.
select tablename, policyname, cmd, roles from pg_policies where schemaname in ('public','storage');
