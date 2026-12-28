// Runs db/sql on a throwaway local Postgres. Skipped when none is installed.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test, { after } from "node:test";
import { is } from "drizzle-orm";
import { getTableConfig, PgTable } from "drizzle-orm/pg-core";
import * as schema from "../db/schema.ts";

// The folder of the server binary: a client-only initdb (libpq) on PATH cannot start one.
const found = spawnSync("which", ["postgres"], { encoding: "utf8" }).stdout?.trim();
const missing = !process.env.PG_BIN && !found;
const bin = process.env.PG_BIN || (found ? dirname(realpathSync(found)) : "");
const skip = missing && "no local Postgres server (set PG_BIN to its bin folder)";

const dir = missing ? "" : mkdtempSync(join(tmpdir(), "wow-sql-"));
const data = join(dir, "data");
let started = false;
// Without a locale the macOS server refuses to start ("became multithreaded").
process.env.LC_ALL = "C";

// What the Supabase project already has. Like a new project, it grants nothing on new tables.
const SUPABASE_STUB = `
create role anon; create role authenticated;
create schema auth;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable
  as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
grant usage on schema auth, public to anon, authenticated;
create schema storage;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint);
create table storage.objects (id serial primary key, bucket_id text);
alter table storage.objects enable row level security;
`;

function psql(database, ...args) {
  return execFileSync(
    join(bin, "psql"),
    ["-X", "-q", "-At", "-v", "ON_ERROR_STOP=1", "-h", dir, "-U", "postgres", "-d", database, ...args],
    { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
  ).trim();
}
const query = (database, sql) => psql(database, "-c", sql);
const runFile = (database, name) => psql(database, "-f", `db/sql/${name}`);

function createDatabase(name) {
  if (!started) {
    execFileSync(join(bin, "initdb"), ["-D", data, "-U", "postgres", "--auth=trust", "-E", "UTF8", "--no-locale"], { stdio: "ignore" });
    // Unix socket only, inside the temporary folder.
    execFileSync(join(bin, "pg_ctl"), ["-D", data, "-w", "-l", join(dir, "log"), "-o", `-k ${dir} -c listen_addresses=`, "start"], { stdio: "ignore" });
    started = true;
    query("postgres", "create database template_stub");
    query("template_stub", SUPABASE_STUB);
  }
  query("postgres", `create database ${name} template template_stub`);
}

after(() => {
  if (started) spawnSync(join(bin, "pg_ctl"), ["-D", data, "-m", "immediate", "stop"], { stdio: "ignore" });
  if (dir) rmSync(dir, { recursive: true, force: true });
});

const BASELINE = "2026-12-28-baseline.sql";
const CMS = "2026-12-28-cms.sql";
const tables = Object.values(schema).filter((value) => is(value, PgTable)).map(getTableConfig);
const INSERT_REALM = `insert into public.realms
  (slug, title, subtitle, description, group_name, icon_name, accent_color, bg_tint, route_path, render_mode)
  values ('t', 't', 't', 't', 't', 't', 't', 't', 't', 'glb')`;
const ADMIN = "00000000-0000-0000-0000-000000000001";
const as = (database, role, sql, uid = "") =>
  query(database, `set test.uid = '${uid}'; set role ${role}; ${sql}`);

test("an empty database gets every table in db/schema.ts, twice without error", { skip }, () => {
  createDatabase("fresh");
  for (const file of [BASELINE, CMS, BASELINE, CMS]) runFile("fresh", file);

  for (const table of tables) {
    const columns = query("fresh", `select column_name || ':' || (is_nullable = 'NO') from information_schema.columns
      where table_schema = 'public' and table_name = '${table.name}' order by 1`).split("\n");
    const expected = table.columns.map((c) => `${c.name}:${c.notNull || c.primary}`).sort();
    assert.deepEqual(columns.sort(), expected, table.name);
    const indexes = query("fresh", `select indexname from pg_indexes where tablename = '${table.name}'`).split("\n");
    for (const index of table.indexes) assert.ok(indexes.includes(index.config.name), index.config.name);
    const foreign = query("fresh", `select count(*) from pg_constraint
      where conrelid = 'public.${table.name}'::regclass and contype = 'f'`);
    assert.equal(Number(foreign), table.foreignKeys.length, table.name);
    assert.equal(query("fresh", `select relrowsecurity from pg_class where oid = 'public.${table.name}'::regclass`), "t", table.name);
  }
});

test("visitors read content only; an admin can save", { skip }, () => {
  createDatabase("access");
  runFile("access", BASELINE);
  runFile("access", CMS);
  query("access", `insert into auth.users values ('${ADMIN}'); insert into public.admins values ('${ADMIN}')`);

  as("access", "authenticated", INSERT_REALM, ADMIN);
  as("access", "authenticated", "update public.realms set title = 'u'", ADMIN);
  as("access", "authenticated", `insert into public.specimens (realm_slug, slug, name, scientific_name, subtitle,
    system_category, description, accent_color, archetype, model_config, facts, hotspots, traits, deep_note, fun_fact)
    values ('t','s','s','s','s','s','s','s','s','{}','[]','[]','[]','','')`, ADMIN);
  for (const name of ["realms", "specimens", "atlas_regions", "atlas_countries", "atlas_animals", "specimen_lessons"]) {
    as("access", "anon", `select 1 from public.${name}`);
  }
  assert.equal(as("access", "anon", "select title from public.realms"), "u");

  assert.throws(() => as("access", "anon", INSERT_REALM.replaceAll("'t'", "'x'")), /permission denied/);
  assert.throws(() => as("access", "authenticated", INSERT_REALM.replaceAll("'t'", "'x'")), /row-level security/);
  for (const name of ["user_bookmarks", "user_notes"]) {
    for (const role of ["anon", "authenticated"]) {
      assert.throws(() => as("access", role, `select 1 from public.${name}`), /permission denied/);
    }
  }
});

test("existing tables keep their RLS setting and policies", { skip }, () => {
  createDatabase("existing");
  query("existing", `create table public.user_notes (id serial primary key);
    create table public.atlas_animals (slug text primary key);
    alter table public.atlas_animals enable row level security;
    create policy "mine" on public.atlas_animals for select using (false)`);
  runFile("existing", BASELINE);
  runFile("existing", BASELINE);

  assert.equal(query("existing", "select relrowsecurity from pg_class where oid = 'public.user_notes'::regclass"), "f");
  assert.equal(query("existing", "select policyname from pg_policies where tablename = 'atlas_animals'"), "mine");
});
