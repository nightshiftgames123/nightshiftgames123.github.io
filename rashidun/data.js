// Historical data for "Banners of the Rightly Guided".
// Sources (Sunni histories and hadith collections) are named on each event.
// The Prophet ﷺ, the prophets and the Companions are never depicted: Muslim commanders appear only as names on banners.
"use strict";

const SRC = {
  tabari: "al-Ṭabarī, Tārīkh al-Rusul wa al-Mulūk",
  ibnkathir: "Ibn Kathīr, al-Bidāya wa al-Nihāya",
  baladhuri: "al-Balādhurī, Futūḥ al-Buldān",
  ibnathir: "Ibn al-Athīr, al-Kāmil fī al-Tārīkh",
  khalifa: "Khalīfa ibn Khayyāṭ, al-Tārīkh",
  dhahabi: "al-Dhahabī, Tārīkh al-Islām",
  ibnsad: "Ibn Saʿd, al-Ṭabaqāt al-Kubrā",
  bukhari: "Ṣaḥīḥ al-Bukhārī",
  muslim: "Ṣaḥīḥ Muslim",
  muwatta: "al-Muwaṭṭaʾ of Imām Mālik",
  abuyusuf: "Abū Yūsuf, Kitāb al-Kharāj",
};

const FACTIONS = {
  caliphate: { name: "The Caliphate", banner: "banner_caliphate", color: "#f4f0e6", ring: "#1b1b1b" },
  ridda:     { name: "Apostate tribes (Ridda)", banner: "banner_ridda", color: "#9a9a9a", ring: "#4a4a4a" },
  persia:    { name: "Sasanian Persia", banner: "banner_persia", color: "#9b6cc0", ring: "#45275e" },
  rome:      { name: "Eastern Rome", banner: "banner_rome", color: "#d0484e", ring: "#7a2028" },
};

// lon/lat drive the position: x = (lon-28)*16, y = (38-lat)*16 on the 480x416 map.
// troops are in thousands. gold is income per half-year.
const REGIONS = {
  medina:    { name: "al-Madīna", lon: 39.6, lat: 24.5, owner: "caliphate", icon: "mosque", gold: 10, men: 1.0, troops: 3, fort: 1.5, arabia: true, recruit: true, note: "The city of the Messenger ﷺ, seat of the caliphate." },
  mecca:     { name: "Makka", lon: 39.8, lat: 21.4, owner: "caliphate", icon: "mosque", gold: 10, men: 0.8, troops: 1, fort: 1.2, arabia: true, recruit: true, note: "Quraysh and Thaqīf (of al-Ṭāʾif) held firm during the Ridda." },
  tabuk:     { name: "Tabūk", lon: 36.6, lat: 28.4, owner: "caliphate", icon: "tents", gold: 3, men: 0.3, troops: 0.5, fort: 1.0, arabia: true },
  buzakha:   { name: "Buzākha", lon: 41.7, lat: 26.9, owner: "ridda", icon: "tents", gold: 5, men: 0.8, troops: 6, fort: 1.0, arabia: true, leader: "Ṭulayḥa al-Asadī", note: "Ṭulayḥa claimed prophethood; Asad, Ghaṭafān and Ṭayyiʾ gathered to him." },
  yamama:    { name: "al-Yamāma", lon: 46.6, lat: 24.3, owner: "ridda", icon: "town", gold: 8, men: 1.0, troops: 13, fort: 1.2, arabia: true, leader: "Musaylima", note: "Banū Ḥanīfa followed Musaylima, called by the Muslims al-Kadhdhāb, 'the Liar'." },
  bahrain:   { name: "al-Baḥrayn", lon: 49.6, lat: 25.4, owner: "ridda", icon: "town", gold: 8, men: 0.6, troops: 4, fort: 1.1, arabia: true, leader: "al-Ḥuṭam", note: "Eastern Arabia; ʿAbd al-Qays at Juwāthā stayed Muslim and were besieged." },
  oman:      { name: "ʿUmān (Dibbā)", lon: 56.2, lat: 25.0, owner: "ridda", icon: "town", gold: 7, men: 0.5, troops: 4, fort: 1.0, arabia: true, leader: "Laqīṭ ibn Mālik", note: "Laqīṭ ibn Mālik led a revolt at Dibbā." },
  yemen:     { name: "al-Yaman (Ṣanʿāʾ)", lon: 44.2, lat: 15.4, owner: "ridda", icon: "town", gold: 9, men: 0.9, troops: 4, fort: 1.1, arabia: true, leader: "Qays ibn Makshūḥ", note: "Unrest after the false prophet al-Aswad al-ʿAnsī was killed." },
  hadramawt: { name: "Ḥaḍramawt & Kinda", lon: 48.8, lat: 15.9, owner: "ridda", icon: "fort", gold: 6, men: 0.6, troops: 5, fort: 1.4, arabia: true, leader: "al-Ashʿath ibn Qays", note: "Kinda held out in the fortress of al-Nujayr." },
  dumat:     { name: "Dūmat al-Jandal", lon: 39.9, lat: 29.8, owner: "ridda", icon: "fort", gold: 6, men: 0.4, troops: 3, fort: 1.3, arabia: true, leader: "Ukaydir", note: "Oasis fortress on the road to both Iraq and Syria." },

  hira:      { name: "al-Ḥīra", lon: 44.4, lat: 31.9, owner: "persia", icon: "city", gold: 25, men: 0.2, troops: 5, fort: 1.2, misr: "Kūfa", misrYear: 17, note: "Arab Christian city under Persian rule, at the edge of the Sawād." },
  ubulla:    { name: "al-Ubulla", lon: 47.9, lat: 30.4, owner: "persia", icon: "town", gold: 20, men: 0.2, troops: 6, fort: 1.1, misr: "Baṣra", misrYear: 14, note: "Port at the head of the Gulf, 'the frontier of India'." },
  anbar:     { name: "al-Anbār & ʿAyn al-Tamr", lon: 43.2, lat: 33.0, owner: "persia", icon: "fort", gold: 15, men: 0.1, troops: 5, fort: 1.3 },
  ctesiphon: { name: "al-Madāʾin (Ctesiphon)", lon: 44.9, lat: 33.4, owner: "persia", icon: "arch", gold: 50, men: 0, troops: 15, fort: 1.5, capital: true, note: "Capital of the Sasanian kings, with its great arch, the Īwān Kisrā." },
  jalula:    { name: "Jalūlāʾ", lon: 45.4, lat: 34.6, owner: "persia", icon: "fort", gold: 15, men: 0, troops: 7, fort: 1.3 },
  mosul:     { name: "al-Mawṣil", lon: 43.1, lat: 36.3, owner: "persia", icon: "town", gold: 15, men: 0.1, troops: 5, fort: 1.2 },
  ahwaz:     { name: "al-Ahwāz & Tustar", lon: 48.7, lat: 31.6, owner: "persia", icon: "fort", gold: 25, men: 0, troops: 8, fort: 1.5, leader: "al-Hurmuzān", note: "Tustar held out in a long siege; al-Hurmuzān was later sent to ʿUmar." },
  nahavand:  { name: "Nahāwand", lon: 48.4, lat: 34.2, owner: "persia", icon: "fort", gold: 20, men: 0, troops: 10, fort: 1.4 },
  isfahan:   { name: "Iṣfahān", lon: 51.7, lat: 32.65, owner: "persia", icon: "city", gold: 30, men: 0, troops: 12, fort: 1.3 },
  istakhr:   { name: "Iṣṭakhr (Fārs)", lon: 52.9, lat: 29.9, owner: "persia", icon: "city", gold: 30, men: 0, troops: 14, fort: 1.4 },

  bosra:     { name: "Buṣrā", lon: 36.5, lat: 32.5, owner: "rome", icon: "city", gold: 15, men: 0.1, troops: 5, fort: 1.3 },
  damascus:  { name: "Dimashq (Damascus)", lon: 36.3, lat: 33.6, owner: "rome", icon: "city", gold: 30, men: 0.2, troops: 10, fort: 1.5, note: "Taken in 14 AH after a long siege, partly by force and partly by treaty." },
  jerusalem: { name: "Īliyāʾ (Jerusalem)", lon: 35.3, lat: 31.7, owner: "rome", icon: "city", gold: 20, men: 0, troops: 10, fort: 1.6, holy: true, note: "Bayt al-Maqdis, the first qibla." },
  caesarea:  { name: "Qayṣāriyya", lon: 34.5, lat: 32.6, owner: "rome", icon: "fort", gold: 20, men: 0, troops: 10, fort: 1.7, note: "Coastal fortress resupplied by sea; one of the last cities of Syria to fall." },
  hims:      { name: "Ḥimṣ", lon: 36.8, lat: 34.7, owner: "rome", icon: "city", gold: 20, men: 0.1, troops: 6, fort: 1.3 },
  aleppo:    { name: "Ḥalab & Qinnasrīn", lon: 37.4, lat: 36.1, owner: "rome", icon: "fort", gold: 15, men: 0.1, troops: 6, fort: 1.4 },
  antioch:   { name: "Anṭākiya (Antioch)", lon: 36.0, lat: 36.7, owner: "rome", icon: "city", gold: 25, men: 0, troops: 10, fort: 1.5, capital: true },
  farama:    { name: "al-Faramā", lon: 32.6, lat: 31.0, owner: "rome", icon: "fort", gold: 10, men: 0, troops: 4, fort: 1.3 },
  babylon:   { name: "Bābilyūn (Fusṭāṭ)", lon: 31.2, lat: 30.0, owner: "rome", icon: "fort", gold: 40, men: 0, troops: 8, fort: 1.6, misr: "Fusṭāṭ", misrYear: 21 },
  alexandria:{ name: "al-Iskandariyya", lon: 29.9, lat: 31.2, owner: "rome", icon: "city", gold: 50, men: 0, troops: 14, fort: 1.7 },
};

const EDGES = [
  ["medina","mecca"],["medina","buzakha"],["medina","yamama"],["medina","tabuk"],["medina","dumat"],
  ["mecca","yemen"],["yemen","hadramawt"],["hadramawt","oman"],["oman","bahrain"],["bahrain","yamama"],
  ["yamama","buzakha"],["buzakha","dumat"],["buzakha","hira"],["bahrain","ubulla"],
  ["dumat","bosra"],["dumat","anbar"],["tabuk","dumat"],["tabuk","bosra"],["tabuk","jerusalem"],
  ["hira","ubulla"],["hira","anbar"],["hira","ctesiphon"],["ubulla","ahwaz"],
  ["anbar","ctesiphon"],["anbar","mosul"],["ctesiphon","jalula"],["ctesiphon","ahwaz"],["ctesiphon","mosul"],
  ["jalula","nahavand"],["jalula","mosul"],["ahwaz","nahavand"],["ahwaz","istakhr"],["ahwaz","isfahan"],
  ["nahavand","isfahan"],["isfahan","istakhr"],["mosul","aleppo"],
  ["bosra","damascus"],["bosra","jerusalem"],["damascus","hims"],["damascus","caesarea"],["jerusalem","caesarea"],
  ["hims","aleppo"],["hims","antioch"],["antioch","aleppo"],
  ["jerusalem","farama"],["farama","babylon"],["babylon","alexandria"],
];
// The desert crossing: only a commander who knows the way (Khālid) may take it.
const DESERT_EDGES = [["anbar","damascus"],["anbar","bosra"]];

const COMMANDERS = {
  khalid:   { name: "Khālid ibn al-Walīd", title: "Sayf Allāh, the Sword of Allah", skill: 1.55, moves: 2, desert: true, mount: "horse" },
  ikrima:   { name: "ʿIkrima ibn Abī Jahl", skill: 1.2, mount: "horse" },
  shurahbil:{ name: "Shuraḥbīl ibn Ḥasana", skill: 1.2, mount: "camel" },
  ala:      { name: "al-ʿAlāʾ ibn al-Ḥaḍramī", skill: 1.2, mount: "camel" },
  muhajir:  { name: "al-Muhājir ibn Abī Umayya", skill: 1.15, mount: "camel" },
  amr:      { name: "ʿAmr ibn al-ʿĀṣ", title: "the shrewd commander", skill: 1.35, mount: "horse", terms: 0.1 },
  usama:    { name: "Usāma ibn Zayd", skill: 1.2, mount: "camel" },
  muthanna: { name: "al-Muthannā ibn Ḥāritha", skill: 1.3, mount: "horse" },
  abu_ubayda:{ name: "Abū ʿUbayda ibn al-Jarrāḥ", title: "Amīn hādhihi al-Umma, the trustee of this Umma", skill: 1.35, mount: "camel", terms: 0.15 },
  yazid:    { name: "Yazīd ibn Abī Sufyān", skill: 1.2, mount: "horse" },
  sad:      { name: "Saʿd ibn Abī Waqqāṣ", title: "one of the ten promised Paradise", skill: 1.4, mount: "horse" },
  qaqa:     { name: "al-Qaʿqāʿ ibn ʿAmr", skill: 1.35, mount: "horse" },
  utba:     { name: "ʿUtba ibn Ghazwān", skill: 1.2, mount: "camel" },
  abu_musa: { name: "Abū Mūsā al-Ashʿarī", skill: 1.25, mount: "camel", terms: 0.1 },
  numan:    { name: "al-Nuʿmān ibn Muqarrin", skill: 1.35, mount: "horse" },
  muawiya:  { name: "Muʿāwiya ibn Abī Sufyān", skill: 1.25, mount: "horse" },
  hudhayfa: { name: "Ḥudhayfa ibn al-Yamān", skill: 1.3, mount: "horse" },
};

// Named battles: shown the first time a battle is fought at a place (when the condition holds).
const BATTLES = {
  buzakha:  { title: "Battle of Buzākha (11 AH)", text: "Khālid met Ṭulayḥa's tribes at Buzākha and broke them. Ṭulayḥa fled to Syria. He later returned to Islam and fought bravely at al-Qādisiyya and Nahāwand.", src: [SRC.tabari, SRC.ibnkathir] },
  yamama:   { title: "Battle of al-Yamāma, ʿAqrabāʾ (11–12 AH)", text: "The hardest battle of the Ridda. Banū Ḥanīfa fought to the last in a walled garden, later called the 'Garden of Death'. Musaylima was killed, and many who knew the Qurʾān by heart were martyred.", src: [SRC.tabari, SRC.ibnkathir, SRC.bukhari] },
  bahrain:  { title: "Relief of Juwāthā (11–12 AH)", text: "al-ʿAlāʾ ibn al-Ḥaḍramī crossed the desert to Baḥrayn. Reports tell of water found when his men had none. He relieved the Muslims of ʿAbd al-Qays who had held firm.", src: [SRC.tabari, SRC.ibnkathir] },
  oman:     { title: "Battle of Dibbā (11 AH)", text: "Ḥudhayfa ibn Miḥṣan, ʿArfaja and ʿIkrima defeated Laqīṭ at Dibbā.", src: [SRC.tabari] },
  hadramawt:{ title: "Siege of al-Nujayr (12 AH)", text: "al-Muhājir and ʿIkrima besieged Kinda in al-Nujayr. al-Ashʿath ibn Qays surrendered. He was later pardoned by Abū Bakr and served in the conquests.", src: [SRC.tabari, SRC.ibnathir] },
  ubulla:   { title: "Battle of the Chains, Dhāt al-Salāsil (12 AH)", text: "The Persian commander Hurmuz chained his men together so they could not flee. Khālid defeated him near Kāẓima.", src: [SRC.tabari] },
  hira:     { title: "al-Walaja, Ullays and al-Ḥīra (12 AH)", text: "After the battles of al-Walaja and Ullays, the people of al-Ḥīra made peace with Khālid and agreed to pay tribute. It was the first city of Iraq to come to terms.", src: [SRC.tabari, SRC.baladhuri] },
  anbar:    { title: "Dhāt al-ʿUyūn, al-Anbār (12 AH)", text: "Arab archers aimed at the eyes of the defenders, so the day was named 'the Day of the Eyes'. Then ʿAyn al-Tamr fell.", src: [SRC.tabari] },
  dumat:    { title: "Dūmat al-Jandal (12 AH)", text: "The oasis fortress was taken, opening the desert road between Iraq and Syria.", src: [SRC.tabari, SRC.baladhuri] },
  jerusalem_ajnadayn: { title: "Battle of Ajnādayn (13 AH)", text: "The first great clash with the Roman army in Palestine, fought in Jumādā I 13 AH.", src: [SRC.tabari, SRC.baladhuri, SRC.khalifa] },
  damascus: { title: "Siege of Damascus (14 AH)", text: "The city was besieged for months. Khālid entered by force at one gate while Abū ʿUbayda accepted terms at another, and the treaty was honoured for the whole city.", src: [SRC.baladhuri, SRC.tabari] },
  yarmuk:   { title: "Battle of al-Yarmūk (15 AH)", text: "Heraclius' great army met the Muslims at the Yarmūk river. After six days the Roman army was destroyed, and Heraclius is reported to have said, 'Peace be upon you, Syria'. Some narrators date it to 13 AH.", src: [SRC.tabari, SRC.baladhuri, SRC.ibnkathir] },
  qadisiyya:{ title: "Battle of al-Qādisiyya (15 AH)", text: "Saʿd ibn Abī Waqqāṣ, though ill, directed the battle from a palace roof. On the 'Day of Armāth', the 'Day of Aghwāth' and the 'Night of Clamour' the armies fought, until Rustam was killed and the Persian banner fell. Dates of 14 and 16 AH are also given.", src: [SRC.tabari, SRC.ibnkathir] },
  raid:     { title: "Abū Bakr Defends Madīna (11 AH)", text: "While Usāma's army was away, the tribes of ʿAbs and Dhubyān camped near Madīna and attacked by night. Abū Bakr himself led out the men guarding the city and drove them back to Dhū al-Qaṣṣa.", src: [SRC.tabari, SRC.ibnkathir] },
  bridge:   { title: "Battle of the Bridge (13 AH)", text: "Abū ʿUbayd al-Thaqafī crossed the Euphrates to face the Persians and their elephants, and was martyred. al-Muthannā held the bridge so the survivors could withdraw.", src: [SRC.tabari] },
  ctesiphon:{ title: "Fall of al-Madāʾin (16 AH)", text: "Saʿd's army crossed the Tigris on horseback. Yazdagird fled, and Saʿd prayed the prayer of conquest in the Īwān of Kisrā.", src: [SRC.tabari, SRC.ibnkathir] },
  jalula:   { title: "Battle of Jalūlāʾ (16 AH)", text: "Hāshim ibn ʿUtba and al-Qaʿqāʿ defeated the Persian army that had regrouped at Jalūlāʾ.", src: [SRC.tabari] },
  nahavand: { title: "Nahāwand, Fatḥ al-Futūḥ (21 AH)", text: "The last great army of the Sasanians was defeated. al-Nuʿmān ibn Muqarrin was martyred as victory came, and Ḥudhayfa ibn al-Yamān took the banner. Muslims called it 'the Victory of Victories'.", src: [SRC.tabari, SRC.ibnkathir] },
  babylon:  { title: "Fortress of Bābilyūn (20 AH)", text: "ʿAmr ibn al-ʿĀṣ besieged the Roman fortress for months. al-Zubayr ibn al-ʿAwwām climbed the wall, and the garrison came to terms.", src: [SRC.baladhuri, SRC.tabari, SRC.ibnkathir] },
  alexandria:{ title: "Treaty of Alexandria (21 AH)", text: "Alexandria was surrendered under terms negotiated with al-Muqawqis. Its people were given time to leave or stay and pay tribute.", src: [SRC.baladhuri, SRC.tabari] },
  ahwaz:    { title: "Siege of Tustar (17–21 AH)", text: "After a long siege Tustar fell and al-Hurmuzān was sent to ʿUmar in Madīna.", src: [SRC.tabari, SRC.baladhuri] },
  caesarea: { title: "Fall of Caesarea (19–20 AH)", text: "Muʿāwiya took the coastal fortress after a long siege, completing the conquest of Syria.", src: [SRC.baladhuri] },
};

// Abū Bakr's commands to his armies, from al-Muwaṭṭaʾ (Kitāb al-Jihād) and al-Ṭabarī.
const RULES_OF_WAR = [
  "Do not kill a woman, a child or an old man.",
  "Do not cut down fruit-bearing trees.",
  "Do not destroy a place that is inhabited.",
  "Do not slaughter a sheep or a camel except for food.",
  "Do not cut down date palms or burn them.",
  "Do not steal from the spoils, and do not be cowardly.",
  "You will pass people who have devoted themselves to worship in hermitages: leave them to what they have devoted themselves to.",
];
