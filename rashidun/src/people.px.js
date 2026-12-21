// Faces are allowed for unnamed soldiers and for the leaders of Persia and Rome.
// The Prophet ﷺ, the prophets and the Companions are never drawn.
include("/root/.claude/skills/rpg-walk-sprite/lib/rpgchar.px.js")
const A = ["idle", "walk", "attack", "death"]
// Plain shields with a round boss (the library default carries a cross).
rpgShield = function (P, view) {
  if (view === "side") { P.r(5, 18, 4, 12, "a"); P.l(5, 18, 5, 29, "A"); P.l(8, 18, 8, 29, "o"); P.r(5, 18, 4, 1, "g"); P.r(5, 29, 4, 1, "g"); P.r(6, 23, 2, 2, "g"); return }
  if (view === "up") { P.poly([18, 18, 27, 18, 27, 26, 22, 31, 18, 26], "W"); P.poly([19, 19, 26, 19, 26, 26, 22, 30, 19, 26], "w"); P.l(22, 19, 22, 29, "W"); return }
  P.poly([2, 18, 12, 18, 12, 26, 7, 32, 2, 26], "g")
  P.poly([3, 19, 11, 19, 11, 26, 7, 31, 3, 26], "a"); P.poly([3, 19, 7, 19, 7, 31, 3, 26], "A")
  P.r(6, 22, 3, 3, "g"); P.p(6, 22, "G")
}

// Unnamed soldiers of the caliphate: head-cloth (hood) against the sun, plain cloth, spear and shield.
rpgChar("arab_spear", { hood: true, hair: "messy", beard: "short", outfit: "shirt", scarf: false, back: "none", weapon: "spear", shield: true, cloak: true, anims: A,
  colors: { skin: "tan", hair: "black", cloak: ["#efe6cf", "#cbbd9a", "#8f8064"], tunic: ["#f2ecdc", "#c8bea6"], leather: ["#8a6440", "#5a3e26"],
    pants: ["#6a5a46", "#45392c"], boots: ["#7a5a3a", "#4a3624"], blade: ["#e6e8ea", "#8a929a"], wood: ["#a07a4a", "#7a5a34", "#4e3a22"] } })
rpgChar("arab_sword", { hood: true, hair: "messy", outfit: "vest", scarf: false, back: "none", weapon: "twin", cloak: true, anims: A,
  colors: { skin: "brown", hair: "black", cloak: ["#3a3a3a", "#262626", "#141414"], tunic: ["#e8dcc0", "#bfae8c"], leather: ["#7a5232", "#4e341e"],
    pants: ["#5a4a3a", "#3a2e24"], boots: ["#6a4a30", "#422e1e"] } })
rpgChar("arab_archer", { hood: true, hair: "messy", beard: "short", outfit: "shirt", scarf: false, back: "none", weapon: "bow", cloak: true, anims: A,
  colors: { skin: "tan", hair: "black", cloak: ["#b89a62", "#8a7044", "#5a4a2c"], tunic: ["#f0e8d4", "#c4b89c"], pants: ["#6a5a46", "#45392c"] } })

// Tribes of the Ridda
rpgChar("ridda_warrior", { preset: "bandit", hood: false, anims: A,
  colors: { skin: "tan", hair: "black", scarf: ["#7a6a5a", "#4a4038"], cloak: ["#5a5048", "#3a342e", "#221e1a"] } })

// Sasanian Persia
rpgChar("persian_spear", { hair: "messy", beard: "short", outfit: "armor", scarf: false, back: "none", weapon: "spear", shield: true, cloak: true, anims: A,
  colors: { skin: "fair", hair: "black", armor: ["#c8b070", "#8a7440", "#5a4a26"], cloak: ["#7a4aa0", "#55307a", "#341c4e"], pants: ["#3a2a5a", "#241a3a"],
    blade: ["#eef0f2", "#9098a2"] } })
rpgChar("persian_archer", { hair: "messy", beard: "short", outfit: "coat", scarf: false, back: "none", weapon: "bow", cloak: false, anims: A,
  colors: { skin: "fair", hair: "black", tunic: ["#8a5ab0", "#5e3a80"], trim: ["#e8c25a", "#a8822c"], pants: ["#3a2a5a", "#241a3a"] } })
rpgChar("rustam", { hair: "long", hairLen: 24, beard: "long", outfit: "armor", scarf: false, back: "none", weapon: "twin", cloak: "long", cloakTrim: true, anims: ["idle"],
  colors: { skin: "fair", hair: "black", armor: ["#e8c25a", "#a8822c", "#6a4e18"], cloak: ["#8a3aa0", "#5e2474", "#3a1448"], trim: ["#f2d070", "#b08a2c"] } })
rpgChar("yazdagird", { crown: true, hair: "long", hairLen: 24, outfit: "robe", scarf: false, back: "none", weapon: "none", cloak: "long", cloakTrim: true, anims: ["idle"],
  colors: { skin: "fair", hair: "black", tunic: ["#7a3aa0", "#52247a"], cloak: ["#c8a040", "#8a6a20", "#5a4410"], trim: ["#f4e6b0", "#c8a860"] } })

// Eastern Rome
rpgChar("roman_spear", { hair: "messy", outfit: "armor", scarf: false, back: "none", weapon: "spear", shield: true, cloak: true, anims: A,
  colors: { skin: "fair", hair: "brown", armor: ["#b8c0cc", "#7a8494", "#4e5866"], cloak: ["#b0303a", "#7a1e26", "#4a1016"], pants: ["#4a3a2e", "#2e241c"] } })
rpgChar("roman_sword", { hair: "messy", beard: "short", outfit: "armor", scarf: false, back: "none", weapon: "twin", cloak: true, anims: A,
  colors: { skin: "fair", hair: "brown", armor: ["#b8c0cc", "#7a8494", "#4e5866"], cloak: ["#c8a040", "#8a6a20", "#5a4410"], pants: ["#4a3a2e", "#2e241c"] } })
rpgChar("heraclius", { preset: "king", beard: "long", anims: ["idle"],
  colors: { hair: ["#c8c0b0", "#8a8478", "#ece8de"], cloak: ["#6a2a8a", "#45195c", "#2a0e38"], tunic: ["#c8a040", "#8a6a20"], trim: ["#f4e6b0", "#c8a860"] } })
