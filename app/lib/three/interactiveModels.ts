import * as THREE from "three";
import type { SpecimenRow } from "@/db/schema";
import { BUILDERS as VEHICLE_BUILDERS } from "../../transport/three/models";
import { dressJet } from "../../transport/three/realism";
import { FRUIT_BUILDERS } from "./fruitModels";

export interface NormalizedInteractiveModel {
  group: THREE.Group;
  spots: Array<[number, number, number] | undefined>;
  update?: (t: number, dt: number, moving: boolean) => void;
  dispose: () => void;
}

export function isInteractive3DSpecimen(specimen: SpecimenRow): boolean {
  return (
    (specimen.archetype === "fruit" && specimen.slug in FRUIT_BUILDERS) ||
    (specimen.archetype === "vehicle" && specimen.slug in VEHICLE_BUILDERS)
  );
}

/**
 * Builds a procedural Three.js Fruit or Vehicle model, normalizes its bounding
 * box to fit cleanly above the viewer plinth, and extracts normalized 3D
 * hotspot anchor coordinates (`hs:<id>`).
 */
export function buildInteractive3DModel(specimen: SpecimenRow): NormalizedInteractiveModel | null {
  let rawGroup: THREE.Group;
  let updateFn: ((t: number, dt: number, moving: boolean) => void) | undefined;
  let disposeMaterials: () => void;

  if (specimen.archetype === "fruit") {
    const builder = FRUIT_BUILDERS[specimen.slug];
    if (!builder) return null;
    const built = builder();
    rawGroup = built.group;
    updateFn = built.update ? (t, dt) => built.update!(t, dt) : undefined;
    disposeMaterials = built.dispose;
  } else if (specimen.archetype === "vehicle") {
    const builder = VEHICLE_BUILDERS[specimen.slug];
    if (!builder) return null;
    const built = builder();
    rawGroup = built.group;
    updateFn = built.update;
    const undress = specimen.slug === "jet-airliner" ? dressJet(rawGroup) : undefined;
    disposeMaterials = () => {
      undress?.();
      built.materials.dispose();
    };
  } else {
    return null;
  }

  // Compute bounding box of meshes (excluding lights/helpers)
  rawGroup.updateMatrixWorld(true);
  const box = new THREE.Box3();
  rawGroup.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      box.expandByObject(obj);
    }
  });

  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z, 0.001);
  const targetSpan = specimen.archetype === "fruit" ? 2.55 : 3.2;
  const scale = targetSpan / maxDim;

  const wrapper = new THREE.Group();
  const pivot = new THREE.Group();
  pivot.scale.setScalar(scale);
  pivot.position.set(-center.x * scale, -center.y * scale - 0.08, -center.z * scale);
  pivot.add(rawGroup);
  wrapper.add(pivot);

  // Present vehicles at a flattering 3/4 hero angle by default
  if (specimen.archetype === "vehicle" && specimen.slug !== "rocket") {
    wrapper.rotation.y = -0.35;
  }

  wrapper.updateMatrixWorld(true);

  // Extract hotspot anchor positions in wrapper-local coordinates
  const inverseWrapper = new THREE.Matrix4().copy(wrapper.matrixWorld).invert();
  const worldPos = new THREE.Vector3();
  const spots = specimen.hotspots.map((hotspot) => {
    const found = rawGroup.getObjectByName(`hs:${hotspot.id}`);
    if (!found) return undefined;
    found.getWorldPosition(worldPos);
    worldPos.applyMatrix4(inverseWrapper);
    return [worldPos.x, worldPos.y, worldPos.z] as [number, number, number];
  });

  return {
    group: wrapper,
    spots,
    update: updateFn,
    dispose: disposeMaterials,
  };
}
