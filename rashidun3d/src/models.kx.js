// 3D models for "Banners of the Rightly Guided: Real-Time".
// The Prophet ﷺ and the other prophets are never modelled. Commanders carry their own banner (rāya).
pal({
  skin: "#b07a52", skinL: "#d6a57a", eye: "#1e1612",
  cloth: "#efe6cf", clothD: "#c9b996", wrap: "#f4efe2", black: "#262321",
  team: "#2f7a43", teamD: "#215a30",
  leather: "#7a5232", leatherD: "#523620", wood: "#9c6a4d", woodD: "#6e4535",
  iron: { color: "#8c929c", metal: 0.6, rough: 0.45 }, ironD: { color: "#5e646e", metal: 0.6, rough: 0.5 },
  gold: { color: "#e2b440", metal: 0.5, rough: 0.35 }, crest: "#b0303a", purple: "#6a3a90",
  mud: "#cfa86e", mudD: "#a8824e", mudL: "#e2c590", palmwood: "#7a5a3a",
  stone: "#bdb4a2", stoneD: "#8e8676", tile: "#a84a36", tileD: "#7e3426",
  leaf: "#4f8a3c", leafD: "#36652a", leafL: "#77ab4e", trunk: "#8a6a44", trunkD: "#6a4e30",
  rock: "#a08a6a", rockD: "#7a684e", ore: { color: "#f0c040", metal: 0.6, rough: 0.3, emit: "#6a4a00", glow: 0.4 },
  soil: "#8a6a44", soilD: "#6e5232", wheat: "#d8c060", wheatD: "#b09a40",
  horse: "#6e4a30", horseD: "#4a3020", camel: "#c49a5e", camelD: "#9a7442", ele: "#8a8a8e", eleD: "#6a6a70", tusk: "#efe8d8",
  flag: "#1b1b1b", flagW: "#f4f0e6",
  skinD: "#8e5e3a", brow: "#1a1210", eyeW: "#f2ede4", lip: "#7a4232", grey: "#8a8580", red: "#a8282c", redD: "#7e1c20",
  horseG: "#a9a59c", horseGD: "#7c786f", horseB: "#3a2a20", horseBD: "#251a14", tent: "#e6dcc4", tentD: "#bfb294",
})

// ---------- people ----------
function person({ head = "wrap", body = "cloth", legs = "clothD", torso = null, weapon = "spear", shield = false, helmet = null, beard = true } = {}) {
  const items = [
    part("legL", { pivot: [-0.1, 0.8, 0] }, box(0.13, 0.8, 0.15, { mat: legs, pos: [-0.1, 0, 0], bevel: 0.02 })),
    part("legR", { pivot: [0.1, 0.8, 0] }, box(0.13, 0.8, 0.15, { mat: legs, pos: [0.1, 0, 0], bevel: 0.02 })),
    cyl(0.25, 0.45, { mat: body, sides: 8, top: 0.21, pos: [0, 0.62, 0] }),                       // skirt of the tunic
    box(0.44, 0.5, 0.26, { mat: torso || body, pos: [0, 0.98, 0], bevel: 0.04 }),
    box(0.46, 0.08, 0.28, { mat: "team", pos: [0, 1.0, 0] }),                                     // team sash
    sphere(0.16, { mat: "skin", detail: 1, pos: [0, 1.66, 0] }),
    box(0.04, 0.035, 0.02, { mat: "eye", pos: [-0.06, 1.68, 0.15] }), box(0.04, 0.035, 0.02, { mat: "eye", pos: [0.06, 1.68, 0.15] }),
    box(0.11, 0.18, 0.12, { mat: "skin", pos: [0, 1.44, 0] }),                                     // neck
    part("armL", { pivot: [-0.29, 1.42, 0] }, box(0.11, 0.56, 0.13, { mat: body, pos: [-0.29, 0.88, 0], bevel: 0.02 }),
      sphere(0.06, { mat: "skin", pos: [-0.29, 0.86, 0] }),
      ...(shield ? [cyl(0.27, 0.05, { mat: "team", sides: 10, rot: [90, 0, 0], pos: [-0.36, 1.05, 0.12] }), sphere(0.06, { mat: "iron", pos: [-0.36, 1.05, 0.2] })] : []),
      ...(weapon === "bow" ? [tube([-0.3, 1.5, 0.12, -0.3, 1.0, 0.25, -0.3, 0.5, 0.12], 0.02, { mat: "wood" })] : [])),
    part("armR", { pivot: [0.29, 1.42, 0] }, box(0.11, 0.56, 0.13, { mat: body, pos: [0.29, 0.88, 0], bevel: 0.02 }),
      sphere(0.06, { mat: "skin", pos: [0.29, 0.86, 0] }),
      ...(weapon === "spear" ? [cyl(0.025, 2.4, { mat: "wood", sides: 5, pos: [0.29, 0.2, 0.08] }), cone(0.05, 0.22, { mat: "iron", sides: 4, pos: [0.29, 2.6, 0.08] })] : []),
      ...(weapon === "sword" ? [box(0.06, 0.75, 0.02, { mat: "iron", pos: [0.29, 0.85, 0.12], rot: [70, 0, 0] })] : []),
      ...(weapon === "tool" ? [cyl(0.025, 0.8, { mat: "wood", sides: 5, pos: [0.29, 0.6, 0.1], rot: [20, 0, 0] }), box(0.2, 0.06, 0.06, { mat: "iron", pos: [0.29, 1.3, 0.25] })] : [])),
  ]
  if (beard) items.push(box(0.22, 0.12, 0.08, { mat: "black", pos: [0, 1.5, 0.11] }))
  if (head === "wrap") items.push(sphere(0.18, { mat: "wrap", detail: 1, pos: [0, 1.74, -0.02], scale: [1, 0.75, 1] }), box(0.12, 0.35, 0.05, { mat: "wrap", pos: [0, 1.3, -0.15] }))
  if (head === "black") items.push(sphere(0.18, { mat: "black", detail: 1, pos: [0, 1.74, -0.02], scale: [1, 0.75, 1] }))
  if (helmet === "roman") items.push(sphere(0.18, { mat: "iron", detail: 1, pos: [0, 1.76, 0], scale: [1, 0.8, 1] }), box(0.05, 0.12, 0.3, { mat: "crest", pos: [0, 1.88, 0] }))
  if (helmet === "persian") items.push(cone(0.18, 0.3, { mat: "gold", sides: 8, pos: [0, 1.7, 0] }), box(0.3, 0.2, 0.04, { mat: "ironD", pos: [0, 1.5, -0.16] }))
  if (helmet === "ridda") items.push(sphere(0.18, { mat: "leather", detail: 1, pos: [0, 1.74, -0.02], scale: [1, 0.7, 1] }))
  return items
}
model("worker", { smooth: 40 }, ...person({ weapon: "tool", body: "clothD", legs: "leather", beard: false }))
model("spearman", { smooth: 40 }, ...person({ weapon: "spear", shield: true, torso: "leather" }))
model("swordsman", { smooth: 40 }, ...person({ weapon: "sword", shield: true, head: "black", torso: "iron" }))
model("archer", { smooth: 40 }, ...person({ weapon: "bow", body: "cloth", torso: "clothD" }))
model("roman", { smooth: 40 }, ...person({ weapon: "spear", shield: true, head: "none", helmet: "roman", body: "crest", torso: "iron", legs: "leatherD", beard: false }))
model("persian", { smooth: 40 }, ...person({ weapon: "spear", shield: true, head: "none", helmet: "persian", body: "purple", torso: "gold", legs: "leatherD" }))
model("ridda", { smooth: 40 }, ...person({ weapon: "sword", shield: true, head: "none", helmet: "ridda", body: "clothD", torso: "leather" }))

// ---------- mounts ----------
function rider(y, z, weapon, head = "wrap", torso = "leather") {
  return tf({ pos: [0, y, z] },
    box(0.44, 0.5, 0.26, { mat: torso, pos: [0, 0.1, 0], bevel: 0.04 }), box(0.46, 0.08, 0.28, { mat: "team", pos: [0, 0.12, 0] }),
    sphere(0.16, { mat: "skin", detail: 1, pos: [0, 0.8, 0] }),
    box(0.04, 0.035, 0.02, { mat: "eye", pos: [-0.06, 0.82, 0.15] }), box(0.04, 0.035, 0.02, { mat: "eye", pos: [0.06, 0.82, 0.15] }),
    box(0.11, 0.2, 0.12, { mat: "skin", pos: [0, 0.58, 0] }),
    head === "wrap" ? sphere(0.18, { mat: "wrap", detail: 1, pos: [0, 0.88, -0.02], scale: [1, 0.75, 1] }) :
      head === "roman" ? sphere(0.18, { mat: "iron", detail: 1, pos: [0, 0.9, 0], scale: [1, 0.8, 1] }) : cone(0.18, 0.3, { mat: "gold", sides: 8, pos: [0, 0.84, 0] }),
    sym("x", box(0.12, 0.55, 0.14, { mat: "leatherD", pos: [0.26, -0.45, 0.05], rot: [-20, 0, 0] })),
    part("armR", { pivot: [0.29, 0.56, 0] }, box(0.11, 0.5, 0.13, { mat: torso, pos: [0.29, 0.06, 0] }),
      weapon === "lance" ? [cyl(0.025, 2.8, { mat: "wood", sides: 5, pos: [0.29, -0.5, 0.1], rot: [15, 0, 0] }), cone(0.05, 0.25, { mat: "iron", sides: 4, pos: [0.29, 2.2, 0.8], rot: [15, 0, 0] })] :
      [box(0.06, 0.75, 0.02, { mat: "iron", pos: [0.29, 0.05, 0.15], rot: [70, 0, 0] })]))
}
function quad(body, bodyD, { len = 1.5, h = 1.0, neck = true, hump = false, girth = 0.5 }) {
  return [
    box(girth, girth * 0.9, len, { mat: body, pos: [0, h, 0], bevel: 0.08 }),
    part("legsA", { pivot: [0, h, 0] }, sym("x", box(0.12, h, 0.14, { mat: bodyD, pos: [girth * 0.32, 0, len * 0.38] }), box(0.12, h, 0.14, { mat: bodyD, pos: [girth * 0.32, 0, -len * 0.38] }))),
    neck ? tf({ pos: [0, h + girth * 0.5, len * 0.5], rot: [20, 0, 0] }, box(girth * 0.45, 0.8, 0.3, { mat: body, pos: [0, 0, 0], bevel: 0.05 })) : [],
    neck ? box(girth * 0.42, 0.28, 0.55, { mat: body, pos: [0, h + girth * 0.5 + 0.7, len * 0.5 + 0.45], bevel: 0.05 }) : [],
    neck ? [box(0.04, 0.04, 0.02, { mat: "eye", pos: [girth * 0.22, h + girth * 0.5 + 0.88, len * 0.5 + 0.73] }), box(0.04, 0.04, 0.02, { mat: "eye", pos: [-girth * 0.22, h + girth * 0.5 + 0.88, len * 0.5 + 0.73] })] : [],
    hump ? sphere(0.35, { mat: body, detail: 1, pos: [0, h + girth * 0.9, -0.1], scale: [1, 0.8, 1.2] }) : [],
    box(girth + 0.06, 0.06, 0.5, { mat: "team", pos: [0, h + girth * 0.9, 0.1] }),                       // saddle cloth
  ]
}
model("cavalry", { smooth: 40 }, ...quad("horse", "horseD", { len: 1.7, h: 0.95, girth: 0.62 }), rider(1.5, 0, "lance"))
model("camel_rider", { smooth: 40 }, ...quad("camel", "camelD", { len: 1.5, h: 1.25, girth: 0.55, hump: true }), rider(1.95, -0.5, "sword"))
model("cataphract", { smooth: 40 }, ...quad("horse", "horseD", { len: 1.7, h: 0.95, girth: 0.62 }), box(0.62, 0.5, 1.3, { mat: "iron", pos: [0, 1.0, 0] }), rider(1.5, 0, "lance", "roman", "iron"))
model("elephant", { smooth: 40 },
  box(1.4, 1.5, 2.4, { mat: "ele", pos: [0, 1.3, 0], bevel: 0.25 }),
  part("legsA", { pivot: [0, 1.4, 0] }, sym("x", cyl(0.25, 1.4, { mat: "eleD", sides: 8, pos: [0.45, 0, 0.75] }), cyl(0.25, 1.4, { mat: "eleD", sides: 8, pos: [0.45, 0, -0.75] }))),
  box(1.0, 1.0, 0.9, { mat: "ele", pos: [0, 1.9, 1.5], bevel: 0.2 }),
  sym("x", box(0.08, 0.9, 0.7, { mat: "eleD", pos: [0.6, 2.0, 1.3] }), cone(0.07, 0.7, { mat: "tusk", sides: 5, pos: [0.3, 1.7, 2.0], rot: [110, 0, 0] }),
    box(0.06, 0.06, 0.02, { mat: "eye", pos: [0.35, 2.4, 1.96] })),
  tube([0, 2.0, 1.95, 0, 1.4, 2.3, 0, 0.6, 2.25], 0.14, { mat: "eleD" }),
  box(1.3, 0.8, 1.2, { mat: "purple", pos: [0, 2.8, -0.2], bevel: 0.05 }), box(1.4, 0.1, 1.3, { mat: "gold", pos: [0, 3.6, -0.2] }),
  box(1.6, 0.06, 2.0, { mat: "team", pos: [0, 2.72, 0] }),
  tf({ pos: [0, 3.0, -0.2] }, sphere(0.16, { mat: "skin", detail: 1, pos: [0, 0.8, 0] }), cone(0.18, 0.3, { mat: "gold", sides: 8, pos: [0, 0.84, 0] })))

// ---------- a planted banner (menu scenery) ----------
model("raya", { smooth: 30 },
  cyl(0.5, 0.15, { mat: "stoneD", sides: 8 }),
  cyl(0.05, 4.2, { mat: "woodD", sides: 6, pos: [0, 0.15, 0] }), sphere(0.1, { mat: "gold", pos: [0, 4.4, 0] }),
  part("flag", { pivot: [0, 3.9, 0] }, box(1.6, 1.1, 0.04, { mat: "flag", pos: [0.82, 2.8, 0] }), box(1.2, 0.08, 0.05, { mat: "flagW", pos: [0.82, 3.4, 0] }), box(0.8, 0.08, 0.05, { mat: "flagW", pos: [0.82, 3.2, 0] })))


// ---------- the commanders: each with a face, carrying his own black rāya ----------
function face({ skin = "skin", beard = "black", beardLen = 0.14 } = {}) {
  return [
    sphere(0.17, { mat: skin, detail: 2, pos: [0, 0, 0], scale: [0.95, 1.05, 1] }),
    sym("x", box(0.05, 0.035, 0.02, { mat: "eyeW", pos: [0.062, 0.03, 0.155] }), box(0.025, 0.03, 0.02, { mat: "eye", pos: [0.062, 0.03, 0.163] }),
      box(0.065, 0.02, 0.03, { mat: "brow", pos: [0.064, 0.075, 0.155], rot: [0, 0, -8] }), sphere(0.035, { mat: skin, pos: [0.165, 0.0, 0] })),
    box(0.04, 0.075, 0.05, { mat: skin, pos: [0, -0.02, 0.17] }),                                  // nose
    box(0.07, 0.015, 0.02, { mat: "lip", pos: [0, -0.085, 0.158] }),
    box(0.26, beardLen, 0.12, { mat: beard, pos: [0, -0.12 - beardLen / 2 + 0.07, 0.09], bevel: 0.03 }),   // beard
    box(0.12, 0.03, 0.03, { mat: beard, pos: [0, -0.06, 0.16] }),                                  // moustache
  ]
}
function headgear(kind) {
  if (kind === "redcap") return [cyl(0.15, 0.2, { mat: "red", sides: 10, top: 0.12, pos: [0, 0.08, -0.01] }), torus(0.155, 0.045, { mat: "black", pos: [0, 0.1, -0.01] })]
  if (kind === "white") return [sphere(0.2, { mat: "wrap", detail: 1, pos: [0, 0.1, -0.02], scale: [1, 0.75, 1] }), box(0.13, 0.38, 0.05, { mat: "wrap", pos: [0, -0.3, -0.17] })]
  if (kind === "black") return [sphere(0.2, { mat: "black", detail: 1, pos: [0, 0.1, -0.02], scale: [1, 0.75, 1] }), box(0.13, 0.38, 0.05, { mat: "black", pos: [0, -0.3, -0.17] })]
  if (kind === "helmet") return [sphere(0.185, { mat: "iron", detail: 1, pos: [0, 0.08, -0.01], scale: [1, 0.85, 1] }), cone(0.04, 0.14, { mat: "iron", sides: 5, pos: [0, 0.22, -0.01] }),
    torus(0.18, 0.035, { mat: "black", pos: [0, 0.04, -0.01] }), box(0.34, 0.22, 0.04, { mat: "ironD", pos: [0, -0.12, -0.17] })]
  return []
}
function banner(x, y0, h, z = 0.15) {
  return [cyl(0.03, h, { mat: "woodD", sides: 6, pos: [x, y0, z] }), sphere(0.06, { mat: "gold", pos: [x, y0 + h + 0.05, z] }),
    part("flag", { pivot: [x, y0 + h - 0.1, z] }, box(1.05, 0.72, 0.03, { mat: "flag", pos: [x + 0.54, y0 + h - 0.48, z] }),
      box(0.8, 0.05, 0.04, { mat: "flagW", pos: [x + 0.54, y0 + h - 0.3, z] }), box(0.55, 0.05, 0.04, { mat: "flagW", pos: [x + 0.54, y0 + h - 0.42, z] }))]
}
function heroRider({ y = 1.5, z = 0, head, skin = "skin", beard = "black", beardLen = 0.14, torso = "iron", cloak = "team", weapon = "sword" }) {
  return tf({ pos: [0, y, z] },
    box(0.46, 0.52, 0.28, { mat: torso, pos: [0, 0.1, 0], bevel: 0.04 }), box(0.48, 0.08, 0.3, { mat: "gold", pos: [0, 0.14, 0] }),
    box(0.56, 0.75, 0.05, { mat: cloak, pos: [0, -0.15, -0.17], rot: [-12, 0, 0] }),                  // cloak
    box(0.12, 0.18, 0.12, { mat: skin, pos: [0, 0.6, 0] }),
    part("head", { pivot: [0, 0.82, 0] }, tf({ pos: [0, 0.82, 0] }, face({ skin, beard, beardLen }), headgear(head))),
    sym("x", box(0.12, 0.55, 0.14, { mat: "leatherD", pos: [0.26, -0.45, 0.05], rot: [-20, 0, 0] })),
    box(0.11, 0.42, 0.13, { mat: torso, pos: [-0.3, 0.12, 0.08], rot: [-35, 0, 0] }), sphere(0.06, { mat: skin, pos: [-0.32, 0.0, 0.22] }),   // left arm holds the rāya
    banner(-0.32, -0.9, 3.3, 0.22),
    part("armR", { pivot: [0.29, 0.56, 0] }, box(0.11, 0.5, 0.13, { mat: torso, pos: [0.29, 0.06, 0] }), sphere(0.06, { mat: skin, pos: [0.29, 0.03, 0] }),
      weapon === "lance" ? [cyl(0.025, 2.8, { mat: "wood", sides: 5, pos: [0.29, -0.5, 0.1], rot: [15, 0, 0] }), cone(0.05, 0.25, { mat: "iron", sides: 4, pos: [0.29, 2.2, 0.8], rot: [15, 0, 0] })] :
      [box(0.07, 0.8, 0.02, { mat: "iron", pos: [0.29, 0.05, 0.15], rot: [70, 0, 0] }), box(0.2, 0.04, 0.05, { mat: "gold", pos: [0.29, 0.02, 0.12] })]))
}
model("khalid", { smooth: 40 }, ...quad("horseB", "horseBD", { len: 1.75, h: 1.0, girth: 0.64 }),
  heroRider({ y: 1.55, head: "redcap", torso: "iron", cloak: "redD", beardLen: 0.16 }))
model("abu_ubayda", { smooth: 40 }, ...quad("horseG", "horseGD", { len: 1.7, h: 0.98, girth: 0.6 }),
  heroRider({ y: 1.53, head: "white", skin: "skinL", torso: "cloth", cloak: "team", beard: "brow", beardLen: 0.1 }))
model("qaqa", { smooth: 40 }, ...quad("horse", "horseD", { len: 1.75, h: 1.0, girth: 0.64 }),
  heroRider({ y: 1.55, head: "helmet", torso: "iron", cloak: "black", weapon: "lance", beardLen: 0.18 }))
// Saʿd ibn Abī Waqqāṣ: on foot, the famous archer of the Companions
model("sad", { smooth: 40 },
  part("legL", { pivot: [-0.1, 0.8, 0] }, box(0.14, 0.8, 0.16, { mat: "leatherD", pos: [-0.1, 0, 0], bevel: 0.02 })),
  part("legR", { pivot: [0.1, 0.8, 0] }, box(0.14, 0.8, 0.16, { mat: "leatherD", pos: [0.1, 0, 0], bevel: 0.02 })),
  cyl(0.27, 0.48, { mat: "clothD", sides: 8, top: 0.23, pos: [0, 0.6, 0] }),
  box(0.48, 0.52, 0.28, { mat: "leather", pos: [0, 0.98, 0], bevel: 0.04 }), box(0.5, 0.08, 0.3, { mat: "gold", pos: [0, 1.02, 0] }),
  box(0.58, 0.95, 0.05, { mat: "team", pos: [0, 0.6, -0.17], rot: [-6, 0, 0] }),
  box(0.12, 0.18, 0.12, { mat: "skinD", pos: [0, 1.44, 0] }),
  part("head", { pivot: [0, 1.68, 0] }, tf({ pos: [0, 1.68, 0] }, face({ skin: "skinD", beardLen: 0.16 }), headgear("black"))),
  part("armL", { pivot: [-0.3, 1.42, 0] }, box(0.11, 0.56, 0.13, { mat: "leather", pos: [-0.3, 0.88, 0] }), sphere(0.06, { mat: "skinD", pos: [-0.3, 0.86, 0] }),
    tube([-0.31, 1.55, 0.12, -0.31, 1.0, 0.3, -0.31, 0.45, 0.12], 0.022, { mat: "wood" }), tube([-0.31, 1.55, 0.12, -0.31, 0.45, 0.12], 0.006, { mat: "cloth" })),
  part("armR", { pivot: [0.3, 1.42, 0] }, box(0.11, 0.56, 0.13, { mat: "leather", pos: [0.3, 0.88, 0] }), sphere(0.06, { mat: "skinD", pos: [0.3, 0.86, 0] })),
  cyl(0.09, 0.55, { mat: "leatherD", sides: 6, pos: [0.18, 0.95, -0.2], rot: [0, 0, -20] }),        // quiver
  banner(0.0, 0.7, 3.0, -0.26))                                                                     // rāya strapped to his back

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
for (let i = 0; i < 3; i++) model("palm_" + i,
  tube([0, 0, 0, 0.1 * (i - 1), 2.5, 0.1, 0.25 * (i - 1), 5 + i * 0.6, 0.2], 0.16, { mat: "trunk" }),
  tf({ pos: [0.25 * (i - 1), 5 + i * 0.6, 0.2] },
    [0, 60, 120, 180, 240, 300].map((a, k) => tf({ rot: [0, a + i * 17, 0] }, box(0.5, 0.05, 2.6, { mat: k % 2 ? "leaf" : "leafL", pos: [0, -0.5, 1.2], rot: [28, 0, 0], jitter: 0.04 }))),
    sphere(0.3, { mat: "trunkD", pos: [0, -0.2, 0] })))
model("tamarisk", cyl(0.18, 1.6, { mat: "trunkD", sides: 6 }),
  sphere(1.3, { mat: "leafD", detail: 1, pos: [0, 2.4, 0], scale: [1, 0.8, 1], jitter: 0.1 }), sphere(0.9, { mat: "leaf", detail: 1, pos: [0.4, 2.9, 0.3], jitter: 0.1 }))
model("gold_mine",
  rock(1.6, { mat: "rock", seed: 2, squash: 0.6 }), rock(1.0, { mat: "rockD", seed: 5, pos: [1.4, 0, 0.6] }),
  [[0.3, 1.1, 1.0], [-0.6, 0.8, 1.2], [1.3, 0.7, 1.2], [-1.1, 0.5, -0.4]].map(([x, y, z]) => rock(0.25, { mat: "ore", seed: x * 10 | 0, pos: [x, y, z] })))
model("rock_a", rock(0.9, { mat: "rock", seed: 9, squash: 0.7 }))
model("dune_grass", [0, 1, 2, 3].map((i) => cone(0.05, 0.5, { mat: "leafD", sides: 3, pos: [i * 0.1 - 0.15, 0, (i % 2) * 0.1], rot: [0, 0, (i - 1.5) * 12] })))

pack("rts", ["worker", "spearman", "swordsman", "archer", "roman", "persian", "ridda", "cavalry", "camel_rider", "cataphract", "elephant", "raya", "khalid", "abu_ubayda", "qaqa", "sad",
  "town_center", "house", "barracks", "stable", "range", "mosque", "farm", "tent", "roman_fort", "persian_palace", "ridda_fort",
  "palm_0", "palm_1", "palm_2", "tamarisk", "gold_mine", "rock_a", "dune_grass"])
