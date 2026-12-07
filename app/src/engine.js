var SB = globalThis.SB || (globalThis.SB = {});

(function () {
  const T = SB.T, W = SB.WIDTH, M = SB.Meta, HW = 0.36, HH = 0.4, BX = W / 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const DIGTIME = 0.75;

  class Game {
    constructor(save) {
      this.s = save; this.events = []; this.time = 0;
      this.enter(save.planet, save.run);
    }
    ev(type, d) { this.events.push(Object.assign({ type }, d)); }
    get rec() { return this.s.worlds[this.map.p]; }
    enter(p, run) {
      const s = this.s;
      if (p >= 4 && !run) M.resurvey(s, p);
      s.planet = p;
      this.map = new SB.Planet(p, s.worlds[p].seed, s.worlds[p].dug);
      this.st = M.stats(s);
      this.cargo = {}; this.load = 0; this.boss = null; this.dead = null; this.calm = false; this.botT = {}; this.mole = null; this.fever = 0; this.quake = 0; this.traderAt = null; this.chain = 0;
      if (!run) { s.bless = ''; this.st = M.stats(s); }
      this.pod = { x: BX, y: -HH, vx: 0, vy: 0, dir: 1, face: 'side', fuel: this.st.tank, hull: this.st.hull, dig: null, ground: true, inv: 0, slow: 0, fire: 0, flame: 0, heat: 0 };
      this.tel = { jet: 0, drive: 0, down: 0, side: 0 };
      this.docked = true;
      if (run && run.p === p) {
        Object.assign(this.pod, { x: run.x, y: run.y, fuel: run.fuel, hull: run.hull });
        this.cargo = Object.assign({}, run.cargo); this.docked = false; this.recount();
      }
      this.populate();
    }
    populate() {
      this.foes = []; this.shots = []; this.rocks = []; this.zones = [];
      this.mole = null;
      for (const m of this.map.spawns) { const f = this.foe(m.type, m.x, m.y); if (this.map.p > 0 && Math.random() < 0.1) { f.elite = true; f.hp *= 3; f.max = f.hp; } this.foes.push(f); }
    }
    foe(type, x, y) {
      const hp = 26 * Math.pow(1.3, this.gradeAt(y)) * (type === 'spitter' || type === 'shade' ? 1.5 : type === 'bat' ? 0.7 : 1);
      return { type, x, y, hx: x, hy: y, vx: 0, vy: 0, dir: 1, hp, max: hp, cd: 1 + Math.random() * 2, t: Math.random() * 9, hit: 0, on: false };
    }
    gradeAt(y) { return SB.grade(this.map.p, y, this.s.voyage); }
    sight() {
      const p = this.pod, st = this.st, L = st.light * 1.45, d = this.map.def, y = p.y;
      if (y < 8 || this.boss) return L;
      const f = d.endless ? Math.min(1, y / 1200) : Math.min(1, y / d.depth), need = d.endless ? 16 : this.map.p * 4 + 4 * f, ramp = Math.min(1, (y - 8) / 20);
      const k = Math.exp(-2 * ramp * Math.max(0, need - st.scan * 0.95)) * (1 - 0.55 * f * ramp);
      return 0.6 + (L - 0.6) * k;
    }
    unit(y) { return 100 * Math.pow(1.18, this.gradeAt(y)); }
    recount() { this.load = Object.values(this.cargo).reduce((a, b) => a + b, 0); }
    refresh() {
      this.st = M.stats(this.s);
      if (this.docked) { this.pod.fuel = this.st.tank; this.pod.hull = this.st.hull; }
    }
    snapshot() {
      const p = this.pod, s = this.s;
      s.worlds[this.map.p].dug = this.map.pack();
      s.run = this.docked || this.dead ? null : { p: this.map.p, x: this.boss ? BX : p.dig ? p.dig.sx : p.x, y: this.boss ? this.map.arena - 3.4 : p.dig ? p.dig.sy : p.y, fuel: p.fuel, hull: p.hull, cargo: Object.assign({}, this.cargo) };
    }
    hits(x, y) {
      for (let j = Math.floor(y - HH); j <= Math.floor(y + HH - 1e-6); j++) for (let i = Math.floor(x - HW); i <= Math.floor(x + HW - 1e-6); i++) if (this.map.solid(i, j)) return true;
      if (this.boss && y - HH < this.map.arena + 1) return true;
      return x < 0.5 || x > W - 0.5 || y < -11;
    }
    digTime(x, y) {
      const v = this.map.get(x, y), k = v === T.GAS ? 0.8 : v >= T.ORE || v === T.SHARD ? 1.15 : 1;
      return Math.max(0.1, DIGTIME * k * Math.pow(1.32, this.gradeAt(y)) / this.st.drill) * (this.pod.slow > 0 ? 1.8 : 1);
    }
    homeFuel() {
      const p = this.pod, lit = this.rec.lit, b = this.map.beacons.filter((q, i) => lit.includes(i) && q.y <= p.y + 1).pop();
      const d = b ? p.y - b.y + Math.abs(p.x - b.x) : p.y + Math.abs(p.x - BX) * 0.3;
      return (Math.max(0, d) / this.st.lift * 0.85 * 1.15 + 3) * this.st.use;
    }
    startDig(x, y, face) {
      const v = this.map.get(x, y), p = this.pod;
      if (v === T.AIR) return;
      p.face = face;
      if (v === T.BED || v === T.ROCK || v === T.BOULDER || v === T.BEACON || SB.SPECIAL.has(v)) { if (!p.clank || this.time - p.clank > 0.5) { p.clank = this.time; this.ev('clank', { x, y, v }); } return; }
      const d = this.digTime(x, y) * (face === 'up' ? 1.5 : 1);
      if (d > 3) { if (!p.clank || this.time - p.clank > 1.5) { p.clank = this.time; this.ev('hard', { x, y }); } return; }
      p.dig = { x, y, t: 0, T: d, sx: p.x, sy: p.y, ex: x + 0.5, ey: y + 1 - HH, v };
      p.vx = p.vy = 0; this.hover = !p.ground;
      this.ev('digstart', { x, y, v, T: d });
    }
    take(v, x, y) {
      const s = this.s;
      if (v >= T.ORE) {
        const o = v - T.ORE;
        let n = (Math.random() < this.st.luck ? 2 : 1) * (this.fever > 0 ? 2 : 1);
        n = Math.min(n, this.st.cargo - this.load);
        if (n <= 0) { this.ev('full', { x, y }); return; }
        this.cargo[o] = (this.cargo[o] || 0) + n; this.load += n; s.st.ore += n;
        const first = !s.ores.includes(o);
        if (first) s.ores.push(o);
        this.ev('ore', { ore: o, n, x, y, first });
        this.chainUp(o, n, x, y);
        if (this.load >= this.st.cargo) this.ev('full', { x, y });
      } else if (v === T.SHARD) { s.dust++; this.ev('shard', { x, y }); }
      else if (v === T.BURIED) { s.st.buried++; this.ev('buried', {}); this.loot(x, y, Math.random() < 0.15 ? 'gold' : 'silver'); }
      else if (v === T.FOSSIL) this.fossil(x, y);
    }
    clearTile(x, y) {
      this.map.clear(x, y); this.ev('tile', { x, y });
      if (this.map.get(x, y - 1) === T.BOULDER) this.rocks.push({ x, y: y - 1, vy: 0, wait: 0.55 });
    }
    endDig() {
      const p = this.pod, d = p.dig, s = this.s, v = this.map.get(d.x, d.y);
      p.dig = null; p.x = d.ex; p.y = d.ey;
      this.clearTile(d.x, d.y); s.st.dug++; M.progress(s, 'dig', 1);
      this.ev('dug', { x: d.x, y: d.y, v });
      if (p.face === 'down') this.tel.down++; else if (p.face === 'side') this.tel.side++;
      if (M.hasMod(s, 'plow') && Math.random() < 0.2) { const fx = d.x + (p.face === 'side' ? p.dir : 0), fy = d.y + (p.face === 'down' ? 1 : p.face === 'up' ? -1 : 0), q = this.map.get(fx, fy); if (q === T.DIRT || q >= T.ORE) { this.clearTile(fx, fy); this.take(q, fx, fy); } }
      this.take(v, d.x, d.y);
      if (v === T.GAS) { this.ev('gas', { x: d.x + 0.5, y: d.y + 0.5 }); this.blast(d.x, d.y, 1.2); this.hurt(0.2, 'gas', true); }
      if (v === T.LAVA) { this.ev('lava', { x: d.x + 0.5, y: d.y + 0.5 }); this.hurt(0.13, 'lava', true); }
      if (v === T.FROST) { p.slow = 4; this.ev('frost', { x: d.x + 0.5, y: d.y + 0.5 }); this.hurt(0.05, 'frost', true); }
      if (v === T.RIFT) this.rift();
    }
    rift() {
      const p = this.pod, top = Math.min(this.map.arena - 9, this.map.depth - 20);
      const nx = 4 + Math.floor(Math.random() * (W - 8)), ny = clamp(Math.floor(p.y + (Math.random() < 0.5 ? -1 : 1) * (8 + Math.random() * 14)), 6, top);
      for (let j = -1; j <= 0; j++) for (let i = -1; i <= 1; i++) if (this.canBlast(this.map.get(nx + i, ny + j))) this.clearTile(nx + i, ny + j);
      this.ev('rift', { x: p.x, y: p.y, nx: nx + 0.5, ny });
      p.x = nx + 0.5; p.y = ny + 1 - HH; p.vx = p.vy = 0;
    }
    canBlast(v) { return v !== T.AIR && v !== T.BED && v !== T.BEACON && !SB.SPECIAL.has(v); }
    blast(cx, cy, r) {
      const n = Math.ceil(r);
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
        if (i * i + j * j > r * r + 0.3) continue;
        const v = this.map.get(cx + i, cy + j);
        if (this.canBlast(v)) { this.clearTile(cx + i, cy + j); if (v >= T.SHARD) this.take(v, cx + i, cy + j); }
      }
    }
    hurt(frac, why, always) {
      const p = this.pod;
      if (this.dead || this.calm || (!always && p.inv > 0)) return;
      const d = frac * this.unit(p.y) * (1 - this.st.guard);
      p.hull -= d;
      if (!always || frac > 0.04) { p.inv = 0.7; this.ev('hurt', { d, why, x: p.x, y: p.y, f: frac }); }
      if (p.hull <= 0) this.die(why);
    }
    die(why) {
      if (this.dead) return;
      const s = this.s, p = this.pod, w = this.rec, n = this.load, worth = M.worth(s, this.cargo), ins = Math.round(worth * M.fx(s, 'insure'));
      s.st.deaths++; s.money += ins; s.bless = '';
      const endless = this.map.def.endless;
      if (n && !endless) w.wreck = this.boss || p.y > this.map.arena ? { x: BX + 2, y: this.map.arena - 2.5, cargo: Object.assign({}, this.cargo) } : { x: p.x, y: p.y, cargo: Object.assign({}, this.cargo) };
      this.dead = { why, n, worth, ins, endless, depth: Math.max(0, Math.round(p.y)), kept: n && !endless };
      p.hull = Math.max(0, p.hull); p.dig = null; this.cargo = {}; this.load = 0;
      this.ev('die', { x: p.x, y: p.y, why });
    }
    respawn() {
      const p = this.map.p;
      if (p < 4) this.rec.dug = this.map.pack();
      this.s.run = null;
      this.enter(p);
      this.ev('enter', {});
    }
    home(how) {
      const p = this.pod;
      p.dig = null; p.x = BX; p.y = -HH; p.vx = p.vy = 0;
      this.ev('warp', { how });
      this.dock();
    }
    warpTo(i) {
      const b = this.map.beacons[i], p = this.pod;
      if (!b || !this.rec.lit.includes(i)) return false;
      p.x = b.x + 0.5; p.y = b.y + 1 - HH; p.vx = p.vy = 0; p.dig = null; this.docked = false;
      this.ev('warp', { how: 'down' });
      return true;
    }
    dock() {
      const s = this.s, p = this.pod;
      s.bless = ''; this.mole = null; this.docked = true; this.calm = false; this.st = M.stats(s);
      if (Object.keys(s.outposts).length) { const n = M.collect(s, Date.now()); if (n > 0) this.ev('outpost', { n }); }
      p.fuel = this.st.tank; p.hull = this.st.hull; p.slow = 0;
      if (this.load > 0) { const r = M.sell(s, this.cargo); this.cargo = {}; this.load = 0; this.ev('sold', r); }
      this.populate(); this.boss = null;
      if (this.map.p > 0 && !this.rec.met && s.st.time - (this.rec.metT || 0) > 180 && Math.random() < 0.3) { this.rec.met = BX + (Math.random() < 0.5 ? -1 : 1) * (9 + Math.random() * 8); this.ev('meteor', {}); }
      this.ev('dock', {});
    }
    useItem(id) {
      const s = this.s, p = this.pod;
      if (this.dead || !s.items[id] || this.docked) return false;
      if (id === 'fuel') { if (p.fuel > this.st.tank * 0.98) return false; p.fuel = Math.min(this.st.tank, p.fuel + this.st.tank * 0.5); }
      if (id === 'repair') { if (p.hull > this.st.hull * 0.98) return false; p.hull = Math.min(this.st.hull, p.hull + this.st.hull * 0.5); }
      if (id === 'recall' && this.boss) { this.ev('norecall', {}); return false; }
      s.items[id]--;
      if (id === 'bomb') {
        const x = p.x, y = p.y;
        this.ev('bomb', { x, y });
        if (p.dig) { p.x = p.dig.sx; p.y = p.dig.sy; p.dig = null; }
        this.blast(Math.floor(p.x), Math.floor(p.y), 2.2);
        for (const f of this.foes) if (Math.hypot(f.x - x, f.y - y) < 3.2) this.strike(f, Math.max(8, this.st.dmg) * 6);
        if (this.boss && Math.hypot(this.boss.x - x, this.boss.y - y) < 4.5) this.strike(this.boss, Math.max(8, this.st.dmg) * 5);
      }
      this.ev('item', { id });
      if (id === 'recall') this.home('recall');
      return true;
    }
    strike(f, d) {
      f.hp -= d; f.hit = 0.12;
      this.ev('hit', { x: f.x, y: f.y, d });
      if (f.hp > 0 || f.gone) return;
      f.gone = true;
      if (f === this.boss) return this.win();
      const pay = Math.round(SB.value(Math.min(20, this.gradeAt(f.y) - this.s.voyage * 0.8)) * (f.type === 'glint' ? 25 : f.elite ? 8 : 1.5)), pod = this.pod;
      if (f.elite) { this.s.st.elites++; if (Math.random() < 0.6) { this.s.keys++; this.ev('key', { x: f.x, y: f.y }); } else this.s.dust++; }
      if (f.type === 'glint') { this.s.dust += 2; this.ev('shard', { x: f.x - 0.5, y: f.y - 0.5, n: 2 }); }
      if (f.type === 'mimic') { this.s.st.mimics++; this.loot(Math.floor(f.x), Math.floor(f.y), Math.random() < 0.4 ? 'gold' : 'silver'); }
      if (M.hasMod(this.s, 'siphon')) pod.fuel = Math.min(this.st.tank, pod.fuel + this.st.tank * 0.06);
      if (M.hasMod(this.s, 'leech')) pod.hull = Math.min(this.st.hull, pod.hull + this.st.hull * 0.04);
      this.s.money += pay; this.s.st.kills++; M.progress(this.s, 'kill', 1);
      this.ev('kill', { x: f.x, y: f.y, pay, foe: f.type });
    }
    los(ax, ay, bx, by) {
      const d = Math.hypot(bx - ax, by - ay), n = Math.ceil(d * 4);
      for (let i = 1; i < n; i++) if (this.map.solid(Math.floor(ax + (bx - ax) * i / n), Math.floor(ay + (by - ay) * i / n))) return false;
      return true;
    }
    shoot(x, y, a, sp, o) { this.shots.push(Object.assign({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 4, r: 0.16, foe: true, f: 0.09 }, o)); }

    step(dt, inp) {
      if (this.dead) return;
      this.time += dt; this.s.st.time += dt;
      this.movePod(dt, inp);
      if (this.dead) return;
      this.world(dt);
      if (this.dead) return;
      this.moveFoes(dt);
      if (this.dead) return;
      if (this.boss) this.moveBoss(dt);
      if (this.dead) return;
      this.moveShots(dt);
      if (this.dead) return;
      this.bots(dt); this.happen(dt);
    }
    movePod(dt, inp) {
      const p = this.pod, st = this.st, g = this.map.def.grav, slow = p.slow > 0 ? 0.55 : 1, sp = st.speed * slow;
      p.inv = Math.max(0, p.inv - dt); p.slow = Math.max(0, p.slow - dt); p.flame = Math.max(0, p.flame - dt * 5);
      let ix = Math.abs(inp.x) < 0.25 ? 0 : inp.x, iy = Math.abs(inp.y) < 0.3 ? 0 : inp.y, use = 0.3;
      if (ix) p.dir = ix > 0 ? 1 : -1;
      if (p.dig) {
        use += 0.75;
        const d = p.dig; d.t += dt;
        const k = Math.min(1, d.t / d.T), ky = p.face === 'side' ? Math.min(1, k * 3) : k;
        if (iy < 0 && p.face === 'side' && this.hover) { use += 0.55; p.flame = 1; }
        p.x = d.sx + (d.ex - d.sx) * k; p.y = d.sy + (d.ey - d.sy) * ky;
        if (k >= 1) this.endDig();
      } else {
        p.ground = this.hits(p.x, p.y + 0.03);
        if (p.ground && iy > 0.5 && iy >= Math.abs(ix)) {
          const tx = Math.floor(p.x), ty = Math.floor(p.y + HH + 0.05);
          if (this.map.solid(tx, ty)) this.startDig(tx, ty, 'down');
          else { const c = tx + 0.5 - p.x, m = Math.sign(c) * Math.min(Math.abs(c), dt * 3); if (!this.hits(p.x + m, p.y)) p.x += m; }
          ix = 0;
        } else if (iy < -0.5 && -iy > Math.abs(ix) && !this.boss && p.y > 1 && this.hits(p.x, p.y - 0.08) && this.map.solid(Math.floor(p.x), Math.floor(p.y - HH - 0.08))) {
          this.startDig(Math.floor(p.x), Math.floor(p.y - HH - 0.08), 'up');
        } else if (Math.abs(ix) > (p.ground ? 0 : 0.5) && (Math.abs(ix) > Math.abs(iy) || (!p.ground && iy < 0 && Math.abs(ix) >= -iy * 0.9)) && (p.ground || !this.boss)) {
          const tx = Math.floor(p.x) + p.dir, ty = Math.floor(p.y);
          if (this.map.solid(tx, ty) && Math.abs(tx + 0.5 - p.x) < 0.5 + HW + 0.06) { p.push = (p.push || 0) + dt; if (p.ground || p.push > 0.15) this.startDig(tx, ty, 'side'); }
          else p.push = 0;
        } else p.push = 0;
        if (!p.dig) {
          const jet = iy < 0;
          if (jet) { p.flame = 1; this.tel.jet += dt; }
          if (p.ground) this.tel.drive += Math.abs(p.vx) * dt;
          if (jet) { use += 0.55; if (p.face !== 'up' || !this.hits(p.x, p.y - 0.15)) p.face = 'side'; }
          else if (ix) { use += 0.35; p.face = 'side'; }
          const tv = ix * sp * 0.85, ax = (p.ground ? 40 : 24) * dt;
          p.vx += clamp(tv - p.vx, -ax, ax);
          if (jet) p.vy = Math.max(-st.lift * slow, p.vy - (g + 14) * dt);
          p.vy += jet ? g * dt * 0.3 : g * dt;
          p.vy = Math.min(p.vy, 10.5);
          const nx = p.x + p.vx * dt;
          if (!this.hits(nx, p.y)) p.x = nx;
          else {
            const open = !this.map.solid(Math.floor(p.x) + Math.sign(p.vx), Math.floor(p.y));
            if (open && Math.abs(p.vx) > 0.3) { const ry = Math.floor(p.y) + 1 - HH - 0.02, m = clamp(ry - p.y, -dt * 4, dt * 4); if (!this.hits(p.x, p.y + m)) p.y += m; }
            p.vx = 0;
          }
          const ny = p.y + p.vy * dt;
          if (!this.hits(p.x, ny)) p.y = ny;
          else {
            if (p.vy > 0) {
              const ry = Math.floor(p.y + HH + p.vy * dt) - HH;
              if (ry >= p.y && !this.hits(p.x, ry - 1e-4)) p.y = ry - 1e-4;
              if (p.vy > 11) { this.ev('thud', { v: p.vy }); if (p.y > 2) this.hurt((p.vy - 10.5) * 0.02, 'fall', true); }
              else if (p.vy > 4) this.ev('land', { v: p.vy });
            } else {
              const cx = Math.floor(p.x);
              if (!this.map.solid(cx, Math.floor(p.y - HH - 0.05))) { const m = clamp(cx + 0.5 - p.x, -dt * 4, dt * 4); if (!this.hits(p.x + m, p.y)) p.x += m; }
            }
            p.vy = 0;
          }
        }
      }
      if (this.dead) return;
      const onPad = p.y < 0 && Math.abs(p.x - BX) < 4;
      if (onPad && !this.docked && !p.dig && this.hits(p.x, p.y + 0.05)) this.dock();
      else if (this.docked && (p.y > 0.2 || Math.abs(p.x - BX) > 5)) { this.docked = false; this.ev('leave', {}); }
      if (p.y > 0 && !this.boss && !this.calm) {
        p.fuel -= use * st.use * dt;
        if (this.easy) p.fuel = Math.max(p.fuel, st.tank * 0.35);
        if (p.fuel <= 0) { p.fuel = 0; this.die('fuel'); return; }
      }
      if (st.regen) p.hull = Math.min(st.hull, p.hull + st.hull * st.regen * dt);
      const over = SB.grade(this.map.p, p.y, 0) - (st.cool + 1.5);
      p.heat = this.boss || this.calm ? 0 : over;
      if (p.y > 0 && over > 0 && !this.boss) this.hurt(0.018 * (1 + over * 2) * dt, 'heat', true);
    }
    world(dt) {
      const p = this.pod, s = this.s, w = this.rec, px = Math.floor(p.x), py = Math.floor(p.y);
      const mk = Math.floor(p.y / 25);
      if (w.mark === undefined) w.mark = Math.floor(w.best / 25);
      if (mk > w.mark) { w.mark = mk; const pay = Math.round(SB.value(Math.min(22, this.gradeAt(p.y) - s.voyage * 0.8)) * 5 / 5) * 5; s.money += pay; s.st.earned += pay; this.ev('record', { n: mk * 25, pay, x: p.x, y: p.y }); }
      if (p.y > w.best) { w.best = Math.floor(p.y * 10) / 10; if (this.map.def.endless) s.st.hollow = Math.max(s.st.hollow, Math.floor(p.y)); }
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        const v = this.map.get(px + i, py + j);
        if (!SB.SPECIAL.has(v)) continue;
        if (Math.hypot(px + i + 0.5 - p.x, py + j + 0.5 - p.y) > 1.25) continue;
        this.reach(px + i, py + j, v);
      }
      if (w.met && p.y < 0.5 && Math.abs(w.met - p.x) < 0.9) { const pay = Math.round(SB.value(Math.min(22, this.gradeAt(this.rec.best * 0.6) - s.voyage * 0.8)) * 12 / 5) * 5; this.ev('metgot', { x: w.met, y: -0.4, pay }); w.met = null; w.metT = s.st.time; s.money += pay; s.st.earned += pay; s.dust++; }
      this.beacon = -1;
      this.map.beacons.forEach((b, i) => {
        if (Math.abs(b.x + 0.5 - p.x) < 3 && Math.abs(b.y - p.y) < 2.5) {
          this.beacon = i;
          if (!w.lit.includes(i)) { w.lit.push(i); this.ev('beacon', { i, x: b.x + 0.5, y: b.y }); }
        }
      });
      if (w.wreck && Math.hypot(w.wreck.x - p.x, w.wreck.y - p.y) < 1.2) {
        for (const k in w.wreck.cargo) this.cargo[k] = (this.cargo[k] || 0) + w.wreck.cargo[k];
        this.recount(); w.wreck = null; s.st.wrecks++;
        this.ev('wreck', { x: p.x, y: p.y });
      }
      for (const r of this.rocks) {
        if (r.wait > 0) {
          r.wait -= dt;
          if (r.wait <= 0) { if (!r.free) { if (this.map.get(r.x, r.y) !== T.BOULDER) { r.gone = true; continue; } this.clearTile(r.x, r.y); } }
          continue;
        }
        r.vy = Math.min(14, r.vy + 20 * dt); r.y += r.vy * dt;
        if (Math.abs(r.x + 0.5 - p.x) < 0.75 && Math.abs(r.y + 0.5 - p.y) < 0.75) { r.gone = true; this.hurt(0.22, 'rock', true); }
        else if (this.map.solid(r.x, Math.floor(r.y + 1))) r.gone = true;
        if (r.gone) this.ev('shatter', { x: r.x + 0.5, y: r.y + 0.5 });
      }
      this.rocks = this.rocks.filter(r => !r.gone);
      if (!this.boss && !w.dead && p.y - HH > this.map.arena + 1.05 && !p.dig) this.startBoss();
      p.fire -= dt;
      if (p.fire <= 0 && !this.docked && this.st.gun) {
        let best = null, bd = 7.5;
        for (const f of this.foes) {
          const d = Math.hypot(f.x - p.x, f.y - p.y);
          if (d < bd && this.los(p.x, p.y, f.x, f.y)) { bd = d; best = f; }
        }
        if (this.boss && this.boss.intro <= 0 && (!best || bd > 3)) best = this.boss;
        if (best) {
          p.fire = 0.36;
          const a = Math.atan2(best.y - p.y, best.x - p.x);
          if (M.hasMod(s, 'twin')) for (const k of [-0.09, 0.09]) this.shoot(p.x, p.y - 0.1, a + k, 15, { foe: false, dmg: this.st.dmg * 0.65, life: 1.6, r: 0.11 });
          else this.shoot(p.x, p.y - 0.1, a, 15, { foe: false, dmg: this.st.dmg, life: 1.6, r: 0.12 });
          this.ev('shot', { x: p.x, y: p.y, a });
        }
      }
    }
    readLog() {
      const s = this.s, p = this.map.p;
      for (let i = p * 4; i < p * 4 + 4; i++) if (!s.logs.includes(i)) { s.logs.push(i); s.dust++; this.ev('log', { i }); return; }
      s.dust++; this.ev('shard', { x: this.pod.x, y: this.pod.y });
    }
    moveFoes(dt) {
      const p = this.pod;
      for (const f of this.foes) {
        f.hit = Math.max(0, f.hit - dt); f.t += dt;
        const dx = p.x - f.x, dy = p.y - f.y, d = Math.hypot(dx, dy);
        if (f.type === 'glint') { f.life -= dt; if (f.life <= 0) { f.gone = true; this.ev('rise', { x: f.x, y: f.y }); } }
        if (d > 13 || f.gone) continue;
        f.cd -= dt;
        const free = (x, y) => !this.map.solid(Math.floor(x), Math.floor(y)) && y > 0.3;
        if (f.type === 'bat') {
          const near = d < 7.5 && this.los(f.x, f.y, p.x, p.y), sp = near ? 3.1 : 1;
          const tx = near ? dx / d : Math.cos(f.t), ty = near ? dy / d + Math.sin(f.t * 6) * 0.5 : Math.sin(f.t * 1.7);
          f.vx += (tx * sp - f.vx) * dt * 4; f.vy += (ty * sp - f.vy) * dt * 4;
          if (free(f.x + f.vx * dt + Math.sign(f.vx) * 0.3, f.y)) f.x += f.vx * dt; else f.vx *= -0.6;
          if (free(f.x, f.y + f.vy * dt + Math.sign(f.vy) * 0.3)) f.y += f.vy * dt; else f.vy *= -0.6;
        } else if (f.type === 'worm') {
          if (f.cd <= 0 && d < 7) { f.cd = 2.6; f.vx = dx / d * 5.5; f.vy = dy / d * 5.5; }
          f.vx *= 1 - dt * 1.6; f.vy *= 1 - dt * 1.6;
          f.x = clamp(f.x + f.vx * dt, 1.5, W - 1.5); f.y = Math.max(2, f.y + f.vy * dt);
          (f.tail = f.tail || []).unshift([f.x, f.y]); if (f.tail.length > 40) f.tail.pop();
        } else if (f.type === 'shade') {
          if (f.cd <= 0 && d < 9) {
            f.cd = 3; f.seen = 0.9;
            const a = Math.random() * 6.28; f.x = clamp(p.x + Math.cos(a) * 3, 1.5, W - 1.5); f.y = Math.max(2, p.y + Math.sin(a) * 2.2);
            this.ev('rise', { x: f.x, y: f.y });
          }
          if (f.seen > 0) { f.seen -= dt; if (f.seen <= 0) { const q = Math.atan2(p.y - f.y, p.x - f.x); for (const k of [-0.25, 0.25]) this.shoot(f.x, f.y, q + k, 5, {}); this.ev('spit', { x: f.x, y: f.y }); } }
        } else if (f.type === 'mimic') {
          f.vy += 18 * dt; f.hop = (f.hop || 0) - dt;
          if (f.hop <= 0 && !free(f.x, f.y + 0.45)) { f.hop = 1; f.vy = -7.5; f.vx = Math.sign(dx) * 3; }
          if (free(f.x + f.vx * dt + Math.sign(f.vx) * 0.35, f.y)) f.x += f.vx * dt; else f.vx = 0;
          const ny = f.y + f.vy * dt;
          if (free(f.x, ny + Math.sign(f.vy) * 0.42)) f.y = ny; else { if (f.vy > 0) f.vx = 0; f.vy = 0; }
        } else if (f.type === 'glint') {
          const sp = d < 5 ? -1.6 : d > 7 ? 2.4 : 0.2;
          f.x = clamp(f.x + (dx / (d || 1) * sp + Math.cos(f.t * 2) * 0.8) * dt, 1.5, W - 1.5); f.y = Math.max(2, f.y + (dy / (d || 1) * sp + Math.sin(f.t * 3) * 0.8) * dt);
          if (d > 0) continue;
        } else if (f.type === 'wisp') {
          const near = d < 8, sp = near ? 1.7 : 0.4;
          f.x += (near ? dx / d : Math.cos(f.t)) * sp * dt; f.y += ((near ? dy / d : Math.sin(f.t)) * sp + Math.sin(f.t * 3) * 0.4) * dt;
        } else {
          if (free(f.x, f.y + 0.42)) { f.vy = Math.min(10, f.vy + 18 * dt); const ny = f.y + f.vy * dt; f.y = free(f.x, ny + 0.4) ? ny : Math.floor(ny + 0.4) - 0.41; } else f.vy = 0;
          if (f.type === 'crawler') {
            const sp = d < 6 && Math.abs(dy) < 1.2 ? 2.4 : 1.1;
            if (d < 6 && Math.abs(dy) < 1.2 && Math.abs(dx) > 0.3) f.dir = Math.sign(dx);
            const nx = f.x + f.dir * sp * dt;
            if (free(nx + f.dir * 0.35, f.y) && !free(nx + f.dir * 0.2, f.y + 0.8)) f.x = nx; else f.dir *= -1;
          } else {
            f.dir = dx > 0 ? 1 : -1;
            if (f.cd <= 0 && d < 8.5 && this.los(f.x, f.y, p.x, p.y)) { f.cd = 2.1; this.shoot(f.x, f.y - 0.1, Math.atan2(dy, dx), 5, { f: 0.09 }); this.ev('spit', { x: f.x, y: f.y }); }
          }
        }
        if (d < (f.elite ? 0.95 : 0.75) && !this.docked && !(this.easy)) this.hurt(f.elite || f.type === 'mimic' ? 0.16 : 0.1, 'foe');
        if (this.dead) return;
      }
      this.foes = this.foes.filter(f => !f.gone);
    }
    startBoss() {
      const p = this.map.p, hp = 10 * Math.pow(1.3, (p + 1) * 4 + this.s.voyage * 0.8) * 2.78 * (30 + 5 * p);
      this.boss = { boss: p, x: BX, y: this.map.arena + 4, hp, max: hp, r: 1.6, t: 0, cd: 1, intro: 2, act: null, at: 0, n: 0, hit: 0, tx: BX, ty: this.map.arena + 4, seq: 0, ang: 0 };
      this.foes = []; this.shots = []; this.zones = [];
      this.ev('boss', { p });
    }
    moveBoss(dt) {
      const b = this.boss, p = this.pod, def = this.map.def.boss, top = this.map.arena + 1, bot = this.map.depth - 1, lo = 9, hi = W - 9, rage = b.hp < b.max * 0.5;
      b.t += dt; b.hit = Math.max(0, b.hit - dt);
      if (b.intro > 0) { b.intro -= dt; return; }
      const dx = p.x - b.x, dy = p.y - b.y, d = Math.hypot(dx, dy) || 1;
      if (b.act !== 'dash') {
        if (Math.hypot(b.tx - b.x, b.ty - b.y) < 0.6) { b.tx = lo + 3 + Math.random() * (hi - lo - 6); b.ty = top + 2.2 + Math.random() * 4; }
        const a = Math.atan2(b.ty - b.y, b.tx - b.x), sp = (b.act === 'charge' ? 0 : rage ? 3 : 2.2) * dt;
        b.x += Math.cos(a) * sp; b.y += Math.sin(a) * sp;
      }
      if (b.act) {
        b.at -= dt;
        if (b.act === 'aim' && b.at <= 0) {
          const a = Math.atan2(dy, dx);
          for (let i = -1; i <= 1; i++) this.shoot(b.x, b.y, a + i * 0.28, 6, { r: 0.22 });
          this.ev('spit', b); b.at = 0.45; if (--b.n <= 0) b.act = null;
        } else if (b.act === 'ring' && b.at <= 0) {
          b.ang += 0.2;
          for (let i = 0; i < 12; i++) this.shoot(b.x, b.y, b.ang + i * Math.PI / 6, 3.8, { r: 0.22, life: 6 });
          this.ev('spit', b); b.at = 0.8; if (--b.n <= 0) b.act = null;
        } else if (b.act === 'charge' && b.at <= 0) { b.act = 'dash'; b.at = 0.75; b.dx = dx / d * 12; b.dy = dy / d * 12; this.ev('dash', b); }
        else if (b.act === 'dash') {
          b.x = clamp(b.x + b.dx * dt, lo + b.r, hi - b.r); b.y = clamp(b.y + b.dy * dt, top + b.r, bot - b.r);
          if (b.at <= 0) { b.act = null; b.tx = b.x; b.ty = top + 3; }
        } else if (b.at <= 0) b.act = null;
      } else {
        b.cd -= dt * (rage ? 1.5 : 1);
        if (b.cd <= 0) {
          const k = def.atk[b.seq++ % def.atk.length];
          b.cd = 1.7; b.act = k; b.at = 0.35; b.n = rage ? 4 : 3;
          if (k === 'ring') b.n = rage ? 3 : 2;
          if (k === 'charge') { b.at = 0.75; this.ev('warn', b); }
          if (k === 'rain') { const c = [Math.floor(p.x)]; for (let i = 0; i < (rage ? 8 : 6); i++) c.push(lo + Math.floor(Math.random() * (hi - lo))); for (const x of new Set(c)) this.zones.push({ kind: 'col', at: x + 0.5, warn: 1, life: 0.4 }); this.ev('warn', b); }
          if (k === 'laser') { const r = [p.y]; for (let i = 0; i < (rage ? 2 : 1); i++) r.push(top + 1 + Math.random() * (bot - top - 2)); for (const y of r) this.zones.push({ kind: 'row', at: y, warn: 1.1, life: 0.5 }); this.ev('warn', b); }
          if (k === 'summon') for (let i = 0; i < 2 && this.foes.length < 4; i++) { const f = this.foe('bat', b.x + (i ? 2 : -2), b.y + 1); this.foes.push(f); }
        }
      }
      if (d < b.r + 0.3) this.hurt(0.14, 'boss');
      for (const z of this.zones) {
        if (z.warn > 0) { z.warn -= dt; if (z.warn <= 0) this.ev('zone', z); }
        else { z.life -= dt; if (Math.abs((z.kind === 'col' ? p.x : p.y) - z.at) < 0.7) this.hurt(0.13, 'boss'); }
      }
      this.zones = this.zones.filter(z => z.life > 0);
    }
    win() {
      const s = this.s, p = this.map.p, w = this.rec, b = this.boss;
      const pay = Math.round(SB.value((p + 1) * 4) * 40 / 10) * 10;
      w.dead = true; s.money += pay; s.st.earned += pay; s.dust += 5; s.st.bosses++;
      s.open = Math.max(s.open, Math.min(5, p + 2));
      if (p === 3) s.won = true;
      this.calm = true; this.boss = null; this.zones = []; this.shots = []; this.foes = [];
      this.ev('win', { x: b.x, y: b.y, p, pay });
    }
    moveShots(dt) {
      const p = this.pod;
      for (const q of this.shots) {
        q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt;
        if (q.life <= 0) { q.gone = true; continue; }
        if (this.map.solid(Math.floor(q.x), Math.floor(q.y))) { q.gone = true; this.ev('spark', { x: q.x, y: q.y, foe: q.foe }); continue; }
        if (q.foe) { if (Math.hypot(q.x - p.x, q.y - p.y) < q.r + 0.36) { q.gone = true; this.hurt(q.f, 'shot'); if (this.dead) return; } continue; }
        for (const f of this.foes) if (!f.gone && Math.hypot(f.x - q.x, f.y - q.y) < 0.5) { q.gone = true; this.strike(f, q.dmg); break; }
        const b = this.boss;
        if (!q.gone && b && Math.hypot(b.x - q.x, b.y - q.y) < b.r) { q.gone = true; this.strike(b, q.dmg); if (!this.boss) return; }
      }
      this.shots = this.shots.filter(q => !q.gone);
    }
  }
  SB.Game = Game;
  SB.BX = BX; SB.HH = HH;
})();
