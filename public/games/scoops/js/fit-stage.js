/* Stretch the fixed-size #stage so it fills the whole window (width and height scaled independently). */
(function () {
  'use strict';
  var W = 1600, H = 900;
  function fit() {
    var stage = document.getElementById('stage');
    if (!stage) return;
    // +1px overscan so sub-pixel rounding never leaves a hairline at the window edges
    stage.style.transform = 'scale(' + ((window.innerWidth + 1) / W) + ',' + ((window.innerHeight + 1) / H) + ')';
  }
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', function () { setTimeout(fit, 150); });
  document.addEventListener('fullscreenchange', fit);
  fit();
})();
