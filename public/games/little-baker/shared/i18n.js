/* =========================================================
   Little Baker — language support.
   The island room launches the game with ?lang=ar for Arabic
   explorers; the choice is kept in sessionStorage so stage
   changes (start -> levels -> batter -> microwave -> frosting)
   keep the language, and withLang() carries it through
   in-game navigation. English stays the default and the
   canonical string: T() translates at display time only.
   The recorded voice lines stay English (audio is unchanged);
   only on-screen text is translated.
   ========================================================= */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search);
  var lang = q.get('lang');
  if (lang !== 'ar' && lang !== 'en') {
    try { lang = sessionStorage.getItem('baker:lang'); } catch (e) { /* private mode */ }
  }
  if (lang !== 'ar') lang = 'en';
  try { sessionStorage.setItem('baker:lang', lang); } catch (e) { /* ignore */ }

  var AR = {
    'Mama': 'ماما', 'online': 'متصلة', 'cupcake': 'كب كيك',
    'Play': 'العب', 'Exit': 'خروج', 'Back': 'رجوع', 'Sound': 'الصوت',
    'Level select': 'اختيار المستوى', 'Done': 'خلصت',
    'Next ▶': 'التالي ◀', "Let's Cook! ▶": 'يلا نطبخ! ◀', 'Try Again ↻': 'حاول تاني ↻',
    'Coming soon!': 'جاي قريب!',
    /* intro chat (batter) */
    'Hi sweetie! 💜': 'أهلًا يا حبيبتي! 💜',
    'Hi Mama! 😊': 'أهلًا يا ماما! 😊',
    "Guess what I'm craving today?": 'تفتكري نفسي في إيه النهاردة؟',
    'What is it?': 'إيه هو؟',
    'Yummy cupcakes! 🧁': 'كب كيك لذيذ! 🧁',
    'Can you bake some for me? You can do it all by yourself in the kitchen!': 'تقدري تعمليلي شوية؟ أنتِ تقدري تعمليهم لوحدك في المطبخ!',
    'Of course, Mama! But what should they look like?': 'أكيد يا ماما! بس شكلهم يكون إيه؟',
    'Make it just like this one! Vanilla base, vanilla cream and a strawberry on top 🍓': 'اعمليها زي دي بالظبط! قاعدة فانيليا وكريمة فانيليا وفراولة على الوش 🍓',
    "Perfect! I'm on it! 👩‍🍳": 'تمام! أنا جاهزة! 👩‍🍳',
    /* batter stage */
    'Step 1: Add the Milk!': 'الخطوة 1: حطّي اللبن!',
    'Step 2: Add the Flour!': 'الخطوة 2: حطّي الدقيق!',
    'Step 3: Add the Eggs!': 'الخطوة 3: حطّي البيض!',
    'Step 4: Add the Sugar!': 'الخطوة 4: حطّي السكر!',
    'Step 5: Add the Butter!': 'الخطوة 5: حطّي الزبدة!',
    'Great Job! Milk Added!': 'برافو! اللبن اتحط!',
    'Perfect! Flour Added!': 'ممتاز! الدقيق اتحط!',
    'Wonderful! Eggs Added!': 'رائع! البيض اتحط!',
    'Awesome! Sugar Added!': 'جميل! السكر اتحط!',
    'Excellent! Butter Added!': 'مذهل! الزبدة اتحطّت!',
    'Chocolate Added!': 'الشوكولاتة اتحطّت!',
    "Let's Mix!": 'يلا نخلط!',
    'Tap the mixer to make the batter': 'اضغطي على الخلاط عشان تعملي العجينة',
    'All Ingredients Added! Your Mixer Is Ready!': 'كل المكونات اتحطّت! الخلاط جاهز!',
    'Your Turn!': 'دورك!',
    'Tap the mixer, or add the chocolate first': 'اضغطي على الخلاط، أو حطّي الشوكولاتة الأول',
    'Chocolate Cupcakes!': 'كب كيك شوكولاتة!',
    'Vanilla Cupcakes!': 'كب كيك فانيليا!',
    'Mixing Your Ingredients...': 'جاري خلط المكونات...',
    'Your Batter Is Ready!': 'العجينة جاهزة!',
    'Add all 5 ingredients first!': 'حطّي المكونات الخمسة الأول!',
    'The batter is already mixed!': 'العجينة اتخلطت خلاص!',
    'Already added!': 'اتحطّت خلاص!',
    "Let's Make Cupcakes!": 'يلا نعمل كب كيك!',
    'milk': 'اللبن', 'flour': 'الدقيق', 'eggs': 'البيض', 'sugar': 'السكر', 'butter': 'الزبدة',
    'Oops! Wrong Ingredient!': 'أوبس! مكوّن غلط!',
    'Mama asked for vanilla cupcakes, not chocolate.': 'ماما طلبت كب كيك فانيليا، مش شوكولاتة.',
    'Back to Levels ▶': 'رجوع للمستويات ◀',
    'Ingredients list': 'قائمة المكونات', 'Progress': 'التقدم',
    'Vanilla cupcake': 'كب كيك فانيليا', 'Turntable': 'الصينية الدوّارة', 'Cupcake on plate': 'كب كيك على طبق',
    'Chocolate cream': 'كريمة شوكولاتة', 'Vanilla cream': 'كريمة فانيليا', 'Strawberry cream': 'كريمة فراولة',
    'Lotus cream': 'كريمة لوتس', 'Raspberry': 'توت', 'Strawberry': 'فراولة', 'Oreo': 'أوريو', 'Blueberry': 'توت أزرق',
    'Missing asset: ': 'ملف ناقص: ',
    /* ending chat (frosting stage) */
    'Winner!': 'كسبتي!', 'You lose': 'خسرتي',
    'Mama, I did it! I made the cupcake! 🧁': 'ماما، عملتها! عملت الكب كيك! 🧁',
    'Oh my goodness, it looks exactly like the one I wanted! 😍': 'يا خبر، شكلها زي اللي كنت عايزاه بالظبط! 😍',
    "Congratulations, sweetie! I'm so proud of you! 🎉💜": 'مبروك يا حبيبتي! أنا فخورة بيكي جدًا! 🎉💜',
    'Thank you, Mama! 🥰': 'شكرًا يا ماما! 🥰',
    "Mama... I couldn't make the cupcake the way you wanted 😢": 'ماما... معرفتش أعمل الكب كيك زي ما كنتِ عايزة 😢',
    "Don't worry, sweetie! It's okay 💜": 'ماتقلقيش يا حبيبتي! مفيش مشكلة 💜',
    "When I get home, I'll help you and we'll make it together!": 'لما أرجع البيت هساعدك ونعملها سوا!',
    'Okay, Mama! Thank you! 🥹': 'حاضر يا ماما! شكرًا! 🥹'
  };

  function T(en) {
    if (lang !== 'ar' || typeof en !== 'string') return en;
    return Object.prototype.hasOwnProperty.call(AR, en) ? AR[en] : en;
  }

  function S(key, vars) {
    var v = vars || {};
    if (key === 'level') return lang === 'ar' ? ('المستوى ' + v.n) : ('Level ' + v.n);
    if (key === 'finishToUnlock') return lang === 'ar' ? ('كمّلي المستوى ' + v.a + ' عشان تفتحي المستوى ' + v.b) : ('Finish Level ' + v.a + ' to unlock Level ' + v.b);
    if (key === 'startingLevel') return lang === 'ar' ? ('جاري بدء المستوى ' + v.n + '…') : ('Starting Level ' + v.n + '…');
    if (key === 'addFirst') return lang === 'ar' ? ('حطّي ' + T(v.name) + ' الأول!') : ("Let's add the " + v.name + ' first!');
    if (key === 'loading') return lang === 'ar' ? ('جاري التحميل… ' + v.pct + '%') : ('Loading… ' + v.pct + '%');
    return key;
  }

  function withLang(url) {
    if (lang !== 'ar' || !url || url.indexOf('lang=') !== -1) return url;
    return url + (url.indexOf('?') !== -1 ? '&' : '?') + 'lang=ar';
  }

  function applyStatic() {
    if (lang !== 'ar') return;
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      el.textContent = T(el.getAttribute('data-i18n'));
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      var t = T(el.getAttribute('data-i18n-aria'));
      el.setAttribute('aria-label', t);
      if (el.hasAttribute('title')) el.setAttribute('title', t);
    });
    document.querySelectorAll('[data-i18n-alt]').forEach(function (el) {
      el.setAttribute('alt', T(el.getAttribute('data-i18n-alt')));
    });
  }

  if (lang === 'ar') {
    document.documentElement.lang = 'ar';
    document.documentElement.classList.add('lang-ar');
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', applyStatic);
    else applyStatic();
  }

  window.BakerI18n = { lang: lang, isAr: lang === 'ar', T: T, S: S, withLang: withLang };
})();
