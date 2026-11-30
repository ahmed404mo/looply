// =====================================================
//  النهاية: بعد Done
//  1) Winner! أو You lose  (حسب الكيكة اللي اتعملت فعلاً)
//  2) شات بين البنت وأمها (نجاح أو فشل)
//  3) آخر زرار بيعمل event اسمه "cupcake:finished" (أو بيعيد اللعبة)
// =====================================================
(function () {
  'use strict';

  // ---------- الأصوات: حطي مسار ملف الصوت هنا (فاضي = مفيش صوت) ----------
  const SOUNDS = {
    win: '',   // فاضي = صوت فوز مبني جوه الكود | أو مثال: 'sounds/win.mp3'
    lose: '',  // فاضي = صوت خسارة مبني جوه الكود | أو مثال: 'sounds/lose.mp3'
  };
  function playSound(win) {
    if (window.CAudio && window.CAudio.muted()) return;
    const src = win ? SOUNDS.win : SOUNDS.lose;
    if (src) { try { new Audio(encodeURI(src)).play().catch(() => {}); } catch (e) {} return; }
    if (window.CAudio) win ? window.CAudio.win() : window.CAudio.lose();   // صوت مبني جوه الكود
  }

  // ---------- صوت الرسايل ----------
  // فاضي = صوت مبني جوه الكود (ding للماما / pop للبنت) | أو حطي مسار ملف صوت
  const MSG_SOUNDS = {
    received: '',  // رسالة جاية من ماما   مثال: 'sounds/received.mp3'
    sent: '',      // رسالة البنت اللي بتبعتها مثال: 'sounds/sent.mp3'
  };
  function messageSound(from) {
    if (window.CAudio && window.CAudio.muted()) return;
    const file = MSG_SOUNDS[from === 'mom' ? 'received' : 'sent'];
    if (file) { try { new Audio(encodeURI(file)).play().catch(() => {}); } catch (e) {} return; }
    if (window.CAudio) window.CAudio.msg(from);
  }

  // ---------- كلام الشات (عدّليه براحتك) ----------
  // from: 'me' = البنت | 'mom' = الماما   |   photo: true = تبعت صورة الكيكة اللي عملتها
  const I18N = window.BakerI18n || { T: (x) => x, S: (k) => k, withLang: (u) => u };
  const MOM_NAME = I18N.T('Mama');
  const SAVE_KEY = 'cupcake.levelselect.v1';          // نفس مفتاح شاشة الليفل
  const LEVEL_SELECT_PAGE = 'level_select/index.html';
  const RETRY_PAGE = 'batter/index.html';
  const SCRIPTS = {
    win: [
      { voice: 'win_1', from: 'me',  text: 'Mama, I did it! I made the cupcake! 🧁', photo: true },
      { voice: 'win_2', from: 'mom', text: 'Oh my goodness, it looks exactly like the one I wanted! 😍' },
      { voice: 'win_3', from: 'mom', text: "Congratulations, sweetie! I'm so proud of you! 🎉💜" },
      { voice: 'win_4', from: 'me',  text: 'Thank you, Mama! 🥰' },
    ],
    lose: [
      { voice: 'lose_1', from: 'me',  text: "Mama... I couldn't make the cupcake the way you wanted 😢" },
      { voice: 'lose_2', from: 'mom', text: "Don't worry, sweetie! It's okay 💜" },
      { voice: 'lose_3', from: 'mom', text: "When I get home, I'll help you and we'll make it together!" },
      { voice: 'lose_4', from: 'me',  text: 'Okay, Mama! Thank you! 🥹' },
    ],
  };

  // ---------- عناصر الصفحة ----------
  const $ = (id) => document.getElementById(id);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const box = $('ending'), banner = $('endBanner'), chat = $('endChat');
  const body = $('ecBody'), nextBtn = $('endNext');
  const clock = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const scroll = () => { body.scrollTop = body.scrollHeight; };

  let lines = [], i = 0, busy = false, win = false;

  // صورة الكيكة متقصوصة على الكيك نفسه (box = مكانه جوه الصورة)
  function photo(cake) {
    const [l, t, r, b] = cake.box, bw = r - l, bh = b - t;
    const wrap = document.createElement('div');
    wrap.className = 'ec-photo';
    wrap.style.aspectRatio = `${bw} / ${bh}`;
    const im = new Image();
    im.alt = 'cupcake';
    im.src = cake.src;
    im.draggable = false;
    im.style.width = `${(cake.w / bw) * 100}%`;
    im.style.left = `${(-l / bw) * 100}%`;
    im.style.top = `${(-t / bh) * 100}%`;
    im.onload = scroll;
    wrap.appendChild(im);
    return wrap;
  }

  function bubble(m, cake) {
    const d = document.createElement('div');
    d.className = 'ec-msg ' + m.from;
    if (m.photo && cake) d.appendChild(photo(cake));
    const p = document.createElement('span');
    p.textContent = I18N.T(m.text);
    d.appendChild(p);
    const t = document.createElement('span');
    t.className = 't';
    t.textContent = clock();
    d.appendChild(t);
    return d;
  }

  let theCake = null;
  async function showNext() {
    if (busy) return;
    if (i >= lines.length) { finish(); return; }
    busy = true; nextBtn.disabled = true;
    const m = lines[i++];
    if (m.from === 'mom') {
      const ty = document.createElement('div');
      ty.className = 'ec-typing';
      ty.innerHTML = '<i></i><i></i><i></i>';
      body.appendChild(ty); scroll();
      await sleep(750 + Math.min(m.text.length * 8, 700));
      ty.remove();
    } else {
      await sleep(350);
    }
    body.appendChild(bubble(m, theCake)); scroll();
    messageSound(m.from);                 // ← صوت الرسالة
    if (window.CVoice && m.voice) window.CVoice.play('audio/voice/' + m.voice + '.mp3');   // ← صوت ماما / البنت
    await sleep(250);
    nextBtn.textContent = i >= lines.length ? (win ? I18N.T('Next ▶') : I18N.T('Try Again ↻')) : I18N.T('Next ▶');
    nextBtn.disabled = false; busy = false;
  }

  function finish() {
    if (window.CVoice) window.CVoice.stop();
    const detail = { win };
    window.dispatchEvent(new CustomEvent('cupcake:finished', { detail }));
    if (typeof window.onGameFinished === 'function') { window.onGameFinished(detail); return; }
    if (win) {
      // فتح الليفل التاني في شاشة الليفل، وبعدين الرجوع ليها
      try {
        const s = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
        s.unlocked = Math.max(Number.isInteger(s.unlocked) ? s.unlocked : 1, 2);
        localStorage.setItem(SAVE_KEY, JSON.stringify(s));
      } catch (e) {}
      location.href = I18N.withLang(LEVEL_SELECT_PAGE + '?unlocked=2');
    } else {
      location.href = I18N.withLang(RETRY_PAGE);               // الخسارة: يعيد الليفل من التحضير
    }
  }

  // ---------- بيتنادي من game.js لما تدوسي Done ----------
  window.showEnding = async function ({ win: w, cake }) {
    win = !!w; theCake = cake; lines = SCRIPTS[win ? 'win' : 'lose']; i = 0;
    $('ecName').textContent = MOM_NAME;

    banner.textContent = win ? I18N.T('Winner!') : I18N.T('You lose');
    banner.className = 'ending__banner ' + (win ? 'win' : 'lose');
    box.hidden = false;
    void box.offsetWidth;
    box.classList.add('show');

    setTimeout(() => playSound(win), 500); // ← هنا بيشتغل صوت النجاح/الفشل
    if (win && typeof burstSparkles === 'function') {
      burstSparkles(true); setTimeout(() => burstSparkles(true), 300); setTimeout(() => burstSparkles(true), 650);
    }

    await sleep(2000);
    banner.classList.add('compact');      // الكلمة تطلع فوق
    await sleep(500);
    chat.classList.add('show');
    nextBtn.classList.add('show');
    showNext();                           // أول رسالة تظهر لوحدها
  };

  nextBtn.addEventListener('click', showNext);
  addEventListener('keydown', (e) => {
    if (!box.hidden && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      if (!nextBtn.disabled && nextBtn.classList.contains('show')) showNext();
    }
  });
})();
