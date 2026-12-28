"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { saveRealm } from "../lib/actions";
import { newRealmPayload, type NewRealmInput } from "../lib/form";
import { Field, SaveStatus, primary, useSave } from "./fields";

const NAMES = {
  title: "Nama kategori",
  slug: "Nama kategori",
  subtitle: "Subjudul",
  description: "Deskripsi",
  groupName: "Kelompok",
  accentColor: "Warna",
};

export default function NewRealmForm({ groups, sortOrder }: { groups: string[]; sortOrder: number }) {
  const [form, setForm] = useState<NewRealmInput>({
    title: "",
    subtitle: "",
    description: "",
    groupName: "",
    accentColor: "#245044",
  });
  const { state, pending, submit } = useSave(saveRealm);
  const router = useRouter();
  const created = state.message === "Tersimpan";
  const slug = newRealmPayload(form, sortOrder).slug;
  useEffect(() => {
    if (created) router.push(`/admin/realms/${slug}`);
  }, [created, router, slug]);

  const field = (key: keyof NewRealmInput) => ({
    label: NAMES[key],
    value: form[key],
    // The address comes from the name, so its errors belong there.
    error: state.errors?.[key] ?? (key === "title" ? state.errors?.slug : undefined),
    onChange: (value: string) => setForm((f) => ({ ...f, [key]: value })),
  });

  return (
    <form
      className="adm-stack"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        submit(newRealmPayload(form, sortOrder));
      }}
    >
      <section className="adm-panel">
        <Field {...field("title")} hint={slug ? `Alamat halaman: /world/${slug}` : undefined} />
        <Field {...field("subtitle")} />
        <Field {...field("description")} rows={3} />
        <label className="adm-label">
          Kelompok
          <input
            className="adm-input"
            list="adm-groups"
            placeholder="Klik untuk memilih"
            value={form.groupName}
            onChange={(event) => setForm((f) => ({ ...f, groupName: event.target.value }))}
          />
          <datalist id="adm-groups">
            {groups.map((group) => (
              <option key={group} value={group} />
            ))}
          </datalist>
          <span className="adm-hint">Tombol saring di halaman depan. Pilih yang ada, atau ketik nama baru.</span>
          {state.errors?.groupName && <span className="adm-error">{state.errors.groupName}</span>}
        </label>
        <label className="adm-label">
          {NAMES.accentColor}
          <input
            type="color"
            className="adm-input adm-picker"
            value={form.accentColor}
            onChange={(event) => setForm((f) => ({ ...f, accentColor: event.target.value }))}
          />
        </label>
      </section>
      <div className="adm-bar">
        <SaveStatus state={state} names={NAMES} />
        <div className="adm-bar-row">
          <button className={primary} disabled={pending || created}>
            {pending ? "Menyimpan…" : "Buat kategori"}
          </button>
        </div>
      </div>
    </form>
  );
}
