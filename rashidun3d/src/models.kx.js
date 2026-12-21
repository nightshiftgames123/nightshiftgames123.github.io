// 3D models for "Banners of the Rightly Guided: Real-Time".
// The Prophet ﷺ and the other prophets are never modelled. Commanders carry their own banner (rāya).
pal({
  skin: "#b07a52", skinL: "#d6a57a", eye: "#1e1612",
  cloth: "#efe6cf", clothD: "#c9b996", wrap: "#f4efe2", black: "#262321",
  team: "#2f7a43", teamD: "#215a30",
  leather: "#7a5232", leatherD: "#523620", wood: "#9c6a4d", woodD: "#6e4535",
  iron: { color: "#8c929c", metal: 0.6, rough: 0.45 }, ironD: { color: "#5e646e", metal: 0.6, rough: 0.5 },
  gold: { color: "#e2b440", metal: 0.5, rough: 0.35 }, crest: "#b0303a", purple: "#6a3a90", purpleD: "#4a2668",
  mud: "#cfa86e", mudD: "#a8824e", mudL: "#e2c590", palmwood: "#7a5a3a",
  stone: "#bdb4a2", stoneD: "#8e8676", tile: "#a84a36", tileD: "#7e3426",
  leaf: "#4f8a3c", leafD: "#36652a", leafL: "#77ab4e", palm: "#4f6b30", palmL: "#6f8a3e", dates: "#a8561e", athl: "#7d8a64", athlD: "#66734f", athlL: "#95a07a", trunk: "#8a6a44", trunkD: "#6a4e30",
  rock: "#a08a6a", rockD: "#7a684e", ore: { color: "#f0c040", metal: 0.6, rough: 0.3, emit: "#6a4a00", glow: 0.4 },
  soil: "#8a6a44", soilD: "#6e5232", wheat: "#d8c060", wheatD: "#b09a40",
  horse: "#6e4a30", horseD: "#4a3020", camel: "#c49a5e", camelD: "#9a7442", ele: "#8a8a8e", eleD: "#6a6a70", tusk: "#efe8d8",
  flag: "#1b1b1b", flagW: "#f4f0e6",
  skinD: "#8e5e3a", brow: "#1a1210", eyeW: "#f2ede4", lip: "#7a4232", grey: "#8a8580", red: "#a8282c", redD: "#7e1c20",
  horseG: "#a9a59c", horseGD: "#7c786f", horseB: "#3a2a20", horseBD: "#251a14", tent: "#e6dcc4", tentD: "#bfb294",
})

// ---------- people ----------
// A face that reads up close: eye whites, pupils, brows, nose, ears, mouth and beard.
function face({ skin = "skin", beard = "black", beardLen = 0.12, r = 0.15 } = {}) {
  return [
    sphere(r, { mat: skin, detail: 2, scale: [0.92, 1.06, 1] }),
    sym("x", box(0.045, 0.03, 0.02, { mat: "eyeW", pos: [0.055, 0.025, r * 0.92] }), box(0.022, 0.028, 0.02, { mat: "eye", pos: [0.055, 0.025, r * 0.97] }),
      box(0.06, 0.018, 0.03, { mat: "brow", pos: [0.057, 0.065, r * 0.93], rot: [0, 0, -8] }), sphere(0.032, { mat: skin, pos: [r * 0.96, 0.0, 0], scale: [0.6, 1, 1] })),
    cone(0.03, 0.07, { mat: skin, sides: 4, pos: [0, -0.03, r * 0.98], rot: [80, 0, 0] }),       // nose
    box(0.06, 0.013, 0.02, { mat: "lip", pos: [0, -0.075, r * 0.93] }),
    beard ? [sphere(0.13, { mat: beard, detail: 1, pos: [0, -0.09 - beardLen * 0.3, 0.05], scale: [1, 0.6 + beardLen * 2.5, 0.8] }),
      box(0.1, 0.025, 0.03, { mat: beard, pos: [0, -0.052, r * 0.95] })] : [],
  ]
}
// a wound turban with its tail (ʿadhaba) hanging behind
function turban(mat, r = 0.15) {
  return [sphere(r * 1.18, { mat, detail: 2, pos: [0, 0.07, -0.01], scale: [1, 0.72, 1] }), torus(r * 1.05, 0.045, { mat, pos: [0, 0.03, -0.01], sides: 6, rings: 16 }),
    box(0.1, 0.34, 0.03, { mat, pos: [0, -0.28, -r - 0.02], rot: [-8, 0, 0] })]
}
function headgear(kind, r = 0.15) {
  if (kind === "wrap") return turban("wrap", r)
  if (kind === "black") return turban("black", r)
  if (kind === "redcap") return [cyl(r * 0.95, 0.2, { mat: "red", sides: 12, top: r * 0.75, pos: [0, 0.06, -0.01] }), torus(r * 1.05, 0.05, { mat: "black", pos: [0, 0.07, -0.01], sides: 6, rings: 16 }),
    box(0.1, 0.32, 0.03, { mat: "black", pos: [0, -0.26, -r - 0.02] })]
  if (kind === "helmet") return [sphere(r * 1.18, { mat: "iron", detail: 2, pos: [0, 0.06, -0.01], scale: [1, 0.9, 1] }), cone(0.035, 0.14, { mat: "iron", sides: 6, pos: [0, 0.22, -0.01] }),
    torus(r * 1.12, 0.03, { mat: "black", pos: [0, 0.02, -0.01], sides: 6, rings: 16 }), box(0.32, 0.24, 0.03, { mat: "ironD", pos: [0, -0.13, -r - 0.01] })]
  if (kind === "roman") return [sphere(r * 1.2, { mat: "iron", detail: 2, pos: [0, 0.06, 0], scale: [1, 0.85, 1] }), sym("x", box(0.03, 0.15, 0.1, { mat: "iron", pos: [r * 1.05, -0.06, 0.04] })),
    box(0.05, 0.12, 0.34, { mat: "crest", pos: [0, 0.2, -0.02] }), box(0.3, 0.04, 0.3, { mat: "ironD", pos: [0, -0.02, -0.02] })]
  if (kind === "persian") return [cone(r * 1.15, 0.34, { mat: "gold", sides: 10, pos: [0, -0.02, 0] }), sphere(0.035, { mat: "gold", pos: [0, 0.34, 0] }),
    box(0.32, 0.24, 0.04, { mat: "ironD", pos: [0, -0.14, -r - 0.01] }), sym("x", box(0.03, 0.2, 0.12, { mat: "ironD", pos: [r * 1.05, -0.12, 0.02] }))]
  if (kind === "ridda") return [sphere(r * 1.15, { mat: "leather", detail: 2, pos: [0, 0.05, -0.01], scale: [1, 0.7, 1] }), box(0.08, 0.3, 0.03, { mat: "leatherD", pos: [0, -0.24, -r - 0.02] })]
  return []
}
function shieldR(x, y, z, kind = "round") {
  if (kind === "scutum") return [box(0.5, 0.85, 0.06, { mat: "team", pos: [x, y - 0.42, z], bevel: 0.03 }), box(0.52, 0.06, 0.07, { mat: "gold", pos: [x, y, z] }), box(0.52, 0.06, 0.07, { mat: "gold", pos: [x, y - 0.8, z] }),
    sphere(0.07, { mat: "iron", pos: [x, y - 0.42, z + 0.04] })]
  return [cyl(0.3, 0.05, { mat: "leather", sides: 14, rot: [90, 0, 0], pos: [x, y, z] }), torus(0.29, 0.025, { mat: "leatherD", rot: [90, 0, 0], pos: [x, y, z + 0.03], sides: 5, rings: 18 }),
    cyl(0.17, 0.02, { mat: "team", sides: 14, rot: [90, 0, 0], pos: [x, y, z + 0.035] }), sphere(0.06, { mat: "iron", pos: [x, y, z + 0.06] })]
}
// person: robe to mid-calf, belt, baldric in team colour, tapered arms and legs.
function person({ head = "wrap", robe = "cloth", robeD = "clothD", legs = "leatherD", torso = null, weapon = "spear", shield = null, beard = "black", skin = "skin", cloak = null } = {}) {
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
    part("head", { pivot: [0, 1.7, 0] }, tf({ pos: [0, 1.7, 0] }, face({ skin, beard }), headgear(head))),
    arm(-1), arm(1),
  ]
}
model("worker", { smooth: 40, ao: true }, ...person({ weapon: "tool", robe: "clothD", robeD: "leather", beard: "brow" }))
model("spearman", { smooth: 40, ao: true }, ...person({ weapon: "spear", shield: "round", torso: "leather" }))
model("swordsman", { smooth: 40, ao: true }, ...person({ weapon: "sword", shield: "round", head: "helmet", torso: "iron", cloak: "teamD" }))
model("archer", { smooth: 40, ao: true }, ...person({ weapon: "bow", robe: "cloth", torso: "clothD", head: "wrap" }),
  cyl(0.08, 0.55, { mat: "leatherD", sides: 6, pos: [0.15, 0.95, -0.2], rot: [0, 0, -20] }))
model("roman", { smooth: 40, ao: true }, ...person({ weapon: "spear", shield: "scutum", head: "roman", robe: "crest", robeD: "redD", torso: "iron", legs: "leather", beard: null }))
model("persian", { smooth: 40, ao: true }, ...person({ weapon: "spear", shield: "round", head: "persian", robe: "purple", robeD: "purpleD", torso: "gold", legs: "purpleD" }))
model("ridda", { smooth: 40, ao: true }, ...person({ weapon: "sword", shield: "round", head: "ridda", robe: "clothD", torso: "leather", skin: "skinD" }))

// ---------- mounts ----------
// a horse with shaped body, arched neck, head with muzzle and ears, mane and tail
function horse(c, cD, { h = 1.0, len = 1.7, mane = "black", armour = false } = {}) {
  const leg = (x, z) => [cyl(0.075, h * 0.55, { mat: cD, sides: 6, top: 0.06, pos: [x, h * 0.45, z] }), cyl(0.06, h * 0.45, { mat: cD, sides: 6, top: 0.055, pos: [x, 0.04, z] }),
    cyl(0.07, 0.07, { mat: "black", sides: 6, pos: [x, 0, z] })]
  return [
    sphere(0.42, { mat: c, detail: 2, pos: [0, h + 0.18, 0], scale: [0.85, 0.9, len * 0.85] }),      // barrel
    sphere(0.36, { mat: c, detail: 2, pos: [0, h + 0.22, len * 0.36], scale: [0.95, 1, 0.9] }),      // chest
    sphere(0.36, { mat: c, detail: 2, pos: [0, h + 0.24, -len * 0.36], scale: [1, 1, 0.95] }),      // rump
    tube([0, h + 0.35, len * 0.45, 0, h + 0.78, len * 0.58, 0, h + 1.05, len * 0.62], 0.17, { mat: c, sides: 8 }),   // neck
    tf({ pos: [0, h + 1.08, len * 0.64], rot: [118, 0, 0] }, cyl(0.14, 0.6, { mat: c, sides: 8, top: 0.09 }), sphere(0.1, { mat: cD, pos: [0, 0.6, 0] })),  // head, muzzle
    sym("x", cone(0.04, 0.14, { mat: c, sides: 4, pos: [0.07, h + 1.16, len * 0.6] }), box(0.02, 0.035, 0.035, { mat: "eye", pos: [0.125, h + 0.98, len * 0.64 + 0.14] })),
    box(0.06, 0.12, 0.5, { mat: mane, pos: [0, h + 0.85, len * 0.5], rot: [-50, 0, 0] }),          // mane
    tube([0, h + 0.4, -len * 0.62, 0, h + 0.1, -len * 0.72, 0, h - 0.35, -len * 0.7], 0.06, { mat: mane, sides: 5 }),  // tail
    part("legsA", { pivot: [0, h, 0] }, sym("x", leg(0.2, len * 0.36), leg(0.2, -len * 0.36))),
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
    part("legsA", { pivot: [0, h, 0] }, sym("x", leg(0.2, 0.5), leg(0.2, -0.5))),
    lathe([0.4, 0, 0.42, 0.06], { mat: "team", sides: 12, pos: [0, h + 0.75, -0.1], scale: [1, 1, 1.2] }),
    box(0.5, 0.18, 0.55, { mat: "leatherD", pos: [0, h + 0.85, -0.1], bevel: 0.05 }),
  ]
}
// a rider sitting at height y (legs astride)
function rider(y, z, { weapon = "lance", head = "wrap", torso = "leather", robe = "cloth", skin = "skin", beard = "black", shield = null, cloak = null } = {}) {
  return tf({ pos: [0, y, z] },
    lathe([0.22, -0.05, 0.2, 0.1, 0.23, 0.3, 0.25, 0.46, 0.2, 0.56, 0.08, 0.6], { mat: torso, sides: 12 }),
    torus(0.21, 0.035, { mat: "leatherD", pos: [0, 0.12, 0], sides: 5, rings: 16 }),
    tube([-0.2, 0.56, 0.0, 0.0, 0.32, 0.2, 0.21, 0.12, 0.05], 0.035, { mat: "team", sides: 5 }),
    cloak ? lathe([0.28, -0.3, 0.25, 0.1, 0.24, 0.55], { mat: cloak, sides: 10, pos: [0, 0, -0.08], scale: [1, 1, 0.55] }) : [],
    sym("x", tube([0.15, 0.0, 0.05, 0.28, -0.25, 0.2, 0.3, -0.62, 0.15], 0.075, { mat: robe, sides: 7 }), box(0.11, 0.08, 0.22, { mat: "leatherD", pos: [0.3, -0.68, 0.2], bevel: 0.02 })),
    cyl(0.06, 0.12, { mat: skin, sides: 8, pos: [0, 0.58, 0] }),
    part("head", { pivot: [0, 0.8, 0] }, tf({ pos: [0, 0.8, 0] }, face({ skin, beard }), headgear(head))),
    tube([-0.26, 0.52, 0, -0.3, 0.3, 0.12, -0.25, 0.15, 0.3], 0.065, { mat: torso, sides: 8 }), sphere(0.055, { mat: skin, pos: [-0.25, 0.13, 0.34] }),
    shield ? shieldR(-0.36, 0.25, 0.1, shield) : [],
    part("armR", { pivot: [0.27, 0.52, 0] }, tube([0.27, 0.52, 0, 0.3, 0.26, 0.02, 0.3, 0.02, 0.06], 0.065, { mat: torso, sides: 8 }), sphere(0.055, { mat: skin, pos: [0.3, -0.02, 0.07] }),
      weapon === "lance" ? [cyl(0.022, 2.9, { mat: "wood", sides: 6, pos: [0.3, -0.6, 0.1], rot: [15, 0, 0] }), cone(0.045, 0.26, { mat: "iron", sides: 4, pos: [0.3, 2.2, 0.82], rot: [15, 0, 0] })] :
      weapon === "bow" ? [] :
      [box(0.05, 0.78, 0.015, { mat: "iron", pos: [0.3, -0.04, 0.16], rot: [70, 0, 0] }), box(0.16, 0.035, 0.05, { mat: "gold", pos: [0.3, -0.02, 0.1] })]))
}
model("cavalry", { smooth: 40, ao: true }, ...horse("horse", "horseD"), rider(1.58, -0.05, { weapon: "lance", shield: "round" }))
model("camel_rider", { smooth: 40, ao: true }, ...camel(), rider(2.25, -0.1, { weapon: "sword", head: "black", robe: "clothD" }))
model("cataphract", { smooth: 40, ao: true }, ...horse("horseB", "horseBD", { armour: true }), rider(1.58, -0.05, { weapon: "lance", head: "helmet", torso: "iron", robe: "ironD", cloak: "crest", beard: null }))
model("elephant", { smooth: 40, ao: true },
  sphere(0.95, { mat: "ele", detail: 2, pos: [0, 1.75, 0], scale: [0.85, 0.85, 1.35] }),
  part("legsA", { pivot: [0, 1.4, 0] }, sym("x", cyl(0.26, 1.45, { mat: "eleD", sides: 10, top: 0.22, pos: [0.42, 0, 0.75] }), cyl(0.26, 1.45, { mat: "eleD", sides: 10, top: 0.22, pos: [0.42, 0, -0.75] }))),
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
  rider(1.58, -0.05, { weapon: "sword", head: "redcap", torso: "iron", robe: "redD", cloak: "redD" }), banner(-0.3, 0.6, 3.6, 0.3))
model("abu_ubayda", { smooth: 40, ao: true }, ...horse("horseG", "horseGD", { mane: "horseGD" }),
  rider(1.58, -0.05, { weapon: "sword", head: "wrap", torso: "cloth", robe: "cloth", skin: "skinL", beard: "brow", cloak: "team" }), banner(-0.3, 0.6, 3.6, 0.3))
model("qaqa", { smooth: 40, ao: true }, ...horse("horse", "horseD", { len: 1.8 }),
  rider(1.58, -0.05, { weapon: "lance", head: "helmet", torso: "iron", robe: "ironD", cloak: "black" }), banner(-0.3, 0.6, 3.6, 0.3))
// Saʿd ibn Abī Waqqāṣ: on foot, the famous archer of the Companions
model("sad", { smooth: 40, ao: true }, ...person({ weapon: "bow", head: "black", robe: "clothD", torso: "leather", skin: "skinD", cloak: "team" }),
  cyl(0.08, 0.55, { mat: "leatherD", sides: 6, pos: [0.18, 0.95, -0.22], rot: [0, 0, -20] }),
  banner(0.0, 0.7, 3.0, -0.28))

// ---------- buildings (mud brick and palm wood, after Arabian and Iraqi building) ----------
const crenel = (w, d, y, mat) => [-1, 1].flatMap((s) => [...Array(Math.floor(w / 0.8))].map((_, i) => box(0.35, 0.3, 0.3, { mat, pos: [-w / 2 + 0.4 + i * 0.8, y, s * (d / 2 - 0.15)] })))
model("town_center",
  box(8, 0.3, 8, "mudD"),
  sym("x", box(0.6, 3.2, 8, { mat: "mud", pos: [3.7, 0.3, 0], bevel: 0.05 })), box(7, 3.2, 0.6, { mat: "mud", pos: [0, 0.3, -3.7] }),
  sym("x", box(2.8, 3.2, 0.6, { mat: "mud", pos: [2.1, 0.3, 3.7] })), box(1.4, 0.8, 0.6, { mat: "mud", pos: [0, 2.7, 3.7] }),
  box(1.3, 2.4, 0.2, { mat: "woodD", pos: [0, 0.3, 3.6] }),
  box(4, 4.2, 3, { mat: "mudL", pos: [0, 0.3, -1.5], bevel: 0.05 }), box(4.2, 0.2, 3.2, { mat: "palmwood", pos: [0, 4.5, -1.5] }),
  cyl(1.0, 6, { mat: "mud", sides: 8, top: 0.85, pos: [2.8, 0.3, -2.8] }), cyl(1.0, 0.3, { mat: "mudD", sides: 8, pos: [2.8, 6.3, -2.8] }),
  crenel(8, 8, 3.5, "mudL"),
  cyl(0.05, 2.5, { mat: "woodD", sides: 5, pos: [2.8, 6.6, -2.8] }), box(1.0, 0.7, 0.04, { mat: "team", pos: [3.3, 8.3, -2.8] }))
model("house",
  box(3.6, 2.4, 3.2, { mat: "mud", bevel: 0.05 }), box(3.8, 0.2, 3.4, { mat: "palmwood", pos: [0, 2.4, 0] }), box(3.7, 0.35, 3.3, { mat: "mudL", pos: [0, 2.6, 0] }),
  box(0.8, 1.6, 0.1, { mat: "woodD", pos: [-0.6, 0, 1.6] }), box(0.5, 0.4, 0.1, { mat: "black", pos: [0.9, 1.4, 1.6] }),
  box(0.6, 0.6, 0.06, { mat: "team", pos: [1.2, 2.2, 1.66] }))
model("barracks",
  box(6, 0.2, 5, "mudD"),
  sym("x", box(0.5, 2.6, 5, { mat: "mud", pos: [2.75, 0.2, 0] })), box(5, 2.6, 0.5, { mat: "mud", pos: [0, 0.2, -2.25] }),
  prism(6.4, 1.6, 5.4, { mat: "tent", pos: [0, 2.8, 0] }),
  cyl(0.05, 2.2, { mat: "woodD", sides: 5, pos: [2.3, 0.2, 2.2] }), cyl(0.05, 2.2, { mat: "woodD", sides: 5, pos: [-2.3, 0.2, 2.2] }),
  box(4.8, 0.08, 0.08, { mat: "woodD", pos: [0, 2.2, 2.2] }),
  [-1.6, -0.8, 0.8, 1.6].map((x) => cyl(0.02, 2.4, { mat: "wood", sides: 4, pos: [x, 0.2, -1.8], rot: [8, 0, 0] })),
  box(1.2, 0.8, 0.04, { mat: "team", pos: [0, 3.6, 2.6] }))
model("stable",
  box(6, 0.2, 5, "soilD"),
  sym("x", box(0.4, 2.4, 5, { mat: "mud", pos: [2.8, 0.2, 0] })), box(5.6, 2.4, 0.4, { mat: "mud", pos: [0, 0.2, -2.3] }),
  box(6.4, 0.2, 5.4, { mat: "palmwood", pos: [0, 2.6, -0.2], rot: [-6, 0, 0] }),
  [-1.8, 0, 1.8].map((x) => box(0.12, 1.1, 2.2, { mat: "wood", pos: [x, 0.2, -1] })),
  box(5.6, 0.12, 0.12, { mat: "wood", pos: [0, 1.0, 2.2] }), box(5.6, 0.12, 0.12, { mat: "wood", pos: [0, 0.6, 2.2] }),
  box(1.2, 0.8, 0.04, { mat: "team", pos: [0, 2.8, 2.3] }))
model("range",
  box(6, 0.2, 5, "mudD"),
  box(5, 2.0, 0.4, { mat: "mud", pos: [0, 0.2, -2.3] }),
  sym("x", cyl(0.08, 2.6, { mat: "palmwood", sides: 6, pos: [2.6, 0.2, 2.0] }), cyl(0.08, 2.6, { mat: "palmwood", sides: 6, pos: [2.6, 0.2, -2.0] })),
  box(6, 0.15, 4.6, { mat: "tentD", pos: [0, 2.8, 0] }),
  [-1.5, 0, 1.5].map((x) => tf({ pos: [x, 0.2, -1.6] }, cyl(0.05, 1.0, { mat: "woodD", sides: 5 }), cyl(0.4, 0.1, { mat: "wheat", sides: 10, rot: [90, 0, 0], pos: [0, 1.2, 0] }), cyl(0.15, 0.12, { mat: "crest", sides: 8, rot: [90, 0, 0], pos: [0, 1.2, 0.02] }))),
  box(1.2, 0.8, 0.04, { mat: "team", pos: [0, 3.0, 2.3] }))
model("mosque",
  box(7, 0.3, 7, "mudD"),
  sym("x", box(0.4, 2.2, 7, { mat: "mud", pos: [3.3, 0.3, 0] })), box(6.2, 2.2, 0.4, { mat: "mud", pos: [0, 0.3, -3.3] }), sym("x", box(2.3, 2.2, 0.4, { mat: "mud", pos: [2.2, 0.3, 3.3] })),
  [-2, -0.7, 0.7, 2].flatMap((x) => [cyl(0.15, 2.6, { mat: "palmwood", sides: 6, pos: [x, 0.3, -2.2] }), cyl(0.15, 2.6, { mat: "palmwood", sides: 6, pos: [x, 0.3, -1.0] })]),
  box(6.6, 0.25, 2.6, { mat: "palmwood", pos: [0, 2.9, -1.8] }), box(6.6, 0.12, 2.6, { mat: "leafD", pos: [0, 3.15, -1.8] }))
model("farm",
  box(5, 0.08, 5, "soil"),
  [...Array(6)].map((_, i) => box(4.6, 0.3, 0.45, { mat: i % 2 ? "wheat" : "wheatD", pos: [0, 0.08, -2 + i * 0.8], jitter: 0.03 })),
  sym("x", box(0.1, 0.5, 5, { mat: "woodD", pos: [2.45, 0, 0] })))
model("tent",
  prism(3, 1.8, 3.4, { mat: "tent" }), box(0.8, 1.2, 0.05, { mat: "tentD", pos: [0, 0, 1.72] }))

// enemy strongholds
model("roman_fort",
  box(9, 0.3, 9, "stoneD"),
  sym("x", box(0.7, 4, 9, { mat: "stone", pos: [4.15, 0.3, 0] })), box(7.6, 4, 0.7, { mat: "stone", pos: [0, 0.3, -4.15] }),
  sym("x", box(3.1, 4, 0.7, { mat: "stone", pos: [2.95, 0.3, 4.15] })), box(1.6, 1.0, 0.7, { mat: "stone", pos: [0, 3.3, 4.15] }),
  sym("x", sym("z", tf({ pos: [4, 0.3, 4] }, box(1.8, 5.5, 1.8, { mat: "stone", bevel: 0.05 }), prism(2.0, 1.2, 2.0, { mat: "tile", pos: [0, 5.5, 0] })))),
  box(4.5, 3.5, 4, { mat: "stone", pos: [0, 0.3, -1.6] }), prism(4.8, 1.6, 4.3, { mat: "tile", pos: [0, 3.8, -1.6] }),
  crenel(9, 9, 4.3, "stoneD"), box(1.0, 1.3, 0.04, { mat: "team", pos: [0, 2.5, 4.55] }))
model("persian_palace",
  box(10, 0.3, 8, "stoneD"),
  box(10, 5, 1.2, { mat: "mudL", pos: [0, 0.3, 0] }),
  extrude([-1.5, 0, 1.5, 0, 1.5, 3, 1.2, 3.8, 0.6, 4.3, 0, 4.5, -0.6, 4.3, -1.2, 3.8, -1.5, 3], 1.4, { mat: "black", pos: [0, 0.3, 0.0] }),
  [-4, -3, 3, 4].map((x) => box(0.5, 3, 0.1, { mat: "mud", pos: [x, 1.2, 0.62] })),
  box(8, 3.5, 5, { mat: "mud", pos: [0, 0.3, -3.2] }), crenel(10, 1.2, 5.3, "mudD"),
  box(1.2, 1.2, 0.04, { mat: "team", pos: [3, 3.6, 0.64] }))
model("ridda_fort",
  box(9, 0.3, 9, "soilD"),
  sym("x", box(0.6, 3.4, 9, { mat: "mudD", pos: [4.2, 0.3, 0] })), box(7.8, 3.4, 0.6, { mat: "mudD", pos: [0, 0.3, -4.2] }),
  sym("x", box(3.2, 3.4, 0.6, { mat: "mudD", pos: [2.9, 0.3, 4.2] })), box(2.4, 2.8, 0.15, { mat: "woodD", pos: [0, 0.3, 4.2] }),
  [[-2, -2], [1.5, -1], [-1, 1.5], [2.2, 1.8], [0, -2.8]].map(([x, z]) => tf({ pos: [x, 0.3, z] }, cyl(0.15, 4.5, { mat: "trunk", sides: 6 }),
    [0, 72, 144, 216, 288].map((a) => tf({ pos: [0, 4.5, 0], rot: [0, a, 0] }, box(0.4, 0.06, 2.2, { mat: "leaf", pos: [0, -0.3, 1.0], rot: [25, 0, 0] }))))),
  box(1.0, 1.0, 0.04, { mat: "team", pos: [2.5, 2.8, 4.52] }))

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
model("tamarisk", { ao: true },
  tube([0, 0, 0, 0.1, 0.8, 0, 0.35, 1.7, 0.1], 0.12, { mat: "trunkD", sides: 6 }), tube([0, 0.5, 0, -0.3, 1.2, 0.2, -0.6, 1.9, 0.3], 0.08, { mat: "trunkD", sides: 6 }),
  [[0.4, 2.2, 0.1, 1.0], [-0.6, 2.1, 0.3, 0.85], [0, 2.7, -0.1, 0.9], [0.6, 1.8, -0.5, 0.7], [-0.3, 1.7, -0.6, 0.75], [0.1, 1.6, 0.7, 0.7]].map(([x, y, z, r], k) =>
    sphere(r, { mat: k % 2 ? "athl" : "athlD", detail: 1, pos: [x, y, z], scale: [1, 0.85, 1], jitter: 0.18, seed: k })),
  [...Array(14)].map((_, k) => cone(0.18, 0.9, { mat: "athlL", sides: 4, pos: [Math.cos(k * 2.4) * 0.9, 1.7 + (k % 4) * 0.3, Math.sin(k * 2.4) * 0.9], rot: [Math.sin(k) * 40, 0, Math.cos(k) * 40] })))
model("gold_mine",
  rock(1.6, { mat: "rock", seed: 2, squash: 0.6 }), rock(1.0, { mat: "rockD", seed: 5, pos: [1.4, 0, 0.6] }),
  [[0.3, 1.1, 1.0], [-0.6, 0.8, 1.2], [1.3, 0.7, 1.2], [-1.1, 0.5, -0.4]].map(([x, y, z]) => rock(0.25, { mat: "ore", seed: x * 10 | 0, pos: [x, y, z] })))
model("rock_a", rock(0.9, { mat: "rock", seed: 9, squash: 0.7 }))
model("dune_grass", [0, 1, 2, 3, 4, 5].map((i) => cone(0.04, 0.45 + (i % 3) * 0.15, { mat: i % 2 ? "athlD" : "athl", sides: 3, pos: [i * 0.07 - 0.17, 0, (i % 2) * 0.1], rot: [(i % 3 - 1) * 10, 0, (i - 2.5) * 10] })))

pack("rts", ["worker", "spearman", "swordsman", "archer", "roman", "persian", "ridda", "cavalry", "camel_rider", "cataphract", "elephant", "raya", "khalid", "abu_ubayda", "qaqa", "sad",
  "town_center", "house", "barracks", "stable", "range", "mosque", "farm", "tent", "roman_fort", "persian_palace", "ridda_fort",
  "palm_0", "palm_1", "palm_2", "tamarisk", "gold_mine", "rock_a", "dune_grass"])
