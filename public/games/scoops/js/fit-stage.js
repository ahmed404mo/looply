/* Full-screen stretch for every screen.
   The fixed-size stage (title/levels 1600x900, gameplay 1600x1195) is scaled with separate X and Y factors so it
   fills the whole window - no bars, no gaps, any aspect ratio.
   Backgrounds and scenery stretch with it. To stop characters, buttons, icons and text looking squashed, the CSS
   "undistort" rules multiply each sprite by --ux / --uy (set here), which cancel the stretch around the sprite's own
   anchor point. Positions follow the stretched layout; the sprites themselves keep their true proportions. */
(function () {
  'use strict';
  var root = document.documentElement;

  function fit() {
    var stage = document.getElementById('stage') || document.getElementById('game-stage');
    if (!stage) return;
    var W = parseFloat(stage.getAttribute('data-w')) || 1600;
    var H = parseFloat(stage.getAttribute('data-h')) || 900;
    var vv = window.visualViewport;
    var vw = Math.round(vv ? vv.width : window.innerWidth);
    var vh = Math.round(vv ? vv.height : window.innerHeight);
    // +1px overscan so sub-pixel rounding never leaves a hairline at the window edges
    var sx = (vw + 1) / W, sy = (vh + 1) / H;
    var s = Math.min(sx, sy);                      // uniform scale used for sprites (never larger than their slot)
    stage.style.transform = 'scale(' + sx + ',' + sy + ')';
    root.style.setProperty('--ux', (s / sx).toFixed(5));
    root.style.setProperty('--uy', (s / sy).toFixed(5));
    root.style.setProperty('--s', s.toFixed(5));
  }

  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', function () { setTimeout(fit, 150); setTimeout(fit, 500); });
  document.addEventListener('fullscreenchange', function () { fit(); setTimeout(fit, 200); });
  document.addEventListener('webkitfullscreenchange', function () { fit(); setTimeout(fit, 200); });
  if (window.visualViewport) window.visualViewport.addEventListener('resize', fit);
  window.ScoopsFit = { fit: fit };
  fit();
})();
