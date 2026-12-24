// 8-Bit & Lofi Beats Radio (4 Tracks) + Per-Car 8-Bit/Lofi Engine Sound Models
window.DRIFT = window.DRIFT || {};

window.DRIFT.Audio = (function () {
  let ctx = null;
  let masterGain = null;
  let musicGain = null;
  let sfxGain = null;
  let rainGain = null;

  // Dual-oscillator 8-bit + lofi engine synth
  let engineOsc = null;
  let engineSubOsc = null;
  let engineFilter = null;
  let engineGain = null;
  let engineSubGain = null;
  let driftNoiseGain = null;
  let driftFilter = null;

  let musicEnabled = true;
  let musicVolume = 0.72;
  let sfxVolume = 0.6;
  let started = false;
  let beatTimer = null;
  let stepIndex = 0;
  let currentTrackIdx = 0;

  let carSoundProfile = {
    wave: 'square',
    baseHz: 58,
    maxHz: 175,
    filterHz: 340,
    subMix: 0.45,
    turboChirp: false,
  };

  // 5 Original Lofi & 8-Bit Chillhop Tracks (unlocked progressively by collecting Golden Cassettes!)
  const TRACKS = [
    {
      name: 'Sunset Tape',
      unlockCassettes: 0,
      bpm: 76,
      rain: 0.0,
      chiptune: false,
      chords: [
        [174.61, 220.00, 261.63, 329.63],
        [164.81, 196.00, 246.94, 293.66],
        [146.83, 174.61, 220.00, 261.63, 329.63],
        [130.81, 164.81, 196.00, 246.94],
      ],
      bass: [87.31, 82.41, 73.42, 65.41],
      melody: [
        523.25, null, null, 659.25, null, null, 587.33, null, null, 523.25, null, null, 440.00, null, null, null,
        493.88, null, null, 440.00, null, null, 392.00, null, null, null, 440.00, null, 392.00, null, null, null,
        440.00, null, null, 523.25, null, null, 587.33, null, 659.25, null, 587.33, null, 523.25, null, null, null,
        392.00, null, null, 440.00, null, null, 523.25, null, null, null, 493.88, null, 392.00, null, null, null,
      ],
      kicks: [0, 7, 10],
      snares: [4, 12],
      hats: [0, 2, 4, 6, 8, 10, 12, 14, 15],
    },
    {
      name: '8-Bit Lofi',
      unlockCassettes: 5,
      bpm: 80,
      rain: 0.0,
      chiptune: true,
      chords: [
        [130.81, 164.81, 196.00, 246.94],
        [146.83, 174.61, 220.00, 261.63],
        [164.81, 196.00, 246.94, 293.66],
        [174.61, 220.00, 261.63, 329.63],
      ],
      bass: [65.41, 73.42, 82.41, 87.31],
      melody: [
        523.25, null, 659.25, null, 783.99, null, 659.25, null, 523.25, null, 587.33, null, 659.25, null, null, null,
        587.33, null, 698.46, null, 880.00, null, 698.46, null, 587.33, null, 523.25, null, 440.00, null, null, null,
        493.88, null, 587.33, null, 783.99, null, 659.25, null, 587.33, null, 493.88, null, 392.00, null, null, null,
        523.25, null, 659.25, null, 783.99, null, 1046.5, null, 880.00, null, 783.99, null, 659.25, null, null, null,
      ],
      kicks: [0, 6, 8, 10],
      snares: [4, 12],
      hats: [0, 2, 4, 6, 8, 10, 12, 14, 15],
    },
    {
      name: 'Midnight Rain',
      unlockCassettes: 15,
      bpm: 70,
      rain: 0.14,
      chiptune: false,
      chords: [
        [220.00, 261.63, 329.63, 392.00, 493.88],
        [174.61, 220.00, 261.63, 329.63],
        [146.83, 174.61, 220.00, 261.63, 329.63],
        [164.81, 207.65, 246.94, 293.66],
      ],
      bass: [110.00, 87.31, 73.42, 82.41],
      melody: [
        659.25, null, null, null, 587.33, null, 523.25, null, null, null, 493.88, null, 440.00, null, null, null,
        523.25, null, null, 659.25, null, null, 523.25, null, null, 440.00, null, null, null, null, null, null,
        587.33, null, null, 523.25, null, null, 440.00, null, 493.88, null, 523.25, null, 440.00, null, null, null,
        493.88, null, null, null, 415.30, null, 493.88, null, null, null, 329.63, null, null, null, null, null,
      ],
      kicks: [0, 6, 10],
      snares: [4, 12],
      hats: [0, 2, 4, 6, 8, 10, 12, 14],
    },
    {
      name: 'Matcha Cloud',
      unlockCassettes: 30,
      bpm: 82,
      rain: 0.0,
      chiptune: false,
      chords: [
        [130.81, 164.81, 196.00, 246.94, 293.66],
        [220.00, 261.63, 329.63, 392.00],
        [174.61, 220.00, 261.63, 329.63],
        [196.00, 246.94, 293.66, 349.23, 440.00],
      ],
      bass: [65.41, 110.00, 87.31, 98.00],
      melody: [
        523.25, null, 587.33, null, 659.25, null, null, 783.99, null, null, 659.25, null, 587.33, null, null, null,
        523.25, null, null, 440.00, null, null, 523.25, null, 659.25, null, null, null, 523.25, null, null, null,
        440.00, null, 523.25, null, 659.25, null, null, 587.33, null, null, 523.25, null, 440.00, null, null, null,
        392.00, null, 493.88, null, 587.33, null, 659.25, null, 587.33, null, null, 493.88, null, null, null, null,
      ],
      kicks: [0, 3, 8, 10],
      snares: [4, 12],
      hats: [0, 2, 4, 6, 8, 10, 12, 14, 15],
    },
    {
      name: 'Tokyo Driftwave',
      unlockCassettes: 50,
      bpm: 86,
      rain: 0.0,
      chiptune: true,
      chords: [
        [196.00, 246.94, 293.66, 369.99], // Gmaj7
        [164.81, 196.00, 246.94, 293.66], // Em7
        [130.81, 164.81, 196.00, 246.94], // Cmaj7
        [146.83, 185.00, 220.00, 293.66], // Dmaj
      ],
      bass: [98.00, 82.41, 65.41, 73.42],
      melody: [
        783.99, null, 739.99, null, 587.33, null, 493.88, null, 587.33, null, 739.99, null, 783.99, null, null, null,
        659.25, null, 587.33, null, 493.88, null, 392.00, null, 493.88, null, 587.33, null, 659.25, null, null, null,
        523.25, null, 587.33, null, 659.25, null, 783.99, null, 659.25, null, 587.33, null, 523.25, null, null, null,
        587.33, null, 659.25, null, 739.99, null, 880.00, null, 783.99, null, 739.99, null, 587.33, null, null, null,
      ],
      kicks: [0, 4, 8, 10, 14],
      snares: [4, 12],
      hats: [0, 2, 4, 6, 8, 10, 12, 14, 15],
    },
  ];

  function init() {
    if (started) {
      if (ctx && ctx.state === 'suspended') ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    ctx = new AudioCtx();

    masterGain = ctx.createGain();
    masterGain.gain.value = 0.75;
    masterGain.connect(ctx.destination);

    const musicTone = ctx.createBiquadFilter();
    musicTone.type = 'lowpass';
    musicTone.frequency.value = 3400;
    musicTone.connect(masterGain);

    musicGain = ctx.createGain();
    musicGain.gain.value = musicEnabled ? musicVolume : 0.0;
    musicGain.connect(musicTone);

    sfxGain = ctx.createGain();
    sfxGain.gain.value = sfxVolume * 0.6;
    sfxGain.connect(masterGain);

    startVinylAndRain();

    // 8-Bit + Lofi Car Engine Synth (main wave + sub-octave warm triangle)
    engineOsc = ctx.createOscillator();
    engineOsc.type = carSoundProfile.wave;
    engineOsc.frequency.value = carSoundProfile.baseHz;

    engineSubOsc = ctx.createOscillator();
    engineSubOsc.type = 'triangle';
    engineSubOsc.frequency.value = carSoundProfile.baseHz * 0.5;

    engineFilter = ctx.createBiquadFilter();
    engineFilter.type = 'lowpass';
    engineFilter.frequency.value = carSoundProfile.filterHz;

    engineGain = ctx.createGain();
    engineGain.gain.value = 0.0;

    engineSubGain = ctx.createGain();
    engineSubGain.gain.value = carSoundProfile.subMix;

    engineOsc.connect(engineFilter);
    engineSubOsc.connect(engineSubGain);
    engineSubGain.connect(engineFilter);
    engineFilter.connect(engineGain);
    engineGain.connect(sfxGain);

    engineOsc.start();
    engineSubOsc.start();

    // Filtered tire drift hiss
    const bufSize = ctx.sampleRate * 2;
    const noiseBuf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = noiseBuf;
    noiseSrc.loop = true;
    driftFilter = ctx.createBiquadFilter();
    driftFilter.type = 'bandpass';
    driftFilter.frequency.value = 1050;
    driftFilter.Q.value = 1.6;
    driftNoiseGain = ctx.createGain();
    driftNoiseGain.gain.value = 0.0;
    noiseSrc.connect(driftFilter);
    driftFilter.connect(driftNoiseGain);
    driftNoiseGain.connect(sfxGain);
    noiseSrc.start();

    started = true;
    restartBeatScheduler();
  }

  function setCarSoundProfile(profile) {
    if (!profile) return;
    carSoundProfile = profile;
    if (started && engineOsc && engineFilter && engineSubGain && ctx) {
      engineOsc.type = profile.wave || 'square';
      engineFilter.frequency.setTargetAtTime(profile.filterHz || 340, ctx.currentTime, 0.05);
      engineSubGain.gain.setTargetAtTime(profile.subMix !== undefined ? profile.subMix : 0.45, ctx.currentTime, 0.05);
    }
  }

  function startVinylAndRain() {
    if (!ctx) return;
    const bufSize = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      ch[i] = Math.random() < 0.0012 ? (Math.random() * 2 - 1) * 0.32 : (Math.random() * 2 - 1) * 0.01;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 2100;
    const g = ctx.createGain();
    g.gain.value = 0.14;
    src.connect(hp);
    hp.connect(g);
    g.connect(musicGain);
    src.start();

    const rBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const rCh = rBuf.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < rCh.length; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.05 * white) / 1.05;
      rCh[i] = lastOut * 2.5;
    }
    const rSrc = ctx.createBufferSource();
    rSrc.buffer = rBuf;
    rSrc.loop = true;
    const rBp = ctx.createBiquadFilter();
    rBp.type = 'bandpass';
    rBp.frequency.value = 1100;
    rainGain = ctx.createGain();
    rainGain.gain.value = TRACKS[currentTrackIdx].rain;
    rSrc.connect(rBp);
    rBp.connect(rainGain);
    rainGain.connect(musicGain);
    rSrc.start();
  }

  function restartBeatScheduler() {
    if (beatTimer) clearInterval(beatTimer);
    const track = TRACKS[currentTrackIdx];
    const stepMs = Math.round((60 / track.bpm / 4) * 1000);
    if (rainGain && ctx) {
      rainGain.gain.setTargetAtTime(track.rain, ctx.currentTime, 0.25);
    }

    beatTimer = setInterval(() => {
      if (!ctx || !musicEnabled || ctx.state !== 'running') return;
      const t = TRACKS[currentTrackIdx];
      const step64 = stepIndex % 64;
      const bar = Math.floor(step64 / 16);
      const sub = step64 % 16;

      const swingSec = (sub % 2 === 1) ? 0.022 : 0;
      const now = ctx.currentTime + swingSec;

      if (sub === 0) {
        playRhodesChord(t.chords[bar], now, 2.5, 0.115, t.chiptune);
      } else if (sub === 10) {
        playRhodesChord(t.chords[bar], now, 0.85, 0.05, t.chiptune);
      }

      if (sub === 0) {
        playSubBass(t.bass[bar], now, 1.45, 0.27, t.chiptune);
      } else if (sub === 10) {
        playSubBass(t.bass[bar] * 1.5, now, 0.55, 0.17, t.chiptune);
      }

      if (t.kicks.includes(sub)) playKick(now);
      if (t.snares.includes(sub)) playSnare(now);
      if (t.hats.includes(sub)) playHat(now, (sub % 4 === 0) ? 0.072 : 0.04);

      const note = t.melody[step64];
      if (note) playMelodyNote(note, now, t.chiptune ? 0.22 : 0.72, t.chiptune);

      stepIndex++;
    }, stepMs);
  }

  function playRhodesChord(freqs, time, dur, vol, chiptune) {
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(chiptune ? 1600 : 1400, time);
    lp.frequency.exponentialRampToValueAtTime(700, time + dur);
    lp.connect(musicGain);

    freqs.forEach((f) => {
      const osc1 = ctx.createOscillator();
      osc1.type = chiptune ? 'square' : 'sine';
      osc1.frequency.setValueAtTime(f * (1 + (Math.random() - 0.5) * 0.004), time);

      const osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(f * 1.003, time);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, time);
      g.gain.linearRampToValueAtTime(chiptune ? vol * 0.52 : vol, time + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, time + dur);

      osc1.connect(g);
      osc2.connect(g);
      g.connect(lp);
      osc1.start(time);
      osc2.start(time);
      osc1.stop(time + dur + 0.06);
      osc2.stop(time + dur + 0.06);
    });
  }

  function playSubBass(freq, time, dur, vol, chiptune) {
    const osc = ctx.createOscillator();
    osc.type = chiptune ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, time);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.025);
    g.gain.exponentialRampToValueAtTime(0.001, time + dur);
    osc.connect(g);
    g.connect(musicGain);
    osc.start(time);
    osc.stop(time + dur + 0.05);
  }

  function playMelodyNote(freq, time, dur, chiptune) {
    const osc = ctx.createOscillator();
    osc.type = chiptune ? 'square' : 'sine';
    osc.frequency.setValueAtTime(freq, time);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = chiptune ? 1900 : 2800;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, time);
    g.gain.linearRampToValueAtTime(chiptune ? 0.055 : 0.088, time + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, time + dur);
    osc.connect(lp);
    lp.connect(g);
    g.connect(musicGain);
    osc.start(time);
    osc.stop(time + dur + 0.05);
  }

  function playKick(time) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(125, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.14);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.36, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.22);
    osc.connect(g);
    g.connect(musicGain);
    osc.start(time);
    osc.stop(time + 0.24);
  }

  function playSnare(time) {
    const bufLen = Math.floor(ctx.sampleRate * 0.12);
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufLen, 1.4);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1350;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.21, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
    src.connect(bp);
    bp.connect(g);
    g.connect(musicGain);
    src.start(time);

    const body = ctx.createOscillator();
    body.type = 'triangle';
    body.frequency.setValueAtTime(195, time);
    body.frequency.exponentialRampToValueAtTime(115, time + 0.06);
    const bg = ctx.createGain();
    bg.gain.setValueAtTime(0.13, time);
    bg.gain.exponentialRampToValueAtTime(0.001, time + 0.07);
    body.connect(bg);
    bg.connect(musicGain);
    body.start(time);
    body.stop(time + 0.08);
  }

  function playHat(time, vol) {
    const bufLen = Math.floor(ctx.sampleRate * 0.045);
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / bufLen);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 5800;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.045);
    src.connect(hp);
    hp.connect(g);
    g.connect(musicGain);
    src.start(time);
  }

  function updateCarSound(speedNorm, isDrifting, grounded) {
    if (!started || !ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const p = carSoundProfile;
    // Slight 8-bit stepped pitch feel for retro charm!
    const rawFreq = p.baseHz + speedNorm * (p.maxHz - p.baseHz);
    const steppedFreq = Math.round(rawFreq / 3) * 3;
    engineOsc.frequency.setTargetAtTime(steppedFreq, now, 0.045);
    engineSubOsc.frequency.setTargetAtTime(steppedFreq * 0.5, now, 0.045);
    engineGain.gain.setTargetAtTime(0.022 + speedNorm * 0.042, now, 0.07);

    const driftVol = (isDrifting && grounded && speedNorm > 0.18) ? Math.min(0.08, 0.025 + speedNorm * 0.055) : 0.0;
    driftNoiseGain.gain.setTargetAtTime(driftVol, now, 0.05);
    driftFilter.frequency.setTargetAtTime(920 + speedNorm * 620, now, 0.05);
  }

  function playBoost() {
    if (!started || !ctx) return;
    const now = ctx.currentTime;
    // 8-bit chiptune upward boost arpeggio + optional lofi turbo chirp
    const notes = carSoundProfile.turboChirp ? [262, 392, 523, 784] : [220, 330, 440, 659];
    notes.forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.setValueAtTime(f, now + i * 0.035);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1400;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.11, now + i * 0.035);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.035 + 0.11);
      osc.connect(lp);
      lp.connect(g);
      g.connect(sfxGain);
      osc.start(now + i * 0.035);
      osc.stop(now + i * 0.035 + 0.13);
    });
  }

  function playBounce() {
    if (!started || !ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(560, now + 0.16);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1300;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(lp);
    lp.connect(g);
    g.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  function playCheckpoint() {
    if (!started || !ctx) return;
    const now = ctx.currentTime;
    // Crisp 8-bit + lofi coin/stage clear fanfare
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = i === 3 ? 'triangle' : 'square';
      osc.frequency.setValueAtTime(f, now + i * 0.065);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1800;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now + i * 0.065);
      g.gain.linearRampToValueAtTime(0.13, now + i * 0.065 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.065 + 0.34);
      osc.connect(lp);
      lp.connect(g);
      g.connect(sfxGain);
      osc.start(now + i * 0.065);
      osc.stop(now + i * 0.065 + 0.36);
    });
  }

  function playPickup() {
    if (!started || !ctx) return;
    const now = ctx.currentTime;
    // Crisp 8-bit cassette/coin double-chime!
    [880, 1318.5].forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.setValueAtTime(f, now + i * 0.055);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2100;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.11, now + i * 0.055);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.18);
      osc.connect(lp);
      lp.connect(g);
      g.connect(sfxGain);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.2);
    });
  }

  function playFall() {
    if (!started || !ctx) return;
    const now = ctx.currentTime;
    [330, 247, 165].forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.setValueAtTime(f, now + i * 0.075);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1100;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.11, now + i * 0.075);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.075 + 0.12);
      osc.connect(lp);
      lp.connect(g);
      g.connect(sfxGain);
      osc.start(now + i * 0.075);
      osc.stop(now + i * 0.075 + 0.14);
    });
  }

  function setMusicVolume(v) {
    musicVolume = Math.max(0, Math.min(1, v));
    if (musicGain && ctx && musicEnabled) {
      musicGain.gain.setTargetAtTime(musicVolume, ctx.currentTime, 0.05);
    }
  }

  function setSfxVolume(v) {
    sfxVolume = Math.max(0, Math.min(1, v));
    if (sfxGain && ctx) {
      sfxGain.gain.setTargetAtTime(sfxVolume * 0.6, ctx.currentTime, 0.05);
    }
  }

  function toggleMusic() {
    musicEnabled = !musicEnabled;
    if (musicGain && ctx) {
      musicGain.gain.setTargetAtTime(musicEnabled ? musicVolume : 0.0, ctx.currentTime, 0.08);
    }
    return musicEnabled;
  }

  function nextTrack(cassettesCount) {
    init();
    const count = cassettesCount !== undefined ? cassettesCount : 999;
    const unlocked = TRACKS.map((t, idx) => ({ t, idx })).filter((item) => count >= (item.t.unlockCassettes || 0));
    if (unlocked.length <= 1) {
      const nextLocked = TRACKS.find((t) => count < (t.unlockCassettes || 0));
      return {
        name: TRACKS[currentTrackIdx].name,
        lockedHint: nextLocked ? `Collect ${nextLocked.unlockCassettes} 📼 to unlock "${nextLocked.name}"!` : null,
      };
    }
    const curPos = unlocked.findIndex((item) => item.idx === currentTrackIdx);
    const nextItem = unlocked[(curPos + 1) % unlocked.length];
    currentTrackIdx = nextItem.idx;
    stepIndex = 0;
    if (!musicEnabled) toggleMusic();
    restartBeatScheduler();
    return { name: TRACKS[currentTrackIdx].name, lockedHint: null };
  }

  function getTrackForCassetteMilestone(cassettesCount) {
    return TRACKS.find((t) => t.unlockCassettes === cassettesCount) || null;
  }

  function getTrackName() {
    return TRACKS[currentTrackIdx].name;
  }

  function isMusicEnabled() {
    return musicEnabled;
  }

  return {
    init,
    setCarSoundProfile,
    setMusicVolume,
    setSfxVolume,
    updateCarSound,
    playBoost,
    playBounce,
    playCheckpoint,
    playPickup,
    playFall,
    toggleMusic,
    nextTrack,
    getTrackForCassetteMilestone,
    getTrackName,
    isMusicEnabled,
    TRACKS,
  };
})();
