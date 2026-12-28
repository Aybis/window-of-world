"use client";
import { useEffect, useRef, useState } from "react";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import * as T from "three";
import { ArrowLeft, Pause, Play, RotateCcw, Sparkles } from "lucide-react";
import { globe } from "../lib/three/planets";
import { localizeSpecimenName } from "../i18n/worlds";
import type { Translations } from "@/db/schema";

// The orbital radii, body sizes and initial angles are composed for a single view.
const layout: [string, number, number, number][] = [
  ["the-sun", 0, 1.28, 0],
  ["mercury", 1.99, 0.095, 0.41],
  ["venus", 2.68, 0.16, -0.46],
  ["earth", 3.57, 0.182, 0.17],
  ["mars", 4.31, 0.127, 0.59],
  ["jupiter", 6.04, 0.538, 0.036],
  ["saturn", 7.94, 0.378, -0.134],
  ["uranus", 9.3, 0.225, -0.236],
  ["neptune", 10.56, 0.202, -0.34],
  ["pluto", 11.26, 0.082, 0.083],
];
const names = ["Sun", "Mercury", "Venus", "Earth", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"];

// Evaluate the dust density in polar coordinates. Different radii drift at
// different speeds, so the bands remain continuous as the view moves.
function dust() {
  const material = new T.ShaderMaterial({
    uniforms: { time: { value: 0 } },
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec2 p;
    void main(){p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 p;
    uniform float time;
    float hash(vec2 q) {
      vec3 a=fract(q.xyx*vec3(.1031,.103,.0973));
      a+=dot(a,a.yzx+33.33);
      return fract((a.x+a.y)*a.z);
    }
    float noise(vec2 q){
      vec2 u=fract(q);u=u*u*(3.-2.*u);
      vec2 i=floor(q);
      return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
    }
    void main(){
      float r=length(p), a=atan(p.y,p.x)+time*.038/(r+.4);
      vec2 q=vec2(r*3.4,cos(a)*2.8+sin(a)*2.);
      float cloud=noise(q)*.43+noise(q*2.71)*.27+noise(q*6.4)*.18+noise(q*16.)*.12;
      float bands=.43+.54*noise(vec2(r*16.,1.))+.22*sin(45.*r+cloud*2.);
      float light=pow(1./(1.+r*.195),2.35);
      float pulse=.64+.34*sin(r*4.3+cloud);
      vec3 tint=mix(vec3(1.,.6,.255),vec3(.37,.34,.39),smoothstep(1.,11.,r));
      float grain=hash(p*961.);
      float intensity=light*(.21+bands*cloud*cloud*3.2+.33*pulse+grain*.076);
      gl_FragColor=vec4(tint*intensity,(1.-smoothstep(9.,15.,r))*smoothstep(1.28,1.66,r));
      #include <colorspace_fragment>
    }`,
  });
  const plane = new T.Mesh(new T.PlaneGeometry(32, 32), material);
  plane.rotation.x = -Math.PI / 2;
  plane.position.y = -0.06;
  plane.renderOrder = -2;
  return plane;
}

function particles(belt: boolean) {
  let seed = belt ? 231 : 51;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const positions = [],
    colors = [];
  for (let i = 0; i < (belt ? 3700 : 4000); i++) {
    const a = random() * Math.PI * 2,
      r = belt ? 5.12 + 0.32 * (random() + random() + random() - 1.5) : 18 + random() * 15;
    const h = belt ? (random() - 0.5) * 0.21 : (random() - 0.5) * 24;
    positions.push(Math.cos(a) * r, h, Math.sin(a) * r);
    const k = random() ** 3;
    colors.push(...(belt ? [0.039 + k * 0.49, 0.025 + k * 0.32, 0.015 + k * 0.18] : [k * 0.86, k * 0.91, k]));
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  return new T.Points(
    geometry,
    new T.PointsMaterial({ vertexColors: true, size: belt ? 1.8 : 1.25, sizeAttenuation: false }),
  );
}

type CameraFlight = {
  startTime: number;
  duration: number;
  fromTarget: T.Vector3;
  fromPos: T.Vector3;
  fromZoom: number;
  toTargetOffset: T.Vector3;
  toCamOffset: T.Vector3;
  toZoom: number;
  bodyIndex: number | null;
};

type Props = {
  id: boolean;
  translations?: Record<string, Translations | null | undefined>;
  zoomedSlug?: string | null;
  onSelect: (slug: string) => void;
  onZoomOut?: () => void;
  onInspectHotspots?: (slug: string) => void;
};

const OVERVIEW_TARGET = new T.Vector3(4.35, 0, 0);
const OVERVIEW_OFFSET = new T.Vector3(0, 8.75, 20);

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export default function SolarSystem({
  id,
  translations,
  zoomedSlug = null,
  onSelect,
  onZoomOut,
  onInspectHotspots,
}: Props) {
  const mount = useRef<HTMLDivElement>(null);
  const select = useRef(onSelect);
  const running = useRef(true);
  const reset = useRef(() => {});
  const flyToIndexRef = useRef<(index: number | null) => void>(() => {});
  const [paused, setPaused] = useState(false);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [zoomingIdx, setZoomingIdx] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);

  const activeIdx = zoomedSlug ? layout.findIndex(([slug]) => slug === zoomedSlug) : -1;
  const isZoomed = activeIdx >= 0;

  useEffect(() => {
    select.current = onSelect;
  }, [onSelect]);

  // Trigger smooth 3D camera zoom whenever zoomedSlug prop changes
  useEffect(() => {
    flyToIndexRef.current(activeIdx >= 0 ? activeIdx : null);
  }, [activeIdx]);

  useEffect(() => {
    const el = mount.current;
    if (!el) return;
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({ antialias: true, alpha: false });
    } catch {
      const frame = requestAnimationFrame(() => setFailed(true));
      return () => cancelAnimationFrame(frame);
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setClearColor(0x060507);
    const canvas = renderer.domElement;
    el.append(canvas);
    const scene = new T.Scene();
    const camera = new T.OrthographicCamera(-8, 8, 7, -7, 0.1, 85);
    const controls = new OrbitControls(camera, canvas);
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.minZoom = 0.62;
    controls.maxZoom = 26;
    controls.minPolarAngle = 0.24;
    controls.maxPolarAngle = Math.PI * 0.496;
    controls.target.copy(OVERVIEW_TARGET);
    camera.position.copy(OVERVIEW_TARGET).add(OVERVIEW_OFFSET);
    controls.update();
    controls.saveState();

    const plane = dust();
    const belt = particles(true);
    const light = new T.PointLight(0xffefdc, 4.6, 0, 0);
    scene.add(plane, belt, particles(false), light, new T.AmbientLight(0xfff4ea, 0.52));

    const bodies = layout.map(([slug, radius, size, angle], index) => {
      const { pivot, ball } = globe(slug, size, true);
      scene.add(pivot);
      const shade = new T.Mesh(
        new T.PlaneGeometry(10, size * 2),
        new T.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          side: T.DoubleSide,
          vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
          fragmentShader: `varying vec2 v;void main(){float d=abs(v.y-.5)*2.;gl_FragColor=vec4(.012,.006,.012,.68*(1.-smoothstep(.0,.8,v.x))*(1.-smoothstep(.19,1.,d)));}`,
        }),
      );
      shade.rotation.order = "YXZ";
      shade.rotation.x = -Math.PI / 2;
      shade.renderOrder = -1;
      if (index) scene.add(shade);
      else {
        shade.geometry.dispose();
        shade.material.dispose();
      }
      return { slug, radius, size, angle, ball, pivot, shade };
    });

    const targets = el.querySelectorAll<HTMLButtonElement>("button.orbit-target");
    let elapsed = 0;
    let last = performance.now();
    let frame = 0;
    let flight: CameraFlight | null = null;
    let trackedIndex: number | null = null;
    const prevTrackedPos = new T.Vector3();
    const deltaTracked = new T.Vector3();
    const desiredTarget = new T.Vector3();
    const desiredCamPos = new T.Vector3();

    const flyToIndex = (index: number | null) => {
      if (index !== null && trackedIndex === index && flight?.bodyIndex === index) return;
      const now = performance.now();
      if (index === null) {
        trackedIndex = null;
        setZoomingIdx(null);
        flight = {
          startTime: now,
          duration: 820,
          fromTarget: controls.target.clone(),
          fromPos: camera.position.clone(),
          fromZoom: camera.zoom,
          toTargetOffset: OVERVIEW_TARGET.clone(),
          toCamOffset: OVERVIEW_OFFSET.clone(),
          toZoom: 1,
          bodyIndex: null,
        };
        return;
      }

      const body = bodies[index];
      if (!body) return;
      trackedIndex = index;
      prevTrackedPos.copy(body.pivot.position);
      setZoomingIdx(index);

      // Compute zoom tailored to each body's visual radius (Saturn includes rings)
      const visualRadius = body.slug === "saturn" ? body.size * 2.15 : body.size;
      const toZoom = T.MathUtils.clamp(3.3 / visualRadius, 2.8, 24);
      // Slight dramatic viewing angle looking slightly down at the illuminated side
      const toCamOffset = new T.Vector3(0.4, 5.2, 16.5);

      flight = {
        startTime: now,
        duration: 920,
        fromTarget: controls.target.clone(),
        fromPos: camera.position.clone(),
        fromZoom: camera.zoom,
        toTargetOffset: new T.Vector3(0, 0, 0),
        toCamOffset,
        toZoom,
        bodyIndex: index,
      };
    };

    flyToIndexRef.current = flyToIndex;

    reset.current = () => {
      elapsed = 0;
      setHoverIdx(null);
      flyToIndex(null);
    };

    const resize = new ResizeObserver(() => {
      const w = el.clientWidth,
        h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      const half = Math.max(7.86, (4.8 * w) / h);
      camera.left = -half;
      camera.right = half;
      camera.top = (half * h) / w;
      camera.bottom = -camera.top;
      camera.updateProjectionMatrix();
    });
    resize.observe(el);

    const screen = new T.Vector3();
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.max(0, Math.min((now - last) / 1000, 0.05));
      last = now;
      if (document.hidden) return;
      // Slow orbital speed gently when zoomed in so kids can inspect a planet peacefully
      const orbitSpeed = trackedIndex !== null ? 0.18 : 1;
      if (running.current) elapsed += dt * orbitSpeed;

      plane.material.uniforms.time.value = elapsed;
      belt.rotation.y = elapsed * 0.014;

      const w = el.clientWidth,
        h = el.clientHeight;

      bodies.forEach(({ radius, angle, ball, pivot, shade }, i) => {
        const a = angle - (radius ? (elapsed * 0.082) / Math.pow(radius, 1.5) : 0);
        const x = Math.cos(a),
          z = Math.sin(a);
        pivot.position.set(x * radius, 0, z * radius);
        ball.rotation.y += running.current ? dt * (i ? 0.22 : 0.03) : 0;
        shade.position.set(x * (radius + 5), -0.022, z * (radius + 5));
        shade.rotation.y = -a;
      });

      // Animate cinematic zoom flight OR smoothly track the zoomed planet
      if (flight) {
        const rawT = Math.min(1, (now - flight.startTime) / flight.duration);
        const k = easeInOutCubic(rawT);

        if (flight.bodyIndex !== null) {
          desiredTarget.copy(bodies[flight.bodyIndex].pivot.position);
        } else {
          desiredTarget.copy(flight.toTargetOffset);
        }
        desiredCamPos.copy(desiredTarget).add(flight.toCamOffset);

        controls.target.lerpVectors(flight.fromTarget, desiredTarget, k);
        camera.position.lerpVectors(flight.fromPos, desiredCamPos, k);
        camera.zoom = T.MathUtils.lerp(flight.fromZoom, flight.toZoom, k);
        camera.updateProjectionMatrix();

        if (rawT >= 1) {
          if (flight.bodyIndex !== null) {
            prevTrackedPos.copy(bodies[flight.bodyIndex].pivot.position);
          }
          flight = null;
          setZoomingIdx(null);
        }
      } else if (trackedIndex !== null) {
        const currentPos = bodies[trackedIndex].pivot.position;
        deltaTracked.subVectors(currentPos, prevTrackedPos);
        controls.target.add(deltaTracked);
        camera.position.add(deltaTracked);
        prevTrackedPos.copy(currentPos);
      }

      controls.update();
      camera.updateMatrixWorld();

      bodies.forEach(({ pivot }, i) => {
        screen.copy(pivot.position).project(camera);
        const btn = targets[i];
        if (!btn) return;
        const size = Math.max(28, ((layout[i][2] * w * camera.zoom) / (camera.right - camera.left)) * 1.88);
        btn.style.width = btn.style.height = Math.min(size, Math.min(w, h) * 0.72) + "px";
        btn.style.transform = `translate3d(${Math.round(((screen.x + 1) * w) / 2 - Math.min(size, Math.min(w, h) * 0.72) / 2)}px,${Math.round(((1 - screen.y) * h) / 2 - Math.min(size, Math.min(w, h) * 0.72) / 2)}px,0)`;
      });

      renderer.render(scene, camera);
    };
    frame = requestAnimationFrame(tick);

    // If initialized with a zoomedSlug already set, fly straight to it on mount
    if (activeIdx >= 0) {
      flyToIndex(activeIdx);
    }

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      controls.dispose();
      scene.traverse((o) => {
        if (o instanceof T.Mesh || o instanceof T.Points || o instanceof T.Sprite) {
          if (!(o instanceof T.Sprite)) o.geometry.dispose();
          for (const v of Object.values(o.material)) if (v instanceof T.Texture) v.dispose();
          o.material.dispose();
        }
      });
      renderer.dispose();
      canvas.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const name = (i: number) => localizeSpecimenName(layout[i][0], names[i], id ? "id" : "en", translations?.[layout[i][0]]);

  const handleClickPlanet = (slug: string, index: number) => {
    flyToIndexRef.current(index);
    select.current(slug);
  };

  const handleZoomOut = () => {
    flyToIndexRef.current(null);
    onZoomOut?.();
  };

  return (
    <section className="viewer-shell dark-stage solar-system" aria-label={id ? "Tata Surya" : "Solar System"}>
      <div className="three-mount" ref={mount}>
        {layout.map(([slug], i) => (
          <button
            key={slug}
            type="button"
            className={`orbit-target ${activeIdx === i ? "active" : ""}`}
            aria-label={name(i)}
            onClick={() => handleClickPlanet(slug, i)}
            onMouseEnter={() => setHoverIdx(i)}
            onMouseLeave={() => setHoverIdx(null)}
            onFocus={() => setHoverIdx(i)}
            onBlur={() => setHoverIdx(null)}
          >
            {(hoverIdx === i || activeIdx === i) && <span>{name(i)}</span>}
          </button>
        ))}
      </div>

      <div className="solar-heading">
        <strong>{isZoomed ? name(activeIdx) : id ? "Tata Surya" : "Solar System"}</strong>
        <small>
          {zoomingIdx !== null
            ? id
              ? `Memperbesar ke ${name(zoomingIdx)}…`
              : `Zooming in to ${name(zoomingIdx)}…`
            : isZoomed
              ? id
                ? "Seret untuk memutar · Klik planet lain untuk terbang ke sana"
                : "Drag to orbit · Click another planet to fly there"
              : id
                ? "Ukuran dan jarak disederhanakan"
                : "Sizes and distances not to scale"}
        </small>
      </div>

      <div className="solar-controls">
        {isZoomed && (
          <button
            type="button"
            className="solar-back-btn"
            onClick={handleZoomOut}
            aria-label={id ? "Kembali ke Tata Surya" : "Zoom out to Solar System"}
            title={id ? "Kembali ke Tata Surya" : "Zoom out to Solar System"}
          >
            <ArrowLeft size={15} aria-hidden />
            <span>{id ? "Tata Surya" : "Solar System"}</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            running.current = !running.current;
            setPaused(!running.current);
          }}
          aria-label={paused ? (id ? "Lanjutkan" : "Play") : id ? "Jeda" : "Pause"}
        >
          {paused ? <Play size={17} /> : <Pause size={17} />}
        </button>
        <button
          type="button"
          onClick={() => {
            reset.current();
            onZoomOut?.();
          }}
          aria-label={id ? "Atur ulang" : "Reset"}
        >
          <RotateCcw size={17} />
        </button>
      </div>

      {isZoomed && onInspectHotspots ? (
        <button
          type="button"
          className="solar-enter"
          onClick={() => onInspectHotspots(layout[activeIdx][0])}
        >
          <Sparkles size={15} aria-hidden />
          {id ? `Lihat Bagian 3D ${name(activeIdx)}` : `Inspect ${name(activeIdx)} Hotspots`}
          <span>→</span>
        </button>
      ) : (
        <button
          type="button"
          className="solar-enter"
          onClick={() => handleClickPlanet("the-sun", 0)}
        >
          {failed ? (id ? "Buka ilustrasi" : "View illustration") : id ? "Perbesar ke Matahari" : "Zoom in to the Sun"}{" "}
          <span>→</span>
        </button>
      )}

      <p>
        {isZoomed
          ? id
            ? "Lihat detail lengkapnya di halaman sebelah kanan →"
            : "Read all facts & details on the right page →"
          : id
            ? "Klik planet mana saja untuk zoom in & melihat detailnya"
            : "Click any planet to zoom in and explore its details"}
      </p>
    </section>
  );
}
