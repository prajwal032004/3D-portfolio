import type { CarId } from "@/data/cars";

/**
 * Car sounds made in the browser, with nothing to download.
 * Each engine is built the way a real one makes its noise: one burst of exhaust per cylinder, in that
 * engine's own firing pattern, looped and played faster as the revs climb. Gears, turbo and exhaust pops sit on top.
 */
type Voice = {
  beats: number[]; // loudness of each cylinder in firing order; uneven beats give a V8 its burble
  shift: number[]; // how late each burst arrives, as a share of the gap
  idle: number; red: number; // rpm
  ring: number; fall: number; // pitch and decay of one burst
  rasp: number; // noise inside the burst
  body: [hz: number, gain: number][]; // resonances of the exhaust
  turbo: number; whine: number; pops: number;
};
const VOICES: Record<string, Voice> = {
  // cross-plane V8: two banks firing unevenly
  gt500: { beats: [1, 0.62, 0.95, 0.5, 0.7, 1, 0.55, 0.85], shift: [0, 0.14, -0.06, 0.1, -0.1, 0.05, 0.16, -0.05], idle: 780, red: 7400, ring: 82, fall: 62, rasp: 0.2, body: [[95, 9], [210, 6], [620, 3]], turbo: 0, whine: 0.035, pops: 0.9 },
  // straight six, two turbos: even and smooth
  m2: { beats: [1, 0.93, 0.98, 0.92, 1, 0.95], shift: [0, 0.01, 0, 0.02, 0, 0.01], idle: 820, red: 7200, ring: 128, fall: 88, rasp: 0.16, body: [[160, 7], [420, 6], [1100, 4]], turbo: 0.06, whine: 0, pops: 0.6 },
  // air-cooled flat six: alternating banks, dry and raspy, one big lazy turbo
  p930: { beats: [1, 0.72, 0.96, 0.74, 1, 0.7], shift: [0, 0.08, 0, 0.09, 0, 0.07], idle: 900, red: 6800, ring: 150, fall: 70, rasp: 0.42, body: [[130, 5], [310, 8], [1500, 5]], turbo: 0.1, whine: 0.02, pops: 0.75 },
  // flat-plane V8 with turbos and an electric motor: hard, high and metallic
  p1: { beats: [1, 0.95, 1, 0.92, 0.98, 1, 0.94, 0.97], shift: [0, 0, 0.02, 0, 0.01, 0, 0.02, 0], idle: 1000, red: 8300, ring: 190, fall: 105, rasp: 0.26, body: [[180, 5], [520, 7], [1700, 6]], turbo: 0.09, whine: 0.06, pops: 1 },
};
const GEARS = [0.2, 0.33, 0.48, 0.65, 0.83, 1.08]; // top speed of each gear as a share of the car's own
const CYCLES = 12;

export class Engine {
  private c = new AudioContext();
  private out = this.c.createGain();
  private bus = this.c.createGain();
  private noise: AudioBuffer;
  private v: Voice = VOICES.gt500;
  private nodes: AudioScheduledSourceNode[] = [];
  private on!: AudioBufferSourceNode; private off!: AudioBufferSourceNode;
  private onG!: GainNode; private offG!: GainNode; private tone!: BiquadFilterNode;
  private turbo!: OscillatorNode; private turboG!: GainNode; private whine!: OscillatorNode; private whineG!: GainNode;
  private tyre = this.c.createGain(); private tyreF = this.c.createBiquadFilter();
  private air = this.c.createGain(); private hiss = this.c.createGain();
  private rpm = 900; private gear = 0; private cut = 0; private boost = 0; private gasWas = false; private pop = 0;
  private baseHz = 1;

  constructor() {
    const c = this.c;
    this.out.gain.value = 0.6;
    const limit = c.createDynamicsCompressor();
    limit.threshold.value = -14; limit.ratio.value = 5; limit.attack.value = 0.004; limit.release.value = 0.16;
    this.bus.connect(limit).connect(this.out).connect(c.destination);
    this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // a little echo off the showroom fronts
    const room = c.createConvolver(), ir = c.createBuffer(2, c.sampleRate * 0.5, c.sampleRate), wet = c.createGain();
    for (let ch = 0; ch < 2; ch++) { const x = ir.getChannelData(ch); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * 0.09)); }
    room.buffer = ir;
    wet.gain.value = 0.2;
    this.bus.connect(room).connect(wet).connect(this.out);
    const bed = (type: BiquadFilterType, hz: number, q: number, g: GainNode, f = c.createBiquadFilter()) => {
      const n = c.createBufferSource();
      n.buffer = this.noise; n.loop = true; f.type = type; f.frequency.value = hz; f.Q.value = q; g.gain.value = 0;
      n.connect(f).connect(g).connect(this.bus);
      n.start();
    };
    bed("bandpass", 1150, 5, this.tyre, this.tyreF);
    bed("lowpass", 420, 0.5, this.air);
    bed("highpass", 3600, 0.7, this.hiss);
    this.setCar("gt500");
  }

  /** Twelve turns of the engine, no two quite the same, as one seamless loop. */
  private loop(v: Voice, load: boolean) {
    const sr = this.c.sampleRate, n = v.beats.length, gap = Math.round((sr * 120) / 2600 / n), len = gap * n * CYCLES;
    const b = this.c.createBuffer(1, len, sr), d = b.getChannelData(0);
    this.baseHz = 2600;
    for (let k = 0; k < n * CYCLES; k++) {
      const i = k % n, at = Math.round((k + v.shift[i] + (Math.random() - 0.5) * 0.035) * gap), amp = v.beats[i] * (0.93 + Math.random() * 0.14) * (load ? 1 : 0.6);
      const ring = v.ring * (load ? 1.12 : 0.86), fall = v.fall * (load ? 0.85 : 1.35);
      for (let s = 0; s < gap * 3; s++) {
        const t = s / sr, e = Math.exp(-t * fall), hit = Math.exp(-t * 900);
        const y = Math.sin(2 * Math.PI * ring * t) * e + Math.sin(2 * Math.PI * ring * 2.9 * t) * e * e * 0.5 + (Math.random() * 2 - 1) * v.rasp * (load ? 1 : 0.5) * Math.exp(-t * fall * 2.2) + hit * (load ? 0.9 : 0.35);
        d[(((at + s) % len) + len) % len] += y * amp;
      }
    }
    let m = 0, avg = 0;
    for (const x of d) avg += x / len;
    for (let i = 0; i < len; i++) { d[i] = Math.tanh((d[i] - avg) * (load ? 1.5 : 0.9)); m = Math.max(m, Math.abs(d[i])); }
    for (let i = 0; i < len; i++) d[i] /= m;
    return b;
  }

  setCar(id: CarId | string) {
    const c = this.c, v = (this.v = VOICES[id] ?? VOICES.gt500);
    this.nodes.forEach((n) => { n.stop(); n.disconnect(); });
    const src = (b: AudioBuffer) => { const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; s.connect(g); s.start(); return [s, g] as const; };
    [this.on, this.onG] = src(this.loop(v, true));
    [this.off, this.offG] = src(this.loop(v, false));
    this.tone = c.createBiquadFilter();
    this.tone.type = "lowpass";
    this.tone.Q.value = 0.6;
    let end: AudioNode = this.tone;
    this.onG.connect(this.tone);
    this.offG.connect(this.tone);
    v.body.forEach(([hz, g]) => { const f = c.createBiquadFilter(); f.type = "peaking"; f.frequency.value = hz; f.Q.value = 1.1; f.gain.value = g; end.connect(f); end = f; });
    const level = c.createGain();
    level.gain.value = 0.3;
    end.connect(level).connect(this.bus);
    const whistle = (type: OscillatorType) => { const o = c.createOscillator(), g = c.createGain(); o.type = type; g.gain.value = 0; o.connect(g).connect(this.bus); o.start(); return [o, g] as const; };
    [this.turbo, this.turboG] = whistle("sine");
    [this.whine, this.whineG] = whistle("triangle");
    this.nodes = [this.on, this.off, this.turbo, this.whine];
    this.rpm = v.idle; this.gear = 0; this.boost = 0;
  }

  /** Called every frame: speed in m/s, throttle, nitro, slide 0 to 1, the car's top speed. */
  update(dt: number, speed: number, gas: boolean, nitro: boolean, slide: number, top: number, parked = false) {
    const { v, c } = this, t = c.currentTime, s = Math.abs(speed) / top;
    let want: number;
    if (parked) want = gas ? v.red * 0.72 : v.idle; // revving on the line
    else {
      const here = s / GEARS[this.gear];
      if (gas && here > 0.97 && this.gear < 5 && this.cut <= 0) { this.gear++; this.cut = 0.16; if (v.pops > 0.7) this.crackle(1, 0.35); }
      else if (this.gear > 0 && s < GEARS[this.gear - 1] * (gas ? 0.62 : 0.72)) { this.gear--; if (!gas) this.rpm += v.red * 0.12; }
      want = Math.max(v.idle, Math.min(1.02, s / GEARS[this.gear]) * v.red);
      if (gas && this.gear === 0) want = Math.max(want, v.red * 0.4); // clutch slip off the line
      want *= 1 + slide * 0.12;
    }
    this.cut -= dt;
    const pull = gas && this.cut <= 0;
    this.rpm += (want - this.rpm) * (1 - Math.exp(-(pull ? 11 : 6) * dt));
    const rate = this.rpm / this.baseHz, r = this.rpm / v.red;
    const wobble = r < 0.2 ? 1 + Math.sin(t * 9) * 0.012 : 1;
    this.on.playbackRate.setTargetAtTime(rate * wobble, t, 0.015);
    this.off.playbackRate.setTargetAtTime(rate * wobble, t, 0.015);
    this.onG.gain.setTargetAtTime(pull ? 0.62 + r * 0.5 : 0.06, t, 0.035);
    this.offG.gain.setTargetAtTime(pull ? 0.12 : 0.42 + r * 0.16, t, 0.06);
    this.tone.frequency.setTargetAtTime(500 + r * 3600 + (pull ? 1900 : 0), t, 0.05);
    // turbo spools up behind the throttle and sneezes when you lift
    this.boost += ((pull ? Math.min(1, r * 1.5) : 0) - this.boost) * (1 - Math.exp(-(pull ? 1.9 : 7) * dt));
    this.turbo.frequency.setTargetAtTime(2400 + this.boost * 6200, t, 0.06);
    this.turboG.gain.setTargetAtTime(this.boost * this.boost * v.turbo * 0.28, t, 0.05);
    this.whine.frequency.setTargetAtTime(220 + s * 2100 + this.rpm * 0.12, t, 0.04);
    this.whineG.gain.setTargetAtTime(parked ? 0 : Math.min(1, s * 2) * v.whine * 0.5, t, 0.08);
    if (this.gasWas && !gas) {
      if (v.turbo && this.boost > 0.45) this.burst(0.26, 2600, "bandpass", v.turbo * 2.2, 900);
      if (r > 0.5) this.pop = 0.75 * v.pops;
    }
    this.gasWas = gas;
    if (this.pop > 0 && !gas) { this.pop -= dt; if (Math.random() < dt * 15) this.crackle(1, 0.3 + Math.random() * 0.4); } else this.pop = 0;
    this.tyre.gain.setTargetAtTime(slide * 0.34, t, 0.05);
    this.tyreF.frequency.setTargetAtTime(880 + Math.min(1, s) * 420 + Math.sin(t * 23) * 60, t, 0.03);
    this.air.gain.setTargetAtTime(Math.min(0.3, s * s * 0.26), t, 0.1);
    this.hiss.gain.setTargetAtTime(nitro ? 0.16 : 0, t, 0.05);
  }

  private burst(len: number, hz: number, type: BiquadFilterType, vol: number, to = hz, q = 1) {
    const { c } = this, n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime;
    n.buffer = this.noise;
    f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(hz, t);
    f.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + len);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + len);
    n.connect(f).connect(g).connect(this.bus);
    n.start(t, Math.random());
    n.stop(t + len + 0.02);
  }
  private crackle(n: number, vol: number) { for (let i = 0; i < n; i++) this.burst(0.05 + Math.random() * 0.05, 900 + Math.random() * 900, "bandpass", vol, 260, 0.8); }
  private ping(f: number, at: number, len: number, vol: number, type: OscillatorType = "triangle") {
    const o = this.c.createOscillator(), g = this.c.createGain(), t = this.c.currentTime + at;
    o.type = type;
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(this.bus);
    o.start(t);
    o.stop(t + len + 0.05);
  }
  chime(last = false) { (last ? [523, 659, 784, 1047] : [784, 1175]).forEach((f, i) => this.ping(f, i * 0.09, last ? 0.6 : 0.28, 0.3)); }
  beep(go = false) { this.ping(go ? 1047 : 523, 0, go ? 0.5 : 0.18, 0.2, "square"); }
  horn() { [392, 494, 587].forEach((f) => this.ping(f, 0, 0.55, 0.13, "sawtooth")); }
  thud(k: number) { this.burst(0.28, 340, "lowpass", Math.min(1, 0.25 + k), 60); }
  /** Two cars meeting: the thump, the bodywork, then glass and trim if it was a hard one. */
  crash(k: number) {
    const f = Math.min(1, k);
    this.burst(0.4, 420, "lowpass", 0.5 + f * 0.9, 45);
    this.burst(0.2 + f * 0.25, 2400, "bandpass", 0.25 + f * 0.55, 500, 0.7);
    [211, 347, 523, 811, 1260].forEach((hz) => this.ping(hz * (0.92 + Math.random() * 0.16), Math.random() * 0.02, 0.12 + Math.random() * 0.3 * f, 0.07 + 0.09 * f, "square"));
    if (f > 0.4) for (let i = 0; i < 9 * f; i++) this.ping(2600 + Math.random() * 4200, 0.04 + Math.random() * 0.4, 0.06 + Math.random() * 0.1, 0.05, "sine");
  }
  mute(m: boolean) { this.out.gain.setTargetAtTime(m ? 0 : 0.6, this.c.currentTime, 0.03); }
  wake() { void this.c.resume(); }
  sleep() { void this.c.suspend(); }
  close() { void this.c.close(); }
}
