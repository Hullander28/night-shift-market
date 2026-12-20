const MUTE_KEY = "nsm-muted";

export class StoreAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.ambience = null;
    this.muted = localStorage.getItem(MUTE_KEY) === "1";
    this.unlocked = false;
    this.heartbeatTimer = 0;
    this.distantTimer = 0;
  }

  async unlock() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.86;
      this.comp = this.ctx.createDynamicsCompressor();
      this.comp.threshold.value = -12;
      this.comp.knee.value = 10;
      this.comp.ratio.value = 3.2;
      this.comp.attack.value = 0.004;
      this.comp.release.value = 0.16;
      this.master.connect(this.comp);
      this.comp.connect(this.ctx.destination);
    }
    if (this.ctx.state !== "running") {
      await this.ctx.resume();
    }
    this.unlocked = true;
    this.startAmbience();
  }

  setMuted(muted) {
    this.muted = muted;
    localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
    if (this.master) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.86, this.ctx.currentTime, 0.02);
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  now() {
    return this.ctx ? this.ctx.currentTime : 0;
  }

  envGain(duration, peak = 0.2, attack = 0.005) {
    const gain = this.ctx.createGain();
    const t = this.now();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(peak, t + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    gain.connect(this.master);
    return gain;
  }

  tone(type, freq, duration, peak, dest) {
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.now());
    osc.connect(dest);
    osc.start();
    osc.stop(this.now() + duration + 0.02);
    return osc;
  }

  noiseBuffer(seconds = 1) {
    const length = Math.floor(this.ctx.sampleRate * seconds);
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  seamlessNoise(seconds = 4) {
    const rate = this.ctx.sampleRate;
    const length = Math.floor(rate * seconds);
    const fade = Math.floor(rate * 0.08);
    const raw = new Float32Array(length + fade);
    for (let i = 0; i < raw.length; i += 1) raw[i] = Math.random() * 2 - 1;
    const buffer = this.ctx.createBuffer(1, length, rate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = raw[i];
    for (let i = 0; i < fade; i += 1) {
      const t = i / fade;
      data[i] = raw[length + i] * (1 - t) + raw[i] * t;
    }
    return buffer;
  }

  startAmbience() {
    if (!this.ctx || this.ambience) return;
    const t = this.now();

    const score = this.ctx.createGain();
    score.gain.value = 0.085;
    score.connect(this.master);

    const droneFilter = this.ctx.createBiquadFilter();
    droneFilter.type = "lowpass";
    droneFilter.frequency.value = 180;
    droneFilter.Q.value = 0.7;
    droneFilter.connect(score);

    const drones = [
      { freq: 41.2, type: "sine", gain: 0.55 },
      { freq: 43.7, type: "sine", gain: 0.42 },
      { freq: 61.8, type: "triangle", gain: 0.16 },
    ].map((spec) => {
      const osc = this.ctx.createOscillator();
      osc.type = spec.type;
      osc.frequency.value = spec.freq;
      const gain = this.ctx.createGain();
      gain.gain.value = spec.gain;
      osc.connect(gain);
      gain.connect(droneFilter);
      osc.start(t);
      return osc;
    });

    const drift = this.ctx.createOscillator();
    drift.type = "sine";
    drift.frequency.value = 0.035;
    const driftGain = this.ctx.createGain();
    driftGain.gain.value = 1.6;
    drift.connect(driftGain);
    driftGain.connect(drones[1].frequency);
    drift.start(t);

    const toneFilter = this.ctx.createBiquadFilter();
    toneFilter.type = "bandpass";
    toneFilter.frequency.value = 220;
    toneFilter.Q.value = 2.4;
    const toneGain = this.ctx.createGain();
    toneGain.gain.value = 0.045;
    toneFilter.connect(toneGain);
    toneGain.connect(score);

    const tones = [146.8, 155.6, 207.6].map((freq, index) => {
      const osc = this.ctx.createOscillator();
      osc.type = index === 2 ? "sawtooth" : "triangle";
      osc.frequency.value = freq;
      osc.detune.value = index === 1 ? 11 : -7;
      const gain = this.ctx.createGain();
      gain.gain.value = index === 2 ? 0.18 : 0.34;
      osc.connect(gain);
      gain.connect(toneFilter);
      osc.start(t);
      return osc;
    });

    const toneSweep = this.ctx.createOscillator();
    toneSweep.type = "sine";
    toneSweep.frequency.value = 0.021;
    const toneSweepGain = this.ctx.createGain();
    toneSweepGain.gain.value = 48;
    toneSweep.connect(toneSweepGain);
    toneSweepGain.connect(toneFilter.frequency);
    toneSweep.start(t);

    const high = this.ctx.createOscillator();
    high.type = "sine";
    high.frequency.value = 2460;
    const highGain = this.ctx.createGain();
    highGain.gain.value = 0.01;
    const highFilter = this.ctx.createBiquadFilter();
    highFilter.type = "bandpass";
    highFilter.frequency.value = 2500;
    highFilter.Q.value = 6;
    high.connect(highFilter);
    highFilter.connect(highGain);
    highGain.connect(score);
    high.start(t);

    const highPulse = this.ctx.createOscillator();
    highPulse.type = "sine";
    highPulse.frequency.value = 0.07;
    const highPulseGain = this.ctx.createGain();
    highPulseGain.gain.value = 0.006;
    highPulse.connect(highPulseGain);
    highPulseGain.connect(highGain.gain);
    highPulse.start(t);

    const air = this.ctx.createBufferSource();
    air.buffer = this.seamlessNoise(5);
    air.loop = true;
    const airFilter = this.ctx.createBiquadFilter();
    airFilter.type = "bandpass";
    airFilter.frequency.value = 900;
    airFilter.Q.value = 0.5;
    const airGain = this.ctx.createGain();
    airGain.gain.value = 0.028;
    air.connect(airFilter);
    airFilter.connect(airGain);
    airGain.connect(score);
    air.start(t);

    this.ambience = {
      score,
      drones,
      tones,
      highGain,
      airGain,
      tension: "calm",
      lastScream: null,
    };
    this.scheduleDistantSound();
  }

  scheduleDistantSound() {
    if (!this.ctx || !this.ambience) return;
    const wait = 4200 + Math.random() * 7800;
    this.distantTimer = window.setTimeout(() => {
      if (this.unlocked && this.ambience) this.playDistantSound();
      this.scheduleDistantSound();
    }, wait);
  }

  playDistantSound() {
    if (!this.unlocked || !this.ambience) return;
    const t = this.now();
    const kind = Math.floor(Math.random() * 3);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.connect(this.ambience.score);
    if (kind === 0) {
      const osc = this.ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(92 + Math.random() * 30, t);
      osc.frequency.exponentialRampToValueAtTime(58, t + 1.6);
      gain.gain.exponentialRampToValueAtTime(0.05, t + 0.4);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
      osc.connect(gain);
      osc.start(t);
      osc.stop(t + 1.9);
    } else if (kind === 1) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.seamlessNoise(0.8);
      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 480 + Math.random() * 220;
      filter.Q.value = 3;
      gain.gain.exponentialRampToValueAtTime(0.035, t + 0.2);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      noise.connect(filter);
      filter.connect(gain);
      noise.start(t);
      noise.stop(t + 0.95);
    } else {
      const osc = this.ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(310 + Math.random() * 40, t);
      osc.frequency.exponentialRampToValueAtTime(180, t + 0.7);
      gain.gain.exponentialRampToValueAtTime(0.028, t + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
      osc.connect(gain);
      osc.start(t);
      osc.stop(t + 0.9);
    }
  }

  setTension(mode = "calm") {
    if (!this.ambience) return;
    const t = this.now();
    const levels = {
      calm: { gain: 0.085, high: 0.006, air: 0.016, detune: 0 },
      flicker: { gain: 0.12, high: 0.012, air: 0.024, detune: 16 },
      blackout: { gain: 0.14, high: 0.016, air: 0.028, detune: 26 },
      scare: { gain: 0.028, high: 0.003, air: 0.007, detune: 8 },
    };
    const level = levels[mode] || levels.calm;
    this.ambience.tension = mode;
    this.ambience.score.gain.setTargetAtTime(level.gain, t, 0.08);
    this.ambience.highGain.gain.setTargetAtTime(level.high, t, 0.1);
    this.ambience.airGain.gain.setTargetAtTime(level.air, t, 0.1);
    this.ambience.tones.forEach((osc, index) => {
      osc.detune.setTargetAtTime((index === 1 ? 11 : -7) + level.detune, t, 0.12);
    });
  }

  debugState() {
    return {
      unlocked: this.unlocked,
      muted: this.muted,
      scoreRunning: Boolean(this.ambience),
      tension: this.ambience?.tension || null,
      lastScream: this.ambience?.lastScream || null,
      context: this.ctx?.state || null,
    };
  }

  doorbell() {
    if (!this.unlocked) return;
    const gain = this.envGain(0.55, 0.12, 0.01);
    const osc = this.tone("sine", 880, 0.55, 0.12, gain);
    osc.frequency.exponentialRampToValueAtTime(660, this.now() + 0.18);
    const gain2 = this.envGain(0.7, 0.08, 0.02);
    this.tone("sine", 1320, 0.7, 0.08, gain2);
  }

  scanBeep() {
    if (!this.unlocked) return;
    const gain = this.envGain(0.09, 0.22, 0.002);
    this.tone("square", 1860, 0.09, 0.22, gain);
  }

  chaChing() {
    if (!this.unlocked) return;
    const gain = this.envGain(0.35, 0.14, 0.004);
    const osc = this.tone("triangle", 980, 0.35, 0.14, gain);
    osc.frequency.exponentialRampToValueAtTime(1480, this.now() + 0.08);
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer(0.2);
    const filter = this.ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 2500;
    const nGain = this.envGain(0.18, 0.08, 0.002);
    noise.connect(filter);
    filter.connect(nGain);
    noise.start();
    noise.stop(this.now() + 0.2);
  }

  restockThud() {
    if (!this.unlocked) return;
    const gain = this.envGain(0.16, 0.28, 0.003);
    const osc = this.tone("sine", 140, 0.16, 0.28, gain);
    osc.frequency.exponentialRampToValueAtTime(70, this.now() + 0.12);
  }

  footstep(speed = 1) {
    if (!this.unlocked) return;
    const t = this.now();
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer(0.08);
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 420 + Math.random() * 180;
    const gain = this.ctx.createGain();
    const peak = 0.07 + Math.min(0.06, speed * 0.02);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(peak, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    noise.start(t);
    noise.stop(t + 0.1);
    const thump = this.ctx.createOscillator();
    thump.type = "sine";
    thump.frequency.setValueAtTime(78 + Math.random() * 10, t);
    thump.frequency.exponentialRampToValueAtTime(42, t + 0.07);
    const thumpGain = this.ctx.createGain();
    thumpGain.gain.setValueAtTime(0.0001, t);
    thumpGain.gain.exponentialRampToValueAtTime(0.05, t + 0.006);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
    thump.connect(thumpGain);
    thumpGain.connect(this.master);
    thump.start(t);
    thump.stop(t + 0.09);
  }

  mopSquish() {
    if (!this.unlocked) return;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer(0.12);
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 700 + Math.random() * 400;
    const gain = this.envGain(0.12, 0.18, 0.004);
    noise.connect(filter);
    filter.connect(gain);
    noise.start();
    noise.stop(this.now() + 0.13);
  }

  flickerBuzz() {
    if (!this.unlocked) return;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer(0.18);
    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1800;
    const gain = this.envGain(0.18, 0.06, 0.002);
    noise.connect(filter);
    filter.connect(gain);
    noise.start();
    noise.stop(this.now() + 0.18);
  }

  electricPop() {
    if (!this.unlocked) return;
    const gain = this.envGain(0.08, 0.18, 0.001);
    this.tone("square", 90, 0.08, 0.18, gain);
    this.flickerBuzz();
  }

  scareStinger() {
    this.monsterScream();
  }

  monsterScream() {
    if (!this.unlocked) return;
    this.setTension("scare");
    const variants = ["shriek", "roar", "howl", "rasp"];
    let variant = variants[Math.floor(Math.random() * variants.length)];
    if (this.ambience?.lastScream?.variant === variant) {
      variant = variants[(variants.indexOf(variant) + 1) % variants.length];
    }
    const t = this.now();
    const specs = {
      shriek: { start: 780, mid: 1180, end: 420, dur: 0.92, formants: [820, 1480, 2680], peak: 0.42 },
      roar: { start: 210, mid: 340, end: 140, dur: 1.05, formants: [520, 980, 1900], peak: 0.46 },
      howl: { start: 460, mid: 620, end: 280, dur: 1.12, formants: [700, 1240, 2300], peak: 0.4 },
      rasp: { start: 540, mid: 390, end: 180, dur: 0.98, formants: [640, 1320, 2500], peak: 0.44 },
    };
    const spec = specs[variant];
    if (this.ambience) this.ambience.lastScream = { variant, at: t, peak: spec.peak };

    const screamBus = this.ctx.createGain();
    screamBus.gain.setValueAtTime(0.0001, t);
    screamBus.gain.exponentialRampToValueAtTime(spec.peak, t + 0.018);
    screamBus.gain.exponentialRampToValueAtTime(spec.peak * 0.72, t + spec.dur * 0.45);
    screamBus.gain.exponentialRampToValueAtTime(0.0001, t + spec.dur);
    screamBus.connect(this.master);

    const shaper = this.ctx.createWaveShaper();
    const curve = new Float32Array(256);
    for (let i = 0; i < curve.length; i += 1) {
      const x = (i * 2) / (curve.length - 1) - 1;
      curve[i] = Math.tanh(x * 1.7);
    }
    shaper.curve = curve;
    shaper.oversample = "2x";
    shaper.connect(screamBus);

    const voice = this.ctx.createGain();
    voice.gain.value = 0.7;
    voice.connect(shaper);

    const growl = this.ctx.createOscillator();
    growl.type = "sawtooth";
    growl.frequency.setValueAtTime(spec.start, t);
    growl.frequency.exponentialRampToValueAtTime(spec.mid, t + 0.12);
    growl.frequency.exponentialRampToValueAtTime(spec.end, t + spec.dur);
    const vibrato = this.ctx.createOscillator();
    vibrato.type = "sine";
    vibrato.frequency.value = variant === "roar" ? 7.5 : 11 + Math.random() * 4;
    const vibratoGain = this.ctx.createGain();
    vibratoGain.gain.value = variant === "shriek" ? 28 : 16;
    vibrato.connect(vibratoGain);
    vibratoGain.connect(growl.frequency);
    growl.connect(voice);
    growl.start(t);
    vibrato.start(t);
    growl.stop(t + spec.dur + 0.02);
    vibrato.stop(t + spec.dur + 0.02);

    const throat = this.ctx.createOscillator();
    throat.type = "square";
    throat.frequency.setValueAtTime(spec.start * 0.5, t);
    throat.frequency.exponentialRampToValueAtTime(Math.max(40, spec.end * 0.55), t + spec.dur);
    const throatGain = this.ctx.createGain();
    throatGain.gain.value = 0.22;
    throat.connect(throatGain);
    throatGain.connect(voice);
    throat.start(t);
    throat.stop(t + spec.dur + 0.02);

    spec.formants.forEach((freq, index) => {
      const formant = this.ctx.createBiquadFilter();
      formant.type = "bandpass";
      formant.frequency.setValueAtTime(freq * (0.94 + Math.random() * 0.12), t);
      formant.frequency.exponentialRampToValueAtTime(freq * 0.78, t + spec.dur);
      formant.Q.value = 4.5 + index;
      const formantGain = this.ctx.createGain();
      formantGain.gain.value = index === 0 ? 0.9 : 0.55;
      voice.connect(formant);
      formant.connect(formantGain);
      formantGain.connect(shaper);
    });

    const breath = this.ctx.createBufferSource();
    breath.buffer = this.noiseBuffer(spec.dur);
    const breathFilter = this.ctx.createBiquadFilter();
    breathFilter.type = "bandpass";
    breathFilter.frequency.value = variant === "rasp" ? 1800 : 1400;
    breathFilter.Q.value = 0.8;
    const breathGain = this.ctx.createGain();
    breathGain.gain.setValueAtTime(0.0001, t);
    breathGain.gain.exponentialRampToValueAtTime(0.16, t + 0.03);
    breathGain.gain.exponentialRampToValueAtTime(0.0001, t + spec.dur);
    breath.connect(breathFilter);
    breathFilter.connect(breathGain);
    breathGain.connect(shaper);
    breath.start(t);
    breath.stop(t + spec.dur);

    const body = this.ctx.createOscillator();
    body.type = "sine";
    body.frequency.setValueAtTime(variant === "roar" ? 62 : 78, t);
    body.frequency.exponentialRampToValueAtTime(36, t + spec.dur);
    const bodyGain = this.ctx.createGain();
    bodyGain.gain.setValueAtTime(0.0001, t);
    bodyGain.gain.exponentialRampToValueAtTime(0.28, t + 0.02);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, t + spec.dur);
    body.connect(bodyGain);
    bodyGain.connect(this.master);
    body.start(t);
    body.stop(t + spec.dur + 0.02);
  }

  heartbeat(duration = 2.4) {
    if (!this.unlocked) return;
    const start = this.now();
    const beats = Math.floor(duration / 0.72);
    for (let i = 0; i < beats; i += 1) {
      const t = start + i * 0.72;
      const fade = 1 - i / beats;
      this.thump(t, 0.22 * fade);
      this.thump(t + 0.18, 0.14 * fade);
    }
  }

  thump(time, peak) {
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(62, time);
    osc.frequency.exponentialRampToValueAtTime(38, time + 0.16);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), time + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.2);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(time);
    osc.stop(time + 0.22);
  }
}
