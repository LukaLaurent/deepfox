const path = require('path');
for (const f of ['data', 'content', 'i18n', 'world', 'meta', 'engine', 'systems']) require(path.join(__dirname, '..', 'src', f + '.js'));
const SB = globalThis.SB, T = SB.T, M = SB.Meta, W = SB.WIDTH;
const arg = Object.fromEntries(process.argv.slice(2).map(a => a.split('=')));
const runs = +(arg.runs || 2), limit = +(arg.hours || 10) * 3600;

function play() {
  const s = M.fresh(); M.fill(s);
  const g = new SB.Game(s), dt = 1 / 30, marks = [], deaths = {};
  let shaft = 17, mode = 'out', trips = 0, target = null, stuck = 0, lx = 0, ly = 0, bossTries = 0, rigged = 0, t0 = 0, parkT = 0;
  const hh = t => (t / 60).toFixed(0) + 'm';
  const ready = () => Object.values(s.up).every(v => v >= M.cap(s));
  function shop() {
    M.checkAch(s);
    s.contracts.forEach((c, i) => M.claim(s, i));
    for (let k = 0; k < 60; k++) {
      const order = ['drill', 'cargo', 'tank', 'jet', 'radiator', 'hull', 'engine', 'blaster', 'scanner'].filter(u => s.up[u] < M.cap(s)).sort((a, b) => s.up[a] - s.up[b]);
      if (!order.length || !M.buyUp(s, order[0])) break;
    }
    for (const b of SB.BOTS) if (M.botCost(s, b) < s.money * 0.6) M.buyBot(s, b);
    for (let q = 0; q < 4; q++) if (s.worlds[q].dead && M.outCost(s, q) < s.money * 0.3) M.buyOut(s, q);
    const broke = () => SB.UPS.some(u => s.up[u.id] < M.cap(s));
    for (const it of SB.ITEMS) while (s.items[it.id] < (broke() ? 1 : 4) && M.itemCost(s, it) < s.money * 0.25 && M.buyItem(s, it));
    for (let k = 0; k < 40; k++) { const p = SB.PERKS.filter(p => (s.perks[p.id] || 0) < p.max).sort((a, b) => M.perkCost(s, a) - M.perkCost(s, b))[0]; if (!p || !M.buyPerk(s, p)) break; }
    g.refresh(); trips++;
    const w = s.worlds[s.planet];
    if (w.dead && s.planet < 3) { s.planet++; g.enter(s.planet); shaft = 17; }
    const lit = s.worlds[s.planet].lit;
    const safe = lit.filter(i => SB.grade(s.planet, g.map.beacons[i].y + 12, 0) < s.up.radiator + 1.5 && g.digTime(3, g.map.beacons[i].y + 20) < 1.4);
    mode = 'out'; target = null; parkT = 0;
    if (safe.length) { g.warpTo(Math.max(...safe)); mode = 'down'; }
    shaft = 5 + Math.floor(Math.random() * 12); if (Math.random() < 0.5) shaft = W - shaft;
    if (safe.length && Math.max(...safe) === 3) shaft = 20;
  }
  function inp() {
    const p = g.pod, m = g.map, c = Math.floor(p.x), r = Math.floor(p.y);
    if (g.boss) {
      const b = g.boss; let x = 0, y = 0;
      if (p.hull < g.st.hull * 0.35) g.useItem('repair');
      for (const q of g.shots) if (q.foe) { const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < 2.6) { const px = -q.vy, py = q.vx, side = Math.sign((p.x - q.x) * px + (p.y - q.y) * py) || 1; x += px * side / d; y += py * side / d; } }
      for (const z of g.zones) { const o = (z.kind === 'col' ? p.x : p.y) - z.at; if (Math.abs(o) < 1.2) { if (z.kind === 'col') x += (Math.sign(o) || 1) * 6; else y += (Math.sign(o) || 1) * 6; } }
      const bd = Math.hypot(b.x - p.x, b.y - p.y);
      if (bd < 5) { x += (p.x - b.x) / bd * 4; y += (p.y - b.y) / bd * 2; }
      if (p.y > m.depth - 4) y -= 3; if (p.y < m.arena + 5) y += 2; if (p.x < 12) x += 5; if (p.x > W - 12) x -= 5;
      return { x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)) };
    }
    if (p.hull < g.st.hull * 0.3) g.useItem('repair');
    if (p.fuel < g.st.tank * 0.15 && !g.docked) g.useItem('fuel');
    if (g.docked) {
      if (mode !== 'out') shop();
      return g.docked ? { x: shaft < 22 ? -1 : 1, y: 0 } : { x: 0, y: 0 };
    }
    const lit = s.worlds[s.planet].lit, above = m.beacons.filter((b, i) => lit.includes(i) && b.y <= p.y + 1).pop();
    const dist = above ? p.y - above.y + Math.abs(p.x - above.x) : p.y + Math.abs(p.x - 22);
    const need = dist / g.st.lift * 0.95 * g.st.use + 5;
    if (g.load >= g.st.cargo * 0.9) g.callBot('hauler');
    if (mode === 'down' && p.face === 'down') g.callBot('mole');
    if (mode !== 'up' && (p.fuel < need || g.load >= g.st.cargo || p.hull < g.st.hull * 0.35 || p.heat > 0.15)) { mode = 'up'; target = null; }
    if (g.beacon >= 0 && mode === 'up') { g.home('beacon'); return { x: 0, y: 0 }; }
    if (mode === 'out') { if (p.y < 0) { const d = shaft + 0.5 - p.x; if (Math.abs(d) < 0.12) { mode = 'down'; } return { x: Math.sign(d) * Math.min(1, Math.abs(d) + 0.3), y: Math.abs(d) < 0.12 ? 1 : 0 }; } mode = 'down'; }
    if (mode === 'down') {
      if (!p.dig && p.ground) {
        if (!target) for (let k = 1; k <= 5 && !target; k++) for (const d of [-1, 1]) { const v = m.get(c + d * k, r); if (v >= T.SHARD || v === T.CHEST || v === T.LOG) { let ok = true; for (let q = 1; q <= k; q++) { const u = m.get(c + d * q, r); if ([T.ROCK, T.BOULDER, T.BED, T.BEACON, T.LAVA].includes(u) || (q < k && !m.solid(c + d * q, r + 1))) ok = false; } if (ok) { target = { x: c + d * k, r }; break; } } }
        if (target && (target.r !== r || Math.abs(target.x - c) < 1 || !m.solid(target.x, r))) target = null;
        if (target) return { x: Math.sign(target.x - c), y: 0 };
        const below = m.get(c, r + 1);
        if ([T.ROCK, T.BOULDER, T.BED, T.BEACON, T.TRADER, T.VAULT, T.SHRINE].includes(below)) { const no = d => [T.ROCK, T.BOULDER, T.BED, T.BEACON, T.TRADER, T.VAULT, T.SHRINE].includes(m.get(c + d, r)); if (no(1) && no(-1)) { if (!g.useItem('bomb')) mode = 'up'; return { x: 0, y: 0 }; } const ok = d => ![T.ROCK, T.BOULDER, T.BED, T.BEACON, T.TRADER, T.VAULT, T.SHRINE].includes(m.get(c + d, r)); stuck = ok(g.side || 1) ? g.side || 1 : -(g.side || 1); g.side = stuck; return { x: stuck, y: 0 }; }
      }
      const w = s.worlds[s.planet], bx = 22;
      if (!p.dig && p.ground && Math.abs(c - bx) > 1) { const nb = m.beacons.find((b, i) => !w.lit.includes(i) && b.y === r); if (nb) return { x: Math.sign(bx - c), y: 0 }; }
      return { x: 0, y: 1 };
    }
    const goal = above || { x: 22, y: -1 };
    if (p.y < 0) { g.path = null; const d = 22 - p.x; return { x: Math.abs(d) > 2 ? Math.sign(d) : 0, y: 0 }; }
    if (g.path && g.path.length) {
      const n = g.path[0], gx = n[0] + 0.5, gy = n[1] + 0.58, dx = gx - p.x, dy = gy - p.y;
      if (Math.abs(dx) < 0.25 && Math.abs(dy) < 0.4) g.path.shift();
      parkT += dt; if (parkT > 2.5) { parkT = 0; g.path = null; }
      return { x: Math.abs(dx) > 0.1 ? Math.sign(dx) * (Math.abs(dx) > 0.5 ? 1 : 0.4) : 0, y: dy < -0.05 ? -1 : 0 };
    }
    parkT = 0;
    const key = (x, y) => (y + 4) * W + x, from = new Map([[key(c, r), null]]), q = [[c, r]];
    let found = null;
    while (q.length) {
      const [x, y] = q.shift();
      if (Math.abs(x - goal.x) <= 1 && Math.abs(y - goal.y) <= 1) { found = [x, y]; break; }
      for (const [a, b] of [[0, -1], [1, 0], [-1, 0], [0, 1]]) { const nx = x + a, ny = y + b; if (nx < 1 || nx > W - 2 || ny < -3 || m.solid(nx, ny) || from.has(key(nx, ny))) continue; from.set(key(nx, ny), [x, y]); q.push([nx, ny]); }
    }
    if (found) { const o = []; for (let n = found; n; n = from.get(key(n[0], n[1]))) o.unshift(n); g.path = o.slice(1); if (!g.path.length) { g.path = null; return { x: Math.sign(goal.x + 0.5 - p.x), y: goal.y < r ? -1 : 0 }; } }
    else return { x: goal.x > c ? 1 : -1, y: r % 2 ? 0 : -1 };
    return { x: 0, y: 0 };
  }
  let idle = 0;
  for (let t = 0; t < limit; t += dt) {
    const i = inp();
    g.step(dt, i);
    for (const e of g.events) {
      if (e.type === 'die') deaths[e.why] = (deaths[e.why] || 0) + 1;
      if (e.type === 'beacon') marks.push(`${hh(t)} P${s.planet + 1} beacon ${e.i + 1} up=${Object.values(s.up).join(',')}`);
      if (e.type === 'boss') { bossTries++; }
      if (e.type === 'win') { marks.push(`${hh(t)} P${s.planet + 1} BOSS down, tries ${bossTries}, deaths ${JSON.stringify(deaths)}, trips ${trips} dust=${s.dust} relics=${s.relics.length} logs=${s.logs.length}`); bossTries = 0; }
    }
    g.events.length = 0;
    if (Math.hypot(g.pod.x - lx, g.pod.y - ly) < 0.02 && !g.pod.dig && !g.boss) idle += dt; else idle = 0;
    lx = g.pod.x; ly = g.pod.y;
    if (s.worlds[s.planet].dead && !g.boss) { g.home('win'); mode = 'up'; }
    if (idle > 6 && !g.dead) { rigged++; idle = 0; g.path = null; if (rigged % 3 === 0) { g.home('stuck'); mode = 'up'; } else mode = mode === 'down' ? 'up' : 'down'; }
    if (g.dead) { g.respawn(); g.events.length = 0; mode = 'up'; g.path = null; idle = 0; }
    if (s.won) { marks.push(`${hh(t)} GAME WON`); break; }
    t0 = t;
  }
  console.log(marks.join('\n'));
  console.log(`end ${hh(t0)} planet ${s.planet + 1} best ${s.worlds[s.planet].best} trips ${trips} unstuck ${rigged} deaths ${JSON.stringify(deaths)} money ${Math.round(s.money)} up ${Object.values(s.up).join(',')} ach ${s.ach.length}\n`);
}
for (let i = 0; i < runs; i++) play();
