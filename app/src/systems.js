var SB = globalThis.SB || (globalThis.SB = {});

(function () {
  const T = SB.T, W = SB.WIDTH, M = SB.Meta, G = SB.Game.prototype;
  const pick = a => a[Math.floor(Math.random() * a.length)];

  M.hasMod = (s, id) => s.eq.includes(id);
  M.slots = s => s.open >= 4 ? 3 : Math.max(0, s.open - 1);
  M.equip = function (s, id) {
    const i = s.eq.indexOf(id);
    if (i >= 0) { s.eq.splice(i, 1); return true; }
    if (!s.mods.includes(id) || s.eq.length >= M.slots(s)) return false;
    s.eq.push(id);
    return true;
  };
  M.upPrice = (s, l) => Math.round(SB.upCost(l) * (1 - M.fx(s, 'cost')) / 5) * 5;
  M.botOpen = (s, b) => s.open > b.planet;
  M.botCost = (s, b) => { const l = s.bots[b.id] || 0, g = b.g + l * 1.6; return Math.round(SB.value(g) * (10 + 5 * g) * 0.9 / 10) * 10; };
  M.buyBot = function (s, b) {
    const c = M.botCost(s, b);
    if (!M.botOpen(s, b) || (s.bots[b.id] || 0) >= SB.BOTMAX || s.money < c) return false;
    s.money -= c; s.bots[b.id] = (s.bots[b.id] || 0) + 1;
    return true;
  };
  M.outRate = (s, p) => SB.value(p * 4 + 3) * 0.8 * (s.outposts[p] || 0);
  M.outCost = (s, p) => Math.round(SB.value(p * 4 + 4) * 35 * Math.pow(2, s.outposts[p] || 0) / 10) * 10;
  M.buyOut = function (s, p) {
    const c = M.outCost(s, p);
    if (!s.worlds[p].dead || (s.outposts[p] || 0) >= 5 || s.money < c) return false;
    M.accrue(s, Date.now());
    s.money -= c; s.outposts[p] = (s.outposts[p] || 0) + 1;
    return true;
  };
  M.accrue = function (s, now) {
    const min = Math.max(0, Math.min(240, (now - (s.outT || now)) / 60000));
    s.outT = now;
    let rate = 0;
    for (let p = 0; p < 4; p++) rate += M.outRate(s, p);
    s.bank = Math.min(rate * 240, (s.bank || 0) + rate * min);
  };
  M.collect = function (s, now) {
    M.accrue(s, now);
    const n = Math.floor(s.bank || 0);
    s.bank = 0;
    s.money += n; s.st.earned += n;
    return n;
  };
  M.buyPaint = function (s, id) {
    if (s.paints.includes(id)) { s.paint = id; return true; }
    if (s.dust < SB.PAINTCOST) return false;
    s.dust -= SB.PAINTCOST; s.paints.push(id); s.paint = id;
    return true;
  };
  M.rollMarket = function (s) {
    const list = s.ores.filter(o => Math.floor(o / 6) === Math.min(3, s.planet));
    s.market = s.open > 1 && list.length ? { ore: pick(list), left: 3 } : null;
  };
  M.fossilSet = (s, p) => s.fossils.filter(f => Math.floor(f / 4) === p).length;

  G.reach = function (x, y, v) {
    const s = this.s;
    if (v === T.CHEST) { this.eat(x, y); this.loot(x, y, ''); }
    else if (v === T.LOG) { this.eat(x, y); this.readLog(); }
    else if (v === T.MIMIC) {
      this.eat(x, y);
      const f = this.foe('mimic', x + 0.5, y + 0.5);
      f.hp = f.max = f.hp * 4; this.foes.push(f); this.ev('mimic', { x: x + 0.5, y: y + 0.5 });
    } else if (v === T.VAULT) {
      if (s.keys > 0) { s.keys--; s.st.vaults++; this.eat(x, y); this.loot(x, y, 'gold'); }
      else if (this.time > (this.askT || 0)) { this.askT = this.time + 4; this.ev('nokey', {}); }
    } else if (v === T.CREW) {
      const c = SB.CREW.find(q => q.planet === this.map.p && !s.crew.includes(q.id));
      this.eat(x, y);
      if (c) { s.crew.push(c.id); this.st = M.stats(s); this.ev('crew', { id: c.id }); }
      else { s.dust += 2; this.ev('shard', { x, y, n: 2 }); }
    } else if (v === T.SHRINE) {
      if (s.bless) return;
      this.eat(x, y);
      const l = SB.BLESS.slice().sort(() => Math.random() - 0.5).slice(0, 3);
      this.ev('shrine', { list: l.map(b => b.id) });
    } else if (v === T.TRADER && !this.shop) { this.shop = { x, y }; this.ev('trader', {}); }
  };
  G.eat = function (x, y) { this.map.clear(x, y); this.ev('tile', { x, y }); };
  G.bless = function (id) { this.s.bless = id; this.st = M.stats(this.s); };
  G.loot = function (x, y, force) {
    const s = this.s, p = Math.min(3, this.map.p), r = Math.random(), kind = force || (r < 0.07 ? 'gold' : r < 0.33 ? 'silver' : 'wood');
    s.st.chests++; M.progress(s, 'chest', 1);
    const left = SB.RELICS.filter(q => q.planet === p && !s.relics.includes(q.i)), own = 5 - left.length;
    const out = { x, y, kind };
    if (kind !== 'gold' && left.length && this.map.p < 4 && (own === 0 || Math.random() < 0.85)) {
      const q = pick(left);
      s.relics.push(q.i); out.relic = q.i;
    } else {
      const mul = kind === 'gold' ? 30 : kind === 'silver' ? 18 : 9, it = pick(SB.ITEMS).id;
      out.pay = Math.round(SB.value(Math.min(22, this.gradeAt(y) - s.voyage * 0.8)) * mul / 5) * 5;
      out.dust = kind === 'gold' ? 3 : kind === 'silver' ? 2 : 1;
      s.money += out.pay; s.st.earned += out.pay; s.dust += out.dust;
      if (kind === 'gold' && this.map.p > 0) {
        const l = SB.MODS.filter(m => !s.mods.includes(m.id));
        if (l.length) { const m = pick(l); s.mods.push(m.id); if (s.eq.length < M.slots(s)) s.eq.push(m.id); out.mod = m.id; }
        else { s.dust += 3; out.dust += 3; }
      } else { s.items[it] = Math.min(M.itemMax, s.items[it] + 1); out.item = it; }
    }
    const pl = this.map.p, rc = this.rec;
    if (pl > 0 && pl < 4 && kind !== 'gold' && !rc.map && Math.random() < 0.3) { const my = Math.floor(this.pod.y) + 10 + Math.floor(Math.random() * 25); if (my < this.map.arena - 8) { rc.map = { x: 4 + Math.floor(Math.random() * (W - 8)), y: my }; out.map = 1; } }
    if (kind === 'silver' && this.map.p > 0 && Math.random() < 0.5) { s.keys++; out.key = 1; }
    this.st = M.stats(s);
    this.ev('chest', out);
  };
  G.fossil = function (x, y) {
    const s = this.s, p = this.map.p, l = p < 4 ? [0, 1, 2, 3].map(i => p * 4 + i).filter(i => !s.fossils.includes(i)) : [];
    if (!l.length) { s.dust++; this.ev('shard', { x, y }); return; }
    s.fossils.push(l[0]);
    const done = l.length === 1;
    s.dust += done ? 6 : 1;
    this.ev('fossil', { x, y, p, n: 5 - l.length, done });
  };
  G.chainUp = function (o, n, x, y) {
    const win = M.hasMod(this.s, 'clover') ? 6 : 4;
    this.chain = this.time - (this.chainT || -99) < win ? (this.chain || 0) + 1 : 1;
    this.chainT = this.time; this.s.st.chain = Math.max(this.s.st.chain, this.chain);
    if (this.chain < 3) return;
    const b = Math.max(1, Math.round(M.orePrice(this.s, o) * n * 0.05 * Math.min(10, this.chain)));
    this.s.money += b; this.s.st.earned += b;
    this.ev('chain', { n: this.chain, b, x, y });
  };
  G.trade = function (k) {
    const s = this.s, c = this.tradeCost(k);
    if (s.money < c) return false;
    if (k === 'fuel') this.pod.fuel = this.st.tank;
    if (k === 'hull') this.pod.hull = this.st.hull;
    if (k === 'key') s.keys++;
    s.money -= c;
    return true;
  };
  G.tradeCost = function (k) { return Math.round(SB.value(Math.min(20, this.gradeAt(this.pod.y))) * { fuel: 5, hull: 6, key: 22 }[k]); };

  G.callBot = function (id) {
    const s = this.s, l = s.bots[id] || 0;
    if (!l || this.docked || this.dead || this.boss || (this.botT[id] || 0) > 0) return false;
    if (id === 'hauler') {
      if (!this.load) return false;
      const r = M.sell(s, this.cargo, (76 + 4 * l) / 100);
      this.cargo = {}; this.load = 0; this.botT.hauler = 150 - 20 * l;
      this.ev('hauled', Object.assign({ x: this.pod.x, y: this.pod.y }, r));
      return true;
    }
    const p = this.pod, down = p.face === 'down';
    if (this.mole || p.y < 1) return false;
    this.mole = { x: p.x, y: p.y, dx: down ? 0 : p.dir, dy: down ? 1 : 0, left: 8 + 3 * l, t: 0, tx: Math.floor(p.x), ty: Math.floor(p.y) };
    this.botT.mole = 80 - 6 * l;
    this.ev('mole', {});
    return true;
  };
  G.bots = function (dt) {
    const s = this.s, p = this.pod, b = s.bots;
    for (const k in this.botT) this.botT[k] = Math.max(0, this.botT[k] - dt);
    if (this.shop && Math.hypot(this.shop.x + 0.5 - p.x, this.shop.y + 0.5 - p.y) > 2.5) this.shop = null;
    const mp = this.rec.map;
    if (mp && Math.hypot(mp.x + 0.5 - p.x, mp.y + 0.5 - p.y) < 1) { this.rec.map = null; this.ev('treasure', { x: mp.x + 0.5, y: mp.y + 0.5 }); this.loot(mp.x, mp.y, 'gold'); }
    const m = this.mole;
    if (m) {
      m.t += dt;
      if (m.t >= 0.28) {
        m.t = 0;
        const x = m.tx + m.dx, y = m.ty + m.dy, v = this.map.get(x, y);
        if (m.left-- <= 0 || v === T.BED || v === T.BEACON || v === T.ROCK || v === T.BOULDER || SB.SPECIAL.has(v) || y >= this.map.arena - 1) { this.ev('shatter', { x: m.tx + 0.5, y: m.ty + 0.5, bot: true }); this.mole = null; }
        else { m.tx = x; m.ty = y; if (v !== T.AIR) { this.clearTile(x, y); this.ev('dug', { x, y, v }); this.take(v, x, y); } }
      }
      if (this.mole) { m.x += (m.tx + 0.5 - m.x) * Math.min(1, dt * 12); m.y += (m.ty + 0.5 - m.y) * Math.min(1, dt * 12); }
    }
    if (this.docked || this.boss && !b.sentry) return;
    if (b.magpie && !this.boss && this.load < this.st.cargo) {
      this.magT = (this.magT === undefined ? 3 : this.magT) - dt;
      if (this.magT <= 0) {
        let best = null, bd = 2.3 + 0.2 * b.magpie;
        for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) {
          const x = Math.floor(p.x) + i, y = Math.floor(p.y) + j, d = Math.hypot(x + 0.5 - p.x, y + 0.5 - p.y);
          if (d < bd && this.map.get(x, y) >= T.ORE && !(p.dig && p.dig.x === x && p.dig.y === y)) { bd = d; best = { x, y }; }
        }
        if (best) { const v = this.map.get(best.x, best.y); this.clearTile(best.x, best.y); this.ev('pluck', best); this.take(v, best.x, best.y); this.magT = 8 - b.magpie; }
        else this.magT = 0.4;
      }
    }
    if (b.sentry) {
      this.senT = (this.senT || 0) - dt;
      if (this.senT <= 0) {
        const sx = p.x - p.dir * 0.7, sy = p.y - 0.5;
        let best = this.boss && this.boss.intro <= 0 ? this.boss : null, bd = 7;
        for (const f of this.foes) { const d = Math.hypot(f.x - sx, f.y - sy); if (d < bd && this.los(p.x, p.y, f.x, f.y)) { bd = d; best = f; } }
        if (best) { this.senT = 0.7; this.shoot(p.x, p.y - 0.2, Math.atan2(best.y - p.y + 0.2, best.x - p.x), 13, { foe: false, dmg: this.st.dmg * (0.3 + 0.1 * b.sentry), life: 1.6, r: 0.09 }); this.ev('shot', {}); }
      }
    }
  };
  G.happen = function (dt) {
    const p = this.pod, w = this.map.p;
    if (this.fever > 0) { this.fever -= dt; if (this.fever <= 0) this.ev('feverend', {}); }
    if (w < 1 || this.docked || this.boss || this.calm || p.y < 10) return;
    this.hapT = (this.hapT === undefined ? 70 + Math.random() * 60 : this.hapT) - dt;
    if (this.quake > 0) {
      this.quake -= dt; this.dropT = (this.dropT || 0) - dt;
      if (this.quake < 3 && this.dropT <= 0) {
        this.dropT = 0.45;
        const x = Math.floor(p.x) - 2 + Math.floor(Math.random() * 5), y0 = Math.floor(p.y);
        for (let y = y0; y > y0 - 8; y--) if (this.map.get(x, y) === T.AIR && this.map.solid(x, y - 1)) { this.rocks.push({ x, y, vy: 0, wait: 0.6, free: true }); break; }
      }
    }
    if (this.hapT > 0) return;
    this.hapT = 110 + Math.random() * 80;
    if (Math.random() < 0.35) { const f = this.foe('glint', Math.max(3, Math.min(W - 3, p.x + (Math.random() < 0.5 ? -4 : 4))), p.y - 1); f.life = 16; this.foes.push(f); this.ev('glint', { x: f.x, y: f.y }); }
    else if (w >= 2 && Math.random() < 0.5) { this.quake = 4.5; this.ev('quake', {}); }
    else { this.fever = 25; this.ev('fever', {}); }
  };
})();
