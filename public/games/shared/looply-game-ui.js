/**
 * Shared in-game chrome for every Looply game (loaded by all game pages):
 *
 * 1. A loading overlay with a spinner, shown until the page's assets are
 *    ready (window load), so a child never stares at a blank or
 *    half-loaded game. A safety timeout always dismisses it.
 * 2. An exit/back button that returns to the app. The app passes
 *    ?returnTo=<app path> when it launches a game; the value is kept in
 *    sessionStorage so the button works on every later stage page too.
 *    Fallbacks: history back, then the locale home. On pages that have
 *    their OWN exit button (the three games' start screens), the shared
 *    button hides itself and lets the game's own button lead.
 * 3. A rotate hint on portrait phones, where the games squeeze into a
 *    thin strip: the same "turn your phone sideways" message the app
 *    itself shows.
 *
 * Language comes from ?lang= (persisted the same way), default "en".
 * The button side and arrow follow the language: Arabic is RTL, so the
 * button sits on the right and its arrow points right.
 */
(function () {
  var params = new URLSearchParams(location.search);
  var lang = params.get("lang") || sessionStorage.getItem("looply:lang") || "en";
  if (params.get("lang")) sessionStorage.setItem("looply:lang", lang);
  var ar = lang === "ar";

  var returnTo = params.get("returnTo");
  if (returnTo && returnTo.charAt(0) === "/") {
    sessionStorage.setItem("looply:returnTo", returnTo);
  } else {
    returnTo = sessionStorage.getItem("looply:returnTo");
  }

  var style = document.createElement("style");
  style.textContent = [
    ".looply-load{position:fixed;inset:0;z-index:99998;display:flex;flex-direction:column;gap:16px;align-items:center;justify-content:center;background:#fff9ee;font-family:system-ui,sans-serif;transition:opacity .35s ease}",
    ".looply-load.done{opacity:0;pointer-events:none}",
    ".looply-spin{width:54px;height:54px;border-radius:50%;border:6px solid #e7dcfb;border-top-color:#7b2fe0;animation:looply-rot .8s linear infinite}",
    "@keyframes looply-rot{to{transform:rotate(360deg)}}",
    ".looply-load p{margin:0;font-weight:700;font-size:1.05rem;color:#5b21b6}",
    ".looply-exit{position:fixed;top:12px;left:12px;z-index:99999;display:inline-flex;align-items:center;justify-content:center;gap:0;width:44px;height:44px;padding:0;border:3px solid #fff;border-radius:50%;background:linear-gradient(180deg,#8b47f0 0%,#7b2fe0 100%);color:#fff;font-family:system-ui,sans-serif;font-weight:800;font-size:.95rem;line-height:1;cursor:pointer;box-shadow:0 4px 0 #5c16b6,0 8px 18px rgba(30,10,60,.35)}",
    ".looply-exit.rtl{left:12px;right:auto}",
    ".looply-exit:active{transform:translateY(2px);box-shadow:0 2px 0 #5c16b6}",
    ".looply-exit svg{width:20px;height:20px;flex:none}",
    ".looply-back{position:fixed;z-index:99999;right:14px;top:var(--lb-top,14px);display:inline-flex;align-items:center;gap:8px;padding:9px 18px 9px 14px;border:2px solid #c6a664;border-radius:999px;background:rgba(26,35,126,.92);color:#ffd77a;font-family:system-ui,sans-serif;font-weight:700;font-size:.9rem;line-height:1;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.3);-webkit-tap-highlight-color:transparent;transition:transform .12s ease,color .12s ease}",
    ".looply-back:hover,.looply-back:focus-visible{color:#fff;transform:translateY(-1px)}",
    ".looply-back:active{transform:translateY(1px)}",
    ".looply-back svg{width:18px;height:18px;flex:none}",
    ".looply-rotate{display:none;position:fixed;inset:0;z-index:100000;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;box-sizing:border-box;text-align:center;background:linear-gradient(rgba(48,33,79,.25),rgba(48,33,79,.1)),url(/child-islands/sky-map.jpg) center/cover no-repeat;font-family:system-ui,sans-serif;color:#30214f}",
    ".looply-rotate .lr-card{max-width:320px;padding:20px 22px;border-radius:26px;background:rgba(255,249,233,.97);box-shadow:0 24px 48px -18px rgba(18,10,40,.55),0 0 0 4px rgba(255,255,255,.7)}",
    ".looply-rotate svg{width:64px;height:64px;color:#7b2fe0;animation:lr-turn 2.6s cubic-bezier(.65,0,.35,1) infinite;transform-origin:50% 50%}",
    "@keyframes lr-turn{0%,15%{transform:rotate(0)}50%,75%{transform:rotate(-90deg)}100%{transform:rotate(0)}}",
    "@media (prefers-reduced-motion:reduce){.looply-rotate svg{animation:none;transform:rotate(-90deg)}}",
    "",
    ".looply-rotate h2{margin:6px 0 4px;font-size:1.4rem;line-height:1.2;font-weight:800}",
    ".looply-rotate p{margin:0;font-size:.95rem;line-height:1.5;color:#625575}",
    ".looply-rotate .lr-btn{margin-top:14px;min-height:44px;padding:0 24px;border:0;border-radius:999px;background:#7b2fe0;color:#fff;font:800 1rem system-ui,sans-serif;box-shadow:0 5px 0 #5b1fb0}",
    "@media (orientation:portrait) and (max-width:600px) and (pointer:coarse){.looply-rotate{display:flex}}",
  ].join("");
  document.head.appendChild(style);

  // ---- loading overlay -------------------------------------------------
  var overlay = document.createElement("div");
  overlay.className = "looply-load";
  overlay.setAttribute("role", "status");
  overlay.innerHTML =
    '<div class="looply-spin" aria-hidden="true"></div><p>' +
    (ar ? "جاري التحميل…" : "Loading…") +
    "</p>";
  var shownAt = Date.now();
  var overlayGone = false;
  function hideOverlay() {
    if (overlayGone) return;
    overlayGone = true;
    var wait = Math.max(0, 350 - (Date.now() - shownAt));
    setTimeout(function () {
      overlay.classList.add("done");
      setTimeout(function () { overlay.remove(); }, 400);
    }, wait);
  }
  if (document.readyState === "complete") hideOverlay();
  else window.addEventListener("load", hideOverlay);
  setTimeout(hideOverlay, 6000); // never trap the child behind a spinner

  // ---- exit button ------------------------------------------------------
  var btn = document.createElement("button");
  btn.type = "button";
  btn.className = "looply-exit" + (ar ? " rtl" : "");
  btn.setAttribute("aria-label", ar ? "خروج" : "Exit");
  btn.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  btn.addEventListener("click", function () {
    if (returnTo) location.href = returnTo;
    else if (window.history.length > 1) window.history.back();
    else location.href = "/" + lang + "/";
  });

  // The three games' start screens draw their own exit button (#btn-exit,
  // #exitBtn, an exit image, ...). When one is visible, the shared button
  // steps aside so the child never sees two exits; when the game hides
  // its own (later stages), the shared one comes back.
  var NATIVE_EXIT =
    '#btn-exit, #exitBtn, [id*="exit" i], img[src*="exit" i], [aria-label*="exit" i], [aria-label*="خروج"]';
  function nativeExitVisible() {
    var nodes = document.querySelectorAll(NATIVE_EXIT);
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el === btn || el.closest(".looply-exit")) continue;
      var rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) continue;
      var cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") continue;
      return true;
    }
    return false;
  }
  function syncExitVisibility() {
    btn.style.display = nativeExitVisible() ? "none" : "";
    placeExit();
  }

  /* The child side keeps one exit in the top-left corner in both languages.
     A game's own back arrow lives there too, so the pill drops just below it
     instead of covering it. */
  var TOP_LEFT = '#btn-back, [id*="back" i], [aria-label*="back" i], [aria-label*="رجوع"], [aria-label*="الرجوع"]';
  function placeExit() {
    btn.style.top = "12px";
    btn.style.left = "12px";
    var mine = btn.getBoundingClientRect();
    var nodes = document.querySelectorAll(TOP_LEFT);
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el === btn || el.closest(".looply-exit")) continue;
      var rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) continue;
      var cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") continue;
      // only a control that really sits in the top-left corner
      if (rect.left > 240 || rect.top > 140) continue;
      var overlapsX = rect.right + 8 > mine.left && rect.left < mine.right + 8;
      var overlapsY = rect.bottom > mine.top - 4 && rect.top < mine.bottom + 4;
      if (overlapsX && overlapsY) {
        // sit beside the game's own arrow, same row, never on top of it
        btn.style.left = Math.round(rect.right + 10) + "px";
        btn.style.top = Math.round(Math.max(12, rect.top + (rect.height - mine.height) / 2)) + "px";
        return;
      }
    }
  }

  window.addEventListener("resize", placeExit);
  window.addEventListener("load", placeExit);
  setTimeout(placeExit, 400);

  // ---- rotate hint ------------------------------------------------------
  var rotate = document.createElement("div");
  rotate.className = "looply-rotate";
  rotate.setAttribute("role", "alert");
  rotate.innerHTML =
    '<div class="lr-card"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2.5" stroke="currentColor" stroke-width="2"/><path d="M3.5 15.5a9 9 0 0 0 2 4.5M20.5 8.5a9 9 0 0 0-2-4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
    "<h2>" + (ar ? "لف موبايلك بالعرض" : "Turn your phone sideways") + "</h2>" +
    "<p>" + (ar ? "اللعبة أحلى وأوسع لما الموبايل يبقى بالعرض." : "The game looks best and widest in landscape.") + "</p>" +
    '<button type="button" class="lr-btn">' + (ar ? "كمّل بالعرض" : "Play in landscape") + "</button></div>";
  rotate.querySelector(".lr-btn").addEventListener("click", function () {
    try {
      var el = document.documentElement;
      var req = el.requestFullscreen ? el.requestFullscreen() : null;
      Promise.resolve(req).catch(function () {}).then(function () {
        if (screen.orientation && screen.orientation.lock) return screen.orientation.lock("landscape");
      }).catch(function () {});
    } catch (e) {}
  });
  try {
    if (screen.orientation && screen.orientation.lock) screen.orientation.lock("landscape").catch(function () {});
  } catch (e) {}

  // ---- story-style Back pill (opt-in: <html data-looply-back>) ----------
  // The same pill the story books use: arrow + "Back", top-right, straight
  // back to the app screen that opened the game (the 3-game journey). It does
  // not flip in Arabic; only the label and arrow direction follow the language.
  var backPill = null;
  if (document.documentElement.hasAttribute("data-looply-back")) {
    backPill = document.createElement("button");
    backPill.type = "button";
    backPill.className = "looply-back";
    backPill.setAttribute("aria-label", ar ? "رجوع" : "Back");
    var arrow = ar
      ? '<path d="M5 12h14M13 6l6 6-6 6" />'
      : '<path d="M19 12H5M11 6l-6 6 6 6" />';
    backPill.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      arrow + "</svg><span>" + (ar ? "رجوع" : "Back") + "</span>";
    var top = document.documentElement.getAttribute("data-looply-back");
    if (top) backPill.style.setProperty("--lb-top", top);
    backPill.addEventListener("click", function () {
      if (returnTo) location.href = returnTo;
      else if (window.history.length > 1) window.history.back();
      else location.href = "/" + lang + "/";
    });
  }
  window.LooplyBack = function () {
    if (returnTo) location.href = returnTo;
    else if (window.history.length > 1) window.history.back();
    else location.href = "/" + lang + "/";
  };

  function mount() {
    document.body.appendChild(overlay);
    document.body.appendChild(btn);
    if (backPill) document.body.appendChild(backPill);
    document.body.appendChild(rotate);
    syncExitVisibility();
    var observer = new MutationObserver(function () {
      window.requestAnimationFrame(syncExitVisibility);
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["style", "class", "hidden"],
    });
  }
  if (document.body) mount();
  else document.addEventListener("DOMContentLoaded", mount);
})();
