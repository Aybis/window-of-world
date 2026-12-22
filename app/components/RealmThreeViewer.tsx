"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Check, Layers3, RotateCcw, Search, Sparkles, X } from "lucide-react";
import type { ModelConfig, SpecimenHotspot, SpecimenRow } from "@/db/schema";
import { AnimalBook } from "./AnimalBook";
import { animalModel, isAnimal } from "../lib/three/animalModels";
import { getWorldUi } from "../i18n/worlds";

type Props = {
  specimen: SpecimenRow;
  autoRotate: boolean;
  onAutoRotate: (enabled: boolean) => void;
  quizActive: boolean;
  onQuizExit: () => void;
  localeCode?: string;
};

const TAU = Math.PI * 2;

function dotTexture(hex: string) {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const c = size / 2;
  const color = new THREE.Color(hex);
  const r = Math.round(color.r * 255);
  const g = Math.round(color.g * 255);
  const b = Math.round(color.b * 255);

  const halo = ctx.createRadialGradient(c, c, size * 0.28, c, c, size * 0.5);
  halo.addColorStop(0, `rgba(${r},${g},${b},0.48)`);
  halo.addColorStop(0.55, `rgba(${r},${g},${b},0.16)`);
  halo.addColorStop(1, `rgba(${r},${g},${b},0)`);
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(c, c, c, 0, TAU);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(c, c, size * 0.28, 0, TAU);
  ctx.fillStyle = "rgba(255,253,249,0.96)";
  ctx.fill();

  ctx.beginPath();
  ctx.arc(c, c, size * 0.18, 0, TAU);
  ctx.fillStyle = `rgb(${r},${g},${b})`;
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function planetTexture(config: ModelConfig): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const primary = config.primaryColor;
  const secondary = config.secondaryColor ?? primary;

  ctx.fillStyle = primary;
  ctx.fillRect(0, 0, 512, 256);

  if (config.pattern === "earth") {
    ctx.fillStyle = secondary;
    const blobs = [
      [110, 95, 52, 34],
      [145, 155, 32, 44],
      [265, 88, 56, 36],
      [285, 145, 34, 42],
      [375, 110, 62, 38],
      [415, 175, 30, 22],
    ];
    for (const [x, y, rx, ry] of blobs) {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0.3, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = "rgba(255,255,255,0.34)";
    for (let i = 0; i < 16; i += 1) {
      ctx.beginPath();
      ctx.ellipse((i * 73) % 512, 24 + ((i * 39) % 210), 42, 8, 0.1, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = "#f4f7fb";
    ctx.fillRect(0, 0, 512, 16);
    ctx.fillRect(0, 240, 512, 16);
  } else if (config.pattern === "mars" || config.pattern === "mercury" || config.pattern === "pluto") {
    ctx.fillStyle = secondary;
    for (let i = 0; i < 28; i += 1) {
      ctx.globalAlpha = 0.28;
      ctx.beginPath();
      ctx.arc((i * 89) % 512, 36 + ((i * 53) % 184), 10 + (i % 5) * 7, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (config.pattern === "mars") {
      ctx.fillStyle = "#f4f1ea";
      ctx.fillRect(0, 0, 512, 14);
      ctx.fillRect(0, 242, 512, 14);
    } else if (config.pattern === "pluto") {
      ctx.fillStyle = "#f2eadc";
      ctx.beginPath();
      ctx.ellipse(275, 134, 52, 42, 0.2, 0, TAU);
      ctx.fill();
    }
  } else if (config.pattern === "sun") {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#ffcf4d");
    grad.addColorStop(0.5, primary);
    grad.addColorStop(1, "#ffcf4d");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = secondary;
    for (let i = 0; i < 40; i += 1) {
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.arc((i * 67) % 512, (i * 43) % 256, 8 + (i % 4) * 5, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (config.pattern === "venus") {
    for (let i = 0; i < 16; i += 1) {
      ctx.fillStyle = i % 2 === 0 ? primary : secondary;
      ctx.globalAlpha = 0.65;
      ctx.beginPath();
      ctx.ellipse(256, i * 16 + 8, 280, 14, (i % 3 - 1) * 0.05, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else {
    // Banded gas/ice giant (Jupiter, Saturn, Uranus, Neptune)
    const bands = 14;
    for (let i = 0; i < bands; i += 1) {
      const y = (i / bands) * 256;
      const h = 256 / bands + 1;
      ctx.fillStyle = i % 2 === 0 ? primary : secondary;
      ctx.globalAlpha = 0.75 + (i % 3) * 0.08;
      ctx.fillRect(0, y, 512, h);
    }
    ctx.globalAlpha = 1;
    if (config.pattern === "jupiter" && config.accentColor) {
      ctx.fillStyle = config.accentColor;
      ctx.beginPath();
      ctx.ellipse(310, 158, 36, 20, 0, 0, TAU);
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function buildProceduralSpecimen(specimen: SpecimenRow): THREE.Group {
  const root = new THREE.Group();
  const cfg = specimen.modelConfig;
  const primary = new THREE.Color(cfg.primaryColor);
  const secondary = new THREE.Color(cfg.secondaryColor ?? cfg.primaryColor);
  const accent = new THREE.Color(cfg.accentColor ?? specimen.accentColor);
  const emissive = cfg.emissiveColor ? new THREE.Color(cfg.emissiveColor) : new THREE.Color(0x000000);

  const stdMat = (color: THREE.ColorRepresentation, roughness = 0.52, metalness = 0.05) =>
    new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness,
      emissive: cfg.emissiveColor ? emissive : 0x000000,
      emissiveIntensity: cfg.emissiveColor ? 0.28 : 0,
    });

  if (specimen.archetype === "planet") {
    const tex = planetTexture(cfg);
    const isSun = cfg.pattern === "sun";
    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(1.24, 48, 36),
      isSun
        ? new THREE.MeshBasicMaterial({ map: tex })
        : new THREE.MeshStandardMaterial({ map: tex, roughness: 0.65, metalness: 0.04 }),
    );
    globe.rotation.z = cfg.pattern === "uranus" ? 1.55 : 0.22;
    root.add(globe);

    if (isSun) {
      const flare1 = new THREE.Mesh(
        new THREE.TorusGeometry(1.42, 0.03, 12, 48),
        new THREE.MeshBasicMaterial({ color: "#ff9933", transparent: true, opacity: 0.55 }),
      );
      flare1.rotation.set(0.6, 0.4, 0.2);
      const flare2 = new THREE.Mesh(
        new THREE.TorusGeometry(1.52, 0.025, 12, 48),
        new THREE.MeshBasicMaterial({ color: "#ffdd66", transparent: true, opacity: 0.42 }),
      );
      flare2.rotation.set(-0.7, 0.8, -0.3);
      root.add(flare1, flare2);
    }

    if (cfg.atmosphereColor) {
      const atmo = new THREE.Mesh(
        new THREE.SphereGeometry(1.31, 40, 32),
        new THREE.MeshBasicMaterial({
          color: cfg.atmosphereColor,
          transparent: true,
          opacity: 0.14,
          side: THREE.BackSide,
          depthWrite: false,
        }),
      );
      root.add(atmo);
    }

    if (cfg.hasRings) {
      const ringGroup = new THREE.Group();
      ringGroup.rotation.x = Math.PI / 2 - (cfg.ringTilt ?? 0.42);
      ringGroup.rotation.y = 0.24;
      const outer = new THREE.Mesh(
        new THREE.RingGeometry(1.62, 2.45, 72),
        new THREE.MeshStandardMaterial({
          color: cfg.ringColor ?? "#e6d3a7",
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.78,
          roughness: 0.7,
        }),
      );
      const inner = new THREE.Mesh(
        new THREE.RingGeometry(1.38, 1.56, 72),
        new THREE.MeshStandardMaterial({
          color: cfg.secondaryColor ?? "#c7ad78",
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.55,
          roughness: 0.7,
        }),
      );
      ringGroup.add(outer, inner);
      root.add(ringGroup);
    }

    if (cfg.hasMoon) {
      const moon = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 24, 18),
        stdMat(cfg.moonColor ?? "#d9d4c7", 0.85, 0),
      );
      moon.position.set(1.62, 0.45, 0.4);
      root.add(moon);
    }
    return root;
  }

  if (specimen.archetype === "constellation") {
    const cage = new THREE.Mesh(
      new THREE.SphereGeometry(1.42, 18, 12),
      new THREE.MeshBasicMaterial({ color: "#4e5c8a", wireframe: true, transparent: true, opacity: 0.14 }),
    );
    root.add(cage);

    const stars = cfg.stars ?? [];
    for (const star of stars) {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(star.size, 20, 16),
        new THREE.MeshBasicMaterial({ color: star.color }),
      );
      mesh.position.set(star.x, star.y, star.z);
      root.add(mesh);

      const halo = new THREE.Mesh(
        new THREE.SphereGeometry(star.size * 1.9, 16, 12),
        new THREE.MeshBasicMaterial({ color: star.color, transparent: true, opacity: 0.24, depthWrite: false }),
      );
      halo.position.copy(mesh.position);
      root.add(halo);
    }

    const linePoints: THREE.Vector3[] = [];
    for (const [a, b] of cfg.edges ?? []) {
      const sa = stars[a];
      const sb = stars[b];
      if (!sa || !sb) continue;
      linePoints.push(new THREE.Vector3(sa.x, sa.y, sa.z), new THREE.Vector3(sb.x, sb.y, sb.z));
    }
    if (linePoints.length) {
      const lineGeo = new THREE.BufferGeometry().setFromPoints(linePoints);
      const line = new THREE.LineSegments(
        lineGeo,
        new THREE.LineBasicMaterial({ color: cfg.primaryColor, transparent: true, opacity: 0.8 }),
      );
      root.add(line);
    }
    return root;
  }

  if (cfg.pattern === "leaf") {
    // Layered leaf cross-section slab
    const cuticleTop = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.12, 1.35), stdMat(secondary, 0.28));
    cuticleTop.position.y = 0.52;
    const palisade = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.42, 1.3), stdMat(primary, 0.55));
    palisade.position.y = 0.24;
    const spongy = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.44, 1.3), stdMat("#5ea36d", 0.68));
    spongy.position.y = -0.2;
    const lowerEpidermis = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.12, 1.35), stdMat(accent, 0.45));
    lowerEpidermis.position.y = -0.48;
    const vein = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.48, 24), stdMat("#d49b38", 0.48));
    vein.rotation.x = Math.PI / 2;
    vein.position.set(0.1, -0.02, 0);
    const stoma = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.06, 12, 24), stdMat("#89c27a", 0.45));
    stoma.rotation.x = Math.PI / 2;
    stoma.position.set(0.68, -0.54, 0.3);
    root.add(cuticleTop, palisade, spongy, lowerEpidermis, vein, stoma);
    return root;
  }

  if (cfg.pattern === "flower" || cfg.pattern === "cactus") {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 1.2, 18), stdMat(secondary, 0.65));
    stem.position.y = -0.78;
    root.add(stem);

    const receptacle = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 16), stdMat(secondary, 0.6));
    receptacle.position.y = -0.18;
    root.add(receptacle);

    const petalCount = cfg.pattern === "cactus" ? 12 : 7;
    for (let i = 0; i < petalCount; i += 1) {
      const angle = (i / petalCount) * TAU;
      const petal = new THREE.Mesh(new THREE.SphereGeometry(0.48, 20, 14), stdMat(primary, 0.42));
      petal.scale.set(0.58, 0.16, 1.28);
      petal.position.set(Math.cos(angle) * 0.72, 0.16 + (i % 2) * 0.08, Math.sin(angle) * 0.72);
      petal.rotation.y = -angle + Math.PI / 2;
      petal.rotation.x = -0.35;
      root.add(petal);
    }

    const pistil = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.9, 16), stdMat(accent, 0.45));
    pistil.position.y = 0.42;
    root.add(pistil);

    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * TAU;
      const stamen = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.65, 10), stdMat(accent, 0.45));
      stamen.position.set(Math.cos(a) * 0.34, 0.34, Math.sin(a) * 0.34);
      stamen.rotation.z = -Math.cos(a) * 0.35;
      stamen.rotation.x = Math.sin(a) * 0.35;
      root.add(stamen);
    }
    return root;
  }

  if (cfg.pattern === "stem") {
    const bark = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.12, 1.35, 36), stdMat(accent, 0.85));
    const sapwood = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.94, 1.38, 36), stdMat(secondary, 0.65));
    const cambium = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.96, 1.37, 36), stdMat("#6ba97c", 0.55));
    const heartwood = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.54, 1.4, 32), stdMat(primary, 0.65));
    root.add(bark, cambium, sapwood, heartwood);
    root.rotation.x = 0.25;
    return root;
  }

  if (cfg.pattern === "root" || cfg.pattern === "kelp" || cfg.pattern === "coral") {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.08, 2.35, 20), stdMat(primary, 0.68));
    root.add(base);
    const branchSpecs: Array<[number, number, number, number, number]> = [
      [-0.45, 0.35, 0.22, 0.85, 0.7],
      [0.48, 0.15, -0.2, -0.82, 0.8],
      [-0.38, -0.35, -0.25, 0.68, 0.72],
      [0.36, -0.62, 0.28, -0.65, 0.68],
      [0.08, 0.72, 0.32, 0.42, 0.62],
    ];
    for (const [x, y, z, rz, len] of branchSpecs) {
      const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.03, len, 14), stdMat(secondary, 0.6));
      branch.position.set(x, y, z);
      branch.rotation.z = rz;
      root.add(branch);
      if (cfg.pattern === "kelp") {
        const blade = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), stdMat(secondary, 0.5));
        blade.scale.set(0.45, 1.2, 0.25);
        blade.position.set(x * 1.45, y + 0.18, z * 1.45);
        root.add(blade);
      }
    }
    return root;
  }

  if (cfg.pattern === "whale" || cfg.pattern === "shark" || cfg.pattern === "ray") {
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.75, 32, 24), stdMat(primary, 0.42, 0.08));
    body.scale.set(cfg.pattern === "ray" ? 1.2 : 1.95, cfg.pattern === "ray" ? 0.32 : 0.68, cfg.pattern === "ray" ? 2.15 : 0.66);
    root.add(body);

    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.68, 28, 20), stdMat(secondary, 0.5));
    belly.scale.set(cfg.pattern === "ray" ? 1.1 : 1.78, cfg.pattern === "ray" ? 0.24 : 0.45, cfg.pattern === "ray" ? 1.95 : 0.56);
    belly.position.y = -0.14;
    root.add(belly);

    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.15, 18), stdMat(accent, 0.48));
    tail.rotation.z = Math.PI / 2;
    tail.position.x = -1.25;
    root.add(tail);

    const finL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 0.95), stdMat(primary, 0.45));
    finL.position.set(0.2, -0.1, 0.72);
    finL.rotation.y = 0.35;
    const finR = finL.clone();
    finR.position.z = -0.72;
    finR.rotation.y = -0.35;
    root.add(finL, finR);

    if (cfg.pattern === "shark") {
      const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.68, 12), stdMat(primary, 0.45));
      dorsal.position.set(0.0, 0.62, 0);
      dorsal.rotation.z = 0.22;
      root.add(dorsal);
    }
    return root;
  }

  if (cfg.pattern === "octopus") {
    const mantle = new THREE.Mesh(new THREE.SphereGeometry(0.62, 28, 22), stdMat(primary, 0.45));
    mantle.scale.set(0.85, 1.2, 0.85);
    mantle.position.y = 0.48;
    root.add(mantle);
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * TAU;
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.03, 1.25, 14), stdMat(secondary, 0.48));
      arm.position.set(Math.cos(a) * 0.68, -0.38, Math.sin(a) * 0.68);
      arm.rotation.z = -Math.cos(a) * 0.65;
      arm.rotation.x = Math.sin(a) * 0.65;
      root.add(arm);
    }
    return root;
  }

  if (cfg.pattern === "nautilus") {
    const shell = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.34, 24, 48), stdMat(primary, 0.38));
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.44, 24, 20), stdMat(secondary, 0.45));
    root.add(shell, core);
    for (let i = 0; i < 10; i += 1) {
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.015, 0.72, 10), stdMat(accent, 0.55));
      t.position.set(0.72, -0.25 + (i - 5) * 0.06, (i % 3 - 1) * 0.16);
      t.rotation.z = -1.15;
      root.add(t);
    }
    return root;
  }

  if (cfg.pattern === "vent" || cfg.pattern === "mushroom" || cfg.pattern === "dinoflagellate" || cfg.pattern === "firefly") {
    const mound = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.55, 24), stdMat(primary, 0.85));
    mound.position.y = -0.15;
    root.add(mound);

    const orbCount = 14;
    for (let i = 0; i < orbCount; i += 1) {
      const a = (i / orbCount) * TAU;
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.1 + (i % 3) * 0.04, 16, 12),
        stdMat(secondary, 0.35),
      );
      orb.position.set(Math.cos(a) * (0.45 + (i % 2) * 0.35), -0.35 + (i % 5) * 0.28, Math.sin(a) * (0.45 + (i % 2) * 0.35));
      root.add(orb);
    }
    if (cfg.pattern === "mushroom") {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.88, 28, 16, 0, TAU, 0, Math.PI * 0.55), stdMat(primary, 0.45));
      cap.position.y = 0.38;
      root.add(cap);
    }
    return root;
  }

  if (cfg.pattern === "cell") {
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 1.45, 1.45),
      new THREE.MeshStandardMaterial({ color: primary, transparent: true, opacity: 0.32, roughness: 0.35 }),
    );
    const vacuole = new THREE.Mesh(
      new THREE.SphereGeometry(0.56, 24, 20),
      new THREE.MeshStandardMaterial({ color: secondary, transparent: true, opacity: 0.72, roughness: 0.2 }),
    );
    vacuole.scale.set(1.3, 0.85, 0.9);
    vacuole.position.set(-0.22, 0.0, 0.05);
    const nucleus = new THREE.Mesh(new THREE.SphereGeometry(0.28, 22, 18), stdMat(accent, 0.45));
    nucleus.position.set(0.62, 0.25, 0.12);
    root.add(wall, vacuole, nucleus);
    for (const [cx, cy, cz] of [[0.45, -0.38, 0.35], [-0.58, 0.44, -0.25], [0.1, 0.48, -0.35], [-0.65, -0.36, 0.28]]) {
      const chloroplast = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), stdMat("#2b7a3d", 0.4));
      chloroplast.scale.set(1.4, 0.7, 0.9);
      chloroplast.position.set(cx, cy, cz);
      root.add(chloroplast);
    }
    return root;
  }

  if (cfg.pattern === "fern" || cfg.pattern === "pinecone" || cfg.pattern === "moss" || cfg.pattern === "flytrap" || cfg.pattern === "anemone") {
    const base = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 16), stdMat(accent, 0.65));
    base.position.y = -0.52;
    root.add(base);
    const count = cfg.pattern === "pinecone" ? 16 : 12;
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * TAU;
      const frond = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.05, 12), stdMat(i % 2 === 0 ? primary : secondary, 0.48));
      const y = cfg.pattern === "pinecone" ? -0.35 + (i / count) * 1.15 : 0.1;
      const r = cfg.pattern === "pinecone" ? 0.34 : 0.56;
      frond.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      frond.rotation.z = -Math.cos(a) * 0.65;
      frond.rotation.x = Math.sin(a) * 0.65;
      root.add(frond);
    }
    return root;
  }

  if (cfg.pattern === "aurora") {
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.96, 36, 28), stdMat(primary, 0.6));
    globe.position.y = -0.38;
    root.add(globe);
    const curtain1 = new THREE.Mesh(
      new THREE.TorusGeometry(0.82, 0.14, 16, 48),
      new THREE.MeshBasicMaterial({ color: secondary, transparent: true, opacity: 0.75 }),
    );
    curtain1.rotation.x = Math.PI / 2 - 0.18;
    curtain1.position.y = 0.62;
    const curtain2 = new THREE.Mesh(
      new THREE.TorusGeometry(0.65, 0.1, 16, 48),
      new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.65 }),
    );
    curtain2.rotation.x = Math.PI / 2 + 0.14;
    curtain2.position.y = 0.78;
    root.add(curtain1, curtain2);
    return root;
  }

  if (cfg.pattern === "jellyfish") {
    const bell = new THREE.Mesh(
      new THREE.SphereGeometry(0.86, 32, 20, 0, TAU, 0, Math.PI * 0.52),
      new THREE.MeshStandardMaterial({ color: primary, transparent: true, opacity: 0.72, roughness: 0.25 }),
    );
    bell.position.y = 0.25;
    root.add(bell);
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * TAU;
      const gonad = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.035, 10, 20), stdMat(secondary, 0.4));
      gonad.rotation.x = Math.PI / 2;
      gonad.position.set(Math.cos(a) * 0.28, 0.56, Math.sin(a) * 0.28);
      root.add(gonad);
    }
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * TAU;
      const tentacle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.01, 1.3, 10), stdMat(accent, 0.45));
      tentacle.position.set(Math.cos(a) * 0.52, -0.35, Math.sin(a) * 0.52);
      root.add(tentacle);
    }
    return root;
  }

  if (cfg.pattern === "turtle") {
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.84, 28, 20, 0, TAU, 0, Math.PI * 0.55), stdMat(primary, 0.48));
    shell.scale.set(1.22, 0.75, 0.96);
    root.add(shell);
    const plastron = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.72, 0.14, 24), stdMat(secondary, 0.6));
    plastron.scale.set(1.2, 1, 0.92);
    plastron.position.y = -0.04;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 16), stdMat(accent, 0.5));
    head.position.set(1.08, 0.1, 0);
    root.add(plastron, head);
    for (const [fx, fz, ry] of [[0.45, 0.92, -0.45], [0.45, -0.92, 0.45], [-0.72, 0.62, -0.6], [-0.72, -0.62, 0.6]]) {
      const flipper = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.07, 0.26), stdMat(accent, 0.5));
      flipper.position.set(fx, -0.05, fz);
      flipper.rotation.y = ry;
      root.add(flipper);
    }
    return root;
  }

  if (cfg.pattern === "butterfly") {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 1.1, 14), stdMat(accent, 0.55));
    body.rotation.z = Math.PI / 2;
    root.add(body);
    for (const side of [1, -1]) {
      const forewing = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.04, 0.92), stdMat(primary, 0.42));
      forewing.position.set(0.18, 0.16, side * 0.62);
      forewing.rotation.x = side * 0.25;
      const hindwing = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.04, 0.68), stdMat(secondary, 0.42));
      hindwing.position.set(-0.34, 0.1, side * 0.48);
      hindwing.rotation.x = side * 0.2;
      root.add(forewing, hindwing);
    }
    return root;
  }

  if (cfg.pattern === "snake") {
    const coil = new THREE.Mesh(new THREE.TorusKnotGeometry(0.62, 0.14, 96, 16, 2, 3), stdMat(primary, 0.35));
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.42, 14), stdMat(secondary, 0.35));
    head.position.set(0.68, 0.48, 0.25);
    head.rotation.z = -1.2;
    root.add(coil, head);
    return root;
  }

  // Default sculpted wildlife / nocturnal creature silhouette (torso, head, ears/wings/limbs/tail)
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.68, 28, 22), stdMat(primary, 0.55));
  torso.scale.set(1.42, 0.82, 0.78);
  root.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 20), stdMat(secondary, 0.48));
  head.position.set(0.75, 0.38, 0);
  root.add(head);

  const earL = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.46, 14), stdMat(accent, 0.5));
  earL.position.set(0.68, 0.82, 0.24);
  const earR = earL.clone();
  earR.position.z = -0.24;
  root.add(earL, earR);

  const eyeGeo = new THREE.SphereGeometry(0.08, 14, 12);
  const eyeMat = new THREE.MeshBasicMaterial({ color: "#1c1814" });
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
  eyeL.position.set(0.98, 0.46, 0.22);
  const eyeR = eyeL.clone();
  eyeR.position.z = -0.22;
  root.add(eyeL, eyeR);

  if (cfg.pattern === "falcon" || cfg.pattern === "owl" || cfg.pattern === "bat" || cfg.pattern === "bee" || cfg.pattern === "penguin") {
    const wingGeo = new THREE.BoxGeometry(0.55, 0.08, 1.15);
    const wingL = new THREE.Mesh(wingGeo, stdMat(primary, 0.48));
    wingL.position.set(-0.05, 0.22, 0.82);
    wingL.rotation.x = 0.22;
    const wingR = wingL.clone();
    wingR.position.z = -0.82;
    wingR.rotation.x = -0.22;
    root.add(wingL, wingR);
  } else {
    const legGeo = new THREE.CylinderGeometry(0.11, 0.08, 0.78, 14);
    for (const [lx, lz] of [[0.45, 0.32], [0.45, -0.32], [-0.45, 0.32], [-0.45, -0.32]]) {
      const leg = new THREE.Mesh(legGeo, stdMat(accent, 0.65));
      leg.position.set(lx, -0.58, lz);
      root.add(leg);
    }
  }

  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.04, 0.95, 14), stdMat(accent, 0.58));
  tail.rotation.z = 1.2;
  tail.position.set(-1.05, 0.12, 0);
  root.add(tail);

  if (cfg.pattern === "elephant") {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.05, 0.95, 14), stdMat(primary, 0.6));
    trunk.position.set(1.12, 0.02, 0);
    trunk.rotation.z = -0.38;
    root.add(trunk);
  }
  if (cfg.pattern === "giraffe") {
    head.position.set(0.72, 1.38, 0);
    earL.position.set(0.68, 1.68, 0.22);
    earR.position.set(0.68, 1.68, -0.22);
    eyeL.position.set(0.92, 1.44, 0.2);
    eyeR.position.set(0.92, 1.44, -0.2);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 1.35, 16), stdMat(primary, 0.55));
    neck.position.set(0.55, 0.72, 0);
    neck.rotation.z = -0.18;
    root.add(neck);
  }

  return root;
}

function disposeGroup(group: THREE.Object3D) {
  group.traverse((child) => {
    if (child instanceof THREE.Mesh || child instanceof THREE.LineSegments || child instanceof THREE.Points || child instanceof THREE.Sprite) {
      if (!(child instanceof THREE.Sprite)) child.geometry?.dispose();
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      for (const m of mats) {
        if (!m) continue;
        Object.values(m).forEach((v) => {
          if (v instanceof THREE.Texture) v.dispose();
        });
        m.dispose();
      }
    }
  });
}

function shuffle<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function RealmThreeViewer({ specimen, autoRotate, onAutoRotate, quizActive, onQuizExit, localeCode = "en" }: Props) {
  const ui = getWorldUi(localeCode);
  const mountRef = useRef<HTMLDivElement>(null);
  const calloutRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const specimenGroupRef = useRef<THREE.Group | null>(null);
  const plinthRef = useRef<THREE.Mesh | null>(null);
  const markersRef = useRef<Array<{ hotspot: SpecimenHotspot; sprite: THREE.Sprite }>>([]);
  const selectedRef = useRef<SpecimenHotspot | null>(null);
  const quizActiveRef = useRef(quizActive);
  const autoRotateRef = useRef(autoRotate);
  const pickHandlerRef = useRef<(hotspot: SpecimenHotspot) => void>(() => {});

  const [selected, setSelected] = useState<SpecimenHotspot | null>(null);
  const [wireframe, setWireframe] = useState(false);

  const id = localeCode === "id";
  const sky = specimen.archetype === "planet" || specimen.archetype === "constellation";
  const animal = isAnimal(specimen);
  const [art, setArt] = useState(sky);
  const [fallback, setFallback] = useState(false);
  const [loading, setLoading] = useState(animal);
  const imageUrl = fallback || (art && !quizActive) || (!sky && !animal) ? specimen.modelConfig.imageUrl : undefined;

  const [tilt, setTilt] = useState({ rx: 0, ry: 0, zoom: 1 });
  const dragRef = useRef<{ active: boolean; x: number; y: number; rx: number; ry: number } | null>(null);

  // Quiz state
  const advance = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(advance.current), [quizActive]);
  const [quizSeed, setQuizSeed] = useState(0);
  const [quizStep, setQuizStep] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState<{ correct: boolean; picked: string; target: string } | null>(null);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const quizOrder = useMemo(() => shuffle(specimen.hotspots), [specimen.hotspots, quizSeed]);
  const quizTarget = quizOrder[quizStep];
  const quizDone = quizActive && quizStep >= quizOrder.length;

  useEffect(() => {
    quizActiveRef.current = quizActive;
  }, [quizActive]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
    if (controlsRef.current) controlsRef.current.autoRotate = autoRotate && !quizActive;
  }, [autoRotate, quizActive]);

  useEffect(() => {
    pickHandlerRef.current = (hotspot) => {
      if (!quizTarget || quizAnswer) return;
      const correct = hotspot.id === quizTarget.id;
      if (correct) setQuizScore((v) => v + 1);
      setQuizAnswer({ correct, picked: hotspot.label, target: quizTarget.label });
      advance.current = window.setTimeout(() => {
        setQuizAnswer(null);
        setQuizStep((v) => v + 1);
      }, correct ? 1100 : 2100);
    };
  });


  useEffect(() => {
    if (sky || animal || !imageUrl || !autoRotate || quizActive) return;
    let raf = 0;
    const start = performance.now();
    const loop = (now: number) => {
      raf = window.requestAnimationFrame(loop);
      if (dragRef.current?.active) return;
      const t = (now - start) * 0.001;
      setTilt((prev) => ({
        ...prev,
        ry: Math.sin(t * 0.75) * 11,
        rx: Math.cos(t * 0.55) * 4,
      }));
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [imageUrl, autoRotate, quizActive, sky, animal]);

  useEffect(() => {
    if (imageUrl) return;
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    } catch {
      const frame = requestAnimationFrame(() => setFallback(true));
      return () => cancelAnimationFrame(frame);
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(0, 0.9, 6.4);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 3.2;
    controls.maxDistance = 11;
    controls.autoRotate = autoRotateRef.current && !quizActiveRef.current;
    controls.autoRotateSpeed = animal ? 0.48 : 0.85;
    if (animal) controls.maxPolarAngle = Math.PI * .83;
    controlsRef.current = controls;

    scene.add(new THREE.AmbientLight(0xffffff, 0.65));
    scene.add(new THREE.HemisphereLight(0xfff8ee, 0x262936, 0.8));
    const key = new THREE.DirectionalLight(0xfff6eb, 2.8);
    key.position.set(4.5, 6, 6);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x9bc4ff, 1.2);
    rim.position.set(-4, 2.5, -5);
    scene.add(rim);

    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 1.9, 0.24, 48),
      new THREE.MeshStandardMaterial({ color: 0xead7c1, roughness: 0.78, metalness: 0 }),
    );
    plinth.position.y = -1.85;
    plinthRef.current = plinth;
    scene.add(plinth);

    const starPos = new Float32Array(animal ? 0 : 120 * 3);
    for (let i = 0; i < starPos.length; i += 3) {
      starPos[i] = (Math.random() - 0.5) * 14;
      starPos[i + 1] = (Math.random() - 0.5) * 9;
      starPos[i + 2] = (Math.random() - 0.5) * 8 - 2;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    if (!animal) scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xd4dcff, size: 0.035, transparent: true, opacity: 0.45 })));

    const resize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(Math.PI / 10) / Math.min(1, camera.aspect * .94)));
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const sprites = markersRef.current.map((m) => m.sprite);
      const hits = raycaster.intersectObjects(sprites, false);
      if (hits.length) {
        const match = markersRef.current.find((m) => m.sprite === hits[0].object);
        if (match) {
          if (quizActiveRef.current) {
            pickHandlerRef.current(match.hotspot);
          } else {
            const next = selectedRef.current?.id === match.hotspot.id ? null : match.hotspot;
            selectedRef.current = next;
            setSelected(next);
          }
          return;
        }
      }
      if (!quizActiveRef.current) {
        selectedRef.current = null;
        setSelected(null);
      }
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    let raf = 0;
    const projected = new THREE.Vector3();
    let hidden = typeof document !== "undefined" ? document.hidden : false;
    const tick = () => {
      if (hidden) {
        raf = 0;
        return;
      }
      raf = window.requestAnimationFrame(tick);
      if (container.parentElement?.querySelector("dialog[open]")) return;
      controls.autoRotate = autoRotateRef.current && !quizActiveRef.current && !selectedRef.current;
      controls.update();
      renderer.render(scene, camera);

      const sel = selectedRef.current;
      const callout = calloutRef.current;
      if (sel && callout && specimenGroupRef.current) {
        const marker = markersRef.current.find((m) => m.hotspot.id === sel.id);
        if (marker) {
          marker.sprite.getWorldPosition(projected);
          projected.project(camera);
          const x = (projected.x * 0.5 + 0.5) * container.clientWidth;
          const y = (-projected.y * 0.5 + 0.5) * container.clientHeight;
          callout.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
          callout.dataset.side = projected.x > 0 ? "left" : "right";
        }
      }
    };
    const onVisibility = () => {
      hidden = document.hidden;
      if (!hidden && !raf) tick();
    };
    document.addEventListener("visibilitychange", onVisibility);
    tick();

    return () => {
      window.cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibility);
      ro.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      controls.dispose();
      disposeGroup(scene);
      renderer.dispose();
      renderer.domElement.remove();
      sceneRef.current = null;
      cameraRef.current = null;
      controlsRef.current = null;
      specimenGroupRef.current = null;
      plinthRef.current = null;
    };
  }, [imageUrl, animal]);

  // Swap procedural specimen whenever specimen changes
  useEffect(() => {
    if (imageUrl) return;
    const scene = sceneRef.current;
    if (!scene) return;

    if (specimenGroupRef.current) {
      scene.remove(specimenGroupRef.current);
      disposeGroup(specimenGroupRef.current);
      specimenGroupRef.current = null;
    }
    markersRef.current = [];
    selectedRef.current = null;

    let cancelled = false;
    const model = animal ? animalModel(specimen) : Promise.resolve({group: buildProceduralSpecimen(specimen), spots: []});
    model.then(({group, spots}) => {
      if (cancelled) {
        disposeGroup(group);
        return;
      }
      setLoading(false);
      setWireframe(false);
      specimenGroupRef.current = group;
      scene.add(group);
      if (plinthRef.current) plinthRef.current.visible = !specimen.modelConfig.darkStage;
      specimen.hotspots.forEach((hotspot, index) => {
        const sprite = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: dotTexture(hotspot.color),
            transparent: true,
            depthWrite: false,
            depthTest: false,
            sizeAttenuation: false,
          }),
        );
        sprite.position.set(...(spots[index] ?? hotspot.position));
        sprite.scale.setScalar(.051);
        sprite.renderOrder = 20;
        group.add(sprite);
        markersRef.current.push({ hotspot, sprite });
      });
    }).catch(() => {
      if (!cancelled) setFallback(true);
    });
    return () => { cancelled = true; };
  }, [specimen, imageUrl, animal]);

  useEffect(() => {
    specimenGroupRef.current?.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        for (const m of mats) {
          if ("wireframe" in m) m.wireframe = wireframe;
        }
      }
    });
  }, [wireframe]);

  const attachCallout = useCallback((node: HTMLDivElement | null) => {
    calloutRef.current = node;
  }, []);

  const zoom = (delta: number) => {
    if (imageUrl) {
      setTilt((prev) => ({
        ...prev,
        zoom: THREE.MathUtils.clamp(prev.zoom + (delta < 0 ? 0.18 : -0.18), 0.8, 1.75),
      }));
      return;
    }
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;
    const dir = camera.position.clone().sub(controls.target);
    const nextDist = THREE.MathUtils.clamp(dir.length() + delta, 3.2, 11);
    dir.setLength(nextDist);
    camera.position.copy(controls.target).add(dir);
  };

  const resetView = () => {
    if (imageUrl) {
      setTilt({ rx: 0, ry: 0, zoom: 1 });
      setSelected(null);
      return;
    }
    cameraRef.current?.position.set(0, 0.9, 6.4);
    controlsRef.current?.target.set(0, 0, 0);
    setWireframe(false);
    selectedRef.current = null;
    setSelected(null);
  };

  const isDark = sky || (Boolean(specimen.modelConfig.darkStage) && !imageUrl);

  return (
    <section
      className={`viewer-shell ${isDark ? "dark-stage" : ""}`}
      aria-label={specimen.name}
    >
      <div className="viewer-glow" style={{ "--organ-accent": specimen.accentColor } as React.CSSProperties} />
      {imageUrl ? (
        <div
          className={`studio-3d-stage ${sky ? "sky-art" : ""}`}
          onPointerDown={(e) => {
            if (sky || (e.target as HTMLElement).closest("button")) return;
            dragRef.current = { active: true, x: e.clientX, y: e.clientY, rx: tilt.rx, ry: tilt.ry };
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            const drag = dragRef.current;
            if (!drag?.active) return;
            const dx = e.clientX - drag.x;
            const dy = e.clientY - drag.y;
            setTilt((prev) => ({
              ...prev,
              ry: THREE.MathUtils.clamp(drag.ry + dx * 0.18, -28, 28),
              rx: THREE.MathUtils.clamp(drag.rx - dy * 0.14, -20, 20),
            }));
          }}
          onPointerUp={() => {
            if (dragRef.current) dragRef.current.active = false;
          }}
          onWheel={(e) => {
            e.preventDefault();
            setTilt((prev) => ({
              ...prev,
              zoom: THREE.MathUtils.clamp(prev.zoom - e.deltaY * 0.001, 0.8, 1.75),
            }));
          }}
        >
          {!sky && <div className="studio-plinth" aria-hidden />}
          <div
            className="studio-specimen-rig studio-specimen-blend"
            style={{
              transform: `perspective(1100px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) scale(${tilt.zoom.toFixed(3)})`,
            }}
          >
            <img
              src={imageUrl}
              alt={specimen.name}
              className="studio-specimen-img"
              decoding="async"
              draggable={false}
            />
          </div>
          <div
            className="studio-specimen-rig studio-hotspot-layer" hidden={sky && !fallback}
            style={{
              transform: `perspective(1100px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) scale(${tilt.zoom.toFixed(3)})`,
            }}
          >
            {specimen.hotspots.map((hotspot) => {
              const leftPct = THREE.MathUtils.clamp(50 + hotspot.position[0] * 26, 16, 84);
              const topPct = THREE.MathUtils.clamp(48 - hotspot.position[1] * 26, 16, 82);
              const isSelected = selected?.id === hotspot.id;
              return (
                <button
                  key={hotspot.id}
                  type="button"
                  className={`studio-hotspot-dot ${isSelected ? "active" : ""}`}
                  style={{
                    left: `${leftPct}%`,
                    top: `${topPct}%`,
                    "--hotspot-color": hotspot.color,
                  } as React.CSSProperties}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (quizActive) {
                      pickHandlerRef.current(hotspot);
                    } else {
                      setSelected(isSelected ? null : hotspot);
                    }
                  }}
                  aria-label={hotspot.label}
                  title={quizActive ? ui.quizHint : hotspot.label}
                >
                  <i />
                </button>
              );
            })}
            {selected && !quizActive && (() => {
              const leftPct = THREE.MathUtils.clamp(50 + selected.position[0] * 26, 16, 84);
              const topPct = THREE.MathUtils.clamp(48 - selected.position[1] * 26, 16, 82);
              const side = leftPct > 52 ? "left" : "right";
              return (
                <div
                  className="hotspot-callout studio-anchored-callout"
                  data-side={side}
                  style={{
                    left: `${leftPct}%`,
                    top: `${topPct}%`,
                    "--hotspot-color": selected.color,
                  } as React.CSSProperties}
                  onPointerDown={(e) => e.stopPropagation()}
                >
                  <div className="callout-body">
                    <button
                      className="callout-close"
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelected(null);
                      }}
                      aria-label={ui.closeCallout}
                    >
                      <X size={13} />
                    </button>
                    <b>{selected.label}</b>
                    <small>{selected.detail}</small>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      ) : (
        <div ref={mountRef} className="three-mount" />
      )}

      {animal && !quizActive && <AnimalBook specimen={specimen} id={id} />}
      {animal && loading && !imageUrl && <div className="model-loading" role="status">{id ? "Menyiapkan model 3D…" : "Preparing 3D model…"}</div>}
      {(animal || sky) && !quizActive && !fallback && (
        <div className="view-mode">
          <button type="button" aria-pressed={art} onClick={() => { setArt(true); resetView(); }}>
            {id ? "Ilustrasi" : "Illustration"}
          </button>
          <button type="button" aria-pressed={!art} onClick={() => { setArt(false); resetView(); }}>
            {specimen.archetype === "constellation" ? (id ? "Peta bintang" : "Star map") : (id ? "Model 3D" : "3D model")}
          </button>
        </div>
      )}
      <div className="viewer-tools" aria-label={id ? "Alat tampilan" : "Viewer tools"}>
        <button type="button" hidden={!!imageUrl && (sky || animal)} aria-label={ui.rotate} className={`tool-button ${autoRotate ? "active" : ""}`} onClick={() => onAutoRotate(!autoRotate)}>
          <RotateCcw size={18} strokeWidth={1.7} />
          <span>{ui.rotate}</span>
        </button>
        <button type="button" aria-label={ui.zoom} className="tool-button" onClick={() => zoom(-0.9)}>
          <Search size={18} strokeWidth={1.7} />
          <span>{ui.zoom}</span>
        </button>
        <button type="button" aria-label={ui.mesh} disabled={loading && !imageUrl} hidden={!!imageUrl} className={`tool-button ${wireframe ? "active" : ""}`} onClick={() => setWireframe((v) => !v)}>
          <Layers3 size={18} strokeWidth={1.7} />
          <span>{ui.mesh}</span>
        </button>
        <button type="button" aria-label={ui.reset} className="tool-button" onClick={resetView}>
          <RotateCcw size={18} strokeWidth={1.7} />
          <span>{ui.reset}</span>
        </button>
      </div>

      {!quizActive && !sky && !animal && (
        <aside className="tip-note">
          <span><Sparkles size={15} /> {ui.tip}</span>
          <p>{ui.tipDrag}<br />{ui.tipScroll}<br />{ui.tipClick}</p>
        </aside>
      )}

      {!imageUrl && selected && !quizActive && (
        <div className="hotspot-callout" ref={attachCallout} data-side="right">
          <div className="callout-body" style={{ "--hotspot-color": selected.color } as React.CSSProperties}>
            <button
              className="callout-close"
              type="button"
              onClick={() => {
                selectedRef.current = null;
                setSelected(null);
              }}
              aria-label={ui.closeCallout}
            >
              <X size={13} />
            </button>
            <b>{selected.label}</b>
            <small>{selected.detail}</small>
          </div>
        </div>
      )}

      {quizActive && !quizDone && quizTarget && (
        <div className="quiz-bar" role="status" aria-live="polite">
          <div className="quiz-prompt">
            <em>{ui.findStructure}</em>
            <strong>{quizTarget.label}</strong>
          </div>
          <div className="quiz-meta">
            <span className="quiz-progress">{quizStep + 1} / {quizOrder.length}</span>
            <small>{ui.quizHint}</small>
          </div>
          <button type="button" onClick={onQuizExit} aria-label={ui.exitQuiz}><X size={16} /></button>
        </div>
      )}

      {quizActive && quizAnswer && (
        <div className={`quiz-answer ${quizAnswer.correct ? "ok" : "no"}`} role="status" aria-live="assertive">
          <span className="quiz-answer-icon">{quizAnswer.correct ? <Check size={20} /> : <X size={20} />}</span>
          <div>
            <strong>{quizAnswer.correct ? ui.correct : ui.notQuite}</strong>
            <span>{quizAnswer.correct ? quizAnswer.target : `${ui.pickedPrefix} ${quizAnswer.picked} — ${ui.targetPrefix}: ${quizAnswer.target}`}</span>
          </div>
        </div>
      )}

      {quizDone && (
        <div className="quiz-summary" role="dialog" aria-modal="true">
          <span className="modal-icon">{quizScore === quizOrder.length ? "★" : "✓"}</span>
          <h2>{ui.quizComplete}</h2>
          <p>{ui.quizScorePrefix} {quizScore} {ui.quizScoreOf} {quizOrder.length}</p>
          <div className="quiz-summary-actions">
            <button
              type="button"
              className="lesson-button"
              onClick={() => {
                setQuizStep(0);
                setQuizScore(0);
                setQuizAnswer(null);
                setQuizSeed((v) => v + 1);
              }}
            >
              {ui.tryAgain}
            </button>
            <button type="button" onClick={onQuizExit}>{ui.exitQuiz}</button>
          </div>
        </div>
      )}

      {!quizActive && (!imageUrl || (!sky && !animal)) && (
        <button className="auto-rotate" type="button" onClick={() => onAutoRotate(!autoRotate)} aria-pressed={autoRotate}>
          <RotateCcw size={14} /> {ui.autoRotate}
          <span className={`switch ${autoRotate ? "on" : ""}`}><i /></span>
        </button>
      )}

      <div className="view-caption">
        <span>{imageUrl && (sky || animal) ? (id ? "Ilustrasi" : "Illustration") : ui.caption}</span>
        <strong>{specimen.scientificName}</strong>
      </div>
    </section>
  );
}
