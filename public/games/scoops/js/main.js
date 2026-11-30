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
      window.location.href = 'level-select.html';
    }, 300);
  }

  function onExit() {
    sfx.exit();
    window.dispatchEvent(new CustomEvent('game:exit'));
    window.close();
    // Fallback overlay if the browser prevents window.close()
    if (!document.getElementById('exit-overlay')) {
      const overlay = document.createElement('div');
      overlay.id = 'exit-overlay';
      overlay.style.cssText =
        'position:fixed;inset:0;z-index:2000;display:grid;place-items:center;' +
        'background:rgba(24,10,48,.72);font:700 22px "Fredoka",system-ui,sans-serif;color:#fff;text-align:center;';
      overlay.innerHTML =
        '<div style="background:#fff6e8;color:#5a2a86;padding:32px 40px;border-radius:28px;border:5px solid #ff8fcb;box-shadow:0 16px 40px rgba(0,0,0,.35);">' +
        '<div style="font-size:32px;margin-bottom:10px;">🍦 Thanks for Playing!</div>' +
        '<p style="font-size:18px;margin-bottom:22px;opacity:.85;">You can close this tab anytime.</p>' +
        '<button type="button" id="btn-stay" style="font:inherit;padding:10px 28px;border-radius:999px;border:0;background:#7ad628;color:#fff;cursor:pointer;box-shadow:0 4px 0 #4f9415;">Back to Title</button>' +
        '</div>';
      document.body.appendChild(overlay);
      overlay.querySelector('#btn-stay').addEventListener('click', () => overlay.remove());
    }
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
