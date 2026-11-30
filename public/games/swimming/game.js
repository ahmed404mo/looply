// ========================================================
// Swimming Girl - Ultra Modern Edition
// Built with custom high-res assets, retina/DPI support,
// seamless parallax animated looping background,
// procedural caustics & dynamic realistic pool water simulation,
// and full screen responsiveness.
// ========================================================
(function () {
    'use strict';

    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    // Language: the island room passes ?lang=ar for Arabic explorers.
    const LANG = new URLSearchParams(location.search).get('lang') === 'ar' ? 'ar' : 'en';
    const STR = {
        en: { finish: 'FINISH', boost: 'BOOST (Space)', title: 'Swimming Girl', selectLevel: 'SELECT LEVEL', paused: 'GAME PAUSED', level: 'Level ' },
        ar: { finish: 'النهاية', boost: 'انطلاق (مسافة)', title: 'فتاة السباحة', selectLevel: 'اختار المستوى', paused: 'إيقاف مؤقت', level: 'المستوى ' },
    }[LANG];
    if (LANG === 'ar') document.documentElement.lang = 'ar';
    const TAU = Math.PI * 2;

    // Fixed virtual logical height; virtual width adapts dynamically to screen aspect ratio
    const V_HEIGHT = 720;
    let V_WIDTH = 1280;
    let renderScale = 1;

    // Helper for rounded rectangles (Polyfill)
    if (!CanvasRenderingContext2D.prototype.roundRect) {
        CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
            r = Array.isArray(r) ? r[0] : (typeof r === 'number' ? r : 0);
            r = Math.min(r, w / 2, h / 2);
            this.moveTo(x + r, y);
            this.arcTo(x + w, y, x + w, y + h, r);
            this.arcTo(x + w, y + h, x, y + h, r);
            this.arcTo(x, y + h, x, y, r);
            this.arcTo(x, y + w, x, y, r);
            this.closePath();
        };
    }

    // ---------------- Modern Color Palette ----------------
    const FONT = '"Poppins", "Segoe UI", system-ui, -apple-system, sans-serif';
    const C = {
        navy: '#0a1f44', navyDeep: '#06142e',
        aqua: '#22d3ee', aquaSoft: '#8be9ff', aquaDeep: '#0284c7',
        pink: '#ff5c93', pinkDeep: '#ff2e7a',
        gold: '#ffc83d', goldDeep: '#ffa21a',
        white: '#ffffff', muted: 'rgba(255,255,255,0.78)', faint: 'rgba(255,255,255,0.52)'
    };

    // ---------------- Modern Assets Manifest from Files Folder ----------------
    const FILES = 'assets/Files/';
    const F_UI = FILES + 'ui swim game/';
    const F_POOL = FILES + 'top and butom pool/';
    const F_LEVEL = FILES + 'level select/';
    const H = 'assets/hd/';

    const ASSETS = {
        top1: F_POOL + 'bg_top_crop.png',
        top2: F_POOL + 'bg_top_2_crop.png',
        top3: F_POOL + 'bg_top_3_crop.png',
        bottom_deck: F_POOL + 'bg_buttom_crop.png',
        level_bg: F_LEVEL + 'Gemini_Generated_Image_t0j85it0j85it0j8.jpg',
        level_title: F_UI + 'level_title.png',
        level1_card: F_LEVEL + 'level1_transparent_crop.png',
        level2_card: F_LEVEL + 'level2_transparent_crop.png',
        level3_card: F_LEVEL + 'level3_transparent_crop.png',
        level1_card_gray: F_LEVEL + 'level1_transparent_crop_gray.png',
        level2_card_gray: F_LEVEL + 'level2_transparent_crop_gray.png',
        level3_card_gray: F_LEVEL + 'level3_transparent_crop_gray.png',
        blue_arrow: F_LEVEL + 'blue_arrow_transparent_crop.png',
        win_panel: F_UI + 'win_panlle.png',
        lose_panel: F_UI + 'lose_panle.png',
        star_bar: F_UI + 'star_bar.png',
        golden_star: F_UI + 'golden_star.png',
        gray_star: F_UI + 'gray_star.png',
        next_btn: F_UI + 'next_btn.png',
        retry_btn: F_UI + 'retry_btn.png',
        levels_btn: F_UI + 'leves_btn.png',
        obs_ring: F_UI + 'obs_ring.png',
        obs_duck: F_UI + 'obs_duck.png',
        obs_unicorn: F_UI + 'obs_unicorn.png',
        obs_greenring: F_UI + 'obs_greenring.png',
        obs_ball: F_UI + 'obs_ball.png',
        finish_strip: F_UI + 'finish_strip.png',

        // Asset Icons from Files Folder
        logo: F_UI + 'logo.png',
        play_btn: F_UI + 'crop_play.png',
        pause_icon: F_UI + 'crop_pause.png',
        sound_icon: F_UI + 'sound.png',
        sound_mute_icon: F_UI + 'sound-mute.png',
        retry_icon: F_UI + 'retry.png',
        boost_icon: F_UI + 'boost.png',
        shield_icon: F_UI + 'shield.png',
        star_icon: F_UI + 'star.png',
        score_card: F_UI + 'crop_score.png',
        tut_down: F_UI + 'tut_down.png',
        tut_up: F_UI + 'tut_up.png',
        tut_shield: F_UI + 'tut_shield.png',
        tut_boost: F_UI + 'tut_boost.png',
        tut_next: F_UI + 'tut_next.png'
    };

    const SWIM_FRAMES = 9, FAST_FRAMES = 8;
    for (let i = 0; i < SWIM_FRAMES; i++) ASSETS['swim' + i] = H + 'swim_' + i + '.png';
    for (let i = 0; i < FAST_FRAMES; i++) ASSETS['fast' + i] = H + 'fast_' + i + '.png';

    const RIVAL_PATH = 'assets/rival/';
    const RIVAL_FRAMES = 30;
    for (let i = 0; i < RIVAL_FRAMES; i++) ASSETS['rival' + i] = RIVAL_PATH + 'rival_' + i + '.png';

    // ---------------- Asset Loader & Mipmap Pipeline ----------------
    const images = {};
    const mipmaps = {};

    function buildMips(img) {
        const chain = [img];
        let cur = img;
        while (cur.width > 64 && cur.height > 64) {
            const next = document.createElement('canvas');
            next.width = Math.max(1, Math.floor(cur.width / 2));
            next.height = Math.max(1, Math.floor(cur.height / 2));
            const c = next.getContext('2d');
            c.imageSmoothingEnabled = true;
            c.imageSmoothingQuality = 'high';
            c.drawImage(cur, 0, 0, next.width, next.height);
            chain.push(next);
            cur = next;
        }
        return chain;
    }

    function pickMip(key, targetW) {
        const chain = mipmaps[key];
        if (!chain || chain.length <= 1) return images[key];
        const screenPx = Math.max(1, targetW * renderScale);
        for (let i = 0; i < chain.length; i++) {
            if (chain[i].width <= screenPx * 1.5 || i === chain.length - 1) return chain[i];
        }
        return chain[0];
    }

    function drawSprite(key, x, y, w, h) {
        const src = pickMip(key, w);
        if (!src) return;
        ctx.drawImage(src, x, y, w, h);
    }

    function loadAssets(resolve) {
        const keys = Object.keys(ASSETS);
        let loaded = 0;
        if (keys.length === 0) return resolve();
        keys.forEach(k => {
            const img = new Image();
            img.src = ASSETS[k];
            img.onload = () => {
                images[k] = img;
                try { mipmaps[k] = buildMips(img); } catch (e) { mipmaps[k] = [img]; }
                if (++loaded === keys.length) resolve();
            };
            img.onerror = () => {
                if (k === 'logo') {
                    const attempts = parseInt(img.getAttribute('data-attempt') || '0', 10);
                    const fallbacks = [
                        'assets/logo.png',
                        'assets/logo.jpg',
                        F_UI + 'logo.png',
                        F_UI + 'logo.jpg'
                    ];
                    if (attempts < fallbacks.length) {
                        img.setAttribute('data-attempt', (attempts + 1).toString());
                        img.src = fallbacks[attempts];
                        return;
                    }
                }
                console.warn('Failed to load asset:', k, ASSETS[k]);
                if (++loaded === keys.length) resolve();
            };
        });
    }

    // ---------------- Full Screen & Responsive Resolution ----------------
    function resizeCanvas() {
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
        const cssW = Math.max(320, rect.width || window.innerWidth);
        const cssH = Math.max(320, rect.height || window.innerHeight);

        // Calculate dynamic logical width so the entire screen is covered edge-to-edge
        V_WIDTH = Math.max(1280, Math.round(V_HEIGHT * (cssW / cssH)));

        const targetW = Math.max(2, Math.round(cssW * dpr));
        const targetH = Math.max(2, Math.round(cssH * dpr));

        if (canvas.width !== targetW || canvas.height !== targetH) {
            canvas.width = targetW;
            canvas.height = targetH;
        }
        renderScale = canvas.height / V_HEIGHT;
    }

    if (window.ResizeObserver) new ResizeObserver(resizeCanvas).observe(canvas);
    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('orientationchange', () => setTimeout(resizeCanvas, 100));
    document.addEventListener('fullscreenchange', () => setTimeout(resizeCanvas, 50));
    document.addEventListener('webkitfullscreenchange', () => setTimeout(resizeCanvas, 50));
    resizeCanvas();

    // ---------------- Pool Layout ----------------
    const WATER_TOP = 220;       // horizon where sky & resort meet pool water
    const WATER_BOTTOM = 615;    // poolside deck bottom edge
    const LANE_H = (WATER_BOTTOM - WATER_TOP) / 3; // ~131.6px
    const LANES = [
        { y: WATER_TOP + LANE_H * 0.5 },
        { y: WATER_TOP + LANE_H * 1.5 },
        { y: WATER_TOP + LANE_H * 2.5 }
    ];
    const DIVIDERS = [WATER_TOP, WATER_TOP + LANE_H, WATER_TOP + LANE_H * 2, WATER_BOTTOM];
    const PX_PER_METER = 24;

    // ---------------- Levels & Progress ----------------
    const LEVELS = [
        { goal: 500,  baseSpeed: 320, maxSpeed: 540, spawn: 1.8,  minSpawn: 1.15, doubleChance: 0.35, top: 'top1' },
        { goal: 800,  baseSpeed: 360, maxSpeed: 600, spawn: 1.6,  minSpawn: 1.0,  doubleChance: 0.6,  top: 'top2' },
        { goal: 1200, baseSpeed: 400, maxSpeed: 680, spawn: 1.45, minSpawn: 0.9,  doubleChance: 0.8,  top: 'top3' }
    ];

    const SAVE_KEY = 'swim_progress_v5';
    function loadProgress() {
        try {
            // Delete all previous save states completely so old progress is purged
            ['swim_progress', 'swim_progress_v1', 'swim_progress_v2', 'swim_progress_v3', 'swim_progress_v4'].forEach(k => {
                localStorage.removeItem(k);
            });
            const p = JSON.parse(localStorage.getItem(SAVE_KEY));
            if (p && Array.isArray(p.stars)) {
                return {
                    unlocked: 1, // Strictly only Level 1 is open
                    stars: [p.stars[0] || 0, 0, 0]
                };
            }
        } catch (e) { /* ignore */ }
        return { unlocked: 1, stars: [0, 0, 0] };
    }
    function saveProgress() {
        try {
            localStorage.setItem(SAVE_KEY, JSON.stringify({
                unlocked: 1,
                stars: [progress.stars[0] || 0, 0, 0]
            }));
        } catch (e) { /* ignore */ }
    }
    const progress = loadProgress();

    // Reset progress utility callable from console anytime
    window.resetGameProgress = function() {
        try {
            for (let v = 1; v <= 5; v++) localStorage.removeItem('swim_progress_v' + v);
            localStorage.removeItem('swim_progress');
        } catch (e) {}
        progress.unlocked = 1;
        progress.stars = [0, 0, 0];
        saveProgress();
        console.log('Game progress reset: Level 1 is the only unlocked level.');
    };

    // ---------------- State ----------------
    let state = 'MENU';
    let currentLevel = 0;
    let gameTime = 0;
    const sound = window.soundManager;
    const mouse = { x: -1, y: -1, down: false };
    let panelT = 0;
    let introTimer = 0;
    let lockShake = [0, 0, 0];
    let resultStars = 0;
    let tutorialStep = 0;
    let activeTutorial = null;
    let tutorialWaitAction = null;

    // ---------------- Drawing & UI Primitives ----------------
    function shadow(color, blur = 16, y = 4) {
        ctx.shadowColor = color;
        ctx.shadowBlur = blur;
        ctx.shadowOffsetY = y;
    }
    function noShadow() {
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;
    }
    function rr(x, y, w, h, r = 16) {
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, r);
    }
    function easeOutBack(x) {
        const c1 = 1.70158, c3 = c1 + 1;
        return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
    }
    function setFont(size, weight = 700) {
        ctx.font = `${weight} ${size}px ${FONT}`;
    }
    function text(str, x, y, size = 24, fill = '#ffffff', opts = {}) {
        ctx.save();
        setFont(size, opts.weight || 700);
        ctx.textAlign = opts.align || 'center';
        ctx.textBaseline = opts.baseline || 'middle';
        if (opts.alpha !== undefined) ctx.globalAlpha *= opts.alpha;
        if (opts.shadow) shadow(opts.shadowColor || 'rgba(0,0,0,0.45)', opts.shadowBlur || 14, opts.shadowY || 3);
        ctx.fillStyle = fill;
        ctx.fillText(str, x, y);
        ctx.restore();
    }

    // Modern glass card
    function glass(x, y, w, h, r = 24, opts = {}) {
        ctx.save();
        if (opts.shadow !== false) shadow('rgba(0, 15, 45, 0.45)', 32, 12);
        const g = ctx.createLinearGradient(x, y, x, y + h);
        g.addColorStop(0, opts.bgTop || 'rgba(12, 34, 76, 0.88)');
        g.addColorStop(1, opts.bgBot || 'rgba(6, 18, 44, 0.94)');
        ctx.fillStyle = g;
        rr(x, y, w, h, r);
        ctx.fill();
        noShadow();
        ctx.lineWidth = 1.5;
        const b = ctx.createLinearGradient(x, y, x + w, y + h);
        b.addColorStop(0, 'rgba(255, 255, 255, 0.35)');
        b.addColorStop(0.5, 'rgba(34, 211, 238, 0.25)');
        b.addColorStop(1, 'rgba(255, 255, 255, 0.1)');
        ctx.strokeStyle = b;
        ctx.stroke();
        ctx.restore();
    }

    // ---------------- Interactive Button System ----------------
    let buttons = [];
    let prevButtons = [];

    function registerButton(id, x, y, w, h, opts = {}) {
        buttons.push({ id, x, y, w, h, ...opts });
    }
    function hit(id) {
        for (const b of prevButtons) {
            if (b.id === id && mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= b.y && mouse.y <= b.y + b.h) {
                return true;
            }
        }
        return false;
    }
    function hovered(id) {
        return hit(id);
    }

    // Modern Image Button with smooth hover scale and shadow
    function imageButton(id, imgKey, cx, cy, w, h) {
        const hov = hovered(id);
        const sc = hov ? 1.07 : 1.0;
        const dw = w * sc, dh = h * sc;
        const x = cx - dw / 2, y = cy - dh / 2;

        ctx.save();
        if (hov) shadow('rgba(34, 211, 238, 0.55)', 22, 6);
        else shadow('rgba(0, 10, 30, 0.35)', 12, 4);
        drawSprite(imgKey, x, y, dw, dh);
        noShadow();
        ctx.restore();

        registerButton(id, cx - w / 2, cy - h / 2, w, h);
    }

    // Modern Pill Button (for menus / dialogs)
    function pillButton(id, label, iconFn, cx, cy, w, h, kind = 'primary', opts = {}) {
        const hov = hovered(id);
        const sc = hov ? 1.04 : 1.0;
        const dw = w * sc, dh = h * sc;
        const x = cx - dw / 2, y = cy - dh / 2;
        const r = dh / 2;

        ctx.save();
        if (kind === 'primary') {
            shadow(hov ? 'rgba(255, 92, 147, 0.65)' : 'rgba(255, 46, 122, 0.4)', hov ? 24 : 14, 6);
            const g = ctx.createLinearGradient(x, y, x, y + dh);
            g.addColorStop(0, hov ? '#ff7aa8' : C.pink);
            g.addColorStop(1, hov ? '#ff3d85' : C.pinkDeep);
            ctx.fillStyle = g;
            rr(x, y, dw, dh, r); ctx.fill();
            noShadow();
            ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)'; ctx.stroke();
        } else {
            shadow('rgba(0, 0, 0, 0.3)', 12, 4);
            ctx.fillStyle = hov ? 'rgba(255, 255, 255, 0.22)' : 'rgba(255, 255, 255, 0.14)';
            rr(x, y, dw, dh, r); ctx.fill();
            noShadow();
            ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)'; ctx.stroke();
        }

        const fontSize = opts.fontSize || Math.round(h * 0.42);
        setFont(fontSize, 800);
        const textW = ctx.measureText(label).width;
        const hasIcon = typeof iconFn === 'function';
        const gap = 12, iconSz = Math.round(dh * 0.44);
        const totalW = textW + (hasIcon ? iconSz + gap : 0);
        const startX = cx - totalW / 2;

        if (hasIcon) {
            iconFn(startX + iconSz / 2, cy, iconSz, '#ffffff');
            text(label, startX + iconSz + gap + textW / 2, cy, fontSize, '#ffffff', { weight: 800 });
        } else {
            text(label, cx, cy, fontSize, '#ffffff', { weight: 800 });
        }
        ctx.restore();

        registerButton(id, cx - w / 2, cy - h / 2, w, h);
    }

    // Vector Icon Helpers
    const ic = {
        play(cx, cy, sz, col = '#ffffff') {
            ctx.save();
            ctx.fillStyle = col;
            ctx.beginPath();
            const r = sz * 0.45;
            ctx.moveTo(cx - r * 0.7, cy - r);
            ctx.lineTo(cx + r * 1.1, cy);
            ctx.lineTo(cx - r * 0.7, cy + r);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        },
        retry(cx, cy, sz, col = '#ffffff') {
            ctx.save();
            ctx.strokeStyle = col; ctx.lineWidth = sz * 0.16; ctx.lineCap = 'round';
            const r = sz * 0.35;
            ctx.beginPath();
            ctx.arc(cx, cy, r, -Math.PI * 0.8, Math.PI * 0.85);
            ctx.stroke();
            ctx.fillStyle = col;
            const ex = cx + Math.cos(Math.PI * 0.85) * r;
            const ey = cy + Math.sin(Math.PI * 0.85) * r;
            ctx.beginPath();
            ctx.moveTo(ex, ey); ctx.lineTo(ex - sz * 0.25, ey - sz * 0.05); ctx.lineTo(ex - sz * 0.08, ey + sz * 0.25);
            ctx.closePath(); ctx.fill();
            ctx.restore();
        },
        grid(cx, cy, sz, col = '#ffffff') {
            ctx.save();
            ctx.fillStyle = col;
            const s = sz * 0.26, g = sz * 0.1;
            for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
                rr(cx - s - g / 2 + c * (s + g), cy - s - g / 2 + r * (s + g), s, s, 3);
                ctx.fill();
            }
            ctx.restore();
        },
        sound(cx, cy, sz, muted = false, col = '#ffffff') {
            ctx.save();
            ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = sz * 0.12; ctx.lineCap = 'round';
            const r = sz * 0.35;
            ctx.beginPath();
            ctx.moveTo(cx - r, cy - r * 0.4); ctx.lineTo(cx - r * 0.3, cy - r * 0.4);
            ctx.lineTo(cx + r * 0.3, cy - r * 0.8); ctx.lineTo(cx + r * 0.3, cy + r * 0.8);
            ctx.lineTo(cx - r * 0.3, cy + r * 0.4); ctx.lineTo(cx - r, cy + r * 0.4);
            ctx.closePath(); ctx.fill();
            if (muted) {
                ctx.strokeStyle = C.pink; ctx.lineWidth = sz * 0.15;
                ctx.beginPath();
                ctx.moveTo(cx + r * 0.5, cy - r * 0.5); ctx.lineTo(cx + r * 1.1, cy + r * 0.5);
                ctx.stroke();
            } else {
                ctx.beginPath();
                ctx.arc(cx + r * 0.2, cy, r * 0.5, -0.6, 0.6);
                ctx.stroke();
                ctx.beginPath();
                ctx.arc(cx + r * 0.2, cy, r * 0.85, -0.7, 0.7);
                ctx.stroke();
            }
            ctx.restore();
        },
        fullscreen(cx, cy, sz, col = '#ffffff') {
            ctx.save();
            ctx.strokeStyle = col; ctx.lineWidth = sz * 0.14; ctx.lineCap = 'round';
            const r = sz * 0.36, arm = sz * 0.22;
            ctx.beginPath();
            ctx.moveTo(cx - r, cy - r + arm); ctx.lineTo(cx - r, cy - r); ctx.lineTo(cx - r + arm, cy - r);
            ctx.moveTo(cx + r - arm, cy - r); ctx.lineTo(cx + r, cy - r); ctx.lineTo(cx + r, cy - r + arm);
            ctx.moveTo(cx - r, cy + r - arm); ctx.lineTo(cx - r, cy + r); ctx.lineTo(cx - r + arm, cy + r);
            ctx.moveTo(cx + r - arm, cy + r); ctx.lineTo(cx + r, cy + r); ctx.lineTo(cx + r, cy + r - arm);
            ctx.stroke();
            ctx.restore();
        },
        pause(cx, cy, sz, col = '#ffffff') {
            ctx.save();
            ctx.fillStyle = col;
            const w = sz * 0.18, h = sz * 0.6, g = sz * 0.12;
            rr(cx - g - w, cy - h / 2, w, h, 3); ctx.fill();
            rr(cx + g, cy - h / 2, w, h, 3); ctx.fill();
            ctx.restore();
        },
        bolt(cx, cy, sz, col = '#ffffff') {
            ctx.save();
            ctx.fillStyle = col;
            const r = sz * 0.45;
            ctx.beginPath();
            ctx.moveTo(cx + r * 0.1, cy - r); ctx.lineTo(cx - r * 0.6, cy + r * 0.05);
            ctx.lineTo(cx - r * 0.05, cy + r * 0.05); ctx.lineTo(cx - r * 0.2, cy + r);
            ctx.lineTo(cx + r * 0.6, cy - r * 0.05); ctx.lineTo(cx + r * 0.05, cy - r * 0.05);
            ctx.closePath(); ctx.fill();
            ctx.restore();
        },
        shield(cx, cy, sz, col = '#ffffff') {
            ctx.save();
            ctx.fillStyle = col;
            const r = sz * 0.45;
            ctx.beginPath();
            ctx.moveTo(cx, cy - r);
            ctx.lineTo(cx + r * 0.85, cy - r * 0.6);
            ctx.quadraticCurveTo(cx + r * 0.85, cy + r * 0.3, cx, cy + r);
            ctx.quadraticCurveTo(cx - r * 0.85, cy + r * 0.3, cx - r * 0.85, cy - r * 0.6);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        },
        lock(cx, cy, sz, col = '#ffffff') {
            ctx.save();
            ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = sz * 0.12;
            const w = sz * 0.52, h = sz * 0.4, sh = sz * 0.32;
            rr(cx - w / 2, cy - h / 2 + sz * 0.12, w, h, 5); ctx.fill();
            ctx.beginPath();
            ctx.arc(cx, cy - h / 2 + sz * 0.12, sh * 0.5, Math.PI, 0);
            ctx.stroke();
            ctx.restore();
        }
    };

    function isFullscreen() {
        return !!(document.fullscreenElement || document.webkitFullscreenElement);
    }

    function iconButton(id, iconName, cx, cy, sz = 60, opts = {}) {
        const hov = hovered(id);
        const sc = hov ? 1.15 : 1.0;
        const curSz = sz * sc;
        const r = sz / 2;

        ctx.save();
        if (hov) {
            shadow('rgba(34, 211, 238, 0.85)', 24, 4);
        } else {
            shadow('rgba(0, 10, 30, 0.55)', 14, 3);
        }

        if (iconName === 'sound') {
            const key = sound.muted ? 'sound_mute_icon' : 'sound_icon';
            if (images[key]) {
                drawSprite(key, cx - curSz / 2, cy - curSz / 2, curSz, curSz);
            } else {
                ic.sound(cx, cy, curSz * 0.72, sound.muted);
            }
        } else if (iconName === 'pause') {
            if (images['pause_icon']) {
                drawSprite('pause_icon', cx - curSz / 2, cy - curSz / 2, curSz, curSz);
            } else {
                ic.pause(cx, cy, curSz * 0.68);
            }
        } else if (iconName === 'retry') {
            if (images['retry_icon']) {
                drawSprite('retry_icon', cx - curSz / 2, cy - curSz / 2, curSz, curSz);
            } else {
                ic.retry(cx, cy, curSz * 0.72);
            }
        } else if (iconName === 'boost' || iconName === 'bolt') {
            if (images['boost_icon']) {
                drawSprite('boost_icon', cx - curSz / 2, cy - curSz / 2, curSz, curSz);
            } else {
                ic.bolt(cx, cy, curSz * 0.72, C.gold);
            }
        } else if (iconName === 'fs') {
            ic.fullscreen(cx, cy, curSz * 0.68);
        }
        noShadow();
        ctx.restore();

        registerButton(id, cx - r, cy - r, sz, sz);
    }

    // ---------------- Player Swimmer ----------------
    const player = {
        lane: 1, x: 230, y: LANES[1].y, targetY: LANES[1].y, baseX: 230, targetX: 230,
        width: 175, height: 116, rotation: 0, targetRotation: 0,
        animFrame: 0, animTimer: 0, isBoosting: false, boostFuel: 70,
        hasShield: false, shieldPulse: 0, invincibleTime: 0, wakeTimer: 0,

        reset() {
            this.lane = 1; this.x = 230; this.y = LANES[1].y; this.targetY = LANES[1].y;
            this.baseX = 230; this.targetX = 230; this.rotation = 0; this.targetRotation = 0;
            this.animFrame = 0; this.animTimer = 0; this.isBoosting = false; this.boostFuel = 70;
            this.hasShield = false; this.shieldPulse = 0; this.invincibleTime = 0;
        },
        moveLane(dir) { this.setLane(this.lane + dir); },
        setLane(idx) {
            if (idx < 0 || idx >= LANES.length || idx === this.lane) return;
            const dir = idx > this.lane ? 1 : -1;
            if (tutorialWaitAction === 'down' && dir > 0) {
                tutorialWaitAction = null;
                tutorialStep++;
            } else if (tutorialWaitAction === 'up' && dir < 0) {
                tutorialWaitAction = null;
                tutorialStep++;
            }
            this.lane = idx;
            this.targetY = LANES[idx].y;
            this.targetRotation = dir * 0.22;
            sound.playSplash();
            spawnSplashBurst(this.x + 30, this.y, 22);
            spawnRipple(this.x, this.y, 35, 1.4);
        },
        update(dt) {
            this.y += (this.targetY - this.y) * Math.min(1, 14 * dt);
            this.x += (this.targetX - this.x) * Math.min(1, 10 * dt);
            this.targetRotation += (0 - this.targetRotation) * Math.min(1, 6 * dt);
            this.rotation += (this.targetRotation - this.rotation) * Math.min(1, 15 * dt);

            if (this.isBoosting) {
                this.boostFuel -= 28 * dt;
                if (this.boostFuel <= 0) { this.boostFuel = 0; this.isBoosting = false; }
            } else {
                this.boostFuel = Math.min(100, this.boostFuel + 5 * dt);
            }
            if (this.invincibleTime > 0) this.invincibleTime -= dt;

            const fps = this.isBoosting ? 16 : 9;
            this.animTimer += dt;
            if (this.animTimer >= 1.0 / fps) {
                this.animTimer = 0;
                const totalFrames = this.isBoosting ? FAST_FRAMES : SWIM_FRAMES;
                this.animFrame = (this.animFrame + 1) % totalFrames;
                if (this.animFrame === 1 && !this.isBoosting) {
                    sound.playStroke();
                    spawnRipple(this.x + 30, this.y - 10, 20, 1.0);
                }
            }

            this.wakeTimer += dt;
            if (this.wakeTimer >= (this.isBoosting ? 0.025 : 0.07)) {
                this.wakeTimer = 0;
                spawnBubble(this.x - this.width * 0.44, this.y + 12 + (Math.random() * 16 - 8), this.isBoosting);
                spawnWakeFoam(this.x - this.width * 0.36, this.y + 16, this.isBoosting);
            }
            this.shieldPulse += dt * 4;
        },
        draw() {
            if (this.invincibleTime > 0 && Math.floor(Date.now() / 80) % 2 === 0) return;
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation);

            // Realistic underwater soft body shadow
            ctx.fillStyle = 'rgba(0, 30, 75, 0.28)';
            ctx.beginPath();
            ctx.ellipse(0, 26, this.width * 0.42, 16, 0, 0, TAU);
            ctx.fill();

            drawPlayerFrame(this.isBoosting, this.animFrame, 0, 0, this.width, this.height);

            // Super Boost Speed lines & water cavitation effect
            if (this.isBoosting) {
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
                ctx.lineWidth = 3.5; ctx.lineCap = 'round';
                ctx.beginPath();
                for (let i = 0; i < 5; i++) {
                    const ly = -this.height * 0.35 + i * (this.height * 0.18);
                    ctx.moveTo(-this.width * 0.5 - Math.random() * 25, ly);
                    ctx.lineTo(-this.width * 0.85 - Math.random() * 60, ly);
                }
                ctx.stroke();
            }

            // Shield Bubble
            if (this.hasShield) {
                const rad = Math.max(this.width, this.height) * 0.62 + Math.sin(this.shieldPulse) * 4;
                const grad = ctx.createRadialGradient(-10, -10, rad * 0.2, 0, 0, rad);
                grad.addColorStop(0, 'rgba(180, 240, 255, 0.08)');
                grad.addColorStop(0.75, 'rgba(80, 210, 255, 0.3)');
                grad.addColorStop(1, 'rgba(255, 255, 255, 0.85)');
                ctx.fillStyle = grad;
                ctx.beginPath(); ctx.arc(0, 0, rad, 0, TAU); ctx.fill();
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)'; ctx.lineWidth = 2.5; ctx.stroke();
            }
            ctx.restore();
        }
    };

    // The swimmer is drawn half-submerged: upper body above the surface,
    // lower body under a tinted, gently refracting layer of water.
    const subCv = document.createElement('canvas');
    const subCtx = subCv.getContext('2d');
    const WATERLINE = 0.62;      // fraction of sprite height where the surface cuts the swimmer
    function drawPlayerFrame(fast, frame, cx, cy, w, h) {
        const key = (fast ? 'fast' : 'swim') + (frame % (fast ? FAST_FRAMES : SWIM_FRAMES));
        const src = pickMip(key, w);
        if (!src) return;
        const sc = Math.max(1, renderScale), pad = 24, t = gameTime;
        const cw = Math.ceil((w + pad * 2) * sc), ch = Math.ceil(h * sc);
        if (subCv.width !== cw || subCv.height !== ch) { subCv.width = cw; subCv.height = ch; }
        const o = subCtx;
        o.setTransform(1, 0, 0, 1, 0, 0);
        o.globalCompositeOperation = 'source-over';
        o.clearRect(0, 0, cw, ch);
        o.setTransform(sc, 0, 0, sc, 0, 0);

        const wl = h * WATERLINE;
        const wlAt = x => wl + Math.sin(x * 0.09 + t * 4) * 1.6 + Math.sin(x * 0.21 - t * 2.4) * 0.8;

        // above the surface: crisp
        o.save(); o.beginPath(); o.rect(0, 0, w + pad * 2, wl + 2); o.clip();
        o.drawImage(src, pad, 0, w, h); o.restore();

        // below the surface: refracted in thin slices
        const k = src.height / h, sl = 3;
        for (let y = wl; y < h; y += sl) {
            const d = (y - wl) / (h - wl);
            const off = Math.sin(y * 0.22 + t * 5) * (1.0 + d * 2.4);
            o.drawImage(src, 0, y * k, src.width, Math.min(sl, h - y) * k, pad + off, y, w, Math.min(sl, h - y) + 0.6);
        }

        // water tint over the submerged part only
        o.globalCompositeOperation = 'source-atop';
        o.beginPath(); o.moveTo(0, wlAt(0));
        for (let x = 0; x <= w + pad * 2; x += 6) o.lineTo(x, wlAt(x));
        o.lineTo(w + pad * 2, h + 2); o.lineTo(0, h + 2); o.closePath();
        const tg = o.createLinearGradient(0, wl, 0, h);
        tg.addColorStop(0, 'rgba(20,125,205,0.60)');
        tg.addColorStop(0.5, 'rgba(10,95,180,0.74)');
        tg.addColorStop(1, 'rgba(6,60,140,0.86)');
        o.fillStyle = tg; o.fill();
        // bright refraction band right under the surface
        const bg = o.createLinearGradient(0, wl - 2, 0, wl + 14);
        bg.addColorStop(0, 'rgba(170,235,255,0.22)'); bg.addColorStop(1, 'rgba(200,245,255,0)');
        o.fillStyle = bg; o.fillRect(0, wl - 2, w + pad * 2, 16);
        o.globalCompositeOperation = 'source-over';

        ctx.drawImage(subCv, cx - w / 2 - pad, cy - h / 2, w + pad * 2, h);

        // surface line, foam and ripples hugging the body
        const wy = cy - h / 2;
        const x0 = cx - w * 0.62, x1 = cx + w * 0.62;
        ctx.save();
        const lg = ctx.createLinearGradient(x0, 0, x1, 0);
        lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.18, 'rgba(255,255,255,0.62)');
        lg.addColorStop(0.82, 'rgba(255,255,255,0.62)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.strokeStyle = lg; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
        ctx.beginPath();
        for (let x = x0; x <= x1; x += 6) {
            const y = wy + wlAt(x - cx + w / 2 + pad);
            if (x === x0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(cx, wy + wl + 2, w * 0.58 + Math.sin(t * 3) * 3, 9, 0, 0, TAU);
        ctx.stroke();
        ctx.restore();
    }

    // ---------------- Competitor / Rival Swimmer System ----------------
    let rivals = [];
    let loseReason = 'OBSTACLE';
    let rivalFinishTimer = 0;

    function initRivals() {
        rivalFinishTimer = 0;
        rivals = [
            {
                id: 1,
                lane: 0, // Top lane
                name: 'Rival 1',
                tagColor: '#f97316', // Vibrant Orange
                x: 215,
                y: LANES[0].y,
                baseY: LANES[0].y,
                avoidOffsetY: 0,
                width: 175,
                height: 102,
                distance: 0,
                speedMultiplier: 0.965,
                surgeTimer: 3.5,
                surgeDuration: 0,
                isSurging: false,
                animTimer: 0,
                animFrame: 0,
                wakeTimer: 0,
                bobOffset: 0,
                rotation: 0,
                hasFinished: false
            },
            {
                id: 2,
                lane: 2, // Bottom lane
                name: 'Rival 2',
                tagColor: '#38bdf8', // Sky Blue
                x: 195,
                y: LANES[2].y,
                baseY: LANES[2].y,
                avoidOffsetY: 0,
                width: 175,
                height: 102,
                distance: 0,
                speedMultiplier: 0.94,
                surgeTimer: 6.0,
                surgeDuration: 0,
                isSurging: false,
                animTimer: 0.35,
                animFrame: 12,
                wakeTimer: 0,
                bobOffset: Math.PI,
                rotation: 0,
                hasFinished: false
            }
        ];
    }

    function getPlayerRank() {
        let rank = 1;
        for (const r of rivals) {
            if (r.distance > distance) rank++;
        }
        return rank;
    }

    function updateRivals(dt) {
        const L = lvl();
        let anyRivalFinishedFirst = false;

        for (const r of rivals) {
            // Speed surge AI (bursts of kicking sprint)
            if (r.isSurging) {
                r.surgeDuration -= dt;
                if (r.surgeDuration <= 0) {
                    r.isSurging = false;
                    r.surgeTimer = 4.5 + Math.random() * 5.0;
                }
            } else {
                r.surgeTimer -= dt;
                if (r.surgeTimer <= 0) {
                    r.isSurging = true;
                    r.surgeDuration = 1.8 + Math.random() * 1.0;
                    spawnSplashBurst(r.x, r.y, 14);
                }
            }

            // Calculate rival swimming speed
            let rSpeed = poolSpeed * r.speedMultiplier;
            if (r.isSurging) rSpeed *= 1.22;
            rSpeed += Math.sin(gameTime * 2.8 + r.bobOffset) * 14;

            // Distance progression
            r.distance += rSpeed * 0.04 * dt;

            // Screen X position mapped geometrically from distance relative to player
            r.x = player.x + (r.distance - distance) * PX_PER_METER;

            // Check if competitor reaches the finish line
            if (r.distance >= L.goal && !r.hasFinished) {
                r.hasFinished = true;
                spawnFloatingText(r.name + ' Crossed Finish!', Math.min(V_WIDTH - 150, Math.max(100, r.x)), r.y - 25, r.tagColor);
                spawnSplashBurst(r.x + 30, r.y, 24);
                sound.playSplash();
            }

            if (r.hasFinished && distance < L.goal) {
                anyRivalFinishedFirst = true;
            }

            // Smooth avoidance if player is in the same lane
            if (player.lane === r.lane && Math.abs(player.x - r.x) < 140) {
                const targetAvoid = (player.y >= r.baseY) ? -18 : 18;
                r.avoidOffsetY += (targetAvoid - r.avoidOffsetY) * Math.min(1, 6 * dt);
            } else {
                r.avoidOffsetY += (0 - r.avoidOffsetY) * Math.min(1, 5 * dt);
            }

            // Natural bobbing and rotation
            r.y = r.baseY + r.avoidOffsetY + Math.sin(gameTime * 3.4 + r.bobOffset) * 3.8;
            r.rotation = Math.sin(gameTime * 3.8 + r.bobOffset) * 0.04;

            // Animation stroke frames
            const fps = r.isSurging ? 34 : 26;
            r.animTimer += dt;
            if (r.animTimer >= 1.0 / fps) {
                r.animTimer = 0;
                r.animFrame = (r.animFrame + 1) % RIVAL_FRAMES;
                if (r.animFrame === 1) {
                    spawnRipple(r.x + 25, r.y - 6, 22, 1.1);
                }
            }

            // Wake foam and bubbles trailing behind rival feet
            r.wakeTimer += dt;
            const wakeInterval = r.isSurging ? 0.04 : 0.085;
            if (r.wakeTimer >= wakeInterval) {
                r.wakeTimer = 0;
                if (r.x > -120 && r.x < V_WIDTH + 120) {
                    spawnBubble(r.x - r.width * 0.44, r.y + 12 + (Math.random() * 14 - 7), r.isSurging);
                    spawnWakeFoam(r.x - r.width * 0.36, r.y + 16, r.isSurging);
                }
            }
        }

        // If a competitor beat the player to the finish line
        if (anyRivalFinishedFirst && state === 'PLAYING') {
            rivalFinishTimer += dt;
            if (rivalFinishTimer >= 1.8) {
                triggerLose('OVERTAKEN');
            }
        }
    }

    // Submerged underwater rendering for competitors: upper body above surface,
    // lower body refracted and tinted in pool water with surface foam crest
    const rivalSubCv = document.createElement('canvas');
    const rivalSubCtx = rivalSubCv.getContext('2d');
    const RIVAL_WATERLINE = 0.44;

    function drawRivalFrame(frameKey, cx, cy, w, h) {
        const src = pickMip(frameKey, w);
        if (!src) return;

        const sc = Math.max(1, renderScale), pad = 24, t = gameTime;
        const cw = Math.ceil((w + pad * 2) * sc), ch = Math.ceil(h * sc);
        if (rivalSubCv.width !== cw || rivalSubCv.height !== ch) {
            rivalSubCv.width = cw;
            rivalSubCv.height = ch;
        }

        const o = rivalSubCtx;
        o.setTransform(1, 0, 0, 1, 0, 0);
        o.globalCompositeOperation = 'source-over';
        o.clearRect(0, 0, cw, ch);
        o.setTransform(sc, 0, 0, sc, 0, 0);

        const wl = h * RIVAL_WATERLINE;
        const wlAt = x => wl + Math.sin(x * 0.09 + t * 4.2) * 1.6 + Math.sin(x * 0.21 - t * 2.4) * 0.8;

        // 1. Above water surface: crisp head, cap and goggles
        o.save();
        o.beginPath();
        o.rect(0, 0, w + pad * 2, wl + 2);
        o.clip();
        o.drawImage(src, pad, 0, w, h);
        o.restore();

        // 2. Below water surface: wave refraction in thin horizontal slices
        const k = src.height / h, sl = 3;
        for (let y = wl; y < h; y += sl) {
            const d = (y - wl) / (h - wl);
            const off = Math.sin(y * 0.22 + t * 5.2) * (1.1 + d * 2.4);
            o.drawImage(src, 0, y * k, src.width, Math.min(sl, h - y) * k, pad + off, y, w, Math.min(sl, h - y) + 0.6);
        }

        // 3. Pool water tint & depth color over the submerged body
        o.globalCompositeOperation = 'source-atop';
        o.beginPath();
        o.moveTo(0, wlAt(0));
        for (let x = 0; x <= w + pad * 2; x += 6) o.lineTo(x, wlAt(x));
        o.lineTo(w + pad * 2, h + 2);
        o.lineTo(0, h + 2);
        o.closePath();

        const tg = o.createLinearGradient(0, wl, 0, h);
        tg.addColorStop(0, 'rgba(20, 125, 205, 0.58)');
        tg.addColorStop(0.5, 'rgba(10, 95, 180, 0.72)');
        tg.addColorStop(1, 'rgba(6, 60, 140, 0.85)');
        o.fillStyle = tg;
        o.fill();

        // 4. Bright refraction band right under the water surface
        const bg = o.createLinearGradient(0, wl - 2, 0, wl + 14);
        bg.addColorStop(0, 'rgba(170, 235, 255, 0.24)');
        bg.addColorStop(1, 'rgba(200, 245, 255, 0)');
        o.fillStyle = bg;
        o.fillRect(0, wl - 2, w + pad * 2, 16);

        o.globalCompositeOperation = 'source-over';

        // Blit submerged canvas to game canvas
        ctx.drawImage(rivalSubCv, cx - w / 2 - pad, cy - h / 2, w + pad * 2, h);

        // 5. Waterline crest, foam and surface ripples hugging the body
        const wy = cy - h / 2;
        const x0 = cx - w * 0.62, x1 = cx + w * 0.62;
        ctx.save();
        const lg = ctx.createLinearGradient(x0, 0, x1, 0);
        lg.addColorStop(0, 'rgba(255, 255, 255, 0)');
        lg.addColorStop(0.18, 'rgba(255, 255, 255, 0.62)');
        lg.addColorStop(0.82, 'rgba(255, 255, 255, 0.62)');
        lg.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.strokeStyle = lg;
        ctx.lineWidth = 1.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let x = x0; x <= x1; x += 6) {
            const y = wy + wlAt(x - cx + w / 2 + pad);
            if (x === x0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(cx, wy + wl + 2, w * 0.56 + Math.sin(t * 3) * 3, 9, 0, 0, TAU);
        ctx.stroke();
        ctx.restore();
    }

    function drawRivals() {
        if (state !== 'PLAYING' && state !== 'PAUSED' && state !== 'WIN' && state !== 'LOSE') return;
        for (const r of rivals) {
            if (r.x < -200 || r.x > V_WIDTH + 200) continue;

            ctx.save();
            ctx.translate(r.x, r.y);
            ctx.rotate(r.rotation);

            // Realistic underwater soft body shadow
            ctx.fillStyle = 'rgba(0, 30, 75, 0.28)';
            ctx.beginPath();
            ctx.ellipse(0, 24, r.width * 0.42, 15, 0, 0, TAU);
            ctx.fill();

            // Surging speed lines & water cavitation effect
            if (r.isSurging) {
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
                ctx.lineWidth = 2.5; ctx.lineCap = 'round';
                ctx.beginPath();
                for (let i = 0; i < 4; i++) {
                    const ly = -r.height * 0.25 + i * (r.height * 0.18);
                    ctx.moveTo(-r.width * 0.5 - Math.random() * 18, ly);
                    ctx.lineTo(-r.width * 0.78 - Math.random() * 40, ly);
                }
                ctx.stroke();
            }

            // Draw animated rival submerged inside the water with realistic refraction & tint
            const frameKey = 'rival' + (r.animFrame % RIVAL_FRAMES);
            drawRivalFrame(frameKey, 0, 0, r.width, r.height);

            // Floating racer name badge
            const badgeW = 76, badgeH = 22;
            const badgeY = -r.height / 2 - 14;
            ctx.fillStyle = 'rgba(6, 18, 44, 0.82)';
            rr(-badgeW / 2, badgeY - badgeH / 2, badgeW, badgeH, 11);
            ctx.fill();
            ctx.lineWidth = 1.4;
            ctx.strokeStyle = r.tagColor;
            ctx.stroke();
            text(r.name, 0, badgeY, 11, '#ffffff', { weight: 800 });

            ctx.restore();
        }
    }

    // ---------------- World Scrolling & Objects ----------------
    let scrollX = 0;
    let poolSpeed = 340;
    let distance = 0;
    let starsCollected = 0;
    let starsMissed = 0;
    let spawnTimer = 0;
    let obstacles = [];
    let items = [];
    let particles = [];
    let confetti = [];
    let ripples = [];
    let floatTexts = [];

    function lvl() { return LEVELS[currentLevel]; }

    function spawnWave() {
        const L = lvl();
        const freeLane = Math.floor(Math.random() * 3);
        const obstacleLanes = [0, 1, 2].filter(l => l !== freeLane);
        const num = Math.random() < L.doubleChance ? 2 : 1;
        obstacleLanes.sort(() => Math.random() - 0.5);

        obstacleLanes.slice(0, num).forEach(laneIdx => {
            const types = ['ring', 'duck', 'unicorn', 'greenring', 'ball'];
            const type = types[Math.floor(Math.random() * types.length)];
            const spins = type === 'ring' || type === 'greenring' || type === 'ball';
            obstacles.push({
                type, lane: laneIdx, x: V_WIDTH + 80, y: LANES[laneIdx].y, baseY: LANES[laneIdx].y,
                size: 104, rotation: 0,
                rotSpeed: spins ? (Math.random() - 0.5) * 1.8 : 0,
                bobOffset: Math.random() * TAU, bobSpeed: 2.4 + Math.random() * 1.8,
                speedMod: (type === 'duck' || type === 'unicorn') ? -35 : 0
            });
        });

        if (Math.random() < 0.85) {
            const r = Math.random();
            let itemType = 'star';
            if (r < 0.08 && !player.hasShield) itemType = 'shield';
            else if (r < 0.22) itemType = 'boost';
            items.push({
                type: itemType, lane: freeLane,
                x: V_WIDTH + 140 + Math.random() * 80, y: LANES[freeLane].y, baseY: LANES[freeLane].y,
                size: itemType === 'star' ? 58 : 60, pulse: 0, bobOffset: Math.random() * TAU
            });
        }
    }

    // ---------------- Dynamic Water Particles & Ripples ----------------
    function spawnBubble(x, y, isBoost) {
        const count = isBoost ? 4 : 2;
        for (let i = 0; i < count; i++) {
            particles.push({
                type: 'bubble', x: x + (Math.random() * 10 - 5), y: y + (Math.random() * 12 - 6),
                vx: -poolSpeed * 0.4 - Math.random() * 60, vy: (Math.random() - 0.5) * 40 - 14,
                radius: Math.random() * (isBoost ? 6 : 4) + 2, alpha: 0.9, decay: 1.0 + Math.random() * 1.3,
                wob: Math.random() * TAU
            });
        }
    }
    // V-shaped foam wake trailing behind the swimmer
    function spawnWakeFoam(x, y, isBoost) {
        const n = isBoost ? 3 : 2;
        for (let i = 0; i < n; i++) {
            const side = i % 2 === 0 ? -1 : 1;
            particles.push({
                type: 'foam', x: x + Math.random() * 8, y: y + side * (4 + Math.random() * 6),
                vx: -poolSpeed * (0.72 + Math.random() * 0.2), vy: side * (16 + Math.random() * (isBoost ? 52 : 32)),
                radius: (isBoost ? 7 : 5) + Math.random() * 4, grow: isBoost ? 30 : 20,
                alpha: isBoost ? 0.8 : 0.6, decay: 0.8 + Math.random() * 0.5, drag: 0.6
            });
        }
    }
    function spawnSplashBurst(x, y, count = 22) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * TAU;
            const speed = 60 + Math.random() * 200;
            particles.push({
                type: 'splash', x, y,
                vx: Math.cos(angle) * speed * 0.85, vy: -Math.abs(Math.sin(angle)) * speed - 40,
                g: 760, radius: 2 + Math.random() * 4, alpha: 1.0, decay: 1.9 + Math.random() * 1.4
            });
        }
        for (let i = 0; i < 6; i++) {
            particles.push({
                type: 'foam', x: x + (Math.random() - 0.5) * 30, y: y + (Math.random() - 0.5) * 12,
                vx: (Math.random() - 0.5) * 70 - poolSpeed * 0.3, vy: (Math.random() - 0.5) * 50,
                radius: 8 + Math.random() * 8, grow: 28, alpha: 0.75, decay: 1.1 + Math.random() * 0.5, drag: 1.4
            });
        }
        spawnRipple(x, y, 30, 1.8);
    }
    function spawnRipple(x, y, radius = 30, maxRadius = 1.5) {
        ripples.push({
            x, y, r: radius * 0.3, maxR: radius * maxRadius,
            alpha: 0.85, decay: 0.85
        });
    }
    function spawnFloatingText(str, x, y, color = '#ffeb3b') {
        floatTexts.push({ text: str, x, y, vy: -55, alpha: 1.0, color });
    }

    function updateParticles(dt) {
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            if (p.g) p.vy += p.g * dt;
            if (p.drag) { const k = Math.max(0, 1 - p.drag * dt); p.vx *= k; p.vy *= k; }
            if (p.grow) p.radius += p.grow * dt;
            if (p.wob !== undefined) p.x += Math.sin(gameTime * 7 + p.wob) * 14 * dt;
            p.x += p.vx * dt; p.y += p.vy * dt; p.alpha -= p.decay * dt;
            if (p.alpha <= 0) particles.splice(i, 1);
        }
        for (let i = ripples.length - 1; i >= 0; i--) {
            const rp = ripples[i];
            rp.r += 65 * dt;
            rp.alpha -= rp.decay * dt;
            if (rp.alpha <= 0) ripples.splice(i, 1);
        }
        for (let i = floatTexts.length - 1; i >= 0; i--) {
            const ft = floatTexts[i];
            ft.y += ft.vy * dt; ft.alpha -= 0.9 * dt;
            if (ft.alpha <= 0) floatTexts.splice(i, 1);
        }
    }

    // Layer under the swimmer & obstacles: ripples, foam, bubbles
    function drawWaterFX() {
        ctx.save();
        for (const rp of ripples) {
            const a = Math.max(0, rp.alpha);
            ctx.fillStyle = `rgba(200, 245, 255, ${a * 0.08})`;
            ctx.beginPath(); ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.4, 0, 0, TAU); ctx.fill();
            ctx.strokeStyle = `rgba(255, 255, 255, ${a * 0.65})`;
            ctx.lineWidth = 0.7 + 2.0 * a;
            ctx.beginPath(); ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.4, 0, 0, TAU); ctx.stroke();
            if (rp.r > 14) {
                ctx.strokeStyle = `rgba(190, 240, 255, ${a * 0.4})`;
                ctx.lineWidth = 1.2;
                ctx.beginPath(); ctx.ellipse(rp.x, rp.y, rp.r * 0.66, rp.r * 0.66 * 0.4, 0, 0, TAU); ctx.stroke();
            }
        }
        const foam = WaterFX.foam;
        for (const p of particles) {
            if (p.type !== 'foam') continue;
            const a = Math.max(0, p.alpha);
            ctx.globalAlpha = Math.min(1, a * 0.85);
            ctx.drawImage(foam, p.x - p.radius, p.y - p.radius * 0.7, p.radius * 2, p.radius * 1.4);
        }
        ctx.globalAlpha = 1;
        for (const p of particles) {
            if (p.type !== 'bubble') continue;
            const a = Math.max(0, p.alpha);
            ctx.fillStyle = `rgba(225, 248, 255, ${a * 0.35})`;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.radius, 0, TAU); ctx.fill();
            ctx.strokeStyle = `rgba(255, 255, 255, ${a * 0.85})`;
            ctx.lineWidth = 1;
            ctx.stroke();
            if (p.radius > 3) {
                ctx.fillStyle = `rgba(255, 255, 255, ${a * 0.9})`;
                ctx.beginPath(); ctx.arc(p.x - p.radius * 0.35, p.y - p.radius * 0.35, p.radius * 0.28, 0, TAU); ctx.fill();
            }
        }
        ctx.restore();
    }

    // Layer above everything: splash droplets & floating texts
    function drawParticles() {
        ctx.save();
        for (const p of particles) {
            if (p.type !== 'splash') continue;
            const a = Math.max(0, p.alpha);
            ctx.fillStyle = `rgba(150, 225, 255, ${a * 0.5})`;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.radius + 1.6, 0, TAU); ctx.fill();
            ctx.fillStyle = `rgba(245, 253, 255, ${a})`;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.radius, 0, TAU); ctx.fill();
        }
        ctx.restore();

        for (const ft of floatTexts) {
            text(ft.text, ft.x, ft.y, 28, ft.color, { alpha: Math.max(0, ft.alpha), shadow: true, shadowBlur: 10, weight: 800 });
        }
    }

    // ---------------- Celebratory Confetti & Streamers ----------------
    const CONFETTI_COLORS = [
        '#ffd700', // Shiny Gold
        '#ff2e7a', // Hot Pink
        '#22d3ee', // Bright Cyan
        '#10b981', // Emerald Green
        '#a855f7', // Purple
        '#f97316', // Vibrant Orange
        '#ffffff', // Sparkle White
        '#38bdf8', // Sky Blue
        '#fbbf24', // Amber
        '#f43f5e'  // Coral
    ];

    function spawnConfettiPiece(x, y, vx, vy, isRain = false) {
        const color = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
        const shapes = ['rect', 'rect', 'rect', 'star', 'circle', 'ribbon'];
        const shape = shapes[Math.floor(Math.random() * shapes.length)];
        const w = shape === 'ribbon' ? (14 + Math.random() * 12) : (shape === 'star' ? (10 + Math.random() * 8) : (9 + Math.random() * 9));
        const h = shape === 'ribbon' ? (4 + Math.random() * 3) : (shape === 'circle' ? w : (6 + Math.random() * 6));

        confetti.push({
            x, y,
            vx, vy,
            g: isRain ? (150 + Math.random() * 110) : (320 + Math.random() * 200),
            drag: isRain ? 0.35 : 0.82,
            w, h,
            color,
            shape,
            rotation: Math.random() * TAU,
            rotSpeed: (Math.random() - 0.5) * 8,
            flip: Math.random() * TAU,
            flipSpeed: 3 + Math.random() * 8,
            wobble: Math.random() * TAU,
            wobbleSpeed: 2.5 + Math.random() * 4.5,
            wobbleAmp: 25 + Math.random() * 35,
            alpha: 1.0,
            decay: isRain ? (0.16 + Math.random() * 0.14) : (0.12 + Math.random() * 0.1)
        });
    }

    function spawnConfettiBurst() {
        // Cannon 1: Left bottom corner shooting up and right across the pool
        for (let i = 0; i < 70; i++) {
            const angle = -Math.PI * 0.25 + (Math.random() - 0.5) * 0.55;
            const speed = 650 + Math.random() * 680;
            spawnConfettiPiece(40, V_HEIGHT - 30, Math.cos(angle) * speed, Math.sin(angle) * speed);
        }
        // Cannon 2: Right bottom corner shooting up and left
        for (let i = 0; i < 70; i++) {
            const angle = -Math.PI * 0.75 + (Math.random() - 0.5) * 0.55;
            const speed = 650 + Math.random() * 680;
            spawnConfettiPiece(V_WIDTH - 40, V_HEIGHT - 30, Math.cos(angle) * speed, Math.sin(angle) * speed);
        }
        // Finish line explosion directly where the swimmer touches the finish ribbon
        const px = player.x || V_WIDTH * 0.35;
        const py = player.y || V_HEIGHT * 0.5;
        for (let i = 0; i < 75; i++) {
            const angle = Math.random() * TAU;
            const speed = 200 + Math.random() * 520;
            spawnConfettiPiece(px, py, Math.cos(angle) * speed, Math.sin(angle) * speed - 140);
        }
    }

    function updateConfetti(dt) {
        for (let i = confetti.length - 1; i >= 0; i--) {
            const c = confetti[i];
            c.vy += c.g * dt;
            if (c.drag) {
                const k = Math.max(0, 1 - c.drag * dt);
                c.vx *= k;
            }
            c.wobble += c.wobbleSpeed * dt;
            c.x += (c.vx + Math.sin(c.wobble) * c.wobbleAmp) * dt;
            c.y += c.vy * dt;
            c.rotation += c.rotSpeed * dt;
            c.flip += c.flipSpeed * dt;
            c.alpha -= c.decay * dt;

            if (c.y > V_HEIGHT + 60 || c.alpha <= 0) {
                confetti.splice(i, 1);
            }
        }
    }

    function drawConfetti() {
        if (confetti.length === 0) return;
        ctx.save();
        for (const c of confetti) {
            const a = Math.max(0, Math.min(1, c.alpha));
            if (a <= 0) continue;
            ctx.save();
            ctx.translate(c.x, c.y);
            ctx.rotate(c.rotation);
            const flip = Math.cos(c.flip);
            ctx.scale(flip, 1);
            ctx.globalAlpha = a;
            ctx.fillStyle = c.color;

            if (c.shape === 'star') {
                ctx.beginPath();
                const spikes = 5, outer = c.w, inner = c.w * 0.45;
                for (let s = 0; s < spikes * 2; s++) {
                    const r = (s % 2 === 0) ? outer : inner;
                    const angle = (s * Math.PI) / spikes - Math.PI / 2;
                    const sx = Math.cos(angle) * r, sy = Math.sin(angle) * r;
                    if (s === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
                }
                ctx.closePath();
                ctx.fill();
            } else if (c.shape === 'circle') {
                ctx.beginPath();
                ctx.arc(0, 0, c.w / 2, 0, TAU);
                ctx.fill();
            } else {
                ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
            }
            ctx.restore();
        }
        ctx.restore();
    }

    // ========================================================
    //  MODERN WATER ENGINE
    //  - Pre-baked seamless animated caustics (8-frame loop, cross-faded)
    //  - Resort reflection with live ripple distortion
    //  - Sun glitter path, god-rays, drifting light patches
    //  - Depth-parallax flow streaks + twinkling sparkles
    //  - Adaptive quality: drops the heaviest layers on slow devices
    // ========================================================
    const WaterFX = (function () {
        const TILE = 256, FRAMES = 8;
        let caustics = null, patterns = null;
        let sparkSprite = null, foamSprite = null;
        let glints = null, sparkles = null;
        let quality = 2;            // 2 = full, 1 = medium, 0 = lite
        let smoothDt = 1 / 60, slowTime = 0, fastTime = 0;

        const PALETTES = [
            { stops: ['#62dcdc', '#2fb2da', '#1c87c0', '#104f8c'], tint: 'rgba(150,255,240,0.05)', sun: '255,255,255', rays: '255,255,235', haze: 'rgba(0,60,120,0.26)' },
            { stops: ['#6adcd2', '#30b0d6', '#1b7cbd', '#0f4589'], tint: 'rgba(255,240,180,0.06)', sun: '255,240,180', rays: '255,245,200', haze: 'rgba(0,55,115,0.26)' },
            { stops: ['#6edcd8', '#3aa8dc', '#2a7cbf', '#244f8f'], tint: 'rgba(255,190,220,0.05)', sun: '255,210,230', rays: '255,225,238', haze: 'rgba(15,35,105,0.24)' }
        ];

        function seeded(seed) {
            let s = seed >>> 0;
            return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
        }

        // ---- Seamless animated caustic textures (tileable + loopable) ----
        function buildCaustics() {
            caustics = [];
            const mult = [1, -1, 2, -2, 1];       // integer multipliers => perfect time loop
            const inten = 0.005, P0 = -250;
            for (let f = 0; f < FRAMES; f++) {
                const cv = document.createElement('canvas');
                cv.width = cv.height = TILE;
                const c = cv.getContext('2d');
                const img = c.createImageData(TILE, TILE);
                const d = img.data;
                const ph = (f / FRAMES) * TAU;
                for (let y = 0; y < TILE; y++) {
                    for (let x = 0; x < TILE; x++) {
                        const px = (x / TILE) * TAU + P0, py = (y / TILE) * TAU + P0;
                        let ix = px, iy = py, acc = 1;
                        for (let n = 0; n < 5; n++) {
                            const t = ph * mult[n] + n * 1.7;
                            ix = px + (Math.cos(t - ix) + Math.sin(t + iy));
                            iy = py + (Math.sin(t - iy) + Math.cos(t + ix));
                            const a = P0 * inten / Math.sin(ix + t);
                            const b = P0 * inten / Math.cos(iy + t);
                            acc += 1 / Math.sqrt(a * a + b * b);
                        }
                        acc /= 5;
                        let v = 1.17 - Math.pow(acc, 1.4);
                        v = Math.pow(Math.abs(v), 8) * 1.9;
                        if (v > 1) v = 1;
                        const o = (y * TILE + x) * 4;
                        d[o] = 215; d[o + 1] = 252; d[o + 2] = 255;
                        d[o + 3] = Math.round(v * 255);
                    }
                }
                c.putImageData(img, 0, 0);
                caustics.push(cv);
            }
        }

        function buildSprites() {
            sparkSprite = document.createElement('canvas');
            sparkSprite.width = sparkSprite.height = 64;
            let c = sparkSprite.getContext('2d');
            let g = c.createRadialGradient(32, 32, 0, 32, 32, 30);
            g.addColorStop(0, 'rgba(255,255,255,0.85)');
            g.addColorStop(0.35, 'rgba(255,255,255,0.30)');
            g.addColorStop(1, 'rgba(255,255,255,0)');
            c.fillStyle = g; c.fillRect(0, 0, 64, 64);

            foamSprite = document.createElement('canvas');
            foamSprite.width = foamSprite.height = 64;
            c = foamSprite.getContext('2d');
            g = c.createRadialGradient(32, 32, 2, 32, 32, 31);
            g.addColorStop(0, 'rgba(255,255,255,0.95)');
            g.addColorStop(0.55, 'rgba(235,252,255,0.55)');
            g.addColorStop(1, 'rgba(220,248,255,0)');
            c.fillStyle = g; c.fillRect(0, 0, 64, 64);
        }

        function buildScatter() {
            const rnd = seeded(20260721);
            const span = 2600;
            glints = [];
            for (let i = 0; i < 44; i++) {
                const depth = rnd();
                glints.push({
                    x: rnd() * span, y: WATER_TOP + 10 + depth * (WATER_BOTTOM - WATER_TOP - 20),
                    len: 36 + rnd() * 110, par: 0.45 + depth * 0.55, ph: rnd() * TAU,
                    sp: 0.9 + rnd() * 1.6, amp: 1.2 + rnd() * 2.6, w: 0.8 + rnd() * 1.0, a: 0.05 + rnd() * 0.11
                });
            }
            sparkles = [];
            for (let i = 0; i < 26; i++) {
                const depth = rnd();
                sparkles.push({
                    x: rnd() * span, y: WATER_TOP + 8 + depth * (WATER_BOTTOM - WATER_TOP - 16),
                    par: 0.45 + depth * 0.55, ph: rnd() * TAU, sp: 1.2 + rnd() * 2.2, s: 5 + rnd() * 9
                });
            }
        }

        function init() {
            if (caustics) return;
            buildCaustics(); buildSprites(); buildScatter();
        }

        // Adaptive quality driven by the real frame time
        function tick(dt) {
            smoothDt += (dt - smoothDt) * 0.05;
            if (smoothDt > 0.030) { slowTime += dt; fastTime = 0; }
            else if (smoothDt < 0.020) { fastTime += dt; slowTime = 0; }
            else { slowTime = 0; fastTime = 0; }
            if (slowTime > 1.5 && quality > 0) { quality--; slowTime = 0; smoothDt = 0.022; }
            else if (fastTime > 8 && quality < 2) { quality++; fastTime = 0; }
        }

        const mod = (a, n) => ((a % n) + n) % n;
        const waveY = (x, t) => WATER_TOP + Math.sin(x * 0.02 + t * 3.5) * 3.2 + Math.cos(x * 0.04 - t * 2.2) * 1.6;

        // Seamless tiling through canvas patterns (no overlap seams)
        function drawCausticLayer(S, ox, oy, pos, alpha) {
            if (!patterns) patterns = caustics.map(cv => ctx.createPattern(cv, 'repeat'));
            const a = Math.floor(pos) % FRAMES, b = (a + 1) % FRAMES, f = pos - Math.floor(pos);
            const k = S / TILE;
            const x0 = -mod(ox, S), y0 = WATER_TOP - mod(oy, S);
            ctx.save();
            ctx.translate(x0, y0);
            ctx.scale(k, k);
            const w = (V_WIDTH - x0) / k + TILE, h = (WATER_BOTTOM - y0) / k + TILE;
            for (let pass = 0; pass < 2; pass++) {
                const al = pass === 0 ? (1 - f) * alpha : f * alpha;
                if (al < 0.01) continue;
                ctx.globalAlpha = al;
                ctx.fillStyle = patterns[pass === 0 ? a : b];
                ctx.fillRect(0, 0, w, h);
            }
            ctx.restore();
            ctx.globalAlpha = 1;
        }

        function draw(levelIdx, topImg, resortH, tileW, loopOffset) {
            init();
            const P = PALETTES[levelIdx] || PALETTES[0];
            const waterH = WATER_BOTTOM - WATER_TOP;
            const t = gameTime;

            // 1) Depth gradient
            const wg = ctx.createLinearGradient(0, WATER_TOP, 0, WATER_BOTTOM);
            wg.addColorStop(0, P.stops[0]); wg.addColorStop(0.22, P.stops[1]);
            wg.addColorStop(0.62, P.stops[2]); wg.addColorStop(1, P.stops[3]);
            ctx.fillStyle = wg;
            ctx.fillRect(0, WATER_TOP, V_WIDTH, waterH);

            ctx.save();
            ctx.beginPath(); ctx.rect(0, WATER_TOP, V_WIDTH, waterH); ctx.clip();

            // 2) Resort reflection, rippled and fading with depth
            if (topImg && topImg.width > 0 && tileW > 0) {
                const sliceH = 4, n = quality >= 1 ? 24 : 14;
                const k = resortH / topImg.height;
                const srcSliceH = sliceH / k;
                for (let j = 0; j < n; j++) {
                    const fr = j / n;
                    const al = 0.40 * Math.pow(1 - fr, 1.9);
                    if (al < 0.012) break;
                    const srcY = Math.max(0, (resortH - 4 - (j + 1) * sliceH) / k);
                    const wob = Math.sin(j * 0.85 + t * 3.1) * (2 + fr * 7) + Math.sin(j * 0.33 - t * 1.7) * 3;
                    ctx.globalAlpha = al;
                    for (let x = -loopOffset - 24; x < V_WIDTH + tileW; x += tileW)
                        ctx.drawImage(topImg, 0, srcY, topImg.width, srcSliceH, x + wob, WATER_TOP + j * sliceH, tileW + 24, sliceH);
                }
                ctx.globalAlpha = 1;
            }

            // 3) Slow drifting light patches
            ctx.globalCompositeOperation = 'screen';
            for (let i = 0; i < 3; i++) {
                const cx = mod(i * 520 + t * (16 + i * 7) - scrollX * 0.25, V_WIDTH + 600) - 300;
                const cy = WATER_TOP + waterH * (0.28 + 0.22 * i) + Math.sin(t * 0.5 + i * 2) * 26;
                const r = 230 + i * 40;
                const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
                g.addColorStop(0, 'rgba(120,255,245,0.20)');
                g.addColorStop(1, 'rgba(120,255,245,0)');
                ctx.fillStyle = g;
                ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
            }

            // 4) Animated caustics (two layers drifting in different directions)
            drawCausticLayer(210, scrollX * 0.55 + t * 16, t * 7, mod(t * 0.55, 1) * FRAMES, 0.40);
            if (quality >= 1)
                drawCausticLayer(130, -(scrollX * 0.36 + t * 10), -t * 9, mod(t * 0.42 + 0.5, 1) * FRAMES, 0.28);

            // 5) God-rays
            if (quality >= 2) {
                for (let i = 0; i < 6; i++) {
                    const bx = mod(i * 260 + Math.sin(t * 0.35 + i * 1.3) * 60 - scrollX * 0.12 - t * 6, V_WIDTH + 400) - 200;
                    const w = 70 + (i % 3) * 36;
                    const al = 0.04 + 0.03 * Math.sin(t * 0.9 + i * 1.9);
                    const sk = 150;
                    const g = ctx.createLinearGradient(0, WATER_TOP, 0, WATER_BOTTOM);
                    g.addColorStop(0, `rgba(${P.rays},${al * 2.2})`);
                    g.addColorStop(1, `rgba(${P.rays},0)`);
                    ctx.fillStyle = g;
                    ctx.beginPath();
                    ctx.moveTo(bx, WATER_TOP); ctx.lineTo(bx + w, WATER_TOP);
                    ctx.lineTo(bx + w - sk + 40, WATER_BOTTOM); ctx.lineTo(bx - sk, WATER_BOTTOM);
                    ctx.closePath(); ctx.fill();
                }
            }

            // 6) Sun glitter path
            {
                const sx = V_WIDTH * 0.82, n = quality >= 1 ? 38 : 22;
                for (let i = 0; i < n; i++) {
                    const u = i / n, y = WATER_TOP + 6 + Math.pow(u, 1.25) * (waterH - 14);
                    const spread = 10 + u * 70;
                    const x = sx + Math.sin(t * 1.9 + i * 1.7) * spread * 0.6 + Math.sin(t * 0.7 + i * 3.1) * spread * 0.4;
                    const w = 10 + u * 34 + Math.sin(t * 3 + i) * 5;
                    const al = (0.34 - u * 0.2) * (0.55 + 0.45 * Math.sin(t * 4.2 + i * 2.3));
                    if (al <= 0.02) continue;
                    ctx.fillStyle = `rgba(${P.sun},${al})`;
                    ctx.beginPath(); ctx.ellipse(x, y, w, 1.5 + u * 1.8, 0, 0, TAU); ctx.fill();
                }
            }

            // 7) Flow streaks (deeper = faster, gives real depth parallax)
            ctx.globalCompositeOperation = 'source-over';
            ctx.lineCap = 'round';
            const wrap = V_WIDTH + 260;
            const gN = quality >= 1 ? glints.length : 40;
            for (let i = 0; i < gN; i++) {
                const g = glints[i];
                const x = mod(g.x - scrollX * g.par - t * 12 * g.par, wrap) - 130;
                const bend = Math.sin(t * g.sp + g.ph) * g.amp;
                ctx.strokeStyle = `rgba(255,255,255,${g.a * (0.65 + 0.35 * Math.sin(t * g.sp * 0.8 + g.ph))})`;
                ctx.lineWidth = g.w;
                ctx.beginPath();
                ctx.moveTo(x, g.y);
                ctx.quadraticCurveTo(x + g.len * 0.5, g.y + bend, x + g.len, g.y);
                ctx.stroke();
            }

            // 8) Twinkling sparkles
            ctx.globalCompositeOperation = 'lighter';
            const sN = quality >= 1 ? sparkles.length : 20;
            for (let i = 0; i < sN; i++) {
                const s = sparkles[i];
                const tw = Math.sin(t * s.sp + s.ph);
                if (tw < 0.1) continue;
                const x = mod(s.x - scrollX * s.par - t * 10 * s.par, wrap) - 130;
                const sz = s.s * tw;
                ctx.globalAlpha = 0.12 + tw * 0.28;
                ctx.drawImage(sparkSprite, x - sz * 1.3, s.y - sz * 0.7, sz * 2.6, sz * 1.4);
            }
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';

            // 9) Colour tint + depth haze (darker toward the deck)
            ctx.fillStyle = P.tint; ctx.fillRect(0, WATER_TOP, V_WIDTH, waterH);
            const hz = ctx.createLinearGradient(0, WATER_TOP + waterH * 0.45, 0, WATER_BOTTOM);
            hz.addColorStop(0, 'rgba(0,0,0,0)'); hz.addColorStop(1, P.haze);
            ctx.fillStyle = hz; ctx.fillRect(0, WATER_TOP, V_WIDTH, waterH);

            // 10) Wet pool-edge: soft lip highlight along the bottom wall
            const eg = ctx.createLinearGradient(0, WATER_BOTTOM - 26, 0, WATER_BOTTOM);
            eg.addColorStop(0, 'rgba(160,245,255,0)'); eg.addColorStop(1, 'rgba(160,245,255,0.28)');
            ctx.fillStyle = eg; ctx.fillRect(0, WATER_BOTTOM - 26, V_WIDTH, 26);
            ctx.restore();

            // 11) Live surface line at the far wall (foam band + crisp crest)
            ctx.save();
            const fg = ctx.createLinearGradient(0, WATER_TOP - 4, 0, WATER_TOP + 22);
            fg.addColorStop(0, 'rgba(255,255,255,0.65)'); fg.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.beginPath(); ctx.moveTo(0, WATER_TOP - 6);
            for (let x = 0; x <= V_WIDTH; x += 12) ctx.lineTo(x, waveY(x, t));
            ctx.lineTo(V_WIDTH, WATER_TOP + 22); ctx.lineTo(0, WATER_TOP + 22); ctx.closePath();
            ctx.fillStyle = fg; ctx.fill();
            ctx.beginPath();
            for (let x = 0; x <= V_WIDTH; x += 12) { const y = waveY(x, t); if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
            ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2.2; ctx.stroke();
            ctx.restore();
        }

        // ---- Lane ropes with floats, foam, soft shadow and caustic edge ----
        function drawRopes() {
            const step = 42, offset = scrollX % (step * 2), t = gameTime;
            DIVIDERS.forEach((divY, idx) => {
                const bob = Math.sin(t * 2.6 + idx * 1.6) * 2.0;
                const y = divY + bob;

                // Soft shadow under the rope + light halo above it
                const sg = ctx.createLinearGradient(0, y, 0, y + 20);
                sg.addColorStop(0, 'rgba(0,35,95,0.30)'); sg.addColorStop(1, 'rgba(0,35,95,0)');
                ctx.fillStyle = sg; ctx.fillRect(0, y, V_WIDTH, 20);
                const hg = ctx.createLinearGradient(0, y - 12, 0, y);
                hg.addColorStop(0, 'rgba(255,255,255,0)'); hg.addColorStop(1, 'rgba(255,255,255,0.16)');
                ctx.fillStyle = hg; ctx.fillRect(0, y - 12, V_WIDTH, 12);

                // Foam wavelets hugging the rope
                ctx.beginPath();
                for (let x = 0; x <= V_WIDTH; x += 10) {
                    const fy = y + 6 + Math.sin(x * 0.07 - t * 4.2 + idx) * 1.8 + Math.sin(x * 0.19 + t * 2.6) * 0.8;
                    if (x === 0) ctx.moveTo(x, fy); else ctx.lineTo(x, fy);
                }
                ctx.strokeStyle = 'rgba(255,255,255,0.38)'; ctx.lineWidth = 1.6; ctx.stroke();

                // Steel cable
                ctx.fillStyle = 'rgba(0,40,90,0.35)'; ctx.fillRect(0, y + 3, V_WIDTH, 3);
                ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(0, y - 1, V_WIDTH, 2.5);

                // Floats + a ripple ring under each one
                let k = 0;
                for (let lx = -offset - step * 2; lx < V_WIDTH + step; lx += step, k++) {
                    const fb = Math.sin(t * 3.1 + k * 0.9 + idx) * 1.2;
                    ctx.fillStyle = 'rgba(255,255,255,0.20)';
                    ctx.beginPath(); ctx.ellipse(lx + 17, y + 8 + fb, 24, 4.8, 0, 0, TAU); ctx.fill();
                    ctx.fillStyle = k % 2 === 0 ? C.pink : '#ffffff';
                    rr(lx, y - 7 + fb, 34, 14, 7); ctx.fill();
                    ctx.fillStyle = 'rgba(255,255,255,0.55)';
                    rr(lx + 6, y - 5 + fb, 22, 4, 2); ctx.fill();
                }
            });
        }

        return { draw, drawRopes, tick, init, get foam() { init(); return foamSprite; } };
    })();

    // ---------------- Animated Looping Background & Realistic Water ----------------
    function drawBackground(levelIdx) {
        const L = LEVELS[levelIdx];
        const topImg = images[L.top];
        const bottomImg = images['bottom_deck'];
        const waterH = WATER_BOTTOM - WATER_TOP;

        // 1. SKY ABOVE THE RESORT (Smooth summer sky with atmospheric lighting)
        const skyGrad = ctx.createLinearGradient(0, 0, 0, WATER_TOP);
        if (levelIdx === 0) {
            skyGrad.addColorStop(0, '#38bdf8');
            skyGrad.addColorStop(0.6, '#7dd3fc');
            skyGrad.addColorStop(1, '#bae6fd');
        } else if (levelIdx === 1) {
            skyGrad.addColorStop(0, '#0284c7');
            skyGrad.addColorStop(0.5, '#38bdf8');
            skyGrad.addColorStop(1, '#fde047');
        } else {
            skyGrad.addColorStop(0, '#4338ca');
            skyGrad.addColorStop(0.5, '#db2777');
            skyGrad.addColorStop(1, '#fbbf24');
        }
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, V_WIDTH, WATER_TOP);

        // Radiant Sun & Corona Lens Flare
        const sunX = V_WIDTH * 0.82, sunY = 65;
        const sunPulse = 1.0 + Math.sin(gameTime * 2.2) * 0.08;
        const sunGlow = ctx.createRadialGradient(sunX, sunY, 15, sunX, sunY, 130 * sunPulse);
        sunGlow.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
        sunGlow.addColorStop(0.25, 'rgba(255, 245, 180, 0.6)');
        sunGlow.addColorStop(0.6, 'rgba(255, 215, 120, 0.2)');
        sunGlow.addColorStop(1, 'rgba(255, 200, 100, 0)');
        ctx.fillStyle = sunGlow;
        ctx.beginPath(); ctx.arc(sunX, sunY, 130 * sunPulse, 0, TAU); ctx.fill();

        // Animated Drifting Clouds Loop
        const cloudTime = gameTime * 14;
        ctx.save();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
        const cloudOffsets = [
            { x: (cloudTime * 0.6) % (V_WIDTH + 300) - 150, y: 35, s: 1.1 },
            { x: (cloudTime * 0.9 + V_WIDTH * 0.4) % (V_WIDTH + 300) - 150, y: 70, s: 0.8 },
            { x: (cloudTime * 0.45 + V_WIDTH * 0.75) % (V_WIDTH + 300) - 150, y: 45, s: 1.25 }
        ];
        cloudOffsets.forEach(c => {
            const cx = c.x, cy = c.y, s = c.s;
            ctx.beginPath();
            ctx.arc(cx, cy, 22 * s, 0, TAU);
            ctx.arc(cx + 25 * s, cy - 8 * s, 26 * s, 0, TAU);
            ctx.arc(cx + 52 * s, cy, 22 * s, 0, TAU);
            ctx.arc(cx + 26 * s, cy + 8 * s, 20 * s, 0, TAU);
            ctx.fill();
        });
        ctx.restore();

        // 2. RESORT STRIP ANIMATED SEAMLESS PARALLAX LOOP
        // The background above the pool is an animated infinite loop!
        if (topImg && topImg.width > 0) {
            const resortH = WATER_TOP * 1.05;
            const tileW = Math.ceil(topImg.width * (resortH / topImg.height));
            // ambient drift (gameTime * 16) + swimmer forward scroll (scrollX * 0.32)
            const loopOffset = ((scrollX * 0.32) + (gameTime * 16)) % tileW;

            for (let x = -loopOffset - tileW; x < V_WIDTH + tileW * 2; x += tileW) {
                ctx.drawImage(topImg, Math.floor(x), WATER_TOP - resortH + 4, tileW + 2, resortH);
            }
        }

        // 3-6. MODERN WATER (gradient, reflection, caustics, rays, glitter, streaks, ropes)
        {
            const resortH = WATER_TOP * 1.05;
            let tileW = 0, loopOffset = 0;
            if (topImg && topImg.width > 0) {
                tileW = Math.round(topImg.width * (resortH / topImg.height));
                loopOffset = ((scrollX * 0.32) + (gameTime * 16)) % tileW;
            }
            WaterFX.draw(levelIdx, topImg, resortH, tileW, loopOffset);
            WaterFX.drawRopes();
        }

        // 7. BOTTOM POOLSIDE DECK (Seamless Horizontal Parallax Loop)
        const deckH = V_HEIGHT - WATER_BOTTOM;
        if (bottomImg && bottomImg.width > 0) {
            const tileW = Math.ceil(bottomImg.width * (deckH / bottomImg.height));
            const deckOffset = ((scrollX * 0.75) + (gameTime * 20)) % tileW;
            for (let x = -deckOffset - tileW; x < V_WIDTH + tileW * 2; x += tileW) {
                ctx.drawImage(bottomImg, Math.floor(x), WATER_BOTTOM, tileW + 2, deckH);
            }
        } else {
            // Modern fallback deck
            const dg = ctx.createLinearGradient(0, WATER_BOTTOM, 0, V_HEIGHT);
            dg.addColorStop(0, '#0d2d5e'); dg.addColorStop(1, '#061833');
            ctx.fillStyle = dg;
            ctx.fillRect(0, WATER_BOTTOM, V_WIDTH, deckH);
        }

        // Luminous waterline edge accent
        const lg = ctx.createLinearGradient(0, 0, V_WIDTH, 0);
        lg.addColorStop(0, 'rgba(34, 211, 238, 0)');
        lg.addColorStop(0.5, 'rgba(34, 211, 238, 0.95)');
        lg.addColorStop(1, 'rgba(34, 211, 238, 0)');
        ctx.fillStyle = lg;
        ctx.fillRect(0, WATER_BOTTOM, V_WIDTH, 2.5);
    }

    // ---------------- Finish Line ----------------
    function drawFinishLine() {
        if (state !== 'PLAYING' && state !== 'PAUSED' && state !== 'WIN') return;
        const remaining = lvl().goal - distance;
        const fx = player.x + Math.max(0, remaining) * PX_PER_METER;
        if (fx > V_WIDTH + 80) return;

        const cols = 3, cw = 14;
        const totalW = cols * cw;
        if (images['finish_strip']) {
            const stripW = 34;
            ctx.save();
            ctx.beginPath(); ctx.rect(0, WATER_TOP, V_WIDTH, WATER_BOTTOM - WATER_TOP); ctx.clip();
            shadow('rgba(0, 0, 0, 0.45)', 16, 0);
            drawSprite('finish_strip', fx, WATER_TOP, stripW, WATER_BOTTOM - WATER_TOP);
            noShadow();
            ctx.restore();
        } else {
            const rows = Math.ceil((WATER_BOTTOM - WATER_TOP) / cw);
            ctx.save();
            ctx.beginPath(); ctx.rect(0, WATER_TOP, V_WIDTH, WATER_BOTTOM - WATER_TOP); ctx.clip();
            ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
            ctx.fillRect(fx - 6, WATER_TOP, totalW + 12, WATER_BOTTOM - WATER_TOP);

            for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
                ctx.fillStyle = (r + c) % 2 === 0 ? '#ffffff' : '#092552';
                ctx.fillRect(fx + c * cw, WATER_TOP + r * cw, cw, cw);
            }
            ctx.restore();
        }

        const chipW = 116, chipX = fx + totalW / 2;
        ctx.save();
        shadow('rgba(255, 46, 122, 0.55)', 16, 4);
        const g = ctx.createLinearGradient(0, 0, 0, 32);
        g.addColorStop(0, C.pink); g.addColorStop(1, C.pinkDeep);
        ctx.fillStyle = g; rr(chipX - chipW / 2, WATER_TOP + 14, chipW, 32, 16); ctx.fill();
        noShadow();
        ctx.restore();
        text(STR.finish, chipX, WATER_TOP + 30, 18, '#ffffff', { weight: 900 });
    }

    // ---------------- Obstacles & Items ----------------
    function updateGameObjects(dt) {
        const currentSpeed = player.isBoosting ? poolSpeed * 1.7 : poolSpeed;

        for (let i = obstacles.length - 1; i >= 0; i--) {
            const obs = obstacles[i];
            obs.x -= (currentSpeed + obs.speedMod) * dt;
            obs.rotation += obs.rotSpeed * dt;
            obs.y = obs.baseY + Math.sin(gameTime * obs.bobSpeed + obs.bobOffset) * 6;

            const dx = player.x - obs.x, dy = player.y - obs.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const hitRadius = (player.width * 0.32) + (obs.size * 0.4);

            if (dist < hitRadius && player.invincibleTime <= 0) {
                if (player.isBoosting) {
                    sound.playSmash();
                    spawnSplashBurst(obs.x, obs.y, 25);
                    spawnFloatingText('SMASH!', obs.x, obs.y - 20, '#ffe066');
                    obstacles.splice(i, 1);
                    continue;
                } else if (player.hasShield) {
                    player.hasShield = false;
                    player.invincibleTime = 1.6;
                    sound.playCrash();
                    spawnSplashBurst(player.x, player.y, 30);
                    spawnFloatingText('SHIELD BROKEN!', player.x, player.y - 30, C.aquaSoft);
                    obstacles.splice(i, 1);
                    continue;
                } else {
                    triggerLose();
                    return;
                }
            }
            if (obs.x < -140) obstacles.splice(i, 1);
        }

        for (let i = items.length - 1; i >= 0; i--) {
            const item = items[i];
            item.x -= currentSpeed * dt;
            item.pulse += dt * 5;
            item.y = item.baseY + Math.sin(gameTime * 3 + item.bobOffset) * 5;

            const dx = player.x - item.x, dy = player.y - item.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const pickupRadius = (player.width * 0.35) + (item.size * 0.45);

            if (dist < pickupRadius) {
                if (item.type === 'star') {
                    starsCollected++;
                    sound.playStar();
                    spawnFloatingText('+1', item.x, item.y - 20, C.gold);
                    spawnSplashBurst(item.x, item.y, 14);
                } else if (item.type === 'boost') {
                    player.boostFuel = Math.min(100, player.boostFuel + 50);
                    player.isBoosting = true;
                    sound.playBoost();
                    spawnFloatingText('SUPER SPEED!', item.x, item.y - 25, '#ffb347');
                    spawnSplashBurst(item.x, item.y, 22);
                } else if (item.type === 'shield') {
                    player.hasShield = true;
                    sound.playShield();
                    spawnFloatingText('SHIELD!', item.x, item.y - 25, C.aquaSoft);
                    spawnSplashBurst(item.x, item.y, 20);
                }
                items.splice(i, 1);
                continue;
            }
            if (item.x < -100) {
                if (item.type === 'star') starsMissed++;
                items.splice(i, 1);
            }
        }
    }

    function drawGameObjects() {
        // Floating Obstacles with realistic buoyancy and water ripples
        for (const obs of obstacles) {
            ctx.save();
            ctx.translate(obs.x, obs.y);

            // Water ripple under floating float
            const ripScale = 1.0 + Math.sin(gameTime * obs.bobSpeed + obs.bobOffset) * 0.15;
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.ellipse(0, obs.size * 0.35, obs.size * 0.45 * ripScale, obs.size * 0.18 * ripScale, 0, 0, TAU);
            ctx.stroke();

            // Foam wake trailing behind the floating obstacle
            {
                const wk = 0.55 + 0.25 * Math.sin(gameTime * 5 + obs.bobOffset);
                const wg2 = ctx.createLinearGradient(obs.size * 0.3, 0, obs.size * 1.25, 0);
                wg2.addColorStop(0, `rgba(255,255,255,${0.32 * wk})`); wg2.addColorStop(1, 'rgba(255,255,255,0)');
                ctx.fillStyle = wg2;
                ctx.beginPath(); ctx.ellipse(obs.size * 0.78, obs.size * 0.3, obs.size * 0.5, 6 * wk + 2, 0, 0, TAU); ctx.fill();
            }

            // Soft underwater shadow
            ctx.fillStyle = 'rgba(0, 30, 70, 0.22)';
            ctx.beginPath();
            ctx.ellipse(0, obs.size * 0.36, obs.size * 0.42, obs.size * 0.16, 0, 0, TAU);
            ctx.fill();

            // Bobbing tilt angle
            ctx.rotate(obs.rotSpeed ? obs.rotation : Math.sin(gameTime * obs.bobSpeed + obs.bobOffset) * 0.08);

            const imgKey = 'obs_' + obs.type;
            const img = images[imgKey];
            if (img) {
                const k = obs.size / Math.max(img.width, img.height);
                const dw = img.width * k, dh = img.height * k;
                drawSprite(imgKey, -dw / 2, -dh / 2, dw, dh);
            } else {
                ctx.fillStyle = '#ff5722';
                ctx.beginPath(); ctx.arc(0, 0, obs.size / 2, 0, TAU); ctx.fill();
            }
            ctx.restore();
        }

        // Collectible Items
        for (const item of items) {
            ctx.save();
            ctx.translate(item.x, item.y);
            const ps = 1.0 + Math.sin(item.pulse) * 0.12;
            ctx.scale(ps, ps);

            if (item.type === 'star') {
                shadow(C.gold, 18, 2);
                drawSprite('golden_star', -item.size / 2, -item.size / 2, item.size, item.size);
                noShadow();
            } else if (item.type === 'boost') {
                shadow('#ff8a1f', 18, 3);
                if (images['boost_icon']) {
                    drawSprite('boost_icon', -item.size / 2, -item.size / 2, item.size, item.size);
                } else {
                    const r = item.size / 2;
                    const g = ctx.createLinearGradient(0, -r, 0, r);
                    g.addColorStop(0, '#ffd45a'); g.addColorStop(1, '#ff8a1f');
                    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
                    ctx.lineWidth = 2.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
                    ic.bolt(0, 0, r * 1.25, '#ffffff');
                }
                noShadow();
            } else {
                shadow(C.aqua, 16, 3);
                if (images['shield_icon']) {
                    const img = images['shield_icon'];
                    const sh = item.size * 1.1;
                    const sw = sh * (img.width / img.height);
                    drawSprite('shield_icon', -sw / 2, -sh / 2, sw, sh);
                } else {
                    const r = item.size / 2;
                    const grad = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
                    grad.addColorStop(0, 'rgba(255,255,255,0.9)');
                    grad.addColorStop(0.6, 'rgba(34,211,238,0.6)');
                    grad.addColorStop(1, 'rgba(0,150,255,0.4)');
                    ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
                    noShadow();
                    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.stroke();
                    ic.shield(0, 0, r * 1.1, '#ffffff');
                }
                noShadow();
            }
            ctx.restore();
        }
    }

    // ---------------- Rating Calculation ----------------
    function currentRating() {
        const passed = starsCollected + starsMissed;
        if (passed < 4) return 3;
        const ratio = starsCollected / passed;
        return ratio >= 0.75 ? 3 : (ratio >= 0.45 ? 2 : 1);
    }

    // ---------------- In-Game Modern HUD ----------------
    function drawHUD() {
        // Distance progress chip (top right in RTL layout)
        const chipW = 210, chipH = 52;
        const rightX = V_WIDTH - 30 - chipW / 2;
        glass(rightX - chipW / 2, 28, chipW, chipH, chipH / 2, { shadow: false });
        text(`${Math.floor(distance)} / ${lvl().goal} m`, rightX, 54, 21, '#ffffff', { weight: 800 });

        // Stars collected chip
        const starChipW = 140;
        const starX = rightX - chipW / 2 - 16 - starChipW / 2;
        glass(starX - starChipW / 2, 28, starChipW, chipH, chipH / 2, { shadow: false });
        drawSprite('golden_star', starX + 18, 38, 30, 30);
        text(String(starsCollected), starX - 18, 54, 22, '#ffffff', { weight: 800 });

        // Live Race Position Chip (Top Center)
        const rank = getPlayerRank();
        const rankX = V_WIDTH / 2, rankY = 54;
        const rankW = 136, rankH = 52;
        glass(rankX - rankW / 2, 28, rankW, rankH, rankH / 2, { shadow: false });
        const rankColors = { 1: '#ffd700', 2: '#e2e8f0', 3: '#fb923c' };
        const rankLabels = { 1: '1st', 2: '2nd', 3: '3rd' };
        drawSprite('golden_star', rankX - 30, 38, 28, 28);
        text(rankLabels[rank] || '1st', rankX + 18, rankY, 23, rankColors[rank] || '#ffffff', { weight: 900 });

        // Turbo Boost Fuel Bar (bottom-left)
        const barW = 220, barH = 26, barX = 30, barY = V_HEIGHT - 48;
        glass(barX, barY - 4, barW + 54, barH + 8, 16, { shadow: false });
        if (images['boost_icon']) {
            drawSprite('boost_icon', barX + 6, barY - 4, 34, 34);
        } else {
            ic.bolt(barX + 22, barY + barH / 2, 26, player.boostFuel >= 25 ? C.gold : C.muted);
        }
        // gauge fill
        const fillW = Math.max(0, (player.boostFuel / 100) * barW);
        const bgGrad = ctx.createLinearGradient(barX + 44, 0, barX + 44 + fillW, 0);
        bgGrad.addColorStop(0, '#f59e0b'); bgGrad.addColorStop(1, '#ff4785');
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        rr(barX + 44, barY, barW, barH, barH / 2); ctx.fill();
        if (fillW > 0) {
            ctx.fillStyle = bgGrad;
            rr(barX + 44, barY, fillW, barH, barH / 2); ctx.fill();
        }
        text(STR.boost, barX + 44 + barW / 2, barY + barH / 2, 13, '#ffffff', { weight: 700 });

        // Utility Buttons (Pause, Sound, Fullscreen on top left) - larger & frameless
        iconButton('pause', 'pause', 52, 54, 62);
        iconButton('sound', 'sound', 124, 54, 62);
        iconButton('fs', 'fs', 196, 54, 56);

        // Mobile Turbo Boost Button on right side - larger & frameless
        const boostBtnX = V_WIDTH - 65, boostBtnY = V_HEIGHT - 60;
        const hovBoost = hovered('boost_btn');
        const scBoost = hovBoost ? 1.14 : 1.0;
        const boostSz = 76 * scBoost;
        const canBoost = player.boostFuel >= 25;

        ctx.save();
        if (!canBoost) ctx.globalAlpha = 0.45;
        if (hovBoost && canBoost) shadow(C.gold, 28, 6);
        else if (canBoost) shadow('rgba(255, 162, 26, 0.75)', 18, 4);
        else shadow('rgba(0, 10, 30, 0.4)', 10, 2);

        if (images['boost_icon']) {
            drawSprite('boost_icon', boostBtnX - boostSz / 2, boostBtnY - boostSz / 2, boostSz, boostSz);
        } else {
            ic.bolt(boostBtnX, boostBtnY, boostSz * 0.75, canBoost ? C.gold : C.muted);
        }
        noShadow();
        ctx.restore();
        registerButton('boost_btn', boostBtnX - 44, boostBtnY - 44, 88, 88);
    }

    // ---------------- Start Menu Screen ----------------
    function drawStartMenu() {
        drawBackground(0);

        // Ambient overlay
        ctx.fillStyle = 'rgba(4, 18, 48, 0.45)';
        ctx.fillRect(0, 0, V_WIDTH, V_HEIGHT);

        // Perfectly centered horizontally & balanced vertically
        const cx = V_WIDTH / 2;

        // Centered Title Logo and Action Button
        let playY = 445;
        if (images['logo']) {
            const logoW = 560;
            const logoH = Math.round(logoW * (images['logo'].height / images['logo'].width));
            const logoFloat = Math.sin(gameTime * 2.0) * 5;
            const logoY = 185 + logoFloat;
            shadow('rgba(0, 20, 60, 0.45)', 24, 10);
            drawSprite('logo', cx - logoW / 2, logoY, logoW, logoH);
            noShadow();
            const playH = images['play_btn']
                ? Math.round(320 * (images['play_btn'].height / images['play_btn'].width))
                : 80;
            playY = 185 + logoH + 58 + playH / 2;
        } else {
            text(STR.title, cx, 270, 72, '#ffffff', { shadow: true, shadowBlur: 26, weight: 900 });
            playY = 440;
        }

        const pulse = 1.0 + Math.sin(gameTime * 3.2) * 0.02;
        ctx.save();
        ctx.translate(cx, playY); ctx.scale(pulse, pulse); ctx.translate(-cx, -playY);
        if (images['play_btn']) {
            const playW = 320;
            const playH = Math.round(playW * (images['play_btn'].height / images['play_btn'].width));
            imageButton('play', 'play_btn', cx, playY, playW, playH);
        } else {
            pillButton('play', 'PLAY', ic.play, cx, playY, 320, 80, 'primary', { fontSize: 32 });
        }
        ctx.restore();

        // Utility Buttons - larger & frameless
        iconButton('sound', 'sound', 52, 54, 62);
        iconButton('fs', 'fs', 124, 54, 56);

        // Total Stars Badge
        const total = progress.stars.reduce((a, b) => a + b, 0);
        if (total > 0) {
            const badgeW = 160, badgeX = V_WIDTH - 30 - badgeW / 2;
            glass(badgeX - badgeW / 2, 28, badgeW, 52, 26, { shadow: false });
            drawSprite('golden_star', badgeX + 30, 39, 30, 30);
            text(`${total} / 9`, badgeX - 16, 54, 22, '#ffffff', { weight: 800 });
        }
    }

    // ---------------- Level Select Screen (With User Assets) ----------------
    function drawLevelSelect() {
        // High-res resort background asset
        const bg = images['level_bg'];
        if (bg) {
            // Fill entire canvas cleanly without distortion
            const sc = Math.max(V_WIDTH / bg.width, V_HEIGHT / bg.height);
            const dw = bg.width * sc, dh = bg.height * sc;
            ctx.drawImage(bg, (V_WIDTH - dw) / 2, (V_HEIGHT - dh) / 2, dw, dh);
        } else {
            drawBackground(0);
        }

        // Soft gradient backdrop for readability
        const overlay = ctx.createLinearGradient(0, 0, 0, V_HEIGHT);
        overlay.addColorStop(0, 'rgba(4, 18, 48, 0.65)');
        overlay.addColorStop(0.5, 'rgba(4, 18, 48, 0.45)');
        overlay.addColorStop(1, 'rgba(4, 18, 48, 0.85)');
        ctx.fillStyle = overlay;
        ctx.fillRect(0, 0, V_WIDTH, V_HEIGHT);

        // Header Title
        if (images['level_title']) {
            const titleW = 460;
            const titleH = Math.round(titleW * (images['level_title'].height / images['level_title'].width));
            shadow('rgba(0, 20, 50, 0.45)', 20, 6);
            drawSprite('level_title', V_WIDTH / 2 - titleW / 2, 35, titleW, titleH);
            noShadow();
        } else {
            text(STR.selectLevel, V_WIDTH / 2, 68, 56, '#ffffff', { shadow: true, shadowBlur: 24, weight: 900 });
        }

        // Back Button (User's blue_arrow asset) - larger & frameless
        const arrowSz = 68;
        imageButton('back', 'blue_arrow', 68, 68, arrowSz, arrowSz);

        // 3 Level Cards using User's Assets from 'level select' folder
        // Preserving natural aspect ratio (not square) and nicely proportioned
        const cardKeys = ['level1_card', 'level2_card', 'level3_card'];
        const cardW = 310;
        const spacing = (V_WIDTH - (3 * cardW)) / 4;
        const cols = [
            spacing + cardW / 2,
            spacing * 2 + cardW * 1.5,
            spacing * 3 + cardW * 2.5
        ];
        const cardY = 350;

        for (let i = 0; i < 3; i++) {
            const unlocked = i < progress.unlocked;
            const cx = cols[i];
            let shake = 0;
            if (lockShake[i] > 0) shake = Math.sin(lockShake[i] * 60) * 8 * (lockShake[i] / 0.4);

            const hov = unlocked && hovered('lvl' + i);
            const sc = hov ? 1.06 : 1.0;

            const img = images[cardKeys[i]];
            const aspect = (img && img.width && img.height) ? (img.width / img.height) : 1.93;
            const curCardH = Math.round(cardW / aspect);

            ctx.save();
            ctx.translate(cx + shake, cardY);
            ctx.scale(sc, sc);

            if (unlocked) {
                if (hov) shadow('rgba(34, 211, 238, 0.65)', 28, 8);
                else shadow('rgba(0, 15, 45, 0.5)', 18, 6);
                drawSprite(cardKeys[i], -cardW / 2, -curCardH / 2, cardW, curCardH);
                noShadow();
            } else {
                // Locked Level Card: Exact level image in pure black-and-white, no lock icon, no badge
                shadow('rgba(0, 10, 30, 0.4)', 14, 4);
                const grayKey = cardKeys[i] + '_gray';
                if (images[grayKey]) {
                    drawSprite(grayKey, -cardW / 2, -curCardH / 2, cardW, curCardH);
                } else {
                    ctx.save();
                    ctx.filter = 'grayscale(100%)';
                    drawSprite(cardKeys[i], -cardW / 2, -curCardH / 2, cardW, curCardH);
                    ctx.restore();
                }
                noShadow();
            }

            // Earned Stars under each level card
            const earned = progress.stars[i] || 0;
            const starY = curCardH / 2 + 28;
            const starSz = 36, starGap = 42;
            for (let s = 0; s < 3; s++) {
                const sx = (s - 1) * starGap;
                const starKey = (unlocked && s < earned) ? 'golden_star' : 'gray_star';
                ctx.save();
                if (!unlocked) ctx.globalAlpha = 0.35;
                drawSprite(starKey, sx - starSz / 2, starY - starSz / 2, starSz, starSz);
                ctx.restore();
            }

            ctx.restore();
            registerButton('lvl' + i, cx - cardW / 2, cardY - curCardH / 2, cardW, curCardH + 54);
        }
    }

    // ---------------- Pause Menu ----------------
    function drawPauseMenu() {
        ctx.fillStyle = 'rgba(3, 14, 38, 0.72)';
        ctx.fillRect(0, 0, V_WIDTH, V_HEIGHT);

        const w = 460, h = 380, cx = V_WIDTH / 2, cy = V_HEIGHT / 2;
        glass(cx - w / 2, cy - h / 2, w, h, 32);

        text(STR.paused, cx, cy - 105, 46, '#ffffff', { shadow: true, shadowBlur: 16, weight: 900 });
        text(STR.level + (currentLevel + 1), cx, cy - 54, 22, C.muted, { weight: 600 });

        // Standalone frameless action buttons (larger & clean)
        imageButton('resume', 'play_btn', cx, cy + 20, 260, 86);

        const subBtnSz = 96;
        imageButton('retry', 'retry_btn', cx - 72, cy + 120, subBtnSz, subBtnSz);
        imageButton('levels', 'levels_btn', cx + 72, cy + 120, subBtnSz, subBtnSz);
    }

    // ---------------- Captain Interactive Tutorial Overlay ----------------
    function drawTutorialCard(imgKey, animT, cardH, showSkip, cyOffset = 10) {
        const img = images[imgKey];
        if (!img) return null;
        const cardW = Math.round(cardH * (img.width / img.height));
        const cx = V_WIDTH - cardW / 2 - 32;
        const cy = V_HEIGHT / 2 + cyOffset;
        const pop = easeOutBack(Math.min(1, animT * 3.8));
        const bob = Math.sin(gameTime * 2.6) * 5;

        ctx.save();
        ctx.translate(cx, cy + bob);
        ctx.scale(pop, pop);
        shadow('rgba(0, 15, 45, 0.55)', 28, 10);
        drawSprite(imgKey, -cardW / 2, -cardH / 2, cardW, cardH);
        noShadow();
        ctx.restore();

        if (showSkip) {
            pillButton('tut_skip', 'Skip Tutorial', null, V_WIDTH - 125, 44, 180, 42, 'ghost', { fontSize: 16 });
        }
        return { cx, cy, cardW, cardH };
    }

    function drawTutorialOverlay(dt) {
        if (!activeTutorial) return;
        activeTutorial.animT += dt;

        // Light dim so the swimmer and upcoming items on the left remain clearly visible
        ctx.fillStyle = 'rgba(3, 14, 38, 0.28)';
        ctx.fillRect(0, 0, V_WIDTH, V_HEIGHT);

        const card = drawTutorialCard(activeTutorial.key, activeTutorial.animT, 370, true, -20);
        if (!card) return;

        const btnW = 200;
        const btnH = images['tut_next']
            ? Math.round(btnW * (images['tut_next'].height / images['tut_next'].width))
            : 64;
        const btnY = card.cy + card.cardH / 2 + 46;
        if (images['tut_next']) {
            imageButton('tut_next', 'tut_next', card.cx, btnY, btnW, btnH);
        } else {
            pillButton('tut_next', 'NEXT', ic.play, card.cx, btnY, btnW, 56, 'primary', { fontSize: 22 });
        }

        const hints = {
            down: 'or Press ↓ / S',
            up: 'or Press ↑ / W',
            shield: 'or Press Space to Grab Shield',
            boost: 'or Press Space to Grab Speed'
        };
        const hintText = hints[activeTutorial.action] || '';
        if (hintText) {
            text(hintText, card.cx, btnY + btnH / 2 + 20, 14, C.muted, { weight: 700, shadow: true, shadowBlur: 6 });
        }
    }

    // ---------------- Result Panel (Win / Lose) Using User Assets ----------------
    // Dedicated Button Renderer for pop-in modal panels that maps local coordinates into world canvas coordinates
    function drawResultButton(id, imgKey, localX, localY, w, h, panelCx, panelCy, panelScale) {
        const worldX = panelCx + localX * panelScale;
        const worldY = panelCy + localY * panelScale;
        const worldW = w * panelScale;
        const worldH = h * panelScale;

        const hov = hovered(id);
        const hoverScale = hov ? 1.08 : 1.0;
        const dw = w * hoverScale;
        const dh = h * hoverScale;
        const x = localX - dw / 2;
        const y = localY - dh / 2;

        ctx.save();
        if (hov) shadow('rgba(34, 211, 238, 0.65)', 24, 6);
        else shadow('rgba(0, 10, 30, 0.4)', 14, 4);
        drawSprite(imgKey, x, y, dw, dh);
        noShadow();
        ctx.restore();

        const hitW = worldW * (hov ? 1.08 : 1.0);
        const hitH = worldH * (hov ? 1.08 : 1.0);
        registerButton(id, worldX - hitW / 2, worldY - hitH / 2, hitW, hitH);
    }

    function drawResultPanel(isWin) {
        ctx.fillStyle = 'rgba(3, 14, 38, 0.72)';
        ctx.fillRect(0, 0, V_WIDTH, V_HEIGHT);

        const t = Math.min(1, panelT / 0.42);
        const sc = easeOutBack(t);
        const cx = V_WIDTH / 2, cy = V_HEIGHT / 2;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(sc, sc);

        if (isWin) {
            // User's Win Panel Asset
            const panelW = 620, panelH = 520;
            shadow('rgba(0, 15, 45, 0.55)', 30, 12);
            drawSprite('win_panel', -panelW / 2, -panelH / 2, panelW, panelH);
            noShadow();

            // Star Bar Container Asset
            const barW = 360, barH = 92;
            const barY = -panelH / 2 + 112;
            drawSprite('star_bar', -barW / 2, barY, barW, barH);

            // Pop-in Rating Stars (Golden or Gray)
            const starOffsets = [-90, 0, 90];
            for (let i = 0; i < 3; i++) {
                const appear = Math.max(0, Math.min(1, (panelT - 0.35 - i * 0.25) / 0.3));
                const earned = i < resultStars;
                const starSz = i === 1 ? 72 : 60;
                const sx = starOffsets[i];
                const sy = barY + barH / 2 + (i === 1 ? -4 : 0);

                if (appear > 0) {
                    const k = earned ? easeOutBack(appear) : Math.min(1, appear * 2);
                    ctx.save();
                    ctx.translate(sx, sy);
                    ctx.scale(k, k);
                    if (earned) shadow(C.gold, 22, 4);
                    drawSprite(earned ? 'golden_star' : 'gray_star', -starSz / 2, -starSz / 2, starSz, starSz);
                    noShadow();
                    ctx.restore();
                }
            }

            // User Action Buttons: Next, Retry, Levels - larger & frameless
            const btnY = panelH / 2 - 76;
            const btnSz = 108;

            if (currentLevel + 1 < progress.unlocked) {
                drawResultButton('levels', 'levels_btn', -165, btnY, btnSz, btnSz, cx, cy, sc);
                drawResultButton('retry', 'retry_btn', 0, btnY, btnSz, btnSz, cx, cy, sc);
                drawResultButton('next', 'next_btn', 165, btnY, btnSz * 1.15, btnSz * 1.15, cx, cy, sc);
            } else {
                drawResultButton('levels', 'levels_btn', -100, btnY, btnSz, btnSz, cx, cy, sc);
                drawResultButton('retry', 'retry_btn', 100, btnY, btnSz, btnSz, cx, cy, sc);
            }
        } else {
            // User's Lose Panel Asset
            const panelW = 620, panelH = 520;
            shadow('rgba(0, 15, 45, 0.55)', 30, 12);
            drawSprite('lose_panel', -panelW / 2, -panelH / 2, panelW, panelH);
            noShadow();

            // Star Bar Container Asset
            const barW = 360, barH = 92;
            const barY = -panelH / 2 + 112;
            drawSprite('star_bar', -barW / 2, barY, barW, barH);

            // 3 Empty (Gray) Rating Stars
            const starOffsets = [-90, 0, 90];
            for (let i = 0; i < 3; i++) {
                const appear = Math.max(0, Math.min(1, (panelT - 0.25 - i * 0.15) / 0.25));
                const starSz = i === 1 ? 72 : 60;
                const sx = starOffsets[i];
                const sy = barY + barH / 2 + (i === 1 ? -4 : 0);

                if (appear > 0) {
                    const k = Math.min(1, appear * 1.5);
                    ctx.save();
                    ctx.translate(sx, sy);
                    ctx.scale(k, k);
                    drawSprite('gray_star', -starSz / 2, -starSz / 2, starSz, starSz);
                    ctx.restore();
                }
            }

            // User Action Buttons: Retry & Levels - larger & frameless
            const btnY = panelH / 2 - 80;
            const btnSz = 110;
            drawResultButton('levels', 'levels_btn', -110, btnY, btnSz, btnSz, cx, cy, sc);
            drawResultButton('retry', 'retry_btn', 110, btnY, btnSz, btnSz, cx, cy, sc);
        }

        ctx.restore();
    }

    // ---------------- Actions & State Transitions ----------------
    function startLevel(idx) {
        currentLevel = idx;
        sound.init();
        sound.playJump();
        sound.startBGM();
        player.reset();
        obstacles = []; items = []; particles = []; confetti = []; ripples = []; floatTexts = [];
        distance = 0; starsCollected = 0; starsMissed = 0;
        scrollX = 0; spawnTimer = 0.9;
        poolSpeed = lvl().baseSpeed;
        introTimer = 2.0;
        loseReason = 'OBSTACLE';
        tutorialStep = (idx === 0) ? 0 : 4;
        activeTutorial = null;
        tutorialWaitAction = null;
        initRivals();
        state = 'PLAYING';
    }

    function triggerTutorial(imgKey, action) {
        activeTutorial = { key: imgKey, action, animT: 0 };
        state = 'TUTORIAL';
        sound.playClick();
        if (sound.pauseBGM) sound.pauseBGM();
    }

    function completeTutorialStep(executeAction = true, targetLane = null) {
        if (!activeTutorial) return;
        const act = activeTutorial.action;
        activeTutorial = null;
        state = 'PLAYING';
        sound.playClick();
        if (sound.resumeBGM) sound.resumeBGM();
        if (executeAction) {
            tutorialStep++;
            if (targetLane !== null) player.setLane(targetLane);
            else if (act === 'down') player.moveLane(1);
            else if (act === 'up') player.moveLane(-1);
        } else if (act === 'down' || act === 'up') {
            // Wait until the player actually performs the instructed move
            tutorialWaitAction = act;
        } else {
            tutorialStep++;
        }
    }

    function spawnTutorialItem(type) {
        const alreadyVisible = items.some(it => it.type === type && it.x > player.x + 80 && it.x < 760);
        if (alreadyVisible) return;
        const spawnX = 660; // Clearly visible in the pool to the left of the captain card
        const lane = player.lane;
        // Clear any obstacle near the tutorial item so the player can grab it cleanly
        obstacles = obstacles.filter(o => o.lane !== lane || Math.abs(o.x - spawnX) > 150);
        items.push({
            type,
            x: spawnX,
            y: LANES[lane].y,
            lane,
            size: 58,
            pulse: 0
        });
    }

    function checkTutorialTriggers() {
        if (currentLevel !== 0 || introTimer > 0 || tutorialStep >= 4 || tutorialWaitAction) return;
        if (tutorialStep === 0 && distance >= 15) {
            triggerTutorial('tut_down', 'down');
        } else if (tutorialStep === 1 && distance >= 95) {
            triggerTutorial('tut_up', 'up');
        } else if (tutorialStep === 2 && distance >= 185) {
            spawnTutorialItem('shield');
            triggerTutorial('tut_shield', 'shield');
        } else if (tutorialStep === 3 && distance >= 285) {
            spawnTutorialItem('boost');
            triggerTutorial('tut_boost', 'boost');
        }
    }

    function triggerLose(reason = 'OBSTACLE') {
        loseReason = reason;
        sound.stopBGM();
        sound.playCrash();
        sound.playLose();
        panelT = 0;
        state = 'LOSE';
    }

    function triggerWin() {
        sound.stopBGM();
        sound.playWin();
        resultStars = currentRating();
        progress.stars[currentLevel] = Math.max(progress.stars[currentLevel] || 0, resultStars);
        progress.unlocked = 1;
        saveProgress();
        distance = lvl().goal;
        panelT = 0;
        state = 'WIN';
        spawnConfettiBurst();
    }

    function togglePause() {
        if (state === 'PLAYING') {
            state = 'PAUSED';
            sound.playClick();
            if (sound.pauseBGM) sound.pauseBGM();
        } else if (state === 'PAUSED') {
            state = 'PLAYING';
            sound.playClick();
            if (sound.resumeBGM) sound.resumeBGM();
        }
    }

    function goLevels() {
        sound.init();
        sound.playClick();
        sound.stopBGM();
        state = 'LEVELS';
    }

    function tryBoost() {
        if (player.boostFuel >= 25 && !player.isBoosting) {
            player.isBoosting = true;
            sound.playBoost();
            spawnSplashBurst(player.x, player.y, 25);
        }
    }

    function toggleFullscreen() {
        const el = document.getElementById('game-container') || document.documentElement;
        if (!isFullscreen()) {
            (el.requestFullscreen || el.webkitRequestFullscreen || function () {}).call(el);
        } else {
            (document.exitFullscreen || document.webkitExitFullscreen || function () {}).call(document);
        }
    }

    function handleButton(id) {
        sound.init();
        if (id !== 'boost' && id !== 'boost_btn') {
            sound.playClick();
        }
        switch (id) {
            case 'sound': sound.toggleMute(); break;
            case 'fs': toggleFullscreen(); break;
            case 'play': state = 'LEVELS'; break;
            case 'back': state = 'MENU'; break;
            case 'pause': togglePause(); break;
            case 'resume': togglePause(); break;
            case 'tut_next': completeTutorialStep(false); break;
            case 'tut_continue': completeTutorialStep(true); break;
            case 'tut_skip':
                activeTutorial = null;
                tutorialStep = 4;
                state = 'PLAYING';
                if (sound.resumeBGM) sound.resumeBGM();
                break;
            case 'boost':
            case 'boost_btn': tryBoost(); break;
            case 'retry': startLevel(currentLevel); break;
            case 'levels': goLevels(); break;
            case 'next':
                if (currentLevel + 1 < progress.unlocked) startLevel(currentLevel + 1);
                else goLevels();
                break;
            default:
                if (id.startsWith('lvl')) {
                    const i = parseInt(id.slice(3), 10);
                    if (i < progress.unlocked) startLevel(i);
                    else { lockShake[i] = 0.4; sound.playCrash(); }
                }
        }
    }

    // ---------------- Input Handlers ----------------
    window.addEventListener('keydown', (e) => {
        if (e.repeat) return;
        sound.init();
        if (e.code === 'KeyF') { toggleFullscreen(); return; }

        if (state === 'MENU') {
            if (e.code === 'Space' || e.code === 'Enter') { sound.playClick(); state = 'LEVELS'; }
            else if (e.code === 'KeyM') sound.toggleMute();
            return;
        }
        if (state === 'LEVELS') {
            if (e.code === 'Escape') { state = 'MENU'; }
            else if (['Digit1', 'Digit2', 'Digit3'].includes(e.code)) handleButton('lvl' + (parseInt(e.code.slice(5), 10) - 1));
            return;
        }
        if (state === 'WIN') {
            if (e.code === 'Enter' || e.code === 'Space') {
                if (currentLevel + 1 < progress.unlocked) startLevel(currentLevel + 1); else goLevels();
            } else if (e.code === 'KeyR') startLevel(currentLevel);
            else if (e.code === 'Escape') goLevels();
            return;
        }
        if (state === 'LOSE') {
            if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyR') startLevel(currentLevel);
            else if (e.code === 'Escape') goLevels();
            return;
        }
        if (state === 'PLAYING') {
            if (e.code === 'ArrowUp' || e.code === 'KeyW') player.moveLane(-1);
            else if (e.code === 'ArrowDown' || e.code === 'KeyS') player.moveLane(1);
            else if (e.code === 'ArrowLeft' || e.code === 'KeyA') player.targetX = Math.max(140, player.x - 60);
            else if (e.code === 'ArrowRight' || e.code === 'KeyD') player.targetX = Math.min(380, player.x + 60);
            else if (e.code === 'Space') tryBoost();
            else if (e.code === 'KeyP' || e.code === 'Escape') togglePause();
            else if (e.code === 'KeyM') sound.toggleMute();
        } else if (state === 'PAUSED') {
            if (e.code === 'KeyP' || e.code === 'Escape' || e.code === 'Space') togglePause();
            else if (e.code === 'KeyR') startLevel(currentLevel);
        } else if (state === 'TUTORIAL' && activeTutorial) {
            const act = activeTutorial.action;
            if (act === 'down' && (e.code === 'ArrowDown' || e.code === 'KeyS')) {
                completeTutorialStep(true);
            } else if (act === 'up' && (e.code === 'ArrowUp' || e.code === 'KeyW')) {
                completeTutorialStep(true);
            } else if (act === 'shield' || act === 'boost') {
                if (e.code === 'ArrowUp' || e.code === 'KeyW') {
                    completeTutorialStep(true, Math.max(0, player.lane - 1));
                } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
                    completeTutorialStep(true, Math.min(2, player.lane + 1));
                } else if (e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowRight' || e.code === 'KeyD') {
                    completeTutorialStep(false);
                }
            }
            if (e.code === 'Escape') {
                activeTutorial = null;
                tutorialStep = 4;
                state = 'PLAYING';
                if (sound.resumeBGM) sound.resumeBGM();
            }
        }
        if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    });

    window.addEventListener('keyup', (e) => {
        if (state === 'PLAYING' && ['ArrowLeft', 'KeyA', 'ArrowRight', 'KeyD'].includes(e.code)) {
            player.targetX = player.baseX;
        }
    });

    function getCanvasCoords(evt) {
        const rect = canvas.getBoundingClientRect();
        return {
            x: (evt.clientX - rect.left) * (V_WIDTH / rect.width),
            y: (evt.clientY - rect.top) * (V_HEIGHT / rect.height)
        };
    }

    canvas.addEventListener('mousemove', (e) => {
        const p = getCanvasCoords(e);
        mouse.x = p.x; mouse.y = p.y;
        let over = false;
        for (const b of buttons) {
            if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
                if (b.id.startsWith('lvl')) {
                    const idx = parseInt(b.id.slice(3), 10);
                    if (idx >= progress.unlocked) continue;
                }
                over = true;
                break;
            }
        }
        canvas.style.cursor = over ? 'pointer' : 'default';
    });
    canvas.addEventListener('mouseleave', () => { mouse.x = -1; mouse.y = -1; });

    function handleWaterTap(x, y) {
        if (y < WATER_TOP || y > WATER_BOTTOM) return false;
        const tappedLane = Math.min(2, Math.max(0, Math.floor((y - WATER_TOP) / LANE_H)));
        if (state === 'PLAYING') {
            player.setLane(tappedLane);
            return true;
        }
        // During tutorial, ignore taps on the right side where the Captain card sits
        if (state === 'TUTORIAL' && activeTutorial && x < V_WIDTH - 460) {
            const act = activeTutorial.action;
            if (act === 'down' && tappedLane > player.lane) {
                completeTutorialStep(true, tappedLane);
                return true;
            }
            if (act === 'up' && tappedLane < player.lane) {
                completeTutorialStep(true, tappedLane);
                return true;
            }
        }
        return false;
    }

    canvas.addEventListener('click', (e) => {
        const { x, y } = getCanvasCoords(e);
        sound.init();
        mouse.x = x; mouse.y = y;

        for (let i = buttons.length - 1; i >= 0; i--) {
            const b = buttons[i];
            if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
                handleButton(b.id);
                return;
            }
        }
        handleWaterTap(x, y);
    });

    // Touch Support for Mobile / Tablets
    canvas.addEventListener('touchstart', (e) => {
        if (!e.touches.length) return;
        const t = e.touches[0];
        const { x, y } = getCanvasCoords(t);
        sound.init();
        mouse.x = x; mouse.y = y;

        for (let i = buttons.length - 1; i >= 0; i--) {
            const b = buttons[i];
            if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
                handleButton(b.id);
                e.preventDefault();
                return;
            }
        }
        if (handleWaterTap(x, y)) {
            e.preventDefault();
        }
    }, { passive: false });

    // ---------------- Main Game Loop ----------------
    let lastTime = performance.now();

    function loop(now) {
        requestAnimationFrame(loop);
        const dt = Math.min((now - lastTime) / 1000, 0.1);
        lastTime = now;
        gameTime += dt;
        WaterFX.tick(dt);
        for (let i = 0; i < 3; i++) if (lockShake[i] > 0) lockShake[i] = Math.max(0, lockShake[i] - dt);

        // Render at real device resolution with anti-aliasing
        ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.clearRect(0, 0, V_WIDTH, V_HEIGHT);
        prevButtons = buttons;
        buttons = [];

        if (state === 'MENU') {
            scrollX += 130 * dt;
            drawStartMenu();
        } else if (state === 'LEVELS') {
            scrollX += 100 * dt;
            drawLevelSelect();
        } else if (state === 'PLAYING') {
            const L = lvl();
            const currentSpeed = player.isBoosting ? poolSpeed * 1.7 : poolSpeed;
            scrollX += currentSpeed * dt;
            distance += currentSpeed * 0.04 * dt;
            poolSpeed = Math.min(L.maxSpeed, L.baseSpeed + distance * 0.2);
            if (introTimer > 0) introTimer -= dt;

            spawnTimer += dt;
            const interval = Math.max(L.minSpawn, L.spawn - distance * 0.0008);
            if (spawnTimer >= interval && L.goal - distance > 55) {
                spawnTimer = 0;
                spawnWave();
            }

            player.update(dt);
            updateRivals(dt);
            updateGameObjects(dt);
            updateParticles(dt);

            if (state === 'PLAYING' && distance >= L.goal) triggerWin();
            if (state === 'PLAYING') checkTutorialTriggers();

            drawBackground(currentLevel);
            drawFinishLine();
            drawWaterFX();
            drawGameObjects();
            drawRivals();
            player.draw();
            drawParticles();
            drawHUD();

            // Race countdown banner
            if (introTimer > 0) {
                const isReady = introTimer > 0.8;
                const txt = isReady ? 'READY...' : 'SWIM!';
                const col = isReady ? '#ffd700' : '#22d3ee';
                const sz = isReady ? 62 : 74;
                text(txt, V_WIDTH / 2, V_HEIGHT / 2 - 20, sz, col, { weight: 900, shadow: true, shadowBlur: 22 });
            }
        } else if (state === 'PAUSED') {
            drawBackground(currentLevel);
            drawFinishLine();
            drawWaterFX();
            drawGameObjects();
            drawRivals();
            player.draw();
            drawParticles();
            drawHUD();
            drawPauseMenu();
        } else if (state === 'TUTORIAL') {
            drawBackground(currentLevel);
            drawFinishLine();
            drawWaterFX();
            drawGameObjects();
            drawRivals();
            player.draw();
            drawParticles();
            drawHUD();
            drawTutorialOverlay(dt);
        } else if (state === 'WIN' || state === 'LOSE') {
            panelT += dt;
            updateParticles(dt);
            if (state === 'WIN') {
                scrollX += poolSpeed * 0.35 * dt;
                player.update(dt);
                updateRivals(dt);
                // Continuous celebratory confetti shower
                if (panelT < 4.5) {
                    const rainCount = Math.floor(Math.random() * 3) + 1;
                    for (let r = 0; r < rainCount; r++) {
                        spawnConfettiPiece(
                            Math.random() * V_WIDTH,
                            -20,
                            (Math.random() - 0.5) * 60,
                            90 + Math.random() * 140,
                            true
                        );
                    }
                }
                updateConfetti(dt);
            }
            drawBackground(currentLevel);
            drawFinishLine();
            drawWaterFX();
            drawGameObjects();
            drawRivals();
            if (state === 'WIN') player.draw();
            drawParticles();
            drawResultPanel(state === 'WIN');
            if (state === 'WIN') drawConfetti();
        }
    }

    // ---------------- Fonts & Initialization ----------------
    function whenFontsReady() {
        if (!document.fonts || !document.fonts.load) return Promise.resolve();
        const loads = [
            document.fonts.load('900 24px Poppins', 'Abc 123'),
            document.fonts.load('800 24px Poppins', 'Abc 123'),
            document.fonts.load('700 24px Poppins', 'Abc 123'),
            document.fonts.load('600 24px Poppins', 'Abc 123')
        ];
        return Promise.race([Promise.all(loads), new Promise(r => setTimeout(r, 2500))]).catch(() => {});
    }

    Promise.all([new Promise(loadAssets), whenFontsReady()]).then(() => {
        resizeCanvas();
        WaterFX.init();
        const overlay = document.getElementById('loading-overlay');
        if (overlay) overlay.classList.add('hidden');
        requestAnimationFrame(loop);
    });
})();
