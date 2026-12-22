import * as THREE from "three";
import type { SpecimenRow } from "@/db/schema";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";

export function isAnimal(s: SpecimenRow) {
  return (
    s.realmSlug.includes("animals") ||
    ["chambered-nautilus", "sea-anemone", "moon-jellyfish", "glass-sponge", "coral-reef"].includes(s.slug)
  );
}

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);

export async function animalModel(s: SpecimenRow) {
  const response = await fetch(`/models/animals/${s.slug}.glb`);
  if (!response.ok) throw new Error(`Cannot load model for ${s.slug}`);
  const model = await parseAnimal(s, await response.arrayBuffer());
  const url = s.modelConfig.imageUrl;
  if (url && model.group.getObjectByName("uvScale")) {
    const detail = await new THREE.TextureLoader().loadAsync(url).catch(() => null);
    if (detail) applyDetail(model.group, detail);
  }
  return model;
}

export async function parseAnimal(s: SpecimenRow, glb: ArrayBuffer) {
  const { scene: group } = await loader.parseAsync(glb, "");
  group.updateMatrixWorld(true);
  // Markers are authored in the same coordinate frame as the body before compression.
  const spots = s.hotspots.map((_, i) => {
    const marker = group.getObjectByName("trait_" + i);
    if (!marker) throw new Error(`Missing marker ${i} on ${s.slug}`);
    return marker.getWorldPosition(new THREE.Vector3()).toArray();
  });
  return { group, spots };
}

// The mesh carries inferred colours on every surface. Bake-time visibility
// weights in COLOR_0.a confine fine photographic details to the visible skin.
function applyDetail(group: THREE.Group, detail: THREE.Texture) {
  const camera = group.getObjectByName("camera")!.position;
  const scale = group.getObjectByName("uvScale")!.position;
  const offset = group.getObjectByName("uvOffset")!.position;
  detail.flipY = false;
  detail.colorSpace = THREE.SRGBColorSpace;
  detail.anisotropy = 4;
  group.traverse((mesh) => {
    if (!(mesh instanceof THREE.Mesh)) return;
    const geo = mesh.geometry;
    const position = geo.getAttribute("position");
    const uv = new THREE.BufferAttribute(new Float32Array(position.count * 2), 2);
    const v = new THREE.Vector3();
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld).sub(camera);
      uv.setXY(i, offset.x - (scale.x * v.x) / v.z, offset.y - (scale.y * v.y) / v.z);
    }
    geo.setAttribute("uv", uv);
    mesh.material.dispose();
    const mat = new THREE.MeshStandardMaterial({ map: detail, roughness: 0.91, vertexColors: true });
    mat.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace("#include <map_fragment>", "").replace(
        "#include <color_fragment>",
        `
          vec3 photo = texture2D(map,vMapUv).rgb;
          float coverage = 1.0 - smoothstep(.62,.95,min(photo.r,min(photo.g,photo.b)));
          diffuseColor = vec4(mix(vColor.rgb,photo,coverage * vColor.a * .93),1.);
        `,
      );
    };
    mesh.material = mat;
  });
}
