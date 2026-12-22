import * as THREE from "three";

const maps: Record<string, string> = { earth: "earth_daymap", venus: "venus_atmosphere", "the-sun": "sun" };
export function surfaceMap(slug: string) {
  const map = new THREE.TextureLoader().load(`/worlds/planets/maps/${maps[slug] ?? slug}.jpg`);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 2;
  return map;
}

export function globe(slug: string, radius: number, overview = false) {
  const star = slug === "the-sun";
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(radius, overview ? 40 : 96, overview ? 28 : 64),
    star
      ? new THREE.MeshBasicMaterial({
          map: surfaceMap(slug),
          color: new THREE.Color(2.7, 2.45, 2.4),
          transparent: overview,
          toneMapped: false,
        })
      : new THREE.MeshStandardMaterial({ map: surfaceMap(slug), roughness: 0.94, transparent: overview }),
  );
  ball.rotation.y = slug === "earth" ? -1.88 : slug === "jupiter" ? -0.52 : 0;
  if (slug === "earth") {
    const clouds = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.008, overview ? 32 : 80, overview ? 24 : 48),
      new THREE.MeshStandardMaterial({
        alphaMap: new THREE.TextureLoader().load("/worlds/planets/maps/earth_clouds.jpg"),
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
      }),
    );
    clouds.renderOrder = 1;
    ball.add(clouds);
  }
  const pivot = new THREE.Group();
  pivot.add(ball);
  pivot.rotation.z = slug === "uranus" ? 1.37 : slug === "saturn" ? -0.36 : -0.13;
  if (slug === "saturn" || (!overview && slug === "uranus")) {
    const saturn = slug === "saturn";
    const inner = radius * (saturn ? 1.17 : 1.48),
      outer = radius * (saturn ? 2.2 : 1.77);
    const geo = new THREE.RingGeometry(inner, outer, 160);
    const uv = geo.getAttribute("uv"),
      pos = geo.getAttribute("position");
    for (let i = 0; i < pos.count; i++) {
      uv.setXY(i, (Math.hypot(pos.getX(i), pos.getY(i)) - inner) / (outer - inner), 0.5);
    }
    const ring = new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({
        map: new THREE.TextureLoader().load("/worlds/planets/maps/saturn_ring_alpha.png"),
        color: overview ? new THREE.Color(2.5, 2.1, 1.75) : saturn ? "#e5d4b9" : "#98bbc9",
        side: THREE.DoubleSide,
        transparent: true,
        depthWrite: false,
        opacity: saturn ? 0.95 : 0.45,
      }),
    );
    ring.material.map!.colorSpace = THREE.SRGBColorSpace;
    ring.renderOrder = 2;
    ring.rotation.x = -Math.PI / 2;
    pivot.rotation.x = overview ? 0.03 : 0.29;
    pivot.add(ring);
  }
  if (star) {
    ball.renderOrder = 3;
    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: halo(),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    glow.scale.setScalar(radius * 6.9);
    glow.renderOrder = 5;
    pivot.add(glow);
  }
  return { pivot, ball };
}

function halo() {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!,
    radial = g.createRadialGradient(256, 256, 0, 256, 256, 256);
  for (const [stop, color] of [
    [0, "#ff97240d"],
    [0.24, "#ffb5301c"],
    [0.288, "#fff5b6ba"],
    [0.32, "#ffbc50a0"],
    [0.41, "#f2983e4a"],
    [0.64, "#ff862519"],
    [1, "#d8500400"],
  ] as const)
    radial.addColorStop(stop, color);
  g.fillStyle = radial;
  g.fillRect(0, 0, 512, 512);
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
