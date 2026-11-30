/* Small particle effects (pure DOM/CSS, no extra art). */
(function (S) {
  'use strict';
  const fx = () => document.getElementById('fx');

  S.Effects = {
    /** Burst of 4-point sparkles at a point (px, relative to the stage). */
    sparkle(x, y, count) {
      const layer = fx(); if (!layer) return;
      const n = count || 7;
      for (let i = 0; i < n; i++) {
        const s = document.createElement('i');
        s.className = 'spark';
        const a = (Math.PI * 2 * i) / n + Math.random() * 0.6;
        const d = 2.4 + Math.random() * 2.2;                     // cqw
        s.style.left = x + 'px'; s.style.top = y + 'px';
        s.style.setProperty('--dx', (Math.cos(a) * d).toFixed(2) + 'cqw');
        s.style.setProperty('--dy', (Math.sin(a) * d).toFixed(2) + 'cqw');
        s.style.setProperty('--s', (0.7 + Math.random() * 0.8).toFixed(2));
        s.addEventListener('animationend', () => s.remove());
        layer.appendChild(s);
      }
    }
  };
})(window.Scoops);
