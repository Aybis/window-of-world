import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const DEFAULT_LOCAL_URL = "postgresql://postgres:postgres@127.0.0.1:54322/window_of_world";

type GlobalWithDb = typeof globalThis & {
  __wowSql?: ReturnType<typeof postgres>;
  __wowDb?: PostgresJsDatabase<typeof schema>;
};

export function getDatabaseUrl() {
  return process.env.DATABASE_URL ?? DEFAULT_LOCAL_URL;
}

export function getDb(): PostgresJsDatabase<typeof schema> | null {
  const url = getDatabaseUrl();
  if (!url) return null;

  const globalForDb = globalThis as GlobalWithDb;
  if (!globalForDb.__wowSql) {
    globalForDb.__wowSql = postgres(url, {
      // Required when switching DATABASE_URL to Supabase PgBouncer Transaction Pooler.
      prepare: false,
      max: 5,
      idle_timeout: 20,
      connect_timeout: 5,
    });
  }
  if (!globalForDb.__wowDb) {
    globalForDb.__wowDb = drizzle(globalForDb.__wowSql, { schema });
  }
  return globalForDb.__wowDb;
}
