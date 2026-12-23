// 3D models for "Banners of the Rightly Guided: Real-Time".
// The Prophet ﷺ and the other prophets are never modelled. Commanders carry their own banner (rāya).
pal({
  skin: "#b07a52", skinL: "#d6a57a", eye: "#1e1612",
  cloth: "#efe6cf", clothD: "#c9b996", wrap: "#f4efe2", doorP: "#2f8796", veil: { color: "#f6efdf", rough: 0.75 }, veilS: { color: "#e4d8bf", rough: 0.8 }, goldD: { color: "#a8781e", metal: 0.5, rough: 0.4 }, black: "#262321",
  team: "#2f7a43", teamD: "#215a30",
  leather: "#7a5232", leatherD: "#523620", wood: "#9c6a4d", woodD: "#6e4535",
  iron: { color: "#8c929c", metal: 0.6, rough: 0.45 }, ironD: { color: "#5e646e", metal: 0.6, rough: 0.5 },
  gold: { color: "#e2b440", metal: 0.5, rough: 0.35 }, crest: "#b0303a", purple: "#6a3a90", purpleD: "#4a2668",
  mud: "#f0d9ae", mudD: "#c99a62", mudL: "#fbedd0", palmwood: "#7a5a3a",
  stone: "#bdb4a2", stoneD: "#8e8676", tile: "#a84a36", tileD: "#7e3426",
  leaf: "#4f8a3c", leafD: "#36652a", leafL: "#77ab4e", palm: "#4f6b30", palmL: "#6f8a3e", dates: "#a8561e", athl: "#7d8a64", athlD: "#66734f", athlL: "#95a07a", trunk: "#8a6a44", trunkD: "#6a4e30",
  rock: "#a08a6a", rockD: "#7a684e", ore: { color: "#f0c040", metal: 0.6, rough: 0.3, emit: "#6a4a00", glow: 0.4 },
  soil: "#8a6a44", soilD: "#6e5232", wheat: "#d8c060", wheatD: "#b09a40",
  horse: "#6e4a30", horseD: "#4a3020", camel: "#c49a5e", camelD: "#9a7442", ele: "#8a8a8e", eleD: "#6a6a70", tusk: "#efe8d8",
  flag: "#1b1b1b", flagW: "#f4f0e6",
  skinD: "#8e5e3a", brow: "#1a1210", eyeW: "#f2ede4", lip: "#7a4232", grey: "#8a8580", red: "#a8282c", redD: "#7e1c20",
  horseG: "#a9a59c", horseGD: "#7c786f", horseB: "#3a2a20", horseBD: "#251a14", tent: "#e6dcc4", tentD: "#bfb294",
  clay: "#b0623c", clayD: "#8a4a2c", frond: "#a8955c", frondD: "#806e40", straw: "#d9c27a", rope: "#b8a27a", mat: "#b49a62", brick: "#c8a070",
  water: { color: "#3f7f9e", rough: 0.08, metal: 0.1 },
  basalt: "#55504a", basaltD: "#3c3834", fire: { color: "#ff9a3a", emit: "#ff7a1a", glow: 3 }, coal: "#2a2220", apricot: "#e8902a", oakL: "#6e8f46", oak: "#556f36", oakD: "#3f5428",
  reed: "#c8b070", reedD: "#9e8a50", earth: "#a08058", earthD: "#7e6242", rug: "#8e2a2a", rugB: "#2a4e7e", spice: "#c8702a", brickL: "#d8b88a",
})

// ---------- people ----------
// A face that reads up close: open eyes with irises, brows, a real nose, cheeks, moustache, lips and a jaw beard.
function face({ skin = "skin", beard = "black", beardLen = 0.12, r = 0.15, veil = false } = {}) {
  // the named Companions are never given a face: a plain white veil covers the head, as in the old miniatures
  // the named Companions are never given a face: a fine ivory veil falls from the crown over the shoulders, as in the old
  // miniatures, held by a gold-embroidered band, with soft folds and an embroidered hem
  if (veil) {
    // profile of the drape, bottom to top: [radius, y]; R(y) reads it back so trims can sit on the cloth
    const prof = [[r * 1.78, -0.34], [r * 1.72, -0.27], [r * 1.5, -0.205], [r * 1.12, -0.16], [r * 0.9, -0.115], [r * 0.98, -0.05], [r * 1.03, 0.02], [r * 0.92, 0.1], [r * 0.6, 0.155], [0, 0.17]]
    const R = (y) => { for (let i = 0; i < prof.length - 1; i++) { const [r0, y0] = prof[i], [r1, y1] = prof[i + 1]; if (y >= y0 && y <= y1) return r0 + (r1 - r0) * (y - y0) / (y1 - y0) } return prof[0][0] }
    const on = (x, y, lift = 0.006) => { const rr = R(y) + lift; return [x, y, Math.sqrt(Math.max(0, rr * rr - x * x))] }
    // the scarf's two front edges, crossing under the chin and falling open over the chest
    const edge = (sx) => tube([0.075, 0.04, 0.06, -0.04, 0.0, -0.125, 0.035, -0.2, 0.075, -0.33].reduce((a, v, i, arr) => i % 2 ? a : [...a, ...on(sx * arr[i], arr[i + 1])], []), 0.0065, { mat: "gold", sides: 5, smooth: 70 })
    return [
      sphere(r * 0.99, { mat: "veil", detail: 3, scale: [0.9, 1.0, 0.98], smooth: 70 }),
      lathe(prof.flat(), { mat: "veil", sides: 36, scale: [0.95, 1, 1.0], smooth: 80 }),
      // a long, sheer fall down the back, like a mantle
      lathe([r * 1.65, -0.5, r * 1.6, -0.3, r * 1.05, -0.12, r * 1.02, 0.02, r * 0.7, 0.12], { mat: "veilS", sides: 24, pos: [0, 0, -0.05], scale: [1.0, 1, 0.72], smooth: 80 }),
      edge(1), edge(-1),
      // gold band across the brow, embroidered hem over the shoulders
      torus(r * 1.0, 0.01, { mat: "gold", pos: [0, 0.05, 0], scale: [0.92, 1, 1.0], sides: 6, rings: 32 }),
      torus(r * 1.79, 0.011, { mat: "gold", pos: [0, -0.337, 0], scale: [0.95, 1, 1.0], sides: 6, rings: 40 }),
      torus(r * 1.76, 0.005, { mat: "goldD", pos: [0, -0.31, 0], scale: [0.95, 1, 1.0], sides: 4, rings: 40 }),
      // a small gold clasp where the edges cross
      sphere(0.016, { mat: "gold", detail: 1, pos: on(0, -0.125, 0.012) }),
    ]
  }
  return [
    sphere(r, { mat: skin, detail: 2, scale: [0.9, 1.08, 0.98], smooth: 60 }),
    sym("x",
      sphere(0.026, { mat: "eyeW", detail: 2, pos: [0.049, 0.006, 0.121], scale: [1.2, 0.86, 0.6] }),
      sphere(0.0155, { mat: "eye", detail: 2, pos: [0.049, 0.006, 0.134], scale: [1, 1, 0.6] }),
      sphere(0.0035, { mat: "eyeW", pos: [0.054, 0.011, 0.1425] }),
      box(0.052, 0.012, 0.018, { mat: "brow", pos: [0.049, 0.042, 0.135], rot: [0, 0, 3], bevel: 0.004 }),
      sphere(0.03, { mat: skin, detail: 1, pos: [0.062, -0.03, 0.1], smooth: 60 }),
      sphere(0.032, { mat: skin, detail: 1, pos: [r * 0.9, 0.0, 0], scale: [0.55, 1, 0.8] })),
    box(0.032, 0.066, 0.04, { mat: skin, pos: [0, -0.055, 0.136], rot: [-14, 0, 0], bevel: 0.012 }),     // nose
    box(0.048, 0.012, 0.016, { mat: "lip", pos: [0, -0.078, 0.141], bevel: 0.004 }),                       // lips
    beard ? [sphere(0.135, { mat: beard, detail: 1, pos: [0, -0.105 - beardLen * 0.15, 0.015], scale: [0.84, 0.78 + beardLen * 1.1, 0.88], smooth: 50 }),
      sym("x", box(0.04, 0.014, 0.02, { mat: beard, pos: [0.024, -0.062, 0.147], rot: [0, 0, 16], bevel: 0.004 }))] : [],
  ]
}
// a wound turban with its tail (ʿadhaba) hanging behind
function turban(mat, r = 0.15) {
  return [sphere(r * 1.18, { mat, detail: 2, pos: [0, 0.135, -0.02], scale: [1, 0.6, 1] }), torus(r * 1.0, 0.04, { mat, pos: [0, 0.1, -0.015], sides: 6, rings: 16 }),
    box(0.1, 0.34, 0.03, { mat, pos: [0, -0.28, -r - 0.02], rot: [-8, 0, 0] })]
}
function headgear(kind, r = 0.15) {
  if (kind === "wrap") return turban("wrap", r)
  if (kind === "black") return turban("black", r)
  if (kind === "redcap") return [cyl(r * 0.95, 0.2, { mat: "red", sides: 12, top: r * 0.75, pos: [0, 0.095, -0.015] }), torus(r * 1.0, 0.042, { mat: "black", pos: [0, 0.105, -0.015], sides: 6, rings: 16 }),
    box(0.1, 0.32, 0.03, { mat: "black", pos: [0, -0.26, -r - 0.02] })]
  if (kind === "helmet") return [sphere(r * 1.18, { mat: "iron", detail: 2, pos: [0, 0.125, -0.02], scale: [1, 0.7, 1] }), cone(0.035, 0.14, { mat: "iron", sides: 6, pos: [0, 0.22, -0.012] }),
    torus(r * 1.05, 0.026, { mat: "black", pos: [0, 0.092, -0.015], sides: 6, rings: 16 }), box(0.32, 0.24, 0.03, { mat: "ironD", pos: [0, -0.13, -r - 0.01] })]
  if (kind === "roman") return [sphere(r * 1.2, { mat: "iron", detail: 2, pos: [0, 0.125, -0.02], scale: [1, 0.68, 1] }), sym("x", box(0.03, 0.15, 0.1, { mat: "iron", pos: [r * 1.05, -0.06, 0.04] })),
    box(0.05, 0.12, 0.34, { mat: "crest", pos: [0, 0.2, -0.02] }), box(0.3, 0.035, 0.26, { mat: "ironD", pos: [0, 0.055, -0.04] })]
  if (kind === "persian") return [cone(r * 1.06, 0.3, { mat: "gold", sides: 10, pos: [0, 0.08, -0.015] }), torus(r * 1.02, 0.024, { mat: "ironD", pos: [0, 0.09, -0.015], sides: 5, rings: 16 }), sphere(0.035, { mat: "gold", pos: [0, 0.38, -0.012] }),
    box(0.32, 0.24, 0.04, { mat: "ironD", pos: [0, -0.14, -r - 0.01] }), sym("x", box(0.03, 0.2, 0.12, { mat: "ironD", pos: [r * 1.05, -0.12, 0.02] }))]
  if (kind === "ridda") return [sphere(r * 1.15, { mat: "leather", detail: 2, pos: [0, 0.13, -0.02], scale: [1, 0.6, 1] }), box(0.08, 0.3, 0.03, { mat: "leatherD", pos: [0, -0.24, -r - 0.02] })]
  return []
}
function shieldR(x, y, z, kind = "round") {
  if (kind === "scutum") return [box(0.5, 0.85, 0.06, { mat: "team", pos: [x, y - 0.42, z], bevel: 0.03 }), box(0.52, 0.06, 0.07, { mat: "gold", pos: [x, y, z] }), box(0.52, 0.06, 0.07, { mat: "gold", pos: [x, y - 0.8, z] }),
    sphere(0.07, { mat: "iron", pos: [x, y - 0.42, z + 0.04] })]
  return [cyl(0.3, 0.05, { mat: "leather", sides: 14, rot: [90, 0, 0], pos: [x, y, z] }), torus(0.29, 0.025, { mat: "leatherD", rot: [90, 0, 0], pos: [x, y, z + 0.03], sides: 5, rings: 18 }),
    cyl(0.17, 0.02, { mat: "team", sides: 14, rot: [90, 0, 0], pos: [x, y, z + 0.035] }), sphere(0.06, { mat: "iron", pos: [x, y, z + 0.06] })]
}
// person: robe to mid-calf, belt, baldric in team colour, tapered arms and legs.
function person({ head = "wrap", robe = "cloth", robeD = "clothD", legs = "leatherD", torso = null, weapon = "spear", shield = null, beard = "black", skin = "skin", cloak = null, veil = false } = {}) {
  const t = torso || robe
  const arm = (side) => part(side < 0 ? "armL" : "armR", { pivot: [side * 0.27, 1.42, 0] },
    tube([side * 0.27, 1.42, 0, side * 0.3, 1.15, 0.02, side * 0.3, 0.9, 0.06], 0.065, { mat: t, sides: 8 }),
    sphere(0.055, { mat: skin, detail: 1, pos: [side * 0.3, 0.85, 0.07] }),
    side < 0 && shield ? shieldR(-0.38, 1.0, 0.14, shield) : [],
    side < 0 && weapon === "bow" ? [tube([-0.31, 1.45, 0.1, -0.31, 0.95, 0.3, -0.31, 0.45, 0.1], 0.02, { mat: "wood" }), tube([-0.31, 1.45, 0.1, -0.31, 0.45, 0.1], 0.005, { mat: "cloth" })] : [],
    side > 0 && weapon === "spear" ? [cyl(0.022, 2.5, { mat: "wood", sides: 6, pos: [0.3, 0.15, 0.08] }), cone(0.045, 0.24, { mat: "iron", sides: 4, pos: [0.3, 2.65, 0.08] })] : [],
    side > 0 && weapon === "sword" ? [box(0.05, 0.72, 0.015, { mat: "iron", pos: [0.3, 0.82, 0.14], rot: [70, 0, 0] }), box(0.16, 0.035, 0.05, { mat: "gold", pos: [0.3, 0.84, 0.1] })] : [],
    side > 0 && weapon === "tool" ? [cyl(0.022, 0.95, { mat: "wood", sides: 5, pos: [0.3, 0.55, 0.1], rot: [20, 0, 0] }), box(0.24, 0.07, 0.05, { mat: "iron", pos: [0.3, 1.4, 0.33], rot: [20, 0, 0] })] : [])
  return [
    part("legL", { pivot: [-0.1, 0.75, 0] }, cyl(0.07, 0.75, { mat: legs, sides: 8, top: 0.08, pos: [-0.1, 0.0, 0] }), box(0.12, 0.07, 0.22, { mat: "leatherD", pos: [-0.1, 0, 0.04], bevel: 0.02 })),
    part("legR", { pivot: [0.1, 0.75, 0] }, cyl(0.07, 0.75, { mat: legs, sides: 8, top: 0.08, pos: [0.1, 0.0, 0] }), box(0.12, 0.07, 0.22, { mat: "leatherD", pos: [0.1, 0, 0.04], bevel: 0.02 })),
    lathe([0.27, 0.42, 0.25, 0.7, 0.21, 0.95, 0.2, 1.08], { mat: robe, sides: 12 }),                 // robe skirt
    lathe([0.19, 1.04, 0.23, 1.2, 0.25, 1.36, 0.2, 1.46, 0.08, 1.5], { mat: t, sides: 12 }),        // chest and shoulders
    torus(0.205, 0.035, { mat: "leatherD", pos: [0, 1.06, 0], sides: 5, rings: 16 }),                // belt
    tube([-0.2, 1.46, 0.0, 0.0, 1.22, 0.19, 0.21, 1.04, 0.05], 0.035, { mat: "team", sides: 5 }),    // baldric
    tube([-0.2, 1.46, 0.0, 0.0, 1.25, -0.2, 0.21, 1.04, -0.05], 0.035, { mat: "team", sides: 5 }),
    lathe([0.2, 0.42, 0.205, 0.5], { mat: robeD, sides: 12 }),                                        // hem
    cloak ? lathe([0.3, 0.5, 0.26, 1.0, 0.24, 1.45], { mat: cloak, sides: 10, pos: [0, 0, -0.05], scale: [1, 1, 0.55] }) : [],
    cyl(0.06, 0.12, { mat: skin, sides: 8, pos: [0, 1.48, 0] }),
    part("head", { pivot: [0, 1.7, 0] }, tf({ pos: [0, 1.72, 0], scale: [1.14, 1.14, 1.14] }, face({ skin, beard, veil }), headgear(head))),
    arm(-1), arm(1),
  ]
}
model("worker", { smooth: 40, ao: true }, ...person({ weapon: "tool", robe: "clothD", robeD: "leather", beard: "brow" }))
model("spearman", { smooth: 40, ao: true }, ...person({ weapon: "spear", shield: "round", torso: "team" }))
model("swordsman", { smooth: 40, ao: true }, ...person({ weapon: "sword", shield: "round", head: "helmet", torso: "iron", cloak: "team" }))
model("archer", { smooth: 40, ao: true }, ...person({ weapon: "bow", robe: "cloth", torso: "team", head: "wrap" }),
  cyl(0.08, 0.55, { mat: "leatherD", sides: 6, pos: [0.15, 0.95, -0.2], rot: [0, 0, -20] }))
model("roman", { smooth: 40, ao: true }, ...person({ weapon: "spear", shield: "scutum", head: "roman", robe: "crest", robeD: "redD", torso: "iron", legs: "leather", beard: null }))
model("persian", { smooth: 40, ao: true }, ...person({ weapon: "spear", shield: "round", head: "persian", robe: "purple", robeD: "purpleD", torso: "gold", legs: "purpleD" }))
model("ridda", { smooth: 40, ao: true }, ...person({ weapon: "sword", shield: "round", head: "ridda", robe: "clothD", torso: "team", skin: "skinD" }))

// ---------- mounts ----------
// a horse with shaped body, arched neck, head with muzzle and ears, mane and tail
// four legs, each a hip part with a nested knee part, so gaits can be animated (legFL, legFR, legBL, legBR; kneeFL ...)
function quadLegs(spots, hip, knee, upper, lower) {
  return spots.map(([n, x, z]) => part("leg" + n, { pivot: [x, hip, z] }, upper(x, z),
    part("knee" + n, { pivot: [x, knee, z] }, lower(x, z))))
}
function horse(c, cD, { h = 1.0, len = 1.7, mane = "black", armour = false } = {}) {
  const leg = (x, z) => [cyl(0.075, h * 0.55, { mat: cD, sides: 6, top: 0.06, pos: [x, h * 0.45, z] }), cyl(0.06, h * 0.45, { mat: cD, sides: 6, top: 0.055, pos: [x, 0.04, z] }),
    cyl(0.07, 0.07, { mat: "black", sides: 6, pos: [x, 0, z] })]
  return [
    // one smooth body: rump, barrel and chest swept as a single tube, with rounded ends
    tube([0, h + 0.26, -len * 0.4, 0, h + 0.2, -len * 0.12, 0, h + 0.18, len * 0.12, 0, h + 0.24, len * 0.38], 0.34, { mat: c, sides: 14, scale: [0.88, 1, 1], smooth: 70 }),
    sphere(0.34, { mat: c, detail: 2, pos: [0, h + 0.26, -len * 0.4], scale: [0.88, 1, 0.7], smooth: 70 }),
    sphere(0.34, { mat: c, detail: 2, pos: [0, h + 0.24, len * 0.38], scale: [0.88, 1, 0.75], smooth: 70 }),
    sphere(0.3, { mat: c, detail: 2, pos: [0, h + 0.05, 0], scale: [0.85, 0.7, 1.4], smooth: 70 }),          // belly
    tube([0, h + 0.35, len * 0.45, 0, h + 0.78, len * 0.58, 0, h + 1.05, len * 0.62], 0.17, { mat: c, sides: 8 }),   // neck
    tf({ pos: [0, h + 1.08, len * 0.64], rot: [118, 0, 0] }, cyl(0.14, 0.6, { mat: c, sides: 8, top: 0.09 }), sphere(0.1, { mat: cD, pos: [0, 0.6, 0] })),  // head, muzzle
    sym("x", cone(0.04, 0.14, { mat: c, sides: 4, pos: [0.07, h + 1.16, len * 0.6] }), box(0.02, 0.035, 0.035, { mat: "eye", pos: [0.125, h + 0.98, len * 0.64 + 0.14] })),
    box(0.06, 0.12, 0.5, { mat: mane, pos: [0, h + 0.85, len * 0.5], rot: [-50, 0, 0] }),          // mane
    tube([0, h + 0.42, -len * 0.6, 0, h + 0.3, -len * 0.7, 0, h + 0.0, -len * 0.74], 0.07, { mat: mane, sides: 6 }),  // tail: dock, then a full switch
    lathe([0.0, -0.75, 0.07, -0.6, 0.1, -0.3, 0.085, 0.0], { mat: mane, sides: 7, pos: [0, h + 0.05, -len * 0.74], rot: [-12, 0, 0] }),
    quadLegs([["FL", -0.2, len * 0.36], ["FR", 0.2, len * 0.36], ["BL", -0.2, -len * 0.36], ["BR", 0.2, -len * 0.36]], h + 0.1, h * 0.45,
      (x, z) => cyl(0.085, h * 0.6, { mat: cD, sides: 7, top: 0.065, pos: [x, h * 0.45, z] }),
      (x, z) => [cyl(0.06, h * 0.47, { mat: cD, sides: 6, top: 0.055, pos: [x, 0.04, z] }), cyl(0.07, 0.07, { mat: "black", sides: 6, pos: [x, 0, z] })]),
    // saddle cloth in team colour with a gold fringe, saddle
    lathe([0.46, 0, 0.47, 0.05], { mat: "team", sides: 12, pos: [0, h + 0.42, -0.05], scale: [1, 1, 1.25] }),
    torus(0.465, 0.02, { mat: "gold", pos: [0, h + 0.42, -0.05], scale: [1, 1, 1.25], sides: 4, rings: 20 }),
    box(0.42, 0.12, 0.5, { mat: "leatherD", pos: [0, h + 0.55, -0.05], bevel: 0.04 }),
    armour ? [sphere(0.45, { mat: "iron", detail: 1, pos: [0, h + 0.2, len * 0.3], scale: [0.95, 0.95, 0.9] }), box(0.2, 0.3, 0.3, { mat: "iron", pos: [0, h + 1.02, len * 0.72], rot: [55, 0, 0] })] : [],
  ]
}
function camel() {
  const h = 1.3, leg = (x, z) => [cyl(0.08, 0.7, { mat: "camelD", sides: 6, top: 0.06, pos: [x, 0.62, z] }), cyl(0.055, 0.62, { mat: "camelD", sides: 6, pos: [x, 0.02, z] }),
    cyl(0.09, 0.05, { mat: "camelD", sides: 6, pos: [x, 0, z] })]
  return [
    sphere(0.52, { mat: "camel", detail: 2, pos: [0, h + 0.12, 0], scale: [0.85, 0.85, 1.4] }),
    sphere(0.38, { mat: "camel", detail: 2, pos: [0, h + 0.55, -0.1], scale: [0.9, 0.9, 1.1] }),   // hump
    tube([0, h + 0.15, 0.55, 0, h + 0.05, 0.95, 0, h + 0.55, 1.2, 0, h + 0.95, 1.25], 0.13, { mat: "camel", sides: 8 }),
    tf({ pos: [0, h + 0.98, 1.27], rot: [100, 0, 0] }, cyl(0.12, 0.45, { mat: "camel", sides: 8, top: 0.08 })),
    sym("x", box(0.02, 0.035, 0.035, { mat: "eye", pos: [0.115, h + 1.0, 1.4] }), cone(0.03, 0.09, { mat: "camel", sides: 4, pos: [0.08, h + 1.1, 1.22] })),
    tube([0, h + 0.2, -0.65, 0, h - 0.1, -0.75], 0.04, { mat: "camelD", sides: 5 }),
    quadLegs([["FL", -0.2, 0.5], ["FR", 0.2, 0.5], ["BL", -0.2, -0.5], ["BR", 0.2, -0.5]], h + 0.05, 0.64,
      (x, z) => cyl(0.08, 0.72, { mat: "camelD", sides: 6, top: 0.06, pos: [x, 0.62, z] }),
      (x, z) => [cyl(0.055, 0.64, { mat: "camelD", sides: 6, pos: [x, 0.02, z] }), cyl(0.09, 0.05, { mat: "camelD", sides: 6, pos: [x, 0, z] })]),
    lathe([0.4, 0, 0.42, 0.06], { mat: "team", sides: 12, pos: [0, h + 0.75, -0.1], scale: [1, 1, 1.2] }),
    box(0.5, 0.18, 0.55, { mat: "leatherD", pos: [0, h + 0.85, -0.1], bevel: 0.05 }),
  ]
}
// a rider sitting at height y (legs astride)
function rider(y, z, { weapon = "lance", head = "wrap", torso = "leather", robe = "cloth", skin = "skin", beard = "black", shield = null, cloak = null, veil = false } = {}) {
  return tf({ pos: [0, y, z] },
    lathe([0.22, -0.05, 0.2, 0.1, 0.23, 0.3, 0.25, 0.46, 0.2, 0.56, 0.08, 0.6], { mat: torso, sides: 12 }),
    torus(0.21, 0.035, { mat: "leatherD", pos: [0, 0.12, 0], sides: 5, rings: 16 }),
    tube([-0.2, 0.56, 0.0, 0.0, 0.32, 0.2, 0.21, 0.12, 0.05], 0.035, { mat: "team", sides: 5 }),
    cloak ? lathe([0.28, -0.3, 0.25, 0.1, 0.24, 0.55], { mat: cloak, sides: 10, pos: [0, 0, -0.08], scale: [1, 1, 0.55] }) : [],
    sym("x", tube([0.15, 0.0, 0.05, 0.28, -0.25, 0.2, 0.3, -0.62, 0.15], 0.075, { mat: robe, sides: 7 }), box(0.11, 0.08, 0.22, { mat: "leatherD", pos: [0.3, -0.68, 0.2], bevel: 0.02 })),
    cyl(0.06, 0.12, { mat: skin, sides: 8, pos: [0, 0.58, 0] }),
    part("head", { pivot: [0, 0.8, 0] }, tf({ pos: [0, 0.82, 0], scale: [1.14, 1.14, 1.14] }, face({ skin, beard, veil }), headgear(head))),
    tube([-0.26, 0.52, 0, -0.3, 0.3, 0.12, -0.25, 0.15, 0.3], 0.065, { mat: torso, sides: 8 }), sphere(0.055, { mat: skin, pos: [-0.25, 0.13, 0.34] }),
    shield ? shieldR(-0.36, 0.25, 0.1, shield) : [],
    part("armR", { pivot: [0.27, 0.52, 0] }, tube([0.27, 0.52, 0, 0.3, 0.26, 0.02, 0.3, 0.02, 0.06], 0.065, { mat: torso, sides: 8 }), sphere(0.055, { mat: skin, pos: [0.3, -0.02, 0.07] }),
      weapon === "lance" ? [cyl(0.022, 2.9, { mat: "wood", sides: 6, pos: [0.3, -0.6, 0.1], rot: [15, 0, 0] }), cone(0.045, 0.26, { mat: "iron", sides: 4, pos: [0.3, 2.2, 0.82], rot: [15, 0, 0] })] :
      weapon === "bow" ? [] :
      [box(0.05, 0.78, 0.015, { mat: "iron", pos: [0.3, -0.04, 0.16], rot: [70, 0, 0] }), box(0.16, 0.035, 0.05, { mat: "gold", pos: [0.3, -0.02, 0.1] })]))
}
model("cavalry", { smooth: 40, ao: true }, ...horse("horse", "horseD"), rider(1.58, -0.05, { weapon: "lance", shield: "round", torso: "team" }))
model("camel_rider", { smooth: 40, ao: true }, ...camel(), rider(2.25, -0.1, { weapon: "sword", head: "black", robe: "clothD", torso: "team" }))
model("cataphract", { smooth: 40, ao: true }, ...horse("horseB", "horseBD", { armour: true }), rider(1.58, -0.05, { weapon: "lance", head: "helmet", torso: "iron", robe: "ironD", cloak: "crest", beard: null }))
model("elephant", { smooth: 40, ao: true },
  sphere(0.95, { mat: "ele", detail: 2, pos: [0, 1.75, 0], scale: [0.85, 0.85, 1.35] }),
  quadLegs([["FL", -0.42, 0.75], ["FR", 0.42, 0.75], ["BL", -0.42, -0.75], ["BR", 0.42, -0.75]], 1.45, 0.7,
    (x, z) => cyl(0.24, 0.8, { mat: "eleD", sides: 10, top: 0.26, pos: [x, 0.68, z] }),
    (x, z) => [cyl(0.25, 0.72, { mat: "eleD", sides: 10, top: 0.24, pos: [x, 0, z] }), cyl(0.27, 0.06, { mat: "tusk", sides: 10, pos: [x, 0, z] })]),
  sphere(0.55, { mat: "ele", detail: 2, pos: [0, 2.1, 1.35], scale: [0.95, 1, 0.9] }),
  sym("x", sphere(0.5, { mat: "eleD", detail: 1, pos: [0.52, 2.05, 1.2], scale: [0.15, 1, 0.8] }), cone(0.07, 0.75, { mat: "tusk", sides: 6, pos: [0.25, 1.75, 1.65], rot: [115, 0, 0] }),
    box(0.05, 0.05, 0.02, { mat: "eye", pos: [0.32, 2.25, 1.8] })),
  tube([0, 2.0, 1.75, 0, 1.6, 2.1, 0, 1.0, 2.15, 0, 0.55, 2.0], 0.13, { mat: "eleD", sides: 8 }),
  tube([0, 1.9, -1.25, 0, 1.4, -1.35], 0.04, { mat: "eleD", sides: 5 }),
  lathe([0.95, 0, 0.97, 0.06], { mat: "team", sides: 14, pos: [0, 2.45, 0], scale: [0.85, 1, 1.1] }),
  box(1.2, 0.8, 1.1, { mat: "purple", pos: [0, 2.6, -0.2], bevel: 0.06 }), box(1.32, 0.1, 1.22, { mat: "gold", pos: [0, 3.4, -0.2] }),
  sym("x", sym("z", cyl(0.04, 0.6, { mat: "gold", sides: 5, pos: [0.58, 3.4, 0.33] }))), prism(1.35, 0.4, 1.25, { mat: "purpleD", pos: [0, 4.0, -0.2] }),
  tf({ pos: [0, 2.75, 1.25] }, part("head", { pivot: [0, 0.8, 0] }, tf({ pos: [0, 0.8, 0] }, face({}), headgear("persian")))))

// ---------- a planted banner (menu scenery) ----------
model("raya", { smooth: 30, ao: true },
  cyl(0.5, 0.15, { mat: "stoneD", sides: 8 }),
  cyl(0.05, 4.2, { mat: "woodD", sides: 6, pos: [0, 0.15, 0] }), sphere(0.1, { mat: "gold", pos: [0, 4.4, 0] }),
  part("flag", { pivot: [0, 3.9, 0] }, box(1.6, 1.1, 0.04, { mat: "flag", pos: [0.82, 2.8, 0] }), box(1.2, 0.08, 0.05, { mat: "flagW", pos: [0.82, 3.4, 0] }), box(0.8, 0.08, 0.05, { mat: "flagW", pos: [0.82, 3.2, 0] })))

// ---------- the commanders: each with a face, carrying his own black rāya ----------
function banner(x, y0, h, z = 0.15) {
  return [cyl(0.03, h, { mat: "woodD", sides: 6, pos: [x, y0, z] }), sphere(0.06, { mat: "gold", pos: [x, y0 + h + 0.05, z] }),
    part("flag", { pivot: [x, y0 + h - 0.1, z] }, box(1.05, 0.72, 0.03, { mat: "flag", pos: [x + 0.54, y0 + h - 0.48, z] }),
      box(0.8, 0.05, 0.04, { mat: "flagW", pos: [x + 0.54, y0 + h - 0.3, z] }), box(0.55, 0.05, 0.04, { mat: "flagW", pos: [x + 0.54, y0 + h - 0.42, z] }))]
}
model("khalid", { smooth: 40, ao: true }, ...horse("horseB", "horseBD", { len: 1.8 }),
  rider(1.58, -0.05, { weapon: "sword", head: "redcap", torso: "iron", robe: "redD", cloak: "redD", veil: true }), banner(-0.3, 0.6, 3.6, 0.3))
model("abu_ubayda", { smooth: 40, ao: true }, ...horse("horseG", "horseGD", { mane: "horseGD" }),
  rider(1.58, -0.05, { weapon: "sword", head: "wrap", torso: "cloth", robe: "cloth", skin: "skinL", beard: "brow", cloak: "team", veil: true }), banner(-0.3, 0.6, 3.6, 0.3))
model("qaqa", { smooth: 40, ao: true }, ...horse("horse", "horseD", { len: 1.8 }),
  rider(1.58, -0.05, { weapon: "lance", head: "helmet", torso: "iron", robe: "ironD", cloak: "black", veil: true }), banner(-0.3, 0.6, 3.6, 0.3))
// Saʿd ibn Abī Waqqāṣ: on foot, the famous archer of the Companions
model("sad", { smooth: 40, ao: true }, ...person({ weapon: "bow", head: "black", robe: "clothD", torso: "leather", skin: "skinD", cloak: "team", veil: true }),
  cyl(0.08, 0.55, { mat: "leatherD", sides: 6, pos: [0.18, 0.95, -0.22], rot: [0, 0, -20] }),
  banner(0.0, 0.7, 3.0, -0.28))

// ---------- buildings (Najdi and Hijazi mud brick and palm wood; Roman stone; Sasanian brick) ----------
const crenel = (w, d, y, mat) => [-1, 1].flatMap((s) => [...Array(Math.floor(w / 0.8))].map((_, i) => box(0.35, 0.3, 0.3, { mat, pos: [-w / 2 + 0.4 + i * 0.8, y, s * (d / 2 - 0.15)] })))
// a stepped Najdi merlon (shurfa)
const merlon = (pos, mat = "mudL", ry = 0) => tf({ pos, rot: [0, ry, 0] }, box(0.44, 0.16, 0.2, { mat }), box(0.28, 0.14, 0.2, { mat, pos: [0, 0.16, 0] }), box(0.12, 0.14, 0.2, { mat, pos: [0, 0.3, 0] }))
// a row of merlons: along x at z = c ("x") or along z at x = c ("z"), centred on o
function shurfa(len, axis, c, y, o = 0, mat = "mudL") {
  const n = Math.max(2, Math.round(len / 0.72)), out = []
  for (let i = 0; i < n; i++) { const t = o - len / 2 + (i + 0.5) * len / n; out.push(axis === "x" ? merlon([t, y, c], mat) : merlon([c, y, t], mat, 90)) }
  return out
}
// a low parapet with merlons around a flat w × d roof at height y
const parapet = (w, d, y, mat = "mudL") => [
  sym("z", box(w, 0.32, 0.2, { mat, pos: [0, y, d / 2 - 0.1] })), sym("x", box(0.2, 0.32, d - 0.4, { mat, pos: [w / 2 - 0.1, y, 0] })),
  sym("z", shurfa(w, "x", d / 2 - 0.1, y + 0.32, 0, mat)), sym("x", shurfa(d - 0.4, "z", w / 2 - 0.1, y + 0.32, 0, mat))]
// palm-trunk roof beams (vigas) poking out of a wall face; side = +1 / -1 is the way the face looks
function vigas(len, axis, c, y, side, o = 0) {
  const n = Math.max(2, Math.round(len / 0.6)), out = []
  for (let i = 0; i < n; i++) { const t = o - len / 2 + (i + 0.5) * len / n
    out.push(axis === "x" ? cyl(0.065, 0.42, { mat: "palmwood", sides: 6, rot: [side * 90, 0, 0], pos: [t, y, c - side * 0.12] }) : cyl(0.065, 0.42, { mat: "palmwood", sides: 6, rot: [0, 0, -side * 90], pos: [c - side * 0.12, y, t] })) }
  return out
}
// the small triangular vents of Najdi walls, in a row
const vents = (n, pos, ry = 0) => tf({ pos, rot: [0, ry, 0] }, [...Array(n)].map((_, i) => extrude([-0.1, 0, 0.1, 0, 0, 0.18], 0.06, { mat: "black", pos: [(i - (n - 1) / 2) * 0.32, 0, 0] })))
// a studded palm-wood door in a frame with a lintel; faces +z unless turned
const door = (pos, w = 0.9, h = 1.7, ry = 0) => tf({ pos, rot: [0, ry, 0] },
  box(w + 0.26, h + 0.14, 0.06, { mat: "palmwood" }), box(w, h, 0.1, { mat: "doorP" }), box(0.04, h, 0.12, { mat: "palmwood" }),
  // painted geometric bands, as on Najdi doors
  [0.2, 0.5, 0.8].map((f) => box(w * 0.9, 0.05, 0.11, { mat: "gold", pos: [0, h * f, 0] })),
  [0.3, 0.65].flatMap((f) => [-1, 0, 1].map((k) => box(0.06, 0.06, 0.13, { mat: "iron", pos: [k * w * 0.3, h * f, 0] }))),
  box(w + 0.7, 0.15, 0.3, { mat: "palmwood", pos: [0, h + 0.12, 0.05] }),
  // a cloth awning in the owner's colour, with a gold fringe
  tf({ pos: [0, h + 0.4, 0.12], rot: [24, 0, 0] }, box(w + 0.55, 0.04, 0.62, { mat: "team", pos: [0, 0, 0.31] }), box(w + 0.55, 0.06, 0.04, { mat: "gold", pos: [0, -0.02, 0.62] })))
// a clay water jar
const jar = (x, z, s = 1, mat = "clay") => lathe([0, 0, 0.1, 0.02, 0.19, 0.16, 0.18, 0.34, 0.09, 0.44, 0.11, 0.5, 0.09, 0.5], { mat, sides: 10, pos: [x, 0, z], scale: [s, s, s] })
// an arish: palm-frond shade on palm-trunk posts
const arish = (w, d, h, pos) => tf({ pos },
  sym("x", sym("z", cyl(0.1, h, { mat: "palmwood", sides: 6, pos: [w / 2 - 0.15, 0, d / 2 - 0.15], jitter: 0.02 }))),
  sym("z", box(w, 0.14, 0.14, { mat: "palmwood", pos: [0, h, d / 2 - 0.15] })),
  box(w + 0.3, 0.1, d + 0.3, { mat: "frond", pos: [0, h + 0.14, 0], jitter: 0.04 }),
  [...Array(Math.round(w / 0.35))].map((_, i) => box(0.12, 0.06, d + 0.5, { mat: i % 2 ? "frondD" : "frond", pos: [-w / 2 + 0.2 + i * 0.35, h + 0.24, 0], rot: [0, (i % 3 - 1) * 4, 0], jitter: 0.03 })))
// a pointed Sasanian / Roman arch outline, base at y = 0
const archPts = (w, h, n = 8) => { const r = w / 2, s = h - r, pts = [-r, 0, r, 0, r, s]; for (let i = 1; i < n; i++) { const a = i / n * Math.PI; pts.push(Math.cos(a) * r, s + Math.sin(a) * r * 1.15) } return pts.concat([-r, s]) }
// a banner on a pole in the team colour
const pennant = (pos, h = 2.6, w = 1.0) => tf({ pos }, cyl(0.05, h, { mat: "woodD", sides: 6 }), sphere(0.08, { mat: "gold", pos: [0, h + 0.04, 0] }), box(w, w * 0.65, 0.04, { mat: "team", pos: [w / 2 + 0.05, h - w * 0.4, 0] }))

// a valance: cloth tabs in the owner's colour hanging from a gold-trimmed rail along a roof edge
const valance = (w, pos) => { const n = Math.round(w / 0.55), tw = w / n; return tf({ pos }, box(w + 0.1, 0.08, 0.07, { mat: "gold" }),
  [...Array(n)].map((_, i) => [box(tw * 0.86, 0.42, 0.03, { mat: "team", pos: [-w / 2 + tw * (i + 0.5), -0.44, 0.02] }),
    cone(tw * 0.43, 0.16, { mat: "team", sides: 3, pos: [-w / 2 + tw * (i + 0.5), -0.44, 0.02], rot: [180, 0, 0], scale: [1, 1, 0.08] })])) }
const B = { ao: { dist: 0.6 } }
model("town_center", B,
  box(8.7, 0.12, 8.7, { mat: "soilD", bevel: 0.04 }),
  sym("x", box(0.6, 3.4, 7.2, { mat: "mud", pos: [3.6, 0.1, 0], bevel: 0.05 })), box(6.6, 3.4, 0.6, { mat: "mud", pos: [0, 0.1, -3.6], bevel: 0.05 }),
  sym("x", box(2.5, 3.4, 0.6, { mat: "mud", pos: [2.05, 0.1, 3.6], bevel: 0.05 })), box(1.7, 1.0, 0.6, { mat: "mud", pos: [0, 2.5, 3.6] }),
  sym("x", shurfa(6.0, "z", 3.6, 3.5)), shurfa(5.8, "x", -3.6, 3.5), sym("x", shurfa(2.2, "x", 3.6, 3.5, 2.05)), shurfa(1.6, "x", 3.6, 3.5),
  sym("x", sym("z", tf({ pos: [3.6, 0.1, 3.6] }, cyl(1.05, 4.6, { mat: "mud", sides: 12, top: 0.88 }), cyl(0.98, 0.2, { mat: "mudL", sides: 12, pos: [0, 4.6, 0] }),
    [...Array(9)].map((_, k) => tf({ rot: [0, k * 40, 0] }, merlon([0, 4.8, 0.82]))), vents(2, [0, 3.2, 0.93])))),
  door([0, 0.1, 3.92], 1.3, 2.3), vigas(1.6, "x", 3.9, 3.0, 1),
  // keep
  box(4.2, 5.0, 3.2, { mat: "mudL", pos: [0, 0.1, -1.6], bevel: 0.06 }), parapet(4.2, 3.2, 5.1), vigas(4.0, "x", 0.0, 4.7, 1, 0),
  vents(4, [0, 3.7, 0.02]), [-1.2, 1.2].map((x) => box(0.5, 0.7, 0.1, { mat: "black", pos: [x, 2.3, 0.02] })), [-1.2, 1.2].map((x) => box(0.7, 0.1, 0.2, { mat: "palmwood", pos: [x, 3.0, 0.06] })),
  door([0, 0.1, 0.02], 0.9, 1.8),
  // watchtower
  tf({ pos: [-2.3, 0.1, -2.4] }, cyl(1.15, 8, { mat: "mud", sides: 4, top: 0.82, rot: [0, 45, 0] }), cyl(0.9, 0.25, { mat: "mudL", sides: 4, rot: [0, 45, 0], pos: [0, 8, 0] }),
    shurfa(1.2, "x", 0.55, 8.25), shurfa(1.2, "x", -0.55, 8.25), vents(2, [0, 6.4, 0.66]), vents(2, [0.66, 5.2, 0], 90), pennant([0.3, 8.25, 0.3], 2.4, 1.2)),
  // courtyard: well, shade, jars, a bench
  tf({ pos: [2.1, 0.1, 1.6] }, cyl(0.62, 0.7, { mat: "stone", sides: 12 }), cyl(0.46, 0.72, { mat: "black", sides: 12 }), sym("x", cyl(0.05, 1.5, { mat: "palmwood", sides: 5, pos: [0.55, 0, 0] })), box(1.3, 0.1, 0.1, { mat: "palmwood", pos: [0, 1.45, 0] })),
  arish(2.4, 1.6, 2.1, [-2.0, 0.1, 1.9]), jar(-2.6, 2.4), jar(-2.2, 2.6, 0.8, "clayD"), jar(1.2, 2.8, 0.9),
  box(3.0, 0.45, 0.6, { mat: "mudD", pos: [0, 0.1, 0.45], bevel: 0.05 }))
model("house", B,
  box(4.3, 0.1, 4.3, { mat: "soilD", bevel: 0.03 }),
  box(3.4, 2.6, 3.0, { mat: "mud", pos: [0, 0.08, -0.25], bevel: 0.07 }), parapet(3.4, 3.0, 2.68).map((p) => tf({ pos: [0, 0, -0.25] }, p)),
  vigas(3.0, "x", 1.25, 2.35, 1), vents(3, [0.7, 1.9, 1.27]),
  door([-0.7, 0.08, 1.27], 0.8, 1.6), box(0.42, 0.42, 0.08, { mat: "black", pos: [0.95, 1.15, 1.27] }), box(0.6, 0.08, 0.2, { mat: "palmwood", pos: [0.95, 1.6, 1.3] }),
  tf({ pos: [-0.75, 2.68, -0.9] }, box(1.5, 1.3, 1.3, { mat: "mudL", bevel: 0.05 }), parapet(1.5, 1.3, 1.3), vents(2, [0, 0.8, 0.66])),
  box(1.3, 0.4, 0.5, { mat: "mudD", pos: [0.75, 0.08, 1.55], bevel: 0.05 }), jar(1.7, 1.8, 0.8), jar(-1.5, 1.7, 0.7, "clayD"),
  box(0.55, 0.75, 0.05, { mat: "team", pos: [1.25, 2.05, 1.3] }))
model("barracks", B,
  box(6.5, 0.1, 6.5, { mat: "soilD", bevel: 0.03 }),
  sym("x", box(0.5, 2.5, 5.6, { mat: "mud", pos: [2.85, 0.08, -0.2], bevel: 0.05 })), box(5.2, 2.5, 0.5, { mat: "mud", pos: [0, 0.08, -2.75], bevel: 0.05 }),
  sym("x", shurfa(5.4, "z", 2.85, 2.58, -0.2)), shurfa(5.2, "x", -2.75, 2.58),
  arish(5.2, 2.4, 2.4, [0, 0.08, -1.4]), valance(5.2, [0, 2.45, -0.15]),
  tf({ pos: [-1.2, 0.08, -2.3] }, sym("x", cyl(0.06, 1.3, { mat: "woodD", sides: 5, pos: [0.8, 0, 0] })), box(1.8, 0.08, 0.08, { mat: "woodD", pos: [0, 1.1, 0] }),
    [...Array(6)].map((_, i) => tf({ pos: [-0.65 + i * 0.26, 0, 0.12], rot: [-10, 0, 0] }, cyl(0.025, 2.3, { mat: "wood", sides: 4 }), cone(0.05, 0.22, { mat: "iron", sides: 4, pos: [0, 2.3, 0] })))),
  [0.4, 1.2, 2.0].map((x) => cyl(0.32, 0.08, { mat: x === 1.2 ? "team" : "leather", sides: 12, rot: [90, 0, 0], pos: [x, 1.5, -2.48] })),
  tf({ pos: [1.2, 0.08, 1.4] }, cyl(0.09, 1.7, { mat: "woodD", sides: 6 }), box(1.0, 0.09, 0.09, { mat: "woodD", pos: [0, 1.35, 0] }), sphere(0.18, { mat: "straw", pos: [0, 1.75, 0], scale: [1, 1.2, 1] }), cyl(0.2, 0.6, { mat: "straw", sides: 8, pos: [0, 0.8, 0] })),
  jar(-2.2, 2.3), jar(-1.9, 2.55, 0.8, "clayD"), pennant([2.7, 0.08, 2.7], 3.0, 1.2))
model("stable", B,
  box(6.5, 0.1, 6.5, { mat: "soilD", bevel: 0.03 }),
  sym("x", box(0.45, 2.3, 5.6, { mat: "mud", pos: [2.85, 0.08, -0.2], bevel: 0.05 })), box(5.3, 2.3, 0.45, { mat: "mud", pos: [0, 0.08, -2.78], bevel: 0.05 }),
  sym("x", shurfa(5.4, "z", 2.85, 2.38, -0.2)),
  box(6.0, 0.14, 3.4, { mat: "palmwood", pos: [0, 2.55, -1.3], rot: [-7, 0, 0] }), box(6.1, 0.08, 3.5, { mat: "frond", pos: [0, 2.7, -1.3], rot: [-7, 0, 0], jitter: 0.04 }), valance(6.0, [0, 2.72, 0.42]),
  sym("x", cyl(0.1, 2.4, { mat: "palmwood", sides: 6, pos: [2.4, 0.08, 0.3] })), cyl(0.1, 2.4, { mat: "palmwood", sides: 6, pos: [0, 0.08, 0.3] }),
  [-1.5, 0, 1.5].map((x) => box(0.1, 1.2, 2.2, { mat: "wood", pos: [x, 0.08, -1.6] })),
  [-2.1, -0.75, 0.75, 2.1].map((x) => tf({ pos: [x, 0.08, -2.3] }, box(1.0, 0.45, 0.45, { mat: "woodD" }), box(0.85, 0.05, 0.3, { mat: "water", pos: [0, 0.42, 0] }))),
  [[-2.1, 1.6], [1.8, 1.9], [2.2, 1.3]].map(([x, z], k) => sphere(0.5, { mat: k % 2 ? "straw" : "wheatD", detail: 1, pos: [x, 0.3, z], scale: [1.2, 0.6, 1], jitter: 0.08, seed: k })),
  tf({ pos: [0, 0.08, 2.9] }, sym("x", cyl(0.07, 1.0, { mat: "woodD", sides: 5, pos: [1.2, 0, 0] })), box(2.6, 0.1, 0.1, { mat: "woodD", pos: [0, 0.9, 0] })),
  pennant([-2.7, 0.08, 2.7], 3.0, 1.2))
model("range", B,
  box(6.5, 0.1, 6.5, { mat: "soilD", bevel: 0.03 }),
  box(5.6, 1.9, 0.45, { mat: "mud", pos: [0, 0.08, -2.8], bevel: 0.05 }), shurfa(5.6, "x", -2.8, 1.98),
  sym("x", box(0.45, 1.3, 2.2, { mat: "mud", pos: [2.85, 0.08, -1.6], bevel: 0.05 })),
  arish(2.6, 2.2, 2.4, [1.6, 0.08, 1.5]), valance(2.6, [1.6, 2.45, 2.62]),
  [-1.8, 0, 1.8].map((x) => tf({ pos: [x, 0.08, -2.0] }, tf({ rot: [-12, 0, 0] }, sym("x", cyl(0.04, 1.6, { mat: "woodD", sides: 4, pos: [0.3, 0, 0], rot: [0, 0, 8] }))),
    tf({ pos: [0, 1.1, 0.05], rot: [-12, 0, 0] }, cyl(0.48, 0.28, { mat: "straw", sides: 14, rot: [90, 0, 0], bevel: 0.04 }), cyl(0.3, 0.3, { mat: "flagW", sides: 14, rot: [90, 0, 0] }), cyl(0.12, 0.32, { mat: "crest", sides: 10, rot: [90, 0, 0] }),
      [[0.15, 0.1], [-0.1, -0.2], [0.25, -0.15]].map(([a, b]) => cyl(0.012, 0.5, { mat: "wood", sides: 3, rot: [90, 0, 0], pos: [a, b, 0.1] }))))),
  tf({ pos: [-1.8, 0.08, 1.8] }, cyl(0.12, 0.7, { mat: "leather", sides: 8 }), [...Array(5)].map((_, i) => cyl(0.012, 0.5, { mat: "wood", sides: 3, pos: [(i - 2) * 0.04, 0.6, 0], rot: [0, 0, (i - 2) * 6] }))),
  jar(-2.5, 2.4, 0.9), pennant([-2.7, 0.08, 0.6], 3.0, 1.2))
model("mosque", B,
  box(7.4, 0.12, 7.4, { mat: "soilD", bevel: 0.03 }),
  sym("x", box(0.45, 2.4, 6.9, { mat: "mud", pos: [3.3, 0.1, 0], bevel: 0.05 })), box(6.15, 2.4, 0.45, { mat: "mud", pos: [0, 0.1, -3.3], bevel: 0.05 }),
  sym("x", box(2.3, 2.4, 0.45, { mat: "mud", pos: [2.2, 0.1, 3.3], bevel: 0.05 })), box(1.2, 0.18, 0.55, { mat: "palmwood", pos: [0, 2.2, 3.3] }),
  // the roofed prayer hall of palm-trunk columns and palm-frond roof, as at Madīna
  [-2.4, -1.2, 0, 1.2, 2.4].flatMap((x) => [-2.6, -1.4].map((z) => tf({ pos: [x, 0.1, z] }, cyl(0.15, 2.7, { mat: "trunk", sides: 8 }), [0.5, 1.1, 1.7, 2.3].map((y) => torus(0.15, 0.03, { mat: "trunkD", sides: 4, rings: 10, pos: [0, y, 0] }))))),
  [-2.6, -1.4].map((z) => box(6.4, 0.18, 0.2, { mat: "palmwood", pos: [0, 2.8, z] })),
  box(6.5, 0.12, 2.6, { mat: "frond", pos: [0, 2.98, -2.1], jitter: 0.03 }),
  [...Array(17)].map((_, i) => box(0.14, 0.06, 2.9, { mat: i % 2 ? "frondD" : "frond", pos: [-3.1 + i * 0.39, 3.1, -2.1], rot: [0, (i % 3 - 1) * 3, 0], jitter: 0.03 })),
  box(5.6, 0.04, 1.8, { mat: "mat", pos: [0, 0.1, -2.0] }),
  jar(2.5, 2.4), jar(2.15, 2.65, 0.8), jar(-2.5, 2.5, 0.9, "clayD"), box(1.2, 0.35, 0.5, { mat: "stone", pos: [2.3, 0.1, 1.5], bevel: 0.04 }))
model("farm", { ao: { dist: 0.4 } },
  box(5, 0.1, 5, { mat: "soil", bevel: 0.03 }),
  sym("x", box(0.25, 0.25, 5, { mat: "soilD", pos: [2.38, 0, 0], bevel: 0.05 })), sym("z", box(4.5, 0.25, 0.25, { mat: "soilD", pos: [0, 0, 2.38], bevel: 0.05 })),
  box(0.5, 0.14, 4.5, { mat: "soilD", pos: [0, 0, 0] }), box(0.32, 0.05, 4.5, { mat: "water", pos: [0, 0.13, 0] }),
  sym("x", [...Array(6)].map((_, i) => tf({ pos: [1.25, 0.08, -1.85 + i * 0.74] }, box(1.9, 0.35, 0.42, { mat: i % 2 ? "wheat" : "wheatD", jitter: 0.04, seed: i }),
    [...Array(5)].map((_, k) => box(0.08, 0.14, 0.3, { mat: "wheat", pos: [-0.8 + k * 0.4, 0.33, 0], rot: [0, 0, (k % 2 - 0.5) * 20] }))))),
  jar(2.0, 2.0, 0.8))
model("tent", { ao: { dist: 0.4 } },
  prism(3.1, 2.0, 3.4, { mat: "tent" }), sym("x", box(0.04, 1.4, 3.5, { mat: "tentD", pos: [1.36, 0, 0], rot: [0, 0, 0] })),
  [-1.1, 0, 1.1].map((z) => box(3.16, 0.12, 0.05, { mat: "crest", pos: [0, 1.0, z], jitter: 0 })),
  cyl(0.05, 2.5, { mat: "woodD", sides: 5, pos: [0, 0, 1.75] }), cyl(0.05, 2.5, { mat: "woodD", sides: 5, pos: [0, 0, -1.75] }),
  wedge(1.0, 1.4, 0.6, { mat: "tentD", pos: [0.45, 0, 1.95], rot: [0, 20, 0] }), box(0.9, 1.3, 0.04, { mat: "black", pos: [0, 0, 1.72] }),
  sym("x", sym("z", tube([0.4, 1.9, 1.75, 1.9, 0, 2.6], 0.012, { mat: "rope", sides: 3 }))))

// enemy strongholds
model("roman_fort", B,
  box(9.6, 0.2, 9.6, { mat: "stoneD", bevel: 0.04 }),
  sym("x", box(0.8, 4, 7.4, { mat: "stone", pos: [4.1, 0.2, 0], bevel: 0.05 })), box(7.4, 4, 0.8, { mat: "stone", pos: [0, 0.2, -4.1], bevel: 0.05 }),
  sym("x", box(2.7, 4, 0.8, { mat: "stone", pos: [2.65, 0.2, 4.1], bevel: 0.05 })), box(2.6, 1.3, 0.8, { mat: "stone", pos: [0, 2.9, 4.1] }),
  extrude(archPts(2.0, 2.8), 0.2, { mat: "black", pos: [0, 0.2, 4.42] }), box(2.2, 0.25, 0.9, { mat: "stoneD", pos: [0, 4.2, 4.1] }),
  crenel(8, 9, 4.2, "stoneD"), sym("x", [-2.4, -0.8, 0.8, 2.4].map((z) => box(0.3, 0.3, 0.35, { mat: "stoneD", pos: [4.35, 4.2, z] }))),
  sym("x", sym("z", tf({ pos: [4.1, 0.2, 4.1] }, box(2.0, 6.0, 2.0, { mat: "stone", bevel: 0.06 }), box(2.2, 0.3, 2.2, { mat: "stoneD", pos: [0, 6.0, 0] }),
    cone(1.65, 1.6, { mat: "tile", sides: 4, rot: [0, 45, 0], pos: [0, 6.3, 0] }), [2.0, 3.6, 5.0].map((y) => box(0.18, 0.55, 0.1, { mat: "black", pos: [0, y, 1.0] }))))),
  sym("x", box(0.5, 3.6, 0.3, { mat: "stoneD", pos: [1.6, 0.2, 4.55] })),
  tf({ pos: [0, 0.2, -1.8] }, box(4.8, 3.4, 3.6, { mat: "stone", bevel: 0.05 }), prism(5.2, 1.5, 4.0, { mat: "tile", pos: [0, 3.4, 0] }),
    [-1.8, -0.6, 0.6, 1.8].map((x) => cyl(0.18, 3.0, { mat: "flagW", sides: 10, pos: [x, 0, 2.2] })), box(4.6, 0.3, 0.6, { mat: "stoneD", pos: [0, 3.0, 2.2] }), box(1.0, 2.0, 0.08, { mat: "woodD", pos: [0, 0, 1.82] })),
  tf({ pos: [-2.6, 0.2, 2.0] }, cyl(0.04, 3.4, { mat: "woodD", sides: 5 }), box(1.0, 0.06, 0.06, { mat: "woodD", pos: [0, 3.1, 0] }), box(0.9, 1.1, 0.03, { mat: "team", pos: [0, 1.95, 0] }), sphere(0.1, { mat: "gold", pos: [0, 3.45, 0] })),
  box(1.0, 1.3, 0.04, { mat: "team", pos: [0, 2.9, 4.52] }))
model("persian_palace", B,
  box(10.4, 0.25, 8.6, { mat: "stoneD", bevel: 0.04 }),
  // the great iwan facade, after the Ṭāq Kisrā at Ctesiphon
  box(10, 6.2, 1.4, { mat: "mudL", pos: [0, 0.25, 0.2], bevel: 0.05 }),
  extrude(archPts(3.4, 5.6, 10), 0.3, { mat: "black", pos: [0, 0.25, 0.82] }), extrude(archPts(3.9, 6.0, 10), 0.08, { mat: "brick", pos: [0, 0.25, 0.86] }),
  [1, 2, 3].flatMap((row) => [-1, 1].flatMap((s) => [0, 1, 2].map((k) => extrude(archPts(0.62, 1.2 - row * 0.12, 6), 0.08, { mat: row === 1 ? "black" : "mudD", pos: [s * (2.4 + k * 0.85), 0.5 + (row - 1) * 1.75, 0.92] })))),
  sym("x", [2.2, 4.75].map((x) => box(0.3, 6.0, 0.2, { mat: "mud", pos: [x, 0.25, 0.92] }))),
  box(10.2, 0.3, 1.6, { mat: "mudD", pos: [0, 6.45, 0.2] }),
  [...Array(13)].map((_, i) => merlon([-4.8 + i * 0.8, 6.75, 0.9], "mudD")),
  box(8, 4.0, 5.2, { mat: "mud", pos: [0, 0.25, -3.3], bevel: 0.05 }), crenel(8, 5.2, 4.25, "mudD").map((c) => tf({ pos: [0, 0, -3.3] }, c)),
  box(3.6, 0.6, 1.4, { mat: "stone", pos: [0, 0.25, 1.6], bevel: 0.04 }),
  sym("x", tf({ pos: [3.6, 0.25, 2.6] }, cyl(0.05, 3.6, { mat: "gold", sides: 6 }), box(1.2, 1.5, 0.04, { mat: "team", pos: [0.65, 2.0, 0] }), [0.2, 0.6, 1.0].map((x) => box(0.08, 0.3, 0.05, { mat: "gold", pos: [x + 0.1, 1.1, 0] })))))
model("ridda_fort", B,
  box(9.6, 0.2, 9.6, { mat: "soilD", bevel: 0.04 }),
  sym("x", box(0.6, 3.6, 8.4, { mat: "mudD", pos: [4.2, 0.2, 0], bevel: 0.05 })), box(7.8, 3.6, 0.6, { mat: "mudD", pos: [0, 0.2, -4.2], bevel: 0.05 }),
  sym("x", box(3.0, 3.6, 0.6, { mat: "mudD", pos: [2.7, 0.2, 4.2], bevel: 0.05 })), box(2.4, 0.9, 0.6, { mat: "mudD", pos: [0, 2.9, 4.2] }),
  sym("x", shurfa(8.0, "z", 4.2, 3.8, 0, "mud")), shurfa(7.8, "x", -4.2, 3.8, 0, "mud"), sym("x", shurfa(2.8, "x", 4.2, 3.8, 2.7, "mud")),
  door([0, 0.2, 4.52], 2.0, 2.6), vigas(2.4, "x", 4.5, 3.3, 1),
  sym("x", sym("z", tf({ pos: [4.2, 0.2, 4.2] }, box(1.6, 4.8, 1.6, { mat: "mud", bevel: 0.05 }), parapet(1.6, 1.6, 4.8, "mudD"), vents(2, [0, 3.6, 0.81]))))
  ,[[-2, -2, 0], [1.5, -1.2, 1], [-1.3, 1.4, 2], [2.0, 1.6, 1], [0, -2.9, 2], [-2.8, 0, 0]].map(([x, z, k]) => tf({ pos: [x, 0.2, z], scale: [0.85, 0.85, 0.85] },
    tube([0, 0, 0, 0.1, 2.5, 0.1, 0.2, 5 + k * 0.5, 0.15], 0.17, { mat: "trunk", sides: 7 }),
    tf({ pos: [0.2, 5 + k * 0.5, 0.15] }, [...Array(9)].map((_, j) => frond(j * 40 + k * 13, 0.8 + (j % 3) * 0.3, 2.2, j % 2 ? "palmL" : "palm"))))),
  box(1.0, 1.0, 0.04, { mat: "team", pos: [2.7, 2.6, 4.52] }))

// ---------- nature and resources ----------
// date palm: ringed trunk, arching fronds with leaflets, hanging date clusters
function frond(a, droop, len, mat) {
  const pts = [[0, 0, 0], [0, 0.45 * len / 2.6, 0.35 * len], [0, 0.4 * len / 2.6, 0.7 * len], [0, -droop * 0.4, 0.95 * len], [0, -droop, 1.1 * len]]
  const P = (t) => { const k = Math.min(3.999, t * 4), i = Math.floor(k), f = k - i; return pts[i].map((v, j) => v + (pts[i + 1][j] - v) * f) }
  const leaf = []
  for (let k = 1; k <= 7; k++) { const t = k / 8, [x, y, z] = P(t), l = 0.75 * (1 - Math.abs(t - 0.45) * 1.1)
    leaf.push(sym("x", cone(0.07, l, { mat, sides: 3, pos: [x + 0.02, y, z], rot: [20 + t * 40, 0, -78] }))) }
  return tf({ rot: [0, a, 0] }, tube(pts.flat(), 0.035, { mat: "trunkD", sides: 4 }), leaf)
}
for (let i = 0; i < 3; i++) {
  const H = 5 + i * 0.8, lean = 0.12 * (i - 1)
  model("palm_" + i, { ao: true },
    tube([0, 0, 0, lean * 2, H * 0.5, 0.15, lean * 4, H, 0.3], 0.19, { mat: "trunk", sides: 8 }),
    [...Array(Math.floor(H / 0.42))].map((_, k) => { const t = (k + 0.5) * 0.42 / H; return torus(0.19, 0.035, { mat: "trunkD", sides: 4, rings: 10, pos: [lean * 4 * t, H * t, 0.3 * t] }) }),
    tf({ pos: [lean * 4, H, 0.3] },
      [...Array(11)].map((_, k) => frond(k * 33 + i * 11, 0.7 + (k % 3) * 0.35, 2.3 + (k % 2) * 0.5, k % 2 ? "palmL" : "palm")),
      [...Array(4)].map((_, k) => frond(k * 90 + 45, -0.6, 1.2, "palmL")),
      sphere(0.28, { mat: "trunkD", detail: 1, pos: [0, -0.1, 0] }),
      [0, 120, 240].map((a) => tf({ rot: [0, a + i * 30, 0] }, sphere(0.2, { mat: "dates", detail: 1, pos: [0, -0.45, 0.32], scale: [0.8, 1.3, 0.8] })))))
}
// tamarisk (athl): a shrubby tree of feathery grey-green sprays
model("tamarisk", { ao: true, smooth: 80 },
  tube([0, 0, 0, 0.1, 0.8, 0, 0.35, 1.7, 0.1], 0.12, { mat: "trunkD", sides: 6 }), tube([0, 0.5, 0, -0.3, 1.2, 0.2, -0.6, 1.9, 0.3], 0.08, { mat: "trunkD", sides: 6 }),
  tube([0.1, 0.9, 0, 0.4, 1.5, -0.4, 0.5, 1.9, -0.6], 0.06, { mat: "trunkD", sides: 5 }),
  [...Array(16)].map((_, k) => { const a = k * 2.4, r = 0.35 + (k % 4) * 0.22, y = 1.7 + (k % 5) * 0.22 + (k < 4 ? 0.6 : 0)
    return sphere(0.42 + (k % 3) * 0.1, { mat: ["athl", "athlD", "athlL"][k % 3], detail: 1, pos: [Math.cos(a) * r, y, Math.sin(a) * r], scale: [1, 0.78, 1], seed: k }) }))
model("gold_mine",
  rock(1.6, { mat: "rock", seed: 2, squash: 0.6 }), rock(1.0, { mat: "rockD", seed: 5, pos: [1.4, 0, 0.6] }),
  [[0.3, 1.1, 1.0], [-0.6, 0.8, 1.2], [1.3, 0.7, 1.2], [-1.1, 0.5, -0.4]].map(([x, y, z]) => rock(0.25, { mat: "ore", seed: x * 10 | 0, pos: [x, y, z] })))
model("rock_a", rock(0.9, { mat: "rock", seed: 9, squash: 0.7 }))
model("dune_grass", [0, 1, 2, 3, 4, 5].map((i) => cone(0.04, 0.45 + (i % 3) * 0.15, { mat: i % 2 ? "athlD" : "athl", sides: 3, pos: [i * 0.07 - 0.17, 0, (i % 2) * 0.1], rot: [(i % 3 - 1) * 10, 0, (i - 2.5) * 10] })))


// ---------- new buildings: a watchtower, a storehouse, a market and a forge ----------
model("watchtower", B,
  box(3.3, 0.1, 3.3, { mat: "soilD", bevel: 0.03 }),
  cyl(1.55, 6.4, { mat: "mud", sides: 4, top: 0.8, rot: [0, 45, 0], pos: [0, 0.08, 0] }),
  box(2.6, 0.3, 2.6, { mat: "mudL", pos: [0, 6.45, 0], bevel: 0.04 }), parapet(2.6, 2.6, 6.75),
  vents(2, [0, 4.6, 0.9]), vents(2, [0.9, 3.2, 0], 90), box(0.5, 0.8, 0.08, { mat: "black", pos: [0, 5.2, 0.86] }),
  vigas(2.0, "x", 1.3, 6.2, 1), door([0, 0.08, 1.12], 0.7, 1.4),
  // a palm-trunk ladder to the platform
  tf({ pos: [-1.2, 0.08, 1.25], rot: [-10, 0, 0] }, sym("x", cyl(0.05, 6.8, { mat: "palmwood", sides: 5, pos: [0.22, 0, 0] })),
    [...Array(13)].map((_, i) => box(0.5, 0.05, 0.06, { mat: "palmwood", pos: [0, 0.4 + i * 0.5, 0] }))),
  pennant([0.8, 7.05, 0.8], 2.2, 1.0))
model("storehouse", B,
  box(4.3, 0.1, 4.3, { mat: "soilD", bevel: 0.03 }),
  box(3.6, 2.2, 2.4, { mat: "mud", pos: [0, 0.08, -0.8], bevel: 0.06 }), parapet(3.6, 2.4, 2.28).map((p) => tf({ pos: [0, 0, -0.8] }, p)),
  vents(4, [0, 1.6, 0.42]), door([0, 0.08, 0.42], 1.1, 1.6), vigas(3.2, "x", 0.4, 2.0, 1),
  arish(3.6, 1.6, 2.0, [0, 0.08, 1.2]), valance(3.6, [0, 2.05, 2.0]),
  [[-1.3, 1.2], [-0.8, 1.5], [-1.1, 1.85], [1.2, 1.4], [1.5, 1.8]].map(([x, z], k) => sphere(0.32, { mat: k % 2 ? "straw" : "mat", detail: 1, pos: [x, 0.3, z], scale: [1, 1.15, 0.9], jitter: 0.06, seed: k })),
  [[0.2, 1.7], [0.6, 1.4]].map(([x, z]) => tf({ pos: [x, 0.08, z] }, cyl(0.3, 0.32, { mat: "frond", sides: 10, top: 1.15 }), sphere(0.25, { mat: "dates", detail: 1, pos: [0, 0.32, 0], scale: [1, 0.5, 1] }))),
  jar(1.7, -0.9), jar(1.95, -0.5, 0.85, "clayD"), jar(-1.8, -0.4, 0.9))
const stall = (pos, ry, goods) => tf({ pos, rot: [0, ry, 0] }, arish(1.9, 1.5, 2.0, [0, 0, 0]), box(1.7, 0.7, 0.6, { mat: "palmwood", pos: [0, 0, 0.35], bevel: 0.03 }),
  box(1.75, 0.04, 0.65, { mat: goods === 0 ? "rug" : "rugB", pos: [0, 0.72, 0.35] }),
  goods === 0 ? [-0.55, 0, 0.55].map((x, k) => tf({ pos: [x, 0.76, 0.35] }, cyl(0.2, 0.18, { mat: "frond", sides: 8, top: 1.2 }), sphere(0.17, { mat: ["spice", "dates", "wheat"][k], detail: 1, pos: [0, 0.17, 0], scale: [1, 0.55, 1] }))) :
  goods === 1 ? [-0.5, 0, 0.5].map((x, k) => box(0.4, 0.12 + k * 0.05, 0.45, { mat: ["rug", "rugB", "team"][k], pos: [x, 0.76, 0.35], bevel: 0.03 })) :
  [jar(-0.5, 0.35, 0.6), jar(0, 0.35, 0.7, "clayD"), jar(0.5, 0.35, 0.55)].map((j) => tf({ pos: [0, 0.74, 0] }, j)))
model("market", B,
  box(6.4, 0.1, 6.4, { mat: "soilD", bevel: 0.03 }),
  box(5.4, 0.04, 1.8, { mat: "stone", pos: [0, 0.08, 0.2] }),
  stall([-1.9, 0.08, -1.4], 0, 0), stall([1.9, 0.08, -1.4], 0, 1), stall([2.0, 0.08, 1.9], 180, 2),
  tf({ pos: [-1.9, 0.08, 2.0] }, box(1.6, 0.04, 1.1, { mat: "rug" }), box(1.3, 0.045, 0.8, { mat: "rugB", pos: [0, 0.01, 0] }), [[-0.4, 0.1], [0.4, -0.1]].map(([x, z]) => cyl(0.18, 0.12, { mat: "leather", sides: 8, pos: [x, 0.04, z] }))),
  [[0, 2.6], [-0.4, 2.9]].map(([x, z]) => jar(x, z, 0.9)),
  sphere(0.35, { mat: "straw", detail: 1, pos: [0.2, 0.3, -2.7], scale: [1.4, 0.8, 0.9] }), pennant([0, 0.08, -2.8], 3.4, 1.2))
model("forge", B,
  box(5.4, 0.1, 5.4, { mat: "soilD", bevel: 0.03 }),
  box(4.6, 2.3, 0.45, { mat: "mud", pos: [0, 0.08, -2.2], bevel: 0.05 }), shurfa(4.6, "x", -2.2, 2.38),
  sym("x", box(0.45, 2.3, 1.8, { mat: "mud", pos: [2.1, 0.08, -1.3], bevel: 0.05 })),
  arish(4.4, 2.6, 2.4, [0, 0.08, -0.9]), valance(4.4, [0, 2.45, 0.42]),
  // the furnace: a mud dome with a glowing mouth and a chimney
  tf({ pos: [-1.2, 0.08, -1.4] }, lathe([1.0, 0, 1.0, 0.6, 0.85, 1.1, 0.5, 1.45, 0.25, 1.6, 0, 1.62], { mat: "mudD", sides: 10 }),
    cyl(0.22, 1.8, { mat: "mudD", sides: 8, pos: [0, 1.4, -0.2] }), extrude(archPts(0.6, 0.6, 6), 0.1, { mat: "fire", pos: [0, 0.12, 0.92] }),
    sphere(0.32, { mat: "fire", detail: 1, pos: [0, 0.32, 0.6], scale: [1, 0.5, 1] }), box(0.7, 0.4, 0.5, { mat: "leather", pos: [0.95, 0.1, 0.2], rot: [0, -30, 0] })),
  // anvil, quenching trough and a rack of new blades
  tf({ pos: [0.6, 0.08, 0.2] }, cyl(0.25, 0.55, { mat: "trunkD", sides: 8 }), box(0.6, 0.2, 0.25, { mat: "ironD", pos: [0, 0.55, 0], bevel: 0.03 }), cone(0.12, 0.25, { mat: "ironD", sides: 4, pos: [0.38, 0.6, 0], rot: [0, 0, -90] })),
  tf({ pos: [1.5, 0.08, 1.3] }, box(1.2, 0.45, 0.55, { mat: "woodD" }), box(1.05, 0.05, 0.4, { mat: "water", pos: [0, 0.42, 0] })),
  tf({ pos: [1.6, 0.08, -1.5] }, box(1.4, 0.08, 0.1, { mat: "woodD", pos: [0, 1.3, 0] }), sym("x", cyl(0.05, 1.5, { mat: "woodD", sides: 5, pos: [0.65, 0, 0] })),
    [-0.45, -0.15, 0.15, 0.45].map((x) => box(0.05, 1.0, 0.015, { mat: "iron", pos: [x, 0.3, 0.06] }))),
  tf({ pos: [-2.0, 0.08, 1.6] }, [0, 1, 2].map((k) => box(0.6, 0.12, 0.3, { mat: k === 1 ? "iron" : "ironD", pos: [k * 0.1, k * 0.12, 0], rot: [0, k * 20, 0] }))))

// ---------- walls, gates and towers: Najdi mud brick (the walled garden) and Roman stone (Damascus) ----------
model("wall_mud", B, box(4.05, 3.4, 1.0, { mat: "mudD", bevel: 0.05 }), shurfa(4.0, "x", 0, 3.4, 0, "mud"), vents(3, [0, 2.5, 0.51]), vents(3, [0, 2.5, -0.51], 180))
model("gate_mud", B,
  sym("x", tf({ pos: [1.6, 0, 0] }, box(1.2, 4.2, 1.4, { mat: "mudD", bevel: 0.05 }), parapet(1.2, 1.4, 4.2, "mud"))),
  box(2.2, 0.9, 1.0, { mat: "mudD", pos: [0, 3.0, 0] }), shurfa(2.2, "x", 0, 3.9, 0, "mud"),
  box(2.0, 3.0, 0.16, { mat: "palmwood", pos: [0, 0, 0] }), box(1.85, 2.9, 0.2, { mat: "doorP", pos: [0, 0, 0] }),
  [0.6, 1.4, 2.2].map((y) => box(1.85, 0.08, 0.24, { mat: "iron", pos: [0, y, 0] })), box(0.06, 2.9, 0.24, { mat: "palmwood" }),
  box(0.7, 0.9, 0.04, { mat: "team", pos: [1.6, 2.6, 0.72] }))
model("tower_mud", B, cyl(2.0, 4.8, { mat: "mud", sides: 4, top: 0.86, rot: [0, 45, 0] }), box(2.5, 0.25, 2.5, { mat: "mudL", pos: [0, 4.8, 0] }), parapet(2.5, 2.5, 5.05, "mud"), vents(2, [0, 3.6, 1.2]), vents(2, [1.2, 3.6, 0], 90))
model("wall_stone", B, box(4.05, 5.0, 1.4, { mat: "stone", bevel: 0.05 }), box(4.05, 0.3, 1.6, { mat: "stoneD", pos: [0, 4.9, 0] }),
  [-1.5, -0.5, 0.5, 1.5].flatMap((x) => [-0.6, 0.6].map((z) => box(0.5, 0.5, 0.35, { mat: "stoneD", pos: [x, 5.2, z] }))),
  [1.2, 2.6, 4.0].map((y) => box(4.06, 0.06, 1.42, { mat: "stoneD", pos: [0, y, 0] })))
model("gate_stone", B,
  sym("x", tf({ pos: [2.1, 0, 0] }, box(1.6, 6.4, 2.0, { mat: "stone", bevel: 0.05 }), box(1.8, 0.3, 2.2, { mat: "stoneD", pos: [0, 6.4, 0] }),
    [-0.4, 0.4].flatMap((x) => [-0.7, 0.7].map((z) => box(0.4, 0.5, 0.4, { mat: "stoneD", pos: [x, 6.7, z] }))), box(0.18, 0.6, 0.1, { mat: "black", pos: [0, 4.6, 1.0] }))),
  box(2.6, 1.6, 1.6, { mat: "stone", pos: [0, 4.0, 0] }), box(2.6, 0.3, 1.8, { mat: "stoneD", pos: [0, 5.6, 0] }),
  extrude(archPts(2.6, 4.0, 10), 0.08, { mat: "stoneD", pos: [0, 0, 0.82] }), extrude(archPts(2.2, 3.8, 10), 0.3, { mat: "woodD", pos: [0, 0, 0.6] }),
  [1.0, 2.0, 3.0].map((y) => box(2.1, 0.08, 0.34, { mat: "iron", pos: [0, y, 0.66] })), box(0.06, 3.6, 0.34, { mat: "black", pos: [0, 0, 0.66] }),
  box(1.0, 1.3, 0.04, { mat: "team", pos: [0, 4.3, 0.82] }))
model("tower_stone", B, box(4.0, 7.0, 4.0, { mat: "stone", bevel: 0.06 }), box(4.3, 0.3, 4.3, { mat: "stoneD", pos: [0, 7.0, 0] }),
  cone(3.1, 2.0, { mat: "tile", sides: 4, rot: [0, 45, 0], pos: [0, 7.3, 0] }), [2.4, 4.4, 6.0].map((y) => sym("z", box(0.22, 0.65, 0.1, { mat: "black", pos: [0, y, 2.0] }))),
  [1.6, 3.6].map((y) => box(4.02, 0.07, 4.02, { mat: "stoneD", pos: [0, y, 0] })), tf({ pos: [0, 9.2, 0] }, cyl(0.04, 1.8, { mat: "woodD", sides: 5 }), box(0.9, 0.6, 0.03, { mat: "team", pos: [0.47, 1.1, 0] })))

// ---------- landmarks of the battlefields ----------
// a Roman stone bridge, deck along x, its deck top 5 m above its base
model("bridge", B,
  box(18, 0.5, 4.6, { mat: "stoneD", pos: [0, 4.5, 0] }), box(18, 0.12, 3.8, { mat: "earth", pos: [0, 5.0, 0] }),
  sym("z", [...Array(12)].map((_, i) => box(1.45, 0.7, 0.4, { mat: "stone", pos: [-8.25 + i * 1.5, 5.0, 2.1] }))),
  sym("z", [-6, -2, 2, 6].map((x) => tf({ pos: [x, 0, 1.9] }, extrude(archPts(3.2, 3.6, 10), 0.4, { mat: "black", pos: [0, 0.2, 0] })))),
  [-8, -4, 0, 4, 8].map((x) => box(1.0, 4.6, 4.2, { mat: "stone", pos: [x, 0, 0], bevel: 0.05 })),
  [-6, -2, 2, 6].map((x) => box(3.0, 1.0, 4.2, { mat: "stone", pos: [x, 3.6, 0] })),
  sym("z", [-4, 0, 4].map((x) => cone(0.8, 1.6, { mat: "stoneD", sides: 3, pos: [x, 0, 2.3], rot: [90, 0, 0], scale: [1, 1, 0.5] }))))
// the Persians' dam across the ʿAtīq: earth and bundles of reed, packed overnight (al-Ṭabarī)
model("dam", { ao: { dist: 0.4 } },
  tf({ rot: [0, 90, 0] }, extrude([-2.6, 0, 2.6, 0, 1.5, 1.2, -1.5, 1.2], 16, { mat: "earth", pos: [0, 0, 0] })),
  [...Array(18)].map((_, i) => cyl(0.32, 2.6, { mat: i % 2 ? "reed" : "reedD", sides: 7, rot: [90, 0, 0], pos: [-7.2 + i * 0.85, 1.05 + (i % 3) * 0.12, 0] })),
  [...Array(10)].map((_, i) => cyl(0.06, 1.7, { mat: "woodD", sides: 4, pos: [-6.8 + i * 1.5, 0.5, (i % 2 ? 1 : -1) * 1.45], rot: [(i % 2 ? -1 : 1) * 15, 0, 0] })))
// Qaṣr Qudays: the old fort at al-Qādisiyya, from whose roof Saʿd directed the battle
model("qasr", B,
  box(11, 0.2, 11, { mat: "earthD", bevel: 0.04 }),
  sym("x", box(0.8, 4.2, 8.6, { mat: "brick", pos: [4.6, 0.2, 0], bevel: 0.05 })), box(8.6, 4.2, 0.8, { mat: "brick", pos: [0, 0.2, -4.6], bevel: 0.05 }),
  sym("x", box(3.4, 4.2, 0.8, { mat: "brick", pos: [2.9, 0.2, 4.6], bevel: 0.05 })), box(2.0, 1.2, 0.8, { mat: "brick", pos: [0, 3.2, 4.6] }),
  extrude(archPts(2.0, 3.0, 8), 0.2, { mat: "black", pos: [0, 0.2, 4.92] }),
  sym("x", sym("z", tf({ pos: [4.6, 0.2, 4.6] }, cyl(1.3, 5.4, { mat: "brickL", sides: 10 }), cyl(1.4, 0.3, { mat: "brick", sides: 10, pos: [0, 5.4, 0] }),
    [...Array(8)].map((_, k) => tf({ rot: [0, k * 45, 0] }, merlon([0, 5.7, 1.15], "brick")))))),
  sym("x", shurfa(8.6, "z", 4.6, 4.4, 0, "brickL")), shurfa(8.6, "x", -4.6, 4.4, 0, "brickL"),
  [-2.6, -0.9, 0.9, 2.6].map((x) => box(0.5, 0.8, 0.1, { mat: "black", pos: [x, 2.4, 4.96] })),
  tf({ pos: [0, 0.2, -1.5] }, box(5.0, 5.6, 4.0, { mat: "brickL", bevel: 0.05 }), parapet(5.0, 4.0, 5.6, "brick"), arish(2.4, 1.8, 1.6, [0.8, 5.6, 0.4])))
// iron caltrops (ḥasak), scattered before the Persian lines at Nahāwand
model("caltrop", [0, 120, 240].map((a) => cone(0.05, 0.28, { mat: "ironD", sides: 3, rot: [110, a, 0] })), cone(0.05, 0.3, { mat: "iron", sides: 3 }))
// a palisade of sharpened stakes along a trench
model("stakes", { ao: { dist: 0.3 } }, box(4.1, 0.35, 0.9, { mat: "earthD" }),
  [...Array(9)].map((_, i) => tf({ pos: [-1.8 + i * 0.45, 0.2, 0], rot: [(i % 2 ? 1 : -1) * 22, 0, (i % 3 - 1) * 5] }, cyl(0.07, 1.6, { mat: "woodD", sides: 5 }), cone(0.07, 0.3, { mat: "wood", sides: 5, pos: [0, 1.6, 0] }))))
// Ḥawrān basalt and trees of the north: Zagros and Golan oaks, the orchards of the Ghūṭa
model("rock_b", rock(0.9, { mat: "basalt", seed: 4, squash: 0.65 }), rock(0.45, { mat: "basaltD", seed: 7, pos: [0.7, 0, 0.3] }))
model("oak", { ao: true, smooth: 70 },
  tube([0, 0, 0, 0.1, 1.0, 0.05, 0.05, 1.8, 0.1], 0.17, { mat: "trunkD", sides: 7 }), tube([0.05, 1.2, 0.05, 0.6, 1.9, 0.2], 0.09, { mat: "trunkD", sides: 6 }),
  tube([0.05, 1.1, 0.05, -0.5, 1.9, -0.25], 0.08, { mat: "trunkD", sides: 6 }),
  [...Array(9)].map((_, k) => { const a = k * 2.3, r = k < 2 ? 0.1 : 0.75; return sphere(0.75 + (k % 3) * 0.15, { mat: ["oak", "oakD", "oakL"][k % 3], detail: 1, pos: [Math.cos(a) * r, 2.3 + (k % 3) * 0.3 + (k < 2 ? 0.5 : 0), Math.sin(a) * r], scale: [1, 0.8, 1], seed: k }) }))
model("orchard", { ao: true, smooth: 70 },
  tube([0, 0, 0, 0.05, 0.9, 0, 0.1, 1.3, 0.05], 0.12, { mat: "trunk", sides: 6 }),
  [...Array(7)].map((_, k) => { const a = k * 2.4, r = k ? 0.55 : 0; return sphere(0.6, { mat: ["leaf", "leafD", "leafL"][k % 3], detail: 1, pos: [Math.cos(a) * r, 1.7 + (k % 2) * 0.3, Math.sin(a) * r], scale: [1, 0.85, 1], seed: k }) }),
  [...Array(9)].map((_, k) => { const a = k * 0.7, r = 0.85 + (k % 2) * 0.1; return sphere(0.09, { mat: "apricot", pos: [Math.cos(a) * r, 1.6 + (k % 3) * 0.25, Math.sin(a) * r] }) }))
// al-Nuʿmān ibn Muqarrin, commander at Nahāwand
model("numan", { smooth: 40, ao: true }, ...horse("horse", "horseD", { len: 1.75 }),
  rider(1.58, -0.05, { weapon: "lance", head: "black", torso: "leather", robe: "clothD", cloak: "team", veil: true }), banner(-0.3, 0.6, 3.6, 0.3))

pack("rts", ["worker", "spearman", "swordsman", "archer", "roman", "persian", "ridda", "cavalry", "camel_rider", "cataphract", "elephant", "raya", "khalid", "abu_ubayda", "qaqa", "sad",
  "town_center", "house", "barracks", "stable", "range", "mosque", "farm", "tent", "roman_fort", "persian_palace", "ridda_fort",
  "palm_0", "palm_1", "palm_2", "tamarisk", "gold_mine", "rock_a", "dune_grass",
  "watchtower", "storehouse", "market", "forge", "wall_mud", "gate_mud", "tower_mud", "wall_stone", "gate_stone", "tower_stone",
  "bridge", "dam", "qasr", "caltrop", "stakes", "rock_b", "oak", "orchard", "numan"])

