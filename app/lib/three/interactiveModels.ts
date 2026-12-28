import * as THREE from "three";
import type { SpecimenRow } from "@/db/schema";
import { BUILDERS as VEHICLE_BUILDERS } from "../../transport/three/models";
import { dressJet } from "../../transport/three/realism";
import { FRUIT_BUILDERS } from "./fruitModels";
import { normalizeModel } from "./uploadedModel";

export interface NormalizedInteractiveModel {
  group: THREE.Group;
  spots: Array<[number, number, number] | undefined>;
  update?: (t: number, dt: number, moving: boolean) => void;
  dispose: () => void;
}

export function isInteractive3DSpecimen(specimen: SpecimenRow): boolean {
  return (
    Boolean(specimen.modelConfig.modelUrl) ||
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

  const targetSpan = specimen.archetype === "fruit" ? 2.55 : 3.2;
  return {
    ...normalizeModel(rawGroup, specimen, targetSpan),
    update: updateFn,
    dispose: disposeMaterials,
  };
}
