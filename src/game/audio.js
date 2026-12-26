class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (this.muted) return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx?.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(m) {
    this.muted = Boolean(m);
  }

  _osc(type, f0, f1, dur, gainVal = 0.09, delay = 0) {
    if (this.muted || !this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, t0);
    if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(25, f1), t0 + dur);
    g.gain.setValueAtTime(gainVal, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  _noise(dur, gainVal = 0.08, hpFreq = 600) {
    if (this.muted || !this.ctx) return;
    const bufferSize = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = hpFreq;
    const g = this.ctx.createGain();
    const t0 = this.ctx.currentTime;
    g.gain.setValueAtTime(gainVal, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.ctx.destination);
    src.start(t0);
  }

  click() {
    this._osc('triangle', 520, 320, 0.045, 0.05);
  }

  saw() {
    this._noise(0.06, 0.045, 1800);
    this._osc('sawtooth', 260, 180, 0.06, 0.03);
  }

  hammer() {
    this._osc('square', 170, 48, 0.16, 0.11);
    this._noise(0.11, 0.09, 400);
  }

  flip() {
    this._osc('triangle', 180, 560, 0.14, 0.09);
  }

  rocket() {
    this._noise(0.18, 0.065, 900);
    this._osc('sawtooth', 280, 120, 0.15, 0.04);
  }

  explosion() {
    this._noise(0.32, 0.13, 180);
    this._osc('sine', 120, 32, 0.3, 0.16);
  }

  laser() {
    this._osc('sawtooth', 780, 340, 0.09, 0.045);
  }

  zap() {
    this._osc('square', 920, 180, 0.08, 0.05);
    this._noise(0.06, 0.05, 2200);
  }

  boost() {
    this._noise(0.22, 0.075, 500);
    this._osc('triangle', 140, 320, 0.18, 0.05);
  }

  bounce() {
    this._osc('sine', 240, 620, 0.12, 0.08);
  }

  shieldBlock() {
    this._osc('triangle', 980, 640, 0.07, 0.05);
  }

  coin() {
    this._osc('sine', 880, 1320, 0.09, 0.07, 0);
    this._osc('sine', 1320, 1760, 0.14, 0.07, 0.06);
  }

  win() {
    [523, 659, 784, 1046].forEach((f, i) => this._osc('triangle', f, f, 0.22, 0.08, i * 0.09));
  }

  lose() {
    [340, 280, 220, 160].forEach((f, i) => this._osc('sawtooth', f, f * 0.9, 0.24, 0.055, i * 0.1));
  }

  crate() {
    [440, 554, 659, 880].forEach((f, i) => this._osc('triangle', f, f * 1.02, 0.2, 0.08, i * 0.07));
  }
}

export const sfx = new SoundFX();
