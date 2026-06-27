/* ============================================================
   audio.js — all sound is synthesized with the Web Audio API.
   No audio files. Original cues only. Muteable. Starts on first
   user gesture (browser autoplay policy).
   ============================================================ */
(function () {
  let ctx = null;
  let master = null;
  let muted = false;

  function ensure() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
    return ctx;
  }

  // one synth voice
  function tone(freq, dur, opts) {
    if (muted) return;
    if (!ensure()) return;
    if (ctx.state === 'suspended') ctx.resume();
    opts = opts || {};
    const t0 = ctx.currentTime + (opts.delay || 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = opts.type || 'square';
    osc.frequency.setValueAtTime(freq, t0);
    if (opts.to) osc.frequency.exponentialRampToValueAtTime(opts.to, t0 + dur);
    const vol = opts.vol == null ? 0.25 : opts.vol;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(master);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }

  // short filtered noise burst (for the toss whoosh)
  function noise(dur, opts) {
    if (muted) return;
    if (!ensure()) return;
    opts = opts || {};
    const t0 = ctx.currentTime + (opts.delay || 0);
    const n = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass';
    f.frequency.setValueAtTime(opts.from || 1800, t0);
    f.frequency.exponentialRampToValueAtTime(opts.toFreq || 600, t0 + dur);
    const g = ctx.createGain(); g.gain.value = opts.vol == null ? 0.18 : opts.vol;
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t0); src.stop(t0 + dur);
  }

  // -- background music: a gentle looping lullaby (I-V-vi-IV in C) ---------
  let musicGain = null, musicFilter = null, musicOn = false;
  let barIndex = 0, nextBarTime = 0, musicTimer = null;
  const NF = {
    C2: 65.41, E2: 82.41, F2: 87.31, G2: 98.0, A2: 110.0,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0,
    A4: 440.0, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25,
  };
  const PROG = [
    { bass: 'C2', pad: ['C4', 'E4', 'G4'], mel: ['E4', 'G4', 'C5', 'G4'] },
    { bass: 'G2', pad: ['D4', 'G4', 'B4'], mel: ['D4', 'G4', 'B4', 'D5'] },
    { bass: 'A2', pad: ['C4', 'E4', 'A4'], mel: ['E4', 'A4', 'C5', 'A4'] },
    { bass: 'F2', pad: ['C4', 'F4', 'A4'], mel: ['A4', 'C5', 'E5', 'C5'] },
  ];
  const BAR = 2.4;  // seconds per bar — slow and calm

  function ensureMusic() {
    if (musicGain) return;
    musicFilter = ctx.createBiquadFilter();
    musicFilter.type = 'lowpass';
    musicFilter.frequency.value = 2200;          // warm, soft top end
    musicGain = ctx.createGain();
    musicGain.gain.value = 0.0001;
    musicGain.connect(musicFilter);
    musicFilter.connect(master);
  }
  function mnote(freq, t, dur, type, vol) {
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(musicGain);
    osc.start(t); osc.stop(t + dur + 0.05);
  }
  function scheduleBar(t) {
    const ch = PROG[barIndex % PROG.length];
    mnote(NF[ch.bass], t, BAR * 0.96, 'sine', 0.11);              // soft bass
    ch.pad.forEach((n) => mnote(NF[n], t, BAR * 0.9, 'triangle', 0.03)); // pad
    const step = BAR / 4;
    ch.mel.forEach((n, i) => mnote(NF[n], t + i * step, step * 0.8, 'triangle', 0.06));
    barIndex++;
  }
  function musicLoop() {
    if (!musicOn || !ctx) return;
    while (nextBarTime < ctx.currentTime + 0.35) { scheduleBar(nextBarTime); nextBarTime += BAR; }
  }

  const Audio = {
    // soft per-character text blip (skips spaces/newlines)
    blip(ch) {
      if (ch === ' ' || ch === '\n') return;
      tone(420 + Math.random() * 90, 0.03, { type: 'square', vol: 0.05 });
    },
    move()    { tone(620, 0.05, { type: 'square', vol: 0.12 }); },
    confirm() { tone(680, 0.05, { type: 'square', vol: 0.16 });
                tone(940, 0.07, { type: 'square', vol: 0.16, delay: 0.05 }); },
    cancel()  { tone(300, 0.08, { type: 'square', vol: 0.14, to: 180 }); },
    start()   { [523, 659, 880].forEach((f, i) =>
                  tone(f, 0.12, { type: 'triangle', vol: 0.2, delay: i * 0.09 })); },
    toss()    { noise(0.32, { from: 2200, toFreq: 500, vol: 0.16 });
                tone(500, 0.3, { type: 'sine', vol: 0.08, to: 200 }); },
    click()   { tone(1500, 0.03, { type: 'square', vol: 0.18 });
                tone(900, 0.04, { type: 'square', vol: 0.12, delay: 0.02 }); },
    caught()  { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
                  tone(f, 0.16, { type: 'triangle', vol: 0.24, delay: i * 0.11 }));
                tone(1318.5, 0.34, { type: 'triangle', vol: 0.22, delay: 0.46 }); },
    fail()    { tone(440, 0.18, { type: 'triangle', vol: 0.2 });
                tone(330, 0.28, { type: 'triangle', vol: 0.2, delay: 0.16 }); },

    setMuted(v) {
      muted = v;
      if (master) master.gain.value = v ? 0 : 0.5;
    },
    isMuted() { return muted; },
    // call on first gesture so the context is unlocked
    unlock() { if (ensure() && ctx.state === 'suspended') ctx.resume(); },

    startMusic() {
      if (!ensure()) return;
      ensureMusic();
      if (musicOn) return;
      musicOn = true; barIndex = 0; nextBarTime = ctx.currentTime + 0.15;
      musicGain.gain.cancelScheduledValues(ctx.currentTime);
      musicGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      musicGain.gain.linearRampToValueAtTime(1.0, ctx.currentTime + 2.0);  // fade in
      musicLoop();
      musicTimer = setInterval(musicLoop, 90);
    },
    stopMusic() {
      musicOn = false;
      if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
      if (musicGain) {
        musicGain.gain.cancelScheduledValues(ctx.currentTime);
        musicGain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
      }
    },
  };

  window.Game = window.Game || {};
  window.Game.Audio = Audio;
})();
