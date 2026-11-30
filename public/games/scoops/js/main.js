/* Scoops & Smiles — Title Screen */
(function () {
  'use strict';

  const stage = document.getElementById('stage');

  // ---- Title-screen sound effects (synthesised, respects the shared mute setting) ----
  let actx = null;
  function isMuted() {
    try { return localStorage.getItem('scoops.muted') === '1'; } catch (e) { return false; }
  }
  function tone(freq, start, dur, type, gain) {
    if (isMuted()) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    actx = actx || new AC();
    if (actx.state === 'suspended') actx.resume();
    const t0 = actx.currentTime + start;
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(actx.destination);
    o.start(t0); o.stop(t0 + dur + 0.02);
  }
  const sfx = {
    hover: () => tone(880, 0, 0.05, 'sine', 0.04),
    play:  () => { tone(523, 0, 0.1, 'triangle', 0.14); tone(659, 0.08, 0.1, 'triangle', 0.14); tone(784, 0.16, 0.2, 'triangle', 0.14); },
    exit:  () => { tone(523, 0, 0.1, 'triangle', 0.12); tone(392, 0.09, 0.2, 'triangle', 0.12); }
  };
  document.querySelectorAll('.btn').forEach(b => b.addEventListener('pointerenter', sfx.hover));

  function onPlay() {
    sfx.play();
    window.dispatchEvent(new CustomEvent('game:play'));
    stage.style.transition = 'opacity 0.3s ease-in';
    stage.style.opacity = '0';
    setTimeout(() => {
      window.location.href = window.ScoopsI18n ? ScoopsI18n.withLang('level-select.html') : 'level-select.html';
    }, 300);
  }

  function onExit() {
    sfx.exit();
    window.dispatchEvent(new CustomEvent('game:exit'));
    // The journey hands us the screen to return to; without it, step back.
    try {
      var back = new URLSearchParams(location.search).get('returnTo');
      if (back && back.charAt(0) === '/') {
        window.location.href = back;
        return;
      }
    } catch (e) { /* fall through */ }
    // Always return to the app screen that opened the game, never leave the site.
    try {
      if (document.referrer && new URL(document.referrer).origin === location.origin && window.history.length > 1) {
        window.history.back();
        return;
      }
    } catch (e) { /* fall through */ }
    window.location.href = '/';
  }

  document.getElementById('btn-play').addEventListener('click', onPlay);
  document.getElementById('btn-exit').addEventListener('click', onExit);

  // Soft fade-in once every image has loaded
  const images = Array.from(document.images);
  const loaded = images.map(img =>
    img.complete
      ? Promise.resolve()
      : new Promise(res => { img.onload = img.onerror = res; })
  );

  Promise.all(loaded).then(() => {
    requestAnimationFrame(() => stage.classList.add('ready'));
  });
})();
