/*
 * MMAG · "A Universe in Motion" · the 3D universe
 * ------------------------------------------------
 * One Three.js scene shared by the home film and the chapter heroes.
 *
 *   The brand   = a faceless figure at the centre (matte → gold as the work comes together)
 *   The work    = four glass spheres: Design, Technology, Story, Performance (outer → inner)
 *   Strategy    = gravity. Never an object: it is the pull that turns shards into spheres
 *   MMAG        = the purple orbit lines and the yellow path of momentum
 *
 * Everything the page animates lives in `state` (plain numbers). GSAP tweens `state`;
 * this file only reads it, once per frame. Nothing here knows about scrolling.
 */
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';

const BRAND = {
  cream: 0xfaf9f5,
  purple: 0x54078b,
  deep: 0x3a0561,
  yellow: 0xf3c01f,
};

/* The four orbits. Outer orbits are slow, inner ones fast (angular speed ∝ r^-1.5, Kepler).
   That is the retainer rhythm: Design changes quarterly, Performance is tuned weekly. */
export const ORBITS = [
  { key: 'design',      name: 'Design',      r: 6.4, size: 0.62, tilt: [0.30, 0.10], phase: 0.6,
    glass: { color: 0x8447e0, attenuation: 0x54078b, iridescence: 0.8, roughness: 0.06 } },
  { key: 'technology',  name: 'Technology',  r: 5.0, size: 0.56, tilt: [0.24, -0.06], phase: 2.4,
    glass: { color: 0xb3a5e0, attenuation: 0x6a48b0, iridescence: 0.3, roughness: 0.28 } },
  { key: 'story',       name: 'Story',       r: 3.8, size: 0.50, tilt: [0.20, 0.08], phase: 4.1,
    glass: { color: 0xf29a1e, attenuation: 0xc96a00, iridescence: 0.2, roughness: 0.08 } },
  { key: 'performance', name: 'Performance', r: 2.6, size: 0.44, tilt: [0.16, -0.04], phase: 5.3,
    glass: { color: 0xf3c01f, attenuation: 0xc99400, iridescence: 0.1, roughness: 0.05 } },
];
const BASE_SPEED = 0.55; // radians per second at r = 1, scaled by r^-1.5

/* Where each sphere is shown when it gets its own chapter in the film (radians on its orbit). */
const PRESENT_ANGLE = [2.35, 0.75, 2.2, 0.85];
/* The angle all four line up on in "Alignment". */
const ALIGN_ANGLE = 0.32;
const MOBILE_BACK = 1.32; // phones: camera distance multiplier
const MOBILE_LIFT = 0.14; // phones: lift the scene by this share of the screen height

/* The yellow path of momentum (as in the key visual): lower-left → upper-right. */
const PATH_ANGLE = 0.52;
const PATH_DIR = new THREE.Vector3(Math.cos(PATH_ANGLE), Math.sin(PATH_ANGLE), 0);
export const PATH = { angle: PATH_ANGLE, x: Math.cos(PATH_ANGLE), y: Math.sin(PATH_ANGLE), length: 9 };
export { ALIGN_ANGLE };

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);

export function defaultState() {
  return {
    // camera: position, look-at target, and a screen-space shift (fraction of width/height)
    camX: 0, camY: 0.7, camZ: 15, tgtX: 0, tgtY: 0.35, tgtZ: 0, shiftX: 0.16, shiftY: 0,
    figure: 1,        // figure visibility (scale)
    gold: 0,          // 0 matte clay → 1 polished gold
    scatter: 1,       // 1 shards scattered → 0 pulled into orbit
    morph: 0,         // 0 angular prism → 1 sphere
    drift: 0,         // spare shards drifting out of frame (the quiet FOMO)
    map: 0,           // Discover: lines drawn from the brand to each piece
    mapAlpha: 1,
    pulse: 0,         // the moment gravity switches on
    orbitDraw: 0,     // orbits drawing in
    orbitAlpha: 1,
    focus0: 0, focus1: 0, focus2: 0, focus3: 0, // a sphere held at its presentation angle
    align: 0,         // all four line up
    travel: 0,        // the whole system moving along the path
    trails: 0,
    spheres: 1,       // sphere visibility (scale)
    ribbon: 1,        // the yellow path
    spin: 1,          // orbit time multiplier
  };
}

/* ---------------------------------------------------------------- environment */
// A small studio with a violet panel on one side and a warm one on the other,
// so the gold picks up the brand's purple reflections, as in the key visual.
function makeEnvironment(renderer) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf4f1ea);
  const room = new THREE.Mesh(
    new THREE.BoxGeometry(20, 12, 20),
    new THREE.MeshBasicMaterial({ color: 0xece7dd, side: THREE.BackSide })
  );
  scene.add(room);
  const panel = (w, h, color, intensity, pos, rot) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide })
    );
    m.position.set(...pos);
    m.rotation.set(...rot);
    scene.add(m);
  };
  panel(8, 6, 0xffffff, 3.2, [0, 5.9, 0], [Math.PI / 2, 0, 0]);       // soft top light
  panel(5, 7, 0xb39bff, 1.8, [-9.8, 1, 1], [0, Math.PI / 2, 0]);      // violet, left
  panel(6, 7, 0xffd36a, 2.2, [9.8, 1.5, -2], [0, -Math.PI / 2, 0]);   // warm, right
  panel(10, 2, 0xffffff, 1.6, [0, 0.5, 9.8], [0, Math.PI, 0]);        // front fill
  panel(6, 3, 0xb39bff, 0.9, [3, -5.9, 3], [-Math.PI / 2, 0, 0]);     // violet floor bounce
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(scene, 0.03).texture;
  pmrem.dispose();
  return env;
}

/* ---------------------------------------------------------------- the figure */
// A faceless bust: one lathe profile, widened at the shoulders, with a brow, a nose and a chin
// pushed out of the front. Seamless, so the gold reads as one cast object.
function makeFigureGeometry() {
  const profile = [
    [0.001, 2.10], [0.31, 2.04], [0.54, 1.89], [0.67, 1.65], [0.71, 1.39], [0.68, 1.12],
    [0.59, 0.88], [0.47, 0.70], [0.39, 0.58], [0.37, 0.44], [0.40, 0.32], [0.50, 0.22],
    [0.68, 0.12], [0.86, 0.01], [0.98, -0.14], [1.04, -0.36], [1.04, -0.66], [0.99, -1.06],
    [0.93, -1.52], [0.88, -1.92], [0.80, -2.16], [0.55, -2.26], [0.001, -2.28],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const curve = new THREE.SplineCurve(profile);
  const pts = curve.getSpacedPoints(140).reverse(); // bottom → top, so the faces point outward
  const g = new THREE.LatheGeometry(pts, 128, Math.PI, Math.PI * 2);
  const p = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const y = v.y;
    // head is a touch narrower side to side; the torso widens into shoulders and flattens
    const torso = smooth(clamp01((0.36 - y) / 0.42));
    const low = smooth(clamp01((-0.4 - y) / 1.8));          // chest tapers toward the cut
    const sx = lerp(0.9, lerp(1.5, 1.22, low), torso);
    const sz = lerp(1.0, lerp(0.68, 0.6, low), torso);
    let x = v.x * sx;
    let z = v.z * sz;
    // face, front of the head only (+z)
    const front = smooth(clamp01(z / 0.45)) * (y > 0.6 && y < 1.95 ? 1 : 0);
    if (front > 0) {
      let dz = 0;
      // faceless on purpose: only a brow line, a soft nose and a chin, so the head has a direction
      dz += 0.10 * Math.exp(-((x / 0.075) ** 2)) * Math.exp(-(((y - 1.22) / 0.14) ** 2)) * smooth(clamp01((1.38 - y) / 0.2));
      dz += 0.035 * Math.exp(-(((y - 1.45) / 0.08) ** 2)) * Math.exp(-((x / 0.34) ** 2));
      dz += 0.045 * Math.exp(-(((y - 0.82) / 0.09) ** 2)) * Math.exp(-((x / 0.22) ** 2));
      z += dz * front;
    }
    // the head turns a little to the right and lifts its chin: a sculpture, not a mannequin
    const hw = smooth(clamp01((y - 0.3) / 0.5));
    if (hw > 0) {
      const turn = -0.32 * hw, lift = -0.08 * hw;
      const cy = 0.55;
      let yy = y - cy;
      const z1 = z * Math.cos(lift) - yy * Math.sin(lift);
      yy = z * Math.sin(lift) + yy * Math.cos(lift);
      const x2 = x * Math.cos(turn) + z1 * Math.sin(turn);
      const z2 = -x * Math.sin(turn) + z1 * Math.cos(turn);
      x = x2; z = z2; p.setXYZ(i, x, yy + cy, z);
      continue;
    }
    p.setXYZ(i, x, y, z);
  }
  g.deleteAttribute('uv');
  g.deleteAttribute('normal');
  const merged = mergeVertices(g, 1e-4);
  merged.computeVertexNormals();
  return merged;
}

/* ---------------------------------------------------------------- shard → sphere */
// The base shape is a flat octahedron (an angular shard: seen from above it is MMAG's square tile).
// The morph target is the same mesh pushed out to a sphere. One number turns one into the other.
function makeShardGeometry(radius) {
  const sphere = new THREE.OctahedronGeometry(radius, 7); // non-indexed, vertices on the sphere
  const sp = sphere.attributes.position;
  const flat = new Float32Array(sp.count * 3);
  const sphereNormals = new Float32Array(sp.count * 3);
  const v = new THREE.Vector3();
  for (let i = 0; i < sp.count; i++) {
    v.fromBufferAttribute(sp, i);
    const l1 = Math.abs(v.x) + Math.abs(v.y) + Math.abs(v.z);
    const k = radius / l1;
    flat[i * 3] = v.x * k; flat[i * 3 + 1] = v.y * k; flat[i * 3 + 2] = v.z * k;
    v.normalize();
    sphereNormals[i * 3] = v.x; sphereNormals[i * 3 + 1] = v.y; sphereNormals[i * 3 + 2] = v.z;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(flat, 3));
  g.computeVertexNormals(); // non-indexed → flat faces, crisp facets
  g.morphAttributes.position = [new THREE.BufferAttribute(new Float32Array(sp.array), 3)];
  g.morphAttributes.normal = [new THREE.BufferAttribute(sphereNormals, 3)];
  // morph targets are absolute here
  g.morphTargetsRelative = false;
  return g;
}

function glassMaterial(spec, quality) {
  const m = new THREE.MeshPhysicalMaterial({
    color: spec.color,
    roughness: spec.roughness,
    metalness: 0,
    transmission: quality.high ? 0.22 : 0,
    thickness: 1.2,
    ior: 1.42,
    attenuationColor: new THREE.Color(spec.attenuation),
    attenuationDistance: 0.5,
    iridescence: spec.iridescence,
    iridescenceIOR: 1.3,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    envMapIntensity: 0.9,
    transparent: !quality.high,
    opacity: quality.high ? 1 : 0.92,
  });
  if (!quality.high) {
    // phones: no transmission pass; a tinted, glossy body reads as glass on the cream ground
    m.color.lerp(new THREE.Color(0xffffff), 0.12);
  }
  return m;
}

/* ---------------------------------------------------------------- orbit maths */
function orbitBasis(tilt) {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt[0], 0, tilt[1]));
  return q;
}
function orbitPoint(o, angle, out = new THREE.Vector3()) {
  out.set(Math.cos(angle) * o.r, 0, Math.sin(angle) * o.r);
  return out.applyQuaternion(o.q);
}

/* ================================================================== create */
export async function createUniverse(canvas, opts = {}) {
  const mode = opts.mode || 'film'; // 'film' | 'single' | 'system'
  const isMobile = matchMedia('(max-width: 760px)').matches;
  const lowPower = isMobile || (navigator.hardwareConcurrency || 8) <= 4;
  const quality = { high: !lowPower, dpr: Math.min(window.devicePixelRatio || 1, lowPower ? 1.5 : 2) };

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(quality.dpr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  scene.environment = makeEnvironment(renderer);

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 200);
  const state = Object.assign(defaultState(), opts.state || {});

  // lights: the matte figure needs real shading; the gold mostly reads the environment
  scene.add(new THREE.HemisphereLight(0xfff6e8, 0xcfc3e0, 0.25));
  const key = new THREE.DirectionalLight(0xfff1d6, 3.2);
  key.position.set(-8, 4, 3.5);
  const fill = new THREE.DirectionalLight(0xffe7c2, 0.35);
  fill.position.set(6, -1, 6);
  scene.add(fill);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x8a3fd8, 1.2);
  rim.position.set(5, 2, -5);
  scene.add(rim);

  /* --- the system: everything that travels together along the path */
  const system = new THREE.Group();
  scene.add(system);

  /* --- the yellow path of momentum (flat, like the key visual) */
  const ribbonMat = new THREE.MeshBasicMaterial({ color: BRAND.yellow, transparent: true, opacity: 1, depthWrite: false, toneMapped: false });
  const ribbon = new THREE.Mesh(new THREE.PlaneGeometry(90, 4.6), ribbonMat);
  ribbon.rotation.z = PATH_ANGLE;
  ribbon.position.set(0, -0.6, -9);
  ribbon.renderOrder = -2;
  scene.add(ribbon);

  /* --- the figure */
  const figureMat = new THREE.MeshPhysicalMaterial({
    color: 0xc2b6a4, metalness: 0, roughness: 0.75, clearcoat: 0, envMapIntensity: 0.35,
    iridescence: 0, iridescenceIOR: 1.5,
  });
  const gold = new THREE.Color(0xf2b52b);
  const clay = new THREE.Color(0xc2b6a4);
  const figure = new THREE.Mesh(makeFigureGeometry(), figureMat);
  figure.rotation.y = -0.22; // three-quarter view, turned toward the page's words
  figure.position.y = 0;
  system.add(figure);

  /* --- orbits */
  const orbits = ORBITS.map((o) => ({ ...o, q: orbitBasis(o.tilt) }));
  const lineMats = [];
  const orbitLines = orbits.map((o) => {
    const pts = [];
    const seg = 220;
    const v = new THREE.Vector3();
    for (let i = 0; i <= seg; i++) {
      orbitPoint(o, (i / seg) * Math.PI * 2 + o.phase, v);
      pts.push(v.x, v.y, v.z);
    }
    const g = new LineGeometry();
    g.setPositions(pts);
    const m = new LineMaterial({ color: BRAND.purple, linewidth: 1.3, transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false });
    lineMats.push(m);
    const line = new Line2(g, m);
    line.computeLineDistances();
    line.userData.segments = seg;
    system.add(line);
    return line;
  });

  /* --- the gravity pulse: a ring that ripples out through the orbit plane */
  const pulseMat = new THREE.MeshBasicMaterial({ color: BRAND.purple, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false });
  const pulse = new THREE.Mesh(new THREE.RingGeometry(0.985, 1, 160), pulseMat);
  pulse.quaternion.copy(orbits[1].q).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)));
  system.add(pulse);

  /* --- shards that become spheres */
  const rand = mulberry(7);
  const scattered = [
    new THREE.Vector3(-5.6, 2.6, 1.2),   // Design: up-left
    new THREE.Vector3(5.2, 2.2, -1.6),   // Technology: up-right
    new THREE.Vector3(-3.4, -2.4, 2.4),  // Story: low-left
    new THREE.Vector3(4.0, -2.2, 2.0),   // Performance: low-right
  ];
  const spheres = orbits.map((o, i) => {
    const mesh = new THREE.Mesh(makeShardGeometry(o.size), glassMaterial(o.glass, quality));
    mesh.morphTargetInfluences = [0];
    mesh.userData.spin = new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize();
    mesh.userData.home = scattered[i];
    system.add(mesh);
    return mesh;
  });

  // spare shards: some merge into the spheres, two drift away and are lost (the FOMO, unspoken)
  const spares = [];
  const spareSpecs = [
    { pos: [-7.5, 0.4, -2.0], to: 0, s: 0.30, lost: false },
    { pos: [7.2, 0.6, 0.5], to: 1, s: 0.26, lost: true },
    { pos: [-1.6, 3.4, -2.6], to: 2, s: 0.22, lost: false },
    { pos: [2.2, 3.2, 1.0], to: 3, s: 0.20, lost: false },
    { pos: [-6.4, -1.6, -1.0], to: 1, s: 0.24, lost: true },
    { pos: [1.4, -3.0, 3.0], to: 3, s: 0.18, lost: false },
  ];
  for (const sp of spareSpecs) {
    const mesh = new THREE.Mesh(makeShardGeometry(sp.s), glassMaterial(orbits[sp.to].glass, quality));
    mesh.morphTargetInfluences = [0];
    mesh.userData = { ...sp, home: new THREE.Vector3(...sp.pos), spin: new THREE.Vector3(rand(), rand(), rand()).normalize() };
    system.add(mesh);
    spares.push(mesh);
  }

  /* --- Discover: lines from the brand to each piece */
  const mapLines = spheres.map(() => {
    const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const m = new THREE.LineBasicMaterial({ color: BRAND.purple, transparent: true, opacity: 0, toneMapped: false });
    const l = new THREE.Line(g, m);
    system.add(l);
    return l;
  });

  /* --- momentum trails (drawn only while the system travels) */
  const TRAIL = 70;
  const trailMats = [];
  const trails = orbits.map(() => {
    const g = new LineGeometry();
    g.setPositions(new Array(TRAIL * 3).fill(0));
    g.setColors(new Array(TRAIL * 3).fill(1));
    const m = new LineMaterial({ color: 0xffffff, vertexColors: true, linewidth: 2, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
    trailMats.push(m);
    const l = new Line2(g, m);
    l.frustumCulled = false;
    scene.add(l);
    return l;
  });

  /* --- dust: warm specks that give the daylight universe depth */
  const dustCount = isMobile ? 260 : 520;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (rand() - 0.5) * 40;
    dustPos[i * 3 + 1] = (rand() - 0.5) * 24;
    dustPos[i * 3 + 2] = (rand() - 0.5) * 24 - 3;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    color: 0xb48a2c, size: 0.05, sizeAttenuation: true, transparent: true, opacity: 0.55, map: dotTexture(), depthWrite: false,
  }));
  scene.add(dust);

  /* ---------------------------------------------------------------- sizing */
  let W = 1, H = 1;
  function resize() {
    const r = canvas.getBoundingClientRect();
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    for (const m of lineMats) m.resolution.set(W * quality.dpr, H * quality.dpr);
    for (const m of trailMats) m.resolution.set(W * quality.dpr, H * quality.dpr);
  }
  resize();
  addEventListener('resize', resize);

  /* ---------------------------------------------------------------- per-frame */
  const tmp = new THREE.Vector3();
  const tmp2 = new THREE.Vector3();
  const angles = orbits.map((o) => o.phase);
  const listeners = [];
  let time = 0;
  let last = performance.now();
  let running = false;
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  addEventListener('pointermove', (e) => {
    pointer.x = (e.clientX / innerWidth) * 2 - 1;
    pointer.y = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });

  const systemOffset = () => tmp2.copy(PATH_DIR).multiplyScalar(lerp(0, 9, smooth(clamp01(state.travel))));

  function sphereWorld(i, out = new THREE.Vector3()) {
    return out.copy(spheres[i].position).add(system.position);
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += dt * state.spin;
    const s = state;

    // camera (with a slight drift toward the pointer, so the universe feels alive)
    pointer.sx += (pointer.x - pointer.sx) * 0.04;
    pointer.sy += (pointer.y - pointer.sy) * 0.04;
    // phones are portrait: step the camera back so the scene still fits the narrow frame,
    // and lift the scene so it sits above the words (which live in the lower part of the screen)
    const back = isMobile ? MOBILE_BACK : 1;
    camera.position.set(
      s.tgtX + (s.camX - s.tgtX) * back + pointer.sx * 0.35,
      s.tgtY + (s.camY - s.tgtY) * back - pointer.sy * 0.2,
      s.tgtZ + (s.camZ - s.tgtZ) * back
    );
    camera.lookAt(s.tgtX, s.tgtY, s.tgtZ);
    const shiftX = isMobile ? 0 : s.shiftX;
    const shiftY = isMobile ? s.shiftY + MOBILE_LIFT : s.shiftY;
    camera.setViewOffset(W, H, -shiftX * W, shiftY * H, W, H);

    // the system travels along the path
    system.position.copy(systemOffset());

    // figure: matte clay → gold
    const g = smooth(clamp01(s.gold));
    figureMat.color.copy(clay).lerp(gold, g);
    figureMat.metalness = g;
    figureMat.roughness = lerp(0.72, 0.14, g);
    figureMat.envMapIntensity = lerp(0.35, 1.3, g);
    figureMat.iridescence = lerp(0, 0.55, g);
    figureMat.clearcoat = lerp(0, 0.4, g);
    figure.scale.setScalar(Math.max(0.0001, s.figure));
    figure.rotation.y = -0.22 + pointer.sx * 0.06;

    // orbits draw in
    orbitLines.forEach((l, i) => {
      const d = clamp01(s.orbitDraw * 1.25 - i * 0.08);
      l.geometry.instanceCount = Math.floor(l.userData.segments * d);
      l.visible = d > 0.001 && s.orbitAlpha > 0.001;
      lineMats[i].opacity = 0.85 * s.orbitAlpha;
    });

    // gravity pulse
    const pz = clamp01(s.pulse);
    pulse.scale.setScalar(0.4 + pz * 9);
    pulseMat.opacity = pz > 0.001 && pz < 0.9 ? (1 - pz / 0.9) * 0.55 : 0; // gone well before it reaches the outer orbit

    // spheres: free orbit, held for a chapter, or aligned
    const free = clamp01(s.scatter);
    const morph = smooth(clamp01(s.morph));
    const align = smooth(clamp01(s.align));
    // while one sphere is presented, the others recede a little (attention, not deletion)
    const focusMax = Math.max(s.focus0, s.focus1, s.focus2, s.focus3);
    spheres.forEach((m, i) => {
      const o = orbits[i];
      const w = BASE_SPEED * Math.pow(o.r, -1.5);
      angles[i] += w * dt * state.spin;
      const focus = smooth(clamp01(s['focus' + i]));
      let a = angles[i];
      a = lerpAngle(a, PRESENT_ANGLE[i], focus);
      a = lerpAngle(a, ALIGN_ANGLE, align);
      orbitPoint(o, a, tmp);
      // scattered → in orbit along a curling path (pulled in, not slid in)
      const sc = smooth(free);
      const home = m.userData.home;
      const curl = Math.sin(sc * Math.PI) * 1.6;
      m.position.set(
        lerp(tmp.x, home.x, sc) + curl * Math.cos(i * 1.7),
        lerp(tmp.y, home.y, sc) + Math.sin(time * 0.6 + i) * 0.12 * sc,
        lerp(tmp.z, home.z, sc) + curl * Math.sin(i * 1.7)
      );
      m.morphTargetInfluences[0] = morph;
      const tumble = lerp(0.35, 0.12, morph);
      m.rotateOnAxis(m.userData.spin, tumble * dt);
      // a sphere that swings too close to the camera shrinks away, so it never fills the screen over the words
      const near = smooth(clamp01((m.position.distanceTo(tmp2.copy(camera.position).sub(system.position)) - 2.2) / 3));
      const recede = 1 - 0.45 * smooth(clamp01(focusMax - focus));
      m.scale.setScalar(Math.max(0.0001, s.spheres * near * recede));
    });

    // spare shards: merge into their sphere, or drift away and are lost
    spares.forEach((m) => {
      const d = m.userData;
      if (d.lost) {
        const out = smooth(clamp01(s.drift));
        m.position.set(d.home.x + Math.sign(d.home.x) * out * 14, d.home.y + out * 3, d.home.z - out * 6);
        m.scale.setScalar(Math.max(0.0001, (1 - clamp01(1 - s.scatter) ) * (1 - out * 0.4)));
      } else {
        const t = smooth(clamp01(1 - s.scatter));
        sphereWorld(d.to, tmp).sub(system.position);
        m.position.lerpVectors(d.home, tmp, t);
        m.position.y += Math.sin(time * 0.7 + d.s * 20) * 0.1 * (1 - t);
        m.scale.setScalar(Math.max(0.0001, (1 - t) * s.spheres));
      }
      m.morphTargetInfluences[0] = morph;
      m.rotateOnAxis(d.spin, 0.4 * dt);
    });

    // Discover: map lines grow from the brand to each piece
    mapLines.forEach((l, i) => {
      const p = smooth(clamp01(s.map * 1.4 - i * 0.13));
      const pos = l.geometry.attributes.position;
      const from = tmp.set(0, 0.6, 0);
      pos.setXYZ(0, from.x, from.y, from.z);
      const to = spheres[i].position;
      pos.setXYZ(1, lerp(from.x, to.x, p), lerp(from.y, to.y, p), lerp(from.z, to.z, p));
      pos.needsUpdate = true;
      l.material.opacity = 0.7 * p * s.mapAlpha;
      l.visible = p > 0.001 && s.mapAlpha > 0.001;
    });

    // momentum trails: where each sphere has been, as the system moved along the path
    const tr = clamp01(s.trails);
    trails.forEach((l, i) => {
      l.visible = tr > 0.01;
      if (!l.visible) return;
      const o = orbits[i];
      const w = BASE_SPEED * Math.pow(o.r, -1.5);
      const pts = [], cols = [];
      const c = new THREE.Color();
      const base = new THREE.Color(o.glass.color);
      for (let k = 0; k < TRAIL; k++) {
        const back = k / (TRAIL - 1);
        const tv = Math.max(0, s.travel - back * 0.55);
        const off = tmp2.copy(PATH_DIR).multiplyScalar(lerp(0, 9, smooth(clamp01(tv))));
        const a = lerpAngle(angles[i], ALIGN_ANGLE, align) - back * w * 9 - back * 2.2;
        orbitPoint(o, a, tmp).add(off);
        pts.push(tmp.x, tmp.y, tmp.z);
        c.copy(base).lerp(new THREE.Color(BRAND.cream), back);
        cols.push(c.r, c.g, c.b);
      }
      l.geometry.setPositions(pts);
      l.geometry.setColors(cols);
      trailMats[i].opacity = tr * 0.9;
    });

    // the path and the dust
    ribbonMat.opacity = clamp01(s.ribbon);
    ribbon.visible = s.ribbon > 0.001;
    dust.rotation.y = time * 0.01;
    dust.position.x = -s.travel * 3;

    renderer.render(scene, camera);
    for (const fn of listeners) fn(api);
    if (running) raf = requestAnimationFrame(frame);
  }
  let raf = 0;

  /* ---------------------------------------------------------------- api */
  const v3 = new THREE.Vector3();
  const api = {
    state, camera, renderer, quality, orbits, isMobile,
    /** world point → CSS pixels inside the canvas, with the view shift applied */
    project(p) {
      v3.copy(p).project(camera);
      return { x: (v3.x * 0.5 + 0.5) * W, y: (-v3.y * 0.5 + 0.5) * H, visible: v3.z < 1 };
    },
    sphereScreen(i) { return api.project(sphereWorld(i, new THREE.Vector3())); },
    /** a sphere's radius on screen, in CSS pixels */
    sphereRadius(i) {
      const c = sphereWorld(i, new THREE.Vector3());
      const p1 = api.project(c);
      const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0).multiplyScalar(orbits[i].size * spheres[i].scale.x);
      const p2 = api.project(c.add(right));
      return Math.hypot(p2.x - p1.x, p2.y - p1.y);
    },
    figureScreen(y = 0.6) { return api.project(new THREE.Vector3(0, y, 0).add(system.position)); },
    orbitScreen(i, angle) { return api.project(orbitPoint(orbits[i], angle, new THREE.Vector3()).add(system.position)); },
    /**
     * Where the camera should sit to present sphere i, and where to look.
     * The camera stands outside the sphere's orbit, on the line from the brand through the sphere,
     * so the sphere sits in front of the brand it serves (as in the key visual).
     * side tilts the view a little so the brand peeks out on the side away from the words.
     */
    presentPose(i, side = -1, distScale = 1) {
      const o = orbits[i];
      const p = orbitPoint(o, PRESENT_ANGLE[i], new THREE.Vector3());
      const out = new THREE.Vector3(p.x, 0, p.z).normalize();
      const up = new THREE.Vector3(0, 1, 0);
      const across = new THREE.Vector3().crossVectors(up, out); // screen-right when looking inward
      const D = (5.2 + o.size * 2.6) * distScale;
      const cam = p.clone().addScaledVector(out, D).addScaledVector(up, D * 0.3).addScaledVector(across, side * D * 0.22);
      const tgt = p.clone().addScaledVector(out, -0.9).addScaledVector(up, 0.15);
      return { camX: cam.x, camY: cam.y, camZ: cam.z, tgtX: tgt.x, tgtY: tgt.y, tgtZ: tgt.z };
    },
    onFrame(fn) { listeners.push(fn); },
    start() {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    },
    stop() { running = false; cancelAnimationFrame(raf); },
    renderOnce() { const r = running; running = false; frame(performance.now()); running = r; },
    resize,
  };
  return api;
}

/* ---------------------------------------------------------------- helpers */
function lerpAngle(a, b, t) {
  let d = ((b - a) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
  return a + d * t;
}
function mulberry(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function dotTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.5, 'rgba(255,255,255,0.6)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
