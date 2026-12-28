"use client";

// Draws the list from its props, so a move or delete shows as soon as the page
// is revalidated.
import Link from "next/link";
import { useState, useTransition } from "react";
import { deleteSpecimen, moveSpecimen } from "../lib/actions";
import type { ActionState } from "../lib/guard";
import { button } from "./fields";

export default function SpecimenList({ specimens }: { specimens: Array<{ id: number; name: string; slug: string; imageUrl?: string }> }) {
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
        <p role="status" className="adm-ok">
          {state.message}
        </p>
      )}
      {!specimens.length && <p>Belum ada specimen.</p>}
      <ul className="adm-rows">
        {specimens.map((specimen, index) => (
          <li key={specimen.id}>
            <Link href={`/admin/specimens/${specimen.id}`} >
              {specimen.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- any https URL, admin only
                <img src={specimen.imageUrl} alt="" className="adm-thumb" loading="lazy" />
              ) : (
                <span className="adm-thumb" />
              )}
              <span>
                <strong>{specimen.name}</strong>
                <small>{specimen.slug}</small>
              </span>
            </Link>
            {confirming === specimen.id ? (
              <>
                <span>Hapus permanen “{specimen.name}”?</span>
                <button
                  type="button"
                  className={`${button} is-danger`}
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
