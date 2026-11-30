/* ==========================================================================
   Win popup  ("YOU WIN" / Level Complete)

   Usage:
     Scoops.WinPopup.show(levelNumber, starsEarned, onNext, onClose);

       levelNumber  the level that was just finished (1, 2, 3 ...)
       starsEarned  0..3
       onNext(info) optional. Called AFTER the popup closes when NEXT is pressed.
                    info = { levelNumber, starsEarned, nextLevel, isLast }
                    Default: loads the next level (Scoops.loadLevelScene) or, on the
                    last level, goes back to the levels screen.
       onClose(info) optional. Called AFTER the popup closes via the X button (or Esc).
                    Default: go back to the levels screen.

   It also saves progress (best star count only, next level unlocked) through
   Scoops.Progress, if that module is loaded.

   Needs: css/win-popup.css and the images in assets/win/ (+ assets/star_*.webp).
   ========================================================================== */
(function (S) {
  'use strict';

  /* ------------------------------------------------------------------ *
   * 1. CONFIG: asset paths + behaviour switches
   * ------------------------------------------------------------------ */
  const config = {
    assets: {
      panel:     'assets/win/win_panel.webp',
      ribbon:    'assets/win/win_ribbon.webp',
      closeBtn:  'assets/win/win_btn_close.webp',
      nextBtn:   'assets/win/win_btn_next.webp',
      levelWord: 'assets/win/win_level_word.webp',   // the word "level" (number is rendered as text)
      starFull:  'assets/star_filled.webp',
      starEmpty: 'assets/star_empty.webp'
    },
    /* Levels that have a ready-made label image. Add e.g. 2: 'assets/win/win_level_label_2.webp'
       to swap in artwork for any level; every other level uses word image + text number. */
    bakedLabels: { 1: 'assets/win/win_level_label.webp' },
    saveProgress: true,                 // store best stars + unlock next level
    levelsScreenUrl: 'level-select.html',
    lastLevel: null                     // only needed when Scoops.LEVELS isn't loaded
  };

  /* ------------------------------------------------------------------ *
   * 2. LAYOUT: measured from the reference mockups (design units, 1928 x 1349).
   *    The browser scales everything proportionally, so edit numbers here only.
   *    x/y = top-left, cx/cy = centre, w = width (height follows the image).
   * ------------------------------------------------------------------ */
  const DESIGN = { w: 1928, h: 1349 };
  const LAYOUT = {
    panel:  { x: 174,  y: 122, w: 1580 },
    ribbon: { x: 273,  y: 0,   w: 1383 },       // overlaps the panel's top edge
    label:  { cx: 971.5, cy: 457, w: 747 },     // "level N"
    close:  { x: 1709, y: 230, w: 221 },        // hangs off the top-right edge
    next:   { x: 626,  y: 927, w: 676 },
    stars:  [ { cx: 576,  cy: 743 },            // left
              { cx: 964,  cy: 691 },            // middle: slightly higher
              { cx: 1344, cy: 743 } ],          // right
    starFullW: 292, starEmptyW: 278
  };

  /* ------------------------------------------------------------------ *
   * 3. TIMELINE (ms). One place to tune the feel.
   * ------------------------------------------------------------------ */
  const TIME = {
    overlay: 250,
    popDelay: 40, popDur: 400,                  // scale .6 -> 1.05 -> 1
    ribbonDelay: 440, ribbonDur: 380,           // after the panel has appeared
    starsStart: 860, starGap: 350, starDur: 380,
    nextGap: 80, nextDur: 300                   // after the last star
  };

  /* ------------------------------------------------------------------ *
   * 4. SOUND HOOKS: replace any of these with your own audio calls.
   *    Defaults use Scoops.Audio (and respect its mute button) when present.
   * ------------------------------------------------------------------ */
  const hooks = {
    open:  () => S.Audio && S.Audio.play('win'),
    star:  (index) => S.Audio && S.Audio.play('star', index),
    click: () => S.Audio && S.Audio.play('click')
  };

  /* ------------------------------------------------------------------ *
   * 5. Internals
   * ------------------------------------------------------------------ */
  const pct = (v, total) => (v / total * 100).toFixed(4) + '%';
  const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clampInt = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(Number(v)) || 0));

  const state = { open: false, closing: false, timers: [], inerted: [], prevFocus: null, ctx: null };
  let root = null, els = null;

  function img(src, cls) {
    const i = document.createElement('img');
    i.src = src; i.alt = ''; i.draggable = false; if (cls) i.className = cls; return i;
  }
  function placeTL(el, p) {              // top-left anchored
    el.style.left = pct(p.x, DESIGN.w); el.style.top = pct(p.y, DESIGN.h); el.style.width = pct(p.w, DESIGN.w);
  }
  function placeC(el, p) {               // centre anchored
    el.style.left = pct(p.cx, DESIGN.w); el.style.top = pct(p.cy, DESIGN.h);
    if (p.w) el.style.width = pct(p.w, DESIGN.w);
  }
  function later(fn, ms) { state.timers.push(setTimeout(fn, ms)); }
  function clearTimers() { state.timers.forEach(clearTimeout); state.timers = []; }

  /* ---------- Build the DOM once ---------- */
  function build() {
    root = document.createElement('div');
    root.className = 'win-overlay';
    root.hidden = true;
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', window.ScoopsI18n ? ScoopsI18n.T('Level complete') : 'Level complete');

    const box = document.createElement('div'); box.className = 'win-box'; box.tabIndex = -1;
    const pop = document.createElement('div'); pop.className = 'win-pop';

    const panel = img(config.assets.panel, 'win-el win-panel'); placeTL(panel, LAYOUT.panel);

    const label = document.createElement('div'); label.className = 'win-el win-label'; placeC(label, LAYOUT.label);

    const stars = document.createElement('div'); stars.className = 'win-stars';
    const slots = LAYOUT.stars.map(pos => {
      const slot = document.createElement('div'); slot.className = 'win-slot';
      slot.style.left = pct(pos.cx, DESIGN.w); slot.style.top = pct(pos.cy, DESIGN.h);
      const empty = img(config.assets.starEmpty, 'win-star-empty');
      const full  = img(config.assets.starFull,  'win-star-filled');
      full.style.display = 'none';
      slot.append(empty, full); stars.appendChild(slot);
      return { slot, empty, full };
    });
    // slot images sit in a 0px slot, so size them in cqw (1cqw = 1% of the popup box width)
    slots.forEach(s => {
      s.empty.style.width = (LAYOUT.starEmptyW / DESIGN.w * 100) + 'cqw';
      s.full.style.width  = (LAYOUT.starFullW  / DESIGN.w * 100) + 'cqw';
    });

    const next = document.createElement('button');
    next.type = 'button'; next.className = 'win-el win-btn win-next'; next.setAttribute('aria-label', window.ScoopsI18n ? ScoopsI18n.T('Next') : 'Next');
    next.disabled = true; placeTL(next, LAYOUT.next); next.appendChild(img(config.assets.nextBtn));

    const ribbon = img(config.assets.ribbon, 'win-el win-ribbon'); ribbon.alt = window.ScoopsI18n ? ScoopsI18n.T('You win') : 'You win'; placeTL(ribbon, LAYOUT.ribbon);

    const close = document.createElement('button');
    close.type = 'button'; close.className = 'win-el win-btn win-close'; close.setAttribute('aria-label', window.ScoopsI18n ? ScoopsI18n.T('Close') : 'Close');
    placeTL(close, LAYOUT.close); close.appendChild(img(config.assets.closeBtn));

    pop.append(panel, label, stars, next, ribbon, close);
    const fx = document.createElement('div'); fx.className = 'win-fx';
    box.append(pop, fx); root.appendChild(box);
    document.body.appendChild(root);

    next.addEventListener('click', () => { hooks.click(); finish('next'); });
    close.addEventListener('click', () => { hooks.click(); finish('close'); });
    root.addEventListener('keydown', onKey);
    // Swallow everything that reaches the overlay so nothing behind it reacts.
    ['pointerdown', 'click', 'wheel', 'touchmove'].forEach(t =>
      root.addEventListener(t, e => { if (e.target === root || e.target === box) e.preventDefault(); }, { passive: false }));

    els = { box, pop, label, slots, next, ribbon, close, fx };
  }

  /* ---------- "level N" label: baked image if available, else word image + text number ---------- */
  function renderLabel(level) {
    const L = els.label; L.textContent = '';
    L.setAttribute('role', 'img'); L.setAttribute('aria-label', (window.ScoopsI18n ? ScoopsI18n.T('level ') : 'level ') + level);
    const baked = config.bakedLabels[level];
    if (baked) {
      L.appendChild(img(baked, 'win-label-baked'));
    } else {
      L.appendChild(img(config.assets.levelWord, 'win-label-word'));
      const n = document.createElement('span'); n.className = 'win-label-num'; n.textContent = String(level);
      L.appendChild(n);
      L.style.width = 'auto';
    }
    if (baked) L.style.width = pct(LAYOUT.label.w, DESIGN.w);
  }

  /* ---------- Particles ---------- */
  function sparkle(cx, cy, count) {
    if (reduced()) return;
    for (let i = 0; i < count; i++) {
      const s = document.createElement('i'); s.className = 'win-spark';
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.6, d = 4 + Math.random() * 4;     // cqw
      s.style.left = pct(cx, DESIGN.w); s.style.top = pct(cy, DESIGN.h);
      s.style.setProperty('--dx', (Math.cos(a) * d).toFixed(2) + 'cqw');
      s.style.setProperty('--dy', (Math.sin(a) * d).toFixed(2) + 'cqw');
      s.style.setProperty('--s', (0.7 + Math.random() * 0.9).toFixed(2));
      s.addEventListener('animationend', () => s.remove());
      els.fx.appendChild(s);
    }
  }

  /* ---------- Next-level lookup ---------- */
  function findNext(level) {
    const list = S.LEVELS;
    if (list && list.length) {
      const n = list.find(l => l.id > level);
      return { nextLevel: n ? n.id : null, isLast: !n };
    }
    const last = config.lastLevel;
    return { nextLevel: last != null && level >= last ? null : level + 1, isLast: last != null && level >= last };
  }

  /* ---------- Default navigation ---------- */
  function goToLevels() {
    if (S.goToLevels) return S.goToLevels();
    if (!/level-select\.html$/.test(location.pathname)) location.href = window.ScoopsI18n ? ScoopsI18n.withLang(config.levelsScreenUrl) : config.levelsScreenUrl;
  }
  function defaultNext(info) {
    if (info.isLast || info.nextLevel == null) return goToLevels();
    if (S.loadLevelScene) return S.loadLevelScene(info.nextLevel);
    console.log('[Win popup] Load level', info.nextLevel, '- connect Scoops.loadLevelScene.');
    window.dispatchEvent(new CustomEvent('level:start', { detail: { levelId: info.nextLevel } }));
  }
  function defaultClose() { goToLevels(); }

  /* ---------- Block everything behind the popup (touch AND keyboard) ---------- */
  function lockBackground() {
    state.inerted = [];
    Array.from(document.body.children).forEach(el => {
      if (el === root || el.tagName === 'SCRIPT' || el.inert) return;
      el.inert = true; state.inerted.push(el);
    });
  }
  function unlockBackground() { state.inerted.forEach(el => { el.inert = false; }); state.inerted = []; }

  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); finish('close'); return; }
    if (e.key === 'Tab') {                                   // keep focus inside the popup
      const f = [els.close, els.next].filter(b => !b.disabled);
      if (!f.length) { e.preventDefault(); els.box.focus(); return; }
      const i = f.indexOf(document.activeElement);
      e.preventDefault(); f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
    }
  }

  /* ---------- Show / close ---------- */
  /**
   * @param {number}   levelNumber  level just finished
   * @param {number}   starsEarned  0..3
   * @param {Function} [onNext]     called after closing via NEXT
   * @param {Function} [onClose]    called after closing via X / Esc
   * @param {Object}   [options]    { save: false } to skip saving progress (previews/debug)
   */
  function show(levelNumber, starsEarned, onNext, onClose, options) {
    if (!root) build();
    if (state.open) teardown();

    const level = Math.max(1, clampInt(levelNumber, 1, 9999));
    const stars = clampInt(starsEarned, 0, 3);
    const opts = options || {};
    const nx = findNext(level);
    state.ctx = { levelNumber: level, starsEarned: stars, nextLevel: nx.nextLevel, isLast: nx.isLast, onNext, onClose };

    // Save: best star count only + unlock the next level (Progress.complete does both).
    if (config.saveProgress && opts.save !== false && S.Progress) S.Progress.complete(level, stars);

    renderLabel(level);

    // Timeline -> CSS custom properties (compressed when the user prefers reduced motion)
    const k = reduced() ? 0.2 : 1, t = {};
    Object.keys(TIME).forEach(key => { t[key] = TIME[key] * k; });
    const st = root.style;
    st.setProperty('--t-overlay', t.overlay + 'ms');
    st.setProperty('--t-pop-delay', t.popDelay + 'ms');   st.setProperty('--t-pop-dur', t.popDur + 'ms');
    st.setProperty('--t-ribbon-delay', t.ribbonDelay + 'ms'); st.setProperty('--t-ribbon-dur', t.ribbonDur + 'ms');
    st.setProperty('--t-star-dur', t.starDur + 'ms');

    // Stars: earned ones pop in one after another; empty ones are simply there.
    els.slots.forEach((s, i) => {
      const earned = i < stars;
      s.full.style.display = earned ? '' : 'none';
      s.empty.style.visibility = 'visible';
      if (earned) {
        const delay = t.starsStart + i * t.starGap;
        s.full.style.setProperty('--delay', delay + 'ms');
        const pos = LAYOUT.stars[i];
        later(() => { hooks.star(i); sparkle(pos.cx, pos.cy, 8); }, delay + t.starDur * 0.4);
        later(() => { s.empty.style.visibility = 'hidden'; }, delay + t.starDur * 0.5);   // filled star now covers the slot
      }
    });

    // NEXT fades in after the last earned star (or right after the stars start if none earned)
    const lastStarStart = t.starsStart + Math.max(0, stars - 1) * t.starGap;
    const nextDelay = lastStarStart + (stars ? t.starDur : 0) + t.nextGap;
    st.setProperty('--t-next-delay', nextDelay + 'ms'); st.setProperty('--t-next-dur', t.nextDur + 'ms');
    root.classList.remove('next-ready');
    els.next.disabled = true;
    later(() => { els.next.disabled = false; root.classList.add('next-ready'); }, nextDelay);

    // Open
    state.prevFocus = document.activeElement;
    state.open = true; state.closing = false;
    root.classList.remove('is-closing', 'is-open');
    root.hidden = false;
    lockBackground();
    void root.offsetWidth;                         // restart the CSS animations
    root.classList.add('is-open');
    els.box.focus({ preventScroll: true });
    hooks.open();
  }

  /** Immediately remove the popup (no callbacks). */
  function teardown() {
    clearTimers();
    state.open = false; state.closing = false;
    root.classList.remove('is-open', 'is-closing', 'next-ready');
    root.hidden = true;
    els.fx.textContent = '';
    unlockBackground();
    if (state.prevFocus && state.prevFocus.focus) { try { state.prevFocus.focus({ preventScroll: true }); } catch (e) {} }
  }

  /** Close with a short fade, then run the NEXT / X action. */
  function finish(kind) {
    if (!state.open || state.closing) return;
    state.closing = true;
    const ctx = state.ctx;
    clearTimers();
    root.classList.add('is-closing');
    setTimeout(() => {
      teardown();
      const info = { levelNumber: ctx.levelNumber, starsEarned: ctx.starsEarned, nextLevel: ctx.nextLevel, isLast: ctx.isLast };
      if (kind === 'next') (ctx.onNext || defaultNext)(info);
      else (ctx.onClose || defaultClose)(info);
    }, 210);
  }

  S.WinPopup = {
    show,
    close: () => finish('close'),
    isOpen: () => state.open,
    config, LAYOUT, TIME, hooks            // exposed so you can tweak paths, layout, timing and sounds
  };
})(window.Scoops = window.Scoops || {});
