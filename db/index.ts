import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

type GlobalWithDb = typeof globalThis & {
  __wowSql?: ReturnType<typeof postgres>;
  __wowDb?: PostgresJsDatabase<typeof schema>;
};

export function getDatabaseUrl(): string | null {
  const url = process.env.DATABASE_URL?.trim();
  return url ? url : null;
}

function shouldUseSsl(url: string): boolean {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname;
    if (host === "127.0.0.1" || host === "localhost" || host === "::1") {
      return false;
    }
    return parsed.searchParams.get("sslmode") !== "disable";
  } catch {
    return false;
  }
}

export function getDb(): PostgresJsDatabase<typeof schema> | null {
  const url = getDatabaseUrl();
  if (!url) return null;

  const globalForDb = globalThis as GlobalWithDb;
  if (!globalForDb.__wowSql) {
    globalForDb.__wowSql = postgres(url, {
      // Required when switching DATABASE_URL to Supabase PgBouncer Transaction Pooler.
      prepare: false,
      ssl: shouldUseSsl(url) ? "require" : false,
      max: 5,
      idle_timeout: 20,
      connect_timeout: 10,
    });
  }
  if (!globalForDb.__wowDb) {
    globalForDb.__wowDb = drizzle(globalForDb.__wowSql, { schema });
  }
  return globalForDb.__wowDb;
}
