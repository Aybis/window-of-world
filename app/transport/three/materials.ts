import * as THREE from "three";

function makeCanvas(w: number, h: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  return { canvas, ctx };
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  srgb = true,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export class TransportMaterials {
  private materials: THREE.Material[] = [];
  private textures: THREE.Texture[] = [];
  private paintCache = new Map<string, THREE.MeshPhysicalMaterial>();
  private metalCache = new Map<string, THREE.MeshStandardMaterial>();
  private fabricCache = new Map<string, THREE.MeshStandardMaterial>();
  private emissiveCache = new Map<string, THREE.MeshStandardMaterial>();
  private textureCache = new Map<string, THREE.CanvasTexture | null>();

  readonly glass: THREE.MeshPhysicalMaterial;
  readonly darkGlass: THREE.MeshPhysicalMaterial;
  readonly chrome: THREE.MeshStandardMaterial;
  readonly rubber: THREE.MeshStandardMaterial;
  readonly goldFoil: THREE.MeshPhysicalMaterial;

  constructor() {
    this.glass = this.track(
      new THREE.MeshPhysicalMaterial({
        color: "#1b2c3d",
        metalness: 0.1,
        roughness: 0.05,
        transparent: true,
        opacity: 0.45,
        envMapIntensity: 1.5,
        clearcoat: 1,
        clearcoatRoughness: 0.04,
      }),
    );

    this.darkGlass = this.track(
      new THREE.MeshPhysicalMaterial({
        color: "#0f1924",
        metalness: 0.25,
        roughness: 0.06,
        envMapIntensity: 1.6,
        clearcoat: 1,
        clearcoatRoughness: 0.04,
      }),
    );

    this.chrome = this.track(
      new THREE.MeshStandardMaterial({
        color: "#e6eaef",
        metalness: 0.96,
        roughness: 0.12,
        envMapIntensity: 1.4,
      }),
    );

    this.rubber = this.track(
      new THREE.MeshStandardMaterial({
        color: "#1e2024",
        metalness: 0.04,
        roughness: 0.88,
      }),
    );

    this.goldFoil = this.track(
      new THREE.MeshPhysicalMaterial({
        color: "#e8b94a",
        metalness: 0.92,
        roughness: 0.28,
        clearcoat: 0.6,
        clearcoatRoughness: 0.18,
      }),
    );
  }

  private track<T extends THREE.Material>(m: T): T {
    this.materials.push(m);
    return m;
  }

  private trackTex(tex: THREE.CanvasTexture | null): THREE.CanvasTexture | null {
    if (tex) this.textures.push(tex);
    return tex;
  }

  paint(color: string, roughness = 0.35, metalness = 0.5): THREE.MeshPhysicalMaterial {
    const key = `${color}|${roughness}|${metalness}`;
    let m = this.paintCache.get(key);
    if (!m) {
      m = this.track(
        new THREE.MeshPhysicalMaterial({
          color,
          metalness,
          roughness,
          clearcoat: 1,
          clearcoatRoughness: 0.05,
        }),
      );
      this.paintCache.set(key, m);
    }
    return m;
  }

  metal(color: string, roughness = 0.35, metalness = 0.85): THREE.MeshStandardMaterial {
    const key = `${color}|${roughness}|${metalness}`;
    let m = this.metalCache.get(key);
    if (!m) {
      m = this.track(
        new THREE.MeshStandardMaterial({
          color,
          metalness,
          roughness,
        }),
      );
      this.metalCache.set(key, m);
    }
    return m;
  }

  matte(color: string, roughness = 0.8): THREE.MeshStandardMaterial {
    return this.metal(color, roughness, 0.04);
  }

  fabric(color: string, doubleSide = true): THREE.MeshStandardMaterial {
    const key = `${color}|${doubleSide ? 1 : 0}`;
    let m = this.fabricCache.get(key);
    if (!m) {
      m = this.track(
        new THREE.MeshStandardMaterial({
          color,
          metalness: 0.0,
          roughness: 0.88,
          side: doubleSide ? THREE.DoubleSide : THREE.FrontSide,
        }),
      );
      this.fabricCache.set(key, m);
    }
    return m;
  }

  emissive(color: string, intensity = 2.0): THREE.MeshStandardMaterial {
    const key = `${color}|${intensity}`;
    let m = this.emissiveCache.get(key);
    if (!m) {
      m = this.track(
        new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: intensity,
          roughness: 0.2,
          metalness: 0.1,
          toneMapped: false,
        }),
      );
      this.emissiveCache.set(key, m);
    }
    return m;
  }

  textured(
    map: THREE.CanvasTexture | null,
    fallbackColor: string,
    opts?: { roughness?: number; metalness?: number; side?: THREE.Side; clearcoat?: number },
  ): THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial {
    if (opts?.clearcoat) {
      return this.track(
        new THREE.MeshPhysicalMaterial({
          color: map ? "#ffffff" : fallbackColor,
          map: map ?? undefined,
          roughness: opts.roughness ?? 0.4,
          metalness: opts.metalness ?? 0.1,
          clearcoat: opts.clearcoat,
          clearcoatRoughness: 0.1,
          side: opts.side ?? THREE.FrontSide,
        }),
      );
    }
    return this.track(
      new THREE.MeshStandardMaterial({
        color: map ? "#ffffff" : fallbackColor,
        map: map ?? undefined,
        roughness: opts?.roughness ?? 0.72,
        metalness: opts?.metalness ?? 0.06,
        side: opts?.side ?? THREE.FrontSide,
      }),
    );
  }

  asphaltTexture(repeatX = 16, repeatY = 2): THREE.CanvasTexture | null {
    const key = `asphalt|${repeatX}|${repeatY}`;
    if (this.textureCache.has(key)) return this.textureCache.get(key)!;
    const c = makeCanvas(256, 256);
    if (!c) {
      this.textureCache.set(key, null);
      return null;
    }
    const { canvas, ctx } = c;
    ctx.fillStyle = "#363b42";
    ctx.fillRect(0, 0, 256, 256);
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    for (let i = 0; i < 6500; i++) {
      const x = Math.floor(rand() * 256);
      const y = Math.floor(rand() * 256);
      const v = Math.floor(38 + rand() * 44);
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
      ctx.fillRect(x, y, 2, 2);
    }
    const tex = this.trackTex(finalizeTexture(canvas, repeatX, repeatY));
    this.textureCache.set(key, tex);
    return tex;
  }

  woodPlanksTexture(base = "#6f4427", dark = "#4a2a16"): THREE.CanvasTexture | null {
    const key = `wood|${base}|${dark}`;
    if (this.textureCache.has(key)) return this.textureCache.get(key)!;
    const c = makeCanvas(256, 256);
    if (!c) {
      this.textureCache.set(key, null);
      return null;
    }
    const { canvas, ctx } = c;
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 256, 256);
    const plankH = 32;
    for (let y = 0; y < 256; y += plankH) {
      const shade = ((y / plankH) % 3) * 8 - 8;
      ctx.fillStyle = shade >= 0 ? "rgba(255,225,180,0.06)" : "rgba(0,0,0,0.08)";
      ctx.fillRect(0, y, 256, plankH);
      ctx.strokeStyle = dark;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
      for (let g = 0; g < 6; g++) {
        ctx.strokeStyle = `rgba(35,18,8,${0.08 + g * 0.015})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        const gy = y + 4 + g * 4.2;
        ctx.moveTo(0, gy);
        ctx.bezierCurveTo(85, gy + (g % 2 ? 2 : -2), 170, gy + (g % 2 ? -2 : 2), 256, gy);
        ctx.stroke();
      }
      const joint = ((y / plankH) * 97 + 40) % 256;
      ctx.strokeStyle = dark;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(joint, y);
      ctx.lineTo(joint, y + plankH);
      ctx.stroke();
    }
    const tex = this.trackTex(finalizeTexture(canvas, 2, 1));
    this.textureCache.set(key, tex);
    return tex;
  }

  wickerTexture(): THREE.CanvasTexture | null {
    const key = "wicker";
    if (this.textureCache.has(key)) return this.textureCache.get(key)!;
    const c = makeCanvas(128, 128);
    if (!c) {
      this.textureCache.set(key, null);
      return null;
    }
    const { canvas, ctx } = c;
    ctx.fillStyle = "#8c5c2d";
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 16) {
      for (let x = 0; x < 128; x += 16) {
        const even = ((x + y) / 16) % 2 === 0;
        ctx.fillStyle = even ? "#b98448" : "#764920";
        ctx.fillRect(x + 1, y + 1, 14, 14);
        ctx.fillStyle = even ? "#d19d61" : "#5e3817";
        ctx.fillRect(x + 2, y + 3, 12, 4);
      }
    }
    const tex = this.trackTex(finalizeTexture(canvas, 3, 2));
    this.textureCache.set(key, tex);
    return tex;
  }

  balloonGoreTexture(): THREE.CanvasTexture | null {
    const key = "balloon-gores";
    if (this.textureCache.has(key)) return this.textureCache.get(key)!;
    const c = makeCanvas(512, 256);
    if (!c) {
      this.textureCache.set(key, null);
      return null;
    }
    const { canvas, ctx } = c;
    const colors = ["#e63946", "#f4a261", "#ffd166", "#2a9d8f", "#1d70b8", "#e76f51", "#f4f1de", "#0ea5e9"];
    const stripeW = 512 / 16;
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(i * stripeW, 0, stripeW + 1, 256);
    }
    // Decorative horizontal zig-zag belly band
    ctx.fillStyle = "#1d3557";
    ctx.fillRect(0, 114, 512, 22);
    ctx.fillStyle = "#ffd166";
    for (let x = 0; x < 512; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 125);
      ctx.lineTo(x + 16, 116);
      ctx.lineTo(x + 32, 125);
      ctx.lineTo(x + 16, 134);
      ctx.closePath();
      ctx.fill();
    }
    const tex = this.trackTex(finalizeTexture(canvas, 1, 1));
    this.textureCache.set(key, tex);
    return tex;
  }

  solarCellTexture(): THREE.CanvasTexture | null {
    const key = "solar-cell";
    if (this.textureCache.has(key)) return this.textureCache.get(key)!;
    const c = makeCanvas(256, 256);
    if (!c) {
      this.textureCache.set(key, null);
      return null;
    }
    const { canvas, ctx } = c;
    const grad = ctx.createLinearGradient(0, 0, 256, 256);
    grad.addColorStop(0, "#7c4d1e");
    grad.addColorStop(0.5, "#b87a2e");
    grad.addColorStop(1, "#693f16");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "#f2cf7e";
    ctx.lineWidth = 2;
    for (let i = 0; i <= 256; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(256, i);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(255,220,140,0.35)";
    ctx.lineWidth = 1;
    for (let i = 16; i < 256; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();
    }
    const tex = this.trackTex(finalizeTexture(canvas, 2, 1));
    this.textureCache.set(key, tex);
    return tex;
  }

  heatTileTexture(): THREE.CanvasTexture | null {
    const key = "heat-tiles";
    if (this.textureCache.has(key)) return this.textureCache.get(key)!;
    const c = makeCanvas(256, 256);
    if (!c) {
      this.textureCache.set(key, null);
      return null;
    }
    const { canvas, ctx } = c;
    ctx.fillStyle = "#181a1f";
    ctx.fillRect(0, 0, 256, 256);
    let seed = 77;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    const tw = 32;
    const th = 24;
    for (let r = 0; r < 12; r++) {
      const offset = r % 2 === 0 ? 0 : tw / 2;
      for (let col = -1; col < 9; col++) {
        const shade = Math.floor(20 + rand() * 20);
        ctx.fillStyle = `rgb(${shade},${shade + 2},${shade + 5})`;
        ctx.fillRect(col * tw + offset + 1, r * th + 1, tw - 2, th - 2);
      }
    }
    const tex = this.trackTex(finalizeTexture(canvas, 3, 2));
    this.textureCache.set(key, tex);
    return tex;
  }

  windowRowsTexture(bg = "#f8fafc", count = 18, rows = 1, winColor = "#1f344c"): THREE.CanvasTexture | null {
    const key = `win|${bg}|${count}|${rows}|${winColor}`;
    if (this.textureCache.has(key)) return this.textureCache.get(key)!;
    const c = makeCanvas(512, 128);
    if (!c) {
      this.textureCache.set(key, null);
      return null;
    }
    const { canvas, ctx } = c;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 128);
    const cellW = 512 / count;
    const rowH = 128 / (rows + 1);
    for (let r = 0; r < rows; r++) {
      const wy = rowH * (r + 0.6);
      const wh = Math.min(24, rowH * 0.56);
      for (let i = 0; i < count; i++) {
        const wx = i * cellW + cellW * 0.25;
        const ww = cellW * 0.5;
        ctx.fillStyle = winColor;
        ctx.beginPath();
        ctx.roundRect(wx, wy, ww, wh, 4);
        ctx.fill();
        ctx.fillStyle = "rgba(180,220,255,0.28)";
        ctx.fillRect(wx + 2, wy + 2, ww * 0.45, wh * 0.35);
      }
    }
    const tex = this.trackTex(finalizeTexture(canvas, 1, 1));
    this.textureCache.set(key, tex);
    return tex;
  }

  dispose() {
    for (const m of this.materials) m.dispose();
    for (const t of this.textures) t.dispose();
    this.materials = [];
    this.textures = [];
    this.paintCache.clear();
    this.metalCache.clear();
    this.fabricCache.clear();
    this.emissiveCache.clear();
    this.textureCache.clear();
  }
}
