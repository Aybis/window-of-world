"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { feature } from "topojson-client";

const W = 1024;
const H = 512;
const DEG = Math.PI / 180;

// Reuse fetched & parsed TopoJSON across /atlas, /atlas/[region], and /atlas/country/[code] navigations.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let cachedTopologyPromise: Promise<any> | null = null;
function loadTopology() {
  if (!cachedTopologyPromise) {
    cachedTopologyPromise = fetch("/atlas/countries-110m.json").then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json();
    });
  }
  return cachedTopologyPromise;
}

const REGION_FILL: Record<string, string> = {
  asia: "#f2c6b4",
  africa: "#f4dca6",
  europe: "#cfc8fa",
  "north-america": "#f2c3e6",
  "south-america": "#b4e3c3",
  oceania: "#a9e2e4",
  antarctica: "#ffffff",
};

export type GlobeCountry = { code: string; numeric: string; name: string; regionSlug: string };

type Shape = { code: string; path: Path2D; polygons: number[][][][]; region: string };

/** Keeps a ring continuous when it crosses the antimeridian. */
function unwrap(ring: number[][]) {
  let offset = 0;
  return ring.map(([lon, lat], i) => {
    if (i) {
      const jump = lon - ring[i - 1][0];
      if (jump > 180) offset -= 360;
      else if (jump < -180) offset += 360;
    }
    return [lon + offset, lat];
  });
}

function toPath(polygons: number[][][][]) {
  const path = new Path2D();
  for (const polygon of polygons) {
    for (const ring of polygon) {
      const points = unwrap(ring);
      for (const shift of [-360, 0, 360]) {
        points.forEach(([lon, lat], i) => {
          const x = ((lon + shift + 180) / 360) * W;
          const y = ((90 - lat) / 180) * H;
          if (i) path.lineTo(x, y);
          else path.moveTo(x, y);
        });
        path.closePath();
      }
    }
  }
  return path;
}

/** Even-odd ray cast in lon/lat space. */
function contains(polygons: number[][][][], lon: number, lat: number) {
  return polygons.some((polygon) => {
    let inside = false;
    for (const ring of polygon) {
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [xi, yi] = ring[i];
        const [xj, yj] = ring[j];
        if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
      }
    }
    return inside;
  });
}

export function Globe({
  countries,
  selected,
  focus,
  highlightRegion,
  onSelect,
  label,
  errorText,
  zoomInLabel,
  zoomOutLabel,
}: {
  countries: GlobeCountry[];
  selected?: string | null;
  focus?: { lat: number; lon: number } | null;
  highlightRegion?: string;
  onSelect?: (code: string) => void;
  label: string;
  errorText: string;
  zoomInLabel: string;
  zoomOutLabel: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLSpanElement>(null);
  const apiRef = useRef<{
    paint: () => void;
    paintBase: () => void;
    turn: (lat: number, lon: number) => void;
    zoom: (step: number) => void;
  } | null>(null);
  const [failed, setFailed] = useState(false);

  // The scene is built once; these let its event handlers read current props.
  const live = useRef({ selected, onSelect, focus, highlightRegion, countries });
  useEffect(() => {
    live.current = { selected, onSelect, focus, highlightRegion, countries };
  });

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    } catch {
      queueMicrotask(() => setFailed(true));
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    host.prepend(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20);
    camera.position.z = 4.2;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const base = document.createElement("canvas");
    base.width = W;
    base.height = H;
    const ctx = canvas.getContext("2d")!;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;

    const tilt = new THREE.Group();
    const spin = new THREE.Group();
    const geometry = new THREE.SphereGeometry(1, 64, 48);
    const material = new THREE.MeshLambertMaterial({ map: texture });
    const sphere = new THREE.Mesh(geometry, material);
    spin.add(sphere);
    tilt.add(spin);
    scene.add(tilt, new THREE.AmbientLight(0xffffff, 2.6));
    const sun = new THREE.DirectionalLight(0xffffff, 0.9);
    sun.position.set(-2, 2, 3);
    scene.add(sun);

    let shapes: Shape[] = [];
    let hovered: string | null = null;
    let autoRotate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let target: { x: number; y: number } | null = null;
    let disposed = false;
    let raf = 0;
    let inView = true;
    let dirty = true;
    let last = performance.now();
    let drag: { x: number; y: number; moved: number } | null = null;

    const requestFrame = () => {
      dirty = true;
      if (!raf && !disposed && inView && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };

    const paint = () => {
      ctx.drawImage(base, 0, 0);
      for (const shape of shapes) {
        const isSelected = shape.code === live.current.selected;
        if (!isSelected && shape.code !== hovered) continue;
        ctx.fillStyle = isSelected ? "#2c7964" : "rgba(31,32,37,0.22)";
        ctx.fill(shape.path, "evenodd");
        ctx.strokeStyle = "#1f2025";
        ctx.lineWidth = 1.5;
        ctx.stroke(shape.path);
      }
      texture.needsUpdate = true;
      requestFrame();
    };

    const paintBase = () => {
      const g = base.getContext("2d")!;
      g.fillStyle = "#d2e5ff";
      g.fillRect(0, 0, W, H);
      g.strokeStyle = "rgba(255,255,255,0.65)";
      g.lineWidth = 1.5;
      for (let x = 0; x <= W; x += W / 12) g.strokeRect(x, 0, 0, H);
      for (let y = 0; y <= H; y += H / 6) g.strokeRect(0, y, W, 0);
      for (const shape of shapes) {
        const dim = live.current.highlightRegion && shape.region !== live.current.highlightRegion;
        g.fillStyle = dim ? "#f4f5f8" : (REGION_FILL[shape.region] ?? "#e6e6ea");
        g.fill(shape.path, "evenodd");
        g.strokeStyle = "rgba(31,32,37,0.35)";
        g.lineWidth = 1;
        g.stroke(shape.path);
      }
    };
    paintBase();
    paint();

    const turn = (lat: number, lon: number) => {
      autoRotate = false;
      const wanted = Math.PI / 2 - (lon + 180) * DEG;
      const delta = Math.atan2(Math.sin(wanted - spin.rotation.y), Math.cos(wanted - spin.rotation.y));
      target = { x: THREE.MathUtils.clamp(lat * DEG, -1.3, 1.3), y: spin.rotation.y + delta };
      requestFrame();
    };
    const zoom = (step: number) => {
      camera.position.z = THREE.MathUtils.clamp(camera.position.z - step, 2.3, 4.6);
      requestFrame();
    };
    apiRef.current = { paint, paintBase, turn, zoom };
    const initial = live.current.focus;
    if (initial) {
      turn(initial.lat, initial.lon);
      spin.rotation.y = target!.y;
      tilt.rotation.x = target!.x;
      target = null;
    }

    loadTopology()
      .then((topology) => {
        if (disposed) return;
        const byNumeric = new Map(live.current.countries.map((c) => [c.numeric, c]));
        const byName = new Map(live.current.countries.map((c) => [c.name, c]));
        shapes = feature(topology, topology.objects.countries).features.map((f) => {
          const match = (f.id ? byNumeric.get(f.id) : undefined) ?? byName.get(f.properties.name);
          const polygons = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
          return { code: match?.code ?? "", region: match?.regionSlug ?? "", polygons, path: toPath(polygons) };
        });
        paintBase();
        paint();
      })
      .catch(() => {
        cachedTopologyPromise = null;
        setFailed(true);
      });

    const raycaster = new THREE.Raycaster();
    const pick = (event: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      raycaster.setFromCamera(
        new THREE.Vector2(
          ((event.clientX - rect.left) / rect.width) * 2 - 1,
          -((event.clientY - rect.top) / rect.height) * 2 + 1,
        ),
        camera,
      );
      const uv = raycaster.intersectObject(sphere)[0]?.uv;
      if (!uv) return null;
      return shapes.find((s) => s.code && contains(s.polygons, uv.x * 360 - 180, uv.y * 180 - 90))?.code ?? null;
    };

    const el = renderer.domElement;
    const down = (e: PointerEvent) => {
      el.setPointerCapture(e.pointerId);
      drag = { x: e.clientX, y: e.clientY, moved: 0 };
      autoRotate = false;
      target = null;
    };
    const move = (e: PointerEvent) => {
      if (drag) {
        const dx = e.clientX - drag.x;
        const dy = e.clientY - drag.y;
        const rate = ((camera.position.z - 1) * 1.1) / Math.max(240, el.clientWidth);
        spin.rotation.y += dx * rate;
        tilt.rotation.x = THREE.MathUtils.clamp(tilt.rotation.x + dy * rate, -1.3, 1.3);
        drag = { x: e.clientX, y: e.clientY, moved: drag.moved + Math.abs(dx) + Math.abs(dy) };
        requestFrame();
        return;
      }
      if (e.pointerType !== "mouse") return;
      const code = pick(e);
      if (code !== hovered) {
        hovered = code;
        el.style.cursor = code ? "pointer" : "grab";
        paint();
      }
      const tip = tipRef.current;
      if (tip) {
        const rect = host.getBoundingClientRect();
        tip.textContent = live.current.countries.find((c) => c.code === code)?.name ?? "";
        tip.style.opacity = code ? "1" : "0";
        tip.style.transform = `translate(${e.clientX - rect.left + 12}px, ${e.clientY - rect.top + 12}px)`;
      }
    };
    const up = (e: PointerEvent) => {
      if (drag && drag.moved < 6) {
        const code = pick(e);
        if (code) live.current.onSelect?.(code);
      }
      drag = null;
    };
    const leave = () => {
      hovered = null;
      if (tipRef.current) tipRef.current.style.opacity = "0";
      paint();
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("pointerleave", leave);

    const resize = () => {
      const { clientWidth: width, clientHeight: height } = host;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      // Keep the whole sphere in view on narrow screens.
      camera.fov = width < height ? (2 * Math.atan(Math.tan(15 * DEG) * (height / width))) / DEG : 30;
      camera.updateProjectionMatrix();
      requestFrame();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);

    const visibilityObs = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        if (inView) requestFrame();
      },
      { threshold: 0.01 },
    );
    visibilityObs.observe(host);

    const onVisibility = () => {
      if (!document.hidden) requestFrame();
    };
    document.addEventListener("visibilitychange", onVisibility);

    function loop(now: number) {
      raf = 0;
      if (disposed || !inView || document.hidden) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      let keepGoing = false;
      if (target) {
        const k = 1 - Math.exp(-6 * dt);
        spin.rotation.y += (target.y - spin.rotation.y) * k;
        tilt.rotation.x += (target.x - tilt.rotation.x) * k;
        if (Math.abs(target.y - spin.rotation.y) < 0.001 && Math.abs(target.x - tilt.rotation.x) < 0.001) {
          spin.rotation.y = target.y;
          tilt.rotation.x = target.x;
          target = null;
        } else {
          keepGoing = true;
        }
      } else if (autoRotate) {
        spin.rotation.y += 0.07 * dt;
        keepGoing = true;
      }
      if (dirty || keepGoing || drag) {
        renderer.render(scene, camera);
        dirty = false;
      }
      if (keepGoing) {
        raf = requestAnimationFrame(loop);
      }
    }
    resize();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      visibilityObs.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      geometry.dispose();
      material.dispose();
      texture.dispose();
      renderer.dispose();
      el.remove();
      apiRef.current = null;
    };
  }, []);

  useEffect(() => {
    apiRef.current?.paint();
  }, [selected]);

  useEffect(() => {
    apiRef.current?.paintBase();
    apiRef.current?.paint();
  }, [highlightRegion]);

  useEffect(() => {
    if (focus) apiRef.current?.turn(focus.lat, focus.lon);
  }, [focus?.lat, focus?.lon]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="bv-globe" ref={hostRef} role="img" aria-label={label}>
      {failed ? (
        <p className="bv-globe-error">{errorText}</p>
      ) : (
        <div className="bv-globe-zoom">
          <button type="button" aria-label={zoomInLabel} onClick={() => apiRef.current?.zoom(0.5)}>+</button>
          <button type="button" aria-label={zoomOutLabel} onClick={() => apiRef.current?.zoom(-0.5)}>−</button>
        </div>
      )}
      <span ref={tipRef} className="bv-globe-tip" aria-hidden />
    </div>
  );
}
