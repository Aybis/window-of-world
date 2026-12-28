"use client";

import { useState } from "react";
import type { RealmRow, Translation } from "../../../db/schema";
import { saveRealm } from "../lib/actions";
import { realmPayload, realmToForm, shownHint, type RealmFormState } from "../lib/form";
import type { ShownRealm } from "../lib/shown";
import { Field, LangTabs, SaveStatus, primary, useSave, type Lang } from "./fields";

const NAMES = {
  slug: "Slug",
  title: "Judul",
  subtitle: "Subjudul",
  description: "Deskripsi",
  groupName: "Grup",
  iconName: "Ikon",
  accentColor: "Warna aksen",
  bgTint: "Warna latar",
  routePath: "Alamat halaman",
  renderMode: "Mode tampilan",
  sortOrder: "Urutan",
  translations: "Terjemahan",
};

export default function RealmForm({ realm, shown }: { realm: RealmRow; shown: ShownRealm }) {
  const [form, setForm] = useState(() => realmToForm(realm));
  const [lang, setLang] = useState<Lang>("en");
  const { state, pending, submit } = useSave(saveRealm);

  const field = (key: Exclude<keyof RealmFormState, "id" | "tr">) => ({
    label: NAMES[key],
    value: form[key],
    error: state.errors?.[key],
    onChange: (value: string) => setForm((f) => ({ ...f, [key]: value })),
  });
  const indonesian = (key: "title" | "subtitle" | "description") => ({
    label: `${NAMES[key]} (Indonesia)`,
    value: form.tr[key] ?? "",
    hint: shownHint(form.tr[key], shown[key]),
    onChange: (value: string) => setForm((f) => ({ ...f, tr: { ...f.tr, [key]: value } as Translation })),
  });

  return (
    <form
      className="space-y-4"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        submit(realmPayload(form));
      }}
    >
      <LangTabs lang={lang} onChange={setLang} />
      {lang === "en" ? (
        <>
          <Field {...field("title")} />
          <Field {...field("subtitle")} />
          <Field {...field("description")} rows={3} />
        </>
      ) : (
        <>
          <Field {...indonesian("title")} />
          <Field {...indonesian("subtitle")} />
          <Field {...indonesian("description")} rows={3} />
        </>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field {...field("slug")} readOnly hint="Tidak bisa diubah: dipakai oleh alamat halaman dan specimen." />
        <Field {...field("groupName")} />
        <Field {...field("iconName")} />
        <Field {...field("routePath")} />
        <Field {...field("accentColor")} />
        <Field {...field("bgTint")} />
        <Field {...field("renderMode")} options={["glb", "procedural"]} />
        <Field {...field("sortOrder")} type="number" />
      </div>
      <SaveStatus state={state} names={NAMES} />
      <button className={primary} disabled={pending}>
        {pending ? "Menyimpan…" : "Simpan realm"}
      </button>
    </form>
  );
}
