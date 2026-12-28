"use client";

import { KeyRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { isSoundEnabled, playButtonPopSound, playOpenWindowSound, startCoverMusic, stopCoverMusic, unlockAudioContext } from "@/utils/soundEffects";
import { CHAPTERS, toneStyle } from "./chapters";
import { MagicMap, TopBar } from "./Chrome";
import { SCENE_ITEMS, stillOf } from "./scene-items";
import type { Lang } from "./types";
import type { Words } from "./words";

type Phase = "gate" | "opening" | "world";
export const GATE_KEY = "gate-open";

type Engine = { open: (instant: boolean) => void; zoom: (id: string) => boolean; dispose: () => void };

export function Home({ locale, lang, words, names }: { locale: string; lang: Lang; words: Words; names: Record<string, string> }) {
  const router = useRouter();
  const canvas = useRef<HTMLCanvasElement>(null);
  const links = useRef(new Map<string, HTMLAnchorElement>());
  const engine = useRef<Engine | null>(null);
  const wantsOpen = useRef<false | "walk" | "skip">(false);
  const [phase, setPhase] = useState<Phase>("gate");
  const [flat, setFlat] = useState(false);
  const [leaving, setLeaving] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    const el = canvas.current!;
    // Readers coming back from a page find the gate already open.
    if (sessionStorage.getItem(GATE_KEY) || new URLSearchParams(location.search).has("open")) wantsOpen.current = "skip";

    // Without 3D the painted cover and its links still work.
    const giveUp = () => {
      engine.current?.dispose();
      engine.current = null;
      setFlat(true);
      if (wantsOpen.current) setPhase("world");
    };

    void (async () => {
      const kit = await import("./three/kit");
      if (!alive) return;
      if (wantsOpen.current === "skip") setPhase("world");
      if (!kit.hasWebGL()) return giveUp();
      const [{ createGate }, { createWorld }] = await Promise.all([import("./three/gate"), import("./three/world")]);
      if (!alive) return;

      const look = { x: 0, y: 0 }, goal = { x: 0, y: 0 };
      let open = 0, opening = false, hint = 0, hinted = -1;
      let gate: ReturnType<typeof createGate> | null = null;
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

      const frame = (t: number, dt: number) => {
        look.x += (goal.x - look.x) * Math.min(1, dt * 3);
        look.y += (goal.y - look.y) * Math.min(1, dt * 3);
        const { renderer } = player;
        if (opening && open < 1) {
          open = Math.min(1, open + dt / 3.3);
          if (open === 1) {
            setPhase("world");
            gate?.dispose();
            gate = null;
          }
        }
        renderer.autoClear = false;
        renderer.clear();
        const inside = open >= 1;
        if (open > 0) {
          world.update(still ? 4 : t, dt, inside ? 1 : Math.max(0, open * 1.25 - 0.25), look);
          renderer.render(world.scene, world.camera);
          renderer.clearDepth();
        }
        if (gate) {
          gate.update(t, dt, open, look);
          renderer.render(gate.scene, gate.camera);
        }
        if (!inside) return;
        for (const s of world.spots()) {
          const a = links.current.get(s.id);
          if (!a) continue;
          const r = Math.max(30, Math.min(s.r, 150));
          a.style.transform = `translate(${(s.x - r).toFixed(1)}px,${(s.y - r).toFixed(1)}px)`;
          a.style.width = a.style.height = `${(r * 2).toFixed(0)}px`;
          a.style.zIndex = String(500 - Math.round(s.depth * 4));
          a.dataset.on = s.shown ? "1" : "";
        }
        // One friend at a time gives a small hop, so children see what is tappable.
        if ((hint += dt) > 2.7) {
          hint = 0;
          if (hinted >= 0) links.current.get(SCENE_ITEMS[hinted].id)?.removeAttribute("data-hint");
          hinted = (hinted + 5) % SCENE_ITEMS.length;
          const { id } = SCENE_ITEMS[hinted];
          if (!still) world.hop(id);
          links.current.get(id)?.setAttribute("data-hint", "1");
        }
      };
      const player = new kit.Player(el, frame, (w, h) => {
        gate?.resize(w, h);
        world.resize(w, h);
      });
      const world = createWorld(player.renderer, player.quality, SCENE_ITEMS);
      if (wantsOpen.current !== "skip") gate = createGate(player.quality);
      engine.current = {
        open: (instant) => {
          opening = true;
          if (instant || still) open = 0.999;
          player.shadowsChanged();
        },
        zoom: (id) => world.zoomTo(id),
        dispose: () => {
          player.dispose();
          world.dispose();
          gate?.dispose();
        },
      };
      player.start();
      player.shadowsChanged();
      el.dataset.ready = "1";
      if (wantsOpen.current) engine.current.open(wantsOpen.current === "skip");
      const onMove = (e: PointerEvent) => {
        goal.x = (e.clientX / innerWidth) * 2 - 1;
        goal.y = 1 - (e.clientY / innerHeight) * 2;
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      const dispose = engine.current.dispose;
      engine.current.dispose = () => {
        window.removeEventListener("pointermove", onMove);
        dispose();
      };
      // Build the land's shaders before the doors move, so the walk is smooth.
      world.resize(el.clientWidth, el.clientHeight);
      player.renderer.compile(world.scene, world.camera);
      await world.load(() => player.shadowsChanged());
    })().catch((error) => {
      console.error(error);
      if (alive) giveUp();
    });

    return () => {
      alive = false;
      engine.current?.dispose();
      engine.current = null;
      stopCoverMusic();
    };
  }, []);

  const enter = () => {
    sessionStorage.setItem(GATE_KEY, "1");
    wantsOpen.current = "walk";
    setPhase(flat ? "world" : "opening");
    engine.current?.open(false);
    void unlockAudioContext().then(() => {
      if (!isSoundEnabled()) return;
      playOpenWindowSound();
      startCoverMusic();
    });
  };

  const visit = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, id: string, href: string) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      if (!engine.current?.zoom(id)) return;
      e.preventDefault();
      playButtonPopSound();
      setLeaving(id.split("/")[0]);
      setTimeout(() => router.push(href), 620);
    },
    [router],
  );

  const tone = CHAPTERS.find((c) => c.slug === leaving)?.tone;
  return (
    <main className="home" data-phase={phase} data-flat={flat || undefined}>
      <canvas ref={canvas} className="home-canvas" aria-hidden />
      <TopBar locale={locale} lang={lang} words={words} path={`/${locale}`} music />

      <section className="gate-copy" inert={phase !== "gate"}>
        <h1>{words.brand}</h1>
        <p>{words.invite}</p>
        <button type="button" className="gate-button" onClick={enter}>
          <KeyRound size={26} aria-hidden />
          {words.open}
        </button>
      </section>

      <nav className="world-links" aria-label={words.tapHint} inert={phase !== "world"}>
        {SCENE_ITEMS.map((item) => {
          const chapter = CHAPTERS.find((c) => c.slug === item.id.split("/")[0])!;
          const href = chapter.href ? `/${locale}${chapter.href}` : `/${locale}/world/${item.id}`;
          return (
            <Link
              key={item.id}
              href={href}
              prefetch={false}
              className="world-link"
              style={toneStyle(chapter.tone)}
              ref={(el) => void (el ? links.current.set(item.id, el) : links.current.delete(item.id))}
              onPointerEnter={() => router.prefetch(href)}
              onClick={(e) => visit(e, item.id, href)}
            >
              {flat && <img src={stillOf(item)} alt="" width={110} height={110} />}
              <span>{names[item.id] ?? chapter.title[lang]}</span>
            </Link>
          );
        })}
      </nav>

      <div className="world-dock" inert={phase !== "world"}>
        <p>{words.tapHint}</p>
        <MagicMap locale={locale} lang={lang} words={words} />
      </div>
      <div className="wipe" data-on={leaving ? "1" : undefined} style={tone && toneStyle(tone)} aria-hidden />
    </main>
  );
}
