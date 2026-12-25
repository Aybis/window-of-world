import * as THREE from "three";

export interface ContactShadowOptions {
  width: number;
  depth: number;
  groundY?: number;
  opacity?: number;
  color?: string;
}

/**
 * Generates a soft baked elliptical contact shadow mesh with zero extra
 * shadow-map render passes — crucial for smooth 60fps on mobile devices.
 */
export function createContactShadow({
  width,
  depth,
  groundY = 0,
  opacity = 0.44,
  color = "#0e1726",
}: ContactShadowOptions): THREE.Mesh {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const c = new THREE.Color(color);
    const r = Math.round(c.r * 255);
    const g = Math.round(c.g * 255);
    const b = Math.round(c.b * 255);

    const half = size / 2;
    const grad = ctx.createRadialGradient(half, half, size * 0.08, half, half, half);
    grad.addColorStop(0.0, `rgba(${r},${g},${b},${(opacity * 1.15).toFixed(3)})`);
    grad.addColorStop(0.38, `rgba(${r},${g},${b},${(opacity * 0.85).toFixed(3)})`);
    grad.addColorStop(0.7, `rgba(${r},${g},${b},${(opacity * 0.32).toFixed(3)})`);
    grad.addColorStop(1.0, `rgba(${r},${g},${b},0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  const padW = Math.max(0.6, width * 1.28);
  const padD = Math.max(0.6, depth * 1.28);
  const geo = new THREE.PlaneGeometry(padW, padD);
  geo.rotateX(-Math.PI / 2);

  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    opacity: 1,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = "contact-shadow";
  mesh.position.y = groundY + 0.008;
  mesh.renderOrder = 1;
  return mesh;
}
