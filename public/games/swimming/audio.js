// ========================================================
// Audio Engine for Swimming Girl Game
// High-Fidelity Audio with Real Assets & Procedural Fallbacks
// ========================================================

class SoundManager {
    constructor() {
        this.ctx = null;
        this.muted = localStorage.getItem('swimming_game_muted') === 'true';
        this.masterGain = null;
        this.sfxGain = null;
        this.bgmGain = null;

        this.buffers = {};
        this.loadStarted = false;
        this.strokeIdx = 0;
        this.bgmPlaying = false;
        this.bgmVolume = 0.12; // Calmer, softer background music volume
        this.poolVolume = 0.07; // Gentle background pool ambience

        // Sound manifest mapping logical SFX keys to clean audio files
        this.soundManifest = {
            click: 'assets/sounds/click.mp3',
            star: 'assets/sounds/star.mp3',
            splash: 'assets/sounds/splash.mp3',
            jump: 'assets/sounds/jump.mp3',
            swim: 'assets/sounds/swim.mp3',
            crash: 'assets/sounds/crash.mp3',
            win: 'assets/sounds/win.mp3'
        };

        // Long-playing stream elements for Hawaiian BGM and ambient pool atmosphere
        try {
            this.bgmAudio = new Audio('assets/sounds/bgm.mp3');
            this.bgmAudio.loop = true;
            this.bgmAudio.volume = this.muted ? 0 : this.bgmVolume;
            this.bgmAudio.preload = 'auto';

            this.poolAudio = new Audio('assets/sounds/pool.mp3');
            this.poolAudio.loop = true;
            this.poolAudio.volume = this.muted ? 0 : this.poolVolume;
            this.poolAudio.preload = 'auto';
        } catch (e) {
            console.warn('HTML5 Audio init warning:', e);
            this.bgmAudio = null;
            this.poolAudio = null;
        }

        // Auto-unlock audio on first user gesture
        this.setupUserUnlock();

        // Start preloading SFX array buffers immediately
        this.preloadSFX();
    }

    setupUserUnlock() {
        const unlock = () => {
            this.ensureContext();
            if (this.bgmPlaying && this.bgmAudio && this.bgmAudio.paused && !this.muted) {
                this.bgmAudio.play().catch(() => {});
            }
            if (this.bgmPlaying && this.poolAudio && this.poolAudio.paused && !this.muted) {
                this.poolAudio.play().catch(() => {});
            }
            ['touchstart', 'touchend', 'mousedown', 'keydown', 'click'].forEach(evt => {
                window.removeEventListener(evt, unlock);
            });
        };
        ['touchstart', 'touchend', 'mousedown', 'keydown', 'click'].forEach(evt => {
            window.addEventListener(evt, unlock, { passive: true });
        });
    }

    init() {
        if (this.ctx) return;
        try {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (!AudioContextClass) return;
            this.ctx = new AudioContextClass();

            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.setValueAtTime(this.muted ? 0 : 1, this.ctx.currentTime);
            this.masterGain.connect(this.ctx.destination);

            this.sfxGain = this.ctx.createGain();
            this.sfxGain.gain.setValueAtTime(0.85, this.ctx.currentTime);
            this.sfxGain.connect(this.masterGain);

            this.bgmGain = this.ctx.createGain();
            this.bgmGain.gain.setValueAtTime(this.bgmVolume, this.ctx.currentTime);
            this.bgmGain.connect(this.masterGain);
        } catch (e) {
            console.warn('Web Audio Context initialization warning:', e);
        }
    }

    ensureContext() {
        if (!this.ctx) this.init();
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
        }
    }

    preloadSFX() {
        if (this.loadStarted) return;
        this.loadStarted = true;
        this.init();

        for (const [key, url] of Object.entries(this.soundManifest)) {
            fetch(url)
                .then(res => {
                    if (!res.ok) throw new Error('HTTP ' + res.status);
                    return res.arrayBuffer();
                })
                .then(buf => {
                    if (this.ctx) {
                        return this.ctx.decodeAudioData(buf);
                    }
                    return null;
                })
                .then(decoded => {
                    if (decoded) this.buffers[key] = decoded;
                })
                .catch(err => {
                    console.warn('SFX load fallback for ' + key + ':', err);
                });
        }
    }

    playBuffer(key, volume = 1.0, pitch = 1.0, offset = 0, duration = 0) {
        if (this.muted) return true;
        this.ensureContext();
        if (!this.ctx || !this.buffers[key]) return false;

        try {
            const source = this.ctx.createBufferSource();
            source.buffer = this.buffers[key];
            source.playbackRate.setValueAtTime(pitch, this.ctx.currentTime);

            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(volume, this.ctx.currentTime);

            source.connect(gain);
            gain.connect(this.sfxGain);

            if (duration > 0) {
                source.start(0, offset, duration);
            } else {
                source.start(0, offset);
            }
            return true;
        } catch (e) {
            console.warn('playBuffer error:', e);
            return false;
        }
    }

    toggleMute() {
        this.ensureContext();
        this.muted = !this.muted;
        try {
            localStorage.setItem('swimming_game_muted', this.muted);
        } catch (e) {}

        const now = this.ctx ? this.ctx.currentTime : 0;
        if (this.masterGain && this.ctx) {
            this.masterGain.gain.cancelScheduledValues(now);
            this.masterGain.gain.setValueAtTime(this.muted ? 0 : 1, now);
        }

        if (this.bgmAudio) {
            this.bgmAudio.volume = this.muted ? 0 : this.bgmVolume;
        }
        if (this.poolAudio) {
            this.poolAudio.volume = this.muted ? 0 : this.poolVolume;
        }

        return this.muted;
    }

    isMuted() {
        return this.muted;
    }

    // ---------------- SFX Players ----------------

    // Button click (Cartoon spring boing)
    playClick() {
        if (this.muted) return;
        if (this.playBuffer('click', 0.7)) return;

        // Fallback procedural click
        this.ensureContext();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(300, now + 0.05);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.05);
    }

    // Water splash when switching lanes
    playSplash() {
        if (this.muted) return;
        if (this.playBuffer('splash', 0.65)) return;

        // Fallback procedural splash
        this.ensureContext();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const bufferSize = this.ctx.sampleRate * 0.25;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1400, now);
        filter.frequency.exponentialRampToValueAtTime(350, now + 0.25);
        filter.Q.value = 3.0;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.6, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);
        noise.start(now);
    }

    // Big jump / dive into pool splash
    playJump() {
        if (this.muted) return;
        if (this.playBuffer('jump', 0.8)) return;
        this.playSplash();
    }

    // Swim stroke water lap
    playStroke() {
        if (this.muted) return;
        // Take a dynamic crisp slice from the continuous swimming recording
        const sliceOffset = (this.strokeIdx++ * 0.45) % 12;
        const pitchVar = 0.96 + Math.random() * 0.08;
        if (this.playBuffer('swim', 0.32, pitchVar, sliceOffset, 0.36)) return;

        // Fallback procedural stroke
        this.ensureContext();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.15);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.15);
    }

    // Star collect chime
    playStar() {
        if (this.muted) return;
        if (this.playBuffer('star', 0.85)) return;

        // Fallback procedural star
        this.ensureContext();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const notes = [880, 1174.66, 1760];
        notes.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const startTime = now + idx * 0.05;
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, startTime);
            gain.gain.setValueAtTime(0.3, startTime);
            gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.35);
            osc.connect(gain);
            gain.connect(this.sfxGain);
            osc.start(startTime);
            osc.stop(startTime + 0.35);
        });
    }

    // Boost whoosh + water rush
    playBoost() {
        if (this.muted) return;
        this.playBuffer('jump', 0.55, 1.4, 0, 1.0);

        this.ensureContext();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.exponentialRampToValueAtTime(900, now + 0.4);
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(600, now);
        filter.frequency.linearRampToValueAtTime(2500, now + 0.4);
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.linearRampToValueAtTime(0.45, now + 0.2);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.5);
    }

    // Shield pickup
    playShield() {
        if (this.muted) return;
        this.playBuffer('star', 0.6, 1.3);

        this.ensureContext();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.3);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.35);
    }

    // Obstacle smash during boost
    playSmash() {
        if (this.muted) return;
        if (this.playBuffer('crash', 0.6, 1.5, 0, 0.35)) return;

        this.ensureContext();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.exponentialRampToValueAtTime(100, now + 0.2);
        gain.gain.setValueAtTime(0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.25);
    }

    // Game Over / Obstacle Crash (Funny wobble boing + impact)
    playCrash() {
        if (this.muted) return;
        if (this.playBuffer('crash', 0.95)) return;

        // Fallback procedural crash
        this.ensureContext();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const oscGain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(120, now);
        osc.frequency.exponentialRampToValueAtTime(30, now + 0.4);
        oscGain.gain.setValueAtTime(0.7, now);
        oscGain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
        osc.connect(oscGain);
        oscGain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.4);
    }

    // Victory fanfare on level win
    playWin() {
        if (this.muted) return;
        if (this.playBuffer('win', 0.95)) return;

        // Fallback procedural victory arpeggio
        this.ensureContext();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const t = now + idx * 0.12;
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, t);
            gain.gain.setValueAtTime(0.32, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
            osc.connect(gain);
            gain.connect(this.sfxGain);
            osc.start(t);
            osc.stop(t + 0.5);
        });
    }

    // Sad descending notes for losing
    playLose() {
        if (this.muted) return;
        this.playBuffer('crash', 0.85);

        // Fallback procedural lose notes
        this.ensureContext();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        [392, 349.23, 293.66, 220].forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const t = now + 0.25 + idx * 0.2;
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, t);
            gain.gain.setValueAtTime(0.3, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
            osc.connect(gain);
            gain.connect(this.sfxGain);
            osc.start(t);
            osc.stop(t + 0.45);
        });
    }

    // ---------------- Tropical Hawaiian Background Music ----------------

    startBGM() {
        this.ensureContext();
        this.bgmPlaying = true;

        if (this.bgmAudio) {
            this.bgmAudio.currentTime = 0;
            this.bgmAudio.volume = this.muted ? 0 : this.bgmVolume;
            this.bgmAudio.play().catch(() => {});
        }
        if (this.poolAudio) {
            this.poolAudio.currentTime = 0;
            this.poolAudio.volume = this.muted ? 0 : this.poolVolume;
            this.poolAudio.play().catch(() => {});
        }
    }

    stopBGM() {
        this.bgmPlaying = false;
        if (this.bgmAudio) {
            this.bgmAudio.pause();
            this.bgmAudio.currentTime = 0;
        }
        if (this.poolAudio) {
            this.poolAudio.pause();
            this.poolAudio.currentTime = 0;
        }
    }

    pauseBGM() {
        if (this.bgmAudio) {
            this.bgmAudio.pause();
        }
        if (this.poolAudio) {
            this.poolAudio.pause();
        }
    }

    resumeBGM() {
        if (!this.bgmPlaying || this.muted) return;
        if (this.bgmAudio && this.bgmAudio.paused) {
            this.bgmAudio.play().catch(() => {});
        }
        if (this.poolAudio && this.poolAudio.paused) {
            this.poolAudio.play().catch(() => {});
        }
    }
}

window.soundManager = new SoundManager();
