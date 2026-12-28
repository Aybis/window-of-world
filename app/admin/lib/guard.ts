// Who may write. RLS is the real guard; this gives a clear message before a write.
import type { SupabaseClient } from "@supabase/supabase-js";

export type ActionState = { errors?: Record<string, string>; message?: string };

export async function requireAdmin(client: SupabaseClient): Promise<{ userId: string } | null> {
  // getUser() asks the auth server, so a forged or revoked cookie does not pass.
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) return null;

  const admin = await client.from("admins").select("user_id").eq("user_id", data.user.id).maybeSingle();
  if (admin.error || !admin.data) return null;
  return { userId: data.user.id };
}

// Requests in which a write action ran, keyed by their headers object. Only a POST
// can run an action, and nothing a client sends can add an entry. Kept on
// globalThis because actions and pages may load separate copies of this module.
const shared = globalThis as { __adminActionRequests?: WeakSet<object> };
const actionRequests = (shared.__adminActionRequests ??= new WeakSet<object>());

export const markActionRequest = (request: object): void => void actionRequests.add(request);

/** An action re-renders its page in the same request; redirecting then loses the open form. */
export const shouldRedirect = (admin: { userId: string } | null, request: object): boolean =>
  !admin && !actionRequests.has(request);

/** Runs a write only for the admin. Never throws, so the open form stays. */
export async function asAdmin(
  getClient: () => Promise<SupabaseClient>,
  write: (client: SupabaseClient) => Promise<ActionState>,
): Promise<ActionState> {
  try {
    const client = await getClient();
    if (!(await requireAdmin(client))) return { message: "Silakan masuk lagi" };
    return await write(client);
  } catch (error) {
    return { message: error instanceof Error ? error.message : String(error) };
  }
}
