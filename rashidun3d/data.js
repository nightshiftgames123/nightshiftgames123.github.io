// Data for "Banners of the Rightly Guided: Real-Time".
// The Prophet ﷺ and the other prophets are never shown. Each commander carries his own banner (rāya),
// which strengthens and heals the troops around him.

export const SRC = {
  tabari: "al-Ṭabarī, Tārīkh al-Rusul wa al-Mulūk",
  ibnkathir: "Ibn Kathīr, al-Bidāya wa al-Nihāya",
  baladhuri: "al-Balādhurī, Futūḥ al-Buldān",
  bukhari: "Ṣaḥīḥ al-Bukhārī",
  muwatta: "al-Muwaṭṭaʾ of Imām Mālik",
};

export const TEAMS = {
  player: { name: "The Caliphate", color: "#2f9e54", css: "#45c06c" },
  ridda: { name: "Banū Ḥanīfa", color: "#c2652a", css: "#e88a4a" },
  rome: { name: "Eastern Rome", color: "#b0303a", css: "#e05058" },
  persia: { name: "Sasanian Persia", color: "#6a3a90", css: "#a070d0" },
};

// cost: f = food (dates and grain), w = wood, g = gold
export const UNITS = {
  worker:      { name: "Worker", model: "worker", hp: 40, speed: 4.2, atk: 3, range: 1.3, cd: 1.3, armor: 0, cost: { f: 50 }, time: 9, pop: 1, kind: "inf", hot: "Q",
                 tip: "Gathers dates, wood and gold, and builds." },
  spearman:    { name: "Spearman", model: "spearman", hp: 75, speed: 4.0, atk: 7, range: 1.7, cd: 1.3, armor: 1, cost: { f: 40, w: 20 }, time: 10, pop: 1, kind: "inf", bonus: { cav: 2.2 }, hot: "Q",
                 tip: "Cheap and steady. Strong against cavalry and elephants." },
  swordsman:   { name: "Swordsman", model: "swordsman", hp: 95, speed: 4.0, atk: 10, range: 1.4, cd: 1.2, armor: 2, cost: { f: 60, g: 25 }, time: 12, pop: 1, kind: "inf", hot: "W",
                 tip: "Armoured infantry for the front line." },
  archer:      { name: "Archer", model: "archer", hp: 45, speed: 4.2, atk: 6, range: 15, cd: 1.7, armor: 0, cost: { w: 35, g: 20 }, time: 10, pop: 1, kind: "inf", ranged: true, bonus: { inf: 1.3 }, hot: "Q",
                 tip: "Shoots from range. Arab archers were famous: at al-Anbār they aimed at the eyes." },
  cavalry:     { name: "Horseman", model: "cavalry", hp: 125, speed: 7.2, atk: 11, range: 1.9, cd: 1.4, armor: 1, cost: { f: 70, g: 50 }, time: 14, pop: 2, kind: "cav", bonus: { ranged: 1.6 }, hot: "Q", scale: 1,
                 tip: "Fast. Rides down archers." },
  camel_rider: { name: "Camel rider", model: "camel_rider", hp: 115, speed: 6.4, atk: 10, range: 1.7, cd: 1.3, armor: 1, cost: { f: 60, g: 35 }, time: 13, pop: 2, kind: "cav", bonus: { cav: 1.6, ele: 1.8 }, hot: "W",
                 tip: "Horses fear camels. Strong against horsemen and elephants." },
  // commanders: one of each, not trainable. If one falls in battle he is carried from the field, wounded.
  khalid:      { name: "Khālid ibn al-Walīd", model: "khalid", hp: 460, speed: 7.0, atk: 18, range: 1.9, cd: 1.2, armor: 3, pop: 0, kind: "cav", hero: true, aura: 14,
                 tip: "Sayf Allāh, the Sword of Allah. Troops near his rāya fight harder and slowly heal." },
  abu_ubayda:  { name: "Abū ʿUbayda ibn al-Jarrāḥ", model: "abu_ubayda", hp: 420, speed: 6.8, atk: 15, range: 1.9, cd: 1.2, armor: 3, pop: 0, kind: "cav", hero: true, aura: 17,
                 tip: "“Every nation has its trustworthy one, and the trustworthy one of this nation is Abū ʿUbayda” (al-Bukhārī). His rāya reaches further." },
  qaqa:        { name: "al-Qaʿqāʿ ibn ʿAmr", model: "qaqa", hp: 440, speed: 7.0, atk: 16, range: 2.0, cd: 1.3, armor: 3, pop: 0, kind: "cav", hero: true, aura: 14, bonus: { ele: 2 },
                 tip: "Abū Bakr said an army with al-Qaʿqāʿ in it would not be defeated (al-Ṭabarī). Deadly against elephants." },
  numan:       { name: "al-Nuʿmān ibn Muqarrin", model: "numan", hp: 430, speed: 6.9, atk: 16, range: 2.0, cd: 1.25, armor: 3, pop: 0, kind: "cav", hero: true, aura: 16,
                 tip: "Of Muzayna. He waited to attack until the sun declined and the winds blew, as he had seen the Prophet ﷺ do (al-Bukhārī)." },
  sad:         { name: "Saʿd ibn Abī Waqqāṣ", model: "sad", hp: 320, speed: 3.9, atk: 14, range: 16, cd: 1.5, armor: 2, pop: 0, kind: "inf", hero: true, aura: 14, ranged: true,
                 tip: "“I was the first of the Arabs to shoot an arrow in the path of Allah” (al-Bukhārī). Too ill to ride at al-Qādisiyya, he fights on foot." },
  // enemies
  ridda:       { name: "Ḥanīfa warrior", model: "ridda", hp: 80, speed: 4.0, atk: 8, range: 1.5, cd: 1.25, armor: 1, cost: 60, pop: 1, kind: "inf" },
  roman:       { name: "Roman infantry", model: "roman", hp: 85, speed: 3.8, atk: 8, range: 1.7, cd: 1.3, armor: 2, cost: 65, pop: 1, kind: "inf", bonus: { cav: 1.6 } },
  cataphract:  { name: "Cataphract", model: "cataphract", hp: 170, speed: 6.0, atk: 13, range: 1.9, cd: 1.5, armor: 3, cost: 140, pop: 2, kind: "cav" },
  persian:     { name: "Persian infantry", model: "persian", hp: 75, speed: 3.9, atk: 8, range: 1.7, cd: 1.3, armor: 1, cost: 55, pop: 1, kind: "inf" },
  elephant:    { name: "War elephant", model: "elephant", hp: 420, speed: 3.4, atk: 18, range: 2.6, cd: 2.0, armor: 3, cost: 260, pop: 3, kind: "ele", splash: 2.5 },
};

export const BUILDINGS = {
  town_center: { name: "Dār al-Imāra", model: "town_center", hp: 1600, size: 8, pop: 10, drop: true, cost: { w: 300, g: 100 }, time: 60, trains: ["worker"], hot: "T",
                 tip: "Seat of the governor. Trains workers; gatherers bring goods here." },
  house:       { name: "House", model: "house", hp: 400, size: 4, pop: 5, cost: { w: 40 }, time: 15, hot: "H", tip: "+5 population." },
  farm:        { name: "Field", model: "farm", hp: 200, size: 5, cost: { w: 50 }, time: 10, food: true, hot: "F", tip: "Grain that never runs out, gathered slowly." },
  barracks:    { name: "Barracks", model: "barracks", hp: 800, size: 6, cost: { w: 120 }, time: 25, trains: ["spearman", "swordsman"], hot: "B", tip: "Trains spearmen and swordsmen." },
  range:       { name: "Archery range", model: "range", hp: 700, size: 6, cost: { w: 120 }, time: 25, trains: ["archer"], hot: "A", tip: "Trains archers." },
  stable:      { name: "Stable", model: "stable", hp: 800, size: 6, cost: { w: 140, f: 40 }, time: 30, trains: ["cavalry", "camel_rider"], hot: "S", tip: "Trains horsemen and camel riders." },
  watchtower:  { name: "Watchtower", model: "watchtower", hp: 650, size: 3, cost: { w: 80, g: 30 }, time: 20, atk: 6, range: 16, cd: 1.6, ranged: true, hot: "V",
                 tip: "A mud-brick burj. Its archers shoot at enemies in range." },
  storehouse:  { name: "Storehouse", model: "storehouse", hp: 500, size: 4, drop: true, cost: { w: 100 }, time: 18, hot: "D",
                 tip: "A makhzan near distant palms, trees or mines: gatherers bring their loads here." },
  market:      { name: "Market", model: "market", hp: 600, size: 6, cost: { w: 150, f: 50 }, time: 30, trades: ["f>g", "w>g", "g>f", "g>w"], hot: "K",
                 tip: "A sūq. Trade food and wood for gold, or gold for food and wood." },
  forge:       { name: "Forge", model: "forge", hp: 700, size: 5, cost: { w: 130, g: 40 }, time: 30, research: ["blades", "bows"], hot: "G",
                 tip: "The smiths' workshop. Better blades and bows for your soldiers." },
  mosque:      { name: "Mosque", model: "mosque", hp: 900, size: 7, cost: { w: 100, g: 50 }, time: 35, heal: 12, research: ["diwan", "armour"], hot: "M",
                 tip: "Heals troops nearby. Here you can set up the Dīwān and better armour." },
  // enemy strongholds and posts
  ridda_fort:  { name: "Garden of Death", model: "ridda_fort", hp: 3000, size: 9, enemyHQ: true },
  roman_fort:  { name: "Roman fortress", model: "roman_fort", hp: 3400, size: 10, enemyHQ: true },
  persian_palace: { name: "Persian camp palace", model: "persian_palace", hp: 3400, size: 10, enemyHQ: true },
  tent:        { name: "Camp tent", model: "tent", hp: 300, size: 3.4, enemyPost: true },
  // walls, gates and towers: gates let their own side through; towers shoot
  wall_mud:    { name: "Garden wall", model: "wall_mud", hp: 900, size: 4, wall: true },
  gate_mud:    { name: "Garden gate", model: "gate_mud", hp: 650, size: 4, wall: true, gate: true },
  tower_mud:   { name: "Wall tower", model: "tower_mud", hp: 1100, size: 4, wall: true, atk: 5, range: 14, cd: 1.9, ranged: true },
  wall_stone:  { name: "City wall", model: "wall_stone", hp: 1500, size: 4, wall: true },
  gate_stone:  { name: "City gate", model: "gate_stone", hp: 1000, size: 4, wall: true, gate: true },
  tower_stone: { name: "Wall tower", model: "tower_stone", hp: 1700, size: 4, wall: true, atk: 6, range: 16, cd: 1.7, ranged: true },
};

export const RESOURCES = {
  palm:     { name: "Date palm", models: ["palm_0", "palm_1", "palm_2"], res: "f", amount: 200, size: 1.6, rate: 1.0 },
  tamarisk: { name: "Tamarisk", models: ["tamarisk"], res: "w", amount: 160, size: 1.6, rate: 1.0 },
  orchard:  { name: "Orchard", models: ["orchard"], res: "f", amount: 180, size: 1.8, rate: 1.0 },
  oak:      { name: "Oak", models: ["oak"], res: "w", amount: 200, size: 1.8, rate: 1.0 },
  gold_mine:{ name: "Gold mine", models: ["gold_mine"], res: "g", amount: 1600, size: 4, rate: 0.8 },
};

export const RESEARCH = {
  diwan:  { name: "The Dīwān", cost: { f: 150, g: 100 }, time: 30, tip: "ʿUmar's register of stipends: gatherers work 20% faster.", src: [SRC.tabari] },
  armour: { name: "Mail from al-Yaman", cost: { f: 100, g: 150 }, time: 35, tip: "+2 armour for all your soldiers." },
  blades: { name: "Blades of the smiths", cost: { w: 100, g: 120 }, time: 35, tip: "+2 attack for your spearmen, swordsmen and riders." },
  bows:   { name: "Seasoned bows", cost: { w: 120, g: 80 }, time: 30, tip: "+2 attack for your archers and watchtowers." },
};
// what a land gives to the side that holds it
export const TRAITS = {
  gold:   { name: "Gold", tip: "gold is mined 25% faster here" },
  wood:   { name: "Timber", tip: "wood is cut 25% faster here" },
  dates:  { name: "Dates and grain", tip: "food is gathered 25% faster here" },
  well:   { name: "Well", tip: "your people slowly heal here" },
  high:   { name: "High ground", tip: "your soldiers here see farther and strike 15% harder" },
  halt:   { name: "Caravan halt", tip: "room for 10 more people" },
  stores: { name: "Enemy stores", tip: "the enemy raises troops 20% more slowly" },
};
// what a market gives: 100 of one good for the other
export const TRADES = {
  "f>g": { name: "Sell food", give: { f: 100 }, get: { g: 45 }, hot: "Q" }, "w>g": { name: "Sell wood", give: { w: 100 }, get: { g: 45 }, hot: "W" },
  "g>f": { name: "Buy food", give: { g: 70 }, get: { f: 100 }, hot: "E" }, "g>w": { name: "Buy wood", give: { g: 70 }, get: { w: 100 }, hot: "R" },
};

// Missions. Every briefing names its sources. Dates follow the most cited reports.
// Maps: x runs west to east, z runs north to south (north is up on the minimap), in metres, -110 to 110.
//   P: the Muslim camp; E: the enemy stronghold; army / rally: where each side's host stands at the start.
//   cuts: rivers, gorges, dry wadis and trenches, with their crossings (ford, bridge, dam, gap); ridges: mountains no army can climb;
//   hills: rises an army can climb; walls: a walled garden or city with named gates; labels: names written on the field.
export const MISSIONS = [
  {
    id: "yamama", title: "al-Yamāma", year: "11–12 AH · 633 CE", enemy: "ridda", hq: "ridda_fort",
    banners: [["Khālid ibn al-Walīd", "Sayf Allāh", "khalid"]],
    brief: `<p>The Ridda has spread across Arabia. In al-Yamāma, Banū Ḥanīfa follow <b>Musaylima</b>, who claims prophethood, and they gather a great army at <b>ʿAqrabāʾ</b>, at the edge of their fields in Wādī Ḥanīfa.</p>
      <p>Abū Bakr sends <b>Khālid ibn al-Walīd</b>. Before the march he commands his armies: do not kill women, children or the old, do not cut down fruit trees, and do not destroy inhabited places. Khālid camps on a sand ridge overlooking al-Yamāma.</p>
      <p><b>Goal:</b> break into Musaylima's walled garden and destroy it. Its gate is the weak point: when the gate was barred, al-Barāʾ ibn Mālik had himself lifted over the wall and opened it.</p>`,
    win: `<p>The walled garden where Banū Ḥanīfa made their last stand was later called the <b>Garden of Death</b>. Musaylima was killed. So many reciters of the Qurʾān were martyred that ʿUmar urged Abū Bakr to gather the Qurʾān into one book, and Zayd ibn Thābit was given the task.</p>`,
    src: [SRC.tabari, SRC.ibnkathir, SRC.bukhari + " (Faḍāʾil al-Qurʾān)", SRC.muwatta],
    start: { f: 250, w: 250, g: 100 }, startArmy: { spearman: 6, archer: 3, cavalry: 2 }, workers: 6,
    enemyArmy: { ridda: 14 }, ai: { units: ["ridda"], income: 9, firstWave: 210, every: 115, grow: 2 },
    map: {
      land: "najd", P: [-66, -60], rally: [-48, -42], E: [62, 58], army: [22, 24],
      hills: [{ at: [-64, -60], r: 34, h: 2.4 }, { at: [-74, 38], r: 26, h: 3 }],
      // the lands of this field: each reaches as far as it is the nearest. What a land gives is in TRAITS.
      // Names in the sources: ʿAqrabāʾ, Wādī Ḥanīfa, the garden, Ḥajr. The others simply describe the ground.
      districts: [
        { name: "Khālid's camp on the sand ridge", at: [-66, -62], mark: [-66, -80], home: true, slots: 8 },
        { name: "The mine below the ridge", at: [-78, -20], gives: ["gold"], slots: 4 },
        { name: "The tamarisk groves", at: [-20, -84], gives: ["wood"], slots: 4 },
        { name: "The well", at: [-36, -14], gives: ["well"], slots: 4 },
        { name: "The high dune", at: [-74, 38], gives: ["high"], slots: 3 },
        { name: "The plain of ʿAqrabāʾ", at: [-2, -16], gives: ["gold", "well"], slots: 4 },
        { name: "The caravan halt", at: [-26, 48], gives: ["halt"], slots: 4 },
        { name: "The eastern groves", at: [48, -58], gives: ["wood"], slots: 4 },
        { name: "Camp of Banū Ḥanīfa", at: [22, 20], gives: ["stores"], slots: 4 },
        { name: "Wādī Ḥanīfa", at: [6, 94], gives: ["dates"], slots: 3 },
        { name: "Fields of al-Yamāma", at: [92, 20], gives: ["dates", "stores"], slots: 3 },
        { name: "The walled garden (al-Ḥadīqa)", at: [62, 58], mark: [62, 34], closed: "Musaylima's stronghold. Break in and destroy it to win the battle." },
        { name: "Ḥajr, town of al-Yamāma", at: [96, 98], mark: [96, 88], closed: "An inhabited town. Abū Bakr ordered that such places be left unharmed." },
      ],
      cuts: [{ kind: "wadi", w: 22, depth: 1.4, pts: [[-40, 112], [10, 96], [52, 88], [86, 72], [100, 36], [108, -10], [112, -60]] }],
      green: [{ cut: 0, w: 30 }],
      walls: { kind: "mud", rect: [42, 40, 82, 76], gates: [{ side: "N", at: 52, name: "Gate of the garden" }] },
      tents: [[18, 10], [34, 6], [8, 30], [30, 30], [14, 46]],
      village: { team: "ridda", at: [96, 100], n: 6 },
      fields: { team: "ridda", spots: [[84, 30], [92, 44], [72, 90], [30, 96]] },
      groves: [["palm", -86, -48, 9, 7], ["tamarisk", -58, -30, 10, 8], ["tamarisk", -92, -84, 8, 6], ["tamarisk", -42, -76, 9, 7], ["palm", -20, -86, 6, 6],
        ["palm", 0, 100, 8, 8], ["palm", 64, 86, 7, 6], ["palm", 100, 50, 6, 6], ["palm", 52, 52, 5, 5], ["palm", 70, 66, 5, 5], ["tamarisk", -26, -16, 8, 8], ["tamarisk", 40, -50, 8, 8]],
      gold: [[-40, -52], [-74, -30], [0, -30]],
      labels: [],
    },
  },
  {
    id: "damascus", title: "Dimashq", year: "14 AH · 635 CE", enemy: "rome", hq: "roman_fort",
    banners: [["Khālid ibn al-Walīd", "at the Eastern Gate", "khalid"], ["Abū ʿUbayda ibn al-Jarrāḥ", "at the Jābiya Gate", "abu_ubayda", { at: [-90, -10], army: { spearman: 4, archer: 3, cavalry: 2 } }]],
    brief: `<p>After the victory at Ajnādayn the Muslim armies close on <b>Damascus</b> and lay siege to it, each commander at a gate: <b>Khālid</b> at the Eastern Gate, <b>Abū ʿUbayda</b> at the Jābiya Gate in the west, and the others at Bāb Tūmā, Bāb al-Farādīs and Bāb al-Ṣaghīr.</p>
      <p>The walls are Roman stone, the Baradā runs along the north, and the orchards of the Ghūṭa surround the city. Behind the walls the garrison waits for help from Heraclius.</p>
      <p><b>Goal:</b> break through a gate and take the citadel. Arrows are useless against stone: use spears and swords on the gates. Watch the towers.</p>`,
    win: `<p>On a night when the city was celebrating, Khālid and his men crossed the moat on inflated waterskins, climbed the wall with ropes and opened the <b>Eastern Gate</b> by force. At the same hour the people of the city made peace with Abū ʿUbayda at the <b>Jābiya Gate</b>. The commanders met in the middle of the city, and the whole of it was held to the terms of the peace.</p>`,
    src: [SRC.baladhuri, SRC.tabari, SRC.ibnkathir],
    start: { f: 300, w: 300, g: 150 }, startArmy: { spearman: 6, swordsman: 4, archer: 2, cavalry: 2 }, workers: 6,
    enemyArmy: { roman: 14, cataphract: 2 }, ai: { units: ["roman", "roman", "cataphract"], income: 10, firstWave: 200, every: 100, grow: 2 },
    map: {
      land: "ghouta",
      districts: [
        { name: "Khālid's camp at the Eastern Gate", at: [82, 22], mark: [84, 14], home: true, slots: 10 },
        { name: "Abū ʿUbayda's camp at al-Jābiya", at: [-90, -6], gives: ["stores"], slots: 4, start: true },
        { name: "The meadow of the Baradā", at: [76, -28], gives: ["well"], slots: 4 },
        { name: "The far bank of the Baradā", at: [80, -76], gives: ["halt"], slots: 4 },
        { name: "The bank before Bāb Tūmā", at: [22, -66], gives: ["well"], slots: 4 },
        { name: "The foot of Jabal Qāsiyūn", at: [-40, -68], gives: ["high"], slots: 3 },
        { name: "The orchards of the Ghūṭa", at: [66, 78], gives: ["gold", "dates"], slots: 4 },
        { name: "The orchard before Bāb Kaysān", at: [18, 44], gives: ["dates"], slots: 4 },
        { name: "The southern oaks", at: [4, 90], gives: ["wood"], slots: 4 },
        { name: "The orchard before Bāb al-Ṣaghīr", at: [-44, 46], gives: ["dates", "wood"], slots: 4 },
        { name: "The western fields", at: [-88, 68], gives: ["gold"], slots: 4 },
        { name: "Damascus", at: [-12, -8], mark: [-12, -20], rect: [-64, -34, 40, 18], closed: "The walled city. Break through a gate and take the citadel to win the battle." },
      ],
      P: [84, 30], rally: [66, 8], E: [-14, -8], army: [-10, 4],
      cuts: [{ kind: "river", w: 7, pts: [[-112, -56], [-70, -48], [-30, -44], [10, -46], [50, -52], [112, -46]], cross: [{ at: [-46, -45], kind: "ford" }, { at: [38, -50], kind: "ford" }, { at: [90, -48], kind: "ford" }] }],
      ridges: [{ w: 40, h: 20, pts: [[-120, -86], [-70, -100], [-20, -118]] }],
      walls: { kind: "stone", rect: [-62, -32, 38, 16], gates: [
        { side: "E", at: -8, name: "Bāb Sharqī, the Eastern Gate" }, { side: "W", at: -8, name: "Bāb al-Jābiya" }, { side: "N", at: 22, name: "Bāb Tūmā" },
        { side: "N", at: -22, name: "Bāb al-Farādīs" }, { side: "S", at: -38, name: "Bāb al-Ṣaghīr" }, { side: "S", at: 14, name: "Bāb Kaysān" }] },
      village: { team: "rome", inside: true, n: 10 },
      groves: [["orchard", 90, 58, 10, 8], ["oak", 62, 56, 8, 7], ["oak", 104, 16, 10, 7], ["oak", 70, 40, 8, 6], ["orchard", 96, -12, 8, 7], ["oak", 100, 80, 8, 7], ["orchard", 40, 48, 8, 8], ["orchard", -20, 50, 10, 10],
        ["orchard", -70, 40, 10, 10], ["oak", -92, 22, 8, 7], ["orchard", -96, -30, 7, 6], ["orchard", 70, -30, 8, 8], ["oak", 0, 80, 10, 10], ["orchard", -50, 84, 8, 8]],
      gold: [[100, 6], [56, 80], [-96, 60]],
      labels: [["Bāb Sharqī", 46, -12], ["Bāb al-Jābiya", -72, -12], ["Bāb Tūmā", 22, -40], ["Bāb al-Farādīs", -22, -40], ["Bāb al-Ṣaghīr", -38, 24], ["Bāb Kaysān", 14, 24], ["The Baradā", -86, -52]],
    },
  },
  {
    id: "yarmuk", title: "al-Yarmūk", year: "15 AH · 636 CE", enemy: "rome", hq: "roman_fort",
    banners: [["Abū ʿUbayda ibn al-Jarrāḥ", "commander in Syria", "abu_ubayda"], ["Khālid ibn al-Walīd", "the cavalry reserve", "khalid"]],
    brief: `<p>Heraclius has sent a huge army of Romans, Armenians and Christian Arabs into Syria. The Muslim commanders leave Damascus and Ḥimṣ and gather at the <b>Yarmūk</b>, a tributary of the Jordan.</p>
      <p>The Romans camp at al-Wāqūṣa, between the deep gorge of the Yarmūk and the ravine of the <b>Wādī al-Ruqqād</b>. The only way back west is the bridge at <b>ʿAyn Dhakar</b>. Abū ʿUbayda holds overall command and gives Khālid the cavalry reserve.</p>
      <p><b>Goal:</b> hold your line, then destroy the Roman camp. Watch for the heavy cataphracts: meet them with spears and camels.</p>`,
    win: `<p>On the last day Khālid's horsemen seized the bridge at ʿAyn Dhakar, and the Roman army, cut off between the gorges, was broken; many fell into the ravine. Heraclius is reported to have said as he left: <i>“Peace be upon you, Syria: what a fine land you are for the enemy.”</i> Some narrators date the battle to 13 AH.</p>`,
    src: [SRC.tabari, SRC.baladhuri, SRC.ibnkathir],
    start: { f: 300, w: 300, g: 200 }, startArmy: { spearman: 8, swordsman: 4, archer: 5, cavalry: 4 }, workers: 6,
    enemyArmy: { roman: 16, cataphract: 4 }, ai: { units: ["roman", "roman", "cataphract"], income: 12, firstWave: 160, every: 90, grow: 3 },
    map: {
      land: "hauran",
      districts: [
        { name: "The Muslim camp", at: [62, -42], mark: [64, -58], home: true, slots: 10 },
        { name: "The women's camp on the hill", at: [84, -90], gives: ["halt"], slots: 4 },
        { name: "Tall al-Jābiya", at: [2, -92], gives: ["high"], slots: 3 },
        { name: "The oak grove", at: [14, -42], gives: ["wood"], slots: 4 },
        { name: "The eastern orchards", at: [92, 14], gives: ["dates"], slots: 4 },
        { name: "The brink of the gorge", at: [62, 54], gives: ["high"], slots: 3 },
        { name: "The plain of al-Yarmūk", at: [24, 18], gives: ["dates", "well"], slots: 4 },
        { name: "The black stone field", at: [-14, -12], gives: ["gold"], slots: 4 },
        { name: "The road to ʿAyn Dhakar", at: [-46, -52], gives: ["wood", "stores"], slots: 4 },
        { name: "Beyond the bridge", at: [-98, -36], gives: ["dates", "stores"], slots: 3 },
        { name: "Roman camp at al-Wāqūṣa", at: [-46, 44], mark: [-46, 28], closed: "The Roman stronghold. Destroy it to win the battle." },
      ],
      P: [64, -46], rally: [44, -24], E: [-50, 46], army: [-18, 20],
      hills: [{ at: [86, -82], r: 24, h: 4.5 }, { at: [-6, -100], r: 34, h: 6 }],
      cuts: [
        { kind: "gorge", w: 20, depth: 9, water: 5, pts: [[118, 70], [70, 86], [26, 78], [-18, 92], [-60, 84], [-118, 98]] },
        { kind: "gorge", w: 15, depth: 8, water: 3, pts: [[-66, -118], [-78, -70], [-70, -30], [-82, 20], [-76, 60], [-72, 92]], cross: [{ at: [-72, -40], kind: "bridge" }] }],
      tents: [[-34, 30], [-62, 22], [-30, 58], [-58, 66], [-42, 74]],
      groves: [["oak", 84, -24, 8, 8], ["oak", 44, -66, 9, 7], ["orchard", 86, -56, 8, 6], ["orchard", 40, -70, 8, 8], ["oak", 96, -60, 7, 6], ["orchard", 100, 20, 8, 8], ["oak", 20, -40, 6, 6], ["oak", -30, -60, 8, 8],
        ["orchard", 10, 40, 8, 8], ["oak", -50, -90, 6, 6], ["orchard", -94, -60, 6, 6]],
      gold: [[44, -30], [84, -64], [-10, -10]],
      rocks: "basalt",
      labels: [["The Yarmūk gorge", 30, 94], ["Wādī al-Ruqqād", -86, 4]],
    },
  },
  {
    id: "qadisiyya", title: "al-Qādisiyya", year: "15 AH · 636 CE", enemy: "persia", hq: "persian_palace",
    banners: [["Saʿd ibn Abī Waqqāṣ", "commander in Iraq", "sad", { at: [-54, -22] }]],
    // al-Ṭabarī: on the second day al-Qaʿqāʿ came from Syria ahead of his men and sent them on in groups of ten,
    // one group after another, so that the Persians thought the reinforcements had no end
    events: [{ kind: "reinforce", at: 170, warn: 40, warnMsg: "Riders from al-Shām are on the road: al-Qaʿqāʿ ibn ʿAmr is coming with the army of Syria.",
      msg: "The Day of Aghwāth: al-Qaʿqāʿ ibn ʿAmr arrives from al-Shām, sending his men in group after group.",
      banner: ["al-Qaʿqāʿ ibn ʿAmr", "reinforcements from Syria", "qaqa"], from: [-104, -40], to: [-48, -8],
      army: { cavalry: 6, camel_rider: 4, spearman: 4 }, groups: 5, every: 9 }],
    brief: `<p>Yazdagird III sends <b>Rustam</b> with the imperial army and its war elephants. The Muslims camp at al-Qādisiyya, between the desert trench of Sābūr and the river <b>al-ʿAtīq</b>. Saʿd ibn Abī Waqqāṣ, ill and unable to ride, directs the battle from the roof of <b>Qaṣr Qudays</b>.</p>
      <p>Rustam asks whether the Muslims will cross to him. Saʿd tells him to cross, and in one night the Persians dam the ʿAtīq with earth and reeds and come over. Saʿd's envoy Ribʿī ibn ʿĀmir had told Rustam: <i>“Allah has sent us to bring whoever He wills from the worship of servants to the worship of Allah.”</i></p>
      <p><b>Goal:</b> destroy Rustam's camp across the river. The elephants panic the horses: fight them with spears, and with camel riders. Hold until the second day, when al-Qaʿqāʿ ibn ʿAmr comes from al-Shām with the army of Syria, his men arriving group after group.</p>`,
    win: `<p>The battle lasted days, through the 'Day of Armāth', the 'Day of Aghwāth' and the 'Night of Clamour'. Then Rustam was killed by the ʿAtīq and the great Persian banner, the Derafsh Kāviyān, was taken. The road to al-Madāʾin lay open.</p>`,
    src: [SRC.tabari, SRC.ibnkathir],
    start: { f: 300, w: 300, g: 200 }, startArmy: { spearman: 8, archer: 5, cavalry: 3, camel_rider: 3 }, workers: 6,
    enemyArmy: { persian: 14, elephant: 2 }, ai: { units: ["persian", "persian", "persian", "elephant"], income: 10, firstWave: 160, every: 90, grow: 3 },
    map: {
      land: "sawad",
      districts: [
        { name: "The Muslim camp", at: [-62, 6], mark: [-66, -6], home: true, slots: 10 },
        { name: "Qaṣr Qudays", at: [-54, -54], gives: ["high"], slots: 3 },
        { name: "The tamarisk flats", at: [-8, -84], gives: ["wood"], slots: 4 },
        { name: "The field of al-Qādisiyya", at: [-6, -38], gives: ["gold"], slots: 4 },
        { name: "The bank before the dam", at: [6, 8], gives: ["well"], slots: 4 },
        { name: "The palm grove", at: [-38, 48], gives: ["dates"], slots: 4 },
        { name: "The road to the bridge", at: [2, 66], gives: ["halt"], slots: 4 },
        { name: "ʿUdhayb al-Hijānāt", at: [-80, 84], gives: ["well"], slots: 3 },
        { name: "The bank beyond the bridge", at: [58, 44], gives: ["dates"], slots: 4 },
        { name: "The Sawād of Iraq", at: [74, 88], gives: ["dates", "stores"], slots: 4 },
        { name: "The eastern palms", at: [76, -84], gives: ["dates", "stores"], slots: 4 },
        { name: "Rustam's camp", at: [80, -14], mark: [80, -40], closed: "The Persian stronghold. Destroy it to win the battle." },
      ],
      P: [-66, 8], rally: [-42, -6], E: [80, -12], army: [12, -12],
      cuts: [
        { kind: "river", w: 13, pts: [[44, -114], [32, -64], [38, -14], [26, 40], [36, 114]], cross: [{ at: [38, -14], kind: "dam" }, { at: [27, 48], kind: "bridge" }] },
        { kind: "ditch", w: 4, depth: 1.8, pts: [[-100, -114], [-98, -40], [-102, 40], [-100, 114]], cross: [{ at: [-98, -40], kind: "gap" }, { at: [-101, 50], kind: "gap" }] },
        { kind: "river", w: 4, pts: [[40, 60], [70, 66], [114, 60]], cross: [{ at: [66, 65], kind: "ford" }, { at: [98, 62], kind: "ford" }] }],
      green: [{ east: 32, soft: 14 }],
      landmarks: [{ model: "qasr", at: [-50, -40], size: 11 }, { model: "dam", at: [38, -14] }, { model: "bridge", at: [27, 48] }],
      tents: [[64, 6], [92, 8], [66, -34], [96, -32], [78, 22]],
      village: { team: null, at: [-92, 80], n: 3 },
      groves: [["palm", -82, 70, 6, 6], ["tamarisk", -80, 30, 10, 8], ["tamarisk", -88, -14, 9, 7], ["palm", -50, 30, 8, 6], ["tamarisk", -76, -60, 8, 7], ["palm", -30, 60, 6, 6], ["tamarisk", -10, -80, 8, 8],
        ["palm", 60, -70, 10, 9], ["palm", 90, 40, 10, 8], ["palm", 56, 90, 10, 8], ["palm", 96, -90, 8, 8], ["tamarisk", 0, 30, 7, 7]],
      gold: [[-82, -20], [-40, -8], [-10, -50]],
      labels: [["al-ʿAtīq", 40, -60], ["Rustam's dam", 44, -6], ["The bridge (al-Qanṭara)", 27, 58], ["The trench of Sābūr", -88, -96]],
    },
  },
  {
    id: "nahawand", title: "Nahāwand", year: "21 AH · 642 CE", enemy: "persia", hq: "persian_palace",
    banners: [["al-Nuʿmān ibn Muqarrin", "commander of the army", "numan"], ["al-Qaʿqāʿ ibn ʿAmr", "leader of the feint", "qaqa"]],
    brief: `<p>Yazdagird gathers the last great army of Persia at <b>Nahāwand</b>, in the mountains, under al-Fīrūzān. ʿUmar appoints <b>al-Nuʿmān ibn Muqarrin al-Muzanī</b> to command.</p>
      <p>The Persians stay behind their trench and scatter iron caltrops (<i>ḥasak</i>) before it, coming out only when they wish. The council takes Ṭulayḥa's advice: al-Qaʿqāʿ rides out, provokes them, and falls back, drawing them away from their trench. Al-Nuʿmān waits until the sun declines and the winds blow, as he had seen the Prophet ﷺ do.</p>
      <p><b>Goal:</b> destroy the Persian stronghold at Nahāwand. The trench can only be crossed at its gaps, and the caltrops slow and wound anyone who walks on them.</p>`,
    win: `<p>Al-Nuʿmān fell early in the attack; his brother took up the banner and hid his death until the victory was won. The Persians fled into their own caltrops and down into the ravine. Al-Fīrūzān escaped toward Hamadhān, but the mountain pass was blocked by a caravan of mules carrying honey, and al-Qaʿqāʿ overtook him there. The Muslims called Nahāwand <b>Fatḥ al-Futūḥ</b>, the victory of victories.</p>`,
    src: [SRC.tabari, SRC.bukhari + " (Kitāb al-Jizya)", SRC.ibnkathir],
    start: { f: 300, w: 300, g: 200 }, startArmy: { spearman: 8, swordsman: 3, archer: 5, cavalry: 4, camel_rider: 2 }, workers: 6,
    enemyArmy: { persian: 16, cataphract: 3 }, ai: { units: ["persian", "persian", "cataphract"], income: 11, firstWave: 240, every: 95, grow: 3 },
    map: {
      land: "zagros",
      districts: [
        { name: "The camp of al-Nuʿmān", at: [-74, 0], mark: [-72, -14], home: true, slots: 10 },
        { name: "The oak slope", at: [-70, -46], gives: ["wood"], slots: 4 },
        { name: "The facing slope", at: [-66, 42], gives: ["high"], slots: 3 },
        { name: "The stony valley", at: [-34, -34], gives: ["gold"], slots: 4 },
        { name: "The valley orchards", at: [-30, 12], gives: ["dates"], slots: 4 },
        { name: "The lower valley", at: [-6, 46], gives: ["gold", "wood"], slots: 4 },
        { name: "The ground of the feint", at: [6, 2], gives: ["well"], slots: 4 },
        { name: "The upper valley", at: [4, -46], gives: ["halt"], slots: 4 },
        { name: "The northern bank of the trench", at: [60, -48], gives: ["stores"], slots: 3 },
        { name: "The southern bank of the trench", at: [58, 50], gives: ["stores"], slots: 3 },
        { name: "Nahāwand", at: [84, 2], mark: [84, -12], closed: "The Persian stronghold. Destroy it to win the battle." },
      ],
      P: [-72, 0], rally: [-50, 2], E: [82, 4], army: [52, 2],
      ridges: [{ w: 56, h: 24, pts: [[-124, -84], [-60, -94], [0, -76], [60, -92], [124, -80]] }, { w: 56, h: 24, pts: [[-124, 88], [-50, 80], [20, 96], [80, 82], [124, 92]] }],
      cuts: [{ kind: "ditch", w: 5, depth: 2.2, pts: [[34, -80], [32, -30], [36, 20], [33, 80]], cross: [{ at: [32, -36], kind: "gap" }, { at: [34, 4], kind: "gap" }, { at: [35, 40], kind: "gap" }] }],
      caltrops: [[18, -42, 9], [18, -2, 10], [20, 38, 9], [8, -20, 6], [10, 22, 6]],
      stakes: { cut: 0, side: 1 },
      tents: [[60, -30], [62, 30], [96, -26], [98, 30], [70, 50]],
      groves: [["oak", -88, -24, 9, 7], ["oak", -60, 26, 8, 7], ["orchard", -56, -26, 7, 6], ["oak", -90, -40, 10, 8], ["oak", -60, -54, 8, 7], ["orchard", -96, 30, 8, 7], ["oak", -50, 48, 8, 8], ["orchard", -20, -40, 8, 8], ["oak", -10, 54, 8, 8],
        ["oak", 70, -58, 8, 7], ["oak", 92, 54, 8, 7], ["orchard", -30, 20, 6, 6]],
      gold: [[-92, 14], [-40, -30], [0, 46]],
      labels: [["The Persian trench (khandaq)", 40, -20], ["Caltrops (ḥasak)", 18, 32], ["The Zagros mountains", 0, -96], ["Road to Hamadhān", 104, -16]],
    },
  },
];
