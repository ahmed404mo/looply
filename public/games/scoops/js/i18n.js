/* =========================================================
   Scoops & Smiles — language support.
   The island room launches the game with ?lang=ar for Arabic
   explorers; the choice is kept in sessionStorage so in-game
   page changes (title -> levels -> game) keep the language,
   and withLang() carries it through in-game navigation.
   English stays the default and the canonical string, so the
   game configs keep their English labels and T() translates
   at display time only (ids/logic never change).
   ========================================================= */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search);
  var lang = q.get('lang');
  if (lang !== 'ar' && lang !== 'en') {
    try { lang = sessionStorage.getItem('scoops:lang'); } catch (e) { /* private mode */ }
  }
  if (lang !== 'ar') lang = 'en';
  try { sessionStorage.setItem('scoops:lang', lang); } catch (e) { /* ignore */ }

  var AR = {
    'Level 1': 'المستوى 1', 'Level 2': 'المستوى 2', 'Level 3': 'المستوى 3',
    'LEVEL 1': 'المستوى 1', 'LEVEL 2': 'المستوى 2', 'LEVEL 3': 'المستوى 3',
    'Cone': 'بسكوتة', 'Choco Cone': 'بسكوتة شوكولاتة', 'Curly Cup': 'كوب مموّج',
    'Chocolate': 'شوكولاتة', 'Vanilla': 'فانيليا', 'Mango': 'مانجو',
    'Marshmallow': 'مارشميلو', 'Chocolate Chips': 'قطع شوكولاتة', 'Sprinkles': 'رشّات ملوّنة',
    'Layla': 'ليلى', 'Youssef': 'يوسف', 'Mariam': 'مريم',
    'Please rotate your device to landscape': 'لف موبايلك بالعرض',
    'Play': 'العب', 'Exit': 'خروج', 'Back': 'رجوع', 'Next': 'التالي', 'Close': 'إغلاق',
    'Main menu': 'القائمة الرئيسية', 'Level Select': 'اختيار المستوى',
    'Back to Level Select': 'رجوع لاختيار المستوى', 'Back to start screen': 'رجوع لشاشة البداية',
    'Sound': 'الصوت', 'Mute / Unmute Sound': 'كتم أو تشغيل الصوت',
    'Full screen': 'ملء الشاشة', 'Full Screen': 'ملء الشاشة',
    'Trash bin': 'سلة الزبالة',
    'Trash bin (drag wrong order here or click)': 'سلة الزبالة (اسحب الطلب الغلط هنا أو اضغط)',
    'Trash Bin': 'سلة الزبالة',
    'Level Timer': 'مؤقت المستوى', 'Customer': 'الزبون', 'Order Bubble': 'فقاعة الطلب',
    'Machine Panel': 'لوحة الماكينة', 'Pouring': 'الصبّ',
    'Star 1': 'نجمة 1', 'Star 2': 'نجمة 2', 'Star 3': 'نجمة 3',
    'Drag ice cream here or click to serve': 'اسحب الآيس كريم هنا أو اضغط للتقديم',
    'Ice cream truck': 'عربية الآيس كريم',
    'A happy boy holding a double-scoop ice cream cone': 'ولد سعيد ماسك آيس كريم',
    'Cones & Biscuits': 'البسكوتات والأكواب',
    'Level complete': 'اكتمل المستوى', 'You win': 'كسبت', 'You lose': 'خسرت',
    ' (locked)': ' (مقفول)', ' of ': ' من ', ' stars': ' نجوم',
    'Sound off': 'إيقاف الصوت', 'Sound on': 'تشغيل الصوت', 'level ': 'المستوى ',
    '🔒 Soon': '🔒 قريبًا', 'Soon': 'قريبًا',
    '1. Drag the requested cone to the ice cream machine': 'اسحب البسكوتة المطلوبة إلى ماكينة الآيس كريم 🍦',
    '3. Drag the requested topping (Marshmallow or Chocolate Chips) onto the ice cream': 'اسحب الإضافة المطلوبة (مارشميلو أو قطع شوكولاتة) وحطّها على الآيس كريم ✨',
    '4. Drag the ice cream to serve the customer! (Or toss it in the trash if wrong)': 'اسحب الآيس كريم وقدّمه للزبون! (أو ارميه في الزبالة لو غلط) 😋',
    "There's already a cone in the machine! Finish it or toss it in the trash": 'فيه بسكوتة في الماكينة خلاص! كمّلها أو ارميها في الزبالة 🗑️',
    'Place a cone and pour a flavor first!': 'حطّ بسكوتة واصبّ نكهة الأول! 🍦',
    'This ice cream already has a topping! Toss it in the trash if wrong': 'الآيس كريم عليه إضافة خلاص! ارميه في الزبالة لو غلط 🗑️',
    "Your ice cream isn't ready yet!": 'الآيس كريم لسه مش جاهز! 🍦',
    'Wrong order! Toss it in the trash bin and try again': 'طلب غلط! ارميه في سلة الزبالة وحاول تاني 🗑️',
    'Customer ran out of patience and left angry! Be faster next time': 'الزبون صبره خلص ومشي زعلان! خلّيك أسرع المرة الجاية 😠',
    '(Drag onto ice cream or tap)': '(اسحبها على الآيس كريم أو اضغط عليها)',
    '(Drag to machine or tap)': '(اسحبها للماكينة أو اضغط عليها)',
    '1. Drag the requested cone to the ice cream machine 🍦': 'اسحب البسكوتة المطلوبة إلى ماكينة الآيس كريم 🍦',
    '2. Tap the requested flavor on the machine (Chocolate / Vanilla / Mango)': 'اضغط على النكهة المطلوبة في الماكينة (شوكولاتة / فانيليا / مانجو)',
    'Pouring ice cream...': 'جاري صبّ الآيس كريم...',
    '3. Drag the requested topping (Marshmallow or Chocolate Chips) onto the ice cream ✨': 'اسحب الإضافة المطلوبة (مارشميلو أو قطع شوكولاتة) وحطّها على الآيس كريم ✨',
    '4. Drag the ice cream to serve the customer! (Or toss it in the trash if wrong) 😋': 'اسحب الآيس كريم وقدّمه للزبون! (أو ارميه في الزبالة لو غلط) 😋',
    "There's already a cone in the machine! Finish it or toss it in the trash 🗑️": 'فيه بسكوتة في الماكينة خلاص! كمّلها أو ارميها في الزبالة 🗑️',
    'Place a cone and pour a flavor first! 🍦': 'حطّ بسكوتة واصبّ نكهة الأول! 🍦',
    'This ice cream already has a topping! Toss it in the trash if wrong 🗑️': 'الآيس كريم عليه إضافة خلاص! ارميه في الزبالة لو غلط 🗑️',
    "Your ice cream isn't ready yet! 🍦": 'الآيس كريم لسه مش جاهز! 🍦',
    'Wrong order! Toss it in the trash bin and try again 🗑️': 'طلب غلط! ارميه في سلة الزبالة وحاول تاني 🗑️',
    'Customer ran out of patience and left angry! Be faster next time 😠': 'الزبون صبره خلص ومشي زعلان! خلّيك أسرع المرة الجاية 😠',
    '3. Drag the requested topping (Marshmallow, Chocolate Chips or Sprinkles) onto the ice cream': 'اسحب الإضافة المطلوبة (مارشميلو أو قطع شوكولاتة أو رشّات ملوّنة) وحطّها على الآيس كريم ✨'
  };

  function T(en) {
    if (lang !== 'ar' || typeof en !== 'string') return en;
    return Object.prototype.hasOwnProperty.call(AR, en) ? AR[en] : en;
  }

  /* Parameterised strings. */
  function S(key, vars) {
    var v = vars || {};
    if (key === 'orders') return lang === 'ar' ? ('الطلبات: ' + v.done + ' / ' + v.total) : ('Orders: ' + v.done + ' / ' + v.total);
    if (key === 'greatJob') return lang === 'ar' ? ('برافو! الطلب اكتمل (' + v.done + ' / ' + v.total + ') ⭐') : ('Great job! Order complete (' + v.done + ' / ' + v.total + ') ⭐');
    if (key === 'locked') return lang === 'ar' ? (T(v.label) + ' مقفول دلوقتي — جاي قريب! 🔒') : (v.label + ' is locked for now — coming soon!');
    if (key === 'levelBadge') return lang === 'ar' ? ('المستوى ' + v.n) : ('Level ' + v.n);
    if (key === 'unlocksAt') return lang === 'ar' ? (T(v.label) + ' بتتفتح في المستوى ' + v.n + '!') : (v.label + ' unlocks at Level ' + v.n + '!');
    if (key === 'gameTitle') return lang === 'ar' ? ('Scoops & Smiles — ' + T(v.level)) : ('Scoops & Smiles — ' + v.level);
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

  window.ScoopsI18n = { lang: lang, isAr: lang === 'ar', T: T, S: S, withLang: withLang };
})();
