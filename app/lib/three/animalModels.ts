import * as THREE from "three";
import type { SpecimenRow } from "@/db/schema";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";

export function isAnimal(s: Pick<SpecimenRow, "realmSlug" | "slug">) {
  return (
    s.realmSlug.includes("animals") ||
    ["chambered-nautilus", "sea-anemone", "moon-jellyfish", "glass-sponge", "coral-reef"].includes(s.slug)
  );
}

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);

export async function animalModel(s: SpecimenRow) {
  // /models is cached as immutable for a year. Bump the revision with the GLBs.
  const response = await fetch(`/models/animals/${s.slug}.glb?v=3`);
  if (!response.ok) throw new Error(`Cannot load model for ${s.slug}`);
  const model = await parseAnimal(s, await response.arrayBuffer());
  const url = s.modelConfig.imageUrl;
  if (url && model.group.getObjectByName("uvScale")) {
    const detail = await new THREE.TextureLoader().loadAsync(url).catch(() => null);
    if (detail) applyDetail(model.group, detail, s.slug);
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

// COLOR_0.a controls how much photographic detail the surface can support.
// Models with a matched opposite flank carry their own UVs for both sides.
function applyDetail(group: THREE.Group, detail: THREE.Texture, slug: string) {
  const camera = group.getObjectByName("camera")!.position;
  const scale = group.getObjectByName("uvScale")!.position;
  const offset = group.getObjectByName("uvOffset")!.position;
  detail.flipY = false;
  detail.colorSpace = THREE.SRGBColorSpace;
  detail.anisotropy = 4;
  const length = coatLength.get(slug);
  const coat = new THREE.Group();
  group.traverse((mesh) => {
    if (!(mesh instanceof THREE.Mesh)) return;
    const geo = mesh.geometry;
    if (!geo.hasAttribute("uv")) {
      const position = geo.getAttribute("position");
      const uv = new THREE.BufferAttribute(new Float32Array(position.count * 2), 2);
      const v = new THREE.Vector3();
      for (let i = 0; i < position.count; i++) {
        v.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld).sub(camera);
        uv.setXY(i, offset.x - (scale.x * v.x) / v.z, offset.y - (scale.y * v.y) / v.z);
      }
      geo.setAttribute("uv", uv);
    }
    if (length) coat.add(makeCoat(mesh, length));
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
  if (coat.children.length) group.add(coat);
}

// Lengths are in specimen space, where the longest dimension is 3.05.
const coatLength = new Map<string, number>();
for (const [length, species] of [
  [0.21, "bornean-orangutan sumatran-orangutan"],
  [0.09, "brown-bear american-bison european-bison brown-throated-sloth llama giant-anteater"],
  [0.06, "eastern-gorilla chimpanzee red-panda giant-panda polar-bear koala grey-wolf red-fox raccoon bactrian-camel"],
  [0.025, "bengal-tiger puma jaguar lion cheetah clouded-leopard european-hedgehog capybara north-american-beaver red-kangaroo meerkat eurasian-otter"],
  [0.035, "snow-leopard iberian-lynx ring-tailed-lemur proboscis-monkey silvery-gibbon goodfellows-tree-kangaroo fennec-fox aye-aye"],
] as const) {
  for (const slug of species.split(" ")) coatLength.set(slug, length);
}

// A tapered tuft per surface sample gives long coats a soft silhouette even
// in profile. Work in specimen space to undo GLB position quantization.
const tuftCorners = [0, 1, 2, 2, 1, 3, 2, 3, 4];
function makeCoat(mesh: THREE.Mesh, length: number) {
  const { position, normal, color } = mesh.geometry.attributes;
  const positions = new Float32Array(position.count * 15);
  const colors = new Float32Array(positions.length);
  const normals = new Float32Array(positions.length);
  const indices = new Uint32Array(position.count * 9);
  const bend = new THREE.Vector3();
  const root = new THREE.Vector3();
  const n = new THREE.Vector3();
  const offset = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const tint = new THREE.Vector3();
  // Stable across reloads and independent of camera motion.
  let seed = 17;
  const random = () => ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  let count = 0;
  let index = 0;
  for (let i = 0; i < position.count; i++) {
    const hidden = 1 - color.getW(i);
    if (hidden < 0.28) continue;
    root.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld);
    n.fromBufferAttribute(normal, i).transformDirection(mesh.matrixWorld);
    // Keep the face, hands and ground contact clear. Comb along the surface,
    // adding lift and a small correlated curl to break up the outline.
    const size =
      length * hidden * THREE.MathUtils.smoothstep(root.y, -1.48, -1.05) *
      (1 - 0.65 * THREE.MathUtils.smoothstep(root.z, 0.1, 0.85));
    if (size < 0.006) continue;
    // Neighbouring strands share the same flow, with smaller changes per strand.
    const wave = Math.sin(root.x * 15 + root.y * 5 + root.z * 11);
    const curl = Math.sin(root.y * 8 + root.z * 5 + wave * 0.5);
    const crown = Math.max(0, n.y) ** 4;
    offset.set(0.21 * curl + 0.13 * wave + random() * 0.16 - 0.08, -1, Math.sin(root.x * 6) * 0.22 - crown * 0.64);
    offset.addScaledVector(n, 0.16 + random() * 0.16 - offset.dot(n));
    tangent.crossVectors(offset, n).normalize().multiplyScalar(0.003 + random() * 0.006);
    offset.multiplyScalar(size * (0.55 + random() * 0.65));
    bend.copy(root).addScaledVector(offset, 0.46).addScaledVector(n, size * 0.12);
    bend.addScaledVector(tangent, wave * size * 6);
    tint.fromBufferAttribute(color, i).multiplyScalar(0.66 + random() * 0.65 + 0.15 * wave);
    root.addScaledVector(tangent, -1).toArray(positions, count);
    root.addScaledVector(tangent, 2).toArray(positions, count + 3);
    bend.addScaledVector(tangent, -0.61).toArray(positions, count + 6);
    bend.addScaledVector(tangent, 1.22).toArray(positions, count + 9);
    root.sub(tangent).add(offset).toArray(positions, count + 12);
    tint.multiplyScalar(0.77).toArray(colors, count);
    tint.toArray(colors, count + 3);
    tint.multiplyScalar(1.44).toArray(colors, count + 6);
    tint.toArray(colors, count + 9);
    tint.multiplyScalar(1.14).toArray(colors, count + 12);
    for (let j = 0; j < 15; j += 3) n.toArray(normals, count + j);
    const base = count / 3;
    for (const corner of tuftCorners) indices[index++] = base + corner;
    count += 15;
  }
  const geo = new THREE.BufferGeometry();
  geo.setIndex(new THREE.BufferAttribute(indices.subarray(0, index), 1));
  geo.setAttribute("position", new THREE.BufferAttribute(positions.subarray(0, count), 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(normals.subarray(0, count), 3));
  geo.setAttribute("color", new THREE.BufferAttribute(colors.subarray(0, count), 3));
  return new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true }));
}
