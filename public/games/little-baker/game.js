// =====================================================
//  الإعدادات (المسارات)
// =====================================================
const BASE = 'cupcake/cupcake/';
const p = (path) => encodeURI(BASE + path);

// =====================================================
//  مقاسات الصور
//  w,h  = المقاس الكلي للصورة بالبكسل
//  box  = [يسار, فوق, يمين, تحت] مكان الكب كيك المرئي جوه الصورة
//  (الصور فيها مساحة شفافة مختلفة، فبنوحد الحجم على أساس الكب كيك نفسه)
// =====================================================

// الكيك العادي اللي في الميكروويف
const BASE_CAKES = {
  chocolate: { w: 1024, h: 1024, box: [200, 260, 821, 782] },
  vanilla:   { w: 1024, h: 1024, box: [148, 205, 873, 826] },
};

// الكيك بعد الكريمة: FROSTED[نوع الكيك][نوع الكريمة]
const FROSTED = {
  // كيك شيكولاتة
  chocolate: {
    chocolate:  { src: p('final chocolate frosted/chocolate_cupcake.webp'),          w: 468, h: 570, box: [9, 9, 459, 561] },
    lotus:      { src: p('final chocolate frosted/luts_cupcake.webp'),               w: 472, h: 574, box: [9, 9, 463, 565] },
    strawberry: { src: p('final chocolate frosted/straubery_cupcake.webp'),          w: 468, h: 577, box: [9, 9, 459, 568] },
    vanilla:    { src: p('final chocolate frosted/vanilla_cupcake_fixed (1).webp'),  w: 473, h: 577, box: [9, 9, 463, 567] },
  },
  // كيك فانيليا
  vanilla: {
    chocolate:  { src: p('final vanillia frosted/chocolate.webp'),  w: 508, h: 600, box: [71, 42, 467, 533] },
    lotus:      { src: p('final vanillia frosted/luts.webp'),       w: 486, h: 607, box: [37, 51, 436, 542] },
    strawberry: { src: p('final vanillia frosted/strawberry.webp'), w: 477, h: 573, box: [56, 29, 452, 518] },
    vanilla:    { src: p('final vanillia frosted/vanilla.webp'),    w: 495, h: 616, box: [42, 83, 441, 574] },
  },
};

// الكيك بعد الكريمة + الإضافة (كل الصور 500x500)
// TOPPED_BOX[نوع الكيك][نوع الكريمة][الإضافة] = مكان الكب كيك المرئي جوه الصورة
const TOPPED_BOX = {
  chocolate: {
    chocolate: { oreo: [103, 82, 397, 425], strawberry: [116, 69, 383, 431], raspberry: [148, 120, 354, 386], blueberry: [126, 109, 375, 401] },
    lotus: { oreo: [103, 82, 397, 425], strawberry: [103, 83, 397, 425], raspberry: [103, 80, 397, 425], blueberry: [103, 73, 397, 425] },
    strawberry: { oreo: [123, 93, 375, 416], strawberry: [99, 52, 399, 451], raspberry: [114, 71, 384, 425], blueberry: [118, 87, 377, 423] },
    vanilla: { oreo: [129, 86, 371, 416], strawberry: [111, 69, 389, 426], raspberry: [110, 82, 388, 416], blueberry: [130, 109, 370, 395] },
  },
  vanilla: {
    chocolate: { oreo: [103, 82, 397, 425], strawberry: [103, 79, 397, 425], raspberry: [104, 74, 397, 424], blueberry: [103, 78, 397, 425] },
    lotus: { oreo: [104, 87, 397, 424], strawberry: [103, 78, 398, 425], raspberry: [104, 81, 397, 424], blueberry: [104, 75, 397, 424] },
    strawberry: { oreo: [103, 78, 397, 425], strawberry: [103, 81, 397, 425], raspberry: [104, 70, 397, 425], blueberry: [104, 80, 397, 425] },
    vanilla: { oreo: [103, 85, 397, 425], strawberry: [102, 67, 397, 426], raspberry: [102, 78, 397, 426], blueberry: [103, 79, 397, 425] },
  },
};

// بيرجّع بيانات صورة الكيك المزين بإضافة
function toppedMeta(flavor, cream, topping) {
  const baseName = flavor === 'chocolate' ? 'chocbase' : 'vanillabase';
  const creamName = cream === 'chocolate' ? 'choccream' : `${cream}cream`;
  // ملف واحد اسمه فيه شرطة زيادة (strawberry-): لو غيّرتي اسمه امسحي السطر ده
  const dash = flavor === 'chocolate' && cream === 'strawberry' && topping === 'strawberry' ? '-' : '';
  return {
    src: p(`cake bss/decorated_cakes/cup_${baseName}_${creamName}_${topping}${dash}.webp`),
    w: 500,
    h: 500,
    box: TOPPED_BOX[flavor][cream][topping],
  };
}

// القمع اللي بيتحرك فوق الكيك
const CONES = {
  chocolate:  p('frost for animation/chocolate_frost_anim.webp'),
  lotus:      p('frost for animation/luts_frost_anim.webp'),
  strawberry: p('frost for animation/strawbery_frost_anim.webp'),
  vanilla:    p('frost for animation/vanillia_frost_anim.webp'),
};

// ألوان الفتات اللي بيتنثر من طبق كل إضافة
const TOPPING_COLORS = {
  oreo:       ['#2d2121', '#3d2c2c', '#f4efe6'],
  strawberry: ['#ff5470', '#ff7b92', '#e8334f', '#7bbf5a'],
  raspberry:  ['#d81f4f', '#b9163f', '#f0476f'],
  blueberry:  ['#4663d0', '#3049ac', '#7088ea'],
};

// =====================================================
//  إيه المفتوح في اللعبة؟
//  أي كريمة أو إضافة مش هنا بتتقفل بقفل وبيتقفل معاها أي تفاعل
//  (مفيش ضغط ولا hover ولا كيبورد، ومبتتحملش صورها)
// =====================================================
// الأصوات (من shared/audio_core.js). لو الملف مش موجود اللعبة بتشتغل من غير صوت
const snd = (name, ...args) => { try { window.CAudio && window.CAudio[name] && window.CAudio[name](...args); } catch (e) {} };
document.addEventListener('pointerdown', () => snd('unlock'), { once: true });

const OPEN = {
  creams: ['chocolate', 'vanilla'],
  toppings: ['raspberry', 'strawberry'],
};
const LOCK_SRC = p('game play screen/lock.webp');

// الكيكة المطلوبة (الباص): cup_vanillabase_vanillacream_strawberry.webp
// لو الكيكة اللي اتعملت مطابقة لده يبقى Winner، غير كده You lose
const TARGET = { flavor: 'vanilla', cream: 'vanilla', topping: 'strawberry' };

// =====================================================
//  الأحجام والأماكن (بالنسبة المئوية من الشاشة)
// =====================================================
// عرض الكب كيك (الكوب نفسه) - غيّريه لو عايزة الكل أكبر أو أصغر
const OVEN_CUP_W = 6.0;   // الكب كيك الشمال على الترابيزة (الخشب)
const OVEN_CUP_W_RIGHT = 6.0; // الكب كيك اللي على اليمين (أكبر شوية)
const ovenCupW = (n) => (String(n) === '2' ? OVEN_CUP_W_RIGHT : OVEN_CUP_W);
const PLATE_CUP_W = 8.5;  // على الطبق (قبل وبعد الكريمة والإضافة)

// مكان الكب كيكتين في الميكروويف (طولياً). زوّدي الرقم = ينزلوا تحت أكتر
const OVEN_Y = 59.5;

// نقطة تحت الكب كيك (منتصف القاعدة) في الميكروويف
const OVEN_ANCHORS = {
  1: { x: 10.0, y: OVEN_Y + 0.6 },
  2: { x: 17.2, y: OVEN_Y + 0.6 },
};
// نقطة تحت الكب كيك على الطبق
const PLATE_ANCHOR = { x: 45.5, y: 56 };

// مكان القمع فوق الكيك - عدّليه لو محتاج
const CONE_HOVER = { x: 45.5, y: 37 };
// مكان انفجار النجوم
const BURST_AT = { x: 45.5, y: 46 };
// فوق الكيك: المكان اللي الفتات بيقع فيه
const CAKE_TOP = { x: 45.5, y: 42 };

const STAGE_RATIO = 16 / 9; // نسبة عرض الشاشة لارتفاعها

// =====================================================
//  عناصر الصفحة والحالة
// =====================================================
const stage = document.getElementById('stage');
const platedCake = document.getElementById('platedCake');
const cone = document.getElementById('cone');
const ovenCakes = document.querySelectorAll('.oven-cake');
const creams = document.querySelectorAll('.cream');
const toppings = document.querySelectorAll('.topping');
const doneBtn = document.getElementById('doneBtn');

const state = {
  cakeOnPlate: null, // رقم الكب كيك على الطبق (أو null لو فاضي)
  flavor: null,      // نوع الكيك: 'chocolate' أو 'vanilla'
  cream: null,       // الكريمة اللي على الكيك (أو null لو لسه من غير كريمة)
  topping: null,     // الإضافة اللي على الكيك (أو null)
  meta: null,        // بيانات صورة الكيك الحالية (للشات في الآخر)
  finished: false,   // true بعد ما تدوسي Done
  busy: false,       // true وقت الأنيميشن عشان مايتدخلش ضغط تاني
};

// تحميل مسبق لكل الصور عشان الأنيميشن مايتقطعش
const loaded = {};
// بنحمّل بس الصور اللي ممكن تتستخدم (المفتوح في OPEN + كيك الفانيليا)
const preloadList = [
  ...OPEN.creams.map((c) => CONES[c]),
  ...OPEN.creams.map((c) => FROSTED.vanilla[c].src),
  ...OPEN.creams.flatMap((c) => OPEN.toppings.map((t) => toppedMeta('vanilla', c, t).src)),
];
preloadList.forEach((src) => {
  const img = new Image();
  img.onload = () => (loaded[src] = true);
  img.onerror = () => {
    loaded[src] = false;
    console.warn('الصورة دي مش لاقياها:', src);
  };
  img.src = src;
});

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const cssNum = (el, name) => parseFloat(getComputedStyle(el).getPropertyValue(name));

// =====================================================
//  توحيد الحجم: بيحط الصورة بحيث الكب كيك المرئي
//  يبقى عرضه cupW ونقطة قاعدته على anchor
// =====================================================
function layoutCake(el, m, anchor, cupW) {
  const [l, t, r, b] = m.box;
  const s = cupW / (r - l);          // نسبة التحويل: كام % من الشاشة لكل بكسل
  const cx = (l + r) / 2;            // منتصف الكب كيك المرئي (أفقي)

  el.style.setProperty('--w', `${m.w * s}%`);
  el.style.setProperty('--x', `${anchor.x - (cx - m.w / 2) * s}%`);
  el.style.setProperty('--y', `${anchor.y - (b - m.h / 2) * s * STAGE_RATIO}%`);
  // الحركات (تكبير/تمطيط) تبدأ من قاعدة الكب كيك
  el.style.transformOrigin = `${(cx / m.w) * 100}% ${(b / m.h) * 100}%`;
}

// ظبط الكب كيك اللي في الميكروويف أول ما الصفحة تفتح
ovenCakes.forEach((cake) => {
  layoutCake(cake, BASE_CAKES[cake.dataset.flavor], OVEN_ANCHORS[cake.dataset.oven], ovenCupW(cake.dataset.oven));
});

// =====================================================
//  1) نقل الكب كيك من الميكروويف للطبق
// =====================================================
function placeOnPlate(cake) {
  if (state.busy || state.cakeOnPlate !== null) return;
  if (cake.classList.contains('is-taken')) return;

  cake.classList.add('is-taken');
  cake.setAttribute('aria-hidden', 'true');
  cake.tabIndex = -1;

  state.cakeOnPlate = cake.dataset.oven;
  state.flavor = cake.dataset.flavor;
  state.cream = null;
  state.topping = null;
  state.meta = null;

  layoutCake(platedCake, BASE_CAKES[state.flavor], PLATE_ANCHOR, PLATE_CUP_W);
  platedCake.src = cake.src;
  platedCake.hidden = false;
  restartClass(platedCake, 'pop');
  snd('plop');                              // صوت: الكيك على الطبق
}

// =====================================================
//  2) وضع الكريمة على الكيك (الأنيميشن)
// =====================================================
async function frostCake(bag) {
  if (state.busy || !OPEN.creams.includes(bag.dataset.cream)) return;

  // مفيش كيك على الطبق: الكيس يهتز بس
  if (state.cakeOnPlate === null) {
    restartClass(bag, 'nope');
    return;
  }

  state.busy = true;
  const type = bag.dataset.cream;
  const bx = cssNum(bag, '--x');
  const by = cssNum(bag, '--y');
  const hx = CONE_HOVER.x;
  const hy = CONE_HOVER.y;
  const at = (x, y, rot, scale, opacity = 1) => ({
    left: `${x}%`,
    top: `${y}%`,
    opacity,
    transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${scale})`,
  });

  // الكيس على الترابيزة يختفي
  bag.classList.add('is-used');
  snd('pop');
  snd('whoosh', true);                      // صوت: القمع بيطير

  // القمع يظهر مكان الكيس
  cone.src = CONES[type];
  cone.style.setProperty('--x', `${bx}%`);
  cone.style.setProperty('--y', `${by}%`);
  cone.hidden = false;

  // (أ) القمع يطير في قوس لحد فوق الكيك
  const arcY = Math.min(by, hy) - 12;
  await cone.animate(
    [
      at(bx, by, -10, 0.6, 0),
      { ...at((bx + hx) / 2, arcY, 14, 1.08), offset: 0.5 },
      at(hx, hy, 0, 1),
    ],
    { duration: 650, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }
  ).finished;

  // (ب) القمع يروح ويجي فوق الكيك (حركة الدهان)
  const pipeMs = 1400;
  const pipe = cone.animate(
    [
      at(hx, hy, 0, 1),
      at(hx - 4, hy + 2, -10, 1),
      at(hx + 4, hy, 10, 1),
      at(hx - 4, hy + 2, -10, 1),
      at(hx + 4, hy, 10, 1),
      at(hx, hy, 0, 1),
    ],
    { duration: pipeMs, easing: 'ease-in-out', fill: 'forwards' }
  );

  [0, 330, 660, 990].forEach((t) => setTimeout(() => snd('squish'), t)); // صوت: عصر الكريمة

  // في نص الحركة الكيك يتغير
  await wait(pipeMs * 0.5);
  applyFrosting(type);
  await pipe.finished;

  // (ج) القمع يرجع مكان الكيس ويختفي
  snd('whoosh', false);
  await cone.animate(
    [at(hx, hy, 0, 1), { ...at((bx + hx) / 2, arcY, -14, 0.9), offset: 0.5 }, at(bx, by, 10, 0.6, 0)],
    { duration: 550, easing: 'cubic-bezier(.5,0,.75,.5)', fill: 'forwards' }
  ).finished;

  cone.getAnimations().forEach((a) => a.cancel());
  cone.hidden = true;

  // (د) الكيس يظهر تاني على الترابيزة بقفزة
  bag.classList.remove('is-used');
  restartClass(bag, 'bounce-back');
  snd('boing');

  state.busy = false;
}

// تغيير صورة الكيك حسب نوعه ونوع الكريمة (وبيشيل الإضافة لو كانت موجودة)
function applyFrosting(creamType) {
  const m = FROSTED[state.flavor]?.[creamType];
  if (!m || loaded[m.src] === false) return; // الصورة ناقصة: سيبي الكيك زي ما هو

  state.cream = creamType;
  state.topping = null;
  state.meta = m;

  layoutCake(platedCake, m, PLATE_ANCHOR, PLATE_CUP_W);
  platedCake.src = m.src;
  restartClass(platedCake, 'frost-pop');
  burstSparkles();
}

// =====================================================
//  3) وضع الإضافة على الكيك (الأنيميشن)
//     الطبق بيترفع ويميل ناحية الكيك وينثر الإضافة عليه
// =====================================================
async function addTopping(plate) {
  if (state.busy || !OPEN.toppings.includes(plate.dataset.topping)) return;

  // لازم يكون فيه كيك عليه كريمة الأول
  if (state.cakeOnPlate === null || state.cream === null) {
    restartClass(plate, 'nope');
    return;
  }

  state.busy = true;
  const type = plate.dataset.topping;
  const px = cssNum(plate, '--x');
  const py = cssNum(plate, '--y');
  const dir = px < PLATE_ANCHOR.x ? 1 : -1;     // الطبق يميل ناحية الكيك
  const tx = px + dir * 3;
  const ty = py - 7;
  const at = (x, y, rot, scale) => ({
    left: `${x}%`,
    top: `${y}%`,
    transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${scale})`,
    easing: 'ease-in-out',
  });

  plate.style.zIndex = 7;
  snd('whoosh', true);                      // صوت: الطبق بيترفع
  setTimeout(() => snd('whoosh', false), 1500);

  // الطبق يترفع ويميل ويرجع (1.9 ثانية)
  const plateAnim = plate.animate(
    [
      { ...at(px, py, 0, 1), offset: 0 },
      { ...at(tx, ty, dir * 16, 1.08), offset: 0.22 },
      { ...at(tx, ty, dir * 22, 1.08), offset: 0.5 },
      { ...at(tx, ty, dir * 16, 1.08), offset: 0.75 },
      { ...at(px, py, 0, 1), offset: 1 },
    ],
    { duration: 1900 }
  );

  // الفتات يبدأ يتنثر لما الطبق يخلص ميلان
  await wait(420);
  throwCrumbs(type, tx, ty - 2);

  // الكيك يتغير لما أول فتات يوصل
  await wait(680);
  applyTopping(type);

  await plateAnim.finished;
  plate.style.zIndex = '';
  state.busy = false;
}

// تغيير صورة الكيك حسب النوع والكريمة والإضافة
function applyTopping(toppingType) {
  const m = toppedMeta(state.flavor, state.cream, toppingType);
  if (loaded[m.src] === false) return; // الصورة ناقصة: سيبي الكيك زي ما هو

  state.topping = toppingType;
  state.meta = m;

  layoutCake(platedCake, m, PLATE_ANCHOR, PLATE_CUP_W);
  platedCake.src = m.src;
  restartClass(platedCake, 'frost-pop');
  burstSparkles();
}

// فتات صغير بيطير من الطبق في قوس ويقع على الكيك
function throwCrumbs(type, fromX, fromY) {
  const colors = TOPPING_COLORS[type];
  const count = 14;
  for (let i = 0; i < count; i++) {
    const crumb = document.createElement('span');
    crumb.className = 'crumb';
    crumb.style.setProperty('--c', colors[i % colors.length]);
    crumb.style.width = `${0.8 + Math.random() * 0.7}%`;
    stage.appendChild(crumb);
    setTimeout(() => snd('tick'), 120 + i * 40); // صوت: الفتات

    const ex = CAKE_TOP.x + (Math.random() - 0.5) * 6;
    const ey = CAKE_TOP.y + Math.random() * 5;
    const mx = (fromX + ex) / 2 + (Math.random() - 0.5) * 3;
    const my = Math.min(fromY, ey) - 9 - Math.random() * 5;
    const tf = (s) => `translate(-50%, -50%) scale(${s})`;

    crumb
      .animate(
        [
          { left: `${fromX}%`, top: `${fromY}%`, transform: tf(0.5), opacity: 0 },
          { left: `${mx}%`, top: `${my}%`, transform: tf(1), opacity: 1, offset: 0.45 },
          { left: `${ex}%`, top: `${ey}%`, transform: tf(0.6), opacity: 0 },
        ],
        {
          duration: 600 + Math.random() * 200,
          delay: i * 40,
          easing: 'cubic-bezier(.35,0,.55,1)',
          fill: 'both',
        }
      )
      .finished.then(() => crumb.remove())
      .catch(() => crumb.remove());
  }
}

// =====================================================
//  4) نجوم صغيرة بتتفرقع لما الكيك يتزين
// =====================================================
function burstSparkles(silent = false) {
  if (!silent) snd('sparkle');
  const colors = ['#ffd6f0', '#fff3a8', '#d9c2ff', '#bfe9ff', '#ffffff'];
  const count = 10;
  for (let i = 0; i < count; i++) {
    const spark = document.createElement('span');
    spark.className = 'spark';
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const dist = 5 + Math.random() * 4; // بالـ cqw (نسبة من عرض الشاشة)
    spark.style.left = `${BURST_AT.x}%`;
    spark.style.top = `${BURST_AT.y}%`;
    spark.style.setProperty('--dx', `${Math.cos(angle) * dist}cqw`);
    spark.style.setProperty('--dy', `${Math.sin(angle) * dist}cqw`);
    spark.style.setProperty('--c', colors[i % colors.length]);
    spark.addEventListener('animationend', () => spark.remove());
    stage.appendChild(spark);
  }
}

// =====================================================
//  أدوات مساعدة
// =====================================================
// بيعيد تشغيل أنيميشن الـ CSS لو الكلاس كان موجود
function restartClass(el, cls) {
  ['pop', 'frost-pop', 'bounce-back', 'nope'].forEach((c) => el.classList.remove(c));
  void el.offsetWidth;
  el.classList.add(cls);
}

function onActivate(el, handler) {
  el.addEventListener('click', () => handler(el));
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handler(el);
    }
  });
}

// =====================================================
//  الأقفال: بتتحط على أي كريمة/إضافة مش في OPEN
// =====================================================
function lockItem(item, widthPct, dy) {
  item.classList.add('is-locked');
  item.removeAttribute('role');
  item.tabIndex = -1;
  item.setAttribute('aria-disabled', 'true');

  const lock = document.createElement('img');
  lock.className = 'item lock';
  lock.src = LOCK_SRC;
  lock.alt = 'Locked';
  lock.draggable = false;
  lock.style.setProperty('--w', `${widthPct}%`);
  lock.style.setProperty('--x', `${cssNum(item, '--x')}%`);
  lock.style.setProperty('--y', `${cssNum(item, '--y') + dy}%`);
  stage.appendChild(lock);
}

creams.forEach((bag) => {
  if (OPEN.creams.includes(bag.dataset.cream)) onActivate(bag, frostCake);
  else lockItem(bag, 3.2, 0.5);
});
toppings.forEach((plate) => {
  if (OPEN.toppings.includes(plate.dataset.topping)) onActivate(plate, addTopping);
  else lockItem(plate, 4.4, -1.5);
});
ovenCakes.forEach((cake) => onActivate(cake, placeOnPlate));

// =====================================================
//  زرار Done: بيقفل اللعب ويقارن الكيكة بالمطلوبة (TARGET)
//  والنهاية (Winner / You lose + الشات) في ending.js
// =====================================================
doneBtn.addEventListener('click', () => {
  if (state.busy || state.finished) return;
  state.finished = true;
  state.busy = true;
  doneBtn.disabled = true;
  snd('unlock');
  snd('bell');                              // صوت: جرس Done

  const win =
    state.flavor === TARGET.flavor &&
    state.cream === TARGET.cream &&
    state.topping === TARGET.topping;

  const cake = win && state.meta ? { src: platedCake.src, ...state.meta } : null;
  window.showEnding({ win, cake });
});