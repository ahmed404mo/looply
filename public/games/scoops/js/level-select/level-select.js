/* Level Select screen: builds the level nodes from Scoops.LEVELS and keeps them
   in sync with Scoops.Progress. */
(function (S) {
  'use strict';
  const { CONFIG, LEVELS, Progress, Audio, Effects } = S;
  const A = CONFIG.ASSETS;
  const $ = id => document.getElementById(id);
  const stage = $('stage');
  const nodes = {};      // id -> { root, btn, icon, stars, starImgs[] }
  const shown = {};      // id -> [bool x MAX_STARS]  (stars already revealed on screen)
  const prevStatus = {}; // id -> last rendered status

  /* ---------- Hooks you can connect later (override or listen to the events) ---------- */

  /** Called when an unlocked level is tapped. Replace with your scene loader. */
  S.loadLevelScene = S.loadLevelScene || function (levelId) {
    window.dispatchEvent(new CustomEvent('level:start', { detail: { levelId } }));
    document.body.classList.add('leaving');
    setTimeout(() => {
      window.location.href = (window.ScoopsI18n ? ScoopsI18n.withLang('game.html?level=' + encodeURIComponent(levelId)) : 'game.html?level=' + encodeURIComponent(levelId));
    }, 220);
  };

  /** Back button: return to the Start screen. */
  S.goToStart = S.goToStart || function () {
    document.body.classList.add('leaving');
    setTimeout(() => { window.location.href = window.ScoopsI18n ? ScoopsI18n.withLang(CONFIG.START_SCREEN_URL) : CONFIG.START_SCREEN_URL; }, 220);
  };

  /* ---------- Build ---------- */
  function build() {
    const host = $('levels');
    LEVELS.forEach((l, i) => {
      const root = document.createElement('div');
      root.className = 'level';
      root.style.left = l.x + '%';
      root.style.top = l.y + '%';
      root.style.setProperty('--h', l.height + 'cqw');
      root.style.setProperty('--d', (i * 0.45) + 's');
      root.innerHTML =
        '<div class="level-glow"></div>' +
        '<i class="twinkle t1"></i><i class="twinkle t2"></i><i class="twinkle t3"></i>' +
        '<button class="level-btn" type="button"><img class="level-icon" alt="" draggable="false"></button>' +
        '<div class="level-stars"></div>' +
        '<div class="level-label"><span>' + (window.ScoopsI18n ? ScoopsI18n.T(l.label) : l.label) + '</span></div>';

      const starsEl = root.querySelector('.level-stars');
      const starImgs = [];
      for (let s = 0; s < CONFIG.MAX_STARS; s++) {
        const img = document.createElement('img');
        img.className = 'star slot-' + s;
        img.alt = ''; img.draggable = false;
        starsEl.appendChild(img); starImgs.push(img);
      }

      const btn = root.querySelector('.level-btn');
      btn.addEventListener('click', () => onLevelTap(l.id));
      btn.addEventListener('animationend', e => { if (e.animationName === 'shake') btn.classList.remove('shake'); });

      host.appendChild(root);
      nodes[l.id] = { root, btn, icon: root.querySelector('.level-icon'), stars: starsEl, starImgs };
      shown[l.id] = new Array(CONFIG.MAX_STARS).fill(false);
    });
  }

  /* ---------- Interaction ---------- */
  function onLevelTap(id) {
    const st = Progress.get(id), n = nodes[id];
    if (st.status === 'locked') {
      n.btn.classList.remove('shake'); void n.btn.offsetWidth; n.btn.classList.add('shake');
      Audio.play('locked');
      return;
    }
    Audio.play('start');
    Progress.setCurrent(id);
    S.loadLevelScene(id);
  }

  /* ---------- Render ---------- */
  function center(el) {
    const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect();
    // convert screen px back to stage px (the stage is stretched to the window)
    const kx = s.width / stage.offsetWidth, ky = s.height / stage.offsetHeight;
    return { x: (r.left - s.left + r.width / 2) / kx, y: (r.top - s.top + r.height / 2) / ky };
  }

  function popStar(img, order) {
    const delay = order * 180;
    img.classList.remove('pop'); void img.offsetWidth;
    img.style.animationDelay = delay + 'ms';
    img.classList.add('pop');
    setTimeout(() => {
      const c = center(img); Effects.sparkle(c.x, c.y, 7); Audio.play('star', order);
    }, delay + 140);
  }

  function render(animate) {
    const current = Progress.current();
    LEVELS.forEach(l => {
      const st = Progress.get(l.id), n = nodes[l.id];
      const locked = st.status === 'locked', played = st.status === 'completed';

      n.root.classList.toggle('is-locked', locked);
      n.root.classList.toggle('is-current', !locked && current === l.id);
      n.icon.src = locked ? A.iconLocked : A.iconUnlocked;
      n.btn.setAttribute('aria-disabled', String(locked));
      n.btn.setAttribute('aria-label', window.ScoopsI18n && ScoopsI18n.isAr
        ? ScoopsI18n.T(l.label) + (locked ? ScoopsI18n.T(' (locked)') : played ? '، ' + st.stars + ScoopsI18n.T(' of ') + CONFIG.MAX_STARS + ScoopsI18n.T(' stars') : '')
        : l.label + (locked ? ' (locked)' : played ? ', ' + st.stars + ' of ' + CONFIG.MAX_STARS + ' stars' : ''));

      // Level just unlocked -> little pop + sparkle
      if (animate && prevStatus[l.id] === 'locked' && !locked) {
        n.icon.classList.remove('unlock-pop'); void n.icon.offsetWidth; n.icon.classList.add('unlock-pop');
        setTimeout(() => { const c = center(n.icon); Effects.sparkle(c.x, c.y, 9); Audio.play('star', 2); }, 250);
      }
      prevStatus[l.id] = st.status;

      // Stars only for levels that have been played
      n.stars.classList.toggle('is-visible', played);
      let order = 0;
      n.starImgs.forEach((img, i) => {
        const filled = played && i < st.stars;
        img.src = filled ? A.starFilled : A.starEmpty;
        img.classList.toggle('is-empty', !filled);
        img.classList.toggle('is-hidden', !filled && !CONFIG.SHOW_EMPTY_STARS);
        if (filled && !shown[l.id][i] && animate) popStar(img, order++);
        shown[l.id][i] = filled;
      });
    });
  }

  /* ---------- HUD buttons ---------- */
  function syncSound() {
    const m = Audio.isMuted();
    $('sound-img').src = m ? A.soundOff : A.soundOn;
    $('btn-sound').setAttribute('aria-pressed', String(m));
    $('btn-sound').setAttribute('aria-label', window.ScoopsI18n ? ScoopsI18n.T(m ? 'Sound off' : 'Sound on') : (m ? 'Sound off' : 'Sound on'));
  }
  $('btn-sound').addEventListener('click', () => { Audio.toggle(); syncSound(); Audio.play('click'); });
  // Back goes straight to the app's 3-game journey screen (it used to step
  // back to the start screen). Opened on its own, it still steps to the start.
  $('btn-back').addEventListener('click', () => {
    Audio.play('click');
    if (window.LooplyBack && sessionStorage.getItem('looply:returnTo')) window.LooplyBack();
    else S.goToStart();
  });

  /* ---------- Boot ---------- */
  build();
  syncSound();
  render(false);                              // initial state: no pop animations
  Progress.onChange(() => render(true));      // later changes: animate what's new

  // Apply completion result passed via URL (ensures star animation & file:// fallback)
  (function applyUrlResult() {
    try {
      const q = new URLSearchParams(window.location.search);
      const comp = parseInt(q.get('completed') || '', 10);
      const st = parseInt(q.get('stars') || '', 10);
      if (comp >= 1 && st >= 1) {
        setTimeout(() => Progress.complete(comp, st), 260);
        try {
          q.delete('completed');
          q.delete('stars');
          const clean = window.location.pathname + (q.toString() ? '?' + q.toString() : '');
          window.history.replaceState(null, '', clean);
        } catch (e) {}
      }
    } catch (e) {}
  })();

  S.LevelSelect = {
    render,
    /** Forget which stars are on screen so the next change re-plays the pop animation (debug). */
    forgetStars() { LEVELS.forEach(l => shown[l.id].fill(false)); }
  };

  // Soft fade-in once every image has loaded
  const waits = Array.from(document.images).map(img =>
    img.complete ? Promise.resolve() : new Promise(r => { img.onload = img.onerror = r; }));
  Promise.all(waits).then(() => requestAnimationFrame(() => document.body.classList.add('ready')));
})(window.Scoops);
