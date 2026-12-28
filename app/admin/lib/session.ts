import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getSupabaseConfig } from "../../../db/supabase";
import { requireAdmin } from "./guard";

/** A client that acts as the signed-in user. Make one per request. */
export async function getServerClient(): Promise<SupabaseClient> {
  const config = getSupabaseConfig();
  if (!config) throw new Error("Supabase belum dikonfigurasi");
  const store = await cookies();

  return createServerClient(config.url, config.key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll(list) {
        try {
          for (const { name, value, options } of list) store.set(name, value, options);
        } catch {
          // Pages cannot set cookies; proxy.ts stores the refreshed session.
        }
      },
    },
  });
}

/**
 * For admin pages: sends visitors who are not the admin to the login page.
 *
 * Not during a server action: Next re-renders the page in the same response when
 * the session cookies change, and redirecting then would discard the open form.
 * The action has already refused and says so; it never relies on this check.
 */
export async function requireAdminPage(): Promise<void> {
  const admin = getSupabaseConfig() ? await requireAdmin(await getServerClient()) : null;
  if (!admin && !(await headers()).has("next-action")) redirect("/admin/login");
}
