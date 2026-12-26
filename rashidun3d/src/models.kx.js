// 3D models for "Banners of the Rightly Guided: Real-Time".
// The Prophet ﷺ and the other prophets are never modelled. Commanders carry their own banner (rāya).
pal({
  skin: "#c08a62", steel: { color: "#cfd6de", metal: 0.1, rough: 0.6 },
  cloth: "#efe6cf", clothD: "#c9b996", wrap: "#f4efe2", doorP: "#2f8796", veil: { color: "#f6efdf", rough: 0.75 }, veilS: { color: "#e4d8bf", rough: 0.8 }, goldD: { color: "#a8781e", metal: 0.5, rough: 0.4 }, black: "#262321",
  team: "#2f7a43", teamD: "#215a30",
  leather: "#7a5232", leatherD: "#523620", wood: "#9c6a4d", woodD: "#6e4535",
  iron: { color: "#a4acb8", metal: 0.1, rough: 0.7 }, ironD: { color: "#6c7480", metal: 0.1, rough: 0.7 },
  gold: { color: "#e2b440", metal: 0.5, rough: 0.35 }, crest: "#b0303a", purple: "#6a3a90", purpleD: "#4a2668",
  mud: "#f0d9ae", mudD: "#c99a62", mudL: "#fbedd0", palmwood: "#7a5a3a",
  stone: "#bdb4a2", stoneD: "#8e8676", tile: "#a84a36", tileD: "#7e3426",
  leaf: "#4f8a3c", leafD: "#36652a", leafL: "#77ab4e", palm: "#4f6b30", palmL: "#6f8a3e", dates: "#a8561e", athl: "#7d8a64", athlD: "#66734f", athlL: "#95a07a", trunk: "#8a6a44", trunkD: "#6a4e30",
  rock: "#a08a6a", rockD: "#7a684e", ore: { color: "#f0c040", metal: 0.6, rough: 0.3, emit: "#6a4a00", glow: 0.4 },
  soil: "#8a6a44", soilD: "#6e5232", wheat: "#d8c060", wheatD: "#b09a40",
  horse: "#8a5a38", horseD: "#6a4228", camel: "#c49a5e", camelD: "#9a7442", ele: "#8a8a8e", eleD: "#6a6a70", tusk: "#efe8d8",
  flag: "#1b1b1b", flagW: "#f4f0e6",
  skinD: "#9a6a46", grey: "#8a8580", red: "#a8282c", redD: "#7e1c20",
  horseG: "#a9a59c", horseGD: "#7c786f", horseB: "#3a2a20", horseBD: "#251a14", tent: "#e6dcc4", tentD: "#bfb294",
  clay: "#b0623c", clayD: "#8a4a2c", frond: "#a8955c", frondD: "#806e40", straw: "#d9c27a", rope: "#b8a27a", mat: "#b49a62", brick: "#c8a070",
  water: { color: "#3f7f9e", rough: 0.08, metal: 0.1 },
  basalt: "#55504a", basaltD: "#3c3834", fire: { color: "#ff9a3a", emit: "#ff7a1a", glow: 3 }, coal: "#2a2220", apricot: "#e8902a", oakL: "#6e8f46", oak: "#556f36", oakD: "#3f5428",
  reed: "#c8b070", reedD: "#9e8a50", earth: "#a08058", earthD: "#7e6242", rug: "#8e2a2a", rugB: "#2a4e7e", spice: "#c8702a", brickL: "#d8b88a",
})

// ---------- people ----------
// Little toy soldiers: big plain heads with no faces at all, a bell of a robe in the side's colour, a few broad facets
// and hardly any trim, so each kind reads by its outline from far above.
const F = { ao: { dist: 0.25, strength: 0.6 } }
// a plain head; the named Companions wear a veil that covers all of it, held by a gold band
function head(kind, { skin = "skin", veil = false } = {}) {
  if (veil) return [
    lathe([0.36, -0.36, 0.33, -0.22, 0.25, -0.08, 0.25, 0.14, 0.17, 0.29, 0, 0.34], { mat: "veil", sides: 10 }),
    lathe([0.262, 0.1, 0.262, 0.17], { mat: "gold", sides: 10 }),
    kind === "helmet" ? cone(0.17, 0.22, { mat: "iron", sides: 10, pos: [0, 0.26, 0] }) :
    kind === "redcap" ? cyl(0.17, 0.16, { mat: "red", sides: 10, top: 0.13, pos: [0, 0.25, 0] }) :
    kind === "black" ? lathe([0.27, 0.17, 0.27, 0.27, 0.12, 0.38, 0, 0.39], { mat: "black", sides: 10 }) : []]
  const h = [lathe([0.13, -0.22, 0.22, -0.12, 0.24, 0.04, 0.2, 0.2, 0, 0.26], { mat: skin, sides: 8, rot: [0, 22.5, 0] })]
  const cap = (mat, top = 0.34) => lathe([0.25, 0.05, 0.31, 0.1, 0.3, 0.2, 0.17, top - 0.02, 0, top], { mat, sides: 8, rot: [0, 22.5, 0] })
  const tail = (mat) => box(0.2, 0.36, 0.07, { mat, pos: [0, -0.24, -0.25], rot: [6, 0, 0] })
  if (kind === "wrap") h.push(cap("wrap"), tail("wrap"))
  if (kind === "black") h.push(cap("black"), tail("black"))
  if (kind === "ridda") h.push(cap("leather", 0.4), tail("leather"))
  if (kind === "worker") h.push(cap("straw", 0.28))
  if (kind === "helmet") h.push(lathe([0.27, 0.02, 0.27, 0.12, 0.18, 0.28, 0, 0.48], { mat: "iron", sides: 8, rot: [0, 22.5, 0] }), box(0.4, 0.3, 0.07, { mat: "ironD", pos: [0, -0.24, -0.22] }))
  if (kind === "roman") h.push(lathe([0.28, -0.02, 0.28, 0.14, 0.2, 0.28, 0, 0.33], { mat: "iron", sides: 8, rot: [0, 22.5, 0] }), box(0.09, 0.26, 0.56, { mat: "team", pos: [0, 0.22, -0.03] }))
  if (kind === "persian") h.push(lathe([0.28, -0.02, 0.27, 0.12, 0, 0.6], { mat: "gold", sides: 8, rot: [0, 22.5, 0] }), box(0.42, 0.32, 0.07, { mat: "ironD", pos: [0, -0.26, -0.22] }))
  if (kind === "bare") h.push(lathe([0.26, 0.0, 0.29, 0.12, 0.2, 0.25, 0, 0.3], { mat: "black", sides: 8, rot: [0, 22.5, 0] }), box(0.3, 0.3, 0.08, { mat: "black", pos: [0, -0.2, -0.22] }))
  // a long plain covering down over the shoulders
  if (kind === "cover") return [lathe([0.38, -0.4, 0.33, -0.2, 0.27, -0.02, 0.28, 0.12, 0.2, 0.28, 0, 0.33], { mat: "cloth", sides: 8, rot: [0, 22.5, 0] }), lathe([0.285, 0.08, 0.285, 0.15], { mat: "team", sides: 8, rot: [0, 22.5, 0] })]
  // an iron cap with a mail curtain, and the tall ridged helmet of the shah's guard
  if (kind === "guard") h.push(lathe([0.33, -0.26, 0.3, 0.02, 0.27, 0.14, 0.14, 0.34, 0, 0.62], { mat: "ironD", sides: 8, rot: [0, 22.5, 0] }), lathe([0.285, 0.06, 0.285, 0.14], { mat: "gold", sides: 8, rot: [0, 22.5, 0] }))
  if (kind === "kaffa") h.push(cap("team", 0.32), box(0.44, 0.42, 0.08, { mat: "team", pos: [0, -0.28, -0.22] }), lathe([0.31, 0.1, 0.31, 0.17], { mat: "black", sides: 8, rot: [0, 22.5, 0] }))
  if (kind === "pcap") h.push(lathe([0.27, 0.02, 0.28, 0.14, 0.2, 0.36, 0.1, 0.44, 0, 0.44], { mat: "team", sides: 8, rot: [0, 22.5, 0] }), lathe([0.285, 0.02, 0.285, 0.1], { mat: "gold", sides: 8, rot: [0, 22.5, 0] }))
  return h
}
function shieldR(x, y, z, kind = "round") {
  if (kind === "tall") return box(0.5, 0.95, 0.09, { mat: "team", pos: [x, y - 0.5, z], bevel: 0.04 })
  return [cyl(0.35, 0.08, { mat: "team", sides: 8, rot: [90, 0, 0], pos: [x, y, z] }), cyl(0.12, 0.05, { mat: "gold", sides: 8, rot: [90, 0, 0], pos: [x, y, z + 0.08] })]
}
// every weapon is a size too big, or it would vanish from the height the game is watched from
const spear = (x, y, z, len, tilt = 0) => tf({ pos: [x, y, z], rot: [tilt, 0, 0] }, cyl(0.035, len, { mat: "woodD", sides: 5 }), cone(0.09, 0.36, { mat: "steel", sides: 4, pos: [0, len, 0] }))
const sword = (x, y, z) => tf({ pos: [x, y, z], rot: [62, 0, 0] }, box(0.1, 0.85, 0.035, { mat: "steel" }), box(0.24, 0.06, 0.08, { mat: "gold" }))
const bow = (x, y, z) => tube([x, y + 0.6, z - 0.14, x, y + 0.3, z + 0.1, x, y - 0.3, z + 0.1, x, y - 0.6, z - 0.14], 0.035, { mat: "woodD", sides: 5 })
const hand = (x, y, z, skin) => box(0.13, 0.13, 0.13, { mat: skin, pos: [x, y - 0.065, z] })
function person({ hat = "wrap", robe = "team", skirt = robe, weapon = "spear", shield = null, skin = "skin", cloak = null, veil = false } = {}) {
  const arm = (s) => part(s < 0 ? "armL" : "armR", { pivot: [s * 0.27, 1.22, 0] },
    tube([s * 0.25, 1.22, 0, s * 0.4, 0.8, 0.08], 0.095, { mat: robe, sides: 6 }), hand(s * 0.41, 0.76, 0.09, skin),
    s < 0 && shield ? shieldR(-0.46, shield === "tall" ? 1.2 : 0.86, 0.24, shield) : [],
    s < 0 && weapon === "bow" ? bow(-0.42, 0.78, 0.16) : [],
    s > 0 && weapon === "spear" ? spear(0.42, 0.02, 0.12, 2.15) : [],
    s > 0 && weapon === "sword" ? sword(0.42, 0.76, 0.14) : [],
    s > 0 && weapon === "axe" ? tf({ pos: [0.42, 0.5, 0.12], rot: [18, 0, 0] }, cyl(0.04, 1.15, { mat: "woodD", sides: 5 }), box(0.07, 0.34, 0.4, { mat: "steel", pos: [0, 0.86, 0.18], bevel: 0.03 })) : [],
    s > 0 && weapon === "water" ? tf({ pos: [0.46, 0.34, 0.12] }, sphere(0.2, { mat: "leather", detail: 1, scale: [0.85, 1.25, 0.85], pos: [0, 0.22, 0] }), cyl(0.06, 0.14, { mat: "leatherD", sides: 6, pos: [0, 0.42, 0] })) : [],
    s > 0 && weapon === "tool" ? tf({ pos: [0.42, 0.4, 0.05], rot: [22, 0, 0] }, cyl(0.035, 1.05, { mat: "woodD", sides: 5 }), box(0.4, 0.11, 0.1, { mat: "steel", pos: [0, 0.98, 0] })) : [])
  const leg = (s) => part(s < 0 ? "legL" : "legR", { pivot: [s * 0.13, 0.5, 0] }, cyl(0.1, 0.5, { mat: "leatherD", sides: 6, top: 0.11, pos: [s * 0.13, 0, 0] }), box(0.18, 0.11, 0.28, { mat: "leatherD", pos: [s * 0.13, 0, 0.05] }))
  return [leg(-1), leg(1),
    lathe([0.36, 0.3, 0.31, 0.6, 0.27, 0.8], { mat: skirt, sides: 8, rot: [0, 22.5, 0] }),
    lathe([0.27, 0.78, 0.31, 1.0, 0.3, 1.2, 0.14, 1.34], { mat: robe, sides: 8, rot: [0, 22.5, 0] }),
    lathe([0.295, 0.74, 0.295, 0.85], { mat: "leatherD", sides: 8, rot: [0, 22.5, 0] }),
    cloak ? tf({ pos: [0, 0, -0.27], rot: [7, 0, 0] }, extrude([-0.36, 0.34, 0.36, 0.34, 0.24, 1.3, -0.24, 1.3], 0.07, { mat: cloak })) : [],
    part("head", { pivot: [0, 1.4, 0] }, tf({ pos: [0, 1.54, 0] }, head(hat, { skin, veil }))),
    arm(-1), arm(1)]
}
const quiver = cyl(0.1, 0.5, { mat: "leatherD", sides: 6, pos: [0.14, 0.85, -0.36], rot: [0, 0, -18] })
model("worker", F, ...person({ weapon: "tool", robe: "cloth", skirt: "clothD", hat: "worker" }), lathe([0.3, 0.75, 0.3, 0.86], { mat: "team", sides: 8, rot: [0, 22.5, 0] }))
model("spearman", F, ...person({ weapon: "spear", shield: "round", skirt: "cloth" }))
model("swordsman", F, ...person({ weapon: "sword", shield: "round", hat: "helmet", robe: "iron", skirt: "team", cloak: "team" }))
model("archer", F, ...person({ weapon: "bow", skirt: "team", hat: "wrap" }), quiver)
model("roman", F, ...person({ weapon: "spear", shield: "tall", hat: "roman", robe: "iron", skirt: "team" }))
model("persian", F, ...person({ weapon: "spear", shield: "round", hat: "persian", robe: "team", skirt: "purpleD" }))
model("ridda", F, ...person({ weapon: "sword", shield: "round", hat: "ridda", robe: "team", skirt: "clothD", skin: "skinD" }))

// picked men who stepped out between the lines to answer a challenge (mubārizūn)
model("mubariz", F, ...person({ weapon: "sword", shield: "round", hat: "helmet", robe: "iron", skirt: "black", cloak: "red" }), cone(0.1, 0.3, { mat: "red", sides: 5, pos: [0, 2.0, 0] }))
// a woman of the camp with water and bandages, covered from head to foot
model("tender", F, ...person({ weapon: "water", hat: "cover", robe: "cloth", skirt: "clothD" }), box(0.34, 0.26, 0.2, { mat: "leather", pos: [-0.36, 0.72, 0.06] }), lathe([0.4, 0.05, 0.36, 0.34], { mat: "clothD", sides: 8, rot: [0, 22.5, 0] }))
// the shah's guard who came over to the Muslims (Ḥamrāʾ al-Daylam)
model("hamra", F, ...person({ weapon: "axe", shield: "tall", hat: "guard", robe: "red", skirt: "ironD" }))
model("roman_archer", F, ...person({ weapon: "bow", hat: "bare", robe: "team", skirt: "cloth" }), quiver)
model("persian_archer", F, ...person({ weapon: "bow", hat: "pcap", robe: "purpleD", skirt: "team" }), quiver)

// ---------- mounts ----------
// four legs, each a hip part with a nested knee part, so gaits can be animated (legFL, legFR, legBL, legBR; kneeFL ...)
function quadLegs(spots, hip, knee, upper, lower) {
  return spots.map(([n, x, z]) => part("leg" + n, { pivot: [x, hip, z] }, upper(x, z),
    part("knee" + n, { pivot: [x, knee, z] }, lower(x, z))))
}
// a barrel on its side: rings of [radius, z] from tail to chest
const barrel = (rings, y, mat, sx = 1, sides = 8) => tf({ pos: [0, y, 0], rot: [90, 0, 0] }, lathe(rings.flat(), { mat, sides, rot: [0, 180 / sides, 0], scale: [sx, 1, 1] }))
function horse(c, cD, { h = 1.0, mane = "black", armour = false } = {}) {
  return [
    barrel([[0, -0.86], [0.3, -0.78], [0.4, -0.5], [0.36, 0], [0.4, 0.45], [0.28, 0.78], [0, 0.84]], h + 0.2, c, 0.88),
    tube([0, h + 0.3, 0.55, 0, h + 0.75, 0.9, 0, h + 0.98, 0.98], 0.2, { mat: c, sides: 6 }),
    tf({ pos: [0, h + 1.0, 0.9], rot: [112, 0, 0] }, cyl(0.2, 0.62, { mat: armour ? "iron" : c, sides: 6, top: 0.13 })),
    sym("x", cone(0.07, 0.2, { mat: c, sides: 4, pos: [0.1, h + 1.12, 0.9] })),
    tf({ pos: [0, h + 0.4, 0.5], rot: [36, 0, 0] }, box(0.1, 0.85, 0.16, { mat: mane, pos: [0, 0, -0.08] })),
    tf({ pos: [0, h + 0.42, -0.78], rot: [200, 0, 0] }, cone(0.13, 0.95, { mat: mane, sides: 5 })),
    quadLegs([["FL", -0.2, 0.52], ["FR", 0.2, 0.52], ["BL", -0.2, -0.55], ["BR", 0.2, -0.55]], h + 0.1, h * 0.45,
      (x, z) => cyl(0.1, h * 0.62, { mat: cD, sides: 6, top: 0.14, pos: [x, h * 0.45, z] }),
      (x, z) => cyl(0.1, h * 0.48, { mat: cD, sides: 6, top: 0.09, pos: [x, 0, z] })),
    // one broad saddle cloth in the side's colour
    barrel([[0.43, -0.42], [0.43, 0.32]], h + 0.2, "team", 0.9),
    armour ? barrel([[0.46, 0.34], [0.46, 0.62], [0.33, 0.84]], h + 0.2, "iron", 0.9) : [],
    box(0.4, 0.14, 0.5, { mat: "leatherD", pos: [0, h + 0.52, -0.05], bevel: 0.05 }),
  ]
}
function camel() {
  const h = 1.3
  return [
    barrel([[0, -0.86], [0.3, -0.76], [0.44, -0.4], [0.46, 0.1], [0.38, 0.6], [0, 0.82]], h + 0.12, "camel", 0.85),
    cyl(0.42, 0.62, { mat: "camel", sides: 7, top: 0.14, pos: [0, h + 0.36, -0.4] }),
    tube([0, h + 0.1, 0.55, 0, h + 0.1, 0.98, 0, h + 0.6, 1.22, 0, h + 1.0, 1.24], 0.15, { mat: "camel", sides: 6 }),
    tf({ pos: [0, h + 1.02, 1.16], rot: [100, 0, 0] }, cyl(0.17, 0.56, { mat: "camel", sides: 6, top: 0.12 })),
    sym("x", cone(0.05, 0.14, { mat: "camelD", sides: 4, pos: [0.1, h + 1.14, 1.16] })),
    tf({ pos: [0, h + 0.3, -0.78], rot: [195, 0, 0] }, cone(0.07, 0.6, { mat: "camelD", sides: 5 })),
    quadLegs([["FL", -0.22, 0.45], ["FR", 0.22, 0.45], ["BL", -0.22, -0.5], ["BR", 0.22, -0.5]], h + 0.05, 0.64,
      (x, z) => cyl(0.1, 0.72, { mat: "camelD", sides: 6, top: 0.13, pos: [x, 0.62, z] }),
      (x, z) => cyl(0.11, 0.66, { mat: "camelD", sides: 6, top: 0.09, pos: [x, 0, z] })),
    barrel([[0.49, -0.2], [0.49, 0.42]], h + 0.12, "team", 0.87),
    box(0.5, 0.42, 0.5, { mat: "leatherD", pos: [0, h + 0.5, 0.05], bevel: 0.06 }),
  ]
}
// a rider sitting at height y, legs astride
function rider(y, z, { weapon = "lance", hat = "wrap", robe = "team", legs = "cloth", skin = "skin", shield = null, cloak = null, veil = false } = {}) {
  return tf({ pos: [0, y, z] },
    lathe([0.32, -0.06, 0.28, 0.12, 0.31, 0.34, 0.29, 0.52, 0.14, 0.66], { mat: robe, sides: 8, rot: [0, 22.5, 0] }),
    lathe([0.305, 0.06, 0.305, 0.16], { mat: "leatherD", sides: 8, rot: [0, 22.5, 0] }),
    cloak ? tf({ pos: [0, 0, -0.27], rot: [10, 0, 0] }, extrude([-0.38, -0.32, 0.38, -0.32, 0.24, 0.62, -0.24, 0.62], 0.07, { mat: cloak })) : [],
    sym("x", tube([0.2, 0.02, 0.04, 0.42, -0.2, 0.2, 0.44, -0.58, 0.12], 0.11, { mat: legs, sides: 6 }), box(0.16, 0.11, 0.28, { mat: "leatherD", pos: [0.44, -0.7, 0.17] })),
    part("head", { pivot: [0, 0.72, 0] }, tf({ pos: [0, 0.86, 0] }, head(hat, { skin, veil }))),
    weapon === "bow" ? bow(-0.44, 0.24, 0.34) : [],
    tube([-0.25, 0.54, 0, -0.38, 0.2, 0.2], 0.095, { mat: robe, sides: 6 }), hand(-0.38, 0.18, 0.24, skin),
    shield ? shieldR(-0.5, 0.24, 0.24, shield) : [],
    part("armR", { pivot: [0.27, 0.54, 0] }, tube([0.25, 0.54, 0, 0.42, 0.12, 0.1], 0.095, { mat: robe, sides: 6 }), hand(0.43, 0.1, 0.11, skin),
      weapon === "lance" ? spear(0.44, -0.75, -0.08, 2.5, 14) : weapon === "sword" ? sword(0.44, 0.1, 0.14) : []))
}
model("cavalry", F, ...horse("horse", "horseD"), rider(1.62, -0.05, { weapon: "lance", shield: "round" }))
model("camel_rider", F, ...camel(), rider(2.25, 0.05, { weapon: "sword", hat: "black", legs: "clothD" }))
model("cataphract", F, ...horse("horseB", "horseBD", { armour: true }), rider(1.62, -0.05, { weapon: "lance", hat: "helmet", robe: "iron", legs: "ironD", cloak: "team" }))
model("ridda_rider", F, ...horse("horse", "horseD"), rider(1.62, -0.05, { weapon: "lance", hat: "ridda", robe: "team", legs: "clothD", skin: "skinD" }))
model("ghassanid", F, ...horse("horseG", "horseGD", { mane: "horseGD" }), rider(1.62, -0.05, { weapon: "lance", hat: "kaffa", robe: "iron", legs: "cloth", shield: "round", skin: "skinD" }))
model("asawira", F, ...horse("horseB", "horseBD"), rider(1.62, -0.05, { weapon: "bow", hat: "persian", robe: "team", legs: "ironD" }), cyl(0.11, 0.6, { mat: "gold", sides: 6, pos: [0.42, 1.2, -0.35], rot: [-16, 0, 0] }))
// a traction mangonel: a beam on a frame, pulled down by its crew. The beam is "armR", so it swings when it strikes
model("manjaniq", { ao: { dist: 0.4, strength: 0.6 } },
  sym("x", box(0.22, 0.24, 3.0, { mat: "woodD", pos: [0.8, 0.12, 0], bevel: 0.04 }), tf({ pos: [0.8, 0.3, 0.75], rot: [-22, 0, 0] }, box(0.17, 2.3, 0.17, { mat: "wood" })), tf({ pos: [0.8, 0.3, -0.75], rot: [22, 0, 0] }, box(0.17, 2.3, 0.17, { mat: "wood" })),
    [-1.1, 1.1].map((z) => cyl(0.34, 0.16, { mat: "woodD", sides: 8, rot: [0, 0, 90], pos: [1.1, 0.34, z] }))),
  [-1.3, 1.3].map((z) => box(1.7, 0.2, 0.2, { mat: "woodD", pos: [0, 0.14, z] })), cyl(0.1, 1.9, { mat: "iron", sides: 6, rot: [0, 0, 90], pos: [0.95, 2.35, 0] }),
  part("armR", { pivot: [0, 2.35, 0] }, tf({ pos: [0, 2.35, 0], rot: [-58, 0, 0] }, cyl(0.12, 3.4, { mat: "wood", sides: 6, top: 0.07, pos: [0, 0, 0] }), tf({ rot: [180, 0, 0] }, cyl(0.12, 1.2, { mat: "wood", sides: 6, top: 0.16 })), box(0.16, 0.16, 0.16, { mat: "iron", pos: [0, 3.3, 0] }), sphere(0.28, { mat: "stoneD", detail: 1, pos: [0, 3.5, 0.2] }))),
  tf({ pos: [-0.35, 0, 1.75], rot: [0, 180, 0], scale: [0.9, 0.9, 0.9] }, box(0.5, 0.6, 0.35, { mat: "clothD", pos: [0, 0.1, 0] }), lathe([0.3, 0.5, 0.31, 1.1, 0.14, 1.3], { mat: "team", sides: 8 }), tf({ pos: [0, 1.5, 0] }, head("wrap"))),
  tf({ pos: [0.45, 0, 1.75], rot: [0, 180, 0], scale: [0.9, 0.9, 0.9] }, box(0.5, 0.6, 0.35, { mat: "clothD", pos: [0, 0.1, 0] }), lathe([0.3, 0.5, 0.31, 1.1, 0.14, 1.3], { mat: "team", sides: 8 }), tf({ pos: [0, 1.5, 0] }, head("wrap"))),
  box(0.7, 0.5, 0.05, { mat: "team", pos: [0, 0.35, 1.42] }))
model("elephant", F,
  barrel([[0, -1.3], [0.55, -1.15], [0.85, -0.6], [0.9, 0.1], [0.75, 0.9], [0, 1.2]], 1.75, "ele", 0.95, 10),
  quadLegs([["FL", -0.44, 0.7], ["FR", 0.44, 0.7], ["BL", -0.44, -0.72], ["BR", 0.44, -0.72]], 1.45, 0.7,
    (x, z) => cyl(0.27, 0.8, { mat: "eleD", sides: 7, top: 0.3, pos: [x, 0.68, z] }),
    (x, z) => cyl(0.3, 0.72, { mat: "eleD", sides: 7, top: 0.26, pos: [x, 0, z] })),
  barrel([[0, 0.85], [0.5, 0.95], [0.6, 1.35], [0.42, 1.75], [0, 1.85]], 2.15, "ele", 1),
  sym("x", tf({ pos: [0.5, 1.6, 1.15], rot: [0, 30, 0] }, extrude([0, 0, 0.55, 0.15, 0.62, 0.75, 0.3, 1.05, 0, 0.95], 0.09, { mat: "eleD" })),
    cone(0.1, 0.9, { mat: "tusk", sides: 5, pos: [0.28, 1.8, 1.6], rot: [112, 0, 0] })),
  tube([0, 2.1, 1.65, 0, 1.55, 2.05, 0, 0.9, 2.1, 0, 0.5, 1.95], 0.17, { mat: "eleD", sides: 6 }),
  barrel([[0.94, -0.75], [0.96, 0.55]], 1.75, "team", 0.95, 10),
  box(1.3, 0.85, 1.2, { mat: "woodD", pos: [0, 2.6, -0.1], bevel: 0.06 }), box(1.42, 0.14, 1.32, { mat: "gold", pos: [0, 3.4, -0.1] }),
  sym("x", sym("z", box(0.09, 0.8, 0.09, { mat: "woodD", pos: [0.58, 3.4, 0.4] }))), prism(1.6, 0.55, 1.5, { mat: "team", pos: [0, 4.15, -0.1] }),
  tf({ pos: [0, 2.55, 1.05] }, lathe([0.3, 0, 0.3, 0.4, 0.14, 0.55], { mat: "team", sides: 8 }), part("head", { pivot: [0, 0.6, 0] }, tf({ pos: [0, 0.75, 0] }, head("persian")))))

// ---------- a planted banner (menu scenery) ----------
model("raya", { smooth: 30, ao: true },
  cyl(0.5, 0.15, { mat: "stoneD", sides: 8 }),
  cyl(0.05, 4.2, { mat: "woodD", sides: 6, pos: [0, 0.15, 0] }), sphere(0.1, { mat: "gold", pos: [0, 4.4, 0] }),
  part("flag", { pivot: [0, 3.9, 0] }, box(1.6, 1.1, 0.04, { mat: "flag", pos: [0.82, 2.8, 0] }), box(1.2, 0.08, 0.05, { mat: "flagW", pos: [0.82, 3.4, 0] }), box(0.8, 0.08, 0.05, { mat: "flagW", pos: [0.82, 3.2, 0] })))

// ---------- the commanders: veiled, never with a face, each carrying his own plain black rāya ----------
function banner(x, y0, h, z = 0.15) {
  return [cyl(0.045, h, { mat: "woodD", sides: 5, pos: [x, y0, z] }), cone(0.09, 0.26, { mat: "gold", sides: 4, pos: [x, y0 + h, z] }),
    part("flag", { pivot: [x, y0 + h - 0.1, z] }, box(1.2, 0.82, 0.05, { mat: "flag", pos: [x + 0.62, y0 + h - 0.92, z] }), box(0.07, 0.82, 0.07, { mat: "gold", pos: [x + 0.05, y0 + h - 0.92, z] }))]
}
model("khalid", F, ...horse("horseB", "horseBD"), rider(1.62, -0.05, { weapon: "sword", hat: "redcap", robe: "team", legs: "cloth", cloak: "redD", veil: true }), banner(-0.38, 0.9, 3.4, -0.3))
model("abu_ubayda", F, ...horse("horseG", "horseGD", { mane: "horseGD" }), rider(1.62, -0.05, { weapon: "sword", hat: "plain", robe: "cloth", legs: "cloth", cloak: "team", veil: true }), banner(-0.38, 0.9, 3.4, -0.3))
model("qaqa", F, ...horse("horse", "horseD"), rider(1.62, -0.05, { weapon: "lance", hat: "helmet", robe: "team", legs: "ironD", cloak: "black", veil: true }), banner(-0.38, 0.9, 3.4, -0.3))
// Saʿd ibn Abī Waqqāṣ: on foot, the famous archer of the Companions
model("sad", F, ...person({ weapon: "bow", hat: "black", robe: "cloth", skirt: "clothD", cloak: "team", veil: true }), banner(-0.05, 0.6, 3.0, -0.36))
// al-Nuʿmān ibn Muqarrin, commander at Nahāwand
model("numan", F, ...horse("horse", "horseD"), rider(1.62, -0.05, { weapon: "lance", hat: "black", robe: "cloth", legs: "clothD", cloak: "team", veil: true }), banner(-0.38, 0.9, 3.4, -0.3))

// ʿAmr ibn al-ʿĀṣ, who led the march into Egypt; Hāshim ibn ʿUtba, who commanded at Jalūlāʾ; al-Zubayr ibn al-ʿAwwām, first up the ladder at Babylon
model("amr", F, ...horse("horseB", "horseBD"), rider(1.62, -0.05, { weapon: "sword", hat: "black", robe: "cloth", legs: "cloth", cloak: "black", veil: true }), banner(-0.38, 0.9, 3.4, -0.3))
model("hashim", F, ...horse("horseG", "horseGD", { mane: "horseGD" }), rider(1.62, -0.05, { weapon: "lance", hat: "helmet", robe: "cloth", legs: "clothD", cloak: "team", veil: true }), banner(-0.38, 0.9, 3.4, -0.3))
model("zubayr", F, ...horse("horse", "horseD"), rider(1.62, -0.05, { weapon: "sword", hat: "helmet", robe: "team", legs: "cloth", cloak: "goldD", veil: true }), banner(-0.38, 0.9, 3.4, -0.3))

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
// ---------- regional trees ----------
// acacia (samur, ṭalḥ) of the high desert: a flat-topped umbrella
model("acacia", { ao: true, smooth: 60 },
  tube([0, 0, 0, 0.08, 1.0, 0, -0.1, 1.6, 0.05], 0.15, { mat: "trunkD", sides: 6 }), tube([0, 1.0, 0, 0.6, 1.7, 0.2, 1.0, 2.2, 0.3], 0.08, { mat: "trunkD", sides: 5 }), tube([0, 1.2, 0, -0.6, 1.8, -0.3, -0.9, 2.3, -0.4], 0.08, { mat: "trunkD", sides: 5 }),
  [[0, 2.5, 0, 1.15], [1.0, 2.35, 0.3, 0.8], [-0.95, 2.45, -0.4, 0.85], [0.1, 2.3, -0.95, 0.75], [-0.2, 2.35, 0.95, 0.75]].map(([x, y, z, r], k) => sphere(r, { mat: ["oak", "oakL", "athl"][k % 3], detail: 1, pos: [x, y, z], scale: [1, 0.3, 1], seed: k })))
// olive: a thick twisted trunk under silver-green
model("olive", { ao: true, smooth: 70 },
  tube([0, 0, 0, 0.12, 0.5, 0.05, -0.05, 1.0, 0], 0.24, { mat: "trunkD", sides: 6 }), tube([0, 0.8, 0, 0.4, 1.3, 0.1], 0.12, { mat: "trunkD", sides: 5 }), tube([0, 0.8, 0, -0.4, 1.35, -0.1], 0.12, { mat: "trunkD", sides: 5 }),
  [...Array(8)].map((_, k) => { const a = k * 2.4, r = k ? 0.62 : 0; return sphere(0.58, { mat: ["athlL", "athl", "oakL"][k % 3], detail: 1, pos: [Math.cos(a) * r, 1.65 + (k % 3) * 0.2, Math.sin(a) * r], scale: [1, 0.8, 1], seed: k }) }))
// a stand of tall marsh reeds
model("reeds", { ao: true },
  [...Array(22)].map((_, k) => { const a = k * 2.4, r = 0.13 * Math.sqrt(k) * 1.5, h = 1.7 + (k * 7 % 5) * 0.24, t = (k * 5 % 7 - 3) * 2.4; return tf({ pos: [Math.cos(a) * r, 0, Math.sin(a) * r], rot: [t, 0, t * 0.7] }, cone(0.075, h, { mat: ["oakL", "leafL", "reed"][k % 3], sides: 4 }), k % 2 ? sphere(0.09, { mat: "reedD", pos: [0, h * 0.94, 0], scale: [1, 2.4, 1] }) : []) }))
// sycamore fig (jummayz) of the Nile: broad and dark, with fruit on the trunk
model("sycamore", { ao: true, smooth: 70 },
  tube([0, 0, 0, 0.05, 0.8, 0, 0, 1.3, 0], 0.3, { mat: "trunk", sides: 7 }), tube([0, 1.0, 0, 0.8, 1.7, 0.2], 0.15, { mat: "trunk", sides: 5 }), tube([0, 1.0, 0, -0.7, 1.8, -0.3], 0.15, { mat: "trunk", sides: 5 }),
  [...Array(9)].map((_, k) => { const a = k * 2.4, r = k < 1 ? 0 : 1.0; return sphere(0.85, { mat: ["leafD", "leaf", "leafD"][k % 3], detail: 1, pos: [Math.cos(a) * r, 2.2 + (k % 3) * 0.25, Math.sin(a) * r], scale: [1, 0.72, 1], seed: k }) }),
  [...Array(7)].map((_, k) => sphere(0.09, { mat: "apricot", pos: [Math.cos(k * 0.9) * 0.3, 0.7 + k * 0.1, Math.sin(k * 0.9) * 0.3] })))

// ---------- houses of each region ----------
// Syria and Palestine: cut stone, a roof terrace and a small dome
model("house_stone", B,
  box(4.3, 0.12, 4.3, { mat: "stoneD", bevel: 0.03 }), box(3.6, 2.4, 3.2, { mat: "stone", pos: [0, 0.1, -0.2], bevel: 0.08 }), box(3.8, 0.24, 3.4, { mat: "stoneD", pos: [0, 2.5, -0.2], bevel: 0.05 }),
  tf({ pos: [-0.75, 2.7, -0.7] }, box(1.7, 0.8, 1.7, { mat: "flagW", bevel: 0.06 }), sphere(0.78, { mat: "flagW", detail: 2, pos: [0, 0.8, 0], scale: [1, 0.8, 1] })),
  extrude(archPts(0.95, 1.7), 0.12, { mat: "woodD", pos: [-0.7, 0.1, 1.42] }), extrude(archPts(1.25, 1.95), 0.08, { mat: "stoneD", pos: [-0.7, 0.1, 1.38] }), extrude(archPts(0.5, 0.8), 0.1, { mat: "black", pos: [0.95, 1.0, 1.4] }),
  [0, 1, 2, 3, 4].map((k) => box(0.55, 0.45 * (k + 1), 0.5, { mat: "stoneD", pos: [2.0, 0.1, 1.1 - k * 0.5] })), jar(1.0, 1.9, 0.8), box(0.7, 0.5, 0.06, { mat: "team", pos: [0.95, 1.9, 1.42] }))
// the marshes of Iraq: a hall of bundled reeds
model("house_reed", B,
  box(4.3, 0.14, 4.3, { mat: "earth", bevel: 0.05 }),
  tf({ pos: [0, 0.1, -2.0] }, extrude([-1.75, 0, 1.75, 0, 1.7, 1.1, 1.3, 2.0, 0.65, 2.55, 0, 2.7, -0.65, 2.55, -1.3, 2.0, -1.7, 1.1], 4.0, { mat: "reed", pos: [0, 0, 2.0] })),
  [-1.9, -0.95, 0, 0.95, 1.95].map((z) => tube([-1.82, 0.1, z, -1.76, 1.2, z, -1.34, 2.12, z, -0.68, 2.7, z, 0, 2.86, z, 0.68, 2.7, z, 1.34, 2.12, z, 1.76, 1.2, z, 1.82, 0.1, z], 0.14, { mat: "reedD", sides: 6 })),
  sym("x", cone(0.24, 3.3, { mat: "reedD", sides: 6, pos: [1.35, 0.1, 2.05] })), extrude(archPts(1.0, 1.7), 0.1, { mat: "black", pos: [0, 0.1, 2.02] }), box(1.4, 0.4, 0.06, { mat: "team", pos: [0, 1.95, 2.1] }))
// the Nile: whitewashed mud brick beside a tall dovecote
model("house_nile", B,
  box(4.3, 0.1, 4.3, { mat: "soil", bevel: 0.03 }), box(3.0, 2.3, 3.0, { mat: "mudL", pos: [-0.45, 0.08, -0.3], bevel: 0.1 }), box(3.1, 0.2, 3.1, { mat: "clay", pos: [-0.45, 2.36, -0.3] }), box(1.5, 1.1, 1.5, { mat: "mudL", pos: [-1.0, 2.5, -0.9], bevel: 0.08 }),
  tf({ pos: [1.45, 0.05, -1.2] }, cone(0.85, 4.6, { mat: "clay", sides: 8 }), cyl(0.82, 2.9, { mat: "mud", sides: 8, top: 0.5 }), [1.5, 2.1, 2.7].map((y, i) => cyl(0.7 - i * 0.09, 0.1, { mat: "clay", sides: 8, pos: [0, y, 0] }))),
  extrude(archPts(0.85, 1.6), 0.1, { mat: "doorP", pos: [-0.9, 0.08, 1.22] }), box(0.45, 0.45, 0.08, { mat: "black", pos: [0.4, 1.2, 1.22] }), arish(1.6, 1.0, 1.5, [0.95, 0.1, 1.35]), jar(1.5, 0.9, 0.8), box(0.7, 0.4, 0.06, { mat: "team", pos: [0.4, 1.8, 1.23] }))

// ---------- more strongholds ----------
// Ṭulayḥa's camp at the well of Buzākha: a great black tent of goat hair, with smaller ones round it
model("hair_camp", B,
  box(9.4, 0.12, 9.4, { mat: "soil", bevel: 0.04 }),
  tf({ pos: [0, 0.1, -1.2] }, extrude([-4.2, 0, 4.2, 0, 3.2, 1.9, 2.0, 2.1, 1.1, 3.1, 0, 2.6, -1.1, 3.1, -2.0, 2.1, -3.2, 1.9], 4.4, { mat: "coal", pos: [0, 0, 0] }), [-1.1, 1.1].map((x) => cyl(0.07, 3.6, { mat: "woodD", sides: 5, pos: [x, 0, 2.25] })),
    [-3, -1, 1, 3].map((x) => box(0.5, 1.7, 0.05, { mat: "team", pos: [x, 0, 2.24] })), sym("x", sym("z", tube([3.2, 1.9, 2.0, 5.0, 0, 3.2], 0.03, { mat: "rope", sides: 3 })))),
  [[-3.1, 3.1, 25], [3.1, 3.2, -25]].map(([x, z, a]) => tf({ pos: [x, 0.1, z], rot: [0, a, 0] }, prism(2.6, 1.5, 2.2, { mat: "coal" }), box(0.8, 0.9, 0.05, { mat: "team", pos: [0, 0, 1.12] }))),
  tf({ pos: [0, 0.1, 3.4] }, cyl(0.75, 0.55, { mat: "stone", sides: 10 }), cyl(0.55, 0.57, { mat: "water", sides: 10 }), sym("x", box(0.12, 1.6, 0.12, { mat: "woodD", pos: [0.72, 0, 0] })), box(1.7, 0.12, 0.12, { mat: "woodD", pos: [0, 1.55, 0] })),
  pennant([4.0, 0.1, -3.6], 4.2, 1.5))
// a field camp of an imperial army: a pavilion inside a bank and palisade
model("war_camp", B,
  box(9.8, 0.14, 9.8, { mat: "soilD", bevel: 0.04 }), sym("x", box(0.7, 0.6, 9.4, { mat: "earthD", pos: [4.4, 0.1, 0], bevel: 0.1 })), box(9.0, 0.6, 0.7, { mat: "earthD", pos: [0, 0.1, -4.4], bevel: 0.1 }), sym("x", box(3.2, 0.6, 0.7, { mat: "earthD", pos: [3.0, 0.1, 4.4], bevel: 0.1 })),
  sym("x", [...Array(11)].map((_, i) => cone(0.17, 1.7, { mat: "wood", sides: 5, pos: [4.4, 0.4, -4.2 + i * 0.84] }))), [...Array(10)].map((_, i) => cone(0.17, 1.7, { mat: "wood", sides: 5, pos: [-3.8 + i * 0.84, 0.4, -4.4] })), sym("x", [...Array(4)].map((_, i) => cone(0.17, 1.7, { mat: "wood", sides: 5, pos: [1.7 + i * 0.84, 0.4, 4.4] }))),
  tf({ pos: [0, 0.1, -0.9] }, cyl(2.6, 2.1, { mat: "tent", sides: 10, top: 2.4 }), cyl(2.75, 0.45, { mat: "team", sides: 10, pos: [0, 1.9, 0], top: 2.65 }), cone(2.7, 2.1, { mat: "team", sides: 10, pos: [0, 2.35, 0] }), cyl(2.45, 0.08, { mat: "gold", sides: 10, pos: [0, 2.34, 0], top: 2.45 }), sphere(0.2, { mat: "gold", pos: [0, 4.55, 0] }), box(1.2, 1.8, 0.2, { mat: "black", pos: [0, 0, 2.42] })),
  sym("x", tf({ pos: [3.0, 0.1, 2.3] }, prism(1.9, 1.5, 2.0, { mat: "tent" }), box(1.95, 0.14, 0.06, { mat: "team", pos: [0, 0.7, 0.98] }))), pennant([-1.3, 0.1, 4.4], 3.6, 1.2), pennant([1.3, 0.1, 4.4], 3.6, 1.2))
// the fortress of Babylon in Egypt: two great round towers of banded stone and brick on either side of the gate
model("babylon", B,
  box(10.2, 0.2, 9.8, { mat: "stoneD", bevel: 0.04 }),
  sym("x", tf({ pos: [3.1, 0.15, 2.4] }, [...Array(6)].map((_, i) => cyl(2.0, 0.85, { mat: i % 2 ? "clay" : "stone", sides: 14, pos: [0, i * 0.85, 0] })), cyl(2.12, 0.35, { mat: "stoneD", sides: 14, pos: [0, 5.1, 0] }), [...Array(8)].map((_, k) => tf({ rot: [0, k * 45, 0] }, box(0.6, 0.5, 0.3, { mat: "stone", pos: [0, 5.45, 1.85] }))), [0, 60, -60].map((a) => tf({ rot: [0, a, 0] }, box(0.3, 0.8, 0.12, { mat: "black", pos: [0, 3.4, 1.98] }))))),
  [...Array(5)].map((_, i) => box(8.4, 0.85, 5.4, { mat: i % 2 ? "clay" : "stone", pos: [0, 0.15 + i * 0.85, -1.7], bevel: 0.03 })), crenel(8.4, 5.4, 4.4, "stoneD").map((c) => tf({ pos: [0, 0, -1.7] }, c)),
  extrude(archPts(1.7, 2.9), 0.2, { mat: "black", pos: [0, 0.15, 1.0] }), extrude(archPts(2.2, 3.3), 0.1, { mat: "flagW", pos: [0, 0.15, 0.98] }),
  tf({ pos: [0, 4.3, -2.2] }, box(3.6, 1.6, 2.6, { mat: "stone", bevel: 0.05 }), prism(4.0, 1.2, 3.0, { mat: "tile", pos: [0, 1.6, 0] })), box(1.0, 1.3, 0.06, { mat: "team", pos: [0, 3.0, 1.12] }), pennant([3.1, 5.4, 2.4], 2.4, 1.2))
// the pyramids, already ancient, on the far western bank of the Nile
model("pyramid", cyl(1, 1.0, { mat: "mud", sides: 4, top: 0.02, rot: [0, 45, 0] }))
pack("rts", ["worker", "spearman", "swordsman", "archer", "roman", "persian", "ridda", "cavalry", "camel_rider", "cataphract", "elephant", "raya", "khalid", "abu_ubayda", "qaqa", "sad",
  "town_center", "house", "barracks", "stable", "range", "mosque", "farm", "tent", "roman_fort", "persian_palace", "ridda_fort",
  "palm_0", "palm_1", "palm_2", "tamarisk", "gold_mine", "rock_a", "dune_grass",
  "watchtower", "storehouse", "market", "forge", "wall_mud", "gate_mud", "tower_mud", "wall_stone", "gate_stone", "tower_stone",
  "bridge", "dam", "qasr", "caltrop", "stakes", "rock_b", "oak", "orchard", "numan", "mubariz", "tender", "hamra", "roman_archer", "persian_archer", "ridda_rider", "ghassanid", "asawira", "manjaniq", "amr", "hashim", "zubayr", "acacia", "olive", "reeds", "sycamore", "house_stone", "house_reed", "house_nile", "hair_camp", "war_camp", "babylon", "pyramid"])

