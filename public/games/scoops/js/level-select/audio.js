/* Tiny audio manager. Mute state persists. SFX are synthesised (no files needed);
   attach real music/sfx elements with Scoops.Audio.attach(<audio>) and they will
   follow the mute button too. */
(function (S) {
  'use strict';
  let muted = false;
  try { muted = localStorage.getItem(S.CONFIG.MUTE_KEY) === '1'; } catch (e) {}
  let ctx = null;
  const attached = [];

  function context() {
    if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) ctx = new AC(); }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, start, dur, type, gain) {
    const c = context(); if (!c) return;
    const t0 = c.currentTime + start;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain || 0.15, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.02);
  }

  const SFX = {
    click:  () => { tone(660, 0, .08, 'triangle', .12); },
    locked: () => { tone(180, 0, .09, 'square', .07); tone(140, .08, .12, 'square', .07); },
    star:   (n) => { const base = 660 * Math.pow(1.122, (n || 0) * 2); tone(base, 0, .18, 'sine', .14); tone(base * 2, .05, .22, 'sine', .08); },
    win:    () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .11, .28, 'triangle', .12)); },
    start:  () => { tone(523, 0, .1, 'triangle', .12); tone(784, .09, .16, 'triangle', .12); }
  };

  S.Audio = {
    isMuted: () => muted,
    setMuted(m) {
      muted = !!m;
      try { localStorage.setItem(S.CONFIG.MUTE_KEY, muted ? '1' : '0'); } catch (e) {}
      attached.forEach(a => { a.muted = muted; });
    },
    toggle() { this.setMuted(!muted); return muted; },
    attach(el) { attached.push(el); el.muted = muted; },
    play(name, arg) { if (!muted && SFX[name]) SFX[name](arg); }
  };
})(window.Scoops);
