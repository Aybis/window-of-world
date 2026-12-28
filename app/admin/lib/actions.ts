"use server";

// Server actions can be called by anyone with a POST, so each write goes through
// asAdmin, which calls requireAdmin before touching the database.
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { asAdmin, markActionRequest, requireAdmin, type ActionState } from "./guard";
import { deleteSpecimenRow, moveSpecimenRow, saveRealmRow, saveSpecimenRow } from "./mutations";
import { getServerClient } from "./session";

async function write(run: Parameters<typeof asAdmin>[1]): Promise<ActionState> {
  markActionRequest(await headers()); // see requireAdminPage
  const state = await asAdmin(getServerClient, run);
  // Public pages are rendered on each request; only the admin screens need this.
  // A call that reports errors must not refresh the page the form is on.
  if (state.message === "Tersimpan" || state.message === "Terhapus" || state.message === "Urutan disimpan") {
    revalidatePath("/admin", "layout");
  }
  return state;
}

export async function saveRealm(_prev: ActionState, data: FormData): Promise<ActionState> {
  return write((client) => saveRealmRow(client, data));
}

export async function saveSpecimen(_prev: ActionState, data: FormData): Promise<ActionState> {
  return write((client) => saveSpecimenRow(client, data));
}

export async function deleteSpecimen(id: number): Promise<ActionState> {
  return write((client) => deleteSpecimenRow(client, id));
}

export async function moveSpecimen(id: number, direction: -1 | 1): Promise<ActionState> {
  return write((client) => moveSpecimenRow(client, id, direction));
}

export async function login(_prev: ActionState, data: FormData): Promise<ActionState> {
  const email = String(data.get("email") ?? "").trim();
  const password = String(data.get("password") ?? "");
  if (!email || !password) return { message: "Isi email dan kata sandi" };

  try {
    const client = await getServerClient();
    const { error } = await client.auth.signInWithPassword({ email, password });
    if (error) {
      return { message: error.code === "invalid_credentials" ? "Email atau kata sandi salah" : error.message };
    }
    if (!(await requireAdmin(client))) {
      await client.auth.signOut({ scope: "local" });
      return { message: "Akun ini bukan admin. Cek tabel admins dan pastikan SQL CMS sudah dijalankan." };
    }
  } catch (error) {
    return { message: error instanceof Error ? error.message : String(error) };
  }
  redirect("/admin"); // throws, so it stays outside the try
}

export async function logout(): Promise<void> {
  const client = await getServerClient();
  await client.auth.signOut({ scope: "local" });
  redirect("/admin/login");
}
