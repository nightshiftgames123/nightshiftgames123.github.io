// Banners of the Rightly Guided: a turn-based strategy game of the Rashidun era (11–23 AH).
"use strict";
const store = { get: (k) => { try { return localStorage.getItem(k) } catch (e) { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch (e) {} } };

// ---------------------------------------------------------------- assets
const IMG = {};
const IMG_NAMES = ["people", "map","title","city","town","arch","fort","mosque","tents","banner_caliphate","banner_persia","banner_rome","banner_ridda","camel","horse","coin","scroll"];
let PEOPLE = {};
function loadImages() {
  fetch("assets/people.json").then((r) => r.json()).then((j) => { PEOPLE = j }).catch(() => {});
  return Promise.all(IMG_NAMES.map((n) => new Promise((res) => {
    const im = new Image(); im.onload = () => res(); im.onerror = () => res(); im.src = "assets/" + n + ".png"; IMG[n] = im;
  })));
}

// ---------------------------------------------------------------- sound and music (Web Audio)
const Sound = {
  ctx: null, buf: null, wind: null, sprite: null, on: store.get("rashidun.sound") !== "off", windSrc: null, gain: null,
  musicOn: store.get("rashidun.music") !== "off", music: {}, mGain: null, track: null, trackName: null,
  async init() {
    if (this.ctx) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.gain = this.ctx.createGain(); this.gain.connect(this.ctx.destination); this.gain.gain.value = this.on ? 1 : 0;
      this.mGain = this.ctx.createGain(); this.mGain.connect(this.gain); this.mGain.gain.value = this.musicOn ? 0.8 : 0;
      const [j, a, w] = await Promise.all([
        fetch("assets/sfx.json").then((r) => r.json()),
        fetch("assets/sfx.mp3").then((r) => r.arrayBuffer()),
        fetch("assets/wind.mp3").then((r) => r.arrayBuffer()),
      ]);
      this.sprite = j.sprite;
      this.buf = await this.ctx.decodeAudioData(a);
      this.wind = await this.ctx.decodeAudioData(w);
      this.startWind();
      for (const [k, len] of [["campaign", 22.86], ["battle", 14.55]]) {
        const ab = await fetch("assets/music_" + k + ".mp3").then((r) => r.arrayBuffer());
        this.music[k] = { buf: await this.ctx.decodeAudioData(ab), len };
      }
      this.playMusic(this.want || "campaign");
    } catch (e) { console.warn("sound unavailable", e) }
  },
  startWind() {
    if (!this.wind || this.windSrc) return;
    const s = this.ctx.createBufferSource(); s.buffer = this.wind; s.loop = true;
    const g = this.ctx.createGain(); g.gain.value = 0.3; s.connect(g); g.connect(this.gain); s.start(); this.windSrc = s;
  },
  // music: loops cross-fade; the MP3 encoder delay is skipped with loopStart
  playMusic(name) {
    this.want = name;
    if (!this.ctx || !this.music[name] || this.trackName === name) return;
    const now = this.ctx.currentTime;
    if (this.track) { const t = this.track; t.g.gain.setTargetAtTime(0, now, 0.4); t.s.stop(now + 2) }
    const m = this.music[name], s = this.ctx.createBufferSource(), g = this.ctx.createGain();
    s.buffer = m.buf; s.loop = true; s.loopStart = 0.026; s.loopEnd = Math.min(m.buf.duration, 0.026 + m.len);
    g.gain.value = 0; g.gain.setTargetAtTime(1, now, 0.5); s.connect(g); g.connect(this.mGain); s.start(now, 0.026);
    this.track = { s, g }; this.trackName = name;
  },
  toggleMusic() {
    this.musicOn = !this.musicOn; store.set("rashidun.music", this.musicOn ? "on" : "off");
    if (this.mGain) this.mGain.gain.value = this.musicOn ? 0.8 : 0;
    return this.musicOn;
  },
  play(name) {
    if (!this.buf || !this.sprite || !this.sprite[name]) return;
    const [st, len] = this.sprite[name];
    const s = this.ctx.createBufferSource(); s.buffer = this.buf; s.connect(this.gain);
    s.start(0, st / 1000, len / 1000);
  },
  toggle() {
    this.on = !this.on; store.set("rashidun.sound", this.on ? "on" : "off");
    if (this.gain) this.gain.gain.value = this.on ? 1 : 0;
    return this.on;
  },
};

// ---------------------------------------------------------------- helpers
const $ = (s) => document.querySelector(s);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const fmt = (t) => (Math.round(t * 10) / 10).toLocaleString(undefined, { maximumFractionDigits: 1 }) + "k";
const mx = (r) => (REGIONS[r].lon - 28) * 16, my = (r) => (38 - REGIONS[r].lat) * 16;
const cite = (list) => list && list.length ? `<p class="src">Sources: ${list.join("; ")}.</p>` : "";

// ---------------------------------------------------------------- people sprites (never the Prophet ﷺ, prophets or Companions)
const FPS = { idle_down: 4, walk_right: 8, walk_left: 8, attack_right: 10, attack_left: 10, death: 8 };
const OUR_KINDS = ["arab_spear", "arab_sword", "arab_archer"];
const FOE_KINDS = { ridda: ["ridda_warrior", "ridda_warrior", "ridda_warrior"], persia: ["persian_spear", "persian_archer", "persian_spear"], rome: ["roman_spear", "roman_sword", "roman_spear"] };
const kindOf = (a) => OUR_KINDS[a.id % 3];
function drawPerson(ctx, who, anim, x, y, sc, t, flip) {
  const m = PEOPLE[who] && PEOPLE[who][anim]; if (!m || !IMG.people.width) return false;
  const [sx, sy, fw, fh, n] = m;
  const f = anim === "death" ? Math.min(n - 1, Math.floor(t * FPS.death)) : Math.floor(t * (FPS[anim] || 4)) % n;
  if (flip) { ctx.save(); ctx.translate(x + fw * sc, y); ctx.scale(-1, 1); ctx.drawImage(IMG.people, sx + f * fw, sy, fw, fh, 0, 0, fw * sc, fh * sc); ctx.restore() }
  else ctx.drawImage(IMG.people, sx + f * fw, sy, fw, fh, x, y, fw * sc, fh * sc);
  return true;
}
// a small battle tableau shown in battle reports
function sceneHTML(ours, foes, ourWin) {
  return `<canvas class="scene" width="480" height="150" data-ours="${ours.join(",")}" data-foes="${foes.join(",")}" data-win="${ourWin ? 1 : 0}"></canvas>`;
}
function portraitHTML(who, caption) {
  return `<figure class="portrait"><canvas data-who="${who}" width="64" height="88"></canvas><figcaption>${caption}</figcaption></figure>`;
}
let sceneTimer = null;
function startScenes() {
  clearInterval(sceneTimer);
  const scenes = [...document.querySelectorAll("#modal canvas.scene, #modal .portrait canvas")];
  if (!scenes.length) return;
  const t0 = performance.now();
  const tick = () => {
    const t = (performance.now() - t0) / 1000;
    for (const c of scenes) {
      const x = c.getContext("2d"); x.imageSmoothingEnabled = false; x.clearRect(0, 0, c.width, c.height);
      if (c.dataset.who) { drawPerson(x, c.dataset.who, "idle_down", 0, 0, 2, t); continue }
      if (IMG.title.width) x.drawImage(IMG.title, 0, 50, 240, 75, 0, 0, 480, 150);
      const ours = c.dataset.ours.split(","), foes = c.dataset.foes.split(","), win = c.dataset.win === "1";
      const walk = Math.min(1, t / 1.1), fight = t > 1.1 && t < 2.8, done = t >= 2.8;
      const row = (list, left) => list.forEach((who, i) => {
        const lost = done && (left ? !win : win);
        const bx = left ? 20 + walk * 120 - i * 34 : 412 - walk * 120 + i * 34, by = 56 + (i % 2) * 14;
        if (lost) { drawPerson(x, who, "death", bx - 14, by, 1.5, t - 2.8, left); return }
        const anim = done ? "idle_down" : fight ? (left ? "attack_right" : "attack_left") : (left ? "walk_right" : "walk_left");
        drawPerson(x, who, anim, bx, by, 1.5, t + i * 0.13);
      });
      row(foes, false); row(ours, true);
    }
    if (t > 6) clearInterval(sceneTimer);
  };
  tick(); sceneTimer = setInterval(tick, 50);
}

const ADJ = {};
for (const id in REGIONS) ADJ[id] = [];
for (const [a, b] of EDGES) { ADJ[a].push(b); ADJ[b].push(a) }
const DESERT = {};
for (const [a, b] of DESERT_EDGES) { (DESERT[a] = DESERT[a] || []).push(b); (DESERT[b] = DESERT[b] || []).push(a) }

const LAST_TURN = 25;            // 23 AH, second half
const yearOf = (t) => 11 + Math.floor(t / 2);
const ceOf = (t) => Math.floor(621.6 + yearOf(t) * 0.97 + (t % 2) * 0.48);
const dateStr = (t) => `${yearOf(t)} AH · ${t % 2 ? "second half" : "first half"} · ${ceOf(t)} CE`;

// ---------------------------------------------------------------- state
let S;
let uid = 1;
function newGame() {
  S = {
    turn: 0, gold: 120, men: 3, justice: 50, unity: 40, caliph: "Abū Bakr al-Ṣiddīq",
    regions: {}, armies: [], enemies: [], flags: {}, log: [], shownBattles: {}, selected: null, selRegion: "medina", over: false,
  };
  for (const id in REGIONS) S.regions[id] = { owner: REGIONS[id].owner, troops: REGIONS[id].troops, base: REGIONS[id].troops, misr: false, unrest: 0 };
  for (const [cmd, t] of [["khalid", 4], ["ikrima", 2], ["shurahbil", 2], ["ala", 2], ["muhajir", 2], ["amr", 2], ["usama", 3]]) addArmy(cmd, t, "medina");
  spawnEnemy({ name: "Raiders of ʿAbs and Dhubyān", faction: "ridda", troops: 2, at: ["buzakha"], target: "medina", tag: "raid" });
  log("The community gathers in Madīna. " + dateStr(0) + ".");
}

function addArmy(cmd, troops, loc) {
  if (S.armies.some((a) => a.cmd === cmd)) { const a = S.armies.find((a) => a.cmd === cmd); a.troops += troops; return a }
  const a = { id: uid++, cmd, troops, loc, moves: COMMANDERS[cmd].moves || 1, away: 0 };
  S.armies.push(a); return a;
}
function removeArmy(a) { S.armies = S.armies.filter((x) => x !== a); if (S.selected === a.id) S.selected = null }
function armyById(id) { return S.armies.find((a) => a.id === id) }

function spawnEnemy({ name, faction, troops, at, target, tag }) {
  const loc = at.find((r) => S.regions[r].owner === faction) || nearestOwned(faction, at[0]);
  if (!loc) return null;
  const e = { id: uid++, name, faction, troops, loc, target, tag };
  S.enemies.push(e); return e;
}
function nearestOwned(faction, from) {
  const seen = { [from]: true }, q = [from];
  while (q.length) { const r = q.shift(); if (S.regions[r].owner === faction) return r; for (const n of ADJ[r]) if (!seen[n]) { seen[n] = true; q.push(n) } }
  return null;
}
function pathStep(from, to) {
  if (from === to) return null;
  const prev = { [from]: null }, q = [from];
  while (q.length) {
    const r = q.shift(); if (r === to) break;
    for (const n of ADJ[r]) if (!(n in prev)) { prev[n] = r; q.push(n) }
  }
  if (!(to in prev)) return null;
  let s = to; while (prev[s] !== from) s = prev[s];
  return s;
}

function log(msg) { S.log.unshift({ t: S.turn, msg }); if (S.log.length > 80) S.log.pop() }
function owned(f = "caliphate") { return Object.keys(S.regions).filter((r) => S.regions[r].owner === f) }
function armiesAt(r) { return S.armies.filter((a) => a.loc === r && !a.away) }
function enemiesAt(r) { return S.enemies.filter((e) => e.loc === r) }

function morale() { return 0.8 + S.unity / 250 }
function armyPower(a) { return a.troops * COMMANDERS[a.cmd].skill * morale() }
const QUALITY = { ridda: 0.95, persia: 0.85, rome: 0.85 };

function regionDefense(r) {
  const R = S.regions[r], f = REGIONS[r].fort + (R.misr ? 0.2 : 0);
  if (R.owner === "caliphate") return (R.troops * 1.0 * morale() + armiesAt(r).reduce((s, a) => s + armyPower(a), 0)) * f;
  return (R.troops * QUALITY[R.owner] * f) + enemiesAt(r).reduce((s, e) => s + e.troops * QUALITY[e.faction], 0) * Math.max(1, f * 0.85);
}

// ---------------------------------------------------------------- economy
function income() {
  let g = 0;
  for (const r of owned()) {
    let v = REGIONS[r].gold + (S.regions[r].misr ? 6 : 0);
    if (S.regions[r].unrest > 0) v *= 0.5;
    g += v;
  }
  g *= 0.6;
  if (S.flags.diwan) g *= 1.2;
  return Math.round(g);
}
function upkeep() { return Math.round(S.armies.filter((a) => !a.away).reduce((s, a) => s + a.troops, 0) * 1.0) }
function manpowerGain() {
  let m = 0;
  for (const r of owned()) m += REGIONS[r].men;
  m *= (0.6 + S.unity / 125) * 0.5;
  if (S.flags.diwan) m *= 1.25;
  return Math.round(m * 10) / 10;
}

// ---------------------------------------------------------------- modal
const modalQueue = [];
let modalOpen = false;
function modal(opts) { modalQueue.push(opts); if (!modalOpen) nextModal() }
function nextModal() {
  const m = modalQueue.shift(); const el = $("#modal");
  if (!m) { el.classList.remove("show"); modalOpen = false; clearInterval(sceneTimer); Sound.playMusic("campaign"); render(); return }
  modalOpen = true;
  $("#modal-title").innerHTML = m.title;
  $("#modal-kicker").textContent = m.kicker || dateStr(S.turn);
  $("#modal-body").innerHTML = (m.portrait ? portraitHTML(m.portrait[0], m.portrait[1]) : "") + m.body + cite(m.src);
  if (m.music) Sound.playMusic(m.music);
  const btns = $("#modal-buttons"); btns.innerHTML = "";
  for (const c of (m.choices || [{ label: "Continue" }])) {
    const b = document.createElement("button"); b.innerHTML = c.label; if (c.hint) b.title = c.hint;
    if (c.cls) b.className = c.cls;
    b.onclick = () => { Sound.play("tap"); if (c.fn) c.fn(); nextModal() };
    btns.appendChild(b);
  }
  el.classList.add("show");
  startScenes();
  Sound.play("page");
}

// ---------------------------------------------------------------- scripted history
const EVENTS = {
  0: () => {
    modal({ title: "The Passing of the Messenger ﷺ", kicker: "Rabīʿ al-Awwal, 11 AH · 632 CE",
      body: `<p>The Messenger of Allah ﷺ has passed away in Madīna. The people are stunned. Abū Bakr al-Ṣiddīq stands and says:</p>
      <blockquote>“Whoever worshipped Muḥammad, Muḥammad has died. Whoever worships Allah, Allah is Ever-Living and does not die.”</blockquote>
      <p>Then he recites: <i>“Muḥammad is no more than a messenger; messengers have passed away before him…”</i> (Āl ʿImrān 3:144). At the Saqīfa of Banū Sāʿida the Companions give him their pledge, and he becomes the first <b>Khalīfa</b>.</p>`,
      src: [SRC.bukhari + " (Kitāb Faḍāʾil al-Ṣaḥāba)", SRC.tabari] });
    modal({ title: "The Army of Usāma",
      body: `<p>Before his passing the Messenger ﷺ prepared an army under the young <b>Usāma ibn Zayd</b> to march to the borders of Syria. Now tribes across Arabia are turning away, and some Companions advise keeping the army at home.</p>
      <p>Abū Bakr answers: <i>“I will not untie a knot that the Messenger of Allah ﷺ tied.”</i></p>
      <p class="rules"><b>Abū Bakr's commands to the army:</b><br>${RULES_OF_WAR.map((r) => "• " + r).join("<br>")}</p>`,
      src: [SRC.tabari, SRC.ibnkathir, SRC.muwatta + " (Kitāb al-Jihād)"],
      choices: [
        { label: "Send the army, as Abū Bakr did", cls: "primary", fn: () => {
          const a = S.armies.find((a) => a.cmd === "usama"); if (a) a.away = 2;
          S.unity += 8; S.justice += 4; S.flags.usamaSent = true;
          for (const r of owned("ridda")) S.regions[r].troops *= 0.9;
          log("Usāma's army marches north. The tribes say: 'If they had no strength, they would not have sent this army.'");
        } },
        { label: "Keep the army in Madīna", fn: () => { S.unity -= 10; log("Usāma's army stays. Many are troubled that a command of the Messenger ﷺ was left undone.") } },
      ] });
    modal({ title: "The Ridda: the Refusal of Zakāt",
      body: `<p>Some tribes still pray but refuse to pay zakāt. Others follow men who claim prophethood: <b>Musaylima</b> in al-Yamāma, <b>Ṭulayḥa</b> at Buzākha, and <b>Sajāḥ</b>, who later joined Musaylima.</p>
      <p>When ʿUmar asks how they can be fought, Abū Bakr says: <i>“By Allah, I will fight whoever separates prayer and zakāt.”</i> ʿUmar later says: <i>“I saw that Allah had opened Abū Bakr's heart to fighting, and I knew it was the truth.”</i></p>
      <p><b>Your task:</b> reunite Arabia. Select an army, then choose a neighbouring region. To tribes that can be won back without fighting, you may first send Abū Bakr's letter calling them to return.</p>
      <p class="hint">Raiders of ʿAbs and Dhubyān are gathering at Buzākha. If al-Madīna falls, the campaign ends.</p>`,
      src: [SRC.bukhari + " (Kitāb al-Zakāt)", SRC.muslim + " (Kitāb al-Īmān)", SRC.tabari] });
  },
  1: () => {
    S.men += 2;
    modal({ title: "The Eleven Banners of Dhū al-Qaṣṣa",
      body: `<p>Abū Bakr himself led out the defenders of Madīna and drove off the tribes camped outside the city. Then, at Dhū al-Qaṣṣa, he tied <b>eleven banners</b> and sent a commander under each one to a different part of Arabia: Khālid to Ṭulayḥa and then al-Yamāma, ʿIkrima and Shuraḥbīl to al-Yamāma, al-ʿAlāʾ to al-Baḥrayn, al-Muhājir to al-Yaman and Kinda, and others.</p><p>The tribes that held firm send men: <b>+2k manpower</b>.</p>`,
      src: [SRC.tabari, SRC.ibnkathir] });
  },
  2: () => {
    const at = S.regions.bahrain.owner === "caliphate" ? "bahrain" : "medina";
    addArmy("muthanna", 2, at);
    modal({ title: "Al-Muthannā and the Road to Iraq",
      body: `<p><b>al-Muthannā ibn Ḥāritha</b> of Banū Shaybān has been raiding the Persian frontier and asks the Khalīfa for help. Abū Bakr orders Khālid, when he is done with al-Yamāma, to go to Iraq and join him.</p><p>al-Muthannā's riders join you at ${REGIONS[at].name}.</p>`,
      src: [SRC.tabari, SRC.baladhuri] });
  },
  4: () => {
    const at = S.regions.tabuk.owner === "caliphate" ? "tabuk" : "medina";
    addArmy("abu_ubayda", 3, at); addArmy("yazid", 3, at);
    spawnEnemy({ name: "Roman army of Palestine", faction: "rome", troops: 10, at: ["jerusalem", "bosra"], target: "tabuk", tag: "jerusalem_ajnadayn" });
    const kh = S.armies.find((a) => a.cmd === "khalid");
    const iraq = kh && ["hira", "anbar", "ubulla", "ctesiphon"].includes(kh.loc);
    modal({ title: "The Armies Go to al-Shām", portrait: ["heraclius", "Heraclius, emperor of Rome"],
      body: `<p>Abū Bakr sends four armies to Syria under <b>Yazīd ibn Abī Sufyān</b>, <b>Shuraḥbīl ibn Ḥasana</b>, <b>ʿAmr ibn al-ʿĀṣ</b> and <b>Abū ʿUbayda ibn al-Jarrāḥ</b>. Heraclius gathers his forces.</p>
      <p>Then he writes to Khālid: go to Syria. ${iraq ? "Khālid takes guides across the waterless desert, a march of several days with little water. <b>Khālid may now cross the desert from al-Anbār straight to Damascus or Buṣrā.</b>" : "When Khālid reaches al-Anbār in Iraq, he can cross the desert straight to Damascus or Buṣrā."}</p>`,
      src: [SRC.tabari, SRC.ibnkathir, SRC.baladhuri] });
  },
  5: () => {
    S.caliph = "ʿUmar ibn al-Khaṭṭāb";
    S.unity += 4;
    spawnEnemy({ name: "Bahman Jādhawayh's army, with elephants", faction: "persia", troops: 8, at: ["ctesiphon", "anbar", "jalula"], target: "hira", tag: "bridge" });
    const ab = S.armies.find((a) => a.cmd === "abu_ubayda");
    modal({ title: "The Passing of Abū Bakr al-Ṣiddīq", kicker: "Jumādā al-Ākhira, 13 AH · 634 CE",
      body: `<p>Abū Bakr falls ill. After consulting the senior Companions he names <b>ʿUmar ibn al-Khaṭṭāb</b> as his successor. He dies after about two years and three months as Khalīfa and is buried beside the Messenger ﷺ.</p>
      <p>ʿUmar is the first to be called <b>Amīr al-Muʾminīn</b>, Commander of the Believers. His first letter to Syria puts ${ab ? "Abū ʿUbayda" : "Abū ʿUbayda ibn al-Jarrāḥ"} in overall command there.</p>
      <p>In Iraq, a Persian army with elephants marches on al-Ḥīra.</p>`,
      src: [SRC.tabari, SRC.ibnsad, SRC.ibnkathir] });
  },
  6: () => {
    addArmy("sad", 4, "medina");
    const ub = S.regions.ubulla.owner === "caliphate" ? "ubulla" : (S.regions.bahrain.owner === "caliphate" ? "bahrain" : "medina");
    addArmy("utba", 2, ub);
    S.unity += 3;
    modal({ title: "Saʿd Goes to Iraq",
      body: `<p>ʿUmar wanted to lead the army to Iraq himself. The Companions advised him to stay in Madīna, so he appointed <b>Saʿd ibn Abī Waqqāṣ</b>. <b>ʿUtba ibn Ghazwān</b> is sent toward al-Ubulla.</p>
      <p>In Madīna, ʿUmar gathers the people behind one imām for the night prayers of Ramaḍān (Tarāwīḥ). <b>+3 Unity.</b></p>
      <p>When al-Ubulla is yours, you may found the garrison city of <b>al-Baṣra</b> there.</p>`,
      src: [SRC.tabari, SRC.bukhari + " (Kitāb Ṣalāt al-Tarāwīḥ)"] });
  },
  7: () => {
    S.men += 6;
    spawnEnemy({ name: "Heraclius' imperial army under Vahan", faction: "rome", troops: 32, at: ["hims", "antioch", "aleppo", "damascus"], target: "damascus", tag: "yarmuk" });
    modal({ title: "Heraclius Gathers His Army", portrait: ["heraclius", "Heraclius, emperor of Rome"],
      body: `<p>From Antioch, Heraclius sends a huge army of Romans, Armenians and Christian Arabs south against the Muslims in Syria. The Muslim commanders gather their forces together.</p>
      <p>ʿUmar calls the tribes to the frontiers: <b>+6k manpower</b>. Pull your Syrian armies together before the Romans arrive.</p>`,
      src: [SRC.tabari, SRC.baladhuri] });
  },
  8: () => {
    spawnEnemy({ name: "Rustam Farrukhzād's grand army", faction: "persia", troops: 30, at: ["ctesiphon", "jalula", "anbar"], target: "hira", tag: "qadisiyya" });
    const sad = S.armies.find((a) => a.cmd === "sad");
    addArmy("qaqa", 4, sad ? sad.loc : "medina");
    S.men += 4;
    modal({ title: "Rustam Marches", portrait: ["rustam", "Rustam Farrukhzād"],
      body: `<p>Yazdagird III sends his greatest general, <b>Rustam</b>, with the imperial army and its elephants. Saʿd sends envoys to the Persian court, among them <b>Ribʿī ibn ʿĀmir</b>, who tells Rustam:</p>
      <blockquote>“Allah has sent us to bring whoever He wills from the worship of servants to the worship of Allah, from the narrowness of this world to its breadth, and from the injustice of religions to the justice of Islam.”</blockquote>
      <p>al-Qaʿqāʿ ibn ʿAmr arrives from Syria with reinforcements. <b>+4k manpower.</b></p>`,
      src: [SRC.tabari, SRC.ibnkathir] });
  },
  10: () => {
    S.unity += 5;
    spawnEnemy({ name: "Mihrān's army at Jalūlāʾ", faction: "persia", troops: 9, at: ["jalula", "nahavand", "mosul"], target: "ctesiphon", tag: "jalula" });
    modal({ title: "The Hijrī Calendar",
      body: `<p>Letters reach ʿUmar dated only with a month and no year. He consults the Companions. On the advice of ʿAlī ibn Abī Ṭālib, the years are counted from the <b>Hijra</b>, the emigration from Makka to Madīna, with Muḥarram as the first month. <b>+5 Unity.</b></p>`,
      src: [SRC.tabari, SRC.ibnkathir] });
  },
  12: () => {
    const kh = S.armies.find((a) => a.cmd === "khalid");
    S.unity += 4;
    addArmy("abu_musa", 3, S.regions.ubulla.owner === "caliphate" ? "ubulla" : "medina");
    if (kh) {
      const heir = S.armies.find((a) => a !== kh && a.loc === kh.loc);
      if (heir) heir.troops += kh.troops; else S.regions[kh.loc].troops += kh.troops;
      removeArmy(kh);
    }
    modal({ title: "ʿUmar Removes Khālid from Command",
      body: `<p>ʿUmar removes Khālid ibn al-Walīd from command. He explains that he did not do it out of anger or because Khālid betrayed his trust, but <i>“because the people were tempted by him, and I feared they would rely on him. I wanted them to know that it is Allah who gives victory.”</i></p>
      <p>Khālid serves on under Abū ʿUbayda and retires to Ḥimṣ, where he dies in 21 AH. ${kh ? "His troops pass to the commanders around him." : ""} <b>+4 Unity.</b></p>
      <p><b>Abū Mūsā al-Ashʿarī</b> is sent to govern al-Baṣra. You may found <b>al-Kūfa</b> at al-Ḥīra.</p>`,
      src: [SRC.tabari, SRC.ibnkathir, SRC.dhahabi] });
  },
  14: () => {
    const sham = ["bosra", "damascus", "jerusalem", "caesarea", "hims", "antioch", "aleppo", "tabuk"];
    let lost = 0;
    for (const a of S.armies) if (sham.includes(a.loc)) { const l = a.troops * 0.25; a.troops -= l; lost += l }
    let heirLoc = null, heirTroops = 0;
    for (const c of ["abu_ubayda", "yazid"]) {
      const a = S.armies.find((a) => a.cmd === c);
      if (a) { heirLoc = heirLoc || a.loc; heirTroops += a.troops; removeArmy(a) }
    }
    addArmy("muawiya", Math.max(2, heirTroops), heirLoc || (S.regions.damascus.owner === "caliphate" ? "damascus" : "medina"));
    modal({ title: "The Year of Ashes and the Plague of ʿAmwās", kicker: "18 AH · 639 CE",
      body: `<p>Drought strikes the Ḥijāz, and the wind blows the dry earth like ash: <b>ʿĀm al-Ramāda</b>. ʿUmar refuses to eat butter or meat until the people are fed again, and writes to his governors for help.</p>
      <p>In Syria the <b>plague of ʿAmwās</b> spreads. ʿUmar, on his way there, turns back at Sargh on hearing the ḥadīth: <i>“If you hear of it in a land, do not enter it, and if it breaks out where you are, do not leave.”</i> When asked, “Do you flee from the decree of Allah?”, he answers: <i>“We flee from the decree of Allah to the decree of Allah.”</i></p>
      <p>Abū ʿUbayda, Muʿādh ibn Jabal and Yazīd ibn Abī Sufyān die of the plague. <b>Muʿāwiya</b> takes command in Syria. The armies of Syria lose ${fmt(lost)} men.</p>`,
      src: [SRC.bukhari + " (Kitāb al-Ṭibb)", SRC.tabari, SRC.ibnsad],
      choices: [
        { label: "Open the treasury to feed the people (−60 gold)", cls: "primary", fn: () => { S.gold -= 60; S.justice += 8; S.unity += 6; log("Caravans of food reach Madīna from Syria and Iraq.") } },
        { label: "Keep the treasury for the armies", fn: () => { S.unity -= 10; S.justice -= 6; log("The hungry gather in Madīna.") } },
      ] });
  },
  15: () => {
    const amr = S.armies.find((a) => a.cmd === "amr");
    if (S.regions.caesarea.owner === "rome") S.regions.caesarea.troops += 4;
    modal({ title: "ʿAmr Asks for Egypt",
      body: `<p>ʿAmr ibn al-ʿĀṣ asks ʿUmar for permission to march on Egypt, saying it is rich and weakly held. ʿUmar is hesitant, but gives permission.</p>`,
      src: [SRC.tabari, SRC.baladhuri, SRC.ibnkathir],
      choices: [
        { label: "Permit ʿAmr to march (+4k men for him)", cls: "primary", fn: () => {
          const at = amr ? amr.loc : (S.regions.jerusalem.owner === "caliphate" ? "jerusalem" : "tabuk");
          addArmy("amr", 4, at); S.flags.egypt = true; log("ʿAmr ibn al-ʿĀṣ sets out for Egypt.") } },
        { label: "Not yet", fn: () => {} },
      ] });
  },
  18: () => {
    S.flags.diwan = true; S.unity += 5;
    modal({ title: "The Dīwān",
      body: `<p>ʿUmar sets up the <b>Dīwān</b>, a register of the Muslims with the stipend each receives. Those who entered Islam first, and the family of the Messenger ﷺ, are placed first. <b>+20% income, +25% manpower, +5 Unity.</b></p>
      <p>He keeps the conquered farmland of the Sawād for all Muslims, now and to come, instead of dividing it among the soldiers.</p>`,
      src: [SRC.tabari, SRC.abuyusuf, SRC.baladhuri] });
  },
  20: () => {
    const kufa = S.regions.hira.owner === "caliphate" ? "hira" : "medina";
    addArmy("numan", 6, kufa); S.men += 5;
    spawnEnemy({ name: "Fīrūzān's last imperial army", faction: "persia", troops: 30, at: ["nahavand", "isfahan", "jalula", "ahwaz"], target: "ctesiphon", tag: "nahavand" });
    modal({ title: "The Persians Gather at Nahāwand", portrait: ["yazdagird", "Yazdagird III, king of Persia"],
      body: `<p>Yazdagird gathers a last great army at Nahāwand. ʿUmar again wants to lead in person and is advised to stay. He appoints <b>al-Nuʿmān ibn Muqarrin</b> and names who should take the banner after him if he falls. <b>+5k manpower.</b></p>`,
      src: [SRC.tabari, SRC.ibnkathir] });
  },
};

// ---------------------------------------------------------------- player actions
function canReach(a, to) {
  if (ADJ[a.loc].includes(to)) return true;
  return COMMANDERS[a.cmd].desert && DESERT[a.loc] && DESERT[a.loc].includes(to) && S.turn >= 4;
}

function moveArmy(a, to) {
  const R = S.regions[to];
  if (R.owner === "caliphate") {
    a.loc = to; a.moves -= 1; Sound.play("march"); render(); return;
  }
  // engagement
  const others = armiesAt(a.loc).filter((x) => x !== a && x.moves > 0);
  const fac = R.owner, reg = REGIONS[to];
  const our = () => armyPower(a) + (S._withOthers ? others.reduce((s, x) => s + armyPower(x), 0) : 0);
  const def = regionDefense(to);
  S._withOthers = others.length > 0;
  const hasArmy = enemiesAt(to).length > 0;
  const choices = [];
  const chanceTerms = () => {
    const ratio = our() / Math.max(0.1, def);
    let c = (ratio - 0.9) * 0.45 + (S.justice - 50) / 300 + (COMMANDERS[a.cmd].terms || 0);
    if (fac === "ridda") c = (ratio - 0.8) * 0.4 + (S.unity - 40) / 150;
    if (reg.capital) c *= 0.4;
    return clamp(c, 0, 0.85);
  };
  const noTerms = hasArmy || (fac === "ridda" && reg.leader && ["Musaylima", "Ṭulayḥa al-Asadī"].includes(reg.leader));
  const odds = () => {
    const p = our(), d = def;
    return Math.round(100 * p * p / (p * p + d * d));
  };
  const describe = () => `<p>${FACTIONS[fac].name} hold <b>${reg.name}</b>${reg.leader ? " under " + reg.leader : ""}: about ${fmt(R.troops + enemiesAt(to).reduce((s, e) => s + e.troops, 0))} men${reg.fort > 1.2 ? " behind strong walls" : ""}.</p>
    ${enemiesAt(to).map((e) => `<p>⚑ ${e.name} (${fmt(e.troops)}) is here.</p>`).join("")}
    <p>Your force: <b>${COMMANDERS[a.cmd].name}</b> with ${fmt(a.troops)}${S._withOthers ? ` and ${others.length} more ${others.length > 1 ? "armies" : "army"} (${fmt(others.reduce((s, x) => s + x.troops, 0))})` : ""}.</p>
    <p>Chance of victory in battle: <b>${odds()}%</b>.${noTerms ? "" : ` Chance they accept terms: <b>${Math.round(chanceTerms() * 100)}%</b>.`}</p>`;
  if (!noTerms) {
    if (fac === "ridda") choices.push({ label: "Send Abū Bakr's letter calling them to return", fn: () => offerTerms(a, others, to, chanceTerms()) });
    else choices.push({ label: "Offer the three choices: Islam, a treaty with jizya, or battle", fn: () => offerTerms(a, others, to, chanceTerms()) });
  }
  choices.push({ label: "Give battle", cls: "primary", fn: () => battle(a, others, to) });
  if (others.length) choices.push({ label: S._withOthers ? "Go alone, without the other armies" : "Bring the other armies here", fn: () => { S._withOthers = !S._withOthers; modal({ title: "Before " + reg.name, body: describe(), choices }) } });
  choices.push({ label: "Withdraw", fn: () => {} });
  const intro = fac === "ridda" ? `<p class="hint">Abū Bakr ordered his commanders to call the tribes back before fighting, and to fight only those who refused.</p>`
    : `<p class="hint">The Muslim commanders were told to offer three choices before fighting: Islam, a treaty with jizya, or battle (${SRC.muslim}, Kitāb al-Jihād).</p>`;
  modal({ title: "Before " + reg.name, body: intro + describe(), choices });
}

function joined(a, others) { return S._withOthers ? [a, ...others] : [a] }

function offerTerms(a, others, to, chance) {
  const reg = REGIONS[to], R = S.regions[to], fac = R.owner;
  if (Math.random() < chance) {
    const force = joined(a, others);
    if (to === "jerusalem") { jerusalemTreaty(force); return }
    capture(to, force, true);
    Sound.play("victory");
    modal({ title: `${reg.name} Accepts Terms`,
      body: fac === "ridda"
        ? `<p>The people of ${reg.name} return to Islam and agree to pay zakāt. Their men will join your armies. <b>+${fmt(reg.men * 3)} manpower, +4 Unity.</b></p>`
        : `<p>The people of ${reg.name} make peace. They keep their lives, property and places of worship and pay the jizya, and the Muslims take on their protection. <b>+2 Justice.</b></p>` });
  } else {
    modal({ title: `${reg.name} Refuses`, body: `<p>Your envoys come back with a refusal.${a.moves > 0 ? " You may still give battle." : ""}</p>`,
      choices: [{ label: "Give battle", cls: "primary", fn: () => battle(a, others, to) }, { label: "Withdraw", fn: () => { a.moves = 0 } }] });
  }
}

function jerusalemTreaty(force) {
  capture("jerusalem", force, true);
  S.justice += 10; S.unity += 8; S.flags.jerusalem = true;
  Sound.play("victory");
  const who = S.caliph.startsWith("ʿUmar") ? "ʿUmar" : "the Khalīfa";
  modal({ title: "The Keys of Jerusalem",
    body: `<p>Patriarch Sophronius agrees to surrender Īliyāʾ, but only to the Khalīfa in person. ${who} travels from Madīna with a single servant, the two of them taking turns to ride.</p>
    <p>He gives the people a covenant of safety <i>“for their lives, their property, their churches and their crosses… their churches shall not be lived in nor destroyed.”</i> When the time of prayer comes while he is at the Church of the Holy Sepulchre, he prays outside it, so that the Muslims would not later claim the church as a mosque.</p>
    <p><b>+10 Justice, +8 Unity.</b></p>`,
    src: [SRC.tabari + " (the text of the covenant)", SRC.ibnkathir] });
}

function capture(to, force, byTreaty) {
  const R = S.regions[to], reg = REGIONS[to], fac = R.owner;
  for (const e of enemiesAt(to)) { const back = nearestOwnedExcept(e.faction, to); if (back) e.loc = back; else e.troops = 0 }
  S.enemies = S.enemies.filter((e) => e.troops > 0.3);
  R.owner = "caliphate"; R.troops = 1; R.unrest = 0;
  for (const x of force) { x.loc = to; x.moves = 0 }
  if (fac === "ridda") { S.men += reg.men * 3; S.unity += 4; }
  else if (byTreaty) { S.justice += 2; S.gold += Math.round(reg.gold * 0.5) }
  log(fac === "ridda" ? `${reg.name} returns to the fold.` : `${reg.name} joins the Caliphate${byTreaty ? " by treaty" : ""}.`);
  if (to === "yamama" && !S.flags.quran) quranEvent();
  if (to === "ctesiphon") S.flags.madain = true;
}
function nearestOwnedExcept(f, except) {
  for (const n of ADJ[except]) if (S.regions[n].owner === f) return n;
  return null;
}

function quranEvent() {
  S.flags.quran = true;
  modal({ title: "Gathering the Qurʾān",
    body: `<p>Many who knew the Qurʾān by heart were martyred at al-Yamāma. ʿUmar comes to Abū Bakr: <i>“I fear that more reciters will be killed in other battles and much of the Qurʾān will be lost.”</i> At first Abū Bakr asks how he could do what the Messenger ﷺ did not do. Then Allah opens his heart to it.</p>
    <p>They call on <b>Zayd ibn Thābit</b>, who had written down revelation. He gathers it from parchments, palm stalks, flat stones and the memories of men, and writes it into one collection, which stays with Abū Bakr, then ʿUmar, then Ḥafṣa.</p>`,
    src: [SRC.bukhari + " (Kitāb Faḍāʾil al-Qurʾān)"],
    choices: [{ label: "Commission Zayd ibn Thābit (−30 gold, +12 Unity)", cls: "primary", fn: () => { S.gold -= 30; S.unity += 12; log("Zayd ibn Thābit gathers the Qurʾān into one collection.") } }] });
}

function battleTitle(to, enemyArmies) {
  for (const e of enemyArmies) if (e.tag && BATTLES[e.tag] && !S.shownBattles[e.tag] && (e.tag !== "raid" || to === "medina")) return e.tag;
  if (to === "jerusalem" && S.turn < 7 && !S.shownBattles.jerusalem_ajnadayn) return "jerusalem_ajnadayn";
  if (BATTLES[to] && !S.shownBattles[to]) return to;
  return null;
}

function resolve(P, D) {
  const pWin = P * P / (P * P + D * D);
  const win = Math.random() < pWin;
  return { win, pWin };
}

function battle(a, others, to) {
  const force = joined(a, others);
  const reg = REGIONS[to], R = S.regions[to];
  const foes = enemiesAt(to);
  const P = force.reduce((s, x) => s + armyPower(x), 0), D = regionDefense(to);
  const our0 = force.reduce((s, x) => s + x.troops, 0), their0 = R.troops + foes.reduce((s, e) => s + e.troops, 0);
  const { win } = resolve(P, D);
  const key = battleTitle(to, foes);
  if (key) S.shownBattles[key] = true;
  let ourLoss, theirLoss;
  if (win) {
    ourLoss = our0 * clamp(0.28 * D / P, 0.04, 0.4) * rnd(0.7, 1.2);
    theirLoss = their0;
    for (const x of force) x.troops = Math.max(0.3, x.troops - ourLoss * x.troops / our0);
    for (const e of foes) e.troops *= rnd(0.15, 0.35);           // survivors flee
    capture(to, force, false);
    Sound.play("battle"); setTimeout(() => Sound.play("victory"), 1400);
  } else {
    ourLoss = our0 * rnd(0.35, 0.55);
    theirLoss = their0 * clamp(0.25 * P / D, 0.05, 0.5);
    for (const x of force) { x.troops = Math.max(0.2, x.troops - ourLoss * x.troops / our0); x.moves = 0 }
    let left = theirLoss;
    const fromG = Math.min(R.troops, left * R.troops / their0); R.troops -= fromG; left -= fromG;
    for (const e of foes) e.troops -= left * e.troops / Math.max(0.1, their0 - R.troops - fromG + left);
    S.unity -= 3;
    Sound.play("battle"); setTimeout(() => Sound.play("defeat"), 1400);
    log(`Defeat before ${reg.name}.`);
  }
  // Nahāwand: al-Nuʿmān falls as victory comes
  let extra = "";
  if (win && key === "nahavand") {
    const n = force.find((x) => x.cmd === "numan");
    if (n) { n.cmd = "hudhayfa"; extra = "<p>al-Nuʿmān ibn Muqarrin is martyred. As he asked, his death is hidden until the battle is won. <b>Ḥudhayfa ibn al-Yamān</b> takes the banner.</p>" }
  }
  const B = key ? BATTLES[key] : null;
  const result = `<p class="${win ? "win" : "loss"}">${win ? "Victory" : "Defeat"}. You lost ${fmt(ourLoss)} men; the enemy lost about ${fmt(theirLoss)}.</p>`;
  const hist = B ? `<div class="hist"><h4>In history</h4><p>${B.text}</p>${!win ? "<p><i>This time the day went the other way.</i></p>" : ""}${cite(B.src)}</div>` : "";
  const foeKinds = FOE_KINDS[REGIONS[to].owner] || FOE_KINDS.rome;
  const ourKinds = [...force.map(kindOf), ...OUR_KINDS].slice(0, 3);
  modal({ title: B ? B.title : (win ? "Victory at " : "Defeat at ") + reg.name, body: sceneHTML(ourKinds, foeKinds, win) + result + extra + hist, music: "battle" });
  if (win && REGIONS[to].owner !== "ridda") afterConquest(to);
  if (win && to === "jerusalem") { S.justice += 6; S.flags.jerusalem = true }
}

function afterConquest(to) {
  const reg = REGIONS[to];
  modal({ title: "Terms for " + reg.name,
    body: `<p>${reg.name} has been taken. How will you settle it?</p>`,
    choices: [
      { label: "Grant safety (amān): people keep their homes, faith and property, and pay jizya", cls: "primary", hint: "+3 Justice", fn: () => { S.justice += 3 } },
      { label: `Take the spoils of war (+${reg.gold * 2} gold; income halved for a year)`, hint: "−2 Justice", fn: () => { S.gold += reg.gold * 2; S.regions[to].unrest = 2; S.justice -= 2; Sound.play("coins") } },
    ] });
}

function recruit(a) {
  if (S.gold < 15 || S.men < 1) return;
  S.gold -= 15; S.men -= 1; a.troops += 1; Sound.play("coins"); render();
}
function garrison(a) {
  if (a.troops <= 1.2) return;
  a.troops -= 1; S.regions[a.loc].troops += 1; Sound.play("build"); render();
}
function mergeInto(a, b) {
  a.troops += b.troops; removeArmy(b); S.selected = a.id; Sound.play("tap"); render();
}
function foundMisr(r) {
  const reg = REGIONS[r];
  if (S.gold < 80) return;
  S.gold -= 80; S.regions[r].misr = true; S.regions[r].troops += 2; S.unity += 3; Sound.play("build");
  log(`${reg.misr} is founded beside ${reg.name}.`);
  modal({ title: "Founding of " + reg.misr,
    body: `<p>The armies settle in a new garrison city, <b>${reg.misr}</b>, laid out around its mosque. It can now raise troops, and earns more each half-year.</p>`,
    src: [SRC.tabari, SRC.baladhuri] });
}
function canRecruitAt(r) { return S.regions[r].owner === "caliphate" && (REGIONS[r].recruit || S.regions[r].misr) }

// ---------------------------------------------------------------- end of turn
function endTurn() {
  if (S.over || modalOpen) return;
  Sound.play("tap");
  aiTurn();
  // economy
  const inc = income(), up = upkeep();
  S.gold += inc - up;
  S.men = Math.round((S.men + manpowerGain()) * 10) / 10;
  if (S.gold < 0) { S.unity -= 4; for (const a of S.armies) a.troops *= 0.95; log("The treasury is empty and soldiers go home unpaid.") }
  for (const id in S.regions) {
    const R = S.regions[id];
    if (R.unrest > 0) R.unrest--;
    if (R.owner !== "caliphate") R.troops = Math.min(R.base, R.troops + (R.owner === "ridda" ? 0.2 : 0.35));
  }
  for (const a of S.armies) { if (a.away > 0) { a.away--; if (a.away === 0) { a.loc = "medina"; S.gold += 30; log("Usāma's army returns safely with spoils, 40 or 70 days after it set out.") } } a.moves = COMMANDERS[a.cmd].moves || 1 }
  S.justice = clamp(S.justice, 0, 100); S.unity = clamp(S.unity, 0, 100);
  if (owned("ridda").length === 0 && !S.flags.riddaOver) {
    S.flags.riddaOver = true; S.unity += 10;
    modal({ title: "Arabia United", body: `<p>The last of the rebel tribes has returned. For the first time, all of Arabia answers to one authority in Madīna. <b>+10 Unity.</b></p>`, src: [SRC.tabari] });
  }
  if (checkDefeat()) return;
  if (S.turn >= LAST_TURN) { ending(); return }
  S.turn++;
  log("— " + dateStr(S.turn) + " —");
  if (EVENTS[S.turn]) EVENTS[S.turn]();
  render();
  save();
}

function aiTurn() {
  for (const e of [...S.enemies]) {
    if (e.troops < 0.5) continue;
    let next = e.target ? pathStep(e.loc, e.target) : null;
    if (!next) {
      // no march order: strike a weak neighbour
      const prey = ADJ[e.loc].filter((n) => S.regions[n].owner === "caliphate" && regionDefense(n) < e.troops * QUALITY[e.faction] * 0.6);
      if (prey.length) next = prey[0]; else continue;
    }
    const R = S.regions[next];
    if (R.owner === e.faction) { e.loc = next; continue }
    if (R.owner !== "caliphate") { e.target = null; continue }
    const P = e.troops * QUALITY[e.faction], D = regionDefense(next);
    if (P < D * 0.55 && e.tag !== "raid") continue;     // too strong: wait
    enemyAttack(e, next, P, D);
  }
  S.enemies = S.enemies.filter((e) => e.troops >= 0.5);
}

function enemyAttack(e, to, P, D) {
  const reg = REGIONS[to], R = S.regions[to];
  const def = armiesAt(to);
  const ours0 = R.troops + def.reduce((s, a) => s + a.troops, 0);
  const { win } = resolve(D, P);          // win = defenders hold
  const key = battleTitle(to, [e]); if (key) S.shownBattles[key] = true;
  let ourLoss, theirLoss;
  if (win) {
    theirLoss = e.troops * rnd(0.5, 0.8);
    ourLoss = ours0 * clamp(0.25 * P / D, 0.03, 0.4);
    e.troops -= theirLoss;
    if (e.troops < 2 || e.tag) { e.target = null }
    const back = nearestOwned(e.faction, e.loc); if (back) e.loc = back;
    R.troops = Math.max(0.3, R.troops - ourLoss * R.troops / Math.max(0.1, ours0));
    for (const a of def) a.troops = Math.max(0.3, a.troops - ourLoss * a.troops / Math.max(0.1, ours0));
    S.unity += 2;
    Sound.play("battle");
  } else {
    ourLoss = ours0 * rnd(0.4, 0.6); theirLoss = e.troops * clamp(0.25 * D / P, 0.03, 0.4);
    e.troops -= theirLoss;
    R.owner = e.faction; R.troops = Math.max(1, e.troops * 0.25); e.loc = to;
    for (const a of def) {
      a.troops *= rnd(0.4, 0.6);
      const back = ADJ[to].find((n) => S.regions[n].owner === "caliphate");
      if (back) a.loc = back; else removeArmy(a);
    }
    S.unity -= 5;
    log(`${reg.name} is lost to ${FACTIONS[e.faction].name}.`);
    Sound.play("defeat");
  }
  const B = key ? BATTLES[key] : null;
  modal({ title: B ? B.title : (win ? `${reg.name} Holds` : `${reg.name} Falls`), kicker: `${e.name} attacks · ${dateStr(S.turn)}`, music: "battle",
    body: sceneHTML([...def.map(kindOf), ...OUR_KINDS].slice(0, 3), FOE_KINDS[e.faction], win) + `<p class="${win ? "win" : "loss"}">${win ? "Your defenders held." : "Your defenders were overwhelmed."} You lost ${fmt(ourLoss)} men; the enemy lost about ${fmt(theirLoss)}.</p>` +
      (B ? `<div class="hist"><h4>In history</h4><p>${B.text}</p>${key === "bridge" ? (win ? "<p><i>This time the line held.</i></p>" : "") : (!win ? "<p><i>This time the day went the other way.</i></p>" : "")}${cite(B.src)}</div>` : "") });
}

function checkDefeat() {
  if (S.regions.medina.owner !== "caliphate") { gameOver("Madīna Has Fallen", "<p>The seat of the caliphate has been taken. Your campaign ends here.</p>"); return true }
  if (S.unity <= 0) { gameOver("The Community Divides", "<p>Unity has run out, and the tribes go their own ways. Your campaign ends here.</p>"); return true }
  return false;
}
function gameOver(title, body) {
  S.over = true; save();
  modal({ title, body, choices: [{ label: "Begin again", cls: "primary", fn: () => { newGame(); EVENTS[0](); render() } }] });
}

function score() {
  const mine = owned();
  let s = mine.length * 10 + S.justice + S.unity;
  if (mine.includes("jerusalem")) s += 20;
  if (mine.includes("ctesiphon")) s += 15;
  if (mine.includes("alexandria")) s += 15;
  return Math.round(s);
}

function ending() {
  S.over = true;
  const sc = score();
  const rank = sc >= 420 ? "Like the companions of the Rāshidūn: a legacy that lasts for ages" : sc >= 320 ? "A strong and just state" : sc >= 220 ? "A firm foundation" : "A fragile beginning";
  Sound.play("page");
  modal({ title: "The Martyrdom of ʿUmar", kicker: "Dhū al-Ḥijja, 23 AH · 644 CE",
    body: `<p>As ʿUmar leads the dawn prayer in the Mosque of the Prophet ﷺ, Abū Luʾluʾa, a Persian slave, stabs him. He dies a few days later and is buried beside the Messenger ﷺ and Abū Bakr. Before he dies he names six Companions to choose the next Khalīfa from among themselves: ʿUthmān, ʿAlī, Ṭalḥa, al-Zubayr, ʿAbd al-Raḥmān ibn ʿAwf and Saʿd.</p>
    <p>They choose <b>ʿUthmān ibn ʿAffān</b>, who later sends copies of one standard Muṣḥaf to the great cities. After him comes <b>ʿAlī ibn Abī Ṭālib</b>, the fourth of the Rightly Guided. Ahl al-Sunna hold all four in honour and love every one of the Companions.</p>
    <hr><p><b>Your caliphate:</b> ${owned().length} regions, Justice ${Math.round(S.justice)}, Unity ${Math.round(S.unity)}.</p>
    <p class="score">Score ${sc}: <b>${rank}</b></p>`,
    src: [SRC.bukhari + " (the account of ʿUmar's death and the shūrā; the gathering of the Muṣḥaf under ʿUthmān)", SRC.tabari],
    choices: [{ label: "Begin again", cls: "primary", fn: () => { newGame(); EVENTS[0](); render() } }] });
}

// ---------------------------------------------------------------- save
function save() { store.set("rashidun.save", JSON.stringify({ S, uid })) }
function load() {
  try { const d = JSON.parse(store.get("rashidun.save")); if (d && d.S && !d.S.over) { S = d.S; uid = d.uid; return true } } catch (e) {}
  return false;
}

// ---------------------------------------------------------------- rendering
const cv = $("#map"), g = cv.getContext("2d");
let base = 2, hits = [], cw = 0, ch = 0, dpr = 1;
const view = { z: 1, cx: 240, cy: 208 };
const sc = () => base * view.z;
const toScreen = (x, y) => [(x - view.cx) * sc() + cw / 2, (y - view.cy) * sc() + ch / 2];
const toMap = (x, y) => [(x - cw / 2) / sc() + view.cx, (y - ch / 2) / sc() + view.cy];
function clampView() {
  view.z = clamp(view.z, 1, 4);
  const hw = cw / 2 / sc(), hh = ch / 2 / sc();
  view.cx = hw * 2 >= 480 ? 240 : clamp(view.cx, hw, 480 - hw);
  view.cy = hh * 2 >= 416 ? 208 : clamp(view.cy, hh, 416 - hh);
}
function zoomAt(f, sx, sy) {
  const [mx0, my0] = toMap(sx, sy);
  view.z = clamp(view.z * f, 1, 4);
  const [mx1, my1] = toMap(sx, sy);
  view.cx += mx0 - mx1; view.cy += my0 - my1; clampView(); draw();
}
function resize() {
  const box = $("#mapwrap").getBoundingClientRect();
  dpr = window.devicePixelRatio || 1; cw = box.width; ch = box.height;
  base = Math.min(cw / 480, ch / 416);
  cv.style.width = cw + "px"; cv.style.height = ch + "px";
  cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
  clampView(); render();
}

function reachable(a) {
  const out = new Set(ADJ[a.loc]);
  if (COMMANDERS[a.cmd].desert && DESERT[a.loc] && S.turn >= 4) for (const d of DESERT[a.loc]) out.add(d);
  return out;
}

function draw() {
  if (!S) return;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.fillStyle = "#2b5a86"; g.fillRect(0, 0, cw, ch);
  const k = sc() * dpr;
  g.setTransform(k, 0, 0, k, (cw / 2 - view.cx * sc()) * dpr, (ch / 2 - view.cy * sc()) * dpr);
  g.imageSmoothingEnabled = false;
  g.drawImage(IMG.map, 0, 0);
  hits = [];
  // roads
  g.lineWidth = 1; g.setLineDash([2, 2]);
  for (const [a, b] of EDGES) { g.strokeStyle = "rgba(70,45,25,0.55)"; g.beginPath(); g.moveTo(mx(a), my(a)); g.lineTo(mx(b), my(b)); g.stroke() }
  g.strokeStyle = "rgba(150,70,20,0.6)"; g.setLineDash([1, 3]);
  for (const [a, b] of DESERT_EDGES) { g.beginPath(); g.moveTo(mx(a), my(a)); g.lineTo(mx(b), my(b)); g.stroke() }
  g.setLineDash([]);
  const sel = S.selected ? armyById(S.selected) : null;
  const targets = sel && sel.moves > 0 ? reachable(sel) : new Set();
  // regions
  for (const id in REGIONS) {
    const R = S.regions[id], reg = REGIONS[id], x = mx(id), y = my(id), F = FACTIONS[R.owner];
    // territory disc
    g.fillStyle = F.color + "55"; g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill();
    g.strokeStyle = F.ring; g.lineWidth = 1; g.stroke();
    if (targets.has(id)) {
      g.strokeStyle = R.owner === "caliphate" ? "#2e7d32" : "#ffd166"; g.lineWidth = 2;
      g.beginPath(); g.arc(x, y, 13, 0, 7); g.stroke();
    }
    if (S.selRegion === id) { g.strokeStyle = "#fff"; g.lineWidth = 1; g.setLineDash([2, 2]); g.beginPath(); g.arc(x, y, 15, 0, 7); g.stroke(); g.setLineDash([]) }
    const ic = IMG[reg.icon];
    if (ic && ic.width) g.drawImage(ic, Math.round(x - ic.width / 2), Math.round(y - ic.height / 2 - 1));
    const bn = IMG[F.banner]; if (bn && bn.width) g.drawImage(bn, Math.round(x - 15), Math.round(y - 20));
    if (R.misr) { g.fillStyle = "#2e7d32"; g.fillRect(x + 6, y - 11, 4, 4) }
    // label
    g.font = "bold 6px Georgia, serif"; g.textAlign = "center";
    const label = R.misr ? reg.misr : reg.name.replace(/ \(.*\)/, "").replace(/ & .*/, "");
    g.lineWidth = 2; g.strokeStyle = "rgba(255,245,220,0.9)"; g.strokeText(label, x, y + 14); g.fillStyle = "#2a1a10"; g.fillText(label, x, y + 14);
    if (R.owner !== "caliphate" || R.troops > 0) {
      const t = (Math.round(R.troops * 10) / 10).toString();
      g.font = "bold 6px sans-serif"; const w = g.measureText(t).width + 4;
      g.fillStyle = F.ring; g.fillRect(x + 4, y + 2, w, 7); g.fillStyle = "#fff"; g.textAlign = "left"; g.fillText(t, x + 6, y + 8);
    }
    hits.push({ kind: "region", id, x: x - 12, y: y - 12, w: 24, h: 24 });
  }
  // enemy armies
  const stackCount = {};
  for (const e of S.enemies) {
    const k = e.loc; const n = stackCount[k] = (stackCount[k] || 0) + 1;
    const x = mx(k) - 30, y = my(k) - 4 + (n - 1) * 11;
    drawToken(x, y, FACTIONS[e.faction], FOE_KINDS[e.faction][e.id % 3], e.troops, false);
    hits.push({ kind: "enemy", id: e.id, x, y: y - 2, w: 22, h: 12 });
  }
  // our armies
  const ourCount = {};
  for (const a of S.armies) {
    if (a.away) continue;
    const n = ourCount[a.loc] = (ourCount[a.loc] || 0) + 1;
    const x = mx(a.loc) + 12 + Math.floor((n - 1) / 3) * 27, y = my(a.loc) - 10 + ((n - 1) % 3) * 11;
    drawToken(x, y, FACTIONS.caliphate, kindOf(a), a.troops, a.id === S.selected, a.moves > 0);
    hits.push({ kind: "army", id: a.id, x, y: y - 2, w: 24, h: 12 });
  }
}
function drawToken(x, y, F, mount, troops, selected, ready) {
  g.fillStyle = selected ? "#ffd166" : "rgba(30,20,15,0.75)"; g.fillRect(x - 1, y - 1, 26, 12);
  g.fillStyle = selected ? "#2a1a10" : (ready === false ? "#aaa" : "#fff");
  if (!drawPerson(g, mount, "idle_down", x + 1, y - 5, 0.34, performance.now() / 1000 + x * 0.01)) { const im = IMG.camel; if (im && im.width) g.drawImage(im, x, y, 13, 8) }
  g.font = "bold 6px sans-serif"; g.textAlign = "left";
  g.fillText(String(Math.round(troops * 10) / 10), x + 14, y + 7);
  g.fillStyle = F.color; g.fillRect(x - 1, y - 1, 2, 12);
}

function render() {
  if (!S) return;
  draw();
  $("#date").textContent = dateStr(S.turn);
  $("#caliph").textContent = "Khalīfa: " + S.caliph;
  $("#gold").textContent = Math.round(S.gold);
  $("#gold").title = `+${income()} income, −${upkeep()} army pay each half-year`;
  $("#men").textContent = fmt(S.men);
  $("#justice").textContent = Math.round(S.justice);
  $("#unity").textContent = Math.round(S.unity);
  $("#turns").textContent = `${LAST_TURN - S.turn + 1} turns left`;
  $("#sound").textContent = Sound.on ? "🔊" : "🔈";
  $("#music").style.opacity = Sound.musicOn ? 1 : 0.45;
  panel();
}

function panel() {
  const p = $("#info"); let h = "";
  const sel = S.selected ? armyById(S.selected) : null;
  if (sel) {
    const C = COMMANDERS[sel.cmd];
    h += `<div class="card army"><img src="assets/banner_caliphate.png" class="px" alt=""><div><h3>${C.name}</h3>${C.title ? `<div class="sub">${C.title}</div>` : ""}
      <div>${fmt(sel.troops)} men · at ${REGIONS[sel.loc].name}</div><div class="sub">Skill ×${C.skill} · ${sel.moves > 0 ? `${sel.moves} move${sel.moves > 1 ? "s" : ""} left` : "has moved"}${C.desert ? " · knows the desert road" : ""}</div></div></div>`;
    h += `<div class="actions">`;
    if (canRecruitAt(sel.loc)) h += `<button data-act="recruit" ${S.gold < 15 || S.men < 1 ? "disabled" : ""}>Recruit 1k (15 gold, 1k men)</button>`;
    h += `<button data-act="garrison" ${sel.troops <= 1.2 ? "disabled" : ""}>Leave 1k as garrison</button>`;
    for (const o of armiesAt(sel.loc)) if (o !== sel) h += `<button data-act="merge" data-id="${o.id}">Take in ${COMMANDERS[o.cmd].name.split(" ")[0]}'s men</button>`;
    h += `</div><p class="hint">${sel.moves > 0 ? "Click a ringed region to move there or attack it." : "This army has moved this turn."}</p>`;
  }
  const r = S.selRegion;
  if (r) {
    const R = S.regions[r], reg = REGIONS[r];
    h += `<div class="card"><img src="assets/${FACTIONS[R.owner].banner}.png" class="px" alt=""><div><h3>${R.misr ? reg.misr + " (" + reg.name + ")" : reg.name}</h3><div class="sub">${FACTIONS[R.owner].name}${reg.leader && R.owner !== "caliphate" ? " · " + reg.leader : ""}</div>
      <div>Garrison ${fmt(R.troops)} · walls ×${reg.fort}${R.owner === "caliphate" ? ` · ${reg.gold + (R.misr ? 6 : 0)} gold${R.unrest ? " (halved: unrest)" : ""}` : ` · worth ${reg.gold} gold`}</div>
      ${reg.note ? `<p class="note">${reg.note}</p>` : ""}</div></div>`;
    if (R.owner === "caliphate" && reg.misr && !R.misr && yearOf(S.turn) >= reg.misrYear && (reg.misr !== "Fusṭāṭ" || S.flags.egypt || true))
      h += `<div class="actions"><button data-act="misr" ${S.gold < 80 ? "disabled" : ""}>Found ${reg.misr} (80 gold)</button></div>`;
    else if (R.owner === "caliphate" && reg.misr && !R.misr) h += `<p class="hint">${reg.misr} can be founded here from ${reg.misrYear} AH.</p>`;
    const es = enemiesAt(r); for (const e of es) h += `<p>⚑ <b>${e.name}</b>: ${fmt(e.troops)}</p>`;
    const ours = armiesAt(r).filter((a) => a.id !== S.selected);
    if (ours.length) h += `<div class="actions">${ours.map((a) => `<button data-act="select" data-id="${a.id}">${COMMANDERS[a.cmd].name} (${fmt(a.troops)})</button>`).join("")}</div>`;
  }
  const away = S.armies.filter((a) => a.away);
  if (away.length) h += `<p class="hint">Away on campaign: ${away.map((a) => COMMANDERS[a.cmd].name + ` (back in ${a.away})`).join(", ")}</p>`;
  h += `<h4>Chronicle</h4><div class="log">${S.log.slice(0, 14).map((l) => `<div>${l.msg}</div>`).join("")}</div>`;
  p.innerHTML = h;
  p.querySelectorAll("button[data-act]").forEach((b) => b.onclick = () => {
    const act = b.dataset.act, id = +b.dataset.id;
    if (act === "recruit") recruit(sel);
    if (act === "garrison") garrison(sel);
    if (act === "merge") mergeInto(sel, armyById(id));
    if (act === "select") { S.selected = id; Sound.play("tap"); render() }
    if (act === "misr") foundMisr(r);
  });
}

const pointers = new Map(); let dragMoved = false, pinch0 = 0;
cv.addEventListener("pointerdown", (ev) => { cv.setPointerCapture(ev.pointerId); pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); dragMoved = false;
  if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y) } });
cv.addEventListener("pointermove", (ev) => {
  const p = pointers.get(ev.pointerId); if (!p) return;
  const dx = ev.clientX - p.x, dy = ev.clientY - p.y;
  if (pointers.size === 2) {
    p.x = ev.clientX; p.y = ev.clientY;
    const [a, b] = [...pointers.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y);
    const r = cv.getBoundingClientRect();
    if (pinch0) zoomAt(d / pinch0, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
    pinch0 = d; dragMoved = true; return;
  }
  if (!dragMoved && Math.hypot(dx, dy) < 6) return;
  dragMoved = true; p.x = ev.clientX; p.y = ev.clientY;
  view.cx -= dx / sc(); view.cy -= dy / sc(); clampView(); draw();
});
const endPointer = (ev) => {
  const was = pointers.has(ev.pointerId); pointers.delete(ev.pointerId); if (pointers.size < 2) pinch0 = 0;
  if (was && !dragMoved && pointers.size === 0 && ev.type === "pointerup") clickAt(ev);
};
cv.addEventListener("pointerup", endPointer); cv.addEventListener("pointercancel", endPointer);
cv.addEventListener("wheel", (ev) => { ev.preventDefault(); const r = cv.getBoundingClientRect(); zoomAt(ev.deltaY < 0 ? 1.15 : 1 / 1.15, ev.clientX - r.left, ev.clientY - r.top) }, { passive: false });

function clickAt(ev) {
  if (!S || S.over || modalOpen) return;
  const b = cv.getBoundingClientRect();
  const [x, y] = toMap(ev.clientX - b.left, ev.clientY - b.top);
  const hit = [...hits].reverse().find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
  if (!hit) return;
  const sel = S.selected ? armyById(S.selected) : null;
  if (hit.kind === "army") { S.selected = hit.id === S.selected ? null : hit.id; S.selRegion = armyById(hit.id).loc; Sound.play("tap"); render(); return }
  const rid = hit.kind === "region" ? hit.id : S.enemies.find((e) => e.id === hit.id).loc;
  if (sel && sel.moves > 0 && rid !== sel.loc && reachable(sel).has(rid)) { S.selRegion = rid; moveArmy(sel, rid); render(); return }
  S.selRegion = rid;
  const mine = armiesAt(rid).find((a) => a.moves > 0) || armiesAt(rid)[0];
  S.selected = mine ? mine.id : null;
  Sound.play("tap"); render();
}

// ---------------------------------------------------------------- boot
function howTo() {
  modal({ title: "How to Play", kicker: "Banners of the Rightly Guided",
    body: `<p>You guide the caliphate from Madīna over twelve years, from 11 AH to 23 AH. Each turn is half a year.</p>
    <ul>
    <li><b>Armies</b> carry a commander's name and a banner. Click one, then click a ringed neighbouring region. Moving into your own land costs a move. Moving into enemy land opens talks or battle.</li>
    <li><b>Terms before battle.</b> To the Ridda tribes you can send Abū Bakr's letter. To Persian and Roman cities you can offer the three choices. Higher <b>Justice</b> makes cities more willing to accept.</li>
    <li><b>Unity</b> strengthens your armies and brings more men. It falls with defeats and hardship. If it reaches zero, or Madīna falls, the campaign ends.</li>
    <li><b>Gold</b> comes from your regions. Armies cost pay every turn. Recruit in Madīna, Makka or a garrison city (Baṣra, Kūfa, Fusṭāṭ).</li>
    <li>History arrives on its own schedule: new commanders, imperial armies, plague and famine. Every event names the Sunni histories and ḥadīth collections it draws on.</li>
    </ul>
    <p class="hint">Out of respect, the Prophet Muḥammad ﷺ, the other prophets and the Companions are never shown. Muslim commanders appear only as names under banners. The soldiers you see are unnamed. The music is in maqām Ḥijāz, played on oud, ney and frame drum; the 🎵 button turns it off.</p>` });
}

function sources() {
  modal({ title: "Sources", kicker: "Sunni histories and ḥadīth collections",
    body: `<ul>${Object.values(SRC).map((s) => `<li>${s}</li>`).join("")}</ul>
    <p>Where the reports give different dates (for example al-Yarmūk in 13 or 15 AH, al-Qādisiyya in 14, 15 or 16 AH), the game follows the most widely cited date and mentions the others. Quotations are short paraphrases of the reports in these works. Troop numbers and game mechanics are simplified for play.</p>
    <p class="hint">${RULES_OF_WAR.length} commands of Abū Bakr to his armies are shown when the army of Usāma sets out.</p>` });
}

async function boot() {
  await loadImages();
  $("#title-img").src = "assets/title.png";
  window.addEventListener("resize", resize);
  $("#end").onclick = endTurn;
  setInterval(() => { if (S && !document.hidden && $("#splash").classList.contains("hide")) draw() }, 125);
  $("#music").onclick = () => { Sound.init(); Sound.toggleMusic(); render() };
  $("#zin").onclick = () => zoomAt(1.4, cw / 2, ch / 2);
  $("#zout").onclick = () => zoomAt(1 / 1.4, cw / 2, ch / 2);
  $("#help").onclick = () => { Sound.play("tap"); howTo() };
  $("#srcbtn").onclick = () => { Sound.play("tap"); sources() };
  $("#sound").onclick = () => { Sound.init(); Sound.toggle(); render() };
  const hasSave = (() => { try { return !JSON.parse(store.get("rashidun.save")).S.over } catch (e) { return false } })();
  $("#continue").style.display = hasSave ? "" : "none";
  $("#start").onclick = () => { Sound.init(); $("#splash").classList.add("hide"); newGame(); resize(); EVENTS[0](); howTo() };
  $("#continue").onclick = () => { Sound.init(); $("#splash").classList.add("hide"); load(); resize() };
  document.addEventListener("keydown", (e) => { if (e.key === "Enter" && !modalOpen && S && $("#splash").classList.contains("hide")) endTurn() });
}
boot();
