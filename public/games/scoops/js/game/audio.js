/* =========================================================
   Lightweight Web Audio Synthesizer (Zero External Files)
   ========================================================= */

class GameAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureCtx() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone(freq, duration, type = "sine", volume = 0.16, delay = 0, slideTo = null) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playNoise(duration, volume = 0.08, delay = 0, f0 = 900, f1 = 2400) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(f0, now);
    filter.frequency.exponentialRampToValueAtTime(f1, now + duration);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  // Shop bell when a new customer walks up
  bell() {
    this.playTone(1318.5, 0.45, "sine", 0.14, 0);
    this.playTone(1760, 0.5, "sine", 0.09, 0.0);
    this.playTone(1568, 0.5, "sine", 0.12, 0.16);
  }

  // Picking an item up to drag it
  pickup() {
    this.playTone(480, 0.06, "triangle", 0.10, 0, 640);
  }

  // Ticking clock for the last seconds of a level
  tick(urgent = false) {
    this.playTone(urgent ? 1100 : 880, 0.05, "square", 0.05, 0);
  }

  // Customer is about to lose patience
  patienceWarning() {
    this.playTone(520, 0.12, "triangle", 0.10, 0);
    this.playTone(440, 0.16, "triangle", 0.10, 0.13);
  }

  // Short descending "game over" sting (the popup adds its own soft wah-wah on top)
  gameOver() {
    [392, 349.23, 311.13, 261.63].forEach((n, i) => {
      this.playTone(n, 0.3, "sawtooth", 0.07, i * 0.2, n * 0.94);
    });
  }

  click() {
    this.playTone(540, 0.07, "triangle", 0.12, 0, 720);
  }

  conePlace() {
    this.playTone(320, 0.09, "sine", 0.18, 0, 520);
    this.playTone(620, 0.08, "triangle", 0.12, 0.05, 760);
  }

  pour() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    // Creamy bubbly pour arpeggio
    this.playNoise(0.45, 0.07, 0, 500, 1800);
    const freqs = [280, 340, 410, 480, 560, 650];
    freqs.forEach((f, i) => {
      this.playTone(f, 0.09, "sine", 0.10, i * 0.075, f * 1.12);
    });
  }

  topping() {
    this.playTone(720, 0.06, "triangle", 0.12, 0, 920);
    this.playTone(880, 0.07, "sine", 0.12, 0.05, 1140);
    this.playTone(1040, 0.08, "triangle", 0.10, 0.10, 1280);
  }

  serveSuccess() {
    this.playTone(523.25, 0.12, "triangle", 0.16, 0);
    this.playTone(659.25, 0.12, "triangle", 0.16, 0.09);
    this.playTone(783.99, 0.14, "triangle", 0.18, 0.18);
    this.playTone(1046.5, 0.28, "sine", 0.18, 0.27);
  }

  starUnlock() {
    const notes = [587.33, 739.99, 880, 1174.66, 1479.98];
    notes.forEach((n, i) => {
      this.playTone(n, 0.22, "triangle", 0.18, i * 0.08);
    });
  }

  wrong() {
    this.playTone(230, 0.15, "sawtooth", 0.11, 0, 180);
    this.playTone(185, 0.22, "sawtooth", 0.11, 0.14, 140);
  }

  trash() {
    this.playNoise(0.18, 0.07, 0.02, 1800, 500);
    this.playTone(420, 0.14, "sine", 0.15, 0, 150);
    this.playTone(200, 0.12, "triangle", 0.10, 0.07, 110);
  }

  customerAngryLeave() {
    this.playTone(340, 0.16, "sawtooth", 0.09, 0, 220);
    this.playTone(240, 0.24, "sawtooth", 0.09, 0.15, 130);
  }

  win() {
    const melody = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const times = [0, 0.11, 0.22, 0.34, 0.50, 0.62];
    melody.forEach((n, i) => {
      this.playTone(n, i === melody.length - 1 ? 0.45 : 0.14, "triangle", 0.18, times[i]);
    });
  }

  lose() {
    const melody = [392, 349.23, 329.63, 261.63];
    melody.forEach((n, i) => {
      this.playTone(n, 0.26, "triangle", 0.15, i * 0.18);
    });
  }
}

window.gameAudio = new GameAudio();
