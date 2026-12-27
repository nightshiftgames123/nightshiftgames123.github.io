// Second sound bank for Banners of the Rightly Guided: battle, work and notices.
// A family: darbuka taps for orders, oud-like plucks in a Hijaz mode for notices,
// a low horn for the enemy's approach. No voices.

// --- parts
inst("_oud", (f, d, acc) => [
  tone({ wave: "fm", fm: { ratio: 2, index: 2.2, decay: 0.18 }, freq: f, dur: 0.05, env: [0.002, 0.25, 0.15, 0.35], vol: 0.55 }),
  tone({ wave: "triangle", freq: f * 2, dur: 0.03, env: [0.001, 0.08, 0.0, 0.08], vol: 0.12 }),
  noise({ color: "white", dur: 0.012, env: [0.0005, 0.01, 0, 0.01], filter: { type: "hp", cutoff: 3000 }, vol: 0.12 }),
])
const pluck = (note, t = 0, v = 1) => at(t,
  tone({ wave: "fm", fm: { ratio: 2, index: 2.2, decay: 0.18 }, freq: note, dur: 0.05, env: [0.002, 0.25, 0.15, 0.35], vol: 0.55 * v }),
  tone({ wave: "triangle", freq: note, dur: 0.03, env: [0.001, 0.1, 0.0, 0.1], vol: 0.18 * v }),
  noise({ color: "white", dur: 0.012, env: [0.0005, 0.01, 0, 0.01], filter: { type: "hp", cutoff: 3000 }, vol: 0.1 * v }))

// darbuka: "dum" (low, centre) and "tek" (high, rim)
sfx("dum", { vol: 0.55 },
  tone({ wave: "sine", freq: 150, to: 92, slide: 0.12, dur: 0.05, env: [0.001, 0.12, 0.0, 0.12] }),
  noise({ color: "pink", dur: 0.02, env: [0.001, 0.02, 0, 0.02], filter: { type: "lp", cutoff: 1400 }, vol: 0.35 }))
sfx("tek", { vol: 0.45 },
  tone({ wave: "sine", freq: 720, to: 640, dur: 0.02, env: [0.0005, 0.04, 0, 0.04], vol: 0.5 }),
  noise({ color: "white", dur: 0.02, env: [0.0005, 0.025, 0, 0.03], filter: { type: "bp", cutoff: 4200, q: 1.2 }, vol: 0.6 }))
// select = tek; order = tek-dum; attack order = dum-tek-tek
sfx("select", { base: "tek" })
sfx("order", { vol: 0.9 }, play("tek"), at(0.07, play("dum")))
sfx("order_atk", { vol: 0.95 }, play("dum"), at(0.08, play("tek")), at(0.14, play("tek", { pitch: 1 })))

// notices (Hijaz on D: D Eb F# G A Bb C)
sfx("built", { vol: 0.5, fx: [reverb({ mix: 0.18 })] }, pluck("D4"), pluck("F#4", 0.09), pluck("A4", 0.18), pluck("D5", 0.27, 0.9))
sfx("ready", { vol: 0.45, fx: [reverb({ mix: 0.15 })] }, pluck("A4"), pluck("D5", 0.08))
sfx("research", { vol: 0.5, fx: [reverb({ mix: 0.2 })] }, pluck("D4"), pluck("Eb4", 0.08), pluck("F#4", 0.16), pluck("G4", 0.24), pluck("A4", 0.34, 1.1))
sfx("nope", { vol: 0.42 }, pluck("Eb3"), pluck("D3", 0.09, 0.8))

// battle
// Hits are built from noise, wood and leather. No tuned metal tones: those ring like bells.
// a thump of weight behind the blow, a knock of wood, and the bite of an edge
const thump = (t, f, v) => at(t,
  tone({ wave: "sine", freq: f, to: f * 0.5, slide: 0.05, dur: 0.02, env: [0.001, 0.055, 0, 0.04], vol: 0.4 * v }),
  noise({ color: "pink", dur: 0.04, env: [0.0008, 0.05, 0, 0.04], filter: { type: "bp", from: 620, to: 300, q: 0.7 }, vol: 1.3 * v }));
const knock = (t, f, v) => at(t,
  noise({ color: "pink", dur: 0.035, env: [0.0005, 0.04, 0, 0.035], filter: { type: "bp", from: f * 1.7, to: f * 1.1, q: 1.3 }, vol: 3 * v }));
const edge = (t, f, v, len = 0.03) => at(t,
  noise({ color: "white", dur: len, env: [0.001, len, 0, len * 0.6], filter: { type: "bp", from: f, to: f * 0.55, q: 0.9 }, vol: 0.9 * v }));
sfx("clash1", { vol: 0.9 }, thump(0, 150, 1), knock(0, 620, 1), edge(0, 3000, 0.5))               // blade on a wooden shield
sfx("clash2", { vol: 0.95 }, edge(0, 4200, 0.9, 0.055), knock(0.012, 900, 0.7), thump(0.01, 130, 0.6)) // blade scraping along blade
sfx("clash3", { vol: 0.85 }, thump(0, 115, 1.2), knock(0.004, 420, 0.8), edge(0.002, 2200, 0.35))   // a blow on leather and mail
sfx("clash4", { vol: 1 }, knock(0, 760, 0.9), thump(0.004, 170, 0.8), edge(0, 3400, 0.4), knock(0.05, 540, 0.45)) // shield against shield
// a press of men, heard now and then under the single blows
const MELEE = [[0.06, 0], [0.2, 2], [0.31, 1], [0.5, 3], [0.62, 0], [0.8, 2], [0.93, 1], [1.13, 0], [1.24, 3], [1.45, 2]];
sfx("battle", { vol: 0.7, fx: [reverb({ size: 0.35, mix: 0.08 }), limiter()] },
  noise({ color: "brown", dur: 1.4, env: [0.2, 0.4, 0.6, 0.5], filter: { type: "lp", cutoff: 420 }, vol: 0.45 }),
  ...MELEE.map(([t, k], i) => at(t, play("clash" + (k + 1), { vol: 0.65 + (i * 7 % 4) * 0.12, pitch: (i * 5 % 5) - 2, pan: ((i * 3 % 7) - 3) * 0.18 }))))
sfx("bow", { vol: 0.75 },
  tone({ wave: "triangle", freq: 210, to: 160, dur: 0.05, env: [0.001, 0.08, 0, 0.1], vol: 0.6 }),
  at(0.02, noise({ color: "pink", dur: 0.22, env: [0.02, 0.1, 0.4, 0.08], filter: { type: "bp", from: 2400, to: 900, q: 1.5 }, vol: 0.5 })))
sfx("thud", { vol: 0.4 },
  tone({ wave: "sine", freq: 120, to: 70, dur: 0.04, env: [0.001, 0.07, 0, 0.06] }),
  noise({ color: "brown", dur: 0.04, env: [0.001, 0.04, 0, 0.04], filter: { type: "lp", cutoff: 900 }, vol: 0.6 }))
const hoof = (t, v = 1) => at(t,
  tone({ wave: "sine", freq: 95, to: 60, dur: 0.03, env: [0.001, 0.05, 0, 0.05], vol: 0.7 * v }),
  noise({ color: "brown", dur: 0.03, env: [0.001, 0.035, 0, 0.03], filter: { type: "lp", cutoff: 1200 }, vol: 0.55 * v }))
sfx("hooves", { vol: 0.42 }, hoof(0), hoof(0.09, 0.8), hoof(0.17, 0.9), hoof(0.36), hoof(0.45, 0.8), hoof(0.53, 0.9))
sfx("fall", { vol: 0.6 },
  noise({ color: "brown", dur: 0.18, env: [0.004, 0.12, 0.2, 0.12], filter: { type: "lp", from: 900, to: 200 } }),
  tone({ wave: "sine", freq: 80, to: 45, dur: 0.12, env: [0.002, 0.1, 0, 0.1], vol: 0.6 }))

// work
sfx("chop1", { vol: 0.7 },
  tone({ wave: "triangle", freq: 330, to: 230, dur: 0.03, env: [0.0005, 0.06, 0, 0.06], vol: 0.6 }),
  noise({ color: "pink", dur: 0.04, env: [0.0005, 0.04, 0, 0.05], filter: { type: "bp", cutoff: 1500, q: 1 }, vol: 0.7 }))
sfx("chop2", { base: "chop1", pitch: -2 })
sfx("mine1", { vol: 0.5 },
  noise({ color: "white", dur: 0.015, env: [0.0005, 0.018, 0, 0.015], filter: { type: "bp", from: 3200, to: 1800, q: 1 }, vol: 0.7 }),
  noise({ color: "pink", dur: 0.03, env: [0.0005, 0.03, 0, 0.02], filter: { type: "bp", cutoff: 1100, q: 1.2 }, vol: 2 }),
  tone({ wave: "sine", freq: 210, to: 120, dur: 0.02, env: [0.0005, 0.04, 0, 0.03], vol: 0.35 }),
  at(0.045, noise({ color: "pink", dur: 0.03, env: [0.002, 0.03, 0, 0.03], filter: { type: "bp", cutoff: 1500, q: 0.8 }, vol: 0.3 })))
sfx("mine2", { base: "mine1", pitch: -3 })
sfx("hammer", { vol: 0.6 },
  tone({ wave: "triangle", freq: 260, to: 200, dur: 0.02, env: [0.0005, 0.05, 0, 0.05], vol: 0.6 }),
  noise({ color: "brown", dur: 0.03, env: [0.0005, 0.03, 0, 0.03], filter: { type: "lp", cutoff: 2000 }, vol: 0.6 }),
  at(0.24, tone({ wave: "triangle", freq: 250, to: 190, dur: 0.02, env: [0.0005, 0.05, 0, 0.05], vol: 0.5 })),
  at(0.24, noise({ color: "brown", dur: 0.03, env: [0.0005, 0.03, 0, 0.03], filter: { type: "lp", cutoff: 2000 }, vol: 0.5 })))

// sieges
sfx("crash", { vol: 0.62, fx: [reverb({ mix: 0.2, size: 0.7 })] },
  noise({ color: "brown", dur: 0.7, env: [0.003, 0.25, 0.35, 0.6], filter: { type: "lp", from: 2600, to: 160 } }),
  noise({ color: "pink", dur: 0.12, env: [0.001, 0.08, 0.1, 0.1], filter: { type: "bp", cutoff: 1800, q: 0.8 }, vol: 0.6 }),
  tone({ wave: "sine", freq: 70, to: 34, dur: 0.5, env: [0.003, 0.3, 0.2, 0.4], vol: 0.7 }),
  at(0.18, noise({ color: "pink", dur: 0.05, env: [0.001, 0.04, 0, 0.05], filter: { type: "bp", cutoff: 1200 }, vol: 0.35 })),
  at(0.31, noise({ color: "pink", dur: 0.05, env: [0.001, 0.04, 0, 0.05], filter: { type: "bp", cutoff: 900 }, vol: 0.28 })))

// the enemy marches: a low horn over two drum strokes
sfx("horn", { vol: 0.55, fx: [reverb({ mix: 0.3, size: 0.8 })] },
  tone({ wave: "fm", fm: { ratio: 1, index: 2.6 }, freq: "A2", to: "D3", slide: 0.25, dur: 1.15, env: [0.12, 0.2, 0.8, 0.5], vibrato: { rate: 4.5, depth: 0.12, delay: 0.5 }, vol: 0.6, filter: { type: "lp", cutoff: 1600 } }),
  tone({ wave: "saw", freq: "D2", dur: 1.15, env: [0.15, 0.2, 0.6, 0.5], vol: 0.18, filter: { type: "lp", cutoff: 500 } }),
  play("dum", { pitch: -7, vol: 1.2 }), at(0.55, play("dum", { pitch: -7, vol: 1.2 })))

// running water, for maps with a river (loops)
sfx("river", { dur: 6, loop: true, vol: 1.4 },
  noise({ color: "pink", dur: 6.5, filter: { type: "bp", cutoff: 900, q: 0.6 }, tremolo: { rate: 0.35, depth: 0.25 }, vol: 0.5 }),
  noise({ color: "white", dur: 6.5, filter: { type: "hp", cutoff: 3500 }, tremolo: { rate: 1.7, depth: 0.5 }, vol: 0.08 }))

bank("sfx2", ["select", "order", "order_atk", "built", "ready", "research", "nope", "clash*", "battle", "bow", "thud", "hooves", "fall", "chop*", "mine*", "hammer", "crash", "horn", "river"])
