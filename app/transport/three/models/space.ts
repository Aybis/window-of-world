import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { TransportMaterials } from "../materials";
import { anchor, type BuiltVehicle, enableShadows, rod } from "./helpers";

export function buildRocket(): BuiltVehicle {
  const mats = new TransportMaterials();
  const group = new THREE.Group();

  const white = mats.paint("#f4f6f9", 0.28, 0.18);
  const black = mats.matte("#1b1f26", 0.58);
  const steel = mats.metal("#7c8796", 0.32);

  // First stage white cylinder
  const stage1 = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 2.4, 32), white);
  stage1.position.set(0, 0.0, 0);
  group.add(stage1);

  // Carbon-black interstage ring
  const interstage = new THREE.Mesh(new THREE.CylinderGeometry(0.326, 0.326, 0.42, 32), black);
  interstage.position.set(0, 1.41, 0);
  group.add(interstage);

  // Upper stage
  const stage2 = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.96, 32), white);
  stage2.position.set(0, 2.1, 0);
  group.add(stage2);

  // Smooth ogive payload fairing via Lathe
  const fairingPts = [
    new THREE.Vector2(0.32, 0),
    new THREE.Vector2(0.38, 0.2),
    new THREE.Vector2(0.39, 0.62),
    new THREE.Vector2(0.31, 0.98),
    new THREE.Vector2(0.16, 1.24),
    new THREE.Vector2(0.01, 1.38),
  ];
  const fairing = new THREE.Mesh(new THREE.LatheGeometry(fairingPts, 32), white);
  fairing.position.set(0, 2.58, 0);
  group.add(fairing);

  // Bold accent stripe near top of stage 1
  const accent = new THREE.Mesh(new THREE.CylinderGeometry(0.324, 0.324, 0.14, 32), mats.paint("#7c3aed", 0.32, 0.25));
  accent.position.set(0, 0.96, 0);
  group.add(accent);

  // 4 titanium grid fins near top of stage 1
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 0.18), steel);
    fin.position.set(Math.cos(a) * 0.44, 1.22, Math.sin(a) * 0.44);
    fin.rotation.y = -a;
    group.add(fin);
  }

  // 4 folded carbon landing legs around base
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const leg = new THREE.Mesh(new RoundedBoxGeometry(0.12, 1.15, 0.18, 2, 0.03), black);
    leg.position.set(Math.cos(a) * 0.35, -0.62, Math.sin(a) * 0.35);
    leg.rotation.y = -a;
    leg.rotation.z = -0.06;
    group.add(leg);
  }

  // Cluster of 9 bell-shaped engine nozzles at bottom
  const nozzlePts = [
    new THREE.Vector2(0.038, 0.18),
    new THREE.Vector2(0.055, 0.09),
    new THREE.Vector2(0.075, -0.02),
    new THREE.Vector2(0.088, -0.14),
  ];
  const nozzleGeo = new THREE.LatheGeometry(nozzlePts, 16);
  const addNozzle = (x: number, z: number) => {
    const n = new THREE.Mesh(nozzleGeo, black);
    n.position.set(x, -1.32, z);
    group.add(n);
  };
  addNozzle(0, 0);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    addNozzle(Math.cos(a) * 0.21, Math.sin(a) * 0.21);
  }

  // Additive noise-shader exhaust plume
  const plumeMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }
      void main() {
        float y = vUv.y; // 1 = nozzle, 0 = tip
        float n = noise(vec2(vUv.x * 9.0, y * 10.0 + uTime * 16.0));
        float alpha = smoothstep(0.0, 0.65, y) * (0.55 + 0.45 * n);
        vec3 col = mix(vec3(1.0, 0.32, 0.04), vec3(1.0, 0.94, 0.62), smoothstep(0.25, 0.95, y));
        gl_FragColor = vec4(col * 1.45, alpha * 0.92);
      }
    `,
  });
  const plume = new THREE.Mesh(new THREE.ConeGeometry(0.32, 2.05, 22, 1, true).rotateX(Math.PI), plumeMat);
  plume.position.set(0, -2.42, 0);
  group.add(plume);

  const exhaustLight = new THREE.PointLight("#ff8c2a", 3.5, 6);
  exhaustLight.position.set(0, -1.8, 0);
  group.add(exhaustLight);

  anchor(group, "payload-fairing", 0.38, 3.25, 0.16);
  anchor(group, "fuel-tanks", 0.36, 0.25, 0.14);
  anchor(group, "grid-fins", 0.46, 1.25, 0.28);
  anchor(group, "engines", 0.26, -1.36, 0.22);

  enableShadows(group);

  return {
    group,
    materials: mats,
    update(t, _dt, moving) {
      plumeMat.uniforms.uTime.value = t;
      plume.visible = moving;
      exhaustLight.intensity = moving ? 2.6 + Math.sin(t * 24) * 0.9 : 0;
    },
  };
}

export function buildSpaceShuttle(): BuiltVehicle {
  const mats = new TransportMaterials();
  const group = new THREE.Group();

  const white = mats.paint("#f4f6f9", 0.34, 0.15);
  const tileMat = mats.textured(mats.heatTileTexture(), "#181a1f", { roughness: 0.78 });
  const black = mats.matte("#16181e", 0.7);

  // Double-delta wing shape
  const wingShape = new THREE.Shape();
  wingShape.moveTo(1.75, 0.25);
  wingShape.lineTo(0.2, 0.68);
  wingShape.lineTo(-1.35, 1.75);
  wingShape.lineTo(-1.75, 1.75);
  wingShape.lineTo(-1.82, 0.35);
  wingShape.lineTo(-1.82, -0.35);
  wingShape.lineTo(-1.75, -1.75);
  wingShape.lineTo(-1.35, -1.75);
  wingShape.lineTo(0.2, -0.68);
  wingShape.lineTo(1.75, -0.25);
  wingShape.closePath();

  const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
    depth: 0.13,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  wingGeo.rotateX(Math.PI / 2);
  const wing = new THREE.Mesh(wingGeo, white);
  wing.position.set(0, -0.18, 0);
  group.add(wing);

  // Black heat-tile belly shield matching wing footprint
  const bellyGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.05, bevelEnabled: false });
  bellyGeo.rotateX(Math.PI / 2);
  const belly = new THREE.Mesh(bellyGeo, tileMat);
  belly.position.set(0, -0.3, 0);
  group.add(belly);

  // Upper white cylindrical fuselage
  const fuse = new THREE.Mesh(new RoundedBoxGeometry(3.45, 0.74, 0.92, 5, 0.26), white);
  fuse.position.set(-0.08, 0.12, 0);
  group.add(fuse);

  // Nose cone (black thermal cap)
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 18), black);
  nose.scale.set(1.55, 0.78, 0.92);
  nose.position.set(1.65, -0.02, 0);
  group.add(nose);

  // Cockpit windows
  const cock = new THREE.Mesh(new RoundedBoxGeometry(0.48, 0.16, 0.62, 2, 0.04), mats.darkGlass);
  cock.position.set(1.36, 0.36, 0);
  cock.rotation.z = -0.35;
  group.add(cock);

  // Payload cargo bay seam lines on dorsal spine
  for (const sz of [-0.26, 0, 0.26]) {
    const seam = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.03, 0.025), mats.matte("#475569"));
    seam.position.set(-0.2, 0.49, sz);
    group.add(seam);
  }

  // Swept vertical tail fin
  const finShape = new THREE.Shape();
  finShape.moveTo(-0.98, 0.28);
  finShape.lineTo(-1.82, 0.28);
  finShape.lineTo(-2.12, 1.48);
  finShape.lineTo(-1.68, 1.48);
  finShape.closePath();
  const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.11, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 });
  finGeo.translate(0, 0, -0.055);
  group.add(new THREE.Mesh(finGeo, white));

  // Twin OMS pods & 3 main engine bells
  const bellGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.06, 0.18),
      new THREE.Vector2(0.11, 0.05),
      new THREE.Vector2(0.17, -0.18),
    ],
    18,
  );
  bellGeo.rotateZ(-Math.PI / 2);
  const bellCoords: [number, number][] = [
    [0.2, 0],
    [-0.08, 0.22],
    [-0.08, -0.22],
  ];
  for (const [by, bz] of bellCoords) {
    const bell = new THREE.Mesh(bellGeo, mats.metal("#374151", 0.4));
    bell.position.set(-1.92, by, bz);
    group.add(bell);
  }
  for (const s of [-1, 1]) {
    const oms = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.65, 8, 14), white);
    oms.rotation.z = Math.PI / 2;
    oms.position.set(-1.55, 0.26, s * 0.48);
    group.add(oms);
  }

  anchor(group, "heat-tiles", 0.35, -0.35, 0.85);
  anchor(group, "cargo-bay", -0.15, 0.52, 0.0);
  anchor(group, "main-engines", -2.06, 0.05, 0.24);
  anchor(group, "delta-wing", -0.95, -0.1, 1.48);

  enableShadows(group);

  return {
    group,
    materials: mats,
    update(t) {
      group.rotation.x = Math.sin(t * 0.5) * 0.03;
      group.rotation.z = Math.cos(t * 0.4) * 0.025;
    },
  };
}

export function buildSpaceStation(): BuiltVehicle {
  const mats = new TransportMaterials();
  const group = new THREE.Group();

  const trussMat = mats.metal("#adb7c4", 0.42);
  const modWhite = mats.paint("#eef2f6", 0.32, 0.28);
  const gold = mats.goldFoil;
  const solarMat = mats.textured(mats.solarCellTexture(), "#a66c28", {
    roughness: 0.26,
    metalness: 0.72,
    side: THREE.DoubleSide,
  });

  // Main long integrated truss along Z
  const truss = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 5.2), trussMat);
  group.add(truss);

  // Pressurized cylindrical modules arranged in a cross along X
  const mainSpine = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 2.7, 22), modWhite);
  mainSpine.rotation.z = Math.PI / 2;
  group.add(mainSpine);

  for (const mx of [-0.7, 0.0, 0.7]) {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.09, 22), gold);
    ring.rotation.z = Math.PI / 2;
    ring.position.set(mx, 0, 0);
    group.add(ring);
  }

  // Cross lab modules (Columbus & Kibo style)
  for (const s of [-1, 1]) {
    const lab = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.92, 20), modWhite);
    lab.rotation.x = Math.PI / 2;
    lab.position.set(0.62, 0, s * 0.62);
    group.add(lab);
    // Docking cap
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.14, 16), trussMat);
    cap.rotation.x = Math.PI / 2;
    cap.position.set(0.62, 0, s * 1.12);
    group.add(cap);
  }

  // 8 rotating amber/copper solar-array wings (4 pairs on outer truss)
  const arrayGroups: THREE.Group[] = [];
  for (const z of [-2.35, -1.85, 1.85, 2.35]) {
    const pair = new THREE.Group();
    pair.position.set(0, 0, z);
    for (const s of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.025, 0.34), solarMat);
      wing.position.set(s * 0.88, 0, 0);
      pair.add(wing);
      // Mast spar down the center
      pair.add(rod([0, 0, 0], [s * 1.66, 0, 0], 0.018, trussMat));
    }
    group.add(pair);
    arrayGroups.push(pair);
  }

  // White thermal cooling radiator panels
  for (const z of [-0.72, 0.72]) {
    const rad = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.78, 0.34), mats.matte("#f8fafc", 0.55));
    rad.position.set(-0.28, -0.46, z);
    group.add(rad);
  }

  // 2-segment Canadarm2 robotic arm
  const armBase: [number, number, number] = [0.22, 0.24, 0.2];
  const elbow: [number, number, number] = [0.65, 0.62, 0.52];
  const tip: [number, number, number] = [1.12, 0.45, 0.92];
  group.add(rod(armBase, elbow, 0.032, modWhite));
  group.add(rod(elbow, tip, 0.028, modWhite));
  group.add(new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 12), gold).translateX(elbow[0]).translateY(elbow[1]).translateZ(elbow[2]));

  // Slight dramatic orbital tilt
  group.rotation.x = 0.16;
  group.rotation.y = -0.22;

  anchor(group, "solar-arrays", 0.95, 0.12, 2.35);
  anchor(group, "modules", 0.62, 0.28, -0.58);
  anchor(group, "radiators", -0.28, -0.62, 0.72);
  anchor(group, "robot-arm", elbow[0], elbow[1] + 0.08, elbow[2]);

  enableShadows(group);

  return {
    group,
    materials: mats,
    update(t, _dt, moving) {
      if (!moving) return;
      for (const p of arrayGroups) {
        p.rotation.z = Math.sin(t * 0.25) * 0.45;
      }
    },
  };
}

export function buildMarsRover(): BuiltVehicle {
  const mats = new TransportMaterials();
  const group = new THREE.Group();

  const white = mats.paint("#eef1f5", 0.42, 0.16);
  const darkMetal = mats.metal("#262b33", 0.48);
  const alum = mats.metal("#aeb7c2", 0.35);
  const gold = mats.goldFoil;

  // Main warm electronics box chassis wrapped in white + gold foil sides
  const body = new THREE.Mesh(new RoundedBoxGeometry(1.72, 0.56, 1.18, 3, 0.05), white);
  body.position.set(0, 0.76, 0);
  group.add(body);

  const bellyFoil = new THREE.Mesh(new RoundedBoxGeometry(1.58, 0.2, 1.22, 2, 0.03), gold);
  bellyFoil.position.set(0, 0.56, 0);
  group.add(bellyFoil);

  // Rocker-bogie suspension + 6 grooved aluminum wheels
  const wheelR = 0.26;
  const wheelXs = [-0.88, -0.02, 0.86];
  const wheels: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const z = s * 0.78;
    // Rocker tube connecting rear, mid, front pivots
    group.add(rod([0.86, 0.26, z], [0.22, 0.72, s * 0.6], 0.03, alum));
    group.add(rod([0.22, 0.72, s * 0.6], [-0.42, 0.52, s * 0.66], 0.03, alum));
    group.add(rod([-0.42, 0.52, s * 0.66], [-0.02, 0.26, z], 0.026, alum));
    group.add(rod([-0.42, 0.52, s * 0.66], [-0.88, 0.26, z], 0.026, alum));

    for (const wx of wheelXs) {
      const wg = new THREE.Group();
      wg.position.set(wx, wheelR, z);
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(wheelR, wheelR, 0.22, 24).rotateX(Math.PI / 2), darkMetal);
      wg.add(drum);
      // Cleat grooves
      for (let g = 0; g < 10; g++) {
        const a = (g / 10) * Math.PI * 2;
        const cleat = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.04, 0.23), alum);
        cleat.position.set(Math.cos(a) * wheelR, Math.sin(a) * wheelR, 0);
        cleat.rotation.z = a;
        wg.add(cleat);
      }
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.24, 14).rotateX(Math.PI / 2), alum);
      wg.add(hub);
      group.add(wg);
      wheels.push(wg);
    }
  }

  // Tall remote-sensing camera mast (SuperCam)
  group.add(rod([0.54, 1.04, 0.34], [0.54, 1.88, 0.34], 0.05, alum));
  const head = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.22, 0.34, 3, 0.04), white);
  head.position.set(0.58, 1.94, 0.34);
  group.add(head);
  // Laser cyclops lens
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.06, 18).rotateZ(Math.PI / 2), mats.darkGlass);
  lens.position.set(0.72, 1.95, 0.34);
  group.add(lens);
  const redDot = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 12), mats.emissive("#ef4444", 1.8));
  redDot.position.set(0.75, 1.95, 0.34);
  group.add(redDot);

  // Articulated front sampling robotic arm + turret
  const shoulder: [number, number, number] = [0.88, 0.72, -0.18];
  const elbow: [number, number, number] = [1.34, 0.94, -0.18];
  const wrist: [number, number, number] = [1.56, 0.56, -0.08];
  group.add(rod(shoulder, elbow, 0.038, white));
  group.add(rod(elbow, wrist, 0.032, white));
  const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.18, 16), darkMetal);
  turret.position.set(wrist[0], wrist[1], wrist[2]);
  group.add(turret);

  // High-gain communication dish on rear deck
  const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.04, 0.12, 22), white);
  dish.position.set(-0.42, 1.18, -0.34);
  dish.rotation.z = 0.5;
  group.add(dish);
  group.add(rod([-0.42, 1.04, -0.34], [-0.42, 1.14, -0.34], 0.025, alum));

  // Rear finned nuclear RTG power generator
  const rtg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.62, 16), white);
  rtg.rotation.z = 1.08;
  rtg.position.set(-0.98, 0.96, 0);
  group.add(rtg);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.02, 0.14), alum);
    fin.position.set(-0.98, 0.96 + Math.sin(a) * 0.2, Math.cos(a) * 0.2);
    fin.rotation.x = a;
    fin.rotation.z = -0.49;
    group.add(fin);
  }

  anchor(group, "mast-camera", 0.68, 2.02, 0.34);
  anchor(group, "robot-arm", 1.56, 0.68, -0.14);
  anchor(group, "wheels", 0.86, 0.34, 0.9);
  anchor(group, "rtg", -1.04, 1.02, 0.22);

  enableShadows(group);

  return {
    group,
    materials: mats,
    update(t, dt, moving) {
      if (moving) {
        for (const w of wheels) w.rotation.z -= dt * 2.2;
      }
      head.rotation.y = Math.sin(t * 0.7) * 0.28;
    },
  };
}
