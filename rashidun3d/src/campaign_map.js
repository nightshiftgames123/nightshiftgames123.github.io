// Paints the relief map of the campaign (assets/campaign.webp). Run inside the game's page with #debug, where window.__rts gives the models.
// Coastlines, rivers and ranges are hand-traced in [longitude, latitude]; the frame is 29 to 50.5 E, 22.5 to 37 N.
// The game places its pins with the same frame: x = (lon - 29) / 21.5, y = (37 - lat) / 14.5.
export function paintMap(W = 2400) {
  const { THREE, makeMesh, MODELS } = window.__rts;
  const KX = 0.866, EL = 52 * Math.PI / 180, X = (lon) => (lon - 39.75) * KX, Z = (lat) => 29.75 - lat;
  const H = Math.round(W * (14.5 * Math.sin(EL)) / (21.5 * KX));
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, R = (a, b) => a + (b - a) * rnd();
  // value noise
  const hash = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s) };
  const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v };
  const fbm = (x, y) => noise(x, y) * 0.55 + noise(x * 2.1, y * 2.1) * 0.3 + noise(x * 4.3, y * 4.3) * 0.15;
  const med = [[24, 31], [29, 30.9], [29.9, 31.2], [30.4, 31.45], [31.1, 31.6], [31.9, 31.5], [32.3, 31.25], [33.1, 31.1], [33.8, 31.1], [34.25, 31.3], [34.5, 31.6], [34.75, 32.05], [34.95, 32.8], [35.1, 33.1], [35.5, 33.9], [35.8, 34.4], [35.9, 35.2], [35.75, 35.9], [36.15, 36.55], [35.9, 36.85], [35.4, 36.6], [34.6, 36.75], [33.9, 36.2], [32.8, 36.05], [32, 36.5], [30.7, 36.85], [30.5, 36.4], [29.6, 36.2], [29, 36.5], [24, 37]];
  const red = [[32.5, 29.95], [32.35, 29.5], [32.7, 28.9], [33.2, 28.2], [33.8, 27.3], [34.3, 26.1], [34.9, 25], [35.5, 24], [35.6, 23.1], [36.9, 22], [37.3, 20], [39.2, 20], [39.1, 21.5], [39, 22.3], [38.5, 23.5], [38, 24.1], [37.2, 24.9], [36.6, 25.9], [35.5, 27.5], [34.7, 28.05], [34.97, 29.5], [34.75, 29.4], [34.35, 28.1], [34.2, 27.75], [33.6, 28.3], [33.2, 28.9], [32.7, 29.6]];
  const gulf = [[48, 30], [48.6, 30.1], [49.1, 30.3], [50.1, 30.15], [50.7, 29.3], [51.5, 27.8], [54, 26.8], [54, 24.3], [51.4, 24.5], [51.5, 25.6], [51.2, 26.1], [50.85, 25.4], [50.7, 24.9], [50.3, 25.3], [50.1, 26], [50.15, 26.6], [49.6, 27.1], [48.9, 27.7], [48.4, 28.5], [48, 29.35], [48.2, 29.5]];
  const cyprus = [[32.3, 35.05], [32.95, 35.35], [34.55, 35.68], [33.98, 35.1], [33.65, 34.85], [33, 34.6], [32.4, 34.75]];
  const dead = [[35.42, 31.75], [35.58, 31.75], [35.6, 31.1], [35.42, 31.1]], tib = [[35.52, 32.9], [35.64, 32.88], [35.62, 32.7], [35.55, 32.7]];
  const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c };
  const segD = (P, x, y, close) => { let m = 1e9; for (let i = 0; i < P.length - (close ? 0 : 1); i++) { const a = P[i], b = P[(i + 1) % P.length], dx = (b[0] - a[0]) * KX, dy = b[1] - a[1], px = (x - a[0]) * KX, py = y - a[1], t = Math.max(0, Math.min(1, (px * dx + py * dy) / (dx * dx + dy * dy))); m = Math.min(m, Math.hypot(px - dx * t, py - dy * t)) } return m };
  const sea = (x, y) => { let d = 1e9, wet = false; for (const P of [med, red, gulf, dead, tib]) { d = Math.min(d, segD(P, x, y, true)); if (inside(P, x, y)) wet = true } d = Math.min(d, segD(cyprus, x, y, true)); if (inside(cyprus, x, y)) wet = false; return wet ? -d : d };
  const nile = [[32.9, 22], [32.9, 24.1], [32.7, 25.6], [32.75, 26.15], [31.7, 26.6], [30.9, 27.8], [30.8, 28.6], [31.2, 29.6], [31.2, 30.15]], ros = [[31.2, 30.15], [30.75, 30.8], [30.4, 31.5]], dam = [[31.2, 30.15], [31.4, 30.9], [31.85, 31.55]];
  const euph = [[38.3, 38], [38, 36.7], [38.2, 36], [39, 35.9], [40.2, 35.3], [40.9, 34.5], [41.9, 34.3], [42.8, 33.6], [43.6, 33.3], [44.3, 32.6], [44.4, 32], [45.2, 31.4], [46.2, 31], [47.4, 31], [47.9, 30.4], [48.5, 29.95]], tigr = [[41.3, 38], [42.4, 36.9], [43.1, 36.35], [43.4, 35.4], [43.8, 34.6], [44.4, 33.35], [44.6, 33.1], [45.6, 32.6], [46.2, 32], [46.6, 31.6], [47.4, 31]], diy = [[45.9, 35.1], [45.2, 34.45], [44.9, 34], [44.5, 33.25]], jord = [[35.6, 33.2], [35.58, 32.8], [35.55, 31.7]];
  const rivers = [[nile, 0.085], [ros, 0.06], [dam, 0.06], [euph, 0.07], [tigr, 0.07], [diy, 0.045], [jord, 0.035]];
  // [line, half width, height, roughness]
  const ranges = [[[[43.4, 38.2], [45.3, 36.4], [46.9, 34.9], [48.7, 33.4], [50.4, 31.9], [52.6, 30.4]], 1.55, 1.02], [[[28, 37.2], [32, 37.4], [35, 37.6], [38, 38.2], [42, 38.2]], 0.95, 0.95], [[[35.75, 33.45], [36.05, 34.1], [36.25, 34.6]], 0.27, 0.62], [[[36.05, 33.45], [36.6, 34.15]], 0.2, 0.42], [[[35.95, 35], [36.15, 35.9]], 0.2, 0.35], [[[35.15, 31.3], [35.25, 32.3]], 0.2, 0.2], [[[35.75, 30.3], [35.85, 31.6], [35.85, 32.3]], 0.2, 0.28],
    [[[35.4, 29.3], [35.6, 28.3], [36.6, 27], [38.1, 25.1], [39.6, 23.2], [40.6, 21.3]], 0.62, 0.62], [[[33.5, 29.2], [34, 28.4]], 0.4, 0.62], [[[32.6, 29], [33.1, 27.6], [33.9, 26], [34.7, 24.4], [35.6, 22]], 0.45, 0.45], [[[41, 27.75], [41.8, 27.35]], 0.17, 0.42], [[[42, 27.1], [42.3, 26.8]], 0.13, 0.3], [[[45.3, 26.6], [46.1, 25.3], [46.3, 24], [45.6, 22.4]], 0.24, 0.22], [[[43.3, 35.2], [44.5, 34.6], [45.3, 33.9]], 0.15, 0.17], [[[36.9, 25.5], [37.8, 26.4]], 0.5, 0.18], [[[32.5, 34.95], [33.2, 34.95]], 0.22, 0.42]];
  const sand = [[41, 28.6, 1.7, 0.9], [46.9, 26, 0.8, 1.6], [48.6, 23.3, 2.4, 1.6], [31, 25, 1.2, 3], [44.7, 27.4, 1, 0.8], [36.6, 29.7, 1.1, 0.7]];
  const sandK = (x, y) => { let k = 0; for (const [a, b, rx, ry] of sand) k = Math.max(k, 1 - Math.hypot((x - a) / rx, (y - b) / ry)); return Math.max(0, k) };
  const rivD = (x, y) => { let m = 1e9; for (const [P] of rivers) m = Math.min(m, segD(P, x, y)); return m };
  const height = (x, y) => {
    const s = sea(x, y); if (s < 0) return Math.max(-0.5, s * 1.5 - 0.05);
    let h = 0.03 + Math.min(1, s * 2.2) * 0.05 + fbm(x * 1.6, y * 1.6) * 0.07;
    for (const [L, w, k] of ranges) { const d = segD(L, x, y); if (d < w * 1.5) { const t = Math.max(0, 1 - d / (w * 1.5)); h += k * t * t * (3 - 2 * t) * (0.45 + 0.85 * fbm(x * 2.6 + 9, y * 2.6)) * (0.84 + 0.3 * hash(Math.floor(x * 7), Math.floor(y * 7))) } }
    h += sandK(x, y) * 0.06 * Math.abs(Math.sin((x * 0.9 + y * 0.6) * 9 + noise(x * 2, y * 2) * 3)); h *= Math.min(1, 0.35 + s * 4);
    let r = 1e9; for (const [P, w] of rivers) r = Math.min(r, segD(P, x, y) - w); if (r < 0.28) h = 0.035 + (h - 0.035) * Math.max(0, Math.min(1, r / 0.28)); if (r < 0) h = -0.05;
    return h };
  const C = (c) => new THREE.Color(c), pal = { sand: C("#ecc487"), sand2: C("#ddae6c"), red: C("#dc8a4e"), green: C("#8fb052"), green2: C("#6f9c46"), rock: C("#a97c58"), rockD: C("#8a6450"), snow: C("#fbf8f0"), basalt: C("#7d7365"), beach: C("#f6dfae"), bed: C("#2d8fae"), marsh: C("#84a866"), steppe: C("#cdb874"), hij: C("#b97f5c") };
  const scene = new THREE.Scene(); scene.background = C("#2f93b5");
  // the ground: loose flat facets, coloured by what grows there
  const nx = 520, nz = 380, x0 = 27.2, x1 = 52.3, y0 = 20.4, y1 = 39.2, pos = [], col = [];
  const V = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const e = i && j && i < nx && j < nz ? 0.34 : 0, x = x0 + (i + (hash(i, j) - 0.5) * 2 * e) / nx * (x1 - x0), y = y1 - (j + (hash(j, i) - 0.5) * 2 * e) / nz * (y1 - y0); V.push([x, y, height(x, y)]) }
  const c = new THREE.Color();
  const paint = (x, y, h, sl) => {
    const s = sea(x, y), n = fbm(x * 1.1 + 4, y * 1.1), r = rivD(x, y);
    if (s < 0) return c.copy(pal.bed);
    c.copy(pal.sand).lerp(pal.sand2, Math.min(1, n * 1.3)); c.lerp(pal.red, Math.min(0.85, sandK(x, y) * 2));
    // rain falls along the coast of Syria and in the mountains
    const levant = Math.max(0, 1 - segD([[34.6, 31.6], [35, 33], [35.8, 34.6], [36, 36], [37.6, 36.8]], x, y) / 1.15), north = Math.max(0, Math.min(1, (y - 34.7) / 1.7)), zag = Math.max(0, 1 - segD(ranges[0][0], x, y) / 1.9);
    c.lerp(pal.steppe, Math.min(1, north * 0.8 + zag)); c.lerp(pal.green, Math.min(0.9, levant * 1.3)); if (inside(cyprus, x, y)) c.lerp(pal.green, 0.7);
    const hw = Math.max(0, 1 - Math.hypot((x - 36.7) / 0.85, (y - 32.6) / 0.6)); c.lerp(pal.basalt, Math.min(0.7, hw * 1.4));
    if (Math.hypot((x - 36.45), (y - 33.5) * 1.2) < 0.32) c.copy(pal.green2);
    if (segD(ranges[7][0], x, y) < 0.9 || segD(ranges[9][0], x, y) < 0.6 || segD(ranges[8][0], x, y) < 0.5) c.lerp(pal.hij, 0.45);
    const saw = Math.max(0, 1 - segD([[44, 33.2], [45, 32.1], [46.8, 31.2]], x, y) / 0.95), delta = inside([[31.2, 30.05], [29.9, 31.3], [31, 31.6], [32.2, 31.35]], x, y);
    const strip = r < 0.2 + n * 0.12; if (strip) c.lerp(pal.green2, 0.75); if (saw > 0.1) c.lerp(pal.green, Math.min(0.85, saw * 1.5)); if (Math.hypot(x - 46.7, y - 31.2) < 0.62) c.lerp(pal.marsh, 0.8); if (delta) c.copy(pal.green2).lerp(pal.green, n);
    if (sl > 0.5) c.lerp(pal.rock, Math.min(0.85, (sl - 0.5) * 1.6)); if (h > 0.45) c.lerp(pal.rockD, Math.min(0.5, (h - 0.45) * 1.2)); if (h > 0.8 && y > 32.6) c.lerp(pal.snow, Math.min(1, (h - 0.8) * 9));
    if (s < 0.07 && h < 0.12) c.lerp(pal.beach, 0.8);
    return c };
  const tri = (a, b, d) => { const x = (a[0] + b[0] + d[0]) / 3, y = (a[1] + b[1] + d[1]) / 3, h = (a[2] + b[2] + d[2]) / 3, sl = (Math.max(a[2], b[2], d[2]) - Math.min(a[2], b[2], d[2])) / 0.05 * 0.35; paint(x, y, h, sl); const j = 0.95 + rnd() * 0.1; for (const v of [a, b, d]) { pos.push(X(v[0]), v[2], Z(v[1])); col.push(c.r * j, c.g * j, c.b * j) } };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = V[j * (nx + 1) + i], b = V[j * (nx + 1) + i + 1], d = V[(j + 1) * (nx + 1) + i], e = V[(j + 1) * (nx + 1) + i + 1]; if ((i + j) % 2) { tri(a, d, b); tri(b, d, e) } else { tri(a, d, e); tri(a, e, b) } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const ground = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true })); ground.receiveShadow = ground.castShadow = true; scene.add(ground);
  // water, with a pale line along the shore
  const water = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: "#46b8cc", roughness: 0.4, transparent: true, opacity: 0.8 })); water.rotation.x = -Math.PI / 2; water.position.y = -0.008; water.receiveShadow = true; scene.add(water);
  // trees and buildings from the game itself, much enlarged
  const at = (n, lon, lat, s, ry = 0) => { if (!MODELS[n]) return; const m = makeMesh(n, "player", true); m.position.set(X(lon), Math.max(0, height(lon, lat)) - 0.01, Z(lat)); m.scale.setScalar(s * (/^palm|oak|olive|sycamore|acacia|reeds/.test(n) ? 1.15 : 1.75)); m.rotation.y = ry; scene.add(m) };
  const strew = (names, n, box, ok, s) => { let k = 0, t = 0; while (k < n && t++ < n * 40) { const x = R(box[0], box[2]), y = R(box[1], box[3]), h = height(x, y); if (h < 0.01 || !ok(x, y, h)) continue; at(names[k % names.length], x, y, s * R(0.8, 1.25), R(0, 6)); k++ } };
  const dry = (x, y) => rivD(x, y) > 0.12 && sea(x, y) > 0.1;
  strew(["palm_0", "palm_1", "palm_2"], 150, [43.4, 30.6, 47.6, 33.6], (x, y) => dry(x, y) && rivD(x, y) < 0.4, 0.034);
  strew(["palm_0", "sycamore", "palm_2"], 80, [29.8, 22.4, 33.4, 31.4], (x, y) => dry(x, y) && rivD(x, y) < 0.33, 0.034);
  strew(["olive", "oak", "olive"], 80, [34.6, 31.2, 37, 36.6], (x, y, h) => dry(x, y) && h < 0.4 && segD([[34.8, 31.6], [35.3, 33], [36, 34.8], [36.4, 36.4]], x, y) < 0.42, 0.034);
  strew(["oak"], 90, [44.6, 32, 50.5, 37], (x, y, h) => segD(ranges[0][0], x, y) < 1.5 && h < 0.75 && h > 0.12, 0.032); strew(["oak"], 60, [29, 36.2, 43, 37.6], (x, y, h) => dry(x, y) && h < 0.7, 0.032);
  strew(["acacia"], 46, [37.5, 22.6, 47.5, 29.5], (x, y, h) => dry(x, y) && h < 0.4 && sandK(x, y) < 0.3, 0.03); strew(["reeds"], 26, [46.1, 30.8, 47.3, 31.7], (x, y) => dry(x, y), 0.036);
  const town = (lon, lat, list, s = 0.036) => list.forEach(([n, dx, dy, ry = 0, k = 1]) => at(n, lon + dx * 1.7, lat + dy * 1.7, s * k, ry));
  town(39.6, 24.47, [["town_center", 0, 0.05, 0, 1.1], ["house", -0.33, 0.05, 0.3], ["house", 0.33, 0, -0.3], ["house", 0.24, 0.28, 0.1], ["house", -0.22, 0.3, 0.1], ["palm_0", -0.42, -0.16], ["palm_1", 0.4, -0.2], ["palm_2", 0.1, -0.25], ["palm_0", -0.12, -0.26]]);
  town(39.83, 23.05, [["house", 0, 0, 0.1], ["house", 0.24, 0.1, -0.2]], 0.03); 
  town(36.42, 33.5, [["house_stone", 0.2, 0.12], ["house_stone", 0.24, -0.12, 0.3], ["roman_fort", 0, 0.05, 0, 0.75]], 0.034); town(35.3, 31.82, [["house_stone", 0, 0.05], ["house_stone", 0.17, -0.06, 0.2]], 0.032);
  town(31.36, 29.98, [["babylon", 0, 0, 0, 0.85], ["house_nile", 0.32, 0.08]], 0.034); for (const [a, b, s] of [[30.72, 29.85, 0.13], [30.45, 29.62, 0.12], [30.28, 29.42, 0.07]]) at("pyramid", a, b, s);
  town(44.72, 33.08, [["persian_palace", 0, 0, 0, 0.8], ["house", 0.3, -0.05]], 0.034); town(48.4, 34.2, [["persian_palace", 0, 0.02, 0, 0.6]], 0.034); town(45.35, 34.25, [["war_camp", 0, 0, 0, 0.7]], 0.034);
  town(46.6, 24.85, [["ridda_fort", 0, 0, 0, 0.75], ["palm_1", 0.3, -0.05], ["palm_0", -0.3, 0]], 0.034); town(41.5, 27, [["hair_camp", 0, 0, 0, 0.75], ["acacia", 0.32, 0.05]], 0.034); town(45.75, 31.85, [["house_reed", 0.05, 0], ["house_reed", 0.28, 0.06, 0.4]], 0.034);
  scene.add(new THREE.HemisphereLight("#dcebff", "#d9a566", 1.15)); const sun = new THREE.DirectionalLight("#ffe7c0", 2.7); sun.position.set(-9, 12, 4); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 12, bottom: -12, near: 0.1, far: 40 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.01; scene.add(sun);
  const hw = 21.5 * KX / 2, hh = 14.5 * Math.sin(EL) / 2, cam = new THREE.OrthographicCamera(-hw, hw, hh, -hh, 0.1, 80); cam.position.set(0, 30 * Math.sin(EL), 30 * Math.cos(EL)); cam.lookAt(0, 0, 0);
  const cv = document.createElement("canvas"), r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true }); r.setSize(W, H, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 0.98;
  r.render(scene, cam); const url = cv.toDataURL("image/png"); r.dispose(); return url;
}
