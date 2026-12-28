"use client";

// Draws the list from its props, so a move or delete shows as soon as the page
// is revalidated.
import Link from "next/link";
import { useState, useTransition } from "react";
import { deleteSpecimen, moveSpecimen } from "../lib/actions";
import type { ActionState } from "../lib/guard";
import { button } from "./fields";

export default function SpecimenList({ specimens }: { specimens: Array<{ id: number; name: string; slug: string }> }) {
  const [state, setState] = useState<ActionState>({});
  const [confirming, setConfirming] = useState<number | null>(null);
  const [pending, start] = useTransition();

  const run = (action: () => Promise<ActionState>) =>
    start(async () => {
      try {
        setState(await action());
      } catch {
        setState({ message: "Gagal menghubungi server. Coba lagi." });
      }
      setConfirming(null);
    });

  return (
    <>
      {state.message && (
        <p role="status" className="my-2 font-bold">
          {state.message}
        </p>
      )}
      {!specimens.length && <p>Belum ada specimen.</p>}
      <ul className="divide-y divide-stone-300">
        {specimens.map((specimen, index) => (
          <li key={specimen.id} className="flex flex-wrap items-center gap-2 py-2">
            <Link href={`/admin/specimens/${specimen.id}`} className="mr-auto underline">
              {specimen.name} <span className="text-stone-500">({specimen.slug})</span>
            </Link>
            {confirming === specimen.id ? (
              <>
                <span>Hapus permanen “{specimen.name}”?</span>
                <button
                  type="button"
                  className={`${button} !border-red-700 !text-red-700`}
                  disabled={pending}
                  onClick={() => run(() => deleteSpecimen(specimen.id))}
                >
                  Ya, hapus
                </button>
                <button type="button" className={button} onClick={() => setConfirming(null)}>
                  Batal
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className={button}
                  aria-label={`Naikkan ${specimen.name}`}
                  disabled={pending || index === 0}
                  onClick={() => run(() => moveSpecimen(specimen.id, -1))}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className={button}
                  aria-label={`Turunkan ${specimen.name}`}
                  disabled={pending || index === specimens.length - 1}
                  onClick={() => run(() => moveSpecimen(specimen.id, 1))}
                >
                  ↓
                </button>
                <button
                  type="button"
                  className={button}
                  aria-label={`Hapus ${specimen.name}`}
                  disabled={pending}
                  onClick={() => setConfirming(specimen.id)}
                >
                  Hapus
                </button>
              </>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
