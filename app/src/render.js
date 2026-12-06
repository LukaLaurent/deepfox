var SB = globalThis.SB || (globalThis.SB = {});

(function () {
  const T = SB.T, W = SB.WIDTH, H = SB.hash, TAU = Math.PI * 2, CH = 8, LD = 8;
  const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const css = (c, a) => a === undefined ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const lite = (c, t) => t >= 0 ? mix(c, [255, 255, 255], t) : mix(c, [0, 0, 0], -t);
  const hx = (h, t) => css(lite(rgb(h), t || 0));
  const ha = (h, a) => css(rgb(h), a);
  const poly = (c, pts) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
  const disc = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
  const oval = (c, x, y, a, b, r) => { c.beginPath(); c.ellipse(x, y, a, b, r || 0, 0, TAU); };
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };

  const A = SB.Art = { hx, ha };

  A.ore = function (c, color, style, seed) {
    const n = style === 5 || style === 1 ? 3 : 4, base = rgb(color);
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + H(seed, i, 1) * 1.2, d = 0.2 + H(seed, i, 2) * 0.08, x = 0.5 + Math.cos(a) * d, y = 0.5 + Math.sin(a) * d, s = 0.12 + H(seed, i, 3) * 0.05;
      c.save(); c.translate(x, y); c.rotate(H(seed, i, 4) * TAU);
      const k = style === 0 || style === 3 || style === 4 ? 7 : style === 2 ? 5 : style === 5 ? 6 : 4;
      const pts = [];
      for (let j = 0; j < k; j++) { const t = j / k * TAU, r = s * (k === 7 ? 0.85 + H(seed + i, j, 5) * 0.3 : k === 4 && j % 2 ? 0.65 : k === 5 && j === 0 ? 1.5 : 1); pts.push([Math.cos(t) * r, Math.sin(t) * r]); }
      poly(c, pts.map(p => [p[0] * 1.22, p[1] * 1.22])); c.fillStyle = css(lite(base, -0.62)); c.fill();
      poly(c, pts); c.fillStyle = css(base); c.fill();
      for (let j = 0; j < k; j++) { const p = pts[j], q = pts[(j + 1) % k]; poly(c, [[0, 0], p, q]); c.fillStyle = css(lite(base, [0.5, 0.15, -0.2, -0.35, -0.15, 0.25, 0.45][j % 7])); c.globalAlpha = 0.85; c.fill(); }
      c.globalAlpha = 1; disc(c, -s * 0.25, -s * 0.3, s * 0.18); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill();
      c.restore();
    }
  };
  A.oreURL = {};
  A.oreIcon = function (i) {
    if (A.oreURL[i]) return A.oreURL[i];
    const cv = document.createElement('canvas'); cv.width = cv.height = 72;
    const c = cv.getContext('2d'); c.scale(72, 72); c.translate(0.5, 0.5); c.scale(1.12, 1.12); c.translate(-0.5, -0.5);
    A.ore(c, SB.ORES[i].color, i % 6, i + 5);
    return A.oreURL[i] = cv.toDataURL();
  };

  A.fox = function (c, blink, sad) {
    c.fillStyle = '#b84a32';
    poly(c, [[-0.17, -0.02], [-0.18, -0.26], [-0.02, -0.12]]); c.fill();
    poly(c, [[0.17, -0.02], [0.18, -0.26], [0.02, -0.12]]); c.fill();
    c.fillStyle = '#4a2430';
    poly(c, [[-0.14, -0.08], [-0.15, -0.2], [-0.07, -0.12]]); c.fill();
    poly(c, [[0.14, -0.08], [0.15, -0.2], [0.07, -0.12]]); c.fill();
    oval(c, 0, 0.02, 0.19, 0.16); c.fillStyle = '#d9633f'; c.fill();
    c.beginPath(); c.moveTo(-0.18, 0.05); c.quadraticCurveTo(-0.06, 0.02, 0, 0.08); c.quadraticCurveTo(0.06, 0.02, 0.18, 0.05); c.quadraticCurveTo(0.12, 0.19, 0, 0.19); c.quadraticCurveTo(-0.12, 0.19, -0.18, 0.05); c.fillStyle = '#ffe9d2'; c.fill();
    rr(c, -0.17, -0.1, 0.34, 0.06, 0.03); c.fillStyle = '#2d5f6b'; c.fill();
    for (const s of [-1, 1]) { disc(c, s * 0.075, -0.075, 0.05); c.fillStyle = '#8fe3e0'; c.fill(); c.lineWidth = 0.018; c.strokeStyle = '#2d5f6b'; c.stroke(); }
    c.fillStyle = c.strokeStyle = '#2a1a22'; c.lineWidth = 0.02; c.lineCap = 'round';
    for (const s of [-1, 1]) { if (blink) { c.beginPath(); c.moveTo(s * 0.08 - 0.025, 0.02); c.lineTo(s * 0.08 + 0.025, 0.02); c.stroke(); } else { oval(c, s * 0.08, 0.02, 0.022, 0.03); c.fill(); } }
    oval(c, 0, 0.1, 0.03, 0.022); c.fill();
    if (sad) { c.beginPath(); c.arc(0, 0.17, 0.03, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
  };

  A.METAL = [['#6c7a86', '#e4edf2', '#59656f'], ['#8a5a2e', '#f0c08a', '#6e4420'], ['#a8781c', '#ffe9a0', '#8a5f10'], ['#2f8f92', '#b8fff4', '#1f6f78'], ['#6a43b8', '#e6ccff', '#4a2b90']];
  A.drill = function (c, t) {
    const mt = A.METAL[Math.min(4, A.tier || 0)];
    poly(c, [[-0.2, 0], [0.2, 0], [0.03, 0.34], [-0.03, 0.34]]);
    const g = c.createLinearGradient(-0.2, 0, 0.2, 0); g.addColorStop(0, mt[0]); g.addColorStop(0.4, mt[1]); g.addColorStop(1, mt[2]); c.fillStyle = g; c.fill();
    c.save(); c.clip(); c.strokeStyle = 'rgba(40,50,60,.6)'; c.lineWidth = 0.035;
    for (let i = -1; i < 5; i++) { const y = (i + (t % 1)) * 0.1; c.beginPath(); c.moveTo(-0.22, y); c.lineTo(0.22, y - 0.09); c.stroke(); }
    c.restore();
    rr(c, -0.22, -0.05, 0.44, 0.08, 0.03); c.fillStyle = '#3c4852'; c.fill();
  };

  A.pod = function (c, o) {
    const dir = o.dir || 1;
    if (o.flame > 0.05) for (const s of [-1, 1]) {
      const l = 0.25 + 0.22 * o.flame * (0.7 + 0.3 * Math.sin(o.t * 50 + s)); c.globalCompositeOperation = 'lighter';
      const g = c.createLinearGradient(0, 0.3, 0, 0.3 + l); g.addColorStop(0, 'rgba(255,240,180,.95)'); g.addColorStop(0.4, 'rgba(255,150,60,.8)'); g.addColorStop(1, 'rgba(255,80,40,0)');
      poly(c, [[s * 0.3 - 0.08, 0.28], [s * 0.3 + 0.08, 0.28], [s * 0.3, 0.3 + l]]); c.fillStyle = g; c.fill(); c.globalCompositeOperation = 'source-over';
    }
    if (o.face === 'down') { c.save(); c.translate(0, 0.24 + (o.dig ? 0.02 * Math.sin(o.t * 60) : 0)); A.drill(c, o.dig ? o.t * 7 : 0); c.restore(); }
    else if (o.face === 'up') { c.save(); c.translate(0, -0.34); c.rotate(Math.PI); A.drill(c, o.dig ? o.t * 7 : 0); c.restore(); }
    else { c.save(); c.translate(dir * 0.3, 0.1); c.rotate(-dir * Math.PI / 2); A.drill(c, o.dig ? o.t * 7 : 0); c.restore(); }
    for (const s of [-1, 1]) { rr(c, s * 0.3 - 0.1, 0.16, 0.2, 0.22, 0.07); c.fillStyle = '#33424d'; c.fill(); rr(c, s * 0.3 - 0.07, 0.3, 0.14, 0.09, 0.04); c.fillStyle = '#4c616e'; c.fill(); }
    const pc = (SB.PAINTS.find(q => q.id === o.paint) || SB.PAINTS[0]).c;
    rr(c, -0.37, -0.08, 0.74, 0.36, [0.1, 0.1, 0.16, 0.16]);
    const g = c.createLinearGradient(0, -0.1, 0, 0.3); g.addColorStop(0, pc[0]); g.addColorStop(0.55, pc[1]); g.addColorStop(1, pc[2]); c.fillStyle = g; c.fill();
    c.fillStyle = pc[3]; rr(c, -0.37, 0.09, 0.74, 0.07, 0.02); c.fill();
    disc(c, dir * -0.26, 0.02, 0.045); c.fillStyle = '#ffdf6b'; c.fill();
    c.save(); disc(c, 0, -0.12, 0.28); c.fillStyle = 'rgba(40,80,100,.55)'; c.fill(); c.clip();
    c.translate(dir * 0.03, -0.06); A.fox(c, o.t % 3.4 < 0.12, o.sad); c.restore();
    c.lineWidth = 0.03; c.strokeStyle = '#e6f6f7'; disc(c, 0, -0.12, 0.28); c.stroke();
    c.beginPath(); c.arc(0, -0.12, 0.21, Math.PI * 1.1, Math.PI * 1.45); c.lineWidth = 0.04; c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineCap = 'round'; c.stroke();
    rr(c, -0.33, 0.06, 0.66, 0.08, 0.04); c.fillStyle = pc[0]; c.fill();
  };

  A.podIcon = function (id) { const k = 'pod' + id; if (A.oreURL[k]) return A.oreURL[k]; const cv = document.createElement('canvas'); cv.width = cv.height = 96; const c = cv.getContext('2d'); c.translate(44, 52); c.scale(82, 82); A.pod(c, { dir: 1, face: 'side', t: 1, flame: 0, paint: id }); return A.oreURL[k] = cv.toDataURL(); };

  A.foe = function (c, f, col, t) {
    if (f.elite) { c.strokeStyle = '#ffd94a'; c.lineWidth = 0.05; c.setLineDash([0.25, 0.14]); c.lineDashOffset = -t; disc(c, 0, 0, 0.6); c.stroke(); c.setLineDash([]); }
    if (f.type === 'glint') { const g = c.createRadialGradient(0, 0, 0.05, 0, 0, 0.6); g.addColorStop(0, 'rgba(255,230,120,.8)'); g.addColorStop(1, 'rgba(255,210,70,0)'); c.fillStyle = g; disc(c, 0, 0, 0.6); c.fill(); poly(c, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => { const a = i * Math.PI / 5 - Math.PI / 2 + Math.sin(t * 3) * 0.15, r = i % 2 ? 0.2 : 0.36; return [Math.cos(a) * r, Math.sin(a) * r]; })); c.fillStyle = f.hit > 0 ? '#fff' : '#ffd94a'; c.fill(); }
    else if (f.type === 'worm') {
      const tl = f.tail || [];
      for (let i = 4; i >= 1; i--) { const q = tl[Math.min(tl.length - 1, i * 7)] || [f.x - i * 0.14, f.y + i * 0.06]; disc(c, q[0] - f.x, q[1] - f.y, 0.28 - i * 0.035); c.fillStyle = hx(col, i % 2 ? -0.45 : -0.3); c.fill(); }
      disc(c, 0, 0, 0.3); c.fillStyle = f.hit > 0 ? '#fff' : hx(col, -0.1); c.fill();
      c.fillStyle = '#fff6dc'; for (let i = -1; i <= 1; i++) { poly(c, [[i * 0.1 - 0.05, 0.12], [i * 0.1 + 0.05, 0.12], [i * 0.1, 0.24]]); c.fill(); }
    } else if (f.type === 'shade') {
      c.globalAlpha = f.seen > 0 ? 1 : 0.14; c.beginPath(); c.moveTo(-0.28, 0.36); c.quadraticCurveTo(-0.36, -0.4, 0, -0.4); c.quadraticCurveTo(0.36, -0.4, 0.28, 0.36); for (let i = 1; i <= 4; i++) c.lineTo(0.28 - i * 0.14, i % 2 ? 0.24 : 0.38); c.closePath(); c.fillStyle = f.hit > 0 ? '#fff' : '#241a3c'; c.fill(); c.strokeStyle = hx(col, 0.1); c.lineWidth = 0.04; c.stroke(); c.globalAlpha = f.seen > 0 ? 1 : 0.3;
    } else if (f.type === 'mimic') {
      const o = 0.12 + 0.1 * Math.abs(Math.sin(t * 6)), k = f.hit > 0;
      rr(c, -0.38, -0.02, 0.76, 0.42, 0.06); c.fillStyle = k ? '#fff' : '#8a5a34'; c.fill(); c.fillStyle = '#4a1226'; c.fillRect(-0.36, -0.1 - o, 0.72, 0.14 + o); c.fillStyle = '#fff6dc'; for (let i = -3; i <= 3; i++) { poly(c, [[i * 0.1 - 0.05, 0.03], [i * 0.1 + 0.05, 0.03], [i * 0.1, -0.09]]); c.fill(); }
      rr(c, -0.4, -0.36 - o, 0.8, 0.27, [0.14, 0.14, 0.02, 0.02]); c.fillStyle = k ? '#fff' : '#a9713f'; c.fill(); c.translate(0, -0.22 - o);
    }
    const dark = hx(col, -0.6), k = f.hit > 0 ? '#ffffff' : hx(col, -0.1);
    if (f.type === 'bat') {
      const w = Math.sin(t * 16) * 0.22;
      c.fillStyle = dark; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 0.08, 0); c.quadraticCurveTo(s * 0.3, -0.3 - w, s * 0.5, -0.06 - w); c.quadraticCurveTo(s * 0.32, 0.02, s * 0.1, 0.14); c.fill(); }
      disc(c, 0, 0, 0.22); c.fillStyle = k; c.fill(); poly(c, [[-0.18, -0.1], [-0.14, -0.34], [-0.03, -0.18]]); c.fill(); poly(c, [[0.18, -0.1], [0.14, -0.34], [0.03, -0.18]]); c.fill();
    } else if (['worm', 'shade', 'mimic', 'glint'].includes(f.type)) { c.lineWidth = 0.02; }
    else if (f.type === 'crawler') {
      c.strokeStyle = dark; c.lineWidth = 0.06; c.lineCap = 'round';
      for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 0.13, 0.15); c.lineTo(i * 0.16 + Math.sin(t * 14 + i * 2) * 0.05, 0.38); c.stroke(); }
      c.beginPath(); c.ellipse(0, 0.2, 0.4, 0.4, 0, Math.PI, TAU); c.closePath(); c.fillStyle = k; c.fill();
      c.fillStyle = dark; for (const x of [-0.18, 0.05]) { disc(c, x, 0, 0.06); c.fill(); }
      c.translate(f.dir * 0.22, 0.06);
    } else if (f.type === 'spitter') {
      c.fillStyle = dark; c.beginPath(); c.moveTo(-0.3, 0.4); c.quadraticCurveTo(-0.14, 0.1, -0.16, 0); c.lineTo(0.16, 0); c.quadraticCurveTo(0.14, 0.1, 0.3, 0.4); c.fill();
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + Math.sin(t * 2) * 0.2; oval(c, Math.cos(a) * 0.2, -0.1 + Math.sin(a) * 0.2, 0.13, 0.09, a); c.fillStyle = k; c.fill(); }
      disc(c, 0, -0.1, 0.17); c.fillStyle = hx(col, -0.4); c.fill(); c.translate(0, -0.1);
    } else {
      c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, 0, 0, 0, 0, 0.6); g.addColorStop(0, ha(col, 0.8)); g.addColorStop(1, ha(col, 0)); c.fillStyle = g; disc(c, 0, 0, 0.6); c.fill(); c.globalCompositeOperation = 'source-over';
      c.beginPath(); c.moveTo(-0.22, 0); c.arc(0, 0, 0.22, Math.PI, 0); for (let i = 0; i < 4; i++) c.lineTo(0.22 - i * 0.13 - 0.06, 0.3 + (i % 2 ? 0.1 : 0) + Math.sin(t * 5 + i) * 0.05); c.closePath(); c.fillStyle = f.hit > 0 ? '#fff' : hx(col, 0.45); c.fill();
    }
    for (const s of [-1, 1]) { oval(c, s * 0.08, -0.03, 0.055, 0.065); c.fillStyle = '#fff'; c.fill(); disc(c, s * 0.08, -0.02, 0.028); c.fillStyle = '#1a1020'; c.fill(); }
  };

  A.boss = function (c, b, p, col, t, px, py) {
    const hit = b.hit > 0, main = hit ? '#ffffff' : col, dark = hx(col, -0.55), angry = b.hp < b.max * 0.5;
    c.save();
    if (b.act === 'charge') c.translate(Math.sin(t * 60) * 0.06, 0);
    const g = c.createRadialGradient(0, 0, 0.5, 0, 0, 3); g.addColorStop(0, ha(col, 0.4)); g.addColorStop(1, ha(col, 0)); c.fillStyle = g; disc(c, 0, 0, 3); c.fill();
    const look = Math.atan2(py - b.y, px - b.x), lx = Math.cos(look), ly = Math.sin(look);
    if (p === 0) {
      c.strokeStyle = dark; c.lineCap = 'round';
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + t * 0.3; c.lineWidth = 0.28; c.beginPath(); c.moveTo(Math.cos(a) * 1.2, Math.sin(a) * 1.2); c.quadraticCurveTo(Math.cos(a + 0.4) * 1.9, Math.sin(a + 0.4) * 1.9, Math.cos(a + Math.sin(t * 2 + i) * 0.5) * 2.3, Math.sin(a + Math.sin(t * 2 + i) * 0.5) * 2.3); c.stroke(); }
      disc(c, 0, 0, 1.55); c.fillStyle = main; c.fill();
      for (let i = 0; i < 8; i++) { disc(c, Math.cos(i * 2.4) * 1.1, Math.sin(i * 2.4) * 1.1, 0.16); c.fillStyle = hx(col, -0.25); c.fill(); }
      const m = 0.35 + 0.15 * Math.sin(t * 4); oval(c, 0, 0.45, 0.95, m + 0.2); c.fillStyle = '#2a0f1c'; c.fill();
      c.fillStyle = '#fff6dc'; for (let i = -3; i <= 3; i++) { const e = Math.sqrt(1 - i * i / 12) * (m + 0.18); poly(c, [[i * 0.23 - 0.1, 0.45 - e], [i * 0.23 + 0.1, 0.45 - e], [i * 0.23, 0.7 - e]]); c.fill(); poly(c, [[i * 0.23 - 0.1, 0.45 + e], [i * 0.23 + 0.1, 0.45 + e], [i * 0.23, 0.2 + e]]); c.fill(); }
    } else if (p === 1) {
      const z = 1 + 0.06 * Math.sin(t * 5); c.scale(z, z);
      c.beginPath(); c.moveTo(0, 1.6); c.bezierCurveTo(-2.4, 0, -1.4, -1.9, 0, -0.8); c.bezierCurveTo(1.4, -1.9, 2.4, 0, 0, 1.6); const h = c.createRadialGradient(0, 0, 0.1, 0, 0, 1.8); h.addColorStop(0, '#fff3a8'); h.addColorStop(0.5, main); h.addColorStop(1, '#8a1f2e'); c.fillStyle = h; c.fill();
      for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + t * 0.8; c.save(); c.rotate(a); c.translate(1.85, 0); c.rotate(t); poly(c, [[-0.3, -0.22], [0.2, -0.3], [0.34, 0.1], [-0.1, 0.32]]); c.fillStyle = '#3b1c2b'; c.fill(); c.strokeStyle = main; c.lineWidth = 0.05; c.stroke(); c.restore(); }
    } else if (p === 2) {
      c.strokeStyle = hx(col, -0.2); c.lineWidth = 0.13; c.lineJoin = 'round';
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const k = Math.sin(t * 3 + i * 1.6 + s) * 0.2; c.beginPath(); c.moveTo(s * 0.7, 0.1); c.lineTo(s * (1.5 + i * 0.12), -0.9 + i * 0.5 + k); c.lineTo(s * (2.1 - i * 0.1), 0.2 + i * 0.5 + k); c.stroke(); }
      poly(c, [[0, -1.6], [1, -0.8], [1.3, 0.3], [0, 1.5], [-1.3, 0.3], [-1, -0.8]]); c.fillStyle = main; c.fill();
      const sh = [[0, -1.6], [1, -0.8], [1.3, 0.3], [0, 1.5], [-1.3, 0.3], [-1, -0.8]]; sh.forEach((q, i) => { poly(c, [[0, -0.1], q, sh[(i + 1) % 6]]); c.fillStyle = `rgba(${i % 2 ? '255,255,255' : '30,60,140'},${0.15 + i * 0.04})`; c.fill(); });
    } else {
      for (let i = 0; i < 3; i++) { c.save(); c.rotate(t * (0.5 + i * 0.3) * (i % 2 ? -1 : 1)); c.strokeStyle = ha(col, 0.8 - i * 0.2); c.lineWidth = 0.1; c.setLineDash([0.9, 0.5]); disc(c, 0, 0, 1.75 + i * 0.3); c.stroke(); c.setLineDash([]); c.restore(); }
      disc(c, 0, 0, 1.5); c.fillStyle = hit ? '#fff' : '#f4ecff'; c.fill();
      disc(c, lx * 0.45, ly * 0.45, 0.85); c.fillStyle = col; c.fill(); disc(c, lx * 0.55, ly * 0.55, 0.5); c.fillStyle = '#160a2c'; c.fill(); disc(c, lx * 0.4 - 0.15, ly * 0.4 - 0.25, 0.16); c.fillStyle = '#fff'; c.fill();
      const lid = angry ? 0.5 : 0.25; c.beginPath(); c.arc(0, 0, 1.52, Math.PI + lid, TAU - lid); c.closePath(); c.fillStyle = dark; c.fill();
    }
    if (p < 3) for (const s of [-1, 1]) {
      disc(c, s * 0.5, -0.3, 0.3); c.fillStyle = '#fff'; c.fill(); disc(c, s * 0.5 + lx * 0.12, -0.3 + ly * 0.12, 0.15); c.fillStyle = angry ? '#e02040' : '#1a1020'; c.fill();
      poly(c, [[s * 0.12, -0.42], [s * 0.9, -0.75], [s * 0.85, -0.5]]); c.fillStyle = dark; c.fill();
    }
    c.restore();
  };

  const sprites = new Map();
  const glow = function (key, stops) {
    let s = sprites.get(key);
    if (s) return s;
    s = document.createElement('canvas'); s.width = s.height = 96;
    const c = s.getContext('2d'), g = c.createRadialGradient(48, 48, 0, 48, 48, 48);
    for (const [a, b] of stops()) g.addColorStop(a, b);
    c.fillStyle = g; c.fillRect(0, 0, 96, 96);
    sprites.set(key, s);
    return s;
  };
  const HOLE = () => glow('hole', () => [[0, 'rgba(0,0,0,1)'], [0.45, 'rgba(0,0,0,.85)'], [1, 'rgba(0,0,0,0)']]);
  const ORB = col => glow('orb' + col, () => [[0, ha(col, 1)], [1, ha(col, 0)]]);
  const SHOT = col => glow('shot' + col, () => [[0, '#fff'], [0.35, col], [1, ha(col, 0)]]);

  class View {
    pace(dt) {
      if (document.hidden || dt <= 0 || dt > 0.099 || SB.UI.open || this.fixed) { this.fn = this.ft = 0; return; }
      this.fn = (this.fn || 0) + 1; this.ft = (this.ft || 0) + dt;
      if (this.fn < 120) return;
      const a = this.ft / this.fn; this.fn = this.ft = 0;
      if (this.trial) { if (a > this.trial * 0.92) { this.q = this.oldq; this.fixed = true; this.resize(); } this.trial = 0; return; }
      if (a > 0.021 && (this.q || 1) > 0.5) { this.trial = a; this.oldq = this.q || 1; this.q = this.oldq - 0.2; this.resize(); }
    }
    constructor(cv) {
      this.cv = cv; this.c = cv.getContext('2d', { alpha: false }); this.lc = document.createElement('canvas'); this.l = this.lc.getContext('2d');
      this.chunks = new Map(); this.parts = []; this.texts = []; this.t = 0; this.shake = 0; this.flash = 0; this.cam = { x: SB.BX, y: -2 };
      this.resize();
    }
    resize() {
      const w = innerWidth, h = innerHeight, d = Math.max(0.6, Math.min(2, devicePixelRatio || 1, Math.sqrt(3.2e6 / (w * h))) * (this.q || 1));
      this.w = w; this.h = h; this.d = d;
      this.cv.width = Math.round(w * d); this.cv.height = Math.round(h * d);
      const s0 = Math.max(36, Math.min(80, Math.min(w / 11, h / 10.5)));
      const s = this.g && this.g.boss ? Math.min(s0, Math.max(21, Math.min(w / 27, h / 14.5))) : s0, z = Math.round(s * d);
      if (z !== this.Z) { this.Z = z; this.chunks.clear(); }
      this.lc.width = Math.ceil(this.cv.width / LD); this.lc.height = Math.ceil(this.cv.height / LD);
    }
    setGame(g) { this.g = g; this.chunks.clear(); this.parts = []; this.texts = []; this.snap(); }
    snap() { this.cam.x = this.g.pod.x; this.cam.y = this.g.pod.y; }
    soil(y, j) {
      const d = this.g.map.def, f = Math.max(0, Math.min(2.999, (d.endless ? (y / 100) % 3 : y / this.g.map.depth * 3) + (j || 0))), i = Math.floor(f);
      return mix(rgb(d.soil[i]), rgb(d.soil[i + 1]), f - i);
    }
    dirty(x, y) {
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const k = Math.floor((x + i) / CH) + ',' + Math.floor((y + j) / CH), q = this.chunks.get(k); if (q && !q.stale) q.bits.add(((y + j) - q.ky * CH) * CH + (x + i) - q.kx * CH); }
    }
    chunk(kx, ky) {
      const k = kx + ',' + ky;
      let q = this.chunks.get(k);
      if (!q) {
        if (this.chunks.size > 30) for (const [n, v] of this.chunks) { if (Math.abs(v.ky - ky) > 3 || Math.abs(v.kx - kx) > 5) { v.cv.width = v.cv.height = 0; this.chunks.delete(n); } }
        const cv = document.createElement('canvas'); cv.width = cv.height = CH * this.Z; q = { cv, c: cv.getContext('2d', { alpha: false }), kx, ky, stale: true, bits: new Set(), glow: [] }; this.chunks.set(k, q);
      }
      if (q.stale) { this.paint(q); q.stale = false; q.bits.clear(); this.busy = true; }
      else if (q.bits.size) { this.paint(q, q.bits); q.bits.clear(); }
      return q;
    }
    paint(q, only) {
      const c = q.c, Z = this.Z, m = this.g.map, d = m.def, s = m.seed;
      if (only) c.save();
      const G = q.glow = [];
      for (let j = 0; j < CH; j++) for (let i = 0; i < CH; i++) { const v = m.get(q.kx * CH + i, q.ky * CH + j); if (v === T.LAVA || v === T.RIFT || v === T.BEACON || v === T.SHRINE || v === T.TRADER || v === T.CREW) G.push([q.kx * CH + i, q.ky * CH + j, v]); }
      const full = (x, y) => { const v = m.get(x, y); return v !== T.AIR && !SB.SPECIAL.has(v); };
      for (let j = 0; j < CH; j++) for (let i = 0; i < CH; i++) {
        if (only && !only.has(j * CH + i)) continue;
        const x = q.kx * CH + i, y = q.ky * CH + j;
        if (only) { c.restore(); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath(); c.rect(i * Z, j * Z, Z, Z); c.clip(); }
        if (y < 0 || x < 0 || x >= W) { if (y >= 0) { c.setTransform(Z, 0, 0, Z, i * Z, j * Z); c.fillStyle = css(lite(this.soil(y), -0.75)); c.fillRect(0, 0, 1.02, 1.02); } continue; }
        c.setTransform(Z, 0, 0, Z, i * Z, j * Z);
        const v = m.get(x, y), base = this.soil(y + Math.sin(x * 0.4) * 1.5), up = full(x, y - 1), dn = full(x, y + 1), le = full(x - 1, y), ri = full(x + 1, y);
        const wall = lite(base, -0.6);
        c.fillStyle = css(wall); c.fillRect(0, 0, 1.02, 1.02);
        c.fillStyle = css(lite(wall, 0.05)); for (let n = 0; n < 2; n++) { oval(c, 0.12 + 0.76 * H(x, y, 20 + n), 0.12 + 0.76 * H(x, y, 30 + n), 0.1, 0.06, H(x, y, 40) * 3); c.fill(); }
        if (!full(x, y)) {
          const sh = (a, b, e, f2, rx, ry, rw, rh) => { const g = c.createLinearGradient(a, b, e, f2); g.addColorStop(0, 'rgba(0,0,0,.42)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(rx, ry, rw, rh); };
          if (up) sh(0, 0, 0, 0.5, 0, 0, 1, 0.5); if (le) sh(0, 0, 0.3, 0, 0, 0, 0.3, 1); if (ri) sh(1, 0, 0.7, 0, 0.7, 0, 0.3, 1);
          if (SB.SPECIAL.has(v)) this.special(c, v, d.glow, m.p);
          continue;
        }
        const R = 0.3, ul = !up && !le ? R : 0, ur = !up && !ri ? R : 0, br = !dn && !ri ? R : 0, bl = !dn && !le ? R : 0;
        c.save(); rr(c, 0, 0, 1.01, 1.01, [ul, ur, br, bl]); c.clip();
        const col = v === T.BED ? (y === 0 && x > 4 && x < W - 4 ? [96, 110, 122] : lite(base, -0.5)) : v === T.ROCK || v === T.BOULDER ? mix(base, [92, 92, 104], 0.35) : base;
        c.fillStyle = css(col); c.fillRect(0, 0, 1.02, 1.02);
        this.strata(c, x, y, col, d);
        for (let n = 0; n < 4; n++) { const a = H(x, y, 50 + n), b = H(x, y, 60 + n); c.fillStyle = css(lite(col, n % 2 ? 0.1 : -0.13)); oval(c, 0.13 + 0.74 * a, 0.13 + 0.74 * b, 0.05 + H(x, y, 70 + n) * 0.07, 0.04, a * 6); c.fill(); }
        this.feature(c, v, x, y, col, s);
        if (!up) { c.fillStyle = css(lite(col, 0.28), 0.8); c.fillRect(0, 0, 1.02, 0.07); c.fillStyle = css(lite(col, 0.15), 0.5); c.fillRect(0, 0.07, 1.02, 0.06); }
        if (!dn) { c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(0, 0.9, 1.02, 0.12); }
        if (!le) { c.fillStyle = 'rgba(255,255,255,.09)'; c.fillRect(0, 0, 0.07, 1.02); }
        if (!ri) { c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0.93, 0, 0.1, 1.02); }
        if (y === 0 && v !== T.BED) { c.fillStyle = hx(d.grass, -0.2); c.beginPath(); c.moveTo(0, 0); c.lineTo(1.02, 0); c.lineTo(1.02, 0.2); for (let n = 5; n >= 0; n--) c.quadraticCurveTo((n + 0.5) / 6, 0.2 + H(x, n, 3) * 0.2, n / 6, 0.2); c.fill(); c.fillStyle = d.grass; c.fillRect(0, 0, 1.02, 0.13); }
        c.restore();
      }
      if (only) c.restore();
    }
    strata(c, x, y, col, d) {
      const row = Math.floor(y / 4), top = u => row * 4 + 1.6 + H(row, 1, 8) * 1.2 + Math.sin(u * 0.45 + row * 1.9) * 0.6 + Math.sin(u * 1.1 + row) * 0.22, th = 0.5 + H(row, 2, 8) * 0.9;
      c.fillStyle = css(lite(col, row % 2 ? -0.13 : 0.1)); c.beginPath();
      for (let i = 0; i <= 4; i++) c.lineTo(i * 0.255, top(x + i * 0.255) - y);
      for (let i = 4; i >= 0; i--) c.lineTo(i * 0.255, top(x + i * 0.255) - y + th);
      c.fill();
      const r = H(x, y, 77);
      if (r > 0.11 || y < 2) return;
      c.lineCap = 'round'; c.lineJoin = 'round';
      const a = H(x, y, 78), b = H(x, y, 79);
      if (d.id === 'mossara') { c.strokeStyle = css(mix(col, [130, 190, 100], 0.4)); c.lineWidth = 0.07; c.beginPath(); c.moveTo(a, 0.1); c.quadraticCurveTo(b, 0.4, 0.5, 0.55); c.quadraticCurveTo(1 - a, 0.7, b, 0.92); c.stroke(); c.lineWidth = 0.04; c.beginPath(); c.moveTo(0.5, 0.55); c.lineTo(a * 0.8 + 0.1, 0.85); c.stroke(); }
      else if (d.id === 'cindara') { c.strokeStyle = '#ff8a3c'; c.globalAlpha = 0.6; c.lineWidth = 0.04; c.beginPath(); c.moveTo(0.1, a); c.lineTo(0.4, b); c.lineTo(0.6, 1 - a); c.lineTo(0.9, 0.5); c.stroke(); }
      else if (d.id === 'glacine') { c.fillStyle = 'rgba(255,255,255,.2)'; poly(c, [[a, 0.1], [0.9, b], [0.4, 0.85]]); c.fill(); }
      else { c.fillStyle = d.glow; for (let i = 0; i < 4; i++) { c.globalAlpha = 0.6; disc(c, H(x + i, y, 80), H(x, y + i, 81), 0.025); c.fill(); } }
      c.globalAlpha = 1;
    }
    feature(c, v, x, y, col, s) {
      if (v === T.FOSSIL) { c.strokeStyle = '#f1e6cf'; c.lineWidth = 0.06; c.lineCap = 'round'; c.beginPath(); c.arc(0.5, 0.55, 0.28, 2.6, 6.1); c.stroke(); for (let i = 0; i < 4; i++) { const a = 3 + i * 0.85; c.beginPath(); c.moveTo(0.5 + Math.cos(a) * 0.28, 0.55 + Math.sin(a) * 0.28); c.lineTo(0.5 + Math.cos(a) * 0.1, 0.55 + Math.sin(a) * 0.1); c.stroke(); } disc(c, 0.78, 0.5, 0.1); c.fillStyle = '#f1e6cf'; c.fill(); return; }
      const seed = x * 31 + y * 17;
      if (v >= T.ORE) { const o = SB.ORES[v - T.ORE]; return A.ore(c, o.color, o.i % 6, seed); }
      if (v === T.BED) {
        if (y === 0 && x > 4 && x < W - 4) { c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(0.06, 0.2, 0.88, 0.05); c.fillStyle = x % 2 ? '#f0b640' : '#3a4650'; c.fillRect(0, 0, 1.02, 0.14); }
        else { c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 0.06; c.beginPath(); c.moveTo(0, H(x, y, 1)); c.lineTo(0.5, H(x, y, 2)); c.lineTo(1, H(x, y, 3)); c.stroke(); }
      } else if (v === T.ROCK) {
        poly(c, [[0.12, 0.3], [0.4, 0.1], [0.78, 0.16], [0.92, 0.5], [0.78, 0.86], [0.36, 0.92], [0.1, 0.68]]); c.fillStyle = '#5d6270'; c.fill();
        poly(c, [[0.12, 0.3], [0.4, 0.1], [0.78, 0.16], [0.55, 0.42]]); c.fillStyle = '#8b92a2'; c.fill(); poly(c, [[0.55, 0.42], [0.92, 0.5], [0.78, 0.86], [0.5, 0.72]]); c.fillStyle = '#464a57'; c.fill();
      } else if (v === T.BOULDER) this.boulder(c);
      else if (v === T.GAS) { for (let i = 0; i < 4; i++) { disc(c, 0.25 + H(seed, i, 1) * 0.5, 0.25 + H(seed, i, 2) * 0.5, 0.06 + H(seed, i, 3) * 0.06); c.fillStyle = 'rgba(160,230,90,.28)'; c.fill(); c.strokeStyle = 'rgba(190,255,120,.4)'; c.lineWidth = 0.02; c.stroke(); } }
      else if (v === T.LAVA) { const g = c.createRadialGradient(0.5, 0.5, 0.05, 0.5, 0.5, 0.55); g.addColorStop(0, '#fff0a0'); g.addColorStop(0.5, '#ff8a2c'); g.addColorStop(1, '#d4331c'); rr(c, 0.06, 0.06, 0.88, 0.88, 0.3); c.fillStyle = g; c.fill(); }
      else if (v === T.FROST) { c.strokeStyle = 'rgba(230,250,255,.85)'; c.lineWidth = 0.06; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; c.beginPath(); c.moveTo(0.5 - Math.cos(a) * 0.3, 0.5 - Math.sin(a) * 0.3); c.lineTo(0.5 + Math.cos(a) * 0.3, 0.5 + Math.sin(a) * 0.3); c.stroke(); } }
      else if (v === T.RIFT) { for (let i = 0; i < 3; i++) { oval(c, 0.5, 0.5, 0.36 - i * 0.1, 0.22 - i * 0.06, i * 0.7 + 0.4); c.fillStyle = ['#6a2bd0', '#b25cff', '#fbe6ff'][i]; c.fill(); } }
      else if (v === T.SHARD) { c.save(); c.translate(0.5, 0.5); const p = []; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, r = i % 2 ? 0.12 : 0.36; p.push([Math.cos(a) * r, Math.sin(a) * r]); } poly(c, p); c.fillStyle = '#fff2a8'; c.fill(); c.restore(); }
      else if (v === T.BEACON) { rr(c, 0.02, 0, 0.96, 1, 0.12); c.fillStyle = '#3d4d5a'; c.fill(); rr(c, 0.15, 0.1, 0.7, 0.2, 0.08); c.fillStyle = '#7de8e0'; c.fill(); }
    }
    boulder(c) { disc(c, 0.5, 0.5, 0.45); c.fillStyle = '#7b7078'; c.fill(); disc(c, 0.42, 0.4, 0.32); c.fillStyle = '#978b92'; c.fill(); c.fillStyle = '#5f565e'; for (const [x, y, r] of [[0.6, 0.65, 0.09], [0.35, 0.6, 0.06], [0.6, 0.32, 0.06]]) { disc(c, x, y, r); c.fill(); } }
    special(c, v, glow, p) {
      if (v === T.CHEST || v === T.MIMIC) return this.chestArt(c, v === T.MIMIC);
      if (v === T.LOG) return this.logArt(c);
      c.fillStyle = 'rgba(0,0,0,.35)'; oval(c, 0.5, 0.95, 0.4, 0.07); c.fill();
      if (v === T.VAULT) { rr(c, 0.1, 0.2, 0.8, 0.76, 0.1); c.fillStyle = '#51606e'; c.fill(); rr(c, 0.17, 0.27, 0.66, 0.62, 0.07); c.fillStyle = '#7f92a3'; c.fill(); disc(c, 0.5, 0.58, 0.2); c.fillStyle = '#f3c650'; c.fill(); disc(c, 0.5, 0.54, 0.06); c.fillStyle = '#33302a'; c.fill(); c.fillRect(0.47, 0.56, 0.06, 0.14); }
      else if (v === T.SHRINE) { c.fillStyle = '#6d6a80'; poly(c, [[0.1, 0.96], [0.2, 0.72], [0.8, 0.72], [0.9, 0.96]]); c.fill(); c.fillRect(0.4, 0.42, 0.2, 0.32); c.save(); c.translate(0.5, 0.26); c.rotate(Math.PI / 4); rr(c, -0.14, -0.14, 0.28, 0.28, 0.05); c.fillStyle = glow; c.fill(); c.restore(); }
      else if (v === T.TRADER) { rr(c, 0.06, 0.1, 0.88, 0.2, 0.06); c.fillStyle = '#e0693f'; c.fill(); c.fillStyle = '#fff0d8'; for (const x of [0.2, 0.5, 0.8]) c.fillRect(x - 0.07, 0.1, 0.14, 0.2); c.fillStyle = '#6a4a30'; c.fillRect(0.1, 0.3, 0.05, 0.66); c.fillRect(0.85, 0.3, 0.05, 0.66); oval(c, 0.5, 0.58, 0.2, 0.22); c.fillStyle = '#5a4a4e'; c.fill(); oval(c, 0.5, 0.64, 0.08, 0.06); c.fillStyle = '#f0a0a0'; c.fill(); c.fillStyle = '#fff'; for (const x of [0.42, 0.58]) { disc(c, x, 0.52, 0.04); c.fill(); } rr(c, 0.06, 0.72, 0.88, 0.24, 0.04); c.fillStyle = '#8a5a34'; c.fill(); }
      else if (v === T.CREW) { rr(c, 0.3, 0.6, 0.4, 0.36, 0.12); c.fillStyle = '#3f7f8a'; c.fill(); c.save(); c.translate(0.5, 0.46); A.fox(c, false, false); c.fillStyle = '#ffd94a'; c.beginPath(); c.arc(0, -0.08, 0.18, Math.PI, 0); c.fill(); c.restore(); }
    }
    chestArt(c, odd) {
      if (odd) c.translate(0, 0.02);
      c.fillStyle = 'rgba(0,0,0,.35)'; oval(c, 0.5, 0.95, 0.4, 0.07); c.fill();
      rr(c, 0.14, 0.5, 0.72, 0.45, 0.06); c.fillStyle = '#8a5a34'; c.fill(); rr(c, 0.12, 0.32, 0.76, 0.26, [0.16, 0.16, 0.03, 0.03]); c.fillStyle = '#a9713f'; c.fill();
      c.fillStyle = '#f3c650'; c.fillRect(0.12, 0.54, 0.76, 0.06); rr(c, 0.43, 0.48, 0.14, 0.2, 0.04); c.fill();
    }
    logArt(c) { c.save(); c.translate(0.5, 0.74); c.rotate(-0.5); rr(c, -0.28, -0.12, 0.56, 0.24, 0.12); c.fillStyle = '#e8eef2'; c.fill(); rr(c, -0.1, -0.12, 0.2, 0.24, 0.02); c.fillStyle = '#e05a4a'; c.fill(); c.restore(); }

    burst(x, y, n, col, o) {
      o = o || {};
      for (let i = 0; i < n && this.parts.length < 280; i++) { const a = Math.random() * TAU, v = (o.v || 3) * (0.3 + Math.random()); this.parts.push({ x: x + (Math.random() - 0.5) * 0.5, y: y + (Math.random() - 0.5) * 0.5, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 0), life: (o.life || 0.6) * (0.5 + Math.random() * 0.7), max: o.life || 0.6, s: (o.s || 0.09) * (0.5 + Math.random()), col, g: o.g === undefined ? 12 : o.g, add: o.add }); }
    }
    text(x, y, s, col, big) { this.texts.push({ x, y, s, col: col || '#fff', t: 0, big }); if (this.texts.length > 14) this.texts.shift(); }
    kick(v) { if (this.g.s.opt.shake) this.shake = Math.min(1, Math.max(this.shake, v)); }
    on(e) {
      const g = this.g, soil = y => css(lite(this.soil(Math.max(0, y)), 0.1));
      switch (e.type) {
        case 'tile': this.dirty(e.x, e.y); break;
        case 'dug': this.burst(e.x + 0.5, e.y + 0.5, 8, soil(e.y), { v: 3, up: 1 }); break;
        case 'ore': { const o = SB.ORES[e.ore]; this.burst(e.x + 0.5, e.y + 0.5, 10, o.color, { v: 3.5, g: 3, add: true }); this.text(e.x + 0.5, e.y, '+' + e.n + ' ' + SB.tx(o.name), o.color, e.first); break; }
        case 'shard': this.burst(e.x + 0.5, e.y + 0.5, 20, '#fff2a8', { v: 4, g: 0, add: true }); this.text(e.x + 0.5, e.y, '+' + (e.n || 1) + ' ' + SB.t('dust'), '#fff2a8', true); break;
        case 'chain': this.text(e.x + 0.5, e.y - 0.6, SB.t('chain', { n: e.n }) + ' +' + SB.num(e.b), '#ffd94a', e.n > 5); break;
        case 'record': this.text(e.x, e.y - 1, e.n + ' m +' + SB.num(e.pay), '#8ff0d8', true); break;
        case 'treasure': this.burst(e.x, e.y, 30, '#ffd94a', { v: 5, g: 2, add: true }); break;
        case 'metgot': this.burst(e.x, e.y, 26, '#8ff0ff', { v: 5, g: 3, add: true }); this.text(e.x, e.y - 1, '+' + SB.num(e.pay), '#8ff0ff', true); break;
        case 'meteor': this.kick(0.5); this.flash = 0.3; break;
        case 'pluck': this.beam = { x: e.x + 0.5, y: e.y + 0.5, t: 0.4 }; break;
        case 'fossil': this.burst(e.x + 0.5, e.y + 0.5, 16, '#f1e6cf', { v: 4 }); break;
        case 'key': this.burst(e.x, e.y, 16, '#ffd94a', { v: 4, g: 2, add: true }); break;
        case 'mimic': this.burst(e.x, e.y, 20, '#a9713f', { v: 5 }); this.kick(0.4); break;
        case 'rise': this.burst(e.x, e.y, 12, '#8a6bd8', { v: 2, g: -2 }); break;
        case 'hauled': this.burst(e.x, e.y, 30, '#ffd94a', { v: 5, g: -6, add: true, life: 1 }); break;
        case 'quake': this.kick(1); break;
        case 'fever': this.flash = 0.4; break;
        case 'gas': case 'bomb': this.burst(e.x, e.y, 40, '#ff9a4a', { v: 8, g: 2, add: true, s: 0.16 }); this.burst(e.x, e.y, 20, '#5a5260', { v: 5, g: -1, s: 0.22, life: 0.9 }); this.kick(0.9); break;
        case 'lava': this.burst(e.x, e.y, 24, '#ff7a2c', { v: 5, g: 10, add: true }); this.kick(0.4); break;
        case 'frost': this.burst(e.x, e.y, 24, '#dff6ff', { v: 3, g: 0, life: 1 }); break;
        case 'rift': this.burst(e.x, e.y, 24, '#c07bff', { v: 5, g: 0, add: true }); this.snap(); this.flash = 0.7; this.burst(e.nx, e.ny, 24, '#c07bff', { v: 5, g: 0, add: true }); break;
        case 'shatter': this.burst(e.x, e.y, 14, '#978b92', { v: 4 }); this.kick(0.25); break;
        case 'hurt': this.kick(0.25 + e.f * 2); this.hurtT = 0.35; this.text(e.x, e.y - 0.6, '-' + SB.num(e.d), '#ff7a7a'); break;
        case 'hit': this.burst(e.x, e.y, 4, '#fff2a8', { v: 3, g: 0, add: true, life: 0.25 }); break;
        case 'kill': this.burst(e.x, e.y, 18, g.map.def.glow, { v: 4, g: 2, add: true }); this.text(e.x, e.y, '+' + SB.num(e.pay), '#ffd94a'); break;
        case 'spark': this.burst(e.x, e.y, 3, e.foe ? '#ff8a7a' : '#9ff0ff', { v: 2, g: 0, add: true, life: 0.2 }); break;
        case 'clank': this.burst(e.x + 0.5, e.y + 0.3, 5, '#ffe9a8', { v: 4, add: true, life: 0.3 }); this.kick(0.1); break;
        case 'thud': case 'land': this.burst(g.pod.x, g.pod.y + 0.35, e.type === 'thud' ? 14 : 5, '#b8a890', { v: 2.4, up: 0.5, life: 0.4 }); if (e.type === 'thud') this.kick(0.35); break;
        case 'chest': this.burst(e.x + 0.5, e.y + 0.5, 30, '#ffd94a', { v: 5, g: 4, add: true }); break;
        case 'beacon': this.burst(e.x, e.y, 40, '#7de8e0', { v: 6, g: 0, add: true, life: 1 }); break;
        case 'wreck': this.burst(e.x, e.y, 24, '#ffb638', { v: 4, g: 2, add: true }); break;
        case 'die': this.burst(e.x, e.y, 60, '#ff9a4a', { v: 8, g: 4, add: true, s: 0.16, life: 1 }); this.burst(e.x, e.y, 20, '#e8eef2', { v: 6 }); this.kick(1); break;
        case 'win': for (let i = 0; i < 5; i++) this.burst(e.x + (Math.random() - 0.5) * 3, e.y + (Math.random() - 0.5) * 3, 40, i % 2 ? '#fff2a8' : g.map.def.boss.color, { v: 9, g: 1, add: true, s: 0.18, life: 1.6 }); this.kick(1); this.flash = 1; break;
        case 'boss': this.kick(0.6); break;
        case 'zone': this.kick(0.3); break;
        case 'warp': case 'enter': this.snap(); this.flash = 0.8; break;
      }
    }
    draw(dt, still) {
      const g = this.g, c = this.c, Z = this.Z, p = g.pod, cw = this.cv.width, ch = this.cv.height, def = g.map.def;
      this.t += dt; const t = this.t;
      if (!!g.boss !== !!this.wide) { this.wide = !!g.boss; this.resize(); this.snap(); }
      this.shake = Math.max(0, this.shake - dt * 2.4); this.flash = Math.max(0, this.flash - dt * 1.6); this.hurtT = Math.max(0, (this.hurtT || 0) - dt);
      let tx = p.x + p.vx * 0.08, ty = p.y + Math.max(-1.2, Math.min(1.6, p.vy * 0.12)) - 0.2;
      if (p.y < 2) ty = Math.min(ty, p.y - 0.8);
      if (g.boss) { ty = g.map.arena + 6; tx = cw / Z > 27 ? W / 2 : p.x * 0.6 + g.boss.x * 0.4; }
      const k = 1 - Math.exp(-dt * 8); this.cam.x += (tx - this.cam.x) * k; this.cam.y += (ty - this.cam.y) * k;
      const vw = cw / Z, vh = ch / Z;
      let cx = vw >= W ? W / 2 : Math.max(vw / 2 - 0.5, Math.min(W + 0.5 - vw / 2, this.cam.x)), cy = g.boss ? this.cam.y : Math.min(this.cam.y, g.map.depth + 1 - vh / 2);
      const sh = this.shake * this.shake * 0.4; cx += Math.sin(t * 71) * sh; cy += Math.cos(t * 83) * sh;
      const ox = Math.round(cw / 2 - cx * Z), oy = Math.round(ch / 2 - cy * Z);
      c.setTransform(1, 0, 0, 1, 0, 0);
      if (oy > 0) this.sky(c, cw, ch, cx, cy, ox, oy); else { c.fillStyle = '#07060c'; c.fillRect(0, 0, cw, ch); }
      const x0 = Math.floor((-ox / Z) / CH), x1 = Math.floor(((cw - ox) / Z) / CH), y0 = Math.max(0, Math.floor((-oy / Z) / CH)), y1 = Math.floor(((ch - oy) / Z) / CH);
      const lit = this.lit = []; this.busy = false;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const q = this.chunk(x, y); c.drawImage(q.cv, ox + x * CH * Z, oy + y * CH * Z); if (q.glow.length) lit.push(q.glow); }
      if (!this.busy && !still) { const n = y1 + 1 > (g.map.depth / CH) ? y1 : y1 + 1, go = p.vy < -0.5 && y0 > 0 ? y0 - 1 : n; for (let x = x0; x <= x1; x++) { this.chunk(x, go); if (this.busy) break; } }
      const at = (x, y, fn, sc) => { c.setTransform(Z * (sc || 1), 0, 0, Z * (sc || 1), ox + x * Z, oy + y * Z); c.globalAlpha = 1; fn(c); };
      if (oy > 0) at(SB.BX, 0, q => this.base(q, t));
      const inView = (x, y, r) => Math.abs(x - cx) < vw / 2 + (r || 1) && Math.abs(y - cy) < vh / 2 + (r || 1);
      g.map.beacons.forEach((b, i) => { if (inView(b.x, b.y, 3)) at(b.x + 0.5, b.y + 1, q => this.beaconArt(q, g.rec.lit.includes(i), t)); });
      A.tier = Math.floor(g.s.up.drill / 4);
      const mp = g.rec.map;
      if (mp) at(mp.x + 0.5, mp.y + 0.5, q => { const k = 0.28 + 0.03 * Math.sin(t * 4); q.lineCap = 'round'; for (const [w, cl] of [[0.22, '#4a1226'], [0.13, '#ff5a6e']]) { q.lineWidth = w; q.strokeStyle = cl; q.beginPath(); q.moveTo(-k, -k); q.lineTo(k, k); q.moveTo(k, -k); q.lineTo(-k, k); q.stroke(); } });
      if (g.rec.met) at(g.rec.met, -0.25, q => { const l = q.createRadialGradient(0, 0, 0.1, 0, 0, 1); l.addColorStop(0, 'rgba(120,230,255,.6)'); l.addColorStop(1, 'rgba(120,230,255,0)'); q.fillStyle = l; disc(q, 0, 0, 1); q.fill(); poly(q, [[-0.4, 0.25], [-0.45, -0.1], [-0.15, -0.35], [0.2, -0.3], [0.45, 0], [0.4, 0.25]]); q.fillStyle = '#4a4460'; q.fill(); for (const [x, y] of [[-0.15, -0.05], [0.18, 0.05], [0, 0.14]]) { disc(q, x, y, 0.07 + 0.02 * Math.sin(t * 4 + x * 9)); q.fillStyle = '#8ff0ff'; q.fill(); } });
      const wr = g.rec.wreck;
      if (wr && inView(wr.x, wr.y)) at(wr.x, wr.y, q => { q.rotate(0.35); q.globalAlpha = 0.9; A.pod(q, { dir: -1, face: 'side', t: 0.05, flame: 0, sad: true }); q.globalAlpha = 0.4; rr(q, -0.4, -0.4, 0.8, 0.8, 0.2); q.fillStyle = '#241a22'; q.fill(); });
      if (p.dig) {
        const d = p.dig, f = d.t / d.T;
        at(d.x, d.y, q => {
          q.fillStyle = css(lite(this.soil(d.y), -0.6));
          if (p.face === 'up') q.fillRect(0, 1 - f, 1, f); else if (d.ey - d.sy > 0.3) q.fillRect(0, 0, 1, f); else if (d.ex > d.sx) q.fillRect(0, 0, f, 1); else q.fillRect(1 - f, 0, f, 1);
        });
        if (Math.random() < dt * 40) this.burst(d.x + 0.5, d.y + (p.face === 'down' ? f : 0.6), 1, css(lite(this.soil(d.y), 0.15)), { v: 3.5, up: 2, life: 0.5 });
      }
      for (const r of g.rocks) at(r.x + (r.wait > 0 ? Math.sin(t * 60) * 0.04 : 0), r.y, q => this.boulder(q));
      for (const f of g.foes) if (inView(f.x, f.y)) at(f.x, f.y, q => { A.foe(q, f, def.glow, t + f.hx); if (f.hp < f.max) { q.setTransform(Z, 0, 0, Z, ox + f.x * Z, oy + f.y * Z); rr(q, -0.35, -0.55, 0.7, 0.08, 0.04); q.fillStyle = 'rgba(0,0,0,.6)'; q.fill(); rr(q, -0.35, -0.55, Math.max(0.05, 0.7 * f.hp / f.max), 0.08, 0.04); q.fillStyle = '#ff6b6b'; q.fill(); } });
      if (!still && !g.dead && !(p.inv > 0 && Math.floor(t * 18) % 2)) at(p.x + (p.dig ? Math.sin(t * 70) * 0.015 : 0), p.y, q => { q.rotate(Math.max(-0.2, Math.min(0.2, p.vx * 0.018 * (p.ground ? 0.3 : 1)))); A.pod(q, { dir: p.dir, face: p.face, dig: !!p.dig, flame: p.flame, t, paint: g.s.paint }); if (p.slow > 0) { q.globalAlpha = 0.4; disc(q, 0, 0, 0.5); q.fillStyle = '#bfeaff'; q.fill(); q.globalAlpha = 1; } });
      if (!still && !g.dead) {
        const b = g.s.bots, hover = Math.sin(t * 3) * 0.06;
        if (b.magpie) at(p.x - p.dir * 0.75, p.y - 0.45 + hover, q => { const w = Math.sin(t * 20) * 0.14; q.fillStyle = '#e8eef2'; poly(q, [[-0.05, 0], [-0.3, -0.1 - w], [-0.05, -0.08]]); q.fill(); poly(q, [[0.05, 0], [0.3, -0.1 - w], [0.05, -0.08]]); q.fill(); disc(q, 0, 0, 0.13); q.fillStyle = '#3a3f52'; q.fill(); disc(q, p.dir * 0.05, -0.02, 0.05); q.fillStyle = '#7de8e0'; q.fill(); poly(q, [[p.dir * 0.12, -0.03], [p.dir * 0.22, 0.02], [p.dir * 0.12, 0.05]]); q.fillStyle = '#ffb638'; q.fill(); });
        if (b.sentry) at(p.x + p.dir * 0.2, p.y - 0.72 - hover, q => { rr(q, -0.14, -0.1, 0.28, 0.2, 0.08); q.fillStyle = '#c0485a'; q.fill(); rr(q, p.dir > 0 ? 0.08 : -0.26, -0.04, 0.18, 0.07, 0.03); q.fillStyle = '#3c4852'; q.fill(); disc(q, 0, -0.01, 0.05); q.fillStyle = '#ffe08a'; q.fill(); });
      }
      if (g.mole) at(g.mole.x, g.mole.y, q => { const m = g.mole; rr(q, -0.26, -0.2, 0.52, 0.4, 0.16); q.fillStyle = '#4f7f8a'; q.fill(); disc(q, 0, -0.04, 0.09); q.fillStyle = '#ffe08a'; q.fill(); q.rotate(m.dy ? 0 : -m.dx * Math.PI / 2); q.translate(0, 0.16); A.drill(q, t * 7); });
      c.setTransform(1, 0, 0, 1, 0, 0);
      const R = g.sight();
      this.light(cx, cy, ox, oy, vw, vh, R);
      if (p.y > 8 && !g.boss) for (const f of g.foes) { const fd = Math.hypot(f.x - p.x, f.y - p.y); if (fd < 5 && fd > R * 0.6 && !(f.type === 'shade' && !(f.seen > 0)) && f.type !== 'glint') { c.globalAlpha = Math.min(0.9, (5 - fd) / 2); c.fillStyle = f.type === 'worm' ? '#ff8a6a' : '#ffe27a'; for (const s of [-0.1, 0.1]) { disc(c, ox + (f.x + s) * Z, oy + (f.y - 0.08) * Z, 0.045 * Z); c.fill(); } } }
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'lighter';
      const L = Math.min(g.st.light, R * 0.8) + (g.st.scan ? 0.3 + 0.1 * g.st.scan : 0);
      for (let y = Math.floor(p.y - L); y <= p.y + L; y++) for (let x = Math.floor(p.x - L); x <= p.x + L; x++) {
        const v = g.map.get(x, y);
        if (v < T.SHARD && !SB.SPECIAL.has(v)) continue;
        const dd = Math.hypot(x + 0.5 - p.x, y + 0.5 - p.y); if (dd > (v === T.BURIED ? 2.6 + 0.2 * g.st.scan : L)) continue;
        const col = v >= T.ORE ? SB.ORES[v - T.ORE].color : '#ffe68a', tw = 0.5 + 0.5 * Math.sin(t * 2.4 + x * 1.7 + y * 2.3);
        at(x + 0.5, y + 0.5, q => { q.globalAlpha = Math.max(0, (0.16 + 0.12 * tw) * (1 - dd / L * 0.6)); q.drawImage(ORB(col), -0.75, -0.75, 1.5, 1.5); q.globalAlpha = 1; if (tw > 0.93) { q.fillStyle = 'rgba(255,255,255,.8)'; const a = H(x, y, 5) - 0.5, b = H(x, y, 6) - 0.5; poly(q, [[a * 0.5 - 0.1, b * 0.5], [a * 0.5, b * 0.5 - 0.02], [a * 0.5 + 0.1, b * 0.5], [a * 0.5, b * 0.5 + 0.02]]); q.fill(); poly(q, [[a * 0.5, b * 0.5 - 0.1], [a * 0.5 + 0.02, b * 0.5], [a * 0.5, b * 0.5 + 0.1], [a * 0.5 - 0.02, b * 0.5]]); q.fill(); } });
      }
      for (const s of g.shots) at(s.x, s.y, q => { const col = s.foe ? '#ff5a6a' : '#8ff0ff', r = s.r * 2.6; q.drawImage(SHOT(col), -r, -r, r * 2, r * 2); });
      c.globalCompositeOperation = 'source-over';
      for (const z of g.zones) at(0, 0, q => { const on = z.warn <= 0, col = on ? 'rgba(255,240,200,.85)' : `rgba(255,80,90,${0.14 + 0.12 * Math.sin(t * 20)})`; q.fillStyle = col; if (z.kind === 'col') q.fillRect(z.at - 0.5, g.map.arena + 1, 1, 11); else q.fillRect(9, z.at - 0.5, W - 18, 1); });
      if (g.boss) { const b = g.boss; at(b.x, b.y, q => { if (b.intro > 0) { const z = 1 - b.intro / 2; q.scale(0.2 + 0.8 * z, 0.2 + 0.8 * z); } A.boss(q, b, g.map.p, def.boss.color, t, p.x, p.y); }); }
      c.setTransform(1, 0, 0, 1, 0, 0);
      let alive = 0;
      for (const q of this.parts) {
        q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += q.g * dt;
        if (q.life <= 0) continue;
        this.parts[alive++] = q;
        const sx = ox + q.x * Z, sy = oy + q.y * Z, sr = q.s * Z;
        if (p.y > 8 && !g.boss && q.y > 1 && Math.hypot(q.x - p.x, q.y - p.y) > R * 0.85) continue;
        if (sx < -sr || sy < -sr || sx > cw + sr || sy > ch + sr) continue;
        c.globalCompositeOperation = q.add ? 'lighter' : 'source-over'; c.globalAlpha = Math.min(1, q.life / q.max * 1.5); c.fillStyle = q.col; if (sr < 3) c.fillRect(sx - sr, sy - sr, sr * 2, sr * 2); else { disc(c, sx, sy, sr); c.fill(); }
      }
      this.parts.length = alive;
      if (this.beam && this.beam.t > 0) { const q = this.beam; q.t -= dt; c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, q.t * 4); c.setTransform(Z, 0, 0, Z, ox, oy); c.strokeStyle = '#7de8e0'; c.lineWidth = 0.08; c.beginPath(); c.moveTo(p.x - p.dir * 0.75, p.y - 0.45); c.lineTo(q.x, q.y); c.stroke(); }
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      c.setTransform(1, 0, 0, 1, 0, 0); c.textAlign = 'center'; c.lineJoin = 'round';
      for (const q of this.texts) {
        q.t += dt; const a = Math.max(0, 1 - q.t / 1.3); c.globalAlpha = Math.min(1, a * 2);
        c.font = `600 ${Math.round((q.big ? 20 : 15) * this.d)}px Poppins, sans-serif`;
        if (!q.w) q.w = c.measureText(q.s).width / 2 + 8;
        const w = q.w, X = Math.max(w, Math.min(cw - w, ox + q.x * Z)), Y = oy + (q.y - q.t * 0.9) * Z;
        c.lineWidth = 4 * this.d; c.strokeStyle = 'rgba(10,8,20,.75)'; c.strokeText(q.s, X, Y); c.fillStyle = q.col; c.fillText(q.s, X, Y);
      }
      this.texts = this.texts.filter(q => q.t < 1.3); c.globalAlpha = 1;
      if (!still) this.pointers(c, ox, oy, cw, ch);
      const vg = (col, a) => { const r = c.createRadialGradient(cw / 2, ch / 2, Math.min(cw, ch) * 0.3, cw / 2, ch / 2, Math.hypot(cw, ch) / 2); r.addColorStop(0, `rgba(${col},0)`); r.addColorStop(1, `rgba(${col},${a})`); c.fillStyle = r; c.fillRect(0, 0, cw, ch); };
      if (g.quake > 0) this.kick(0.35);
      if (g.fever > 0) vg('255,205,70', 0.22 + 0.06 * Math.sin(t * 5));
      if (p.heat > 0 && p.y > 0 && !g.docked) vg(g.map.p === 2 ? '140,220,255' : '255,90,30', 0.45 + 0.15 * Math.sin(t * 6));
      if (this.hurtT > 0) vg('255,40,60', this.hurtT * 1.6);
      if (this.flash > 0) { c.fillStyle = `rgba(235,250,255,${this.flash * 0.8})`; c.fillRect(0, 0, cw, ch); }
    }
    pointers(c, ox, oy, cw, ch) {
      const g = this.g, p = g.pod, list = [];
      if (g.boss || g.dead) return;
      if (g.rec.wreck) list.push([g.rec.wreck.x, g.rec.wreck.y, '#ffb638']);
      if (g.rec.met && g.pod.y < 2) list.push([g.rec.met, -0.4, '#8ff0ff']);
      if (g.rec.map) list.push([g.rec.map.x + 0.5, g.rec.map.y + 0.5, '#ff5a6e']);
      const n = g.map.beacons.find((b, i) => !g.rec.lit.includes(i));
      if (n && n.y - p.y < 45 && p.y > 0) list.push([n.x + 0.5, n.y, '#7de8e0']);
      const pad = 26 * this.d, top = 96 * this.d, bot = ch - 110 * this.d;
      for (const [x, y, col] of list) {
        const X = ox + x * this.Z, Y = oy + y * this.Z;
        if (X > pad && X < cw - pad && Y > top && Y < bot) continue;
        const px = Math.max(pad, Math.min(cw - pad * 2.6, X)), py = Math.max(top, Math.min(bot, Y)), a = Math.atan2(Y - py, X - px);
        c.setTransform(this.d, 0, 0, this.d, px, py); c.fillStyle = 'rgba(12,10,24,.7)'; disc(c, 0, 0, 18); c.fill(); c.strokeStyle = col; c.lineWidth = 2; c.stroke(); c.rotate(a); poly(c, [[11, 0], [-5, -7], [-5, 7]]); c.fillStyle = col; c.fill(); c.setTransform(1, 0, 0, 1, 0, 0);
      }
    }
    light(cx, cy, ox, oy, vw, vh, R) {
      const g = this.g, l = this.l, w = this.lc.width, h = this.lc.height, p = g.pod, Z = this.Z / LD, X = x => (ox + x * this.Z) / LD, Y = y => (oy + y * this.Z) / LD;
      if (cy + vh / 2 < 1) return;
      const dk = g.boss ? 0.4 : g.map.def.dark + (1 - g.map.def.dark) * Math.max(0, Math.min(1, (p.y - 10) / 25));
      l.globalCompositeOperation = 'source-over'; l.clearRect(0, 0, w, h);
      const y0 = Y(0), y1 = Y(16), gr = l.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, 'rgba(6,4,16,0)'); gr.addColorStop(0.35, `rgba(6,4,16,${dk * 0.65})`); gr.addColorStop(1, `rgba(6,4,16,${dk})`);
      l.fillStyle = gr; l.fillRect(0, Math.max(0, y0), w, h);
      l.globalCompositeOperation = 'destination-out';
      const spot = HOLE(), hole = (x, y, r, a) => { const k = r * Z; l.globalAlpha = a; l.drawImage(spot, X(x) - k, Y(y) - k, k * 2, k * 2); };
      hole(p.x, p.y, R + Math.sin(this.t * 3) * 0.04, 1);
      for (const list of this.lit) for (const [x, y, v] of list) { if (v === T.LAVA) hole(x + 0.5, y + 0.5, 1.7, 0.55); else if (v === T.RIFT) hole(x + 0.5, y + 0.5, 1.3, 0.5); else if (v === T.BEACON) hole(x + 0.5, y - 1, 3.6, 0.9); else hole(x + 0.5, y + 0.5, 2.2, 0.7); }
      if (g.mole) hole(g.mole.x, g.mole.y, 2.2, 0.8);
      if (g.boss) hole(g.boss.x, g.boss.y, 5, 0.6);
      for (const f of g.foes) if (f.type === 'glint') hole(f.x, f.y, 2.4, 0.9);
      if (g.rec.map) hole(g.rec.map.x + 0.5, g.rec.map.y + 0.5, 1.6, 0.8);
      if (g.rec.wreck) hole(g.rec.wreck.x, g.rec.wreck.y, 2, 0.7);
      for (const f of g.foes) if (f.type === 'wisp') hole(f.x, f.y, 1.4, 0.6);
      l.globalAlpha = 1;
      this.c.imageSmoothingEnabled = true; this.c.drawImage(this.lc, 0, 0, this.cv.width, this.cv.height);
    }
    sky(c, cw, ch, cx, cy, ox, oy) {
      const d = this.g.map.def, Z = this.Z, t = this.t, hor = oy;
      const g = c.createLinearGradient(0, hor - 11 * Z, 0, hor + Z); g.addColorStop(0, d.sky[0]); g.addColorStop(0.6, d.sky[1]); g.addColorStop(1, d.sky[2]); c.fillStyle = g; c.fillRect(0, 0, cw, ch);
      for (let i = 0; i < 70; i++) { const x = H(i, 1, 1) * cw, y = hor - (3.5 + H(i, 2, 1) * 9) * Z * 1.1; c.globalAlpha = (0.3 + 0.7 * H(i, 3, 1)) * (0.6 + 0.4 * Math.sin(t * 1.5 + i)); c.fillStyle = '#fff'; const r = (0.6 + H(i, 4, 1) * 1.1) * this.d; c.fillRect(x - r, y - r, r * 2, r * 2); }
      c.globalAlpha = 1;
      const mx = cw * 0.7 - (cx - W / 2) * Z * 0.06, my = hor - 6 * Z, R = 1.5 * Z;
      const pg = c.createLinearGradient(mx - R, my - R, mx + R, my + R); pg.addColorStop(0, d.sky[2]); pg.addColorStop(1, d.sky[0]);
      c.save(); c.translate(mx, my); c.rotate(-0.35); c.strokeStyle = ha(d.sky[2], 0.65); c.lineWidth = 0.14 * Z; c.beginPath(); c.ellipse(0, 0, R * 1.8, R * 0.42, 0, Math.PI, TAU); c.stroke(); disc(c, 0, 0, R); c.fillStyle = pg; c.fill(); c.beginPath(); c.ellipse(0, 0, R * 1.8, R * 0.42, 0, 0, Math.PI); c.stroke(); c.restore();
      [[0.15, 2.6, d.hill[0]], [0.35, 1.5, d.hill[1]]].forEach(([f, hgt, col], n) => {
        c.beginPath(); c.moveTo(0, hor + Z);
        for (let x = 0; x <= cw + 24; x += 24) { const u = (x - ox * f) / Z; c.lineTo(x, hor - (hgt + Math.sin(u * 0.35 + n * 2) * 0.8 + Math.sin(u * 0.9 + n) * 0.35) * Z); }
        c.lineTo(cw + 24, hor + Z); c.closePath(); c.fillStyle = col; c.fill();
      });
    }
    base(c, t) {
      const d = this.g.map.def;
      c.save(); c.translate(-7.2, 0);
      rr(c, -1.3, -1.5, 2.6, 1.55, [0.3, 0.3, 0, 0]); c.fillStyle = '#dfe7ea'; c.fill(); c.fillStyle = '#e0693f'; c.fillRect(-1.3, -0.5, 2.6, 0.16);
      c.beginPath(); c.arc(0, -1.5, 0.95, Math.PI, 0); c.closePath(); c.fillStyle = 'rgba(140,225,225,.85)'; c.fill(); c.strokeStyle = '#f5f3ef'; c.lineWidth = 0.09; c.stroke();
      rr(c, -0.3, -0.85, 0.6, 0.9, [0.2, 0.2, 0, 0]); c.fillStyle = '#34434e'; c.fill(); for (const x of [-0.9, 0.9]) { disc(c, x, -0.98, 0.2); c.fillStyle = '#ffd98a'; c.fill(); }
      c.strokeStyle = '#5c6b76'; c.lineWidth = 0.07; c.beginPath(); c.moveTo(1, -1.5); c.lineTo(1, -2.9); c.stroke(); disc(c, 1, -2.95, 0.09); c.fillStyle = Math.sin(t * 4) > 0 ? '#ff5a5a' : '#7a2a2a'; c.fill();
      c.restore();
      c.save(); c.translate(7, 0); c.fillStyle = '#5c6b76'; poly(c, [[-0.6, 0], [-0.35, -0.7], [0.35, -0.7], [0.6, 0]]); c.fill();
      c.beginPath(); c.moveTo(-0.5, -0.6); c.lineTo(-0.5, -2); c.quadraticCurveTo(-0.45, -3.1, 0, -3.5); c.quadraticCurveTo(0.45, -3.1, 0.5, -2); c.lineTo(0.5, -0.6); c.closePath(); c.fillStyle = '#f5efe6'; c.fill();
      c.fillStyle = '#e0693f'; poly(c, [[-0.5, -1.5], [-0.95, -0.5], [-0.5, -0.6]]); c.fill(); poly(c, [[0.5, -1.5], [0.95, -0.5], [0.5, -0.6]]); c.fill(); c.beginPath(); c.moveTo(-0.38, -2.8); c.quadraticCurveTo(-0.2, -3.3, 0, -3.5); c.quadraticCurveTo(0.2, -3.3, 0.38, -2.8); c.fill(); disc(c, 0, -2.1, 0.24); c.fillStyle = '#6fd0d0'; c.fill(); c.strokeStyle = '#5c6b76'; c.lineWidth = 0.07; c.stroke(); c.restore();
      for (const s of [-1, 1]) { rr(c, s * 3.9 - 0.12, -0.55, 0.24, 0.55, 0.06); c.fillStyle = '#3d4d5a'; c.fill(); disc(c, s * 3.9, -0.6, 0.13); c.fillStyle = Math.sin(t * 3 + s) > 0 ? '#7de8e0' : '#2f6f70'; c.fill(); }
    }
    beaconArt(c, lit, t) {
      if (lit) { const g = c.createLinearGradient(0, 0, 0, -3); g.addColorStop(0, 'rgba(125,232,224,.55)'); g.addColorStop(1, 'rgba(125,232,224,0)'); c.fillStyle = g; poly(c, [[-0.3, 0], [0.3, 0], [0.8, -3], [-0.8, -3]]); c.fill(); }
      rr(c, -0.1, -1.1, 0.2, 1.1, 0.06); c.fillStyle = '#5c6b76'; c.fill();
      c.save(); c.translate(0, -1.35 + Math.sin(t * 2) * 0.05); c.rotate(Math.PI / 4); rr(c, -0.2, -0.2, 0.4, 0.4, 0.08); c.fillStyle = lit ? '#b9fff8' : '#4a5a66'; c.fill(); c.restore();
    }
  }
  SB.View = View;
})();
