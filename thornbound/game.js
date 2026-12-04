// Thornbound — a small Isaac-style roguelite crawler, laid out for a phone held upright.
// World units are "art pixels": a room is 9x11 tiles of 32px plus a 32px wall ring,
// drawn into a canvas scaled to the screen (crisp on hi-dpi, smooth sub-pixel motion).
'use strict';
(() => {

// ===================================================================== constants
const TILE = 32, COLS = 9, WALL = 32, HUD = 40;
// Rooms are 11 tiles tall, or taller on a phone held upright, so the dungeon fills the screen down
// to the thumb panel (at least PAD_H css px kept below the room, so fingers don't cover the play
// area). Picked once at start-up from the screen's shape (inside the notch/home-bar insets).
const PAD_H = 180;
const ROWS = (() => {
  const st = document.getElementById('stage'), cs = getComputedStyle(st);
  const w = innerWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const h = innerHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - PAD_H;
  const touch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  if (!touch || h + PAD_H < w * 1.05) return 11;
  const fit = Math.floor((h * (COLS * TILE + WALL * 2) / w - HUD - WALL * 2) / TILE);
  return Math.max(11, Math.min(21, fit));
})();
const RW = COLS * TILE + WALL * 2, RH = ROWS * TILE + WALL * 2; // 352 x 416 for an 11-row room
const VW = RW, VH = RH + HUD;
const MCX = RW / 2, MCY = RH / 2;
const GRID_W = 9, GRID_H = 8;
const FINAL_FLOOR = 4;
const DIRS = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] };
const OPP = { n: 's', s: 'n', w: 'e', e: 'w' };

// Sprite sheets (built by tools/build_assets.py): pixel-art heroes and painted monsters. Every atlas
// has the same frames: 6 walk slots per direction (down, up, right, left; WALK says how many a sheet
// fills), then attack poses A1-A3 (facing you) and B1-B3 (facing right).
const FRAME_NAMES = [...['down', 'up', 'right', 'left'].flatMap((d) => [0, 1, 2, 3, 4, 5].map((i) => d + i)), 'A1', 'A2', 'A3', 'B1', 'B2', 'B3'];
const FRAME = Object.fromEntries(FRAME_NAMES.map((n, i) => [n, i]));
const ATLAS = { cols: 8, cell: { 0.44: 104, 0.8: 189 }, foot: 8 }; // foot: source px between feet and cell bottom
// which attack poses each sheet uses: [windup, strike] when facing you, and when facing sideways
const POSES = { // drawn characters: pose 1 (A1/B1) winds up, pose 2 (A2/B2) strikes
  knight: { down: ['A1', 'A2'], side: ['B1', 'B2'] },
  skeleton: { down: ['A1', 'A2'], side: ['B1', 'B2'] },
  goblin: { down: ['A1', 'A2'], side: ['B1', 'B2'] },
  ghost: { down: ['A1', 'A2'], side: ['B1', 'B2'] },
};
const WORLD_SCALE = 0.245; // world units per source pixel for normal-size characters
const HERO_SCALE = { knight: 0.8 }; // the hero uses the sharper atlas

const THEMES = [ // floor: flagstone base / shade / lit edge / grout; wallPal: block base / shade / lip / mortar
  { name: 'Overgrown Ruins', dark: 0.30, moss: '#4f7a3c', rune: '#4fc3ff', floor: { base: '#59625b', dark: '#475049', light: '#6b756d', grout: '#262b28' }, wallPal: ['#4a5258', '#3a4146', '#626c73', '#16191c'] },
  { name: 'Sunken Crypt', dark: 0.40, moss: '#3a6a6a', rune: '#5ad6ff', floor: { base: '#4f5a6b', dark: '#404a59', light: '#606c7e', grout: '#1f252e' }, wallPal: ['#414b5e', '#333b4b', '#58647a', '#12151c'] },
  { name: 'Hollow Depths', dark: 0.46, moss: '#5a4878', rune: '#c07bff', floor: { base: '#56506a', dark: '#46405a', light: '#67617d', grout: '#221f30' }, wallPal: ['#4a4360', '#3a344d', '#625a7c', '#15121d'] },
  { name: 'Thorn Heart', dark: 0.48, moss: '#6a3030', rune: '#ff6a5a', floor: { base: '#664946', dark: '#543a37', light: '#7a5a56', grout: '#2a1817' }, wallPal: ['#5a3c3a', '#472e2c', '#74504c', '#1c0f0e'] },
];
const theme = () => THEMES[(G.floor - 1) % THEMES.length];

// Room layouts (9x11, stretched to ROWS): '#' rubble, '^' thorns. Door lanes (centre row / column ends) stay clear.
const LAYOUTS = [
  ['.........', '.........', '.........', '.........', '.........', '.........', '.........', '.........', '.........', '.........', '.........'],
  ['.........', '.........', '..#...#..', '.........', '.........', '.........', '.........', '.........', '..#...#..', '.........', '.........'],
  ['.........', '.........', '.........', '.........', '...###...', '...###...', '...###...', '.........', '.........', '.........', '.........'],
  ['##.....##', '#.......#', '.........', '.........', '.........', '.........', '.........', '.........', '.........', '#.......#', '##.....##'],
  ['.........', '.........', '..^...^..', '...^.^...', '.........', '.........', '.........', '...^.^...', '..^...^..', '.........', '.........'],
  ['.........', '.##...##.', '.........', '.........', '.##...##.', '.........', '.##...##.', '.........', '.........', '.##...##.', '.........'],
  ['.........', '.........', '.#.....#.', '.#.....#.', '.#.....#.', '.........', '.#.....#.', '.#.....#.', '.#.....#.', '.........', '.........'],
  ['.........', '.........', '....#....', '...#.#...', '..#...#..', '.........', '..#...#..', '...#.#...', '....#....', '.........', '.........'],
  ['.........', '.#^...^#.', '.........', '.........', '....#....', '.........', '....#....', '.........', '.........', '.#^...^#.', '.........'],
  ['###...###', '.........', '.##...##.', '.........', '.##...##.', '.........', '.##...##.', '.........', '.##...##.', '.........', '###...###'],
  ['..#...#..', '.........', '#..^.^..#', '.........', '...#.#...', '.........', '...#.#...', '.........', '#..^.^..#', '.........', '..#...#..'],
  ['.........', '.........', '..##.##..', '..#...#..', '.........', '.........', '.........', '..#...#..', '..##.##..', '.........', '.........'],
  ['.........', '.^^...^^.', '.^.....^.', '.........', '.........', '.........', '.........', '.........', '.^.....^.', '.^^...^^.', '.........'],
  ['.........', '.........', '.###.....', '.........', '.....###.', '.........', '.###.....', '.........', '.....###.', '.........', '.........'],
].map(stretchLayout);
// Taller rooms add rows evenly through the top and bottom halves (mirrored), plus a second centre
// row when the extra count is odd, so the side doors stay centred. An added row repeats its
// neighbours where they match (lengthening a wall), otherwise it's open floor.
function stretchLayout(rows) {
  const extra = ROWS - rows.length, n = Math.floor(extra / 2), mid = rows[5];
  if (extra <= 0) return rows;
  const grow = (part) => { // part runs from the outer wall towards the centre row
    const add = new Map();
    for (let j = 0; j < n; j++) { const g = Math.floor((j + 0.5) * part.length / n); add.set(g, (add.get(g) || 0) + 1); }
    const out = [];
    part.forEach((row, g) => {
      out.push(row);
      const next = g + 1 < part.length ? part[g + 1] : mid;
      for (let k = 0; k < (add.get(g) || 0); k++) out.push(row === next ? row : '.........');
    });
    return out;
  };
  return [...grow(rows.slice(0, 5)), mid, ...(extra % 2 ? [mid] : []), ...grow(rows.slice(6).reverse()).reverse()];
}
const BOSS_LAYOUTS = [0, 1];

// ===================================================================== utils
const rand = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rand(a, b + 1));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const hyp = Math.hypot;
const TAU = Math.PI * 2;
const ease = (t) => t * t * (3 - 2 * t);
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function seeded(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
const $ = (id) => document.getElementById(id);
const fmt = (v, d = 1) => (Math.round(v * 10 ** d) / 10 ** d).toString();
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ===================================================================== persistent progression
const SAVE_KEY = 'thornbound_save_v1';
const defaultSave = () => ({ bank: 0, up: {}, feats: {}, stats: { runs: 0, kills: 0, wins: 0, best: 0, bought: 0, bestTime: 0 }, ascMax: 0, asc: 0, hero: { level: 1, xp: 0 }, story: {} });
function loadSave() {
  try { const s = JSON.parse(store(SAVE_KEY) || 'null'); if (s) { const d = defaultSave(); return { ...d, ...s, stats: { ...d.stats, ...(s.stats || {}) }, hero: { ...d.hero, ...(s.hero || {}) }, story: { ...(s.story || {}) } }; } } catch (e) {}
  return defaultSave();
}
const SAVE = loadSave();
const persist = () => store(SAVE_KEY, JSON.stringify(SAVE));
const upRank = (id) => SAVE.up[id] || 0;

// Shrine: permanent upgrades bought with banked crystals
const META = [
  { id: 'vitality', name: 'Heart of Stone', desc: '+1 starting heart', costs: [40, 90, 160] },
  { id: 'might', name: 'Sharpened Will', desc: '+0.3 base damage', costs: [25, 45, 70, 100, 140] },
  { id: 'haste', name: 'Quickening', desc: 'Fire 4% faster', costs: [25, 45, 70, 100, 140] },
  { id: 'fortune', name: 'Fortune', desc: '+1 starting luck', costs: [50, 100, 170] },
  { id: 'greed', name: 'Greed', desc: 'Foes drop crystals more often', costs: [30, 60, 100] },
  { id: 'wisdom', name: 'Wisdom', desc: '+15% experience', costs: [40, 80, 130] },
  { id: 'haggle', name: 'Haggler', desc: 'Merchant prices 20% lower', costs: [50, 110] },
  { id: 'legacy', name: 'Legacy', desc: 'Start each run with a random skill', costs: [80, 200] },
  { id: 'secondwind', name: 'Second Wind', desc: 'Once per run, rise again with 1 heart', costs: [150] },
];

// Feats: lifetime achievements; most unlock something
const FEATS = {
  warlord: { name: "Warlord's Bane", desc: 'Slay the Goblin Warlord', reward: 'Unlocks Epic gear' },
  banshee: { name: 'Silence', desc: 'Slay the Banshee', reward: 'Unlocks the Blood Rune skill' },
  depths: { name: 'Into the Depths', desc: 'Reach floor 3', reward: '+40 banked crystals', bank: 40 },
  twins: { name: 'Twin Fall', desc: 'Defeat the Twin Guardians', reward: 'Unlocks the Ricochet skill' },
  victory: { name: 'Unbound', desc: 'Destroy the Thornheart', reward: 'Unlocks Legendary gear and Ascension' },
  slayer: { name: 'Slayer', desc: 'Slay 200 foes in total', reward: 'Unlocks the Orbiting Crystal skill' },
  hoarder: { name: 'Hoarder', desc: 'Hold 30 crystals at once', reward: 'Unlocks the Back Shard skill' },
  level10: { name: 'Ascendant', desc: 'Reach hero level 10', reward: 'Unlocks the Frost Shards skill' },
  untouched: { name: 'Untouchable', desc: 'Defeat a guardian without being hit', reward: '+50 banked crystals', bank: 50 },
  patron: { name: 'Patron', desc: 'Buy 5 things from merchants', reward: '+30 banked crystals', bank: 30 },
  asc3: { name: 'Truly Thornbound', desc: 'Win on Ascension 3 or higher', reward: '+150 banked crystals', bank: 150 },
};
const SKILL_LOCK = { vamp: 'banshee', bounce: 'twins', orbit: 'slayer', rear: 'hoarder', frost: 'level10' };

// The hero: one knight, whose level is kept between runs (gear is found, and lost, each run)
const HERO = { name: 'Thornknight', hp: 6, dmg: 3.4, fd: 0.46, speed: 112, range: 195, shot: 225 };

// ===================================================================== canvas
const cv = $('game'), ctx = cv.getContext('2d');
const stage = $('stage');
const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
let K = 1;
function resize() {
  const vw = window.innerWidth, vh = window.innerHeight;
  const portrait = vh > vw * 1.05;
  const cs = getComputedStyle(stage), full = portrait && isTouch; // phones: room on top, thumb panel below
  stage.classList.toggle('phone', full);
  const availW = full ? vw - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) : vw - 8;
  const fullH = vh - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  const availH = full ? fullH - PAD_H : vh - 8;
  const s = Math.min(availW / VW, availH / VH);
  const cssW = Math.floor(VW * s), cssH = Math.floor(VH * s);
  cv.style.width = cssW + 'px'; cv.style.height = cssH + 'px';
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(cssW * dpr); cv.height = Math.round(cssH * dpr);
  K = cv.width / VW;
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  const pads = $('pads'); pads.style.width = cssW + 'px'; pads.style.height = full ? Math.floor(fullH - cssH) + 'px' : '';
}
window.addEventListener('resize', resize);
resize();
if (isTouch) $('controlsHelp').innerHTML = 'Drag <b>left side</b> to move · drag <b>right side</b> to shoot<br>Tap <b>❚❚</b> in the top bar to pause';

const lightCv = mk(RW / 2, RH / 2), lctx = lightCv.getContext('2d');

// ===================================================================== assets
const IMG = {};
function loadImg(key, src) {
  return new Promise((res) => { const i = new Image(); i.onload = () => { IMG[key] = i; res(); }; i.onerror = () => res(); i.src = src; });
}
function silhouette(img, color) {
  const c = mk(img.width, img.height), x = c.getContext('2d');
  x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height);
  return c;
}
const SHEETS = {};
function makeSheet(kind, scale, img, worldScale = WORLD_SCALE) {
  const cell = ATLAS.cell[scale];
  return { kind, img, white: silhouette(img, '#fff'), cell, ds: worldScale / scale, foot: ATLAS.foot * scale, poses: POSES[kind] };
}
// draw one frame with its feet at (x, y); mirror flips it horizontally
function drawFrame(S, name, x, y, mirror, flash, tilt = 0) {
  const i = FRAME[name], c = S.cell, sx = (i % ATLAS.cols) * c, sy = Math.floor(i / ATLAS.cols) * c;
  const w = c * S.ds, h = c * S.ds, dx = -w / 2, dy = -(c - S.foot) * S.ds;
  ctx.save();
  ctx.translate(x, y); if (tilt) ctx.rotate(tilt); // tilt pivots on the feet
  if (mirror) { ctx.translate(dx + w, dy); ctx.scale(-1, 1); } else ctx.translate(dx, dy);
  ctx.drawImage(S.img, sx, sy, c, c, 0, 0, w, h);
  if (flash) { ctx.globalAlpha *= flash; ctx.drawImage(S.white, sx, sy, c, c, 0, 0, w, h); }
  ctx.restore();
}
// which frame to show for a walker facing face/flip, with an optional attack pose (1 windup, 2 strike)
// How many walk frames each sheet fills per row; painted sheets have five, the hero six.
const SIX = { down: 6, up: 6, right: 6, left: 6 };
const WALK = { knight: SIX, goblin: SIX, skeleton: SIX, ghost: SIX };
function poseFrame(S, face, flip, anim, moving, pose) {
  if (pose) { const set = face === 'side' ? S.poses.side : S.poses.down; return [set[Math.min(1, pose - 1)], face === 'side' && flip]; }
  const row = face === 'side' ? (flip ? 'left' : 'right') : face;
  const n = (WALK[S.kind] && WALK[S.kind][row]) || 5;
  return [row + (moving ? Math.floor(anim) % n : 0), false];
}
// A small bounce on every step for any sprite whose walk frames barely change. Drawn characters
// swing their own legs, so they get none. No sideways tilt for anyone.
const STEP = {};
function stepMotion(anim, moving, kind) {
  if (!moving || WALK[kind] === SIX) return [0, 0];
  return [-Math.abs(Math.sin(anim * Math.PI * 0.8)) * (STEP[kind] || 1.4), 0];
}
function glowSprite(r, color) {
  const c = mk(r * 2, r * 2), x = c.getContext('2d');
  const g = x.createRadialGradient(r, r, 0, r, r, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, r * 2, r * 2);
  return c;
}
const GLOW = {};
const LIGHT = glowSprite(64, 'rgba(255,255,255,1)');

// ---- the hero: a flat-shaded knight drawn in code as a paper puppet. Head, body, arms and legs are
// separate pieces that swing at the shoulder, hip and knee, so every walk frame has real leg
// movement and the body never drifts. What he wears comes from his gear (helmet, armour, boots,
// weapon, shield), coloured by rarity. He's drawn into an atlas with the same frames as the sprite
// sheets (6 walk frames per direction, then A1-A3 / B1-B3), redrawn whenever his gear changes.
const PUP = {
  visor: '#23262c', leather: ['#4e3322', '#3a2619'], leatherHi: '#7a5236', wood: ['#4a3424', '#382719'], gold: ['#e0aa45', '#b8862e'],
  skin: ['#e2b48c', '#c49470'], beard: ['#7a4e2c', '#5e3a20'], haft: ['#6e4a2c', '#553820'],
};
// per rarity (common, rare, epic, legendary): metal, tabard cloth, boots, shield face, blade, gem
const RPAL = { // blackened kit: rarity shows in the trims, the eyes and the emblems
  metal: [['#5c5753', '#46423e'], ['#4c535c', '#383d44'], ['#3f3c52', '#2d2b3c'], ['#2f2a26', '#1f1c19']],
  cloth: [['#4a3e34', '#382e27'], ['#5a1c1e', '#441517'], ['#3a2a5a', '#2b1f44'], ['#1e1a18', '#131110']],
  boot: [['#3e2c20', '#2e2018'], ['#2e2622', '#211b18'], ['#2a2836', '#1e1c28'], ['#2a1414', '#1c0d0d']],
  face: [['#5a3e28', '#46301f'], ['#4a1416', '#380f11'], ['#22284a', '#191e38'], ['#1a1616', '#100d0d']],
  blade: [['#7a746c', '#5d5852'], ['#a8b0b8', '#7e868e'], ['#9ab0d8', '#6f84ad'], ['#ffd27a', '#d8a64a']],
  gem: ['#c9c3b4', '#5ab0ff', '#c47bff', '#ffb547'],
  gamb: [['#3e4048', '#2f3138'], ['#363a44', '#292c34'], ['#33304a', '#262438'], ['#2c2826', '#201d1b']],
  eye: ['#ff6a2a', '#ff2a3a', '#c45aff', '#ffd27a'],
};
function darken(hex, f) { const n = parseInt(hex.slice(1), 16); return `rgb(${(n >> 16) * f | 0},${(n >> 8 & 255) * f | 0},${(n & 255) * f | 0})`; }
const dk = (pair, f) => (f === 1 ? pair : pair.map((c) => darken(c, f)));
function pPoly(x, pts) { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (const [a, b] of pts.slice(1)) x.lineTo(a, b); x.closePath(); }
// fill a shape, then shade everything right of `split` (light comes from the upper left)
function pShape(x, path, [base, shade], split = Infinity) {
  path(); x.fillStyle = base; x.fill();
  if (split === Infinity) return;
  x.save(); path(); x.clip(); x.fillStyle = shade; x.fillRect(split, -400, 400, 800); x.restore();
}
// a tapered limb with round ends from joint a to joint b, shaded along its right-hand side
function pLimb(x, a, b, w1, w2, [base, shade]) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const path = () => {
    x.beginPath(); x.moveTo(a[0] + nx * w1 / 2, a[1] + ny * w1 / 2); x.lineTo(b[0] + nx * w2 / 2, b[1] + ny * w2 / 2);
    x.arc(b[0], b[1], w2 / 2, Math.atan2(ny, nx), Math.atan2(-ny, -nx), true);
    x.lineTo(a[0] - nx * w1 / 2, a[1] - ny * w1 / 2);
    x.arc(a[0], a[1], w1 / 2, Math.atan2(-ny, -nx), Math.atan2(ny, nx), true); x.closePath();
  };
  path(); x.fillStyle = base; x.fill();
  const s = nx > 0 || (nx === 0 && ny > 0) ? 1 : -1; // shade the side facing right
  x.save(); path(); x.clip(); x.translate(nx * s * w1 * 0.5, ny * s * w1 * 0.5); path(); x.fillStyle = shade; x.fill(); x.restore();
}
const pDot = (x, cx, cy, r, c) => { x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fillStyle = c; x.fill(); };
const pRect = (x, a, b, w, h, c) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
const at = (p, len, ang) => [p[0] + Math.sin(ang) * len, p[1] + Math.cos(ang) * len]; // angle 0 = straight down, + = towards +x

// what the knight looks like in a set of gear
function heroLook(gear) {
  const r = (s) => (gear[s] ? gear[s].r : 0), b = (s, d) => (gear[s] ? gear[s].base : d);
  return {
    helm: b('helmet', 'cap'), helmPal: RPAL.metal[r('helmet')], helmR: r('helmet'), eye: RPAL.eye[r('helmet')],
    hoodPal: [['#3a3430', '#2a2522'], ['#3a1e20', '#2a1516'], ['#2e2442', '#211a31'], ['#1c1816', '#121010']][r('helmet')],
    torso: b('armour', 'tunic'), torsoPal: b('armour', 'tunic') === 'plate' ? RPAL.metal[r('armour')] : b('armour', 'tunic') === 'mail' ? ['#575d65', '#43474e'] : RPAL.gamb[r('armour')],
    spikes: b('armour', 'tunic') === 'plate' || r('armour') >= 2,
    cloth: RPAL.cloth[r('armour')], emblem: r('armour') ? PUP.gold[0] : null,
    boots: RPAL.boot[r('boots')], greaves: b('boots', 'boots') === 'greaves' ? RPAL.metal[r('boots')] : null,
    weapon: b('weapon', 'sword'), blade: RPAL.blade[r('weapon')], hilt: r('weapon') >= 2 ? PUP.gold : PUP.leather,
    shield: b('shield', 'round'), face: RPAL.face[r('shield')], rim: r('shield') >= 3 ? PUP.gold : RPAL.metal[Math.max(1, r('shield'))], shieldR: r('shield'),
  };
}

const KP = { // the death knight's own colours
  trousers: ['#2a2a32', '#1e1e25'], strap: ['#4a3020', '#352217'], strapHi: '#7a5236', rivet: '#a8a29a',
  glove: ['#2e2622', '#211b18'], shadow: '#0d0a0b', boot: ['#3a2a1e', '#2a1e16'],
  cape: ['#3a1618', '#250e10'], vine: ['#2c3a24', '#1c2618'], thorn: '#cbbfa3',
};
const rivets = (x, pts, r = 1.6) => { for (const [a, b] of pts) { pDot(x, a, b, r, KP.rivet); pDot(x, a + 0.4, b + 0.5, r * 0.45, 'rgba(0,0,0,0.35)'); } };
// a lit edge along the top-left of a shape: a thin highlight band
const rim = (x, a, b, w, c = 'rgba(255,255,255,0.28)') => pLimb(x, a, b, w, w, [c, c]);

// weapon, shield and helmet pieces, shared by the knight, the skeleton, Gutrot and the gear icons
function pWeapon(x, L, hand, ang, f = 1) {
  const px = Math.cos(ang), py = -Math.sin(ang); // across the weapon
  if (L.weapon === 'axe') {
    const end = at(hand, 44, ang), back = at(hand, -12, ang);
    pLimb(x, back, end, 5.5, 5.5, dk(PUP.haft, f));
    for (const k of [-6, 6]) pLimb(x, at(hand, k - 1, ang), at(hand, k + 1, ang), 6.5, 6.5, dk(KP.strap, f));
    const h = at(hand, 32, ang), up = at(hand, 46, ang), lo = at(hand, 22, ang);
    pShape(x, () => { x.beginPath(); x.moveTo(up[0] + px * 2, up[1] + py * 2); x.quadraticCurveTo(h[0] + px * 28, h[1] + py * 28, lo[0] + px * 2, lo[1] + py * 2); x.lineTo(h[0] + px * 4, h[1] + py * 4); x.closePath(); }, dk(L.blade, f), h[0] + px * 12);
    rim(x, [up[0] + px * 4, up[1] + py * 4], [h[0] + px * 20, h[1] + py * 20], 1.5);
  } else if (L.weapon === 'spear') {
    const tip = at(hand, 54, ang), back = at(hand, -30, ang);
    pLimb(x, back, tip, 4.5, 4.5, dk(PUP.haft, f));
    const b1 = at(hand, 50, ang), pt = at(hand, 72, ang), mid = at(hand, 58, ang);
    pShape(x, () => pPoly(x, [[b1[0] + px * 2, b1[1] + py * 2], [mid[0] + px * 6, mid[1] + py * 6], [pt[0], pt[1]], [mid[0] - px * 6, mid[1] - py * 6], [b1[0] - px * 2, b1[1] - py * 2]]), dk(L.blade, f), mid[0]);
    pLimb(x, at(hand, 47, ang), at(hand, 51, ang), 6, 6, dk(KP.strap, f));
  } else {
    const tip = at(hand, 60, ang), back = at(hand, -10, ang), g1 = at(hand, 6, ang);
    pLimb(x, back, hand, 4.5, 4.5, dk(KP.strap, f)); pDot(x, back[0], back[1], 4, dk(L.hilt === PUP.gold ? PUP.gold : RPAL.metal[1], f)[0]);
    pLimb(x, g1, tip, 8, 3.5, dk(L.blade, f));
    pLimb(x, at(hand, 10, ang), at(hand, 46, ang), 1.6, 1.2, ['rgba(0,0,0,0.25)', 'rgba(0,0,0,0.25)']); // the fuller
    rim(x, [g1[0] - px * 3, g1[1] - py * 3], [tip[0] - px * 1, tip[1] - py * 1], 1.2, 'rgba(255,255,255,0.45)');
    pLimb(x, [g1[0] - px * 11, g1[1] - py * 11], [g1[0] + px * 11, g1[1] + py * 11], 4.5, 4.5, dk(L.hilt === PUP.gold ? PUP.gold : ['#8a7a5a', '#6a5c44'], f));
  }
}
function pShield(x, L, cx, cy, w, h, back = false) {
  const EMB = [null, ['#d8cbb0', '#b0a284'], ['#b46ae8', '#8a4cc0'], PUP.gold]; // bone, violet, gold
  const face = back ? PUP.wood : L.face, emblem = !back && L.shieldR ? EMB[L.shieldR] : null;
  const planks = (clip) => { x.save(); clip(); x.clip(); x.fillStyle = 'rgba(0,0,0,0.22)'; for (let i = -3; i <= 3; i++) x.fillRect(cx + i * w / 7 - 0.6, cy - h, 1.2, h * 2); x.restore(); };
  if (L.shield === 'round') {
    const r = Math.min(w, h) * 0.5, inner = () => { x.beginPath(); x.arc(cx, cy, r * 0.84, 0, TAU); };
    pShape(x, () => { x.beginPath(); x.arc(cx, cy, r, 0, TAU); }, L.rim, cx + r * 0.25);
    pShape(x, inner, face, cx + r * 0.25); planks(inner);
    rivets(x, [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [cx + Math.cos(i * TAU / 8) * r * 0.92, cy + Math.sin(i * TAU / 8) * r * 0.92]), 1.5);
    if (back) { pRect(x, cx - r * 0.75, cy - 3, r * 1.5, 6, KP.strap[0]); return; }
    if (emblem) pShape(x, () => pPoly(x, [[cx, cy - r * 0.62], [cx + r * 0.18, cy - r * 0.18], [cx + r * 0.62, cy], [cx + r * 0.18, cy + r * 0.18], [cx, cy + r * 0.62], [cx - r * 0.18, cy + r * 0.18], [cx - r * 0.62, cy], [cx - r * 0.18, cy - r * 0.18]]), emblem, cx);
    pShape(x, () => { x.beginPath(); x.arc(cx, cy, r * 0.24, 0, TAU); }, L.rim, cx + 1); pDot(x, cx - r * 0.07, cy - r * 0.07, r * 0.08, 'rgba(255,255,255,0.5)');
    return;
  }
  const tower = L.shield === 'tower';
  const pts = (k) => tower
    ? [[cx - w / 2 * k, cy - h * 0.48 * k], [cx, cy - h * 0.52 * k], [cx + w / 2 * k, cy - h * 0.48 * k], [cx + w / 2 * k, cy + h * 0.32 * k], [cx, cy + h * 0.5 * k], [cx - w / 2 * k, cy + h * 0.32 * k]]
    : [[cx - w / 2 * k, cy - h * 0.4 * k], [cx, cy - h * 0.46 * k], [cx + w / 2 * k, cy - h * 0.4 * k], [cx + w / 2 * k * 1.02, cy + h * 0.02 * k], [cx, cy + h * 0.56 * k], [cx - w / 2 * k * 1.02, cy + h * 0.02 * k]];
  const inner = () => pPoly(x, pts(0.86));
  pShape(x, () => pPoly(x, pts(1)), L.rim, cx + w * 0.12);
  pShape(x, inner, face, cx + w * 0.12); planks(inner);
  rim(x, pts(1)[0], pts(1)[1], 1.6); rim(x, pts(1)[0], pts(1)[5], 1.6);
  rivets(x, pts(0.93), 1.7);
  if (back) { pRect(x, cx - w * 0.38, cy - h * 0.16, w * 0.76, 5, KP.strap[0]); pRect(x, cx - w * 0.38, cy + h * 0.1, w * 0.76, 5, KP.strap[0]); return; }
  if (emblem) { // a thorned rose on the face
    pShape(x, () => pPoly(x, [[cx, cy - h * 0.3], [cx + w * 0.08, cy - h * 0.06], [cx + w * 0.3, cy], [cx + w * 0.08, cy + h * 0.06], [cx, cy + h * 0.34], [cx - w * 0.08, cy + h * 0.06], [cx - w * 0.3, cy], [cx - w * 0.08, cy - h * 0.06]]), emblem, cx);
    pDot(x, cx, cy, w * 0.07, emblem[1]);
  }
}
// the head: always closed or shadowed, with burning eyes. Centred at (0, c); side: down / up / right
function pHelm(x, L, side, c) {
  const M = L.helmPal, glow = L.eye;
  const eyes = (pts) => { // narrow, slanted, burning
    x.save(); x.shadowColor = glow; x.shadowBlur = 9;
    for (const e of pts) pShape(x, () => pPoly(x, e), [glow, glow]);
    x.restore();
    x.save(); x.globalAlpha = 0.85; for (const e of pts) pShape(x, () => pPoly(x, e.map(([a, b]) => [a, b - 0.3])), ['#fff4e0', '#fff4e0']); x.restore();
  };
  const frontEyes = (y, w = 6) => eyes([[[-3, y + 1.5], [-3 - w, y - 1.5], [-3 - w, y + 0.5], [-3, y + 3]], [[3, y + 1.5], [3 + w, y - 1.5], [3 + w, y + 0.5], [3, y + 3]]]);
  const sideEyes = (y) => eyes([[[8, y - 1.5], [15, y + 0.5], [15, y + 2.5], [8, y + 1]]]);
  if (L.helm === 'cap') { // a ragged hood over a face lost in shadow
    const H = L.hoodPal;
    if (side === 'right') {
      pShape(x, () => { x.beginPath(); x.moveTo(-18, c + 18); x.quadraticCurveTo(-20, c - 12, -6, c - 26); x.quadraticCurveTo(14, c - 20, 18, c - 2); x.lineTo(15, c + 16); x.lineTo(8, c + 20); x.lineTo(2, c + 15); x.lineTo(-6, c + 21); x.closePath(); }, H, 6);
      pShape(x, () => { x.beginPath(); x.ellipse(9, c + 1, 8, 12, 0, 0, TAU); }, ['#0d0a0b', '#0d0a0b']);
      sideEyes(c - 1);
    } else if (side === 'down') {
      pShape(x, () => { x.beginPath(); x.moveTo(-21, c + 18); x.quadraticCurveTo(-22, c - 10, 0, c - 28); x.quadraticCurveTo(22, c - 10, 21, c + 18); x.lineTo(14, c + 22); x.lineTo(8, c + 17); x.lineTo(0, c + 23); x.lineTo(-8, c + 17); x.lineTo(-14, c + 22); x.closePath(); }, H, 4);
      pShape(x, () => { x.beginPath(); x.ellipse(0, c + 2, 11, 14, 0, 0, TAU); }, ['#0d0a0b', '#0d0a0b']);
      frontEyes(c - 2, 5);
      rim(x, [-15, c - 8], [-3, c - 24], 2, 'rgba(255,255,255,0.14)');
    } else {
      pShape(x, () => { x.beginPath(); x.moveTo(-21, c + 18); x.quadraticCurveTo(-22, c - 10, 0, c - 28); x.quadraticCurveTo(22, c - 10, 21, c + 18); x.closePath(); }, H, 4);
      pLimb(x, [0, c - 24], [0, c + 14], 1.5, 1.5, [H[1], H[1]]);
    }
    return;
  }
  const horns = () => { for (const s of side === 'right' ? [-1] : [-1, 1]) {
    pShape(x, () => { x.beginPath(); x.moveTo(s * 13, c - 6); x.quadraticCurveTo(s * 36, c - 6, s * 34, c - 34); x.quadraticCurveTo(s * 31, c - 44, s * 25, c - 46); x.quadraticCurveTo(s * 28, c - 24, s * 12, c - 16); x.closePath(); }, ['#cbbfa3', '#968767'], s < 0 ? -26 : 30);
    for (const k of [0.35, 0.6, 0.8]) pLimb(x, [s * (18 + 14 * k), c - 6 - 26 * k], [s * (21 + 13 * k), c - 2 - 26 * k], 1.4, 1.4, ['rgba(0,0,0,0.25)', 'rgba(0,0,0,0.25)']);
  } };
  if (L.helm === 'horned') horns();
  // a closed death helm: angular, with a pointed jaw guard and a burning visor slit
  if (side === 'right') {
    pShape(x, () => { x.beginPath(); x.moveTo(-16, c + 12); x.lineTo(-17, c - 6); x.quadraticCurveTo(-14, c - 21, 2, c - 22); x.quadraticCurveTo(17, c - 20, 19, c - 4); x.lineTo(22, c + 6); x.lineTo(14, c + 20); x.lineTo(2, c + 16); x.closePath(); }, M, 8);
    pShape(x, () => pPoly(x, [[4, c - 6], [21, c - 4], [21, c + 2], [5, c + 1]]), ['#0d0a0b', '#0d0a0b']);
    sideEyes(c - 3.5);
    for (let i = 0; i < 3; i++) pRect(x, 14 - i * 3, c + 7 + i * 2, 1.5, 4, '#0d0a0b');
    rivets(x, [[-11, c + 8], [-4, c + 10]], 1.1);
  } else if (side === 'down') {
    pShape(x, () => { x.beginPath(); x.moveTo(-18, c + 8); x.lineTo(-18, c - 6); x.quadraticCurveTo(-16, c - 21, 0, c - 23); x.quadraticCurveTo(16, c - 21, 18, c - 6); x.lineTo(18, c + 8); x.lineTo(8, c + 18); x.lineTo(0, c + 22); x.lineTo(-8, c + 18); x.closePath(); }, M, 2);
    pShape(x, () => pPoly(x, [[-15, c - 6], [-2, c - 1], [2, c - 1], [15, c - 6], [15, c + 1], [2, c + 4], [-2, c + 4], [-15, c + 1]]), ['#0d0a0b', '#0d0a0b']);
    frontEyes(c - 3, 7);
    pLimb(x, [0, c + 4], [0, c + 20], 2.5, 1.5, [M[1], M[1]]);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) pRect(x, s * (5 + i * 3) - 0.75, c + 9 + i, 1.5, 4, '#0d0a0b');
    rivets(x, [[-15, c + 6], [15, c + 6]], 1.1);
  } else {
    pShape(x, () => { x.beginPath(); x.moveTo(-18, c + 12); x.lineTo(-18, c - 6); x.quadraticCurveTo(-16, c - 21, 0, c - 23); x.quadraticCurveTo(16, c - 21, 18, c - 6); x.lineTo(18, c + 12); x.closePath(); }, M, 2);
    pLimb(x, [0, c - 22], [0, c + 10], 2, 2, [M[1], M[1]]);
  }
  rim(x, side === 'right' ? [-12, c - 12] : [-14, c - 10], side === 'right' ? [4, c - 20] : [-2, c - 21], 2, 'rgba(255,255,255,0.3)');
  if (L.helm === 'crown') { // a crown of thorns
    const n = side === 'right' ? [-2, -1, 0, 1] : [-2, -1, 0, 1, 2];
    pRect(x, side === 'right' ? -15 : -17, c - 16, side === 'right' ? 32 : 34, 4, PUP.gold[1]);
    for (const i of n) pShape(x, () => pPoly(x, [[i * 7 - 3.5, c - 15], [i * 7 + (i % 2 ? 2 : -2), c - 34 + Math.abs(i) * 3], [i * 7 + 3.5, c - 15]]), PUP.gold, i * 7 + 1);
  } else if (L.helm === 'helm') { // a spiked crest
    for (let i = -2; i <= 2; i++) { if (side === 'right' && i > 1) continue; const y0 = c - 22 + Math.abs(i) * 1.5; pShape(x, () => pPoly(x, [[i * 5 - 2.5, y0 + 2], [i * 5, y0 - 9 + Math.abs(i) * 2], [i * 5 + 2.5, y0 + 2]]), [M[0], M[1]], i * 5 + 0.5); }
  }
  if (L.helmR >= 2) pRect(x, side === 'right' ? -16 : -18, c + 5, side === 'right' ? 36 : 36, 2, PUP.gold[0]);
}

// The knight, drawn with the feet at (0, 0); `view` is down / up / right, `t` the walk phase 0..1,
// `atk` his sword swing: 0 none, 1 raised to strike, 2 mid-slash (the legs keep walking either way).
// Heroic proportions: long legs, broad shoulders, a small head. Every layer of his kit is a piece.
function drawKnight(x, view, t, L, atk = 0) {
  const L1 = 34, L2 = 33, BOOT = 13, HIP = -(L1 + L2 + BOOT), ph = t * TAU, side = view === 'right';
  x.fillStyle = 'rgba(0,0,0,0.32)'; x.beginPath(); x.ellipse(side ? 4 : 0, 0, side ? 26 : 30, 6, 0, 0, TAU); x.fill(); // grounded
  let legs;
  if (side) {
    legs = [0, 1].map((k) => {
      const p = ph + k * Math.PI, a = 0.44 * Math.sin(p), bend = 0.12 + 0.75 * Math.max(0, Math.cos(p));
      const hip = [k ? -3 : 3, HIP], knee = at(hip, L1, a), ankle = at(knee, L2, a - bend);
      return { k, hip, knee, ankle, bottom: ankle[1] + BOOT };
    });
  } else {
    legs = [0, 1].map((k) => {
      const p = ph + k * Math.PI, lift = Math.max(0, Math.sin(p)), stride = Math.cos(p) * (view === 'down' ? 1 : -1);
      const hip = [k ? 12 : -12, HIP], knee = [hip[0], hip[1] + L1 * (1 - 0.28 * lift) + stride * 1.3];
      const ankle = [hip[0], knee[1] + L2 * (1 - 0.5 * lift) + stride * 1.4];
      return { k, hip, knee, ankle, lift, bottom: ankle[1] + BOOT };
    });
  }
  const drop = -Math.max(...legs.map((l) => l.bottom));
  x.save(); x.translate(0, drop);
  const H = HIP, S = HIP - 58, swing = Math.sin(ph), T = L.torsoPal, C = H - 74; // hips, shoulders, head centre
  const plate = L.torso === 'plate';

  // the thorns that keep him alive, wound around a limb from a to b (w: the limb's width)
  const vine = (a, b, w, f = 1) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, nx = -uy, ny = ux, o = w / 2 + 1;
    for (let k = 0; k < 3; k++) {
      const t = 0.2 + k * 0.3, cx = a[0] + dx * t, cy = a[1] + dy * t;
      pLimb(x, [cx - nx * o - ux * 3, cy - ny * o - uy * 3], [cx + nx * o + ux * 3, cy + ny * o + uy * 3], 2.6, 2.6, dk(KP.vine, f));
      const s2 = k % 2 ? -1 : 1, tx = cx + nx * o * s2, ty = cy + ny * o * s2;
      x.fillStyle = darken(KP.thorn, f); x.beginPath(); x.moveTo(tx - ux * 1.6, ty - uy * 1.6); x.lineTo(tx + nx * 4.5 * s2, ty + ny * 4.5 * s2); x.lineTo(tx + ux * 1.6, ty + uy * 1.6); x.closePath(); x.fill();
    }
  };
  const cape = (pts, split) => pShape(x, () => pPoly(x, pts), KP.cape, split);
  const leg = (l, f = 1) => {
    const mid = [lerp(l.knee[0], l.ankle[0], 0.35), lerp(l.knee[1], l.ankle[1], 0.35)];
    pLimb(x, l.hip, l.knee, 19, 16, dk(KP.trousers, f));
    pLimb(x, l.knee, l.ankle, 15, 14, dk(KP.trousers, f));
    pLimb(x, mid, l.ankle, 17, 16, dk(KP.boot, f)); // tall boots
    pLimb(x, mid, [mid[0] + 0.1, mid[1] + 4], 19, 19, dk(KP.strap, f)); // the folded cuff
    if (L.greaves) { pLimb(x, l.knee, [lerp(l.knee[0], l.ankle[0], 0.7), lerp(l.knee[1], l.ankle[1], 0.7)], 13, 11, dk(L.greaves, f)); rim(x, [l.knee[0] - 4, l.knee[1] + 2], [l.ankle[0] - 4, l.ankle[1] - 10], 1.5); }
    const [ax, ay] = l.ankle;
    if (side) pShape(x, () => pPoly(x, [[ax - 9, ay - 6], [ax + 8, ay - 6], [ax + 21, ay + 5], [ax + 21, ay + BOOT], [ax - 10, ay + BOOT]]), dk(KP.boot, f), ax + 6);
    else pShape(x, () => pPoly(x, [[ax - 10, ay - 6], [ax + 10, ay - 6], [ax + 12, ay + BOOT], [ax - 12, ay + BOOT]]), dk(KP.boot, f), ax + 3);
    pRect(x, side ? ax - 10 : ax - 12, ay + BOOT - 3, side ? 31 : 24, 3, darken(KP.boot[1], 0.7 * f));
    if (l.k === 0) vine(l.hip, l.knee, 19, f);
    const kp = L.greaves || (plate ? T : null);
    if (kp) pShape(x, () => { x.beginPath(); x.ellipse(l.knee[0] + (side ? 3 : 0), l.knee[1], 7.5, 7 + (l.lift || 0) * 2, 0, 0, TAU); }, dk(kp, f), l.knee[0] + 2);
  };
  const chest = (pts, split) => {
    pShape(x, () => pPoly(x, pts), T, split);
    if (L.torso === 'mail') { x.save(); pPoly(x, pts); x.clip(); x.fillStyle = 'rgba(20,24,30,0.35)'; for (let yy = S; yy < H; yy += 4) for (let xx = -40; xx < 40; xx += 4) x.fillRect(xx + (yy % 8 ? 2 : 0), yy, 1.6, 1.6); x.restore(); }
    if (plate) { rim(x, [pts[0][0] + 6, S + 8], [pts[1][0] - 8, S + 8], 2.5, 'rgba(255,255,255,0.35)'); pLimb(x, [side ? 12 : 0, S + 10], [side ? 10 : 0, H - 18], 2, 2, [T[1], T[1]]); }
  };
  const skirt = (w0, w1, dx = 0) => {
    pShape(x, () => pPoly(x, [[-w0 + dx, H - 14], [w0 + dx, H - 14], [w1 + dx + swing * 1.5, H + 26], [-w1 + dx + swing * 1.5, H + 26]]), T, dx + 5);
    if (!side) pLimb(x, [0, H - 4], [swing * 1.5, H + 26], 2, 2, [T[1], T[1]]);
  };
  const tabard = (x0, x1, emblemAt) => {
    pShape(x, () => pPoly(x, [[x0, H - 14], [x1, H - 14], [x1 + 1, H + 30], [(x0 + x1) / 2, H + 26], [x0 - 1, H + 30]]), L.cloth, (x0 + x1) / 2 + 3);
    if (L.emblem && emblemAt) pShape(x, () => pPoly(x, [[emblemAt, H - 2], [emblemAt + 5, H + 6], [emblemAt, H + 15], [emblemAt - 5, H + 6]]), PUP.gold, emblemAt + 0.5);
  };
  const belt = (x0, w, buckleX) => { pRect(x, x0, H - 20, w, 8, KP.strap[0]); pRect(x, x0, H - 20, w, 2, KP.strapHi); pShape(x, () => pPoly(x, [[buckleX - 5, H - 21], [buckleX + 5, H - 21], [buckleX + 5, H - 11], [buckleX - 5, H - 11]]), RPAL.metal[1], buckleX + 1); pRect(x, buckleX - 2, H - 18, 4, 4, KP.strap[1]); };
  const straps = (front) => { // leather straps crossing the chest
    const a = front ? [-24, S + 6] : [-10, S + 6], b = front ? [18, H - 18] : [15, H - 18];
    pLimb(x, a, b, 6, 6, KP.strap); rim(x, [a[0] + 1, a[1] - 1], [b[0] - 1, b[1] - 2], 1, 'rgba(255,200,140,0.25)');
    if (front) { pLimb(x, [24, S + 6], [-18, H - 18], 6, 6, KP.strap); rivets(x, [[0, (S + H) / 2 - 6]], 2.4); }
  };
  const pauldron = (cx, cy, s) => { // two stacked plates, lit on top
    const pal = plate ? T : PUP.leather;
    const dome = (ox, oy, rx, ry) => () => { x.beginPath(); x.ellipse(ox, oy, rx, ry, 0, Math.PI, 0); x.lineTo(ox + rx, oy + 3); x.quadraticCurveTo(ox, oy + 6, ox - rx, oy + 3); x.closePath(); };
    pShape(x, dome(cx + s * 2, cy + 12, 15, 8), dk(pal, 0.85), cx + 6); // lower plate
    pShape(x, dome(cx, cy + 5, 18, 13), pal, cx + 6); // upper plate
    rim(x, [cx - 13, cy - 2], [cx + 10, cy - 6], 2.4, plate ? 'rgba(255,255,255,0.42)' : 'rgba(255,200,140,0.38)');
    pLimb(x, [cx - 17, cy + 7], [cx + 17, cy + 7], 1.4, 1.4, ['rgba(0,0,0,0.25)', 'rgba(0,0,0,0.25)']);
    rivets(x, [[cx - 10, cy + 3], [cx, cy], [cx + 10, cy + 3]], 1.3);
    if (L.spikes) for (const i of [-1, 0, 1]) pShape(x, () => pPoly(x, [[cx + i * 8 - 3.5, cy - 4 + Math.abs(i) * 2], [cx + i * 9 + s * 3, cy - 19 + Math.abs(i) * 4], [cx + i * 8 + 3.5, cy - 4 + Math.abs(i) * 2]]), dk(RPAL.metal[1], 1.15), cx + i * 8 + 1);
  };
  const arm = (sh, el, hand, f = 1, thorned = false) => {
    pLimb(x, sh, el, 15, 13, dk(T, f));
    pLimb(x, el, hand, 13, 12, dk(KP.glove, f));
    if (thorned) vine(el, hand, 13, f);
    const mid = [lerp(el[0], hand[0], 0.5), lerp(el[1], hand[1], 0.5)];
    pLimb(x, mid, [mid[0] + 0.1, mid[1] + 2.5], 14, 14, dk(KP.strap, f));
    pDot(x, hand[0], hand[1], 7, dk(KP.glove, f)[0]); pDot(x, hand[0] - 2, hand[1] - 2, 2.5, darken(KP.glove[0], 1.25 * f));
  };

  const swoosh = (o, a0, a1, ccw) => { // the blade's trail through the slash
    x.lineCap = 'round';
    for (const [w, c] of [[14, 'rgba(255,255,255,0.14)'], [6, 'rgba(255,255,255,0.4)']]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.arc(o[0], o[1], 84, a0, a1, ccw); x.stroke(); }
  };
  if (side) {
    const fs = [-2, S + 10];
    const fa = atk === 1 ? -2.4 : atk === 2 ? 1.25 : 0.45 * swing, fe = at(fs, 24, fa), fh = at(fe, 22, atk === 1 ? -2.9 : atk === 2 ? 1.45 : 0.45 * swing + 0.6);
    const fl = Math.sin(ph * 2) * 3;
    cape([[-8, S + 2], [6, S + 6], [0, H + 20], [-8, H + 34], [-16, H + 27], [-24 + fl, H + 37], [-33 + fl, H + 24], [-30 + fl, H - 8]], -12);
    arm(fs, fe, fh, 0.7, true); pWeapon(x, L, fh, atk === 1 ? -2.6 : atk === 2 ? 1.5 : 1.15 + 0.2 * swing, 0.85);
    leg(legs[1], 0.7); leg(legs[0]);
    skirt(14, 18, 1);
    chest([[-15, S + 2], [12, S + 2], [19, S + 22], [15, H - 10], [-14, H - 10]], 6);
    tabard(2, 18, 10); straps(false); belt(-15, 33, 12);
    pauldron(1, S + 6, 1);
    x.save(); x.translate(0, C); x.scale(1.1, 1.1); pHelm(x, L, 'right', 0); x.restore();
    const ns = [3, S + 10], ne = at(ns, 24, -0.2 * swing), nh = at(ne, 21, -0.2 * swing + 1.2);
    arm(ns, ne, nh);
    pShield(x, L, nh[0] + 7, nh[1] + 2, 42, 72);
    if (atk === 2) swoosh(fs, -2.3, 0.35, false);
  } else if (view === 'down') {
    cape([[-30, S + 4], [30, S + 4], [36 + swing, H + 30], [28, H + 38], [21, H + 31], [12, H + 40], [-12, H + 40], [-21, H + 31], [-28, H + 38], [-36 + swing, H + 30]], 10);
    leg(legs[0]); leg(legs[1]);
    skirt(20, 25); tabard(-10, 10, 0);
    chest([[-30, S + 2], [30, S + 2], [21, H - 12], [-21, H - 12]], 5);
    straps(true); belt(-22, 44, 0);
    const ss = [-30, S + 10];
    const se = atk === 1 ? [-40, S - 6] : atk === 2 ? [-20, S + 30] : [-35, S + 36 + swing];
    const sh = atk === 1 ? [-30, S - 26] : atk === 2 ? [-2, S + 44] : [-33, S + 58 + swing * 2.5];
    const swordArm = () => { arm(ss, se, sh, 1, true); pWeapon(x, L, [sh[0] - 1, sh[1] + 2], atk === 1 ? Math.PI - 0.35 : atk === 2 ? 0.8 : 0.18); };
    if (atk !== 2) swordArm(); // the slash crosses in front of him, so it's drawn last
    pRect(x, -8, S - 6, 16, 9, KP.shadow);
    pauldron(-28, S + 6, -1); pauldron(28, S + 6, 1);
    x.save(); x.translate(0, C); x.scale(1.1, 1.1); pHelm(x, L, 'down', 0); x.restore();
    pLimb(x, [30, S + 10], [35, S + 32], 15, 13, T);
    pShield(x, L, 31, S + 52 - swing * 1.5, 54, 82);
    if (atk === 2) { swoosh(ss, -2.1, 0.7, false); swordArm(); }
  } else { // up: seen from behind, a cape over his back
    pShield(x, L, -31, S + 48 - swing * 1.5, 52, 78, true);
    const ss = [30, S + 10];
    const se = atk === 1 ? [40, S - 6] : atk === 2 ? [20, S + 30] : [35, S + 36 + swing];
    const sh = atk === 1 ? [30, S - 26] : atk === 2 ? [2, S + 44] : [33, S + 58 + swing * 2.5];
    if (atk === 2) { swoosh(ss, -1.0, 2.45, true); pWeapon(x, L, [sh[0] + 1, sh[1] + 2], -0.8); arm(ss, se, sh); } // in front of him: mostly hidden
    leg(legs[0]); leg(legs[1]);
    skirt(20, 25);
    chest([[-30, S + 2], [30, S + 2], [21, H - 12], [-21, H - 12]], 5);
    cape([[-27, S + 2], [27, S + 2], [33 + swing, H + 30], [26, H + 40], [18, H + 32], [9, H + 42], [0, H + 34], [-9, H + 42], [-18, H + 32], [-26, H + 40], [-33 + swing, H + 30]], 8);
    for (const fx of [-12, 0, 12]) pLimb(x, [fx * 0.8, S + 14], [fx + swing, H + 26], 2.5, 2.5, [KP.cape[1], KP.cape[1]]);
    if (atk !== 2) { pWeapon(x, L, [sh[0] + 1, sh[1] + 2], atk === 1 ? Math.PI + 0.35 : -0.18); arm(ss, se, sh, 1, true); }
    arm([-30, S + 10], [-35, S + 32], [-33, S + 48]);
    pauldron(-28, S + 6, -1); pauldron(28, S + 6, 1);
    x.save(); x.translate(0, C); x.scale(1.1, 1.1); pHelm(x, L, 'up', 0); x.restore();
  }
  x.restore();
}
// ---- the painted knight: parts painted with an image model (front, side and back sets), pinned
// onto the same skeleton as the drawn knight, so the code still does all the moving.
// rect: where the piece sits in its strip (from build_assets.py); a/b: the piece's two joints in its
// own pixels (top, bottom), or one anchor `a` with a height `h`; k: overlap past the joints;
// sx: -1 mirrors a piece painted facing the other way.
const PAINTED = {
  right: { img: 'knightSide', parts: {
    helmet: { rect: [0, 0, 106, 143], a: [46, 136], h: 46 },
    torso: { rect: [108, 0, 187, 583], a: [70, 60], b: [70, 300], k: 1 }, // neck to belt; the armhole sits at the shoulder
    cape: { rect: [297, 0, 257, 572], a: [83, 12], h: 124, sx: -1 }, // painted flowing right: mirrored to trail behind
    upperarm: { rect: [556, 0, 75, 137], a: [37, 10], b: [37, 128], k: 1.25 },
    forearm: { rect: [633, 0, 83, 199], a: [36, 10], b: [44, 168], k: 1.25 },
    thigh: { rect: [718, 0, 90, 202], a: [45, 10], b: [45, 192], k: 1.22 },
    shin: { rect: [810, 0, 76, 181], a: [38, 10], b: [38, 172], k: 1.12 },
    boot: { rect: [888, 0, 117, 143], a: [42, 96], h: 34 },
    sword: { rect: [1007, 0, 65, 263], a: [32, 34], h: 74 },
    shield: { rect: [1074, 0, 137, 217], a: [68, 102], h: 74 },
  } },
  down: { img: 'knightFront', parts: {
    helmet: { rect: [0, 0, 95, 138], a: [47, 126], h: 44 },
    torso: { rect: [97, 0, 219, 310], a: [110, 28], b: [110, 165], k: 1 },
    cape: { rect: [318, 0, 150, 244], a: [75, 6], h: 104 },
    upperarm: { rect: [470, 0, 55, 99], a: [27, 6], b: [27, 92], k: 1.25 },
    forearm: { rect: [527, 0, 76, 165], a: [40, 6], b: [40, 128], k: 1.3 },
    thigh: { rect: [605, 0, 65, 124], a: [32, 6], b: [32, 118], k: 1.2 },
    shin: { rect: [672, 0, 56, 154], a: [28, 6], b: [28, 146], k: 1.1 },
    boot: { from: 'up', rect: [749, 0, 60, 142], a: [30, 95], h: 40 }, // the front sheet's boot is painted side-on: the straight-on back boot reads right
    sword: { rect: [838, 0, 61, 202], a: [30, 28], h: 70 },
    shield: { rect: [901, 0, 125, 188], a: [62, 90], h: 82 },
  } },
  up: { img: 'knightBack', parts: {
    helmet: { rect: [0, 0, 108, 148], a: [54, 140], h: 46 },
    torso: { rect: [110, 0, 206, 200], a: [102, 27], b: [102, 160], k: 1 },
    cape: { rect: [318, 0, 166, 275], a: [83, 6], h: 112 },
    upperarm: { rect: [486, 0, 53, 103], a: [26, 5], b: [26, 98], k: 1.25 },
    forearm: { rect: [541, 0, 66, 164], a: [30, 5], b: [30, 140], k: 1.3 },
    thigh: { rect: [609, 0, 76, 122], a: [38, 5], b: [38, 116], k: 1.2 },
    shin: { rect: [687, 0, 60, 142], a: [30, 5], b: [30, 136], k: 1.1 },
    boot: { rect: [749, 0, 60, 142], a: [30, 95], h: 40 },
    sword: { rect: [811, 0, 59, 209], a: [29, 28], h: 70 },
    shield: { rect: [872, 0, 128, 189], a: [64, 90], h: 78 },
  } },
};
// Painted gear variants (assets/knight-variants.webp): pieces for gear types other than the death helm,
// sword and kite shield. Per view: rect in the strip, anchor `a` (helmets: the neck; weapons: the grip;
// shields: the centre), scale `s` (world units per pixel), `rot` turns a piece painted upside down.
const V_HELM = (r, d, u) => ({ right: r, down: d, up: u });
const VARIANT = {
  'helmet:cap': V_HELM({ rect: [0, 0, 170, 261], a: [80, 226], s: 0.21 }, { rect: [172, 0, 198, 275], a: [99, 236], s: 0.2 }, { rect: [372, 0, 198, 273], a: [99, 234], s: 0.2 }),
  'helmet:horned': V_HELM({ rect: [572, 0, 259, 305], a: [157, 292], s: 0.184 }, { rect: [833, 0, 313, 315], a: [156, 302], s: 0.184 }, { rect: [1148, 0, 312, 269], a: [156, 261], s: 0.19 }),
  'helmet:crown': V_HELM({ rect: [1462, 0, 229, 294], a: [103, 285], s: 0.174 }, { rect: [1693, 0, 214, 299], a: [107, 287], s: 0.167 }, { rect: [1909, 0, 226, 289], a: [113, 277], s: 0.18 }),
  'weapon:axe': { all: { rect: [2137, 0, 123, 212], a: [58, 180], s: 0.3, rot: Math.PI } }, // painted head up
  'weapon:spear': { all: { rect: [2262, 0, 35, 259], a: [17, 90], s: 0.36 } },
  'shield:round': { right: { rect: [2299, 0, 162, 161], a: [81, 80], s: 0.284 }, down: { rect: [2299, 0, 162, 161], a: [81, 80], s: 0.35 }, up: { rect: [2463, 0, 163, 162], a: [81, 81], s: 0.34 } },
  'shield:tower': { right: { rect: [2628, 0, 141, 211], a: [70, 105], s: 0.37 }, down: { rect: [2628, 0, 141, 211], a: [70, 105], s: 0.42 }, up: { rect: [2771, 0, 140, 211], a: [70, 105], s: 0.41 } },
};
const VAR_SLOT = { helmet: 'helmet', sword: 'weapon', shield: 'shield' }; // painted piece -> gear slot it varies with
let PAINT_B = null; // the gear type in each slot while drawing the painted knight
function partDef(V, name) {
  const slot = VAR_SLOT[name], vr = slot && PAINT_B && VARIANT[`${slot}:${PAINT_B[slot]}`];
  if (vr) { const d = vr.all || vr[V]; return { ...d, img: 'knightVar', h: d.s * d.rect[3] }; }
  return PAINTED[V].parts[name];
}
const paintedReady = () => ['knightSide', 'knightFront', 'knightBack', 'knightVar'].every((k) => IMG[k]);
// draw one piece of view V: its anchor at `pos`, turned by `ang` (0 = pointing down, + = towards +x),
// scaled to `size` (the length between its joints, or its height). dark shades far-side pieces.
// Gear shows on the painted knight by recolouring each piece by its slot's rarity: grey metal is
// recoloured along a ramp, and blue/violet (eyes, shield face, emblem) is turned to an accent hue.
const PAINT_TINT = [
  { lo: [30, 24, 20], hi: [150, 116, 90], hue: 24 }, // common: dull rusted iron, ember
  { lo: [34, 40, 50], hi: [236, 244, 255], hue: 356 }, // rare: cold steel, blood red
  null, // epic: blackened steel and violet, as painted
  { lo: [50, 32, 8], hi: [255, 226, 140], hue: 44 }, // legendary: gold
];
const PIECE_SLOT = { helmet: 'helmet', torso: 'armour', cape: 'armour', upperarm: 'armour', forearm: 'armour', thigh: 'boots', shin: 'boots', boot: 'boots', sword: 'weapon', shield: 'shield' };
const TINTED = {};
// a strip recoloured for rarity r, and optionally shaded for far-side pieces (both cached)
function paintedImg(key, r, dark = 0) {
  if (dark) {
    const id = key + r + 'd' + dark; if (TINTED[id]) return TINTED[id];
    const src = paintedImg(key, r), c = mk(src.width, src.height), x = c.getContext('2d');
    x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = `rgba(8,6,10,${dark})`; x.fillRect(0, 0, c.width, c.height);
    return (TINTED[id] = c);
  }
  if (!PAINT_TINT[r]) return IMG[key];
  const id = key + r; if (TINTED[id]) return TINTED[id];
  const src = IMG[key], c = mk(src.width, src.height), x = c.getContext('2d'); x.drawImage(src, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height), p = d.data, T = PAINT_TINT[r];
  for (let i = 0; i < p.length; i += 4) {
    if (!p[i + 3]) continue;
    const R = p[i], G = p[i + 1], B = p[i + 2], mx = Math.max(R, G, B), mn = Math.min(R, G, B), sat = mx ? (mx - mn) / mx : 0;
    let h = 0; if (mx !== mn) h = (mx === R ? (G - B) / (mx - mn) : mx === G ? 2 + (B - R) / (mx - mn) : 4 + (R - G) / (mx - mn)) * 60; if (h < 0) h += 360;
    const w = clamp((0.3 - sat) / 0.12, 0, 1); // how much this pixel is plain metal
    let nr = R, ng = G, nb = B;
    if (w > 0) { const l = clamp((0.3 * R + 0.59 * G + 0.11 * B) / 255 * 1.35, 0, 1); for (let k = 0; k < 3; k++) { const v = T.lo[k] + (T.hi[k] - T.lo[k]) * l; if (k === 0) nr = R + (v - R) * w; else if (k === 1) ng = G + (v - G) * w; else nb = B + (v - B) * w; } }
    else if (h > 190 && h < 310 && sat > 0.2) { // blue/violet: same brightness and strength, new hue
      const v = mx / 255, s2 = sat, hh = T.hue / 60, f = hh - Math.floor(hh), q = v * (1 - s2 * f), t2 = v * (1 - s2 * (1 - f)), o = v * (1 - s2);
      [nr, ng, nb] = [[v, t2, o], [q, v, o], [o, v, t2], [o, q, v], [t2, o, v], [v, o, q]][Math.floor(hh) % 6].map((u) => u * 255);
    }
    p[i] = nr; p[i + 1] = ng; p[i + 2] = nb;
  }
  x.putImageData(d, 0, 0);
  return (TINTED[id] = c);
}
let PAINT_R = null; // the rarity of each slot while drawing the painted knight
function paintPiece(x, V, name, pos, ang, size, dark = 0, flip = 1) {
  const P = partDef(V, name), [rx, ry, rw, rh] = P.rect, img = paintedImg(P.img || PAINTED[P.from || V].img, PAINT_R ? PAINT_R[PIECE_SLOT[name]] : 2, dark);
  const sc = size / (P.b ? Math.hypot(P.b[0] - P.a[0], P.b[1] - P.a[1]) : rh);
  x.save(); x.translate(pos[0], pos[1]); x.rotate(-ang + (P.rot || 0)); x.scale(sc * (P.sx || 1) * flip, sc); x.drawImage(img, rx, ry, rw, rh, -P.a[0], -P.a[1], rw, rh); x.restore();
}
// the painted knight, feet at (0, 0): view down / up / right, walk phase t, sword swing atk (as drawKnight)
function drawKnightPainted(x, view, t, atk = 0, R = null, B = null) {
  PAINT_R = R; PAINT_B = B;
  const L1 = 34, L2 = 33, BOOT = 13, HIP = -(L1 + L2 + BOOT), ph = t * TAU, side = view === 'right', V = view;
  const part = (name) => partDef(V, name);
  const piece = (name, pos, ang, size, dark, flip) => paintPiece(x, V, name, pos, ang, size ?? part(name).h, dark, flip);
  const limb = (name, a, b, dark) => paintPiece(x, V, name, a, Math.atan2(b[0] - a[0], b[1] - a[1]), Math.hypot(b[0] - a[0], b[1] - a[1]) * part(name).k, dark);
  x.fillStyle = 'rgba(0,0,0,0.32)'; x.beginPath(); x.ellipse(side ? 4 : 0, 0, side ? 26 : 30, 6, 0, 0, TAU); x.fill();
  const legs = [0, 1].map((k) => {
    const p = ph + k * Math.PI;
    if (side) {
      const a = 0.44 * Math.sin(p), bend = 0.12 + 0.75 * Math.max(0, Math.cos(p)), hip = [k ? -3 : 3, HIP], knee = at(hip, L1, a), ankle = at(knee, L2, a - bend);
      return { k, hip, knee, ankle, shinA: a - bend, bottom: ankle[1] + BOOT };
    }
    const lift = Math.max(0, Math.sin(p)), stride = Math.cos(p) * (view === 'down' ? 1 : -1), hip = [k ? 12 : -12, HIP];
    const knee = [hip[0], hip[1] + L1 * (1 - 0.28 * lift) + stride * 1.3], ankle = [hip[0], knee[1] + L2 * (1 - 0.5 * lift) + stride * 1.4];
    return { k, hip, knee, ankle, shinA: 0, bottom: ankle[1] + BOOT };
  });
  x.save(); x.translate(0, -Math.max(...legs.map((l) => l.bottom)));
  const H = HIP, S = HIP - 58, swing = Math.sin(ph);
  const leg = (l, dark = 0) => {
    limb('thigh', l.hip, l.knee, dark); limb('shin', l.knee, l.ankle, dark);
    piece('boot', [l.ankle[0], l.ankle[1] + (side ? 0 : 4)], l.shinA * 0.6, undefined, dark, l.k === 0 && !side ? -1 : 1);
  };
  const swoosh = (o, a0, a1, ccw) => { x.lineCap = 'round'; for (const [w, c] of [[14, 'rgba(255,255,255,0.14)'], [6, 'rgba(255,255,255,0.4)']]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.arc(o[0], o[1], 84, a0, a1, ccw); x.stroke(); } };
  if (side) {
    piece('cape', [-5, S - 2], 0.06 + Math.sin(ph * 2) * 0.06);
    const fs = [-2, S + 10], fa = atk === 1 ? -2.4 : atk === 2 ? 1.25 : 0.45 * swing;
    const fe = at(fs, 24, fa), fh = at(fe, 22, atk === 1 ? -2.9 : atk === 2 ? 1.45 : 0.45 * swing + 0.6);
    piece('sword', fh, atk === 1 ? -2.6 : atk === 2 ? 1.5 : 1.15 + 0.2 * swing, undefined, 0.2);
    limb('upperarm', fs, fe, 0.4); limb('forearm', fe, fh, 0.4);
    leg(legs[1], 0.4); leg(legs[0]);
    limb('torso', [1, S - 4], [2, H - 14]);
    piece('helmet', [2, S - 2], 0);
    const ns = [3, S + 10], ne = at(ns, 24, -0.2 * swing), nh = at(ne, 21, -0.2 * swing + 1.2);
    limb('upperarm', ns, ne); limb('forearm', ne, nh);
    piece('shield', [nh[0] + 8, nh[1] + 2], 0);
    if (atk === 2) swoosh(fs, -2.3, 0.35, false);
  } else if (view === 'down') {
    piece('cape', [0, S + 2], swing * 0.02); // behind him
    leg(legs[0]); leg(legs[1]);
    limb('torso', [0, S - 4], [0, H - 16]);
    const ss = [-30, S + 10];
    const se = atk === 1 ? [-40, S - 6] : atk === 2 ? [-20, S + 30] : [-35, S + 36 + swing];
    const sh = atk === 1 ? [-30, S - 26] : atk === 2 ? [-2, S + 44] : [-33, S + 58 + swing * 2.5];
    const swordArm = () => { piece('sword', [sh[0] - 1, sh[1] + 2], atk === 1 ? Math.PI - 0.35 : atk === 2 ? 0.8 : 0.18); limb('upperarm', ss, se); limb('forearm', se, sh); };
    if (atk !== 2) swordArm();
    piece('helmet', [0, S - 2], 0);
    limb('upperarm', [30, S + 10], [34, S + 34]);
    piece('shield', [31, S + 52 - swing * 1.5], 0);
    if (atk === 2) { swoosh(ss, -2.1, 0.7, false); swordArm(); }
  } else { // seen from behind: the shield and the slash are in front of him, so mostly hidden
    const ss = [30, S + 10];
    const se = atk === 1 ? [40, S - 6] : atk === 2 ? [20, S + 30] : [35, S + 36 + swing];
    const sh = atk === 1 ? [30, S - 26] : atk === 2 ? [2, S + 44] : [33, S + 58 + swing * 2.5];
    piece('shield', [-31, S + 48 - swing * 1.5], 0);
    if (atk === 2) { swoosh(ss, -1.0, 2.45, true); piece('sword', [sh[0] + 1, sh[1] + 2], -0.8); }
    leg(legs[0]); leg(legs[1]);
    limb('torso', [0, S - 4], [0, H - 16]);
    piece('cape', [0, S + 2], swing * 0.02);
    if (atk !== 2) { piece('sword', [sh[0] + 1, sh[1] + 2], atk === 1 ? Math.PI + 0.35 : -0.18); limb('upperarm', ss, se); limb('forearm', se, sh); }
    limb('upperarm', [-30, S + 10], [-35, S + 32]); limb('forearm', [-35, S + 32], [-33, S + 48]);
    piece('helmet', [0, S - 2], 0);
  }
  x.restore();
}

// ---- monsters, drawn the same way as the hero: flat-shaded puppets with real walk cycles.
// pose: 0 walking, 1 winding up an attack, 2/3 striking. Each is drawn with its feet at (0, 0).
function legRig(view, t, L1, L2, FOOT, hipX, hipY, swingA = 0.46) {
  const ph = t * TAU;
  const legs = [0, 1].map((k) => {
    const p = ph + k * Math.PI;
    if (view === 'right') {
      const a = swingA * Math.sin(p), bend = 0.12 + 0.8 * Math.max(0, Math.cos(p)), hip = [k ? -2 : 2, hipY];
      const knee = at(hip, L1, a), ankle = at(knee, L2, a - bend);
      return { k, hip, knee, ankle, bottom: ankle[1] + FOOT };
    }
    const lift = Math.max(0, Math.sin(p)), stride = Math.cos(p) * (view === 'down' ? 1 : -1), hip = [k ? hipX : -hipX, hipY];
    const knee = [hip[0], hip[1] + L1 * (1 - 0.3 * lift) + stride], ankle = [hip[0], knee[1] + L2 * (1 - 0.55 * lift) + stride];
    return { k, hip, knee, ankle, lift, bottom: ankle[1] + FOOT };
  });
  return { legs, drop: -Math.max(...legs.map((l) => l.bottom)) };
}
// a simple foot: side view points forward (+x)
function pFoot(x, view, [ax, ay], h, len, pal) {
  if (view === 'right') pShape(x, () => pPoly(x, [[ax - 5, ay - 3], [ax + 4, ay - 3], [ax + len, ay + h * 0.4], [ax + len, ay + h], [ax - 6, ay + h]]), pal, ax + 3);
  else pShape(x, () => pPoly(x, [[ax - 6, ay - 3], [ax + 6, ay - 3], [ax + 7, ay + h], [ax - 7, ay + h]]), pal, ax + 2);
}
// where an attacking arm's hand goes: raised behind the head, then swung forward and down
function attackArm(shoulder, pose, side, len) {
  const ang = pose === 1 ? (side ? -2.5 : Math.PI - 0.35) : pose >= 2 ? (side ? 1.3 : 0.5) : null;
  return ang === null ? null : at(shoulder, len, ang);
}

// Goblins: big heads, long ears, ragged cloth. look: skin, cloth, weapon (cleaver / sling / axe), hood, warlord
function drawGoblin(x, view, t, pose, G2) {
  const { legs, drop } = legRig(view, t, 20, 18, 7, 9, -45, 0.5);
  x.save(); x.translate(0, drop);
  const H = -45, S = H - 32, swing = Math.sin(t * TAU), SK = G2.skin, CL = G2.cloth, side = view === 'right';
  const leg = (l, f = 1) => { pLimb(x, l.hip, l.knee, 9, 8, dk(SK, f)); pLimb(x, l.knee, l.ankle, 8, 7, dk(SK, f)); pFoot(x, view, l.ankle, 7, 13, dk(['#4a3524', '#36261a'], f)); };
  const weapon = (hand, ang, f = 1) => {
    if (G2.weapon === 'sling') {
      const st = at(hand, 16, ang); x.strokeStyle = darken('#6b4a2c', f); x.lineWidth = 2; x.beginPath(); x.moveTo(hand[0], hand[1]); x.lineTo(st[0], st[1]); x.stroke();
      pDot(x, st[0], st[1], 4, darken('#8a8278', f));
    } else if (G2.weapon === 'axe') {
      pWeapon(x, { weapon: 'axe', blade: ['#a9b0b4', '#7d858a'] }, hand, ang, f);
    } else { // a rusty cleaver
      const end = at(hand, 26, ang), px = Math.cos(ang), py = -Math.sin(ang), b0 = at(hand, 8, ang);
      pLimb(x, at(hand, -4, ang), b0, 4, 4, dk(PUP.haft, f));
      pShape(x, () => pPoly(x, [[b0[0], b0[1]], [end[0], end[1]], [end[0] + px * 10, end[1] + py * 10], [b0[0] + px * 9, b0[1] + py * 9]]), dk(['#9a8a78', '#7a6a5a'], f), b0[0] + px * 5);
    }
  };
  const arm = (sh, hand, f = 1, w = 8) => { const el = [(sh[0] + hand[0]) / 2 + (side ? -2 : sh[0] < 0 ? -3 : 3), (sh[1] + hand[1]) / 2]; pLimb(x, sh, el, w, w - 1, dk(SK, f)); pLimb(x, el, hand, w - 1, w - 2, dk(SK, f)); pDot(x, hand[0], hand[1], w * 0.55, darken(SK[1], f)); };
  const body = (back) => {
    const pts = side ? [[-11, S + 2], [10, S + 2], [14, H + 4], [9, H + 12], [2, H + 7], [-5, H + 13], [-12, H + 6]]
      : [[-17, S + 2], [17, S + 2], [19, H + 4], [12, H + 12], [4, H + 7], [-4, H + 13], [-12, H + 7], [-19, H + 4]];
    pShape(x, () => pPoly(x, pts), CL, side ? 4 : 5);
    pRect(x, side ? -11 : -17, H - 4, side ? 24 : 34, 4, '#4a3524');
    if (G2.warlord) { // bone pauldrons and a skull on the belt
      const bone = ['#e3d9c3', '#b8ac93'];
      if (side) pShape(x, () => { x.beginPath(); x.ellipse(0, S + 4, 12, 8, 0, 0, TAU); }, bone, 3);
      else pShape(x, () => { x.beginPath(); x.ellipse(-18, S + 4, 11, 8, 0, 0, TAU); x.ellipse(18, S + 4, 11, 8, 0, 0, TAU); }, bone, 20);
      if (!back) { pShape(x, () => { x.beginPath(); x.ellipse(side ? 8 : 0, H - 2, 5, 4.5, 0, 0, TAU); }, bone, side ? 9 : 1); pDot(x, (side ? 8 : 0) - 2, H - 2.5, 1, '#2a2420'); pDot(x, (side ? 8 : 0) + 2, H - 2.5, 1, '#2a2420'); }
    }
  };
  const head = (hv) => {
    const c = S - 18;
    if (G2.hood) { // a ragged hood over the head
      if (hv === 'right') pShape(x, () => pPoly(x, [[-16, c + 14], [-14, c - 12], [0, c - 22], [14, c - 12], [20, c + 2], [14, c + 14]]), CL, 6);
      else pShape(x, () => pPoly(x, [[-19, c + 14], [-17, c - 10], [0, c - 23], [17, c - 10], [19, c + 14]]), CL, 4);
    }
    if (hv === 'right') {
      if (!G2.hood) pShape(x, () => pPoly(x, [[-6, c - 4], [-26, c - 12], [-8, c + 4]]), SK, -12);
      pShape(x, () => { x.beginPath(); x.ellipse(1, c, 15, 14, 0, 0, TAU); }, SK, 6);
      pShape(x, () => pPoly(x, [[10, c - 2], [24, c + 5], [11, c + 7]]), SK, 15);
      pDot(x, 8, c - 3, 3, '#f2d24a'); pDot(x, 9, c - 3, 1.4, '#1a1410');
      pRect(x, 4, c + 8, 9, 2, '#2a1a12'); pRect(x, 6, c + 7, 2, 2, '#efe6d0');
    } else if (hv === 'down') {
      if (!G2.hood) for (const s of [-1, 1]) pShape(x, () => pPoly(x, [[s * 12, c - 5], [s * 32, c - 14], [s * 13, c + 4]]), SK, s > 0 ? 18 : -100);
      pShape(x, () => { x.beginPath(); x.ellipse(0, c, 17, 15, 0, 0, TAU); }, SK, 4);
      for (const s of [-1, 1]) { pDot(x, s * 7, c - 3, 3.4, '#f2d24a'); pDot(x, s * 7, c - 2.5, 1.5, '#1a1410'); }
      pShape(x, () => pPoly(x, [[-2, c - 1], [2, c - 1], [0, c + 6]]), SK, 0);
      pRect(x, -8, c + 7, 16, 3, '#2a1a12'); pRect(x, -5, c + 7, 2, 2, '#efe6d0'); pRect(x, 3, c + 7, 2, 2, '#efe6d0');
      if (G2.warlord) { pRect(x, -12, c - 1, 6, 2, '#9a2a2a'); pRect(x, 6, c - 1, 6, 2, '#9a2a2a'); }
    } else {
      if (!G2.hood) for (const s of [-1, 1]) pShape(x, () => pPoly(x, [[s * 12, c - 5], [s * 32, c - 14], [s * 13, c + 4]]), SK, s > 0 ? 18 : -100);
      pShape(x, () => { x.beginPath(); x.ellipse(0, c, 17, 15, 0, 0, TAU); }, G2.hood ? CL : SK, 4);
    }
    if (G2.warlord) { // a horned iron helm
      const M = ['#5d6670', '#474e57'];
      for (const s of hv === 'right' ? [-1] : [-1, 1]) pShape(x, () => pPoly(x, [[s * 10, c - 10], [s * 24, c - 22], [s * 26, c - 36], [s * 16, c - 20], [s * 8, c - 15]]), ['#e8dcc0', '#c9b994'], s < 0 ? -30 : 20);
      pShape(x, () => { x.beginPath(); x.arc(hv === 'right' ? 1 : 0, c - 4, 16, Math.PI, 0); x.closePath(); }, M, 4);
      pRect(x, -16, c - 6, 32, 3, '#e0aa45');
    }
  };
  // arms: the weapon arm attacks; the other swings
  const reach = G2.weapon === 'sling' ? 1 : 1;
  if (side) {
    const fs = [-2, S + 6], fh = at(fs, 22, 0.5 * swing + 0.3);
    arm(fs, fh, 0.72); leg(legs[1], 0.72); leg(legs[0]);
    body(false); head('right');
    const ns = [2, S + 6], nh = attackArm(ns, pose, true, 24 * reach) || at(ns, 23, -0.5 * swing + 0.4);
    arm(ns, nh); weapon(nh, pose === 1 ? -2.4 : pose >= 2 ? 1.6 : 0.9 - 0.3 * swing);
  } else if (view === 'down') {
    const ls = [-16, S + 6], lh = attackArm(ls, pose, false, 24) || [-20, S + 28 + swing * 2];
    leg(legs[0]); leg(legs[1]); body(false);
    if (pose !== 1) { arm(ls, lh); weapon(lh, pose >= 2 ? 0.9 : 0.25); }
    arm([16, S + 6], [20, S + 28 - swing * 2]);
    head('down');
    if (pose === 1) { arm(ls, lh); weapon(lh, Math.PI - 0.2); }
  } else {
    weapon([20, S + 30 - swing * 2], -0.25);
    leg(legs[0]); leg(legs[1]); body(true);
    arm([-16, S + 6], [-20, S + 28 + swing * 2]); arm([16, S + 6], [20, S + 28 - swing * 2]);
    head('up');
  }
  x.restore();
}

// Skeletons: bone limbs, a rusty sword and a battered shield that blocks shots from the front
function drawSkeleton(x, view, t, pose) {
  const { legs, drop } = legRig(view, t, 27, 25, 6, 10, -58, 0.4);
  x.save(); x.translate(0, drop);
  const H = -58, S = H - 50, swing = Math.sin(t * TAU), B = ['#e3d9c3', '#b8ac93'], side = view === 'right';
  const L = { weapon: 'sword', blade: ['#9a8a78', '#7a6a5a'], hilt: PUP.leather, shield: 'round', face: ['#5a4632', '#463627'], rim: ['#6e5a48', '#56463a'], shieldR: 0 };
  const leg = (l, f = 1) => { pLimb(x, l.hip, l.knee, 6, 5, dk(B, f)); pLimb(x, l.knee, l.ankle, 5, 4, dk(B, f)); pDot(x, l.knee[0], l.knee[1], 4, darken(B[0], f)); pFoot(x, view, l.ankle, 5, 12, dk(B, f)); };
  const arm = (sh, hand, f = 1) => { const el = [(sh[0] + hand[0]) / 2 + (side ? -2 : sh[0] < 0 ? -3 : 3), (sh[1] + hand[1]) / 2]; pLimb(x, sh, el, 5, 5, dk(B, f)); pLimb(x, el, hand, 5, 4, dk(B, f)); pDot(x, el[0], el[1], 3.4, darken(B[0], f)); pDot(x, hand[0], hand[1], 4, darken(B[1], f)); };
  const ribs = (w) => { // spine, ribcage and pelvis
    pLimb(x, [0, S + 4], [0, H - 2], 5, 5, B);
    for (let i = 0; i < 4; i++) { const y = S + 8 + i * 8, ww = w - i * 2; pLimb(x, [side ? -ww * 0.4 : -ww, y], [side ? ww * 0.6 : ww, y + 2], 4, 4, B); }
    pShape(x, () => pPoly(x, side ? [[-8, H - 6], [9, H - 6], [7, H + 3], [-6, H + 3]] : [[-13, H - 6], [13, H - 6], [9, H + 4], [-9, H + 4]]), B, side ? 3 : 4);
  };
  const skull = (hv) => {
    const c = S - 16;
    pShape(x, () => { x.beginPath(); x.ellipse(hv === 'right' ? 2 : 0, c, 14, 14, 0, 0, TAU); }, B, hv === 'right' ? 7 : 4);
    if (hv === 'up') return;
    pShape(x, () => pPoly(x, hv === 'right' ? [[0, c + 6], [14, c + 6], [12, c + 16], [2, c + 16]] : [[-8, c + 7], [8, c + 7], [6, c + 16], [-6, c + 16]]), B, hv === 'right' ? 9 : 2);
    const eyes = hv === 'right' ? [8] : [-5, 5];
    for (const e of eyes) { pShape(x, () => { x.beginPath(); x.ellipse(e, c - 1, 4, 4.5, 0, 0, TAU); }, ['#1c1814', '#1c1814']); pDot(x, e, c - 1, 1.3, '#ff6a4a'); }
    for (let i = -1; i <= 1; i++) pRect(x, (hv === 'right' ? 7 : 0) + i * 3 - 0.5, c + 9, 1, 5, '#6a5f50');
  };
  if (side) {
    const fs = [-2, S + 4], fh = attackArm(fs, pose, true, 30) || at(fs, 30, 0.45 * swing + 0.4);
    arm(fs, fh, 0.72); pWeapon(x, L, fh, pose === 1 ? -2.4 : pose >= 2 ? 1.5 : 1.0 + 0.2 * swing, 0.85);
    leg(legs[1], 0.72); leg(legs[0]); ribs(13); skull('right');
    const ns = [2, S + 4], nh = at(at(ns, 18, -0.2 * swing), 15, -0.2 * swing + 1.2);
    arm(ns, nh); pShield(x, L, nh[0] + 5, nh[1] + 1, 36, 36);
  } else if (view === 'down') {
    const ss = [-17, S + 4], sh = attackArm(ss, pose, false, 30) || [-21, S + 34 + swing * 2];
    leg(legs[0]); leg(legs[1]); ribs(15);
    if (pose !== 1) { arm(ss, sh); pWeapon(x, L, sh, pose >= 2 ? 0.8 : 0.2); }
    skull('down');
    if (pose === 1) { arm(ss, sh); pWeapon(x, L, sh, Math.PI - 0.2); }
    arm([17, S + 4], [22, S + 26]); pShield(x, L, 22, S + 36, 40, 40);
  } else {
    pShield(x, L, -22, S + 36, 40, 40, true);
    leg(legs[0]); leg(legs[1]); ribs(15);
    arm([17, S + 4], [21, S + 34 - swing * 2]); pWeapon(x, L, [21, S + 34 - swing * 2], -0.2);
    arm([-17, S + 4], [-22, S + 26]); skull('up');
  }
  x.restore();
}

// Ghosts: a hooded shroud that trails into tatters, hollow eyes, reaching hands.
// look: robe colours, eye colour, banshee (long hair and a screaming mouth), wraith (claws)
function drawGhost(x, view, t, pose, GL) {
  const ph = t * TAU, side = view === 'right', R0 = GL.robe, top = -128, waist = -70;
  const bob = Math.sin(ph) * 3;
  x.save(); x.translate(0, bob - 6);
  const hem = (y0) => { // the tattered hem waves as it floats
    const pts = [];
    for (let i = 0; i <= 6; i++) { const u = i / 6, xx = lerp(-24, 24, u) * (side ? 0.8 : 1) + (side ? -6 : 0); pts.push([xx, y0 + (i % 2 ? -10 : 0) + Math.sin(ph * 2 + i) * 3]); }
    return pts;
  };
  const robe = () => {
    const h = hem(0).reverse();
    pShape(x, () => pPoly(x, [[side ? -12 : -18, top + 34], [side ? 12 : 18, top + 34], [side ? 18 : 26, waist], ...h, [side ? -26 : -26, waist]]), R0, side ? 6 : 6);
  };
  const handPos = (s) => {
    if (pose === 1) return side ? [10, top + 20] : [s * 30, top + 12];
    if (pose >= 2) return side ? [40, top + 50] : [s * 22, top + 66];
    return side ? [24 + Math.sin(ph) * 4, top + 62] : [s * 28, top + 56 + Math.sin(ph + s) * 4];
  };
  const arm = (s, f = 1) => {
    const sh = side ? [2, top + 40] : [s * 16, top + 40], hd = handPos(s);
    pLimb(x, sh, hd, 10, 6, dk(R0, f));
    const claw = GL.wraith ? ['#cfc6e8', '#a59cc4'] : dk(R0, f * 1.1);
    for (let k = -1; k <= 1; k++) pLimb(x, hd, [hd[0] + (side ? 6 : s * 4) + k * 2, hd[1] + 6 + Math.abs(k)], 2.5, 1.5, claw);
  };
  if (GL.banshee && view !== 'down') for (let i = 0; i < 4; i++) pLimb(x, [i * 4 - 6, top + 10], [i * 6 - 20 + Math.sin(ph + i) * 6 - (side ? 14 : 0), top + 70 + i * 4], 8, 3, GL.hair);
  if (side) arm(-1, 0.75);
  robe();
  // the hood and face
  const c = top + 20;
  pShape(x, () => { x.beginPath(); x.ellipse(side ? 2 : 0, c, 18, 20, 0, 0, TAU); }, R0, side ? 8 : 5);
  if (view !== 'up') {
    pShape(x, () => { x.beginPath(); x.ellipse(side ? 8 : 0, c + 3, side ? 9 : 12, 13, 0, 0, TAU); }, ['#141018', '#141018']);
    for (const e of side ? [11] : [-5, 5]) { x.save(); x.shadowColor = GL.eye; x.shadowBlur = 6; pDot(x, e, c, 2.6, GL.eye); x.restore(); }
    if (GL.banshee) pShape(x, () => { x.beginPath(); x.ellipse(side ? 11 : 0, c + 10, 3.5, pose ? 6 : 4, 0, 0, TAU); }, ['#3a0f22', '#3a0f22']);
  }
  if (GL.banshee && view === 'down') for (const s of [-1, 1]) for (let i = 0; i < 2; i++) pLimb(x, [s * 14, c - 6], [s * (22 + i * 6) + Math.sin(ph + i) * 4, c + 56 + i * 10], 7, 3, GL.hair);
  if (GL.banshee) pShape(x, () => { x.beginPath(); x.arc(side ? 2 : 0, c - 6, 17, Math.PI, 0); x.closePath(); }, GL.hair, 4);
  if (side) arm(1); else { arm(-1); arm(1); }
  x.restore();
}
// draw a vector character into an atlas laid out like the sprite sheets (A1-A3 / B1-B3 get attack poses 1-3) (cells of 236 source px at scale 0.8)
function vectorAtlas(draw) {
  const s = 0.8, c = ATLAS.cell[s], cell = c / s, out = mk(c * ATLAS.cols, c * Math.ceil(FRAME_NAMES.length / ATLAS.cols)), x = out.getContext('2d');
  FRAME_NAMES.forEach((n, i) => {
    const m = /^(down|up|right|left)(\d)$/.exec(n), view = m ? m[1] : n[0] === 'A' ? 'down' : 'right';
    x.save(); x.translate((i % ATLAS.cols) * c, Math.floor(i / ATLAS.cols) * c);
    x.beginPath(); x.rect(0, 0, c, c); x.clip();
    x.scale(s, s); x.translate(cell / 2, cell - ATLAS.foot);
    if (view === 'left') x.scale(-1, 1);
    draw(x, view === 'left' ? 'right' : view, m ? +m[2] / 6 : 0, m ? 0 : +n[1]);
    x.restore();
  });
  return out;
}
// a gear icon, drawn with the same pieces as the knight
function itemIcon(it, size) {
  const c = mk(size, size), x = c.getContext('2d'), L = heroLook({ [it.slot]: it });
  x.scale(size / 100, size / 100); x.translate(50, 50);
  if (it.slot === 'helmet') { x.translate(0, -12); x.scale(1.35, 1.35); pHelm(x, L, 'down', 0); }
  else if (it.slot === 'armour') {
    pShape(x, () => pPoly(x, [[-30, -30], [30, -30], [24, 38], [-24, 38]]), L.torsoPal, 6);
    pShape(x, () => pPoly(x, [[-12, -20], [12, -20], [14, 42], [-14, 42]]), L.cloth, 2);
    if (L.emblem) pShape(x, () => pPoly(x, [[0, -8], [6, 2], [0, 14], [-6, 2]]), PUP.gold, 0.5);
    const pal = L.torso === 'plate' ? L.torsoPal : PUP.leather;
    pShape(x, () => { x.beginPath(); x.ellipse(-28, -28, 16, 13, 0, 0, TAU); x.ellipse(28, -28, 16, 13, 0, 0, TAU); }, pal, 30);
  } else if (it.slot === 'boots') {
    for (const ox of [-14, 12]) {
      if (L.greaves) pLimb(x, [ox, -34], [ox, 10], 18, 16, L.greaves);
      pShape(x, () => pPoly(x, [[ox - 10, 4], [ox + 8, 4], [ox + 24, 22], [ox + 24, 32], [ox - 12, 32]]), L.boots, ox + 6);
    }
  } else if (it.slot === 'weapon') pWeapon(x, L, it.base === 'spear' ? [-20, 20] : [-24, 26], 2.36);
  else if (it.slot === 'shield') pShield(x, L, 0, it.base === 'round' ? 0 : -6, 66, 86);
  else {
    const gem = RPAL.gem[it.r];
    if (it.base === 'ring') { x.lineWidth = 9; x.strokeStyle = PUP.gold[0]; x.beginPath(); x.arc(0, 10, 24, 0, TAU); x.stroke(); pShape(x, () => pPoly(x, [[0, -30], [12, -16], [0, -4], [-12, -16]]), [gem, darken(gem, 0.7)], 0); }
    else { x.lineWidth = 4; x.strokeStyle = PUP.gold[1]; x.beginPath(); x.arc(0, -14, 28, 0.2, Math.PI - 0.2); x.stroke(); pShape(x, () => pPoly(x, [[0, 6], [14, 22], [0, 42], [-14, 22]]), [gem, darken(gem, 0.7)], 0); pDot(x, 0, 8, 5, PUP.gold[0]); }
  }
  return c;
}
// the hero's sheet, plus the same frames with his sword raised (atk[0]) and mid-slash (atk[1])
// When the painted parts are loaded the hero is the painted knight (one look, built once);
// otherwise he is drawn in code and his gear shows on him.
// Painted sheets are kept per combination of slot rarities, so re-equipping a look is instant.
const PAINTED_SHEETS = {};
const heroSheet = (gear) => {
  if (paintedReady()) {
    const R = {}; for (const s of ['helmet', 'armour', 'boots', 'weapon', 'shield']) R[s] = gear[s] ? gear[s].r : 0;
    const B = { helmet: gear.helmet ? gear.helmet.base : 'cap', weapon: gear.weapon ? gear.weapon.base : 'sword', shield: gear.shield ? gear.shield.base : 'round' };
    const key = Object.values(R).join('') + Object.values(B).join(',');
    if (!PAINTED_SHEETS[key]) {
      const S = makeSheet('knight', 0.8, vectorAtlas((x, v, t) => drawKnightPainted(x, v, t, 0, R, B)));
      S.atk = [1, 2].map((a) => ({ ...S, img: vectorAtlas((x, v, t) => drawKnightPainted(x, v, t, a, R, B)) }));
      PAINTED_SHEETS[key] = S;
    }
    return PAINTED_SHEETS[key];
  }
  const L = heroLook(gear), S = makeSheet('knight', 0.8, vectorAtlas((x, v, t) => drawKnight(x, v, t, L)));
  S.atk = [1, 2].map((a) => ({ ...S, img: vectorAtlas((x, v, t) => drawKnight(x, v, t, L, a)) }));
  return S;
};

// hearts for the HUD (and, scaled up, the Thornheart itself), drawn as smooth shapes
const HEARTS = {};
function heartPath(x, s) {
  x.beginPath(); x.moveTo(0.5 * s, 0.92 * s);
  x.bezierCurveTo(0.12 * s, 0.64 * s, -0.04 * s, 0.4 * s, 0.1 * s, 0.2 * s);
  x.bezierCurveTo(0.22 * s, 0.02 * s, 0.44 * s, 0.04 * s, 0.5 * s, 0.24 * s);
  x.bezierCurveTo(0.56 * s, 0.04 * s, 0.78 * s, 0.02 * s, 0.9 * s, 0.2 * s);
  x.bezierCurveTo(1.04 * s, 0.4 * s, 0.88 * s, 0.64 * s, 0.5 * s, 0.92 * s); x.closePath();
}
function heartCanvas(top, bottom, kind, size = 40) {
  const c = mk(size, size), x = c.getContext('2d'), pad = size * 0.06, s = size - pad * 2;
  x.translate(pad, pad);
  heartPath(x, s); x.fillStyle = '#16080b'; x.fill();
  x.lineWidth = s * 0.08; x.strokeStyle = '#16080b'; x.stroke();
  const fillPart = (clipHalf) => {
    x.save(); heartPath(x, s); x.clip();
    if (clipHalf) { x.beginPath(); x.rect(0, 0, s / 2, s); x.clip(); }
    const g = x.createLinearGradient(0, 0, 0, s); g.addColorStop(0, top); g.addColorStop(1, bottom); x.fillStyle = g; x.fillRect(0, 0, s, s);
    x.fillStyle = 'rgba(255,255,255,0.45)'; x.beginPath(); x.ellipse(s * 0.28, s * 0.3, s * 0.1, s * 0.06, -0.6, 0, TAU); x.fill();
    x.restore();
  };
  if (kind === 'empty') { x.save(); heartPath(x, s); x.clip(); x.fillStyle = '#3a1519'; x.fillRect(0, 0, s, s); x.restore(); }
  else { if (kind === 'half') { x.save(); heartPath(x, s); x.clip(); x.fillStyle = '#3a1519'; x.fillRect(0, 0, s, s); x.restore(); } fillPart(kind === 'half'); }
  return c;
}
function buildHearts() {
  HEARTS.full = heartCanvas('#ff5a62', '#b0161f', 'full');
  HEARTS.half = heartCanvas('#ff5a62', '#b0161f', 'half');
  HEARTS.empty = heartCanvas('#3a1519', '#3a1519', 'empty');
  HEARTS.boss = heartCanvas('#c0263a', '#4a0610', 'full', 160);
  HEARTS.bossWhite = silhouette(HEARTS.boss, '#fff');
}

// ===================================================================== audio (synthesised)
const SFX = {
  ac: null, on: store('thornbound_sound') !== 'off', last: {},
  init() {
    if (this.ac) { if (this.ac.state === 'suspended') this.ac.resume(); return; }
    try { this.ac = new (window.AudioContext || window.webkitAudioContext)(); this.master = this.ac.createGain(); this.master.gain.value = 0.32; this.master.connect(this.ac.destination);
      const n = this.ac.sampleRate; this.nbuf = this.ac.createBuffer(1, n, n); const d = this.nbuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { this.ac = null; }
  },
  tone(f0, f1, dur, type = 'square', vol = 0.2, delay = 0) {
    const a = this.ac; if (!a || !this.on) return; const t = a.currentTime + delay;
    const o = a.createOscillator(), g = a.createGain(); o.type = type;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.03);
  },
  noise(dur, vol = 0.25, freq = 1400, delay = 0) {
    const a = this.ac; if (!a || !this.on) return; const t = a.currentTime + delay;
    const s = a.createBufferSource(); s.buffer = this.nbuf; const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq;
    const g = a.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.03);
  },
  play(name) {
    if (!this.ac || !this.on) return;
    const now = performance.now(); if (now - (this.last[name] || 0) < 35) return; this.last[name] = now;
    switch (name) {
      case 'shoot': this.tone(880, 520, 0.08, 'triangle', 0.12); break;
      case 'splash': this.noise(0.06, 0.06, 2600); break;
      case 'hit': this.noise(0.08, 0.18, 1800); this.tone(220, 120, 0.07, 'square', 0.06); break;
      case 'kill': this.noise(0.22, 0.25, 900); this.tone(180, 50, 0.2, 'sawtooth', 0.1); break;
      case 'hurt': this.tone(300, 80, 0.25, 'sawtooth', 0.22); this.noise(0.2, 0.2, 700); break;
      case 'crystal': this.tone(1320, 1320, 0.06, 'sine', 0.14); this.tone(1980, 1980, 0.09, 'sine', 0.1, 0.05); break;
      case 'heart': this.tone(520, 780, 0.15, 'sine', 0.18); break;
      case 'door': this.noise(0.35, 0.3, 300); this.tone(90, 60, 0.3, 'triangle', 0.2); break;
      case 'slash': this.noise(0.1, 0.16, 3200); break;
      case 'clang': this.tone(1400, 900, 0.12, 'square', 0.07); this.noise(0.08, 0.12, 5000); break;
      case 'throw': this.tone(600, 300, 0.1, 'triangle', 0.08); break;
      case 'cast': this.tone(400, 900, 0.25, 'sine', 0.08); break;
      case 'orb': this.tone(300, 200, 0.12, 'sine', 0.07); break;
      case 'levelup': [523, 659, 784, 1046].forEach((f, i) => this.tone(f, f, 0.18, 'triangle', 0.16, i * 0.08)); break;
      case 'item': [392, 523, 659, 784, 1046].forEach((f, i) => this.tone(f, f * 1.01, 0.22, 'sine', 0.16, i * 0.07)); break;
      case 'buy': this.tone(988, 988, 0.06, 'square', 0.08); this.tone(1318, 1318, 0.12, 'square', 0.08, 0.06); break;
      case 'deny': this.tone(160, 140, 0.15, 'square', 0.1); break;
      case 'roar': this.tone(140, 45, 0.9, 'sawtooth', 0.22); this.noise(0.8, 0.22, 500); break;
      case 'boom': this.noise(0.6, 0.4, 600); this.tone(110, 30, 0.6, 'sine', 0.3); break;
      case 'dash': this.noise(0.3, 0.2, 1200); this.tone(200, 90, 0.3, 'sawtooth', 0.1); break;
      case 'select': this.tone(660, 660, 0.04, 'square', 0.06); break;
      case 'descend': [392, 330, 262, 196].forEach((f, i) => this.tone(f, f * 0.98, 0.3, 'triangle', 0.15, i * 0.12)); break;
      case 'die': [330, 262, 196, 131].forEach((f, i) => this.tone(f, f * 0.9, 0.4, 'sawtooth', 0.12, i * 0.18)); break;
      case 'feat': [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, f, 0.16, 'square', 0.07, i * 0.06)); break;
      case 'spike': this.noise(0.15, 0.25, 2200); this.tone(500, 160, 0.15, 'square', 0.08); break;
      case 'win': [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => this.tone(f, f, 0.3, 'triangle', 0.16, i * 0.12)); break;
    }
  },
};

// ===================================================================== in-run upgrades
const SKILL_INFO = {
  split: { name: 'Split Shard', icon: '⁂', max: 3, desc: (l) => `Fire ${l + 1} shards in a spread` },
  pierce: { name: 'Piercing Shard', icon: '➵', max: 3, desc: (l) => `Shards pass through ${l} foe${l > 1 ? 's' : ''}` },
  homing: { name: 'Seeking Runes', icon: '◎', max: 3, desc: (l) => `Shards curve toward foes${l > 1 ? ' (stronger)' : ''}` },
  orbit: { name: 'Orbiting Crystal', icon: '✧', max: 3, desc: (l) => `${l} crystal${l > 1 ? 's' : ''} circle you, cutting foes and blocking shots` },
  mantle: { name: 'Thorn Mantle', icon: '✺', max: 3, desc: (l) => `When hurt, burst ${6 + l * 2} thorns` },
  bounce: { name: 'Ricochet', icon: '↯', max: 2, desc: (l) => `Shards bounce off walls ${l} time${l > 1 ? 's' : ''}` },
  vamp: { name: 'Blood Rune', icon: '♥︎', max: 3, desc: (l) => `Heal ½ heart every ${16 - l * 4} kills` },
  frost: { name: 'Frost Shards', icon: '❅', max: 3, desc: (l) => `${l * 20}% chance to slow foes` },
  rear: { name: 'Back Shard', icon: '⇄', max: 1, desc: () => 'Also fire a shard behind you' },
};
const skillUnlocked = (id) => !SKILL_LOCK[id] || SAVE.feats[SKILL_LOCK[id]];
const STAT_UPS = {
  dmg: { name: 'Keen Shards', icon: '⚔︎', desc: '+0.8 damage', apply: (p) => { p.dmg += 0.8; }, diff: (p) => [['DMG', fmt(p.dmg), fmt(p.dmg + 0.8)]] },
  rate: { name: 'Quick Hand', icon: '⚡︎', desc: 'Fire 15% faster', ok: (p) => p.fireDelay > 0.14, apply: (p) => { p.fireDelay *= 0.85; }, diff: (p) => [['RATE', fmt(1 / p.fireDelay), fmt(1 / (p.fireDelay * 0.85))]] },
  speed: { name: 'Wind Step', icon: '≫', desc: '+12% move speed', ok: (p) => p.speed < 190, apply: (p) => { p.speed *= 1.12; }, diff: (p) => [['SPD', fmt(p.speed / 100, 2), fmt(p.speed * 1.12 / 100, 2)]] },
  range: { name: 'Far Sight', icon: '◬', desc: '+25% range, faster shards', apply: (p) => { p.range *= 1.25; p.shotSpeed *= 1.1; }, diff: (p) => [['RANGE', fmt(p.range / 32), fmt(p.range * 1.25 / 32)]] },
  heart: { name: 'Heart Vessel', icon: '❤︎', desc: '+1 heart and heal it', ok: (p) => p.maxHp < 24, apply: (p) => { p.maxHp += 2; p.hp = Math.min(p.maxHp, p.hp + 2); }, diff: (p) => [['HP', p.maxHp / 2, p.maxHp / 2 + 1]] },
  luck: { name: 'Lucky Bone', icon: '☘︎', desc: '+1 luck: more drops', apply: (p) => { p.luck += 1; }, diff: (p) => [['LUCK', p.luck, p.luck + 1]] },
};
function upgradeFor(id) {
  const p = G.player;
  if (STAT_UPS[id]) { const s = STAT_UPS[id]; return { id, name: s.name, icon: s.icon, desc: s.desc, lvText: 'Stat', diff: s.diff(p) }; }
  const s = SKILL_INFO[id], l = p.skills[id] || 0;
  return { id, name: s.name, icon: s.icon, desc: s.desc(l + 1), lvText: l ? `Lv ${l} → ${l + 1}` : 'New', diff: [] };
}
function availableUpgrades(kind) {
  const p = G.player, out = [];
  if (kind !== 'skill') for (const id in STAT_UPS) if (!STAT_UPS[id].ok || STAT_UPS[id].ok(p)) out.push(id);
  if (kind !== 'stat') for (const id in SKILL_INFO) if (skillUnlocked(id) && (p.skills[id] || 0) < SKILL_INFO[id].max) out.push(id);
  return out;
}
function rollChoices(n) {
  const skills = shuffle(availableUpgrades('skill')), all = shuffle(availableUpgrades());
  const out = [];
  if (skills.length) out.push(skills[0]);
  for (const id of all) { if (out.length >= n) break; if (!out.includes(id)) out.push(id); }
  return shuffle(out);
}
function applyUpgrade(id) {
  const p = G.player;
  if (STAT_UPS[id]) STAT_UPS[id].apply(p);
  else p.skills[id] = (p.skills[id] || 0) + 1;
}

// ===================================================================== loot and gear
// Gear is found in the dungeon and lost when you fall; the hero's level stays. Six slots, four
// rarities. Each piece has a main stat from its type and one extra stat per rarity step.
const RARITY = [
  { name: 'Common', color: '#cfc8b8', mul: 1, prefix: ['Plain', 'Sturdy', 'Worn'] },
  { name: 'Rare', color: '#5ab0ff', mul: 1.6, prefix: ['Fine', 'Tempered', 'Keen'] },
  { name: 'Epic', color: '#c47bff', mul: 2.3, prefix: ['Runed', 'Gloomforged', 'Warden\'s'] },
  { name: 'Legendary', color: '#ffb547', mul: 3.2, prefix: ['Thornbound', 'Kingsbane', 'Starfallen'] },
];
const SLOTS = ['helmet', 'armour', 'boots', 'weapon', 'shield', 'trinket'];
const SLOT_NAME = { helmet: 'Helmet', armour: 'Armour', boots: 'Boots', weapon: 'Weapon', shield: 'Shield', trinket: 'Trinket' };
// gear types per slot: main stats at common rarity (minR: rarest types only drop at that rarity or better)
const BASES = {
  helmet: [{ id: 'cap', name: 'Ragged Hood', st: { hp: 1 } }, { id: 'helm', name: 'Death Helm', st: { hp: 2 } },
    { id: 'horned', name: 'Horned Helm', st: { hp: 1, dmg: 0.3 } }, { id: 'crown', name: 'Crown of Thorns', st: { hp: 2, crit: 4 }, minR: 2 }],
  armour: [{ id: 'tunic', name: 'Padded Tunic', st: { hp: 1, speed: 2 } }, { id: 'mail', name: 'Mail Hauberk', st: { hp: 2 } },
    { id: 'plate', name: 'Plate Cuirass', st: { hp: 3, block: 3 }, minR: 1 }],
  boots: [{ id: 'boots', name: 'Leather Boots', st: { speed: 5 } }, { id: 'greaves', name: 'Iron Greaves', st: { speed: 3, hp: 1 } }],
  weapon: [{ id: 'sword', name: 'Sword', st: { dmg: 0.5, rate: 5 } }, { id: 'axe', name: 'Axe', st: { dmg: 0.9 } },
    { id: 'spear', name: 'Spear', st: { dmg: 0.4, range: 15 } }],
  shield: [{ id: 'round', name: 'Round Shield', st: { block: 6 } }, { id: 'kite', name: 'Kite Shield', st: { block: 8 } },
    { id: 'tower', name: 'Tower Shield', st: { block: 10, hp: 1 }, minR: 1 }],
  trinket: [{ id: 'ring', name: 'Ring', st: { crit: 5 } }, { id: 'amulet', name: 'Amulet', st: { luck: 1, xp: 10 } }],
};
// extra stats rolled onto rare and better gear (common-rarity size), and how each stat reads
const AFFIX = { dmg: 0.35, rate: 5, range: 10, hp: 1, speed: 4, block: 4, crit: 4, luck: 1, xp: 8 };
const STAT = {
  dmg: { name: 'Damage', show: (v) => `+${fmt(v)}`, w: 10 }, rate: { name: 'Fire rate', show: (v) => `+${v}%`, w: 1 },
  range: { name: 'Range', show: (v) => `+${v}%`, w: 0.4 }, hp: { name: 'Hearts', show: (v) => `+${fmt(v / 2)}`, w: 4 },
  speed: { name: 'Speed', show: (v) => `+${v}%`, w: 1 }, block: { name: 'Block', show: (v) => `${v}%`, w: 1.2 },
  crit: { name: 'Critical', show: (v) => `${v}%`, w: 1.2 }, luck: { name: 'Luck', show: (v) => `+${v}`, w: 5 },
  xp: { name: 'Experience', show: (v) => `+${v}%`, w: 0.5 },
};
const roundStat = (k, v) => (k === 'dmg' ? Math.round(v * 10) / 10 : Math.max(1, Math.round(v)));
function rollRarity(floor, luck, min = 0) {
  const w = [Math.max(20, 62 - 9 * (floor - 1) - luck * 3), 27 + 3 * (floor - 1), 9 + 4 * (floor - 1) + luck, 2 + 2 * (floor - 1) + luck * 0.5];
  let r = Math.random() * w.reduce((a, b) => a + b, 0), i = 0;
  while (r > w[i]) r -= w[i++];
  i = Math.max(min, i);
  if (i >= 3 && !SAVE.feats.victory) i = 2; // legendary gear unlocks with the Unbound feat
  if (i >= 2 && !SAVE.feats.warlord) i = 1; // epic gear with Warlord's Bane
  return i;
}
function rollItem(floor, luck = 0, min = 0) {
  const r = rollRarity(floor, luck, min), slot = pick(SLOTS);
  const base = pick(BASES[slot].filter((b) => (b.minR || 0) <= r)), R = RARITY[r], fl = 1 + 0.12 * (floor - 1);
  const stats = {};
  for (const [k, v] of Object.entries(base.st)) stats[k] = roundStat(k, v * R.mul * fl);
  const extras = shuffle(Object.keys(AFFIX).filter((k) => !(k in stats))).slice(0, r);
  for (const k of extras) stats[k] = roundStat(k, AFFIX[k] * (0.6 + 0.4 * R.mul) * fl);
  return { slot, base: base.id, r, stats, name: `${pick(R.prefix)} ${base.name}` };
}
// what every run starts in
const starterGear = () => ({
  helmet: { slot: 'helmet', base: 'cap', r: 0, stats: {}, name: 'Tattered Hood', starter: true },
  armour: { slot: 'armour', base: 'tunic', r: 0, stats: {}, name: 'Padded Tunic', starter: true },
  boots: { slot: 'boots', base: 'boots', r: 0, stats: {}, name: 'Old Boots', starter: true },
  weapon: { slot: 'weapon', base: 'sword', r: 0, stats: { dmg: 0.2 }, name: 'Rusty Sword', starter: true },
  shield: { slot: 'shield', base: 'round', r: 0, stats: { block: 3 }, name: 'Wooden Shield', starter: true },
});
const itemScore = (it) => (it ? Object.entries(it.stats).reduce((s, [k, v]) => s + v * STAT[k].w, 0) + it.r * 2 : -1);
const BAG_MAX = 8;
// add or remove an item's stats on the player (sign +1 / -1)
function applyItem(p, it, sign) {
  for (const [k, v] of Object.entries(it.stats)) {
    if (k === 'dmg') p.dmg += sign * v;
    else if (k === 'rate') p.fireDelay *= sign > 0 ? 1 / (1 + v / 100) : 1 + v / 100;
    else if (k === 'range') p.range *= sign > 0 ? 1 + v / 100 : 1 / (1 + v / 100);
    else if (k === 'speed') p.speed *= sign > 0 ? 1 + v / 100 : 1 / (1 + v / 100);
    else if (k === 'hp') { p.maxHp += sign * v; p.hp = sign > 0 ? p.hp + v : clamp(p.hp, 1, p.maxHp); }
    else if (k === 'block') p.block += sign * v;
    else if (k === 'crit') p.crit += sign * v;
    else if (k === 'luck') p.luck += sign * v;
    else if (k === 'xp') p.xpBonus += sign * v;
  }
}
function equip(it) {
  const p = G.player, old = p.gear[it.slot];
  if (old) applyItem(p, old, -1);
  p.gear[it.slot] = it; applyItem(p, it, 1);
  p.bag = p.bag.filter((b) => b !== it);
  if (old && !old.starter) { if (p.bag.length < BAG_MAX) p.bag.push(old); else dropGear(old, p.x, p.y + 14); }
  G.sheet = heroSheet(p.gear);
}
function dropGear(item, x, y) {
  const [px, py] = solidAt(G.room, x, y) ? nearestFree(G.room, x, y) : [x, y];
  G.room.pickups.push({ type: 'gear', item, x: px, y: py, vx: rand(-40, 40), vy: rand(-40, 40), z: 0, vz: 80, t: 0, delay: 0.5 });
}
// walking over gear: better than what you wear goes straight on, the rest into the bag
function takeGear(k) {
  const p = G.player, it = k.item, R = RARITY[it.r], line = Object.entries(it.stats).map(([s, v]) => `${STAT[s].name} ${STAT[s].show(v)}`).join(' · ');
  if (itemScore(it) > itemScore(p.gear[it.slot])) { equip(it); G.toasts.push({ text: `Equipped ${it.name}`, sub: line, color: R.color, t: 0 }); }
  else if (p.bag.length < BAG_MAX) { p.bag.push(it); G.toasts.push({ text: `${it.name} → bag`, sub: 'Pause ▸ Gear to equip', color: R.color, t: 0 }); }
  else { if (!k.warned) { k.warned = true; G.texts.push({ x: k.x, y: k.y - 20, t: 1.2, text: 'Bag full', color: '#ff9a7a' }); } return false; }
  SFX.play('item');
  for (let i = 0; i < 16; i++) part(k.x, k.y - 6, rand(-60, 60), rand(-90, 0), rand(0.3, 0.7), R.color, 2, 60);
  return true;
}

// ---- the hero's level, kept between runs
const LV_CAP = 50;
const heroHearts = (lv) => (lv >= 10 ? 2 : 0) + (lv >= 25 ? 2 : 0) + (lv >= 50 ? 2 : 0); // extra max hp from level
const heroDmg = (lv) => 0.06 * (lv - 1); // extra base damage from level

// ===================================================================== the tale
// Told in chapters: the prologue before your first run, one chapter the first time you reach each
// floor, and the epilogue the first time you win. Read them again from the title (TALE).
const STORY = {
  prologue: { tag: 'PROLOGUE', title: 'The Oath', text: [
    'Vael died screaming. The abbey bells rang for three days while the thorns came up through the crypts, through the cloister, through the faithful kneeling at prayer.',
    'You are Ser Aldren, last of the Thorn Order: knights sworn to guard what sleeps beneath the abbey. You failed. When the root woke, your brothers went down into the dark and did not come back.',
    'Now you go down after them. Not for glory. There is no one left to sing of it.',
    'The thorns will not let you die. Each time you fall they drag you back to the abbey gate, strip you of your steel, and wait for you to try again. They are patient. They are hungry. And they have learned your name.'] },
  floor1: { tag: 'CHAPTER I', title: 'The Overgrown Ruins', text: [
    'The cloister where you took your oath is a garden of bones now. Goblins came up from the low tunnels when the bells stopped, to pick the abbey clean.',
    'Their chieftain, Gutrot, struck a bargain with the thorns: the children of Vael, given to the roots, in return for his life. He wears the abbot\'s ring on a cord around his neck.'] },
  floor2: { tag: 'CHAPTER II', title: 'The Sunken Crypt', text: [
    'Below the cloister lie the drowned dead of Vael, buried in black water when the river broke through the crypt walls. They do not rest.',
    'Your sister Maren tended them. She stayed behind when the others fled, singing the old hymns to keep the dead asleep. You can hear her singing still, somewhere in the dark.',
    'It is not her voice anymore.'] },
  floor3: { tag: 'CHAPTER III', title: 'The Hollow Depths', text: [
    'Here the earth is hollow, carved out by roots as thick as towers. Your brothers\' banners hang from the thorns. Some of your brothers still hang with them.',
    'The thorns have stitched Gutrot and the thing that was Maren back together. Dying once was not enough. It never is, down here.'] },
  floor4: { tag: 'CHAPTER IV', title: 'The Thorn Heart', text: [
    'At the bottom of the world, it beats.',
    'The Thornheart: the heart of a god your Order chained here a thousand years ago, and fed, and lied about. Every thorn in Vael grows from it. Every death feeds it.',
    'Yours included. All of them.'] },
  epilogue: { tag: 'EPILOGUE', title: 'Unbound', text: [
    'The heart splits. The thorns go grey and brittle and fall from the walls like dead hair. For one breath, Vael is silent.',
    'Then something tightens in your chest.',
    'A god\'s heart cannot simply stop. It needs somewhere to beat. You climb toward the light with thorns growing under your armour, and at last you understand why your Order chained it here instead of killing it.',
    'The abbey gate is waiting. So is the next knight.'] },
};
const STORY_ORDER = ['prologue', 'floor1', 'floor2', 'floor3', 'floor4', 'epilogue'];
const GUARDIAN_LINES = {
  warlord: 'Gutrot, who fed the children of Vael to the thorns',
  banshee: 'What is left of Sister Maren',
  twins: 'Stitched back together by the thorns',
  thornheart: 'The god your Order chained, and fed',
};
const EPITAPHS = [
  'The thorns drag you back to the abbey gate. They are not finished with you.',
  'You wake at the gate, stripped of your steel. Somewhere below, something laughs.',
  'Another death. The thorns grow fat on it.',
  'Your brothers died once. You are not so lucky.',
  'The gate, again. Your scars remember what your mind cannot.',
  'The dark keeps your sword. It always keeps your sword.',
  'Maren\'s hymn follows you up out of the dark. You do not remember the words anymore.',
];
const storySeen = (id) => !!SAVE.story[id];
let storyDone = null, storyFrom = 'title';
function openStory(id, then) {
  const ch = STORY[id];
  SAVE.story[id] = true; persist();
  storyFrom = mode; storyDone = then; mode = 'story'; clearSticks(); keys.clear(); input.mouseDown = false;
  $('storyTag').textContent = ch.tag; $('storyTitle').textContent = ch.title;
  $('storyText').innerHTML = ch.text.map((t) => `<p>${esc(t)}</p>`).join('');
  $('btnStory').textContent = 'CONTINUE';
  show('story'); $('storyBox').scrollTop = 0; $('btnStory').focus();
}
function closeStory() {
  const then = storyDone; storyDone = null;
  if (mode === 'story') mode = storyFrom;
  show(null);
  if (then) then(); else if (mode === 'title') showTitle();
  last = performance.now();
}
// the whole tale so far, from the title screen
function openTale() {
  storyFrom = 'title'; storyDone = null; mode = 'story';
  const got = STORY_ORDER.filter(storySeen);
  $('storyTag').textContent = 'THE TALE SO FAR'; $('storyTitle').textContent = 'Ser Aldren';
  $('storyText').innerHTML = got.length ? got.map((id) => `<h4>${esc(STORY[id].tag)} · ${esc(STORY[id].title)}</h4>` + STORY[id].text.map((t) => `<p>${esc(t)}</p>`).join('')).join('')
    + (got.length < STORY_ORDER.length ? '<p class="more">Go deeper to learn the rest.</p>' : '') : '<p>Begin a run to hear the tale.</p>';
  $('btnStory').textContent = 'BACK';
  show('story'); $('storyBox').scrollTop = 0;
}

// ===================================================================== game state
let G = null;
let mode = 'title'; // title | play | pause | levelup | dead | menu | story

function makePlayer() {
  const lv = SAVE.hero.level, hp = HERO.hp + upRank('vitality') * 2 + heroHearts(lv);
  const p = { x: MCX, y: MCY, vx: 0, vy: 0, r: 6,
    hp, maxHp: hp, dmg: HERO.dmg + heroDmg(lv) + upRank('might') * 0.3, fireDelay: HERO.fd * (1 - upRank('haste') * 0.04),
    shotSpeed: HERO.shot, range: HERO.range, speed: HERO.speed, luck: upRank('fortune'), revive: upRank('secondwind'),
    block: 0, crit: 0, xpBonus: 0, gear: {}, bag: [],
    skills: {}, level: lv, xp: SAVE.hero.xp, crystals: 0, inv: 0, fireCd: 0, face: 'down', flip: false, anim: 0, kills: 0, vampKills: 0,
    orbA: 0, orbHits: new Map(), stepT: 0, castT: 0, atkT: 0 };
  for (const it of Object.values(starterGear())) { p.gear[it.slot] = it; applyItem(p, it, 1); }
  return p;
}
const xpNeed = (lv) => Math.min(60, 10 + (lv - 1) * 8); // capped, so later runs still level up often

function newRun() {
  const player = makePlayer();
  G = { floor: 1, asc: SAVE.asc, player, sheet: heroSheet(player.gear), tears: [], ebul: [], enemies: [], parts: [], texts: [], hazards: [],
    shake: 0, freeze: 0, trans: null, fade: null, banner: null, toasts: [], pendingLv: 0, lvDelay: 0, time: 0, flow: null, flowKey: '',
    bosses: [], dying: 0, slowmo: 0, kills: 0, bossesKilled: 0, newFeats: [], victoryT: 0, ended: false };
  for (let i = 0; i < upRank('legacy'); i++) { const opts = availableUpgrades('skill'); if (opts.length) applyUpgrade(pick(opts)); }
  genFloor();
  enterRoom(G.start, null);
  showBanner('Floor 1', THEMES[0].name);
}
const hpMul = () => (1 + 0.35 * (G.floor - 1)) * (1 + 0.2 * G.asc);

function unlockFeat(id) {
  if (SAVE.feats[id] || !G || G.ended) return;
  SAVE.feats[id] = true;
  if (FEATS[id].bank) SAVE.bank += FEATS[id].bank;
  persist();
  G.newFeats.push(id); G.toasts.push({ text: `Feat: ${FEATS[id].name}`, sub: FEATS[id].reward, t: 0 });
  SFX.play('feat');
}

// ===================================================================== floor generation (Isaac-style)
function genFloor() {
  const f = G.floor;
  for (let attempt = 0; attempt < 300; attempt++) {
    const want = Math.min(16, 6 + f * 2 + ri(0, 2));
    const map = new Map(), key = (x, y) => x + ',' + y;
    const nb = (x, y) => Object.values(DIRS).filter(([dx, dy]) => map.has(key(x + dx, y + dy))).length;
    const start = { gx: 4, gy: 4 }; map.set(key(4, 4), start);
    const q = [start];
    for (let guard = 0; q.length && map.size < want && guard < 400; guard++) {
      const r = q.shift();
      for (const [dx, dy] of shuffle(Object.values(DIRS))) {
        const nx = r.gx + dx, ny = r.gy + dy;
        if (nx < 0 || ny < 0 || nx >= GRID_W || ny >= GRID_H || map.has(key(nx, ny)) || map.size >= want) continue;
        if (Math.random() < 0.5 || nb(nx, ny) > 1) continue;
        const n = { gx: nx, gy: ny }; map.set(key(nx, ny), n); q.push(n);
      }
      if (!q.length && map.size < want) q.push(pick([...map.values()]));
    }
    if (map.size < want) continue;
    const rooms = [...map.values()];
    const distOf = new Map([[start, 0]]); const bq = [start];
    while (bq.length) { const r = bq.shift(); for (const [dx, dy] of Object.values(DIRS)) { const n = map.get(key(r.gx + dx, r.gy + dy)); if (n && !distOf.has(n)) { distOf.set(n, distOf.get(r) + 1); bq.push(n); } } }
    const dead = rooms.filter((r) => r !== start && nb(r.gx, r.gy) === 1);
    if (dead.length < 3) continue;
    dead.sort((a, b) => distOf.get(b) - distOf.get(a));
    if (distOf.get(dead[0]) < 3) continue;
    const boss = dead[0], others = shuffle(dead.slice(1));
    G.map = map; G.key = key; G.start = start;
    for (const r of rooms) {
      r.type = r === start ? 'start' : r === boss ? 'boss' : r === others[0] ? 'treasure' : r === others[1] ? 'shop' : 'fight';
      r.doors = {}; for (const d in DIRS) { const [dx, dy] = DIRS[d]; if (map.has(key(r.gx + dx, r.gy + dy))) r.doors[d] = true; }
      r.visited = false; r.seen = false; r.cleared = r.type !== 'fight' && r.type !== 'boss'; r.pickups = []; r.peds = [];
      r.seed = (Math.random() * 1e9) | 0; r.depth = distOf.get(r);
      const li = r.type === 'fight' ? ri(0, LAYOUTS.length - 1) : r.type === 'boss' ? (f === FINAL_FLOOR ? 0 : pick(BOSS_LAYOUTS)) : 0;
      r.grid = new Uint8Array(COLS * ROWS);
      LAYOUTS[li].forEach((row, y) => { for (let x = 0; x < COLS; x++) r.grid[y * COLS + x] = row[x] === '#' ? 1 : row[x] === '^' ? 2 : 0; });
      r.fx = ri(0, 1024 - COLS * TILE * 2); r.fy = ri(0, Math.max(0, 1024 - ROWS * TILE * 2));
      r.bg = null;
    }
    const treasure = others[0], shop = others[1];
    treasure.peds.push(makePed('skill', MCX, MCY, 0));
    treasure.pickups.push({ type: 'gear', item: rollItem(f, 0, 1), x: MCX, y: MCY + 46, vx: 0, vy: 0, z: 0, vz: 0, t: 0, delay: 0 });
    const haggle = 1 - upRank('haggle') * 0.2;
    shuffle(['heart', 'skill', 'stat']).forEach((k, i) => shop.peds.push(makePed(k, MCX + (i - 1) * 84, MCY - 10,
      Math.max(1, Math.round((k === 'skill' ? 14 + f * 2 : k === 'stat' ? 8 + f : 4) * haggle)))));
    return;
  }
}
function makePed(kind, x, y, price) {
  const ped = { kind, x, y, price, taken: false };
  if (kind === 'skill') { const s = availableUpgrades('skill'); ped.id = pick(s.length ? s : availableUpgrades()); if (STAT_UPS[ped.id]) ped.kind = 'stat'; }
  else if (kind === 'stat') ped.id = pick(availableUpgrades('stat'));
  return ped;
}
const roomAt = (gx, gy) => G.map.get(G.key(gx, gy));

// ===================================================================== tiles & collision
const toT = (v) => Math.floor((v - WALL) / TILE);
function tileAt(room, tx, ty) { return tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS ? 9 : room.grid[ty * COLS + tx]; }
const solidAt = (room, x, y) => tileAt(room, toT(x), toT(y)) === 1;
function collideTiles(e, room, alsoThorns) {
  const tx0 = toT(e.x - e.r), tx1 = toT(e.x + e.r), ty0 = toT(e.y - e.r), ty1 = toT(e.y + e.r);
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
    const t = tileAt(room, tx, ty);
    if (t === 9 || !(t === 1 || (alsoThorns && t === 2))) continue;
    const x0 = WALL + tx * TILE + 2, y0 = WALL + ty * TILE + 2, x1 = x0 + TILE - 4, y1 = y0 + TILE - 4;
    const cx = clamp(e.x, x0, x1), cy = clamp(e.y, y0, y1);
    const dx = e.x - cx, dy = e.y - cy, d = hyp(dx, dy);
    if (d < e.r) {
      if (d === 0) {
        const l = e.x - x0, r = x1 - e.x, u = e.y - y0, b = y1 - e.y, m = Math.min(l, r, u, b);
        if (m === l) e.x = x0 - e.r; else if (m === r) e.x = x1 + e.r; else if (m === u) e.y = y0 - e.r; else e.y = y1 + e.r;
      } else { e.x = cx + dx / d * e.r; e.y = cy + dy / d * e.r; }
    }
  }
}
function clampRoom(e) {
  e.x = clamp(e.x, WALL + e.r, RW - WALL - e.r);
  e.y = clamp(e.y, WALL + e.r, RH - WALL - e.r);
}
function lineClear(room, x0, y0, x1, y1, thorns) {
  const d = hyp(x1 - x0, y1 - y0), n = Math.ceil(d / 8);
  for (let i = 1; i < n; i++) { const t = tileAt(room, toT(lerp(x0, x1, i / n)), toT(lerp(y0, y1, i / n))); if (t === 1 || (thorns && t === 2)) return false; }
  return true;
}
function updateFlow(room) {
  const p = G.player, ptx = clamp(toT(p.x), 0, COLS - 1), pty = clamp(toT(p.y), 0, ROWS - 1), k = ptx + ',' + pty;
  if (G.flow && G.flowKey === k && G.flowRoom === room) return;
  G.flowKey = k; G.flowRoom = room;
  const d = new Int16Array(COLS * ROWS).fill(9999);
  const q = [ptx + pty * COLS]; d[q[0]] = 0;
  for (let qi = 0; qi < q.length; qi++) {
    const i = q[qi], x = i % COLS, y = (i / COLS) | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue; const nx = x + dx, ny = y + dy;
      if (tileAt(room, nx, ny) !== 0) continue;
      if (dx && dy && (tileAt(room, x + dx, y) !== 0 || tileAt(room, x, y + dy) !== 0)) continue;
      const ni = nx + ny * COLS; if (d[ni] <= d[i] + 1) continue; d[ni] = d[i] + 1; q.push(ni);
    }
  }
  G.flow = d;
}
function flowDir(e) {
  const room = G.room, p = G.player;
  if (hyp(p.x - e.x, p.y - e.y) < 40 || lineClear(room, e.x, e.y, p.x, p.y, true)) return norm(p.x - e.x, p.y - e.y);
  updateFlow(room);
  const tx = clamp(toT(e.x), 0, COLS - 1), ty = clamp(toT(e.y), 0, ROWS - 1);
  let best = G.flow[tx + ty * COLS], bx = 0, by = 0;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const nx = tx + dx, ny = ty + dy; if (tileAt(room, nx, ny) !== 0) continue;
    if (dx && dy && (tileAt(room, tx + dx, ty) !== 0 || tileAt(room, tx, ty + dy) !== 0)) continue;
    const v = G.flow[nx + ny * COLS]; if (v < best) { best = v; bx = dx; by = dy; }
  }
  if (!bx && !by) return norm(p.x - e.x, p.y - e.y);
  return norm(WALL + (tx + bx) * TILE + 16 - e.x, WALL + (ty + by) * TILE + 16 - e.y);
}
function norm(x, y) { const d = hyp(x, y) || 1; return [x / d, y / d]; }

// ===================================================================== rooms
function freeTiles(room, awayFrom, minDist) {
  const out = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    if (room.grid[y * COLS + x]) continue;
    const px = WALL + x * TILE + 16, py = WALL + y * TILE + 16;
    if (awayFrom && hyp(px - awayFrom.x, py - awayFrom.y) < minDist) continue;
    out.push([px, py]);
  }
  return out;
}
function nearestFree(room, x, y) {
  let best = null, bd = 1e9;
  for (const [px, py] of freeTiles(room)) { const d = hyp(px - x, py - y); if (d < bd) { bd = d; best = [px, py]; } }
  return best || [x, y];
}
function enterRoom(room, fromDir) {
  const p = G.player;
  G.room = room; room.visited = true;
  for (const d in room.doors) { const [dx, dy] = DIRS[d]; const n = roomAt(room.gx + dx, room.gy + dy); if (n) n.seen = true; }
  if (!room.bg) room.bg = renderRoomBg(room);
  G.tears.length = 0; G.ebul.length = 0; G.enemies.length = 0; G.parts.length = 0; G.texts.length = 0; G.hazards.length = 0; G.flow = null; G.bosses = [];
  if (fromDir) {
    const enter = OPP[fromDir];
    if (enter === 'n') { p.x = MCX; p.y = WALL + p.r + 6; } if (enter === 's') { p.x = MCX; p.y = RH - WALL - p.r - 6; }
    if (enter === 'w') { p.x = WALL + p.r + 6; p.y = MCY; } if (enter === 'e') { p.x = RW - WALL - p.r - 6; p.y = MCY; }
  } else { p.x = MCX; p.y = MCY + 60; }
  p.vx *= 0.3; p.vy *= 0.3;
  if (!room.cleared) {
    if (room.type === 'boss') spawnBoss(room);
    else spawnWave(room);
    p.inv = Math.max(p.inv, 0.6);
  }
  if (room.type === 'treasure' && !room.announced) { room.announced = true; showBanner('Treasure Room', 'A relic rests here'); }
  if (room.type === 'shop' && !room.announced) { room.announced = true; showBanner('Wandering Merchant', 'Spend your soul crystals'); }
}
function spawnWave(room) {
  const f = G.floor, p = G.player;
  const n = clamp(2 + f + ri(0, 2) + (room.depth > 3 ? 1 : 0) + (G.asc >= 2 ? 1 : 0), 3, 9);
  const spots = shuffle(freeTiles(room, p, 120));
  const pool = [['goblin', 5], ['skeleton', f === 1 ? 2 : 3], ['ghost', 3], ['slinger', 2], ['wraith', f >= 2 ? 2 + f : 0]];
  const tot = pool.reduce((s, [, w]) => s + w, 0);
  for (let i = 0; i < n && i < spots.length; i++) {
    let r = Math.random() * tot, type = 'goblin';
    for (const [t, w] of pool) { if ((r -= w) < 0) { type = t; break; } }
    spawnEnemy(type, spots[i][0], spots[i][1]);
  }
}

// ===================================================================== room background (pre-rendered)
function renderRoomBg(room) {
  const th = theme(), R = seeded(room.seed), F = th.floor;
  const c = mk(RW * 2, RH * 2), x = c.getContext('2d'); x.scale(2, 2); // 2x so edges stay sharp
  const IW = COLS * TILE, IH = ROWS * TILE;
  x.fillStyle = '#0a0b0f'; x.fillRect(0, 0, RW, RH);
  // flat flagstones in staggered rows, each shaded on its lower right like the hero
  x.fillStyle = F.grout; x.fillRect(WALL, WALL, IW, IH);
  for (let y = WALL; y < WALL + IH; y += TILE) {
    let xx = WALL - (R() < 0.5 ? 16 : 0);
    while (xx < WALL + IW) {
      const w = [32, 48, 48, 64][Math.floor(R() * 4)], x0 = Math.max(xx, WALL) + 1, x1 = Math.min(xx + w, WALL + IW) - 1;
      if (x1 - x0 > 4) flatStone(x, x0, y + 1, x1 - x0, TILE - 2, F, R);
      xx += w;
    }
  }
  // what lies on the floor, by floor
  for (let i = 0; i < 6 + ROWS; i++) {
    const px = WALL + 8 + R() * (IW - 16), py = WALL + 8 + R() * (IH - 16), k = R();
    if (k < 0.35) floorMoss(x, px, py, th, R);
    else if (k < 0.5) floorBones(x, px, py, R);
    else if (k < 0.7) floorDecal(x, px, py, th, R);
  }
  x.fillStyle = 'rgba(6,8,12,0.18)'; x.fillRect(WALL, WALL, IW, IH);
  if (room.type === 'boss') { x.fillStyle = G.floor === FINAL_FLOOR ? 'rgba(90,0,12,0.28)' : 'rgba(70,0,0,0.16)'; x.fillRect(WALL, WALL, IW, IH); }
  // shadow cast by the walls
  const sh = (x0, y0, x1, y1, w, h, a) => { const g = x.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(Math.min(x0, x1), Math.min(y0, y1), w, h); };
  sh(0, WALL, 0, WALL + 26, RW, 26, 0.65); sh(0, RH - WALL, 0, RH - WALL - 8, RW, 8, 0.4); sh(WALL, 0, WALL + 14, 0, 14, RH, 0.5); sh(RW - WALL, 0, RW - WALL - 14, 0, 14, RH, 0.5);
  // walls: chunky flat blocks with a lit top lip
  const W = th.wallPal;
  const block = (bx, by, bw, bh) => {
    const v = R() * 0.14 - 0.07, base = shadeHex(W[0], 1 + v), dark = shadeHex(W[1], 1 + v);
    x.fillStyle = base; x.fillRect(bx, by, bw, bh);
    x.fillStyle = dark; x.beginPath(); x.moveTo(bx + bw * 0.55, by + bh); x.lineTo(bx + bw, by + bh * 0.25); x.lineTo(bx + bw, by + bh); x.closePath(); x.fill();
    x.fillStyle = W[2]; x.fillRect(bx, by, bw, 2);
    if (R() < 0.15) { x.fillStyle = W[1]; x.fillRect(bx + 3 + R() * (bw - 8), by + 4, 2, bh - 7); }
  };
  const band = (x0, y0, w, h) => {
    x.fillStyle = W[3]; x.fillRect(x0, y0, w, h);
    for (let y = y0; y < y0 + h; y += 16) { const off = ((y - y0) / 16) % 2 ? 12 : 0; for (let bx = x0 - off; bx < x0 + w; bx += 24) { const a = Math.max(bx, x0), b = Math.min(bx + 24, x0 + w); if (b - a > 3) block(a + 1, y + 1, b - a - 2, Math.min(16, y0 + h - y) - 2); } }
  };
  band(0, 0, RW, WALL); band(0, RH - WALL, RW, WALL); band(0, WALL, WALL, RH - WALL * 2); band(RW - WALL, WALL, WALL, RH - WALL * 2);
  // moss and roots creeping over the inner wall edge
  for (let i = 0; i < 26; i++) {
    const side = Math.floor(R() * 4), t = R();
    const [px, py] = side === 0 ? [WALL + t * IW, WALL - 3] : side === 1 ? [WALL + t * IW, RH - WALL + 3] : side === 2 ? [WALL - 3, WALL + t * IH] : [RW - WALL + 3, WALL + t * IH];
    x.fillStyle = R() < 0.5 ? th.moss : shadeHex(th.moss, 0.75); x.beginPath(); x.ellipse(px, py, 3 + R() * 6, 2 + R() * 3, 0, 0, TAU); x.fill();
  }
  x.fillStyle = 'rgba(0,0,0,0.5)'; x.fillRect(WALL - 2, WALL - 2, IW + 4, 2); x.fillRect(WALL - 2, WALL + IH, IW + 4, 2);
  x.fillRect(WALL - 2, WALL, 2, IH); x.fillRect(WALL + IW, WALL, 2, IH);
  // corner pillars with a glowing rune
  for (const [cx, cy] of [[0, 0], [RW - WALL, 0], [0, RH - WALL], [RW - WALL, RH - WALL]]) {
    x.fillStyle = W[3]; x.fillRect(cx + 2, cy + 2, WALL - 4, WALL - 4);
    flatStone(x, cx + 4, cy + 4, WALL - 8, WALL - 8, { base: W[0], dark: W[1], light: W[2] }, R);
    x.fillStyle = W[3]; x.fillRect(cx + 9, cy + 9, WALL - 18, WALL - 18);
    x.fillStyle = th.rune; x.shadowColor = th.rune; x.shadowBlur = 6;
    const g = Math.floor(R() * 3); x.fillRect(cx + 15, cy + 11, 2, 10); if (g === 0) { x.fillRect(cx + 17, cy + 12, 3, 2); x.fillRect(cx + 17, cy + 16, 3, 2); } else if (g === 1) { x.fillRect(cx + 12, cy + 13, 3, 2); x.fillRect(cx + 17, cy + 13, 3, 2); } else { x.fillRect(cx + 17, cy + 11, 3, 2); x.fillRect(cx + 12, cy + 19, 3, 2); }
    x.shadowBlur = 0;
  }
  for (let ty = 0; ty < ROWS; ty++) for (let tx = 0; tx < COLS; tx++) {
    const t = room.grid[ty * COLS + tx], px = WALL + tx * TILE, py = WALL + ty * TILE;
    if (t === 1) drawRock(x, px, py, R, th); else if (t === 2) drawThorns(x, px, py, R);
  }
  return c;
}
function shadeHex(hex, f) { const n = parseInt(hex.slice(1), 16), k = (v) => clamp(Math.round(v * f), 0, 255); return `rgb(${k(n >> 16)},${k(n >> 8 & 255)},${k(n & 255)})`; }
// one flat stone: base colour, a lit top edge, a shaded lower-right wedge, sometimes a crack
function flatStone(x, px, py, w, h, F, R) {
  const v = 1 + R() * 0.12 - 0.06;
  x.fillStyle = shadeHex(F.base, v); x.fillRect(px, py, w, h);
  x.fillStyle = shadeHex(F.dark, v); x.beginPath(); x.moveTo(px + w * 0.45, py + h); x.lineTo(px + w, py + h * 0.2); x.lineTo(px + w, py + h); x.closePath(); x.fill();
  x.fillStyle = shadeHex(F.light, v); x.fillRect(px, py, w, 2);
  if (R() < 0.22) {
    x.strokeStyle = F.grout || 'rgba(0,0,0,0.5)'; x.lineWidth = 1.2; x.beginPath();
    let cx = px + 4 + R() * (w - 8), cy = py + 3; x.moveTo(cx, cy);
    for (let k = 0; k < 3; k++) { cx += R() * 8 - 4; cy += h / 4; x.lineTo(cx, cy); }
    x.stroke();
  }
}
function floorMoss(x, px, py, th, R) {
  for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? th.moss : shadeHex(th.moss, 0.78); x.beginPath(); x.ellipse(px + R() * 14 - 7, py + R() * 8 - 4, 4 + R() * 6, 3 + R() * 3, 0, 0, TAU); x.fill(); }
}
function floorBones(x, px, py, R) {
  const bone = ['#d9cfb8', '#b5aa92'], a = R() * Math.PI;
  for (let i = 0; i < 2; i++) {
    const b = a + i * (0.8 + R()), dx = Math.cos(b) * 7, dy = Math.sin(b) * 4;
    pLimb(x, [px - dx, py - dy], [px + dx, py + dy], 2.5, 2.5, bone);
    pDot(x, px - dx, py - dy, 2.2, bone[0]); pDot(x, px + dx, py + dy, 2.2, bone[1]);
  }
  if (R() < 0.35) { // a skull
    pShape(x, () => { x.beginPath(); x.ellipse(px + 8, py - 2, 5, 4.5, 0, 0, TAU); }, bone, px + 9);
    pDot(x, px + 6.5, py - 2, 1.2, '#2a2420'); pDot(x, px + 9.5, py - 2, 1.2, '#2a2420');
  }
}
function floorDecal(x, px, py, th, R) {
  const f = G.floor;
  if (f === 2) { // black water pooling in the crypt
    x.fillStyle = '#1c2a36'; x.beginPath(); x.ellipse(px, py, 10 + R() * 10, 5 + R() * 4, 0, 0, TAU); x.fill();
    x.fillStyle = 'rgba(140,190,220,0.25)'; x.fillRect(px - 4, py - 2, 6, 1.5);
  } else if (f === 3) { // pale fungus that glows a little
    for (let i = 0; i < 3; i++) { const fx = px + R() * 10 - 5, fy = py + R() * 6 - 3; pRect(x, fx - 0.75, fy, 1.5, 3, '#bdb3c9'); pShape(x, () => { x.beginPath(); x.ellipse(fx, fy, 3, 2, 0, Math.PI, 0); }, ['#c79af0', '#9c6cc8'], fx + 1); }
  } else if (f >= 4) { // veins of the heart under the stone
    x.strokeStyle = 'rgba(160,30,40,0.55)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(px - 12, py);
    x.quadraticCurveTo(px, py + R() * 12 - 6, px + 14, py + R() * 6 - 3); x.stroke();
  } else floorMoss(x, px, py, th, R);
}
function drawRock(x, px, py, R, th) {
  x.fillStyle = 'rgba(0,0,0,0.4)'; x.beginPath(); x.ellipse(px + 17, py + 27, 15, 5, 0, 0, TAU); x.fill();
  const W = th.wallPal;
  const big = R() < 0.55;
  const blocks = big ? [[px + 3, py + 4, 26, 24]] : [[px + 2, py + 12, 15, 16], [px + 15, py + 5, 15, 15], [px + 12, py + 17, 16, 12]];
  const top = { base: W[2], dark: W[0], light: shadeHex(W[2], 1.18), grout: W[3] };
  for (const [bx, by, bw, bh] of blocks) { // a raised block: lit top, dark front face
    x.fillStyle = W[3]; x.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
    x.fillStyle = W[1]; x.fillRect(bx, by + bh - 7, bw, 7); x.fillStyle = shadeHex(W[1], 0.8); x.fillRect(bx + bw * 0.6, by + bh - 7, bw * 0.4, 7);
    flatStone(x, bx, by, bw, bh - 7, top, R);
  }
  floorMoss(x, px + 10 + R() * 12, py + 6, th, R);
}
function drawThorns(x, px, py, R) {
  x.fillStyle = 'rgba(0,0,0,0.35)'; x.beginPath(); x.ellipse(px + 16, py + 22, 14, 7, 0, 0, TAU); x.fill();
  for (let i = 0; i < 6; i++) { // flat thorny stems, each with spikes
    const a = -Math.PI + R() * Math.PI, len = 10 + R() * 9, sx = px + 16 + R() * 6 - 3, sy = py + 22;
    const ex = sx + Math.cos(a) * len, ey = sy + Math.sin(a) * len;
    pLimb(x, [sx, sy], [ex, ey], 3.5, 2, i % 2 ? ['#3e2c44', '#2c1f31'] : ['#34502c', '#253a1f']);
    for (let k = 1; k <= 2; k++) {
      const t = k / 3, qx = lerp(sx, ex, t), qy = lerp(sy, ey, t), s = k % 2 ? 1 : -1, nx = -Math.sin(a) * s, ny = Math.cos(a) * s;
      x.fillStyle = '#d6c6b2'; x.beginPath(); x.moveTo(qx - Math.cos(a) * 1.5, qy - Math.sin(a) * 1.5); x.lineTo(qx + nx * 4, qy + ny * 4); x.lineTo(qx + Math.cos(a) * 1.5, qy + Math.sin(a) * 1.5); x.closePath(); x.fill();
    }
  }
  pDot(x, px + 12 + R() * 8, py + 18, 2, '#9a2a4a');
}

// ===================================================================== enemies
const ETYPES = {
  goblin: { sheet: 'goblin', hp: 10, speed: 62, r: 7, xp: 4, contact: 1, color: '#6fae3c' },
  skeleton: { sheet: 'skeleton', hp: 16, speed: 44, r: 7, xp: 6, contact: 1, color: '#d8d0b8', shield: true },
  slinger: { sheet: 'goblinP', hp: 8, speed: 52, r: 7, xp: 5, contact: 1, color: '#9c6fc8' },
  ghost: { sheet: 'ghost', hp: 9, speed: 42, r: 7, xp: 5, contact: 1, flying: true, alpha: 0.88, color: '#9ff0e0' },
  wraith: { sheet: 'ghostW', hp: 15, speed: 50, r: 7, xp: 8, contact: 1, flying: true, alpha: 0.85, color: '#9a8cff' },
  warlord: { sheet: 'goblinB', hp: 150, speed: 54, r: 14, xp: 40, contact: 2, boss: true, color: '#d0603a', name: 'Goblin Warlord' },
  banshee: { sheet: 'ghostB', hp: 130, speed: 40, r: 13, xp: 40, contact: 2, flying: true, boss: true, alpha: 0.9, color: '#ff8adf', name: 'The Banshee' },
  thornheart: { custom: true, hp: 520, speed: 48, r: 18, xp: 120, contact: 2, flying: true, boss: true, color: '#e0353d', name: 'The Thornheart' },
};
function spawnEnemy(type, x, y, quick) {
  const d = ETYPES[type], m = d.boss ? (1 + 0.2 * G.asc) : hpMul();
  const e = { type, d, x, y, vx: 0, vy: 0, r: d.r, hp: d.hp * m, maxHp: d.hp * m, sheet: SHEETS[d.sheet],
    face: 'down', flip: false, anim: Math.random() * 4, state: 'spawn', t: quick ? 0.3 : 0.7, atkCd: rand(0.6, 1.6), pose: 0,
    flash: 0, slow: 0, phase: Math.random() * TAU, alpha: 1, inv: false, summoned: !!quick };
  G.enemies.push(e);
  for (let i = 0; i < 14; i++) part(x + rand(-8, 8), y + rand(-4, 4), rand(-20, 20), rand(-50, -10), rand(0.4, 0.8), '#1a1220', 3, -10);
  return e;
}
function spawnBoss() {
  const f = G.floor;
  G.bossHit = false;
  if (f === FINAL_FLOOR) {
    const e = spawnEnemy('thornheart', MCX, WALL + 80); e.t = 2; e.atkCd = 1.5; e.ph = 1;
    G.bosses = [e]; G.bossName = 'The Thornheart';
    showBanner('The Thornheart', GUARDIAN_LINES.thornheart, true);
  } else if (f === 3) {
    const a = spawnEnemy('warlord', MCX - 70, MCY - 70), b = spawnEnemy('banshee', MCX + 70, MCY - 70);
    for (const e of [a, b]) { e.hp *= 0.7; e.maxHp *= 0.7; e.t = 1.4; e.atkCd = rand(1.2, 2.2); }
    G.bosses = [a, b]; G.bossName = 'Twin Guardians';
    showBanner('Twin Guardians', GUARDIAN_LINES.twins, true);
  } else {
    const type = f === 1 ? 'warlord' : 'banshee';
    const e = spawnEnemy(type, MCX, MCY - 70); e.t = 1.4; e.atkCd = 1.2;
    G.bosses = [e]; G.bossName = ETYPES[type].name;
    showBanner(ETYPES[type].name, GUARDIAN_LINES[type], true);
  }
  SFX.play('roar'); G.shake = 6;
}
function faceFrom(e, vx, vy) {
  if (Math.abs(vx) > Math.abs(vy) * 1.1) { e.face = 'side'; e.flip = vx < 0; } else if (Math.abs(vy) > 0.01) { e.face = vy < 0 ? 'up' : 'down'; }
}
function moveEnemy(e, dx, dy, speed, dt, accel = 8) {
  const sm = e.slow > 0 ? 0.5 : 1;
  e.vx = lerp(e.vx, dx * speed * sm, Math.min(1, accel * dt)); e.vy = lerp(e.vy, dy * speed * sm, Math.min(1, accel * dt));
}
function enemyShoot(e, ang, speed, kind, r = 3.5, dmg = 1) {
  speed *= 1 + 0.06 * G.asc;
  G.ebul.push({ x: e.x + Math.cos(ang) * 8, y: e.y - 6 + Math.sin(ang) * 8, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed, r, kind, life: 5, dmg });
}
// a bullet from a fixed point in the room (bullet walls)
function shootFrom(x, y, ang, speed, kind) {
  speed *= 1 + 0.06 * G.asc;
  G.ebul.push({ x, y, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed, r: 3.5, kind, life: 7, dmg: 1 });
}
function updateEnemy(e, dt) {
  const p = G.player, room = G.room, d = e.d;
  const dxp = p.x - e.x, dyp = p.y - e.y, dist = hyp(dxp, dyp) || 1, angP = Math.atan2(dyp, dxp);
  if (e.flash > 0) e.flash -= dt; if (e.slow > 0) e.slow -= dt;
  e.t -= dt; e.atkCd -= dt;
  if (e.state === 'spawn') { e.alpha = 1 - Math.max(0, e.t) / 0.7; if (e.t <= 0) { e.state = 'move'; e.alpha = 1; } return; }
  AI[e.type](e, dt, { dxp, dyp, dist, angP });
  e.x += e.vx * dt; e.y += e.vy * dt;
  if (!d.flying) collideTiles(e, room, true);
  clampRoom(e);
  if (Math.hypot(e.vx, e.vy) > 6 && !e.pose) faceFrom(e, e.vx, e.vy);
  e.anim += dt * (e.d.flying ? 6 : Math.max(5, Math.hypot(e.vx, e.vy) * 0.11));
}
const AI = {
  skeleton(e, dt, o) { AI.goblin(e, dt, o); },
  goblin(e, dt, { dxp, dyp, dist }) {
    if (e.state === 'move') {
      const [mx, my] = flowDir(e); moveEnemy(e, mx, my, e.d.speed, dt);
      if (dist < 30 && e.atkCd <= 0) { e.state = 'windup'; e.t = e.type === 'skeleton' ? 0.45 : 0.32; e.pose = 1; faceFrom(e, dxp, dyp); e.ax = dxp / dist; e.ay = dyp / dist; }
    } else if (e.state === 'windup') {
      moveEnemy(e, 0, 0, 0, dt, 12);
      if (e.t <= 0) {
        e.state = 'recover'; e.t = 0.35; e.pose = 2; SFX.play('slash');
        const hx = e.x + e.ax * 16, hy = e.y + e.ay * 16;
        slashFx(hx, hy, Math.atan2(e.ay, e.ax), '#e8eef0');
        if (hyp(G.player.x - hx, G.player.y - hy) < 17) hurtPlayer(1, e.x, e.y);
        e.vx += e.ax * 60; e.vy += e.ay * 60;
      }
    } else if (e.state === 'recover') { moveEnemy(e, 0, 0, 0, dt, 6); if (e.t <= 0) { e.state = 'move'; e.pose = 0; e.atkCd = rand(0.7, 1.1); } }
  },
  slinger(e, dt, { dxp, dyp, dist, angP }) {
    if (e.state === 'move') {
      let mx = 0, my = 0;
      if (dist > 150) [mx, my] = flowDir(e);
      else if (dist < 95) [mx, my] = norm(-dxp, -dyp);
      else { const s = Math.sin(G.time * 1.3 + e.phase) > 0 ? 1 : -1; [mx, my] = norm(-dyp * s, dxp * s); }
      moveEnemy(e, mx, my, e.d.speed, dt);
      if (e.atkCd <= 0 && dist < 220 && lineClear(G.room, e.x, e.y, G.player.x, G.player.y)) { e.state = 'windup'; e.t = 0.42; e.pose = 1; faceFrom(e, dxp, dyp); }
    } else if (e.state === 'windup') {
      moveEnemy(e, 0, 0, 0, dt, 12);
      if (e.t <= 0) {
        SFX.play('throw'); const n = G.floor >= 3 ? 3 : 1;
        for (let i = 0; i < n; i++) enemyShoot(e, angP + (i - (n - 1) / 2) * 0.22, 150, 'dagger');
        e.state = 'recover'; e.t = 0.3; e.pose = 2;
      }
    } else if (e.state === 'recover') { moveEnemy(e, 0, 0, 0, dt, 6); if (e.t <= 0) { e.state = 'move'; e.pose = 0; e.atkCd = rand(1.7, 2.5); } }
  },
  ghost(e, dt, { dxp, dyp, dist }) {
    if (e.state === 'move') {
      const w = Math.sin(G.time * 3 + e.phase) * 0.6;
      const [mx, my] = norm(dxp / dist - dyp / dist * w, dyp / dist + dxp / dist * w);
      moveEnemy(e, mx, my, e.d.speed, dt, 3);
      if (e.atkCd <= 0 && dist < 200) { e.state = 'windup'; e.t = 0.55; e.pose = 1; e.face = 'down'; e.flip = false; SFX.play('cast'); }
    } else if (e.state === 'windup') {
      moveEnemy(e, 0, 0, 0, dt, 5);
      if (e.t <= 0) {
        SFX.play('orb');
        const base = (e.cross = !e.cross) ? 0 : Math.PI / 4;
        for (let i = 0; i < 4; i++) enemyShoot(e, base + i * Math.PI / 2, 85, 'orb');
        e.state = 'move'; e.pose = 0; e.atkCd = rand(2.4, 3.4);
      }
    }
  },
  wraith(e, dt, { dxp, dyp, dist, angP }) {
    if (e.state === 'move') {
      const w = Math.sin(G.time * 2 + e.phase) * 0.8;
      const [mx, my] = norm(dxp / dist - dyp / dist * w, dyp / dist + dxp / dist * w);
      moveEnemy(e, mx, my, e.d.speed, dt, 3);
      if (e.atkCd <= 0 && dist < 230) { e.state = 'windup'; e.t = 0.6; e.pose = 1; e.face = 'down'; e.flip = false; SFX.play('cast'); }
    } else if (e.state === 'windup') {
      moveEnemy(e, 0, 0, 0, dt, 5);
      if (e.t <= 0) { SFX.play('orb'); for (let i = 0; i < 8; i++) enemyShoot(e, angP + i * TAU / 8, 80, 'orbP'); e.state = 'move'; e.pose = 0; e.atkCd = rand(2.6, 3.4); }
    }
  },
  warlord(e, dt, { dxp, dyp, dist, angP }) {
    const enraged = e.hp < e.maxHp * 0.5;
    if (e.state === 'move') {
      const [mx, my] = flowDir(e); moveEnemy(e, mx, my, e.d.speed * (enraged ? 1.25 : 1), dt, 4);
      if (e.atkCd <= 0) {
        const opts = ['charge', 'fan', dist < 50 ? 'slam' : 'charge'];
        if (enraged && !e.summoned && G.bosses.length === 1) opts.push('summon', 'summon');
        const a = pick(opts);
        if (a === 'charge') { e.state = 'aim'; e.t = 0.7; e.pose = 1; e.ca = angP; faceFrom(e, dxp, dyp); }
        else if (a === 'fan') { e.state = 'fan'; e.t = 0; e.vol = enraged ? 4 : 3; e.pose = 1; faceFrom(e, dxp, dyp); }
        else if (a === 'slam') { e.state = 'slamwind'; e.t = 0.45; e.pose = 1; }
        else { e.state = 'summon'; e.t = 0.6; e.pose = 1; }
      }
    } else if (e.state === 'aim') {
      moveEnemy(e, 0, 0, 0, dt, 10); e.ca = Math.atan2(dyp, dxp);
      if (e.t <= 0) { e.state = 'charge'; e.t = 0.9; e.pose = 2; SFX.play('dash'); }
    } else if (e.state === 'charge') {
      e.vx = Math.cos(e.ca) * 250; e.vy = Math.sin(e.ca) * 250;
      if (Math.random() < 0.6) part(e.x, e.y + 8, rand(-20, 20), rand(-20, 0), 0.4, '#5a4a3a', 3);
      const nx = e.x + e.vx * dt, ny = e.y + e.vy * dt;
      const wall = nx < WALL + e.r + 1 || nx > RW - WALL - e.r - 1 || ny < WALL + e.r + 1 || ny > RH - WALL - e.r - 1 || solidAt(G.room, nx + Math.cos(e.ca) * e.r, ny + Math.sin(e.ca) * e.r);
      if (wall || e.t <= 0) {
        e.vx = e.vy = 0; e.state = 'stun'; e.t = wall ? 0.9 : 0.4; e.pose = 0;
        if (wall) { G.shake = 8; SFX.play('boom'); const n = enraged ? 10 : 7; for (let i = 0; i < n; i++) enemyShoot(e, e.ca + Math.PI + (i / (n - 1) - 0.5) * 2.2, rand(100, 150), 'rock'); }
      }
    } else if (e.state === 'stun') { moveEnemy(e, 0, 0, 0, dt, 10); if (e.t <= 0) { e.state = 'move'; e.atkCd = rand(1.0, 1.6); } }
    else if (e.state === 'fan') {
      moveEnemy(e, 0, 0, 0, dt, 10);
      if (e.t <= 0) {
        if (e.vol-- <= 0) { e.state = 'move'; e.pose = 0; e.atkCd = rand(1.2, 1.8); return; }
        SFX.play('throw'); e.pose = e.pose === 1 ? 2 : 1; faceFrom(e, dxp, dyp);
        for (let i = 0; i < 5; i++) enemyShoot(e, angP + (i - 2) * 0.28 + (e.vol % 2 ? 0.14 : 0), 145, 'dagger');
        e.t = 0.45;
      }
    } else if (e.state === 'slamwind') {
      moveEnemy(e, 0, 0, 0, dt, 10);
      if (e.t <= 0) { SFX.play('boom'); G.shake = 7; e.pose = 2; for (let i = 0; i < 14; i++) enemyShoot(e, i * TAU / 14, 110, 'rock'); slashFx(e.x, e.y, 0, '#cfa070', 26); e.state = 'stun'; e.t = 0.6; }
    } else if (e.state === 'summon') {
      moveEnemy(e, 0, 0, 0, dt, 10);
      if (e.t <= 0) { e.summoned = true; SFX.play('roar'); for (const s of [-1, 1]) { const [sx, sy] = nearestFree(G.room, e.x + s * 60, e.y); spawnEnemy('goblin', sx, sy, true); } e.state = 'move'; e.pose = 0; e.atkCd = 1.5; }
    }
  },
  banshee(e, dt, { dxp, dyp, dist, angP }) {
    const enraged = e.hp < e.maxHp * 0.5;
    if (e.state === 'move') {
      const w = Math.sin(G.time * 1.5) * 0.9; const [mx, my] = norm(dxp / dist - dyp / dist * w, dyp / dist + dxp / dist * w);
      moveEnemy(e, mx, my, dist > 90 ? e.d.speed : -e.d.speed * 0.5, dt, 2);
      if (e.atkCd <= 0) {
        const a = pick(['spiral', 'rings', 'vanish', enraged ? 'spiral' : 'rings']); e.state = a; e.pose = 1; e.face = 'down'; e.flip = false;
        if (a === 'spiral') { e.t = enraged ? 3 : 2.3; e.sa = angP; e.st = 0; SFX.play('cast'); }
        if (a === 'rings') { e.t = 0; e.vol = enraged ? 4 : 3; }
        if (a === 'vanish') { e.t = 0.45; SFX.play('cast'); }
      }
    } else if (e.state === 'spiral') {
      moveEnemy(e, 0, 0, 0, dt, 4); e.st -= dt; e.sa += dt * 2.2;
      if (e.st <= 0) { e.st = 0.1; SFX.play('orb'); const arms = enraged ? 3 : 2; for (let i = 0; i < arms; i++) enemyShoot(e, e.sa + i * TAU / arms, 95, 'orbP'); }
      if (e.t <= 0) { e.state = 'move'; e.pose = 0; e.atkCd = rand(1.3, 2); }
    } else if (e.state === 'rings') {
      moveEnemy(e, 0, 0, 0, dt, 4);
      if (e.t <= 0) {
        if (e.vol-- <= 0) { e.state = 'move'; e.pose = 0; e.atkCd = rand(1.2, 1.8); return; }
        SFX.play('orb'); const n = 14, off = e.vol % 2 ? TAU / n / 2 : 0;
        for (let i = 0; i < n; i++) enemyShoot(e, off + i * TAU / n, 80, 'orbP');
        e.t = 0.55;
      }
    } else if (e.state === 'vanish') {
      moveEnemy(e, 0, 0, 0, dt, 6); e.alpha = Math.max(0, e.t / 0.45); e.inv = true;
      if (e.t <= 0) {
        const spots = freeTiles(G.room, G.player, 130); const s = pick(spots.length ? spots : freeTiles(G.room));
        e.x = s[0]; e.y = s[1]; e.state = 'appear'; e.t = 0.45;
      }
    } else if (e.state === 'appear') {
      e.alpha = 1 - e.t / 0.45;
      if (e.t <= 0) { e.alpha = 1; e.inv = false; SFX.play('orb'); for (let i = 0; i < 10; i++) enemyShoot(e, angP + i * TAU / 10, 105, 'orbP'); e.state = 'move'; e.pose = 0; e.atkCd = rand(0.9, 1.4); }
    }
  },
  // Final boss: three phases. It runs one attack at a time while it keeps moving.
  thornheart(e, dt, { angP }) {
    const ratio = e.hp / e.maxHp, ph = ratio > 0.66 ? 1 : ratio > 0.33 ? 2 : 3;
    if (ph !== e.ph) {
      e.ph = ph; e.state = 'shift'; e.t = 1.8; e.atk = null; G.ebul.length = 0; G.hazards.length = 0;
      SFX.play('roar'); G.shake = 12;
      showBanner(ph === 2 ? 'Its Chains Break' : 'Unbound Fury', ph === 2 ? 'The Thornheart tears free' : 'The Thornheart rages', true);
      for (let i = 0; i < 40; i++) { const a = rand(0, TAU); part(e.x, e.y - 14, Math.cos(a) * 160, Math.sin(a) * 160, 0.8, i % 2 ? '#e0353d' : '#2f4228', 3); }
    }
    if (e.state === 'shift') { moveEnemy(e, 0, 0, 0, dt, 4); if (e.t <= 0) { e.state = 'move'; e.atkCd = 0.6; } return; }
    if (ph === 1) {
      const tx = MCX + Math.sin(G.time * 0.7) * 40, ty = WALL + 80; const [mx, my] = norm(tx - e.x, ty - e.y);
      moveEnemy(e, mx, my, hyp(tx - e.x, ty - e.y) > 3 ? e.d.speed : 0, dt, 3);
    } else {
      e.retarget = (e.retarget || 0) - dt;
      if (!e.tx || e.retarget <= 0 || hyp(e.tx - e.x, e.ty - e.y) < 8) {
        const spots = freeTiles(G.room, G.player, 110); const s = pick(spots.length ? spots : freeTiles(G.room)); e.tx = s[0]; e.ty = s[1]; e.retarget = 2.5;
      }
      const [mx, my] = norm(e.tx - e.x, e.ty - e.y); moveEnemy(e, mx, my, e.d.speed * (ph === 3 ? 1.4 : 1.1), dt, 2);
    }
    if (!e.atk && e.atkCd <= 0) {
      const opts = ['spiral', 'wall', 'thorns', 'aimed', 'summon'];
      if (ph >= 2) opts.push('nova', 'thorns');
      if (ph === 3) opts.push('spiral', 'wall');
      let k = pick(opts); if (k === e.lastAtk) k = pick(opts);
      if (k === 'summon' && G.enemies.length > 3) k = 'aimed';
      e.lastAtk = k;
      e.atk = { k, t: 0, n: 0, dur: k === 'spiral' ? (ph === 3 ? 3.2 : 2.4) : 0, sa: angP, dir: Math.random() < 0.5 ? 1 : -1 };
      if (k === 'spiral') SFX.play('cast');
    }
    const A = e.atk; if (!A) return;
    A.t -= dt;
    if (A.k === 'spiral') {
      A.dur -= dt; A.sa += dt * 2.1 * A.dir;
      if (A.t <= 0) { A.t = ph === 3 ? 0.08 : 0.1; SFX.play('orb'); const arms = ph + 1; for (let i = 0; i < arms; i++) enemyShoot(e, A.sa + i * TAU / arms, 92, 'shard'); }
      if (A.dur <= 0) endAtk(e);
    } else if (A.k === 'wall') {
      if (A.t <= 0) {
        if (A.n >= (ph === 1 ? 2 : 3)) { endAtk(e); return; }
        SFX.play('orb'); A.t = 1.0;
        if (!(ph >= 2 && A.n % 2 === 1)) { const gap = rand(WALL + 40, RW - WALL - 40); for (let x = WALL + 8; x < RW - WALL; x += 15) if (Math.abs(x - gap) > 30) shootFrom(x, WALL + 6, Math.PI / 2, 72, 'orbP'); }
        else { const gap = rand(WALL + 50, RH - WALL - 50), left = Math.random() < 0.5;
          for (let y = WALL + 8; y < RH - WALL; y += 15) if (Math.abs(y - gap) > 30) shootFrom(left ? WALL + 6 : RW - WALL - 6, y, left ? 0 : Math.PI, 72, 'orbP'); }
        A.n++;
      }
    } else if (A.k === 'thorns') {
      if (A.t <= 0) {
        if (A.n >= (ph === 3 ? 3 : 2)) { endAtk(e); return; }
        const p = G.player, count = 2 + ph;
        G.hazards.push({ x: p.x, y: p.y, warn: 0.9, t: 0, r: 18 });
        for (let i = 1; i < count; i++) { const a = rand(0, TAU), d = rand(30, 80); G.hazards.push({ x: clamp(p.x + Math.cos(a) * d, WALL + 16, RW - WALL - 16), y: clamp(p.y + Math.sin(a) * d, WALL + 16, RH - WALL - 16), warn: 0.9 + rand(0, 0.25), t: 0, r: 18 }); }
        A.n++; A.t = 1.1;
      }
    } else if (A.k === 'aimed') {
      if (A.t <= 0) {
        if (A.n >= 3) { endAtk(e); return; }
        SFX.play('throw'); const spread = ph === 3 ? 7 : 5;
        for (let i = 0; i < spread; i++) enemyShoot(e, angP + (i - (spread - 1) / 2) * 0.16, 155, 'shard');
        A.n++; A.t = 0.38;
      }
    } else if (A.k === 'nova') {
      if (A.t <= 0) {
        if (A.n >= 2) { endAtk(e); return; }
        SFX.play('boom'); G.shake = 5; const n = 20, off = A.n ? TAU / n / 2 : 0;
        for (let i = 0; i < n; i++) enemyShoot(e, off + i * TAU / n, 100, 'shard');
        A.n++; A.t = 0.35;
      }
    } else if (A.k === 'summon') {
      SFX.play('roar');
      const type = ph === 1 ? 'goblin' : ph === 2 ? 'ghost' : 'wraith';
      for (const s of [-1, 1]) { const [sx, sy] = nearestFree(G.room, e.x + s * 70, e.y + 40); spawnEnemy(type, sx, sy, true); }
      endAtk(e);
    }
  },
};
function endAtk(e) { e.atk = null; e.atkCd = rand(0.7, 1.3) * (e.ph === 3 ? 0.65 : 1); }

// ===================================================================== combat
function damageEnemy(e, dmg, kx, ky, src, crit = false) {
  if (e.state === 'spawn' || e.state === 'shift' || e.inv || e.hp <= 0) return false;
  e.hp -= dmg; e.flash = 0.09;
  const kb = e.d.boss ? 0.15 : 1;
  e.vx += kx * 90 * kb; e.vy += ky * 90 * kb;
  const fr = G.player.skills.frost || 0;
  if (fr && src === 'tear' && !e.d.boss && Math.random() < fr * 0.2) { e.slow = 2; for (let i = 0; i < 5; i++) part(e.x, e.y - 8, rand(-30, 30), rand(-30, 30), 0.5, '#bfefff', 2); }
  for (let i = 0; i < 4; i++) part(e.x + rand(-4, 4), e.y - 8 + rand(-4, 4), kx * 60 + rand(-40, 40), ky * 60 + rand(-40, 40), rand(0.2, 0.4), e.d.color, 2);
  G.texts.push({ x: e.x + rand(-4, 4), y: e.y - 22, t: crit ? 0.8 : 0.6, text: crit ? fmt(dmg) + '!' : fmt(dmg), color: crit ? '#ffd27a' : '#fff' });
  SFX.play('hit');
  if (e.hp <= 0) killEnemy(e);
  return true;
}
function killEnemy(e) {
  const p = G.player;
  e.dead = true; G.kills++; p.kills++;
  SFX.play(e.d.boss ? 'boom' : 'kill');
  const n = e.d.boss ? 80 : 18;
  for (let i = 0; i < n; i++) { const a = rand(0, TAU), s = rand(20, e.d.boss ? 220 : 110); part(e.x, e.y - 8, Math.cos(a) * s, Math.sin(a) * s, rand(0.3, 1), i % 3 ? e.d.color : '#1a1a1a', rand(2, 4), 80); }
  G.shake = Math.max(G.shake, e.d.boss ? 12 : 2.5);
  if (e.d.boss) {
    G.slowmo = 0.9; G.bossesKilled++;
    if (e.type === 'warlord') unlockFeat('warlord');
    if (e.type === 'banshee') unlockFeat('banshee');
    if (e.type === 'thornheart') { G.ebul.length = 0; G.hazards.length = 0; for (const o of G.enemies) if (!o.dead) { o.dead = true; part(o.x, o.y, 0, -40, 0.6, o.d.color, 4); } }
  }
  gainXp(e.d.xp);
  if (SAVE.stats.kills + G.kills >= 200) unlockFeat('slayer');
  const luck = p.luck;
  if (Math.random() < 0.32 + luck * 0.05 + upRank('greed') * 0.08) dropPickup(Math.random() < 0.12 ? 'bigcrystal' : 'crystal', e.x, e.y);
  if (Math.random() < (0.05 + luck * 0.02) * Math.max(0.25, 1 - 0.15 * G.asc)) dropPickup('halfheart', e.x, e.y);
  if (!e.d.boss && !e.summoned && Math.random() < 0.05 + luck * 0.01) dropGear(rollItem(G.floor, luck), e.x, e.y);
  const v = p.skills.vamp || 0;
  if (v && ++p.vampKills >= 16 - v * 4) { p.vampKills = 0; if (p.hp < p.maxHp) { p.hp += 1; SFX.play('heart'); G.texts.push({ x: p.x, y: p.y - 26, t: 0.9, text: '+♥', color: '#ff6a7a' }); } }
}
function gainXp(n) {
  const p = G.player; if (p.level >= LV_CAP) return;
  p.xp += Math.round(n * (1 + upRank('wisdom') * 0.15 + p.xpBonus / 100));
  let up = false;
  while (p.level < LV_CAP && p.xp >= xpNeed(p.level)) { // each level: a pick for this run, and a little lasting strength
    p.xp -= xpNeed(p.level); p.level++; G.pendingLv++; G.lvDelay = 0.45; up = true;
    p.dmg += heroDmg(p.level) - heroDmg(p.level - 1);
    const dh = heroHearts(p.level) - heroHearts(p.level - 1); if (dh) { p.maxHp += dh; p.hp += dh; }
  }
  if (p.level >= LV_CAP) p.xp = 0;
  if (up) saveHero();
  if (p.level >= 10) unlockFeat('level10');
}
function saveHero() { if (G.ended) return; SAVE.hero = { level: G.player.level, xp: G.player.xp }; persist(); }
function hurtPlayer(n, sx, sy) {
  const p = G.player;
  if (p.inv > 0 || G.dying || mode !== 'play' || G.victoryT) return;
  if (Math.random() * 100 < Math.min(45, p.block)) { // the shield catches it
    p.inv = 0.45; SFX.play('deny'); G.texts.push({ x: p.x, y: p.y - 28, t: 0.7, text: 'Block', color: '#cfe3ff' });
    for (let i = 0; i < 8; i++) part(p.x, p.y - 10, rand(-60, 60), rand(-60, 20), 0.3, '#cfe3ff', 2);
    return;
  }
  p.hp -= n; p.inv = 1.1; G.freeze = 0.07; G.shake = 7; G.hurtFlash = 0.25;
  if (G.room.type === 'boss') G.bossHit = true;
  const [kx, ky] = norm(p.x - sx, p.y - sy); p.vx += kx * 160; p.vy += ky * 160;
  SFX.play('hurt');
  for (let i = 0; i < 12; i++) part(p.x, p.y - 8, rand(-90, 90), rand(-90, 60), rand(0.3, 0.6), '#c3243a', 2, 120);
  const m = p.skills.mantle || 0;
  if (m) { const k = 6 + m * 2; for (let i = 0; i < k; i++) { const a = i * TAU / k; fireTear(p.x, p.y - 6, Math.cos(a), Math.sin(a), { dmg: 2 + m * 1.5, thorn: true }); } }
  if (p.hp <= 0) {
    if (p.revive > 0) { // Second Wind
      p.revive--; p.hp = 2; p.inv = 2.2; G.ebul.length = 0; G.hazards.length = 0; G.slowmo = 0.6; SFX.play('levelup');
      showBanner('Second Wind', 'You rise again');
      for (let i = 0; i < 40; i++) { const a = rand(0, TAU); part(p.x, p.y - 8, Math.cos(a) * 140, Math.sin(a) * 140, 0.7, '#ffd27a', 3); }
      for (const e of G.enemies) if (!e.d.boss && hyp(e.x - p.x, e.y - p.y) < 70) { const [nx, ny] = norm(e.x - p.x, e.y - p.y); damageEnemy(e, 20, nx, ny, 'burst'); }
      return;
    }
    p.hp = 0; G.dying = 1.4; G.slowmo = 1.4; SFX.play('die');
  }
}
function fireTear(x, y, dx, dy, o = {}) {
  const p = G.player;
  const sp = p.shotSpeed * (o.thorn ? 1.1 : 1), crit = !o.dmg && Math.random() * 100 < Math.min(40, p.crit);
  G.tears.push({ x, y, vx: dx * sp + (o.thorn ? 0 : p.vx * 0.25), vy: dy * sp + (o.thorn ? 0 : p.vy * 0.25), r: o.thorn ? 3 : 3.5 + Math.min(2, p.dmg / 6),
    dmg: o.dmg || p.dmg * (crit ? 2 : 1), crit, life: (o.thorn ? 140 : p.range) / sp, pierce: o.thorn ? 0 : p.skills.pierce || 0,
    bounce: o.thorn ? 0 : p.skills.bounce || 0, homing: o.thorn ? 0 : p.skills.homing || 0, hit: new Set(), thorn: !!o.thorn });
}
function playerShoot(ax, ay) {
  const p = G.player;
  const base = Math.atan2(ay, ax), n = 1 + (p.skills.split || 0), spread = 0.17;
  for (let i = 0; i < n; i++) { const a = base + (i - (n - 1) / 2) * spread; fireTear(p.x + Math.cos(a) * 5, p.y - 8 + Math.sin(a) * 4, Math.cos(a), Math.sin(a)); }
  if (p.skills.rear) fireTear(p.x, p.y - 8, -Math.cos(base), -Math.sin(base));
  p.castT = 0.16; p.atkT = SWING;
  SFX.play('shoot');
}
function slashFx(x, y, ang, color, size = 14) { G.parts.push({ x, y, vx: 0, vy: 0, t: 0.16, max: 0.16, color, size, arc: ang, grav: 0 }); }
function part(x, y, vx, vy, t, color, size = 2, grav = 0) {
  if (G.parts.length > 500) G.parts.shift();
  G.parts.push({ x, y, vx, vy, t, max: t, color, size, grav });
}
function dropPickup(type, x, y) {
  const [px, py] = solidAt(G.room, x, y) ? nearestFree(G.room, x, y) : [x, y];
  G.room.pickups.push({ type, x: px, y: py, vx: rand(-50, 50), vy: rand(-50, 50), z: 0, vz: 70, t: 0, delay: 0.35 });
}

// ===================================================================== input
const keys = new Set();
const input = { mx: 0, my: 0, ax: 0, ay: 0, mouseX: 0, mouseY: 0, mouseDown: false };
const sticks = { move: null, aim: null };
window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k) && mode !== 'menu') ev.preventDefault();
  keys.add(k); SFX.init();
  if (mode === 'title') {
    if (k === 'enter') startGame();
  } else if (mode === 'play' && (k === 'escape' || k === 'p')) pauseGame();
  else if (mode === 'pause' && (k === 'escape' || k === 'p')) resumeGame();
  else if (mode === 'dead' && k === 'enter') startGame();
  else if (mode === 'menu' && k === 'escape') closeMenus();
  else if (mode === 'levelup') lvKey(k);
  else if (mode === 'story' && (k === 'enter' || k === 'escape')) closeStory();
  if (k === 'm') toggleSound();
});
window.addEventListener('keyup', (ev) => keys.delete(ev.key.toLowerCase()));
window.addEventListener('blur', () => { keys.clear(); input.mouseDown = false; if (mode === 'play') pauseGame(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play') pauseGame(); });

function canvasPoint(cx, cy) { const r = cv.getBoundingClientRect(); return [(cx - r.left) / r.width * VW, (cy - r.top) / r.height * VH]; }
const PAUSE_BTN = { x: 258, y: 10, w: 20, h: 20 };
const inPauseBtn = (x, y) => x >= PAUSE_BTN.x - 8 && x <= PAUSE_BTN.x + PAUSE_BTN.w + 8 && y >= PAUSE_BTN.y - 8 && y <= PAUSE_BTN.y + PAUSE_BTN.h + 8;
cv.addEventListener('mousedown', (ev) => {
  SFX.init(); const [x, y] = canvasPoint(ev.clientX, ev.clientY);
  if (mode === 'play' && inPauseBtn(x, y)) { pauseGame(); return; }
  input.mouseDown = true; input.mouseX = x; input.mouseY = y;
});
window.addEventListener('mousemove', (ev) => { const [x, y] = canvasPoint(ev.clientX, ev.clientY); input.mouseX = x; input.mouseY = y; });
window.addEventListener('mouseup', () => { input.mouseDown = false; });
cv.addEventListener('contextmenu', (ev) => ev.preventDefault());

// twin-stick touch: left half moves, right half aims; sticks appear where the thumb lands
const STICK_R = 55;
const stickEl = (which) => (which === 'move' ? $('stickMove') : $('stickAim'));
window.addEventListener('touchstart', (ev) => {
  SFX.init();
  if (mode !== 'play') return;
  for (const t of ev.changedTouches) {
    const [x, y] = canvasPoint(t.clientX, t.clientY);
    if (inPauseBtn(x, y)) { pauseGame(); ev.preventDefault(); return; }
    const which = t.clientX < window.innerWidth / 2 ? 'move' : 'aim';
    if (sticks[which]) continue;
    sticks[which] = { id: t.identifier, ox: t.clientX, oy: t.clientY, dx: 0, dy: 0 };
    const el = stickEl(which); el.style.display = 'block'; el.style.left = t.clientX + 'px'; el.style.top = t.clientY + 'px'; el.firstElementChild.style.transform = '';
  }
  ev.preventDefault();
}, { passive: false });
window.addEventListener('touchmove', (ev) => {
  for (const t of ev.changedTouches) for (const which of ['move', 'aim']) {
    const s = sticks[which]; if (!s || s.id !== t.identifier) continue;
    let dx = t.clientX - s.ox, dy = t.clientY - s.oy; const d = hyp(dx, dy);
    if (d > STICK_R) { // drag the base along so the stick never "runs out"
      const over = d - STICK_R; s.ox += dx / d * over; s.oy += dy / d * over; dx = t.clientX - s.ox; dy = t.clientY - s.oy;
      const el = stickEl(which); el.style.left = s.ox + 'px'; el.style.top = s.oy + 'px';
    }
    s.dx = dx / STICK_R; s.dy = dy / STICK_R;
    stickEl(which).firstElementChild.style.transform = `translate(${dx}px,${dy}px)`;
  }
  if (mode === 'play') ev.preventDefault();
}, { passive: false });
function endTouch(ev) {
  for (const t of ev.changedTouches) for (const which of ['move', 'aim']) {
    const s = sticks[which]; if (s && s.id === t.identifier) { sticks[which] = null; stickEl(which).style.display = 'none'; }
  }
}
window.addEventListener('touchend', endTouch); window.addEventListener('touchcancel', endTouch);
function clearSticks() { for (const w of ['move', 'aim']) { sticks[w] = null; stickEl(w).style.display = 'none'; } }

function readInput() {
  let mx = 0, my = 0, ax = 0, ay = 0;
  if (keys.has('a')) mx -= 1; if (keys.has('d')) mx += 1; if (keys.has('w')) my -= 1; if (keys.has('s')) my += 1;
  if (keys.has('arrowleft')) ax -= 1; if (keys.has('arrowright')) ax += 1; if (keys.has('arrowup')) ay -= 1; if (keys.has('arrowdown')) ay += 1;
  const ml = hyp(mx, my); if (ml > 1) { mx /= ml; my /= ml; }
  if (sticks.move) { const s = sticks.move, l = hyp(s.dx, s.dy); if (l > 0.18) { const k = Math.min(1, (l - 0.18) / 0.62); mx = s.dx / l * k; my = s.dy / l * k; } }
  if (sticks.aim) { const s = sticks.aim; if (hyp(s.dx, s.dy) > 0.3) { ax = s.dx; ay = s.dy; } }
  if (input.mouseDown && !ax && !ay) { const p = G.player; ax = input.mouseX - p.x; ay = input.mouseY - HUD - (p.y - 8); }
  const al = hyp(ax, ay); if (al) { ax /= al; ay /= al; }
  input.mx = mx; input.my = my; input.ax = ax; input.ay = ay;
}

// ===================================================================== update
function update(dt) {
  G.time += dt;
  if (G.banner) { G.banner.t += dt; if (G.banner.t > G.banner.dur) G.banner = null; }
  if (G.toasts.length) { G.toasts[0].t += dt; if (G.toasts[0].t > 3) G.toasts.shift(); }
  if (G.hurtFlash > 0) G.hurtFlash -= dt;
  G.shake = Math.max(0, G.shake - dt * 30);
  if (G.fade) return updateFade(dt);
  if (G.trans) return updateTrans(dt);
  if (G.freeze > 0) { G.freeze -= dt; return; }
  if (G.slowmo > 0) { G.slowmo -= dt; dt *= 0.35; }
  if (G.dying) { G.dying -= dt / 0.35; updateParticles(dt); if (G.dying <= 0) endRun(false); return; }
  if (G.victoryT) { G.victoryT -= dt / (G.slowmo > 0 ? 0.35 : 1); if (G.victoryT <= 0) { endRun(true); return; } }
  readInput();
  updatePlayer(dt);
  updateTears(dt);
  for (const e of G.enemies) updateEnemy(e, dt);
  separateEnemies();
  G.enemies = G.enemies.filter((e) => !e.dead);
  G.bosses = G.bosses.filter((e) => !e.dead);
  updateBullets(dt);
  updateHazards(dt);
  updatePickups(dt);
  updateParticles(dt);
  checkRoomClear();
  if (G.pendingLv > 0 && !G.dying && !G.victoryT) { G.lvDelay -= dt; if (G.lvDelay <= 0) openLevelUp(); }
}
function updatePlayer(dt) {
  const p = G.player, room = G.room;
  if (p.inv > 0) p.inv -= dt;
  if (p.castT > 0) p.castT -= dt;
  if (p.atkT > 0) p.atkT -= dt;
  const accel = 14;
  p.vx = lerp(p.vx, input.mx * p.speed, Math.min(1, accel * dt)); p.vy = lerp(p.vy, input.my * p.speed, Math.min(1, accel * dt));
  p.x += p.vx * dt; p.y += p.vy * dt;
  collideTiles(p, room, false); clampRoom(p);
  const tt = tileAt(room, toT(p.x), toT(p.y + 2));
  if (tt === 2) hurtPlayer(1, WALL + toT(p.x) * TILE + 16, WALL + toT(p.y + 2) * TILE + 16);
  const moving = hyp(p.vx, p.vy) > 8;
  if (moving) { p.anim += dt * Math.max(6, hyp(p.vx, p.vy) * 0.085); p.stepT -= dt; if (p.stepT <= 0) { p.stepT = 0.28; part(p.x + rand(-3, 3), p.y + 4, rand(-10, 10), rand(-12, -4), 0.35, 'rgba(120,110,90,0.7)', 2); } }
  else p.anim = 0;
  const fx = input.ax || input.mx, fy = input.ay || input.my;
  if (fx || fy) { if (Math.abs(fx) > Math.abs(fy)) { p.face = 'side'; p.flip = fx < 0; } else p.face = fy < 0 ? 'up' : 'down'; }
  p.fireCd -= dt;
  if ((input.ax || input.ay) && p.fireCd <= 0 && !G.victoryT) { p.fireCd = p.fireDelay; playerShoot(input.ax, input.ay); }
  const orbs = p.skills.orbit || 0;
  if (orbs) {
    p.orbA += dt * 3.2;
    for (let i = 0; i < orbs; i++) {
      const a = p.orbA + i * TAU / orbs, ox = p.x + Math.cos(a) * 24, oy = p.y - 6 + Math.sin(a) * 24;
      for (const e of G.enemies) { if (hyp(e.x - ox, e.y - 8 - oy) < e.r + 6) { const k = p.orbHits.get(e) || 0; if (G.time > k) { p.orbHits.set(e, G.time + 0.35); damageEnemy(e, p.dmg * 0.6, Math.cos(a), Math.sin(a), 'orb'); } } }
      for (const b of G.ebul) if (hyp(b.x - ox, b.y - oy) < b.r + 5) { b.dead = true; part(b.x, b.y, 0, 0, 0.2, '#9fe8ff', 3); }
    }
  }
  if (room.cleared && !G.victoryT) {
    const lane = 12;
    const tryDoor = (d, cond) => { if (room.doors[d] && cond) startTrans(d); };
    tryDoor('n', Math.abs(p.x - MCX) < lane && p.y - p.r <= WALL + 0.5 && input.my < -0.2);
    tryDoor('s', Math.abs(p.x - MCX) < lane && p.y + p.r >= RH - WALL - 0.5 && input.my > 0.2);
    tryDoor('w', Math.abs(p.y - MCY) < lane && p.x - p.r <= WALL + 0.5 && input.mx < -0.2);
    tryDoor('e', Math.abs(p.y - MCY) < lane && p.x + p.r >= RW - WALL - 0.5 && input.mx > 0.2);
    // gentle funnel: near a door, nudge the player into the lane so doors feel easy to hit
    const k = Math.min(1, 6 * dt);
    if (room.doors.n && p.y < WALL + 26 && Math.abs(p.x - MCX) < 26 && input.my < 0) p.x = lerp(p.x, MCX, k);
    if (room.doors.s && p.y > RH - WALL - 26 && Math.abs(p.x - MCX) < 26 && input.my > 0) p.x = lerp(p.x, MCX, k);
    if (room.doors.w && p.x < WALL + 26 && Math.abs(p.y - MCY) < 26 && input.mx < 0) p.y = lerp(p.y, MCY, k);
    if (room.doors.e && p.x > RW - WALL - 26 && Math.abs(p.y - MCY) < 26 && input.mx > 0) p.y = lerp(p.y, MCY, k);
  }
  for (const e of G.enemies) if (e.state !== 'spawn' && e.alpha > 0.5 && hyp(e.x - p.x, e.y - p.y) < e.r + p.r - 1) hurtPlayer(e.d.contact, e.x, e.y);
  if (room.trapdoor && hyp(p.x - MCX, p.y - MCY) < 10) descend();
  for (const ped of room.peds) {
    if (ped.taken) continue;
    const near = hyp(p.x - ped.x, p.y - ped.y) < 15;
    if (near && !ped.blocked) {
      if (ped.price > p.crystals) { ped.blocked = true; SFX.play('deny'); G.texts.push({ x: ped.x, y: ped.y - 30, t: 1, text: `Need ${ped.price}`, color: '#ff9a7a' }); }
      else takePedestal(ped);
    } else if (!near && hyp(p.x - ped.x, p.y - ped.y) > 22) ped.blocked = false;
  }
}
function takePedestal(ped) {
  const p = G.player;
  p.crystals -= ped.price; ped.taken = true;
  if (ped.kind === 'heart') { p.hp = Math.min(p.maxHp, p.hp + 2); SFX.play('heart'); G.texts.push({ x: ped.x, y: ped.y - 26, t: 1, text: '+♥', color: '#ff6a7a' }); }
  else { const u = upgradeFor(ped.id); applyUpgrade(ped.id); SFX.play('item'); showBanner(u.name, u.desc); for (let i = 0; i < 30; i++) part(ped.x, ped.y - 16, rand(-80, 80), rand(-120, 0), rand(0.4, 0.9), i % 2 ? '#e8b65a' : '#7fdcff', 2, 60); }
  if (ped.price) { SFX.play('buy'); SAVE.stats.bought++; persist(); if (SAVE.stats.bought >= 5) unlockFeat('patron'); }
}
function separateEnemies() {
  const es = G.enemies;
  for (let i = 0; i < es.length; i++) for (let j = i + 1; j < es.length; j++) {
    const a = es[i], b = es[j], dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy), m = a.r + b.r;
    if (d < m && d > 0) { const push = (m - d) / 2, nx = dx / d, ny = dy / d; if (!a.d.boss) { a.x -= nx * push; a.y -= ny * push; } if (!b.d.boss) { b.x += nx * push; b.y += ny * push; } }
  }
}
function updateTears(dt) {
  const room = G.room;
  for (const t of G.tears) {
    if (t.homing && G.enemies.length) {
      let best = null, bd = 150; for (const e of G.enemies) { if (e.state === 'spawn' || t.hit.has(e)) continue; const d = hyp(e.x - t.x, e.y - 8 - t.y); if (d < bd) { bd = d; best = e; } }
      if (best) { const sp = hyp(t.vx, t.vy), cur = Math.atan2(t.vy, t.vx), want = Math.atan2(best.y - 8 - t.y, best.x - t.x);
        let da = ((want - cur + Math.PI * 3) % TAU) - Math.PI; const turn = (2 + t.homing * 2) * dt; da = clamp(da, -turn, turn); t.vx = Math.cos(cur + da) * sp; t.vy = Math.sin(cur + da) * sp; }
    }
    t.x += t.vx * dt; t.y += t.vy * dt; t.life -= dt;
    let hitWall = false;
    if (t.x < WALL || t.x > RW - WALL) { if (t.bounce > 0) { t.bounce--; t.vx *= -1; t.x = clamp(t.x, WALL, RW - WALL); } else hitWall = true; }
    if (t.y < WALL - 10 || t.y > RH - WALL - 4) { if (t.bounce > 0) { t.bounce--; t.vy *= -1; t.y = clamp(t.y, WALL - 10, RH - WALL - 4); } else hitWall = true; }
    if (hitWall || solidAt(room, t.x, t.y + 6) || t.life <= 0) { t.dead = true; splash(t); continue; }
    for (const e of G.enemies) {
      if (t.hit.has(e) || e.dead) continue;
      if (hyp(e.x - t.x, e.y - (e.d.custom ? 14 : 8) - t.y) < e.r + t.r + 2) {
        const sp = hyp(t.vx, t.vy) || 1;
        if (e.d.shield && !e.pose && shieldBlocks(e, t.vx / sp, t.vy / sp)) { // skeletons block shots from the front
          t.dead = true; t.hit.add(e); SFX.play('clang');
          for (let i = 0; i < 6; i++) part(t.x, t.y, rand(-70, 70), rand(-70, 20), 0.3, '#ffd88a', 2, 120);
          damageEnemy(e, t.dmg * 0.2, t.vx / sp * 0.3, t.vy / sp * 0.3, 'block'); break;
        }
        if (damageEnemy(e, t.dmg, t.vx / sp, t.vy / sp, 'tear', t.crit)) {
          t.hit.add(e);
          if (t.pierce > 0) t.pierce--; else { t.dead = true; splash(t); break; }
        }
      }
    }
  }
  G.tears = G.tears.filter((t) => !t.dead);
}
function shieldBlocks(e, dx, dy) {
  const fx = e.face === 'side' ? (e.flip ? -1 : 1) : 0, fy = e.face === 'down' ? 1 : e.face === 'up' ? -1 : 0;
  return dx * fx + dy * fy < -0.55;
}
function splash(t) {
  SFX.play('splash');
  const c = t.thorn ? '#9ccf6a' : '#8fe6ff';
  for (let i = 0; i < 6; i++) part(t.x, t.y, rand(-60, 60), rand(-60, 30), rand(0.15, 0.35), c, 2, 100);
}
const SPECTRAL = { orb: 1, orbP: 1, shard: 1 };
function updateBullets(dt) {
  const p = G.player, room = G.room;
  for (const b of G.ebul) {
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
    if (b.x < WALL - 4 || b.x > RW - WALL + 4 || b.y < WALL - 4 || b.y > RH - WALL + 4 || b.life <= 0 || (!SPECTRAL[b.kind] && solidAt(room, b.x, b.y))) {
      b.dead = true; for (let i = 0; i < 4; i++) part(b.x, b.y, rand(-40, 40), rand(-40, 40), 0.25, bulletColor(b), 2); continue;
    }
    if (hyp(p.x - b.x, p.y - 6 - b.y) < p.r + b.r - 1) { b.dead = true; hurtPlayer(b.dmg, b.x - b.vx, b.y - b.vy); }
  }
  G.ebul = G.ebul.filter((b) => !b.dead);
}
const bulletColor = (b) => (b.kind === 'orb' ? '#9ff0e0' : b.kind === 'orbP' ? '#d48cff' : b.kind === 'shard' ? '#ff5a6a' : b.kind === 'rock' ? '#a08870' : '#d8d0c0');
function updateHazards(dt) {
  const p = G.player;
  for (const h of G.hazards) {
    if (h.warn > 0) {
      h.warn -= dt;
      if (h.warn <= 0) {
        h.t = 0.45; SFX.play('spike'); G.shake = Math.max(G.shake, 3);
        for (let i = 0; i < 10; i++) part(h.x, h.y, rand(-60, 60), rand(-90, -20), 0.4, i % 2 ? '#3b2a3e' : '#c9b8a8', 2, 160);
        if (hyp(p.x - h.x, p.y - h.y) < h.r + p.r - 2) hurtPlayer(1, h.x, h.y);
      }
    } else { h.t -= dt; if (h.t <= 0) h.dead = true; }
  }
  G.hazards = G.hazards.filter((h) => !h.dead);
}
function updatePickups(dt) {
  const p = G.player, list = G.room.pickups;
  for (const k of list) {
    k.t += dt;
    if (k.vz || k.z > 0) { k.vz -= 260 * dt; k.z = Math.max(0, k.z + k.vz * dt); if (k.z === 0) k.vz = 0; }
    k.x += k.vx * dt; k.y += k.vy * dt; k.vx *= Math.pow(0.02, dt); k.vy *= Math.pow(0.02, dt);
    const kr = { x: k.x, y: k.y, r: 4 }; collideTiles(kr, G.room, false); clampRoom(kr); k.x = kr.x; k.y = kr.y;
    if (k.t < k.delay) continue;
    if (k.type === 'gear') { if (hyp(p.x - k.x, p.y - k.y) < p.r + 8) { if (takeGear(k)) k.dead = true; } else k.warned = false; continue; }
    const isHeart = k.type === 'heart' || k.type === 'halfheart';
    const canTake = !isHeart || p.hp < p.maxHp;
    const d = hyp(p.x - k.x, p.y - k.y) || 1;
    if (canTake && d < 56) { const pull = (1 - d / 56) * 600 * dt; k.x += (p.x - k.x) / d * pull; k.y += (p.y - k.y) / d * pull; }
    if (canTake && d < p.r + 6) {
      k.dead = true;
      if (k.type === 'crystal') { p.crystals += 1; SFX.play('crystal'); }
      else if (k.type === 'bigcrystal') { p.crystals += 5; SFX.play('crystal'); G.texts.push({ x: k.x, y: k.y - 14, t: 0.8, text: '+5', color: '#8fe6ff' }); }
      else { p.hp = Math.min(p.maxHp, p.hp + (k.type === 'heart' ? 2 : 1)); SFX.play('heart'); }
      if (p.crystals >= 30) unlockFeat('hoarder');
      for (let i = 0; i < 6; i++) part(k.x, k.y - 4, rand(-40, 40), rand(-60, 0), 0.3, isHeart ? '#ff6a7a' : '#8fe6ff', 2);
    }
  }
  G.room.pickups = list.filter((k) => !k.dead);
}
function updateParticles(dt) {
  for (const q of G.parts) { q.t -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += (q.grav || 0) * dt; q.vx *= Math.pow(0.1, dt); }
  G.parts = G.parts.filter((q) => q.t > 0);
  for (const t of G.texts) { t.t -= dt; t.y -= 22 * dt; }
  G.texts = G.texts.filter((t) => t.t > 0);
}
function checkRoomClear() {
  const room = G.room;
  if (room.cleared || G.enemies.length) return;
  room.cleared = true;
  SFX.play('door'); G.shake = Math.max(G.shake, 3);
  const luck = G.player.luck;
  if (room.type === 'boss') {
    if (!G.bossHit) unlockFeat('untouched');
    if (G.floor === 3) unlockFeat('twins');
    if (G.floor === FINAL_FLOOR) {
      unlockFeat('victory'); if (G.asc >= 3) unlockFeat('asc3');
      G.victoryT = 3.2; SFX.play('win'); showBanner('The Thornheart Falls', 'The thorns wither. You are free.', true);
      return;
    }
    room.trapdoor = true;
    room.peds.push(makePed('skill', MCX, MCY - 60, 0));
    dropGear(rollItem(G.floor, luck, 1), MCX, MCY + 30); // guardians always drop rare or better
    dropPickup('heart', MCX - 40, MCY + 40); for (let i = 0; i < 4; i++) dropPickup('crystal', MCX + 40, MCY + 40);
    showBanner('Guardian Slain', 'A passage opens below');
  } else {
    const r = Math.random() - luck * 0.04;
    const [x, y] = nearestFree(room, MCX, MCY);
    if (r < 0.22 * Math.max(0.3, 1 - 0.15 * G.asc)) dropPickup('heart', x, y);
    else if (r < 0.52) for (let i = 0; i < 3; i++) dropPickup('crystal', x, y);
    else if (r < 0.66) dropPickup('bigcrystal', x, y);
  }
}
function startTrans(dir) {
  const [dx, dy] = DIRS[dir], to = roomAt(G.room.gx + dx, G.room.gy + dy);
  if (!to) return;
  if (!to.bg) to.bg = renderRoomBg(to);
  G.trans = { from: G.room, to, dir, t: 0, dur: 0.38 };
  G.tears.length = 0; G.ebul.length = 0;
}
function updateTrans(dt) {
  const tr = G.trans; tr.t += dt;
  if (tr.t >= tr.dur) { G.trans = null; enterRoom(tr.to, tr.dir); }
}
function descend() {
  if (G.fade) return;
  SFX.play('descend');
  G.fade = { t: 0, dur: 1.2, swapped: false };
}
function updateFade(dt) {
  const f = G.fade; f.t += dt;
  if (!f.swapped && f.t >= f.dur / 2) {
    f.swapped = true; G.floor++;
    genFloor(); enterRoom(G.start, null);
    showBanner(G.floor === FINAL_FLOOR ? 'Final Floor' : `Floor ${G.floor}`, theme().name);
    if (G.floor >= 3) unlockFeat('depths');
  }
  if (f.t >= f.dur) { G.fade = null; if (!storySeen('floor' + G.floor)) openStory('floor' + G.floor); }
}
function showBanner(title, sub, boss) { G.banner = { title, sub, t: 0, dur: boss ? 2.6 : 2.4, boss }; }

// ===================================================================== render
function render() {
  ctx.setTransform(K, 0, 0, K, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, VH);
  if (!G) return;
  const sx = G.shake ? rand(-G.shake, G.shake) * 0.5 : 0, sy = G.shake ? rand(-G.shake, G.shake) * 0.5 : 0;
  ctx.save();
  ctx.beginPath(); ctx.rect(0, HUD, RW, RH); ctx.clip();
  if (G.trans) {
    const tr = G.trans, k = ease(Math.min(1, tr.t / tr.dur)), [dx, dy] = DIRS[tr.dir];
    const ox = -dx * RW * k, oy = -dy * RH * k;
    ctx.drawImage(tr.from.bg, ox, HUD + oy, RW, RH); drawDoors(tr.from, ox, HUD + oy);
    ctx.drawImage(tr.to.bg, ox + dx * RW, HUD + oy + dy * RH, RW, RH); drawDoors(tr.to, ox + dx * RW, HUD + oy + dy * RH);
  } else {
    ctx.translate(sx, HUD + sy);
    drawWorld();
  }
  ctx.restore();
  drawHud();
  if (G.bosses.length) drawBossBar();
  if (G.banner) drawBanner(G.banner);
  if (G.toasts.length) drawToast(G.toasts[0]);
  if (G.hurtFlash > 0) { ctx.fillStyle = `rgba(160,0,20,${G.hurtFlash * 0.8})`; ctx.fillRect(0, HUD, RW, RH); }
  if (G.victoryT) { ctx.fillStyle = `rgba(255,240,210,${clamp(1 - G.victoryT / 3.2, 0, 0.6)})`; ctx.fillRect(0, HUD, RW, RH); }
  if (G.fade) { const f = G.fade, a = f.t < f.dur / 2 ? f.t / (f.dur / 2) : 1 - (f.t - f.dur / 2) / (f.dur / 2); ctx.fillStyle = `rgba(0,0,0,${clamp(a, 0, 1)})`; ctx.fillRect(0, 0, VW, VH); }
  if (G.dying) { ctx.fillStyle = `rgba(30,0,0,${clamp(1 - G.dying / 1.4, 0, 0.7)})`; ctx.fillRect(0, 0, VW, VH); }
}
function drawWorld() {
  const room = G.room, p = G.player, th = theme();
  ctx.drawImage(room.bg, 0, 0, RW, RH);
  drawDoors(room, 0, 0);
  if (room.trapdoor) drawTrapdoor();
  for (const h of G.hazards) drawHazard(h);
  for (const ped of room.peds) if (!ped.taken) drawPedestal(ped);
  for (const k of room.pickups) drawPickup(k);
  // lighting: darken the room before the actors so characters stay bright and readable
  lctx.globalCompositeOperation = 'source-over'; lctx.clearRect(0, 0, lightCv.width, lightCv.height);
  lctx.fillStyle = `rgba(4,5,12,${th.dark})`; lctx.fillRect(0, 0, lightCv.width, lightCv.height);
  lctx.globalCompositeOperation = 'destination-out';
  const L = (x, y, r, a = 1) => { lctx.globalAlpha = a; lctx.drawImage(LIGHT, (x - r) / 2, (y - r) / 2, r, r); };
  L(p.x, p.y - 8, 230); L(MCX, MCY, 460, 0.35);
  for (const t of G.tears) L(t.x, t.y, 50, 0.6);
  for (const b of G.ebul) L(b.x, b.y, 40, 0.5);
  for (const e of G.enemies) if (e.d.flying) L(e.x, e.y - 10, e.d.custom ? 180 : 70, 0.6);
  for (const k of room.pickups) L(k.x, k.y, 40, 0.6);
  for (const ped of room.peds) if (!ped.taken) L(ped.x, ped.y - 14, 70, 0.8);
  for (const h of G.hazards) L(h.x, h.y, 50, 0.6);
  if (room.trapdoor) L(MCX, MCY, 60, 0.7);
  lctx.globalAlpha = 1;
  ctx.drawImage(lightCv, 0, 0, RW, RH);
  const actors = [...G.enemies, p].sort((a, b) => a.y - b.y);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  for (const a of actors) { ctx.beginPath(); ctx.ellipse(a.x, a.y + 3, a.r + 2, (a.r + 2) * 0.45, 0, 0, TAU); ctx.fill(); }
  for (const a of actors) { if (a === p) drawPlayer(); else if (a.d.custom) drawThornheart(a); else drawEnemy(a); }
  for (const e of G.enemies) if (e.state === 'aim') { ctx.strokeStyle = `rgba(255,70,40,${0.3 + 0.3 * Math.sin(G.time * 30)})`; ctx.lineWidth = e.r * 1.6; ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x + Math.cos(e.ca) * 500, e.y + Math.sin(e.ca) * 500); ctx.stroke(); }
  ctx.globalCompositeOperation = 'lighter';
  for (const t of G.tears) ctx.drawImage(t.thorn ? GLOW.green : GLOW.cyan, t.x - 10, t.y - 10, 20, 20);
  for (const b of G.ebul) if (SPECTRAL[b.kind]) ctx.drawImage(b.kind === 'orb' ? GLOW.teal : b.kind === 'shard' ? GLOW.red : GLOW.violet, b.x - 11, b.y - 11, 22, 22);
  ctx.globalCompositeOperation = 'source-over';
  for (const t of G.tears) drawTear(t);
  for (const b of G.ebul) drawBullet(b);
  const orbs = p.skills.orbit || 0;
  for (let i = 0; i < orbs; i++) { const a = p.orbA + i * TAU / orbs; const ox = p.x + Math.cos(a) * 24, oy = p.y - 6 + Math.sin(a) * 24;
    ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(GLOW.cyan, ox - 12, oy - 12, 24, 24); ctx.globalCompositeOperation = 'source-over';
    if (IMG.c16) ctx.drawImage(IMG.c16, ox - 6, oy - 6, 12, 12); }
  for (const q of G.parts) {
    const a = clamp(q.t / q.max, 0, 1);
    if (q.arc !== undefined) { ctx.strokeStyle = q.color; ctx.globalAlpha = a; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(q.x, q.y, q.size * (1.2 - a * 0.4), q.arc - 1.1, q.arc + 1.1); ctx.stroke(); ctx.globalAlpha = 1; continue; }
    ctx.globalAlpha = a; ctx.fillStyle = q.color; ctx.fillRect(q.x - q.size / 2, q.y - q.size / 2, q.size, q.size);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center'; ctx.font = '600 9px "Alegreya Sans", sans-serif';
  for (const t of G.texts) { ctx.globalAlpha = clamp(t.t * 3, 0, 1); ctx.fillStyle = '#000'; ctx.fillText(t.text, t.x + 1, t.y + 1); ctx.fillStyle = t.color; ctx.fillText(t.text, t.x, t.y); }
  ctx.globalAlpha = 1;
  for (const ped of room.peds) if (!ped.taken && hyp(p.x - ped.x, p.y - ped.y) < 70) drawPedLabel(ped);
}
function drawDoors(room, ox, oy) {
  const th = theme();
  for (const d in room.doors) {
    const [dx, dy] = DIRS[d], n = roomAt(room.gx + dx, room.gy + dy);
    const special = n.type === 'boss' || room.type === 'boss' ? 'boss' : n.type === 'treasure' ? 'treasure' : n.type === 'shop' ? 'shop' : '';
    const frame = special === 'boss' ? '#7a2a24' : special === 'treasure' ? '#c99a3a' : special === 'shop' ? '#3a8ab0' : '#5c6470';
    const glow = special === 'boss' ? '#ff4a3a' : special === 'treasure' ? '#ffd27a' : th.rune;
    ctx.save(); ctx.translate(ox + (d === 'w' ? WALL / 2 : d === 'e' ? RW - WALL / 2 : MCX), oy + (d === 'n' ? WALL / 2 : d === 's' ? RH - WALL / 2 : MCY));
    ctx.rotate(d === 'n' ? 0 : d === 's' ? Math.PI : d === 'w' ? -Math.PI / 2 : Math.PI / 2);
    ctx.fillStyle = '#0c0d10'; ctx.fillRect(-20, -16, 40, 32);
    ctx.fillStyle = frame; ctx.fillRect(-19, -16, 6, 32); ctx.fillRect(13, -16, 6, 32); ctx.fillRect(-19, -16, 38, 6);
    ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(-19, -16, 38, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(-13, -10, 1, 26); ctx.fillRect(12, -10, 1, 26);
    if (room.cleared) {
      const g = ctx.createLinearGradient(0, -10, 0, 16); g.addColorStop(0, '#000'); g.addColorStop(1, '#1b1d24'); ctx.fillStyle = g; ctx.fillRect(-13, -10, 26, 26);
    } else {
      ctx.fillStyle = '#2a2d34'; ctx.fillRect(-13, -10, 26, 26);
      ctx.fillStyle = '#4a4f5a'; for (let i = -10; i <= 8; i += 6) ctx.fillRect(i, -10, 3, 26);
      ctx.fillStyle = glow; ctx.shadowColor = glow; ctx.shadowBlur = 8; ctx.fillRect(-2, 0, 4, 8); ctx.shadowBlur = 0;
    }
    if (special) { ctx.fillStyle = glow; ctx.shadowColor = glow; ctx.shadowBlur = 6; ctx.fillRect(-3, -15, 6, 3); ctx.shadowBlur = 0; }
    ctx.restore();
  }
}
function drawTrapdoor() {
  ctx.fillStyle = '#0d0e12'; ctx.fillRect(MCX - 17, MCY - 13, 34, 26);
  ctx.fillStyle = '#4a3a2a'; ctx.fillRect(MCX - 15, MCY - 11, 30, 22);
  ctx.fillStyle = '#000'; ctx.fillRect(MCX - 12, MCY - 8, 24, 16);
  const a = 0.4 + 0.3 * Math.sin(G.time * 3);
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.drawImage(GLOW.cyan, MCX - 18, MCY - 14, 36, 28); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
function drawHazard(h) {
  if (h.warn > 0) {
    const a = 0.35 + 0.35 * Math.sin(G.time * 20);
    ctx.fillStyle = `rgba(255,40,40,${0.12 + clamp(1 - h.warn, 0, 1) * 0.2})`; ctx.beginPath(); ctx.ellipse(h.x, h.y, h.r, h.r * 0.6, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = `rgba(255,90,70,${a})`; ctx.lineWidth = 1.5; ctx.stroke();
  } else {
    const len = 14 * Math.min(1, (0.45 - h.t) * 12) * (0.4 + clamp(h.t / 0.45, 0, 1) * 0.6);
    ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.32, bx = h.x + (i - 3) * 4;
      ctx.strokeStyle = i % 2 ? '#3b2a3e' : '#2f4228'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(bx, h.y + 4); ctx.lineTo(bx + Math.cos(a) * len, h.y + 4 + Math.sin(a) * len); ctx.stroke();
      ctx.fillStyle = '#d8c8b8'; ctx.fillRect(bx + Math.cos(a) * len - 1, h.y + 3 + Math.sin(a) * len, 2, 2);
    }
  }
}
function drawPedestal(ped) {
  const { x, y } = ped;
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.ellipse(x, y + 6, 12, 4, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#1c1f26'; ctx.fillRect(x - 11, y - 8, 22, 14);
  ctx.fillStyle = '#5a616c'; ctx.fillRect(x - 10, y - 8, 20, 12); ctx.fillStyle = '#7b8490'; ctx.fillRect(x - 10, y - 8, 20, 3);
  const bob = Math.sin(G.time * 3 + x) * 2, iy = y - 20 + bob;
  ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(ped.kind === 'heart' ? GLOW.red : ped.kind === 'stat' ? GLOW.gold : GLOW.cyan, x - 14, iy - 14, 28, 28); ctx.globalCompositeOperation = 'source-over';
  if (ped.kind === 'heart') ctx.drawImage(HEARTS.full, x - 9, iy - 8, 18, 16);
  else {
    const info = STAT_UPS[ped.id] || SKILL_INFO[ped.id];
    ctx.fillStyle = '#0c0e14'; ctx.beginPath(); ctx.arc(x, iy, 8, 0, TAU); ctx.fill();
    ctx.strokeStyle = ped.kind === 'stat' ? '#e8b65a' : '#7fdcff'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = ped.kind === 'stat' ? '#ffd88a' : '#bff2ff'; ctx.font = '11px "Alegreya Sans", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(info.icon, x, iy + 1); ctx.textBaseline = 'alphabetic';
  }
  if (ped.price) {
    ctx.font = '700 9px "Alegreya Sans", sans-serif'; ctx.textAlign = 'center';
    const can = G.player.crystals >= ped.price;
    if (IMG.c16) ctx.drawImage(IMG.c16, x - 12, y + 7, 9, 9);
    ctx.fillStyle = '#000'; ctx.fillText(ped.price, x + 4, y + 15); ctx.fillStyle = can ? '#bff2ff' : '#ff8a7a'; ctx.fillText(ped.price, x + 3, y + 14);
  }
}
function drawPedLabel(ped) {
  const name = ped.kind === 'heart' ? 'Heart' : (STAT_UPS[ped.id] || SKILL_INFO[ped.id]).name;
  ctx.font = '600 9px "Alegreya Sans", sans-serif'; ctx.textAlign = 'center';
  const w = ctx.measureText(name).width + 10, y = ped.y - 40;
  const cx = clamp(ped.x, WALL + w / 2, RW - WALL - w / 2);
  ctx.fillStyle = 'rgba(8,9,14,0.8)'; ctx.fillRect(cx - w / 2, y - 9, w, 13);
  ctx.fillStyle = '#e8d6a8'; ctx.fillText(name, cx, y);
}
function drawPickup(k) {
  const bob = k.z + (k.vz ? 0 : Math.sin(G.time * 4 + k.x) * 1.2);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(k.x, k.y + 3, 5, 2, 0, 0, TAU); ctx.fill();
  if (k.type === 'gear') {
    const R = RARITY[k.item.r], y = k.y - 12 - bob;
    ctx.globalAlpha = 0.35 + 0.15 * Math.sin(G.time * 5); ctx.fillStyle = R.color; ctx.beginPath(); ctx.arc(k.x, y, 10, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    if (k.item.r >= 2) { const g = ctx.createLinearGradient(0, y - 34, 0, y); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, R.color); ctx.globalAlpha = 0.4; ctx.fillStyle = g; ctx.fillRect(k.x - 2, y - 34, 4, 34); ctx.globalAlpha = 1; }
    k.item.icon = k.item.icon || itemIcon(k.item, 64);
    ctx.drawImage(k.item.icon, k.x - 9, y - 9, 18, 18);
    return;
  }
  if (k.type === 'crystal' || k.type === 'bigcrystal') {
    const s = k.type === 'bigcrystal' ? 18 : 11;
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6; ctx.drawImage(GLOW.cyan, k.x - s, k.y - s / 2 - bob - s / 2, s * 2, s * 2); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    if (IMG.c16) ctx.drawImage(s > 12 ? IMG.c32 : IMG.c16, k.x - s / 2, k.y - s - bob + 2, s, s);
  } else {
    ctx.drawImage(k.type === 'heart' ? HEARTS.full : HEARTS.half, k.x - 5, k.y - 9 - bob, 10, 9);
  }
}
function drawTear(t) {
  ctx.fillStyle = t.thorn ? '#3e5a28' : '#16496a'; ctx.beginPath(); ctx.arc(t.x, t.y, t.r + 0.8, 0, TAU); ctx.fill();
  ctx.fillStyle = t.thorn ? '#9ccf6a' : '#7fdcff'; ctx.beginPath(); ctx.arc(t.x, t.y, t.r, 0, TAU); ctx.fill();
  ctx.fillStyle = '#e8fbff'; ctx.fillRect(t.x - t.r * 0.5, t.y - t.r * 0.6, Math.max(1, t.r * 0.6), Math.max(1, t.r * 0.6));
}
function drawBullet(b) {
  if (b.kind === 'dagger') {
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(Math.atan2(b.vy, b.vx));
    ctx.fillStyle = '#1a1210'; ctx.fillRect(-6, -2, 12, 4); ctx.fillStyle = '#d8d6d0'; ctx.fillRect(-1, -1, 6, 2); ctx.fillStyle = '#7a4a2a'; ctx.fillRect(-5, -1, 4, 2); ctx.restore();
  } else if (b.kind === 'rock') {
    ctx.fillStyle = '#1a1612'; ctx.fillRect(b.x - 3, b.y - 3, 6, 6); ctx.fillStyle = '#8a7660'; ctx.fillRect(b.x - 2, b.y - 2, 4, 4);
  } else if (b.kind === 'shard') {
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(Math.atan2(b.vy, b.vx));
    ctx.fillStyle = '#3a0810'; ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(0, -4); ctx.lineTo(-6, 0); ctx.lineTo(0, 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ff5a6a'; ctx.beginPath(); ctx.moveTo(5, 0); ctx.lineTo(0, -3); ctx.lineTo(-5, 0); ctx.lineTo(0, 3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd0d6'; ctx.fillRect(0, -1, 3, 1); ctx.restore();
  } else {
    ctx.fillStyle = b.kind === 'orb' ? '#2a6a66' : '#5a2a7a'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 0.8, 0, TAU); ctx.fill();
    ctx.fillStyle = bulletColor(b); ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(b.x - 1, b.y - 2, 2, 2);
  }
}
const SWING = 0.24; // seconds a sword swing shows after each shot
function drawPlayer() {
  const p = G.player, S = G.sheet;
  if (p.hp <= 0 && !G.dying) return;
  if (p.inv > 0 && Math.floor(p.inv * 14) % 2 === 0 && !G.dying) return;
  const moving = hyp(p.vx, p.vy) > 8;
  // every shot is a sword swing: raised, then the slash, drawn over the walk so his legs keep moving
  const [name, mirror] = poseFrame(S, p.face, p.flip, p.anim, moving, 0);
  const a = p.atkT > SWING - 0.07 ? 1 : p.atkT > 0 ? 2 : 0, SS = a && S.atk ? S.atk[a - 1] : S;
  const [bob, tilt] = stepMotion(p.anim, moving, S.kind);
  const breathe = moving || a ? 0 : Math.sin(G.time * 2.4) * 0.5; // standing still, he still breathes
  ctx.save();
  if (G.dying) ctx.globalAlpha = clamp(G.dying / 1.4, 0, 1);
  drawFrame(SS, name, p.x, p.y + p.r * 0.6 + bob + breathe, mirror, 0, tilt);
  ctx.restore();
}
function drawEnemy(e) {
  const S = e.sheet; if (!S) return;
  const moving = e.d.flying || hyp(e.vx, e.vy) > 8;
  const [name, mirror] = poseFrame(S, e.face, e.flip, e.anim, moving, e.pose);
  const [bob, tilt] = e.d.flying || e.pose ? [0, 0] : stepMotion(e.anim, moving, S.kind);
  const fy = e.y + e.r * 0.6 + (e.d.flying ? Math.sin(G.time * 3 + e.phase) * 2 - 3 : bob);
  ctx.save();
  ctx.globalAlpha = (e.d.alpha || 1) * e.alpha;
  drawFrame(S, name, e.x, fy, mirror, e.flash > 0 ? 0.85 : 0, tilt);
  ctx.restore();
  const top = fy - (S.cell - S.foot) * S.ds * 0.8;
  if (e.slow > 0) { ctx.fillStyle = 'rgba(160,220,255,0.9)'; ctx.beginPath(); ctx.arc(e.x, top + 4, 1.5, 0, TAU); ctx.fill(); }
  if (e.state === 'windup' || e.state === 'slamwind') { ctx.fillStyle = '#ff5a3a'; ctx.font = '700 11px "Alegreya Sans", sans-serif'; ctx.textAlign = 'center'; ctx.fillText('!', e.x, top); }
}
// The Thornheart: a giant heart bound in thorns and chains (drawn in code, no sprite sheet)
function drawThornheart(e) {
  const ph = e.ph || 1, cx = e.x, cy = e.y - 16;
  const beat = 1 + 0.07 * Math.max(0, Math.sin(G.time * (ph === 3 ? 9 : 5)));
  const a = e.alpha;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55 * a; ctx.drawImage(GLOW.red, cx - 44, cy - 44, 88, 88);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a;
  if (ph === 1) { // chains to the walls
    ctx.strokeStyle = '#6a6f7c'; ctx.lineWidth = 2; ctx.setLineDash([4, 3]);
    for (const [tx, ty] of [[WALL + 6, WALL + 6], [RW - WALL - 6, WALL + 6], [WALL + 6, MCY - 40], [RW - WALL - 6, MCY - 40]]) { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(tx, ty); ctx.stroke(); }
    ctx.setLineDash([]);
  }
  ctx.lineCap = 'round';
  const vines = 7, spin = G.time * (ph === 3 ? 1.6 : 0.6);
  for (let i = 0; i < vines; i++) {
    const ang = spin + i * TAU / vines, r0 = 14, r1 = 30 + ph * 4 + Math.sin(G.time * 3 + i) * 3;
    const sx = cx + Math.cos(ang) * r0, sy = cy + Math.sin(ang) * r0 * 0.9, ex = cx + Math.cos(ang + 0.5) * r1, ey = cy + Math.sin(ang + 0.5) * r1 * 0.9;
    ctx.strokeStyle = i % 2 ? '#3b2a3e' : '#2f4228'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(cx + Math.cos(ang + 0.2) * r1 * 0.8, cy + Math.sin(ang + 0.2) * r1 * 0.8, ex, ey); ctx.stroke();
    ctx.fillStyle = '#d8c8b8'; ctx.fillRect(ex - 1, ey - 1, 2, 2);
  }
  const w = 58 * beat, h = 58 * beat;
  ctx.drawImage(HEARTS.boss, cx - w / 2, cy - h / 2, w, h);
  if (e.flash > 0 || e.state === 'shift') { ctx.globalAlpha = (e.state === 'shift' ? 0.4 + 0.4 * Math.sin(G.time * 30) : 0.8) * a; ctx.drawImage(HEARTS.bossWhite, cx - w / 2, cy - h / 2, w, h); ctx.globalAlpha = a; }
  ctx.strokeStyle = '#1e2a18'; ctx.lineWidth = 2;
  for (const off of [-6, 4]) { ctx.beginPath(); ctx.moveTo(cx - w / 2 + 3, cy + off - 3); ctx.quadraticCurveTo(cx, cy + off + 5, cx + w / 2 - 3, cy + off - 3); ctx.stroke(); }
  const eye = ph === 1 ? '#5ad6ff' : ph === 2 ? '#ffd27a' : '#ff4a3a';
  ctx.fillStyle = '#100306'; ctx.fillRect(cx - 5, cy - 6, 10, 7);
  ctx.fillStyle = eye; ctx.shadowColor = eye; ctx.shadowBlur = 10; ctx.fillRect(cx - 3, cy - 4, 6, 3); ctx.shadowBlur = 0;
  ctx.restore();
}

// ---- HUD
function drawHud() {
  const p = G.player;
  const g = ctx.createLinearGradient(0, 0, 0, HUD); g.addColorStop(0, '#15171d'); g.addColorStop(1, '#0b0c10');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VW, HUD);
  ctx.fillStyle = '#2a2e38'; ctx.fillRect(0, HUD - 2, VW, 2);
  const hearts = Math.min(16, p.maxHp / 2);
  for (let i = 0; i < hearts; i++) {
    const hx = 8 + (i % 8) * 11, hy = 5 + Math.floor(i / 8) * 10;
    const v = p.hp - i * 2; ctx.drawImage(v >= 2 ? HEARTS.full : v === 1 ? HEARTS.half : HEARTS.empty, hx - 0.5, hy - 1, 10, 10);
  }
  const need = xpNeed(p.level), fill = clamp(p.xp / need, 0, 1);
  ctx.fillStyle = '#05060a'; ctx.fillRect(8, 29, 78, 5);
  ctx.fillStyle = '#2b6fa0'; ctx.fillRect(9, 30, 76 * fill, 3); ctx.fillStyle = '#7fdcff'; ctx.fillRect(9, 30, 76 * fill, 1);
  ctx.font = '700 9px "Alegreya Sans", sans-serif'; ctx.textAlign = 'left';
  ctx.fillStyle = '#7fdcff'; ctx.fillText(`LV ${p.level}`, 90, 35);
  if (IMG.c16) ctx.drawImage(IMG.c16, 116, 6, 13, 13);
  ctx.font = '700 11px "Alegreya Sans", sans-serif'; ctx.fillStyle = '#e9e4d8'; ctx.fillText(p.crystals, 132, 17);
  if (p.revive) { ctx.fillStyle = '#ffd27a'; ctx.font = '700 9px "Alegreya Sans", sans-serif'; ctx.fillText('✦', 118, 35); }
  ctx.textAlign = 'center';
  ctx.font = '600 9px "Alegreya Sans", sans-serif'; ctx.fillStyle = G.floor === FINAL_FLOOR ? '#ff8a7a' : '#a9a3b8'; ctx.fillText(`FLOOR ${G.floor}/${FINAL_FLOOR}`, 205, 16);
  ctx.font = '600 8px "Alegreya Sans", sans-serif'; ctx.fillStyle = '#6b6878'; ctx.fillText(theme().name.toUpperCase(), 205, 30);
  if (G.asc) { ctx.fillStyle = '#ff9a7a'; ctx.font = '700 9px "Alegreya Sans", sans-serif'; ctx.fillText(`A${G.asc}`, 140, 35); }
  ctx.fillStyle = '#20232c'; ctx.fillRect(PAUSE_BTN.x, PAUSE_BTN.y, PAUSE_BTN.w, PAUSE_BTN.h);
  ctx.fillStyle = '#a9a3b8'; ctx.fillRect(PAUSE_BTN.x + 6, PAUSE_BTN.y + 5, 3, 10); ctx.fillRect(PAUSE_BTN.x + 11, PAUSE_BTN.y + 5, 3, 10);
  drawMinimap();
}
function drawMinimap() {
  const cw = 6, ch = 4, ox = VW - GRID_W * cw - 6, oy = 3;
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(ox - 2, oy - 1, GRID_W * cw + 3, GRID_H * ch + 2);
  for (const r of G.map.values()) {
    if (!r.visited && !r.seen) continue;
    const x = ox + r.gx * cw, y = oy + r.gy * ch;
    ctx.fillStyle = r === G.room ? '#f2ecd8' : r.visited ? '#6a6f7c' : '#2e313a'; ctx.fillRect(x, y, cw - 1, ch - 1);
    const ic = r.type === 'boss' ? '#ff4a3a' : r.type === 'treasure' ? '#ffd27a' : r.type === 'shop' ? '#5ad6ff' : null;
    if (ic && r !== G.room) { ctx.fillStyle = ic; ctx.fillRect(x + 1, y + 1, 3, 1); }
  }
}
function drawBossBar() {
  let hp = 0, max = 0; for (const e of G.bosses) { hp += Math.max(0, e.hp); max += e.maxHp; }
  const w = 220, x = (VW - w) / 2, y = VH - 16;
  ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(x - 3, y - 11, w + 6, 20);
  ctx.font = '600 8px "Alegreya Sans", sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#e8b65a'; ctx.fillText(G.bossName.toUpperCase(), VW / 2, y - 3);
  ctx.fillStyle = '#2a0a0a'; ctx.fillRect(x, y, w, 5);
  const f = clamp(hp / max, 0, 1);
  ctx.fillStyle = '#c2302a'; ctx.fillRect(x, y, w * f, 5); ctx.fillStyle = '#ff7a6a'; ctx.fillRect(x, y, w * f, 1);
  if (G.bosses.some((e) => e.d.custom)) { ctx.fillStyle = '#000'; for (const t of [1 / 3, 2 / 3]) ctx.fillRect(x + w * t, y, 1, 5); }
}
function drawBanner(b) {
  const inT = 0.3, outT = 0.5; const a = b.t < inT ? b.t / inT : b.t > b.dur - outT ? (b.dur - b.t) / outT : 1;
  const y = HUD + 76;
  ctx.globalAlpha = clamp(a, 0, 1);
  const g = ctx.createLinearGradient(0, 0, VW, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(0,0,0,0.75)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, y - 22, VW, 40);
  ctx.textAlign = 'center'; ctx.font = '700 17px "Cinzel", serif';
  ctx.fillStyle = '#000'; ctx.fillText(b.title, VW / 2 + 1, y + 1); ctx.fillStyle = b.boss ? '#ff7a5a' : '#e8b65a'; ctx.fillText(b.title, VW / 2, y);
  ctx.font = '600 9px "Alegreya Sans", sans-serif'; ctx.fillStyle = '#b8b2c4'; ctx.fillText(b.sub, VW / 2, y + 12);
  ctx.globalAlpha = 1;
}
function drawToast(t) {
  const a = t.t < 0.25 ? t.t / 0.25 : t.t > 2.6 ? (3 - t.t) / 0.4 : 1;
  ctx.globalAlpha = clamp(a, 0, 1);
  ctx.font = '700 10px "Alegreya Sans", sans-serif'; const w1 = ctx.measureText('★ ' + t.text).width;
  ctx.font = '600 8px "Alegreya Sans", sans-serif'; const w2 = ctx.measureText(t.sub).width;
  const w = Math.min(VW - 16, Math.max(w1, w2) + 20), x = (VW - w) / 2, y = HUD + 8;
  ctx.fillStyle = 'rgba(20,14,6,0.92)'; ctx.fillRect(x, y, w, 30); ctx.strokeStyle = '#a8803c'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, 29);
  ctx.textAlign = 'center'; ctx.fillStyle = t.color || '#e8b65a'; ctx.font = '700 10px "Alegreya Sans", sans-serif'; ctx.fillText('★ ' + t.text, VW / 2, y + 13);
  ctx.fillStyle = '#7fdcff'; ctx.font = '600 8px "Alegreya Sans", sans-serif'; ctx.fillText(t.sub, VW / 2, y + 24);
  ctx.globalAlpha = 1;
}

// ===================================================================== screens
const OVERLAYS = ['title', 'dead', 'pause', 'levelup', 'shrine', 'feats', 'gear', 'story'];
function show(id) { for (const o of OVERLAYS) $(o).classList.toggle('hidden', o !== id); }
function startGame() {
  SFX.init();
  if (!storySeen('prologue')) { openStory('prologue', startGame); return; }
  newRun(); mode = 'play'; clearSticks();
  show(null);
  if (!storySeen('floor1')) openStory('floor1');
}
function pauseGame() {
  if (mode !== 'play') return;
  mode = 'pause'; clearSticks(); keys.clear(); input.mouseDown = false;
  renderPause();
  show('pause');
  $('btnResume').focus();
}
function renderPause() {
  const p = G.player;
  const rows = [['Hero', `Level ${p.level}`], ...statRows(p)];
  if (p.block) rows.push(['Block', Math.min(45, p.block) + '%']);
  if (p.crit) rows.push(['Critical', Math.min(40, p.crit) + '%']);
  if (G.asc) rows.push(['Ascension', G.asc]);
  if (p.revive) rows.push(['Second Wind', 'ready']);
  $('pauseStats').innerHTML = rows.map(([k, v]) => `<span>${esc(k)}</span><span>${esc(v)}</span>`).join('');
  const owned = Object.entries(p.skills).map(([id, l]) => `${SKILL_INFO[id].name}${l > 1 ? ' Lv' + l : ''}`);
  $('pauseSkills').textContent = owned.length ? owned.join(' · ') : 'No skills yet';
}
function resumeGame() { mode = 'play'; show(null); last = performance.now(); }
function toggleSound() { SFX.on = !SFX.on; store('thornbound_sound', SFX.on ? 'on' : 'off'); $('btnSound').textContent = `SOUND: ${SFX.on ? 'ON' : 'OFF'}`; }
function statRows(p) {
  return [['Damage', fmt(p.dmg)], ['Fire rate', fmt(1 / p.fireDelay) + '/s'], ['Speed', fmt(p.speed / 100, 2)], ['Range', fmt(p.range / 32)], ['Luck', p.luck]];
}
function endRun(won) {
  if (G.ended) return;
  G.ended = true; G.endShown = true;
  mode = 'dead'; clearSticks();
  const p = G.player, t = Math.floor(G.time);
  SAVE.hero = { level: p.level, xp: p.xp }; // the level stays; the gear is gone
  // bank the haul
  const parts = [['Crystals carried', p.crystals], ['Foes slain', Math.floor(G.kills / 2)], ['Depth reached', (G.floor - 1) * 10], ['Guardians', G.bossesKilled * 15]];
  if (won) parts.push(['Victory', 60]);
  const base = parts.reduce((s, [, v]) => s + v, 0), mult = 1 + 0.25 * G.asc, total = Math.round(base * mult);
  SAVE.bank += total;
  const st = SAVE.stats; st.runs++; st.kills += G.kills; st.best = Math.max(st.best, G.floor);
  if (won) { st.wins++; if (!st.bestTime || t < st.bestTime) st.bestTime = t; if (G.asc >= SAVE.ascMax && SAVE.ascMax < 5) SAVE.ascMax = G.asc + 1; }
  persist();
  $('endTitle').textContent = won ? 'UNBOUND' : 'YOU HAVE FALLEN';
  $('endTitle').style.color = won ? 'var(--rune)' : '';
  $('endSub').textContent = won ? `The Thornheart is destroyed.${G.asc ? ' Ascension ' + G.asc + ' cleared.' : ''}${SAVE.ascMax > G.asc ? ' A harder Ascension is now open.' : ''}` : `${pick(EPITAPHS)} Floor ${G.floor} · ${theme().name}. Your gear is lost; your level stays.`;
  $('endStats').innerHTML = [['Hero level', p.level], ['Floor', `${G.floor} / ${FINAL_FLOOR}`], ['Foes slain', G.kills], ['Time', `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`]]
    .map(([k, v]) => `<span>${esc(k)}</span><span>${esc(v)}</span>`).join('');
  $('endBank').innerHTML = parts.map(([k, v]) => `<span>${esc(k)}</span><span>+${v}</span>`).join('')
    + (mult > 1 ? `<span>Ascension bonus</span><span>×${mult}</span>` : '')
    + `<span class="total">Banked at the Shrine</span><span class="total">+${total}</span>`;
  $('endFeats').innerHTML = G.newFeats.map((id) => `<div>★ ${esc(FEATS[id].name)}<small>${esc(FEATS[id].reward)}</small></div>`).join('');
  show('dead'); $('btnRetry').focus();
  if (won && !storySeen('epilogue')) openStory('epilogue', () => { mode = 'dead'; show('dead'); });
}
function showTitle() {
  mode = 'title';
  SAVE.asc = clamp(SAVE.asc, 0, SAVE.ascMax);
  renderTitle();
  show('title');
}
function renderTitle() {
  const st = SAVE.stats;
  $('bestLine').textContent = st.runs ? `${st.runs} run${st.runs > 1 ? 's' : ''} · deepest floor ${st.best}${st.wins ? ` · ${st.wins} win${st.wins > 1 ? 's' : ''}` : ''}` : 'Four floors. A heart of thorns waits at the bottom.';
  $('bankTitle').textContent = SAVE.bank;
  const got = Object.keys(FEATS).filter((k) => SAVE.feats[k]).length;
  $('featCount').textContent = `${got}/${Object.keys(FEATS).length}`;
  const h = SAVE.hero, need = xpNeed(h.level), max = h.level >= LV_CAP;
  $('charName').textContent = `${HERO.name} · Level ${h.level}`;
  $('charDesc').textContent = `${max ? 'Max level.' : `${h.xp} / ${need} XP to level ${h.level + 1}.`} Your level stays between runs; gear you find is lost when you fall.`;
  $('charXp').style.width = (max ? 100 : h.xp / need * 100) + '%';
  TITLE_SHEET = TITLE_SHEET || heroSheet(starterGear());
  drawPortrait($('charPortrait'), TITLE_SHEET);
  $('ascRow').hidden = SAVE.ascMax < 1;
  $('ascVal').textContent = SAVE.asc;
}
let TITLE_SHEET = null; // the hero in starting gear, for the title card

// ---- gear screen: what you wear around the hero, and your bag
let GEAR_SEL = null, gearFrom = 'pause';
function openGear() { gearFrom = mode; mode = 'menu'; GEAR_SEL = null; renderGear(); show('gear'); }
function closeGear() { mode = gearFrom; if (mode === 'pause') { renderPause(); show('pause'); } else show(null); }
function gearTile(cls, it, label, sel, onClick) {
  const b = document.createElement('button'); b.className = cls + (it ? '' : ' ' + (cls === 'gslot' ? 'empty' : 'none')) + (sel ? ' sel' : '');
  if (it) { b.style.borderColor = RARITY[it.r].color; b.appendChild(itemIcon(it, 128)); b.setAttribute('aria-label', it.name); b.onclick = onClick; }
  else { if (label) b.innerHTML = `<span class="lbl">${label}</span>`; b.setAttribute('aria-label', label ? `Empty ${label} slot` : 'Empty bag space'); b.tabIndex = -1; }
  return b;
}
function renderGear() {
  const p = G.player;
  $('gearStats').innerHTML = [['Hearts', fmt(p.maxHp / 2)], ['Damage', fmt(p.dmg)], ['Fire rate', fmt(1 / p.fireDelay) + '/s'], ['Speed', fmt(p.speed / 100, 2)],
    ['Range', fmt(p.range / 32)], ['Block', Math.min(45, p.block) + '%'], ['Critical', Math.min(40, p.crit) + '%'], ['Luck', p.luck]]
    .map(([k, v]) => `<div>${k}<b>${v}</b></div>`).join('');
  for (const [box, slots] of [['gearLeft', ['helmet', 'armour', 'boots']], ['gearRight', ['weapon', 'shield', 'trinket']]]) {
    const el = $(box); el.innerHTML = '';
    for (const s of slots) el.appendChild(gearTile('gslot', p.gear[s], SLOT_NAME[s], GEAR_SEL && GEAR_SEL.slot === s, () => { GEAR_SEL = { slot: s }; SFX.play('select'); renderGear(); }));
  }
  drawPortrait($('gearHero'), G.sheet, true);
  const bag = $('gearBag'); bag.innerHTML = '';
  for (let i = 0; i < BAG_MAX; i++) bag.appendChild(gearTile('bagitem', p.bag[i], '', GEAR_SEL && GEAR_SEL.bag === p.bag[i] && p.bag[i], () => { GEAR_SEL = { bag: p.bag[i] }; SFX.play('select'); renderGear(); }));
  $('bagCount').textContent = `${p.bag.length} / ${BAG_MAX}`;
  const it = GEAR_SEL && (GEAR_SEL.slot ? p.gear[GEAR_SEL.slot] : GEAR_SEL.bag), info = $('gearInfo');
  if (!it) { info.innerHTML = 'Tap a piece of gear to see it. Better gear you walk over goes straight on; the rest waits in your bag. All of it is lost when you fall.'; return; }
  const R = RARITY[it.r], worn = GEAR_SEL.bag ? p.gear[it.slot] : null;
  const keys = [...new Set([...Object.keys(it.stats), ...(worn ? Object.keys(worn.stats) : [])])];
  const line = (k) => {
    const v = it.stats[k] || 0, w = worn ? worn.stats[k] || 0 : v, d = roundStat(k, Math.abs(v - w)) * Math.sign(v - w);
    const cmp = worn && v !== w ? ` <span class="${d > 0 ? 'up' : 'down'}">(${d > 0 ? '▲' : '▼'} ${k === 'hp' ? fmt(Math.abs(d) / 2) : k === 'dmg' ? fmt(Math.abs(d)) : Math.abs(d)})</span>` : '';
    return `<div><span class="st">${STAT[k].name} ${v ? STAT[k].show(v) : '—'}</span>${cmp}</div>`;
  };
  info.innerHTML = `<div class="iname" style="color:${R.color}">${esc(it.name)}</div><div>${R.name} ${SLOT_NAME[it.slot].toLowerCase()}${worn ? ` · compared with your ${esc(worn.name)}` : GEAR_SEL.slot ? ' · equipped' : ''}</div>`
    + (keys.length ? keys.map(line).join('') : '<div>No bonuses</div>')
    + (GEAR_SEL.bag ? '<div class="acts"><button class="btn small" id="gearEquip">EQUIP</button><button class="btn small" id="gearDrop">DISCARD</button></div>' : '');
  if (GEAR_SEL.bag) {
    $('gearEquip').onclick = () => { equip(it); GEAR_SEL = { slot: it.slot }; SFX.play('item'); renderGear(); };
    $('gearDrop').onclick = () => { p.bag = p.bag.filter((b) => b !== it); GEAR_SEL = null; SFX.play('select'); renderGear(); };
  }
}
function openShrine() { mode = 'menu'; renderShrine(); show('shrine'); }
function renderShrine() {
  $('bankShrine').textContent = SAVE.bank;
  const list = $('shrineList'); list.innerHTML = '';
  for (const m of META) {
    const r = upRank(m.id), max = m.costs.length, cost = m.costs[r];
    const row = document.createElement('div'); row.className = 'item';
    row.innerHTML = `<div><div class="nm">${esc(m.name)} <span class="pips">${'●'.repeat(r)}${'○'.repeat(max - r)}</span></div><div class="ds">${esc(m.desc)}</div></div>`;
    const b = document.createElement('button'); b.className = 'buy' + (r >= max ? ' max' : ''); b.id = 'buy-' + m.id;
    if (r >= max) { b.textContent = 'MAX'; b.disabled = true; }
    else { b.innerHTML = `<img src="assets/crystal32.webp" alt="">${cost}`; b.disabled = SAVE.bank < cost; b.setAttribute('aria-label', `Buy ${m.name} for ${cost} crystals`);
      b.onclick = () => { if (SAVE.bank < cost) return; SAVE.bank -= cost; SAVE.up[m.id] = r + 1; persist(); SFX.init(); SFX.play('buy'); renderShrine(); }; }
    row.appendChild(b); list.appendChild(row);
  }
}
function openFeats() {
  mode = 'menu';
  const st = SAVE.stats;
  $('lifetime').textContent = `Runs ${st.runs} · Foes slain ${st.kills} · Wins ${st.wins}${st.bestTime ? ` · Fastest win ${Math.floor(st.bestTime / 60)}:${String(st.bestTime % 60).padStart(2, '0')}` : ''}`;
  $('featList').innerHTML = Object.entries(FEATS).map(([id, f]) => {
    const done = !!SAVE.feats[id];
    return `<div class="item ${done ? 'done' : 'locked'}"><div><div class="nm">${esc(f.name)}</div><div class="ds">${esc(f.desc)}</div><div class="rw">${esc(f.reward)}</div></div><div class="badge">${done ? '★' : '☆'}</div></div>`;
  }).join('');
  show('feats');
}
function closeMenus() { if (!$('gear').classList.contains('hidden')) closeGear(); else if (G && G.ended && G.endShown) { mode = 'dead'; show('dead'); } else showTitle(); }

// ---- level-up panel (on the supplied frame art)
let LV = null;
function openLevelUp() {
  mode = 'levelup'; clearSticks(); keys.clear(); input.mouseDown = false;
  G.pendingLv--;
  SFX.play('levelup');
  LV = { choices: rollChoices(3), sel: 0, rerollCost: 3 };
  renderLevelUp();
  show('levelup');
}
function renderLevelUp() {
  const p = G.player;
  $('lvNum').textContent = `LEVEL ${p.level}`;
  const u = upgradeFor(LV.choices[LV.sel]);
  const diffs = new Map(u.diff.map(([k, , b]) => [k, b]));
  const rows = [['HP', p.maxHp / 2], ['DMG', fmt(p.dmg)], ['RATE', fmt(1 / p.fireDelay)], ['SPD', fmt(p.speed / 100, 2)], ['RANGE', fmt(p.range / 32)], ['LUCK', p.luck]];
  $('lvStats').innerHTML = rows.map(([k, v]) => `<span>${k}</span><span class="${diffs.has(k) ? 'up' : ''}">${diffs.has(k) ? diffs.get(k) + ' ▲' : v}</span>`).join('');
  const box = $('lvChoices'); box.innerHTML = '';
  LV.choices.forEach((id, i) => {
    const c = upgradeFor(id), b = document.createElement('button');
    b.className = 'choice' + (i === LV.sel ? ' sel' : '');
    b.innerHTML = `<span class="ic">${c.icon}</span><span class="nm">${c.name}</span><span class="lv">${c.lvText}</span>`;
    b.onclick = () => { if (LV.sel === i) confirmLevelUp(); else { LV.sel = i; SFX.play('select'); renderLevelUp(); } };
    box.appendChild(b);
  });
  $('lvPreview').innerHTML = `<b>${u.name}</b><span>${u.desc}</span>${u.diff.map(([k, a, b]) => `<span class="diff">${k} ${a} → ${b}</span>`).join('')}`;
  $('lvXp').innerHTML = `XP ${p.xp} / ${xpNeed(p.level)}<div class="xpbar"><i style="width:${p.xp / xpNeed(p.level) * 100}%"></i></div>`;
  const rr = $('lvReroll'); rr.innerHTML = `<img src="assets/crystal32.webp" alt=""> REROLL ${LV.rerollCost}`; rr.disabled = p.crystals < LV.rerollCost;
  $('lvRerollLabel').textContent = `You carry ${p.crystals} crystal${p.crystals === 1 ? '' : 's'}`;
  drawPortrait($('lvPortrait'), G.sheet, true);
}
// a character's front-facing frame, filling a portrait canvas
function drawPortrait(pc, S, glow) {
  const x = pc.getContext('2d'), W = pc.width, H = pc.height, c = S.cell, i = FRAME.down0;
  x.clearRect(0, 0, W, H);
  if (glow) { const g = x.createRadialGradient(W / 2, H * 0.55, 4, W / 2, H * 0.55, W * 0.6); g.addColorStop(0, 'rgba(79,195,255,0.28)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  const k = Math.min(W / (c * 0.72), H / (c * 0.98)), w = c * k; // the whole figure, horns and plume included
  x.drawImage(S.img, (i % ATLAS.cols) * c, Math.floor(i / ATLAS.cols) * c, c, c, (W - w) / 2, H - w + S.foot * k, w, w);
}
function lvKey(k) {
  if (!LV) return;
  const n = LV.choices.length;
  if (k === 'arrowleft' || k === 'a') { LV.sel = (LV.sel + n - 1) % n; SFX.play('select'); renderLevelUp(); }
  else if (k === 'arrowright' || k === 'd') { LV.sel = (LV.sel + 1) % n; SFX.play('select'); renderLevelUp(); }
  else if (['1', '2', '3'].includes(k) && +k <= n) { LV.sel = +k - 1; SFX.play('select'); renderLevelUp(); }
  else if (k === 'r') reroll();
  else if (k === 'enter' || k === ' ') confirmLevelUp();
}
function reroll() {
  const p = G.player; if (p.crystals < LV.rerollCost) { SFX.play('deny'); return; }
  p.crystals -= LV.rerollCost; LV.rerollCost += 2; LV.choices = rollChoices(3); LV.sel = 0; SFX.play('buy'); renderLevelUp();
}
function confirmLevelUp() {
  if (!LV) return;
  applyUpgrade(LV.choices[LV.sel]); SFX.play('item');
  LV = null; show(null);
  if (G.pendingLv > 0) G.lvDelay = 0.2;
  mode = 'play'; last = performance.now();
  G.player.inv = Math.max(G.player.inv, 0.5);
}
$('lvConfirm').onclick = confirmLevelUp;
$('lvReroll').onclick = reroll;
$('btnStart').onclick = startGame;
$('btnRetry').onclick = startGame;
$('btnResume').onclick = resumeGame;
$('btnSound').onclick = toggleSound;
$('btnSound').textContent = `SOUND: ${SFX.on ? 'ON' : 'OFF'}`;
$('btnQuit').onclick = () => { G.dying = 0; endRun(false); };
$('btnGear').onclick = openGear;
$('btnStory').onclick = closeStory;
$('btnTale').onclick = openTale;
$('btnGearBack').onclick = closeGear;
$('ascPrev').onclick = () => { SAVE.asc = Math.max(0, SAVE.asc - 1); persist(); SFX.play('select'); renderTitle(); };
$('ascNext').onclick = () => { SAVE.asc = Math.min(SAVE.ascMax, SAVE.asc + 1); persist(); SFX.play('select'); renderTitle(); };
$('btnShrine').onclick = openShrine;
$('btnEndShrine').onclick = openShrine;
$('btnFeats').onclick = openFeats;
$('btnShrineBack').onclick = closeMenus;
$('btnFeatsBack').onclick = closeMenus;
$('btnEndTitle').onclick = () => { demoRoom(); showTitle(); };

// ===================================================================== main loop
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (mode === 'play' && G) update(dt);
  else if (G && mode !== 'pause' && mode !== 'levelup') G.time += dt;
  render();
  requestAnimationFrame(frame);
}
// a quiet room behind the title screen
function demoRoom() { newRun(); G.banner = null; G.ended = true; }

async function boot() {
  await Promise.all([
    loadImg('c16', 'assets/crystal32.webp'), loadImg('knightSide', 'assets/knight-side.webp'), loadImg('knightFront', 'assets/knight-front.webp'), loadImg('knightBack', 'assets/knight-back.webp'), loadImg('knightVar', 'assets/knight-variants.webp'), loadImg('c32', 'assets/crystal64.webp'),
  ]);
  try { await Promise.all(['700 12px "Cinzel"', '400 12px "Alegreya Sans"', '700 12px "Alegreya Sans"'].map((f) => document.fonts.load(f))); } catch (e) {}
  const BOSS = 0.42; // bosses draw larger
  // the monsters, drawn in code like the hero
  const SIZE = { goblin: 1.3, skeleton: 1.1, ghost: 1.15 }; // drawn sizes, relative to the hero
  const vec = (kind, draw, world) => makeSheet(kind, 0.8, vectorAtlas((x, v, t, p) => { x.scale(SIZE[kind], SIZE[kind]); draw(x, v, t, p); }), world);
  const goblin = (look) => (x, v, t, p) => drawGoblin(x, v, t, p, look), ghost = (look) => (x, v, t, p) => drawGhost(x, v, t, p, look);
  SHEETS.goblin = vec('goblin', goblin({ skin: ['#6f9a3c', '#557a2c'], cloth: ['#7a5a3a', '#5e452c'], weapon: 'cleaver' }));
  SHEETS.goblinP = vec('goblin', goblin({ skin: ['#7a9a4a', '#5e7a36'], cloth: ['#5a3f7a', '#45305e'], weapon: 'sling', hood: true }));
  SHEETS.goblinB = vec('goblin', goblin({ skin: ['#5a7a3a', '#46602c'], cloth: ['#6a2a24', '#521f1b'], weapon: 'axe', warlord: true }), BOSS);
  SHEETS.skeleton = vec('skeleton', drawSkeleton);
  SHEETS.ghost = vec('ghost', ghost({ robe: ['#8fd8c8', '#6ab4a6'], eye: '#e6fff8' }));
  SHEETS.ghostW = vec('ghost', ghost({ robe: ['#7a6ec8', '#5c52a4'], eye: '#ff7ad8', wraith: true }));
  SHEETS.ghostB = vec('ghost', ghost({ robe: ['#e08ac8', '#b86aa4'], eye: '#ffffff', banshee: true, hair: ['#3a2a3a', '#2a1e2a'] }), BOSS);
  GLOW.cyan = glowSprite(16, 'rgba(90,200,255,0.9)'); GLOW.teal = glowSprite(16, 'rgba(110,240,210,0.8)'); GLOW.violet = glowSprite(16, 'rgba(200,110,255,0.85)');
  GLOW.green = glowSprite(16, 'rgba(140,220,90,0.7)'); GLOW.red = glowSprite(16, 'rgba(255,80,90,0.8)'); GLOW.gold = glowSprite(16, 'rgba(255,200,100,0.8)');
  buildHearts();
  demoRoom(); showTitle();
  requestAnimationFrame((t) => { last = t; requestAnimationFrame(frame); });
}
boot();

// test hook for automated checks
window.__thornbound = { get G() { return G; }, get mode() { return mode; }, SAVE, startGame, gainXp: (n) => gainXp(n),
  goto: (type) => { const r = [...G.map.values()].find((q) => q.type === type); enterRoom(r, null); }, upgrade: applyUpgrade,
  setFloor: (f) => { G.floor = f; genFloor(); enterRoom(G.start, null); }, layouts: LAYOUTS,
  loot: (min = 0, dx = 24) => dropGear(rollItem(G.floor, 0, min), G.player.x + dx, G.player.y), rollItem, equip, sheets: SHEETS,
  // the hero drawn large in a given gear set, for exporting reference art: gear = { slot: [base, rarity] }
  heroArt: (view, gear = {}, scale = 4, atk = 0) => {
    const g = {}; for (const [slot, [base, r]] of Object.entries(gear)) g[slot] = { slot, base, r, stats: {} };
    const c = mk(150 * scale, 260 * scale), x = c.getContext('2d');
    x.scale(scale, scale); x.translate(75, 240);
    if (view === 'left') { x.scale(-1, 1); view = 'right'; }
    drawKnight(x, view, 0, heroLook(g), atk); return c;
  },
  // the side view taken apart into the pieces the skeleton moves, laid out on a grid (reference for painted parts)
  // the painted side-view knight (test): one frame at walk phase t, sword swing atk
  paintedArt: (t = 0, atk = 0, scale = 3, view = 'right', R = null, B = null) => { const c = mk(150 * scale, 260 * scale), x = c.getContext('2d'); x.scale(scale, scale); x.translate(75, 240); if (view === 'left') { x.scale(-1, 1); view = 'right'; } drawKnightPainted(x, view, t, atk, R, B); return c; },
  // reference pieces for painting gear variants: items = [{ kind: helm|shield|weapon, base, view, back }], one row
  refSheet: (items, scale = 4, cell = 120) => {
    const c = mk(items.length * cell * scale, cell * 1.3 * scale), x = c.getContext('2d');
    x.fillStyle = '#d9d9d9'; x.fillRect(0, 0, c.width, c.height); x.scale(scale, scale);
    items.forEach((it, i) => {
      const L = heroLook({ helmet: { base: it.kind === 'helm' ? it.base : 'helm', r: 2 }, shield: { base: it.kind === 'shield' ? it.base : 'kite', r: 2 }, weapon: { base: it.kind === 'weapon' ? it.base : 'sword', r: 2 } });
      x.save(); x.translate(i * cell + cell / 2, cell * 0.68);
      if (it.kind === 'helm') { x.scale(1.5, 1.5); pHelm(x, L, it.view, 0); }
      else if (it.kind === 'shield') pShield(x, L, 0, 0, it.base === 'round' ? 70 : 60, 92, !!it.back);
      else pWeapon(x, L, [0, it.base === 'spear' ? -48 : -36], 0);
      x.restore();
    });
    return c;
  },
  heroParts: (gear = {}, scale = 4, view = 'right', cell = 120) => {
    const g = {}; for (const [slot, [base, r]] of Object.entries(gear)) g[slot] = { slot, base, r, stats: {} };
    const L = heroLook(g), T = L.torsoPal, cols = 5, c = mk(cols * cell * scale, 2 * cell * scale), x = c.getContext('2d');
    x.fillStyle = '#d9d9d9'; x.fillRect(0, 0, c.width, c.height); x.scale(scale, scale);
    const at2 = (i, f) => { x.save(); x.translate((i % cols) * cell + cell / 2, Math.floor(i / cols) * cell + cell / 2); f(); x.restore(); };
    const side = view === 'right', back = view === 'up';
    at2(0, () => { x.scale(1.1, 1.1); pHelm(x, L, view, 0); }); // 1 head
    at2(1, () => { // 2 torso with shoulder plates and belt
      if (side) {
        pShape(x, () => pPoly(x, [[-15, -38], [12, -38], [19, -18], [15, 30], [-14, 30]]), T, 6);
        pShape(x, () => pPoly(x, [[2, -26], [18, -26], [19, 44], [10, 40], [1, 44]]), L.cloth, 10);
        pRect(x, -15, 20, 33, 8, KP.strap[0]);
        pShape(x, () => { x.beginPath(); x.ellipse(1, -32, 18, 13, 0, Math.PI, 0); x.closePath(); }, L.torso === 'plate' ? T : PUP.leather, 7);
      } else {
        pShape(x, () => pPoly(x, [[-30, -36], [30, -36], [21, 24], [-21, 24]]), T, 5);
        if (!back) pShape(x, () => pPoly(x, [[-10, 18], [10, 18], [11, 50], [0, 46], [-11, 50]]), L.cloth, 3);
        pRect(x, -22, 16, 44, 8, KP.strap[0]);
        pShape(x, () => { x.beginPath(); x.ellipse(-28, -32, 18, 13, 0, Math.PI, 0); x.closePath(); x.ellipse(28, -32, 18, 13, 0, Math.PI, 0); x.closePath(); }, L.torso === 'plate' ? T : PUP.leather, 28);
      }
    });
    at2(2, () => side ? pShape(x, () => pPoly(x, [[-6, -50], [8, -46], [2, 30], [-6, 44], [-14, 37], [-22, 47], [-31, 34], [-28, -18]]), KP.cape, -10) // 3 cape
      : pShape(x, () => pPoly(x, [[-26, -50], [26, -50], [32, 36], [24, 46], [14, 38], [0, 48], [-14, 38], [-24, 46], [-32, 36]]), KP.cape, back ? 6 : 40));
    at2(3, () => pLimb(x, [0, -14], [0, 12], 15, 13, T)); // 4 upper arm
    at2(4, () => { pLimb(x, [0, -12], [0, 10], 13, 12, KP.glove); pDot(x, 0, 12, 7, KP.glove[0]); }); // 5 forearm and fist
    at2(5, () => pLimb(x, [0, -17], [0, 17], 19, 16, KP.trousers)); // 6 thigh
    at2(6, () => { pLimb(x, [0, -16], [0, 16], 15, 14, KP.trousers); pLimb(x, [0, -4], [0, 16], 17, 16, KP.boot); }); // 7 shin
    at2(7, () => side ? pShape(x, () => pPoly(x, [[-9, -6], [8, -6], [21, 5], [21, 13], [-10, 13]]), KP.boot, 6) // 8 boot
      : pShape(x, () => pPoly(x, [[-10, -8], [10, -8], [12, 12], [-12, 12]]), KP.boot, 3));
    at2(8, () => pWeapon(x, L, [0, -30], 0)); // 9 sword, pointing down
    at2(9, () => pShield(x, L, 0, 0, side ? 42 : 54, side ? 72 : 82, back)); // 10 shield (its back, from behind)
    return c;
  } };
})();
