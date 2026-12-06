var SB = globalThis.SB || (globalThis.SB = {});

(function () {
  const A = SB.Audio = { ctx: null, sfx: 0.7, music: 0.4, last: {} };
  const SEQ = {
    tap: [[620, 0.05, 'sine', 0.1]], buy: [[523, 0.07, 'triangle', 0.14], [784, 0.1, 'triangle', 0.14, 0.06], [1047, 0.16, 'triangle', 0.12, 0.13]], no: [[180, 0.12, 'square', 0.05]],
    ore: [[880, 0.07, 'triangle', 0.14], [1319, 0.14, 'sine', 0.12, 0.05]], first: [[784, 0.1, 'triangle', 0.14], [988, 0.1, 'triangle', 0.14, 0.08], [1319, 0.1, 'triangle', 0.14, 0.16], [1568, 0.3, 'sine', 0.12, 0.24]],
    sold: [[659, 0.08, 'triangle', 0.14], [784, 0.08, 'triangle', 0.14, 0.07], [988, 0.08, 'triangle', 0.14, 0.14], [1319, 0.25, 'triangle', 0.14, 0.21]],
    shot: [[940, 0.07, 'square', 0.035, 0, 420]], spit: [[300, 0.12, 'sawtooth', 0.05, 0, 160]], hit: [[220, 0.05, 'square', 0.05]], kill: [[420, 0.15, 'sawtooth', 0.07, 0, 110]],
    hurt: [[160, 0.2, 'sawtooth', 0.13, 0, 60]], clank: [[1250, 0.06, 'square', 0.05], [840, 0.08, 'square', 0.04, 0.02]], full: [[440, 0.08, 'triangle', 0.1], [330, 0.12, 'triangle', 0.1, 0.08]], warn: [[740, 0.1, 'square', 0.05], [740, 0.1, 'square', 0.05, 0.16]],
    chest: [[523, 0.1, 'triangle', 0.14], [659, 0.1, 'triangle', 0.14, 0.09], [784, 0.1, 'triangle', 0.14, 0.18], [1047, 0.4, 'triangle', 0.14, 0.27]], beacon: [[392, 0.5, 'sine', 0.14], [587, 0.5, 'sine', 0.14, 0.12], [880, 0.8, 'sine', 0.14, 0.24]],
    warp: [[200, 0.5, 'sine', 0.16, 0, 1200]], boss: [[70, 0.9, 'sawtooth', 0.16, 0, 45], [105, 0.9, 'sawtooth', 0.1, 0.1, 60]], item: [[500, 0.1, 'triangle', 0.14, 0, 900]],
    win: [[523, 0.16, 'triangle', 0.16], [659, 0.16, 'triangle', 0.16, 0.15], [784, 0.16, 'triangle', 0.16, 0.3], [1047, 0.6, 'triangle', 0.16, 0.45], [1319, 0.8, 'sine', 0.12, 0.6]], lose: [[330, 0.25, 'triangle', 0.14], [262, 0.25, 'triangle', 0.14, 0.22], [196, 0.6, 'triangle', 0.14, 0.44]], land: [[110, 0.08, 'sine', 0.16, 0, 60]]
  };
  const GAP = { shot: 90, hit: 60, clank: 120, hurt: 150, spit: 80, full: 900, land: 120, warn: 300 };
  A.unlock = function () {
    if (A.ctx) { if (A.ctx.state === 'suspended') A.ctx.resume(); return; }
    try {
      const c = A.ctx = new (window.AudioContext || window.webkitAudioContext)();
      A.gs = c.createGain(); A.gm = c.createGain(); A.gs.connect(c.destination);
      const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400; A.gm.connect(f).connect(c.destination);
      const b = A.noise = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      A.loopD = loop(700, 1.4); A.loopT = loop(240, 0.8);
      A.volume();
    } catch (e) { A.ctx = null; }
  };
  function loop(freq, q) {
    const c = A.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = A.noise; s.loop = true; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.value = 0;
    s.connect(f).connect(g).connect(A.gs); s.start();
    return g;
  }
  A.volume = function () { if (!A.ctx) return; A.gs.gain.value = A.sfx; A.gm.gain.value = A.music; };
  A.loops = function (dig, thrust) {
    const key = (dig ? 1 : 0) + (thrust ? 2 : 0);
    if (!A.ctx || A.loopKey === key) return;
    A.loopKey = key;
    const t = A.ctx.currentTime;
    A.loopD.gain.setTargetAtTime(dig ? 0.16 : 0, t, 0.05); A.loopT.gain.setTargetAtTime(thrust ? 0.22 : 0, t, 0.06);
  };
  A.boom = function (v) {
    if (!A.ctx || document.hidden) return;
    const c = A.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime;
    s.buffer = A.noise; f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(60, t + 0.7); g.gain.setValueAtTime(v || 0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.8);
    s.connect(f).connect(g).connect(A.gs); s.start(); s.stop(t + 0.85);
  };
  function tone(out, f, d, type, vol, at, slide) {
    const c = A.ctx, o = c.createOscillator(), g = c.createGain(), s = c.currentTime + (at || 0);
    o.type = type; o.frequency.setValueAtTime(f, s); if (slide) o.frequency.exponentialRampToValueAtTime(slide, s + d);
    g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(vol, s + Math.min(0.01, d / 3)); g.gain.exponentialRampToValueAtTime(0.0001, s + d);
    o.connect(g).connect(out); o.start(s); o.stop(s + d + 0.02);
  }
  A.play = function (k) {
    if (!A.ctx || document.hidden || !A.sfx || !SEQ[k]) return;
    const n = performance.now();
    if (GAP[k] && n - (A.last[k] || 0) < GAP[k]) return;
    A.last[k] = n;
    for (const [f, d, type, vol, at, slide] of SEQ[k]) tone(A.gs, f, d, type, vol, at, slide);
  };
  const ROOTS = [146.83, 110, 130.81, 98, 116.54], SCALES = [[0, 2, 4, 7, 9], [0, 3, 5, 7, 10], [0, 2, 5, 7, 9], [0, 1, 5, 7, 8], [0, 3, 5, 6, 10]], PROG = [0, 3, 1, 4];
  let nextPad = 0, nextNote = 0, bar = 0;
  A.tick = function (planet, deep, boss) {
    if (!A.ctx || document.hidden || !A.music) return;
    const t = A.ctx.currentTime, sc = SCALES[planet], root = ROOTS[planet], hz = n => root * Math.pow(2, (sc[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)) / 12);
    if (t >= nextPad) {
      nextPad = t + (boss ? 2 : 6);
      const b = PROG[bar++ % 4];
      for (const k of [b, b + 2, b + 4]) {
        const o = A.ctx.createOscillator(), g = A.ctx.createGain(), L = boss ? 2.4 : 7.5;
        o.type = boss ? 'sawtooth' : 'triangle'; o.frequency.value = hz(k) * (deep > 0.5 ? 0.5 : 1); o.detune.value = Math.random() * 10 - 5;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(boss ? 0.05 : 0.075, t + L * 0.35); g.gain.linearRampToValueAtTime(0, t + L);
        o.connect(g).connect(A.gm); o.start(t); o.stop(t + L + 0.1);
      }
    }
    if (t >= nextNote) {
      nextNote = t + (boss ? 0.25 : [0.5, 0.75, 1, 1.5][Math.floor(Math.random() * 4)]);
      if (boss) tone(A.gm, hz(Math.floor(t * 4) % 8 < 4 ? 0 : 2) / 2, 0.2, 'square', 0.09);
      else if (Math.random() < 0.65) { const f = hz(5 + Math.floor(Math.random() * 8)); tone(A.gm, f, 1.4, 'sine', 0.09); tone(A.gm, f, 1, 'sine', 0.035, 0.3); }
    }
  };
})();
