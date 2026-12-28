import { createClient, type SupabaseClient } from "@supabase/supabase-js";

type GlobalWithSupabase = typeof globalThis & {
  __wowSupabase?: SupabaseClient;
};

export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !key) return null;
  return { url, key };
}

/** For the clients that keep the admin session in cookies. */
export const cookieOptions = { secure: process.env.NODE_ENV === "production" };

export function getSupabaseClient(): SupabaseClient | null {
  const config = getSupabaseConfig();
  if (!config) return null;

  const globalForSupabase = globalThis as GlobalWithSupabase;
  if (!globalForSupabase.__wowSupabase) {
    globalForSupabase.__wowSupabase = createClient(config.url, config.key, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }
  return globalForSupabase.__wowSupabase;
}
