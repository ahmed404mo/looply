/* =========================================================
   Scoops & Smiles — Core Game Engine (English + Linked)
   ========================================================= */

(function () {
  'use strict';

  const CFG = window.GAME_CONFIG;
  const SFX = window.gameAudio;
  const Scoops = window.Scoops || {};

  // Read ?level=N from URL (defaults to Level 1)
  const I18N = window.ScoopsI18n || { T: (x) => x, S: (k, v) => k, withLang: (u) => u, isAr: false };
  const T = I18N.T;

  const urlParams = new URLSearchParams(window.location.search);
  const requestedLevel = parseInt(urlParams.get("level") || "1", 10);
  const activeLevelId = CFG.levelSettings[requestedLevel] ? requestedLevel : 1;
  const LVL = CFG.levelSettings[activeLevelId];

  // A topping is unlocked when it has no unlockLevel, or the current level has reached it.
  CFG.toppings.forEach(t => { t.unlocked = !t.unlockLevel || activeLevelId >= t.unlockLevel; });

  document.title = I18N.S('gameTitle', { level: LVL.levelTitle });

  // Sync mute state with global Scoops.Audio (shared across Level Select & Popups)
  if (Scoops.Audio) {
    SFX.muted = Scoops.Audio.isMuted();
  }

  // DOM References
  const gameStage = document.getElementById("game-stage");
  const btnBack = document.getElementById("btn-back");
  const btnMuteHud = document.getElementById("btn-mute-hud");
  const losePopupHost = document.getElementById("lose-popup-host");

  const levelTimerBox = document.getElementById("hud-timer-box");
  const levelTimerText = document.getElementById("level-timer-text");
  const starBarFill = document.getElementById("star-bar-fill");
  const ordersCountBadge = document.getElementById("orders-count-badge");
  const starSlotEls = [
    document.querySelector('.star-slot[data-star="1"]'),
    document.querySelector('.star-slot[data-star="2"]'),
    document.querySelector('.star-slot[data-star="3"]')
  ];

  const customerActor = document.getElementById("customer-actor");
  const customerImg = document.getElementById("customer-img");
  const orderUiGroup = document.getElementById("order-ui-group");
  // Order panel rides on the customer: mirror her enter / leave state onto the follow layer
  const orderFollow = document.getElementById("order-follow");
  if (orderFollow) {
    const syncFollow = () => {
      ["entering", "leaving-happy", "leaving-angry"].forEach(k =>
        orderFollow.classList.toggle(k, customerActor.classList.contains(k)));
    };
    new MutationObserver(syncFollow).observe(customerActor, { attributes: true, attributeFilter: ["class"] });
    syncFollow();
  }

  const orderPreviewContainer = document.getElementById("order-preview-icecream");
  const patienceFill = document.getElementById("patience-liquid-fill");
  const patienceHeartImg = document.getElementById("patience-heart-img");
  const patienceBox = document.getElementById("patience-bar-container");
  const patienceBanners = [...patienceBox.querySelectorAll(".banner-img")];

  const flavorButtonsRow = document.getElementById("flavor-buttons-row");
  const pourStreamBox = document.getElementById("pour-stream-box");
  const pourStreamImg = document.getElementById("pour-stream-img");
  const machinePadZone = document.getElementById("machine-pad-zone");
  const activeIcecreamHolder = document.getElementById("active-icecream-holder");

  const conesRow = document.getElementById("cones-items-row");
  const toppingsStation = document.getElementById("toppings-station");
  const trashBinZone = document.getElementById("trash-bin-zone");
  const stepHintPill = document.getElementById("step-hint-pill");
  const feedbackToast = document.getElementById("feedback-toast");
  const dragGhost = document.getElementById("drag-ghost");
  const particlesLayer = document.getElementById("particles-layer");

  // ---------------- LosePopup Instance ----------------
  const losePopup = window.LosePopup
    ? new window.LosePopup(losePopupHost, {
        isSoundOn: () => !SFX.muted,
        onRetry: () => startLevel(),
        onClose: () => goToLevelSelect()
      })
    : null;

  // ---------------- Game State ----------------
  const state = {
    mode: "PLAYING", // PLAYING | ENDED
    levelTimeLeft: LVL.levelDurationSeconds,
    completedOrders: 0,
    starsEarned: 0,
    failedOrders: 0,

    customer: null,
    customerPatienceLeft: LVL.customerPatienceSeconds,
    customerMood: "happy",
    customerBusy: false,
    order: null,
    orderNumber: 0,

    machineState: "EMPTY", // EMPTY | HAS_CONE | POURING | READY
    currentIceCream: { base: null, flavor: null, topping: "none" },

    drag: null,
    lastFrameTs: 0,
    rafId: null,
    toastTimer: null,
    lastTickSec: null,
    patienceWarned: false
  };

  // ---------------- Responsive Stage Scaling ----------------
  function fitStage() {
    // Stretch the stage to fill the whole window (see js/fit-stage.js): scenery stretches, sprites keep their shape
    if (window.ScoopsFit) window.ScoopsFit.fit();
  }

  // Fill every pixel around the stage by EXTENDING the shop art outward (no duplicated objects):
  // the outermost few percent of the picture is stretched across the empty area and softly blurred,
  // so counters, floor and scenery simply carry on past the edges.
  const viewportBg = document.getElementById("viewport-bg");
  const EDGE = 0.04; // fraction of the artwork's edge that gets stretched
  function fillViewport(vw, vh, scale) {
    const sw = 1600 * scale, sh = 1195 * scale;
    const x0 = (vw - sw) / 2, y0 = (vh - sh) / 2;
    const cols = [
      { pos: 0, size: Math.max(0, x0), side: "L" },
      { pos: x0, size: sw, side: "C" },
      { pos: x0 + sw, size: Math.max(0, vw - x0 - sw), side: "R" }
    ];
    const rows = [
      { pos: 0, size: Math.max(0, y0), side: "T" },
      { pos: y0, size: sh, side: "M" },
      { pos: y0 + sh, size: Math.max(0, vh - y0 - sh), side: "B" }
    ];
    const frag = document.createDocumentFragment();
    rows.forEach(r => cols.forEach(c => {
      if (c.size < 0.5 || r.size < 0.5) return;
      const t = document.createElement("div");
      t.className = "vb-tile" + (c.side === "C" && r.side === "M" ? "" : " vb-ext");
      const bgW = c.side === "C" ? c.size : c.size / EDGE;
      const bgH = r.side === "M" ? r.size : r.size / EDGE;
      // pieces overlap the stage by 3px so no hairline gaps show
      const left = c.side === "R" ? c.pos - 3 : c.pos, width = c.size + (c.side === "C" ? 0 : 3);
      const top = r.side === "B" ? r.pos - 3 : r.pos, height = r.size + (r.side === "M" ? 0 : 3);
      t.style.left = `${left}px`; t.style.top = `${top}px`;
      t.style.width = `${width}px`; t.style.height = `${height}px`;
      t.style.backgroundSize = `${bgW}px ${bgH}px`;
      t.style.backgroundPosition =
        `${c.side === "R" ? "100%" : "0%"} ${r.side === "B" ? "100%" : "0%"}`;
      const fx = c.side === "L" || c.side === "R" ? -1 : 1;
      const fy = r.side === "T" || r.side === "B" ? -1 : 1;
      t.style.transform = `scale(${fx}, ${fy})`;
      frag.appendChild(t);
    }));
    viewportBg.replaceChildren(frag);
  }
  window.addEventListener("orientationchange", () => setTimeout(fitStage, 150));
  document.addEventListener("fullscreenchange", () => { fitStage(); updateFsIcon(); });
  document.addEventListener("webkitfullscreenchange", () => { fitStage(); updateFsIcon(); });

  const btnFullscreen = document.getElementById("btn-fullscreen");
  function isFs() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
  function updateFsIcon() { btnFullscreen.classList.toggle("is-fs", isFs()); }
  function toggleFullscreen() {
    try {
      if (isFs()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else (document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen)?.call(document.documentElement)?.catch?.(() => {});
    } catch (e) {}
  }
  btnFullscreen.addEventListener("click", toggleFullscreen);
  window.addEventListener("resize", fitStage);
  fitStage();

  // ---------------- Helpers ----------------
  function getBaseCfg(id) { return CFG.bases.find(b => b.id === id); }
  function getFlavorCfg(id) { return CFG.flavors.find(f => f.id === id); }
  function getToppingCfg(id) { return CFG.toppings.find(t => t.id === id); }

  function formatMMSS(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  }

  function goToLevelSelect(extraQuery = "") {
    SFX.click();
    cancelAnimationFrame(state.rafId);
    window.location.href = I18N.withLang("level-select.html" + extraQuery);
  }

  function showToast(text, kind = "info") {
    feedbackToast.textContent = text;
    feedbackToast.className = "";
    if (kind === "success") feedbackToast.classList.add("success");
    if (kind === "error") feedbackToast.classList.add("error");
    feedbackToast.classList.add("show");
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      feedbackToast.classList.remove("show");
    }, 2200);
  }

  function spawnParticles(stageX, stageY, colors = ["#ffd54a", "#ff8ac4", "#a98bff", "#7fd6ff"], count = 10) {
    for (let i = 0; i < count; i++) {
      const el = document.createElement("div");
      el.className = "particle";
      el.style.background = colors[i % colors.length];
      if (i % 2) el.classList.add("star");
      el.style.left = `${stageX}px`;
      el.style.top = `${stageY}px`;
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const dist = 65 + Math.random() * 95;
      el.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      el.style.setProperty("--dy", `${Math.sin(angle) * dist - 40}px`);
      el.style.setProperty("--rot", `${(Math.random() - 0.5) * 90}deg`);
      particlesLayer.appendChild(el);
      setTimeout(() => el.remove(), 900);
    }
  }

  function getStageCoords(element) {
    const stageRect = gameStage.getBoundingClientRect();
    const elRect = element.getBoundingClientRect();
    const scaleX = 1600 / stageRect.width;
    const scaleY = 1195 / stageRect.height;
    return {
      x: (elRect.left + elRect.width / 2 - stageRect.left) * scaleX,
      y: (elRect.top + elRect.height / 2 - stageRect.top) * scaleY
    };
  }

  // ---------------- Build Composite Ice Cream DOM ----------------
  function createIceCreamElement(ic, animClass = "") {
    if (!ic || !ic.base) return null;
    const baseCfg = getBaseCfg(ic.base);
    const wrap = document.createElement("div");
    wrap.className = `icecream-composite base-${ic.base}`;

    const baseImg = document.createElement("img");
    baseImg.className = "ic-base";
    baseImg.src = baseCfg.img;
    baseImg.alt = T(baseCfg.label);
    wrap.appendChild(baseImg);

    if (ic.flavor) {
      const flavorCfg = getFlavorCfg(ic.flavor);
      const toppingKey = ic.topping && flavorCfg.swirls[ic.topping] ? ic.topping : "none";
      const swirlImg = document.createElement("img");
      swirlImg.className = `ic-swirl ${animClass}`.trim();
      swirlImg.src = flavorCfg.swirls[toppingKey];
      swirlImg.alt = `${T(flavorCfg.label)} ${toppingKey}`;
      wrap.appendChild(swirlImg);
    }
    return wrap;
  }

  // ---------------- Build Interactive Stations ----------------
  function buildStations() {
    flavorButtonsRow.innerHTML = "";
    CFG.flavors.forEach(fl => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "flavor-btn";
      btn.dataset.flavor = fl.id;
      btn.title = T(fl.label);
      btn.innerHTML = `<img src="${fl.btnImg}" alt="${T(fl.label)}" draggable="false">`;
      btn.addEventListener("click", () => handleFlavorSelect(fl.id));
      flavorButtonsRow.appendChild(btn);
    });

    conesRow.innerHTML = "";
    CFG.bases.forEach(base => {
      const item = document.createElement("div");
      item.className = "cone-item";
      item.dataset.base = base.id;
      item.title = `${T(base.label)} ${T('(Drag to machine or tap)')}`;
      item.innerHTML = `
        <img src="${base.img}" alt="${T(base.label)}" draggable="false">
        <span>${T(base.label)}</span>
      `;
      item.addEventListener("pointerdown", e => startDrag(e, "cone", base.id, base.img));
      conesRow.appendChild(item);
    });

    toppingsStation.innerHTML = "";
    CFG.toppings.forEach(top => {
      const bowl = document.createElement("div");
      bowl.className = `topping-bowl ${top.unlocked ? "" : "locked"}`;
      bowl.dataset.topping = top.id;
      bowl.innerHTML = `
        <img src="${top.bowlImg}" alt="${T(top.label)}" draggable="false">
        <div class="topping-label">${T(top.label)}</div>
        ${top.unlocked ? "" : `<div class="lock-badge">${I18N.S('levelBadge', { n: top.unlockLevel || "?" })}</div>`}
      `;
      if (top.unlocked) {
        bowl.title = `${T(top.label)} ${T('(Drag onto ice cream or tap)')}`;
        bowl.addEventListener("pointerdown", e => startDrag(e, "topping", top.id, top.dragImg));
      } else {
        bowl.addEventListener("click", () => {
          SFX.wrong();
          showToast(I18N.S('unlocksAt', { label: top.label, n: top.unlockLevel || "?" }), "error");
        });
      }
      toppingsStation.appendChild(bowl);
    });

    activeIcecreamHolder.addEventListener("pointerdown", e => {
      if (state.machineState === "EMPTY" || state.machineState === "POURING") return;
      startDrag(e, "icecream", "current", null);
    });

    customerActor.addEventListener("click", () => {
      if (state.mode !== "PLAYING" || state.customerBusy) return;
      if (state.machineState === "READY") attemptServeCustomer();
    });

    trashBinZone.addEventListener("click", () => {
      if (state.mode !== "PLAYING") return;
      if (state.machineState !== "EMPTY" && state.machineState !== "POURING") {
        trashCurrentIceCream();
      }
    });
  }

  // ---------------- Render Machine & English Step Hints ----------------
  function renderActiveIceCream(animClass = "") {
    activeIcecreamHolder.innerHTML = "";
    if (state.machineState !== "EMPTY") {
      const el = createIceCreamElement(state.currentIceCream, animClass);
      if (el) activeIcecreamHolder.appendChild(el);
    }
    updateInteractiveHighlights();
  }

  function updateInteractiveHighlights() {
    const canChooseFlavor = state.machineState === "HAS_CONE";
    flavorButtonsRow.querySelectorAll(".flavor-btn").forEach(btn => {
      btn.disabled = !canChooseFlavor;
      btn.classList.toggle("ready-glow", canChooseFlavor);
    });

    const canAddTopping = state.machineState === "READY" && state.currentIceCream.topping === "none";
    toppingsStation.querySelectorAll(".topping-bowl:not(.locked)").forEach(b => {
      b.classList.toggle("ready-glow", canAddTopping && state.order && state.order.topping !== "none");
    });

    if (state.machineState === "EMPTY") {
      stepHintPill.textContent = T("1. Drag the requested cone to the ice cream machine");
    } else if (state.machineState === "HAS_CONE") {
      stepHintPill.textContent = T("2. Tap the requested flavor on the machine (Chocolate / Vanilla / Mango)");
    } else if (state.machineState === "POURING") {
      stepHintPill.textContent = T("Pouring ice cream...");
    } else if (state.machineState === "READY") {
      if (state.order && state.order.topping !== "none" && state.currentIceCream.topping === "none") {
        stepHintPill.textContent = T("3. Drag the requested topping (Marshmallow, Chocolate Chips or Sprinkles) onto the ice cream");
      } else {
        stepHintPill.textContent = T("4. Drag the ice cream to serve the customer! (Or toss it in the trash if wrong)");
      }
    }
  }

  // ---------------- Gameplay Actions ----------------
  function placeConeInMachine(baseId) {
    if (state.mode !== "PLAYING") return;
    if (state.machineState !== "EMPTY") {
      SFX.wrong();
      showToast(T("There's already a cone in the machine! Finish it or toss it in the trash"), "error");
      return;
    }
    state.currentIceCream = { base: baseId, flavor: null, topping: "none" };
    state.machineState = "HAS_CONE";
    SFX.conePlace();
    renderActiveIceCream();
  }

  function handleFlavorSelect(flavorId) {
    if (state.mode !== "PLAYING" || state.machineState !== "HAS_CONE") return;
    const fl = getFlavorCfg(flavorId);
    if (!fl || !fl.unlocked) return;

    state.machineState = "POURING";
    updateInteractiveHighlights();
    SFX.pour();

    pourStreamImg.src = fl.pourImg;
    pourStreamBox.classList.remove("pouring");
    void pourStreamBox.offsetWidth;
    pourStreamBox.classList.add("pouring");

    setTimeout(() => {
      if (state.mode !== "PLAYING" || state.machineState !== "POURING") return;
      state.currentIceCream.flavor = flavorId;
      renderActiveIceCream("swirl-appear");
    }, 180);

    setTimeout(() => {
      pourStreamBox.classList.remove("pouring");
      if (state.mode !== "PLAYING" || state.machineState !== "POURING") return;
      state.machineState = "READY";
      updateInteractiveHighlights();
    }, 580);
  }

  function applyTopping(toppingId) {
    if (state.mode !== "PLAYING") return;
    const top = getToppingCfg(toppingId);
    if (!top || !top.unlocked) return;

    if (state.machineState !== "READY") {
      SFX.wrong();
      showToast(T("Place a cone and pour a flavor first!"), "error");
      return;
    }
    if (state.currentIceCream.topping !== "none") {
      SFX.wrong();
      showToast(T("This ice cream already has a topping! Toss it in the trash if wrong"), "error");
      return;
    }

    state.currentIceCream.topping = toppingId;
    SFX.topping();
    renderActiveIceCream("topping-bounce");
    const pt = getStageCoords(machinePadZone);
    spawnParticles(pt.x, pt.y - 45, toppingId === "marshmallow" ? ["#ffffff", "#ffb3d9", "#ffe0f0"] : toppingId === "sprinkles" ? ["#ff5c8a", "#ffc83c", "#5ac8ff", "#82dc6e", "#be78ff"] : ["#7a4a2e", "#a9714d", "#5b3420"], 8);
  }

  function trashCurrentIceCream() {
    if (state.machineState === "EMPTY" || state.machineState === "POURING") return;
    state.currentIceCream = { base: null, flavor: null, topping: "none" };
    state.machineState = "EMPTY";
    SFX.trash();
    trashBinZone.classList.remove("trash-pop");
    void trashBinZone.offsetWidth;
    trashBinZone.classList.add("trash-pop");
    const pt = getStageCoords(trashBinZone);
    spawnParticles(pt.x, pt.y - 30, ["#d9d2e8", "#b7a9d6"], 5);
    renderActiveIceCream();
  }

  function attemptServeCustomer() {
    if (state.mode !== "PLAYING" || state.customerBusy || !state.order) return;
    if (state.machineState !== "READY") {
      SFX.wrong();
      showToast(T("Your ice cream isn't ready yet!"), "error");
      return;
    }

    const made = state.currentIceCream;
    const want = state.order;
    const isMatch =
      made.base === want.base &&
      made.flavor === want.flavor &&
      made.topping === want.topping;

    if (isMatch) {
      state.customerBusy = true;
      state.completedOrders += 1;

      state.currentIceCream = { base: null, flavor: null, topping: "none" };
      state.machineState = "EMPTY";
      renderActiveIceCream();

      SFX.serveSuccess();
      customerImg.src = state.customer.sprites.happy;
      customerActor.classList.remove("mood-angry");
      const custPt = getStageCoords(customerActor);
      spawnParticles(custPt.x, custPt.y - 30, ["#ffd54a", "#ff8ac4", "#a98bff", "#7fd6ff", "#8be28b"], 14);
      showToast(I18N.S('greatJob', { done: state.completedOrders, total: LVL.maxOrdersForThreeStars }), "success");

      updateStarProgress();

      orderUiGroup.classList.add("hidden-bubble");
      setTimeout(() => {
        customerActor.classList.add("leaving-happy");
      }, 320);

      if (state.completedOrders >= LVL.maxOrdersForThreeStars) {
        setTimeout(() => finishLevel(true), 950);
      } else {
        setTimeout(() => {
          if (state.mode === "PLAYING") spawnNextCustomer();
        }, 900);
      }
    } else {
      SFX.wrong();
      orderUiGroup.classList.remove("shake-error");
      void orderUiGroup.offsetWidth;
      orderUiGroup.classList.add("shake-error");
      showToast(T("Wrong order! Toss it in the trash bin and try again"), "error");
    }
  }

  // ---------------- Star Progress Bar ----------------
  function updateStarProgress() {
    const pct = Math.min(100, (state.completedOrders / LVL.maxOrdersForThreeStars) * 100);
    starBarFill.style.width = `${pct}%`;
    ordersCountBadge.textContent = I18N.S('orders', { done: state.completedOrders, total: LVL.maxOrdersForThreeStars });

    let newStars = 0;
    LVL.starThresholds.forEach((threshold, idx) => {
      if (state.completedOrders >= threshold) newStars = idx + 1;
    });

    if (newStars > state.starsEarned) {
      for (let s = state.starsEarned + 1; s <= newStars; s++) {
        const slot = starSlotEls[s - 1];
        slot.querySelector("img").src = CFG.ui.starFilled;
        slot.classList.remove("unlocked");
        void slot.offsetWidth;
        slot.classList.add("unlocked");
        const pt = getStageCoords(slot);
        spawnParticles(pt.x, pt.y, ["#ffd54a", "#ffb84a", "#fff2a8"], 12);
      }
      SFX.starUnlock();
      state.starsEarned = newStars;
    }
  }

  // ---------------- Customer Spawning & Orders ----------------
  function generateOrder() {
    state.orderNumber += 1;
    if (state.orderNumber === 1 && activeLevelId === 1) {
      return { base: "regular_cone", flavor: "chocolate", topping: "none" };
    }
    const bases = CFG.bases.map(b => b.id);
    const flavors = CFG.flavors.filter(f => f.unlocked).map(f => f.id);
    const plainChance = activeLevelId === 1 ? 0.28 : 0.16;
    const pool = CFG.toppings.filter(t => t.unlocked).map(t => t.id);
    let topping = "none";
    const r = Math.random();
    if (r >= plainChance && pool.length) {
      topping = pool[Math.floor(((r - plainChance) / (1 - plainChance)) * pool.length) % pool.length];
    }

    return {
      base: bases[Math.floor(Math.random() * bases.length)],
      flavor: flavors[Math.floor(Math.random() * flavors.length)],
      topping
    };
  }

  function spawnNextCustomer() {
    let nextCust;
    if (state.orderNumber === 0) {
      nextCust = CFG.customers[0];
    } else {
      const others = CFG.customers.filter(c => !state.customer || c.id !== state.customer.id);
      nextCust = others[Math.floor(Math.random() * others.length)];
    }

    state.customer = nextCust;
    state.order = generateOrder();
    state.customerPatienceLeft = LVL.customerPatienceSeconds;
    state.customerMood = "happy";
    state.customerBusy = true;
    state.patienceWarned = false;

    customerActor.className = "entering";
    customerImg.src = nextCust.sprites.happy;

    orderPreviewContainer.innerHTML = "";
    const previewEl = createIceCreamElement(state.order);
    if (previewEl) orderPreviewContainer.appendChild(previewEl);

    updatePatienceVisuals();

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        customerActor.classList.remove("entering");
        orderUiGroup.classList.remove("hidden-bubble");
        SFX.bell();
        setTimeout(() => {
          state.customerBusy = false;
          updateInteractiveHighlights();
        }, 380);
      });
    });
  }

  function updatePatienceVisuals() {
    const ratio = Math.max(0, Math.min(1, state.customerPatienceLeft / LVL.customerPatienceSeconds));
    patienceFill.style.height = `${(1 - ratio) * 100}%`;

    let mood = "angry";
    if (ratio >= CFG.moodThresholds.happyMin) mood = "happy";
    else if (ratio >= CFG.moodThresholds.midMin) mood = "mid";

    if (mood !== state.customerMood) {
      state.customerMood = mood;
      if (state.customer) customerImg.src = state.customer.sprites[mood];
      patienceHeartImg.src = CFG.ui.hearts[mood];
      customerActor.classList.toggle("mood-angry", mood === "angry");
    }
    if (patienceBox.dataset.mood !== mood) {
      patienceBox.dataset.mood = mood;
      patienceBanners.forEach(b => b.classList.toggle("on", b.dataset.mood === mood));
    }
  }

  function handleCustomerPatienceExpired() {
    if (state.customerBusy) return;
    state.customerBusy = true;
    state.failedOrders += 1;

    SFX.customerAngryLeave();
    orderUiGroup.classList.add("hidden-bubble");
    customerActor.classList.add("leaving-angry");
    showToast(T("Customer ran out of patience and left angry! Be faster next time"), "error");

    if (LVL.loseOnAngryCustomer) {
      // Level lost: stop the game and show the Game Over screen once the customer has stormed off
      state.mode = "ENDED";
      cancelAnimationFrame(state.rafId);
      if (state.drag) onDragEnd({ clientX: 0, clientY: 0 });
      setTimeout(() => finishLevel(false), 900);
      return;
    }

    setTimeout(() => {
      if (state.mode === "PLAYING") spawnNextCustomer();
    }, 950);
  }

  // ---------------- Unified Pointer Drag & Drop ----------------
  function startDrag(e, type, id, imgSrc) {
    if (state.mode !== "PLAYING") return;
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();

    state.drag = {
      type, id, imgSrc,
      startX: e.clientX, startY: e.clientY,
      moved: false, pointerId: e.pointerId
    };

    window.addEventListener("pointermove", onDragMove);
    window.addEventListener("pointerup", onDragEnd);
    window.addEventListener("pointercancel", onDragEnd);
  }

  function showDragGhost(x, y) {
    dragGhost.innerHTML = "";
    if (state.drag.type === "icecream") {
      const clone = createIceCreamElement(state.currentIceCream);
      if (clone) dragGhost.appendChild(clone);
      activeIcecreamHolder.classList.add("dragging-source");
    } else {
      const img = document.createElement("img");
      img.className = "ghost-img";
      img.src = state.drag.imgSrc;
      dragGhost.appendChild(img);
    }
    dragGhost.style.display = "block";
    dragGhost.style.left = `${x}px`;
    dragGhost.style.top = `${y}px`;
  }

  function hitTest(x, y, el, pad = 26) {
    const r = el.getBoundingClientRect();
    return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad;
  }

  function clearDropHighlights() {
    machinePadZone.classList.remove("drop-highlight");
    customerActor.classList.remove("drop-highlight");
    trashBinZone.classList.remove("drop-highlight");
  }

  function onDragMove(e) {
    if (!state.drag) return;
    const dx = e.clientX - state.drag.startX;
    const dy = e.clientY - state.drag.startY;

    if (!state.drag.moved && Math.hypot(dx, dy) > 8) {
      state.drag.moved = true;
      SFX.pickup();
      showDragGhost(e.clientX, e.clientY);
    }

    if (state.drag.moved) {
      dragGhost.style.left = `${e.clientX}px`;
      dragGhost.style.top = `${e.clientY}px`;
      clearDropHighlights();

      if (state.drag.type === "cone" || state.drag.type === "topping") {
        if (hitTest(e.clientX, e.clientY, machinePadZone, 45)) {
          machinePadZone.classList.add("drop-highlight");
        }
      } else if (state.drag.type === "icecream") {
        if (hitTest(e.clientX, e.clientY, trashBinZone, 40)) {
          trashBinZone.classList.add("drop-highlight");
        } else if (
          hitTest(e.clientX, e.clientY, customerActor, 45) ||
          hitTest(e.clientX, e.clientY, orderUiGroup, 25)
        ) {
          customerActor.classList.add("drop-highlight");
        }
      }
    }
  }

  function onDragEnd(e) {
    if (!state.drag) return;
    const d = state.drag;
    state.drag = null;

    window.removeEventListener("pointermove", onDragMove);
    window.removeEventListener("pointerup", onDragEnd);
    window.removeEventListener("pointercancel", onDragEnd);

    dragGhost.style.display = "none";
    dragGhost.innerHTML = "";
    activeIcecreamHolder.classList.remove("dragging-source");
    clearDropHighlights();

    if (!d.moved) {
      if (d.type === "cone") placeConeInMachine(d.id);
      else if (d.type === "topping") applyTopping(d.id);
      return;
    }

    if (d.type === "cone") {
      if (hitTest(e.clientX, e.clientY, machinePadZone, 55)) placeConeInMachine(d.id);
    } else if (d.type === "topping") {
      if (hitTest(e.clientX, e.clientY, machinePadZone, 60)) applyTopping(d.id);
    } else if (d.type === "icecream") {
      if (hitTest(e.clientX, e.clientY, trashBinZone, 50)) {
        trashCurrentIceCream();
      } else if (
        hitTest(e.clientX, e.clientY, customerActor, 55) ||
        hitTest(e.clientX, e.clientY, orderUiGroup, 35)
      ) {
        attemptServeCustomer();
      }
    }
  }

  // ---------------- Main Game Loop ----------------
  function gameLoop(ts) {
    if (state.mode !== "PLAYING") return;
    if (!state.lastFrameTs) state.lastFrameTs = ts;
    const dt = Math.min(0.1, (ts - state.lastFrameTs) / 1000);
    state.lastFrameTs = ts;

    state.levelTimeLeft -= dt;
    levelTimerText.textContent = formatMMSS(state.levelTimeLeft);
    levelTimerBox.classList.toggle("urgent", state.levelTimeLeft <= 60);

    // Countdown ticks during the last 10 seconds
    const secLeft = Math.ceil(state.levelTimeLeft);
    if (secLeft <= 10 && secLeft > 0 && secLeft !== state.lastTickSec) {
      state.lastTickSec = secLeft;
      SFX.tick(secLeft <= 3);
    }

    if (state.levelTimeLeft <= 0) {
      state.levelTimeLeft = 0;
      levelTimerText.textContent = "00:00";
      // Time is up before all orders were served: always Game Over
      finishLevel(false);
      return;
    }

    if (!state.customerBusy && state.customer) {
      state.customerPatienceLeft -= dt;
      updatePatienceVisuals();
      if (!state.patienceWarned && state.customerPatienceLeft / LVL.customerPatienceSeconds < CFG.moodThresholds.midMin) {
        state.patienceWarned = true;
        SFX.patienceWarning();
      }
      if (state.customerPatienceLeft <= 0) {
        state.customerPatienceLeft = 0;
        updatePatienceVisuals();
        handleCustomerPatienceExpired();
      }
    }

    state.rafId = requestAnimationFrame(gameLoop);
  }

  // ---------------- Start / Finish (WinPopup & LosePopup) ----------------
  function startLevel() {
    cancelAnimationFrame(state.rafId);

    state.mode = "PLAYING";
    state.levelTimeLeft = LVL.levelDurationSeconds;
    state.completedOrders = 0;
    state.starsEarned = 0;
    state.failedOrders = 0;
    state.orderNumber = 0;
    state.customer = null;
    state.order = null;
    state.customerBusy = false;
    state.machineState = "EMPTY";
    state.currentIceCream = { base: null, flavor: null, topping: "none" };
    state.lastFrameTs = 0;
    state.lastTickSec = null;
    state.patienceWarned = false;
    customerActor.className = "";
    orderUiGroup.classList.add("hidden-bubble");
    pourStreamBox.classList.remove("pouring");
    clearDropHighlights();

    levelTimerText.textContent = formatMMSS(LVL.levelDurationSeconds);
    levelTimerBox.classList.remove("urgent");
    starBarFill.style.width = "0%";
    ordersCountBadge.textContent = I18N.S('orders', { done: 0, total: LVL.maxOrdersForThreeStars });
    starSlotEls.forEach(slot => {
      slot.classList.remove("unlocked");
      slot.querySelector("img").src = CFG.ui.starEmpty;
    });
    patienceHeartImg.src = CFG.ui.hearts.happy;
    patienceBox.dataset.mood = "happy";
    patienceBanners.forEach(b => b.classList.toggle("on", b.dataset.mood === "happy"));
    renderActiveIceCream();

    spawnNextCustomer();
    state.rafId = requestAnimationFrame(gameLoop);
  }

  function finishLevel(won) {
    state.mode = "ENDED";
    cancelAnimationFrame(state.rafId);

    if (won && state.starsEarned >= 1) {
      const earned = state.starsEarned;
      if (Scoops.WinPopup) {
        Scoops.WinPopup.show(
          activeLevelId,
          earned,
          function onNext(info) {
            if (info.isLast || info.nextLevel == null) {
              goToLevelSelect(`?completed=${activeLevelId}&stars=${earned}`);
            } else {
              window.location.href = I18N.withLang("game.html?level=" + encodeURIComponent(info.nextLevel));
            }
          },
          function onClose() {
            goToLevelSelect(`?completed=${activeLevelId}&stars=${earned}`);
          }
        );
      } else {
        SFX.win();
        goToLevelSelect(`?completed=${activeLevelId}&stars=${earned}`);
      }
    } else {
      if (losePopup) {
        losePopup.show(activeLevelId);
      } else {
        SFX.lose();
        goToLevelSelect();
      }
    }
  }

  function syncMuteButton() {
    btnMuteHud.classList.toggle("is-muted", !!SFX.muted);
  }

  // ---------------- Bind Events & Boot ----------------
  btnBack.addEventListener("click", () => goToLevelSelect());
  btnMuteHud.addEventListener("click", () => {
    SFX.toggleMute();
    if (Scoops.Audio) Scoops.Audio.setMuted(SFX.muted);
    syncMuteButton();
    if (!SFX.muted) SFX.click();
  });

  buildStations();
  syncMuteButton();
  startLevel();
})();
