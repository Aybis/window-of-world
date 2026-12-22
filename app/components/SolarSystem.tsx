"use client";
import { useEffect, useRef, useState } from "react";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import * as T from "three";
import { Pause, Play, RotateCcw } from "lucide-react";
import { globe } from "../lib/three/planets";
import { localizeSpecimenName } from "../i18n/worlds";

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

export default function SolarSystem({ id, onSelect }: { id: boolean; onSelect: (slug: string) => void }) {
  const mount = useRef<HTMLDivElement>(null);
  const select = useRef(onSelect);
  const running = useRef(true),
    reset = useRef(() => {});
  const [paused, setPaused] = useState(false);
  const [focus, setFocus] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    select.current = onSelect;
  }, [onSelect]);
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
    const scene = new T.Scene(),
      camera = new T.OrthographicCamera(-8, 8, 7, -7, 0.1, 85);
    const controls = new OrbitControls(camera, canvas);
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.minZoom = 0.62;
    controls.maxZoom = 5;
    controls.minPolarAngle = 0.29;
    controls.maxPolarAngle = Math.PI * 0.496;
    controls.target.set(4.35, 0, 0);
    camera.position.set(4.35, 8.75, 20);
    controls.update();
    controls.saveState();
    const plane = dust(),
      belt = particles(true);
    const light = new T.PointLight(0xffefdc, 4.6, 0, 0);
    scene.add(plane, belt, particles(false), light, new T.AmbientLight(0xfff4ea, 0.47));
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
      return { slug, radius, angle, ball, pivot, shade };
    });
    // DOM buttons use projected positions to keep even the smallest planets selectable.
    const targets = el.querySelectorAll<HTMLButtonElement>("button");
    let elapsed = 0,
      last = performance.now(),
      frame = 0;
    reset.current = () => {
      controls.reset();
      elapsed = 0;
      setFocus(null);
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
      if (running.current) elapsed += dt;
      controls.update();
      camera.updateMatrixWorld();
      plane.material.uniforms.time.value = elapsed;
      belt.rotation.y = elapsed * 0.014;
      const w = el.clientWidth,
        h = el.clientHeight;
      bodies.forEach(({ radius, angle, ball, pivot, shade }, i) => {
        const a = angle - (radius ? (elapsed * 0.082) / Math.pow(radius, 1.5) : 0);
        const x = Math.cos(a),
          z = Math.sin(a);
        pivot.position.set(x * radius, 0, z * radius);
        ball.rotation.y += running.current ? dt * (i ? 0.14 : 0.019) : 0;
        shade.position.set(x * (radius + 5), -0.022, z * (radius + 5));
        shade.rotation.y = -a;
        screen.copy(pivot.position).project(camera);
        const btn = targets[i],
          size = Math.max(28, ((layout[i][2] * w * camera.zoom) / (camera.right - camera.left)) * 1.88);
        btn.style.width = btn.style.height = size + "px";
        btn.style.transform = `translate3d(${Math.round(((screen.x + 1) * w) / 2 - size / 2)}px,${Math.round(((1 - screen.y) * h) / 2 - size / 2)}px,0)`;
      });
      renderer.render(scene, camera);
    };
    frame = requestAnimationFrame(tick);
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
  }, []);
  const name = (i: number) => localizeSpecimenName(layout[i][0], names[i], id ? "id" : "en");
  return (
    <section className="viewer-shell dark-stage solar-system" aria-label={id ? "Tata Surya" : "Solar System"}>
      <div className="three-mount" ref={mount}>
        {layout.map(([slug], i) => (
          <button
            key={slug}
            className="orbit-target"
            aria-label={name(i)}
            onClick={() => select.current(slug)}
            onMouseEnter={() => setFocus(i)}
            onMouseLeave={() => setFocus(null)}
            onFocus={() => setFocus(i)}
            onBlur={() => setFocus(null)}
          >
            {focus === i && <span>{name(i)}</span>}
          </button>
        ))}
      </div>
      <div className="solar-heading">
        <strong>{id ? "Tata Surya" : "Solar System"}</strong>
        <small>{id ? "Ukuran dan jarak disederhanakan" : "Sizes and distances not to scale"}</small>
      </div>
      <div className="solar-controls">
        <button
          onClick={() => {
            running.current = !running.current;
            setPaused(!running.current);
          }}
          aria-label={paused ? (id ? "Lanjutkan" : "Play") : id ? "Jeda" : "Pause"}
        >
          {paused ? <Play size={17} /> : <Pause size={17} />}
        </button>
        <button onClick={() => reset.current()} aria-label={id ? "Atur ulang" : "Reset"}>
          <RotateCcw size={17} />
        </button>
      </div>
      <button className="solar-enter" onClick={() => onSelect("the-sun")}>
        {failed ? (id ? "Buka ilustrasi" : "View illustration") : id ? "Jelajahi Matahari" : "Explore the Sun"}{" "}
        <span>→</span>
      </button>
      <p>{id ? "Pilih planet untuk melihat lebih dekat" : "Select a planet for a closer look"}</p>
    </section>
  );
}
