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
  mosque:      { name: "Mosque", model: "mosque", hp: 900, size: 7, cost: { w: 100, g: 50 }, time: 35, heal: 12, research: ["diwan", "armour"], hot: "M",
                 tip: "Heals troops nearby. Here you can set up the Dīwān and better armour." },
  // enemy strongholds and posts
  ridda_fort:  { name: "Garden of Death", model: "ridda_fort", hp: 3000, size: 9, enemyHQ: true },
  roman_fort:  { name: "Roman fortress", model: "roman_fort", hp: 3400, size: 10, enemyHQ: true },
  persian_palace: { name: "Persian camp palace", model: "persian_palace", hp: 3400, size: 10, enemyHQ: true },
  tent:        { name: "Camp tent", model: "tent", hp: 300, size: 3.4, enemyPost: true },
};

export const RESOURCES = {
  palm:     { name: "Date palm", models: ["palm_0", "palm_1", "palm_2"], res: "f", amount: 200, size: 1.6, rate: 1.0 },
  tamarisk: { name: "Tamarisk", models: ["tamarisk"], res: "w", amount: 160, size: 1.6, rate: 1.0 },
  gold_mine:{ name: "Gold mine", models: ["gold_mine"], res: "g", amount: 1600, size: 4, rate: 0.8 },
};

export const RESEARCH = {
  diwan:  { name: "The Dīwān", cost: { f: 150, g: 100 }, time: 30, tip: "ʿUmar's register of stipends: gatherers work 20% faster.", src: [SRC.tabari] },
  armour: { name: "Mail from al-Yaman", cost: { f: 100, g: 150 }, time: 35, tip: "+2 armour for all your soldiers." },
};

// Missions. Every briefing names its sources. Dates follow the most cited reports.
export const MISSIONS = [
  {
    id: "yamama", title: "al-Yamāma", year: "11–12 AH · 633 CE", enemy: "ridda", hq: "ridda_fort",
    banners: [["Khālid ibn al-Walīd", "Sayf Allāh", "khalid"]],
    brief: `<p>The Ridda has spread across Arabia. In al-Yamāma, Banū Ḥanīfa follow <b>Musaylima</b>, who claims prophethood, and they gather a great army at ʿAqrabāʾ.</p>
      <p>Abū Bakr sends <b>Khālid ibn al-Walīd</b>. Before the march he commands his armies: do not kill women, children or the old, do not cut down fruit trees, and do not destroy inhabited places.</p>
      <p><b>Goal:</b> destroy the walled garden of Banū Ḥanīfa. Build up your camp; their warriors will attack in waves.</p>`,
    win: `<p>The walled garden where Banū Ḥanīfa made their last stand was later called the <b>Garden of Death</b>. Musaylima was killed. So many reciters of the Qurʾān were martyred that ʿUmar urged Abū Bakr to gather the Qurʾān into one book, and Zayd ibn Thābit was given the task.</p>`,
    src: [SRC.tabari, SRC.ibnkathir, SRC.bukhari + " (Faḍāʾil al-Qurʾān)", SRC.muwatta],
    start: { f: 250, w: 250, g: 100 }, startArmy: { spearman: 6, archer: 3, cavalry: 2 }, workers: 6,
    enemyArmy: { ridda: 14 }, ai: { units: ["ridda"], income: 9, firstWave: 210, every: 115, grow: 2 },
  },
  {
    id: "yarmuk", title: "al-Yarmūk", year: "15 AH · 636 CE", enemy: "rome", hq: "roman_fort",
    banners: [["Abū ʿUbayda ibn al-Jarrāḥ", "commander in Syria", "abu_ubayda"], ["Khālid ibn al-Walīd", "the cavalry reserve", "khalid"]],
    brief: `<p>Heraclius has sent a huge army of Romans, Armenians and Christian Arabs into Syria. The Muslim commanders leave Damascus and Ḥimṣ and gather at the <b>Yarmūk</b>, a tributary of the Jordan.</p>
      <p>Abū ʿUbayda holds overall command and gives Khālid the cavalry reserve.</p>
      <p><b>Goal:</b> hold your line, then destroy the Roman fortress. Watch for the heavy cataphracts: meet them with spears and camels.</p>`,
    win: `<p>After six days of fighting the Roman army was broken at the Yarmūk. Heraclius is reported to have said as he left: <i>“Peace be upon you, Syria: what a fine land you are for the enemy.”</i> Some narrators date the battle to 13 AH.</p>`,
    src: [SRC.tabari, SRC.baladhuri, SRC.ibnkathir],
    start: { f: 300, w: 300, g: 200 }, startArmy: { spearman: 8, swordsman: 4, archer: 5, cavalry: 4 }, workers: 6,
    enemyArmy: { roman: 16, cataphract: 4 }, ai: { units: ["roman", "roman", "cataphract"], income: 12, firstWave: 160, every: 90, grow: 3 },
  },
  {
    id: "qadisiyya", title: "al-Qādisiyya", year: "15 AH · 636 CE", enemy: "persia", hq: "persian_palace",
    banners: [["Saʿd ibn Abī Waqqāṣ", "commander in Iraq", "sad"], ["al-Qaʿqāʿ ibn ʿAmr", "reinforcements from Syria", "qaqa"]],
    brief: `<p>Yazdagird III sends <b>Rustam</b> with the imperial army and its war elephants. Saʿd ibn Abī Waqqāṣ, ill and unable to ride, directs the battle from the roof of the old palace at al-Qādisiyya.</p>
      <p>Saʿd's envoy Ribʿī ibn ʿĀmir tells Rustam: <i>“Allah has sent us to bring whoever He wills from the worship of servants to the worship of Allah.”</i></p>
      <p><b>Goal:</b> destroy Rustam's camp. The elephants panic the horses: fight them with spears, and with camel riders, as al-Qaʿqāʿ did.</p>`,
    win: `<p>The battle lasted days, through the 'Day of Armāth', the 'Day of Aghwāth' and the 'Night of Clamour'. Then Rustam was killed and the great Persian banner, the Derafsh Kāviyān, was taken. The road to al-Madāʾin lay open.</p>`,
    src: [SRC.tabari, SRC.ibnkathir],
    start: { f: 300, w: 300, g: 200 }, startArmy: { spearman: 8, archer: 5, cavalry: 3, camel_rider: 3 }, workers: 6,
    enemyArmy: { persian: 14, elephant: 2 }, ai: { units: ["persian", "persian", "persian", "elephant"], income: 10, firstWave: 160, every: 90, grow: 3 },
  },
];
