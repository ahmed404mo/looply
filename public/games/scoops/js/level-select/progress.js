/* Progress / save data.
   Per level: { status: 'locked' | 'unlocked' | 'completed', stars: 0..3 }
   `current` = level that gets the soft glow (last played / completed). */
(function (S) {
  'use strict';
  const { CONFIG, LEVELS } = S;
  const listeners = [];

  function defaults() {
    const levels = {};
    LEVELS.forEach((l, i) => { levels[l.id] = { status: i === 0 ? 'unlocked' : 'locked', stars: 0 }; });
    return { levels, current: LEVELS[0].id };
  }

  // Merge saved data over defaults so newly added levels just work.
  function normalize(saved) {
    const base = defaults();
    if (!saved || typeof saved !== 'object') return base;
    LEVELS.forEach((l, i) => {
      const s = saved.levels && saved.levels[l.id];
      if (!s) return;
      const status = ['locked', 'unlocked', 'completed'].includes(s.status) ? s.status : base.levels[l.id].status;
      const stars = Math.max(0, Math.min(CONFIG.MAX_STARS, s.stars | 0));
      base.levels[l.id] = { status: i === 0 && status === 'locked' ? 'unlocked' : status, stars: status === 'completed' ? stars : 0 };
    });
    if (LEVELS.some(l => l.id === saved.current)) base.current = saved.current;
    return base;
  }

  function load() {
    try { const raw = localStorage.getItem(CONFIG.STORAGE_KEY); if (raw) return normalize(JSON.parse(raw)); } catch (e) {}
    return defaults();
  }

  let state = load();

  function save() { try { localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(state)); } catch (e) {} }
  function emit() { listeners.forEach(fn => fn(state)); }

  S.Progress = {
    get: id => state.levels[id],
    current: () => state.current,
    onChange: fn => listeners.push(fn),

    /** Mark a level completed with 0–3 stars (best score kept) and unlock the next one. */
    complete(id, stars) {
      const lv = state.levels[id]; if (!lv) return;
      lv.status = 'completed';
      lv.stars = Math.max(lv.stars, Math.max(0, Math.min(CONFIG.MAX_STARS, stars | 0)));
      const i = LEVELS.findIndex(l => l.id === id);
      const next = LEVELS[i + 1];
      if (next && state.levels[next.id].status === 'locked') state.levels[next.id].status = 'unlocked';
      state.current = id;
      save(); emit();
    },

    setCurrent(id) { if (state.levels[id]) { state.current = id; save(); emit(); } },

    /** Wipe saved progress back to the default (Level 1 unlocked only). */
    reset() { state = defaults(); save(); emit(); },

    /** Debug: show the 1/2/3-star reference states WITHOUT touching saved data. */
    preview(stars) {
      state = defaults();
      state.levels[LEVELS[0].id] = { status: 'completed', stars };
      if (LEVELS[1]) state.levels[LEVELS[1].id].status = 'unlocked';
      state.current = LEVELS[0].id;
      emit();
    },

    /** Debug: go back to whatever is saved. */
    restore() { state = load(); emit(); },

    /** First level that is unlocked but not completed (null when everything is done). */
    frontier() { const l = LEVELS.find(l => state.levels[l.id].status === 'unlocked'); return l ? l.id : null; }
  };
})(window.Scoops);
