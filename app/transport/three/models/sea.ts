import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { TransportMaterials } from "../materials";
import { anchor, type BuiltVehicle, enableShadows, hullGeometry, rod } from "./helpers";

function billowingSail(
  points: [number, number][],
  billow: number,
  mat: THREE.Material,
): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) shape.lineTo(points[i][0], points[i][1]);
  shape.closePath();

  const geo = new THREE.ShapeGeometry(shape, 10);
  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  const w = Math.max(0.01, bb.max.x - bb.min.x);
  const h = Math.max(0.01, bb.max.y - bb.min.y);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const nx = (pos.getX(i) - bb.min.x) / w;
    const ny = (pos.getY(i) - bb.min.y) / h;
    const bulge = Math.sin(nx * Math.PI) * Math.sin(ny * Math.PI) * billow;
    pos.setZ(i, bulge);
  }
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

export function buildPinisi(): BuiltVehicle {
  const mats = new TransportMaterials();
  const group = new THREE.Group();

  const woodTex = mats.woodPlanksTexture("#7a4a2a", "#4a2914");
  const hullMat = mats.textured(woodTex, "#7a4a2a", { roughness: 0.55, clearcoat: 0.35 });
  const darkWood = mats.textured(mats.woodPlanksTexture("#4e2c17", "#2b160a"), "#4e2c17", { roughness: 0.68 });
  const sailMat = mats.fabric("#f8f1df", true);
  const ropeMat = new THREE.LineBasicMaterial({ color: "#cbbba0" });

  // Classic wooden schooner hull (waterline y = 0)
  const hullGeo = hullGeometry({
    length: 4.5,
    beam: 1.32,
    draft: 0.48,
    freeboard: 0.58,
    bowSharpness: 1.5,
    sternWidth: 0.64,
    sheer: 0.24,
  });
  group.add(new THREE.Mesh(hullGeo, hullMat));

  // Decorative white gunwale trim line
  const deckHouse = new THREE.Mesh(new RoundedBoxGeometry(1.5, 0.34, 0.78, 3, 0.04), darkWood);
  deckHouse.position.set(-0.95, 0.72, 0);
  group.add(deckHouse);

  // Small brass portholes on deckhouse
  for (const s of [-1, 1]) {
    for (const px of [-1.35, -0.95, -0.55]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 12), mats.goldFoil);
      p.rotation.x = Math.PI / 2;
      p.position.set(px, 0.74, s * 0.39);
      group.add(p);
    }
  }

  // Twin rear steering oars (Pinisi rudders)
  for (const s of [-1, 1]) {
    const oar = rod([-1.95, 0.62, s * 0.42], [-2.55, -0.25, s * 0.52], 0.032, darkWood);
    group.add(oar);
  }

  // Bowsprit jutting forward
  group.add(rod([1.95, 0.74, 0], [3.55, 1.32, 0], 0.042, darkWood));

  // Two tall masts (foremast taller than mizzen)
  const mainMastX = 0.75;
  const mainH = 3.55;
  const mizzenX = -0.88;
  const mizzenH = 2.85;
  group.add(rod([mainMastX, 0.5, 0], [mainMastX - 0.08, mainH, 0], 0.055, darkWood));
  group.add(rod([mizzenX, 0.55, 0], [mizzenX - 0.07, mizzenH, 0], 0.048, darkWood));

  // Gaffs & booms
  group.add(rod([mainMastX, 1.02, 0], [-0.45, 1.12, 0], 0.032, darkWood)); // main boom
  group.add(rod([mainMastX - 0.04, 2.38, 0], [-0.36, 2.82, 0], 0.028, darkWood)); // main gaff
  group.add(rod([mizzenX, 1.02, 0], [-1.92, 1.12, 0], 0.028, darkWood)); // mizzen boom
  group.add(rod([mizzenX - 0.04, 2.04, 0], [-1.72, 2.42, 0], 0.024, darkWood)); // mizzen gaff

  // 7 iconic Pinisi sails!
  // 1-3: Three forward triangular jibs (cocor)
  const jibs: [number, number][][] = [
    [
      [2.1, 0.92],
      [mainMastX - 0.03, 2.35],
      [mainMastX + 0.05, 1.08],
    ],
    [
      [2.82, 1.14],
      [mainMastX - 0.05, 2.95],
      [mainMastX + 0.04, 2.02],
    ],
    [
      [3.52, 1.32],
      [mainMastX - 0.07, 3.48],
      [mainMastX + 0.03, 2.65],
    ],
  ];
  for (let i = 0; i < jibs.length; i++) {
    const sail = billowingSail(jibs[i], 0.14, sailMat);
    sail.position.z = 0.02 + i * 0.01;
    group.add(sail);
  }

  // 4: Main gaff sail
  group.add(
    billowingSail(
      [
        [mainMastX - 0.02, 1.06],
        [-0.42, 1.14],
        [-0.35, 2.8],
        [mainMastX - 0.04, 2.36],
      ],
      0.22,
      sailMat,
    ),
  );
  // 5: Main topsail
  group.add(
    billowingSail(
      [
        [mainMastX - 0.04, 2.42],
        [-0.32, 2.85],
        [mainMastX - 0.08, 3.46],
      ],
      0.13,
      sailMat,
    ),
  );
  // 6: Mizzen gaff sail
  group.add(
    billowingSail(
      [
        [mizzenX - 0.02, 1.06],
        [-1.9, 1.14],
        [-1.7, 2.4],
        [mizzenX - 0.04, 2.04],
      ],
      0.18,
      sailMat,
    ),
  );
  // 7: Mizzen topsail
  group.add(
    billowingSail(
      [
        [mizzenX - 0.04, 2.08],
        [-1.65, 2.42],
        [mizzenX - 0.07, 2.82],
      ],
      0.1,
      sailMat,
    ),
  );

  // Small Indonesian red-and-white pennant at mainmast peak
  const flagRed = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.09), mats.fabric("#dc2626"));
  flagRed.position.set(mainMastX - 0.24, mainH + 0.02, 0);
  const flagWhite = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.09), mats.fabric("#ffffff"));
  flagWhite.position.set(mainMastX - 0.24, mainH - 0.07, 0);
  group.add(flagRed, flagWhite);

  // Rigging lines
  const rigPts = [
    mainMastX - 0.08, mainH, 0, mizzenX - 0.07, mizzenH, 0,
    mainMastX - 0.08, mainH, 0, 3.55, 1.32, 0,
    mainMastX - 0.04, 2.8, 0, 2.82, 1.14, 0,
    mainMastX - 0.04, 2.4, 0, 0.72, 0.58, 0.62,
    mainMastX - 0.04, 2.4, 0, 0.72, 0.58, -0.62,
    mizzenX - 0.05, 2.2, 0, -0.9, 0.58, 0.58,
    mizzenX - 0.05, 2.2, 0, -0.9, 0.58, -0.58,
  ];
  const rigGeo = new THREE.BufferGeometry();
  rigGeo.setAttribute("position", new THREE.Float32BufferAttribute(rigPts, 3));
  group.add(new THREE.LineSegments(rigGeo, ropeMat));

  anchor(group, "masts", mainMastX, 2.35, 0.14);
  anchor(group, "sails", 1.85, 2.2, 0.22);
  anchor(group, "hull", 0.15, 0.28, 0.72);
  anchor(group, "rudder", -2.35, 0.2, 0.5);

  enableShadows(group);

  return {
    group,
    materials: mats,
    update(t) {
      // Gentle pennant flutter
      flagRed.rotation.y = Math.sin(t * 4.5) * 0.18;
      flagWhite.rotation.y = Math.sin(t * 4.5 - 0.4) * 0.18;
    },
  };
}

export function buildFerry(): BuiltVehicle {
  const mats = new TransportMaterials();
  const group = new THREE.Group();

  const white = mats.paint("#f8fafc", 0.35, 0.15);
  const blueHull = mats.paint("#124e89", 0.38, 0.25);
  const redLower = mats.paint("#b4232c", 0.48, 0.2);
  const winTex = mats.windowRowsTexture("#f8fafc", 16, 1, "#1e3a5f");
  const deckWinMat = mats.textured(winTex, "#f8fafc", { roughness: 0.38 });

  // Broad Ro-Ro hull
  const hullGeo = hullGeometry({
    length: 5.4,
    beam: 1.72,
    draft: 0.44,
    freeboard: 0.56,
    bowSharpness: 1.9,
    sternWidth: 0.88,
    sheer: 0.08,
  });
  group.add(new THREE.Mesh(hullGeo, blueHull));

  // Red antifouling lower band
  const lower = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.26, 1.54), redLower);
  lower.position.set(-0.2, -0.14, 0);
  group.add(lower);

  // Stacked white passenger decks
  const carDeck = new THREE.Mesh(new RoundedBoxGeometry(4.4, 0.54, 1.58, 3, 0.04), white);
  carDeck.position.set(-0.1, 0.82, 0);
  group.add(carDeck);

  const paxDeck = new THREE.Mesh(new RoundedBoxGeometry(3.85, 0.42, 1.52, 3, 0.04), deckWinMat);
  paxDeck.position.set(-0.08, 1.28, 0);
  group.add(paxDeck);

  const upperDeck = new THREE.Mesh(new RoundedBoxGeometry(3.1, 0.38, 1.42, 3, 0.04), deckWinMat);
  upperDeck.position.set(0.15, 1.66, 0);
  group.add(upperDeck);

  // Accent stripe
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(4.45, 0.09, 1.61), mats.paint("#f59e0b", 0.35, 0.15));
  stripe.position.set(-0.1, 0.98, 0);
  group.add(stripe);

  // Navigation bridge protruding slightly forward
  const bridge = new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.36, 1.68, 3, 0.05), white);
  bridge.position.set(1.25, 2.02, 0);
  group.add(bridge);
  const bridgeGlass = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.16, 1.58), mats.darkGlass);
  bridgeGlass.position.set(1.28, 2.04, 0);
  group.add(bridgeGlass);

  // Mast & radar scanner
  group.add(rod([1.1, 2.2, 0], [1.0, 2.68, 0], 0.035, mats.chrome));
  const radar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.56), white);
  radar.position.set(1.0, 2.62, 0);
  group.add(radar);

  // Striped funnel
  const funnel = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.72, 0.38, 3, 0.08), mats.paint("#d62828", 0.38, 0.2));
  funnel.position.set(-0.95, 2.16, 0);
  funnel.rotation.z = -0.14;
  group.add(funnel);
  const fBand = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.12, 0.4), mats.paint("#f59e0b", 0.35, 0.2));
  fBand.position.set(-0.96, 2.26, 0);
  fBand.rotation.z = -0.14;
  group.add(fBand);
  const fTop = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.12, 0.38), mats.matte("#1b1f26"));
  fTop.position.set(-1.0, 2.48, 0);
  fTop.rotation.z = -0.14;
  group.add(fTop);

  // Orange lifeboats mounted along both sides
  for (const s of [-1, 1]) {
    for (const lx of [-0.55, 0.15]) {
      const boat = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.28, 6, 12), mats.paint("#f97316", 0.35, 0.1));
      boat.rotation.z = Math.PI / 2;
      boat.position.set(lx, 1.38, s * 0.84);
      group.add(boat);
    }
  }

  // Hinged bow vehicle ramp door
  const ramp = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.72, 0.92), mats.metal("#475569", 0.55));
  ramp.position.set(2.58, 0.52, 0);
  ramp.rotation.z = 0.28;
  group.add(ramp);

  anchor(group, "car-ramp", 2.66, 0.62, 0.0);
  anchor(group, "bridge", 1.55, 2.08, 0.84);
  anchor(group, "lifeboats", -0.2, 1.4, 0.9);
  anchor(group, "funnel", -0.95, 2.38, 0.22);

  enableShadows(group);

  return {
    group,
    materials: mats,
    update(_t, dt) {
      radar.rotation.y += dt * 2.2;
    },
  };
}

export function buildContainerShip(): BuiltVehicle {
  const mats = new TransportMaterials();
  const group = new THREE.Group();

  const hullDark = mats.paint("#17324d", 0.42, 0.32);
  const hullRed = mats.paint("#9e2a2b", 0.55, 0.2);

  // Giant long hull above waterline
  const upperGeo = hullGeometry({
    length: 6.4,
    beam: 1.48,
    draft: 0.12,
    freeboard: 0.62,
    bowSharpness: 2.2,
    sternWidth: 0.82,
    sheer: 0.1,
  });
  group.add(new THREE.Mesh(upperGeo, hullDark));

  // Red antifouling lower hull
  const lowerGeo = hullGeometry({
    length: 6.25,
    beam: 1.44,
    draft: 0.48,
    freeboard: 0.04,
    bowSharpness: 2.0,
    sternWidth: 0.72,
    sheer: 0,
  });
  group.add(new THREE.Mesh(lowerGeo, hullRed));

  // Bulbous bow protruding at waterline
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 14), hullRed);
  bulb.scale.set(1.9, 0.82, 0.76);
  bulb.position.set(3.22, -0.18, 0);
  group.add(bulb);

  // Stern bronze propeller
  const prop = new THREE.Group();
  prop.position.set(-3.08, -0.25, 0);
  prop.add(new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), mats.goldFoil));
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.22, 0.09), mats.goldFoil);
    b.position.set(0, Math.sin(a) * 0.14, Math.cos(a) * 0.14);
    b.rotation.x = a;
    b.rotation.y = 0.45;
    prop.add(b);
  }
  group.add(prop);

  // Instanced colorful shipping containers stacked in bays
  const colors = ["#d62828", "#0284c7", "#16a34a", "#f59e0b", "#ea580c", "#64748b", "#0f766e", "#f8fafc"];
  const boxW = 0.56;
  const boxH = 0.2;
  const boxD = 0.22;
  const cols = 7; // along X
  const lanes = 5; // across Z
  const maxRows = 4;
  const total = cols * lanes * maxRows;

  const boxGeo = new THREE.BoxGeometry(boxW - 0.02, boxH - 0.015, boxD - 0.015);
  const inst = new THREE.InstancedMesh(boxGeo, mats.metal("#ffffff", 0.52, 0.15), total);
  const dummy = new THREE.Object3D();
  const c = new THREE.Color();
  let idx = 0;
  let seed = 404;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  for (let xi = 0; xi < cols; xi++) {
    const x = -0.95 + xi * 0.59;
    // Leave a bay lower near bow and stern for realistic silhouette
    const hCap = xi === cols - 1 ? 3 : maxRows;
    for (let zi = 0; zi < lanes; zi++) {
      const z = -0.48 + zi * 0.24;
      for (let yi = 0; yi < hCap; yi++) {
        if (yi === hCap - 1 && rand() > 0.72) continue;
        dummy.position.set(x, 0.72 + yi * boxH, z);
        dummy.updateMatrix();
        inst.setMatrixAt(idx, dummy.matrix);
        c.set(colors[Math.floor(rand() * colors.length)]);
        inst.setColorAt(idx, c);
        idx++;
      }
    }
  }
  inst.count = idx;
  inst.instanceMatrix.needsUpdate = true;
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  inst.castShadow = true;
  inst.receiveShadow = true;
  group.add(inst);

  // Tall stern superstructure & bridge tower
  const white = mats.paint("#f4f6f9", 0.35, 0.15);
  const tower = new THREE.Mesh(new RoundedBoxGeometry(0.84, 1.38, 1.32, 3, 0.04), white);
  tower.position.set(-2.02, 1.28, 0);
  group.add(tower);

  const bridgeWing = new THREE.Mesh(new RoundedBoxGeometry(0.48, 0.24, 1.62, 2, 0.03), white);
  bridgeWing.position.set(-1.92, 1.98, 0);
  group.add(bridgeWing);
  const bWin = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.11, 1.56), mats.darkGlass);
  bWin.position.set(-1.91, 2.0, 0);
  group.add(bWin);

  // Funnel behind bridge
  const funnel = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.62, 0.38, 2, 0.05), mats.paint("#e0531f", 0.4, 0.2));
  funnel.position.set(-2.54, 1.72, 0);
  group.add(funnel);
  const fCap = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.14, 0.4), mats.matte("#1c2026"));
  fCap.position.set(-2.54, 2.02, 0);
  group.add(fCap);

  anchor(group, "containers", 0.8, 1.36, 0.56);
  anchor(group, "bridge", -1.9, 2.06, 0.82);
  anchor(group, "bulbous-bow", 3.45, -0.14, 0.0);
  anchor(group, "propeller", -3.14, -0.25, 0.24);

  enableShadows(group);

  return {
    group,
    materials: mats,
    update(_t, dt, moving) {
      if (moving) prop.rotation.x += dt * 7;
    },
  };
}

export function buildSubmarine(): BuiltVehicle {
  const mats = new TransportMaterials();
  const group = new THREE.Group();

  const hullMat = mats.paint("#27313d", 0.48, 0.48);
  const trimMat = mats.matte("#161b22", 0.72);
  const copperMat = mats.metal("#b07d3c", 0.28);

  // Teardrop hull using LatheGeometry along X
  const pts: THREE.Vector2[] = [];
  const segs = 28;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs; // 0 = stern (-X), 1 = bow (+X)
    const x = -2.45 + t * 4.9;
    let r: number;
    if (t < 0.35) {
      r = 0.56 * Math.pow(t / 0.35, 0.65);
    } else if (t < 0.78) {
      r = 0.56;
    } else {
      const k = (t - 0.78) / 0.22;
      r = 0.56 * Math.sqrt(Math.max(0.001, 1 - k * k));
    }
    pts.push(new THREE.Vector2(Math.max(0.005, r), x));
  }
  const hullGeo = new THREE.LatheGeometry(pts, 32);
  hullGeo.rotateZ(-Math.PI / 2);
  const hull = new THREE.Mesh(hullGeo, hullMat);
  // Sit ~60% submerged below y = 0 waterline
  hull.position.set(0, -0.14, 0);
  group.add(hull);

  // Conning sail rising cleanly above waterline
  const sailShape = new THREE.Shape();
  sailShape.moveTo(-0.55, 0);
  sailShape.lineTo(0.45, 0);
  sailShape.quadraticCurveTo(0.62, 0.35, 0.42, 0.78);
  sailShape.lineTo(-0.46, 0.78);
  sailShape.quadraticCurveTo(-0.62, 0.35, -0.55, 0);
  const sailGeo = new THREE.ExtrudeGeometry(sailShape, {
    depth: 0.28,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 3,
  });
  sailGeo.translate(0, 0, -0.14);
  const sail = new THREE.Mesh(sailGeo, hullMat);
  sail.position.set(0.48, 0.34, 0);
  group.add(sail);

  // Forward dive planes mounted on sail
  for (const s of [-1, 1]) {
    const plane = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.04, 0.46, 2, 0.015), trimMat);
    plane.position.set(0.62, 0.76, s * 0.34);
    group.add(plane);
  }

  // Periscope & radar masts
  group.add(rod([0.62, 1.12, 0], [0.62, 1.62, 0], 0.028, mats.chrome));
  const scopeHead = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.07), trimMat);
  scopeHead.position.set(0.67, 1.64, 0);
  group.add(scopeHead);
  group.add(rod([0.38, 1.12, 0.04], [0.38, 1.48, 0.04], 0.02, mats.chrome));
  group.add(rod([0.24, 1.12, -0.04], [0.24, 1.4, -0.04], 0.015, trimMat));

  // Cruciform stern rudders & hydroplanes
  const vFin = new THREE.Mesh(new RoundedBoxGeometry(0.48, 1.1, 0.05, 2, 0.02), hullMat);
  vFin.position.set(-2.05, -0.14, 0);
  const hFin = new THREE.Mesh(new RoundedBoxGeometry(0.48, 0.05, 1.12, 2, 0.02), hullMat);
  hFin.position.set(-2.05, -0.14, 0);
  group.add(vFin, hFin);

  // Ballast tank flood vent strips along flanks
  for (const s of [-1, 1]) {
    const vent = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.08, 0.04), mats.matte("#3d4a5c", 0.7));
    vent.position.set(-0.2, 0.08, s * 0.54);
    group.add(vent);
  }

  // 7-blade skewed quiet propeller
  const prop = new THREE.Group();
  prop.position.set(-2.5, -0.14, 0);
  prop.add(new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 14).rotateZ(Math.PI / 2), copperMat));
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.28, 0.09), copperMat);
    blade.position.set(0, Math.sin(a) * 0.16, Math.cos(a) * 0.16);
    blade.rotation.x = a + 0.28;
    blade.rotation.y = 0.42;
    prop.add(blade);
  }
  group.add(prop);

  anchor(group, "sail", 0.52, 0.85, 0.22);
  anchor(group, "periscope", 0.65, 1.66, 0.06);
  anchor(group, "ballast", -0.2, 0.12, 0.62);
  anchor(group, "propeller", -2.56, -0.14, 0.24);

  enableShadows(group);

  return {
    group,
    materials: mats,
    update(_t, dt, moving) {
      if (moving) prop.rotation.x += dt * 6.5;
    },
  };
}
