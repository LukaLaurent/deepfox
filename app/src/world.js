var SB = globalThis.SB || (globalThis.SB = {});

(function () {
  const T = SB.T, W = SB.WIDTH, H = SB.hash;
  class Planet {
    constructor(p, seed, dug) {
      this.p = p; this.def = SB.PLANETS[p]; this.seed = seed; this.depth = this.def.depth;
      this.arena = this.def.endless ? Infinity : this.depth - 13;
      this.cells = new Uint8Array(W * this.depth);
      this.spawns = []; this.beacons = []; this.generate();
      this.dug = new Uint8Array(Math.ceil(W * this.depth / 8));
      if (dug) this.load(dug);
    }
    generate() {
      const d = this.def, s = this.seed, N = this.depth, hz = d.hazards;
      const set = (x, y, v) => { if (x > 0 && x < W - 1 && y >= 0 && y < N - 1) this.cells[y * W + x] = v; };
      for (let y = 0; y < N; y++) for (let x = 0; x < W; x++) {
        let v = T.DIRT;
        const f = y / N, r = H(x, y, s), r2 = H(x, y, s + 7), clump = H(Math.floor(x / 3), Math.floor(y / 2), s + 3);
        if (x === 0 || x === W - 1 || y === N - 1) v = T.BED;
        else if (y > 3) {
          const oreP = 0.035 + (clump > 0.72 ? 0.17 : 0);
          if (r < oreP) v = T.ORE + this.pickOre(f, y, r2);
          else {
            let q = oreP; const k = 0.4 + 0.9 * f;
            const put = (c, t) => { if (v === T.DIRT && r >= q && r < q + c) v = t; q += c; };
            const safe = !this.p && y < 12 ? 0 : 1; put(hz.rock * k * safe, T.ROCK); put(hz.boulder * k * safe, T.BOULDER); put(y > 25 ? hz.gas * k : 0, T.GAS); put(f > 0.08 ? hz.lava * k : 0, T.LAVA);
            put(hz.frost * k, T.FROST); put(hz.rift * k, T.RIFT); put(0.0016 * k, T.SHARD); put(y > 12 ? (this.p ? 0.0011 : 0.0007) : 0, T.BURIED); put(this.p && this.p < 4 ? 0.0012 : 0, T.FOSSIL);
          }
        } else if ((y === 2 && r < 0.12) || (y === 3 && r < 0.16)) v = T.ORE + this.pickOre(0, y, 0.2);
        if (y === 0 && Math.abs(x + 0.5 - W / 2) < 4) v = T.BED;
        this.cells[y * W + x] = v;
      }
      const end = d.endless ? N - 20 : this.arena - 8;
      let n = 0;
      for (let y = 18; y < end; y += 9 + Math.floor(H(1, y, s) * 5), n++) {
        const cx = 6 + Math.floor(H(2, y, s) * (W - 12)), rx = 2 + H(3, y, s) * 2.6, ry = 1.2 + H(4, y, s) * (this.p ? 1.1 : 0.7);
        for (let j = -3; j <= 3; j++) for (let i = -5; i <= 5; i++) if ((i * i) / (rx * rx) + (j * j) / (ry * ry) <= 1) set(cx + i, y + j, T.AIR);
        const floor = y + Math.floor(ry);
        if (n % 4 === 2) { set(cx, floor, T.CHEST); set(cx, floor + 1, T.DIRT); }
        else if (!d.endless && n % 4 === 0) { set(cx, floor, T.LOG); set(cx, floor + 1, T.DIRT); }
        else if (this.p > 0) {
          const q = H(9, y, s), v = n % 4 === 1 ? (this.p < 4 && (n === 5 || n === 13) ? T.CREW : q < 0.45 ? T.TRADER : this.p > 1 ? T.SHRINE : T.VAULT) : q < 0.35 ? T.MIMIC : q < 0.7 ? T.VAULT : 0;
          if (v) { set(cx, floor, v); set(cx, floor + 1, T.DIRT); }
        }
        const cnt = 1 + (H(5, y, s) < 0.3 + 0.4 * y / N ? 1 : 0);
        for (let k = 0; k < cnt; k++) this.spawns.push({ x: cx + (k ? 1 : -1) + 0.5, y: y + 0.5, type: d.mobs[Math.floor(H(6 + k, y, s) * d.mobs.length)] });
      }
      if (this.p > 0) for (let k = 0, y = 40; y < end - 10; k++, y += 70) {
        const cx = 7 + Math.floor(H(11, y, s) * (W - 14)), cy = y + Math.floor(H(12, y, s) * 20), o = T.ORE + this.pickOre(Math.min(1, cy / N + 0.1), cy, H(13, y, s));
        for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const r = i * i + j * j; if (r <= 2) set(cx + i, cy + j, r ? T.AIR : T.SHARD); else if (r <= 10) set(cx + i, cy + j, r < 6 ? o : T.DIRT); }
      }
      const spots = d.endless ? [150, 300, 450, 600, 800, 1000, 1250] : [0.25, 0.5, 0.75].map(f => Math.floor(N * f)).concat(this.arena - 3);
      const bx = W >> 1;
      for (const y of spots) {
        this.beacons.push({ x: bx, y });
        for (let j = -2; j <= 0; j++) for (let i = -2; i <= 2; i++) set(bx + i, y + j, T.AIR);
        for (let i = -2; i <= 2; i++) set(bx + i, y + 1, i ? T.DIRT : T.BEACON);
      }
      if (d.endless) set(bx + 2, 300, T.CREW);
      this.spawns = this.spawns.filter(m => !this.beacons.some(b => Math.abs(b.y - m.y) < 5 && Math.abs(b.x - m.x) < 6));
      if (!d.endless) for (let y = this.arena; y < N - 1; y++) for (let x = 1; x < W - 1; x++) {
        const mid = x > 8 && x < W - 9;
        this.cells[y * W + x] = mid ? (y === this.arena ? T.DIRT : T.AIR) : T.BED;
      }
    }
    pickOre(f, y, r) {
      if (this.def.endless) return Math.min(23, 12 + Math.floor(y / 90) + Math.floor(r * 6));
      const w = []; let t = 0;
      for (let i = 0; i < 6; i++) {
        const dd = f - i / 5 * 0.85, v = dd < -0.04 ? Math.max(0, 0.06 + dd * 0.35) : Math.exp(-dd * dd / 0.09);
        w.push(v); t += v;
      }
      let q = r * t;
      for (let i = 0; i < 6; i++) { q -= w[i]; if (q <= 0) return this.p * 6 + i; }
      return this.p * 6 + 5;
    }
    get(x, y) {
      if (x < 0 || x >= W) return T.BED;
      if (y < 0) return T.AIR;
      if (y >= this.depth) return T.BED;
      return this.cells[y * W + x];
    }
    solid(x, y) { const v = this.get(x, y); return v !== T.AIR && !SB.SPECIAL.has(v); }
    clear(x, y) {
      if (x < 1 || x >= W - 1 || y < 0 || y >= this.depth - 1) return;
      const i = y * W + x;
      this.cells[i] = 0; this.dug[i >> 3] |= 1 << (i & 7);
    }
    pack() {
      let o = '', last = this.dug.length;
      while (last > 0 && !this.dug[last - 1]) last--;
      for (let i = 0; i < last; i++) o += String.fromCharCode(this.dug[i]);
      return btoa(o);
    }
    load(b) {
      const s = atob(b);
      for (let i = 0; i < s.length && i < this.dug.length; i++) {
        const v = this.dug[i] = s.charCodeAt(i);
        for (let k = 0; k < 8; k++) if (v >> k & 1) this.cells[i * 8 + k] = 0;
      }
    }
  }
  SB.Planet = Planet;
})();
