import * as THREE from "three";
import type { SpecimenRow } from "@/db/schema";

const TAU = Math.PI * 2;

export interface BuiltNatureModel {
  group: THREE.Group;
  update?: (t: number, dt: number) => void;
  dispose: () => void;
}

const NATURE_SLUGS = new Set([
  "leaf-section",
  "angiosperm-flower",
  "root-system",
  "woody-stem",
  "plant-cell",
  "fern-frond",
  "pine-cone",
  "cushion-moss",
  "venus-flytrap",
  "giant-kelp",
  "hydrothermal-vent",
  "mangrove-roots",
  "bioluminescent-bay",
  "queen-of-night",
  "firefly-grove",
  "ghost-fungus",
  "glowworm-cave",
  "night-water-lily",
  "aurora-borealis",
]);

export function isNature3DSpecimen(specimen: SpecimenRow): boolean {
  return NATURE_SLUGS.has(specimen.slug);
}

function woodRingTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#e6c391";
  ctx.fillRect(0, 0, 256, 256);
  for (let r = 120; r > 6; r -= 10) {
    ctx.beginPath();
    ctx.arc(128, 128, r, 0, TAU);
    ctx.fillStyle = r % 20 === 0 ? "#c8965d" : "#e8c897";
    ctx.fill();
    ctx.strokeStyle = "#8a5a2b";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildNature3DModel(specimen: SpecimenRow): BuiltNatureModel {
  const group = new THREE.Group();
  const mats: THREE.Material[] = [];
  const texs: THREE.Texture[] = [];
  const track = <T extends THREE.Material>(m: T): T => {
    mats.push(m);
    return m;
  };
  let update: ((t: number, dt: number) => void) | undefined;

  const slug = specimen.slug;

  if (slug === "angiosperm-flower") {
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.16, 1.55, 16),
      track(new THREE.MeshStandardMaterial({ color: "#2d9c5a", roughness: 0.68 })),
    );
    stem.position.y = -0.78;
    group.add(stem);

    for (const s of [-1, 1]) {
      const leaf = new THREE.Mesh(
        new THREE.SphereGeometry(0.38, 16, 10),
        track(new THREE.MeshStandardMaterial({ color: "#34b566", roughness: 0.55 })),
      );
      leaf.scale.set(1.4, 0.18, 0.65);
      leaf.position.set(s * 0.52, -0.72, 0.08);
      leaf.rotation.z = s * 0.45;
      group.add(leaf);
    }

    const head = new THREE.Group();
    head.position.y = 0.25;
    const petalMat = track(
      new THREE.MeshPhysicalMaterial({ color: "#fb7185", roughness: 0.42, clearcoat: 0.25, sheen: 0.5 }),
    );
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.46, 18, 12), petalMat);
      p.scale.set(0.56, 0.14, 1.25);
      p.position.set(Math.cos(a) * 0.68, Math.sin(a * 2) * 0.04, Math.sin(a) * 0.68);
      p.rotation.y = -a + Math.PI / 2;
      p.rotation.x = -0.28;
      head.add(p);
    }
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 18, 14),
      track(new THREE.MeshStandardMaterial({ color: "#facc15", roughness: 0.6 })),
    );
    core.scale.set(1, 0.65, 1);
    head.add(core);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      const st = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.025, 0.52, 8),
        track(new THREE.MeshStandardMaterial({ color: "#f59e0b" })),
      );
      st.position.set(Math.cos(a) * 0.28, 0.24, Math.sin(a) * 0.28);
      st.rotation.z = -Math.cos(a) * 0.42;
      st.rotation.x = Math.sin(a) * 0.42;
      head.add(st);
    }
    group.add(head);
    update = (t) => {
      head.rotation.z = Math.sin(t * 1.1) * 0.05;
    };
  } else if (slug === "woody-stem") {
    const ringTex = woodRingTexture();
    texs.push(ringTex);
    const bark = new THREE.Mesh(
      new THREE.CylinderGeometry(1.12, 1.18, 1.38, 32, 1, true),
      track(new THREE.MeshStandardMaterial({ color: "#6d4528", roughness: 0.92, side: THREE.DoubleSide })),
    );
    const cap = new THREE.Mesh(
      new THREE.CircleGeometry(1.12, 32).rotateX(-Math.PI / 2),
      track(new THREE.MeshStandardMaterial({ map: ringTex, roughness: 0.72 })),
    );
    cap.position.y = 0.69;
    const base = cap.clone();
    base.rotation.x = Math.PI;
    base.position.y = -0.69;
    group.add(bark, cap, base);
    group.rotation.x = 0.36;
  } else if (slug === "leaf-section") {
    const layers: Array<[number, number, string]> = [
      [0.54, 0.14, "#15803d"],
      [0.24, 0.42, "#22c55e"],
      [-0.22, 0.44, "#4ade80"],
      [-0.5, 0.14, "#86efac"],
    ];
    for (const [y, h, c] of layers) {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(2.35, h, 1.35),
        track(new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.45, clearcoat: y > 0.4 ? 0.6 : 0.1 })),
      );
      m.position.y = y;
      group.add(m);
    }
    const vein = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 1.48, 20).rotateX(Math.PI / 2),
      track(new THREE.MeshStandardMaterial({ color: "#d97706", roughness: 0.5 })),
    );
    group.add(vein);
  } else if (slug === "plant-cell") {
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 1.55, 1.45),
      track(new THREE.MeshPhysicalMaterial({ color: "#4ade80", transparent: true, opacity: 0.3, roughness: 0.25, clearcoat: 0.6 })),
    );
    const vac = new THREE.Mesh(
      new THREE.SphereGeometry(0.56, 22, 18),
      track(new THREE.MeshPhysicalMaterial({ color: "#38bdf8", transparent: true, opacity: 0.72, roughness: 0.15 })),
    );
    vac.scale.set(1.25, 0.85, 0.88);
    vac.position.set(-0.24, -0.05, 0);
    const nuc = new THREE.Mesh(
      new THREE.SphereGeometry(0.3, 20, 16),
      track(new THREE.MeshStandardMaterial({ color: "#7c3aed", roughness: 0.45 })),
    );
    nuc.position.set(0.65, 0.25, 0.15);
    group.add(wall, vac, nuc);
    const chloros: THREE.Mesh[] = [];
    const cMat = track(new THREE.MeshStandardMaterial({ color: "#15803d", roughness: 0.4 }));
    for (const [cx, cy, cz] of [[0.45, -0.38, 0.38], [-0.58, 0.42, -0.25], [0.12, 0.46, -0.32], [-0.62, -0.34, 0.28]]) {
      const ch = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 10), cMat);
      ch.scale.set(1.45, 0.68, 0.85);
      ch.position.set(cx, cy, cz);
      group.add(ch);
      chloros.push(ch);
    }
    update = (t) => {
      chloros.forEach((c, i) => {
        c.position.y += Math.sin(t * 1.4 + i) * 0.0012;
      });
    };
  } else if (slug === "aurora-borealis") {
    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 28, 22),
      track(new THREE.MeshStandardMaterial({ color: "#1e3a8a", roughness: 0.65 })),
    );
    globe.position.y = -0.4;
    group.add(globe);
    const ribbons: THREE.Mesh[] = [];
    for (const [r, y, col] of [[0.82, 0.68, "#34d399"], [0.68, 0.86, "#818cf8"], [0.95, 0.56, "#2dd4bf"]] as const) {
      const m = new THREE.Mesh(
        new THREE.TorusGeometry(r, 0.11, 14, 48),
        track(new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.68 })),
      );
      m.rotation.x = Math.PI / 2 - 0.18;
      m.position.y = y;
      group.add(m);
      ribbons.push(m);
    }
    update = (t) => {
      ribbons.forEach((rb, i) => {
        rb.rotation.z = t * (0.28 + i * 0.14);
        rb.position.y = 0.58 + i * 0.16 + Math.sin(t * 1.8 + i) * 0.06;
      });
    };
  } else if (slug === "giant-kelp" || slug === "mangrove-roots" || slug === "root-system") {
    const stemMat = track(new THREE.MeshStandardMaterial({ color: slug === "giant-kelp" ? "#15803d" : "#8c5a32", roughness: 0.7 }));
    const bladeMat = track(new THREE.MeshStandardMaterial({ color: "#22c55e", roughness: 0.48 }));
    const strands: THREE.Group[] = [];
    for (let i = 0; i < 4; i++) {
      const strand = new THREE.Group();
      const s = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 2.2, 10), stemMat);
      strand.add(s);
      if (slug === "giant-kelp") {
        for (let b = 0; b < 5; b++) {
          const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), bladeMat);
          leaf.scale.set(1.6, 0.25, 0.6);
          leaf.position.set((b % 2 === 0 ? 1 : -1) * 0.28, -0.7 + b * 0.36, 0);
          strand.add(leaf);
        }
      }
      strand.position.set((i - 1.5) * 0.45, 0, (i % 2) * 0.35 - 0.18);
      strand.rotation.z = slug === "root-system" ? (i - 1.5) * 0.26 : 0;
      group.add(strand);
      strands.push(strand);
    }
    if (slug === "giant-kelp") {
      update = (t) => {
        strands.forEach((s, i) => {
          s.rotation.z = Math.sin(t * 1.3 + i) * 0.12;
        });
      };
    }
  } else if (slug === "hydrothermal-vent") {
    const chimney = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.85, 1.85, 18),
      track(new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.94 })),
    );
    group.add(chimney);
    const plume: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const p = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 10, 8),
        track(new THREE.MeshStandardMaterial({ color: "#475569", transparent: true, opacity: 0.65 })),
      );
      group.add(p);
      plume.push(p);
    }
    update = (t) => {
      plume.forEach((p, i) => {
        const ph = (t * 0.55 + i / 6) % 1;
        p.position.set(Math.sin(t + i) * 0.12, 0.95 + ph * 1.45, Math.cos(t + i) * 0.08);
        p.scale.setScalar(0.6 + ph * 1.6);
      });
    };
  } else {
    // Rich glowing organic cluster for firefly-grove, ghost-fungus, glowworm-cave, queen-of-night, etc.
    const base = new THREE.Mesh(
      new THREE.SphereGeometry(0.62, 18, 12),
      track(new THREE.MeshStandardMaterial({ color: specimen.modelConfig.primaryColor, roughness: 0.62 })),
    );
    base.scale.set(1.25, 0.62, 1.0);
    base.position.y = -0.35;
    group.add(base);
    const orbs: THREE.Mesh[] = [];
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU;
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.22 + (i % 2) * 0.1, 14, 12),
        track(
          new THREE.MeshStandardMaterial({
            color: specimen.modelConfig.secondaryColor ?? "#5eead4",
            emissive: specimen.modelConfig.emissiveColor ?? specimen.accentColor,
            emissiveIntensity: 0.55,
            roughness: 0.35,
          }),
        ),
      );
      orb.position.set(Math.cos(a) * 0.68, 0.18 + (i % 3) * 0.24, Math.sin(a) * 0.55);
      group.add(orb);
      orbs.push(orb);
    }
    update = (t) => {
      orbs.forEach((o, i) => {
        o.position.y += Math.sin(t * 1.8 + i) * 0.0018;
      });
    };
  }

  return {
    group,
    update,
    dispose() {
      mats.forEach((m) => m.dispose());
      texs.forEach((t) => t.dispose());
    },
  };
}
