import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { TransportMaterials } from "../materials";
import { anchor, type BuiltVehicle, createCarWheel, enableShadows, rod, tube } from "./helpers";

export function buildBicycle(): BuiltVehicle {
  const mats = new TransportMaterials();
  const group = new THREE.Group();

  const frameMat = mats.paint("#e0531f", 0.28, 0.65);
  const darkMetal = mats.metal("#262930", 0.45);
  const tireR = 0.54;
  const wheelY = tireR + 0.038;
  const rearX = -0.82;
  const frontX = 0.86;
  const bbX = -0.14;
  const bbY = 0.46;
  const seatTopX = -0.34;
  const seatTopY = 1.18;
  const headBotX = 0.56;
  const headBotY = 1.04;
  const headTopX = 0.5;
  const headTopY = 1.24;

  const wheels: THREE.Group[] = [];
  for (const wx of [rearX, frontX]) {
    const w = new THREE.Group();
    w.position.set(wx, wheelY, 0);
    // Tire torus
    w.add(new THREE.Mesh(new THREE.TorusGeometry(tireR, 0.038, 12, 40), mats.rubber));
    // Rim
    w.add(new THREE.Mesh(new THREE.TorusGeometry(tireR - 0.035, 0.014, 8, 40), mats.chrome));
    // Hub
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.11, 14), mats.chrome);
    hub.rotation.x = Math.PI / 2;
    w.add(hub);
    // 24 spokes (crossed subtly)
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const zOff = i % 2 === 0 ? 0.04 : -0.04;
      const spoke = rod(
        [0, 0, zOff],
        [Math.cos(a) * (tireR - 0.038), Math.sin(a) * (tireR - 0.038), 0],
        0.0045,
        mats.chrome,
        6,
      );
      w.add(spoke);
    }
    group.add(w);
    wheels.push(w);
  }

  // Rear cassette gear
  const cassette = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.055, 0.035, 20), mats.metal("#8e96a0", 0.35));
  cassette.rotation.x = Math.PI / 2;
  cassette.position.set(rearX, wheelY, 0.075);
  group.add(cassette);

  // Diamond frame tubes
  group.add(rod([bbX, bbY, 0], [seatTopX, seatTopY, 0], 0.028, frameMat, 12)); // seat tube
  group.add(rod([bbX, bbY, 0], [headBotX, headBotY, 0], 0.031, frameMat, 12)); // down tube
  group.add(rod([seatTopX, seatTopY - 0.04, 0], [headTopX, headTopY - 0.02, 0], 0.026, frameMat, 12)); // top tube
  group.add(rod([headBotX, headBotY, 0], [headTopX, headTopY, 0], 0.034, frameMat, 12)); // head tube

  // Chainstays & seatstays (both sides)
  for (const s of [-1, 1]) {
    group.add(rod([bbX, bbY, s * 0.04], [rearX, wheelY, s * 0.055], 0.017, frameMat));
    group.add(rod([seatTopX, seatTopY - 0.06, s * 0.02], [rearX, wheelY, s * 0.055], 0.014, frameMat));
    // Front fork blades
    group.add(
      tube(
        [
          [headBotX, headBotY, s * 0.025],
          [headBotX + 0.14, 0.8, s * 0.05],
          [frontX, wheelY, s * 0.058],
        ],
        0.018,
        frameMat,
        14,
        10,
      ),
    );
  }

  // Bottom bracket shell
  const bbShell = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.11, 16), frameMat);
  bbShell.rotation.x = Math.PI / 2;
  bbShell.position.set(bbX, bbY, 0);
  group.add(bbShell);

  // Chainring & cranks
  const crankGroup = new THREE.Group();
  crankGroup.position.set(bbX, bbY, 0);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.012, 8, 28), darkMetal);
  ring.position.z = 0.075;
  crankGroup.add(ring);
  const innerDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.008, 10), mats.metal("#444a54", 0.4));
  innerDisc.rotation.x = Math.PI / 2;
  innerDisc.position.z = 0.075;
  crankGroup.add(innerDisc);
  const crankR = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.28, 0.018), darkMetal);
  crankR.position.set(0, 0.12, 0.092);
  const crankL = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.28, 0.018), darkMetal);
  crankL.position.set(0, -0.12, -0.092);
  crankGroup.add(crankR, crankL);

  const pedalR = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.028, 0.1), mats.rubber);
  pedalR.position.set(0, 0.25, 0.14);
  const pedalL = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.028, 0.1), mats.rubber);
  pedalL.position.set(0, -0.25, -0.14);
  crankGroup.add(pedalR, pedalL);
  group.add(crankGroup);

  // Closed loop chain
  const chain = tube(
    [
      [bbX, bbY + 0.14, 0.075],
      [rearX, wheelY + 0.075, 0.075],
      [rearX - 0.07, wheelY, 0.075],
      [rearX, wheelY - 0.075, 0.075],
      [bbX, bbY - 0.14, 0.075],
      [bbX + 0.13, bbY, 0.075],
    ],
    0.011,
    mats.metal("#555a62", 0.5),
    40,
    8,
    true,
  );
  group.add(chain);

  // Seatpost & flattened lathe saddle
  group.add(rod([seatTopX, seatTopY - 0.02, 0], [seatTopX - 0.055, seatTopY + 0.26, 0], 0.019, mats.chrome));
  const saddlePts = [
    new THREE.Vector2(0.001, -0.18),
    new THREE.Vector2(0.045, -0.14),
    new THREE.Vector2(0.07, 0.0),
    new THREE.Vector2(0.095, 0.12),
    new THREE.Vector2(0.06, 0.17),
    new THREE.Vector2(0.001, 0.18),
  ];
  const saddleGeo = new THREE.LatheGeometry(saddlePts, 18);
  saddleGeo.rotateZ(Math.PI / 2);
  saddleGeo.scale(1.15, 0.42, 0.95);
  const saddle = new THREE.Mesh(saddleGeo, mats.matte("#1c1d21", 0.72));
  saddle.position.set(seatTopX - 0.06, seatTopY + 0.28, 0);
  group.add(saddle);

  // Stem & curved drop handlebar
  group.add(rod([headTopX, headTopY, 0], [headTopX - 0.02, headTopY + 0.11, 0], 0.02, darkMetal));
  group.add(rod([headTopX - 0.02, headTopY + 0.11, 0], [headTopX + 0.12, headTopY + 0.12, 0], 0.02, darkMetal));
  for (const s of [-1, 1]) {
    const drop = tube(
      [
        [headTopX + 0.12, headTopY + 0.12, 0],
        [headTopX + 0.12, headTopY + 0.12, s * 0.25],
        [headTopX + 0.24, headTopY + 0.09, s * 0.26],
        [headTopX + 0.27, headTopY - 0.03, s * 0.26],
        [headTopX + 0.15, headTopY - 0.07, s * 0.26],
      ],
      0.018,
      mats.matte("#1f2127", 0.8),
      22,
      10,
    );
    group.add(drop);
    // Brake lever
    const lever = rod(
      [headTopX + 0.26, headTopY + 0.06, s * 0.26],
      [headTopX + 0.31, headTopY - 0.08, s * 0.26],
      0.008,
      mats.chrome,
    );
    group.add(lever);
  }

  // Water bottle on down tube
  const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.2, 16), mats.paint("#0284c7", 0.4, 0.1));
  bottle.position.set(0.21, 0.78, 0);
  bottle.rotation.z = -0.7;
  group.add(bottle);

  anchor(group, "chain-gears", -0.45, 0.45, 0.12);
  anchor(group, "pedals", bbX, bbY + 0.18, 0.16);
  anchor(group, "handlebar-brakes", headTopX + 0.22, headTopY + 0.12, 0.26);
  anchor(group, "tires", frontX, wheelY + 0.22, 0.08);

  enableShadows(group);

  return {
    group,
    materials: mats,
    update(_t, dt, moving) {
      if (!moving) return;
      const w = dt * 6.0;
      for (const wh of wheels) wh.rotation.z -= w;
      crankGroup.rotation.z -= w * 0.5;
      pedalR.rotation.z += w * 0.5;
      pedalL.rotation.z += w * 0.5;
    },
  };
}

export function buildElectricCar(): BuiltVehicle {
  const mats = new TransportMaterials();
  const group = new THREE.Group();

  const bodyMat = mats.paint("#c8262e", 0.24, 0.58);
  const trimMat = mats.matte("#1b1f26", 0.65);

  // Side silhouette extruded across width
  const s = new THREE.Shape();
  s.moveTo(-2.12, 0.36);
  s.lineTo(-2.16, 0.68);
  s.quadraticCurveTo(-2.12, 0.94, -1.94, 1.0);
  s.lineTo(-1.35, 1.12);
  s.quadraticCurveTo(-0.92, 1.44, -0.35, 1.47);
  s.lineTo(0.28, 1.45);
  s.quadraticCurveTo(0.75, 1.38, 1.06, 1.02);
  s.lineTo(1.78, 0.88);
  s.quadraticCurveTo(2.14, 0.78, 2.2, 0.52);
  s.lineTo(2.18, 0.32);
  s.lineTo(1.75, 0.28);
  // Front wheel arch cutout
  s.absarc(1.36, 0.36, 0.4, 0, Math.PI, false);
  s.lineTo(-0.98, 0.28);
  // Rear wheel arch cutout
  s.absarc(-1.38, 0.36, 0.4, 0, Math.PI, false);
  s.lineTo(-2.12, 0.36);

  const carW = 1.66;
  const bodyGeo = new THREE.ExtrudeGeometry(s, {
    depth: carW,
    bevelEnabled: true,
    bevelThickness: 0.09,
    bevelSize: 0.075,
    bevelSegments: 6,
    curveSegments: 20,
  });
  bodyGeo.translate(0, 0, -carW / 2);
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  group.add(body);

  // Under-floor battery tray (visible subtle glow edge)
  const battery = new THREE.Mesh(new RoundedBoxGeometry(2.05, 0.14, 1.46, 3, 0.04), trimMat);
  battery.position.set(-0.02, 0.27, 0);
  group.add(battery);
  const battStrip = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.022, 1.5), mats.emissive("#38bdf8", 1.3));
  battStrip.position.set(-0.02, 0.25, 0);
  group.add(battStrip);

  // Solid cabin interior core under glass
  const interior = new THREE.Mesh(new RoundedBoxGeometry(1.85, 0.42, 1.38, 2, 0.05), mats.matte("#1c222d", 0.9));
  interior.position.set(-0.18, 1.13, 0);
  group.add(interior);

  // Wrap-around dark glass canopy & side windows
  const roofGlass = new THREE.Mesh(new RoundedBoxGeometry(1.52, 0.06, 1.44, 3, 0.025), mats.darkGlass);
  roofGlass.position.set(-0.2, 1.51, 0);
  group.add(roofGlass);

  const windshield = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.66), mats.darkGlass);
  windshield.position.set(0.76, 1.24, 0);
  windshield.rotation.order = "YXZ";
  windshield.rotation.y = Math.PI / 2;
  windshield.rotation.x = -0.88;
  group.add(windshield);

  const rearGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 0.6), mats.darkGlass);
  rearGlass.position.set(-1.26, 1.24, 0);
  rearGlass.rotation.order = "YXZ";
  rearGlass.rotation.y = -Math.PI / 2;
  rearGlass.rotation.x = -0.98;
  group.add(rearGlass);

  // Side window strips
  const winShape = new THREE.Shape();
  winShape.moveTo(-1.12, 1.03);
  winShape.quadraticCurveTo(-0.78, 1.38, -0.32, 1.4);
  winShape.lineTo(0.24, 1.39);
  winShape.quadraticCurveTo(0.62, 1.32, 0.88, 1.02);
  winShape.closePath();
  const sideWinGeo = new THREE.ShapeGeometry(winShape, 14);
  for (const side of [-1, 1]) {
    const win = new THREE.Mesh(sideWinGeo, mats.darkGlass);
    win.position.z = side * (carW / 2 + 0.095);
    if (side === -1) win.rotation.y = Math.PI;
    // Flip X if rotated
    if (side === -1) win.scale.x = -1;
    group.add(win);

    // B-pillar
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.36, 0.02), trimMat);
    pillar.position.set(-0.08, 1.22, side * (carW / 2 + 0.099));
    group.add(pillar);

    // Door handles (flush chrome)
    for (const dx of [0.22, -0.68]) {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.032, 0.02), mats.chrome);
      handle.position.set(dx, 0.88, side * (carW / 2 + 0.095));
      group.add(handle);
    }

    // Side mirrors
    const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, 0.16), trimMat);
    stalk.position.set(0.66, 0.99, side * (carW / 2 + 0.14));
    const cap = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.11, 0.19, 3, 0.04), bodyMat);
    cap.position.set(0.62, 1.02, side * (carW / 2 + 0.25));
    group.add(stalk, cap);
  }

  // Front LED headlight strip & lower aero intake
  const headStrip = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.06, 1.56, 2, 0.02), mats.emissive("#f5f9ff", 2.4));
  headStrip.position.set(2.19, 0.72, 0);
  group.add(headStrip);

  const intake = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.14, 1.18, 2, 0.03), trimMat);
  intake.position.set(2.21, 0.42, 0);
  group.add(intake);

  // Rear full-width LED taillight strip & diffuser
  const tailStrip = new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.055, 1.54, 2, 0.02), mats.emissive("#ff2a2a", 2.1));
  tailStrip.position.set(-2.16, 0.86, 0);
  group.add(tailStrip);

  const diffuser = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.16, 1.48, 2, 0.03), trimMat);
  diffuser.position.set(-2.12, 0.35, 0);
  group.add(diffuser);

  // Subtle charge-port flap on rear-left flank
  const portFlap = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.14, 0.025, 2, 0.01), mats.chrome);
  portFlap.position.set(-1.38, 0.86, carW / 2 + 0.095);
  group.add(portFlap);
  const portRing = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 0.03), mats.emissive("#22c55e", 1.8));
  portRing.position.set(-1.38, 0.86, carW / 2 + 0.098);
  group.add(portRing);

  // 4 alloy wheels
  const wheelPositions: [number, number][] = [
    [1.36, 0.82],
    [1.36, -0.82],
    [-1.38, 0.82],
    [-1.38, -0.82],
  ];
  const wheels: THREE.Group[] = [];
  for (const [wx, wz] of wheelPositions) {
    const wh = createCarWheel(0.36, 0.24, mats, 5);
    wh.position.set(wx, 0.36, wz);
    group.add(wh);
    wheels.push(wh);
  }

  anchor(group, "battery", 0.0, 0.28, 0.86);
  anchor(group, "motor", 1.48, 0.62, 0.0);
  anchor(group, "headlights", 2.22, 0.72, 0.56);
  anchor(group, "charging-port", -1.38, 0.86, carW / 2 + 0.14);
  anchor(group, "tires", 1.36, 0.38, 0.96);

  enableShadows(group);

  return {
    group,
    materials: mats,
    update(_t, dt, moving) {
      if (!moving) return;
      for (const wh of wheels) wh.rotation.z -= dt * 7.5;
    },
  };
}

export function buildCityBus(): BuiltVehicle {
  const mats = new TransportMaterials();
  const group = new THREE.Group();

  const bodyWhite = mats.paint("#f4f6f8", 0.3, 0.22);
  const blueLivery = mats.paint("#0c6bb8", 0.3, 0.35);
  const orangeStripe = mats.paint("#f59e0b", 0.32, 0.25);
  const trim = mats.matte("#1c2026", 0.7);

  // Main rounded body
  const shell = new THREE.Mesh(new RoundedBoxGeometry(6.2, 2.02, 1.88, 5, 0.14), bodyWhite);
  shell.position.set(0, 1.42, 0);
  group.add(shell);

  // Lower blue livery skirt
  const skirt = new THREE.Mesh(new RoundedBoxGeometry(6.22, 0.58, 1.9, 3, 0.08), blueLivery);
  skirt.position.set(0, 0.72, 0);
  group.add(skirt);

  // Accent stripe
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(6.24, 0.11, 1.92), orangeStripe);
  stripe.position.set(0, 1.04, 0);
  group.add(stripe);

  // Dark glass window band wrapping sides + front
  const winSide = new THREE.Mesh(new RoundedBoxGeometry(5.68, 0.72, 1.91, 3, 0.04), mats.darkGlass);
  winSide.position.set(-0.08, 1.62, 0);
  group.add(winSide);

  // Window mullions (pillars)
  for (let i = -2.2; i <= 2.2; i += 0.88) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.74, 1.93), trim);
    mullion.position.set(i, 1.62, 0);
    group.add(mullion);
  }

  // Front panoramic windshield
  const frontGlass = new THREE.Mesh(new RoundedBoxGeometry(0.1, 1.05, 1.72, 3, 0.04), mats.darkGlass);
  frontGlass.position.set(3.09, 1.56, 0);
  group.add(frontGlass);

  // Glowing amber LED destination sign above windshield
  const signBox = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.22, 1.18), trim);
  signBox.position.set(3.11, 2.22, 0);
  group.add(signBox);
  const signGlow = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 1.04), mats.emissive("#ffb703", 2.4));
  signGlow.position.set(3.15, 2.22, 0);
  group.add(signGlow);

  // Headlights & taillights
  for (const s of [-1, 1]) {
    const hl = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.13, 0.26, 2, 0.02), mats.emissive("#fff8e1", 2.2));
    hl.position.set(3.11, 0.62, s * 0.66);
    const tl = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.24, 0.16, 2, 0.02), mats.emissive("#ef4444", 2.0));
    tl.position.set(-3.11, 0.84, s * 0.72);
    group.add(hl, tl);

    // Side mirrors on front arms
    const arm = rod([3.06, 1.92, s * 0.88], [3.26, 1.88, s * 1.08], 0.02, trim);
    const mir = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.34, 0.12, 2, 0.03), trim);
    mir.position.set(3.26, 1.72, s * 1.09);
    group.add(arm, mir);
  }

  // Wide folding doors on +Z side
  for (const dx of [2.12, 0.12]) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.56, 0.05), trim);
    frame.position.set(dx, 1.24, 0.945);
    group.add(frame);
    const dGlass = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.32, 0.06), mats.darkGlass);
    dGlass.position.set(dx, 1.28, 0.95);
    group.add(dGlass);
    const centerBar = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.5, 0.07), mats.chrome);
    centerBar.position.set(dx, 1.24, 0.95);
    group.add(centerBar);
  }

  // Roof AC module + vents
  const acBox = new THREE.Mesh(new RoundedBoxGeometry(2.35, 0.26, 1.24, 4, 0.08), mats.matte("#dde4ec", 0.5));
  acBox.position.set(-0.15, 2.53, 0);
  group.add(acBox);
  for (const vx of [-0.7, 0.4]) {
    const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 18), trim);
    fan.position.set(vx, 2.66, 0);
    group.add(fan);
  }

  // Rear engine vent louvers
  for (let i = 0; i < 4; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 1.26), trim);
    slat.position.set(-3.12, 0.72 + i * 0.12, 0);
    group.add(slat);
  }

  // Wheel arches trim + 4 heavy wheels
  const wheelXs = [1.82, -1.78];
  const wheels: THREE.Group[] = [];
  for (const wx of wheelXs) {
    for (const wz of [-0.88, 0.88]) {
      const wh = createCarWheel(0.42, 0.26, mats, 6);
      wh.position.set(wx, 0.42, wz);
      group.add(wh);
      wheels.push(wh);
    }
  }

  anchor(group, "doors", 2.12, 1.24, 1.0);
  anchor(group, "engine", -3.14, 0.9, 0.0);
  anchor(group, "destination-sign", 3.16, 2.22, 0.0);
  anchor(group, "roof-ac", -0.15, 2.68, 0.0);

  enableShadows(group);

  return {
    group,
    materials: mats,
    update(_t, dt, moving) {
      if (!moving) return;
      for (const wh of wheels) wh.rotation.z -= dt * 5.6;
    },
  };
}

export function buildHighSpeedTrain(): BuiltVehicle {
  const mats = new TransportMaterials();
  const group = new THREE.Group();

  const whiteBody = mats.paint("#f4f7fb", 0.2, 0.35);
  const redStripe = mats.paint("#d62828", 0.26, 0.4);
  const silverTrim = mats.metal("#9aa4b2", 0.3);
  const darkMetal = mats.metal("#232830", 0.5);

  // Rounded-rect cross-section shape extruded along X
  const section = new THREE.Shape();
  const hw = 0.76;
  const h = 1.38;
  section.moveTo(-hw + 0.16, 0);
  section.lineTo(hw - 0.16, 0);
  section.quadraticCurveTo(hw, 0, hw, 0.22);
  section.lineTo(hw, h * 0.62);
  section.quadraticCurveTo(hw, h, hw * 0.36, h);
  section.lineTo(-hw * 0.36, h);
  section.quadraticCurveTo(-hw, h, -hw, h * 0.62);
  section.lineTo(-hw, 0.22);
  section.quadraticCurveTo(-hw, 0, -hw + 0.16, 0);

  // Lead car body (x = -1.6 to +1.85)
  const leadLen = 3.45;
  const leadGeo = new THREE.ExtrudeGeometry(section, {
    depth: leadLen,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.02,
    bevelSegments: 3,
    curveSegments: 16,
  });
  leadGeo.rotateY(Math.PI / 2);
  leadGeo.translate(-1.6, 0.42, 0);
  group.add(new THREE.Mesh(leadGeo, whiteBody));

  // Long aerodynamic bullet nose (half sphere stretched ~3.5x in +X)
  const noseGeo = new THREE.SphereGeometry(0.76, 36, 24, 0, Math.PI, 0, Math.PI);
  noseGeo.rotateY(Math.PI / 2);
  noseGeo.scale(2.95, 0.88, 1.0);
  // Flatten underside cleanly
  const pos = noseGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    // Slight droop toward the tip like Shinkansen/Whoosh
    const droop = -Math.pow(Math.max(0, x / 2.24), 1.6) * 0.28;
    pos.setY(i, Math.max(-0.48, y + droop));
  }
  noseGeo.computeVertexNormals();
  const nose = new THREE.Mesh(noseGeo, whiteBody);
  nose.position.set(1.85, 0.94, 0);
  group.add(nose);

  // Cockpit canopy visor seamlessly on nose
  const visor = new THREE.Mesh(new THREE.SphereGeometry(0.46, 24, 16), mats.darkGlass);
  visor.scale.set(1.65, 0.52, 1.18);
  visor.position.set(2.15, 1.38, 0);
  visor.rotation.z = -0.25;
  group.add(visor);

  // Nose headlights
  for (const s of [-1, 1]) {
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), mats.emissive("#ffffff", 2.4));
    hl.scale.set(1.8, 0.55, 0.9);
    hl.position.set(3.45, 0.88, s * 0.34);
    group.add(hl);
  }

  // Gangway connector + partial second car (x = -4.2 to -1.78)
  const coupler = new THREE.Mesh(new RoundedBoxGeometry(0.28, 1.24, 1.34, 2, 0.06), darkMetal);
  coupler.position.set(-1.7, 1.1, 0);
  group.add(coupler);

  const car2Len = 2.4;
  const car2Geo = new THREE.ExtrudeGeometry(section, {
    depth: car2Len,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.02,
    bevelSegments: 2,
    curveSegments: 14,
  });
  car2Geo.rotateY(Math.PI / 2);
  car2Geo.translate(-4.2, 0.42, 0);
  group.add(new THREE.Mesh(car2Geo, whiteBody));

  // Red Whoosh-inspired livery stripe running both cars + black window strip
  for (const seg of [
    { x: 0.12, len: 3.46 },
    { x: -3.0, len: 2.42 },
  ]) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(seg.len, 0.14, 1.56), redStripe);
    stripe.position.set(seg.x, 0.86, 0);
    group.add(stripe);

    const winBand = new THREE.Mesh(new THREE.BoxGeometry(seg.len - 0.1, 0.34, 1.57), mats.darkGlass);
    winBand.position.set(seg.x, 1.28, 0);
    group.add(winBand);

    const roofLine = new THREE.Mesh(new THREE.BoxGeometry(seg.len, 0.06, 1.1), silverTrim);
    roofLine.position.set(seg.x, 1.81, 0);
    group.add(roofLine);
  }

  // Nose side livery swoosh
  for (const s of [-1, 1]) {
    const swoosh = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.11, 0.08), redStripe);
    swoosh.position.set(2.45, 0.84, s * 0.62);
    swoosh.rotation.y = s * 0.24;
    group.add(swoosh);
  }

  // Bogies (steel wheel trucks underneath)
  const wheels: THREE.Mesh[] = [];
  for (const bx of [0.95, -0.75, -2.9]) {
    const frame = new THREE.Mesh(new RoundedBoxGeometry(1.18, 0.24, 1.24, 2, 0.04), darkMetal);
    frame.position.set(bx, 0.32, 0);
    group.add(frame);
    for (const ax of [-0.36, 0.36]) {
      for (const sz of [-0.46, 0.46]) {
        const wGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.09, 20);
        wGeo.rotateX(Math.PI / 2);
        const w = new THREE.Mesh(wGeo, mats.chrome);
        w.position.set(bx + ax, 0.22, sz);
        group.add(w);
        wheels.push(w);
      }
    }
  }

  // Pantograph on roof
  const panto = new THREE.Group();
  panto.position.set(-2.65, 1.82, 0);
  panto.add(new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.08, 0.56), darkMetal));
  panto.add(rod([-0.15, 0.05, 0], [0.22, 0.34, 0], 0.02, darkMetal));
  panto.add(rod([0.22, 0.34, 0], [-0.08, 0.64, 0], 0.018, mats.chrome));
  const collector = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.035, 0.92), mats.metal("#d97706", 0.35));
  collector.position.set(-0.08, 0.66, 0);
  panto.add(collector);
  group.add(panto);

  anchor(group, "pantograph", -2.65, 2.52, 0.0);
  anchor(group, "aero-nose", 3.55, 0.95, 0.0);
  anchor(group, "bogies", 0.95, 0.3, 0.68);
  anchor(group, "cabin", -0.2, 1.32, 0.8);

  enableShadows(group);

  return {
    group,
    materials: mats,
    update(_t, dt, moving) {
      if (!moving) return;
      for (const w of wheels) w.rotation.z -= dt * 11;
    },
  };
}

export function buildPetrolCar(): BuiltVehicle {
  const mats = new TransportMaterials();
  const group = new THREE.Group();

  const bodyMat = mats.paint("#e11d48", 0.24, 0.48);
  const trimMat = mats.matte("#1e232c", 0.72);
  const chrome = mats.chrome;

  // Classic modern sedan profile (longer sculpted hood for piston engine)
  const s = new THREE.Shape();
  s.moveTo(-2.12, 0.36);
  s.lineTo(-2.06, 0.76);
  s.quadraticCurveTo(-2.0, 0.96, -1.62, 1.0);
  s.lineTo(-1.35, 1.04);
  s.quadraticCurveTo(-1.05, 1.48, -0.58, 1.54);
  s.lineTo(0.32, 1.53);
  s.quadraticCurveTo(0.65, 1.48, 0.92, 1.02);
  s.lineTo(1.78, 0.96);
  s.quadraticCurveTo(2.12, 0.9, 2.16, 0.62);
  s.lineTo(2.16, 0.36);
  s.lineTo(-2.12, 0.36);

  const carW = 1.66;
  const bodyGeo = new THREE.ExtrudeGeometry(s, {
    depth: carW,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.07,
    bevelSegments: 5,
    curveSegments: 18,
  });
  bodyGeo.translate(0, 0, -carW / 2);
  group.add(new THREE.Mesh(bodyGeo, bodyMat));

  // Classic amber racing stripe on doors
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.1, carW + 0.17), mats.paint("#fbbf24", 0.3, 0.3));
  stripe.position.set(0.02, 0.66, 0);
  group.add(stripe);

  // Dark glass cabin + side windows
  const roof = new THREE.Mesh(new RoundedBoxGeometry(1.18, 0.08, 1.46, 3, 0.03), mats.paint("#fff7ed", 0.3, 0.25));
  roof.position.set(-0.14, 1.55, 0);
  group.add(roof);

  const windshield = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.6), mats.darkGlass);
  windshield.position.set(0.64, 1.28, 0);
  windshield.rotation.order = "YXZ";
  windshield.rotation.y = Math.PI / 2;
  windshield.rotation.x = -0.82;
  group.add(windshield);

  const rearGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 0.56), mats.darkGlass);
  rearGlass.position.set(-1.14, 1.28, 0);
  rearGlass.rotation.order = "YXZ";
  rearGlass.rotation.y = -Math.PI / 2;
  rearGlass.rotation.x = -0.92;
  group.add(rearGlass);

  for (const side of [-1, 1]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.36, 0.04), mats.darkGlass);
    win.position.set(-0.2, 1.24, side * (carW / 2 + 0.08));
    group.add(win);
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.38, 0.05), trimMat);
    pillar.position.set(-0.12, 1.24, side * (carW / 2 + 0.085));
    group.add(pillar);
  }

  // Front chrome radiator grille with slats
  const grille = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.36, 1.1, 2, 0.03), chrome);
  grille.position.set(2.19, 0.62, 0);
  group.add(grille);
  for (let i = -3; i <= 3; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, 0.025), trimMat);
    slat.position.set(2.2, 0.62, i * 0.14);
    group.add(slat);
  }

  // Round joyful LED/warm headlights
  for (const side of [-1, 1]) {
    const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 18), chrome);
    bezel.rotation.z = Math.PI / 2;
    bezel.position.set(2.18, 0.72, side * 0.68);
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.09, 16), mats.emissive("#fef08a", 2.0));
    lamp.rotation.z = Math.PI / 2;
    lamp.position.set(2.19, 0.72, side * 0.68);
    group.add(bezel, lamp);

    // Tail lights
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.32), mats.emissive("#ff5252", 1.8));
    tail.position.set(-2.12, 0.72, side * 0.62);
    group.add(tail);
  }

  // Semi-visible 4-cylinder engine block cutaway mound on hood so kids see pistons!
  const engineBlock = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.18, 0.68, 2, 0.04), mats.metal("#475569", 0.4));
  engineBlock.position.set(1.42, 1.0, 0);
  group.add(engineBlock);
  const pistons: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.16, 14), chrome);
    cyl.position.set(1.42 + (i - 1.5) * 0.16, 1.12, 0);
    group.add(cyl);
    pistons.push(cyl);
  }

  // Fuel filler cap on rear flank
  const fuelCap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 16), chrome);
  fuelCap.rotation.x = Math.PI / 2;
  fuelCap.position.set(-1.55, 0.84, carW / 2 + 0.08);
  group.add(fuelCap);

  // Twin chrome exhaust tailpipes & gentle smoke puff spheres
  const puffs: Array<{ mesh: THREE.Mesh; offset: number }> = [];
  const puffMat = new THREE.MeshStandardMaterial({ color: "#e2e8f0", transparent: true, opacity: 0.55, roughness: 1 });
  for (const side of [-0.36, 0.36]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.3, 14), chrome);
    pipe.rotation.z = Math.PI / 2;
    pipe.position.set(-2.22, 0.35, side);
    group.add(pipe);
  }
  for (let i = 0; i < 5; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.1 + (i % 2) * 0.04, 10, 8), puffMat.clone());
    puff.position.set(-2.45 - i * 0.24, 0.38, i % 2 === 0 ? -0.36 : 0.36);
    group.add(puff);
    puffs.push({ mesh: puff, offset: i * 0.2 });
  }

  // 4 alloy wheels
  const wheels: THREE.Group[] = [];
  for (const wx of [1.34, -1.3]) {
    for (const side of [-1, 1]) {
      const w = createCarWheel(0.37, 0.23, mats, 5);
      w.position.set(wx, 0.37, side * 0.84);
      if (side === -1) w.rotation.y = Math.PI;
      group.add(w);
      wheels.push(w);
    }
  }

  anchor(group, "engine", 1.42, 1.18, 0.36);
  anchor(group, "fuel-tank", -1.55, 0.88, carW / 2 + 0.14);
  anchor(group, "exhaust", -2.32, 0.42, 0.38);
  anchor(group, "tires", 1.34, 0.37, 0.98);

  enableShadows(group);

  return {
    group,
    materials: mats,
    update(t, dt, moving) {
      if (!moving) return;
      for (const w of wheels) w.rotation.z -= dt * 6;
      pistons.forEach((p, idx) => {
        p.position.y = 1.11 + Math.sin(t * 14 + idx * Math.PI * 0.5) * 0.045;
      });
      for (const { mesh, offset } of puffs) {
        const phase = (t * 0.85 + offset) % 1;
        mesh.position.x = -2.35 - phase * 1.15;
        mesh.position.y = 0.36 + phase * 0.42;
        mesh.scale.setScalar(0.55 + phase * 1.1);
        const m = mesh.material as THREE.MeshStandardMaterial;
        m.opacity = (1 - phase) * 0.52;
      }
    },
  };
}

export function buildVintageCar1886(): BuiltVehicle {
  const mats = new TransportMaterials();
  const group = new THREE.Group();

  const frameGreen = mats.paint("#1f4d3a", 0.35, 0.55);
  const brass = mats.metal("#d4a23a", 0.28, 0.9);
  const leather = mats.matte("#4a2b1c", 0.78);
  const iron = mats.metal("#262b33", 0.45, 0.8);

  const makeWireWheel = (radius: number, z: number, x: number) => {
    const w = new THREE.Group();
    w.position.set(x, radius + 0.03, z);
    w.add(new THREE.Mesh(new THREE.TorusGeometry(radius, 0.032, 10, 32), mats.rubber));
    w.add(new THREE.Mesh(new THREE.TorusGeometry(radius - 0.025, 0.015, 8, 32), brass));
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.14, 12), brass);
    hub.rotation.x = Math.PI / 2;
    w.add(hub);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      w.add(
        rod(
          [0, 0, i % 2 === 0 ? 0.04 : -0.04],
          [Math.cos(a) * (radius - 0.03), Math.sin(a) * (radius - 0.03), 0],
          0.006,
          brass,
          6,
        ),
      );
    }
    group.add(w);
    return w;
  };

  // Iconic 3-wheel Karl Benz 1886 layout: 2 tall rear + 1 smaller front
  const rearL = makeWireWheel(0.72, 0.78, -0.78);
  const rearR = makeWireWheel(0.72, -0.78, -0.78);
  const frontW = makeWireWheel(0.5, 0, 1.18);

  // Curved tubular chassis
  for (const s of [-0.52, 0.52]) {
    group.add(rod([-1.15, 0.62, s], [0.55, 0.62, s], 0.032, frameGreen));
    group.add(rod([0.55, 0.62, s], [1.18, 0.96, 0], 0.028, frameGreen));
  }
  // Rear axle bar
  group.add(rod([-0.78, 0.75, -0.82], [-0.78, 0.75, 0.82], 0.035, iron));

  // Front fork + vertical steering tiller
  group.add(rod([1.18, 0.53, 0.09], [1.18, 1.15, 0], 0.024, brass));
  group.add(rod([1.18, 0.53, -0.09], [1.18, 1.15, 0], 0.024, brass));
  group.add(rod([1.18, 1.15, 0], [0.42, 1.28, 0], 0.02, iron));
  const tillerKnob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), brass);
  tillerKnob.position.set(0.42, 1.28, 0);
  group.add(tillerKnob);

  // Tufted wooden carriage bench seat
  const floorDeck = new THREE.Mesh(new RoundedBoxGeometry(1.18, 0.08, 1.06, 2, 0.02), mats.matte("#5c3a21", 0.8));
  floorDeck.position.set(-0.08, 0.66, 0);
  group.add(floorDeck);

  const cushion = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.16, 1.02, 3, 0.06), leather);
  cushion.position.set(-0.18, 1.0, 0);
  const backrest = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.58, 1.02, 3, 0.05), leather);
  backrest.position.set(-0.46, 1.28, 0);
  backrest.rotation.z = 0.12;
  group.add(cushion, backrest);

  for (const s of [-0.52, 0.52]) {
    group.add(rod([-0.42, 1.0, s], [-0.42, 1.26, s], 0.02, brass));
    group.add(rod([0.08, 1.0, s], [0.08, 1.26, s], 0.02, brass));
    group.add(rod([-0.42, 1.26, s], [0.08, 1.26, s], 0.024, brass));
    // Seat risers
    group.add(rod([-0.38, 0.66, s * 0.82], [-0.38, 0.96, s * 0.82], 0.022, iron));
    group.add(rod([0.08, 0.66, s * 0.82], [0.08, 0.96, s * 0.82], 0.022, iron));
  }

  // Rear exposed single-cylinder engine & iconic big spinning horizontal flywheel!
  const engineBase = new THREE.Mesh(new RoundedBoxGeometry(0.68, 0.24, 0.58, 2, 0.04), iron);
  engineBase.position.set(-0.92, 0.82, 0);
  group.add(engineBase);
  const brassTank = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.42, 16), brass);
  brassTank.rotation.x = Math.PI / 2;
  brassTank.position.set(-0.7, 0.98, 0);
  group.add(brassTank);

  const flywheel = new THREE.Group();
  flywheel.position.set(-0.98, 0.88, 0);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.04, 10, 32), brass);
  rim.rotation.x = Math.PI / 2;
  flywheel.add(rim);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    flywheel.add(rod([0, 0, 0], [Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45], 0.02, iron, 8));
  }
  group.add(flywheel);

  anchor(group, "battery", -0.92, 1.05, 0.36);
  anchor(group, "motor", -0.98, 0.92, -0.35);
  anchor(group, "engine", -0.98, 1.02, 0.38);
  anchor(group, "fuel-tank", -0.7, 1.12, 0.24);
  anchor(group, "exhaust", -1.25, 0.72, 0.25);
  anchor(group, "headlights", 1.16, 1.15, 0.18);
  anchor(group, "charging-port", -0.7, 1.08, 0.24);
  anchor(group, "tires", 1.18, 0.55, 0.15);

  enableShadows(group);

  return {
    group,
    materials: mats,
    update(_t, dt, moving) {
      if (!moving) return;
      rearL.rotation.z -= dt * 3.2;
      rearR.rotation.z -= dt * 3.2;
      frontW.rotation.z -= dt * 4.6;
      flywheel.rotation.y += dt * 7;
    },
  };
}

export function buildSteamLocomotive1804(): BuiltVehicle {
  const mats = new TransportMaterials();
  const group = new THREE.Group();

  const iron = mats.metal("#1e2329", 0.48, 0.78);
  const red = mats.paint("#dc2626", 0.32, 0.35);
  const brass = mats.metal("#d9a441", 0.26, 0.92);

  // Chassis frame
  const chassis = new THREE.Mesh(new RoundedBoxGeometry(4.4, 0.28, 1.38, 2, 0.04), red);
  chassis.position.set(-0.2, 0.56, 0);
  group.add(chassis);

  // Iron cylindrical boiler
  const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 2.8, 24), iron);
  boiler.rotation.z = Math.PI / 2;
  boiler.position.set(0.55, 1.24, 0);
  group.add(boiler);

  // Brass boiler bands & steam dome
  for (const bx of [-0.4, 0.35, 1.15]) {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.575, 0.575, 0.08, 24), brass);
    band.rotation.z = Math.PI / 2;
    band.position.set(bx, 1.24, 0);
    group.add(band);
  }
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 14), brass);
  dome.position.set(0.35, 1.82, 0);
  group.add(dome);

  // Tall smokestack chimney
  const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.14, 0.85, 16), iron);
  stack.position.set(1.52, 2.02, 0);
  group.add(stack);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.04, 8, 20), brass);
  rim.rotation.x = Math.PI / 2;
  rim.position.set(1.52, 2.42, 0);
  group.add(rim);

  // Headlamp on front boiler door
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), mats.emissive("#fde68a", 2.2));
  lamp.position.set(1.98, 1.48, 0);
  group.add(lamp);

  // Engineer cab
  const cab = new THREE.Mesh(new RoundedBoxGeometry(1.38, 1.48, 1.46, 2, 0.06), red);
  cab.position.set(-1.35, 1.42, 0);
  group.add(cab);
  const cabRoof = new THREE.Mesh(new RoundedBoxGeometry(1.62, 0.12, 1.62, 2, 0.04), iron);
  cabRoof.position.set(-1.35, 2.2, 0);
  group.add(cabRoof);
  const cabWin = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.45, 1.5), mats.darkGlass);
  cabWin.position.set(-1.35, 1.72, 0);
  group.add(cabWin);

  // Front cowcatcher wedge
  const catcher = new THREE.Mesh(new THREE.ConeGeometry(0.65, 0.7, 4), iron);
  catcher.rotation.z = -Math.PI / 2;
  catcher.position.set(2.15, 0.34, 0);
  group.add(catcher);

  // Big driving wheels + coupling rods
  const wheels: THREE.Mesh[] = [];
  for (const wx of [1.15, 0.1, -0.95]) {
    for (const s of [-0.66, 0.66]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 20), red);
      w.rotation.x = Math.PI / 2;
      w.position.set(wx, 0.42, s);
      const tire = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 8, 22), mats.chrome);
      w.add(tire);
      group.add(w);
      wheels.push(w);
    }
  }
  const rods: THREE.Mesh[] = [];
  for (const s of [-0.74, 0.74]) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.08, 0.04), mats.chrome);
    r.position.set(0.1, 0.3, s);
    group.add(r);
    rods.push(r);
  }

  // Fluffy animated steam puffs rising from chimney
  const steam: Array<{ mesh: THREE.Mesh; offset: number }> = [];
  const steamMat = new THREE.MeshStandardMaterial({ color: "#f8fafc", transparent: true, opacity: 0.75, roughness: 1 });
  for (let i = 0; i < 6; i++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), steamMat.clone());
    p.position.set(1.52, 2.55, 0);
    group.add(p);
    steam.push({ mesh: p, offset: i / 6 });
  }

  anchor(group, "pantograph", 1.52, 2.38, 0);
  anchor(group, "aero-nose", 2.05, 1.24, 0);
  anchor(group, "bogies", 0.1, 0.42, 0.78);
  anchor(group, "cabin", -1.35, 1.7, 0.76);

  enableShadows(group);

  return {
    group,
    materials: mats,
    update(t, dt, moving) {
      if (!moving) return;
      for (const w of wheels) w.rotation.y -= dt * 4;
      for (const r of rods) {
        r.position.x = 0.1 + Math.cos(t * 4) * 0.14;
        r.position.y = 0.42 + Math.sin(t * 4) * 0.14;
      }
      for (const { mesh, offset } of steam) {
        const phase = (t * 0.65 + offset) % 1;
        mesh.position.x = 1.52 - phase * 2.1;
        mesh.position.y = 2.5 + phase * 1.45;
        mesh.scale.setScalar(0.55 + phase * 1.65);
        const m = mesh.material as THREE.MeshStandardMaterial;
        m.opacity = (1 - phase) * 0.7;
      }
    },
  };
}
