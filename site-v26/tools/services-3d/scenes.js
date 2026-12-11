import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const W = 1600, H = 1200;
const params = new URLSearchParams(location.search);
const sceneName = params.get('scene');

const PRIMARY = new THREE.Color('#D71920');
const HIGHLIGHT = new THREE.Color('#FF777B');
const SHADOW = new THREE.Color('#A80D16');

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.setClearColor(0x000000, 0);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.VSMShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.3;

scene.add(new THREE.HemisphereLight(0xffeeee, 0x5a0610, 0.85));
// Key light: upper left of the camera view, same for every scene
const key = new THREE.DirectionalLight(0xffffff, 2.1);
key.position.set(-3.5, 13, 4.5);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.left = -9; key.shadow.camera.right = 9; key.shadow.camera.top = 9; key.shadow.camera.bottom = -9;
key.shadow.camera.near = 0.5; key.shadow.camera.far = 40;
key.shadow.radius = 20; key.shadow.blurSamples = 25; key.shadow.bias = -0.0004;
scene.add(key);
// Overhead light: tight, soft contact shadow where objects meet the ground
const top = new THREE.DirectionalLight(0xffffff, 0.35);
top.position.set(0.3, 14, 0.6);
top.castShadow = true;
top.shadow.mapSize.set(2048, 2048);
top.shadow.camera.left = -9; top.shadow.camera.right = 9; top.shadow.camera.top = 9; top.shadow.camera.bottom = -9;
top.shadow.radius = 6; top.shadow.blurSamples = 20; top.shadow.bias = -0.0004;
scene.add(top);
const fill = new THREE.DirectionalLight(0xffd9da, 0.55);
fill.position.set(8, 4, 3);
scene.add(fill);

const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ color: SHADOW.clone().multiplyScalar(0.55), opacity: 0.30 }));
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

const material = new THREE.MeshPhysicalMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.62, metalness: 0, clearcoat: 0.12, clearcoatRoughness: 0.55, sheen: 0.0, sheenRoughness: 0.8, sheenColor: new THREE.Color('#ffb3b5') });

const group = new THREE.Group();
scene.add(group);
const add = (geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, parent = group) => {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
  m.castShadow = true; m.receiveShadow = true;
  parent.add(m); return m;
};
const box = (w, h, d, r = 0.1) => new RoundedBoxGeometry(w, h, d, 6, r);
// Rounded cylinder (puck / coin) via lathe profile
const puck = (r, h, f = 0.06, seg = 96) => {
  const pts = [new THREE.Vector2(0, 0)];
  const arc = (cx, cy, a0, a1) => { for (let i = 0; i <= 8; i++) { const a = a0 + (a1 - a0) * i / 8; pts.push(new THREE.Vector2(cx + f * Math.cos(a), cy + f * Math.sin(a))); } };
  arc(r - f, f, -Math.PI / 2, 0);
  arc(r - f, h - f, 0, Math.PI / 2);
  pts.push(new THREE.Vector2(0, h));
  return new THREE.LatheGeometry(pts, seg);
};
const coin = (r = 0.62, h = 0.15) => {
  const f = 0.035, p = [];
  const arc = (cx, cy, a0, a1, rr = f) => { for (let i = 0; i <= 6; i++) { const a = a0 + (a1 - a0) * i / 6; p.push(new THREE.Vector2(cx + rr * Math.cos(a), cy + rr * Math.sin(a))); } };
  p.push(new THREE.Vector2(0, 0.012));
  p.push(new THREE.Vector2(r * 0.80, 0.012));
  p.push(new THREE.Vector2(r * 0.86, 0));
  arc(r - f, f, -Math.PI / 2, 0);
  arc(r - f, h - f, 0, Math.PI / 2);
  p.push(new THREE.Vector2(r * 0.86, h));
  p.push(new THREE.Vector2(r * 0.80, h - 0.012));
  p.push(new THREE.Vector2(0, h - 0.012));
  return new THREE.LatheGeometry(p, 128);
};

const scenes = {
  'market-entry'() {
    add(box(4.9, 0.22, 1.5, 0.08), 0, 0.11, 0);
    [0.9, 1.5, 2.1, 2.7].forEach((h, i) => add(box(0.95, h, 0.95, 0.12), -1.65 + i * 1.1, 0.22 + h / 2, 0));
    group.rotation.y = 0;
  },
  'investment-advisory'() {
    const R = 1, t = 0.24, d = 1.3;
    const torus = new THREE.TorusGeometry(R, t, 64, 200);
    const chain = new THREE.Group();
    add(torus, -d, 0, 0, 0, 0, 0, chain);
    add(torus, 0, 0, 0, Math.PI / 2, 0, 0, chain);
    add(torus, d, 0, 0, 0, 0, 0, chain);
    chain.rotation.x = -Math.PI / 4;
    const tilt = R * Math.cos(Math.PI / 4) + t;
    chain.position.y = tilt + 0.01;
    group.add(chain);
    group.rotation.y = 0.15;
  },
  'gateway-to-asean'() {
    const sats = [[2.05, 0.75, 0.45], [2.05, 0.45, 0.4], [2.05, 0.95, 0.5], [2.05, 0.55, 0.42], [2.05, 0.65, 0.46]];
    add(puck(0.8, 1.05, 0.09), 0, 0, 0);
    sats.forEach(([rad, h, r], i) => {
      const a = i / sats.length * Math.PI * 2 + 0.35;
      const x = Math.cos(a) * rad, z = Math.sin(a) * rad;
      add(puck(r, h, 0.07), x, 0, z);
      // connector to the hub
      const len = rad - 0.8 - r + 0.2;
      const mid = (0.8 - 0.1 + len / 2);
      const bar = add(new THREE.CapsuleGeometry(0.085, len, 8, 24), Math.cos(a) * mid, 0.28, Math.sin(a) * mid, 0, 0, Math.PI / 2);
      bar.rotation.set(0, -a, Math.PI / 2, 'YXZ');
      // ring link to the next module
      const b = (i + 1) / sats.length * Math.PI * 2 + 0.35;
      const x2 = Math.cos(b) * rad, z2 = Math.sin(b) * rad;
      const nr = sats[(i + 1) % sats.length][2];
      const dist = Math.hypot(x2 - x, z2 - z) - r - nr + 0.2;
      const link = add(new THREE.CapsuleGeometry(0.07, dist, 8, 24), (x + x2) / 2, 0.2, (z + z2) / 2);
      link.rotation.set(0, -Math.atan2(z2 - z, x2 - x), Math.PI / 2, 'YXZ');
    });
  },
  'gateway-to-india'() {
    const s = new THREE.Shape();
    const ow = 1.55, iw = 0.62, spring = 1.45, H = 2.75;
    s.moveTo(-ow, 0); s.lineTo(-iw, 0); s.lineTo(-iw, spring);
    s.absarc(0, spring, iw, Math.PI, 0, true);
    s.lineTo(iw, 0); s.lineTo(ow, 0); s.lineTo(ow, H); s.lineTo(-ow, H); s.lineTo(-ow, 0);
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.9, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 4, curveSegments: 64 });
    geo.translate(0, 0, -0.45);
    add(box(4.1, 0.2, 1.7, 0.06), 0, 0.1, 0);
    add(box(3.7, 0.18, 1.4, 0.06), 0, 0.29, 0);
    add(geo, 0, 0.38 + 0.05, 0);
    add(box(3.6, 0.26, 1.25, 0.07), 0, 0.43 + H + 0.18, 0);
    add(box(2.7, 0.34, 1.05, 0.08), 0, 0.43 + H + 0.31 + 0.17, 0);
    add(box(1.5, 0.3, 0.85, 0.08), 0, 0.43 + H + 0.65 + 0.15, 0);
    group.rotation.y = 0;
  },
  'compliance'() {
    const n = 6, t = 0.3;
    for (let i = 0; i < n; i++) add(box(2.4, t, 2.4, 0.08), 0, t / 2 + i * t, 0);
    group.rotation.y = 0;
  },
  'cfo-advisory'() {
    const c = coin();
    const ux = new THREE.Vector3(1, 0, -1).normalize(), uz = new THREE.Vector3(-1, 0, -1).normalize();
    // [screen offset, depth offset, coins]: back row taller, front row shorter
    const stacks = [[-1.95, 0.75, 5], [-0.65, 0.75, 9], [0.65, 0.75, 13], [1.95, 0.75, 16], [-1.3, -0.6, 3], [0.0, -0.6, 6], [1.3, -0.6, 10]];
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5;
    stacks.forEach(([a, b, n]) => { const p = ux.clone().multiplyScalar(a).addScaledVector(uz, b); for (let i = 0; i < n; i++) add(c, p.x + rnd() * 0.03, i * 0.15, p.z + rnd() * 0.03, 0, rnd() * 3, 0); });
  },
  'management-consulting'() {
    const s = 0.98, g = 1.0;
    const cells = [[0,0,0],[1,0,0],[0,0,1],[1,0,1],[0,1,0],[1,1,0],[0,1,1]];
    cells.forEach(([x, y, z]) => add(box(s, s, s, 0.1), (x - 0.5) * g, y * g + s / 2, (z - 0.5) * g));
    add(box(s, s, s, 0.1), 0.5 * g, 1 * g + s / 2 + 0.5, 0.5 * g);
    group.rotation.y = 0;
  },
};

scenes[sceneName]();
group.updateMatrixWorld(true);

// Height-based red-to-pink gradient, shared by every scene
const bb = new THREE.Box3().setFromObject(group);
const ymin = bb.min.y, ymax = bb.max.y;
const v = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3();
group.traverse(o => {
  if (!o.isMesh) return;
  const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
  g.computeVertexNormals();
  o.geometry = g;
  const pos = g.attributes.position, nor = g.attributes.normal;
  const col = new Float32Array(pos.count * 3);
  nm.getNormalMatrix(o.matrixWorld);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
    n.fromBufferAttribute(nor, i).applyMatrix3(nm).normalize();
    const t = (v.y - ymin) / Math.max(1e-6, ymax - ymin);
    c.copy(SHADOW).lerp(PRIMARY, THREE.MathUtils.smoothstep(t, 0.0, 0.45));
    c.lerp(HIGHLIGHT, 0.35 * THREE.MathUtils.smoothstep(t, 0.55, 1.0));
    c.lerp(HIGHLIGHT, 0.30 * Math.pow(Math.max(0, n.y), 2));
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
});

// Same isometric-style camera for all scenes (azimuth 45 deg, elevation 30 deg); framing fitted to the object
const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
const dir = new THREE.Vector3(1, Math.tan(THREE.MathUtils.degToRad(30)) * Math.SQRT2, 1).normalize();
const center = bb.getCenter(new THREE.Vector3());
cam.position.copy(center).addScaledVector(dir, 50);
cam.lookAt(center);
cam.updateMatrixWorld();
// fit: project bbox corners (plus a shadow margin on the ground) into camera space
const pts = [];
const sb = bb.clone(); sb.min.x -= 0.2; sb.max.x += 0.6; sb.min.z -= 0.6; sb.max.z += 0.2; sb.min.y = 0;
for (const b of [bb, sb]) for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) pts.push(new THREE.Vector3(x, y, z).applyMatrix4(cam.matrixWorldInverse));
let l = Infinity, r = -Infinity, bo = Infinity, to = -Infinity;
pts.forEach(p => { l = Math.min(l, p.x); r = Math.max(r, p.x); bo = Math.min(bo, p.y); to = Math.max(to, p.y); });
const cx = (l + r) / 2, cy = (bo + to) / 2;
let hw = (r - l) / 2, hh = (to - bo) / 2;
const aspect = W / H, pad = 1.06;
if (hw / hh > aspect) hh = hw / aspect; else hw = hh * aspect;
cam.left = cx - hw * pad; cam.right = cx + hw * pad; cam.top = cy + hh * pad; cam.bottom = cy - hh * pad;
cam.updateProjectionMatrix();

renderer.render(scene, cam);
window.done = true;
