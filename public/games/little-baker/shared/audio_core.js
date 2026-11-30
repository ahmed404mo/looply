/* =====================================================
   أصوات مشتركة لكل اللعبة (متولّدة بالكود - مفيش ملفات صوت)
   - بتحترم زرار الصوت (mute) اللي في شاشة الليفل
   - window.CAudio.msg('mom' | 'me')  صوت رسالة الشات
   - window.CAudio.win() / lose()     صوت الفوز / الخسارة
   - باقي الدوال أصوات حركات لعبة التزيين
   ===================================================== */
(function () {
  'use strict';
  const MUTE_KEY = 'cupcake.levelselect.v1'; // نفس مفتاح الحفظ بتاع شاشة الليفل
  let ctx = null;

  function muted() {
    try { return !!JSON.parse(localStorage.getItem(MUTE_KEY) || '{}').muted; } catch (e) { return false; }
  }
  function C() {
    if (muted()) return null;
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  // نغمة: f = التردد، d = المدة، slide = بتتغير لحد تردد تاني
  function tone(f, d, type = 'sine', v = 0.15, when = 0, slide = 0) {
    const c = C(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + when;
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g).connect(c.destination);
    o.start(t); o.stop(t + d + 0.05);
  }
  // ضوضاء مفلترة: sweepTo = الفلتر بيتحرك لحد تردد تاني (صوت whoosh / سكب)
  function noise(d, freq = 900, v = 0.12, q = 0.8, when = 0, sweepTo = 0) {
    const c = C(); if (!c) return;
    const n = Math.max(1, Math.floor(c.sampleRate * d)), b = c.createBuffer(1, n, c.sampleRate), a = b.getChannelData(0);
    for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = c.createBufferSource(); s.buffer = b;
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q;
    const t = c.currentTime + when;
    f.frequency.setValueAtTime(freq, t);
    if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + d);
    const g = c.createGain(); g.gain.value = v;
    s.connect(f).connect(g).connect(c.destination);
    s.start(t);
  }

  window.CAudio = {
    muted, unlock: C, tone, noise,

    /* ---------- الشات ---------- */
    msg(from) {
      if (from === 'mom') { tone(880, 0.18, 'sine', 0.16); tone(1320, 0.28, 'sine', 0.14, 0.1); }   // ding-ding
      else { tone(520, 0.1, 'triangle', 0.14); tone(780, 0.14, 'triangle', 0.12, 0.06); }            // pop
    },

    /* ---------- فوز / خسارة ---------- */
    win() {
      [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.4, 'triangle', 0.15, i * 0.11));
      [1047, 1319, 1568].forEach((f) => tone(f, 0.9, 'sine', 0.09, 0.62));
      for (let i = 0; i < 6; i++) tone(1800 + Math.random() * 1500, 0.18, 'sine', 0.05, 0.7 + i * 0.09);
    },
    lose() {
      tone(392, 0.32, 'triangle', 0.17, 0);
      tone(370, 0.32, 'triangle', 0.17, 0.3);
      tone(349, 0.32, 'triangle', 0.17, 0.6);
      tone(311, 0.9, 'triangle', 0.17, 0.9, -45);
      tone(155, 0.9, 'sine', 0.08, 0.9, -20);
    },

    /* ---------- حركات لعبة التزيين ---------- */
    pop()      { tone(520, 0.12, 'sine', 0.18, 0, 300); },
    plop()     { tone(300, 0.16, 'sine', 0.2, 0, -140); noise(0.08, 1200, 0.05, 1); },   // الكيك على الطبق
    whoosh(up = true) { noise(0.5, up ? 500 : 2200, 0.1, 0.9, 0, up ? 2400 : 450); },   // طيران
    squish()   { noise(0.22, 700, 0.14, 1.4, 0, 260); tone(150, 0.2, 'sine', 0.06, 0, 60); }, // عصر الكريمة
    sparkle()  { [1568, 1976, 2349, 2637].forEach((f, i) => tone(f, 0.22, 'sine', 0.07, i * 0.06)); },
    tick()     { tone(1500 + Math.random() * 1400, 0.05, 'triangle', 0.045); },          // فتات
    boing()    { tone(360, 0.22, 'sine', 0.13, 0, 280); },                               // الكيس يرجع
    bell()     { [1568, 2093].forEach((f) => tone(f, 1.1, 'sine', 0.11)); tone(784, 0.9, 'triangle', 0.05); }, // جرس Done
  };
})();
