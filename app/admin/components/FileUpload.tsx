"use client";

// Uploads straight from the browser to Storage (Vercel caps request bodies at
// 4.5 MB) and puts the public URL in the form. Saving the form makes it live.
import { createBrowserClient } from "@supabase/ssr";
import { useState } from "react";
import { cookieOptions, getSupabaseConfig } from "../../../db/supabase";
import { uploadFile, type FileKind } from "../lib/upload";
import { Field } from "./fields";

export default function FileUpload({
  kind,
  label,
  value,
  realm,
  slug,
  error,
  onChange,
  onBusy,
}: {
  kind: FileKind;
  label: string;
  value: string;
  realm: string;
  slug: string;
  error?: string;
  onChange: (url: string) => void;
  onBusy: (busy: boolean) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  async function pick(picker: HTMLInputElement) {
    const file = picker.files?.[0];
    if (!file) return;
    setProblem("");
    setBusy(true);
    onBusy(true);
    try {
      const config = getSupabaseConfig();
      if (!config) throw new Error("Supabase belum dikonfigurasi");
      const client = createBrowserClient(config.url, config.key, { cookieOptions });
      const result = await uploadFile(client, file, kind, realm, slug);
      if (result.url) onChange(result.url);
      else setProblem(result.error ?? "Upload gagal");
    } catch (reason) {
      setProblem(`Upload gagal: ${reason instanceof Error ? reason.message : String(reason)}`);
    } finally {
      picker.value = ""; // so picking the same file again is noticed
      setBusy(false);
      onBusy(false);
    }
  }

  return (
    <fieldset className="space-y-2 rounded-md border border-stone-300 p-3">
      <legend className="px-1 font-bold">{label}</legend>
      {kind === "image" && value && (
        // eslint-disable-next-line @next/next/no-img-element -- any https URL, admin only
        <img src={value} alt="" className="h-32 rounded-md object-contain" />
      )}
      <Field label="Alamat file" value={value} onChange={onChange} error={error} />
      <input
        type="file"
        aria-label={`Upload ${label}`}
        accept={kind === "image" ? "image/png,image/jpeg,image/webp" : ".glb"}
        disabled={busy}
        onChange={(event) => pick(event.target)}
      />
      {busy && <p role="status">Mengunggah…</p>}
      {problem && (
        <p role="alert" className="text-red-700">
          {problem}
        </p>
      )}
    </fieldset>
  );
}
