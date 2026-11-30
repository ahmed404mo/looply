/**
 * LosePopup - reusable "You Lose" popup for Scoops & Smiles.
 *
 *   const popup = new LosePopup(stageElement, {
 *     isSoundOn: () => settings.soundOn,     // global sound setting
 *     onRetry:   (levelId) => restartLevel(levelId),
 *     onClose:   (levelId) => goToLevelSelect()
 *   });
 *   popup.show(3);          // "level 3"
 *
 * The popup never touches saved progress: it only reports what the player pressed.
 * Needs: src/config.js (window.LOSE_POPUP_CONFIG) and src/lose-popup.css.
 */
(function (global) {
  'use strict';

  var C = global.LOSE_POPUP_CONFIG;
  var T = C.TIMING;

  function el(tag, cls, parent) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (parent) parent.appendChild(n);
    return n;
  }
  function place(node, r) { // r in percent of the popup
    node.style.left = r.x + '%'; node.style.top = r.y + '%';
    node.style.width = r.w + '%'; node.style.height = r.h + '%';
  }
  function placeBox(node, b) { // {x0,x1,y0,y1} in percent
    place(node, { x: b.x0, y: b.y0, w: b.x1 - b.x0, h: b.y1 - b.y0 });
  }
  function loadImage(src) {
    return new Promise(function (res, rej) {
      var i = new Image();
      i.onload = function () { res(i); };
      i.onerror = function () { rej(new Error('Cannot load ' + src)); };
      i.src = src;
    });
  }
  function reduced() {
    return global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  // ---- sound ---------------------------------------------------------------
  var audioCtx = null;
  function playLoseSound() {
    if (C.SOUND.src) {
      var a = new Audio(C.SOUND.src); a.volume = C.SOUND.volume;
      a.play().catch(function () {});
      return;
    }
    var AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return;
    try {
      audioCtx = audioCtx || new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      var t0 = audioCtx.currentTime + 0.02;
      var master = audioCtx.createGain(); master.gain.value = 0.9 * C.SOUND.volume;
      var lp = audioCtx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500;
      master.connect(lp); lp.connect(audioCtx.destination);
      // soft "wah-wah-waaah": three descending notes, last one slides down
      [[392, 0, .22], [330, .2, .22], [262, .4, .7]].forEach(function (n, i) {
        var o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(n[0], t0 + n[1]);
        if (i === 2) o.frequency.exponentialRampToValueAtTime(205, t0 + n[1] + n[2]);
        g.gain.setValueAtTime(0.0001, t0 + n[1]);
        g.gain.exponentialRampToValueAtTime(0.22, t0 + n[1] + 0.04);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + n[1] + n[2]);
        o.connect(g); g.connect(master);
        o.start(t0 + n[1]); o.stop(t0 + n[1] + n[2] + 0.05);
      });
    } catch (e) { /* audio is optional */ }
  }

  // ---- component -----------------------------------------------------------
  function LosePopup(stage, options) {
    this.stage = stage;
    this.opts = Object.assign({
      isSoundOn: function () { return true; },
      onRetry: function () {},
      onClose: function () {},
      debugHitAreas: false
    }, options || {});
    this.levelId = null;
    this.visible = false;
    this._interactive = false;
    this._mode = null;           // 'sliced' | 'single'
    this._anims = [];
    this.ready = this._load();
  }

  LosePopup.prototype._load = function () {
    var self = this, A = C.ASSETS, p = A.path;
    var files = [A.panel].concat(Object.keys(A.pieces).map(function (k) { return A.pieces[k]; }));
    return Promise.all(files.map(function (f) { return loadImage(p + f); }))
      .then(function (imgs) { self._mode = 'sliced'; self._imgs = imgs; })
      .catch(function () {
        // Slices missing: fall back to the single popup image (hit areas still work).
        return loadImage(p + A.single).then(function () { self._mode = 'single'; });
      })
      .then(function () { self._build(); });
  };

  LosePopup.prototype._build = function () {
    var self = this, A = C.ASSETS, P = C.PIECES, H = C.HIT_AREAS;
    var root = this.root = el('div', 'lp-root');
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', window.ScoopsI18n ? ScoopsI18n.T('You lose') : 'You lose');
    this.dim = el('div', 'lp-dim', root);
    var pop = this.popup = el('div', 'lp-popup', root);

    var panel = el('img', 'lp-panel', pop);
    panel.alt = ''; panel.draggable = false;
    panel.style.cssText = 'left:0;top:0;width:100%;height:100%';
    panel.src = A.path + (this._mode === 'sliced' ? A.panel : A.single);

    // Live "level N" label
    var title = this.title = el('div', 'lp-title', pop);
    placeBox(title, C.TITLE_BOX);
    if (this._mode === 'single') {
      this.titlePatch = el('div', 'lp-title-patch', pop);
      placeBox(this.titlePatch, C.TITLE_BOX);
      this.titlePatch.style.background = C.FALLBACK_CREAM;
      pop.insertBefore(this.titlePatch, title);
    }
    this.titleText = el('span', '', title);
    var S = C.TITLE_STYLE;
    this.titleText.style.cssText = 'color:' + S.fill + ';font-family:' + S.fontFamily + ';font-weight:' + S.weight;
    this._S = S;

    this.stars = [];
    this.dropEl = null;
    this.retryParts = null;
    this.closeParts = null;

    if (this._mode === 'sliced') {
      ['star_sad_left', 'star_sad_center', 'star_sad_right'].forEach(function (name) {
        var box = el('div', 'lp-star', pop); place(box, P[name]);
        var inn = el('div', 'lp-fill lp-star-in', box);
        var sway = el('div', 'lp-fill lp-star-sway', inn);
        var img = el('img', '', sway); img.alt = ''; img.src = A.path + A.pieces[name];
        if (name === 'star_sad_center') {
          var d = P.sweat_drop, s = P[name];
          var drop = el('div', 'lp-drop', sway);
          place(drop, { x: (d.x - s.x) / s.w * 100, y: (d.y - s.y) / s.h * 100,
                        w: d.w / s.w * 100, h: d.h / s.h * 100 });
          var di = el('img', '', drop); di.alt = ''; di.src = A.path + A.pieces.sweat_drop;
          self.dropEl = drop;
        }
        self.stars.push({ inn: inn, sway: sway });
      });
      this.retryParts = this._button('btn_retry');
      this.closeParts = this._button('btn_close');
    }

    // Invisible hit areas (percent of the popup). Everything else is not tappable.
    this._hit('retry', H.retry, 'Retry', function () { self._press('retry'); });
    this._hit('close', H.close, 'Close', function () { self._press('close'); });

    this.root.classList.toggle('lp-debug', !!this.opts.debugHitAreas);
    this.stage.appendChild(root);
    this._ro = new ResizeObserver(function () { self.layout(); });
    this._ro.observe(this.stage);
    // the label font may arrive late
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { self.layout(); });
  };

  LosePopup.prototype._button = function (name) {
    var A = C.ASSETS;
    var box = el('div', 'lp-btn', this.popup); place(box, C.PIECES[name]);
    var press = el('div', 'lp-fill lp-btn-press', box);
    var pulse = el('div', 'lp-fill lp-btn-pulse', press);
    var img = el('img', '', pulse); img.alt = ''; img.src = A.path + A.pieces[name];
    return { press: press, pulse: pulse };
  };

  LosePopup.prototype._hit = function (key, area, label, onActivate) {
    var self = this;
    var b = el('button', 'lp-hit', this.popup);
    b.type = 'button'; b.setAttribute('aria-label', label); b.dataset.hit = key;
    placeBox(b, area);
    var parts = function () { return key === 'retry' ? self.retryParts : self.closeParts; };
    b.addEventListener('pointerdown', function () {
      if (!self._interactive) return;
      var p = parts(); if (!p) return;
      p.press.style.transition = 'transform 80ms ease-out';
      p.press.style.transform = 'scale(' + T.press + ')';
    });
    var release = function (bounce) {
      var p = parts(); if (!p) return;
      p.press.style.transition = ''; p.press.style.transform = '';
      if (bounce && !reduced()) {
        p.press.animate([{ transform: 'scale(' + T.press + ')' }, { transform: 'scale(1.07)', offset: .55 },
                         { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' });
      }
    };
    b.addEventListener('pointerup', function () { release(true); });
    b.addEventListener('pointerleave', function () { release(false); });
    b.addEventListener('pointercancel', function () { release(false); });
    b.addEventListener('click', function () { if (self._interactive) onActivate(); });
  };

  LosePopup.prototype._press = function (key) {
    var self = this, id = this.levelId;
    this._interactive = false;
    this.hide().then(function () {
      if (key === 'retry') self.opts.onRetry(id); else self.opts.onClose(id);
    });
  };

  LosePopup.prototype.layout = function () {
    if (!this.root) return;
    var r = this.stage.getBoundingClientRect(), L = C.LAYOUT;
    var W = r.width, H = r.height;
    var margin = Math.max(L.minMarginPx, Math.min(W, H) * 0.02);
    var h = Math.min(H * L.heightRatio, H * L.maxHeightRatio, (H - 2 * margin));
    var w = h * C.ASPECT;
    var maxW = Math.min(W * L.maxWidthRatio, W - 2 * margin);
    if (w > maxW) { w = maxW; h = w / C.ASPECT; }
    var s = this.popup.style;
    s.width = w + 'px'; s.height = h + 'px';
    s.left = (W - w) / 2 + 'px'; s.top = (H - h) / 2 + 'px';
    this._fitTitle(w, h);
  };

  LosePopup.prototype._fitTitle = function (w, h) {
    var b = C.TITLE_BOX, boxW = (b.x1 - b.x0) / 100 * w, boxH = (b.y1 - b.y0) / 100 * h;
    var span = this.titleText, size = boxH * 0.92;
    span.style.fontSize = size + 'px';
    if (span.scrollWidth > boxW) size *= boxW / span.scrollWidth;
    span.style.fontSize = size + 'px';
    span.style.webkitTextStroke = Math.max(1.5, size * 0.07) + 'px ' + this._S.stroke;
    span.style.textShadow = '0 ' + size * 0.045 + 'px 0 ' + this._S.stroke;
  };

  LosePopup.prototype.setDebugHitAreas = function (on) {
    this.opts.debugHitAreas = !!on;
    if (this.root) this.root.classList.toggle('lp-debug', !!on);
  };

  LosePopup.prototype._anim = function (node, frames, opts) {
    var a = node.animate(frames, opts); this._anims.push(a); return a;
  };

  LosePopup.prototype.show = function (levelId) {
    var self = this;
    return this.ready.then(function () {
      if (self.visible) self._teardown();
      self.levelId = levelId;
      self.visible = true; self._interactive = false;

      self.titleText.textContent = 'Game Over';
      if (self._mode === 'single') {
        var hide = false; // the baked "level N" title is always covered by the live "Game Over" label
        self.title.style.display = hide ? 'none' : 'flex';
        self.titlePatch.style.display = hide ? 'none' : 'block';
      }
      self.root.classList.add('is-open');
      self.layout();

      var rm = reduced();
      // overlay + popup drop in together
      self._anim(self.dim, [{ opacity: 0 }, { opacity: T.dim }], { duration: 400, fill: 'forwards', easing: 'ease-out' });
      var land = self._anim(self.popup, rm
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [{ opacity: 0, transform: 'translateY(' + T.dropFrom * 100 + '%) scale(.8)' },
           { opacity: 1, transform: 'translateY(1.5%) scale(1.05)', offset: .62 },
           { opacity: 1, transform: 'translateY(0) scale(1)' }],
        { duration: T.dropIn, fill: 'forwards', easing: 'cubic-bezier(.25,.8,.35,1)' });

      if (self.opts.isSoundOn()) playLoseSound();

      land.finished.then(function () {
        if (!self.visible) return;
        self._interactive = true;
        if (!rm) self._idle();
      }).catch(function () {});
    });
  };

  LosePopup.prototype._idle = function () {
    var self = this;
    // ribbon wobble (single pivot near the banner, once)
    this._anim(this.popup, [
      { transform: 'rotate(0deg)' }, { transform: 'rotate(-1.4deg)', offset: .25 },
      { transform: 'rotate(1.1deg)', offset: .5 }, { transform: 'rotate(-.5deg)', offset: .75 },
      { transform: 'rotate(0deg)' }], { duration: T.wiggle, easing: 'ease-in-out' });

    if (this._mode !== 'sliced') return;
    // stars sink in one after another, then sway
    this.stars.forEach(function (s, i) {
      var d = 120 + i * T.starDelay;
      self._anim(s.inn, [
        { opacity: 0, transform: 'scale(1.7)' },
        { opacity: 1, transform: 'scale(.9)', offset: .65 },
        { opacity: 1, transform: 'scale(1)' }],
        { duration: T.starIn, delay: d, fill: 'both', easing: 'cubic-bezier(.3,.9,.4,1)' });
      var a = T.swayDeg;
      self._anim(s.sway, [
        { transform: 'rotate(0deg)' }, { transform: 'rotate(' + a + 'deg)' }, { transform: 'rotate(0deg)' },
        { transform: 'rotate(' + -a + 'deg)' }, { transform: 'rotate(0deg)' }],
        { duration: T.swayMs[i % T.swayMs.length], delay: d + T.starIn, iterations: Infinity, easing: 'ease-in-out' });
    });
    // sweat drop slides down slowly and repeats
    if (this.dropEl) {
      this._anim(this.dropEl, [
        { opacity: 0, transform: 'translateY(0)' },
        { opacity: 1, transform: 'translateY(30%)', offset: .15 },
        { opacity: 1, transform: 'translateY(170%)', offset: .8 },
        { opacity: 0, transform: 'translateY(230%)' }],
        { duration: T.dropSlideMs, delay: 120 + 3 * T.starDelay + T.starIn, iterations: Infinity, easing: 'ease-in' });
    }
    // gentle pulse on RETRY
    if (this.retryParts) {
      this._anim(this.retryParts.pulse, [
        { transform: 'scale(1)' }, { transform: 'scale(' + T.pulseScale + ')' }, { transform: 'scale(1)' }],
        { duration: T.pulseMs, delay: 700, iterations: Infinity, easing: 'ease-in-out' });
    }
  };

  LosePopup.prototype._teardown = function () {
    this._anims.forEach(function (a) { try { a.cancel(); } catch (e) {} });
    this._anims = [];
    this.root.classList.remove('is-open');
    this.visible = false; this._interactive = false;
  };

  /** Quick scale-down + fade-out, then removes the popup. Resolves when finished. */
  LosePopup.prototype.hide = function () {
    var self = this;
    if (!this.visible) return Promise.resolve();
    this._interactive = false;
    // stop the infinite loops, keep the popup visible for the exit animation
    this._anims.forEach(function (a) { if (a.effect.getTiming().iterations === Infinity) a.cancel(); });
    var ms = reduced() ? 1 : T.closeMs;
    var a1 = this.popup.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.82)' }],
      { duration: ms, easing: 'ease-in', fill: 'forwards' });
    this.dim.animate([{ opacity: T.dim }, { opacity: 0 }], { duration: ms, easing: 'ease-in', fill: 'forwards' });
    this._anims.push(a1);
    return a1.finished.catch(function () {}).then(function () { self._teardown(); });
  };

  LosePopup.prototype.destroy = function () {
    if (this._ro) this._ro.disconnect();
    if (this.root && this.root.parentNode) this.root.parentNode.removeChild(this.root);
  };

  global.LosePopup = LosePopup;
})(window);
