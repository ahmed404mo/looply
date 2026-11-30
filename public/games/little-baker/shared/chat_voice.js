/* أصوات الشات: صوت ماما وصوت البنت (ملفات في audio/voice/)
   - CVoice.play('../audio/voice/intro_1.mp3', delayMs)
   - لو المتصفح منع التشغيل التلقائي، الصوت بيشتغل مع أول ضغطة
   - بتحترم زرار الصوت (mute) */
(function () {
  'use strict';
  let current = null, timer = 0, pending = null;
  function stop() {
    clearTimeout(timer); pending = null;
    if (current) { current.pause(); current = null; }
  }
  function play(src, delay = 350) {
    stop();
    if (!src || (window.CAudio && window.CAudio.muted())) return;
    const a = new Audio(src); current = a;
    timer = setTimeout(() => {
      const r = a.play();
      if (r && r.catch) r.catch((e) => { if (current === a && e.name === 'NotAllowedError') pending = a; });
    }, delay);
  }
  // capture: بيشتغل قبل زرار Next، ولو الضغطة جابت رسالة جديدة بيتلغي القديم
  addEventListener('pointerdown', (e) => {
    const a = pending; pending = null;
    if (a && a === current && !(e.target.closest && e.target.closest('button'))) a.play().catch(() => {});
  }, true);
  window.CVoice = { play, stop };
})();
