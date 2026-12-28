/** Shows one subject at a time in the place it belongs. */
import * as THREE from "three";
import type { ModelRef, Place } from "../types";
import { blobShadow, disposeTree, glow, Player, skyReflections } from "./kit";
import { buildModel, type Built } from "./models";
import { createScenery, type Scenery } from "./scenery";

type Actor = { built: Built; root: THREE.Group; turn: THREE.Group; ref: ModelRef; k: number };
/** Resting angle by kind: crafts face +x and are seen from the front corner. */
const REST: Partial<Record<ModelRef["kind"], number>> = { animal: 0.12, organ: 0.1, fruit: 0.35 };

export function createStage(canvas: HTMLCanvasElement) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 260);
  const hemi = new THREE.HemisphereLight("#ffffff", "#ffffff", 1);
  const sun = new THREE.DirectionalLight("#ffffff", 1);
  scene.add(hemi, sun, sun.target);
  let place: Place | null = null, scenery: Scenery | null = null, reflections: THREE.WebGLRenderTarget | null = null;
  let actor: Actor | null = null;
  let leaving: Actor[] = [];
  let ticket = 0;
  let pin: number | null = null;
  let spin = 0, drag = 0, held = false, idle = 9, cheer = 0;
  const focus = new THREE.Vector3(0, 1.5, 0), want = new THREE.Vector3(0, 1.5, 0), v = new THREE.Vector3(), dir = new THREE.Vector3();
  let distance = 11, wantDistance = 11, yaw = 0, aspect = 1;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const marker = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.2, 36), new THREE.MeshBasicMaterial({ color: "#ffffff", depthTest: false, transparent: true, fog: false, toneMapped: false }));
  const spark = glow("#ffd54a", 1, 0.95);
  (spark.material as THREE.SpriteMaterial).depthTest = false;
  marker.add(spark, ring);
  marker.renderOrder = 20, ring.renderOrder = 21, spark.renderOrder = 20;
  marker.visible = false;
  scene.add(marker);

  const player = new Player(canvas, frame, (w, h) => {
    camera.aspect = aspect = w / h;
    camera.updateProjectionMatrix();
    reach();
  });
  if (player.quality === "high") {
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -4.5, right: 4.5, top: 5, bottom: -3, near: 1, far: 30 });
    sun.shadow.bias = -0.0012, sun.shadow.normalBias = 0.03;
    sun.shadow.intensity = 0.72;
  }

  /** How far back the camera stands so the whole subject fits. */
  function reach() {
    if (!actor) return;
    const { size } = actor.built;
    const half = Math.tan((camera.fov * Math.PI) / 360);
    const wide = Math.max(size.x, size.z * 0.8);
    const fit = Math.max((size.y * 0.72) / half, (wide * 0.62) / (half * aspect));
    const pinned = pin !== null && actor.built.spots[pin];
    wantDistance = THREE.MathUtils.clamp(fit * (scenery?.grounded ? 1.12 : 0.96), 7, 19) * (pinned ? 0.72 : 1);
    want.set(0, size.y * 0.5 + (scenery?.grounded ? 0.18 : 0), 0);
  }

  function setPlace(next: Place) {
    if (next === place) return;
    const old = scenery;
    scenery = createScenery(next, player.quality);
    place = next;
    scene.add(scenery.group);
    reflections?.dispose();
    reflections = skyReflections(player.renderer, scenery.dome, scenery.floor);
    scene.environment = reflections.texture;
    scene.environmentIntensity = 0.6;
    scene.fog = new THREE.Fog(...scenery.fog);
    hemi.color.set(scenery.ambient.sky), hemi.groundColor.set(scenery.ambient.ground), hemi.intensity = scenery.ambient.power;
    sun.color.set(scenery.sun.color), sun.intensity = scenery.sun.power, sun.position.set(...scenery.sun.at);
    if (old) scene.remove(old.group), disposeTree(old.group);
  }

  function drop(a: Actor) {
    scene.remove(a.root);
    a.built.dispose();
    disposeTree(a.root);
  }

  async function show(ref: ModelRef, where: Place) {
    const mine = ++ticket;
    pin = null;
    if (actor && actor.ref.kind === ref.kind && actor.ref.slug === ref.slug && JSON.stringify(actor.ref) === JSON.stringify(ref)) {
      setPlace(where), reach();
      return true;
    }
    const built = await buildModel(ref, player.quality);
    if (mine !== ticket) return built.dispose(), false;
    setPlace(where);
    if (actor) leaving.push(actor);
    const root = new THREE.Group(), turn = new THREE.Group();
    turn.add(built.group), root.add(turn);
    if (scenery!.grounded && where !== "launch") {
      const shade = blobShadow(built.size.x * 1.25, Math.max(1.1, built.size.z * 1.7), player.quality === "low" ? 0.5 : 0.3);
      shade.position.y = 0.035;
      root.add(shade);
    }
    actor = { built, root, turn, ref, k: 0 };
    spin = drag = 0;
    scene.add(root);
    reach();
    player.shadowsChanged();
    return true;
  }

  function frame(t: number, dt: number) {
    if (!scenery) return;
    scenery.tick(still ? 5 : t, still ? 0 : dt);
    for (const a of leaving) {
      a.k -= dt * 4;
      a.root.scale.setScalar(Math.max(0.001, a.k));
      if (a.k <= 0) drop(a);
    }
    leaving = leaving.filter((a) => a.k > 0);
    const spot = actor && pin !== null ? actor.built.spots[pin] : null;
    if (actor) {
      const { built, root, turn, ref } = actor;
      if (actor.k < 1) {
        actor.k = Math.min(1, actor.k + dt * 1.7);
        const e = 1 - (1 - actor.k) ** 3;
        root.scale.setScalar(Math.max(0.001, e * (1 + 0.14 * Math.sin(actor.k * Math.PI))));
        if (actor.k === 1) player.shadowsChanged();
      }
      built.tick?.(t, dt);
      const floats = !scenery.ride && !scenery.grounded;
      root.position.set(0, 0, 0), root.rotation.set(0, 0, 0);
      if (still) root.position.y = 0;
      else if (scenery.ride) scenery.ride({ root, size: built.size }, t, dt);
      else if (floats || (ref.kind === "animal" && ref.swims)) root.position.y = (floats ? 0 : 0.55) + Math.sin(t * 0.9) * 0.14;
      if (cheer > 0) {
        cheer = Math.max(0, cheer - dt);
        root.position.y += Math.abs(Math.sin(cheer * 6.3)) * 0.42 * Math.min(1, cheer);
      }
      idle += held ? 0 : dt;
      let goal = (REST[ref.kind] ?? 0) + (still || scenery.ride ? 0 : Math.sin(t * 0.35) * 0.32);
      if (spot) goal = -Math.atan2(spot.x, spot.z + 0.001) * (ref.kind === "animal" ? 0.55 : 0.85) + yaw;
      if (idle > 2.6 && drag) drag += (0 - drag) * Math.min(1, dt * 1.6);
      spin += (goal - spin) * Math.min(1, dt * 3);
      turn.rotation.y = spin + drag;
    }
    marker.visible = Boolean(spot);
    if (spot && actor) {
      actor.built.group.updateWorldMatrix(true, false);
      actor.built.group.localToWorld(v.copy(spot));
      marker.position.copy(v);
      marker.quaternion.copy(camera.quaternion);
      const p = 1 + 0.16 * Math.sin(t * 4.5);
      ring.scale.setScalar(p), spark.scale.setScalar(0.95 * p);
    }
    const ease = Math.min(1, dt * 3.2);
    v.copy(want);
    if (spot) v.lerp(marker.position, 0.55);
    focus.lerp(v, ease);
    distance += (wantDistance - distance) * ease;
    yaw += (scenery.yaw - yaw) * Math.min(1, dt * 5);
    dir.set(Math.sin(yaw), scenery.ride ? 0.13 : 0.12, Math.cos(yaw)).normalize();
    camera.position.copy(focus).addScaledVector(dir, distance);
    camera.position.y = Math.max(camera.position.y, scenery.grounded ? 0.7 : -5);
    camera.lookAt(focus);
    player.renderer.render(scene, camera);
  }

  /* Turning by hand. Vertical swipes stay with the page. */
  let lastX = 0;
  const down = (e: PointerEvent) => ((held = true), (idle = 0), (lastX = e.clientX), canvas.setPointerCapture(e.pointerId));
  const move = (e: PointerEvent) => held && ((drag += (e.clientX - lastX) * 0.011), (lastX = e.clientX));
  const up = () => ((held = false), (idle = 0));
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  player.start();

  return {
    show,
    pin(i: number | null) {
      pin = i;
      drag = 0;
      reach();
    },
    turn(by: number) {
      drag += by;
      idle = 0;
    },
    cheer: () => void (cheer = 1.5),
    dispose() {
      ticket++;
      player.dispose();
      if (actor) drop(actor);
      leaving.forEach(drop);
      disposeTree(scene);
      reflections?.dispose();
    },
  };
}
export type Stage = ReturnType<typeof createStage>;
