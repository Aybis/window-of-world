"use client";

import { RotateCcw, RotateCw } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Stage } from "./three/stage";
import type { ModelRef, Place } from "./types";
import type { Words } from "./words";

type Subject = { model: ModelRef; place: Place; thumb: string; name: string };
type Controls = {
  show: (s: Subject) => void;
  pin: (i: number | null) => void;
  cheer: () => void;
};
const StageContext = createContext<Controls>({ show: () => {}, pin: () => {}, cheer: () => {} });
export const useStage = () => useContext(StageContext);

/** The living window beside every page. It stays open while pages turn. */
export function StageFrame({ words, tools, children }: { words: Words; tools: React.ReactNode; children: React.ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  const wanted = useRef<Subject | null>(null);
  const [subject, setSubject] = useState<Subject | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "flat">("loading");

  const draw = useCallback(async () => {
    const s = wanted.current;
    if (!s || !stage.current) return;
    const slow = setTimeout(() => wanted.current === s && setState("loading"), 350);
    try {
      await stage.current.show(s.model, s.place);
      if (wanted.current === s) setState("ready");
    } catch (error) {
      console.error(error);
      if (wanted.current === s) setState("flat");
    } finally {
      clearTimeout(slow);
    }
  }, []);

  useEffect(() => {
    let alive = true;
    void (async () => {
      const [{ hasWebGL }, { createStage }] = await Promise.all([import("./three/kit"), import("./three/stage")]);
      if (!alive) return;
      if (!hasWebGL()) return setState("flat");
      stage.current = createStage(canvas.current!);
      await draw();
    })().catch((error) => {
      console.error(error);
      if (alive) setState("flat");
    });
    return () => {
      alive = false;
      stage.current?.dispose();
      stage.current = null;
    };
  }, [draw]);

  const controls = useMemo<Controls>(
    () => ({
      show: (s) => {
        wanted.current = s;
        setSubject(s);
        void draw();
      },
      pin: (i) => stage.current?.pin(i),
      cheer: () => stage.current?.cheer(),
    }),
    [draw],
  );

  return (
    <StageContext.Provider value={controls}>
      <div className="spread" data-state={state}>
        <section className="window" aria-label={subject?.name}>
          <canvas ref={canvas} aria-hidden />
          {subject && state !== "ready" && (
            // eslint-disable-next-line @next/next/no-img-element -- stands in for the model until it wakes up
            <img className="window-still" src={subject.thumb} alt={subject.name} />
          )}
          <p className="window-note" role="status">
            {state === "loading" ? words.loading : state === "flat" ? words.noWebgl : ""}
          </p>
          <div className="window-tools">
            {tools}
            {state === "ready" && (
              <span className="turners">
                <button type="button" className="round-tool" onClick={() => stage.current?.turn(-0.8)} aria-label={`${words.turn} ←`}><RotateCcw size={22} aria-hidden /></button>
                <button type="button" className="round-tool" onClick={() => stage.current?.turn(0.8)} aria-label={`${words.turn} →`}><RotateCw size={22} aria-hidden /></button>
              </span>
            )}
          </div>
        </section>
        <main className="sheet">{children}</main>
      </div>
    </StageContext.Provider>
  );
}

/** Puts a chapter's cover subject in the window. */
export function ShowInWindow(s: Subject) {
  const { show } = useStage();
  const key = s.thumb;
  const latest = useRef(s);
  useEffect(() => show(latest.current), [show, key]);
  return null;
}
