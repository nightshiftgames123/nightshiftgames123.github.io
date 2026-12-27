// Banners of the Rightly Guided: Real-Time. A three.js real-time strategy game.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MEDALLIONS } from "./medallions.js?v=20261227c";
import { SRC, SAYF, TEAMS, UNITS, BUILDINGS, RESOURCES, RESEARCH, MISSIONS, STOPS, TRADES, TRAITS } from "./data.js?v=20261227c";

const $ = (s) => document.querySelector(s);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// every roll of the dice goes through here, so a saved battle can lay out the same field again from its seed
let RNG = Math.random;
const seeded = (a) => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 };
const rand = (a, b) => a + RNG() * (b - a);
const store = { get: (k) => { try { return localStorage.getItem(k) } catch (e) { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch (e) {} } };
const RES_NAME = { f: "food", w: "wood", g: "gold" };
const costStr = (c) => Object.entries(c || {}).map(([k, v]) => `${v} ${RES_NAME[k]}`).join(", ");

// ------------------------------------------------------------------ renderer and scene
const canvas = $("#view");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
const PHONE = matchMedia("(pointer: coarse)").matches;                 // touch devices: lighter rendering for mid-range Android
renderer.setPixelRatio(Math.min(PHONE ? 1.5 : 2, window.devicePixelRatio || 1));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
const scene = new THREE.Scene();
const HORIZON = new THREE.Color("#f7e4bd"), ZENITH = new THREE.Color("#4f9fe0");
scene.background = HORIZON.clone();
scene.fog = new THREE.Fog(HORIZON.getHex(), 120, 300);
const camera = new THREE.PerspectiveCamera(38, 1, 0.5, 900);
const hemi = new THREE.HemisphereLight("#cfe4ff", "#d99a58", 1.0); scene.add(hemi);
const sun = new THREE.DirectionalLight("#ffe9c4", 2.7);
sun.castShadow = true; sun.shadow.mapSize.set(PHONE ? 1024 : 2048, PHONE ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -70, right: 70, top: 70, bottom: -70, near: 1, far: 320 });
sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.04;
scene.add(sun, sun.target);
const SUN0 = new THREE.Color("#ffe9c4");
const SUN_DIR = new THREE.Vector3(-0.5, 0.78, 0.42).normalize();    // a high, bright sun: short, clean shadows that keep battles readable

// sky: a gradient dome from warm haze at the horizon to blue overhead, with a glow around the sun
const sky = new THREE.Mesh(new THREE.SphereGeometry(800, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { hz: { value: HORIZON }, zn: { value: ZENITH }, sd: { value: SUN_DIR } },
  vertexShader: "varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: "uniform vec3 hz, zn, sd; varying vec3 d; void main(){ float t = pow(clamp(d.y, 0.0, 1.0), 0.55); vec3 c = mix(hz, zn, t); float g = pow(max(dot(normalize(d), sd), 0.0), 12.0); c += vec3(1.0, 0.78, 0.45) * g * 0.45; gl_FragColor = vec4(c, 1.0);\n#include <colorspace_fragment>\n}",
}));
sky.userData.keep = true; sky.renderOrder = -1; scene.add(sky);

const MAP = 220, HALF = MAP / 2;
// camera: drag, keys or two fingers to pan; wheel or pinch to zoom; [ ] keys, the buttons or a two-finger twist to rotate
const cam = { x: 0, z: 0, dist: 52, yaw: 0 };
const MIN_DIST = 12, MAX_DIST = 140;
function placeCamera() {
  const d = cam.dist, t = clamp((d - MIN_DIST) / (MAX_DIST - MIN_DIST), 0, 1);
  const pitch = 0.42 + t * 0.62;                    // closer in, the camera drops toward the horizon
  const gy = groundH(cam.x, cam.z);
  camera.position.set(cam.x + Math.sin(cam.yaw) * Math.cos(pitch) * d, gy + Math.sin(pitch) * d, cam.z + Math.cos(cam.yaw) * Math.cos(pitch) * d);
  camera.lookAt(cam.x, gy + (1 - t) * 1.5, cam.z);
  sky.position.copy(camera.position);
  // keep the shadow map tight around what is on screen
  const sz = clamp(d * 0.95, 22, 85), sc = sun.shadow.camera;
  if (Math.abs(sc.right - sz) > 1) { sc.left = -sz; sc.right = sz; sc.top = sz; sc.bottom = -sz; sc.updateProjectionMatrix() }
  sun.position.set(cam.x + SUN_DIR.x * 160, SUN_DIR.y * 160, cam.z + SUN_DIR.z * 160); sun.target.position.set(cam.x, 0, cam.z);
  const fk = LANDP.fog || 1; scene.fog.near = (d * 1.4 + 30) * fk; scene.fog.far = (d * 3.2 + 160) * fk;
}
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  overlay.width = w * devicePixelRatio; overlay.height = h * devicePixelRatio;
}

// ------------------------------------------------------------------ the battlefield's terrain, built from each battle's map
// Each land has its own colours: the sands of Najd and of the desert edge of Iraq, the dry grass and black basalt of the Ḥawrān,
// the orchards of the Ghūṭa of Damascus, the green Sawād beyond the ʿAtīq, the mountain meadows of the Zagros.
// Each also has its own sky, sun, far horizon, houses, trees and length of midday heat (seconds).
const LAND = {
  aja:    { c1: "#e39a62", c2: "#d17f48", c3: "#b5643a", grn: "#9a9a58", rock: "#8e4e3c", far: "#a8604a", edge: 1.2, base: 0, hz: "#ffdcb4", zn: "#3f86d2", sun: "#ffe0b0", sunI: 2.9, hemiG: "#d9834a", dir: [-0.62, 0.7, 0.35], heat: 80, house: "house", tree: "acacia", back: "jagged" },
  najd:   { c1: "#e7bd7c", c2: "#d9a663", c3: "#c78c4c", grn: "#a3ab5c", rock: "#b98a5a", far: "#e0a874", edge: 1, base: 0, hz: "#f7e4bd", zn: "#4f9fe0", heat: 65, house: "house", tree: "acacia", back: "hills" },
  hauran: { c1: "#d8be86", c2: "#c6a66c", c3: "#8f7d60", grn: "#a6a65c", rock: "#5d5750", far: "#8f8374", edge: 0.5, base: 0.12, hz: "#efe6cf", zn: "#5a9ad8", sun: "#fff0d4", hemiG: "#a08c6c", dir: [0.45, 0.8, 0.4], heat: 45, house: "house_stone", tree: "oak", back: "low" },
  ghouta: { c1: "#d3c48c", c2: "#bfae72", c3: "#a3925c", grn: "#76a04a", rock: "#a38d72", far: "#b59a7c", edge: 1.3, base: 0.5, hz: "#e8efe0", zn: "#4c9ce0", sun: "#fff1d0", hemiG: "#9caa68", dir: [-0.5, 0.78, 0.42], heat: 45, house: "house_stone", tree: "orchard", back: "hills" },
  filastin:{ c1: "#d9cb92", c2: "#c4b877", c3: "#a89c66", grn: "#8aa457", rock: "#d8ceb4", far: "#93a06e", edge: 1.5, base: 0.46, hz: "#f2ecd2", zn: "#58a8e6", sun: "#fff3d6", hemiG: "#a9ad74", dir: [0.55, 0.74, 0.38], heat: 45, house: "house_stone", tree: "olive", back: "round" },
  sawad:  { c1: "#e6c184", c2: "#d8aa68", c3: "#c69354", grn: "#89ab55", rock: "#b08a5a", far: "#e2b47c", edge: 0.7, base: 0, hz: "#f8e6c0", zn: "#5aa6de", heat: 65, house: "house", tree: "palm_1", back: "flat" },
  batiha: { c1: "#c9ba80", c2: "#b3a56c", c3: "#8f8a58", grn: "#6f9c50", rock: "#8a7a58", far: "#8fae90", edge: 0.25, base: 0.5, hz: "#dcebd8", zn: "#7fbcd0", sun: "#fff2cc", sunI: 2.4, hemiG: "#8fa56a", dir: [-0.35, 0.82, 0.45], fog: 0.72, water: "#4a9f98", heat: 55, house: "house_reed", tree: "palm_0", bank: "reeds", back: "flat" },
  hulwan: { c1: "#dcc078", c2: "#caa75e", c3: "#ab8848", grn: "#a2a452", rock: "#9c7c58", far: "#a98a66", edge: 1.6, base: 0.12, hz: "#fbe3b4", zn: "#6a9fd0", sun: "#ffdca0", sunI: 2.8, hemiG: "#c29a5a", dir: [-0.7, 0.62, 0.36], water: "#5a9a9a", heat: 75, house: "house", tree: "tamarisk", back: "hills" },
  nile:   { c1: "#e4cc94", c2: "#d8bb7e", c3: "#c8a566", grn: "#5f9a40", rock: "#d9bd8a", far: "#e0c494", edge: 0.8, base: 0, hz: "#fdeccb", zn: "#48a4e4", sun: "#fff0c6", sunI: 2.9, hemiG: "#c0b070", dir: [0.5, 0.76, 0.42], water: "#3a86a8", heat: 65, house: "house_nile", tree: "palm_2", back: "cliffs" },
  zagros: { c1: "#bfb47c", c2: "#a9a76b", c3: "#938b67", grn: "#7c9a50", rock: "#8d867a", far: "#9a948a", edge: 2.4, base: 0.55, snow: true, hz: "#dfe9f2", zn: "#3f86d0", sun: "#fff4e2", sunI: 2.5, hemiG: "#8c9a78", dir: [-0.45, 0.72, 0.52], heat: 35, house: "house_stone", tree: "oak", back: "peaks" },
};
let MAPD = null, LANDP = LAND.najd;
const HG_STEP = 2, HG_MIN = -250, HG_N = 251;
let HW = null, HR = null;            // heights to walk on, and to draw; they differ only under bridges and dams
function baseH(x, z) {
  const swell = Math.sin(x * 0.045 + 1.3) * Math.cos(z * 0.038) * 0.35 + Math.sin(x * 0.11 + z * 0.07) * 0.12;
  const edge = Math.max(Math.abs(x), Math.abs(z)) - HALF + 6;
  if (edge <= 0) return swell;
  const amp = LANDP.edge, dune = (Math.sin(x * 0.06 + z * 0.025) * 0.5 + 0.5) * (Math.sin(z * 0.05 - x * 0.02) * 0.5 + 0.7);
  return swell + Math.min(1, edge / 30) * (4 + dune * 14) * amp * Math.min(1, edge / 12);
}
const hgAt = (A, x, z) => {
  const fx = clamp((x - HG_MIN) / HG_STEP, 0, HG_N - 1.001), fz = clamp((z - HG_MIN) / HG_STEP, 0, HG_N - 1.001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * HG_N + i;
  return (A[k] * (1 - u) + A[k + 1] * u) * (1 - v) + (A[k + HG_N] * (1 - u) + A[k + HG_N + 1] * u) * v;
};
function groundH(x, z) { return HW ? hgAt(HW, x, z) : baseH(x, z) }
const renderH = (x, z) => HR ? hgAt(HR, x, z) : baseH(x, z);
// a smooth curve through a map's control points, one sample about every 3 m
function smoothLine(pts) {
  const out = [], P = (i) => pts[clamp(i, 0, pts.length - 1)];
  for (let i = 0; i < pts.length - 1; i++) {
    const [p0, p1, p2, p3] = [P(i - 1), P(i), P(i + 1), P(i + 2)], n = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 3));
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((c) => 0.5 * (2 * p1[c] + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t3))) }
  }
  out.push(pts[pts.length - 1]); return out;
}
// distance from a point to a curve, with the curve's direction there
function nearLine(L, x, z) {
  let best = 1e18, tx = 1, tz = 0, px = 0, pz = 0;
  for (let i = 0; i < L.length - 1; i++) {
    const [ax, az] = L[i], [bx, bz] = L[i + 1], dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1;
    const t = clamp(((x - ax) * dx + (z - az) * dz) / l2, 0, 1), qx = ax + dx * t, qz = az + dz * t, d2 = (x - qx) ** 2 + (z - qz) ** 2;
    if (d2 < best) { best = d2; const l = Math.sqrt(l2); tx = dx / l; tz = dz / l; px = qx; pz = qz }
  }
  return { d: Math.sqrt(best), tx, tz, px, pz };
}
// the sky, the sun and the air of each region
function regionLight() {
  const L = LANDP; HORIZON.set(L.hz); ZENITH.set(L.zn); scene.background.set(L.hz); scene.fog.color.set(L.hz);
  SUN_DIR.set(...(L.dir || [-0.5, 0.78, 0.42])).normalize(); hemi.groundColor.set(L.hemiG || "#d99a58");
  SUN0.set(L.sun || "#ffe9c4"); sun.color.copy(SUN0);
}
function prepMap(m) {
  m = m || { land: "najd" };
  const M = { ...m, cuts: [], ridges: [], hills: m.hills || [], dunes: m.dunes || [], mud: m.mud || [] };
  LANDP = LAND[m.land] || LAND.najd; regionLight();
  for (const c of m.cuts || []) {
    const L = smoothLine(c.pts), xs = L.map((p) => p[0]), zs = L.map((p) => p[1]), pad = c.w / 2 + 4;
    const cross = (c.cross || []).map((k) => { const n = nearLine(L, k.at[0], k.at[1]); return { ...k, x: n.px, z: n.pz, tx: n.tx, tz: n.tz, r: k.kind === "ford" ? 7 : k.kind === "gap" ? 4.5 : 3.2 } });
    M.cuts.push({ ...c, L, cross, bb: [Math.min(...xs) - pad, Math.min(...zs) - pad, Math.max(...xs) + pad, Math.max(...zs) + pad] });
  }
  for (const r of m.ridges || []) { const L = smoothLine(r.pts), xs = L.map((p) => p[0]), zs = L.map((p) => p[1]), pad = r.w / 2 + 2; M.ridges.push({ ...r, L, bb: [Math.min(...xs) - pad, Math.min(...zs) - pad, Math.max(...xs) + pad, Math.max(...zs) + pad] }) }
  return M;
}
const inBB = (o, x, z) => x > o.bb[0] && x < o.bb[2] && z > o.bb[1] && z < o.bb[3];
function crossAt(c, x, z) { for (const k of c.cross) if (Math.abs((x - k.x) * k.tx + (z - k.z) * k.tz) < k.r && Math.hypot(x - k.x, z - k.z) < c.w / 2 + 6) return k; return null }
// the height of the land before rivers, gorges, wadis and trenches are cut into it
function preH(x, z) {
  let h = baseH(x, z);
  for (const H of MAPD.hills) { const d = Math.hypot(x - H.at[0], z - H.at[1]); if (d < H.r) h += H.h * (0.5 + 0.5 * Math.cos(Math.PI * d / H.r)) }
  for (const [x0, z0, r] of MAPD.dunes) { const d = Math.hypot(x - x0, z - z0); if (d < r) { const k = 1 - d / r, w = (x * 0.24 + z * 0.13 + Math.sin(z * 0.09) * 1.4) % 6.283, c = Math.abs(Math.sin(w)); h += k * k * (3 - 2 * k) * (0.5 + c * 1.5) } }
  for (const r of MAPD.ridges) if (inBB(r, x, z)) { const d = nearLine(r.L, x, z).d, hw = r.w / 2; if (d < hw) { const k = 1 - d / hw; h += r.h * k * k * (3 - 2 * k) * (0.8 + 0.2 * Math.sin(x * 0.21 + z * 0.13) * Math.cos(x * 0.07)) } }
  return h;
}
// how deep each kind of cut goes at a distance d from its line; bridges and dams keep the land whole to walk on
function cutDepth(c, d, cr) {
  const hw = c.w / 2;
  if (c.kind === "river") return (cr && cr.kind === "ford" ? 0.8 : 1.6) * clamp((hw + 1.2 - d) / 2.2, 0, 1);
  if (c.kind === "gorge") { const k = clamp((hw + 0.5 - d) / 6.5, 0, 1); return c.depth * k * k * (3 - 2 * k) }
  if (c.kind === "wadi") return d < hw ? c.depth * (0.5 + 0.5 * Math.cos(Math.PI * d / hw)) : 0;
  if (c.kind === "ditch") return c.depth * clamp((hw + 0.3 - d) / 1.1, 0, 1);
  return 0;
}
function cutH(x, z, h, draw) {
  for (const c of MAPD.cuts) {
    if (!inBB(c, x, z)) continue;
    const d = nearLine(c.L, x, z).d; if (d > c.w / 2 + 4.5) continue;
    const cr = crossAt(c, x, z);
    if (cr && cr.kind === "gap") continue;
    if (cr && (cr.kind === "bridge" || cr.kind === "dam") && !draw) continue;
    h -= cutDepth(c, d, cr);
  }
  return h;
}
const waterLevel = (c, x, z) => c.kind === "gorge" ? preH(x, z) - c.depth + 1.3 : preH(x, z) - 0.6;
let terrainBlk = new Uint8Array(1), TFX = new Uint8Array(1);
function buildTerrain() {
  HW = new Float32Array(HG_N * HG_N); HR = new Float32Array(HG_N * HG_N);
  for (let j = 0; j < HG_N; j++) for (let i = 0; i < HG_N; i++) {
    const x = HG_MIN + i * HG_STEP, z = HG_MIN + j * HG_STEP, h = preH(x, z), k = j * HG_N + i;
    HW[k] = cutH(x, z, h, false); HR[k] = MAPD.cuts.some((c) => c.cross.some((q) => q.kind === "bridge" || q.kind === "dam")) ? cutH(x, z, h, true) : HW[k];
  }
  // what no army can cross: deep water, gorges, trenches and mountainsides
  terrainBlk = new Uint8Array(N * N); TFX = new Uint8Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = wx(i), z = wx(j), k = j * N + i;
    for (const c of MAPD.cuts) {
      if (!inBB(c, x, z)) continue;
      const d = nearLine(c.L, x, z).d, cr = crossAt(c, x, z), hw = c.w / 2;
      if (c.kind === "river" && d < hw + 0.4) { if (!cr) terrainBlk[k] = 1; else if (cr.kind === "ford") TFX[k] = 1 }
      if (c.kind === "gorge" && d < hw + 1 && !(cr && cr.kind === "bridge")) terrainBlk[k] = 1;
      if (c.kind === "ditch" && d < hw + 0.6 && !(cr && cr.kind === "gap")) terrainBlk[k] = 1;
    }
    if (preH(x, z) - baseH(x, z) > 2.6 && MAPD.ridges.length) { for (const r of MAPD.ridges) if (inBB(r, x, z) && nearLine(r.L, x, z).d < r.w / 2 * 0.62) terrainBlk[k] = 1 }
  }
  for (const [x0, z0, r] of MAPD.caltrops || []) for (let j = cz(z0 - r); j <= cz(z0 + r); j++) for (let i = cx(x0 - r); i <= cx(x0 + r); i++) if (Math.hypot(wx(i) - x0, wx(j) - z0) < r && !terrainBlk[j * N + i]) TFX[j * N + i] = 2;
  // soft sand and marsh
  for (const [list, v] of [[MAPD.dunes, 3], [MAPD.mud, 4]]) for (const [x0, z0, r] of list) for (let j = Math.max(0, cz(z0 - r)); j <= Math.min(N - 1, cz(z0 + r)); j++) for (let i = Math.max(0, cx(x0 - r)); i <= Math.min(N - 1, cx(x0 + r)); i++) { const k = j * N + i; if (Math.hypot(wx(i) - x0, wx(j) - z0) < r * 0.9 && !terrainBlk[k] && !TFX[k]) TFX[k] = v }
  blocked.set(terrainBlk); compDirty = true;
}

// textures made with loom, loaded once
const TEX = {};
const texLoader = new THREE.TextureLoader();
function loadTex(name, rep = 1) {
  const load = (f, srgb) => new Promise((res, rej) => texLoader.load(`assets/tex/${name}_${f}.jpg`, (t) => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); if (srgb) t.colorSpace = THREE.SRGBColorSpace; res(t)
  }, undefined, () => rej(new Error(`texture ${name}_${f}`))));
  return Promise.all([load("albedo", true), load("normal", false)]).then(([map, normalMap]) => {
    // the mean colour, so a texture can be tinted toward each material's own colour
    const c = document.createElement("canvas"); c.width = c.height = 8; const g = c.getContext("2d"); g.drawImage(map.image, 0, 0, 8, 8);
    const d = g.getImageData(0, 0, 8, 8).data; let r = 0, gg = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2] }
    TEX[name] = { map, normalMap, mean: new THREE.Color().setRGB(r / 64 / 255, gg / 64 / 255, b / 64 / 255, THREE.SRGBColorSpace) };
  });
}

// ground: painted sand with colour drift, the land's own greens, bare rock on steep sides, rivers that follow their courses
const waterMats = [];
function greenAt(x, z) {
  let g = LANDP.base * clamp(0.6 + Math.sin(x * 0.05 + 0.4) * Math.cos(z * 0.043 - 1.1) * 0.6, 0, 1);
  for (const G of MAPD.green || []) {
    if (G.cut !== undefined) { const c = MAPD.cuts[G.cut], d = nearLine(c.L, x, z).d; g = Math.max(g, clamp(1 - d / (G.w / 2), 0, 1) * 0.9) }
    if (G.east !== undefined) g = Math.max(g, clamp((x - G.east) / G.soft, 0, 1) * (0.75 + 0.2 * Math.sin(x * 0.09) * Math.cos(z * 0.08)));
  }
  return g;
}
function makeGround() {
  const S = MAP + 260, R = PHONE ? 220 : 320, geo = new THREE.PlaneGeometry(S, S, R, R); geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position, col = [];
  const L = LANDP, c1 = new THREE.Color(L.c1), c2 = new THREE.Color(L.c2), c3 = new THREE.Color(L.c3), cGrn = new THREE.Color(L.grn), cRock = new THREE.Color(L.rock), tmp = new THREE.Color();
  const cBank = new THREE.Color("#93b35a"), cWet = new THREE.Color("#a88a5c"), cSnow = new THREE.Color("#f4f6f8"), cDitch = new THREE.Color("#6e5236"), cIron = new THREE.Color("#7a7268"), cDune = new THREE.Color(L.c1).lerp(new THREE.Color("#ffd9a0"), 0.55), cMud = new THREE.Color("#5e5a38");
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), y = renderH(x, z);
    pos.setY(i, y);
    const n = Math.sin(x * 0.03) * Math.cos(z * 0.025) * 0.5 + Math.sin(x * 0.09 + z * 0.05) * 0.3 + 0.5;
    tmp.copy(c1).lerp(c2, clamp(n, 0, 1));
    if (Math.sin(x * 0.17 + z * 0.11) * Math.cos(z * 0.13) > 0.75) tmp.lerp(c3, 0.35);
    const sc = Math.sin(x * 0.045 + 1.3) * Math.cos(z * 0.052 - 0.7) + Math.sin(x * 0.11 - z * 0.08) * 0.35;
    if (sc > 0.62) tmp.lerp(cGrn, clamp((sc - 0.62) * 3.2, 0, 0.6));
    tmp.lerp(cGrn, greenAt(x, z) * 0.85);
    for (const c of MAPD.cuts) {
      if (!inBB(c, x, z) || c.kind === "ditch" || c.kind === "wadi") continue;
      const d = nearLine(c.L, x, z).d, hw = c.kind === "gorge" ? c.water / 2 : c.w / 2, wob = Math.sin(z * 0.21 + x * 0.05) * 1.2 + Math.sin(z * 0.07) * 1.5;
      if (c.kind === "river") tmp.lerp(cBank, clamp(1 - (d - hw - 1.5 - wob) / 7, 0, 1) * 0.75);
      tmp.lerp(cWet, clamp(1 - (d - hw) / 2.2, 0, 1) * 0.85);
    }
    // trenches show dark earth; caltrop fields a grey scatter of iron
    for (const c of MAPD.cuts) if (c.kind === "ditch" && inBB(c, x, z)) { const d = nearLine(c.L, x, z).d; if (d < c.w / 2 + 1.5 && !crossAt(c, x, z)) tmp.lerp(cDitch, clamp((c.w / 2 + 1.5 - d) / 1.5, 0, 1) * 0.75) }
    for (const [x0, z0, r] of MAPD.caltrops || []) { const d = Math.hypot(x - x0, z - z0); if (d < r) tmp.lerp(cIron, clamp((r - d) / 2, 0, 1) * (0.35 + 0.15 * Math.sin(x * 2.1) * Math.cos(z * 1.7))) }
    for (const [x0, z0, r] of MAPD.dunes) { const d = Math.hypot(x - x0, z - z0); if (d < r) tmp.lerp(cDune, clamp((r - d) / 6, 0, 1) * (0.55 + 0.35 * Math.sin(x * 0.24 + z * 0.13))) }
    for (const [x0, z0, r] of MAPD.mud) { const d = Math.hypot(x - x0, z - z0) + Math.sin(x * 0.7) * 1.2 + Math.cos(z * 0.6) * 1.2; if (d < r) tmp.lerp(cMud, clamp((r - d) / 4, 0, 1) * 0.72) }
    // bare rock where the ground is steep: gorge walls, mountainsides, the edge of the world
    const sl = Math.hypot(renderH(x + 1.2, z) - renderH(x - 1.2, z), renderH(x, z + 1.2) - renderH(x, z - 1.2)) / 2.4;
    tmp.lerp(cRock, clamp((sl - 0.3 + Math.sin(x * 0.7 + z * 0.4) * 0.12) * 0.85, 0, 0.85));
    if (L.snow && y > 26) tmp.lerp(cSnow, clamp((y - 26) / 8, 0, 0.9));
    col.push(tmp.r, tmp.g, tmp.b);
  }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, color: "#ffffff", roughness: 1 }));
  m.receiveShadow = true; scene.add(m);
  addCloudShadows(m.material);
  // far hills: a ring of hazy ridges in the land's colour; in the Zagros, snow-capped peaks
  const hills = new THREE.Group(), hm = new THREE.MeshStandardMaterial({ color: L.far, roughness: 1, flatShading: true }), sm = new THREE.MeshStandardMaterial({ color: "#f2f4f6", roughness: 0.9, flatShading: true });
  const big = L.snow ? 2.2 : L.edge > 1 ? 1.3 : 1;
  // what stands on the skyline differs: granite teeth, round green hills, river cliffs, snow peaks, or almost nothing over the plains of Iraq
  const B = { hills: [18, 55, 0], jagged: [34, 78, 0], low: [10, 26, 0.55], round: [22, 44, 0.45], flat: [4, 10, 0.6], cliffs: [26, 40, 0.8], peaks: [18, 55, 0] }[L.back || "hills"];
  for (let i = 0; i < 40; i++) {
    const a = i / 40 * Math.PI * 2 + rand(-0.05, 0.05), r = rand(330, 420), h = rand(B[0], B[1]) * big, rb = rand(40, 80) * (L.back === "jagged" ? 0.62 : 1);
    if (L.back === "cliffs" && Math.cos(a) < 0.1) continue;   // the cliffs of al-Muqaṭṭam rise only to the east of the Nile
    const g = new THREE.CylinderGeometry(rb * B[2], rb, h, L.back === "round" ? 8 : 6, 1); const p = g.attributes.position;
    for (let k = 0; k < p.count; k++) if (p.getY(k) < h / 2 - 1) { p.setX(k, p.getX(k) * rand(0.8, 1.25)); p.setZ(k, p.getZ(k) * rand(0.8, 1.25)) }
    g.computeVertexNormals();
    const c = new THREE.Mesh(g, hm); c.position.set(Math.cos(a) * r, h / 2 - 4, Math.sin(a) * r); c.rotation.y = rand(0, 6); hills.add(c);
    if (L.snow && h > 70) { const cap = new THREE.Mesh(new THREE.ConeGeometry(rb * 0.3 + 1, h * 0.3, 6, 1), sm); cap.position.set(c.position.x, h - 4 - h * 0.15 + 0.6, c.position.z); cap.rotation.y = c.rotation.y; hills.add(cap) }
  }
  if (MAPD.pyramids && MODELS.pyramid) for (const [x, z, s] of [[-300, 60, 40], [-318, 128, 38], [-330, 182, 20]]) { const m = makeMesh("pyramid", null, false); m.position.set(x, -3, z); m.scale.set(s, s * 1.25, s); hills.add(m) }
  hills.traverse((o) => { if (o.isMesh) o.userData.decor = true }); scene.add(hills);
  // moving water along every river and gorge: a glossy ribbon whose ripples drift downstream
  waterMats.length = 0;
  const wet = MAPD.cuts.filter((c) => c.kind === "river" || c.kind === "gorge");
  if (wet.length) {
    const nm = TEX.sand ? TEX.sand.normalMap.clone() : null; if (nm) { nm.repeat.set(1, 1); nm.needsUpdate = true }
    const wm = new THREE.MeshStandardMaterial({ color: L.water || "#3fb0c8", roughness: 0.15, metalness: 0.0, transparent: true, opacity: 0.9, normalMap: nm, normalScale: new THREE.Vector2(0.35, 0.35) });
    waterMats.push(wm);
    for (const c of wet) {
      const half = c.kind === "gorge" ? c.water / 2 + 0.9 : c.w / 2 + 0.5, P = [], U = [], I = []; let run = 0;
      c.L.forEach(([x, z], i) => {
        const [ax, az] = c.L[Math.max(0, i - 1)], [bx, bz] = c.L[Math.min(c.L.length - 1, i + 1)], l = Math.hypot(bx - ax, bz - az) || 1, nx = -(bz - az) / l, nz = (bx - ax) / l;
        if (i) run += Math.hypot(x - c.L[i - 1][0], z - c.L[i - 1][1]);
        const y = waterLevel(c, x, z);
        P.push(x + nx * half, y, z + nz * half, x - nx * half, y, z - nz * half); U.push(0, run / 8, 1, run / 8);
        if (i) { const b = (i - 1) * 2; I.push(b, b + 2, b + 1, b + 1, b + 2, b + 3) }
      });
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
      const w = new THREE.Mesh(g, wm); w.receiveShadow = true; w.userData.decor = true; scene.add(w);
      // fords: pale shallows with stones along their edges, so the crossings read at a glance
      for (const k of c.cross.filter((q) => q.kind === "ford")) {
        const grp = new THREE.Group(); grp.position.set(k.x, waterLevel(c, k.x, k.z) + 0.05, k.z); grp.rotation.y = Math.atan2(k.tx, k.tz);
        const ac = document.createElement("canvas"); ac.width = ac.height = 64; const ag = ac.getContext("2d"), gr = ag.createRadialGradient(32, 32, 4, 32, 32, 32);
        gr.addColorStop(0, "#fff"); gr.addColorStop(0.55, "#ccc"); gr.addColorStop(1, "#000"); ag.fillStyle = gr; ag.fillRect(0, 0, 64, 64);
        const f = new THREE.Mesh(new THREE.CircleGeometry(1, 28), new THREE.MeshStandardMaterial({ color: "#c7b08a", roughness: 0.4, transparent: true, opacity: 0.85, alphaMap: new THREE.CanvasTexture(ac), depthWrite: false }));
        f.rotation.x = -Math.PI / 2; f.scale.set(c.w * 0.7, 7, 1); grp.add(f);
        if (MODELS.rock_a) for (let q = 0; q < 12; q++) { const r = makeMesh("rock_a", null, true), side = q % 2 ? 1 : -1; r.position.set(rand(-c.w / 2, c.w / 2), -0.25, side * rand(5.6, 7)); r.scale.setScalar(rand(0.25, 0.5)); r.rotation.y = rand(0, 6); grp.add(r) }
        grp.traverse((o) => o.userData.decor = true); scene.add(grp);
      }
    }
  }
  // standing water in the marsh
  if (MAPD.mud.length) {
    const pm = new THREE.MeshStandardMaterial({ color: L.water || "#4a9f98", roughness: 0.12, transparent: true, opacity: 0.72, depthWrite: false });
    for (const [x0, z0, r] of MAPD.mud) for (let k = 0; k < 5; k++) { const a = rand(0, 6.28), d = rand(0, r * 0.62), x = x0 + Math.cos(a) * d, z = z0 + Math.sin(a) * d, g = new THREE.CircleGeometry(rand(1.4, 3.2), 9), w = new THREE.Mesh(g, pm); w.rotation.set(-Math.PI / 2, 0, rand(0, 6)); w.scale.set(1, rand(0.5, 0.9), 1); w.position.set(x, groundH(x, z) + 0.14, z); w.receiveShadow = true; w.userData.decor = true; w.renderOrder = 1; scene.add(w) }
  }
  return m;
}
// slow cloud shadows drifting over the ground
const cloudU = { value: 0 };
const cloudTex = (() => {
  const S = 256, c = document.createElement("canvas"); c.width = c.height = S; const g = c.getContext("2d");
  g.fillStyle = "#000"; g.fillRect(0, 0, S, S);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 26; i++) {
    const x = rnd() * S, y = rnd() * S, r = 18 + rnd() * 46;
    for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); gr.addColorStop(0, "rgba(255,255,255,.55)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2) }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
})();

// ------------------------------------------------------------------ fog of war
// A 1 m grid over the battlefield. What our people see now is clear; ground they have seen before is dim, and
// enemy soldiers there are hidden; land nobody has scouted is dark. Every lit material reads the grid as a texture.
const FOW = (() => {
  const R = MAP, data = new Uint8Array(R * R), vis = new Uint8Array(R * R), seen = new Uint8Array(R * R);
  const tex = new THREE.DataTexture(data, R, R, THREE.RedFormat, THREE.UnsignedByteType);
  tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true;
  const on = { value: 0 }, enabled = !/nofog/.test(location.hash);
  const discs = new Map();
  const disc = (r) => { r = Math.round(r); if (discs.has(r)) return discs.get(r); const o = []; for (let dz = -r - 2; dz <= r + 2; dz++) for (let dx = -r - 2; dx <= r + 2; dx++) { const d = Math.hypot(dx, dz), v = clamp((r + 1.5 - d) / 3, 0, 1); if (v > 0) o.push(dx, dz, Math.round(v * 255)) } discs.set(r, o); return o };
  return { R, data, vis, seen, tex, on, enabled, disc, g: null, t: 0 };
})();
const fowAt = (x, z) => { const i = clamp(Math.floor(x + HALF), 0, FOW.R - 1), j = clamp(Math.floor(z + HALF), 0, FOW.R - 1); return FOW.vis[j * FOW.R + i] };
function sightOf(e) {
  if (e.cat === "building") return e.d.atk ? 28 : e.type === "town_center" ? 24 : e.d.wall ? 6 : 16;
  return e.d.sight || (e.d.hero ? 20 : e.d.kind === "cav" || e.d.kind === "camel" ? 19 : e.d.ranged ? 17 : e.type === "worker" ? 12 : 14);
}
// can the player see this right now (or, for a building, has he ever seen it)?
function fowSees(e) {
  if (!FOW.enabled || !G || FOW.g !== G || !e || e.team === "player" || e.cat === "res") return true;
  if (e.cat === "building") return !!e.fowSeen;
  return fowAt(e.x, e.z) >= 110;
}
function updateFog(dt) {
  if (!G) return;
  const { R, vis, seen, data } = FOW;
  if (FOW.g !== G) { FOW.g = G; seen.fill(0); data.fill(0); FOW.t = 0 }
  if ((FOW.t -= dt) <= 0) {
    FOW.t = 0.12; vis.fill(0);
    for (const e of ents) {
      if (e.dead || e.team !== "player" || (e.cat === "unit" && e.hp <= 0)) continue;
      const o = FOW.disc(sightOf(e) + (e.cat === "unit" && landGives(e.x, e.z, "high") ? 6 : 0)), cx = Math.floor(e.x + HALF), cz = Math.floor(e.z + HALF);
      for (let k = 0; k < o.length; k += 3) { const x = cx + o[k], z = cz + o[k + 1]; if (x < 0 || z < 0 || x >= R || z >= R) continue; const i = z * R + x; if (o[k + 2] > vis[i]) vis[i] = o[k + 2] }
    }
    for (let i = 0; i < vis.length; i++) if (vis[i] > 60) seen[i] = 1;
    // enemy soldiers show only where we see; their buildings once seen stay on the map as we last saw them
    for (const e of ents) {
      if (e.team === "player" || e.cat === "res" || !e.mesh) continue;
      if (e.cat === "building" && !e.fowSeen) { const r = e.r + 1; if (fowAt(e.x, e.z) >= 110 || fowAt(e.x - r, e.z) >= 110 || fowAt(e.x + r, e.z) >= 110 || fowAt(e.x, e.z - r) >= 110 || fowAt(e.x, e.z + r) >= 110) e.fowSeen = true }
      if (!e.dead) e.mesh.visible = fowSees(e);
    }
    if (G.sel.some((e) => !fowSees(e))) setSel(G.sel.filter(fowSees));
  }
  // fade the texture toward what is seen, so the fog rolls back rather than blinking
  const step = Math.max(1, Math.round(dt * 900));
  let ch = false;
  for (let i = 0; i < data.length; i++) {
    const want = Math.max(vis[i], seen[i] ? 128 : 0), have = data[i];
    if (have !== want) { data[i] = have < want ? Math.min(want, have + step) : Math.max(want, have - Math.round(step * 0.5)); ch = true }
  }
  if (ch) FOW.tex.needsUpdate = true;
}
function fowPatch(sh) {
  if (!sh.vertexShader.includes("#include <project_vertex>") || !sh.fragmentShader.includes("#include <dithering_fragment>")) return;
  sh.uniforms.fowTex = { value: FOW.tex }; sh.uniforms.fowOn = FOW.on;
  sh.vertexShader = "varying vec2 vFowW;\n" + sh.vertexShader.replace("#include <project_vertex>", `#include <project_vertex>
  vec4 fowP = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
  fowP = instanceMatrix * fowP;
  #endif
  #ifdef USE_BATCHING
  fowP = batchingMatrix * fowP;
  #endif
  vFowW = (modelMatrix * fowP).xz;`);
  sh.fragmentShader = "varying vec2 vFowW; uniform sampler2D fowTex; uniform float fowOn;\n" + sh.fragmentShader.replace("#include <dithering_fragment>", `#include <dithering_fragment>
  {
    vec2 fu = (vFowW + ${HALF.toFixed(1)}) / ${MAP.toFixed(1)}; const float fo = ${(1.6 / MAP).toFixed(5)};
    float fw = (texture2D(fowTex, fu).r * 2.0 + texture2D(fowTex, fu + vec2(fo, 0.0)).r + texture2D(fowTex, fu - vec2(fo, 0.0)).r + texture2D(fowTex, fu + vec2(0.0, fo)).r + texture2D(fowTex, fu - vec2(0.0, fo)).r) / 6.0;
    vec3 c = gl_FragColor.rgb; float l = dot(c, vec3(0.3, 0.59, 0.11));
    vec3 seenC = mix(vec3(l), c, 0.4) * 0.5 + vec3(0.01, 0.012, 0.03);
    vec3 dark = c * 0.05 + vec3(0.03, 0.028, 0.045);
    vec3 r = fw < 0.5 ? mix(dark, seenC, fw * 2.0) : mix(seenC, c, fw * 2.0 - 1.0);
    gl_FragColor.rgb = mix(c, r, fowOn);
  }`);
}
THREE.Material.prototype.onBeforeCompile = function (sh) { fowPatch(sh) };
function addCloudShadows(mat) {
  mat.onBeforeCompile = (sh) => { fowPatch(sh);
    sh.uniforms.cloudMap = { value: cloudTex }; sh.uniforms.cloudT = cloudU;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vCloud;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvCloud = (modelMatrix * vec4(transformed, 1.0)).xz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D cloudMap; uniform float cloudT; varying vec2 vCloud;")
      .replace("#include <map_fragment>", "#include <map_fragment>\nfloat cl = texture2D(cloudMap, vCloud / 170.0 + vec2(cloudT * 0.0045, cloudT * 0.0021)).r;\ndiffuseColor.rgb *= 1.0 - 0.3 * smoothstep(0.25, 0.7, cl);");
  };
  mat.needsUpdate = true;
}
const wetOrCut = (x, z) => MAPD.cuts.some((c) => c.kind !== "wadi" && inBB(c, x, z) && nearLine(c.L, x, z).d < c.w / 2 + 1.2);
// many copies of one small model, drawn in one call
function scatter(name, n, s0, s1, shadow, where) {
  const src = MODELS[name]; if (!src) return;
  src.updateMatrixWorld(true);
  // pick the spots once, so every part of a many-part model lands in the same places
  const spots = [], q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  for (let i = 0; i < n * (where ? 40 : 3) && spots.length < n; i++) {
    const x = rand(-HALF - 60, HALF + 60), z = rand(-HALF - 60, HALF + 60);
    if (Math.abs(x) < HALF && Math.abs(z) < HALF && blocked[cz(z) * N + cx(x)]) continue;
    if (where ? !where(x, z) : wetOrCut(x, z)) continue;
    const s = rand(s0, s1); e.set(0, rand(0, 6.28), 0); q.setFromEuler(e); v.set(x, groundH(x, z) - (shadow ? s * 0.25 : 0), z); sc.set(s, s * rand(0.7, 1.2), s);
    spots.push(new THREE.Matrix4().compose(v, q, sc));
  }
  src.traverse((o) => {
    if (!o.isMesh) return;
    const im = new THREE.InstancedMesh(o.geometry, o.material, spots.length), mt = new THREE.Matrix4();
    spots.forEach((m, k) => im.setMatrixAt(k, mt.copy(m).multiply(o.matrixWorld)));
    im.castShadow = shadow; im.receiveShadow = true; im.userData.decor = true; scene.add(im);
  });
}

// ------------------------------------------------------------------ models
const MODELS = {};
const MODEL_NAMES = ["worker", "spearman", "swordsman", "archer", "roman", "persian", "ridda", "cavalry", "camel_rider", "cataphract", "elephant", "raya", "khalid", "abu_ubayda", "qaqa", "sad",
  "town_center", "house", "barracks", "stable", "range", "mosque", "farm", "tent", "roman_fort", "persian_palace", "ridda_fort",
  "palm_0", "palm_1", "palm_2", "tamarisk", "gold_mine", "rock_a", "dune_grass",
  "numan", "watchtower", "storehouse", "market", "forge", "wall_mud", "gate_mud", "tower_mud", "wall_stone", "gate_stone", "tower_stone",
  "bridge", "dam", "qasr", "caltrop", "stakes", "rock_b", "oak", "orchard",
  "mubariz", "tender", "hamra", "roman_archer", "persian_archer", "ridda_rider", "ghassanid", "asawira", "manjaniq", "amr", "hashim", "zubayr",
  "acacia", "olive", "reeds", "sycamore", "house_stone", "house_reed", "house_nile", "hair_camp", "war_camp", "babylon", "pyramid"];
const foeName = (m) => m.foe || TEAMS[m.enemy].name;
const TEAM_MAT = {};
// Each model is glTF JSON with its geometry embedded as base64. The page's security policy may refuse to fetch a
// data: URL, so the buffer is decoded here and the model rebuilt as a binary glTF in memory.
async function fetchModel(n) {
  const r = await fetch(`assets/models/${n}.json?v=20261227c`); if (!r.ok) throw new Error(`model ${n}: HTTP ${r.status}`);
  const json = await r.json(), uri = json.buffers[0].uri || "";
  const bin = Uint8Array.from(atob(uri.slice(uri.indexOf(",") + 1)), (c) => c.charCodeAt(0));
  delete json.buffers[0].uri;
  const pad = (n) => (n + 3) & ~3;
  const js = new TextEncoder().encode(JSON.stringify(json)), jl = pad(js.length), bl = pad(bin.length);
  const out = new Uint8Array(12 + 8 + jl + 8 + bl), dv = new DataView(out.buffer);
  dv.setUint32(0, 0x46546C67, true); dv.setUint32(4, 2, true); dv.setUint32(8, out.length, true);
  dv.setUint32(12, jl, true); dv.setUint32(16, 0x4E4F534A, true); out.fill(0x20, 20, 20 + jl); out.set(js, 20);
  const o = 20 + jl; dv.setUint32(o, bl, true); dv.setUint32(o + 4, 0x004E4942, true); out.set(bin, o + 8);
  return out.buffer;
}
// which materials get which loom texture, and how many metres one tile covers
// palette materials that once took photo textures; the art is now painted in flat colour, so none do
const TEXMAP = {};
// texture coordinates projected from the side each face looks toward
function boxUV(g, scale) {
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    let u, v; if (ay >= ax && ay >= az) { u = p.getX(i); v = p.getZ(i) } else if (ax >= az) { u = p.getZ(i); v = p.getY(i) } else { u = p.getX(i); v = p.getY(i) }
    uv[i * 2] = u / scale; uv[i * 2 + 1] = v / scale;
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); g.userData.boxUV = scale;
}
async function loadModels(progress) {
  await loadTex("sand").catch((e) => console.warn(e));             // only for the water ripples: the art is painted in flat colour
  const loader = new GLTFLoader(); let done = 0;
  await Promise.all(MODEL_NAMES.map(async (n) => {
    const g = await loader.parseAsync(await fetchModel(n), "");
    MODELS[n] = g.scene; progress(++done / MODEL_NAMES.length);
  }));
  for (const t in TEAMS) TEAM_MAT[t] = new THREE.MeshStandardMaterial({ color: TEAMS[t].color, roughness: 0.8, name: "team", vertexColors: true });
  const done2 = new Set();
  for (const n in MODELS) MODELS[n].traverse((o) => {
    if (!o.isMesh) return;
    const mat = o.material, tex = TEXMAP[mat.name];
    if (tex && TEX[tex[0]]) {
      if (!o.geometry.attributes.uv || o.geometry.userData.boxUV !== tex[1]) boxUV(o.geometry, tex[1]);
      if (!done2.has(mat)) {
        done2.add(mat); const T = TEX[tex[0]];
        mat.map = T.map; mat.normalMap = T.normalMap; mat.normalScale = new THREE.Vector2(1.2, 1.2);
        mat.color.r /= T.mean.r; mat.color.g /= T.mean.g; mat.color.b /= T.mean.b; mat.roughness = 0.95; mat.needsUpdate = true;
      }
    }
  });
}
// portraits of the commanders, rendered once from their models
const PORTRAIT = {};
function makePortraits() {
  // formal medallion portraits: head and shoulders in three-quarter view, a warm key light, cool fill and a rim light,
  // on deep green with a faint eight-pointed star, inside a double gold ring
  const size = 256, rt = new THREE.WebGLRenderTarget(size, size, { samples: 4 });
  rt.texture.colorSpace = THREE.SRGBColorSpace;
  const ps = new THREE.Scene();
  ps.add(new THREE.HemisphereLight("#fff4e0", "#3a4a3a", 0.9));
  const key = new THREE.DirectionalLight("#ffe6c4", 2.6), fill = new THREE.DirectionalLight("#bcd4ff", 0.6), rim = new THREE.DirectionalLight("#fff0c8", 2.2);
  ps.add(key, key.target, fill, fill.target, rim, rim.target);
  const pc = new THREE.PerspectiveCamera(28, 1, 0.05, 50), px = new Uint8Array(size * size * 4);
  const cv = document.createElement("canvas"); cv.width = cv.height = size; const g = cv.getContext("2d");
  const fig = document.createElement("canvas"); fig.width = fig.height = size; const fg = fig.getContext("2d");
  const oldA = renderer.getClearAlpha(), oldC = renderer.getClearColor(new THREE.Color()); renderer.setClearColor(0x000000, 0);
  for (const [type, d] of Object.entries(UNITS)) {
    if (!d.hero) continue;
    // the Companions are shown by a calligraphic name medallion, never by a painted or rendered face
    if (MEDALLIONS[type]) { PORTRAIT[type] = MEDALLIONS[type]; continue }
    const m = makeMesh(d.model, "player"); ps.add(m); m.updateMatrixWorld(true);
    const head = m.userData.parts.head || m;
    const box = new THREE.Box3().setFromObject(head), c = box.getCenter(new THREE.Vector3());
    for (const [l, o] of [[key, [-1.4, 1.2, 1.6]], [fill, [1.6, -0.2, 1.2]], [rim, [1.0, 0.9, -1.6]]]) { l.target.position.copy(c); l.position.set(c.x + o[0], c.y + o[1], c.z + o[2]) }
    pc.position.set(c.x + 0.7, c.y + 0.02, c.z + 1.85); pc.lookAt(c.x + 0.02, c.y - 0.12, c.z);
    { const fo = FOW.on.value; FOW.on.value = 0; renderer.setRenderTarget(rt); renderer.clear(); renderer.render(ps, pc); FOW.on.value = fo } renderer.readRenderTargetPixels(rt, 0, 0, size, size, px); renderer.setRenderTarget(null);
    const img = fg.createImageData(size, size);
    for (let y = 0; y < size; y++) img.data.set(px.subarray((size - 1 - y) * size * 4, (size - y) * size * 4), y * size * 4);
    fg.clearRect(0, 0, size, size); fg.putImageData(img, 0, 0);
    // compose the medallion
    const R = size / 2;
    g.clearRect(0, 0, size, size); g.save(); g.beginPath(); g.arc(R, R, R - 2, 0, Math.PI * 2); g.clip();
    const bg = g.createRadialGradient(R * 0.85, R * 0.7, 10, R, R, R); bg.addColorStop(0, "#3d7a55"); bg.addColorStop(0.6, "#1f4a33"); bg.addColorStop(1, "#0c2216"); g.fillStyle = bg; g.fillRect(0, 0, size, size);
    g.strokeStyle = "rgba(230,190,100,.16)"; g.lineWidth = 3; for (const rot of [0, Math.PI / 4]) { g.save(); g.translate(R, R * 0.9); g.rotate(rot); g.strokeRect(-R * 0.62, -R * 0.62, R * 1.24, R * 1.24); g.restore() }
    g.drawImage(fig, 0, 0);
    const vg = g.createRadialGradient(R, R, R * 0.7, R, R, R); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.45)"); g.fillStyle = vg; g.fillRect(0, 0, size, size);
    g.restore();
    g.strokeStyle = "#e2b440"; g.lineWidth = 5; g.beginPath(); g.arc(R, R, R - 4, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = "#7a5a1a"; g.lineWidth = 2; g.beginPath(); g.arc(R, R, R - 10, 0, Math.PI * 2); g.stroke();
    PORTRAIT[type] = cv.toDataURL("image/png");
    ps.remove(m);
  }
  renderer.setClearColor(oldC, oldA); rt.dispose();
  makeIcons();
}
// icons of every unit and building, rendered once from their models on a clear background
const ICON = {};
function makeIcons() {
  const size = 112, rt = new THREE.WebGLRenderTarget(size, size, { samples: 4 }); rt.texture.colorSpace = THREE.SRGBColorSpace;
  const ps = new THREE.Scene();
  ps.add(new THREE.HemisphereLight("#fff6e4", "#8a6a44", 1.5));
  const key = new THREE.DirectionalLight("#fff0d6", 2.8); key.position.set(-1.5, 2.2, 1.6); ps.add(key);
  const pc = new THREE.PerspectiveCamera(26, 1, 0.05, 200), px = new Uint8Array(size * size * 4);
  const cv = document.createElement("canvas"); cv.width = cv.height = size; const g = cv.getContext("2d");
  const old = renderer.getClearAlpha(), oldC = renderer.getClearColor(new THREE.Color());
  renderer.setClearColor(0x000000, 0);
  const jobs = [...Object.entries(UNITS).filter(([, d]) => d.model && MODELS[d.model]), ...Object.entries(BUILDINGS).filter(([, d]) => d.model && MODELS[d.model])];
  for (const [type, d] of jobs) {
    const m = makeMesh(d.model, "player"); ps.add(m); m.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(m), c = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3());
    const r = Math.max(sz.x, sz.y, sz.z) * 0.62, dist = r / Math.tan(THREE.MathUtils.degToRad(13)) * 1.02;
    const dir = new THREE.Vector3(0.75, 0.6, 1).normalize();
    pc.position.copy(c).addScaledVector(dir, dist); pc.lookAt(c);
    { const fo = FOW.on.value; FOW.on.value = 0; renderer.setRenderTarget(rt); renderer.clear(); renderer.render(ps, pc); FOW.on.value = fo } renderer.readRenderTargetPixels(rt, 0, 0, size, size, px); renderer.setRenderTarget(null);
    const img = g.createImageData(size, size);
    for (let y = 0; y < size; y++) img.data.set(px.subarray((size - 1 - y) * size * 4, (size - y) * size * 4), y * size * 4);
    g.clearRect(0, 0, size, size); g.putImageData(img, 0, 0); ICON[type] = cv.toDataURL("image/png");
    ps.remove(m);
  }
  renderer.setClearColor(oldC, old); rt.dispose();
  const st = document.createElement("style"); st.textContent = Object.entries(ICON).map(([k, u]) => `.i-${k}{background-image:url(${u})}\n#cmds button.i-${k}{background-image:url(${u}),linear-gradient(var(--tile1,#2c3650),var(--tile2,#1a2034))}`).join("\n"); document.head.appendChild(st);
}
const PART_NAMES = ["legL", "legR", "armL", "armR", "flag", "head", "legFL", "legFR", "legBL", "legBR", "kneeFL", "kneeFR", "kneeBL", "kneeBR"];
function makeMesh(name, team, shadow = true) {
  const o = MODELS[name].clone(true); const parts = {};
  o.traverse((c) => {
    if (c.isMesh) { c.castShadow = shadow; c.receiveShadow = true; if (team && c.material.name === "team") c.material = c.geometry.attributes.color ? TEAM_MAT[team] : (TEAM_MAT[team + "_flat"] ||= new THREE.MeshStandardMaterial({ color: TEAMS[team].color, roughness: 0.8 })) }
    const k = c.name.startsWith(name) ? c.name.slice(name.length).replace(/^[._]/, "") : ""; if (PART_NAMES.includes(k)) parts[k] = c;  // three.js strips the dot from "model.part"
  });
  for (const k in parts) parts[k].userData.rest = parts[k].rotation.clone();
  o.userData.parts = parts; return o;
}

// ------------------------------------------------------------------ pathfinding grid
const CELL = 2, N = MAP / CELL;
const REACH = 2.3; // how close a worker must stand to a tree, mine or building (blocked cells round up to the grid)
let blocked = new Uint8Array(N * N), gateMask = new Uint8Array(N * N);
const cx = (x) => clamp(Math.floor((x + HALF) / CELL), 0, N - 1), cz = cx;
const wx = (i) => i * CELL - HALF + CELL / 2;
// a gate lets its own side through and shuts out the other
const blk = (k, team) => blocked[k] && !(gateMask[k] && team && team !== "player");
let compDirty = true;
function markRect(x, z, size, v, gate) {
  const h = size / 2 - 0.2;
  for (let i = cx(x - h); i <= cx(x + h); i++) for (let j = cz(z - h); j <= cz(z + h); j++) { const k = j * N + i; blocked[k] = v || terrainBlk[k] || 0; gateMask[k] = v && gate ? 1 : 0 }
  compDirty = true;
}
function freeNear(i, j, team) {
  if (!blk(j * N + i, team)) return [i, j];
  for (let r = 1; r < 14; r++) for (let a = -r; a <= r; a++) for (const [di, dj] of [[a, -r], [a, r], [-r, a], [r, a]]) {
    const ii = i + di, jj = j + dj; if (ii >= 0 && jj >= 0 && ii < N && jj < N && !blk(jj * N + ii, team)) return [ii, jj];
  }
  return [i, j];
}
function lineFree(x0, z0, x1, z1, team) {
  const d = Math.hypot(x1 - x0, z1 - z0), steps = Math.ceil(d / (CELL * 0.5));
  for (let s = 1; s < steps; s++) { const t = s / steps; if (blk(cz(z0 + (z1 - z0) * t) * N + cx(x0 + (x1 - x0) * t), team)) return false }
  return true;
}
// which open ground joins which: one labelling for the player, one for the enemy (whose gates are open to it)
const COMP = { player: new Int32Array(N * N), other: new Int32Array(N * N) };
function comps() {
  if (!compDirty) return; compDirty = false;
  for (const [key, team] of [["player", "player"], ["other", "enemy"]]) {
    const C = COMP[key]; C.fill(-1); let lab = 0; const st = [];
    for (let s0 = 0; s0 < N * N; s0++) {
      if (C[s0] >= 0 || blk(s0, team)) continue;
      C[s0] = lab; st.push(s0);
      while (st.length) { const k = st.pop(), i = k % N, j = k / N | 0;
        for (const kk of [i > 0 ? k - 1 : -1, i < N - 1 ? k + 1 : -1, j > 0 ? k - N : -1, j < N - 1 ? k + N : -1]) if (kk >= 0 && C[kk] < 0 && !blk(kk, team)) { C[kk] = lab; st.push(kk) } }
      lab++;
    }
  }
}
function reachable(team, x0, z0, x1, z1) {
  comps(); const C = COMP[team === "player" ? "player" : "other"];
  const [si, sj] = freeNear(cx(x0), cz(z0), team), [gi, gj] = freeNear(cx(x1), cz(z1), team);
  return C[sj * N + si] === C[gj * N + gi];
}
function findPath(x0, z0, x1, z1, team) {
  if (lineFree(x0, z0, x1, z1, team)) return [[x1, z1]];
  const [si, sj] = freeNear(cx(x0), cz(z0), team);
  let [gi, gj] = freeNear(cx(x1), cz(z1), team);
  if (!reachable(team, x0, z0, x1, z1)) {
    // the goal is behind a wall or across a gorge: head for the nearest ground on this side of it
    const C = COMP[team === "player" ? "player" : "other"], want = C[sj * N + si], seen = new Uint8Array(N * N), q = [cz(z1) * N + cx(x1)]; seen[q[0]] = 1; let found = -1;
    for (let h = 0; h < q.length && found < 0; h++) { const k = q[h], i = k % N, j = k / N | 0; if (C[k] === want) { found = k; break }
      for (const kk of [i > 0 ? k - 1 : -1, i < N - 1 ? k + 1 : -1, j > 0 ? k - N : -1, j < N - 1 ? k + N : -1]) if (kk >= 0 && !seen[kk]) { seen[kk] = 1; q.push(kk) } }
    if (found < 0) return Object.assign([[x1, z1]], { unreachable: true });
    gi = found % N; gj = found / N | 0; x1 = wx(gi); z1 = wx(gj);
  }
  const start = sj * N + si, goal = gj * N + gi;
  const g = new Float32Array(N * N).fill(1e9), came = new Int32Array(N * N).fill(-1), closed = new Uint8Array(N * N);
  const heap = [[0, start]]; g[start] = 0; let iter = 0;
  const h = (k) => { const dx = Math.abs(k % N - gi), dy = Math.abs((k / N | 0) - gj); return dx + dy - 0.59 * Math.min(dx, dy) };
  const push = (it) => { heap.push(it); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= it[0]) break; heap[i] = heap[p]; i = p } heap[i] = it };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { let i = 0; for (;;) { let l = 2 * i + 1, r = l + 1, m = i; if (l < heap.length && heap[l][0] < (m === i ? last[0] : heap[m][0])) m = l; if (r < heap.length && heap[r][0] < (m === i ? last[0] : heap[m][0])) m = r; if (m === i) break; heap[i] = heap[m]; i = m } heap[i] = last } return top };
  while (heap.length && iter++ < N * N) {
    const [, k] = pop(); if (closed[k]) continue; closed[k] = 1; if (k === goal) break;
    const i = k % N, j = k / N | 0;
    for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
      if (!di && !dj) continue; const ii = i + di, jj = j + dj;
      if (ii < 0 || jj < 0 || ii >= N || jj >= N) continue; const kk = jj * N + ii;
      if (blk(kk, team) || closed[kk]) continue;
      if (di && dj && (blk(j * N + ii, team) || blk(jj * N + i, team))) continue;
      const ng = g[k] + (di && dj ? 1.414 : 1);
      if (ng < g[kk]) { g[kk] = ng; came[kk] = k; push([ng + h(kk), kk]) }
    }
  }
  if (came[goal] < 0 && goal !== start) return [[x1, z1]];
  const cells = []; for (let k = goal; k !== start && k >= 0; k = came[k]) cells.push(k);
  cells.reverse();
  // string-pull: keep only the cells we cannot see past
  const pts = cells.map((k) => [wx(k % N), wx(k / N | 0)]); pts[pts.length - 1] = [x1, z1];
  const out = []; let ax = x0, az = z0, i = 0;
  while (i < pts.length) { let j = pts.length - 1; while (j > i && !lineFree(ax, az, pts[j][0], pts[j][1], team)) j--; out.push(pts[j]); [ax, az] = pts[j]; i = j + 1 }
  return out;
}

// ------------------------------------------------------------------ game state
let G = null;           // the running game
let nextId = 1;
const ents = [];        // every unit, building and resource
const byId = new Map();
const projectiles = [];

// ------------------------------------------------------------------ the campaign: veterans, spoils and the war council carry from battle to battle
const CAMP_KEY = "rashidun3d.campaign";
// difficulty: how fast the enemy grows and how hard its waves hit
const DIFF = { easy: { name: "Easy", tip: "A slower enemy. It sees only what its own men see.", income: 0.5, grow: 0.5, first: 60, every: 30, start: 1.3, garrison: 0.85, more: 1.1 }, normal: { name: "Normal", tip: "The enemy sees only what its own men see, and sends riders to scout.", income: 1, grow: 1, first: 0, every: 0, start: 1, garrison: 1 }, hard: { name: "Hard", allSeeing: true, tip: "A faster, stronger enemy that sees the whole field.", income: 1.3, grow: 1.4, first: -30, every: -12, start: 1, garrison: 1.35 } };
const diff = () => DIFF[store.get("rashidun3d.difficulty")] || DIFF.normal;
const loadCamp = () => { try { return Object.assign({ veterans: [], spoils: { f: 0, w: 0, g: 0 }, boons: [] }, JSON.parse(store.get(CAMP_KEY) || "{}")) } catch (e) { return { veterans: [], spoils: { f: 0, w: 0, g: 0 }, boons: [] } } };
const saveCamp = (c) => store.set(CAMP_KEY, JSON.stringify(c));
// after: offered only once that battle is won, so nothing comes before its time (the Dīwān 15 AH, Shīrzād at Bahurasīr 16 AH)
const BOONS = {
  stores: { name: "Stores of Madīna", tip: "Begin every battle with 150 more food and 100 more wood." },
  muhajirun: { name: "Companions of the march", tip: "Two more veteran spearmen join you at the start of every battle." },
  scouts: { name: "Bedouin scouts", tip: "Horsemen and camel riders move 12% faster." },
  bowmen: { name: "Archers of the Ḥijāz", tip: "Archers strike 20% harder." },
  diwan: { name: "The register begun", after: "damascus", tip: "Start every battle with the Dīwān already founded: gatherers work 20% faster." },
  hima: { name: "Horses of the ḥimā", tip: "The caliph's guarded pastures: horsemen and camel riders have 15% more strength." },
  engineers: { name: "Shīrzād's engineers", after: "qadisiyya", tip: "Mangonels cost 35% less and strike walls 25% harder." },
  tenders: { name: "Women of the camp", tip: "Two tenders of the wounded march with you in every battle." },
  mail: { name: "Mail from al-Yaman", tip: "Start every battle with mail already issued: +2 armour for your soldiers." },
};
// each commander's one power, for a while, for the men near him. The histories behind them: Khālid's horsemen at al-Yarmūk;
// Abū ʿUbayda urging the army to patience there (Ibn Kathīr); al-Qaʿqāʿ's men coming on in tens to lift the hearts of the army, al-Nuʿmān
// waiting for the winds, and Saʿd's takbīrs, the signals by which the army made ready and advanced (al-Ṭabarī).
const POWERS = {
  khalid: { name: "The charge", secs: 10, cav: true, dmg: 1.4, speed: 1.35, tip: "Horsemen and camel riders near him ride 35% faster and strike 40% harder for 10 seconds." },
  abu_ubayda: { name: "Stand firm", secs: 12, hurt: 0.6, tip: "Soldiers near him take 40% less harm for 12 seconds." },
  qaqa: { name: "Ten by ten", secs: 8, heal: 0.3, dmg: 1.15, tip: "Soldiers near him recover 30% of their strength at once and strike 15% harder for 8 seconds." },
  numan: { name: "When the winds blow", secs: 14, dmg: 1.3, cool: true, tip: "Soldiers near him strike 30% harder for 14 seconds and don't feel the heat." },
  amr: { name: "Stratagem", secs: 10, foe: "amr_foe", tip: "Enemies near him fall into confusion: for 10 seconds they move 35% slower and strike 30% weaker." },
  amr_foe: { speed: 0.65, dmg: 0.7 },
  hashim: { name: "Swift advance", secs: 10, speed: 1.35, dmg: 1.2, tip: "Soldiers near him move 35% faster and strike 20% harder for 10 seconds." },
  zubayr: { name: "Up the ladder", secs: 14, siege: 2.2, hurt: 0.8, tip: "For 14 seconds soldiers near him do more than twice the damage to walls, gates and strongholds, and take 20% less harm." },
  sad: { name: "The four takbīrs", secs: 10, haste: 1.4, tip: "Soldiers near him strike and shoot 40% faster for 10 seconds." },
};
// experience: one point for every enemy that falls near a commander's banner. It is kept when the battle is won.
const LEVELS = [0, 20, 50, 95, 150], levelOf = (xp) => { let l = 1; while (l < LEVELS.length && xp >= LEVELS[l]) l++; return l };
const powerWait = (e) => 100 - 10 * ((e.lvl || 1) - 1);
function setLevel(e, l) {
  const o = UNITS[e.type], old = e.d.hp, k = 1 + 0.08 * (l - 1); e.lvl = l;
  e.d = { ...o, hp: Math.round(o.hp * k), atk: +(o.atk * k).toFixed(1), aura: o.aura + (l - 1) }; applyBoonsToUnit(e); e.hp += e.d.hp - old;
}
function gainXP(e) {
  for (const h of ents) if (h.d.hero && h.team === "player" && Math.hypot(h.x - e.x, h.z - e.z) < h.d.aura + 4) {
    G.xp[h.type] = (G.xp[h.type] || 0) + 1; const l = levelOf(G.xp[h.type]);
    if (l > (h.lvl || 1)) { setLevel(h, l); sfx("level"); msg(`${h.d.name} reaches level ${l}: stronger, a wider banner, and his power returns sooner.`, "good") }
  }
}
const buff = (u, k) => u.pow && G.time < u.powEnd ? POWERS[u.pow][k] : undefined;
function usePower(e) {
  const P = POWERS[e.type]; if (!P || e.dead || G.time < (e.powReady || 0)) { sfx("nope"); return false }
  e.powReady = G.time + powerWait(e); let n = 0;
  for (const u of ents) if (u.cat === "unit" && (P.foe ? u.team === G.m.enemy : u.team === "player" && u.type !== "worker") && (!P.cav || u.d.kind === "cav") && Math.hypot(u.x - e.x, u.z - e.z) < e.d.aura + 6) {
    u.pow = P.foe || e.type; u.powEnd = G.time + P.secs; if (P.heal) u.hp = Math.min(u.d.hp, u.hp + u.d.hp * P.heal); n++;
    for (let i = 0; i < 3; i++) puff(u.x + rand(-0.5, 0.5), groundH(u.x, u.z) + rand(0.2, 1.6), u.z + rand(-0.5, 0.5), { color: P.foe ? "#b0a4c8" : "#ffe08a", size: 0.35, grow: 0.8, life: 1.1, vy: 1.3, alpha: 0.8 });
  }
  ping(e.x, e.z, "#f0cf7a"); Sound.play("power", 0.9); if (P.speed) { Sound.play("hooves", 0.8); Sound.play("neigh", 0.8) } say(e.type === "abu_ubayda" ? "hold" : "power", "player", 3);
  msg(P.foe ? `${P.name}: ${n} of the enemy thrown into confusion.` : `${P.name}: ${n} ${n === 1 ? "soldier" : "soldiers"} with ${e.d.name}.`, "good"); return true;
}
const VET_MAX = 6;
// a veteran keeps its own copy of the unit's numbers: tougher and harder-hitting
function veteranOf(type) { const d = UNITS[type]; return { ...d, hp: Math.round(d.hp * 1.25), atk: +(d.atk * 1.2).toFixed(1), vet: true, name: "Veteran " + d.name.toLowerCase() } }
function applyBoonsToUnit(u) {
  if (u.team !== "player") return;
  const b = G.boons;
  if (b.includes("scouts") && (u.d.kind === "cav" || u.type === "camel_rider")) u.d = { ...u.d, speed: u.d.speed * 1.12 };
  if (b.includes("hima") && !u.d.hero && u.d.kind === "cav") { const full = u.hp >= u.d.hp; u.d = { ...u.d, hp: Math.round(u.d.hp * 1.15) }; if (full) u.hp = u.d.hp }
  if (b.includes("engineers") && u.d.siege) u.d = { ...u.d, atk: +(u.d.atk * 1.25).toFixed(1) };
  if (b.includes("bowmen") && u.type === "archer") u.d = { ...u.d, atk: +(u.d.atk * 1.2).toFixed(1) };
}
const starTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"); g.translate(32, 32); g.beginPath();
  for (let i = 0; i < 16; i++) { const r = i % 2 ? 12 : 28, a = i / 16 * Math.PI * 2 - Math.PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r) } g.closePath();
  g.fillStyle = "#f2c94c"; g.strokeStyle = "#6a4a10"; g.lineWidth = 4; g.stroke(); g.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t })();
function makeVeteran(u) {
  u.d = veteranOf(u.type); u.hp = u.d.hp; applyBoonsToUnit(u);
  const st = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex, depthTest: false, transparent: true }));
  st.scale.setScalar(0.42); st.position.y = u.d.kind === "cav" ? 3.3 : u.type === "camel_rider" ? 3.8 : 2.45; st.renderOrder = 3; st.userData.noPick = true; u.mesh.add(st);
  return u;
}
function newGameState(mission, from) {
  for (const e of ents) scene.remove(e.mesh);
  ents.length = 0; byId.clear(); projectiles.length = 0; blocked = new Uint8Array(N * N);
  for (const o of [...scene.children]) if (o.userData.decor) scene.remove(o);
  const D = from ? DIFF[from.diff] || DIFF.normal : diff(), camp = from ? from.camp : loadCamp();
  G = { camp, seed: from ? from.seed : (Math.random() * 2 ** 31) | 0, m: mission, res: Object.fromEntries(Object.entries(mission.start).map(([k, v]) => [k, Math.round(v * D.start)])), time: 0, sel: [], ai: { pts: 0, nextWave: mission.ai.firstWave + D.first, wave: 0 }, D, pings: [], research: {}, researching: null,
    over: false, paused: false, place: null, xp: { ...(from ? from.xp : camp.xp) }, msgs: [], groups: {}, combatT: 0, stats: { killed: 0, lost: 0 }, boons: camp.boons,
    events: (mission.events || []).map((e) => ({ ...e, sent: 0, next: e.at })) };
}

function addEnt(e) { e.id = nextId++; e.born = G ? G.time : 0; ents.push(e); byId.set(e.id, e); scene.add(e.mesh); return e }
function spawnUnit(type, team, x, z) {
  const u = spawnUnit0(type, team, x, z); if (G) applyBoonsToUnit(u); return u;
}
function spawnUnit0(type, team, x, z) {
  const d = UNITS[type], mesh = makeMesh(d.model, team);
  const s = (d.scale || 1) * 1.3; mesh.scale.setScalar(s);
  mesh.position.set(x, 0, z); mesh.rotation.y = team === "player" ? Math.PI : 0;
  const ring = selRing(d.kind === "ele" || d.siege ? 2.2 : d.kind === "cav" ? 1.4 : 0.8); mesh.add(ring);
  return addEnt({ cat: "unit", type, team, d, mesh, ring, hp: d.hp, x, z, vx: 0, vz: 0, r: d.kind === "ele" ? 1.8 : d.siege ? 1.5 : d.kind === "cav" ? 1.1 : 0.55,
    order: null, cool: rand(0, 1), carry: 0, carryRes: null, anim: 0, atkAnim: 0, path: null, repath: 0, scan: rand(0, 0.5), kills: 0 });
}
function spawnBuilding(type, team, x, z, built = true) {
  const d = BUILDINGS[type], mesh = makeMesh(type === "house" ? LANDP.house : d.model, team);
  mesh.position.set(x, groundH(x, z) - 0.3, z); if (team !== "player") mesh.rotation.y = Math.PI;
  const ring = selRing(d.size * 0.72); mesh.add(ring);
  markRect(x, z, d.size, 1);
  const e = addEnt({ cat: "building", type, team, d, mesh, ring, hp: built ? d.hp : d.hp * 0.1, x, z, r: d.size / 2, built: built ? 1 : 0, queue: [], prog: 0, rally: null });
  if (!built) mesh.scale.set(1, 0.15, 1);
  return e;
}
function spawnResource(type, x, z) {
  const d = RESOURCES[type], mesh = makeMesh(d.models[Math.floor(RNG() * d.models.length)], null);
  mesh.position.set(x, groundH(x, z) - 0.1, z); mesh.rotation.y = rand(0, 6.28); mesh.scale.setScalar(rand(0.85, 1.15));
  const ring = selRing(d.size * 0.8); mesh.add(ring);
  markRect(x, z, d.size * 0.8, 1);
  return addEnt({ cat: "res", type, team: null, d, mesh, ring, amount: d.amount, x, z, r: d.size / 2 });
}
function decor(name, x, z, s = 1) { const m = makeMesh(name, null, name !== "dune_grass"); m.position.set(x, groundH(x, z) - 0.1, z); m.rotation.y = rand(0, 6.28); m.scale.setScalar(s); m.userData.decor = true; scene.add(m) }
const ringGeo = new THREE.RingGeometry(0.85, 1, 40); ringGeo.rotateX(-Math.PI / 2);
// selection rings: a bright rim with a soft glow and four ticks, gold for ours, red for theirs
const ringTex = (() => {
  const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d");
  const gr = g.createRadialGradient(64, 64, 34, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.62, "rgba(255,255,255,.16)"); gr.addColorStop(0.8, "rgba(255,255,255,.9)"); gr.addColorStop(0.86, "rgba(255,255,255,1)"); gr.addColorStop(0.92, "rgba(255,255,255,.35)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = "#fff"; g.lineWidth = 5; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; g.beginPath(); g.moveTo(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44); g.lineTo(64 + Math.cos(a) * 58, 64 + Math.sin(a) * 58); g.stroke() }
  return new THREE.CanvasTexture(c);
})();
const ringPlane = new THREE.PlaneGeometry(2.3, 2.3); ringPlane.rotateX(-Math.PI / 2);
const RING = Object.fromEntries([["player", "#ffd76a"], ["enemy", "#ff5a4a"], ["res", "#e8f4ff"]].map(([k, c]) => [k, new THREE.MeshBasicMaterial({ color: c, map: ringTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })]));
const ringMat = RING.player;
function selRing(r) { const m = new THREE.Mesh(ringPlane, ringMat); m.scale.setScalar(r); m.position.y = 0.1; m.visible = false; m.userData.noPick = true; m.renderOrder = 2; return m }

function removeEnt(e) {
  e.dead = true;
  const i = ents.indexOf(e); if (i >= 0) ents.splice(i, 1); byId.delete(e.id);
  if (e.cat !== "unit") markRect(e.x, e.z, e.cat === "res" ? e.d.size * 0.8 : e.d.size, 0);
  G.sel = G.sel.filter((s) => s !== e);
  // sink into the ground, then disappear
  const m = e.mesh; m.userData.decor = true; let t = 0;
  if (e.cat === "building") { rubble(e); scene.remove(m); return }
  if (e.cat === "res") { scene.remove(m); return }
  const side = e.id % 2 ? 1 : -1, y0 = m.position.y;
  dying.push((dt) => { t += dt; m.rotation.z = Math.min(1.45, t * 3.5) * side; m.position.y = y0 + (t > 14 ? -(t - 14) * 0.6 : Math.min(0.15, t * 0.3) * (e.d.kind === "cav" ? 2 : 0.5)); if (t > 16) { scene.remove(m); return true } });
}
const dying = [];

// ------------------------------------------------------------------ effects: dust, smoke, fire, rubble
const puffTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"); const r = g.createRadialGradient(32, 32, 2, 32, 32, 31);
  r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.5, "rgba(255,255,255,.55)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c) })();
const puffs = [], PUFF_MAX = 320;
function puff(x, y, z, { color = "#d9bd8c", size = 1, grow = 2, life = 1, vy = 0.4, vx = 0, vz = 0, alpha = 0.5, add = false } = {}) {
  let p = puffs.find((q) => !q.on && q.add === add);
  if (!p) { if (puffs.length >= PUFF_MAX) return; const m = new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: true });
    p = { s: new THREE.Sprite(m), add }; p.s.userData.keep = true; puffs.push(p); scene.add(p.s) }
  Object.assign(p, { on: true, t: 0, life, size, grow, vx, vy, vz, alpha }); p.s.material.color.set(color); p.s.position.set(x, y, z); p.s.visible = true; p.s.scale.setScalar(size); p.s.material.opacity = alpha;
}
function updatePuffs(dt) {
  for (const p of puffs) {
    if (!p.on) continue; p.t += dt; const k = p.t / p.life;
    if (k >= 1) { p.on = false; p.s.visible = false; continue }
    p.s.position.x += p.vx * dt; p.s.position.y += p.vy * dt; p.s.position.z += p.vz * dt;
    p.s.scale.setScalar(p.size + p.grow * k); p.s.material.opacity = p.alpha * (k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85);
  }
}
function rubble(b) {
  const n = Math.round(b.d.size * 2.2), y0 = groundH(b.x, b.z);
  for (let i = 0; i < n; i++) { const m = makeMesh("rock_a", null); const s = rand(0.25, 0.6) * b.d.size / 5;
    m.position.set(b.x + rand(-1, 1) * b.d.size * 0.4, y0 - s * 0.3, b.z + rand(-1, 1) * b.d.size * 0.4); m.scale.set(s, s * 0.6, s); m.rotation.y = rand(0, 6);
    m.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.color.multiplyScalar(0.55) } }); m.userData.decor = true; scene.add(m) }
  const scorch = new THREE.Mesh(new THREE.CircleGeometry(b.d.size * 0.75, 24), new THREE.MeshBasicMaterial({ color: "#2a1d12", transparent: true, opacity: 0.45, depthWrite: false }));
  scorch.rotation.x = -Math.PI / 2; scorch.position.set(b.x, y0 + 0.05, b.z); scorch.userData.decor = true; scene.add(scorch);
  for (let i = 0; i < 18; i++) puff(b.x + rand(-2, 2), y0 + rand(0.5, 3), b.z + rand(-2, 2), { color: i % 3 ? "#cdb08a" : "#6b5a4a", size: rand(2, 4), grow: 5, life: rand(1.5, 3), vy: rand(0.5, 1.5), vx: rand(-1, 1), vz: rand(-1, 1), alpha: 0.6 });
}

// ------------------------------------------------------------------ helpers
const own = (t) => ents.filter((e) => e.team === t);
function popUsed(t) { return ents.reduce((s, e) => s + (e.team === t && e.cat === "unit" && !e.post ? e.d.pop : 0), 0) + ents.filter((e) => e.team === t && e.cat === "building").reduce((s, b) => s + b.queue.reduce((a, q) => a + (UNITS[q] ? UNITS[q].pop : 0), 0), 0) }
function popCap(t) { return Math.min(150, ents.reduce((s, e) => s + (e.team === t && e.cat === "building" && e.built >= 1 ? (e.d.pop || 0) : 0), t === "player" && G && G.lands ? G.lands.filter((d) => d.held && !d.home).length * 5 + landsWith("halt") * 10 : 0)) }
function canPay(c) { return Object.entries(c || {}).every(([k, v]) => G.res[k] >= v) }
function pay(c) { for (const [k, v] of Object.entries(c || {})) G.res[k] -= v }
function refund(c) { for (const [k, v] of Object.entries(c || {})) G.res[k] += v }
function edgeDist(a, b) {
  if (b.cat === "unit") return Math.hypot(a.x - b.x, a.z - b.z) - b.r;
  const h = b.cat === "res" ? b.r * 0.8 : b.d.size / 2;
  const dx = Math.max(Math.abs(a.x - b.x) - h, 0), dz = Math.max(Math.abs(a.z - b.z) - h, 0); return Math.hypot(dx, dz);
}
function enemyOf(a, b) { return a.team && b.team && a.team !== b.team }
function nearestEnemy(u, radius, unitsOnly) {
  // soldiers come first; buildings only when no soldier is near
  let best = null, bd = 1e9;
  for (const e of ents) {
    if (e.cat === "res" || e.dead || !enemyOf(u, e) || (unitsOnly && e.cat !== "unit") || (e.d.wall && !(u.d && u.d.siege))) continue;
    const d = edgeDist(u, e); if (d > radius) continue;
    const score = d + (e.cat === "building" ? (u.d && u.d.siege ? -12 : 12) : e.type === "worker" ? 3 : 0);
    if (score < bd) { bd = score; best = e }
  }
  return best;
}
function aura(u) {
  if (u.team !== "player") return 1;
  for (const e of ents) if (e.d.hero && e.team === "player" && Math.hypot(e.x - u.x, e.z - u.z) < e.d.aura) return 1.25;
  return 1;
}
function armourOf(u) { return u.d.armor + (u.team === "player" && G.research.armour && u.type !== "worker" ? 2 : 0) }
// a word when something of ours is hit out of sight: workers, buildings or soldiers, at most every 12 seconds
function underAttack(t) {
  if (G.time - (G.alertT ?? -99) < 12) return;
  const d = Math.hypot(t.x - cam.x, t.z - cam.z); if (d < cam.dist * 0.6) return;
  G.alertT = G.time; ping(t.x, t.z, "#ff5040");
  const what = t.cat === "building" ? `Your ${t.d.name.toLowerCase()} is` : t.type === "worker" ? "Your workers are" : "Your soldiers are";
  msg(`${what} under attack! Click to look.`, "bad", () => { cam.x = t.x; cam.z = t.z; clampCam() }); Sound.play("horn", 0.35, 1.25);
}
// Ladders, ropes and shields for storming a stronghold are made in camp. Until three workshops stand, our men strike the
// stronghold, its walls and its garrison at less than their full strength.
const WORKSHOPS = ["barracks", "range", "stable", "forge", "mosque"], READY = [0.45, 0.65, 0.85, 1];
function siegeReady() { if (G.readyT == null || G.time - G.readyT > 1 || G.time < G.readyT) { G.readyT = G.time; G.ready = Math.min(3, new Set(ents.filter((e) => e.team === "player" && e.cat === "building" && e.built >= 1 && WORKSHOPS.includes(e.type)).map((e) => e.type)).size) } return G.ready }
function damage(att, tgt, amount) {
  if (att.team === "player") { if (G.research.blades && att.cat === "unit" && !att.d.ranged && att.type !== "worker") amount += 2; if (G.research.bows && att.d.ranged) amount += 2 }
  if (tgt.dead) return;
  let mult = 1; const b = att.d.bonus || {};
  if (tgt.cat === "unit") { if (b[tgt.d.kind]) mult *= b[tgt.d.kind]; if (b.ranged && tgt.d.ranged) mult *= b.ranged }
  if (att.team === "player" && att.cat === "unit" && landGives(att.x, att.z, "high")) mult *= 1.15;
  if (tired(att)) mult *= 0.8;
  if (att.type === "elephant") sfxThrottled("trumpet", att, 9, 1.4);
  // the enemy's men call out when the fighting is near what we are looking at
  if (att.team && att.team !== "player" && att.cat === "unit" && Math.random() < 0.05 && Math.hypot(att.x - cam.x, att.z - cam.z) < cam.dist * 0.7) { const hq = enemyHQ(); say(hq && Math.hypot(att.x - hq.x, att.z - hq.z) < 35 ? "home" : "fight", att.team, 7) }
  if (att.team === "player" && (tgt.post || (tgt.cat === "building" && tgt.team === G.m.enemy && (tgt.d.wall || tgt.d.enemyHQ)))) {
    const n = siegeReady(); mult *= READY[n];
    if (n < 3 && G.time - (G.readyMsg ?? -99) > 45) { G.readyMsg = G.time; msg(`Our men lack ladders and shields for a siege: they strike the stronghold at ${Math.round(READY[n] * 100)}% strength. Workshops ${n} of 3.`, "bad") }
  }
  mult *= buff(att, "dmg") || 1; if (tgt.cat === "unit") mult *= buff(tgt, "hurt") || 1;
  if (att.d.siege && tgt.cat === "unit") mult *= 0.5; if (tgt.cat === "building") mult *= buff(att, "siege") || 1;
  if (tgt.cat === "building") mult *= att.d.siege ? 2.6 : att.d.ranged ? 0.25 : att.d.kind === "ele" ? 2 : 0.6;
  const dmg = Math.max(1, amount * mult * aura(att) - (tgt.cat === "unit" ? armourOf(tgt) : 0));
  tgt.hp -= dmg; tgt.hitT = 0.25;
  if (tgt.team === "player" && att.team && att.team !== "player") underAttack(tgt);
  if (tgt.cat === "unit") puff(tgt.x + rand(-0.3, 0.3), groundH(tgt.x, tgt.z) + 1.1, tgt.z + rand(-0.3, 0.3), { color: "#e6d2ae", size: 0.4, grow: 1.2, life: 0.45, vy: 0.8, alpha: 0.7 });
  else puff(tgt.x + rand(-1, 1) * tgt.r, groundH(tgt.x, tgt.z) + rand(0.5, 2.5), tgt.z + rand(-1, 1) * tgt.r, { color: "#c9a878", size: 0.8, grow: 1.5, life: 0.8, vy: 0.5, alpha: 0.6 });
  if (tgt.team === "player" || att.team === "player") G.combatT = 6;
  if (tgt.cat === "unit" && tgt.d.atk > 0 && !tgt.d.siege && att.cat === "unit" && att.id && tgt.type !== "worker") {
    const o = tgt.order, tt = o && o.type === "attack" && byId.get(o.target);
    if (!o || o.type === "amove" || (tt && tt.cat === "building")) tgt.order = { type: "attack", target: att.id, auto: true, then: o || null };
  }
  if (tgt.hp <= 0) kill(tgt, att);
}
function kill(e, by) {
  if (e.dead) return;
  if (e.team === "player") G.stats.lost++; else if (by && by.team === "player") { G.stats.killed++; if (e.cat === "unit") gainXP(e) }
  if (by && by.cat === "unit" && e.cat === "unit") by.kills = (by.kills || 0) + 1;
  if (e.cat === "building" && e.team === "player") msg(`${e.d.name} destroyed.`, "bad");
  if (e.cat === "building") sfxNear("crash", e, e.d.wall || e.d.hq || e.type === "town_center" ? 1.6 : 1.1);
  else if (e.cat === "unit" && RNG() < 0.5) sfxThrottled("fall", e, 0.15, 1);
  if (e.d.gate) msg(`${e.nm || e.d.name} is broken open!`, "good");
  else if (e.d.wall && G.time - (G.breachMsg || -99) > 8) { G.breachMsg = G.time; msg(`A breach in the ${e.d.name.toLowerCase()}!`, "good") }
  if (e.d.hero) msg(`${e.d.name} is wounded and carried from the field. His rāya is lowered.`, "bad");
  removeEnt(e); sfx(e.cat === "building" ? "build" : "tap");
  checkEnd();
}

// ------------------------------------------------------------------ orders
// ------------------------------------------------------------------ formations: a group forms ranks, then marches as one body
// melee in front, the commanders behind them, then archers, riders and workers; the body moves at the pace of its slowest member
const RANK = (u) => u.type === "worker" || u.d.heals || u.d.siege ? 4 : u.d.hero ? 1 : u.d.ranged ? 2 : (u.d.kind === "cav" || u.type === "camel_rider" || u.d.kind === "ele") ? 3 : 0;
// a large host setting off sounds like one, now and then; horsemen add hooves
function bigMarch(units) {
  const t = performance.now(), soldiers = units.filter((u) => u.type !== "worker");
  if (soldiers.length >= 8 && t - (lastS.march || 0) > 12000) { lastS.march = t; sfx("march") }
  const cav = soldiers.find((u) => u.d.kind === "cav"); if (cav && t - (lastS.hooves || 0) > 1500) { lastS.hooves = t; Sound.play("hooves", 0.55) }
}
function orderMove(units, x, z, attackMove) {
  units = units.filter((u) => !u.dead);
  if (!units.length) return;
  if (units.length === 1) { units[0].order = { type: attackMove ? "amove" : "move", x, z }; units[0].path = null; return }
  // bodies of troops far apart (or with a wall or a gorge between them) march as separate formations
  if (units.length > 1 && !units._split) {
    const groups = [];
    for (const u of units) { const g = groups.find((g) => Math.hypot(g[0].x - u.x, g[0].z - u.z) < 30 && reachable(u.team, g[0].x, g[0].z, u.x, u.z)); if (g) g.push(u); else groups.push([u]) }
    if (groups.length > 1) { for (const g of groups) { g._split = true; orderMove(g, x, z, attackMove) } return }
  }
  let cx0 = units.reduce((s, u) => s + u.x, 0) / units.length, cz0 = units.reduce((s, u) => s + u.z, 0) / units.length;
  if (blk(cz(cz0) * N + cx(cx0), units[0].team) || !reachable(units[0].team, units[0].x, units[0].z, cx0, cz0)) { cx0 = units[0].x; cz0 = units[0].z }
  let fx = x - cx0, fz = z - cz0; const fl = Math.hypot(fx, fz) || 1; fx /= fl; fz /= fl;
  // lay out the ranks: wider than deep, each rank spaced for its widest member
  const sorted = [...units].sort((a, b) => RANK(a) - RANK(b) || a.type.localeCompare(b.type));
  const cols = clamp(Math.ceil(Math.sqrt(units.length * 2.2)), 2, 12), slots = new Map();
  let depth = 0;
  for (let i = 0; i < sorted.length; i += cols) {
    const row = sorted.slice(i, i + cols), gap = Math.max(...row.map((u) => u.r)) * 2 + 0.7;
    row.forEach((u, k) => slots.set(u, [(k - (row.length - 1) / 2) * gap, depth]));
    depth += gap;
  }
  // the body is centred on its anchor, which walks to the clicked point
  const half = (depth - Math.max(...sorted.slice(-cols).map((u) => u.r)) * 2 - 0.7) / 2;
  for (const [u, sl] of slots) sl[1] -= half;
  const fm = { x: cx0, z: cz0, tx: x, tz: z, fx, fz, state: "form", t: 0, tick: -1, path: null, w: 1, arrT: 0, team: units[0].team,
    speed: Math.min(...units.map((u) => u.d.speed)) * 0.92, members: units };
  for (const u of units) { u.order = { type: attackMove ? "amove" : "move", x, z, fm, slot: slots.get(u) }; u.path = null }
}
// where a member's place is now: squeezed narrower in a gap, and never inside a wall, a tree or the river
function slotPos(fm, sl) {
  const ox = sl[0] * fm.w, oy = sl[1];
  const x = fm.x + fm.fz * ox - fm.fx * oy, z = fm.z - fm.fx * ox - fm.fz * oy;
  const i = cx(x), j = cz(z);
  if (!blk(j * N + i, fm.team)) return [x, z];
  const [i2, j2] = freeNear(i, j, fm.team); return [wx(i2), wx(j2)];
}
const slotBlocked = (fm, sl, w) => { const ox = sl[0] * w; return !!blk(cz(fm.z - fm.fx * ox - fm.fz * sl[1]) * N + cx(fm.x + fm.fz * ox - fm.fx * sl[1]), fm.team) };
function advanceFormation(fm, dt) {
  if (fm.tick === G.time) return; fm.tick = G.time; fm.t += dt;
  const alive = fm.members.filter((u) => !u.dead && u.order && u.order.fm === fm);
  // in a gap between buildings, trees or water the ranks close up into a column; in the open they spread again
  const nb = alive.reduce((n, u) => n + slotBlocked(fm, u.order.slot, fm.w), 0);
  if (nb > alive.length * 0.12) fm.w = Math.max(0.3, fm.w - dt * 1.6);
  else if (fm.w < 1 && !alive.some((u) => slotBlocked(fm, u.order.slot, Math.min(1, fm.w + 0.25)))) fm.w = Math.min(1, fm.w + dt * 0.7);
  if (fm.state === "arrived") fm.arrT += dt;
  if (fm.state === "form") {
    // wait until the ranks are dressed (or a moment has passed), then march
    const ready = alive.every((u) => { const [sx, sz] = slotPos(fm, u.order.slot); return Math.hypot(sx - u.x, sz - u.z) < 1.4 });
    if (ready || fm.t > 2.2) { fm.state = "march"; fm.path = findPath(fm.x, fm.z, fm.tx, fm.tz, fm.team) }
    return;
  }
  if (fm.state !== "march") return;
  // let the slowest stragglers catch up: the body slows if its members fall behind
  const lags = alive.map((u) => { const [sx, sz] = slotPos(fm, u.order.slot); return Math.hypot(sx - u.x, sz - u.z) }).sort((a, b) => a - b);
  const lag = lags[Math.floor(lags.length * 0.8)] || 0;   // a few stragglers going round an obstacle don't hold the whole body
  const sp = fm.speed * (alive[0] && tired(alive[0]) ? 0.8 : 1) * (lag > 5 ? 0.45 : lag > 3 ? 0.75 : 1);
  let wp = fm.path[0]; while (wp && fm.path.length > 1 && Math.hypot(wp[0] - fm.x, wp[1] - fm.z) < 1.2) { fm.path.shift(); wp = fm.path[0] }
  if (!wp) wp = [fm.tx, fm.tz];
  const dx = wp[0] - fm.x, dz = wp[1] - fm.z, d = Math.hypot(dx, dz);
  if (Math.hypot(fm.tx - fm.x, fm.tz - fm.z) < 0.4) { fm.state = "arrived"; return }
  const step = Math.min(d, sp * dt); fm.x += dx / (d || 1) * step; fm.z += dz / (d || 1) * step;
  // turn the ranks gently toward the way ahead
  const tl = d || 1, k = Math.min(1, dt * 2.5); fm.fx += (dx / tl - fm.fx) * k; fm.fz += (dz / tl - fm.fz) * k; const fl = Math.hypot(fm.fx, fm.fz) || 1; fm.fx /= fl; fm.fz /= fl;
}
// a member walks to its place in the ranks; returns true once the march is over and it stands in place
function keepFormation(u, o, dt) {
  const fm = o.fm; advanceFormation(fm, dt);
  const [sx, sz] = slotPos(fm, o.slot), dx = sx - u.x, dz = sz - u.z, d = Math.hypot(dx, dz);
  const face = () => { u.face = Math.atan2(fm.fx, fm.fz) };
  if (fm.state === "arrived" && (d < 0.35 || fm.arrT > 5)) { face(); return true }   // in place, or can't get there: stand where it is
  // progress check: a soldier that stops getting closer (pressed into a wall, a tree or a crowd) goes round instead
  o.chk = (o.chk || 0) - dt;
  if (o.chk <= 0) { if (o.lastD !== undefined && d > 1 && d > o.lastD - 0.25) o.detour = 2.5; o.lastD = d; o.chk = 0.8 }
  if (o.detour > 0) o.detour -= dt;
  if (d > 7 || o.detour > 0 || (d > 0.6 && !lineFree(u.x, u.z, sx, sz, u.team))) {
    if (d > 0.6) steer(u, sx, sz, dt, 0.5);
    return false;
  }
  if (d < 0.08) { if (fm.state !== "march") face(); return false }
  // march speed plus a correction toward the slot, never faster than the unit can run
  const base = fm.state === "march" ? fm.speed * (tired(u) ? 0.8 : 1) : 0, max = u.d.speed * (u.slow || 1) * 1.25;
  let vx = fm.fx * base + dx * 2.2, vz = fm.fz * base + dz * 2.2; const v = Math.hypot(vx, vz);
  if (v > max) { vx *= max / v; vz *= max / v }
  if (v < 0.25 && fm.state !== "march") { face(); return false }
  u.vx = vx; u.vz = vz; u.x += vx * dt; u.z += vz * dt; u.moving = true;
  return false;
}
function command(units, x, z, target) {
  if (!units.length) return;
  const workers = units.filter((u) => u.type === "worker");
  if (target && target.cat === "res" && workers.length) { for (const w of workers) { w.order = { type: "gather", target: target.id, res: target.d.res }; w.path = null } orderMove(units.filter((u) => u.type !== "worker"), x, z); sfx("tap"); return }
  if (target && target.cat === "building" && target.team === "player") {
    if (target.built < 1 || target.hp < target.d.hp) { for (const w of workers) { w.order = { type: "build", target: target.id }; w.path = null } }
    else if (target.d.food) for (const w of workers) { w.order = { type: "gather", target: target.id, res: "f" }; w.path = null }
    if (target.d.drop && target.built >= 1) for (const w of workers) if (w.carry) { w.order = { type: "gather", target: w.lastRes || null, res: w.carryRes, returning: true }; w.path = null }
    orderMove(units.filter((u) => !(u.type === "worker" && u.order && u.order.type !== "move")), x, z); sfx("order"); if (speaks(units)) say("order"); return;
  }
  if (target && enemyOf(units[0], target)) { for (const u of units) if (u.d.atk > 0) { u.order = { type: "attack", target: target.id }; u.path = null } else if (u.d.heals) { const d = Math.hypot(u.x - target.x, u.z - target.z) || 1, k = Math.min(1, (edgeDist(u, target) > 14 ? 14 + target.r : d) / d); u.order = { type: "move", x: target.x + (u.x - target.x) * k, z: target.z + (u.z - target.z) * k }; u.path = null } sfx("order_atk"); bigMarch(units); if (speaks(units)) say("attack"); return }
  orderMove(units, x, z); sfx("order"); bigMarch(units); if (speaks(units)) say("order");
}

// ------------------------------------------------------------------ simulation
function steer(u, tx, tz, dt, stop) {
  const d = Math.hypot(tx - u.x, tz - u.z);
  if (d <= stop) return true;
  u.repath -= dt;
  if (!u.path || u.repath <= 0 || Math.hypot(u.goalX - tx, u.goalZ - tz) > 3) { u.path = findPath(u.x, u.z, tx, tz, u.team); u.goalX = tx; u.goalZ = tz; u.repath = 1.5 + RNG() }
  let wp = u.path[0]; while (wp && u.path.length > 1 && Math.hypot(wp[0] - u.x, wp[1] - u.z) < 1.0) { u.path.shift(); wp = u.path[0] }
  if (!wp) wp = [tx, tz];
  const dx = wp[0] - u.x, dz = wp[1] - u.z, l = Math.hypot(dx, dz) || 1;
  const sp = u.d.speed * (u.slow || 1);
  u.vx = dx / l * sp; u.vz = dz / l * sp;
  u.x += u.vx * dt; u.z += u.vz * dt; u.moving = true;
  return false;
}

function updateUnit(u, dt) {
  u.moving = false; u.cool -= dt * (buff(u, "haste") || 1); if (u.hitT) u.hitT -= dt;
  // fords slow the march; caltrops slow it more and wound feet and hooves
  const fx = TFX[cz(u.z) * N + cx(u.x)]; u.slow = (fx === 1 ? 0.65 : fx === 2 ? 0.5 : fx === 3 ? (u.type === "camel_rider" ? 1 : 0.72) : fx === 4 ? 0.68 : 1) * (tired(u) ? 0.8 : 1) * (buff(u, "speed") || 1);
  if (fx === 2 && u.wasMoving) { u.hp -= dt * (u.d.kind === "cav" ? 3 : 2); u.hitT = 0.1; if (u.hp <= 0) { kill(u, null); return } }
  const o = u.order;
  // healing near a mosque or a banner
  if (u.team === "player" && u.hp < u.d.hp) {
    if (landGives(u.x, u.z, "well")) u.hp = Math.min(u.d.hp, u.hp + dt * 0.8);
    let best = 0;
    for (const b of ents) if (b.team === "player" && b !== u) { const d = Math.hypot(b.x - u.x, b.z - u.z);
      if (b.type === "mosque" && b.built >= 1 && d < 14) best = Math.max(best, 2.5); else if (b.d.heals && d < 7) best = Math.max(best, b.d.heals); else if (b.d.hero && d < b.d.aura) best = Math.max(best, 0.8) }
    if (u.d.hero) best = Math.max(best, 0.8);
    if (best) { u.hp = Math.min(u.d.hp, u.hp + dt * best); if (best > 3 && Math.random() < dt * 1.5) puff(u.x + rand(-0.3, 0.3), groundH(u.x, u.z) + 1.5, u.z, { color: "#bff0c8", size: 0.3, grow: 0.5, life: 0.9, vy: 1, alpha: 0.8 }) }
  }
  if (!o) {
    // idle: soldiers look for enemies nearby, and a tender goes to the nearest of the wounded
    u.scan -= dt;
    if (u.d.heals && u.scan <= 0) { u.scan = 0.8; let w = null, bd = 22; for (const e of ents) if (e.cat === "unit" && e.team === u.team && e !== u && e.hp < e.d.hp * 0.97) { const d = Math.hypot(e.x - u.x, e.z - u.z); if (d < bd) { bd = d; w = e } } if (w && bd > 4.5) u.order = { type: "move", x: w.x + (u.x - w.x) / bd * 3, z: w.z + (u.z - w.z) / bd * 3 } }
    if (u.d.atk > 0 && u.type !== "worker" && u.scan <= 0) { u.scan = 0.5; const e = nearestEnemy(u, u.d.siege ? 27 : u.d.ranged ? 17 : 12); if (e) u.order = { type: "attack", target: e.id, auto: true, homeX: u.x, homeZ: u.z } }
    return;
  }
  if (o.type === "move") { if (o.fm ? keepFormation(u, o, dt) : steer(u, o.x, o.z, dt, 0.6)) u.order = null; return }
  if (o.type === "amove") {
    u.scan -= dt;
    if (u.scan <= 0) { u.scan = 0.4; const e = nearestEnemy(u, u.d.siege ? 27 : u.d.ranged ? 17 : 13); if (e) { u.order = { type: "attack", target: e.id, auto: true, then: o }; return } }
    if (o.fm ? keepFormation(u, o, dt) : steer(u, o.x, o.z, dt, 1.5)) u.order = null; return;
  }
  if (o.type === "attack") {
    const t = byId.get(o.target);
    if (!t || t.dead) { u.order = o.then || null; if (!u.order && o.auto && u.team === "player") { const e = nearestEnemy(u, 12); if (e) u.order = { type: "attack", target: e.id, auto: true } } return }
    if (o.auto && u.team === "player" && o.homeX !== undefined && Math.hypot(u.x - o.homeX, u.z - o.homeZ) > 25) { u.order = { type: "move", x: o.homeX, z: o.homeZ }; return }
    // while besieging a building, turn on any soldier who comes close
    if (t.cat === "building" && !u.d.siege) { u.scan -= dt; if (u.scan <= 0) { u.scan = 0.5; const e = nearestEnemy(u, u.d.ranged ? 14 : 9, true); if (e) { u.order = { type: "attack", target: e.id, auto: true, then: o }; return } } }
    const d = edgeDist(u, t);
    if (d > u.d.range + u.r * 0.5 + (t.cat !== "unit" ? REACH - 1 : 0)) {
      // walled in: go for the nearest gate, or failing that the nearest stretch of wall
      if (u.team === "player" && !t.d.wall && (u.breachT = (u.breachT || 0) - dt) <= 0) { u.breachT = 1.2;
        if (!reachable(u.team, u.x, u.z, t.x, t.z)) { const w = breachTarget(u, t); if (w) { u.order = { type: "attack", target: w.id, then: o }; u.path = null; return } } }
      steer(u, t.x, t.z, dt, 0); return;
    }
    u.face = Math.atan2(t.x - u.x, t.z - u.z);
    if (u.cool <= 0) {
      u.cool = u.d.cd; u.atkAnim = 0.35;
      if (u.d.ranged) shoot(u, t);
      else { damage(u, t, u.d.atk); if (u.d.splash) for (const e of ents) if (e !== t && e.cat === "unit" && enemyOf(u, e) && Math.hypot(e.x - t.x, e.z - t.z) < u.d.splash) damage(u, e, u.d.atk * 0.5); if (RNG() < 0.45) sfxThrottled(pick("clash1", "clash2", "clash3", "clash4"), u, 0.09, 1.1); if (RNG() < 0.08) sfxNear("battle", u, 0.8) }
    }
    return;
  }
  if (o.type === "build") {
    const b = byId.get(o.target);
    if (!b || b.dead || (b.built >= 1 && b.hp >= b.d.hp)) { u.order = null; if (b && b.d.food) u.order = { type: "gather", target: b.id, res: "f" }; else if (b) autoGather(u); return }
    if (edgeDist(u, b) > REACH) { steer(u, b.x, b.z, dt, 0); return }
    u.face = Math.atan2(b.x - u.x, b.z - u.z); u.atkAnim = (u.atkAnim > 0 ? u.atkAnim : 0.5);
    if (b.built < 1) { b.built = Math.min(1, b.built + dt / b.d.time * 1.4); b.hp = Math.min(b.d.hp, b.hp + b.d.hp * 0.9 * dt / b.d.time * 1.4); b.mesh.scale.y = 0.15 + 0.85 * b.built; if (b.built >= 1) { msg(`${b.d.name} completed.`); if (b.team === "player") sfx("built") } else if (u.team === "player") sfxThrottled("hammer", u, 0.55, 0.9) }
    else b.hp = Math.min(b.d.hp, b.hp + dt * 15);
    return;
  }
  if (o.type === "gather") {
    const cap = 10;
    if (u.carry >= cap || o.returning) {
      const drop = nearestOwn(u, (b) => b.d.drop && b.built >= 1);
      if (!drop) { u.order = null; return }
      if (edgeDist(u, drop) > REACH) { steer(u, drop.x, drop.z, dt, 0); return }
      G.res[u.carryRes] = (G.res[u.carryRes] || 0) + u.carry; if (u.team === "player" && u.carry) floatText(`+${Math.round(u.carry)}`, u);
      u.carry = 0; o.returning = false; return;
    }
    let r = byId.get(o.target);
    if (!r || r.dead) { r = nearestRes(u, o.res); if (!r) { u.order = null; return } o.target = r.id }
    if (edgeDist(u, r) > REACH) { steer(u, r.x, r.z, dt, 0); return }
    u.face = Math.atan2(r.x - u.x, r.z - u.z); if (u.atkAnim <= 0) u.atkAnim = 0.5;
    if (u.carryRes !== o.res) { u.carry = 0; u.carryRes = o.res }
    const rate = (r.cat === "building" ? 0.75 : r.d.rate) * (G.research.diwan ? 1.2 : 1) * 1.1 * (landGives(r.x, r.z, { f: "dates", w: "wood", g: "gold" }[o.res]) ? 1.25 : 1);
    u.carry += rate * dt; u.lastRes = r.id;
    if (u.team === "player" && r.cat === "res" && (u.workT = (u.workT || 0) - dt) <= 0) { u.workT = 0.9 + RNG() * 0.4; if (o.res === "w") sfxThrottled(pick("chop1", "chop2"), u, 0.22, 0.7); else if (o.res === "g") sfxThrottled(pick("mine1", "mine2"), u, 0.22, 0.6) }
    if (r.cat === "res") { r.amount -= rate * dt; if (r.amount <= 0) { removeEnt(r); u.order.target = null } }
  }
}
function breachTarget(u, t) {
  let best = null, bs = 1e9;
  for (const e of ents) if (e.d.wall && enemyOf(u, e) && !e.dead) { const sc = Math.hypot(e.x - u.x, e.z - u.z) + Math.hypot(e.x - t.x, e.z - t.z) * 0.6 - (e.d.gate ? 18 : 0) + (e.d.atk ? 6 : 0); if (sc < bs) { bs = sc; best = e } }
  return best;
}
function nearestOwn(u, f) { let best = null, bd = 1e9; for (const e of ents) if (e.team === u.team && e.cat === "building" && f(e)) { const d = Math.hypot(e.x - u.x, e.z - u.z); if (d < bd) { bd = d; best = e } } return best }
function nearestRes(u, res, radius = 40) { let best = null, bd = radius; for (const e of ents) if ((e.cat === "res" && e.d.res === res) || (res === "f" && e.cat === "building" && e.d.food && e.team === u.team && e.built >= 1)) { const d = Math.hypot(e.x - u.x, e.z - u.z); if (d < bd) { bd = d; best = e } } return best }
function autoGather(u) { const r = nearestRes(u, "w", 30) || nearestRes(u, "f", 30); if (r) u.order = { type: "gather", target: r.id, res: r.cat === "res" ? r.d.res : "f" } }

const arrowGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.9, 4); arrowGeo.rotateX(Math.PI / 2);
const arrowMat = new THREE.MeshBasicMaterial({ color: "#3a2a1a" });
const stoneGeo = new THREE.IcosahedronGeometry(0.42, 0), stoneMat = new THREE.MeshStandardMaterial({ color: "#8e8676", roughness: 1, flatShading: true });
function shoot(u, t) {
  const stone = !!u.d.siege; sfxThrottled(stone ? "crash" : "bow", u, 0.12, stone ? 0.5 : 0.9);
  const m = new THREE.Mesh(stone ? stoneGeo : arrowGeo, stone ? stoneMat : arrowMat); m.userData.decor = true; scene.add(m);
  const d = Math.hypot(t.x - u.x, t.z - u.z);
  projectiles.push({ m, from: u, to: t, x0: u.x, z0: u.z, x1: t.x, z1: t.z, t: 0, dur: stone ? 0.7 + d / 22 : 0.25 + d / 30, h: stone ? 5 + d * 0.22 : 1 + d * 0.12, stone, y0: stone ? groundH(u.x, u.z) + 4.4 : u.cat === "building" ? groundH(u.x, u.z) + (u.d.wall ? 5.5 : 6.6) : 1.5 });
  if (RNG() < 0.3) sfxNear("tap", u);
}
function updateProjectiles(dt) {
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i]; p.t += dt; const k = Math.min(1, p.t / p.dur);
    if (!p.to.dead) { p.x1 = p.to.x; p.z1 = p.to.z }
    const x = p.x0 + (p.x1 - p.x0) * k, z = p.z0 + (p.z1 - p.z0) * k, y = p.y0 + (groundH(p.x1, p.z1) + 1.2 - p.y0) * k + Math.sin(k * Math.PI) * p.h;
    p.m.position.set(x, y, z); p.m.lookAt(p.x1, 1.2 + Math.sin(Math.min(1, k + 0.05) * Math.PI) * p.h - (k > 0.5 ? 1 : 0), p.z1);
    if (k >= 1) {
      if (p.stone) { sfxNear("crash", p.to, 1.1); for (let q = 0; q < 7; q++) puff(x + rand(-1, 1), y + rand(-0.5, 0.8), z + rand(-1, 1), { color: "#cbb38c", size: 1.2, grow: 3, life: 1.1, vy: 1, alpha: 0.6 });
        for (const e of [...ents]) if (e !== p.to && !e.dead && e.cat === "unit" && enemyOf(p.from, e) && Math.hypot(e.x - x, e.z - z) < 2.4) damage(p.from, e, p.from.d.atk * 0.5) }
      else sfxThrottled("arrowhit", p.to, 0.12, 0.6);
      scene.remove(p.m); projectiles.splice(i, 1); if (!p.to.dead && !p.from.dead) damage(p.from, p.to, p.from.d.atk); else if (!p.to.dead) damage({ d: p.from.d || UNITS.archer, team: p.from.team, cat: p.from.cat, x: p.x0, z: p.z0 }, p.to, (p.from.d || UNITS.archer).atk) }
  }
}

function separate() {
  const us = ents.filter((e) => e.cat === "unit");
  for (let i = 0; i < us.length; i++) {
    const a = us[i];
    for (let j = i + 1; j < us.length; j++) {
      const b = us[j], dx = b.x - a.x, dz = b.z - a.z, min = a.r + b.r, d2 = dx * dx + dz * dz;
      if (d2 < min * min && d2 > 1e-6) { const d = Math.sqrt(d2), push = (min - d) * 0.5, nx = dx / d, nz = dz / d; const wa = a.moving ? 0.35 : 0.65, wb = b.moving ? 0.35 : 0.65; a.x -= nx * push * wa; a.z -= nz * push * wa; b.x += nx * push * wb; b.z += nz * push * wb }
    }
    // stay out of buildings and off the map edge
    if (blk(cz(a.z) * N + cx(a.x), a.team)) { const [i2, j2] = freeNear(cx(a.x), cz(a.z), a.team); a.x += (wx(i2) - a.x) * 0.2; a.z += (wx(j2) - a.z) * 0.2 }
    a.x = clamp(a.x, -HALF + 1, HALF - 1); a.z = clamp(a.z, -HALF + 1, HALF - 1);
  }
}

function animate(e, dt) {
  const m = e.mesh, p = m.userData.parts;
  m.position.x = e.x; m.position.z = e.z;
  if (e.cat !== "unit") { if (p.flag) p.flag.rotation.y = Math.sin(G.time * 2 + e.id) * 0.25; return }
  const target = e.moving ? Math.atan2(e.vx, e.vz) : e.face;
  if (target !== undefined) { let d = target - m.rotation.y; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; m.rotation.y += d * Math.min(1, dt * 10) }
  e.anim += dt * (e.moving ? e.d.speed * 1.6 : 0);
  const sw = e.moving ? Math.sin(e.anim) : 0;
  if (p.legL) { p.legL.rotation.x = p.legL.userData.rest.x + sw * 0.6; p.legR.rotation.x = p.legR.userData.rest.x - sw * 0.6 }
  if (p.legFL) {
    // four-legged gaits: horses canter (back pair, then front pair, slightly staggered), camels pace (same side together), elephants walk
    const ph = e.d.kind === "ele" ? { BL: 0, FL: 0.25, BR: 0.5, FR: 0.75 } : e.type.includes("camel") ? { FL: 0, BL: 0, FR: 0.5, BR: 0.5 } : { BL: 0, BR: 0.12, FL: 0.45, FR: 0.57 };
    const amp = e.d.kind === "ele" ? 0.25 : e.type.includes("camel") ? 0.38 : 0.48, kn = e.d.kind === "ele" ? 0.3 : 0.85;
    for (const k of ["FL", "FR", "BL", "BR"]) {
      const leg = p["leg" + k], knee = p["knee" + k], a = e.anim * 0.8 + ph[k] * Math.PI * 2;
      const swing = e.moving ? Math.sin(a) * amp : 0, lift = e.moving ? Math.max(0, Math.cos(a)) * kn : 0;
      leg.rotation.x = leg.userData.rest.x - swing;
      // front knees fold the hoof back; hind hocks fold it forward
      if (knee) knee.rotation.x = knee.userData.rest.x + (k[0] === "F" ? lift : -lift * 0.7);
    }
  }
  if (p.armL) p.armL.rotation.x = p.armL.userData.rest.x - sw * 0.4;
  if (e.atkAnim > 0) e.atkAnim -= dt;
  if (p.armR) { const a = e.atkAnim > 0 ? Math.sin((1 - e.atkAnim / 0.35) * Math.PI) * (e.d.siege ? 1.9 : -1.6) : sw * 0.4; p.armR.rotation.x = p.armR.userData.rest.x + a }
  if (p.flag) p.flag.rotation.y = Math.sin(G.time * 2.5 + e.id) * 0.3;
  if (e.moving && (e.dustT = (e.dustT || 0) - dt) <= 0) {
    const big = e.d.kind === "cav" || e.d.kind === "ele"; e.dustT = big ? 0.16 : 0.7;
    puff(e.x - e.vx * 0.12 + rand(-0.3, 0.3), groundH(e.x, e.z) + 0.25, e.z - e.vz * 0.12 + rand(-0.3, 0.3), { color: "#dcc193", size: big ? 0.9 : 0.5, grow: big ? 2.6 : 1.2, life: big ? 1.4 : 0.9, vy: 0.35, alpha: big ? 0.45 : 0.3 });
  }
  const quad = !!p.legFL;
  m.position.y = groundH(e.x, e.z) + (e.moving ? (quad ? (Math.sin(e.anim * 1.6) * 0.5 + 0.5) * (e.d.kind === "ele" ? 0.05 : 0.1) : Math.abs(Math.sin(e.anim)) * 0.05) : 0);
  // a canter rocks the body: nose down as the forelegs land, up as the hind legs push
  if (quad && !e.dead) m.children[0].rotation.x = e.moving && e.d.kind !== "ele" ? Math.sin(e.anim * 0.8 + 1.2) * 0.045 : 0;
}

function updateBuilding(b, dt) {
  if (b.hitT) b.hitT -= dt;
  const hp = b.hp / b.d.hp;
  if (b.built >= 1 && hp < 0.6 && (b.smokeT = (b.smokeT || 0) - dt) <= 0) {
    b.smokeT = 0.25 + hp * 0.4; const y = groundH(b.x, b.z) + b.d.size * 0.5, ox = rand(-0.3, 0.3) * b.d.size, oz = rand(-0.3, 0.3) * b.d.size;
    puff(b.x + ox, y, b.z + oz, { color: hp < 0.3 ? "#3a332e" : "#6e655c", size: 1.2, grow: 4, life: 3.5, vy: 2.2, vx: 0.6, alpha: 0.55 });
    if (hp < 0.3) puff(b.x + ox, y - 0.5, b.z + oz, { color: "#ff9a3a", size: 1.1, grow: 0.6, life: 0.6, vy: 1.6, alpha: 0.9, add: true });
  }
  if (b.d.atk && b.built >= 1 && (b.cool = (b.cool || 0) - dt) <= 0) {
    const e = nearestEnemy(b, b.d.range, true); b.cool = e ? b.d.cd : 0.4; if (e) shoot(b, e);
  }
  if (b.built < 1 || !b.queue.length) return;
  const item = b.queue[0], isRes = !!RESEARCH[item];
  const time = isRes ? RESEARCH[item].time : (UNITS[item].time || 12 + UNITS[item].pop * 4);
  if (!isRes && b.team === "player" && popUsed("player") - UNITS[item].pop >= popCap("player") && b.prog === 0) return;
  b.prog += dt / time;
  if (b.prog >= 1) {
    b.prog = 0; b.queue.shift();
    if (isRes) { G.research[item] = true; msg(`${research(item).name} established.`); sfx("research"); return }
    const a = RNG() * 6.28, sx = b.x + Math.sin(b.mesh.rotation.y) * (b.r + 1.5) + Math.cos(a), sz = b.z + Math.cos(b.mesh.rotation.y) * (b.r + 1.5) + Math.sin(a);
    const u = spawnUnit(item, b.team, sx, sz);
    if (b.rally) { const t = b.rally.target && byId.get(b.rally.target); if (t && u.type === "worker") command([u], t.x, t.z, t); else orderMove([u], b.rally.x, b.rally.z) }
    else if (u.type === "worker" && b.team === "player") autoGather(u);
    if (b.team === "player") sfx("ready");
  }
}

// ------------------------------------------------------------------ enemy commander
function enemyHQ() { return ents.find((e) => e.team === G.m.enemy && e.d.enemyHQ) }
// events from the sources that happen during a battle: reinforcements that arrive in groups, with a word of warning first
function updateEvents() {
  for (const ev of G.events) {
    if (ev.warn && !ev.warned && G.time >= ev.at - ev.warn) { ev.warned = true; msg(ev.warnMsg, "good") }
    if (ev.kind === "leave") {
      // part of the enemy's host goes home
      if (!ev.sent && G.time >= ev.at) { ev.sent = 1; msg(ev.msg, "good"); sfx("research");
        const go = own(G.m.enemy).filter((u) => u.cat === "unit" && !u.post).sort((a, b) => (b.d.kind === "cav") - (a.d.kind === "cav")).slice(0, ev.n); go.forEach((u) => { u.leaving = 1; u.land = null; u.scoutT = null }); if (go.length) orderMove(go, ev.to[0], ev.to[1]) }
      if (ev.sent) for (const u of [...ents]) if (u.leaving && (!u.order || Math.hypot(u.x - ev.to[0], u.z - ev.to[1]) < 9)) { G.sel = G.sel.filter((q) => q !== u); quietRemove(u); byId.delete(u.id) }
      continue;
    }
    if (ev.kind !== "reinforce" || G.time < ev.next || ev.sent >= ev.groups) continue;
    const list = Object.entries(ev.army).flatMap(([t, n]) => Array(n).fill(t)), per = Math.ceil(list.length / ev.groups);
    const part = list.slice(ev.sent * per, (ev.sent + 1) * per), made = [];
    if (ev.sent === 0) { if (ev.msg) msg(ev.msg, "good"); sfx("research"); if (ev.banner) { const h = spawnUnit(ev.banner[2], "player", ev.from[0], ev.from[1]); h.label = ev.banner[0]; h.sub = ev.banner[1]; setLevel(h, levelOf(G.xp[h.type] || 0)); h.hp = h.d.hp; made.push(h) } }
    part.forEach((t, i) => { const [ii, jj] = freeNear(cx(ev.from[0] + (i % 4) * 2), cz(ev.from[1] + (i / 4 | 0) * 2.2), "player"); made.push(spawnUnit(t, "player", wx(ii), wx(jj))) });
    if (made.length) { orderMove(made, ev.to[0], ev.to[1], !!ev.attack); if (made.some((u) => u.d.kind === "cav")) Sound.play("hooves", 0.5) }
    ev.sent++; ev.next = G.time + ev.every;
  }
}
// how strong a body of men is: what it can bear and what it can deal, taken together
function strength(men, armour) { let h = 0, a = 0; for (const d of men) { h += d.hp * 9 / Math.max(2, 9 - d.armor - armour) + (d.heals || 0) * 40; a += (d.atk || 0) / (d.cd || 1) } return Math.sqrt(h * a) }
// The enemy hears who is coming. Veterans, seasoned commanders and the council's gifts draw more men into the stronghold,
// so the men we arrive with are never enough on their own.
function garrisonList(m) {
  const base = [], now = [], put = (o) => { for (const [t, n] of Object.entries(o || {})) for (let i = 0; i < n; i++) base.push(UNITS[t]) };
  put(m.startArmy); for (const b of m.banners) { base.push(UNITS[b[2]]); put((b[3] || {}).army) }
  for (const e of ents) if (e.team === "player" && e.cat === "unit" && e.type !== "worker") { const k = e.d.hero ? 1 + 0.08 * (levelOf(G.xp[e.type] || 0) - 1) : 1; now.push({ ...e.d, hp: UNITS[e.type].hp && e.d.hero ? UNITS[e.type].hp * k : e.d.hp, atk: e.d.hero ? UNITS[e.type].atk * k : e.d.atk }) }
  const k = Math.max(1, strength(now, G.research.armour ? 2 : 0) / strength(base, 0)), g = Object.entries(m.garrison || {}), n = g.reduce((x, [, c]) => x + c, 0), field = Object.values(m.enemyArmy).reduce((x, c) => x + c, 0);
  const f = n ? G.D.garrison * (1 + (k - 1) * GAR_K * (n + field) / n) : 0; G.foeK = k;
  return g.flatMap(([t, c]) => Array(Math.max(1, Math.round(c * f))).fill(t));
}
const GAR_K = 0.8;
// the garrison fights as one body near its post, and will not be drawn far from it
function updateGarrison(dt, hq) {
  if ((G.garT = (G.garT || 0) - dt) > 0) return; G.garT = 0.7;
  const men = own(G.m.enemy).filter((u) => u.post && !u.dead), full = G.garFull || 0;
  // men come in from the country round about: one every 35 seconds, up to half as many again; none while the stronghold is under attack
  if (G.garN == null) G.garN = Math.floor(G.time / 35);
  if (full && G.time / 35 >= G.garN + 1) { G.garN++; if (men.length && men.length < full * (G.D.more || 1.5) && !(hq.hitT > 0) && !men.some((u) => u.order && u.order.type === "attack")) {
    const kinds = Object.keys(G.m.garrison), m = men[Math.floor(RNG() * men.length)], [i, j] = freeNear(cx(hq.x), cz(hq.z) + 5, G.m.enemy), u = spawnUnit(kinds[G.garN % 3 ? 0 : kinds.length - 1], G.m.enemy, wx(i), wx(j)); u.post = { x: m.post.x + rand(-3, 3), z: m.post.z + rand(-3, 3) } } }
  if (!men.length) return;
  let foe = null, bd = 27; for (const e of ents) if (e.team === "player" && !e.dead) { const d = edgeDist(e, hq) - (e.cat === "unit" ? 0 : 4); if (d < bd) { bd = d; foe = e } }
  for (const u of men) {
    const far = Math.hypot(u.x - u.post.x, u.z - u.post.z);
    if (far > 30) { u.order = { type: "move", x: u.post.x, z: u.post.z }; u.path = null }
    else if (!u.order) { if (foe) u.order = { type: "attack", target: foe.id, auto: true }; else if (far > 3) u.order = { type: "move", x: u.post.x, z: u.post.z } }
  }
}
function updateAI(dt) {
  const ai = G.ai, cfg = G.m.ai, hq = enemyHQ(); if (!hq) return;
  updateGarrison(dt, hq);
  updateAIVision(dt); updateAIScouts(dt, hq);
  ai.pts = Math.min(400, ai.pts + dt * cfg.income * G.D.income * (1 + G.time / 900) * (1 - 0.2 * landsWith("stores")) * foeRiches());
  updateAILands(dt, hq);
  const pick = cfg.units[Math.floor(RNG() * cfg.units.length)];
  const enemyPop = popUsed(G.m.enemy);
  if (ai.pts >= UNITS[pick].cost && enemyPop < 70 && hq.queue.length < 2) { ai.pts -= UNITS[pick].cost; hq.queue.push(pick) }
  // waves
  if (G.time >= ai.nextWave) {
    ai.wave++; ai.nextWave = G.time + cfg.every + G.D.every;
    const home = own(G.m.enemy).filter((u) => u.cat === "unit" && !u.post && u.scoutT == null && u.land == null && (!u.order || u.order.auto));
    const size = Math.min(home.length, Math.round(3 + ai.wave * cfg.grow * G.D.grow));
    const goal = knownPlayerTarget(hq) || nearestPlayerTarget(hq);
    if (goal && size > 0) {
      home.sort((a, b) => Math.hypot(a.x - hq.x, a.z - hq.z) - Math.hypot(b.x - hq.x, b.z - hq.z));
      orderMove(home.slice(0, size), goal.x, goal.z, true);
      const f = home[0]; ping(f.x, f.z, "#ff5040"); msg(`${foeName(G.m)} attack with ${size} ${size === 1 ? "unit" : "units"}! Click to look.`, "bad", () => { cam.x = f.x; cam.z = f.z; clampCam() }); sfx("horn"); Sound.play("wardrum", 0.8); say("wave", G.m.enemy, 3);
    }
  }
  // the garrison answers attacks on its buildings
  for (const b of own(G.m.enemy)) if (b.cat === "building" && b.hitT > 0) for (const u of own(G.m.enemy)) if (u.cat === "unit" && !u.order && Math.hypot(u.x - b.x, u.z - b.z) < 35) { const e = nearestEnemy(b, 25); if (e) u.order = { type: "attack", target: e.id, auto: true } }
}
// What the enemy knows. On Easy and Normal it knows our camp as it stood at the start (its spies saw it pitched), learns
// of a new building a minute after it goes up, and sees our soldiers only when its own men are near enough to see them.
// On Hard it sees everything.
function updateAIVision(dt) {
  const ai = G.ai; if ((ai.visT = (ai.visT || 0) - dt) > 0) return; ai.visT = 0.5;
  const seen = ai.seen || (ai.seen = new Map()), all = !!G.D.allSeeing;
  const eyes = all ? [] : ents.filter((e) => e.team === G.m.enemy && !e.dead && e.cat !== "res").map((e) => [e.x, e.z, sightOf(e) ** 2]);
  for (const p of ents) {
    if (p.team !== "player" || p.dead) continue;
    let vis = all || (p.cat === "building" && (p.born === 0 || G.time - p.born > 60));
    if (!vis) for (const [x, z, r2] of eyes) if ((x - p.x) ** 2 + (z - p.z) ** 2 < r2) { vis = true; break }
    if (vis) seen.set(p.id, { x: p.x, z: p.z, t: G.time, cat: p.cat });
  }
  for (const id of seen.keys()) { const p = byId.get(id); if (!p || p.dead) seen.delete(id) }
}
// the target a wave marches on: the nearest thing the enemy knows of, buildings first, fresh sightings before old ones
function knownPlayerTarget(from) {
  let best = null, bd = 1e9;
  for (const s of (G.ai.seen || new Map()).values()) {
    const age = G.time - s.t; if (s.cat !== "building" && age > 45) continue;
    const d = Math.hypot(s.x - from.x, s.z - from.z) + (s.cat === "building" ? -20 : 0) + age * 0.5;
    if (d < bd) { bd = d; best = s }
  }
  return best;
}
// riders sent out to look for us, and a call to arms when they see us near their camp
function updateAIScouts(dt, hq) {
  const ai = G.ai;
  for (const u of own(G.m.enemy)) if (u.scoutT != null && !u.dead) { u.scoutT -= dt; if (!u.order || u.scoutT <= 0) { u.scoutT = null; orderMove([u], hq.x + rand(-8, 8), hq.z + rand(-8, 8)) } }
  if (G.D.allSeeing) return;
  if (ai.nextScout == null) ai.nextScout = 30;
  if (G.time >= ai.nextScout) {
    ai.nextScout = G.time + rand(40, 60);
    const home = own(G.m.enemy).filter((u) => u.cat === "unit" && !u.order && !u.post && u.scoutT == null && u.land == null && u.d.atk > 0);
    const fast = home.filter((u) => u.d.kind === "cav" || u.d.kind === "camel").sort((a, b) => b.d.speed - a.d.speed);
    const u = fast[0] || home.sort((a, b) => b.d.speed - a.d.speed)[0];
    if (u) {
      // look where we were last seen, else somewhere between their camp and ours, else anywhere on the field
      const t = knownPlayerTarget(hq), a = rand(0, 6.28), r = rand(15, 40);
      const x = t ? t.x + Math.cos(a) * r : rand(-HALF + 15, HALF - 15), z = t ? t.z + Math.sin(a) * r : rand(-HALF + 15, HALF - 15);
      u.scoutT = 50; orderMove([u], clamp(x, -HALF + 6, HALF - 6), clamp(z, -HALF + 6, HALF - 6));
    }
  }
  // our men seen near their camp: the idle garrison turns out against them
  if ((ai.alarmT = (ai.alarmT || 0) - dt) <= 0) {
    for (const s of (ai.seen || new Map()).values()) {
      if (s.cat !== "unit" || G.time - s.t > 1.5 || Math.hypot(s.x - hq.x, s.z - hq.z) > 45) continue;
      const g = own(G.m.enemy).filter((u) => u.cat === "unit" && !u.order && !u.post && u.scoutT == null && u.land == null && u.d.atk > 0 && Math.hypot(u.x - hq.x, u.z - hq.z) < 50).slice(0, 10);
      if (g.length) { orderMove(g, s.x, s.z, true); ai.alarmT = 12 }
      break;
    }
  }
}
function nearestPlayerTarget(from) {
  let best = null, bd = 1e9;
  for (const e of ents) if (e.team === "player") { const d = Math.hypot(e.x - from.x, e.z - from.z) + (e.cat === "building" ? -20 : 0); if (d < bd) { bd = d; best = e } }
  return best;
}

function checkEnd() {
  if (G.over) return;
  if (!enemyHQ()) { G.over = true; setTimeout(() => endScreen(true), 1200); return }
  const mine = own("player").filter((e) => !e.d.hero);
  if (!mine.some((e) => e.cat === "building") && !mine.some((e) => e.type === "worker") || !mine.length) { G.over = true; setTimeout(() => endScreen(false), 1200) }
}

// ------------------------------------------------------------------ map setup
// a model placed for scenery, on the ground, optionally in a side's colours and blocking the way
function prop(name, x, z, { rot = rand(0, 6.28), s = 1, team = null, block = 0, y = null } = {}) {
  if (!MODELS[name]) return null;
  const m = makeMesh(name, team, true); m.position.set(x, y ?? groundH(x, z) - 0.1, z); m.rotation.y = rot; m.scale.setScalar(s); m.userData.decor = true; scene.add(m);
  if (block) { markRect(x, z, block, 1); for (let i = cx(x - block / 2); i <= cx(x + block / 2); i++) for (let j = cz(z - block / 2); j <= cz(z + block / 2); j++) terrainBlk[j * N + i] = 1 }
  return m;
}
// a walled garden or city: a ring of wall pieces with towers at the corners (and along long stone sides) and its named gates
function buildWalls(W, team) {
  const [x0, z0, x1, z1] = W.rect, mud = W.kind === "mud", wall = mud ? "wall_mud" : "wall_stone", gate = mud ? "gate_mud" : "gate_stone", tower = mud ? "tower_mud" : "tower_stone";
  const sides = { N: [[x0, z0], [x1, z0], Math.PI, 0], S: [[x0, z1], [x1, z1], 0, 0], W: [[x0, z0], [x0, z1], -Math.PI / 2, Math.PI / 2], E: [[x1, z0], [x1, z1], Math.PI / 2, Math.PI / 2] };
  const put = (type, x, z, rot, name) => { const e = spawnBuilding(type, team, x, z); e.mesh.rotation.y = rot; if (name) e.nm = name; if (BUILDINGS[type].gate) markRect(x, z, 4, 1, true); return e };
  for (const [side, [[ax, az], [bx, bz], out, along]] of Object.entries(sides)) {
    const len = Math.hypot(bx - ax, bz - az), n = Math.round(len / 4);
    const gates = (W.gates || []).filter((g) => g.side === side).map((g) => ({ ...g, i: clamp(Math.round(((side === "N" || side === "S" ? g.at - ax : g.at - az)) / len * n), 1, n - 1) }));
    for (let i = 1; i < n; i++) {
      const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n, g = gates.find((q) => q.i === i);
      if (g) put(gate, x, z, out, g.name);
      else if (!mud && i % 6 === 0 && n - i > 2) put(tower, x, z, out);
      else put(wall, x, z, along);
    }
  }
  for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) put(tower, x, z, 0);
}
function setupMission(mission, from) {
  newGameState(mission, from);
  RNG = seeded(G.seed);
  try { layOut(mission) } finally { RNG = Math.random }
  ents.forEach((e, i) => { e.si = i });
  for (const e of ents) if (e.d.hero && e.team === "player") { const l = levelOf(G.xp[e.type] || 0); setLevel(e, l); e.hp = e.d.hp }
  setupDistricts();
}
function layOut(mission) {
  scene.children.filter((o) => (o.isMesh || o.isGroup) && !o.userData.keep && !ents.some((e) => e.mesh === o)).forEach((o) => scene.remove(o));
  gateMask = new Uint8Array(N * N);
  const map = mission.map || {};
  MAPD = prepMap(map); buildTerrain(); makeGround();
  const P = map.P || [-62, 58], E = map.E || [62, -60], rally = map.rally || [P[0] + 16, P[1] - 16], foe = mission.enemy;
  G.labels = map.labels || [];
  spawnBuilding("town_center", "player", P[0], P[1]);
  // what the campaign carries into this battle
  const camp = G.camp, vets = [...camp.veterans, ...(G.boons.includes("muhajirun") ? ["spearman", "spearman"] : [])];
  for (const k of ["f", "w", "g"]) G.res[k] += camp.spoils[k] || 0;
  if (G.boons.includes("stores")) { G.res.f += 150; G.res.w += 100 }
  if (G.boons.includes("diwan")) G.research.diwan = true;
  if (G.boons.includes("mail")) G.research.armour = true;
  const extra = mission.banners.reduce((s, b) => s + Object.entries((b[3] && b[3].army) || {}).reduce((q, [t, n]) => q + UNITS[t].pop * n, 0), 0);
  const startPop = mission.workers + Object.entries(mission.startArmy).reduce((s, [t, n]) => s + UNITS[t].pop * n, 0) + vets.reduce((s, t) => s + UNITS[t].pop, 0) + extra;
  // enough houses for the starting host, with room for five more
  const spots = [[12, 4], [-11, -6], [12, 10], [-11, 0], [-11, 6], [0, 12], [12, -4], [-4, -12]];
  for (let i = 0, made = 0; i < spots.length && made < Math.max(2, Math.ceil((startPop + 5 - 10) / 5)); i++) { const x = P[0] + spots[i][0], z = P[1] + spots[i][1]; if (placeOK("house", x, z)) { spawnBuilding("house", "player", x, z); made++ } }
  for (let i = 0; i < mission.workers; i++) spawnUnit("worker", "player", P[0] + 6 + (i % 3) * 1.6, P[1] - 7 - (i / 3 | 0) * 1.6);
  const host = (army, at, team) => { let k = 0; const list = Object.entries(army).flatMap(([t, n]) => Array(n).fill(t)), cols = Math.ceil(Math.sqrt(list.length * 2));
    for (const t of list) { const x = at[0] + ((k % cols) - (cols - 1) / 2) * 2.1, z = at[1] + Math.floor(k / cols) * 2.3; k++; const [i, j] = freeNear(cx(x), cz(z), team); spawnUnit(t, team, blk(cz(z) * N + cx(x), team) ? wx(i) : x, blk(cz(z) * N + cx(x), team) ? wx(j) : z) } };
  host(mission.startArmy, rally, "player");
  vets.forEach((t, i) => makeVeteran(spawnUnit(t, "player", rally[0] - 6 + (i % 4) * 2.2, rally[1] - 5 - Math.floor(i / 4) * 2.4)));
  if (G.boons.includes("tenders")) for (let i = 0; i < 2; i++) spawnUnit("tender", "player", rally[0] - 3 + i * 2, rally[1] - 9);
  mission.banners.forEach((b, i) => {
    const o = b[3] || {}, at = o.at || [rally[0] + 4 + i * 5, rally[1] - 6];
    const r = spawnUnit(b[2], "player", at[0], at[1]); r.label = b[0]; r.sub = b[1];
    if (o.army) host(o.army, [at[0] + 4, at[1] + 4], "player");
  });
  // the enemy stronghold, its walls, its camp, its town and fields
  if (map.walls) buildWalls(map.walls, foe);
  const hq = spawnBuilding(mission.hq, foe, E[0], E[1]); hq.mesh.rotation.y = Math.atan2(P[0] - E[0], P[1] - E[1]);
  if (map.walls && map.walls.kind === "mud") hq.nm = "Musaylima's garden";
  for (const [x, z] of map.tents || []) spawnBuilding("tent", foe, x, z).mesh.rotation.y = Math.atan2(P[0] - x, P[1] - z);
  if (map.village) {
    const V = map.village, team = V.team || null;
    for (let i = 0, tries = 0; i < V.n && tries < 200; tries++) {
      let x, z;
      if (V.inside) { const [x0, z0, x1, z1] = map.walls.rect; x = rand(x0 + 7, x1 - 7); z = rand(z0 + 7, z1 - 7); if (Math.hypot(x - E[0], z - E[1]) < 12) continue }
      else { const a = rand(0, 6.28), r = rand(0, 12); x = V.at[0] + Math.cos(a) * r; z = V.at[1] + Math.sin(a) * r }
      if (!placeOK("house", x, z)) continue;
      prop(LANDP.house, x, z, { rot: Math.round(rand(0, 4)) * Math.PI / 2, team, block: 4.2 }); i++;
    }
  }
  if (map.fields) for (const [x, z] of map.fields.spots) prop("farm", x, z, { rot: rand(-0.2, 0.2), team: map.fields.team });
  // bridges and dams stand at the crossings; other landmarks too
  for (const c of MAPD.cuts) for (const k of c.cross) {
    if (k.kind === "bridge") prop("bridge", k.x, k.z, { rot: Math.atan2(-k.tx, -k.tz), y: groundH(k.x, k.z) - 5.05, s: c.w > 16 ? 1.2 : 1 });
    if (k.kind === "dam") prop("dam", k.x, k.z, { rot: Math.atan2(-k.tx, -k.tz), y: waterLevel(c, k.x, k.z) - 1.25, s: c.w / 14 });
  }
  for (const L of map.landmarks || []) if (L.model !== "bridge" && L.model !== "dam") prop(L.model, L.at[0], L.at[1], { rot: Math.atan2(P[0] - L.at[0], P[1] - L.at[1]), block: L.size || 0 });
  // a palisade of stakes along the Persian trench
  if (map.stakes) { const c = MAPD.cuts[map.stakes.cut]; for (let i = 2; i < c.L.length - 1; i += 2) {
    const [x, z] = c.L[i], [bx, bz] = c.L[i + 1], l = Math.hypot(bx - x, bz - z) || 1, tx = (bx - x) / l, tz = (bz - z) / l, sx = x - tz * (c.w / 2 + 1.8) * map.stakes.side, sz = z + tx * (c.w / 2 + 1.8) * map.stakes.side;
    if (crossAt(c, x, z)) continue; prop("stakes", sx, sz, { rot: Math.atan2(-tz, tx) }) } }
  // groves, mines and the enemy host
  const clump = (type, x, z, n, spread) => { for (let i = 0, t = 0; i < n && t < n * 6; t++) { const px = x + rand(-spread, spread), pz = z + rand(-spread, spread); if (Math.abs(px) < HALF - 3 && Math.abs(pz) < HALF - 3 && !blocked[cz(pz) * N + cx(px)] && (!TFX[cz(pz) * N + cx(px)] || (type === "reeds" && TFX[cz(pz) * N + cx(px)] === 4))) { spawnResource(type, px, pz); i++ } } };
  for (const [type, x, z, n, sp] of map.groves || [["palm", P[0] - 20, P[1] + 12, 9, 7], ["tamarisk", P[0] + 6, P[1] + 24, 12, 9]]) clump(type, x, z, n, sp);
  for (const [x, z] of map.gold || [[P[0] + 24, P[1] + 12]]) { const [i, j] = freeNear(cx(x), cz(z)); spawnResource("gold_mine", wx(i), wx(j)) }
  host(mission.enemyArmy, map.army || [E[0] - 14, E[1] + 16], foe);
  // scenery
  const rough = LANDP.snow || map.rocks === "basalt";
  scatter("dune_grass", rough ? 700 : 520, 0.8, 2.2, false); scatter(map.rocks === "basalt" ? "rock_b" : "rock_a", map.rocks === "basalt" ? 260 : 90, 0.15, map.rocks === "basalt" ? 0.8 : 0.55, true);
  for (const c of MAPD.cuts.filter((q) => q.kind === "river")) {
    scatter("dune_grass", 600, 1.4, 2.4, false, (x, z) => { const d = nearLine(c.L, x, z).d - c.w / 2; return d > 0.4 && d < 4.5 && !crossAt(c, x, z) });
    scatter(LANDP.bank || "tamarisk", LANDP.bank ? 90 : 30, 0.8, 1.2, true, (x, z) => { const d = nearLine(c.L, x, z).d - c.w / 2; return d > 3 && d < 9 && !crossAt(c, x, z) && (Math.abs(x) > HALF || Math.abs(z) > HALF || !blocked[cz(z) * N + cx(x)]) });
  }
  for (const [x0, z0, r] of MAPD.mud) scatter("reeds", 10, 0.6, 1, false, (x, z) => Math.hypot(x - x0, z - z0) < r);
  // the land goes on beyond the edge of the field
  { const n = { flat: 70, round: 70, hills: 40, peaks: 70, low: 40, jagged: 24, cliffs: 60 }[LANDP.back] || 40; scatter(LANDP.tree, PHONE ? n >> 1 : n, 0.9, 1.3, true, (x, z) => (Math.abs(x) > HALF + 3 || Math.abs(z) > HALF + 3) && !wetOrCut(x, z) && preH(x, z) < 16 && (LANDP.back !== "cliffs" || x < 60)) }
  for (const c of MAPD.cuts.filter((q) => q.kind === "gorge")) scatter("rock_b", 160, 0.3, 1.2, true, (x, z) => { const d = nearLine(c.L, x, z).d; return d > c.w / 2 - 3 && d < c.w / 2 + 3 });
  for (const r of MAPD.ridges) { scatter("rock_a", 140, 0.6, 2.2, true, (x, z) => inBB(r, x, z) && nearLine(r.L, x, z).d < r.w / 2 * 0.8); const T = { oak: 120, orchard: 60, olive: 90, acacia: 26, tamarisk: 30 }[LANDP.tree]; if (T) scatter(LANDP.tree, T, 0.8, 1.3, true, (x, z) => inBB(r, x, z) && nearLine(r.L, x, z).d < r.w / 2 * 0.75 && preH(x, z) < 20) }
  for (const [x0, z0, r] of map.caltrops || []) scatter("caltrop", Math.round(r * r * 1.2), 1.8, 2.6, false, (x, z) => Math.hypot(x - x0, z - z0) < r);
  for (let i = 0; i < 18; i++) { const x = rand(-HALF + 5, HALF - 5), z = rand(-HALF + 5, HALF - 5); if (Math.hypot(x - P[0], z - P[1]) > 30 && Math.hypot(x - E[0], z - E[1]) > 25 && !blocked[cz(z) * N + cx(x)] && !TFX[cz(z) * N + cx(x)] && !wetOrCut(x, z)) prop(map.rocks === "basalt" ? "rock_b" : "rock_a", x, z, { s: rand(0.8, 2), block: 2 }) }
  // the garrison: men who never leave the stronghold, drawn up on the side that faces our camp. It comes last, so that its size changes nothing else.
  { const list = garrisonList(mission), a0 = Math.atan2(P[1] - E[1], P[0] - E[0]); G.garFull = list.length;
    list.forEach((t, i) => { const row = Math.floor(i / 9), a = a0 + (i % 9 - 4) * 0.24, r = 10.5 + row * 2.2, [ii, jj] = freeNear(cx(E[0] + Math.cos(a) * r), cz(E[1] + Math.sin(a) * r), foe), u = spawnUnit(t, foe, wx(ii), wx(jj)); u.post = { x: u.x, z: u.z }; u.mesh.rotation.y = Math.atan2(P[0] - u.x, P[1] - u.z) }) }
  drawMinimapBase();
  cam.x = P[0] + 8; cam.z = P[1] - 4; cam.dist = camera.aspect < 1 ? 70 : 48;
}

// ------------------------------------------------------------------ the lands of the field
// A map may be divided into lands. You build only on land you hold, each has room for a few buildings, and each gives
// something. A land is taken by standing in it with no enemy left there and paying food; every claim costs more.
const landAt = (x, z) => { for (const d of G.lands) if (d.rect && x > d.rect[0] && x < d.rect[2] && z > d.rect[1] && z < d.rect[3]) return d; let b = null, bd = 1e9; for (const d of G.lands) { const q = (d.at[0] - x) ** 2 + (d.at[1] - z) ** 2; if (q < bd) { bd = q; b = d } } return b };
const landGives = (x, z, t) => { if (!G.lands.length) return false; const d = landAt(x, z); return d.held && !!d.gives && d.gives.includes(t) };
const landsWith = (t) => G.lands.reduce((n, d) => n + (d.held && d.gives && d.gives.includes(t) ? 1 : 0), 0);
const landUsed = (d) => ents.reduce((n, e) => n + (e.cat === "building" && e.team === "player" && e.si == null && !e.d.food && landAt(e.x, e.z) === d ? 1 : 0), 0);
const claimCost = () => ({ f: 60 + 30 * G.lands.filter((d) => d.held && !d.home && !d.start).length });
const landScouted = (d) => !FOW.enabled || !!FOW.seen[clamp(Math.floor(d.at[1] + HALF), 0, FOW.R - 1) * FOW.R + clamp(Math.floor(d.at[0] + HALF), 0, FOW.R - 1)];
const landNear = (d) => d.next.some((i) => G.lands[i].held);
// why a building may not stand here, or null
function landRefuses(type, x, z) {
  if (!G.lands || !G.lands.length) return null;
  const d = landAt(x, z);
  if (!d.held) return d.closed ? "You cannot build here." : `Claim this land first: ${d.name}.`;
  if (!BUILDINGS[type].food && landUsed(d) >= d.slots) return `No room left in ${d.name}. Claim another land.`;
  return null;
}
// what still stands in the way of a claim, or null
function claimRefuses(d) {
  if (!landNear(d)) return "It must border land you hold.";
  if (!landScouted(d)) return "Send someone to scout it first.";
  let mine = false, foes = 0;
  for (const e of ents) { if (!e.team || e.d.wall || landAt(e.x, e.z) !== d) continue; if (e.team === "player") mine = mine || e.cat === "unit"; else foes++ }
  if (foes) return "Drive the enemy out of it first.";
  if (!mine) return "Send at least one of your people there.";
  return null;
}
function claimLand(d) {
  if (d.held || d.closed) return false;
  const no = claimRefuses(d), c = claimCost();
  if (no) { msg(no, "bad"); sfx("nope"); return false }
  if (!canPay(c)) { msg(`Not enough: ${costStr(c)}.`, "bad"); sfx("nope"); return false }
  pay(c); d.held = true; d.foe = false; d.loseT = 0; sfx("claim"); ping(d.at[0], d.at[1], "#5fd37a"); drawLands();
  msg(`${d.name} is yours: ${d.gives.map((t) => TRAITS[t].tip).join("; ")}.`, "good");
  return true;
}
function setupDistricts() {
  const L = (G.m.map && G.m.map.districts) || [];
  G.lands = L.map((d, i) => ({ ...d, i, held: !!d.home || !!d.start, foe: !!d.closed, loseT: 0, next: [] })); G.dsel = null; G.borders = [];
  // the border between two lands is the part of their middle line that is nearer to both than to any third
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const [ax, az] = L[i].at, [bx, bz] = L[j].at, mx = (ax + bx) / 2, mz = (az + bz) / 2, len = Math.hypot(bx - ax, bz - az), tx = -(bz - az) / len, tz = (bx - ax) / len;
    let t0 = -400, t1 = 400;
    const keep = (a, b) => { if (Math.abs(b) < 1e-9) { if (a < 0) t1 = t0 - 1 } else if (b > 0) t0 = Math.max(t0, -a / b); else t1 = Math.min(t1, -a / b) };   // a + b t >= 0
    const E = HALF - 1; keep(E - mx, -tx); keep(E + mx, tx); keep(E - mz, -tz); keep(E + mz, tz);
    L.forEach((c, k) => { if (k !== i && k !== j) keep((c.at[0] - mx) ** 2 + (c.at[1] - mz) ** 2 - (ax - mx) ** 2 - (az - mz) ** 2, 2 * (tx * (ax - c.at[0]) + tz * (az - c.at[1]))) });
    if (t1 - t0 < 2) continue;
    G.lands[i].next.push(j); G.lands[j].next.push(i); G.borders.push({ i, j, a: [mx + tx * t0, mz + tz * t0], b: [mx + tx * t1, mz + tz * t1] });
  }
  $("#lands").innerHTML = G.lands.map((d) => `<button data-land="${d.i}"></button>`).join("");
  $("#lands").querySelectorAll("button").forEach((b) => b.onclick = () => { setSel([]); G.dsel = +b.dataset.land; sfx("select"); panel() });
  // the enemy begins with its stronghold and any land its army is camped in
  for (const d of G.lands) if (!d.held && ents.filter((e) => e.cat === "unit" && e.team === G.m.enemy && landAt(e.x, e.z) === d).length > 2) d.foe = true;
  G.foe0 = G.lands.filter((d) => d.foe).length;
  drawLands(); refreshLands();
}
const foeFlag = {};
const LAND_MAT = { foe: new THREE.MeshBasicMaterial({ color: "#e0523a", transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide }), held: new THREE.MeshBasicMaterial({ color: "#3fae6e", transparent: true, opacity: 0.75, depthWrite: false, side: THREE.DoubleSide }), free: new THREE.MeshBasicMaterial({ color: "#fff4d6", transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide }) };
const poleGeo = new THREE.CylinderGeometry(0.09, 0.12, 6, 6), clothGeo = new THREE.PlaneGeometry(2.4, 1.3, 6, 1);
{ const a = clothGeo.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, Math.sin(a.getX(i) * 2.4) * 0.16); clothGeo.computeVertexNormals() }
const poleMat = new THREE.MeshStandardMaterial({ color: "#6b4a2a", roughness: 0.9 }), clothMat = new THREE.MeshStandardMaterial({ color: "#1f7a44", roughness: 0.8, side: THREE.DoubleSide });
// borders laid along the ground, green around what we hold, and a flag in each claimed land
function drawLands() {
  if (G.landMesh) { G.landMesh.traverse((m) => { if (m.userData.own) m.geometry.dispose() }); scene.remove(G.landMesh) }
  const g = G.landMesh = new THREE.Group(); g.userData.decor = true; scene.add(g);
  const foeSeen = (d) => d.foe && (d.closed || landScouted(d));
  for (const kind of ["held", "foe", "free"]) {
    const held = kind !== "free", pos = [], idx = [];
    for (const { i, j, a, b } of G.borders) {
      const A = G.lands[i], B = G.lands[j];
      if ((A.held !== B.held ? "held" : foeSeen(A) !== foeSeen(B) ? "foe" : "free") !== kind) continue;
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.ceil(len / 1.5)), ux = (b[0] - a[0]) / len, uz = (b[1] - a[1]) / len, w = held ? 0.28 : 0.16;
      for (let k = 0; k <= n; k++) {
        const x = a[0] + ux * len * k / n, z = a[1] + uz * len * k / n, v = pos.length / 3;
        for (const q of [-w, w]) { const px = x - uz * q, pz = z + ux * q; pos.push(px, groundH(px, pz) + 0.14, pz) }
        if (k < n && (held || k % 3 < 2) && !G.lands.some((d) => d.rect && x > d.rect[0] && x < d.rect[2] && z > d.rect[1] && z < d.rect[3])) idx.push(v, v + 1, v + 2, v + 1, v + 3, v + 2);
      }
    }
    if (!idx.length) continue;
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
    const m = new THREE.Mesh(geo, LAND_MAT[kind]); m.userData.own = true; m.renderOrder = 1; g.add(m);
  }
  const t = G.m.enemy, fm = foeFlag[t] = foeFlag[t] || new THREE.MeshStandardMaterial({ color: TEAMS[t].color, roughness: 0.8, side: THREE.DoubleSide });
  for (const d of G.lands) if ((d.held && !d.home) || (foeSeen(d) && !d.closed)) {
    const y = groundH(d.at[0], d.at[1]), pole = new THREE.Mesh(poleGeo, poleMat), cloth = new THREE.Mesh(clothGeo, d.held ? clothMat : fm);
    pole.position.set(d.at[0], y + 3, d.at[1]); cloth.position.set(d.at[0] + 1.25, y + 5.2, d.at[1]); pole.castShadow = cloth.castShadow = true; g.add(pole, cloth);
  }
}
// the names on the field: a land we hold or could claim next is a button, the others are plain lettering
function refreshLands() {
  if (!G.lands.length) return;
  G.labels = [...(G.m.map.labels || [])];
  for (const d of G.lands) {
    const b = $("#lands").children[d.i], [mx, mz] = d.mark || d.at;
    d.chip = d.held || !!d.closed || landNear(d);
    if (!d.chip) { G.labels.push([d.name, mx, mz]); b.style.display = "none"; continue }
    const ready = !d.held && !d.closed && !claimRefuses(d) && canPay(claimCost());
    b.className = d.held ? "held" : d.closed ? "closed" : d.foe && landScouted(d) && claimRefuses(d) ? "foe" : ready ? "ready" : "";
    const t = d.held ? `<b>${d.name}</b><small>${landUsed(d)}/${d.slots}</small>` : d.closed ? `<b>${d.name}</b>` : `<b>${d.name}</b><small>${ready ? "Claim" : ""} <i class="rc f"></i>${claimCost().f}</small>`;
    if (b._h !== t) { b._h = t; b.innerHTML = t }
  }
}
function placeLands() {
  if (!G.lands.length) return;
  for (const d of G.lands) if (d.chip) {
    const [mx, mz] = d.mark || d.at, [x, y, z] = toScreen(mx, groundH(mx, mz) + (d.held && !d.home ? 7.4 : 2), mz), b = $("#lands").children[d.i], on = z < 1 && x > -60 && y > 0 && x < innerWidth + 60 && y < innerHeight;
    b.style.display = on ? "" : "none"; if (on) b.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
  }
}
// a land with none of our soldiers or buildings in it is lost if the enemy stands in it for a while
function updateLands(dt) {
  if (!G.lands.length || (G.landT = (G.landT || 0) - dt) > 0) return; G.landT = 0.5;
  const foes = G.lands.map(() => 0), guard = G.lands.map(() => false);
  for (const e of ents) {
    if (!e.team || e.cat === "res" || e.d.wall) continue; const i = landAt(e.x, e.z).i;
    if (e.team === "player") { if (e.cat === "building" ? e.built >= 1 : e.type !== "worker") guard[i] = true } else if (e.cat === "unit") foes[i]++;
  }
  // borders and flags of enemy lands appear once we have been there
  const k = G.lands.map((d) => +(d.foe && landScouted(d))).join(""); if (k !== G.foeKey) { G.foeKey = k; drawLands() }
  for (const d of G.lands) {
    if (d.home || d.foe) continue;
    if (foes[d.i] < 2 || guard[d.i]) { d.loseT = 0; continue }
    if (!d.loseT && d.held) { msg(`The enemy is in ${d.name}! Send soldiers or lose it.`, "bad", () => { cam.x = d.at[0]; cam.z = d.at[1]; clampCam() }); ping(d.at[0], d.at[1]) }
    d.loseT += 0.5;
    if (d.loseT > (d.held ? 15 : 8)) {
      if (d.held) msg(`${foeName(G.m)} have taken ${d.name} from you.`, "bad"), sfx("lost"); else if (landNear(d)) msg(`${foeName(G.m)} have taken ${d.name}.`, "bad");
      d.held = false; d.foe = true; d.loseT = 0; drawLands();
    }
  }
}
// the enemy sends a small body to a land beside its own, leaves two men in each it takes, and grows richer with every one
const LAND_AI = { easy: [210, 120], normal: [130, 80], hard: [80, 55] };
function updateAILands(dt, hq) {
  if (!G.lands.length || (G.aiLandT = (G.aiLandT || 0) - dt) > 0) return; G.aiLandT = 2;
  const ai = G.ai, [first, every] = LAND_AI[Object.keys(DIFF).find((k) => DIFF[k] === G.D)] || LAND_AI.normal;
  const men = own(G.m.enemy).filter((u) => u.cat === "unit" && !u.dead), by = {};
  for (const u of men) if (u.land != null) (by[u.land] = by[u.land] || []).push(u);
  for (const [i, sq] of Object.entries(by)) {
    const d = G.lands[i];
    if (d.foe) { sq.slice(2).forEach((u) => { u.land = null; if (!u.order) orderMove([u], hq.x + rand(-9, 9), hq.z + rand(-9, 9)) }) }   // it is ours: two stay
    else if (G.time > (ai.landEnd || 0) || (d.held && !sq.some((u) => u.order || landAt(u.x, u.z) === d))) sq.forEach((u) => { u.land = null });
    if (d.foe || G.time <= (ai.landEnd || 0)) for (const u of sq) if (u.land != null && !u.order && landAt(u.x, u.z) !== d) orderMove([u], d.at[0] + rand(-3, 3), d.at[1] + rand(-3, 3), true);
  }
  if (ai.nextLand == null) ai.nextLand = first;
  if (G.time < ai.nextLand) return;
  ai.nextLand = G.time + every;
  const home = men.filter((u) => !u.order && !u.post && u.scoutT == null && u.land == null && u.d.atk > 0 && u.d.kind !== "ele").sort((a, b) => Math.hypot(a.x - hq.x, a.z - hq.z) - Math.hypot(b.x - hq.x, b.z - hq.z));
  const size = Math.min(6, 3 + Math.floor(G.time / 240)); if (home.length < size + 4) return;
  // the nearest land it borders, and rather one of ours than an empty one
  const goal = G.lands.filter((d) => !d.foe && !d.home && !d.closed && d.next.some((i) => G.lands[i].foe) && reachable(G.m.enemy, home[0].x, home[0].z, d.at[0], d.at[1]))
    .sort((a, b) => landWant(a, hq) - landWant(b, hq))[0];
  if (!goal) return;
  const sq = home.slice(0, size); sq.forEach((u) => { u.land = goal.i }); ai.landEnd = G.time + 110;
  orderMove(sq, goal.at[0], goal.at[1], true);
}
const landWant = (d, hq) => Math.hypot(d.at[0] - hq.x, d.at[1] - hq.z) - (d.held ? 45 : 0);
const foeRiches = () => G.lands.length ? 1 + 0.06 * Math.max(0, G.lands.filter((d) => d.foe).length - G.foe0) : 1;
function landPanel(d) {
  const gives = (d.gives || []).map((t) => `<div><b class="tr">${TRAITS[t].name}</b> ${TRAITS[t].tip}</div>`).join("");
  const why = d.held || d.closed ? "" : claimRefuses(d), c = claimCost();
  const h = `<div class="sbody land"><h3>${d.name}</h3>${d.closed ? `<div class="dim">${d.closed}</div>` : `${gives || `<div class="dim">Your main camp.</div>`}<div class="dim">${d.held ? `Buildings ${landUsed(d)} of ${d.slots}. Fields need no place.` : `Room for ${d.slots} buildings and 5 more people, and it sends 12 food a minute.`}</div>${d.foe && !d.closed && landScouted(d) ? `<div class="why">${foeName(G.m)} hold this land.</div>` : ""}${why ? `<div class="why">${why}</div>` : ""}`}</div>`;
  const ch = d.held || d.closed ? "" : `<button data-act="claim" data-arg="${d.i}" class="claim ${why || !canPay(c) ? "poor" : ""}"><b>Claim</b><small>${costIcons(c)}</small></button>`;
  return [h, ch];
}

// ------------------------------------------------------------------ the heat of the day
// Every five minutes the sun stands high for a minute. Anyone marching or fighting on land that isn't theirs tires, on both
// sides, and everybody drinks and eats more. Everything follows from the clock, so a saved battle needs nothing extra.
const HEAT = { every: 300, from: 215, get len() { return LANDP.heat ?? 60 }, warn: 30 };
const heatT = () => G.time % HEAT.every - HEAT.from;   // below 0: seconds until it comes; 0 to len: it is here
const isHot = () => { const t = heatT(); return t >= 0 && t < HEAT.len };
const tired = (u) => u.cat === "unit" && G.hot && G.lands.length > 0 && !buff(u, "cool") && landAt(u.x, u.z).held !== (u.team === "player");
function updateHeat(dt) {
  if (!G.lands.length) return;
  const t = heatT(), hot = isHot();
  if (t < 0 && t >= -HEAT.warn) { if (!G.heatWarned) { G.heatWarned = true; msg("The heat of the day is coming. Bring your people back to land you hold.", "") } } else if (!hot) G.heatWarned = false;
  if (hot !== !!G.hot) {
    if (hot) { msg("The heat is here: away from their own land, both armies are slower and weaker.", "bad"); sfx("heat") }
    else if (G.hot !== undefined) { msg("The sun declines and the winds blow. The heat is over.", "good"); sfx("breeze") }
    G.hot = hot;
  }
  // the people of each claimed land send in a little food
  G.res.f += G.lands.reduce((n, d) => n + (d.held && !d.home ? 1 : 0), 0) * 0.2 * dt;
  if (hot) G.res.f = Math.max(0, G.res.f - popUsed("player") * 0.03 * dt);
}
// the light turns white and hard as the heat comes on, and softens after it
const SUNH = new THREE.Color("#fff6dc"), HEMI0 = hemi.color.clone(), HEMIH = new THREE.Color("#ffd9a0");
let heatK = 0;
function heatLight(dt) {
  heatK += ((G && G.hot ? 1 : 0) - heatK) * Math.min(1, dt * 0.7);
  sun.intensity = (LANDP.sunI || 2.7) + 0.9 * heatK; sun.color.copy(SUN0).lerp(SUNH, heatK); hemi.color.copy(HEMI0).lerp(HEMIH, heatK);
}

// ------------------------------------------------------------------ the saved battle
// Saved every 15 seconds, when the page is hidden and on leaving. The field is laid out again from its seed, then
// everything that has changed since is put back.
const SAVE_KEY = "rashidun3d.battle";
const readSave = () => { try { const s = JSON.parse(store.get(SAVE_KEY) || "null"); return s && s.v === 1 && MISSIONS.some((m) => m.id === s.m) ? s : null } catch (e) { return null } };
const clearSave = () => store.set(SAVE_KEY, "null");
const r2 = (v) => Math.round(v * 100) / 100;
function saveBattle() {
  if (!G || G.over || !G.lands) return;
  const fms = [], plain = (o) => { if (!o) return null; const { fm, slot, then, chk, lastD, detour, ...q } = o; if (then) q.then = plain(then); return q };
  const E = ents.map((e) => {
    const o = { i: e.id, s: e.si, c: e.cat[0], t: e.type, m: e.team, x: r2(e.x), z: r2(e.z) };
    if (e.cat === "res") { o.a = r2(e.amount); return o }
    o.h = r2(e.hp); o.b = r2(e.born); if (e.nm) o.nm = e.nm; if (e.fowSeen) o.fs = 1;
    if (e.cat === "building") { o.bu = r2(e.built); if (e.queue.length) { o.q = e.queue; o.p = r2(e.prog) } if (e.rally) o.r = e.rally; return o }
    if (e.order) { o.o = plain(e.order); if (e.order.fm) { let k = fms.indexOf(e.order.fm); if (k < 0) k = fms.push(e.order.fm) - 1; o.f = k } }
    if (e.carry) { o.ca = r2(e.carry); o.cr = e.carryRes } if (e.lastRes) o.lr = e.lastRes; if (e.kills) o.k = e.kills; if (e.scoutT != null) o.sc = r2(e.scoutT); if (e.land != null) o.ld = e.land; if (e.leaving) o.lv = 1; if (e.post) o.po = [r2(e.post.x), r2(e.post.z)]; if (e.powReady > G.time) o.pr = r2(e.powReady); if (e.pow && e.powEnd > G.time) { o.pw = e.pow; o.pe = r2(e.powEnd) } if (e.label) { o.l = e.label; o.su = e.sub }
    return o;
  });
  let bits = ""; for (let i = 0; i < FOW.seen.length; i += 8) { let b = 0; for (let k = 0; k < 8; k++) if (FOW.seen[i + k]) b |= 1 << k; bits += String.fromCharCode(b) }
  const { seen, ...ai } = G.ai;
  store.set(SAVE_KEY, JSON.stringify({ v: 1, gar: 1, m: G.m.id, seed: G.seed, diff: Object.keys(DIFF).find((k) => DIFF[k] === G.D), camp: G.camp, time: r2(G.time), res: G.res, ai, seen: [...(seen || [])], research: G.research, stats: G.stats, groups: G.groups,
    events: G.events.map((e) => ({ sent: e.sent, next: e.next, warned: !!e.warned })), lands: G.lands.map((d) => d.held ? 1 : d.foe ? 2 : 0), xp: G.xp, cam: { x: cam.x, z: cam.z, yaw: cam.yaw, dist: cam.dist }, next: nextId, fog: btoa(bits), E }));
}
// take something off the field without rubble, noise or a fallen body
function quietRemove(e) { e.dead = true; const i = ents.indexOf(e); if (i >= 0) ents.splice(i, 1); if (e.cat !== "unit") markRect(e.x, e.z, e.cat === "res" ? e.d.size * 0.8 : e.d.size, 0); scene.remove(e.mesh) }
function loadBattle(s) {
  setupMission(MISSIONS.find((m) => m.id === s.m), s);
  const laid = new Map(ents.map((e) => [e.si, e])), used = new Set(), match = new Map();
  for (const o of s.E) { const e = o.s != null && laid.get(o.s); if (e && e.type === o.t && e.team === o.m && (e.cat === "unit" || Math.hypot(e.x - o.x, e.z - o.z) < 0.1)) { used.add(e); match.set(o, e) } }
  // a battle saved before strongholds had garrisons gets its garrison now, unless the stronghold is already under siege
  const hq0 = s.E.find((o) => o.t === G.m.hq), guard = !s.E.some((o) => o.po) && !s.gar && hq0 && hq0.h >= BUILDINGS[G.m.hq].hp - 1 ? ents.filter((e) => e.post && !used.has(e)) : [];
  for (const e of [...ents]) if (!used.has(e) && !guard.includes(e)) quietRemove(e);
  byId.clear();
  const fms = {};
  for (const o of s.E) {
    const e = match.get(o) || (o.c === "r" ? spawnResource(o.t, o.x, o.z) : o.c === "b" ? spawnBuilding(o.t, o.m, o.x, o.z, o.bu >= 1) : spawnUnit(o.t, o.m, o.x, o.z));
    if (e.id !== o.i) byId.delete(e.id);
    e.id = o.i; e.si = o.s ?? null;
    if (o.c === "r") { e.amount = o.a; continue }
    e.hp = o.h; e.born = o.b; if (o.nm) e.nm = o.nm; e.fowSeen = !!o.fs;
    if (o.c === "b") { e.built = o.bu; e.mesh.scale.set(1, o.bu >= 1 ? 1 : 0.15 + 0.85 * o.bu, 1); e.queue = o.q || []; e.prog = o.p || 0; e.rally = o.r || null; continue }
    e.x = o.x; e.z = o.z; e.order = o.o || null; e.path = null; e.carry = o.ca || 0; e.carryRes = o.cr || null; e.lastRes = o.lr; e.kills = o.k || 0; if (o.sc != null) e.scoutT = o.sc; if (o.ld != null) e.land = o.ld; if (o.lv) e.leaving = 1; if (o.po) e.post = { x: o.po[0], z: o.po[1] }; e.powReady = o.pr || 0; if (o.pw) { e.pow = o.pw; e.powEnd = o.pe }
    if (e.d.hero && e.team === "player") { setLevel(e, levelOf(G.xp[e.type] || 0)); e.hp = o.h } if (o.l) { e.label = o.l; e.sub = o.su }
    if (o.f != null) (fms[o.f] = fms[o.f] || []).push(e);
  }
  let free = Math.max(s.next, ...s.E.map((o) => o.i + 1)); for (const e of guard) e.id = free++;
  for (const e of ents) byId.set(e.id, e);
  nextId = Math.max(s.next, ...ents.map((e) => e.id + 1)); compDirty = true;
  G.time = s.time; G.res = s.res; G.ai = { ...s.ai, seen: new Map(s.seen) }; G.research = s.research; G.stats = s.stats; G.groups = s.groups || {};
  G.events.forEach((e, i) => Object.assign(e, s.events[i] || {}));
  G.lands.forEach((d, i) => { if (s.lands[i] != null) { d.held = s.lands[i] === 1; if (d.held) d.foe = false; else if (s.lands[i] === 2) d.foe = true; else if (s.xp) d.foe = !!d.closed } });
  FOW.g = G; FOW.t = 0; FOW.data.fill(0); const bits = atob(s.fog); for (let i = 0; i < FOW.seen.length; i++) FOW.seen[i] = (bits.charCodeAt(i >> 3) >> (i & 7)) & 1;
  // bodies of troops on the march form up again where they stand and go on
  for (const g of Object.values(fms)) { const o = g[0].order; orderMove(g, o.x, o.z, o.type === "amove") }
  Object.assign(cam, s.cam); drawLands(); refreshLands();
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { saveBattle(); if (G && !G.over && !G.paused) togglePause(); if (Sound.ctx) Sound.ctx.suspend() } else if (Sound.ctx) Sound.ctx.resume();
});
addEventListener("pagehide", saveBattle);

// ------------------------------------------------------------------ input
const overlay = $("#overlay"), oc = overlay.getContext("2d");
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hitV = new THREE.Vector3();
function groundAt(px, py) {
  const r = canvas.getBoundingClientRect(); ndc.set(((px - r.left) / r.width) * 2 - 1, -((py - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  // walk the ray down onto the real ground (hills, ridges and gorges), then refine the crossing
  const o = ray.ray.origin, d = ray.ray.direction, above = (t) => o.y + d.y * t - groundH(o.x + d.x * t, o.z + d.z * t);
  let t0 = 0, t1 = 0, hit = false;
  for (let t = 0; t < 900; t += 1.5) { if (above(t) <= 0) { t1 = t; t0 = Math.max(0, t - 1.5); hit = true; break } }
  if (!hit) return ray.ray.intersectPlane(groundPlane, hitV) ? hitV.clone() : null;
  for (let i = 0; i < 12; i++) { const m = (t0 + t1) / 2; if (above(m) > 0) t0 = m; else t1 = m }
  const t = (t0 + t1) / 2; return new THREE.Vector3(o.x + d.x * t, o.y + d.y * t, o.z + d.z * t);
}
const scr = new THREE.Vector3();
function toScreen(x, y, z) { scr.set(x, y, z).project(camera); const r = canvas.getBoundingClientRect(); return [(scr.x + 1) / 2 * r.width, (1 - scr.y) / 2 * r.height, scr.z] }
const camRight = new THREE.Vector3();
// the height of a thing as drawn, measured once from its mesh
function entHeight(e) {
  if (e.hgt == null) { const b = new THREE.Box3().setFromObject(e.mesh); e.hgt = isFinite(b.max.y) ? clamp(b.max.y - e.mesh.position.y, 0.6, 14) : 2 }
  return e.hgt;
}
function pickEnt(px, py) {
  const g = groundAt(px, py), r = canvas.getBoundingClientRect(), mx = px - r.left, my = py - r.top;
  camRight.setFromMatrixColumn(camera.matrixWorld, 0);
  const slack = isTouch ? 16 : 8;
  let best = null, bd = 1e9;
  for (const e of ents) {
    if (e.dead || !e.mesh || !fowSees(e)) continue;
    const y0 = groundH(e.x, e.z);
    if (e.cat === "unit") {
      const h = e.d.kind === "ele" ? 3 : e.d.kind === "cav" ? 2.2 : 1.6;
      const [sx, sy] = toScreen(e.x, y0 + h * 0.6, e.z), d = Math.hypot(sx - mx, sy - my);
      if (d < (isTouch ? 28 : 22) && d < bd) { bd = d; best = e }
      continue;
    }
    // trees, mines, fields and buildings: anywhere on the body counts, from the foot to the top
    const h = entHeight(e), [ax, ay, az] = toScreen(e.x, y0 + 0.2, e.z), [bx, by] = toScreen(e.x, y0 + h * 0.85, e.z);
    if (az > 1) continue;
    const [ex] = toScreen(e.x + camRight.x * e.r, y0 + h * 0.5, e.z + camRight.z * e.r), [cx2] = toScreen(e.x, y0 + h * 0.5, e.z);
    const rad = Math.max(Math.abs(ex - cx2), 6) + slack;
    const vx = bx - ax, vy = by - ay, l2 = vx * vx + vy * vy || 1, k = clamp(((mx - ax) * vx + (my - ay) * vy) / l2, 0, 1);
    let d = Math.hypot(mx - (ax + vx * k), my - (ay + vy * k));
    if (g && edgeDist({ x: g.x, z: g.z }, e) < 0.4) d = 0;
    if (d > rad) continue;
    // resources a little ahead of buildings, so a tree by a wall is still easy to pick
    const score = 30 + d / rad * 20 - (e.cat === "res" ? 6 : 0);
    if (score < bd) { bd = score; best = e }
  }
  return best;
}
// a click just beside a tree, mine or field, with workers selected, still means "gather here"
function nearRes(units, x, z) {
  if (!units.some((u) => u.type === "worker")) return null;
  let best = null, bd = isTouch ? 5 : 3.5;
  for (const e of ents) if (e.cat === "res" && !e.dead) { const d = edgeDist({ x, z }, e); if (d < bd) { bd = d; best = e } }
  for (const e of ents) if (e.cat === "building" && e.team === "player" && e.d.food && e.built >= 1) { const d = edgeDist({ x, z }, e); if (d < Math.min(bd, 1.5)) { bd = d; best = e } }
  return best;
}
let drag = null, keys = {}, mouse = { x: 0, y: 0, in: false }, lastClick = { t: 0, id: 0 };
const isTouch = matchMedia("(pointer: coarse)").matches;
const pointers = new Map(); let pinch = null;
canvas.addEventListener("contextmenu", (e) => e.preventDefault());
canvas.addEventListener("pointerdown", (e) => {
  if (!G || G.paused) return; canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now() });
  if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, ang: Math.atan2(b.y - a.y, b.x - a.x) }; drag = null; return }
  if (e.button === 2) { rightClick(e.clientX, e.clientY, e.shiftKey); return }
  if (e.button === 1 || (e.button === 0 && e.altKey)) { drag = { rot: true, x: e.clientX, y: e.clientY }; return }
  if (G.place) { placeBuilding(e.clientX, e.clientY, e.shiftKey); return }
  drag = { x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, touch: e.pointerType === "touch" };
});
canvas.addEventListener("pointermove", (e) => {
  mouse.x = e.clientX; mouse.y = e.clientY; mouse.in = true;
  const p = pointers.get(e.pointerId); if (p) { p.x = e.clientX; p.y = e.clientY }
  if (pinch && pointers.size === 2) {
    const [a, b] = [...pointers.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    const ang = Math.atan2(b.y - a.y, b.x - a.x); let da = ang - pinch.ang; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI;
    cam.dist = clamp(cam.dist * pinch.d / d, MIN_DIST, MAX_DIST); cam.yaw -= da; panBy(mx - pinch.x, my - pinch.y); pinch = { d, x: mx, y: my, ang }; return;
  }
  if (!drag) return;
  if (drag.rot) { cam.yaw -= (e.clientX - drag.x) * 0.006; cam.dist = clamp(cam.dist * (1 + (e.clientY - drag.y) * 0.004), MIN_DIST, MAX_DIST); drag.x = e.clientX; drag.y = e.clientY; return }
  if (drag.pan || (drag.touch && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 12)) { drag.pan = true; panBy(e.clientX - drag.x, e.clientY - drag.y) }
  drag.x = e.clientX; drag.y = e.clientY;
});
function panBy(dx, dy) { const k = cam.dist / canvas.clientHeight * 1.3; const c = Math.cos(cam.yaw), s = Math.sin(cam.yaw); cam.x -= (dx * c + dy * s) * k; cam.z -= (-dx * s + dy * c) * k * 1.2; clampCam() }
function clampCam() { cam.x = clamp(cam.x, -HALF, HALF); cam.z = clamp(cam.z, -HALF + 20, HALF + 10) }
canvas.addEventListener("pointerup", (e) => {
  const p = pointers.get(e.pointerId); pointers.delete(e.pointerId); if (pointers.size < 2) pinch = null;
  if (!drag || !G) return; const d = drag; drag = null;
  if (d.pan || d.rot) return;
  const box = Math.abs(d.x - d.x0) > 6 || Math.abs(d.y - d.y0) > 6;
  if (box && !d.touch) { boxSelect(d.x0, d.y0, d.x, d.y, e.shiftKey); return }
  const hit = pickEnt(e.clientX, e.clientY);
  // on touch, a tap on anything that isn't ours gives an order to the selection
  if (d.touch && G.sel.length && G.sel[0].team === "player" && (!hit || hit.team !== "player" || (hit.cat === "building" && G.sel.some((s) => s.type === "worker") && (hit.built < 1 || hit.d.food)))) { rightClick(e.clientX, e.clientY); return }
  clickSelect(hit, e.shiftKey);
});
canvas.addEventListener("wheel", (e) => { e.preventDefault(); if (e.shiftKey) { cam.yaw += (e.deltaY > 0 ? 1 : -1) * 0.12; return } cam.dist = clamp(cam.dist * (e.deltaY > 0 ? 1.1 : 0.9), MIN_DIST, MAX_DIST) }, { passive: false });
canvas.addEventListener("pointerleave", () => { mouse.in = false });
addEventListener("keydown", (e) => {
  if (!G || $("#menu").classList.contains("show")) return;
  keys[e.key.toLowerCase()] = true;
  if (e.key === "Escape") { if (G.place) cancelPlace(); else if (G.buildOpen) act("buildback"); else togglePause() ; return }
  if (G.paused) return;
  if (/^[0-9]$/.test(e.key)) { const n = e.key; if (e.ctrlKey || e.metaKey) { G.groups[n] = G.sel.map((s) => s.id); e.preventDefault() } else if (G.groups[n]) { setSel(G.groups[n].map((id) => byId.get(id)).filter(Boolean)); if (lastKey === n) centerOnSel() } lastKey = n; return }
  if (e.key === ".") { selectIdleWorker(); return }
  if (e.key === "[" || e.key === "]") { cam.yawTo = (cam.yawTo ?? cam.yaw) + (e.key === "[" ? 1 : -1) * Math.PI / 4; return }
  if (e.key === "Home") { cam.yawTo = 0; return }
  if (e.key === " ") { centerOnSel(); e.preventDefault(); return }
  const b = [...$("#cmds").querySelectorAll("button[data-hot]")].find((x) => x.dataset.hot === e.key.toUpperCase() && !x.disabled);
  if (b) { b.click(); return }
  if (G.sel.some((s) => s.type === "worker" && s.team === "player")) { const k = Object.keys(BUILDINGS).find((k) => BUILDINGS[k].cost && BUILDINGS[k].hot === e.key.toUpperCase()); if (k) act("build", k) }
});
let lastKey = null;
addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false });

function setSel(list) { if (G && (list.length !== G.sel.length || list.some((e, i) => e !== G.sel[i]))) G.buildOpen = false;
  setSel0(list) }
function setSel0(list) { G.dsel = null; for (const s of G.sel) if (s.ring) s.ring.visible = false; G.sel = list.filter((e) => e && !e.dead); for (const s of G.sel) { s.ring.visible = true; s.ring.material = s.team === "player" ? RING.player : s.team ? RING.enemy : RING.res } panel() }
function clickSelect(hit, add) {
  if (!hit) { if (!add) setSel([]); return }
  const now = performance.now();
  if (hit.cat === "unit" && hit.team === "player" && lastClick.id === hit.id && now - lastClick.t < 350) { setSel(ents.filter((e) => e.type === hit.type && e.team === "player" && onScreen(e))); return }
  lastClick = { t: now, id: hit.id };
  if (add && hit.team === "player" && G.sel.every((s) => s.team === "player")) { setSel(G.sel.includes(hit) ? G.sel.filter((s) => s !== hit) : [...G.sel, hit]) } else setSel([hit]);
  sfx("select"); if (speaks(G.sel)) say("select", "player", 5);
}
function onScreen(e) { const [x, y, z] = toScreen(e.x, 1, e.z); return z < 1 && x > 0 && y > 0 && x < canvas.clientWidth && y < canvas.clientHeight }
function boxSelect(x0, y0, x1, y1, add) {
  const r = canvas.getBoundingClientRect(); const [ax, bx] = [Math.min(x0, x1) - r.left, Math.max(x0, x1) - r.left], [ay, by] = [Math.min(y0, y1) - r.top, Math.max(y0, y1) - r.top];
  let list = ents.filter((e) => e.team === "player" && e.cat === "unit" && (() => { const [x, y] = toScreen(e.x, 1, e.z); return x >= ax && x <= bx && y >= ay && y <= by })());
  if (list.some((e) => e.type !== "worker")) list = list.filter((e) => e.type !== "worker" || list.every((x) => x.type === "worker"));
  setSel(add ? [...new Set([...G.sel, ...list])] : list); if (list.length) { sfx("select"); if (speaks(G.sel)) say("select", "player", 5) }
}
function rightClick(px, py, shift) {
  if (!G.sel.length || G.sel[0].team !== "player") return;
  const g = groundAt(px, py); if (!g) return;
  const units = G.sel.filter((s) => s.cat === "unit");
  const hit = pickEnt(px, py) || nearRes(units, g.x, g.z);
  if (!units.length) { for (const b of G.sel) if (b.cat === "building" && b.d.trains) b.rally = { x: g.x, z: g.z, target: hit && hit.cat === "res" ? hit.id : null }; marker(g.x, g.z, "#ffd166"); msg("Rally point set."); return }
  command(units, g.x, g.z, hit);
  marker(g.x, g.z, hit && enemyOf(units[0], hit) ? "#ff5050" : "#7dff9a");
}
const markers = [];
function marker(x, z, color) {
  const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false })); m.position.set(x, 0.1, z); m.userData.decor = true; scene.add(m); markers.push({ m, t: 0 });
}
function selectIdleWorker() {
  const idle = ents.filter((e) => e.type === "worker" && e.team === "player" && !e.order);
  if (!idle.length) { msg("No idle workers."); return }
  const w = idle[(G.idleIdx = ((G.idleIdx || 0) + 1) % idle.length)]; setSel([w]); centerOnSel();
}
// the commanders on the field, as medallions down the left side: tap one to select him and look at him
function updateHeroes() {
  const box = $("#heroes"); if (!box) return;
  const hs = ents.filter((e) => e.cat === "unit" && e.team === "player" && e.d.hero && !e.dead);
  const key = hs.map((e) => e.id).join(",");
  if (box._k !== key) {
    box._k = key;
    box.innerHTML = hs.map((e) => `<button data-hero="${e.id}" title="${e.nm || e.d.name}"><img src="${PORTRAIT[e.type] || ""}" alt=""><i></i><em></em></button>`).join("");
    box.querySelectorAll("button").forEach((b) => b.onclick = () => { const e = byId.get(+b.dataset.hero); if (e && !e.dead) { setSel([e]); centerOnSel(); sfx("tap") } });
  }
  for (const b of box.children) { const e = byId.get(+b.dataset.hero); if (!e) continue; b.style.setProperty("--hp", Math.max(0, e.hp / e.d.hp)); b.classList.toggle("on", G.sel.includes(e)); b.classList.toggle("ready", G.time >= (e.powReady || 0)); { const l = String(e.lvl || 1), m = b.querySelector("em"); if (m.textContent !== l) m.textContent = l } b.classList.toggle("hurt", e.hp / e.d.hp < 0.35) }
}
function landscape() {
  if (!isTouch) return;
  const el = document.documentElement, fs = el.requestFullscreen || el.webkitRequestFullscreen;
  try { if (fs && !document.fullscreenElement) Promise.resolve(fs.call(el, { navigationUI: "hide" })).then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock("landscape")).catch(() => {}) } catch (e) {}
}
function centerOnSel() { if (!G.sel.length) return; cam.x = G.sel.reduce((s, e) => s + e.x, 0) / G.sel.length; cam.z = G.sel.reduce((s, e) => s + e.z, 0) / G.sel.length }

// building placement
let ghost = null;
function startPlace(type) {
  const d = BUILDINGS[type]; if (!canPay(d.cost)) { msg(`Not enough: ${costStr(d.cost)}.`, "bad"); sfx("nope"); return }
  cancelPlace(); G.place = type; ghost = makeMesh(d.model, "player", false);
  ghost.traverse((c) => { if (c.isMesh) { c.material = c.material.clone(); c.material.transparent = true; c.material.opacity = 0.55 } });
  ghost.userData.decor = true; scene.add(ghost); msg(`Place the ${d.name.toLowerCase()} (right-click or Esc to cancel).`);
}
function cancelPlace() { if (ghost) scene.remove(ghost); ghost = null; if (G) G.place = null }
function placeOK(type, x, z) {
  if (landRefuses(type, x, z)) return false;
  const h = BUILDINGS[type].size / 2 + 0.5;
  for (let i = cx(x - h); i <= cx(x + h); i++) for (let j = cz(z - h); j <= cz(z + h); j++) if (blocked[j * N + i]) return false;
  if (Math.abs(x) > HALF - h || Math.abs(z) > HALF - h) return false;
  for (const e of ents) if (e.cat === "unit" && e.team !== "player" && Math.hypot(e.x - x, e.z - z) < h + 1) return false;
  return true;
}
function placeBuilding(px, py, keep) {
  const g = groundAt(px, py); if (!g) return; placeAt(G.place, g.x, g.z, keep);
}
function placeAt(type, gx, gz, keep) {
  const d = BUILDINGS[type];
  const x = Math.round(gx / CELL) * CELL, z = Math.round(gz / CELL) * CELL;
  if (!placeOK(type, x, z)) { msg(landRefuses(type, x, z) || "Cannot build there.", "bad"); return null }
  if (!canPay(d.cost)) { msg(`Not enough: ${costStr(d.cost)}.`, "bad"); cancelPlace(); return }
  pay(d.cost);
  for (const e of ents) if (e.cat === "unit" && e.team === "player" && Math.hypot(e.x - x, e.z - z) < d.size / 2 + 0.6) { e.x = x + (d.size / 2 + 1.2) * Math.sign(e.x - x || 1); }
  const b = spawnBuilding(type, "player", x, z, false);
  const workers = G.sel.filter((s) => s.type === "worker");
  for (const w of workers) { w.order = { type: "build", target: b.id }; w.path = null }
  sfx("build");
  if (!(keep && canPay(d.cost))) cancelPlace();
  return b;
}

// ------------------------------------------------------------------ HUD
function panel() {
  const box = $("#selinfo"), cmds = $("#cmds"); let h = "", c = "";
  const sel = G.sel;
  if (!sel.length && G.dsel != null && G.lands[G.dsel]) {
    const [lh, lc] = landPanel(G.lands[G.dsel]);
    if (box._h !== lh) { box._h = lh; box.innerHTML = lh }
    if (cmds._h !== lc) { cmds._h = lc; cmds.innerHTML = lc; cmds.querySelectorAll("button[data-act]").forEach((b) => b.onclick = () => act(b.dataset.act, b.dataset.arg)) }
    return;
  }
  if (!sel.length) { box.innerHTML = `<p class="dim">${isTouch ? "Tap a unit to select it, then tap the ground or an enemy to send it. Drag to look around, pinch to zoom. Select workers to build." : "Drag to select troops. Right-click to move or attack. Select workers to build."}</p>`; box._h = cmds._h = null; cmds.innerHTML = cmdButtons([]); return }
  if (sel.length === 1) {
    const e = sel[0];
    const name = e.nm || e.d.name;
    const team = e.team ? (e.team === "player" ? TEAMS.player.name : foeName(G.m)) : "Resource";
    if (e.d.hero && PORTRAIT[e.type]) h += `<div class="pframe"><img class="portrait" src="${PORTRAIT[e.type]}" alt=""></div>`;
    else if (ICON[e.type]) h += `<div class="pframe"><i class="portrait icon3d i-${e.type}"></i></div>`;
    h += `<div class="sbody">`;
    h += `<h3>${String(name).split(" ").map((w) => `<span class="nw">${w}</span>`).join(" ")}${e.d.hero ? ` <span class="ra" title="raḍiya Allāhu ʿanhu: may God be pleased with him">رضي الله عنه</span>` : ""}</h3><div class="dim">${e.sub ? e.sub + " · " : ""}${team}</div>`;
    if (e.cat === "res") h += `<div>${Math.ceil(e.amount)} ${RES_NAME[e.d.res]} left</div>`;
    else h += hpBar(e) + `<div class="dim atk">${e.cat === "unit" && e.d.atk ? `Attack ${e.d.atk}${e.d.ranged ? " (ranged)" : ""} · armour ${armourOf(e)}` : ""}${e.carry ? ` · carrying ${Math.floor(e.carry)} ${RES_NAME[e.carryRes]}` : ""}</div>`;
    if (POWERS[e.type] && e.team === "player") { const x = G.xp[e.type] || 0, l = e.lvl || 1; h += `<div class="pw"><b>Level ${l}</b>${l < LEVELS.length ? ` · ${x}/${LEVELS[l]}` : " · highest"} · <b>${POWERS[e.type].name}:</b> ${POWERS[e.type].tip}</div>` }
    if (e.d.tip && e.team === "player") h += `<p class="tip">${e.d.tip}</p>`;
    if (e.cat === "building" && e.queue.length) h += `<div class="queue">${e.queue.map((q, i) => `<button data-cancel="${i}" title="Cancel">${(UNITS[q] || research(q)).name}${i === 0 ? ` ${Math.round(e.prog * 100)}%` : ""}</button>`).join("")}</div>`;
    if (e.cat === "building" && e.built < 1) h += `<div class="dim">Under construction: ${Math.round(e.built * 100)}%</div>`;
    h += `</div>`;
  } else {
    const counts = {}; for (const e of sel) counts[e.type] = (counts[e.type] || 0) + 1;
    const main = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
    h += `<div class="pframe">${ICON[main] ? `<i class="portrait icon3d i-${main}"></i>` : ""}<b class="count">${sel.length}</b></div><div class="sbody"><h3>${sel.length} selected</h3><div class="chips">${Object.entries(counts).map(([t, n]) => `<span class="slot" title="${n} × ${(UNITS[t] || BUILDINGS[t]).name}" data-type="${t}">${ICON[t] ? `<i class="i-${t}"></i>` : `<em>${(UNITS[t] || BUILDINGS[t]).name}</em>`}<b>${n}</b></span>`).join("")}</div></div>`;
  }
  // replace the cards only when something in them changed, so a finger on a button is never pulled out from under it
  if (box._h !== h) { box._h = h; box.innerHTML = h }
  box.querySelectorAll(".slot[data-type]").forEach((b) => b.onclick = () => setSel(G.sel.filter((x) => x.type === b.dataset.type)));
  box.querySelectorAll("button[data-cancel]").forEach((b) => b.onclick = () => { const e = sel[0], i = +b.dataset.cancel, it = e.queue[i]; e.queue.splice(i, 1); if (i === 0) e.prog = 0; refund(UNITS[it] ? unitCost(it) : RESEARCH[it].cost); panel() });
  const ch = cmdButtons(sel); if (cmds._h === ch) return;
  cmds._h = ch; cmds.innerHTML = ch;
  cmds.querySelectorAll("button[data-act]").forEach((b) => b.onclick = () => act(b.dataset.act, b.dataset.arg));
}
function hpBar(e) { const max = e.d.hp; const p = clamp(e.hp / max, 0, 1); return `<div class="hp"><i style="width:${p * 100}%"></i><span>${Math.ceil(e.hp)} / ${max}</span></div>` }
function cmdButtons(sel) {
  const out = [];
  const mine = sel.length && sel[0].team === "player";
  const workers = mine && sel.some((s) => s.type === "worker");
  if (workers && G.buildOpen) {
    for (const [k, d] of Object.entries(BUILDINGS)) if (d.cost) out.push(btn("build", k, SHORT[k] || d.name, d.cost, d.hot, `${d.name}. ${d.tip || ""}`, ICON[k]));
    out.push(`<button data-act="buildback" class="back" title="Back (Esc)"><b>‹ Back</b><small class="dim">close</small></button>`);
    return out.join("");
  }
  if (mine) sel.filter((e) => POWERS[e.type]).forEach((e, i) => {
    const P = POWERS[e.type], w = Math.ceil((e.powReady || 0) - G.time);
    out.push(`<button data-act="power" data-arg="${e.id}" ${i ? "" : 'data-hot="E"'} class="power ${w > 0 ? "poor" : ""}" title="${P.tip}"><b>${P.name}</b><small>${w > 0 ? w + " s" : "ready"}</small>${i ? "" : "<kbd>E</kbd>"}</button>`);
  });
  if (workers) out.push(`<button data-act="buildmenu" data-hot="Q" class="ic i-house buildbtn" title="Build (Q): houses, fields, barracks and more"><b>Build</b><small class="dim">buildings</small><kbd>Q</kbd></button>`);
  if (mine && sel.length === 1 && sel[0].cat === "building" && sel[0].built >= 1) {
    const b = sel[0];
    for (const t of (b.d.trains || []).filter(canTrain)) out.push(btn("train", t, SHORT[t] || UNITS[t].name, unitCost(t), UNITS[t].hot, UNITS[t].tip, ICON[t]));
    (b.d.research || []).forEach((r, i) => { if (!G.research[r] && !ents.some((x) => x.queue && x.queue.includes(r))) out.push(btn("research", r, research(r).name, RESEARCH[r].cost, "QWE"[i], research(r).tip)) });
    for (const t of b.d.trades || []) out.push(btn("trade", t, TRADES[t].name, TRADES[t].give, TRADES[t].hot, `Give ${costStr(TRADES[t].give)} for ${costStr(TRADES[t].get)}.`));
  }
  if (mine && sel.some((s) => s.cat === "unit")) out.push(`<button data-act="stop" data-hot="X" title="Stop (X)"><b>Stop</b><small class="dim">halt</small><kbd>X</kbd></button>`);
  { const n = ents.filter((e) => e.type === "worker" && e.team === "player" && !e.order).length;
    out.push(`<button data-act="idle" title="Next idle worker (.)" class="${n ? "" : "poor"}"><b>Idle${n ? ` · ${n}` : ""}</b><small class="dim">${n ? "workers" : "all busy"}</small><kbd>.</kbd></button>`) }
  out.push(`<button data-act="army" title="Select all soldiers (Z)" data-hot="Z"><b>Army</b><small class="dim">all soldiers</small><kbd>Z</kbd></button>`);
  return out.join("");
}
// shorter names for the build buttons; the full name is in the tooltip and the panel
const since = (id) => MISSIONS.findIndex((m) => m.id === id);
const canTrain = (t) => !UNITS[t].since || since(G.m.id) >= since(UNITS[t].since);
// a work of the caliphate goes by a plain name in battles fought before its time
const research = (r) => { const R = RESEARCH[r], at = (id) => MISSIONS.findIndex((m) => m.id === id); return R.from && at(G.m.id) < at(R.from) ? { ...R, ...R.before } : R };
const unitCost = (t) => { const c = UNITS[t].cost; return UNITS[t].siege && G.boons.includes("engineers") ? Object.fromEntries(Object.entries(c).map(([k, v]) => [k, Math.round(v * 0.65)])) : c };
const SHORT = { hamra: "Ḥamrāʾ guard", tender: "Tender", town_center: "Imāra", range: "Range", watchtower: "Tower", storehouse: "Store" };
// a cost as small resource icons; amounts we can't yet pay show in red
function costIcons(c) {
  const parts = Object.entries(c || {}).filter(([, v]) => v > 0);
  return parts.length ? `<small>${parts.map(([k, v]) => `<span class="${G.res[k] < v ? "no" : ""}"><i class="rc ${k}"></i>${v}</span>`).join("")}</small>` : "";
}
function btn(act, arg, name, cost, hot, tip, icon) {
  const ok = canPay(cost);
  return `<button data-act="${act}" data-arg="${arg}" ${hot ? `data-hot="${hot}"` : ""} class="${ok ? "" : "poor"}${icon ? ` ic i-${arg}` : ""}" title="${tip ? tip.replace(/"/g, "&quot;") : ""}"><b>${name}</b>${costIcons(cost)}${hot && hot !== "." ? `<kbd>${hot}</kbd>` : ""}</button>`;
}
function act(a, arg) {
  sfx("tap");
  if (a === "claim") { claimLand(G.lands[+arg]); refreshLands(); panel(); return }
  if (a === "power") { const e = byId.get(+arg); if (e) usePower(e); panel(); return }
  if (a === "buildmenu") { G.buildOpen = true; panel(); return }
  if (a === "buildback") { G.buildOpen = false; panel(); return }
  if (a === "build") { G.buildOpen = false; startPlace(arg); panel() }
  if (a === "train" || a === "research") {
    const b = G.sel[0], cost = a === "train" ? unitCost(arg) : RESEARCH[arg].cost;
    if (!canPay(cost)) { msg(`Not enough: ${costStr(cost)}.`, "bad"); sfx("nope"); return }
    if (a === "train" && popUsed("player") + UNITS[arg].pop > popCap("player")) { msg("Build more houses: the population is full.", "bad"); return }
    if (b.queue.length >= 8) return;
    pay(cost); b.queue.push(arg); sfx("coins");
  }
  if (a === "trade") {
    const T = TRADES[arg]; if (!canPay(T.give)) { msg(`Not enough: ${costStr(T.give)}.`, "bad"); sfx("nope"); return }
    pay(T.give); refund(T.get); sfx("coins"); msg(`Traded ${costStr(T.give)} for ${costStr(T.get)}.`);
  }
  if (a === "stop") for (const u of G.sel) if (u.cat === "unit") u.order = null;
  if (a === "idle") selectIdleWorker();
  if (a === "army") setSel(ents.filter((e) => e.team === "player" && e.cat === "unit" && e.type !== "worker"));
  panel();
}
const msgBox = $("#msgs");
function msg(text, kind = "", go = null) {
  const d = document.createElement("div"); d.className = "msg " + kind + (go ? " go" : ""); d.textContent = text; msgBox.prepend(d);
  if (go) d.onclick = go;
  setTimeout(() => d.classList.add("fade"), 4000); setTimeout(() => d.remove(), 5000);
  while (msgBox.children.length > 5) msgBox.lastChild.remove();
}
const floats = [];
function floatText(t, e) { floats.push({ t, x: e.x, z: e.z, age: 0 }) }

function drawOverlay() {
  const w = overlay.width, h = overlay.height, k = devicePixelRatio; oc.setTransform(k, 0, 0, k, 0, 0); oc.clearRect(0, 0, w, h);
  // health bars for damaged or selected things
  for (const e of ents) {
    if (e.cat === "res" || !(e.ring.visible || e.hp < e.d.hp) || !fowSees(e) || (e.cat === "unit" && e.team !== "player" && !e.mesh.visible)) continue;
    const top = e.cat === "unit" ? (e.d.kind === "ele" ? 4.6 : e.d.kind === "cav" ? 3.2 : e.d.hero ? 5.6 : 2.3) : 5.5;
    const [x, y, z] = toScreen(e.x, top, e.z); if (z > 1) continue;
    const bw = e.cat === "building" ? 46 : 22, p = clamp(e.hp / e.d.hp, 0, 1);
    oc.fillStyle = "rgba(0,0,0,.6)"; oc.fillRect(x - bw / 2 - 1, y - 1, bw + 2, 5);
    oc.fillStyle = e.team === "player" ? (p > 0.5 ? "#5fd37a" : p > 0.25 ? "#f2c14e" : "#e5534b") : TEAMS[e.team].css; oc.fillRect(x - bw / 2, y, bw * p, 3);
    if (e.cat === "building" && e.built < 1) { oc.fillStyle = "#ffd166"; oc.fillRect(x - bw / 2, y + 5, bw * e.built, 2) }
    if (e.cat === "building" && e.queue && e.queue.length && e.team === "player") { oc.fillStyle = "#8fd0ff"; oc.fillRect(x - bw / 2, y + 5, bw * e.prog, 2) }
  }
  // the names of places, written on the field
  oc.textAlign = "center";
  if (G.labels && G.labels.length) {
    oc.font = "italic 600 14px Amiri, Georgia, serif"; oc.globalAlpha = clamp((cam.dist - 18) / 26, 0.25, 0.95); oc.lineWidth = 3; oc.lineJoin = "round";
    for (const [t, x, z] of G.labels) { const [sx, sy, sz] = toScreen(x, groundH(x, z) + 2, z); if (sz > 1 || sx < -120 || sy < -20 || sx > w / k + 120 || sy > h / k + 20) continue;
      oc.strokeStyle = "rgba(48,30,12,.8)"; oc.strokeText(t, sx, sy); oc.fillStyle = "#fff4d6"; oc.fillText(t, sx, sy) }
    oc.globalAlpha = 1;
  }
  // banner labels
  oc.font = "600 12px Amiri, Georgia, serif"; oc.textAlign = "center";
  // commander name plates: a dark plaque with a gold rule, nudged up so plates never overlap
  const plates = [];
  for (const e of ents) if (e.d && e.d.hero && e.label && e.hp > 0 && fowSees(e)) { const [x, y, z] = toScreen(e.x, 6.2, e.z); if (z < 1) plates.push({ x, y: y - 10, w: oc.measureText(e.label).width + 14, t: e.label }) }
  plates.sort((a, b) => b.y - a.y);
  for (let i = 0; i < plates.length; i++) for (let j = 0; j < i; j++) { const a = plates[i], b = plates[j]; if (Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) < 19) a.y = b.y - 19 }
  for (const p of plates) {
    oc.fillStyle = "rgba(28,20,12,.78)"; oc.beginPath(); oc.roundRect(p.x - p.w / 2, p.y - 9, p.w, 17, 4); oc.fill();
    oc.strokeStyle = "rgba(226,180,64,.85)"; oc.lineWidth = 1; oc.stroke();
    oc.fillStyle = "#fff1cc"; oc.textBaseline = "middle"; oc.fillText(p.t, p.x, p.y); oc.textBaseline = "alphabetic";
  }
  for (let i = floats.length - 1; i >= 0; i--) { const f = floats[i]; f.age += 1 / 60; if (f.age > 1.2) { floats.splice(i, 1); continue } const [x, y] = toScreen(f.x, 2.5 + f.age * 2, f.z); oc.globalAlpha = 1 - f.age / 1.2; oc.fillStyle = "#fff1b0"; oc.fillText(f.t, x, y); oc.globalAlpha = 1 }
  if (drag && !drag.pan && !drag.touch) { const r = canvas.getBoundingClientRect(); oc.strokeStyle = "#ffe9a0"; oc.lineWidth = 1.5; oc.fillStyle = "rgba(255,233,160,.12)"; const x = Math.min(drag.x0, drag.x) - r.left, y = Math.min(drag.y0, drag.y) - r.top, ww = Math.abs(drag.x - drag.x0), hh = Math.abs(drag.y - drag.y0); oc.fillRect(x, y, ww, hh); oc.strokeRect(x, y, ww, hh) }
}

const mini = $("#minimap"), mc = mini.getContext("2d"), miniBase = document.createElement("canvas");
// the land under the minimap, drawn once per battle: sand and green, water, rock and walls
function drawMinimapBase() {
  miniBase.width = miniBase.height = N; const g = miniBase.getContext("2d"), img = g.createImageData(N, N), tmp = new THREE.Color();
  const c1 = new THREE.Color(LANDP.c2), cg = new THREE.Color(LANDP.grn), cr = new THREE.Color(LANDP.rock), cw = new THREE.Color("#3f9fc0");
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = wx(i), z = wx(j), k = j * N + i, wet = MAPD.cuts.some((c) => (c.kind === "river" || c.kind === "gorge") && inBB(c, x, z) && nearLine(c.L, x, z).d < (c.kind === "gorge" ? c.water / 2 + 1 : c.w / 2));
    tmp.copy(c1).lerp(cg, greenAt(x, z) * 0.8);
    if (terrainBlk[k]) tmp.lerp(cr, 0.75); if (wet) tmp.copy(cw); if (TFX[k] === 2) tmp.lerp(new THREE.Color("#6a6060"), 0.5); if (TFX[k] === 3) tmp.lerp(new THREE.Color("#fff0c8"), 0.35); if (TFX[k] === 4) tmp.lerp(new THREE.Color("#4e6a50"), 0.6);
    img.data.set([tmp.r * 255, tmp.g * 255, tmp.b * 255, 255], k * 4);
  }
  g.putImageData(img, 0, 0);
}
function ping(x, z, color = "#ff5040") { if (G) G.pings.push({ x, z, color, t: 0 }) }
function drawMinimap() {
  const s = mini.width / MAP; mc.imageSmoothingEnabled = true; mc.drawImage(miniBase, 0, 0, mini.width, mini.height);
  for (const e of ents) {
    if (!fowSees(e)) continue;
    const x = (e.x + HALF) * s, y = (e.z + HALF) * s;
    if (e.cat === "res") { mc.fillStyle = e.d.res === "g" ? "#f0c040" : e.d.res === "f" ? "#4f8a3c" : "#36652a"; mc.fillRect(x - 1, y - 1, 2, 2); continue }
    mc.fillStyle = e.team === "player" ? "#2e8b4a" : TEAMS[e.team].css;
    if (e.d.wall) mc.fillStyle = e.d.gate ? "#3a2410" : "#6a5a48";
    const z = e.cat === "building" ? e.d.size * s : e.d.hero ? 4 : 2.5; mc.fillRect(x - z / 2, y - z / 2, z, z);
  }
  if (FOW.enabled && FOW.g === G) {
    const R = FOW.R, fc = drawMinimap.fc || (drawMinimap.fc = document.createElement("canvas")); fc.width = fc.height = R;
    const fx = fc.getContext("2d"), img = fx.createImageData(R, R), d = img.data;
    for (let i = 0; i < R * R; i++) { const v = FOW.data[i]; d[i * 4] = 14; d[i * 4 + 1] = 12; d[i * 4 + 2] = 22; d[i * 4 + 3] = v >= 128 ? Math.round((255 - v) * 0.6) : Math.round(255 - v * 0.6) }
    fx.putImageData(img, 0, 0); mc.drawImage(fc, 0, 0, mini.width, mini.height);
  }
  // alerts: rings that widen and fade
  for (const p of G.pings) { const k = (G.time - (p.t0 ?? (p.t0 = G.time))) / 4; if (k > 1) continue; const x = (p.x + HALF) * s, y = (p.z + HALF) * s;
    for (const o of [0, 0.35]) { const kk = (k * 3 + o) % 1; mc.strokeStyle = p.color; mc.globalAlpha = (1 - kk) * (1 - k * 0.6); mc.lineWidth = 2; mc.beginPath(); mc.arc(x, y, 4 + kk * 16, 0, 6.283); mc.stroke() } }
  mc.globalAlpha = 1; G.pings = G.pings.filter((p) => G.time - (p.t0 ?? G.time) < 4);
  // the view on the minimap
  const corners = [[0, 0], [canvas.clientWidth, 0], [canvas.clientWidth, canvas.clientHeight], [0, canvas.clientHeight]].map(([px, py]) => { const r = canvas.getBoundingClientRect(); return groundAt(px + r.left, py + r.top) });
  if (corners.every(Boolean)) { mc.strokeStyle = "#fff"; mc.lineWidth = 1; mc.beginPath(); corners.forEach((c, i) => { const x = (c.x + HALF) * s, y = (c.z + HALF) * s; i ? mc.lineTo(x, y) : mc.moveTo(x, y) }); mc.closePath(); mc.stroke() }
}
mini.addEventListener("pointerdown", (e) => {
  const r = mini.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * MAP - HALF, z = (e.clientY - r.top) / r.height * MAP - HALF;
  if (e.button === 2 && G.sel.length) { command(G.sel.filter((s) => s.cat === "unit" && s.team === "player"), x, z, null); return }
  cam.x = x; cam.z = z; clampCam();
});
mini.addEventListener("contextmenu", (e) => e.preventDefault());

function heatChip() {
  if (!G.lands.length) return ""; const t = heatT(); if (t < -HEAT.warn || t >= HEAT.len) return "";
  const n = Math.ceil(t < 0 ? -t : HEAT.len - t); return `<span class="heat ${t < 0 ? "" : "on"}">☀ ${t < 0 ? "in " : ""}0:${String(Math.min(59, n)).padStart(2, "0")}</span>`;
}
function updateTopBar() {
  $("#food").textContent = Math.floor(G.res.f); $("#wood").textContent = Math.floor(G.res.w); $("#gold").textContent = Math.floor(G.res.g);
  $("#pop").textContent = `${popUsed("player")} / ${popCap("player")}`;
  const t = Math.floor(G.time); $("#clock b").textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
  const nw = Math.max(0, Math.ceil(G.ai.nextWave - G.time)); const wv = $("#wave"), ws = enemyHQ() ? `<em>Next attack</em><b>⚔ ${Math.floor(nw / 60)}:${String(nw % 60).padStart(2, "0")}</b>` + heatChip() : ""; if (wv.innerHTML !== ws) wv.innerHTML = ws; wv.classList.toggle("soon", nw <= 20);
}

// ------------------------------------------------------------------ sound and music
const Sound = {
  ctx: null, buf: null, sprite: null, music: {}, track: null, name: null, master: null, mGain: null,
  on: store.get("rashidun3d.sound") !== "off", musicOn: store.get("rashidun3d.music") !== "off",
  async init() {
    if (this.ctx) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain(); this.master.gain.value = this.on ? 1 : 0; this.master.connect(this.ctx.destination);
      this.mGain = this.ctx.createGain(); this.mGain.gain.value = this.musicOn ? 0.7 : 0; this.mGain.connect(this.master);
      const get = (u) => fetch(u).then((r) => r.arrayBuffer()).then((a) => this.ctx.decodeAudioData(a));
      this.sprite = (await fetch("assets/sfx.json").then((r) => r.json())).sprite; this.buf = await get("assets/sfx.mp3");
      try { this.sprite2 = (await fetch("assets/sfx2.json?v=20261227a").then((r) => r.json())).sprite; this.buf2 = await get("assets/sfx2.mp3?v=20261227a");
        // some browsers leave a little silence at the start of an mp3 and some cut it: the first sound shows where the marks really begin
        const x = this.buf2.getChannelData(0); let i = 0; while (i < 4410 && Math.abs(x[i]) < 0.02) i++; this.off2 = i < 4410 ? Math.max(0, i / this.buf2.sampleRate - 0.001) : 0 } catch (e) { console.warn("sfx2 unavailable", e) }
      try { this.sprite3 = (await fetch("assets/sfx3.json").then((r) => r.json())).sprite; this.buf3 = await get("assets/sfx3.mp3"); this.spriteV = (await fetch("assets/voices.json").then((r) => r.json())).sprite; this.bufV = await get("assets/voices.mp3") } catch (e) { console.warn("voices unavailable", e) }
      const wind = await get("assets/wind.mp3"); const ws = this.ctx.createBufferSource(), wg = this.ctx.createGain(); ws.buffer = wind; ws.loop = true; wg.gain.value = 0.25; ws.connect(wg); wg.connect(this.master); ws.start();
      this.music.campaign = { buf: await get("assets/music_campaign.mp3"), len: 22.86 }; this.music.battle = { buf: await get("assets/music_battle.mp3"), len: 14.55 };
      this.playMusic(this.want || "campaign");
    } catch (e) { console.warn("sound unavailable", e) }
  },
  playMusic(n) {
    this.want = n; if (!this.ctx || !this.music[n] || this.name === n) return;
    const now = this.ctx.currentTime; if (this.track) { this.track.g.gain.setTargetAtTime(0, now, 0.6); this.track.s.stop(now + 3) }
    const m = this.music[n], s = this.ctx.createBufferSource(), g = this.ctx.createGain();
    s.buffer = m.buf; s.loop = true; s.loopStart = 0.026; s.loopEnd = Math.min(m.buf.duration, 0.026 + m.len);
    g.gain.value = 0; g.gain.setTargetAtTime(1, now, 0.8); s.connect(g); g.connect(this.mGain); s.start(now, 0.026); this.track = { s, g }; this.name = n;
  },
  play(n, vol = 1, rate = 1) {
    if (this.buf3 && this.sprite3[n]) return this.clip(this.buf3, this.sprite3[n], vol, rate);
    // the second bank (battle, work and notices) first, then the first
    const two = this.buf2 && this.sprite2 && this.sprite2[n]; if (!two && (!this.buf || !this.sprite[n])) return;
    const [a, l] = two ? this.sprite2[n] : this.sprite[n], off = two ? this.off2 || 0 : 0;
    const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); g.gain.value = vol; s.buffer = two ? this.buf2 : this.buf; s.playbackRate.value = rate; s.connect(g); g.connect(this.master); s.start(0, a / 1000 + off, l / 1000);
  },
  clip(buf, [a, l], vol, rate) { const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); g.gain.value = vol; s.buffer = buf; s.playbackRate.value = rate; s.connect(g); g.connect(this.master); s.start(0, a / 1000, l / 1000) },
  voice(n, vol = 0.8) { if (this.bufV && this.spriteV[n]) this.clip(this.bufV, this.spriteV[n], vol, 0.94 + Math.random() * 0.12) },
  // running water that swells as the camera nears a river
  water(level) {
    if (!this.buf2 || !this.sprite2 || !this.sprite2.river) return;
    if (!this.riv) { const [a, l] = this.sprite2.river, s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = this.buf2; s.loop = true; s.loopStart = a / 1000 + (this.off2 || 0); s.loopEnd = (a + l) / 1000 + (this.off2 || 0); g.gain.value = 0; s.connect(g); g.connect(this.master); s.start(0, s.loopStart); this.riv = g }
    this.riv.gain.setTargetAtTime(level, this.ctx.currentTime, 0.5);
  },
};
let sfxBudget = 0;
function sfx(n) { if (sfxBudget > 6) return; sfxBudget++; Sound.play(n) }
function sfxNear(n, e, vol = 1) { const d = Math.hypot(e.x - cam.x, e.z - cam.z); if (d < cam.dist) { if (sfxBudget > 6) return; sfxBudget++; Sound.play(n, 0.5 * vol * (1 - d / cam.dist), 0.94 + RNG() * 0.12) } }
const pick = (...a) => a[RNG() * a.length | 0];
const VOICES = {
  player: { select: ["labbayk", "naam", "hadir"], order: ["samaan", "hadir", "baraka"], attack: ["amam", "ihmilu", "akbar"], power: ["akbar"], hold: ["uthbutu"] },   // Arabic
  ridda: { wave: ["r_hanifa", "r_alayhim"], fight: ["r_alayhim", "r_diyar"], home: ["r_hadiqa", "r_diyar"] },   // Arabic
  asad: { wave: ["r_alayhim"], fight: ["r_alayhim", "r_diyar"], home: ["r_diyar"] },   // the same, without the words that belong to al-Yamāma
  rome: { wave: ["g_empros", "g_autous"], fight: ["g_polemioi", "g_autous"], home: ["g_stite", "g_polemioi"] },   // Greek, the language of the Eastern Romans
  persia: { wave: ["p_pish", "p_betazid"], fight: ["p_betazid", "p_doshman"], home: ["p_paydar", "p_doshman"] },   // Persian
};
// is there anyone in this body besides the named commanders? They themselves are never given a voice
const speaks = (list) => list.some((u) => u.cat === "unit" && u.team === "player" && !u.d.hero);
let voiceT = 0;
// a soldier's word, in the language of his side; never more than one every few seconds, and the named Companions never speak
function say(kind, side = "player", gap = 4) {
  const vs = VOICES[side !== "player" && G && G.m.vox || side], list = vs && vs[kind], t = performance.now(); if (!list || t < voiceT || !Sound.ctx || !Sound.on) return;
  voiceT = t + gap * 1000; G.said = side + ":" + kind; Sound.voice(list[Math.random() * list.length | 0]);
}
// soldiers' and workers' sounds are throttled per sound, so a big fight is a texture, not a wall
const lastS = {};
function sfxThrottled(n, e, gap, vol) { const t = performance.now(); if (t - (lastS[n] || 0) < gap * 1000) return; lastS[n] = t; sfxNear(n, e, vol) }

// ------------------------------------------------------------------ loop
function simulate(dt) {
  for (const e of [...ents]) { if (e.dead) continue; if (e.cat === "unit") { updateUnit(e, dt); e.wasMoving = e.moving } else if (e.cat === "building") updateBuilding(e, dt) }
  separate(); updateProjectiles(dt); updateAI(dt); updateEvents(); updateLands(dt); updateHeat(dt);
  for (const e of ents) animate(e, dt);
}
let last = performance.now(), riverT = 0, speed = store.get("rashidun3d.speed") === "2" ? 2 : 1;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now; sfxBudget = Math.max(0, sfxBudget - dt * 8);
  heatLight(dt);
  for (const m of waterMats) if (m.normalMap) m.normalMap.offset.y -= dt * 0.012;
  cloudU.value += dt;
  if (G && MAPD && (riverT -= dt) <= 0) { riverT = 0.3; let d = 1e9; for (const c of MAPD.cuts) if (c.kind === "river" || c.kind === "gorge") d = Math.min(d, nearLine(c.L, cam.x, cam.z).d - c.w / 2); Sound.water(d < 60 ? 0.55 * (1 - Math.max(0, d) / 60) * (1 - clamp((cam.dist - 40) / 120, 0, 0.7)) : 0) }
  if (!G) { cam.yaw += dt * 0.025; placeCamera(); renderer.render(scene, camera); return }
  if (!G.paused) {
    const sp = cam.dist * 0.9 * dt, c = Math.cos(cam.yaw), s = Math.sin(cam.yaw);
    let mx = 0, mz = 0;
    if (keys.arrowleft) mx -= 1; if (keys.arrowright) mx += 1; if (keys.arrowup) mz -= 1; if (keys.arrowdown) mz += 1;
    if (mouse.in && !isTouch && !drag) { const r = canvas.getBoundingClientRect(); if (mouse.x < r.left + 8) mx -= 1; if (mouse.x > r.right - 8) mx += 1; if (mouse.y < r.top + 8) mz -= 1; if (mouse.y > r.bottom - 8) mz += 1 }
    cam.x += (mx * c + mz * s) * sp; cam.z += (-mx * s + mz * c) * sp; clampCam();
    for (let k = 0; k < speed; k++) { G.time += dt; simulate(dt) }
    updateFog(dt);
    if ((G.saveT = (G.saveT ?? 15) - dt) <= 0) { G.saveT = 15; saveBattle() }
    for (let i = dying.length - 1; i >= 0; i--) if (dying[i](dt)) dying.splice(i, 1);
    for (let i = markers.length - 1; i >= 0; i--) { const m = markers[i]; m.t += dt; m.m.scale.setScalar(0.4 + m.t * 2); m.m.material.opacity = 1 - m.t / 0.6; if (m.t > 0.6) { scene.remove(m.m); markers.splice(i, 1) } }
    if (ghost) { const g = groundAt(mouse.x, mouse.y); if (g) { const x = Math.round(g.x / CELL) * CELL, z = Math.round(g.z / CELL) * CELL; ghost.position.set(x, 0, z); const ok = placeOK(G.place, x, z); ghost.traverse((c) => { if (c.isMesh) c.material.color.set(ok ? "#9cf0a8" : "#ff7070") }) } }
    G.combatT -= dt; Sound.playMusic(G.combatT > 0 ? "battle" : "campaign");
    if ((G.panelT = (G.panelT || 0) - dt) <= 0) { G.panelT = 0.25; updateTopBar(); updateHeroes(); refreshLands(); if (G.sel.length || G.dsel != null) panel(); else if (!$("#cmds").innerHTML) panel() }
  }
  if (cam.yawTo !== undefined) { const d = cam.yawTo - cam.yaw; cam.yaw += d * Math.min(1, dt * 7); if (Math.abs(d) < 0.002) { cam.yaw = cam.yawTo; cam.yawTo = undefined } }
  if (!G || !G.paused) updatePuffs(dt);
  placeCamera();
  FOW.on.value = FOW.enabled && G && FOW.g === G ? 1 : 0;
  renderer.render(scene, camera);
  drawOverlay(); placeLands();
  if ((G.miniT = (G.miniT || 0) - dt) <= 0) { G.miniT = 0.2; drawMinimap() }
}

// ------------------------------------------------------------------ menus
function showMenu(html, full = false) { const b = $("#menu-body"); b.innerHTML = html; b.scrollTop = 0; $("#menu").classList.toggle("full", full); $("#menu").classList.add("show") }
const srcLine = (x) => `Sources: ${x.src.join("; ")}.${x.sayf ? " " + SAYF : ""}`;
function hideMenu() { $("#menu").classList.remove("show") }
const savedAs = (s) => `${MISSIONS.find((m) => m.id === s.m).title} · ${Math.floor(s.time / 60)}:${String(Math.floor(s.time % 60)).padStart(2, "0")}`;
function mainMenu() {
  const done = JSON.parse(store.get("rashidun3d.done") || "{}"), sv = readSave();
  showMenu(`<div class="kicker">A real-time strategy game · 11–21 AH</div><h1>Banners of the Rightly Guided</h1><div class="ar">رايات الراشدين</div>
    <p class="lead">Gather dates, wood and gold, raise a camp, and lead the armies of the caliphate in ten battles, from the wells of Najd to the Nile and the mountains of Persia.</p>
    <div class="row big">${sv ? `<button class="primary" id="cont">Continue ${savedAs(sv)}</button>` : ""}<button class="${sv ? "" : "primary"}" id="camp">Campaign map</button><span class="dim">${MISSIONS.filter((m) => done[m.id]).length} of ${MISSIONS.length} lands claimed</span></div>
    <p class="note">Out of respect, the Prophet Muḥammad ﷺ and the other prophets are never shown. In this game each commander carries a black banner, the <b>rāya</b>, as Khālid did in Syria (al-Balādhurī); troops near it fight harder.</p>
    <div class="row diff"><span class="dim">Difficulty</span>${Object.entries(DIFF).map(([k, d]) => `<button data-diff="${k}" class="small ${diff() === d ? "on" : ""}" title="${d.tip}">${d.name}</button>`).join("")}<span class="sp"></span><button id="fsmenu" class="small" title="Full screen">⛶ Full screen</button><button id="newcamp" class="small">Start the campaign anew</button></div>
    <details><summary>Controls</summary><ul>
      <li>Left-click or drag: select. Double-click: all of that type on screen.</li>
      <li>Right-click: move, attack, gather or build. On a building: set its rally point.</li>
      <li>Arrow keys or screen edges: move the camera. Wheel: zoom. <b>[</b> and <b>]</b>, Shift+wheel, Alt+drag or middle-drag: rotate. Home: face north. Minimap: jump.</li>
      <li>With workers selected, the letter on each button builds it: houses H, fields F, barracks B, range A, stable S, mosque M, watchtower V, storehouse D, market K, forge G.</li>
      <li>Walled towns and gardens: soldiers ordered at something behind a wall go for the nearest gate. Arrows do little to walls; towers shoot back. Fords and caltrops slow an army; caltrops also wound.</li>
      <li>Ctrl+number: make a group. Number: select it. Space: centre on selection. Period: next idle worker. Esc: pause.</li>
      <li>On a touch screen: tap to select, tap the ground or an enemy to order, drag with one finger to pan, pinch to zoom, twist two fingers to rotate. The ⟲ ⟳ ＋ － buttons do the same.</li></ul></details>`);
  if (sv) $("#cont").onclick = () => {
    Sound.init(); landscape();
    try { loadBattle(sv) } catch (e) { console.error(e); clearSave(); G = null; location.reload(); return }
    hideMenu(); $("#hud").classList.add("show"); setSel([]); msg("Your battle goes on from where it was saved.", "good");
  };
  const fm = $("#fsmenu"); if (fm) { fm.onclick = () => toggleFullscreen(() => { fm.textContent = "Not allowed here: open in Chrome"; fm.disabled = true }); fsRefresh() }
  $("#menu-body").querySelectorAll("button[data-diff]").forEach((b) => b.onclick = () => { store.set("rashidun3d.difficulty", b.dataset.diff); sfx("select"); mainMenu() });
  $("#newcamp").onclick = () => { if (!confirm("Start the campaign anew? Claimed lands, veterans and council choices will be cleared.")) return; store.set("rashidun3d.done", "{}"); store.set(CAMP_KEY, "{}"); clearSave(); if (G) G.over = true; mainMenu() };
  $("#camp").onclick = () => { Sound.init(); sfx("select"); campaignScreen() };
}
// ------------------------------------------------------------------ the campaign map
// a relief map of the Near East (assets/campaign.webp, painted by src/campaign_map.js). Everything here is placed by longitude and latitude.
// "from" lists the points of the march; "pin" moves a crowded pin a little off its true place; "tab" is the side its name stands on.
const MX = (lon) => (lon - 29) / 21.5, MY = (lat) => (37 - lat) / 14.5, MASPECT = 1.63;
const MADINA = [39.6, 24.47];
const LANDS = {
  buzakha: { name: "Buzākha", ar: "بزاخة", region: "Najd", at: [41.5, 27.1], needs: [], from: [MADINA, [40.2, 25.7]], poly: [[39.2, 29], [43, 29.2], [43.6, 26.9], [41.8, 25.4], [39.6, 26.2]], ground: "Red dunes under granite peaks. Soft sand slows men and horses, but not camels." },
  yamama: { name: "al-Yamāma", ar: "اليمامة", region: "Najd", at: [46.5, 24.9], needs: ["buzakha"], from: [[41.5, 27.1], [44.2, 26.4]], poly: [[43.9, 27.1], [47.4, 27], [48.9, 25], [47.8, 23], [44.3, 23.1], [42.6, 25.2]], ground: "A walled garden among palms and dry wadis." },
  walaja: { name: "al-Walaja", ar: "الولجة", region: "al-ʿIrāq", at: [45.9, 31.45], needs: ["yamama"], from: [[46.5, 24.9], [47.2, 27.6], [46.8, 30.1]], poly: [[45.1, 32.3], [46.3, 32.5], [47.6, 31.5], [47.2, 30.5], [45.6, 30.9]], ground: "Marsh and reeds between two channels, crossed only at the fords. Mud slows everyone." },
  ajnadayn: { name: "Ajnādayn", ar: "أجنادين", region: "Filasṭīn", at: [34.9, 31.6], pin: [34.55, 30.95], needs: ["yamama"], from: [MADINA, [37.8, 27.2], [36.2, 29.4], [35.5, 30.6]], poly: [[34.3, 31.2], [34.9, 32.5], [35.45, 32.3], [35.45, 30.7], [34.8, 29.6]], ground: "Green hills of olive and oak, split by a wide wadi.", tab: "l" },
  damascus: { name: "Dimashq", ar: "دمشق", region: "al-Shām", at: [36.3, 33.55], pin: [36.45, 34.0], needs: ["ajnadayn"], from: [[34.9, 31.6], [35.7, 32.2]], poly: [[35.3, 33.3], [35.9, 34.7], [37.4, 34.9], [38.5, 33.9], [37.4, 32.9], [36.1, 33.05]], ground: "Orchards and canals round a walled city of stone.", tab: "r" },
  yarmuk: { name: "al-Yarmūk", ar: "اليرموك", region: "al-Shām", at: [35.9, 32.75], pin: [36.3, 32.65], needs: ["damascus"], from: [[36.3, 33.55]], poly: [[35.5, 32.5], [35.7, 33], [37.2, 32.7], [37.6, 32], [36.6, 31.4], [35.7, 31.7]], ground: "A plateau of black basalt, closed in by deep gorges.", tab: "r" },
  qadisiyya: { name: "al-Qādisiyya", ar: "القادسية", region: "al-ʿIrāq", at: [44.3, 31.7], pin: [43.9, 31.7], needs: ["walaja"], from: [MADINA, [42.3, 27.6], [43.2, 29.6]], poly: [[42.4, 32.4], [43.7, 33.1], [44.7, 32.4], [45, 31.3], [44.1, 30.6], [42.7, 31]], ground: "Bare flats between a canal and the desert, with elephants on the far side.", tab: "l" },
  jalula: { name: "Jalūlāʾ", ar: "جلولاء", region: "Diyālā", at: [45.15, 34.3], needs: ["qadisiyya"], from: [[44.3, 31.7], [44.58, 33.1]], poly: [[43.3, 34.9], [45, 35.4], [46, 34.4], [45.4, 33.5], [43.9, 33.6]], ground: "Dry steppe under the Ḥamrīn hills. A trench and iron caltrops bar the way.", tab: "l" },
  babylon: { name: "Bābilyūn", ar: "بابليون", region: "Miṣr", at: [31.23, 30.0], pin: [31.5, 30.35], needs: ["yarmuk"], from: [[35.9, 32.75], [34.7, 31.5], [33.7, 31.05], [32.4, 30.8]], poly: [[29.6, 31.1], [31.2, 31.5], [32.3, 31], [32.2, 29.6], [31.3, 28.4], [30.3, 29.1]], ground: "Black fields beside the Nile, then desert. A fortress with round towers behind a ditch.", tab: "r" },
  nahawand: { name: "Nahāwand", ar: "نهاوند", region: "al-Jibāl", at: [48.37, 34.2], needs: ["jalula"], from: [[45.15, 34.3], [46, 34.55], [47.1, 34.3]], poly: [[46.6, 35.6], [49.3, 35.7], [50.2, 33.6], [48.5, 32.9], [46.6, 34]], ground: "High valleys under snow. The shortest heat of all the lands." },
};
const STOP_AT = { madina: { at: MADINA, tab: "d" }, madain: { at: [44.58, 33.1], pin: [45.0, 32.95], tab: "r" }, quds: { at: [35.23, 31.78], pin: [35.75, 31.55], tab: "r" } };
// a land is open once the battle before it is won. Campaigns begun before the map grew keep the lands they had already opened.
const OLD_NEEDS = { yamama: [], damascus: ["yamama"], yarmuk: ["damascus"], qadisiyya: ["yamama"], nahawand: ["qadisiyya"] };
const isOpen = (id, done) => location.hash.includes("debug") || !!done[id] || LANDS[id].needs.every((n) => done[n]) || (!!done.yamama && !done.buzakha && !!OLD_NEEDS[id] && OLD_NEEDS[id].every((n) => done[n]));
const heroesOf = (m) => [...m.banners, ...(m.events || []).filter((e) => e.banner).map((e) => e.banner)];
let mapPick = null;
function campaignScreen(pick) {
  const done = JSON.parse(store.get("rashidun3d.done") || "{}"), st = (id) => done[id] ? "won" : isOpen(id, done) ? "open" : "locked", won = MISSIONS.filter((m) => done[m.id]).length;
  const next = MISSIONS.findIndex((m) => st(m.id) === "open" && !done[m.id]);
  const P = ([x, y]) => [MX(x) * 1630, MY(y) * 1000], pt = (p) => P(p).map((v) => v.toFixed(0)).join(" ");
  // rounded shapes through a list of points
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const blob = (L) => { const n = L.length; let d = "M" + pt(mid(L[n - 1], L[0])); for (let i = 0; i < n; i++) d += ` Q ${pt(L[i])} ${pt(mid(L[i], L[(i + 1) % n]))}`; return d + "Z" };
  const road = (L) => { let d = "M" + pt(L[0]); for (let i = 1; i < L.length - 1; i++) d += ` Q ${pt(L[i])} ${pt(i === L.length - 2 ? L[i + 1] : mid(L[i], L[i + 1]))}`; return L.length === 2 ? d + " L" + pt(L[1]) : d };
  const svg = `<svg viewBox="0 0 1630 1000" preserveAspectRatio="none" aria-hidden="true">
    ${Object.entries(LANDS).map(([id, L]) => `<path class="land ${st(id)}" data-land="${id}" d="${blob(L.poly)}"/>`).join("")}
    ${Object.entries(LANDS).map(([id, L]) => { const d = road([...L.from, L.at]); return `<path class="road-b" d="${d}"/><path class="road ${st(id)}" d="${d}"/>` }).join("")}
    ${Object.values({ ...LANDS, ...STOP_AT }).filter((L) => L.pin).map((L) => `<path class="tie" d="M${pt(L.at)} L${pt(L.pin)}"/>`).join("")}
    ${[["al-Ḥijāz", 38.3, 26.1], ["Najd", 44.3, 25.3], ["al-Shām", 38.6, 34.6], ["al-ʿIrāq", 43.1, 32.9], ["Miṣr", 30.6, 27.4], ["Fāris", 49.3, 32.1]].map(([t, x, y]) => `<text class="reg" x="${P([x, y])[0]}" y="${P([x, y])[1]}">${t}</text>`).join("")}
    ${[["Baḥr al-Rūm", 31.7, 33.4], ["Baḥr al-Qulzum", 36.6, 23.5], ["Baḥr Fāris", 49.9, 28.3]].map(([t, x, y]) => `<text class="sea-l" x="${P([x, y])[0]}" y="${P([x, y])[1]}">${t}</text>`).join("")}</svg>`;
  const pos = (L) => { const [x, y] = L.pin || L.at; return `left:${(MX(x) * 100).toFixed(2)}%;top:${(MY(y) * 100).toFixed(2)}%` };
  const pins = MISSIONS.map((m, i) => { const L = LANDS[m.id], s = st(m.id); return `<button data-m="${i}" class="pin ${s} ${i === next ? "next" : ""} t-${L.tab || "d"}" style="${pos(L)}" aria-label="${m.title}, ${s === "won" ? "claimed" : s}"><i>${s === "won" ? "✓" : s === "locked" ? `<svg viewBox="0 0 16 16"><path d="M5 7V5a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="3.4" y="7" width="9.2" height="6.6" rx="1.2" fill="currentColor"/></svg>` : i + 1}</i><b>${m.title}</b></button>` }).join("")
    + STOPS.map((t, i) => { const o = !t.after || done[t.after] || location.hash.includes("debug"); return `<button data-s="${i}" class="pin stop ${o ? "" : "locked"} t-${STOP_AT[t.id].tab}" style="${pos(STOP_AT[t.id])}" aria-label="${t.title}"><i>${t.id === "madina" ? "⌂" : "✦"}</i><b>${t.title}</b></button>` }).join("");
  showMenu(`<div id="cmap"><div id="cworld"><img src="assets/campaign.webp?v=20261227c" alt="" draggable="false">${svg}${pins}</div>
    <div id="cbar"><button id="cback" class="small">‹ Menu</button><b>The campaign</b><span id="cprog"><i style="width:${won / MISSIONS.length * 100}%"></i><em>${won} of ${MISSIONS.length} lands</em></span></div>
    <aside id="ccard"></aside></div>`, true);
  const box = $("#cmap"), world = $("#cworld"), card = $("#ccard"); let W, H, x = 0, y = 0;
  const cardW = () => Math.min(360, box.clientWidth * 0.42), place = () => { x = clamp(x, Math.min(0, box.clientWidth - cardW() - W), 0); y = clamp(y, Math.min(0, box.clientHeight - H), 0); world.style.transform = `translate(${x}px,${y}px)` };
  const size = () => { W = Math.max(box.clientWidth, box.clientHeight * MASPECT, 1500); H = W / MASPECT; world.style.width = W + "px"; world.style.height = H + "px"; place() };
  const look = (L, slow) => { const [a, b] = L.pin || L.at; world.classList.toggle("glide", !!slow); x = (box.clientWidth - cardW()) / 2 - MX(a) * W; y = box.clientHeight / 2 - MY(b) * H; place() };
  const show = (m, slow) => {
    const i = MISSIONS.indexOf(m), L = LANDS[m.id], s = st(m.id), foes = [...new Set([...Object.keys(m.enemyArmy), ...m.ai.units])], need = L.needs.filter((n) => !done[n]).map((n) => LANDS[n].name);
    mapPick = m.id; world.querySelectorAll(".pin").forEach((b) => b.classList.toggle("sel", b.dataset.m === String(i))); world.querySelectorAll(".land").forEach((p) => p.classList.toggle("sel", p.dataset.land === m.id));
    card.innerHTML = `<div class="chd"><button class="small" id="cprev" aria-label="Previous battle" ${i ? "" : "disabled"}>‹</button><span>Battle ${i + 1} of ${MISSIONS.length}</span><button class="small" id="cnext" aria-label="Next battle" ${i < MISSIONS.length - 1 ? "" : "disabled"}>›</button></div>
      <div class="cbody"><div class="ctitle"><i class="art i-${m.hq}"></i><div><h2>${m.title}</h2><div class="ar">${L.ar}</div><small>${L.region} · ${m.year}</small></div></div>
      <p>${L.ground} <span class="dim">Midday heat lasts ${LAND[m.map.land].heat} seconds.</span></p>
      <h4>Commanders</h4><div class="cfaces">${heroesOf(m).map(([n, , t]) => `<span><img src="${PORTRAIT[t] || ""}" alt="">${n}</span>`).join("")}</div>
      <h4>Against ${foeName(m)}</h4><div class="cfoes">${foes.map((t) => `<span title="${UNITS[t].name}"><i class="i-${t}"></i>${UNITS[t].name}</span>`).join("")}</div></div>
      <div class="cgo">${s === "locked" ? `<p class="lock">First win ${need.join(" and ")}.</p>` : `<button class="primary" id="cgo">${s === "won" ? "Fight again" : "March"}</button>`}</div>`;
    $("#cprev").onclick = () => { sfx("select"); show(MISSIONS[i - 1], true) }; $("#cnext").onclick = () => { sfx("select"); show(MISSIONS[i + 1], true) };
    if ($("#cgo")) $("#cgo").onclick = () => { Sound.init(); briefing(m) };
    look(L, slow) };
  const stop = (t) => {
    const o = !t.after || done[t.after] || location.hash.includes("debug"); world.querySelectorAll(".pin").forEach((b) => b.classList.toggle("sel", b.dataset.s !== undefined && STOPS[b.dataset.s] === t)); world.querySelectorAll(".land").forEach((p) => p.classList.remove("sel"));
    card.innerHTML = `<div class="chd"><span>No battle here</span></div><div class="cbody"><h2>${t.title}</h2><small>${t.year}</small>${o ? t.text + `<p class="src">${srcLine(t)}</p>` : `<p>This part of the story opens after ${LANDS[t.after].name}.</p>`}</div>`; look(STOP_AT[t.id], true) };
  // drag to look around; a tap that hardly moves is a choice
  let from = null, moved = false;
  box.onpointerdown = (e) => { if (e.target.closest("#ccard,#cbar")) return; from = [e.clientX - x, e.clientY - y, e.clientX, e.clientY]; moved = false; world.classList.remove("glide") };
  box.onpointermove = (e) => { if (!from) return; if (!moved && Math.hypot(e.clientX - from[2], e.clientY - from[3]) < 8) return; if (!moved) { moved = true; try { box.setPointerCapture(e.pointerId) } catch {} } x = e.clientX - from[0]; y = e.clientY - from[1]; place() };
  box.onpointerup = box.onpointercancel = () => { from = null; setTimeout(() => { moved = false }, 0) };
  world.onclick = (e) => { if (moved) { moved = false; return } const b = e.target.closest(".pin"), l = e.target.closest(".land"); if (!b && !l) return; Sound.init(); sfx("select"); if (l) show(MISSIONS.find((m) => m.id === l.dataset.land), true); else if (b.dataset.m) show(MISSIONS[+b.dataset.m], true); else stop(STOPS[+b.dataset.s]) };
  $("#cback").onclick = () => mainMenu();
  campaignScreen.fit = () => { if (document.body.contains(box)) size() };
  size(); show(MISSIONS.find((m) => m.id === (pick || mapPick)) || MISSIONS[next < 0 ? MISSIONS.length - 1 : next]);
}
addEventListener("resize", () => campaignScreen.fit && campaignScreen.fit());
function briefing(m) {
  const faces = [...m.banners, ...(m.events || []).filter((e) => e.banner).map((e) => e.banner)].map(([n, sub, t]) => `<figure><img src="${PORTRAIT[t] || ""}" alt="${n}"><figcaption><b>${n} <span class="ra" title="raḍiya Allāhu ʿanhu: may God be pleased with him">رضي الله عنه</span></b>${sub}</figcaption></figure>`).join("");
  const camp = loadCamp(), vn = camp.veterans.length, sp = costStr(camp.spoils);
  const bring = vn || sp || camp.boons.length || Object.values(camp.xp || {}).some((x) => x >= LEVELS[1]) ? `<div class="carry"><b>From earlier battles</b>${vn ? `<span>★ ${vn} veteran${vn > 1 ? "s" : ""} march with you</span>` : ""}${sp ? `<span>Spoils: ${sp}</span>` : ""}
    ${m.banners.concat((m.events || []).filter((e) => e.banner).map((e) => e.banner)).filter((b) => levelOf((camp.xp || {})[b[2]] || 0) > 1).map((b) => `<span>${b[0]}: level ${levelOf(camp.xp[b[2]])}</span>`).join("")}
    ${camp.boons.map((k) => `<span>◆ ${BOONS[k].name}: ${BOONS[k].tip}</span>`).join("")}</div>` : "";
  showMenu(`<div class="kicker">${m.year}</div><h2>${m.title}</h2><div class="faces">${faces}</div>${m.brief}${m.map.districts ? `<p><b>The lands:</b> you can build only on land you hold. Send men to a neighbouring land, clear it of enemies, then tap its name and claim it with food. Each land sends you food, gives something of its own and has room for only a few buildings. The enemy goes after lands too, so leave men in those you want to keep.</p>
    <p><b>The garrison:</b> a strong body of men never leaves the enemy's stronghold, and archers shoot from it. It grows while you wait, and the stronger the army you bring from earlier battles, the more men it calls in.</p>
    <p><b>Before you storm it:</b> ladders, ropes and shields are made in camp. Raise three different workshops (barracks, archery range, stable, forge or mosque). Until then your men strike the stronghold, its walls and its garrison at less than their full strength.</p>
    <p><b>The commanders:</b> each has one power, on a button when he is selected. He gains levels as enemies fall near his banner, and keeps them when you win.</p>
    <p><b>The heat:</b> every five minutes the sun stands high for a while, longest in the deserts and shortest in the mountains. Men away from their own land are then slower and weaker, the enemy's too, and everyone needs more food. Attack before it, or wait until the sun declines, as al-Nuʿmān ibn Muqarrin did at Nahāwand.</p>` : ""}${bring}
    <p class="src">${srcLine(m)}</p>
    ${readSave() ? `<p class="dim">Beginning a new battle replaces your saved one (${savedAs(readSave())}).</p>` : ""}
    <div class="row"><button class="primary" id="go">Begin</button><button id="back">Back</button></div>`);
  $("#go").onclick = () => { landscape(); hideMenu(); setupMission(m); $("#hud").classList.add("show"); setSel([]); msg(`${m.title}: ${foeName(m)} hold the field. Their first attack comes soon.`) };
  $("#back").onclick = () => campaignScreen(m.id);
}
function endScreen(win) {
  const m = G.m; G.paused = true; clearSave(); Sound.play(win ? "victory" : "defeat");
  const done = JSON.parse(store.get("rashidun3d.done") || "{}"), firstWin = win && !done[m.id];
  let carried = "", council = [];
  if (win) {
    done[m.id] = true; store.set("rashidun3d.done", JSON.stringify(done));
    // the best survivors march on as veterans; a quarter of the stores goes with them
    const camp = loadCamp();
    const survivors = ents.filter((e) => e.cat === "unit" && e.team === "player" && !e.dead && !e.d.hero && e.type !== "worker")
      .sort((a, b) => (b.d.vet ? 1 : 0) - (a.d.vet ? 1 : 0) || b.kills - a.kills || b.hp / b.d.hp - a.hp / a.d.hp).slice(0, VET_MAX);
    camp.veterans = survivors.map((e) => e.type);
    for (const k of ["f", "w", "g"]) camp.spoils[k] = Math.min(200, Math.floor(G.res[k] * 0.25));
    camp.xp = { ...G.xp };
    saveCamp(camp);
    const names = Object.entries(camp.veterans.reduce((a, t) => (a[t] = (a[t] || 0) + 1, a), {})).map(([t, n]) => `${n} ${n > 1 ? (UNITS[t].many || UNITS[t].name.replace(/man$/, "men").replace(/([^n])$/, "$1s")) : UNITS[t].name}`).join(", ");
    carried = `<div class="carry"><b>Carried to the next battle</b><span>${camp.veterans.length ? `★ Veterans: ${names}` : "No veterans survived"}</span><span>Spoils: ${costStr(camp.spoils) || "none"}</span></div>`;
    // the war council: after the first win of each battle, choose one lasting advantage
    const left = Object.keys(BOONS).filter((k) => !camp.boons.includes(k) && (!BOONS[k].after || done[BOONS[k].after]));
    if (firstWin && left.length && MISSIONS.some((x) => !done[x.id])) council = left.sort(() => RNG() - 0.5).slice(0, 3);
  }
  const mins = Math.floor(G.time / 60);
  showMenu(`<div class="kicker">${m.year}</div><h2>${win ? "Victory at " + m.title : "Defeat at " + m.title}</h2>
    ${win ? m.win : `<p>Your camp has fallen. The day went otherwise than it did in history; try again.</p>`}
    <p class="dim">Time ${mins} min · enemies defeated ${G.stats.killed} · your losses ${G.stats.lost}</p>
    ${carried}
    ${council.length ? `<div class="council"><b>The war council</b><p>The commanders meet. Choose one advantage to keep for the rest of the campaign.</p>
      <div class="boons">${council.map((k) => `<button data-boon="${k}"><b>${BOONS[k].name}</b><span>${BOONS[k].tip}</span></button>`).join("")}</div></div>` : ""}
    ${win && MISSIONS.every((x) => done[x.id]) ? `<p class="lead">All the lands are claimed. The campaign of the conquests is complete.</p>` : ""}
    <p class="src">${srcLine(m)}</p>
    <div class="row"><button class="primary" id="again" ${council.length ? "disabled" : ""}>${win ? "Return to the campaign map" : "Try again"}</button></div>`);
  $("#menu-body").querySelectorAll("button[data-boon]").forEach((b) => b.onclick = () => {
    const camp = loadCamp(); camp.boons.push(b.dataset.boon); saveCamp(camp); sfx("build");
    $("#menu-body").querySelectorAll("button[data-boon]").forEach((x) => { x.disabled = true; x.classList.toggle("chosen", x === b) });
    $("#again").disabled = false;
  });
  $("#again").onclick = () => { $("#hud").classList.remove("show"); if (win) { mapPick = null; campaignScreen() } else briefing(m) };
}
function togglePause() {
  if (!G || G.over) return; G.paused = !G.paused;
  if (G.paused) { saveBattle(); showMenu(`<h2>Paused</h2><div class="row"><button class="primary" id="resume">Resume</button><button id="quit">Save and leave</button></div>`); $("#resume").onclick = togglePause; $("#quit").onclick = () => { G.paused = true; $("#hud").classList.remove("show"); mainMenu() } }
  else hideMenu();
}
$("#pausebtn").onclick = togglePause;
const speedLabel = () => { $("#speedbtn").textContent = speed + "×"; $("#speedbtn").classList.toggle("on", speed > 1) };
$("#speedbtn").onclick = () => { speed = speed === 1 ? 2 : 1; store.set("rashidun3d.speed", String(speed)); speedLabel(); sfx("tap") }; speedLabel();
// full screen: the browser's bars hidden and, on a phone, the screen held sideways
const fsEl = document.documentElement, canFS = !!(fsEl.requestFullscreen || fsEl.webkitRequestFullscreen);
const inFS = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
const standalone = matchMedia("(display-mode: fullscreen), (display-mode: standalone)").matches;
function toggleFullscreen(onFail) {
  if (inFS()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return }
  const fs = fsEl.requestFullscreen || fsEl.webkitRequestFullscreen;
  let p; try { p = fs.call(fsEl, { navigationUI: "hide" }) } catch (e) { p = Promise.reject(e) }
  Promise.resolve(p).then(() => { try { const l = screen.orientation && screen.orientation.lock && screen.orientation.lock("landscape"); if (l && l.catch) l.catch(() => {}) } catch (e) {} })
    .catch(() => onFail && onFail());
}
function fsRefresh() { for (const b of document.querySelectorAll("#fsbtn, #fsmenu")) { b.hidden = !canFS || standalone; b.classList.toggle("on", inFS()); b.title = inFS() ? "Leave full screen" : "Full screen" } }
document.addEventListener("fullscreenchange", fsRefresh); document.addEventListener("webkitfullscreenchange", fsRefresh);
$("#fsbtn").onclick = () => toggleFullscreen(() => msg("Full screen isn't allowed inside this page. Open the game in Chrome, or add it to your home screen.", "bad"));
fsRefresh();
if ("serviceWorker" in navigator && window.top === window && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
$("#rotL").onclick = () => { cam.yawTo = (cam.yawTo ?? cam.yaw) + Math.PI / 4 };
$("#rotR").onclick = () => { cam.yawTo = (cam.yawTo ?? cam.yaw) - Math.PI / 4 };
$("#zoomIn").onclick = () => { cam.dist = clamp(cam.dist * 0.75, MIN_DIST, MAX_DIST) };
$("#zoomOut").onclick = () => { cam.dist = clamp(cam.dist / 0.75, MIN_DIST, MAX_DIST) };
$("#soundbtn").onclick = () => { Sound.init(); Sound.on = !Sound.on; store.set("rashidun3d.sound", Sound.on ? "on" : "off"); if (Sound.master) Sound.master.gain.value = Sound.on ? 1 : 0; $("#soundbtn").style.opacity = Sound.on ? 1 : 0.45 };
$("#musicbtn").onclick = () => { Sound.init(); Sound.musicOn = !Sound.musicOn; store.set("rashidun3d.music", Sound.musicOn ? "on" : "off"); if (Sound.mGain) Sound.mGain.gain.value = Sound.musicOn ? 0.7 : 0; $("#musicbtn").style.opacity = Sound.musicOn ? 1 : 0.45 };
$("#soundbtn").style.opacity = Sound.on ? 1 : 0.45; $("#musicbtn").style.opacity = Sound.musicOn ? 1 : 0.45;

// ------------------------------------------------------------------ boot
window.addEventListener("resize", resize);
function showLoadError(e) {
  console.error(e); const l = $("#loading");
  if (l) l.innerHTML = `<div>The game could not load.</div><small style="font:14px Inter,sans-serif;color:#d9c49a;max-width:80vw;text-align:center">${String(e && e.message || e).replace(/</g, "&lt;")}</small><button onclick="location.reload()" style="font:600 15px Inter,sans-serif;padding:8px 18px;border-radius:6px;border:1px solid #c99a3e;background:#3e2b18;color:#f3e6cc">Try again</button>`;
}
(async () => {
  resize(); placeCamera();
  await loadModels((p) => { $("#loadbar i").style.width = (p * 100) + "%" });
  makePortraits();
  $("#loading").remove();
  // a quiet scene behind the menu
  MAPD = prepMap(null); HW = HR = null; makeGround();
  // a small oasis town, with the host drawn up before it
  const put = (name, x, z, ry = 0, sc = 1) => { const m = makeMesh(name, null, true); m.position.set(x, groundH(x, z), z); m.rotation.y = ry; m.scale.setScalar(sc); m.userData.decor = true; scene.add(m); return m };
  put("town_center", 0, -10, 0); put("mosque", 13, -12, -0.3); put("house", -10, -4, 0.2); put("house", -12, -12, 0.1); put("house", 11, -2, -0.15); put("house", 17, -4, -0.3);
  put("farm", -20, -2, 0.1); put("farm", -20, -8.5, 0.1); put("barracks", -4, -22, 0); put("stable", 9, -22, 0.1);
  for (let i = 0; i < 22; i++) { const a = rand(0, Math.PI * 2), r = rand(24, 40); put(["palm_0", "palm_1", "palm_2"][i % 3], Math.cos(a) * r, -14 + Math.sin(a) * r * 0.7, rand(0, 6), rand(0.9, 1.15)) }
  for (let i = 0; i < 8; i++) put("tamarisk", rand(-34, 34), rand(10, 26), rand(0, 6), rand(0.9, 1.3));
  const host = [["spearman", 6, 1.6], ["swordsman", 6, 1.6], ["archer", 6, 1.6]];
  host.forEach(([t, n, gap], row) => { for (let i = 0; i < n; i++) put(t, -5 + i * gap + (row % 2) * 0.8, 6 + row * 1.8, 0.05) });
  for (let i = 0; i < 4; i++) put(i % 2 ? "camel_rider" : "cavalry", 8 + i * 2.2, 7.5, -0.1);
  put("khalid", 0, 2.5, 0.1); put("abu_ubayda", -3.5, 2.8, 0.05);
  scatter("dune_grass", 300, 0.8, 2.2, false); scatter("rock_a", 40, 0.15, 0.55, true);
  cam.x = 0; cam.z = -2; cam.dist = 34; cam.yaw = -0.35;
  requestAnimationFrame(frame);
  mainMenu();
  window.__rtsReady = true;
  if (location.hash === "#debug") window.__rts = { THREE, makeMesh, renderer, mainMenu, usePower, POWERS, LEVELS, setLevel, gainXP, buff, HEAT, tired, reachable, saveBattle, readSave, loadBattle, landAt, claimLand, claimRefuses, claimCost, FOW, fowSees, fowAt, get G() { return G }, step(sec) { for (let t = 0; t < sec && !G.over; t += 0.05) { G.time += 0.05; simulate(0.05); updateFog(0.05); for (let i = dying.length - 1; i >= 0; i--) if (dying[i](0.05)) dying.splice(i, 1) } }, act, placeAt, placeOK, popUsed, popCap, ents, byId, setupMission, MISSIONS, command, setSel, spawnUnit, kill, enemyHQ, panel, cam, MODELS, PORTRAIT, ICON, isBlocked: (x, z) => !!blocked[cz(z) * N + cx(x)], reachable, toScreen, groundH, entHeight, groundAt, spawnBuilding, Sound };
})().catch(showLoadError);
