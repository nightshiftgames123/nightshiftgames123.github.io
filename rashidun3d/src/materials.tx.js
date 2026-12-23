// Ground and wall textures for "Banners of the Rightly Guided: Real-Time" (loom).
pal({ sandD: "#bda47f", sand: "#d9c5a3", sandL: "#ebdfc6", pebble: "#857563", grit: "#a8927a",
  mudD: "#9a7046", mud: "#c39a66", mudL: "#ddbb88", straw: "#e3c98e", stoneD: "#7c7264", stone: "#a89c88", stoneL: "#c9bea8",
  woodD: "#5a3c26", wood: "#8a6040", woodL: "#a8794f" })

// wind-blown sand: ripples, soft dunes and a few pebbles
{
  const rip = waves({ count: 30, dir: "h", warp: 1.6, scale: 6, seed: 4 }).mul(noise({ scale: 3, seed: 13 }).levels(0.45, 0.8)).as("ripples")
  const big = noise({ scale: 3, octaves: 3, seed: 2 })
  const fine = noise({ scale: 64, octaves: 2, seed: 9 })
  const peb = dots({ scale: 14, radius: 0.12, jitter: 1, soft: 0.3, seed: 5 }).mul(noise({ scale: 5, seed: 6 }).threshold(0.6)).as("pebbles")
  const grit = dots({ scale: 48, radius: 0.18, jitter: 1, soft: 0.4, seed: 8 }).mul(noise({ scale: 4, seed: 21 }).levels(0.45, 0.7)).as("grit")
  const height = rip.mul(0.1).add(big.mul(0.6)).add(fine.mul(0.1)).add(peb.mul(0.3)).add(grit.mul(0.12))
  material("sand", { size: 512, depth: 0.012 }, {
    height,
    color: ramp(big.mix(rip, 0.08).mix(fine, 0.35), ["sandD", "sand", "sandL"]).mix("grit", grit.mul(0.6)).mix("pebble", peb.mul(0.8)),
    rough: fine.levels(0, 1, 0.85, 0.97),
  })
}
// mud plaster over brick, as on the houses of Madīna and the towns of Iraq
{
  const b = bricks({ rows: 8, cols: 3, gap: 0.012, bevel: 0.03, wobble: 0.6, seed: 7 }).as("bricks")
  const plaster = noise({ scale: 6, octaves: 4, seed: 3 }).warp(noise({ scale: 4, seed: 8 }), 0.08).as("plaster")
  const show = plaster.levels(0.42, 0.62).as("worn")          // where plaster has fallen away
  const fine = noise({ scale: 48, octaves: 3, seed: 11 })
  const straw = noise({ scale: 90, octaves: 1, seed: 12 }).threshold(0.82).mul(0.6)
  const height = b.mul(0.6).mul(show).add(plaster.mul(0.3)).add(fine.mul(0.1))
  material("adobe", { size: 512, depth: 0.025 }, {
    height,
    color: ramp(plaster.mix(fine, 0.3), ["mudD", "mud", "mudL"]).mix(ramp(b.id, ["mudD", "mud"]), show.mul(0.7)).mix("straw", straw.mul(0.4)),
    rough: fine.levels(0, 1, 0.8, 0.95),
  })
}
// dressed stone for the Roman and Persian strongholds
{
  const t = bricks({ rows: 6, cols: 2, gap: 0.016, bevel: 0.06, wobble: 0.3, seed: 21 }).as("blocks")
  const chips = noise({ scale: 20, octaves: 4, seed: 22 })
  const height = t.mul(0.8).add(chips.mul(0.15))
  const grime = height.cavity(0.008, 12).as("grime")
  material("stone", { size: 512, depth: 0.04 }, {
    height,
    color: ramp(t.id.mix(chips, 0.35), ["stoneD", "stone", "stoneL"]).mix("stoneD", grime.mul(0.6)),
    rough: chips.levels(0, 1, 0.75, 0.92),
  })
}
// rough palm-wood planks
{
  const p = planks({ rows: 6, seed: 31 }).as("planks")
  const fine = noise({ scale: 40, octaves: 3, seed: 32 })
  material("wood", { size: 256, depth: 0.02 }, {
    height: p.mul(0.7).add(fine.mul(0.2)),
    color: ramp(p.grain.mix(p.id, 0.4), ["woodD", "wood", "woodL"]),
    rough: fine.levels(0, 1, 0.7, 0.9),
  })
}
