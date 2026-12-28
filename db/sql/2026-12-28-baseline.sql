-- =============================================================================
-- Window of the World — tables for an empty database (step 0 in the README)
-- Safe to re-run. A table that already exists is skipped entirely: its columns,
-- RLS and policies are left as they are.
-- Keep in step with db/schema.ts (tests/sql.test.mjs compares them).
--
-- user_bookmarks and user_notes get RLS with no policy: the app reaches them
-- only through DATABASE_URL in app/api, never with the publishable key.
-- =============================================================================

begin;

do $$
begin
  if to_regclass('public.realms') is null then
    create table if not exists public.realms (
      id serial primary key,
      slug text not null constraint realms_slug_unique unique,
      title text not null,
      subtitle text not null,
      description text not null,
      group_name text not null,
      icon_name text not null,
      accent_color text not null,
      bg_tint text not null,
      route_path text not null,
      render_mode text not null,
      sort_order integer not null default 0,
      created_at timestamptz not null default now(),
      translations jsonb
    );
    alter table public.realms enable row level security;
    create policy "realms public read" on public.realms for select using (true);
    grant select on public.realms to anon, authenticated;
  end if;

  if to_regclass('public.specimens') is null then
    create table if not exists public.specimens (
      id serial primary key,
      realm_slug text not null constraint specimens_realm_slug_realms_slug_fk references public.realms (slug) on delete cascade,
      slug text not null,
      name text not null,
      scientific_name text not null,
      subtitle text not null,
      system_category text not null,
      sub_group text not null default 'Featured',
      description text not null,
      accent_color text not null,
      archetype text not null,
      model_config jsonb not null,
      facts jsonb not null,
      hotspots jsonb not null,
      traits jsonb not null,
      deep_note text not null,
      fun_fact text not null,
      sort_order integer not null default 0,
      translations jsonb
    );
    create unique index if not exists specimens_realm_slug_idx on public.specimens (realm_slug, slug);
    alter table public.specimens enable row level security;
    create policy "specimens public read" on public.specimens for select using (true);
    grant select on public.specimens to anon, authenticated;
  end if;

  if to_regclass('public.user_bookmarks') is null then
    create table if not exists public.user_bookmarks (
      id serial primary key,
      client_id text not null,
      realm_slug text not null,
      specimen_slug text not null,
      created_at timestamptz not null default now()
    );
    create unique index if not exists user_bookmarks_unique_idx on public.user_bookmarks (client_id, realm_slug, specimen_slug);
    alter table public.user_bookmarks enable row level security;
  end if;

  if to_regclass('public.user_notes') is null then
    create table if not exists public.user_notes (
      id serial primary key,
      client_id text not null,
      realm_slug text not null,
      specimen_slug text not null,
      content text not null default '',
      updated_at timestamptz not null default now()
    );
    create unique index if not exists user_notes_unique_idx on public.user_notes (client_id, realm_slug, specimen_slug);
    alter table public.user_notes enable row level security;
  end if;

  if to_regclass('public.atlas_regions') is null then
    create table if not exists public.atlas_regions (
      slug text primary key,
      kind text not null,
      sort_order integer not null default 0,
      data jsonb not null
    );
    alter table public.atlas_regions enable row level security;
    create policy "atlas_regions public read" on public.atlas_regions for select using (true);
    grant select on public.atlas_regions to anon, authenticated;
  end if;

  if to_regclass('public.atlas_countries') is null then
    create table if not exists public.atlas_countries (
      code text primary key,
      region_slug text not null constraint atlas_countries_region_slug_atlas_regions_slug_fk references public.atlas_regions (slug) on delete cascade,
      sort_order integer not null default 0,
      data jsonb not null
    );
    create index if not exists atlas_countries_region_slug_idx on public.atlas_countries (region_slug);
    alter table public.atlas_countries enable row level security;
    create policy "atlas_countries public read" on public.atlas_countries for select using (true);
    grant select on public.atlas_countries to anon, authenticated;
  end if;

  if to_regclass('public.atlas_animals') is null then
    create table if not exists public.atlas_animals (
      slug text primary key,
      sort_order integer not null default 0,
      data jsonb not null
    );
    alter table public.atlas_animals enable row level security;
    create policy "atlas_animals public read" on public.atlas_animals for select using (true);
    grant select on public.atlas_animals to anon, authenticated;
  end if;

  if to_regclass('public.specimen_lessons') is null then
    create table if not exists public.specimen_lessons (
      id serial primary key,
      realm_slug text not null,
      slug text not null,
      data jsonb not null
    );
    create unique index if not exists specimen_lessons_realm_slug_idx on public.specimen_lessons (realm_slug, slug);
    alter table public.specimen_lessons enable row level security;
    create policy "specimen_lessons public read" on public.specimen_lessons for select using (true);
    grant select on public.specimen_lessons to anon, authenticated;
  end if;
end $$;

commit;
