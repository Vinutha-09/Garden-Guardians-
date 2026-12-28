import { MUSIC_THEMES, midiToFreq } from '../assets/sounds/audioRecipes.js';

class SoundManager {
  constructor() {
    this.ctx = null;
    this.musicEnabled = true;
    this.sfxEnabled = true;
    this.musicVolume = 0.42;
    this.sfxVolume = 0.65;

    this.currentTheme = null;
    this.stepIndex = 0;
    this.musicTimer = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.lastPlayed = {};
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicEnabled ? this.musicVolume : 0;
      this.sfxGain.gain.value = this.sfxEnabled ? this.sfxVolume : 0;
      this.musicGain.connect(this.ctx.destination);
      this.sfxGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  applySettings({ musicEnabled, sfxEnabled, musicVolume, sfxVolume }) {
    if (typeof musicEnabled === 'boolean') this.musicEnabled = musicEnabled;
    if (typeof sfxEnabled === 'boolean') this.sfxEnabled = sfxEnabled;
    if (typeof musicVolume === 'number') this.musicVolume = Math.max(0, Math.min(1, musicVolume));
    if (typeof sfxVolume === 'number') this.sfxVolume = Math.max(0, Math.min(1, sfxVolume));

    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(
        this.musicEnabled ? this.musicVolume : 0,
        this.ctx.currentTime,
        0.04
      );
    }
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(
        this.sfxEnabled ? this.sfxVolume : 0,
        this.ctx.currentTime,
        0.04
      );
    }

    if (this.musicEnabled && this.currentTheme && !this.musicTimer) {
      this.startMusic(this.currentTheme);
    } else if (!this.musicEnabled && this.musicTimer) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  unlock() {
    const ctx = this.ensureContext();
    if (ctx && this.musicEnabled && this.currentTheme && !this.musicTimer) {
      this.startMusic(this.currentTheme);
    }
  }

  startMusic(themeName = 'day') {
    this.currentTheme = MUSIC_THEMES[themeName] ? themeName : 'day';
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (!this.musicEnabled) return;
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;

    const theme = MUSIC_THEMES[this.currentTheme];
    this.stepIndex = 0;
    const stepMs = (60 / theme.bpm / 2) * 1000;

    const tick = () => {
      if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const dur = (stepMs / 1000) * 0.92;
      const i = this.stepIndex;

      const leadNote = theme.melody[i % theme.melody.length];
      if (leadNote) {
        this._musicTone(midiToFreq(leadNote), now, dur * 1.15, theme.leadWave, 0.14);
      }
      const bassNote = theme.bass[i % theme.bass.length];
      if (bassNote) {
        this._musicTone(midiToFreq(bassNote), now, dur * 1.4, theme.bassWave, 0.16);
      }
      const harmNote = theme.harmony[i % theme.harmony.length];
      if (harmNote) {
        this._musicTone(midiToFreq(harmNote), now, dur * 0.85, 'sine', 0.08);
      }

      this.stepIndex = (i + 1) % Math.max(theme.melody.length, theme.bass.length);
    };

    tick();
    this.musicTimer = window.setInterval(tick, stepMs);
  }

  stopMusic() {
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  _musicTone(freq, start, dur, type, vol) {
    const ctx = this.ctx;
    if (!ctx || !this.musicGain) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);

    filter.type = 'lowpass';
    filter.frequency.value = type === 'sawtooth' || type === 'square' ? 1100 : 2400;

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(vol, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    osc.start(start);
    osc.stop(start + dur + 0.03);
  }

  _canPlay(key, minGapMs = 60) {
    if (!this.sfxEnabled) return false;
    const now = performance.now();
    if (this.lastPlayed[key] && now - this.lastPlayed[key] < minGapMs) return false;
    this.lastPlayed[key] = now;
    return true;
  }

  _tone(freq, endFreq, dur, type = 'sine', vol = 0.2, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(25, endFreq), t + dur);
    }
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + dur + 0.03);
  }

  _noise(dur = 0.25, vol = 0.25, cutoff = 900, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const t = ctx.currentTime + delay;
    const size = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, size, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < size; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / size);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, t);
    filter.frequency.exponentialRampToValueAtTime(160, t + dur);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(t);
  }

  playClick() {
    if (!this._canPlay('click', 45)) return;
    this._tone(560, 720, 0.07, 'triangle', 0.16);
  }

  playSelect() {
    if (!this._canPlay('select', 45)) return;
    this._tone(440, 620, 0.08, 'sine', 0.14);
  }

  playError() {
    if (!this._canPlay('error', 110)) return;
    this._tone(210, 150, 0.14, 'sawtooth', 0.11);
  }

  playPlant() {
    if (!this._canPlay('plant', 70)) return;
    this._tone(240, 510, 0.12, 'triangle', 0.22);
    this._tone(420, 640, 0.09, 'sine', 0.12, 0.05);
  }

  playShovel() {
    if (!this._canPlay('shovel', 80)) return;
    this._noise(0.11, 0.18, 650);
    this._tone(340, 190, 0.12, 'triangle', 0.14);
  }

  playSunCollect() {
    if (!this._canPlay('sun', 60)) return;
    this._tone(660, 880, 0.11, 'sine', 0.18);
    this._tone(990, 1320, 0.14, 'triangle', 0.12, 0.05);
  }

  playShoot(type = 'pea') {
    if (!this._canPlay(`shoot_${type}`, 90)) return;
    if (type === 'ice') {
      this._tone(920, 540, 0.09, 'sine', 0.11);
      this._tone(1280, 880, 0.07, 'triangle', 0.06, 0.02);
    } else if (type === 'fire') {
      this._noise(0.11, 0.1, 1400);
      this._tone(380, 180, 0.12, 'sawtooth', 0.09);
    } else {
      this._tone(520, 260, 0.075, 'triangle', 0.1);
    }
  }

  playHit(kind = 'normal') {
    if (!this._canPlay(`hit_${kind}`, 75)) return;
    if (kind === 'shield') {
      this._tone(260, 180, 0.06, 'square', 0.08);
    } else if (kind === 'ice') {
      this._tone(1100, 760, 0.05, 'sine', 0.06);
    } else if (kind === 'fire') {
      this._noise(0.07, 0.08, 1200);
    } else {
      this._tone(190, 110, 0.05, 'triangle', 0.07);
    }
  }

  playEnemyStep() {
    if (!this._canPlay('step', 420)) return;
    this._tone(115, 72, 0.06, 'sine', 0.045);
  }

  playEnemyDeath() {
    if (!this._canPlay('death', 80)) return;
    this._tone(320, 95, 0.16, 'triangle', 0.15);
    this._noise(0.12, 0.11, 800);
  }

  playExplosion() {
    if (!this._canPlay('boom', 120)) return;
    this._noise(0.55, 0.36, 950);
    this._tone(150, 38, 0.42, 'sawtooth', 0.28);
    this._tone(90, 28, 0.5, 'sine', 0.25);
  }

  playWaveHorn() {
    if (!this._canPlay('wave', 300)) return;
    this._tone(261.6, 261.6, 0.25, 'sawtooth', 0.11);
    this._tone(329.6, 329.6, 0.28, 'sawtooth', 0.11, 0.12);
    this._tone(392.0, 392.0, 0.45, 'triangle', 0.14, 0.24);
  }

  playBossRoar() {
    if (!this._canPlay('roar', 500)) return;
    this._tone(110, 52, 0.75, 'sawtooth', 0.24);
    this._noise(0.65, 0.22, 480);
  }

  playSweeper() {
    if (!this._canPlay('sweeper', 200)) return;
    this._tone(180, 520, 0.45, 'sawtooth', 0.18);
    this._noise(0.45, 0.14, 1200);
  }

  playVictory() {
    if (!this._canPlay('victory', 500)) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this._tone(n, n, idx === 3 ? 0.55 : 0.18, 'triangle', 0.2, idx * 0.12);
    });
    this._tone(523.25, 523.25, 0.55, 'sine', 0.12, 0.36);
  }

  playDefeat() {
    if (!this._canPlay('defeat', 500)) return;
    const notes = [392.0, 349.23, 311.13, 261.63];
    notes.forEach((n, idx) => {
      this._tone(n, n * 0.96, idx === 3 ? 0.65 : 0.22, 'triangle', 0.18, idx * 0.16);
    });
  }
}

export const soundManager = new SoundManager();
