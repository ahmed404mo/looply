(() => {
'use strict';

/* =====================================================================
   CONFIG – everything you may want to tweak lives here (design px, 1280x720)
   ===================================================================== */
const DESIGN_W = 1280, DESIGN_H = 720;

const LEVELS = [
  { id: 1, cup: 'cupcake_choc',  label: 'label1', x: 178,  y: 403, w: 150, labelX: 178,  labelY: 515, labelW: 188, glow: true },
  { id: 2, cup: 'cupcake_pink',  label: 'label2', x: 658,  y: 275, w: 136, labelX: 656,  labelY: 383, labelW: 188,
    lock: { x: 711, y: 326, w: 56 } },
  { id: 3, cup: 'cupcake_cream', label: 'label3', x: 1174, y: 440, w: 142, labelX: 1176, labelY: 550, labelW: 178,
    lock: { x: 1225, y: 488, w: 56 } },
];

// small decorative cupcakes along the dashed trail
const DECO = [
  { cup: 'cupcake_cream', x: 281,  y: 283, w: 70 },
  { cup: 'cupcake_choc',  x: 378,  y: 240, w: 66 },
  { cup: 'cupcake_pink',  x: 495,  y: 232, w: 70 },
  { cup: 'cupcake_choc',  x: 794,  y: 436, w: 60 },
  { cup: 'cupcake_cream', x: 886,  y: 490, w: 66 },
  { cup: 'cupcake_pink',  x: 1008, y: 503, w: 62 },
];

// dashed trails (control points; smoothed with Catmull-Rom)
const TRAILS = [
  [[232, 342], [281, 283], [378, 240], [495, 232], [580, 262]],
  [[752, 404], [794, 436], [886, 490], [1008, 503], [1100, 497]],
];

const SAVE_KEY = 'cupcake.levelselect.v1';

// كل ليفل بيفتح أنهي صفحة (لو مفيش = "Coming soon")
const LEVEL_PAGES = { 1: '../batter/index.html' };
const BACK_PAGE = '../startScreen.html';

/* =====================================================================
   Save data (safe against blocked storage)
   ===================================================================== */
const save = { unlocked: 1, muted: false };
try {
  const s = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
  if (Number.isInteger(s.unlocked)) save.unlocked = Math.min(Math.max(s.unlocked, 1), LEVELS.length);
  save.muted = !!s.muted;
} catch (_) {}
const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (_) {} };
const I18N = window.BakerI18n || { T: (x) => x, S: (k) => k, withLang: (u) => u };
const qp = new URLSearchParams(location.search).get('unlocked');   // e.g. ?unlocked=3 for testing
if (qp) { save.unlocked = Math.max(save.unlocked, Math.min(Math.max(parseInt(qp, 10) || 1, 1), LEVELS.length)); persist(); }

/* =====================================================================
   Tiny synth audio (no audio assets were supplied) – respects mute
   ===================================================================== */
let actx = null;
function tone(freqs, dur = 0.12, type = 'triangle', vol = 0.18) {
  if (save.muted) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    freqs.forEach((f, i) => {
      const t = actx.currentTime + i * dur * 0.85;
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g).connect(actx.destination);
      o.start(t); o.stop(t + dur + 0.02);
    });
  } catch (_) {}
}
const sfx = {
  tap:    () => tone([660], 0.08),
  start:  () => tone([523, 659, 784, 1047], 0.11),
  locked: () => tone([196, 147], 0.14, 'square', 0.1),
  back:   () => tone([523, 392], 0.09),
};

/* =====================================================================
   Helpers
   ===================================================================== */
const $ = (s) => document.querySelector(s);
const stage = $('#stage');
const el = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; parent && parent.appendChild(e); return e; };
const img = (name, parent) => { const i = el('img', '', parent); i.src = `assets/${name}.webp`; i.alt = ''; i.draggable = false; return i; };

function catmullRom(pts) {
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`;
  }
  return d;
}

let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 1800);
}

/* =====================================================================
   Build scene
   ===================================================================== */
// trail
const svgNS = 'http://www.w3.org/2000/svg';
TRAILS.forEach((pts) => {
  const p = document.createElementNS(svgNS, 'path');
  p.setAttribute('d', catmullRom(pts));
  $('#trail').appendChild(p);
});

// decorative cupcakes
DECO.forEach((d, i) => {
  const n = el('div', 'node deco', $('#deco'));
  n.style.cssText = `left:${d.x}px;top:${d.y}px;width:${d.w}px;animation-delay:${0.55 + i * 0.09}s`;
  const w = el('div', '', n);
  w.style.setProperty('--bd', `${-i * 0.45}s`);
  w.style.setProperty('--rot', i % 2 ? '-3deg' : '3deg');
  img(d.cup, w);
});

// level nodes
const levelEls = new Map();
LEVELS.forEach((L, i) => {
  const cupH = L.w * (L.cup === 'cupcake_cream' ? 430 : L.cup === 'cupcake_pink' ? 423 : 425) / 380;
  const b = el('button', 'node level', $('#levels'));
  b.type = 'button';
  b.dataset.id = L.id;
  b.setAttribute('aria-label', I18N.S('level', { n: L.id }));
  b.style.cssText = `left:${L.x}px;top:${L.y}px;width:${L.w}px;height:${cupH}px;animation-delay:${0.15 + i * 0.12}s`;

  if (L.glow) {
    el('div', 'glow', b);
    [[-60, -70, 0], [70, -55, .6], [-85, 20, 1.1], [88, 40, .3]].forEach(([dx, dy, dl]) => {
      const s = el('i', 'spark', b);
      s.style.cssText = `left:calc(50% + ${dx}px);top:calc(50% + ${dy}px);--sd:${dl}s`;
    });
  }
  const cup = el('div', 'cup', b); cup.style.width = '100%';
  const bob = el('div', 'cup-bob', cup); bob.style.animationDelay = `${-i * 0.9}s`;
  img(L.cup, bob);

  const lab = el('div', 'label', b);
  lab.style.cssText = `width:${L.labelW}px;left:${L.labelX - (L.x - L.w / 2)}px;top:${L.labelY - (L.y - cupH / 2) - L.labelW * 162 / 420 / 2}px;transform:translateX(-50%)`;
  lab.style.left = `${L.labelX - (L.x - L.w / 2)}px`;
  img(L.label, lab);

  if (L.lock) {
    const k = el('div', 'lock', b);
    k.style.cssText = `width:${L.lock.w}px;left:${L.lock.x - (L.x - L.w / 2)}px;top:${L.lock.y - (L.y - cupH / 2)}px`;
    img('lock', k);
  }
  levelEls.set(L.id, b);
  b.addEventListener('click', () => onLevelClick(L, b));
});

function refreshLocks() {
  LEVELS.forEach((L) => {
    const b = levelEls.get(L.id), locked = L.id > save.unlocked;
    b.classList.toggle('locked', locked);
    b.setAttribute('aria-disabled', locked);
    const k = b.querySelector('.lock'); if (k) k.style.display = locked ? '' : 'none';
  });
}

/* =====================================================================
   Interactions
   ===================================================================== */
function emit(name, detail) {
  window.dispatchEvent(new CustomEvent(name, { detail }));
}

function onLevelClick(L, b) {
  if (L.id > save.unlocked) {
    b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
    sfx.locked();
    toast(I18N.S('finishToUnlock', { a: L.id - 1, b: L.id }));
    return;
  }
  b.classList.add('chosen'); sfx.start();
  toast(I18N.S('startingLevel', { n: L.id }));
  setTimeout(() => {
    b.classList.remove('chosen');
    emit('levelselect', { id: L.id });
    if (LEVEL_PAGES[L.id]) location.href = I18N.withLang(LEVEL_PAGES[L.id]);
    else toast(I18N.T('Coming soon!'));
  }, 550);
}

$('#btnBack').addEventListener('click', () => { sfx.back(); emit('back'); setTimeout(() => { location.href = I18N.withLang(BACK_PAGE); }, 180); });

const sndBtn = $('#btnSound');
function applyMute() {
  sndBtn.classList.toggle('muted', save.muted);
  sndBtn.setAttribute('aria-pressed', String(save.muted));
}
sndBtn.addEventListener('click', () => {
  save.muted = !save.muted; persist(); applyMute(); sfx.tap();
  emit('soundtoggle', { muted: save.muted });
});

/* =====================================================================
   Responsive scaling (letter-boxed, keeps 1280x720 aspect)
   ===================================================================== */
function fit() {
  const s = $('#frame').clientWidth / DESIGN_W;   // الإطار هو اللي بياخد المقاس
  stage.style.transform = `scale(${s})`;
}
addEventListener('resize', fit);
addEventListener('orientationchange', fit);
fit();

/* =====================================================================
   Public API
   ===================================================================== */
window.LevelSelect = {
  unlock(n) { save.unlocked = Math.min(Math.max(n | 0, save.unlocked), LEVELS.length); persist(); refreshLocks(); },
  reset()   { save.unlocked = 1; persist(); refreshLocks(); },
  get unlocked() { return save.unlocked; },
};

applyMute();
refreshLocks();
})();
