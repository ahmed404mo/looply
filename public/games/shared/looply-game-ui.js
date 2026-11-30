/**
 * Shared in-game chrome for every Looply game (loaded by all game pages):
 *
 * 1. A loading overlay with a spinner, shown until the page's assets are
 *    ready (window load), so a child never stares at a blank or
 *    half-loaded game. A safety timeout always dismisses it.
 * 2. An exit/back button that returns to the app. The app passes
 *    ?returnTo=<app path> when it launches a game; the value is kept in
 *    sessionStorage so the button works on every later stage page too.
 *    Fallbacks: history back, then the locale home.
 *
 * Language comes from ?lang= (persisted the same way), default "en".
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
    ".looply-exit{position:fixed;top:12px;inset-inline-start:12px;z-index:99999;display:inline-flex;align-items:center;gap:7px;padding:9px 16px;border:0;border-radius:999px;background:#7b2fe0;color:#fff;font-family:system-ui,sans-serif;font-weight:800;font-size:.95rem;line-height:1;cursor:pointer;box-shadow:0 4px 0 #5c16b6,0 8px 18px rgba(30,10,60,.35)}",
    ".looply-exit:active{transform:translateY(2px);box-shadow:0 2px 0 #5c16b6}",
    ".looply-exit svg{width:16px;height:16px;flex:none}",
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
  function hideOverlay() {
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
  btn.className = "looply-exit";
  btn.setAttribute("aria-label", ar ? "خروج" : "Exit");
  var arrow = ar
    ? '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12h16m0 0-6-6m6 6-6 6" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" transform="scale(-1,1) translate(-24,0)"/></svg>'
    : '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 12H4m0 0 6-6m-6 6 6 6" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  btn.innerHTML = arrow + "<span>" + (ar ? "خروج" : "Exit") + "</span>";
  btn.addEventListener("click", function () {
    if (returnTo) location.href = returnTo;
    else if (window.history.length > 1) window.history.back();
    else location.href = "/" + lang + "/";
  });

  function mount() {
    document.body.appendChild(overlay);
    document.body.appendChild(btn);
  }
  if (document.body) mount();
  else document.addEventListener("DOMContentLoaded", mount);
})();
