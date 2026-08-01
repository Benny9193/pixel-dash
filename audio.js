// ============================================================
// PIXEL DASH — audio: chiptune SFX synth + music sequencer
// Loads after core.js. Globals: Audio2, Music.
// ============================================================
'use strict';

// ============================================================
// AUDIO — tiny chiptune SFX synth
// ============================================================
const Audio2 = {
  ctx: null, muted: false, sfxVol: 1,
  unlock() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  },
  tone(freq0, freq1, dur, type, vol, delay = 0) {
    if (!this.ctx || this.muted) return;
    vol *= this.sfxVol;
    if (vol < 0.001) return;               // exponential ramp can't start from 0
    const t = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(1, freq1), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.ctx.destination);
    o.start(t); o.stop(t + dur);
  },
  jump()   { this.tone(220, 520, 0.12, 'square', 0.12); },
  djump()  { this.tone(330, 660, 0.12, 'square', 0.12); },
  dash()   { this.tone(600, 120, 0.16, 'sawtooth', 0.12); },
  coin(streak = 0) {                        // chimes climb a semitone per quick pickup
    const m = Math.pow(2, Math.min(streak, 12) / 12);
    this.tone(900 * m, 1400 * m, 0.09, 'square', 0.10);
  },
  stomp()  {                                // crunch + low thump underneath
    this.tone(300, 80, 0.14, 'triangle', 0.2);
    this.tone(95, 38, 0.16, 'sine', 0.24);
  },
  tick()   { this.tone(880, 720, 0.03, 'square', 0.035); },   // soft menu tick
  hurt()   { this.tone(200, 60, 0.3, 'sawtooth', 0.16); },
  check()  { this.tone(500, 1000, 0.25, 'triangle', 0.14); },
  spring() { this.tone(280, 950, 0.2, 'square', 0.14); },
  crumble(vol = 0.1){ this.tone(160, 70, 0.2, 'triangle', vol); },
  boing()  { this.tone(160, 520, 0.25, 'sine', 0.18); },
  hiss(vol) {                               // steam blast: airy high sweep
    this.tone(1800, 500, 0.45, 'sawtooth', vol * 0.35);
    this.tone(900, 350, 0.3, 'triangle', vol * 0.3);
  },
  whir(vol) {                               // saw blade: buzzy blip
    this.tone(240, 180, 0.12, 'sawtooth', vol * 0.5);
  },
  zap(vol) {                                // electric barrier igniting
    this.tone(1800, 900, 0.12, 'sawtooth', vol * 0.35);
    this.tone(90, 60, 0.1, 'square', vol * 0.5);
  },
  thunder(vol) {                            // lightning strike: crack + rumble
    this.tone(1500, 300, 0.15, 'sawtooth', vol * 0.4);
    this.tone(80, 35, 0.6, 'square', vol * 0.7);
  },
  howl(vol) {                               // wind moan: long low sweeps
    this.tone(170, 70, 1.2, 'triangle', vol);
    this.tone(95, 55, 1.4, 'sine', vol * 0.8);
  },
  giggle(vol) {                             // ghost spots you: two-note chuckle
    this.tone(660, 540, 0.08, 'triangle', vol);
    this.tone(780, 620, 0.09, 'triangle', vol * 0.9, 0.11);
  },
  clank(vol) {                              // piston slam: low thud + metallic ring
    this.tone(160, 50, 0.1, 'square', vol);
    this.tone(900, 300, 0.05, 'triangle', vol * 0.6);
  },
};

// ============================================================
// MUSIC — chiptune step sequencer (8th notes, lookahead scheduling)
// ============================================================
const Music = {
  playing: false, step: 0, nextTime: 0, timer: null,
  current: 'normal', phase: 'main',
  gain: null, noiseBuf: null,

  // normal: upbeat C major, intro + A section + B section
  // tense: faster A minor (last heart) | title: calm & dreamy
  songs: {
    normal: {
      tempo: 142, melType: 'square', melVol: 0.045, bassVol: 0.1, hats: 'all',
      intro: {                                            // 2-bar drum/bass lead-in
        roots: [60, 60],
        melody: [
          [null, null, null, null, null, null, null, null],
          [null, null, null, null, 12, 16, 19, 24],       // pickup run
        ],
      },
      // bars 1-8 = A section (C G Am F C F G C), bars 9-16 = B section (F G Em Am F G C C)
      roots: [60, 55, 57, 53, 60, 53, 55, 60, 53, 55, 52, 57, 53, 55, 60, 60],
      melody: [
        [12, 16, 19, null, 12, 16, 19, null],
        [12, 16, 19, null, 19, 16, 12, 16],
        [12, 16, 19, null, 12, 16, 19, null],
        [12, 16, 19, 24, 19, 16, 12, null],
        [19, null, 16, null, 12, 16, 19, 24],
        [19, null, 16, null, 19, 21, 19, 16],
        [19, 16, 12, 16, 19, null, 21, 23],
        [24, 19, 16, 12, 19, null, 12, null],
        [16, null, null, 16, 17, 16, 12, null],           // B section: longer, singing lines
        [16, null, null, 16, 17, 16, 12, null],
        [15, null, 12, null, 15, null, 19, null],
        [15, 12, null, 12, null, null, null, null],
        [16, null, null, 16, 17, 16, 12, null],
        [19, null, null, 19, 21, 19, 16, null],
        [24, null, 19, null, 16, null, 12, null],
        [12, 14, 16, 19, 16, 14, 12, null],
      ],
      bass: [0, null, 0, 12, null, 0, 12, null],          // offsets from root-24
      kick: [0, 4], snare: [4],
    },
    tense: {
      tempo: 170, melType: 'square', melVol: 0.045, bassVol: 0.1, hats: 'all',
      roots: [57, 57, 53, 55, 57, 57, 52, 52],            // Am Am F G Am Am E E
      melody: [
        [12, 15, 19, null, 12, 15, 19, 20],
        [19, 15, 12, null, 15, 12, null, null],
        [12, 15, 19, null, 12, 15, 19, 24],
        [19, null, 17, null, 15, null, 14, null],
        [12, 15, 19, null, 12, 15, 19, 20],
        [24, 20, 19, 15, 12, null, 15, null],
        [16, null, 12, null, 16, 19, 16, 12],
        [16, 12, null, 12, null, 12, 14, 15],
      ],
      bass: [0, 0, 0, 0, 0, 0, 0, 0],
      kick: [0, 2, 4, 6], snare: [4],
    },
    cave: {
      tempo: 112, melType: 'triangle', melVol: 0.055, bassVol: 0.09, hats: 'sparse',
      roots: [57, 53, 60, 55, 57, 53, 52, 52],            // Am F C G Am F E E
      melody: [
        [12, null, null, 15, null, 12, null, null],
        [16, null, null, 19, null, 16, null, null],
        [12, null, null, 16, null, 19, null, null],
        [14, null, null, 12, null, null, null, null],
        [12, null, null, 15, null, 19, null, null],
        [21, null, 19, null, 16, null, null, null],
        [15, null, null, 12, null, 15, null, null],
        [12, null, null, null, null, null, 14, 15],
      ],
      bass: [0, null, null, null, 0, null, null, null],
      kick: [0], snare: [4],
    },
    lava: {
      tempo: 152, melType: 'square', melVol: 0.045, bassVol: 0.11, hats: 'all',
      roots: [52, 52, 48, 50, 52, 52, 57, 50],            // Em Em C D Em Em Am D
      melody: [
        [12, 12, null, 12, 15, null, 12, null],
        [12, 12, null, 12, 17, null, 15, null],
        [12, null, 16, null, 19, 16, 12, null],
        [14, null, 14, 17, 14, null, 12, null],
        [12, 12, null, 12, 15, null, 19, null],
        [20, null, 19, null, 15, 12, 15, null],
        [15, null, 12, null, 15, 19, 15, 12],
        [14, 14, null, 14, null, 14, 15, 17],
      ],
      bass: [0, 0, 12, 0, 0, 12, 0, 0],
      kick: [0, 2, 4, 6], snare: [4],
    },
    sky: {
      tempo: 132, melType: 'square', melVol: 0.04, bassVol: 0.09, hats: 'all',
      roots: [60, 55, 57, 53, 60, 55, 62, 55],            // C G Am F C G D G
      melody: [
        [19, null, 16, 19, null, 24, null, 19],
        [19, null, 14, 19, null, 23, null, 19],
        [16, null, 12, 16, null, 19, null, 24],
        [21, null, 17, 21, null, 16, null, 12],
        [19, null, 16, 19, null, 24, null, 26],
        [23, null, 19, null, 14, null, 19, null],
        [17, null, 14, null, 10, null, 14, 17],
        [12, null, null, 16, 19, null, 24, null],
      ],
      bass: [0, null, null, 12, null, null, 0, null],
      kick: [0, 4], snare: [4],
    },
    ice: {
      tempo: 104, melType: 'triangle', melVol: 0.06, bassVol: 0.07, hats: 'sparse',
      roots: [60, 57, 53, 55, 60, 57, 50, 55],            // C Am F G C Am D G
      melody: [
        [24, null, 19, null, 16, null, 19, null],
        [24, null, 19, null, 15, null, 19, null],
        [21, null, 17, null, 16, null, 12, null],
        [19, null, 14, null, 12, null, 14, null],
        [24, null, 19, null, 16, null, 19, null],
        [27, null, 24, null, 19, null, 15, null],
        [26, null, 21, null, 17, null, 14, null],
        [19, null, null, null, 16, null, 14, null],
      ],
      bass: [0, null, null, null, 12, null, null, null],
      kick: [0], snare: [],
    },
    mines: {
      tempo: 118, melType: 'square', melVol: 0.04, bassVol: 0.11, hats: 'all',
      roots: [50, 50, 53, 55, 50, 50, 57, 55],            // Dm Dm F G Dm Dm Am G
      melody: [
        [12, null, 15, null, 12, 15, 17, null],
        [12, null, 15, null, 19, 17, 15, null],
        [16, null, 12, null, 16, null, 19, null],
        [14, null, 12, null, 14, 17, 14, null],
        [12, null, 15, null, 12, 15, 17, null],
        [20, null, 19, null, 17, 15, 12, null],
        [15, null, 12, null, 15, null, 17, null],
        [14, 12, null, 14, null, 15, 14, 12],
      ],
      bass: [0, 0, null, 0, 12, 0, null, 0],
      kick: [0, 4], snare: [4],
    },
    hollow: {
      tempo: 112, melType: 'triangle', melVol: 0.055, bassVol: 0.08, hats: 'sparse',
      roots: [57, 55, 53, 55, 57, 55, 60, 52],            // Am G F G Am G C E
      melody: [
        [12, 15, null, 12, 15, null, 19, null],
        [14, 17, null, 14, 17, null, 19, null],
        [16, null, 12, null, 16, 19, 16, null],
        [14, null, 17, null, 19, null, 14, null],
        [12, 15, null, 12, 15, null, 19, null],
        [19, null, 17, null, 14, null, 17, null],
        [16, 12, null, 16, null, 19, null, 24],
        [15, null, 14, null, 12, null, null, null],
      ],
      bass: [0, null, 12, null, 0, null, 12, null],
      kick: [0, 4], snare: [],
    },
    factory: {
      tempo: 126, melType: 'square', melVol: 0.04, bassVol: 0.12, hats: 'all',
      roots: [52, 52, 55, 57, 52, 52, 50, 55],            // Em Em G A Em Em D G
      melody: [
        [12, null, 12, null, 15, 12, null, null],
        [12, null, 12, null, 17, 15, null, null],
        [14, null, 12, null, 14, null, 17, null],
        [15, null, 14, null, 12, null, 14, null],
        [12, null, 12, null, 15, 12, null, null],
        [19, null, 17, null, 15, null, 12, null],
        [14, 12, null, 14, null, 15, null, 17],
        [12, null, null, 12, null, null, 15, 14],
      ],
      bass: [0, 0, 12, 0, 0, 12, 0, 12],
      kick: [0, 2, 4, 6], snare: [4],
    },
    tesla: {
      tempo: 138, melType: 'square', melVol: 0.035, bassVol: 0.1, hats: 'all',
      roots: [57, 57, 53, 55, 57, 57, 60, 55],            // Am Am F G Am Am C G
      melody: [
        [12, 19, 15, 19, 12, 19, 15, 19],
        [12, 19, 15, 19, 14, 19, 15, 19],
        [16, 19, 12, 19, 16, 19, 12, 19],
        [14, 17, 12, 17, 14, 17, 10, 17],
        [12, 19, 15, 19, 12, 19, 15, 19],
        [20, 19, 17, 19, 15, 19, 12, 19],
        [24, null, 19, null, 15, null, 19, null],
        [14, null, 15, null, 17, null, 19, null],
      ],
      bass: [0, null, 0, null, 0, null, 0, 12],
      kick: [0, 4], snare: [4],
    },
    storm: {
      tempo: 136, melType: 'square', melVol: 0.04, bassVol: 0.11, hats: 'all',
      roots: [57, 55, 57, 53, 57, 55, 60, 52],            // Am G Am F Am G C E
      melody: [
        [12, null, 15, 12, null, 19, 15, 12],
        [14, null, 17, 14, null, 19, 17, 14],
        [12, null, 15, 12, null, 19, 15, 12],
        [16, null, 12, null, 17, null, 16, null],
        [12, null, 15, 12, null, 19, 15, 12],
        [14, null, 17, 14, null, 23, 19, 17],
        [24, null, 19, 16, 24, null, 19, 16],
        [15, null, 14, null, 12, null, 14, 15],
      ],
      bass: [0, 0, null, 0, 12, 0, null, 0],
      kick: [0, 2, 4, 6], snare: [4],
    },
    finale: {
      tempo: 144, melType: 'square', melVol: 0.042, bassVol: 0.11, hats: 'all',
      roots: [57, 53, 55, 52, 57, 53, 60, 60],            // Am F G E Am F C C
      melody: [
        [12, null, 15, 19, null, 15, 19, 24],
        [16, null, 17, 21, null, 17, 21, 24],
        [19, null, 14, 19, null, 23, 19, 14],
        [15, 12, null, 15, null, 19, null, 24],
        [12, null, 15, 19, null, 15, 19, 24],
        [16, null, 17, 21, null, 24, 21, 17],
        [19, 17, 15, 14, 19, null, 24, null],
        [24, null, 19, null, 16, null, 19, null],
      ],
      bass: [0, 0, 12, 0, 0, 12, 0, 12],
      kick: [0, 2, 4, 6], snare: [4],
    },
    title: {
      tempo: 92, melType: 'triangle', melVol: 0.06, bassVol: 0.07, hats: 'sparse',
      roots: [60, 57, 53, 55, 60, 57, 53, 55],            // C Am F G, twice with variation
      melody: [
        [16, null, null, 19, null, null, 24, null],
        [15, null, null, 19, null, null, 24, null],
        [16, null, null, 19, null, 21, null, null],
        [19, null, null, 16, null, null, 14, null],
        [16, null, null, 19, null, null, 24, null],
        [24, null, null, 22, null, null, 19, null],
        [21, null, null, 19, null, null, 16, null],
        [14, null, null, null, 16, null, null, null],
      ],
      bass: [0, null, null, null, null, null, 12, null],
      kick: [], snare: [],
    },
  },

  freq(m) { return 440 * Math.pow(2, (m - 69) / 12); },

  ensureNodes() {
    if (!this.gain && Audio2.ctx) {
      this.gain = Audio2.ctx.createGain();
      this.gain.gain.value = Audio2.muted ? 0 : volMusic;
      this.gain.connect(Audio2.ctx.destination);
      const len = Audio2.ctx.sampleRate * 0.2;
      this.noiseBuf = Audio2.ctx.createBuffer(1, len, Audio2.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
  },
  setMuted(m) { if (this.gain) this.gain.gain.value = m ? 0 : volMusic; },
  setVolume() { if (this.gain && !Audio2.muted) this.gain.gain.value = volMusic; },

  note(t, midi, dur, type, vol) {
    const c = Audio2.ctx;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.value = this.freq(midi);
    g.gain.setValueAtTime(vol, t);
    g.gain.setValueAtTime(vol, t + dur * 0.6);
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.gain);
    o.start(t); o.stop(t + dur);
  },
  hat(t, vol) {
    const c = Audio2.ctx;
    const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter();
    s.buffer = this.noiseBuf;
    f.type = 'highpass'; f.frequency.value = 6000;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
    s.connect(f); f.connect(g); g.connect(this.gain);
    s.start(t); s.stop(t + 0.05);
  },
  snareHit(t) {
    const c = Audio2.ctx;
    const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter();
    s.buffer = this.noiseBuf;
    f.type = 'bandpass'; f.frequency.value = 1800;
    g.gain.setValueAtTime(0.09, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    s.connect(f); f.connect(g); g.connect(this.gain);
    s.start(t); s.stop(t + 0.12);
  },
  kickHit(t) {
    const c = Audio2.ctx;
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(45, t + 0.09);
    g.gain.setValueAtTime(0.22, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    o.connect(g); g.connect(this.gain);
    o.start(t); o.stop(t + 0.12);
  },

  play(name) {
    if (!Audio2.ctx) return;
    this.stop();
    this.ensureNodes();
    this.current = name;
    this.phase = this.songs[name].intro ? 'intro' : 'main';
    this.step = 0;
    this.playing = true;
    this.nextTime = Audio2.ctx.currentTime + 0.06;
    this.timer = setInterval(() => this.tick(), 25);
  },
  stop() {
    this.playing = false;
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
  },
  // switch between gameplay themes (normal <-> tense); never yanks the title theme
  setMode(m) {
    if (this.current === m || this.current === 'title') return;
    this.current = m; this.phase = 'main'; this.step = 0;
  },

  tick() {
    const c = Audio2.ctx;
    while (this.nextTime < c.currentTime + 0.14) {
      const song = this.songs[this.current];
      const inIntro = this.phase === 'intro' && song.intro;
      const pat = inIntro ? song.intro : song;
      const totalSteps = pat.roots.length * 8;
      const stepDur = 60 / song.tempo / 2;               // 8th note
      const bar = Math.floor(this.step / 8);
      const beat = this.step % 8;
      const root = pat.roots[bar];
      const mel = pat.melody[bar][beat];
      const t = this.nextTime;

      if (mel !== null) this.note(t, root + mel, stepDur * 0.95, song.melType, song.melVol * (melodyDuck ? 0.12 : 1));
      const b = song.bass[beat];
      if (b !== null) this.note(t, root - 24 + b, stepDur * 0.9, 'triangle', song.bassVol);
      if (song.hats === 'all') this.hat(t, beat % 2 === 0 ? 0.03 : 0.015);
      else if (beat === 0 || beat === 4) this.hat(t, 0.012);
      if (song.kick.includes(beat)) this.kickHit(t);
      if (song.snare.includes(beat)) this.snareHit(t);

      this.nextTime += stepDur;
      this.step++;
      if (this.step >= totalSteps) {
        this.step = 0;
        if (inIntro) this.phase = 'main';
      }
    }
  },

  winJingle() {
    this.stop();
    if (!Audio2.ctx || !this.gain) return;
    const t0 = Audio2.ctx.currentTime + 0.05;
    // fanfare: C E G C' + chord stab
    const seq = [[72, 0, 0.14], [76, 0.14, 0.14], [79, 0.28, 0.14], [84, 0.42, 0.4]];
    for (const [m, dt2, d] of seq) this.note(t0 + dt2, m, d, 'square', 0.07);
    [60, 64, 67, 72].forEach(m => this.note(t0 + 0.9, m, 0.7, 'square', 0.04));
    [48, 55].forEach(m => this.note(t0 + 0.9, m, 0.7, 'triangle', 0.09));
    this.kickHit(t0 + 0.42); this.kickHit(t0 + 0.9);
  },
  victoryJingle() {                      // the grand finale fanfare
    this.stop();
    if (!Audio2.ctx || !this.gain) return;
    const t0 = Audio2.ctx.currentTime + 0.05;
    const seq = [[72, 0, 0.12], [76, 0.12, 0.12], [79, 0.24, 0.12], [84, 0.36, 0.18],
                 [79, 0.54, 0.09], [84, 0.63, 0.3], [88, 0.96, 0.12], [91, 1.08, 0.12], [96, 1.2, 0.5]];
    for (const [m, dt2, d] of seq) this.note(t0 + dt2, m, d, 'square', 0.07);
    [60, 64, 67, 72, 76, 79].forEach(m => this.note(t0 + 1.75, m, 1.2, 'square', 0.03));
    [48, 52, 55].forEach(m => this.note(t0 + 1.75, m, 1.2, 'triangle', 0.08));
    this.kickHit(t0 + 0.36); this.kickHit(t0 + 0.96);
    this.snareHit(t0 + 1.2); this.kickHit(t0 + 1.75); this.snareHit(t0 + 1.75);
  },
  worldJingle() {                        // grander: first-time world completion
    this.stop();
    if (!Audio2.ctx || !this.gain) return;
    const t0 = Audio2.ctx.currentTime + 0.05;
    const seq = [[72, 0, 0.12], [76, 0.12, 0.12], [79, 0.24, 0.12], [84, 0.36, 0.12], [88, 0.48, 0.12], [91, 0.6, 0.35]];
    for (const [m, dt2, d] of seq) this.note(t0 + dt2, m, d, 'square', 0.07);
    [60, 64, 67, 72, 76].forEach(m => this.note(t0 + 1.05, m, 0.9, 'square', 0.035));
    [48, 55].forEach(m => this.note(t0 + 1.05, m, 0.9, 'triangle', 0.09));
    this.kickHit(t0 + 0.48); this.snareHit(t0 + 0.6); this.kickHit(t0 + 1.05);
  },
};

// keep audio in sync with tab visibility (rAF pauses when hidden)
document.addEventListener('visibilitychange', () => {
  if (!Audio2.ctx) return;
  if (document.hidden) Audio2.ctx.suspend();
  else if (!Audio2.muted) Audio2.ctx.resume();
});
