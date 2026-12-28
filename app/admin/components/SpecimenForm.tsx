"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { isAnimal } from "../../lib/three/animalModels";
import { saveSpecimen } from "../lib/actions";
import {
  countTraitMarkers,
  factsProblem,
  shownHint,
  specimenPayload,
  type FactRow,
  type HotspotRow,
  type SpecimenFormState,
} from "../lib/form";
import type { ShownSpecimen } from "../lib/shown";
import FileUpload from "./FileUpload";
import { Field, LangTabs, SaveStatus, button, primary, useSave, type Lang } from "./fields";

const NAMES = {
  realmSlug: "Realm",
  slug: "Slug",
  name: "Nama",
  scientificName: "Nama ilmiah",
  subtitle: "Subjudul",
  systemCategory: "Kategori",
  subGroup: "Sub-grup",
  description: "Deskripsi",
  deepNote: "Catatan mendalam",
  funFact: "Fakta seru",
  accentColor: "Warna aksen",
  archetype: "Arketipe",
  sortOrder: "Urutan",
  modelConfig: "Pengaturan model",
  imageUrl: "Gambar",
  modelUrl: "Model .glb",
  facts: "Fakta",
  hotspots: "Hotspot",
  traits: "Ciri",
  translations: "Terjemahan",
};

/** `count` is null when there is no model to place hotspots on. */
type Markers = { slug: string; count: number | null };

/** The viewer takes an animal's marker positions from its model, so it cannot show more. */
function useTraitMarkers(slug: string, wanted: boolean): Markers | null {
  const [found, setFound] = useState<Markers | null>(null);
  useEffect(() => {
    if (!wanted) return;
    const abort = new AbortController();
    fetch(`/models/animals/${slug}.glb?v=3`, { signal: abort.signal })
      .then(async (response) => (response.ok ? countTraitMarkers(await response.arrayBuffer()) : null))
      .then((count) => setFound({ slug, count }))
      .catch(() => {}); // offline: no warning rather than a wrong one
    return () => abort.abort();
  }, [slug, wanted]);
  return wanted && found?.slug === slug ? found : null;
}

export default function SpecimenForm({
  initial,
  shown,
}: {
  initial: SpecimenFormState;
  /** Indonesian text now shown from code; absent for a new specimen. */
  shown?: ShownSpecimen;
}) {
  const [form, setForm] = useState(initial);
  const [lang, setLang] = useState<Lang>("en");
  const [uploads, setUploads] = useState(0);
  const [blocked, setBlocked] = useState("");
  const { state, pending, submit } = useSave(saveSpecimen);
  const router = useRouter();

  const isNew = form.id === undefined;
  const created = isNew && state.message === "Tersimpan";
  // A create does not return the new id, so go back to the list that has it.
  useEffect(() => {
    if (created) router.push(`/admin/realms/${form.realmSlug}`);
  }, [created, router, form.realmSlug]);

  const slug = form.slug.trim();
  const animal = isAnimal({ realmSlug: form.realmSlug, slug });
  const markers = useTraitMarkers(slug, animal && !form.modelConfig.modelUrl && /^[a-z0-9-]+$/.test(slug));
  const limit = markers?.count ?? null;
  const tooMany =
    limit !== null && form.hotspots.length > limit
      ? `Model hewan ini hanya punya ${limit} penanda. Hapus ${form.hotspots.length - limit} hotspot, atau halaman 3D gagal dimuat.`
      : "";

  const set = <K extends keyof SpecimenFormState>(key: K, value: SpecimenFormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));
  const setRow = <K extends "facts" | "hotspots">(key: K, at: number, patch: Partial<FactRow & HotspotRow>) =>
    setForm((f) => ({ ...f, [key]: f[key].map((row, i) => (i === at ? { ...row, ...patch } : row)) }));
  const removeRow = (key: "facts" | "hotspots" | "traits", at: number) =>
    setForm((f) => ({ ...f, [key]: f[key].filter((_, i) => i !== at) }));
  const setModel = (key: "imageUrl" | "modelUrl", url: string) =>
    setForm((f) => ({ ...f, modelConfig: { ...f.modelConfig, [key]: url } }));
  const busy = (on: boolean) => setUploads((n) => n + (on ? 1 : -1));

  // A new specimen has nothing from code, so its English is what would show.
  const hint = (value: string, fromCode: string | undefined, english: string) =>
    shown ? shownHint(value, fromCode) : english && `Inggris: ${english}`;
  // One blank cell makes the public page use the whole list from code.
  const allFacts = form.facts.every((row) => row.idLabel.trim() && row.idValue.trim());
  const factHint = (value: string, fromCode: string | undefined, english: string) =>
    hint(allFacts ? value : "", fromCode, english);

  type TextKey =
    | "name"
    | "scientificName"
    | "subtitle"
    | "systemCategory"
    | "subGroup"
    | "description"
    | "deepNote"
    | "funFact";
  const text = (key: TextKey, rows?: number) =>
    lang === "en" ? (
      <Field
        label={NAMES[key]}
        value={form[key]}
        rows={rows}
        error={state.errors?.[key]}
        onChange={(value) => set(key, value)}
      />
    ) : (
      <Field
        label={`${NAMES[key]} (Indonesia)`}
        value={form.tr[key] ?? ""}
        rows={rows}
        hint={hint(form.tr[key] ?? "", shown?.[key], form[key])}
        onChange={(value) => setForm((f) => ({ ...f, tr: { ...f.tr, [key]: value } }))}
      />
    );
  const shared = (key: "slug" | "accentColor" | "archetype", hint?: string) => (
    <Field label={NAMES[key]} value={form[key]} hint={hint} error={state.errors?.[key]} onChange={(v) => set(key, v)} />
  );
  const newHotspot = (): HotspotRow => {
    let n = 1;
    while (form.hotspots.some((spot) => spot.id === `titik-${n}`)) n++;
    return {
      id: `titik-${n}`,
      label: "",
      latin: "",
      detail: "",
      color: form.accentColor,
      x: "0",
      y: "0",
      z: "0",
      idLabel: "",
      idDetail: "",
    };
  };

  return (
    <form
      className="adm-stack" style={{ paddingBottom: 0 }}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const problem = tooMany || factsProblem(form) || "";
        setBlocked(problem);
        if (!problem) submit(specimenPayload(form));
      }}
    >
      <section className="adm-panel">
      <h2>Dasar</h2>
      {shared("slug", "Huruf kecil, angka, tanda hubung. Mengubahnya memutus terjemahan dan model bawaan.")}
      <div className="adm-grid">
        {shared("accentColor")}
        {shared("archetype")}
      </div>
      </section>
      <section className="adm-panel">
      <h2>Gambar dan model 3D</h2>
      <div className="adm-grid">
      <FileUpload
        kind="image"
        label="Gambar"
        value={form.modelConfig.imageUrl ?? ""}
        realm={form.realmSlug}
        slug={slug}
        error={state.errors?.imageUrl}
        onChange={(url) => setModel("imageUrl", url)}
        onBusy={busy}
      />
      <FileUpload
        kind="model"
        label="Model .glb"
        value={form.modelConfig.modelUrl ?? ""}
        realm={form.realmSlug}
        slug={slug}
        error={state.errors?.modelUrl}
        onChange={(url) => setModel("modelUrl", url)}
        onBusy={busy}
      />
      </div>
      {markers && limit === null && (
        <p className="adm-note">Belum ada model 3D bawaan untuk slug hewan ini. Upload file .glb.</p>
      )}
      </section>

      <section className="adm-panel">
      <h2>Teks</h2>
      <div className="adm-grid">
      {text("name")}
      {text("scientificName")}
      {text("subtitle")}
      {text("systemCategory")}
      {text("subGroup")}
      </div>
      {text("description", 4)}
      {text("deepNote", 3)}
      {text("funFact", 2)}
      </section>

      <section className="adm-panel">
        <h2>Fakta</h2>
        <p className="adm-hint">
          Mengubah fakta atau ciri? Isi juga daftar Indonesianya (semua baris fakta; ciri mengikuti label hotspot
          Indonesia). Kalau tidak, halaman Indonesia tetap menampilkan daftar lama.
        </p>
        {lang === "id" && (
          <p className="adm-hint">
            Fakta Indonesia dipakai hanya bila semua baris terisi. Tambah atau hapus baris di tab EN.
          </p>
        )}
        {form.facts.map((row, i) => (
          <div key={i} className="adm-grid">
            {lang === "en" ? (
              <>
                <Field label={`Label ${i + 1}`} value={row.label} onChange={(v) => setRow("facts", i, { label: v })} />
                <Field label={`Nilai ${i + 1}`} value={row.value} onChange={(v) => setRow("facts", i, { value: v })} />
                <button type="button" className={button} onClick={() => removeRow("facts", i)}>
                  Hapus fakta {i + 1}
                </button>
              </>
            ) : (
              <>
                <Field
                  label={`Label ${i + 1} (Indonesia)`}
                  value={row.idLabel}
                  hint={factHint(row.idLabel, shown?.facts[i]?.label, row.label)}
                  onChange={(v) => setRow("facts", i, { idLabel: v })}
                />
                <Field
                  label={`Nilai ${i + 1} (Indonesia)`}
                  value={row.idValue}
                  hint={factHint(row.idValue, shown?.facts[i]?.value, row.value)}
                  onChange={(v) => setRow("facts", i, { idValue: v })}
                />
              </>
            )}
          </div>
        ))}
        {state.errors?.facts && <p className="adm-problem">{state.errors.facts}</p>}
        {lang === "en" && (
          <button
            type="button"
            className={button}
            onClick={() => set("facts", [...form.facts, { label: "", value: "", idLabel: "", idValue: "" }])}
          >
            Tambah fakta
          </button>
        )}
      </section>

      <section className="adm-panel">
        <h2>Hotspot</h2>
        {animal && !form.modelConfig.modelUrl && (
          <p className="adm-hint">
            Untuk hewan, posisi penanda diambil dari model (x, y, z tidak dipakai)
            {limit !== null && `, maksimal ${limit} hotspot`}.
          </p>
        )}
        {form.hotspots.map((spot, i) => (
          <fieldset key={i} className="adm-sub">
            <legend>Hotspot {i + 1}</legend>
            {lang === "en" ? (
              <>
                <div className="adm-grid">
                  <Field label="Kode" value={spot.id} onChange={(v) => setRow("hotspots", i, { id: v })} />
                  <Field label="Warna" value={spot.color} onChange={(v) => setRow("hotspots", i, { color: v })} />
                  <Field label="Label" value={spot.label} onChange={(v) => setRow("hotspots", i, { label: v })} />
                  <Field label="Nama Latin" value={spot.latin} onChange={(v) => setRow("hotspots", i, { latin: v })} />
                </div>
                <Field
                  label="Keterangan"
                  rows={2}
                  value={spot.detail}
                  onChange={(v) => setRow("hotspots", i, { detail: v })}
                />
                <div className="grid grid-cols-3 gap-2">
                  {(["x", "y", "z"] as const).map((axis) => (
                    <Field
                      key={axis}
                      label={axis}
                      value={spot[axis]}
                      onChange={(v) => setRow("hotspots", i, { [axis]: v })}
                    />
                  ))}
                </div>
                <button type="button" className={button} onClick={() => removeRow("hotspots", i)}>
                  Hapus hotspot {i + 1}
                </button>
              </>
            ) : (
              <>
                <Field
                  label="Label (Indonesia)"
                  value={spot.idLabel}
                  hint={hint(spot.idLabel, shown?.hotspots[spot.id]?.label, spot.label)}
                  onChange={(v) => setRow("hotspots", i, { idLabel: v })}
                />
                <Field
                  label="Keterangan (Indonesia)"
                  rows={2}
                  value={spot.idDetail}
                  hint={hint(spot.idDetail, shown?.hotspots[spot.id]?.detail, spot.detail)}
                  onChange={(v) => setRow("hotspots", i, { idDetail: v })}
                />
              </>
            )}
          </fieldset>
        ))}
        {state.errors?.hotspots && <p className="adm-problem">{state.errors.hotspots}</p>}
        {tooMany && (
          <p role="alert" className="adm-problem">
            {tooMany}
          </p>
        )}
        {lang === "en" && (
          <button
            type="button"
            className={button}
            disabled={limit !== null && form.hotspots.length >= limit}
            onClick={() => set("hotspots", [...form.hotspots, newHotspot()])}
          >
            Tambah hotspot
          </button>
        )}
      </section>

      {lang === "en" && (
        <section className="adm-panel">
          <h2>Ciri</h2>
          {form.traits.map((trait, i) => (
            <div key={i} className="adm-grid">
              <Field
                label={`Ciri ${i + 1}`}
                value={trait}
                onChange={(v) => set("traits", form.traits.map((t, at) => (at === i ? v : t)))}
              />
              <button type="button" className={button} onClick={() => removeRow("traits", i)}>
                Hapus ciri {i + 1}
              </button>
            </div>
          ))}
          <button type="button" className={button} onClick={() => set("traits", [...form.traits, ""])}>
            Tambah ciri
          </button>
        </section>
      )}

      <div className="adm-bar">
        {blocked && (
          <p role="alert" className="adm-problem">
            <strong>{blocked}</strong>
          </p>
        )}
        <SaveStatus state={state} names={NAMES} />
        <div className="adm-bar-row">
          <LangTabs lang={lang} onChange={setLang} />
          <button className={primary} disabled={pending || uploads > 0 || created}>
            {pending ? "Menyimpan…" : uploads > 0 ? "Menunggu upload…" : "Simpan specimen"}
          </button>
        </div>
      </div>
    </form>
  );
}
