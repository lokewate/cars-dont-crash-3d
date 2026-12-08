// Web Audio API Synthesizer for Engine ("Vrooom"), Realistic Brake Scrub, Horn, Cash, Siren
export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.isMuted = false;
    this.initialized = false;

    this.engineGain = null;
    this.engineFilter = null;
    this.osc1 = null;
    this.osc2 = null;

    this.brakeGain = null;
    this.refuelGain = null;
    this.refuelOsc = null;
    this.sirenGain = null;
    this.sirenOsc = null;
  }

  init() {
    if (this.initialized) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();

    // 1. Continuous Smooth Sports Engine (dual detuned oscillators + lowpass warmth)
    this.engineFilter = this.ctx.createBiquadFilter();
    this.engineFilter.type = 'lowpass';
    this.engineFilter.frequency.value = 260;
    this.engineFilter.Q.value = 1.4;

    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.value = 0.0;

    this.osc1 = this.ctx.createOscillator();
    this.osc1.type = 'sawtooth';
    this.osc1.frequency.value = 65;

    this.osc2 = this.ctx.createOscillator();
    this.osc2.type = 'triangle';
    this.osc2.frequency.value = 130;

    const g1 = this.ctx.createGain();
    g1.gain.value = 0.45;
    const g2 = this.ctx.createGain();
    g2.gain.value = 0.55;

    this.osc1.connect(g1).connect(this.engineFilter);
    this.osc2.connect(g2).connect(this.engineFilter);
    this.engineFilter.connect(this.engineGain).connect(this.ctx.destination);
    this.osc1.start();
    this.osc2.start();

    // 2. Realistic Brake / Tire Asphalt Scrub (band-passed noise)
    const bufSize = this.ctx.sampleRate * 2;
    const noiseBuf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;

    const noiseSrc = this.ctx.createBufferSource();
    noiseSrc.buffer = noiseBuf;
    noiseSrc.loop = true;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1100;
    bp.Q.value = 1.8;

    this.brakeGain = this.ctx.createGain();
    this.brakeGain.gain.value = 0.0;
    noiseSrc.connect(bp).connect(this.brakeGain).connect(this.ctx.destination);
    noiseSrc.start();

    // 3. Refueling Pump Hum
    this.refuelOsc = this.ctx.createOscillator();
    this.refuelOsc.type = 'triangle';
    this.refuelOsc.frequency.value = 120;
    this.refuelGain = this.ctx.createGain();
    this.refuelGain.gain.value = 0.0;
    this.refuelOsc.connect(this.refuelGain).connect(this.ctx.destination);
    this.refuelOsc.start();

    // 4. Police Siren
    this.sirenOsc = this.ctx.createOscillator();
    this.sirenOsc.type = 'sine';
    this.sirenOsc.frequency.value = 650;
    this.sirenGain = this.ctx.createGain();
    this.sirenGain.gain.value = 0.0;
    this.sirenOsc.connect(this.sirenGain).connect(this.ctx.destination);
    this.sirenOsc.start();

    this.initialized = true;
  }

  resume() {
    if (!this.initialized) this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.isMuted && this.engineGain && this.brakeGain && this.sirenGain && this.refuelGain) {
      this.engineGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
      this.brakeGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
      this.refuelGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
      this.sirenGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
    }
    return this.isMuted;
  }

  updateEngine(speed, maxSpeed, isAccelerating, isStalled) {
    if (!this.initialized || !this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.isMuted || isStalled) {
      this.engineGain.gain.setTargetAtTime(0, now, 0.06);
      return;
    }

    const ratio = Math.min(1, Math.max(0, Math.abs(speed) / Math.max(1, maxSpeed)));
    // Stop extra acceleration revving once car reaches max speed
    const atMax = Math.min(1, Math.max(0, (ratio - 0.94) / 0.05));
    const accelFactor = isAccelerating ? 1 - atMax : 0;

    const baseFreq = 58 + Math.pow(ratio, 0.85) * 115 + accelFactor * 18;
    this.osc1.frequency.setTargetAtTime(baseFreq, now, 0.05);
    this.osc2.frequency.setTargetAtTime(baseFreq * 2.0, now, 0.05);
    this.engineFilter.frequency.setTargetAtTime(220 + ratio * 680 + accelFactor * 240, now, 0.06);

    const cruiseGain = ratio < 0.7 ? 0.03 + (ratio / 0.7) * 0.06 : 0.09 - ((ratio - 0.7) / 0.3) * 0.045;
    const totalGain = cruiseGain + accelFactor * 0.035;
    this.engineGain.gain.setTargetAtTime(totalGain, now, 0.06);
  }

  setBraking(active, severity = 0.5) {
    if (!this.initialized || !this.ctx) return;
    const target = !this.isMuted && active ? 0.025 + Math.min(1, severity) * 0.045 : 0;
    this.brakeGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.04);
  }

  setRefueling(active, timeSec = 0) {
    if (!this.initialized || !this.ctx || !this.refuelGain) return;
    const now = this.ctx.currentTime;
    if (!this.isMuted && active) {
      const pulse = (Math.sin(timeSec * 14.0) * 0.5 + 0.5) * 0.03 + 0.02;
      this.refuelOsc.frequency.setTargetAtTime(115 + Math.sin(timeSec * 6.0) * 12, now, 0.04);
      this.refuelGain.gain.setTargetAtTime(pulse, now, 0.04);
    } else {
      this.refuelGain.gain.setTargetAtTime(0, now, 0.05);
    }
  }

  setSiren(active, timeSec = 0) {
    if (!this.initialized || !this.ctx) return;
    const now = this.ctx.currentTime;
    if (!this.isMuted && active) {
      this.sirenOsc.frequency.setTargetAtTime(680 + Math.sin(timeSec * 7.5) * 190, now, 0.03);
      this.sirenGain.gain.setTargetAtTime(0.06, now, 0.05);
    } else {
      this.sirenGain.gain.setTargetAtTime(0, now, 0.05);
    }
  }

  playHorn() {
    this.resume();
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    for (const f of [415, 510]) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = f;
      g.gain.setValueAtTime(0.08, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.connect(g).connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.34);
    }
  }

  playBeep(freq = 880, dur = 0.14) {
    this.resume();
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.1, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  playCash() {
    this.playBeep(988, 0.12);
    setTimeout(() => this.playBeep(1318, 0.22), 90);
  }

  playCrash() {
    this.resume();
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.28);
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.32);
  }
}
