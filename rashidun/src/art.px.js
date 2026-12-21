// Art for "Banners of the Rightly Guided" — no person is ever depicted with a face.
pal({
  k: "#1a1420", K: "#3a2c34",
  s: "#e8cf96", S: "#cfae6c", d: "#a8834c", D: "#7a5a36",      // sand
  g: "#8fae5a", G: "#5f8a46", h: "#3f6238",                    // fertile
  w: "#3e7aa8", W: "#2b5a86", v: "#1f3f66", f: "#7fb3d1",        // water
  m: "#9c7652", M: "#6e5038", n: "#c9a57a",                    // mountain
  c: "#efe4c8", C: "#c9b996", e: "#8f8270",                    // stone / plaster
  t: "#f4f0e6", b: "#101010", y: "#e8b83a", Y: "#a8781c",        // banner colours
  p: "#6b3f8a", P: "#45275e", r: "#b2353a", R: "#7a2028", q: "#8a8a8a", Q: "#5a5a5a",
  u: "#2a2440", U: "#4a3a66", o: "#e9895a", O: "#b85a48", l: "#fff3c4",
})
ramps("kDdSs", "khGg", "vWwf", "KMmn", "eCc", "Yyl", "PpU", "Rr", "Qq", "uUOo")

// --------- geography ---------
const X = (lon) => Math.round((lon - 28) * 16), Y = (lat) => Math.round((38 - lat) * 16)
const P = (pts) => pts.flatMap(([a, b]) => [X(a), Y(b)])
const med = [[28,31.0],[29.9,31.2],[30.4,31.5],[31.8,31.55],[32.3,31.3],[32.6,31.1],[33.8,31.15],[34.4,31.5],[34.75,32.05],[34.95,32.8],[35.2,33.3],[35.5,33.9],[35.8,34.45],[35.85,35.5],[35.95,36.3],[36.15,36.6],[35.6,36.8],[34.6,36.8],[34,36.3],[32.8,36.1],[32,36.5],[30.6,36.8],[29.6,36.2],[28,36.7]]
const cyprus = [[32.3,34.7],[33,34.6],[34,35.0],[34.6,35.7],[33.5,35.4],[32.3,35.1]]
const south = [[32.55,29.95],[33.6,28.5],[34.25,27.75],[34.65,28.2],[34.9,29.5],[35.0,29.45],[35.2,28.0],[36.45,26.2],[38.05,24.1],[39.15,21.5],[40,20.3],[41.5,18.5],[42.55,16.9],[42.9,14.8],[43.25,13.3],[43.5,12.65],[45.0,12.8],[48,14],[49.1,14.5],[52.2,15.6],[55.0,17.0],[56.8,18.2],[57.8,19.0],[58,20],[58,12],[43.0,12],[42.7,13.0],[41.2,14.0],[39.5,15.6],[38.6,18],[37.2,19.6],[37.2,21],[35.5,23.9],[33.8,27.2],[32.6,29.9]]
const gulf = [[48.0,30.0],[47.9,29.4],[48.5,28.0],[49.6,27.0],[50.2,26.4],[50.8,25.5],[51.2,26.15],[51.6,25.3],[51.6,24.3],[54.4,24.3],[55.3,25.3],[56.0,25.8],[56.4,26.4],[56.3,25.4],[56.75,24.35],[58,23.9],[58,25.6],[57.0,25.7],[56.3,27.2],[54,26.6],[52.6,27.4],[51.3,28.0],[50.8,28.9],[50.3,29.9],[49.5,30.0],[48.8,30.4]]
const caspian = [[49,38],[49.0,37.5],[49.9,37.4],[50.4,37.1],[51.5,36.8],[53,36.9],[54,37.3],[54,38]]
const nile = [[32.5,12],[32.6,15.6],[33.5,17.5],[31.5,18.5],[30.5,20.5],[31.8,22],[32.9,24.1],[32.7,26.1],[31.2,27.2],[30.8,28],[31.3,29],[31.25,30.05]]
const euph = [[38.5,38],[38.3,37],[38.0,36.8],[39.0,35.95],[40.15,35.33],[40.9,34.45],[42.8,33.65],[43.3,33.4],[43.8,33.35],[44.4,32.5],[44.4,32.05],[45.3,31.3],[46.25,31.05],[47.43,31.0],[47.8,30.5],[48.5,29.95]]
const tigr = [[40,38],[40.2,37.9],[41.5,37.3],[43.13,36.34],[43.7,34.6],[43.9,34.2],[44.4,33.3],[44.58,33.09],[45.8,32.5],[47.15,31.8],[47.43,31.0]]
const zagros = [[44,38],[46.5,38],[48.5,35.5],[50.5,33],[53,30.5],[56.5,28.3],[58,28],[58,27.2],[55,27.4],[53,27.8],[51,29.6],[49,31.4],[47,33.6],[45.3,35.5],[43.8,37.2]]
const taurus = [[31,38],[41,38],[41,37.4],[38,37.2],[36.6,37.0],[34,36.9],[31,37.2]]
const sarawat = [[35.6,28.6],[36.7,28.2],[38.6,25.2],[40.4,22.4],[41.6,20.0],[43.4,17.2],[44.6,14.0],[45.2,13.2],[44.2,13.2],[43.2,14.6],[42.4,17.2],[40.6,19.8],[39.6,21.8],[38.4,24],[36.8,26.4]]
const fertile = (c) => {            // a band along a river
  return (pts, w) => { for (let i = 1; i < pts.length; i++) c.line(X(pts[i-1][0]), Y(pts[i-1][1]), X(pts[i][0]), Y(pts[i][1]), "G", w) }
}
const river = (c, pts, col = "w") => { for (let i = 1; i < pts.length; i++) c.line(X(pts[i-1][0]), Y(pts[i-1][1]), X(pts[i][0]), Y(pts[i][1]), col, 2) }

sprite("_peak", `
  ..n..
  .nmM.
  nmmMM`)
sprite("_peak2", `
  ...n...
  ..nmM..
  .nmmMM.
  nmmmMMM`)
group("_peaks", ["_peak", "_peak2", "_peak2"])
sprite("_dune", `
  ..SSs.
  .SSdds
  SSdddd`)
sprite("_tuft", `
  .g.
  gGg`)
sprite("_wave", `
  .ff.
  f..f`)

scene("map", { w: 480, h: 416, bg: "s" },
  layer("tone", grad(0, 0, 480, 416, "sS", "v", 0.6)),
  layer("fertile", (c) => {
    const f = fertile(c)
    f(euph.slice(4), 14); f(tigr.slice(3), 12); f(nile.slice(9), 8)
    c.poly(P([[30.0,31.25],[31.25,30.05],[32.2,31.2]]), "G")          // delta
    c.poly(P([[34.4,31.5],[35.3,30.9],[36.4,32.4],[37.2,34.6],[36.6,36.6],[35.95,36.3],[35.6,33.9],[34.95,32.8]]), "G") // Levant coast
    c.poly(P([[46.5,31.5],[47.6,31.4],[48.6,30.2],[47.6,30.2]]), "G")  // marshes
  }),
  layer("highlands", (c) => { c.poly(P(zagros), "m"); c.poly(P(taurus), "m"); c.poly(P(sarawat), "n") }),
  layer("peaks", scatter("_peaks", 0, 0, 480, 416, 260, { on: "m", below: true })),
  layer("dunes", scatter("_dune", X(39), Y(29.2), 90, 40, 26, { on: "sS", below: true }),
    scatter("_dune", X(45), Y(22.5), 170, 90, 70, { on: "sS", below: true })),
  layer("tufts", scatter("_tuft", 0, 0, 480, 416, 120, { on: "G", below: true })),
  layer("sea", (c) => { for (const s of [med, south, gulf, caspian]) c.poly(P(s), "W"); c.poly(P(cyprus), "S") }),
  layer("shallows", (c) => {
    // a lighter rim along every shore: water pixel next to land
    const water = []
    for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) if (c.is(x, y, "W")) {
      for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1],[2,0],[-2,0],[0,2],[0,-2]]) {
        const X2 = x + dx, Y2 = y + dy
        if (X2 >= 0 && Y2 >= 0 && X2 < c.w && Y2 < c.h && !c.is(X2, Y2, "Wwv")) { water.push([x, y]); break }
      }
    }
    for (const [x, y] of water) c.px(x, y, "w")
  }),
  layer("waves", scatter("_wave", 0, 0, 480, 416, 90, { on: "W", clip: true })),
  layer("rivers", (c) => { river(c, euph); river(c, tigr); river(c, nile)
    river(c, [[31.25,30.05],[30.4,31.45]]); river(c, [[31.25,30.05],[31.8,31.5]]) }),
)

// --------- map icons (16px) ---------
sprite("city", { outline: "k" }, `
  ..c.c.c..c.c.c..
  ..cccccccccccc..
  ..cCCcCCCCcCCc..
  c.cCCCCCCCCCCc.c
  cccCCCCCCCCCCccc
  cCcCCCcccCCCCcCc
  cCcCCcKKKcCCCcCc
  cCcCCKKKKKCCCcCc
  cCcCCKKKKKCCCcCc
  eeeeeeeeeeeeeeee`, light([0, 0, 6, 10], 1, 0.5))

sprite("town", { outline: "k" }, `
  .....cc.........
  ....cccc...cc...
  ....CCCC..cccc..
  .cc.CKCC..CCCC..
  cccc.CCCcccCKC..
  CCCCccccccCCCC..
  CKCCCCKCCCCCCC..
  CCCCCCCCKCCCCC..
  eeeeeeeeeeeeee..`)

sprite("arch", { outline: "k" }, `
  ......cccccc......
  ....ccCCCCCCcc....
  ...cCCC....CCCc...
  ..cCC........CCc..
  .cCC..........CCc.
  .cC............Cc.
  cCC............CCc
  cCC............CCc
  cCC............CCc
  eee............eee`)

sprite("fort", { outline: "k" }, `
  c.c..........c.c
  ccc..........ccc
  cCc.c.c.c.c.cCc.
  cCcccccccccccCc.
  cCcCCCCCCCCCcCc.
  cCcCCCKKKCCCcCc.
  cCcCCKKKKKCCcCc.
  eeeeeeeeeeeeeee.`)

sprite("mosque", { outline: "k" }, `
  ..c.............
  .ccc............
  .cCc............
  .cCc............
  .cCccccccccccc..
  .cCcCCCCCCCCCc..
  .cCcCKCCKCCKCc..
  .cCcCKCCKCCKCc..
  .cCcCCCCCCCCCc..
  eeeeeeeeeeeeee..`)

sprite("palm", { outline: "k" }, `
  ..g...g...
  .gGg.gGg..
  g..GgG..g.
  ..gGDGg...
  .G..D..G..
  ....D.....
  ....D.....
  ...DD.....
  ...D......`)

sprite("tents", { outline: "k" }, `
  .....d..........
  ....dSd.........
  ...dSSSd...d....
  ..dSSSSSd.dSd...
  .dSSSKSSSdSSSd..
  dSSSKKKSSSSKSSd.
  DDDDDDDDDDDDDDD.`)

// banners: a pole and cloth, shown above armies. Never a figure.
const flag = (cloth, mark) => [
  vline(0, 0, 16, "D"), px(0, 0, "y"),
  rect(1, 1, 10, 7, cloth), ...mark ]
sprite("banner_caliphate", { w: 12, h: 16, outline: "k" }, ...flag("b", [hline(2, 3, 8, "t"), hline(3, 5, 6, "t")]))
sprite("banner_liwa", { w: 12, h: 16, outline: "k" }, ...flag("t", [hline(2, 3, 8, "e"), hline(3, 5, 6, "e")]))
sprite("banner_persia", { w: 12, h: 16, outline: "k" }, ...flag("p", [rect(4, 2, 4, 4, "y"), px(5, 3, "r"), px(6, 4, "r"), hline(1, 7, 10, "y")]))
sprite("banner_rome", { w: 12, h: 16, outline: "k" }, ...flag("r", [ring(6, 4, 2, "y"), px(6, 4, "y"), hline(1, 7, 10, "R")]))
sprite("banner_ridda", { w: 12, h: 16, outline: "k" }, ...flag("q", [line(2, 2, 9, 6, "Q"), line(2, 6, 9, 2, "Q")]))

// a mounted rider as a dark silhouette, viewed side-on: a token, not a portrait
sprite("camel", { outline: "k" }, `
  ...........b....
  .....DD...bbb...
  ....DDDD..bb....
  ...DDDDDDDD.....
  ..DDDDDDDDD.....
  .D.DDDDDDD......
  ...D.D..D.D.....
  ...D.D..D.D.....
  ...D.D..D.D.....`)
sprite("horse", { outline: "k" }, `
  ......b.........
  .....bbb....MM..
  ......b....MMM..
  ..MMMMMMMMMMM...
  .MMMMMMMMMMM....
  M.MMMMMMMM......
  ..M.M...M.M.....
  ..M.M...M.M.....`)

sprite("coin", { w: 10, h: 10 }, circ(4, 4, 4, "Y"), circ(4, 4, 3, "y"), vline(4, 2, 5, "Y"), px(3, 2, "l"))
sprite("scroll", { outline: "k" }, `
  .cccccccc.
  CccccccccC
  .cKKKKKKc.
  .cccccccc.
  .cKKKKKcc.
  .cccccccc.
  .cKKKKKKc.
  CccccccccC
  .CCCCCCCC.`)

// --------- title backdrop: dusk over the desert, a caravan in silhouette ---------
sprite("_camel_sil", `
  ..........u.
  ....uu...uuu
  ...uuuu..uu.
  ..uuuuuuuu..
  .uuuuuuuuu..
  u.u.u..u.u..
  ..u.u..u.u..
  ..u.u..u.u..`)
sprite("_palm_sil", `
  .u...u.....u.
  uu..uuu...uu.
  ..uuu.uu.uu..
  .u...uuuu..u.
  u....uu.u...u
  .....u.......
  .....u.......
  ....uu.......
  ....u........
  ....u........
  ...uu........
  ...u.........`)
scene("title", { w: 240, h: 135, bg: "o" },
  layer("sky", grad(0, 0, 240, 100, "uUOol", "v", 0.7)),
  layer("moon", circ(190, 24, 7, "l"), circ(193, 22, 7, "U")),
  layer("stars", (c) => { const r = c.rng(7); for (let i = 0; i < 26; i++) c.px(Math.floor(r() * 240), Math.floor(r() * 40), "l") }),
  layer("far", (c) => { for (let x = 0; x < 240; x++) c.vline(x, 92 + Math.round(4 * Math.sin(x / 19) + 2 * Math.sin(x / 7)), 50, "O") }),
  layer("near", (c) => { for (let x = 0; x < 240; x++) c.vline(x, 108 + Math.round(5 * Math.sin(x / 27 + 1)), 40, "D") }),
  layer("caravan", stamp("_camel_sil", 60, 92), stamp("_camel_sil", 76, 93), stamp("_camel_sil", 92, 92), stamp("_camel_sil", 108, 94)),
  layer("palms", stamp("_palm_sil", 8, 96), stamp("_palm_sil", 22, 100, { flip: "x" }), stamp("_palm_sil", 206, 99)),
)
