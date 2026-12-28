"use client";

// The inputs and the save plumbing shared by the two forms.
import { startTransition, useActionState } from "react";
import type { ActionState } from "../lib/guard";

export const input = "mt-1 w-full rounded-md border border-stone-400 bg-white px-3 py-2";
export const button = "rounded-md border border-stone-400 bg-white px-3 py-1.5 disabled:opacity-40";
export const primary = "rounded-md bg-stone-800 px-4 py-2 !text-white disabled:opacity-60";

export function Field({
  label,
  value,
  onChange,
  error,
  hint,
  rows,
  options,
  type = "text",
  readOnly,
}: {
  label: string;
  value: string;
  onChange?: (value: string) => void;
  error?: string;
  hint?: string;
  /** Makes it a textarea. */
  rows?: number;
  /** Makes it a select. */
  options?: string[];
  type?: string;
  readOnly?: boolean;
}) {
  const props = {
    className: `${input} ${readOnly ? "!bg-stone-200" : ""}`,
    value,
    readOnly,
    "aria-invalid": error ? true : undefined,
    onChange: (event: { target: { value: string } }) => onChange?.(event.target.value),
  };
  return (
    <label className="block">
      {label}
      {options ? (
        <select {...props}>
          {/* Keeps a value from the database that is not in the list. */}
          {[...new Set([...options, value])].map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      ) : rows ? (
        <textarea {...props} rows={rows} />
      ) : (
        <input {...props} type={type} />
      )}
      {hint && <span className="mt-1 block text-sm text-stone-600">{hint}</span>}
      {error && <span className="mt-1 block text-sm text-red-700">{error}</span>}
    </label>
  );
}

export type Lang = "en" | "id";

export function LangTabs({ lang, onChange }: { lang: Lang; onChange: (lang: Lang) => void }) {
  return (
    <div className="flex gap-2" role="group" aria-label="Bahasa">
      {(["en", "id"] as const).map((code) => (
        <button
          key={code}
          type="button"
          className={`${button} ${lang === code ? "!bg-stone-800 !text-white" : ""}`}
          aria-pressed={lang === code}
          onClick={() => onChange(code)}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

/**
 * Sends a payload to a save action. It is not a form action, so React never
 * resets the inputs, and a lost connection is a message rather than a crash.
 */
export function useSave(save: (prev: ActionState, data: FormData) => Promise<ActionState>) {
  const [state, run, pending] = useActionState(async (prev: ActionState, data: FormData): Promise<ActionState> => {
    try {
      return await save(prev, data);
    } catch {
      return { message: "Gagal menghubungi server. Isian tetap ada; coba simpan lagi." };
    }
  }, {});

  const submit = (payload: unknown) => {
    const data = new FormData();
    data.set("payload", JSON.stringify(payload));
    startTransition(() => run(data));
  };
  return { state, pending, submit };
}

/** The result of a save, with every field error: some may be on the hidden tab. */
export function SaveStatus({ state, names }: { state: ActionState; names: Record<string, string> }) {
  if (!state.message) return null;
  const ok = state.message === "Tersimpan";
  return (
    <div role={ok ? "status" : "alert"} className={ok ? "text-green-800" : "text-red-700"}>
      <p className="font-bold">{state.message}</p>
      {state.errors && (
        <ul className="list-disc pl-5">
          {Object.entries(state.errors).map(([key, message]) => (
            <li key={key}>
              {names[key] ?? key}: {message}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
