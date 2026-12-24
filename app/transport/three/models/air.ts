import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { TransportMaterials } from "../materials";
import { airfoilShape, anchor, type BuiltVehicle, enableShadows, rod } from "./helpers";

export function buildHotAirBalloon(): BuiltVehicle {
  const mats = new TransportMaterials();
  const group = new THREE.Group();

  const goreTex = mats.balloonGoreTexture();
  const envelopeMat = mats.textured(goreTex, "#e63946", {
    roughness: 0.72,
    side: THREE.DoubleSide,
  });
  const wickerMat = mats.textured(mats.wickerTexture(), "#9b6b3a", { roughness: 0.88 });

  // Classic teardrop envelope via LatheGeometry
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.28, -1.05),
    new THREE.Vector2(0.42, -0.78),
    new THREE.Vector2(0.75, -0.35),
    new THREE.Vector2(1.16, 0.18),
    new THREE.Vector2(1.38, 0.72),
    new THREE.Vector2(1.34, 1.24),
    new THREE.Vector2(1.08, 1.68),
    new THREE.Vector2(0.62, 1.98),
    new THREE.Vector2(0.22, 2.08),
    new THREE.Vector2(0.01, 2.1),
  ];
  const envGeo = new THREE.LatheGeometry(pts, 40);
  const envelope = new THREE.Mesh(envGeo, envelopeMat);
  envelope.position.set(0, 0.48, 0);
  group.add(envelope);

  // Crown cooling vent cap
  const vent = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 0.08, 24), mats.matte("#1d3557"));
  vent.position.set(0, 2.57, 0);
  group.add(vent);

  // Flame-resistant mouth skirt ring
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.31, 0.18, 24, 1, true), mats.fabric("#1d3557"));
  skirt.position.set(0, -0.62, 0);
  group.add(skirt);

  // Wicker gondola basket
  const basket = new THREE.Mesh(new RoundedBoxGeometry(0.72, 0.56, 0.72, 3, 0.07), wickerMat);
  basket.position.set(0, -1.48, 0);
  group.add(basket);
  const rim = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.08, 0.76, 2, 0.03), mats.matte("#4a2d14", 0.75));
  rim.position.set(0, -1.18, 0);
  group.add(rim);

  // Corner struts + suspension cables
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      group.add(rod([sx * 0.31, -1.18, sz * 0.31], [sx * 0.2, -0.82, sz * 0.2], 0.018, mats.chrome));
      group.add(rod([sx * 0.2, -0.82, sz * 0.2], [sx * 0.28, -0.58, sz * 0.28], 0.01, mats.metal("#444")));
    }
  }

  // Propane burner frame + double nozzle
  const burnerFrame = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.42), mats.chrome);
  burnerFrame.position.set(0, -0.86, 0);
  group.add(burnerFrame);
  for (const bx of [-0.09, 0.09]) {
    const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.04, 0.14, 14), mats.chrome);
    coil.position.set(bx, -0.8, 0);
    group.add(coil);
  }

  // Flickering additive propane flame cone
  const flameMat = new THREE.MeshBasicMaterial({
    color: "#ff9f1c",
    transparent: true,
    opacity: 0.88,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.56, 14), flameMat);
  flame.position.set(0, -0.45, 0);
  group.add(flame);

  const flameLight = new THREE.PointLight("#ff9922", 2.2, 4.5);
  flameLight.position.set(0, -0.4, 0);
  group.add(flameLight);

  anchor(group, "envelope", 1.25, 1.45, 0.42);
  anchor(group, "burner", 0.18, -0.74, 0.22);
  anchor(group, "basket", 0.36, -1.48, 0.32);
  anchor(group, "vent", 0.0, 2.6, 0.0);

  enableShadows(group);

  return {
    group,
    materials: mats,
    update(t) {
      const pulse = 0.65 + 0.35 * Math.abs(Math.sin(t * 7.2) * Math.cos(t * 3.1));
      flame.scale.set(0.85 + pulse * 0.3, 0.5 + pulse * 0.85, 0.85 + pulse * 0.3);
      flameMat.opacity = 0.45 + pulse * 0.5;
      flameLight.intensity = 1.2 + pulse * 2.2;
      group.position.y = Math.sin(t * 1.1) * 0.12;
      group.rotation.z = Math.sin(t * 0.7) * 0.025;
    },
  };
}

export function buildPropellerPlane(): BuiltVehicle {
  const mats = new TransportMaterials();
  const group = new THREE.Group();

  const white = mats.paint("#f4f6f9", 0.28, 0.22);
  const blue = mats.paint("#0284c7", 0.3, 0.35);
  const darkMetal = mats.metal("#22262e", 0.48);

  // Lathe fuselage with upswept tail
  const pts: THREE.Vector2[] = [];
  const segs = 32;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs; // 0 = tail (-X), 1 = nose (+X)
    const x = -2.45 + t * 4.9;
    let r: number;
    if (t < 0.36) r = 0.04 + 0.34 * Math.pow(t / 0.36, 0.82);
    else if (t < 0.82) r = 0.38;
    else {
      const k = (t - 0.82) / 0.18;
      r = 0.38 * Math.sqrt(Math.max(0.001, 1 - k * k));
    }
    pts.push(new THREE.Vector2(r, x));
  }
  const fuseGeo = new THREE.LatheGeometry(pts, 28);
  fuseGeo.rotateZ(-Math.PI / 2);
  // Upsweep tail vertices in Y
  const pos = fuseGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    if (x < -0.9) {
      const k = (-0.9 - x) / 1.55;
      pos.setY(i, pos.getY(i) + k * k * 0.28);
    }
  }
  fuseGeo.computeVertexNormals();
  group.add(new THREE.Mesh(fuseGeo, white));

  // Blue belly band & stripe
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.388, 0.388, 2.55, 24, 1, true), blue);
  stripe.rotation.z = Math.PI / 2;
  stripe.scale.set(1, 0.2, 1);
  stripe.position.set(0.25, 0.02, 0);
  group.add(stripe);

  // Cockpit windshield
  const cockpit = new THREE.Mesh(new THREE.SphereGeometry(0.35, 20, 14), mats.darkGlass);
  cockpit.scale.set(1.2, 0.58, 0.94);
  cockpit.position.set(1.88, 0.16, 0);
  group.add(cockpit);

  // Passenger windows along both sides
  for (const s of [-1, 1]) {
    for (let wx = -0.7; wx <= 1.2; wx += 0.28) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.04, 12), mats.darkGlass);
      w.rotation.x = Math.PI / 2;
      w.position.set(wx, 0.1, s * 0.365);
      group.add(w);
    }
  }

  // High tapered airfoil wing
  const wingGeo = new THREE.ExtrudeGeometry(airfoilShape(0.76, 0.14), {
    depth: 4.5,
    bevelEnabled: false,
  });
  wingGeo.translate(0, 0, -2.25);
  // Subtle taper toward wingtips
  const wp = wingGeo.attributes.position;
  for (let i = 0; i < wp.count; i++) {
    const z = Math.abs(wp.getZ(i));
    const taper = 1 - (z / 2.25) * 0.42;
    wp.setX(i, wp.getX(i) * taper);
    wp.setY(i, wp.getY(i) * taper);
  }
  wingGeo.computeVertexNormals();
  const wing = new THREE.Mesh(wingGeo, white);
  wing.position.set(0.25, 0.36, 0);
  group.add(wing);

  // Twin nacelles + 6-blade turboprops
  const props: THREE.Group[] = [];
  const blurDiscs: THREE.Mesh[] = [];
  for (const s of [-1, 1]) {
    const nac = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.85, 8, 16), white);
    nac.rotation.z = Math.PI / 2;
    nac.position.set(0.45, 0.28, s * 0.86);
    group.add(nac);

    const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.28, 16).rotateZ(-Math.PI / 2), darkMetal);
    spinner.position.set(1.06, 0.28, s * 0.86);
    group.add(spinner);

    const prop = new THREE.Group();
    prop.position.set(0.99, 0.28, s * 0.86);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.48, 0.055), darkMetal);
      blade.position.set(0, Math.sin(a) * 0.26, Math.cos(a) * 0.26);
      blade.rotation.x = a;
      blade.rotation.y = 0.25;
      prop.add(blade);
    }
    group.add(prop);
    props.push(prop);

    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(0.5, 28),
      new THREE.MeshBasicMaterial({
        color: "#e2e8f0",
        transparent: true,
        opacity: 0.2,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    disc.rotation.y = Math.PI / 2;
    disc.position.set(0.99, 0.28, s * 0.86);
    group.add(disc);
    blurDiscs.push(disc);
  }

  // T-tail stabilizer
  const finShape = new THREE.Shape();
  finShape.moveTo(-1.52, 0.22);
  finShape.lineTo(-2.22, 0.24);
  finShape.lineTo(-2.48, 1.38);
  finShape.lineTo(-2.08, 1.38);
  finShape.closePath();
  const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.09, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 });
  finGeo.translate(0, 0, -0.045);
  group.add(new THREE.Mesh(finGeo, blue));

  const hStab = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.06, 1.72, 2, 0.02), white);
  hStab.position.set(-2.28, 1.38, 0);
  group.add(hStab);

  // Side belly landing gear fairings
  for (const s of [-1, 1]) {
    const pod = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.72, 8, 14), white);
    pod.rotation.z = Math.PI / 2;
    pod.position.set(0.18, -0.26, s * 0.36);
    group.add(pod);
  }

  anchor(group, "propellers", 1.02, 0.28, 1.24);
  anchor(group, "high-wing", 0.25, 0.44, 1.85);
  anchor(group, "tail", -2.3, 1.32, 0.2);
  anchor(group, "landing-gear", 0.18, -0.28, 0.5);

  enableShadows(group);

  return {
    group,
    materials: mats,
    update(_t, dt, moving) {
      if (moving) {
        props[0].rotation.x += dt * 24;
        props[1].rotation.x -= dt * 24;
      }
      for (const d of blurDiscs) d.visible = moving;
    },
  };
}

export function buildHelicopter(): BuiltVehicle {
  const mats = new TransportMaterials();
  const group = new THREE.Group();

  const bodyRed = mats.paint("#dc2626", 0.24, 0.48);
  const white = mats.paint("#f8fafc", 0.28, 0.2);
  const darkMetal = mats.metal("#1f242d", 0.45);

  // Rounded cabin fuselage
  const cabin = new THREE.Mesh(new THREE.SphereGeometry(0.76, 28, 22), bodyRed);
  cabin.scale.set(1.48, 0.88, 0.92);
  cabin.position.set(0.25, 0.2, 0);
  group.add(cabin);

  // White rescue livery band
  const band = new THREE.Mesh(new RoundedBoxGeometry(1.45, 0.18, 1.4, 3, 0.06), white);
  band.position.set(0.08, 0.1, 0);
  group.add(band);

  // Bubble canopy front glass
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.68, 26, 20), mats.darkGlass);
  canopy.scale.set(1.12, 0.78, 0.88);
  canopy.position.set(0.66, 0.26, 0);
  group.add(canopy);

  // Engine cowling atop cabin
  const cowling = new THREE.Mesh(new RoundedBoxGeometry(1.12, 0.36, 0.68, 4, 0.14), bodyRed);
  cowling.position.set(0.0, 0.86, 0);
  group.add(cowling);

  // Tapered tail boom
  const boomGeo = new THREE.CylinderGeometry(0.11, 0.28, 2.35, 16);
  boomGeo.rotateZ(Math.PI / 2);
  const boom = new THREE.Mesh(boomGeo, bodyRed);
  boom.position.set(-1.55, 0.42, 0);
  boom.rotation.z = 0.06;
  group.add(boom);

  // Swept vertical tail fin
  const finShape = new THREE.Shape();
  finShape.moveTo(-2.35, 0.24);
  finShape.lineTo(-2.72, 0.28);
  finShape.lineTo(-3.02, 1.12);
  finShape.lineTo(-2.62, 1.12);
  finShape.closePath();
  const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.09, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 });
  finGeo.translate(0, 0, -0.045);
  group.add(new THREE.Mesh(finGeo, white));

  // Small horizontal stabilizer on boom
  const hStab = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.04, 0.86, 2, 0.015), bodyRed);
  hStab.position.set(-2.05, 0.44, 0);
  group.add(hStab);

  // Anti-torque tail rotor
  const tailRotor = new THREE.Group();
  tailRotor.position.set(-2.78, 0.86, 0.12);
  tailRotor.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 12).rotateX(Math.PI / 2), darkMetal));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.42, 0.018), darkMetal);
    b.position.set(Math.sin(a) * 0.22, Math.cos(a) * 0.22, 0);
    b.rotation.z = -a;
    tailRotor.add(b);
  }
  group.add(tailRotor);

  // Main rotor mast + 4 long blades
  group.add(rod([0.1, 0.96, 0], [0.1, 1.24, 0], 0.06, darkMetal));
  const mainRotor = new THREE.Group();
  mainRotor.position.set(0.1, 1.24, 0);
  mainRotor.add(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.12, 16), darkMetal));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.032, 0.13), darkMetal);
    blade.position.set(Math.cos(a) * 1.18, 0.02, Math.sin(a) * 1.18);
    blade.rotation.y = -a;
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.034, 0.135), mats.paint("#facc15", 0.35, 0.1));
    tip.position.set(Math.cos(a) * 2.18, 0.02, Math.sin(a) * 2.18);
    tip.rotation.y = -a;
    mainRotor.add(blade, tip);
  }
  group.add(mainRotor);

  // Tubular landing skids
  for (const s of [-1, 1]) {
    const skid = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 2.05, 6, 12), darkMetal);
    skid.rotation.z = Math.PI / 2;
    skid.position.set(0.22, -0.78, s * 0.64);
    group.add(skid);
    // Struts connecting skid to belly
    group.add(rod([0.65, -0.75, s * 0.62], [0.55, -0.32, s * 0.42], 0.032, darkMetal));
    group.add(rod([-0.22, -0.75, s * 0.62], [-0.15, -0.32, s * 0.42], 0.032, darkMetal));
  }

  anchor(group, "main-rotor", 0.1, 1.32, 1.2);
  anchor(group, "tail-rotor", -2.78, 0.86, 0.22);
  anchor(group, "cockpit", 1.15, 0.32, 0.5);
  anchor(group, "skids", 0.25, -0.78, 0.68);

  enableShadows(group);

  return {
    group,
    materials: mats,
    update(_t, dt, moving) {
      if (!moving) return;
      mainRotor.rotation.y += dt * 16;
      tailRotor.rotation.z += dt * 26;
    },
  };
}

export function buildJetAirliner(): BuiltVehicle {
  const mats = new TransportMaterials();
  const group = new THREE.Group();

  const white = mats.paint("#f6f8fb", 0.2, 0.35);
  const blue = mats.paint("#1d4ed8", 0.26, 0.42);
  const darkMetal = mats.metal("#232830", 0.42);

  // Sleek long Lathe fuselage
  const pts: THREE.Vector2[] = [];
  const segs = 36;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs; // 0 = tail, 1 = nose
    const x = -2.9 + t * 5.8;
    let r: number;
    if (t < 0.26) r = 0.05 + 0.36 * Math.pow(t / 0.26, 0.78);
    else if (t < 0.85) r = 0.41;
    else {
      const k = (t - 0.85) / 0.15;
      r = 0.41 * Math.sqrt(Math.max(0.001, 1 - k * k));
    }
    pts.push(new THREE.Vector2(r, x));
  }
  const fuseGeo = new THREE.LatheGeometry(pts, 32);
  fuseGeo.rotateZ(-Math.PI / 2);
  group.add(new THREE.Mesh(fuseGeo, white));

  // Blue belly curve accent
  const belly = new THREE.Mesh(new THREE.CylinderGeometry(0.415, 0.415, 3.1, 24, 1, true), blue);
  belly.rotation.z = Math.PI / 2;
  belly.scale.set(1, 0.24, 1);
  belly.position.set(0.1, -0.05, 0);
  group.add(belly);

  // Cockpit windshield
  const cockpit = new THREE.Mesh(new THREE.SphereGeometry(0.36, 20, 14), mats.darkGlass);
  cockpit.scale.set(1.22, 0.52, 0.96);
  cockpit.position.set(2.38, 0.16, 0);
  group.add(cockpit);

  // Passenger window row sprites/boxes along both sides
  for (const s of [-1, 1]) {
    for (let wx = -1.35; wx <= 1.75; wx += 0.22) {
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.11, 0.04), mats.darkGlass);
      w.position.set(wx, 0.12, s * 0.398);
      group.add(w);
    }
  }

  // Swept low wings (span offset x by |z| * tan(25°)) + upturned winglets
  const fans: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const wGeo = new THREE.ExtrudeGeometry(airfoilShape(1.15, 0.11), {
      depth: 2.55,
      bevelEnabled: false,
    });
    const wp = wGeo.attributes.position;
    for (let i = 0; i < wp.count; i++) {
      const z = wp.getZ(i); // 0 root -> 2.55 tip
      const f = z / 2.55;
      const taper = 1 - f * 0.62;
      wp.setX(i, wp.getX(i) * taper - z * Math.tan((26 * Math.PI) / 180));
      wp.setY(i, wp.getY(i) * taper + f * 0.22); // subtle dihedral
      wp.setZ(i, s * z);
    }
    wGeo.computeVertexNormals();
    const wing = new THREE.Mesh(wGeo, white);
    wing.position.set(0.35, -0.14, s * 0.26);
    group.add(wing);

    // Upturned blue winglet
    const wl = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.56, 0.04, 2, 0.015), blue);
    wl.position.set(-0.98, 0.36, s * 2.8);
    wl.rotation.x = s * 0.18;
    wl.rotation.z = -0.35;
    group.add(wl);

    // Under-wing pylon & hollow turbofan nacelle
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.24, 0.08), white);
    pylon.position.set(0.28, -0.22, s * 1.08);
    group.add(pylon);

    const nacPts = [
      new THREE.Vector2(0.18, -0.38),
      new THREE.Vector2(0.23, -0.2),
      new THREE.Vector2(0.26, 0.15),
      new THREE.Vector2(0.22, 0.38),
      new THREE.Vector2(0.18, 0.36),
      new THREE.Vector2(0.18, 0.08),
    ];
    const nacGeo = new THREE.LatheGeometry(nacPts, 24);
    nacGeo.rotateZ(-Math.PI / 2);
    const nac = new THREE.Mesh(nacGeo, white);
    nac.position.set(0.45, -0.44, s * 1.08);
    group.add(nac);

    // Chrome intake lip
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.032, 10, 24), mats.chrome);
    lip.rotation.y = Math.PI / 2;
    lip.position.set(0.83, -0.44, s * 1.08);
    group.add(lip);

    // Dark rear exhaust core
    const core = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.36, 16).rotateZ(Math.PI / 2), darkMetal);
    core.position.set(0.05, -0.44, s * 1.08);
    group.add(core);

    // Spinning turbofan front blades
    const fan = new THREE.Group();
    fan.position.set(0.68, -0.44, s * 1.08);
    fan.add(new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.18, 12).rotateZ(-Math.PI / 2), darkMetal));
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.18, 0.06), mats.chrome);
      b.position.set(0, Math.sin(a) * 0.11, Math.cos(a) * 0.11);
      b.rotation.x = a;
      b.rotation.y = 0.45;
      fan.add(b);
    }
    group.add(fan);
    fans.push(fan);
  }

  // Swept vertical tail fin
  const finShape = new THREE.Shape();
  finShape.moveTo(-1.7, 0.2);
  finShape.lineTo(-2.6, 0.18);
  finShape.lineTo(-3.08, 1.48);
  finShape.lineTo(-2.62, 1.48);
  finShape.closePath();
  const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.1, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 });
  finGeo.translate(0, 0, -0.05);
  group.add(new THREE.Mesh(finGeo, blue));

  // Swept horizontal stabilizers
  for (const s of [-1, 1]) {
    const hsGeo = new THREE.BoxGeometry(0.55, 0.06, 1.25);
    const hs = new THREE.Mesh(hsGeo, white);
    hs.position.set(-2.55, 0.12, s * 0.65);
    hs.rotation.y = s * -0.42;
    group.add(hs);
  }

  anchor(group, "turbofan", 0.62, -0.44, 1.38);
  anchor(group, "wing-flaps", -0.35, -0.05, 1.65);
  anchor(group, "winglet", -1.0, 0.56, 2.86);
  anchor(group, "cockpit", 2.48, 0.26, 0.32);

  enableShadows(group);

  return {
    group,
    materials: mats,
    update(_t, dt, moving) {
      if (!moving) return;
      fans[0].rotation.x += dt * 18;
      fans[1].rotation.x -= dt * 18;
    },
  };
}
