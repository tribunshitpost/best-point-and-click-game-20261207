// audio.js — all sounds are synthesized with WebAudio, no audio files.
// Rain: looped filtered noise. Kettle: rising whistle. Cup: short clink.
// Music: soft pentatonic plucks (slendro-ish), played sparsely at night.
export function createAudio() {
  let ctx = null;
  let master = null;
  let rainGain = null;
  let muted = false;
  let musicTimer = null;
  const PENTA = [220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25];

  function ensure() {
    if (ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.5;
      master.connect(ctx.destination);
      startRain();
      schedulePluck();
      return true;
    } catch (e) { return false; }
  }

  function startRain() {
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf; src.loop = true;
    const filt = ctx.createBiquadFilter();
    filt.type = 'lowpass'; filt.frequency.value = 900; filt.Q.value = 0.4;
    rainGain = ctx.createGain(); rainGain.gain.value = 0.05;
    src.connect(filt); filt.connect(rainGain); rainGain.connect(master);
    src.start();
  }

  function pluck(freq, when, dur) {
    const osc = ctx.createOscillator();
    osc.type = 'triangle'; osc.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(0.12, when + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(g); g.connect(master);
    osc.start(when); osc.stop(when + dur + 0.05);
  }

  function schedulePluck() {
    if (!ctx) return;
    const next = () => {
      if (!muted && Math.random() < 0.8) {
        const f = PENTA[Math.floor(Math.random() * PENTA.length)];
        pluck(f, ctx.currentTime, 1.6);
        if (Math.random() < 0.3) pluck(f * 2, ctx.currentTime + 0.18, 1.2);
      }
      musicTimer = setTimeout(next, 2600 + Math.random() * 3200);
    };
    musicTimer = setTimeout(next, 1200);
  }

  function whistle() {
    if (!ensure()) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, t);
    osc.frequency.exponentialRampToValueAtTime(1180, t + 0.9);
    osc.frequency.setValueAtTime(1180, t + 0.9);
    osc.frequency.exponentialRampToValueAtTime(760, t + 1.6);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.09, t + 0.15);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.7);
    osc.connect(g); g.connect(master);
    osc.start(t); osc.stop(t + 1.8);
  }

  function clink() {
    if (!ensure()) return;
    const t = ctx.currentTime;
    [2093, 2637].forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine'; osc.frequency.value = f;
      const g = ctx.createGain();
      const start = t + i * 0.07;
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(0.14, start + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.5);
      osc.connect(g); g.connect(master);
      osc.start(start); osc.stop(start + 0.6);
    });
  }

  function pour() {
    if (!ensure()) return;
    const t = ctx.currentTime;
    const len = ctx.sampleRate * 0.7;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass'; filt.frequency.value = 2400; filt.Q.value = 1.2;
    const g = ctx.createGain(); g.gain.value = 0.12;
    src.connect(filt); filt.connect(g); g.connect(master);
    src.start(t);
  }

  function meow() {
    if (!ensure()) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(880, t + 0.18);
    osc.frequency.exponentialRampToValueAtTime(420, t + 0.55);
    const filt = ctx.createBiquadFilter();
    filt.type = 'lowpass'; filt.frequency.value = 1400;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.06, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
    osc.connect(filt); filt.connect(g); g.connect(master);
    osc.start(t); osc.stop(t + 0.65);
  }

  function toggleMute() {
    muted = !muted;
    if (master) master.gain.value = muted ? 0 : 0.5;
    return muted;
  }

  return { ensure, toggleMute, whistle, clink, pour, meow, isMuted: () => muted };
}
