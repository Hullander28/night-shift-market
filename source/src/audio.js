const MUTE_KEY = "nsm-muted";

export class StoreAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.ambience = null;
    this.muted = localStorage.getItem(MUTE_KEY) === "1";
    this.unlocked = false;
    this.heartbeatTimer = 0;
  }

  async unlock() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.9;
      this.master.connect(this.ctx.destination);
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
      this.master.gain.setTargetAtTime(muted ? 0 : 0.9, this.ctx.currentTime, 0.02);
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

  startAmbience() {
    if (!this.ctx || this.ambience) return;
    const humGain = this.ctx.createGain();
    humGain.gain.value = 0.035;
    humGain.connect(this.master);

    const hum = this.ctx.createOscillator();
    hum.type = "sine";
    hum.frequency.value = 60;
    const hum2 = this.ctx.createOscillator();
    hum2.type = "sine";
    hum2.frequency.value = 120;
    const hum2Gain = this.ctx.createGain();
    hum2Gain.gain.value = 0.35;
    hum.connect(humGain);
    hum2.connect(hum2Gain);
    hum2Gain.connect(humGain);
    hum.start();
    hum2.start();

    const rainSrc = this.ctx.createBufferSource();
    rainSrc.buffer = this.noiseBuffer(2);
    rainSrc.loop = true;
    const rainFilter = this.ctx.createBiquadFilter();
    rainFilter.type = "bandpass";
    rainFilter.frequency.value = 1400;
    rainFilter.Q.value = 0.6;
    const rainGain = this.ctx.createGain();
    rainGain.gain.value = 0.045;
    rainSrc.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(this.master);
    rainSrc.start();

    this.ambience = { hum, hum2, rainSrc, humGain, rainGain };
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
    const gain = this.envGain(0.09, 0.16, 0.002);
    this.tone("square", 1860, 0.09, 0.16, gain);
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
    const gain = this.envGain(0.16, 0.2, 0.003);
    const osc = this.tone("sine", 140, 0.16, 0.2, gain);
    osc.frequency.exponentialRampToValueAtTime(70, this.now() + 0.12);
  }

  mopSquish() {
    if (!this.unlocked) return;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer(0.12);
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 700 + Math.random() * 400;
    const gain = this.envGain(0.12, 0.07, 0.004);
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
    if (!this.unlocked) return;
    const t = this.now();

    const sub = this.ctx.createOscillator();
    sub.type = "sine";
    sub.frequency.setValueAtTime(48, t);
    sub.frequency.exponentialRampToValueAtTime(26, t + 0.55);
    const subGain = this.ctx.createGain();
    subGain.gain.setValueAtTime(0.0001, t);
    subGain.gain.exponentialRampToValueAtTime(0.7, t + 0.02);
    subGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
    sub.connect(subGain);
    subGain.connect(this.master);
    sub.start(t);
    sub.stop(t + 0.72);

    const screech = this.ctx.createOscillator();
    screech.type = "sawtooth";
    screech.frequency.setValueAtTime(1900, t);
    screech.frequency.exponentialRampToValueAtTime(420, t + 0.45);
    const screechFilter = this.ctx.createBiquadFilter();
    screechFilter.type = "bandpass";
    screechFilter.frequency.value = 1600;
    screechFilter.Q.value = 7;
    const screechGain = this.ctx.createGain();
    screechGain.gain.setValueAtTime(0.0001, t);
    screechGain.gain.exponentialRampToValueAtTime(0.22, t + 0.015);
    screechGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    screech.connect(screechFilter);
    screechFilter.connect(screechGain);
    screechGain.connect(this.master);
    screech.start(t);
    screech.stop(t + 0.52);

    const burst = this.ctx.createBufferSource();
    burst.buffer = this.noiseBuffer(0.25);
    const burstFilter = this.ctx.createBiquadFilter();
    burstFilter.type = "highpass";
    burstFilter.frequency.value = 900;
    const burstGain = this.ctx.createGain();
    burstGain.gain.setValueAtTime(0.35, t);
    burstGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    burst.connect(burstFilter);
    burstFilter.connect(burstGain);
    burstGain.connect(this.master);
    burst.start(t);
    burst.stop(t + 0.24);

    const clang = this.ctx.createOscillator();
    clang.type = "square";
    clang.frequency.setValueAtTime(310, t);
    clang.frequency.exponentialRampToValueAtTime(90, t + 0.3);
    const clangGain = this.ctx.createGain();
    clangGain.gain.setValueAtTime(0.12, t);
    clangGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
    clang.connect(clangGain);
    clangGain.connect(this.master);
    clang.start(t);
    clang.stop(t + 0.34);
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
