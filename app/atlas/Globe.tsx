"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { feature } from "topojson-client";

const DEG = Math.PI / 180;

export type ZoomTier = "continent" | "country" | "capital";

export const ZOOM_MIN = 1.45;
export const ZOOM_MAX = 4.5;
export const ZOOM_PRESET: Record<ZoomTier, number> = {
  continent: 4.1,
  country: 2.55,
  capital: 1.68,
};

function tierFromZ(z: number): ZoomTier {
  if (z <= 2.05) return "capital";
  if (z <= 3.1) return "country";
  return "continent";
}

// Reuse fetched & parsed HD 50m TopoJSON across /atlas, /atlas/[region], and /atlas/country/[code] navigations.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let cachedTopologyPromise: Promise<any> | null = null;
function loadTopology() {
  if (!cachedTopologyPromise) {
    cachedTopologyPromise = fetch("/atlas/countries-50m.json").then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json();
    });
  }
  return cachedTopologyPromise;
}

const REGION_FILL_RGB: Record<string, [number, number, number]> = {
  asia: [242, 198, 178],
  africa: [244, 220, 166],
  europe: [207, 200, 250],
  "north-america": [242, 195, 230],
  "south-america": [180, 227, 195],
  oceania: [169, 226, 228],
  antarctica: [248, 251, 255],
};

const CONTINENT_MARKERS: Array<{
  slug: string;
  lat: number;
  lon: number;
  en: string;
  id: string;
}> = [
  { slug: "asia", lat: 36, lon: 92, en: "Asia", id: "Asia" },
  { slug: "africa", lat: 4, lon: 21, en: "Africa", id: "Afrika" },
  { slug: "europe", lat: 52, lon: 14, en: "Europe", id: "Eropa" },
  { slug: "north-america", lat: 46, lon: -102, en: "North America", id: "Amerika Utara" },
  { slug: "south-america", lat: -15, lon: -60, en: "South America", id: "Amerika Selatan" },
  { slug: "oceania", lat: -24, lon: 135, en: "Oceania", id: "Oseania" },
  { slug: "antarctica", lat: -76, lon: 20, en: "Antarctica", id: "Antarktika" },
];

const OCEAN_MARKERS: Array<{
  slug: string;
  lat: number;
  lon: number;
  en: string;
  id: string;
}> = [
  { slug: "pacific", lat: 4, lon: -152, en: "Pacific Ocean", id: "Samudra Pasifik" },
  { slug: "atlantic", lat: 14, lon: -34, en: "Atlantic Ocean", id: "Samudra Atlantik" },
  { slug: "indian", lat: -20, lon: 78, en: "Indian Ocean", id: "Samudra Hindia" },
  { slug: "southern", lat: -62, lon: 90, en: "Southern Ocean", id: "Samudra Selatan" },
  { slug: "arctic", lat: 78, lon: 10, en: "Arctic Ocean", id: "Samudra Arktik" },
];

/** Small deterministic per-country tone shift (±5%) so adjacent countries read clearly when zoomed in. */
function countryFillColor(region: string, code: string, dimmed: boolean): string {
  if (dimmed) return "#eef2f6";
  const base = REGION_FILL_RGB[region] ?? [230, 234, 240];
  if (!code) return `rgb(${base[0]},${base[1]},${base[2]})`;
  let hash = 0;
  for (let i = 0; i < code.length; i++) hash = (hash * 31 + code.charCodeAt(i)) | 0;
  const shift = ((Math.abs(hash) % 11) - 5) * 3.2; // roughly -16..+16
  const r = Math.max(0, Math.min(255, Math.round(base[0] + shift)));
  const g = Math.max(0, Math.min(255, Math.round(base[1] + shift * 0.85)));
  const b = Math.max(0, Math.min(255, Math.round(base[2] + shift * 0.7)));
  return `rgb(${r},${g},${b})`;
}

export type GlobeCountry = {
  code: string;
  numeric: string;
  name: string;
  regionSlug: string;
  lat?: number;
  lon?: number;
  capital?: string;
  capitalLat?: number;
  capitalLon?: number;
  areaKm2?: number;
  flag?: string;
};

type BBox = { minLon: number; maxLon: number; minLat: number; maxLat: number };
type Shape = {
  code: string;
  region: string;
  polygons: number[][][][];
  bboxes: BBox[];
  path: Path2D;
};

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

function buildPathAndBBoxes(polygons: number[][][][], w: number, h: number): { path: Path2D; bboxes: BBox[] } {
  const path = new Path2D();
  const bboxes: BBox[] = [];
  for (const polygon of polygons) {
    let minLon = Infinity;
    let maxLon = -Infinity;
    let minLat = Infinity;
    let maxLat = -Infinity;
    for (const ring of polygon) {
      const points = unwrap(ring);
      for (const [lon, lat] of ring) {
        if (lon < minLon) minLon = lon;
        if (lon > maxLon) maxLon = lon;
        if (lat < minLat) minLat = lat;
        if (lat > maxLat) maxLat = lat;
      }
      for (const shift of [-360, 0, 360]) {
        // Skip off-canvas duplicate shifts to keep 4K Path2D compact and fast
        const rawMinX = ((minLon + shift + 180) / 360) * w;
        const rawMaxX = ((maxLon + shift + 180) / 360) * w;
        if (rawMaxX < -w * 0.1 || rawMinX > w * 1.1) continue;
        points.forEach(([lon, lat], i) => {
          const x = ((lon + shift + 180) / 360) * w;
          const y = ((90 - lat) / 180) * h;
          if (i) path.lineTo(x, y);
          else path.moveTo(x, y);
        });
        path.closePath();
      }
    }
    if (Number.isFinite(minLon)) {
      bboxes.push({ minLon, maxLon, minLat, maxLat });
    }
  }
  return { path, bboxes };
}

/** Fast bounding-box check then even-odd ray cast in lon/lat space. */
function contains(shape: Shape, lon: number, lat: number): boolean {
  let hitBBox = false;
  for (const b of shape.bboxes) {
    // Handle wide antimeridian-crossing bboxes safely
    const lonOk = b.maxLon - b.minLon > 180 ? true : lon >= b.minLon && lon <= b.maxLon;
    if (lonOk && lat >= b.minLat && lat <= b.maxLat) {
      hitBBox = true;
      break;
    }
  }
  if (!hitBBox) return false;
  return shape.polygons.some((polygon) => {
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

function latLonToLocal(lat: number, lon: number, radius = 1.004, out = new THREE.Vector3()): THREE.Vector3 {
  const phi = (lon + 180) * DEG;
  const theta = (90 - lat) * DEG;
  const sinTheta = Math.sin(theta);
  return out.set(
    -radius * Math.cos(phi) * sinTheta,
    radius * Math.cos(theta),
    radius * Math.sin(phi) * sinTheta,
  );
}

type Rect = { x1: number; y1: number; x2: number; y2: number };
function overlaps(a: Rect, b: Rect): boolean {
  return !(a.x2 < b.x1 || a.x1 > b.x2 || a.y2 < b.y1 || a.y1 > b.y2);
}

export function Globe({
  countries,
  selected,
  focus,
  highlightRegion,
  zoomTarget,
  lang = "en",
  onSelect,
  onSelectRegion,
  onZoomLevelChange,
  label,
  errorText,
  zoomInLabel,
  zoomOutLabel,
}: {
  countries: GlobeCountry[];
  selected?: string | null;
  focus?: { lat: number; lon: number; seq?: number } | null;
  highlightRegion?: string;
  zoomTarget?: { z: number; seq?: number } | number | null;
  lang?: "en" | "id";
  onSelect?: (code: string) => void;
  onSelectRegion?: (regionSlug: string) => void;
  onZoomLevelChange?: (level: ZoomTier) => void;
  label: string;
  errorText: string;
  zoomInLabel: string;
  zoomOutLabel: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLSpanElement>(null);
  const [tier, setTier] = useState<ZoomTier>(() => {
    const zVal = typeof zoomTarget === "number" ? zoomTarget : zoomTarget?.z;
    return tierFromZ(zVal ?? ZOOM_PRESET.continent);
  });
  const [failed, setFailed] = useState(false);

  const apiRef = useRef<{
    paint: () => void;
    paintBase: () => void;
    turn: (lat: number, lon: number) => void;
    zoomBy: (step: number) => void;
    setZoom: (z: number) => void;
    resetView: () => void;
    rebuildLabels: () => void;
  } | null>(null);

  // The scene is built once; these let its event handlers read current props.
  const live = useRef({
    selected,
    onSelect,
    onSelectRegion,
    onZoomLevelChange,
    focus,
    highlightRegion,
    countries,
    lang,
    zoomTarget,
  });
  useEffect(() => {
    live.current = {
      selected,
      onSelect,
      onSelectRegion,
      onZoomLevelChange,
      focus,
      highlightRegion,
      countries,
      lang,
      zoomTarget,
    };
  });

  useEffect(() => {
    const host = hostRef.current;
    const labelsHost = labelsRef.current;
    if (!host || !labelsHost) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      queueMicrotask(() => setFailed(true));
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.prepend(renderer.domElement);

    // Dynamic 4K HD canvas texture matching WebGL capability
    const maxTex = renderer.capabilities.maxTextureSize || 2048;
    const texW = maxTex >= 4096 ? 4096 : 2048;
    const texH = texW / 2;
    const lineScale = texW / 2048;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20);
    const initialZProp =
      typeof live.current.zoomTarget === "number"
        ? live.current.zoomTarget
        : live.current.zoomTarget?.z;
    const startZ = THREE.MathUtils.clamp(initialZProp ?? ZOOM_PRESET.continent, ZOOM_MIN, ZOOM_MAX);
    camera.position.z = startZ;

    const canvas = document.createElement("canvas");
    canvas.width = texW;
    canvas.height = texH;
    const base = document.createElement("canvas");
    base.width = texW;
    base.height = texH;
    const ctx = canvas.getContext("2d")!;

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.generateMipmaps = true;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    const tilt = new THREE.Group();
    const spin = new THREE.Group();
    const geometry = new THREE.SphereGeometry(1, 128, 96);
    const material = new THREE.MeshPhongMaterial({
      map: texture,
      shininess: 14,
      specular: new THREE.Color(0x284058),
    });
    const sphere = new THREE.Mesh(geometry, material);
    spin.add(sphere);
    tilt.add(spin);
    scene.add(tilt);

    // Subtle atmospheric blue rim behind the globe
    const atmoGeo = new THREE.SphereGeometry(1.035, 64, 48);
    const atmoMat = new THREE.MeshBasicMaterial({
      color: 0x7abcf7,
      transparent: true,
      opacity: 0.16,
      side: THREE.BackSide,
      depthWrite: false,
    });
    scene.add(new THREE.Mesh(atmoGeo, atmoMat));

    // Balanced studio daylight lighting
    scene.add(new THREE.AmbientLight(0xffffff, 1.55));
    scene.add(new THREE.HemisphereLight(0xf6fbff, 0xbfd4e6, 0.75));
    const sun = new THREE.DirectionalLight(0xffffff, 0.72);
    sun.position.set(-2.2, 2.2, 3.2);
    scene.add(sun);

    let shapes: Shape[] = [];
    let hovered: string | null = null;
    let autoRotate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches && !live.current.focus;
    let targetRot: { x: number; y: number } | null = null;
    let targetZ: number | null = null;
    let currentTier: ZoomTier = tierFromZ(startZ);
    let disposed = false;
    let raf = 0;
    let inView = true;
    let dirty = true;
    let last = performance.now();
    let drag: { x: number; y: number; moved: number } | null = null;
    const activePointers = new Map<number, { x: number; y: number }>();
    let lastPinchDist: number | null = null;

    // Pooled label nodes (updated directly in loop for zero React re-renders during drag/zoom)
    const continentNodes = CONTINENT_MARKERS.map((m) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "bv-label bv-label-continent";
      btn.textContent = m[live.current.lang];
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (live.current.onSelectRegion) {
          live.current.onSelectRegion(m.slug);
        } else {
          turn(m.lat, m.lon);
          setZoom(ZOOM_PRESET.country);
        }
      });
      labelsHost.appendChild(btn);
      return { meta: m, el: btn, local: latLonToLocal(m.lat, m.lon, 1.006) };
    });

    const oceanNodes = OCEAN_MARKERS.map((m) => {
      const el = document.createElement("span");
      el.className = "bv-label bv-label-ocean";
      el.textContent = m[live.current.lang];
      labelsHost.appendChild(el);
      return { meta: m, el, local: latLonToLocal(m.lat, m.lon, 1.004) };
    });

    type CountryNode = {
      country: GlobeCountry;
      el: HTMLButtonElement;
      local: THREE.Vector3;
      capEl: HTMLButtonElement | null;
      capLocal: THREE.Vector3 | null;
      estWidth: number;
      capEstWidth: number;
    };
    let countryNodes: CountryNode[] = [];

    const rebuildLabels = () => {
      for (const n of continentNodes) n.el.textContent = n.meta[live.current.lang];
      for (const n of oceanNodes) n.el.textContent = n.meta[live.current.lang];
      for (const n of countryNodes) {
        n.el.remove();
        n.capEl?.remove();
      }
      countryNodes = live.current.countries
        .filter((c) => typeof c.lat === "number" && typeof c.lon === "number")
        .map((c) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "bv-label bv-label-country";
          btn.textContent = c.name;
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            live.current.onSelect?.(c.code);
            turn(c.lat!, c.lon!);
            if (camera.position.z > ZOOM_PRESET.country + 0.15) {
              setZoom(ZOOM_PRESET.country);
            }
          });
          labelsHost.appendChild(btn);

          let capEl: HTMLButtonElement | null = null;
          let capLocal: THREE.Vector3 | null = null;
          if (c.capital && typeof c.capitalLat === "number" && typeof c.capitalLon === "number") {
            const cBtn = document.createElement("button");
            cBtn.type = "button";
            cBtn.className = "bv-label bv-label-capital";
            const star = document.createElement("span");
            star.className = "bv-cap-star";
            star.textContent = "★";
            const txt = document.createElement("span");
            txt.textContent = c.capital;
            cBtn.append(star, txt);
            cBtn.addEventListener("click", (e) => {
              e.stopPropagation();
              live.current.onSelect?.(c.code);
              turn(c.capitalLat!, c.capitalLon!);
              setZoom(ZOOM_PRESET.capital);
            });
            labelsHost.appendChild(cBtn);
            capEl = cBtn;
            capLocal = latLonToLocal(c.capitalLat, c.capitalLon, 1.007);
          }

          return {
            country: c,
            el: btn,
            local: latLonToLocal(c.lat!, c.lon!, 1.005),
            capEl,
            capLocal,
            estWidth: Math.min(130, Math.max(42, c.name.length * 6.5 + 14)),
            capEstWidth: c.capital ? Math.min(140, Math.max(48, c.capital.length * 6.4 + 26)) : 0,
          };
        });
      requestFrame();
    };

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
        ctx.fillStyle = isSelected ? "#236d59" : "rgba(31, 58, 49, 0.2)";
        ctx.fill(shape.path, "evenodd");
        ctx.strokeStyle = isSelected ? "#103329" : "#1f3c34";
        ctx.lineWidth = (isSelected ? 2.2 : 1.5) * lineScale;
        ctx.lineJoin = "round";
        ctx.stroke(shape.path);
      }
      texture.needsUpdate = true;
      requestFrame();
    };

    const paintBase = () => {
      const g = base.getContext("2d")!;
      // Bathymetric latitude ocean gradient
      const oceanGrad = g.createLinearGradient(0, 0, 0, texH);
      oceanGrad.addColorStop(0, "#b8dcff");
      oceanGrad.addColorStop(0.22, "#c6e4ff");
      oceanGrad.addColorStop(0.5, "#d8eeff");
      oceanGrad.addColorStop(0.78, "#c6e4ff");
      oceanGrad.addColorStop(1, "#b8dcff");
      g.fillStyle = oceanGrad;
      g.fillRect(0, 0, texW, texH);

      // Subtle 15° graticule grid
      g.save();
      g.strokeStyle = "rgba(255, 255, 255, 0.45)";
      g.lineWidth = 0.9 * lineScale;
      g.beginPath();
      for (let i = 1; i < 24; i++) {
        const x = (i / 24) * texW;
        g.moveTo(x, 0);
        g.lineTo(x, texH);
      }
      for (let j = 1; j < 12; j++) {
        if (j === 6) continue; // draw Equator separately
        const y = (j / 12) * texH;
        g.moveTo(0, y);
        g.lineTo(texW, y);
      }
      g.stroke();

      // Delicate dashed Equator
      g.setLineDash([8 * lineScale, 6 * lineScale]);
      g.strokeStyle = "rgba(255, 255, 255, 0.85)";
      g.lineWidth = 1.2 * lineScale;
      g.beginPath();
      g.moveTo(0, texH / 2);
      g.lineTo(texW, texH / 2);
      g.stroke();
      g.restore();

      // Soft coastal shelf halo under landmasses
      if (shapes.length > 0) {
        g.save();
        g.shadowColor = "rgba(62, 134, 204, 0.36)";
        g.shadowBlur = Math.round(texW / 320);
        g.fillStyle = "#e8f4ff";
        for (const shape of shapes) {
          g.fill(shape.path, "evenodd");
        }
        g.restore();
      }

      // Country fills with subtle tone variation + crisp borders
      g.lineJoin = "round";
      g.lineCap = "round";
      for (const shape of shapes) {
        const dim = Boolean(live.current.highlightRegion && shape.region !== live.current.highlightRegion);
        g.fillStyle = countryFillColor(shape.region, shape.code, dim);
        g.fill(shape.path, "evenodd");
        g.strokeStyle = dim ? "rgba(85, 102, 120, 0.22)" : "rgba(31, 46, 56, 0.38)";
        g.lineWidth = 0.85 * lineScale;
        g.stroke(shape.path);
      }
    };

    paintBase();
    paint();
    rebuildLabels();

    const syncTier = (z: number) => {
      const next = tierFromZ(z);
      if (next !== currentTier) {
        currentTier = next;
        setTier(next);
        live.current.onZoomLevelChange?.(next);
      }
    };

    const turn = (lat: number, lon: number) => {
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;
      autoRotate = false;
      const currentY = Number.isFinite(spin.rotation.y) ? spin.rotation.y : 0;
      const wanted = Math.PI / 2 - (lon + 180) * DEG;
      const delta = Math.atan2(Math.sin(wanted - currentY), Math.cos(wanted - currentY));
      targetRot = { x: THREE.MathUtils.clamp(lat * DEG, -1.32, 1.32), y: currentY + delta };
      requestFrame();
    };

    const setZoom = (z: number) => {
      targetZ = THREE.MathUtils.clamp(z, ZOOM_MIN, ZOOM_MAX);
      requestFrame();
    };

    const zoomBy = (step: number) => {
      const baseZ = targetZ ?? camera.position.z;
      setZoom(baseZ - step);
    };

    const resetView = () => {
      targetRot = null;
      setZoom(ZOOM_PRESET.continent);
      autoRotate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      requestFrame();
    };

    apiRef.current = { paint, paintBase, turn, zoomBy, setZoom, resetView, rebuildLabels };

    if (live.current.focus) {
      turn(live.current.focus.lat, live.current.focus.lon);
      spin.rotation.y = targetRot!.y;
      tilt.rotation.x = targetRot!.x;
      targetRot = null;
    }

    loadTopology()
      .then((topology) => {
        if (disposed) return;
        const byNumeric = new Map(live.current.countries.map((c) => [c.numeric, c]));
        const byName = new Map(live.current.countries.map((c) => [c.name, c]));
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        shapes = feature(topology, topology.objects.countries).features.map((f: any) => {
          const match = (f.id ? byNumeric.get(String(f.id)) : undefined) ?? byName.get(f.properties?.name);
          const polygons = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
          const { path, bboxes } = buildPathAndBBoxes(polygons, texW, texH);
          return { code: match?.code ?? "", region: match?.regionSlug ?? "", polygons, bboxes, path };
        });
        paintBase();
        paint();
      })
      .catch(() => {
        cachedTopologyPromise = null;
        if (!disposed) setFailed(true);
      });

    // Temp vectors for zero-GC label projection
    const worldVec = new THREE.Vector3();
    const projVec = new THREE.Vector3();

    const updateLabels = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (!width || !height) return;

      sphere.updateMatrixWorld(true);
      const z = camera.position.z;
      const activeTier = tierFromZ(z);
      const visThreshold = 1 / z + 0.08;
      const placed: Rect[] = [];

      const tryPlace = (sx: number, sy: number, w: number, h: number, pad = 4): boolean => {
        if (sx - w / 2 < 8 || sx + w / 2 > width - 8 || sy - h / 2 < 46 || sy + h / 2 > height - 10) {
          return false;
        }
        const rect: Rect = {
          x1: sx - w / 2 - pad,
          y1: sy - h / 2 - pad,
          x2: sx + w / 2 + pad,
          y2: sy + h / 2 + pad,
        };
        for (const r of placed) {
          if (overlaps(rect, r)) return false;
        }
        placed.push(rect);
        return true;
      };

      const project = (local: THREE.Vector3): { sx: number; sy: number } | null => {
        worldVec.copy(local).applyMatrix4(sphere.matrixWorld);
        if (worldVec.z <= visThreshold) return null;
        projVec.copy(worldVec).project(camera);
        if (projVec.z > 1) return null;
        return {
          sx: (projVec.x * 0.5 + 0.5) * width,
          sy: (-projVec.y * 0.5 + 0.5) * height,
        };
      };

      // Hide everything cleanly before selectively placing visible non-overlapping tier labels
      for (const n of continentNodes) n.el.style.display = "none";
      for (const n of oceanNodes) n.el.style.display = "none";
      for (const n of countryNodes) {
        n.el.style.display = "none";
        if (n.capEl) n.capEl.style.display = "none";
      }

      if (activeTier === "continent") {
        // Level 1: 7 Continents + 5 subtle Oceans
        for (const n of continentNodes) {
          const pos = project(n.local);
          if (!pos) continue;
          const labelW = Math.max(66, n.el.textContent!.length * 7.8 + 20);
          if (!tryPlace(pos.sx, pos.sy, labelW, 28, 6)) continue;
          n.el.classList.toggle("is-active", live.current.highlightRegion === n.meta.slug);
          n.el.style.display = "inline-flex";
          n.el.style.transform = `translate3d(${pos.sx.toFixed(1)}px, ${pos.sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
        }
        for (const n of oceanNodes) {
          const pos = project(n.local);
          if (!pos) continue;
          const labelW = Math.max(82, n.el.textContent!.length * 6.5 + 12);
          if (!tryPlace(pos.sx, pos.sy, labelW, 20, 6)) continue;
          n.el.style.display = "inline-flex";
          n.el.style.transform = `translate3d(${pos.sx.toFixed(1)}px, ${pos.sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
        }
        // Subtle indicator dot/label for the selected country if visible and room exists
        const sel = countryNodes.find((n) => n.country.code === live.current.selected);
        if (sel) {
          const pos = project(sel.local);
          if (pos && tryPlace(pos.sx, pos.sy, sel.estWidth, 22, 4)) {
            sel.el.classList.add("is-selected");
            sel.el.style.display = "inline-flex";
            sel.el.style.transform = `translate3d(${pos.sx.toFixed(1)}px, ${pos.sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
          }
        }
        return;
      }

      // Rank countries: selected first, then highlighted continent, then largest area
      const ranked = countryNodes
        .map((n) => {
          const isSel = n.country.code === live.current.selected;
          const inReg = live.current.highlightRegion && n.country.regionSlug === live.current.highlightRegion;
          const score = (isSel ? 1e12 : 0) + (inReg ? 1e9 : 0) + (n.country.areaKm2 ?? 0);
          return { n, isSel, score };
        })
        .sort((a, b) => b.score - a.score);

      if (activeTier === "capital") {
        // Level 3: Capital City star pins first (especially selected country), then country labels
        for (const { n, isSel } of ranked) {
          if (!n.capEl || !n.capLocal) continue;
          const pos = project(n.capLocal);
          if (!pos) continue;
          if (!tryPlace(pos.sx, pos.sy, n.capEstWidth, 24, isSel ? 2 : 5)) continue;
          n.capEl.classList.toggle("is-selected", isSel);
          n.capEl.style.display = "inline-flex";
          n.capEl.style.transform = `translate3d(${pos.sx.toFixed(1)}px, ${pos.sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
        }
        // Subtle country names where room remains (slightly above or offset)
        for (const { n, isSel } of ranked) {
          const pos = project(n.local);
          if (!pos) continue;
          const offsetY = pos.sy - (isSel ? 18 : 14);
          if (!tryPlace(pos.sx, offsetY, n.estWidth, 18, 4)) continue;
          n.el.classList.toggle("is-selected", isSel);
          n.el.classList.add("is-subtle");
          n.el.style.display = "inline-flex";
          n.el.style.transform = `translate3d(${pos.sx.toFixed(1)}px, ${offsetY.toFixed(1)}px, 0) translate(-50%, -50%)`;
        }
        return;
      }

      // Level 2: Country names + selected country's capital pin
      for (const { n, isSel } of ranked) {
        const pos = project(n.local);
        if (!pos) continue;
        if (!tryPlace(pos.sx, pos.sy, n.estWidth, 21, 5)) continue;
        n.el.classList.toggle("is-selected", isSel);
        n.el.classList.remove("is-subtle");
        n.el.style.display = "inline-flex";
        n.el.style.transform = `translate3d(${pos.sx.toFixed(1)}px, ${pos.sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }
      const sel = countryNodes.find((n) => n.country.code === live.current.selected);
      if (sel && sel.capEl && sel.capLocal) {
        const pos = project(sel.capLocal);
        if (pos && tryPlace(pos.sx, pos.sy + 18, sel.capEstWidth, 24, 2)) {
          sel.capEl.classList.add("is-selected");
          sel.capEl.style.display = "inline-flex";
          sel.capEl.style.transform = `translate3d(${pos.sx.toFixed(1)}px, ${(pos.sy + 18).toFixed(1)}px, 0) translate(-50%, -50%)`;
        }
      }
    };

    const raycaster = new THREE.Raycaster();
    const pickHit = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      raycaster.setFromCamera(
        new THREE.Vector2(
          ((clientX - rect.left) / rect.width) * 2 - 1,
          -((clientY - rect.top) / rect.height) * 2 + 1,
        ),
        camera,
      );
      const uv = raycaster.intersectObject(sphere)[0]?.uv;
      if (!uv) return null;
      const lon = uv.x * 360 - 180;
      const lat = uv.y * 180 - 90;
      const code = shapes.find((s) => s.code && contains(s, lon, lat))?.code ?? null;
      return { code, lat, lon };
    };

    const el = renderer.domElement;
    const down = (e: PointerEvent) => {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePointers.size === 2) {
        const pts = Array.from(activePointers.values());
        lastPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        drag = null;
        return;
      }
      el.setPointerCapture(e.pointerId);
      drag = { x: e.clientX, y: e.clientY, moved: 0 };
      autoRotate = false;
      targetRot = null;
    };

    const move = (e: PointerEvent) => {
      if (activePointers.has(e.pointerId)) {
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }
      if (activePointers.size === 2) {
        const pts = Array.from(activePointers.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        if (lastPinchDist !== null) {
          const delta = (dist - lastPinchDist) * 0.008;
          zoomBy(delta);
        }
        lastPinchDist = dist;
        return;
      }
      if (drag) {
        const dx = e.clientX - drag.x;
        const dy = e.clientY - drag.y;
        const rate = ((camera.position.z - 1) * 1.05) / Math.max(240, el.clientWidth);
        spin.rotation.y += dx * rate;
        tilt.rotation.x = THREE.MathUtils.clamp(tilt.rotation.x + dy * rate, -1.32, 1.32);
        drag = { x: e.clientX, y: e.clientY, moved: drag.moved + Math.abs(dx) + Math.abs(dy) };
        requestFrame();
        return;
      }
      if (e.pointerType !== "mouse") return;
      const hit = pickHit(e.clientX, e.clientY);
      const code = hit?.code ?? null;
      if (code !== hovered) {
        hovered = code;
        el.style.cursor = code ? "pointer" : "grab";
        paint();
      }
      const tip = tipRef.current;
      if (tip) {
        const rect = host.getBoundingClientRect();
        const found = live.current.countries.find((c) => c.code === code);
        tip.textContent = found
          ? found.capital
            ? `${found.name} · ${found.capital}`
            : found.name
          : "";
        tip.style.opacity = found ? "1" : "0";
        tip.style.transform = `translate(${e.clientX - rect.left + 14}px, ${e.clientY - rect.top + 14}px)`;
      }
    };

    const up = (e: PointerEvent) => {
      activePointers.delete(e.pointerId);
      if (activePointers.size < 2) lastPinchDist = null;
      if (drag && drag.moved < 6) {
        const hit = pickHit(e.clientX, e.clientY);
        if (hit?.code) {
          live.current.onSelect?.(hit.code);
        }
      }
      drag = null;
    };

    const leave = () => {
      hovered = null;
      if (tipRef.current) tipRef.current.style.opacity = "0";
      paint();
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      autoRotate = false;
      const delta = -Math.sign(e.deltaY) * Math.min(0.45, Math.abs(e.deltaY) * 0.0022);
      zoomBy(delta);
    };

    const onDblClick = (e: MouseEvent) => {
      const hit = pickHit(e.clientX, e.clientY);
      if (hit) {
        if (hit.code) live.current.onSelect?.(hit.code);
        turn(hit.lat, hit.lon);
      }
      if (currentTier === "continent") setZoom(ZOOM_PRESET.country);
      else if (currentTier === "country") setZoom(ZOOM_PRESET.capital);
      else setZoom(ZOOM_PRESET.continent);
    };

    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("dblclick", onDblClick);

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

      if (targetRot) {
        const k = 1 - Math.exp(-6.5 * dt);
        spin.rotation.y += (targetRot.y - spin.rotation.y) * k;
        tilt.rotation.x += (targetRot.x - tilt.rotation.x) * k;
        if (Math.abs(targetRot.y - spin.rotation.y) < 0.001 && Math.abs(targetRot.x - tilt.rotation.x) < 0.001) {
          spin.rotation.y = targetRot.y;
          tilt.rotation.x = targetRot.x;
          targetRot = null;
        } else {
          keepGoing = true;
        }
      } else if (autoRotate) {
        spin.rotation.y += 0.06 * dt;
        keepGoing = true;
      }

      if (targetZ !== null) {
        const kz = 1 - Math.exp(-7 * dt);
        camera.position.z += (targetZ - camera.position.z) * kz;
        if (Math.abs(targetZ - camera.position.z) < 0.002) {
          camera.position.z = targetZ;
          targetZ = null;
        } else {
          keepGoing = true;
        }
        syncTier(camera.position.z);
      }

      if (dirty || keepGoing || drag) {
        renderer.render(scene, camera);
        updateLabels();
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
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("dblclick", onDblClick);
      for (const n of continentNodes) n.el.remove();
      for (const n of oceanNodes) n.el.remove();
      for (const n of countryNodes) {
        n.el.remove();
        n.capEl?.remove();
      }
      geometry.dispose();
      material.dispose();
      atmoGeo.dispose();
      atmoMat.dispose();
      texture.dispose();
      renderer.dispose();
      el.remove();
      apiRef.current = null;
    };
  }, []);

  useEffect(() => {
    apiRef.current?.rebuildLabels();
  }, [countries, lang]);

  useEffect(() => {
    apiRef.current?.paint();
  }, [selected]);

  useEffect(() => {
    apiRef.current?.paintBase();
    apiRef.current?.paint();
  }, [highlightRegion]);

  useEffect(() => {
    if (focus) apiRef.current?.turn(focus.lat, focus.lon);
  }, [focus?.lat, focus?.lon, focus?.seq]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (zoomTarget === null || zoomTarget === undefined) return;
    const z = typeof zoomTarget === "number" ? zoomTarget : zoomTarget.z;
    apiRef.current?.setZoom(z);
  }, [typeof zoomTarget === "number" ? zoomTarget : zoomTarget?.z, typeof zoomTarget === "object" && zoomTarget !== null ? zoomTarget.seq : undefined]); // eslint-disable-line react-hooks/exhaustive-deps

  const tierLabels: Array<{ id: ZoomTier; text: string }> =
    lang === "id"
      ? [
          { id: "continent", text: "Benua" },
          { id: "country", text: "Negara" },
          { id: "capital", text: "Ibu Kota" },
        ]
      : [
          { id: "continent", text: "Continents" },
          { id: "country", text: "Countries" },
          { id: "capital", text: "Capitals" },
        ];

  return (
    <div className="bv-globe" ref={hostRef} role="img" aria-label={label}>
      <div className="bv-globe-labels" ref={labelsRef} aria-hidden={false} />

      {failed ? (
        <p className="bv-globe-error">{errorText}</p>
      ) : (
        <>
          <div className="bv-globe-tier-bar" role="group" aria-label={lang === "id" ? "Tingkat zoom peta" : "Map zoom level"}>
            {tierLabels.map((item) => (
              <button
                key={item.id}
                type="button"
                className={tier === item.id ? "active" : ""}
                aria-pressed={tier === item.id}
                onClick={() => apiRef.current?.setZoom(ZOOM_PRESET[item.id])}
              >
                {item.id === "capital" ? `★ ${item.text}` : item.text}
              </button>
            ))}
          </div>

          <div className="bv-globe-zoom">
            <button type="button" aria-label={zoomInLabel} title={zoomInLabel} onClick={() => apiRef.current?.zoomBy(0.55)}>
              +
            </button>
            <button type="button" aria-label={zoomOutLabel} title={zoomOutLabel} onClick={() => apiRef.current?.zoomBy(-0.55)}>
              −
            </button>
            <button
              type="button"
              className="bv-globe-reset"
              aria-label={lang === "id" ? "Lihat seluruh dunia" : "Reset world view"}
              title={lang === "id" ? "Lihat seluruh dunia" : "Reset world view"}
              onClick={() => apiRef.current?.resetView()}
            >
              ↺
            </button>
          </div>
        </>
      )}
      <span ref={tipRef} className="bv-globe-tip" aria-hidden />
    </div>
  );
}
