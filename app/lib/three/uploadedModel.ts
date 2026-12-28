import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import type { SpecimenRow } from "@/db/schema";
import type { NormalizedInteractiveModel } from "./interactiveModels";

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);

/**
 * Fits a model into a box of `targetSpan` above the viewer plinth and reads the
 * positions of its `hs:<id>` anchors, one per hotspot.
 */
export function normalizeModel(raw: THREE.Group, specimen: SpecimenRow, targetSpan: number) {
  // Compute bounding box of meshes (excluding lights/helpers)
  raw.updateMatrixWorld(true);
  const box = new THREE.Box3();
  raw.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      box.expandByObject(obj);
    }
  });

  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z, 0.001);
  const scale = targetSpan / maxDim;

  const group = new THREE.Group();
  const pivot = new THREE.Group();
  pivot.scale.setScalar(scale);
  pivot.position.set(-center.x * scale, -center.y * scale - 0.08, -center.z * scale);
  pivot.add(raw);
  group.add(pivot);

  // Present vehicles at a flattering 3/4 hero angle by default
  if (specimen.archetype === "vehicle" && specimen.slug !== "rocket") {
    group.rotation.y = -0.35;
  }

  group.updateMatrixWorld(true);

  // GLTFLoader strips ":" from names and keeps the original in userData.name.
  const anchors = new Map<string, THREE.Object3D>();
  raw.traverse((obj) => {
    const name: string = obj.userData.name ?? obj.name;
    if (!anchors.has(name)) anchors.set(name, obj);
  });

  // Anchor positions in wrapper-local coordinates
  const inverse = new THREE.Matrix4().copy(group.matrixWorld).invert();
  const spots = specimen.hotspots.map((hotspot) => {
    const found = anchors.get(`hs:${hotspot.id}`);
    if (!found) return undefined;
    return found.getWorldPosition(new THREE.Vector3()).applyMatrix4(inverse).toArray();
  });

  return { group, spots };
}

function disposeLoaded(root: THREE.Object3D) {
  root.traverse((child) => {
    const { geometry, material, skeleton } = child as THREE.SkinnedMesh;
    geometry?.dispose();
    skeleton?.dispose();
    for (const item of [material].flat()) {
      if (!item) continue;
      for (const value of Object.values(item)) {
        if (!(value instanceof THREE.Texture)) continue;
        value.dispose();
        // Decoded ImageBitmaps are not freed by the texture.
        value.source.data?.close?.();
      }
      item.dispose();
    }
  });
}

/** Loads the .glb the admin uploaded. Rejects if there is nothing to show. */
export async function loadUploadedModel(specimen: SpecimenRow): Promise<NormalizedInteractiveModel> {
  const url = specimen.modelConfig.modelUrl!;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Cannot load model for ${specimen.slug}`);
  const { scene } = await loader.parseAsync(await response.arrayBuffer(), "");
  if (!scene.getObjectByProperty("isMesh", true)) {
    disposeLoaded(scene);
    throw new Error(`No mesh in the model for ${specimen.slug}`);
  }
  const model = normalizeModel(scene, specimen, specimen.archetype === "fruit" ? 2.55 : 3.2);
  return { ...model, dispose: () => disposeLoaded(scene) };
}
