/* Debug panel: open with  level-select.html?debug  or press the D key.
   1★ / 2★ / 3★ show the reference-screen states without touching saved progress. */
(function (S) {
  'use strict';
  let panel = null;

  function btn(label, fn) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = label; b.addEventListener('click', fn); return b;
  }

  function build() {
    panel = document.createElement('div');
    panel.className = 'debug-panel';
    panel.innerHTML = '<strong>Debug</strong>';
    [1, 2, 3].forEach(n => panel.appendChild(btn(n + '★', () => {
      S.LevelSelect.forgetStars(); S.Progress.preview(n);
    })));
    // Preview the "YOU WIN" popup for the current level (does not touch saved progress)
    [1, 2, 3].forEach(n => panel.appendChild(btn('Win ' + n + '★', () => {
      if (S.WinPopup) S.WinPopup.show(S.Progress.current(), n, null, null, { save: false });
    })));
    panel.appendChild(btn('Finish next (3★)', () => {
      const id = S.Progress.frontier(); if (id != null) S.Progress.complete(id, 3);
    }));
    panel.appendChild(btn('Reset save', () => { S.LevelSelect.forgetStars(); S.Progress.reset(); }));
    panel.appendChild(btn('Load saved', () => { S.LevelSelect.forgetStars(); S.Progress.restore(); }));
    document.body.appendChild(panel);
  }

  function toggle() { if (!panel) build(); else panel.hidden = !panel.hidden; }

  if (/[?&]debug(=|&|$)/.test(location.search)) build();
  window.addEventListener('keydown', e => { if (e.key === 'd' || e.key === 'D') toggle(); });
})(window.Scoops);
