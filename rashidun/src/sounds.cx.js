// Sound for the game: natural foley only, no musical instruments.
let seed = 0x1234567
const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }

sfx("wind", { dur: 10, loop: true, vol: 1.4, fx: [limiter()] },
  noise({ color: "pink", dur: 10, env: [0, 0, 1, 0], vol: 0.22, tremolo: { rate: 0.15, depth: 0.7 }, filter: { type: "bp", cutoff: 600, q: 0.6 } }),
  noise({ color: "brown", dur: 10, env: [0, 0, 1, 0], vol: 0.3, tremolo: { rate: 0.23, depth: 0.5 }, filter: { type: "lp", cutoff: 300 } }),
  Array.from({ length: 5 }, () => at(rnd() * 9, noise({ color: "white", dur: 0.9, env: [0.4, 0.3, 0.2, 0.4], vol: 0.05, filter: { type: "hp", cutoff: 4000 }, pan: rnd() * 1.4 - 0.7 }))))

sfx("tap", { vol: 0.4 },
  noise({ dur: 0.012, env: [0.001, 0.01, 0, 0.02], filter: { type: "bp", cutoff: 1800, q: 2 } }),
  tone({ wave: "sine", freq: 520, to: 380, dur: 0.03, env: [0.001, 0.03, 0, 0.03], vol: 0.4 }))

sfx("page", { vol: 1.5 },
  noise({ color: "pink", dur: 0.25, env: [0.05, 0.1, 0.3, 0.1], filter: { type: "bp", from: 1200, to: 4200, q: 0.8 } }))

const hoof = (t, v) => at(t, noise({ color: "brown", dur: 0.03, env: [0.001, 0.04, 0, 0.04], vol: v, filter: { type: "lp", cutoff: 900 } }),
  tone({ wave: "sine", freq: 140, to: 80, dur: 0.04, env: [0.001, 0.04, 0, 0.03], vol: v * 0.8 }))
sfx("march", { vol: 0.6, fx: [reverb({ mix: 0.1 })] },
  ...[0, 0.09, 0.2, 0.28, 0.42, 0.51, 0.62, 0.7, 0.84, 0.93].map((t, i) => hoof(t, 0.5 + (i % 2) * 0.25)))

const clang = (t, f, p) => at(t,
  tone({ wave: "fm", freq: f, fm: { ratio: 3.7, index: 5, decay: 0.15 }, dur: 0.05, env: [0.001, 0.2, 0, 0.25], vol: 0.35, pan: p }),
  noise({ dur: 0.04, env: [0.001, 0.05, 0, 0.05], vol: 0.4, filter: { type: "hp", cutoff: 3000 }, pan: p }))
sfx("battle", { vol: 0.45, fx: [reverb({ mix: 0.18 }), limiter()] },
  noise({ color: "brown", dur: 1.6, env: [0.2, 0.4, 0.7, 0.6], vol: 0.5, filter: { type: "lp", cutoff: 500 } }),
  ...Array.from({ length: 9 }, (_, i) => clang(0.1 + i * 0.17 + rnd() * 0.06, 900 + rnd() * 700, rnd() * 1.2 - 0.6)),
  ...[0.05, 0.3, 0.6, 0.9, 1.2].map((t) => hoof(t, 0.6)))

// a crowd's swelling roar (wordless) for victories
sfx("victory", { vol: 2.2, fx: [reverb({ size: 0.8, mix: 0.3 }), limiter()] },
  noise({ color: "pink", dur: 1.6, env: [0.5, 0.6, 0.6, 0.9], vol: 0.5, filter: { type: "bp", from: 500, to: 1100, q: 0.7 } }),
  noise({ color: "brown", dur: 1.6, env: [0.4, 0.5, 0.7, 0.9], vol: 0.5, filter: { type: "lp", cutoff: 400 } }))

sfx("defeat", { vol: 2.0, fx: [reverb({ size: 0.9, mix: 0.3 })] },
  noise({ color: "brown", dur: 1.4, env: [0.3, 0.5, 0.5, 0.8], vol: 0.6, filter: { type: "lp", from: 900, to: 120 } }))

sfx("coins", { vol: 0.8 },
  ...[0, 0.05, 0.11, 0.14, 0.2].map((t, i) => at(t, tone({ wave: "fm", freq: 2400 + i * 230, fm: { ratio: 2.4, index: 2, decay: 0.05 }, dur: 0.02, env: [0.001, 0.08, 0, 0.08], vol: 0.3 }))))

sfx("build", { vol: 0.55, fx: [reverb({ mix: 0.12 })] },
  ...[0, 0.22, 0.44].map((t) => at(t, noise({ color: "brown", dur: 0.04, env: [0.001, 0.06, 0, 0.06], vol: 0.6, filter: { type: "lp", cutoff: 1500 } }),
    tone({ wave: "sine", freq: 220, to: 120, dur: 0.05, env: [0.001, 0.06, 0, 0.05], vol: 0.4 }))))

bank("sfx", ["tap", "page", "march", "battle", "victory", "defeat", "coins", "build"])

// ---------------------------------------------------------------- music: maqām Ḥijāz on D, oud, ney and frame drum
const H = ["D4", "Eb4", "F#4", "G4", "A4", "Bb4", "C5", "D5", "Eb5", "F#5", "G5"]
const mel = (bars) => bars.map((b) => b.map((i) => (i === null ? "." : i === "-" ? "-" : H[i])).join(" ")).join(" | ")
inst("oud", { wave: "fm", fm: { ratio: 1, index: 3.2, decay: 0.12 }, env: [0.002, 0.28, 0.1, 0.25], vol: 0.26 })
inst("oudlow", { wave: "fm", fm: { ratio: 1, index: 2.4, decay: 0.15 }, env: [0.002, 0.4, 0.15, 0.3], vol: 0.3 })
inst("ney", (freq, dur) => [
  tone({ wave: "sine", freq, dur, env: [0.07, 0.1, 0.85, 0.18], vibrato: { rate: 5, depth: 0.14, delay: 0.25 }, vol: 0.2 }),
  tone({ wave: "triangle", freq: freq * 2, dur, env: [0.09, 0.1, 0.5, 0.15], vol: 0.03 }),
  noise({ color: "pink", dur, env: [0.05, 0.12, 0.35, 0.12], filter: { type: "bp", cutoff: freq * 2.2, q: 2.5 }, vol: 0.06 })])
inst("dum", () => [tone({ wave: "sine", freq: 95, to: 58, slide: 0.12, dur: 0.12, env: [0.001, 0.22, 0, 0.18], vol: 0.65 }),
  noise({ color: "brown", dur: 0.04, env: [0.001, 0.05, 0, 0.05], filter: { type: "lp", cutoff: 600 }, vol: 0.4 })])
inst("tak", () => [noise({ dur: 0.03, env: [0.001, 0.05, 0, 0.05], filter: { type: "bp", cutoff: 2600, q: 1.4 }, vol: 0.45 }),
  tone({ wave: "sine", freq: 420, to: 300, dur: 0.03, env: [0.001, 0.05, 0, 0.04], vol: 0.18 })])
inst("jingle", () => noise({ dur: 0.05, env: [0.001, 0.09, 0, 0.08], filter: { type: "hp", cutoff: 6500 }, vol: 0.12 }))

const ney1 = mel([
  [4, "-", "-", "-", 5, "-", 4, "-", 3, "-", 2, "-", 3, "-", "-", "-"],
  [4, "-", "-", "-", "-", "-", "-", "-", null, null, null, null, 2, 3, 4, 5],
  [6, "-", "-", "-", 5, "-", 4, "-", 3, "-", 5, "-", 4, "-", "-", "-"],
  [3, "-", 2, "-", 1, "-", "-", "-", 0, "-", "-", "-", "-", "-", null, null],
  [0, "-", 1, "-", 2, "-", 3, "-", 4, "-", "-", "-", 5, "-", 4, "-"],
  [3, "-", "-", "-", 2, "-", 3, "-", 4, "-", "-", "-", "-", "-", null, null],
  [7, "-", "-", "-", 6, "-", 5, "-", 4, "-", 5, "-", 6, "-", 5, "-"],
  [4, "-", 3, "-", 2, "-", 1, "-", 0, "-", "-", "-", "-", "-", "-", "-"]])
const arp = { D: "D3 . A3 . D4 . A3 . F#3 . A3 . D4 . A3 .", Gm: "G2 . D3 . G3 . Bb3 . D4 . Bb3 . G3 . D3 .", Cm: "C3 . G3 . C4 . Eb4 . G3 . Eb3 . C3 . G2 ." }
const oud1 = ["D", "D", "Gm", "D", "D", "D", "Cm", "D"].map((c) => arp[c]).join(" | ")
const maqsum = "x . . . . . . . x . . . . . . ."
const taks   = ". . x . . . x . . . . . x . x ."
song("campaign", { bpm: 84, vol: 0.75, fx: [reverb({ size: 0.6, mix: 0.22 }), limiter({ ceiling: 0.9 })] },
  track("ney", ney1),
  track("oud", oud1),
  track("oudlow", "D2 - - - - - - - - - - - - - - - | D2 - - - - - - - - - - - - - - - | G2 - - - - - - - - - - - - - - - | D2 - - - - - - - - - - - - - - - | D2 - - - - - - - - - - - - - - - | D2 - - - - - - - - - - - - - - - | C2 - - - - - - - - - - - - - - - | D2 - - - - - - - - - - - - - - -"),
  track("dum", maqsum), track("tak", taks), track("jingle", ". . x . . . x . . . . . x . x .", { vol: 0.6 }))

// battle: faster, a driving oud ostinato and an urgent ney
const ost = "D3 D3 Eb3 D3 . D3 F#3 G3 A3 . G3 F#3 Eb3 . D3 ."
const ney2 = mel([
  [7, "-", "-", "-", 8, "-", 7, "-", 6, "-", 5, "-", 4, "-", "-", "-"],
  [5, "-", 4, "-", 3, "-", 2, "-", 3, "-", 4, "-", "-", "-", null, null],
  [7, "-", 8, "-", 9, "-", 10, "-", 9, "-", 8, "-", 7, "-", "-", "-"],
  [6, "-", 5, "-", 4, "-", 2, "-", 1, "-", 0, "-", "-", "-", null, null]])
song("battle_theme", { bpm: 132, vol: 0.75, fx: [reverb({ size: 0.45, mix: 0.16 }), limiter({ ceiling: 0.9 })] },
  track("oud", Array(8).fill(ost).join(" | ")), track("ney", ney2 + " | " + Array(4).fill(Array(16).fill(".").join(" ")).join(" | ")),
  track("oudlow", Array(2).fill("D2 - - - - - - - D2 - - - - - - - | D2 - - - - - - - C2 - - - - - - - | D2 - - - - - - - D2 - - - - - - - | Bb1 - - - C2 - - - D2 - - - - - - -").join(" | ")),
  track("dum", "x . . x . . x . x . . . x . . ."), track("tak", ". . x . x . . x . x x . . x x ."),
  track("jingle", "x . x . x . x . x . x . x . x .", { vol: 0.7 }))
