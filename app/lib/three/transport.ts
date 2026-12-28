import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

type Point = [number, number, number];
const white = 0xf2f1eb, dark = 0x202429, glass = 0x122432, silver = 0xb9c3ca;
const red = 0xdf3b32, gold = 0xffaf23, blue = 0x1672c1, teal = 0x008d86;
const halfPi = Math.PI / 2;
const sides = [-1, 1];

// Coordinates are shared with the lesson markers. Vehicles face along +X.
function mesh(parent: THREE.Group, geo: THREE.BufferGeometry, color: number, pos: Point) {
  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: color === glass ? .085 : color === dark ? .68 : .29,
    metalness: color === silver ? .82 : color === glass ? .52 : color === dark ? .05 : .17,
  });
  const part = new THREE.Mesh(geo, material);
  part.position.set(...pos);
  parent.add(part);
  return part;
}

function box(g: THREE.Group, c: number, p: Point, w: number, h: number, d: number, r = 0) {
  return mesh(g, r ? new RoundedBoxGeometry(w, h, d, r < .04 ? 1 : 3, r) : new THREE.BoxGeometry(w, h, d), c, p);
}

function oval(g: THREE.Group, c: number, p: Point, x: number, y: number, z: number) {
  const m = mesh(g, new THREE.SphereGeometry(1, Math.max(x,y,z) > .16 ? 40 : 16, Math.max(x,y,z) > .16 ? 24 : 10), c, p);
  m.scale.set(x, y, z);
  return m;
}

function rod(g: THREE.Group, c: number, a: Point, b: Point, radius: number, end = radius) {
  const delta = new THREE.Vector3(...b).sub(new THREE.Vector3(...a));
  const m = mesh(g, new THREE.CylinderGeometry(end, radius, delta.length(), radius > .12 ? 48 : radius < .02 ? 8 : 20), c,
    [(a[0]+b[0])/2, (a[1]+b[1])/2, (a[2]+b[2])/2]);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
  return m;
}

// Extrude a silhouette in the XY plane (sails, fins) or XZ plane (wings).
function panel(g: THREE.Group, c: number, pts: number[][], thickness: number, flat = false) {
  const shape = new THREE.Shape(pts.map(([x,y]) => new THREE.Vector2(x,y)));
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false });
  geo.translate(0, 0, -thickness/2);
  if (flat) geo.rotateX(halfPi);
  return mesh(g, geo, c, [0,0,0]);
}

function wheel(g: THREE.Group, x: number, y: number, z: number, radius: number) {
  for (const [size, depth, color] of [[1,.05,dark],[.65,.053,silver],[.32,.06,dark],[.16,.065,white]]) {
    rod(g, color, [x,y,z-depth], [x,y,z+depth], radius*size);
  }
}

function transit(g: THREE.Group, train: boolean) {
  const color = train ? red : teal;
  const width = train ? .76 : .86;
  box(g, white, [0,.05,0], 3, 1.02, width, .14);
  box(g, color, [0,-.25,0], 3.01, .36, width+.01, .09);
  box(g, dark, [0,-.43,0], 2.76, .09, width-.1, .035);
  box(g, silver, [-.55,.58,0], .72,.09,.53,.04);
  for (const s of sides) {
    const z = s*width/2;
    box(g, gold, [0,-.09,z], 2.85,.04,.025);
    const door = train ? -.7 : .2;
    for (let i = 0; i < 9; i++) {
      const x = (i - 4)*.3;
      if (Math.abs(x-door) < .29) continue;
      box(g, glass, [x,.19,z], .28,.39,.027,.025);
      box(g, 0x57869f, [x,.3,z+s*.014], .25,.025,.008);
    }
    for (const side of sides) {
      const x = door + side*.126;
      box(g, dark, [x,.004,z+s*.014], .248,.81,.026,.02);
      box(g, glass, [x,.05,z+s*.03], .204,.64,.012,.01);
      box(g, gold, [x,-.37,z+s*.03], .22,.02,.012);
    }
    box(g, glass, [s*1.48,.17,0], .055,.48,width-.14,.025);
    box(g, dark, [s*1.49,.434,0], .038,.12,.5,.01);
    box(g, gold, [s*1.515,.434,0], .014,.043,.32);
    for (const side of sides) {
      box(g, s === 1 ? white : red, [s*1.5,-.2,side*.235], .028,.089,.144,.013);
      if (train) {
        for (const axle of sides) wheel(g,s*.91+axle*.18,-.51,side*.26,.14);
      } else wheel(g,s*.94,-.46,side*.38,.217);
    }
    if (train) {
      box(g, dark, [s*.91,-.48,0], .67,.13,.49);
      box(g, silver, [0,-.69,s*.26], 3.32,.08,.075);
      rod(g, dark, [-.27,.57,s*.14], [.19,.77,s*.14], .018);
      rod(g, red, [.19,.77,s*.14], [-.03,1,s*.14], .021);
    }
  }
  if (train) {
    box(g, dark, [-.03,1,0], .07,.04,.62);
    box(g, 0x995932, [0,1.03,0], 3.26,.019,.019);
    for (let i=-5; i<=5; i++) box(g, 0x81513f, [i*.3,-.76,0], .12,.07,.84,.012);
  }
}

function bicycle(g: THREE.Group) {
  for (const x of [-.93,.93]) {
    const center: Point = [x,-.34,0];
    mesh(g, new THREE.TorusGeometry(.61,.057,12,56), dark, center);
    mesh(g, new THREE.TorusGeometry(.551,.019,8,56), silver, center);
    for (let i=0;i<18;i++) {
      const a = i*Math.PI/9;
      rod(g,silver,center,[x+.55*Math.cos(a),-.34+.55*Math.sin(a),0],.008);
    }
    rod(g, dark,[x,-.34,-.1],[x,-.34,.1],.066);
  }
  const saddle: Point = [-.31,.51,0], crank: Point = [-.03,-.4,0], stem: Point = [.64,.46,0];
  for (const a of [saddle,stem]) rod(g, red,crank,a,.058);
  rod(g,red,saddle,stem,.046);
  rod(g,dark,saddle,[-.36,.68,0],.035);
  oval(g,dark,[-.33,.7,0],.23,.057,.125);
  rod(g,silver,stem,[.58,.81,0],.037);
  rod(g,dark,[.58,.81,-.35],[.58,.81,.35],.032);
  for (const s of sides) {
    rod(g,dark,[.58,.81,s*.35],[.75,.81,s*.35],.052);
    rod(g,red,[.93,-.34,s*.09],stem,.032);
    const rear: Point = [-.93,-.34,s*.09];
    rod(g,red,rear,saddle,.032);
    rod(g,red,rear,crank,.03);
    rod(g,dark,[-.93,-.34+s*.08,.12],[-.03,-.4+s*.18,.12],.016);
    rod(g,silver,[-.03,-.4,s*.14],[-.03+s*.15,-.4-s*.19,s*.14],.024);
    box(g,gold,[-.03+s*.15,-.4-s*.19,s*.21],.15,.045,.18);
  }
  rod(g,dark,[-.03,-.4,.08],[-.03,-.4,.12],.18);
  rod(g,silver,[-.93,-.34,.09],[-.93,-.34,.13],.09);
}

function hull(g: THREE.Group, length: number, width: number, y: number, color: number) {
  const outline = [[-1,-.82],[-.9,-1],[.56,-1],[.81,-.67],[1,0],[.81,.67],[.56,1],[-.9,1],[-1,.82]];
  for (const [level, scale, h, c] of [[-.38,.87,.16,red],[-.19,1,.29,color],[0,1,.09,white]]) {
    panel(g,c,outline.map(([x,z])=>[x*length*scale,z*width*scale]),h,true).position.y = y+level;
  }
}

function ship(g: THREE.Group, ferry: boolean) {
  hull(g,1.52,.46,-.13,ferry ? blue : dark);
  const x = ferry ? .64 : -.98;
  box(g,white,[x,.17,0],.59,.62,.72,.04);
  box(g,glass,[x,.56,0],.64,.21,.83,.04);
  box(g,white,[x,.69,0],.7,.06,.89,.02);
  rod(g,dark,[x,.72,0],[x,.99,0],.018);
  box(g,silver,[x,.96,0],.25,.055,.07);
  for (const s of sides) {
    for (let i=-1;i<=1;i++) box(g,glass,[x+i*.16,.28,s*.36],.11,.102,.018);
    box(g,red,[x-.17,.79,s*.25],.16,.18,.14);
    box(g,dark,[x-.17,.88,s*.25],.17,.055,.15);
  }
  if (ferry) {
    box(g,gold,[-1.34,.09,0],.065,.46,.8).rotation.z = .21;
    for (const z of [-.26,0,.26]) {
      box(g,dark,[-1.3,.1,z],.076,.37,.05).rotation.z = .21;
      const car = z === 0 ? -.83 : -.31;
      box(g,z === 0 ? red : gold,[car,.04,z],.54,.14,.22,.036);
      box(g,glass,[car,.15,z],.33,.13,.2,.047);
      for (const s of sides) wheel(g,car+s*.16,-.018,z+.08,.072);
    }
    box(g,white,[-.41,.4,0],1.64,.12,.86,.025);
    for (const s of sides) {
      for (const a of [-1.14,-.54,.15]) box(g,white,[a,.13,s*.4],.052,.48,.052);
      box(g,blue,[-.4,.5,s*.4],1.62,.08,.04);
      for (const a of [-.92,-.58,-.24,.1]) mesh(g,new THREE.TorusGeometry(.084,.025,8,24),red,[a,.4,s*.45]);
    }
  } else {
    const colors = [teal,red,gold,blue,0xa4c0b3,0xcd5728];
    for (let row=0; row<3; row++) for (let j=0; j<3; j++) for (let i=0; i<3; i++) {
      if (row===2 && i===2) continue;
      const px = -.36+i*.54, py = .04+row*.249;
      box(g,colors[(i+row*2+j*3)%6],[px,py,(j-1)*.27],.525,.24,.257,.012);
      if (j !== 1) for (let k=-3; k<=3; k++) box(g,dark,[px+k*.067,py,(j-1)*.399],.009,.21,.007);
    }
  }
}

function sailboat(g: THREE.Group) {
  hull(g,1.32,.37,-.37,teal);
  rod(g,silver,[0,-.39,0],[0,1.47,0],.032);
  rod(g,dark,[-1.15,-.18,0],[0,-.18,0],.025);
  panel(g,0xffd580,[[-1.14,-.14],[-.06,1.36],[-.06,-.14]],.035);
  panel(g,red,[[.1,-.18],[.1,1.16],[1.16,-.25]],.035);
  panel(g,white,[[.1,.02],[.1,.17],[.84,.17],[.95,.02]],.04);
  panel(g,blue,[[-.92,.16],[-.81,.31],[-.06,.31],[-.06,.16]],.04);
  panel(g,dark,[[-.35,-.68],[.32,-.68],[.05,-1.32],[-.26,-1.32]],.095);
  box(g,silver,[-1.13,-.86,0],.21,.8,.06,.024);
  panel(g,red,[[0,1.48],[-.38,1.41],[0,1.32]],.038);
}

function jet(g: THREE.Group, color: number, miniature = false) {
  const paint = miniature ? color : white;
  oval(g,paint,[0,0,0],1.56,.215,.214);
  panel(g,color,[[-1.48,.03],[-1.59,.66],[-1.37,.66],[-.91,.1]],.055);
  for (const s of sides) {
    panel(g,miniature ? color : silver,[[.4,0],[-.49,1.5*s],[-.73,1.5*s],[-.4,0]],.055,true);
    panel(g,color,[[-.99,0],[-1.4,.58*s],[-1.56,.58*s],[-1.31,0]],.044,true).position.y = .08;
    if (miniature) continue;
    box(g,color,[-.63,.09,s*1.49],.23,.21,.036,.016).rotation.x = s*.32;
    box(g,silver,[.04,-.09,s*.65],.23,.26,.065);
    rod(g,color,[-.14,-.19,s*.65],[.35,-.19,s*.65],.136,.168);
    rod(g,silver,[.345,-.19,s*.65],[.39,-.19,s*.65],.169);
    rod(g,dark,[.389,-.19,s*.65],[.397,-.19,s*.65],.138);
    oval(g,silver,[.399,-.19,s*.65],.05,.038,.038);
    for (let i=-7;i<=8;i++) {
      const x = i*.124;
      oval(g,glass,[x,.069,s*.214*Math.sqrt(.9-(x/1.56)**2)],.033,.042,.014);
    }
  }
  oval(g,glass,[1.27,.085,0],.148,.059,.113);
  if (!miniature) oval(g,color,[.08,-.074,0],1.36,.126,.208);
}

function helicopter(g: THREE.Group) {
  oval(g,red,[.36,0,0],.85,.48,.43);
  oval(g,glass,[.66,.047,0],.594,.392,.419);
  box(g,red,[.16,.35,0],.79,.31,.55,.12);
  rod(g,red,[-.21,.03,0],[-1.37,.23,0],.187,.048);
  panel(g,red,[[-1.41,.03],[-1.5,.57],[-1.36,.57],[-1.12,.12]],.065);
  rod(g,silver,[.35,.44,0],[.35,.695,0],.065);
  for (const s of sides) {
    box(g,gold,[.24,-.14,s*.408],.61,.066,.045);
    rod(g,silver,[.02,-.26,s*.24],[.02,-.65,s*.36],.036);
    rod(g,silver,[.7,-.26,s*.24],[.7,-.65,s*.36],.036);
    rod(g,dark,[-.4,-.65,s*.36],[1.05,-.65,s*.36],.043);
    rod(g,dark,[1.05,-.65,s*.36],[1.18,-.55,s*.36],.043);
  }
  for (let i=0; i<2; i++) {
    box(g,dark,[.35,.705,0],2.85,.036,.118,.015).rotation.y = i*halfPi+.27;
    box(g,dark,[-1.32,.23,.081],.65,.065,.032).rotation.z = i*halfPi+.4;
  }
  oval(g,gold,[.35,.74,0],.108,.064,.108);
  oval(g,gold,[-1.32,.23,.097],.064,.064,.039);
}

function balloon(g: THREE.Group) {
  const profile = [[.18,-.56],[.25,-.46],[.47,-.25],[.77,.08],[.92,.36],[.95,.62],[.89,.92],[.74,1.15],[.5,1.34],[.23,1.43],[0,1.44]];
  const curve = new THREE.SplineCurve(profile.map(([r,y])=>new THREE.Vector2(r,y)));
  const span = Math.PI/8;
  for (let i=0; i<16; i++) {
    const strip = new THREE.LatheGeometry(curve.getPoints(32),8,i*span,span);
    const pos = strip.attributes.position;
    for (let j=0;j<pos.count;j++) {
      const bulge = 1+.036*Math.sin(Math.floor(j/33)*Math.PI/8);
      pos.setXYZ(j, pos.getX(j)*bulge, pos.getY(j), pos.getZ(j)*bulge);
    }
    strip.computeVertexNormals();
    mesh(g,strip,[red,gold,white,teal][i%4],[0,0,0]);
  }
  oval(g,red,[0,1.427,0],.25,.038,.25);
  box(g,0xa65b23,[0,-1.24,0],.52,.34,.45,.048);
  box(g,0x633821,[0,-1.08,0],.56,.066,.49,.026);
  for (let i=0;i<4;i++) box(g,0xcf8540,[0,-1.35+i*.063,0],.531,.034,.461,.016);
  for (const x of sides) for (const z of sides) rod(g,dark,[x*.13,-.53,z*.13],[x*.23,-1.09,z*.2],.015);
  rod(g,silver,[0,-.86,0],[0,-.73,0],.091,.115);
  oval(g,gold,[0,-.65,0],.073,.162,.073);
}

function smallJet(g: THREE.Group, c: number, pos: Point, yaw = 0, scale = .26) {
  const plane = new THREE.Group();
  jet(plane,c,true);
  plane.position.set(...pos);
  plane.rotation.y = yaw;
  plane.scale.setScalar(scale);
  g.add(plane);
}

function airport(g: THREE.Group, zone: boolean) {
  if (zone) {
    rod(g,0x69b58e,[0,-.88,0],[0,-.76,0],1.43);
    const volume = rod(g,0x2da8f5,[0,-.76,0],[0,.54,0],1.13);
    Object.assign(volume.material, { transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide });
    for (const y of [-.744,.54]) {
      mesh(g,new THREE.TorusGeometry(1.13,.028,8,64),blue,[0,y,0]).rotation.x = halfPi;
    }
    for (let i=0;i<8;i++) {
      const x = Math.sin(i*Math.PI/4)*1.13, z = Math.cos(i*Math.PI/4)*1.13;
      rod(g,blue,[x,-.76,z],[x,.54,z],.008);
    }
    smallJet(g,red,[.45,1.09,.08],0,.36);
  } else {
    box(g,0x87b98b,[0,-.8,0],3.08,.19,1.85,.095);
    box(g,dark,[.16,-.697,-.13],.33,.017,1.3);
    box(g,gold,[.16,-.684,-.13],.018,.012,1.3);
    smallJet(g,blue,[.16,-.59,-.46],-halfPi,.21);
    smallJet(g,red,[1.02,.68,.4],Math.PI,.34);
  }
  const ground = zone ? -.75 : -.7;
  box(g,dark,[0,ground,.41],zone ? 2 : 3,.043,.34);
  for (let i=zone ? -4 : -6;i<=(zone ? 4 : 6);i++) box(g,white,[i*.214,ground+.023,.41],.119,.012,.026);
  const tower = new THREE.Group();
  tower.position.set(zone ? -.45 : -.81,ground,zone ? -.25 : -.52);
  tower.scale.setScalar(zone ? .44 : 1);
  g.add(tower);
  rod(tower,white,[0,0,0],[0,1,0],.17,.13);
  rod(tower,red,[0,.78,0],[0,.89,0],.16);
  rod(tower,silver,[0,.94,0],[0,1.08,0],.19,.31);
  rod(tower,glass,[0,1.08,0],[0,1.33,0],.28,.36);
  rod(tower,dark,[0,1.33,0],[0,1.41,0],.38);
  rod(tower,white,[0,1.41,0],[0,1.48,0],.22);
  rod(tower,dark,[0,1.48,0],[0,1.81,0],.018);
  oval(tower,red,[0,1.81,0],.046,.046,.046);
  for (let i=0;i<8;i++) {
    const x = Math.sin(i*Math.PI/4), z = Math.cos(i*Math.PI/4);
    rod(tower,white,[x*.28,1.08,z*.28],[x*.36,1.33,z*.36],.015);
  }
}

function routes(g: THREE.Group) {
  const orange = 0xe65e18;
  rod(g,blue,[-1.29,.68,0],[1.29,.68,0],.028);
  rod(g,orange,[0,-.43,-1.29],[0,-.43,1.29],.028);
  for (const s of sides) {
    oval(g,blue,[s*1.29,.68,0],.087,.087,.087);
    oval(g,orange,[0,-.43,s*1.29],.087,.087,.087);
  }
  for (let i=0;i<7;i++) box(g,dark,[0,-.36+.16*i,0],.036,.09,.036);
  smallJet(g,blue,[.59,.68,0],0,.36);
  smallJet(g,orange,[0,-.43,.74],-halfPi,.36);
}

const builders: Record<string, (group: THREE.Group) => void> = {
  "electric-train": g => transit(g,true),
  "city-bus": g => transit(g,false),
  bicycle,
  ferry: g => ship(g,true),
  "container-ship": g => ship(g,false),
  sailboat,
  "passenger-jet": g => jet(g,blue),
  helicopter,
  "hot-air-balloon": balloon,
  "controlled-airspace": g => airport(g,true),
  "flight-routes": routes,
  "air-traffic-control": g => airport(g,false),
};

export function transportView(slug: string) {
  if (slug === "electric-train" || slug === "city-bus") return { yaw: -.58, elevation: .22 };
  if (slug === "air-traffic-control") return { yaw: -.4, elevation: .47 };
  const overhead = ["flight-routes", "passenger-jet", "ferry"].includes(slug);
  return { yaw: overhead ? -.61 : -.39, elevation: overhead ? .47 : .27 };
}

export function transportModel(slug: string) {
  const group = new THREE.Group();
  const source = new THREE.Group();
  builders[slug](source);
  // Batch the many small parts by finish. The translucent control zone
  // remains separate so its back and front faces can be sorted.
  source.updateMatrixWorld(true);
  const batches = new Map<number, { material: THREE.MeshStandardMaterial; geometry: THREE.BufferGeometry[] }>();
  source.traverse((part) => {
    if (!(part instanceof THREE.Mesh)) return;
    const material = part.material as THREE.MeshStandardMaterial;
    const geo = part.geometry as THREE.BufferGeometry;
    if (material.transparent) {
      group.add(new THREE.Mesh(geo.applyMatrix4(part.matrixWorld), material));
      return;
    }
    const id = material.color.getHex();
    const batch = batches.get(id) ?? { material, geometry: [] };
    const triangles = geo.index ? geo.toNonIndexed() : geo;
    triangles.deleteAttribute("uv");
    batch.geometry.push(triangles.applyMatrix4(part.matrixWorld));
    batches.set(id, batch);
  });
  for (const { material, geometry } of batches.values()) {
    const part = new THREE.Mesh(mergeGeometries(geometry), material);
    part.castShadow = part.receiveShadow = true;
    group.add(part);
  }
  group.rotation.y = transportView(slug).yaw;
  return group;
}
