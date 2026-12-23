// SafePlate. Copyright (c) 2026 Nightshift Games (Night Shift Studio). All rights reserved. See LICENSE.txt.
// Weekly meal planner and the shopping list built from it.
// Loaded before the app script. Everything here runs only when called, after the app script has set up
// its globals (RECIPES, sel, people, resolve, recipeStatus, t, esc, view...).
// The plan is for the whole household: it is always checked against everyone's allergies together.
// Plans and lists are kept on this device only (localStorage).

var PLAN_STR = {
  tabPlan: { en: 'My week', ar: 'أسبوعي' },
  tabCardShort: { en: 'Card', ar: 'البطاقة' },
  planTitle: { en: 'My week', ar: 'أسبوعي' },
  weekOf: { en: function (d) { return 'Week of ' + d; }, ar: function (d) { return 'أسبوع ' + d; } },
  planFor: { en: function (l) { return 'Planned for everyone at home, avoiding ' + l + '.'; }, ar: function (l) { return 'خطة لكل من في البيت، مع تجنّب: ' + l + '.'; } },
  planForMe: { en: function (l) { return 'Planned around your allergies: avoiding ' + l + '.'; }, ar: function (l) { return 'خطة تراعي حساسيتك، مع تجنّب: ' + l + '.'; } },
  planForNone: { en: 'No allergies added yet, so any recipe can be picked. Choose allergies at the top first.', ar: 'لم تُضف أي حساسية بعد، فقد تُختار أي وصفة. اختر الحساسية من الأعلى أولاً.' },
  planMyWeek: { en: '✨ Plan my week', ar: '✨ خطّط أسبوعي' },
  planAgain: { en: '✨ Plan again', ar: '✨ خطّط من جديد' },
  planKeep: { en: 'Empty meals are filled; meals you set stay.', ar: 'تُملأ الوجبات الفارغة فقط، وتبقى الوجبات التي اخترتها.' },
  toList: { en: '🛒 Shopping list', ar: '🛒 قائمة التسوق' },
  clearWeek: { en: 'Clear week', ar: 'مسح الأسبوع' },
  confirmClear: { en: 'Tap again to clear the week', ar: 'اضغط مرة أخرى لمسح الأسبوع' },
  optQuick: { en: 'Quick meals on school days (breakfast 30 min, dinner 45 min or less)', ar: 'وجبات سريعة أيام الدراسة (فطور 30 دقيقة، عشاء 45 دقيقة أو أقل)' },
  optBox: { en: 'Lunchbox on school days', ar: 'لانش بوكس أيام الدراسة' },
  slot_b: { en: 'Breakfast', ar: 'الفطور' },
  slot_l: { en: 'Lunch', ar: 'الغداء' },
  slot_d: { en: 'Dinner', ar: 'العشاء' },
  slot_x: { en: 'Lunchbox', ar: 'لانش بوكس' },
  today: { en: 'Today', ar: 'اليوم' },
  fill: { en: '+ Pick one', ar: '+ اختر لي' },
  swapMeal: { en: 'Another', ar: 'غيرها' },
  swapLabel: { en: function (s) { return 'Pick another ' + s; }, ar: function (s) { return 'اختر ' + s + ' آخر'; } },
  removeMeal: { en: 'Remove', ar: 'إزالة' },
  noFit: { en: 'No recipe left that fits this meal.', ar: 'لا توجد وصفة أخرى مناسبة لهذه الوجبة.' },
  mealsPlanned: { en: function (n) { return n + (n === 1 ? ' meal planned' : ' meals planned'); }, ar: function (n) { return 'وجبات مخطّطة: ' + n; } },
  planned: { en: 'Week planned. Tap a meal to open it, or "Another" to change it.', ar: 'تم التخطيط. اضغط على الوجبة لفتحها، أو «غيرها» لتغييرها.' },
  oldWeek: { en: 'This plan is from an earlier week.', ar: 'هذه الخطة من أسبوع سابق.' },
  startThisWeek: { en: 'Start this week', ar: 'ابدأ هذا الأسبوع' },
  needsSwap: { en: 'Not right for everyone any more. Pick another.', ar: 'لم تعد مناسبة للجميع. اختر غيرها.' },
  // Shopping list
  listTitle: { en: 'Shopping list', ar: 'قائمة التسوق' },
  backToWeek: { en: '← My week', ar: '→ أسبوعي' },
  listFrom: { en: function (m, i) { return 'From ' + m + (m === 1 ? ' meal' : ' meals') + ' · ' + i + (i === 1 ? ' item' : ' items'); }, ar: function (m, i) { return 'من ' + m + ' وجبة · ' + i + ' صنف'; } },
  listEmpty: { en: 'Your list is empty. Plan your week, or add a recipe\'s ingredients from its page.', ar: 'القائمة فارغة. خطّط أسبوعك، أو أضف مكوّنات وصفة من صفحتها.' },
  listNote: { en: 'Amounts follow each recipe as written, with your allergy swaps already in. Read the label on every packaged item.', ar: 'الكميات كما في كل وصفة، مع البدائل الخاصة بحساسيتك. اقرأ الملصق على كل منتج معلّب.' },
  shareWa: { en: 'Send on WhatsApp', ar: 'أرسل عبر واتساب' },
  shareList: { en: 'Share or copy', ar: 'مشاركة أو نسخ' },
  listCopied: { en: 'List copied', ar: 'تم نسخ القائمة' },
  untick: { en: 'Untick all', ar: 'إلغاء التحديد' },
  addItemPh: { en: 'Add something else (e.g. bread)', ar: 'أضف شيئاً آخر (مثل: خبز)' },
  addItem: { en: 'Add', ar: 'أضف' },
  forRecipes: { en: 'for ', ar: 'لـ ' },
  alsoOnList: { en: 'Also on the list:', ar: 'أيضاً في القائمة:' },
  removeFromList: { en: function (n) { return 'Remove ' + n + ' from the list'; }, ar: function (n) { return 'إزالة ' + n + ' من القائمة'; } },
  myItems: { en: 'Added by you', ar: 'أضفتها بنفسك' },
  shareHead: { en: function (d) { return '🛒 SafePlate shopping list, ' + d; }, ar: function (d) { return '🛒 قائمة تسوق SafePlate، ' + d; } },
  shareFoot: { en: 'Read the label on every packaged item.', ar: 'اقرأ الملصق على كل منتج معلّب.' },
  sec_fresh: { en: '🥬 Fruit & vegetables', ar: '🥬 فواكه وخضروات' },
  sec_meat: { en: '🍗 Meat & fish', ar: '🍗 لحوم وأسماك' },
  sec_chilled: { en: '🧊 Chilled, dairy & dairy-free', ar: '🧊 مبرّدات وألبان وبدائلها' },
  sec_bakery: { en: '🍞 Bread, rice & pasta', ar: '🍞 خبز وأرز ومعكرونة' },
  sec_pantry: { en: '🥫 Pantry', ar: '🥫 المخزن' },
  sec_spices: { en: '🧂 Spices & seasonings', ar: '🧂 بهارات وتوابل' },
  sec_mine: { en: '📝 Added by you', ar: '📝 أضفتها بنفسك' },
  // Recipe page
  addToWeek: { en: '📅 Add to my week', ar: '📅 أضف إلى أسبوعي' },
  addToList: { en: '🛒 Add to shopping list', ar: '🛒 أضف إلى قائمة التسوق' },
  onList: { en: '✓ On your shopping list', ar: '✓ في قائمة التسوق' },
  pickDay: { en: 'Day', ar: 'اليوم' },
  pickMeal: { en: 'Meal', ar: 'الوجبة' },
  addHere: { en: 'Add', ar: 'أضف' },
  addedToWeek: { en: function (d, s) { return 'Added to ' + d + ', ' + s; }, ar: function (d, s) { return 'أُضيفت إلى ' + d + '، ' + s; } },
  addedToList: { en: 'Ingredients added to your shopping list', ar: 'أُضيفت المكوّنات إلى قائمة التسوق' },
  replaces: { en: function (n) { return 'This replaces ' + n + '.'; }, ar: function (n) { return 'ستحلّ محل ' + n + '.'; } }
};
function pt(key) {
  var v = PLAN_STR[key][typeof lang === 'string' && lang === 'ar' ? 'ar' : 'en'];
  return typeof v === 'function' ? v.apply(null, Array.prototype.slice.call(arguments, 1)) : v;
}

var SLOTS = ['b', 'l', 'd', 'x'];
// Which recipe categories can fill each meal.
var SLOT_CATS = { b: ['Breakfast'], l: ['Mains', 'Salads & Soups', 'Lunch'], d: ['Mains', 'Salads & Soups'], x: ['Snacks', 'Baking', 'Lunch'] };
var SCHOOL_DAYS = [0, 1, 2, 3, 4];     // Sunday to Thursday
var QUICK_NIGHTS = [0, 1, 2, 3];       // Sunday to Wednesday evenings: school the next morning
var QUICK_MIN = 45;

// ---------------------------------------------------------------------------
// Storage
// ---------------------------------------------------------------------------
function ymd(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function weekStartOf(d) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - x.getDay()); return x; }
function parseYmd(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
function readJson(k, def) { try { var v = JSON.parse(load(k) || 'null'); return v && typeof v === 'object' ? v : def; } catch (e) { return def; } }

var plan = null;
function getPlan() {
  if (plan) return plan;
  var p = readJson('safeplate_plan', null);
  if (!p || !p.start || typeof p.meals !== 'object') p = { start: ymd(weekStartOf(new Date())), meals: {}, quick: true, box: true };
  if (p.quick == null) p.quick = true;
  if (p.box == null) p.box = true;
  Object.keys(p.meals).forEach(function (k) { if (!recipeById(p.meals[k])) delete p.meals[k]; });
  plan = p;
  return plan;
}
function savePlan() { store('safeplate_plan', JSON.stringify(plan)); }

var shop = null;
function getShop() {
  if (shop) return shop;
  var s = readJson('safeplate_list', null) || {};
  shop = {
    ticks: s.ticks && typeof s.ticks === 'object' ? s.ticks : {},
    extra: Array.isArray(s.extra) ? s.extra.filter(recipeById) : [],
    mine: Array.isArray(s.mine) ? s.mine.filter(function (x) { return typeof x === 'string' && x.trim(); }) : []
  };
  return shop;
}
function saveShop() { store('safeplate_list', JSON.stringify(shop)); }

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function recipeById(id) { for (var i = 0; i < RECIPES.length; i++) if (RECIPES[i].id === id) return RECIPES[i]; return null; }
// Everyone's allergies together (or the single list when there are no profiles).
function householdSel() {
  if (!people.length) return sel.slice();
  var out = [];
  people.forEach(function (p) { p.a.forEach(function (a) { if (out.indexOf(a) === -1) out.push(a); }); });
  return ALLERGENS.map(function (a) { return a.id; }).filter(function (id) { return out.indexOf(id) !== -1; });
}
// Run fn with the household's allergies in place, then put the current selection back.
function withHousehold(fn) {
  var saved = sel;
  sel = householdSel();
  try { return fn(); } finally { sel = saved; }
}
// Minutes from the English time ("1 hr 15 min", "5 min + overnight").
function recipeMinutes(r) {
  var s = String(r.time || ''), m = 0, h = /(\d+)\s*hr/.exec(s), mi = /(\d+)\s*min/.exec(s);
  if (h) m += 60 * +h[1];
  if (mi) m += +mi[1];
  if (/overnight|\+/.test(s)) m += 240;
  return m || 60;
}
function dayDate(i) { var d = parseYmd(getPlan().start); d.setDate(d.getDate() + i); return d; }
function locale() { return isAr() ? 'ar-u-ca-gregory-nu-latn' : 'en-GB'; }
function dayName(i, long) {
  try { return dayDate(i).toLocaleDateString(locale(), { weekday: long ? 'long' : 'short' }); } catch (e) { return String(i + 1); }
}
function shortDate(d) {
  try { return d.toLocaleDateString(locale(), { day: 'numeric', month: 'short' }); } catch (e) { return ymd(d); }
}
function slotKey(day, slot) { return day + '-' + slot; }
function slotOn(day, slot) { return slot !== 'x' || (getPlan().box && SCHOOL_DAYS.indexOf(day) !== -1); }
function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }

// Recipes that can fill one meal: the right kind, no ingredient without a safe swap for anyone at home,
// and quick enough on school nights.
function poolFor(day, slot) {
  var p = getPlan(), quick = p.quick && slot === 'd' && QUICK_NIGHTS.indexOf(day) !== -1;
  var quickMorning = p.quick && slot === 'b' && SCHOOL_DAYS.indexOf(day) !== -1;
  return withHousehold(function () {
    return RECIPES.filter(function (r) {
      if (SLOT_CATS[slot].indexOf(r.c) === -1) return false;
      if (sel.length && recipeStatus(r).level === 'bad') return false;
      if (quick && recipeMinutes(r) > QUICK_MIN) return false;
      // School mornings: 30 minutes or less, or made the night before.
      if (quickMorning && !/overnight/.test(r.time) && recipeMinutes(r) > 30) return false;
      if ((slot === 'l' || slot === 'd') && /overnight/.test(r.time)) return false;
      return true;
    });
  });
}
function usedIds() { var m = getPlan().meals; return Object.keys(m).map(function (k) { return m[k]; }); }
// One recipe for a meal, preferring ones not yet in the week.
function pickFor(day, slot, avoid) {
  var pool = shuffle(poolFor(day, slot)), used = usedIds();
  var fresh = pool.filter(function (r) { return used.indexOf(r.id) === -1 && r.id !== avoid; });
  if (fresh.length) return fresh[0];
  var any = pool.filter(function (r) { return r.id !== avoid; });
  return any[0] || null;
}
// Fills empty meals from today on (the whole week when it is a later week).
function planWeek() {
  var p = getPlan(), n = 0, thisWeek = ymd(weekStartOf(new Date()));
  var first = p.start === thisWeek ? new Date().getDay() : 0;
  for (var day = first; day < 7; day++) SLOTS.forEach(function (slot) {
    if (!slotOn(day, slot) || p.meals[slotKey(day, slot)]) return;
    var r = pickFor(day, slot);
    if (r) { p.meals[slotKey(day, slot)] = r.id; n++; }
  });
  savePlan();
  return n;
}

// ---------------------------------------------------------------------------
// The week
// ---------------------------------------------------------------------------
function renderPlan() {
  var p = getPlan(), thisWeek = ymd(weekStartOf(new Date()));
  var hs = householdSel(), count = Object.keys(p.meals).length;
  var todayIdx = p.start === thisWeek ? new Date().getDay() : -1;
  var who = hs.length ? '<div class="note safe">' + esc(pt(people.length ? 'planFor' : 'planForMe', names(hs))) + '</div>' : '<div class="note">' + pt('planForNone') + '</div>';
  var old = p.start < thisWeek ? '<div class="note">' + pt('oldWeek') + ' <button class="btn small ghost" id="pl-new">' + pt('startThisWeek') + '</button></div>' : '';

  var days = '';
  withHousehold(function () {
    for (var day = 0; day < 7; day++) {
      var rows = SLOTS.filter(function (s) { return slotOn(day, s); }).map(function (slot) {
        var id = p.meals[slotKey(day, slot)], r = id && recipeById(id);
        var label = '<div class="pl-slot">' + pt('slot_' + slot) + '</div>';
        if (!r) return '<div class="pl-row empty">' + label + '<button class="pl-fill" data-fill="' + day + '-' + slot + '">' + pt('fill') + '</button></div>';
        var st = recipeStatus(r);
        return '<div class="pl-row' + (sel.length && st.level === 'bad' ? ' bad' : '') + '">' + label +
          '<a class="pl-meal" href="#' + esc(r.slug) + '">' + dishTile(r, false) +
            '<span class="pl-name"><b>' + esc(L(r, 't')) + '</b><span class="meta">' + esc(L(r, 'time')) + '</span>' +
            (sel.length ? (st.level === 'bad' ? '<span class="pl-warn">' + pt('needsSwap') + '</span>' : statusBadge(st)) : '') + '</span></a>' +
          '<div class="pl-acts"><button class="pl-btn" data-swap="' + day + '-' + slot + '" aria-label="' + esc(pt('swapLabel', pt('slot_' + slot))) + '">🔄<span>' + pt('swapMeal') + '</span></button>' +
          '<button class="pl-btn" data-clear="' + day + '-' + slot + '" aria-label="' + esc(pt('removeMeal')) + '">✕</button></div></div>';
      }).join('');
      days += '<section class="card pl-day' + (day === todayIdx ? ' today' : '') + '">' +
        '<h3>' + esc(dayName(day, true)) + ' <span class="meta">' + esc(shortDate(dayDate(day))) + '</span>' +
        (day === todayIdx ? ' <span class="badge b-ok">' + pt('today') + '</span>' : '') + '</h3>' + rows + '</section>';
    }
  });

  view.innerHTML =
    '<h2>' + pt('planTitle') + '</h2>' +
    '<div class="meta" style="margin:-6px 0 10px">' + esc(pt('weekOf', shortDate(dayDate(0)))) + ' · ' + esc(pt('mealsPlanned', count)) + '</div>' +
    who + old +
    '<div class="row pl-top">' +
      '<button class="btn" id="pl-auto">' + (count ? pt('planAgain') : pt('planMyWeek')) + '</button>' +
      '<a class="btn ghost" href="#list" id="pl-list">' + pt('toList') + '</a>' +
    '</div>' +
    (count ? '<div class="small muted" style="margin:-8px 0 10px">' + pt('planKeep') + '</div>' : '') +
    '<div class="pl-opts">' +
      '<label><input type="checkbox" id="pl-quick"' + (p.quick ? ' checked' : '') + '> ' + pt('optQuick') + '</label>' +
      '<label><input type="checkbox" id="pl-box"' + (p.box ? ' checked' : '') + '> ' + pt('optBox') + '</label>' +
    '</div>' +
    '<div class="pl-days">' + days + '</div>' +
    (count ? '<div class="row"><button class="btn small ghost" id="pl-clear">' + pt('clearWeek') + '</button></div>' : '');

  document.getElementById('pl-auto').addEventListener('click', function () {
    planWeek(); trackOnce('plan-week'); renderPlan(); toast(pt('planned'));
  });
  document.getElementById('pl-quick').addEventListener('change', function () { getPlan().quick = this.checked; savePlan(); });
  document.getElementById('pl-box').addEventListener('change', function () {
    var p2 = getPlan(); p2.box = this.checked;
    if (!p2.box) Object.keys(p2.meals).forEach(function (k) { if (/-x$/.test(k)) delete p2.meals[k]; });
    savePlan(); renderPlan();
  });
  var nw = document.getElementById('pl-new');
  if (nw) nw.addEventListener('click', function () { plan = { start: thisWeek, meals: {}, quick: p.quick, box: p.box }; savePlan(); clearTicks(); renderPlan(); });
  var cl = document.getElementById('pl-clear');
  // Two taps, so a stray tap can't wipe the week (and no browser dialog, which app frames can block).
  if (cl) cl.addEventListener('click', function () {
    if (!cl.classList.contains('arm')) {
      cl.classList.add('arm'); cl.textContent = pt('confirmClear');
      setTimeout(function () { if (document.body.contains(cl)) { cl.classList.remove('arm'); cl.textContent = pt('clearWeek'); } }, 4000);
      return;
    }
    getPlan().meals = {}; savePlan(); clearTicks(); renderPlan();
  });
  view.querySelectorAll('[data-fill],[data-swap]').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.getAttribute('data-fill') || b.getAttribute('data-swap'), parts = k.split('-');
      var r = pickFor(+parts[0], parts[1], getPlan().meals[k]);
      if (!r) { toast(pt('noFit')); return; }
      getPlan().meals[k] = r.id; savePlan();
      var y = window.scrollY; renderPlan(); window.scrollTo(0, y);
    });
  });
  view.querySelectorAll('[data-clear]').forEach(function (b) {
    b.addEventListener('click', function () {
      delete getPlan().meals[b.getAttribute('data-clear')]; savePlan();
      var y = window.scrollY; renderPlan(); window.scrollTo(0, y);
    });
  });
}

// ---------------------------------------------------------------------------
// Shopping list
// ---------------------------------------------------------------------------
var SECTIONS = ['fresh', 'meat', 'chilled', 'bakery', 'pantry', 'spices'];
var SEC_RULES = [
  ['skip', /^(?:ice|ice cubes|ice-cold soda water|(?:warm |lukewarm |cold |boiling )?water)\b(?!.*broth)/],
  ['meat', /\b(?:chicken(?! (?:broth|stock))|beef(?! stock)|lamb(?! broth)|turkey|fish(?! sauce)|cod|salmon|shrimp|tuna|meat|mince|sausage)\b/],
  ['chilled', /\b(?:tofu|egg replacer|flax egg|cream cheese|yogurt|yoghurt|cheese|labneh)\b/],
  ['spices', /\b(?:salt|black pepper|white pepper|cumin|cinnamon|cardamom|allspice|paprika|turmeric|coriander(?! leaves)|nutmeg|cloves|cayenne|sumac|za'atar|seven spice|spice|garam masala|curry powder|saffron|mahlab|aleppo pepper|red pepper flakes|dried (?:oregano|thyme|sage|herbs)|oregano|vanilla|bay leaves|celery seed|garlic powder|onion powder|dry mustard|italian herbs|loomi|dried limes)\b/],
  ['bakery', /\b(?:flour|bread|pita|flatbread|tortillas?|taco shells|markook|shrak|naan|rice(?! vinegar)|pasta|spaghetti|noodles|linguine|fettuccine|farfalle|macaroni|lasagna|vermicelli|couscous|bulgur|freekeh|oats|semolina|breadcrumbs|panko|croutons|wrappers|crackers|cornflakes)\b/],
  ['fresh', /\b(?:onions?|garlic|shallots?|tomato(?:es)?(?! (?:paste|sauce|passata))|potato(?:es)?|carrots?|bell peppers?|green peppers?|hot peppers?|jalapeño|chili|lemons?|limes?(?! leaves)|oranges?|parsley|cilantro|mint|dill|basil|chives|scallions|green onions|cucumbers?|lettuce|romaine|spinach|zucchini|kousa|eggplants?|cabbage|celery|mushrooms|ginger|avocados?|bananas?|apples?|blueberries|berries|fruit|radishes|pumpkin|squash|okra|green beans|bean sprouts|snow peas|lime leaves|pomegranate(?! molasses)|grape leaves|sweet potatoes)\b/],
  ['chilled', /\b(?:milk(?! chocolate)|(?<!peanut |almond |nut |sunflower seed |seed )butter(?!milk)|ghee|yogurt|yoghurt|cheese|cheddar|mozzarella|parmesan|feta|ricotta|halloumi|akkawi|nabulsi|labneh|cream|sour cream|eggs?|egg replacer|flax egg|tofu|jameed|mayonnaise|vegan|dairy-free|plant-based|oat milk|soy milk|coconut yogurt|puff pastry|frozen|molokhia)\b/]
];
function sectionOf(name) {
  var n = name.toLowerCase();
  for (var i = 0; i < SEC_RULES.length; i++) if (SEC_RULES[i][1].test(n)) return SEC_RULES[i][0];
  return 'pantry';
}
var PREP = /\b(?:finely|thinly|roughly|coarsely|freshly|lightly|well|tightly)?\s*(?:chopped|minced|diced|sliced|grated|crushed|melted|softened|beaten|whisked|juiced|rinsed|drained|toasted|peeled|cored|halved|quartered|shredded|soaked|packed|divided|cubed|trimmed|mashed|crumbled|torn)\b/g;
// "Onion, finely chopped (filling)" → "onion": the name used to add the same ingredient up across recipes.
function cleanName(s) {
  return String(s).replace(/\([^)]*\)/g, '').split(/,(?! or )|:| to serve| for (?:the|frying|cooking|brushing)/)[0]
    .replace(PREP, ' ').replace(/^(?:warm|lukewarm|large|small|medium|extra|plain|fresh|whole|ripe|very ripe)\s+/i, '')
    .replace(/\s+/g, ' ').trim().toLowerCase();
}
function cleanShown(s) { return String(s).replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim(); }

var QFRAC = [[0, ''], [0.25, '¼'], [1 / 3, '⅓'], [0.5, '½'], [2 / 3, '⅔'], [0.75, '¾'], [1, '']];
function fmtNum(x) {
  var w = Math.floor(x + 1e-9), f = x - w, best = null;
  QFRAC.forEach(function (q) { if (!best || Math.abs(q[0] - f) < Math.abs(best[0] - f)) best = q; });
  if (Math.abs(best[0] - f) > 0.06) return String(Math.round(x * 10) / 10);
  if (best[0] === 1) return String(w + 1);
  return (w ? String(w) : '') + best[1] || '0';
}
// Built on first use: NUM comes from the app script, which loads after this file.
var QTY_RE_ = null;
function qtyRe() { return QTY_RE_ || (QTY_RE_ = new RegExp('^(' + NUM + ')(?:–' + NUM + ')?(?: (.+))?$')); }
function unitOf(rest) {
  var u = (rest || '').trim();
  if (/^cups?\b/.test(u)) return 'cup' + u.replace(/^cups?/, '');
  return u;
}

// Every ingredient of the planned meals and the extra recipes, added up, with the household's swaps in.
function buildList() {
  var p = getPlan(), s = getShop(), uses = [];
  Object.keys(p.meals).sort(function (a, b) { return +a.split('-')[0] - +b.split('-')[0]; }).forEach(function (k) { uses.push(p.meals[k]); });
  s.extra.forEach(function (id) { uses.push(id); });
  var items = {}, order = [];
  withHousehold(function () {
    uses.forEach(function (id) {
      var r = recipeById(id); if (!r) return;
      r.ing.forEach(function (i) {
        var en = i[1], ar = i[4], warn = false, instead = null;
        if (i[2]) {
          var res = resolve(i[2]);
          if (res.kind === 'swap') { en = res.opt.n; ar = (res.opt.ar && res.opt.ar.n) || res.opt.n; instead = res.lib; }
          else if (res.kind === 'none') warn = true;
        }
        var q0 = i[0], q3 = i[3];
        // "7 garlic cloves" adds up with "2 cloves garlic".
        if (/^garlic cloves?$/i.test(en) && /^\d/.test(q0)) { en = 'garlic'; q0 += ' cloves'; q3 += ' فص'; }
        var sec = sectionOf(shownEn(en));
        var key = /^each\b/.test(en) ? en.toLowerCase() : cleanName(en);
        if (!key || sec === 'skip') return;
        // A swap's amount is the amount of the ingredient it replaces, so it is kept apart and labelled.
        if (instead) key += '|for:' + instead.n;
        var it = items[key];
        if (!it) {
          it = items[key] = { key: key, en: shownEn(en), ar: shownAr(ar), sec: sec, q: [], recipes: [], warn: false, instead: instead };
          order.push(key);
        }
        if (q0 || q3) it.q.push([q0, q3]);
        if (it.recipes.indexOf(r) === -1) it.recipes.push(r);
        if (warn) it.warn = true;
      });
    });
  });
  return { meals: uses.length, items: order.map(function (k) { return items[k]; }) };
}
// The name to show: no notes in brackets, nothing after the first comma ("Onion, chopped" → "Onion").
function shownEn(s) {
  if (/^each\b/i.test(s)) return cleanShown(s);
  var x = String(cleanShown(s)).split(/,(?! or )| to serve/)[0].trim().replace(/^(?:finely |thinly |roughly )?(?:chopped|minced|diced|grated|sliced|melted|softened|crumbled) /i, '');
  return x || cleanShown(s);
}
function shownAr(s) { return String(cleanShown(s)).split(/[،,](?!\s*(?:أو|or)\s)| للتقديم/)[0].trim() || cleanShown(s); }

// Spoons and cups are added up in teaspoons, then shown in the biggest sensible unit.
var VOL = { cup: 48, tbsp: 3, tsp: 1 };
var SIZE = /^(?:large|medium|small|big|extra-large)\b\s*/i;
function unitKey(rest) {
  var u = String(rest || '').trim().toLowerCase().replace(SIZE, '');
  var v = /^(cups?|tbsp|tsp)\b/.exec(u);
  if (v) return { vol: v[1].replace(/s$/, '') === 'cup' ? 'cup' : v[1], tail: u.slice(v[1].length).trim() };
  // "cloves", "clove" and "slices" add up with their singulars; "(15 oz)" style notes stay part of the unit.
  return { unit: u.replace(/^([a-z-]+)/, function (w) { return singular(w); }) };
}
function singular(w) {
  if (/ies$/.test(w)) return w.slice(0, -3) + 'y';
  if (/oes$/.test(w)) return w.slice(0, -2);
  if (/[^s]s$/.test(w)) return w.slice(0, -1);
  return w;
}
function plural(name) {
  return String(name).replace(/(\S+)$/, function (w) {
    if (/(?:s|x|ch|sh)$/i.test(w)) return w;
    if (/^(?:tomato|potato)$/i.test(w)) return w + 'es';
    if (/[^aeiou]y$/i.test(w)) return w.slice(0, -1) + 'ies';
    return w + 's';
  });
}
function arUnit(n, one, few) { return n > 2 && n <= 10 ? few : one; }
function volText(tsp) {
  var ar = isAr();
  if (tsp >= 12) { var c = Math.round(tsp / 12) / 4; return [fmtNum(c) + ' ' + (c > 1 ? 'cups' : 'cup'), fmtNum(c) + ' ' + arUnit(c, 'كوب', 'أكواب')]; }
  if (tsp >= 3) { var t3 = Math.round(tsp / 3 * 2) / 2; return [fmtNum(t3) + ' Tbsp', fmtNum(t3) + ' ' + arUnit(t3, 'ملعقة كبيرة', 'ملاعق كبيرة')]; }
  var t1 = Math.round(tsp * 4) / 4; return [fmtNum(t1) + ' tsp', fmtNum(t1) + ' ' + arUnit(t1, 'ملعقة صغيرة', 'ملاعق صغيرة')];
}
// The amount to buy, in the user's units: like units added up, others joined with "+".
function itemQty(it) {
  var vol = { tsp: 0, n: 0 }, groups = {}, gorder = [], loose = [];
  it.q.forEach(function (q) {
    var en = String(q[0] || '').trim(), arq = String(q[1] || '').trim();
    var m = qtyRe().exec(en);
    if (!m) { loose.push(q); return; }
    var n = parseNum(m[1]), u = unitKey(m[2]);
    if (u.vol && !u.tail) { vol.tsp += n * VOL[u.vol]; vol.n++; return; }
    var key = u.vol ? u.vol + ' ' + u.tail : u.unit;
    var ma = /^(\S+)\s*(.*)$/.exec(arq);
    // The Arabic amount can only be added up the same way when it counts the same thing ("1 كبيرة", not "450 غ" for "1 lb").
    var arSame = ma && qtyRe().test(ma[1]) && Math.abs(parseNum(qtyRe().exec(ma[1])[1]) - n) < 1e-6;
    if (!groups[key]) { groups[key] = { n: 0, en: String(m[2] || '').replace(SIZE, ''), ar: arSame ? ma[2].replace(/^(?:كبيرة|كبير|متوسطة|متوسط|صغيرة|صغير)\s*/, '') : null, raw: [] }; gorder.push(key); }
    var g = groups[key];
    if (!arSame) g.ar = null;
    g.raw.push(q);
    g.n += n;
    if (n > 1) g.en = String(m[2] || '').replace(SIZE, '');   // prefer the plural form when there is one
  });
  var parts = [], count = null;
  if (!vol.n && !loose.length && gorder.length === 1 && gorder[0] === '') count = groups[''].n;
  if (vol.n) {
    var vt = volText(vol.tsp);
    parts.push(qtyText([vt[0], it.en, null, vt[1], it.ar]));
  }
  gorder.forEach(function (k) {
    var g = groups[k], n = fmtNum(g.n);
    if (isAr() && g.ar == null) {
      var w = /^(lb|oz)\b/.exec(g.en);
      if (w) parts.push(fmtG(g.n * (w[1] === 'lb' ? 453.6 : 28.35)));
      else g.raw.forEach(function (q) { loose.push(q); });
      return;
    }
    var en = (n + (g.en ? ' ' + g.en : '')).trim(), ar = (n + (g.ar ? ' ' + g.ar : '')).trim();
    parts.push(qtyText([en, it.en, null, ar, it.ar]));
  });
  var seen = {};
  loose.forEach(function (q) {
    var x = q[2] || (isAr() ? q[1] : q[0]) || '';
    if (x && !seen[x]) { seen[x] = 1; parts.push(x); }
  });
  return { text: parts.join(' + '), count: count };
}
// One line of the list: the amount, the name, and a note for swaps.
function itemLine(it) {
  var q = itemQty(it), ar = isAr(), name = ar ? it.ar : it.en, note = '';
  if (it.instead && q.count != null) {
    // "3 eggs" swapped for a flax mix: the 3 is eggs, so say so instead of "3 flax mix".
    note = ar ? 'بدلاً من ' + fmtNum(q.count) + ' من ' + L(it.instead, 's') : 'in place of ' + fmtNum(q.count) + ' ' + (q.count > 1 ? plural(it.instead.s) : it.instead.s);
    return { qty: '', name: name, note: note };
  }
  if (!ar && q.count != null && q.count > 1) name = plural(name);
  return { qty: q.text, name: name, note: insteadText(it) };
}
function insteadText(it) { return it.instead ? (isAr() ? 'بدلاً من ' + L(it.instead, 's') : 'instead of ' + it.instead.s) : ''; }
function tickKey(it) { return it.key; }
function clearTicks() { var s = getShop(); s.ticks = {}; saveShop(); }

function listText(list) {
  var lines = [pt('shareHead', shortDate(dayDate(0)))];
  SECTIONS.forEach(function (sec) {
    var its = list.items.filter(function (it) { return it.sec === sec && !getShop().ticks[tickKey(it)]; });
    if (!its.length) return;
    lines.push('', pt('sec_' + sec).replace(/^\S+\s/, ''));
    its.forEach(function (it) { var x = itemLine(it); lines.push('• ' + (x.qty ? x.qty + ' ' : '') + x.name + (x.note ? ' (' + x.note + ')' : '')); });
  });
  var mine = getShop().mine.filter(function (m) { return !getShop().ticks['mine:' + m]; });
  if (mine.length) { lines.push('', pt('sec_mine').replace(/^\S+\s/, '')); mine.forEach(function (m) { lines.push('• ' + m); }); }
  lines.push('', pt('shareFoot'));
  return lines.join('\n');
}

function renderList() {
  var s = getShop(), list = buildList();
  var total = list.items.length + s.mine.length;
  var extra = s.extra.length ? '<div class="pl-extra"><span class="meta">' + pt('alsoOnList') + '</span> ' + s.extra.map(function (id) {
    var r = recipeById(id);
    return '<button class="chip" data-unextra="' + esc(id) + '" aria-label="' + esc(pt('removeFromList', L(r, 't'))) + '">' + esc(L(r, 't')) + ' ✕</button>';
  }).join(' ') + '</div>' : '';

  var secs = SECTIONS.map(function (sec) {
    var its = list.items.filter(function (it) { return it.sec === sec; });
    if (!its.length) return '';
    its.sort(function (a, b) { return (s.ticks[tickKey(a)] ? 1 : 0) - (s.ticks[tickKey(b)] ? 1 : 0); });
    return '<section class="card sh-sec"><h3>' + pt('sec_' + sec) + '</h3><ul class="sh-list">' + its.map(function (it) {
      var on = !!s.ticks[tickKey(it)], x = itemLine(it);
      var rn = it.recipes.map(function (r) { return L(r, 't'); }).join(isAr() ? '، ' : ', ');
      return '<li class="' + (on ? 'done' : '') + '"><label><input type="checkbox" data-tick="' + esc(tickKey(it)) + '"' + (on ? ' checked' : '') + '>' +
        '<span><span class="sh-name">' + (x.qty ? '<b>' + esc(x.qty) + '</b> ' : '') + esc(x.name) + (it.warn ? ' ⚠️' : '') + '</span>' +
        '<span class="sh-for">' + esc((x.note ? x.note + ' · ' : '') + pt('forRecipes') + rn) + '</span></span></label></li>';
    }).join('') + '</ul></section>';
  }).join('');
  if (s.mine.length) secs += '<section class="card sh-sec"><h3>' + pt('sec_mine') + '</h3><ul class="sh-list">' + s.mine.map(function (m, i) {
    var on = !!s.ticks['mine:' + m];
    return '<li class="' + (on ? 'done' : '') + '"><label><input type="checkbox" data-tick="' + esc('mine:' + m) + '"' + (on ? ' checked' : '') + '>' +
      '<span class="sh-name">' + esc(m) + '</span></label><button class="pl-btn" data-unmine="' + i + '" aria-label="' + esc(pt('removeMeal')) + '">✕</button></li>';
  }).join('') + '</ul></section>';

  view.innerHTML =
    '<a class="back" href="#plan">' + pt('backToWeek') + '</a>' +
    '<h2>' + pt('listTitle') + '</h2>' +
    (total ? '<div class="meta" style="margin:-6px 0 10px">' + esc(pt('listFrom', list.meals, total)) + '</div>' : '') +
    extra +
    (list.items.length ? '<div class="note">' + pt('listNote') + '</div>' : '') +
    (total ? '<div class="row">' +
      '<a class="btn" id="sh-wa" target="_blank" rel="noopener" href="#">' + pt('shareWa') + '</a>' +
      '<button class="btn ghost" id="sh-share">' + pt('shareList') + '</button>' +
      '<button class="btn ghost small" id="sh-untick">' + pt('untick') + '</button></div>' : '') +
    '<form class="sh-add" id="sh-add"><input class="search" id="sh-new" maxlength="80" placeholder="' + esc(pt('addItemPh')) + '"><button class="btn small" type="submit">' + pt('addItem') + '</button></form>' +
    (total ? secs : '<div class="empty">' + pt('listEmpty') + '</div>');

  var wa = document.getElementById('sh-wa');
  if (wa) {
    wa.href = 'https://wa.me/?text=' + encodeURIComponent(listText(list));
    wa.addEventListener('click', function () { track('shopping-share'); });
    document.getElementById('sh-share').addEventListener('click', function () {
      var text = listText(list);
      track('shopping-share');
      function copy() {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { toast(pt('listCopied')); }, function () { window.prompt('', text); });
        else window.prompt('', text);
      }
      if (navigator.share) navigator.share({ title: pt('listTitle'), text: text }).catch(function (e) { if (!e || e.name !== 'AbortError') copy(); });
      else copy();
    });
    document.getElementById('sh-untick').addEventListener('click', function () { clearTicks(); renderList(); });
  }
  view.querySelectorAll('[data-tick]').forEach(function (c) {
    c.addEventListener('change', function () {
      var k = c.getAttribute('data-tick'), s2 = getShop();
      if (c.checked) s2.ticks[k] = 1; else delete s2.ticks[k];
      saveShop();
      var y = window.scrollY; renderList(); window.scrollTo(0, y);
    });
  });
  view.querySelectorAll('[data-unextra]').forEach(function (b) {
    b.addEventListener('click', function () {
      var s2 = getShop(); s2.extra = s2.extra.filter(function (x) { return x !== b.getAttribute('data-unextra'); }); saveShop(); renderList();
    });
  });
  view.querySelectorAll('[data-unmine]').forEach(function (b) {
    b.addEventListener('click', function () { var s2 = getShop(); s2.mine.splice(+b.getAttribute('data-unmine'), 1); saveShop(); renderList(); });
  });
  document.getElementById('sh-add').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = document.getElementById('sh-new').value.trim(), s2 = getShop();
    if (v && s2.mine.indexOf(v) === -1) { s2.mine.push(v); saveShop(); }
    renderList();
    var inp = document.getElementById('sh-new'); if (inp) inp.focus();
  });
}

// ---------------------------------------------------------------------------
// Recipe page: add to the week, or put its ingredients on the list
// ---------------------------------------------------------------------------
function planButtonsHtml(r) {
  var on = getShop().extra.indexOf(r.id) !== -1;
  return '<button class="btn ghost" id="pl-addweek">' + pt('addToWeek') + '</button>' +
    '<button class="btn ghost" id="pl-addlist"' + (on ? ' disabled' : '') + '>' + (on ? pt('onList') : pt('addToList')) + '</button>';
}
function defaultSlot(r) {
  for (var i = 0; i < SLOTS.length; i++) if (SLOT_CATS[SLOTS[i]].indexOf(r.c) !== -1) return SLOTS[i];
  return 'd';
}
function wirePlanButtons(r) {
  var wk = document.getElementById('pl-addweek'), ls = document.getElementById('pl-addlist');
  if (!wk) return;
  ls.addEventListener('click', function () {
    var s = getShop();
    if (s.extra.indexOf(r.id) === -1) { s.extra.push(r.id); saveShop(); }
    ls.disabled = true; ls.textContent = pt('onList'); toast(pt('addedToList'));
  });
  wk.addEventListener('click', function () {
    var box = document.getElementById('pl-picker');
    if (box) { box.remove(); return; }
    var p = getPlan(), today = p.start === ymd(weekStartOf(new Date())) ? new Date().getDay() : 0;
    var dayOpts = '';
    for (var d = 0; d < 7; d++) dayOpts += '<option value="' + d + '"' + (d === today ? ' selected' : '') + '>' + esc(dayName(d, true) + ' ' + shortDate(dayDate(d))) + '</option>';
    var ds = defaultSlot(r);
    var slotOpts = SLOTS.map(function (s) { return '<option value="' + s + '"' + (s === ds ? ' selected' : '') + '>' + pt('slot_' + s) + '</option>'; }).join('');
    box = document.createElement('div');
    box.className = 'card pl-picker'; box.id = 'pl-picker';
    box.innerHTML = '<label>' + pt('pickDay') + ' <select id="pl-pd">' + dayOpts + '</select></label>' +
      '<label>' + pt('pickMeal') + ' <select id="pl-ps">' + slotOpts + '</select></label>' +
      '<div class="small muted" id="pl-rep"></div>' +
      '<button class="btn small" id="pl-go">' + pt('addHere') + '</button>';
    wk.parentNode.insertAdjacentElement('afterend', box);
    function rep() {
      var k = slotKey(+document.getElementById('pl-pd').value, document.getElementById('pl-ps').value), cur = getPlan().meals[k];
      document.getElementById('pl-rep').textContent = cur && cur !== r.id ? pt('replaces', L(recipeById(cur), 't')) : '';
    }
    document.getElementById('pl-pd').addEventListener('change', rep);
    document.getElementById('pl-ps').addEventListener('change', rep);
    rep();
    document.getElementById('pl-go').addEventListener('click', function () {
      var d = +document.getElementById('pl-pd').value, s = document.getElementById('pl-ps').value, p2 = getPlan();
      if (s === 'x' && !p2.box) p2.box = true;
      p2.meals[slotKey(d, s)] = r.id; savePlan();
      box.remove();
      toast(pt('addedToWeek', dayName(d, true), pt('slot_' + s)));
    });
  });
}
