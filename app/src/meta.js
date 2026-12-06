var SB = globalThis.SB || (globalThis.SB = {});

(function () {
  const M = SB.Meta = {};
  const rnd = () => Math.floor(Math.random() * 1e9);
  M.fresh = () => ({
    v: 1, money: 0, dust: 0, voyage: 0, planet: 0, open: 1, up: Object.fromEntries(SB.UPS.map(u => [u.id, 0])), items: { fuel: 1, repair: 0, bomb: 0, recall: 0 },
    perks: {}, relics: [], logs: [], ores: [], ach: [], contracts: [], cid: 0, run: null, hints: {}, won: false, tut: 0, tutBase: 0, keys: 0, mods: [], eq: [], crew: [], fossils: [], bots: {}, outposts: {}, outT: 0, bank: 0, paint: 'sand', paints: ['sand'], market: null, bless: '', seen: [0],
    worlds: SB.PLANETS.map(() => ({ seed: rnd(), dug: '', lit: [], best: 0, wreck: null, dead: false })),
    st: { dug: 0, ore: 0, kills: 0, chests: 0, contracts: 0, wrecks: 0, bosses: 0, hollow: 0, deaths: 0, earned: 0, time: 0, chain: 0, buried: 0, vaults: 0, mimics: 0, elites: 0 },
    opt: { lang: 'en', theme: 'system', sfx: 0.7, music: 0.4, shake: true }
  });
  M.migrate = function (s) {
    const f = M.fresh();
    for (const k in f) if (s[k] === undefined || (s[k] === null && k !== 'market' && k !== 'run')) s[k] = f[k];
    for (const k of ['up', 'items', 'st', 'opt']) s[k] = Object.assign({}, f[k], s[k]);
    while (s.worlds.length < f.worlds.length) s.worlds.push(f.worlds[s.worlds.length]);
    return s;
  };
  M.fx = function (s, k) {
    let t = 0;
    for (const p of SB.PERKS) if (p.id === k) t += (s.perks[k] || 0) * p.v;
    for (const i of s.relics) if (SB.RELICS[i].fx === k) t += SB.RELICS[i].v;
    for (const id of s.eq) t += SB.MOD[id].fx[k] || 0;
    for (const c of SB.CREW) if (s.crew.includes(c.id)) t += c.fx[k] || 0;
    const b = s.bless && SB.BLESS.find(q => q.id === s.bless);
    if (b) t += b.fx[k] || 0;
    return t;
  };
  M.BASE = {
    drill: l => Math.pow(1.36, l), jet: l => 2.6 + 0.42 * l, tank: l => 38 + 19.5 * l, cargo: l => 6 + 5 * l, hull: l => 80 * Math.pow(1.195, l),
    engine: l => 3.6 + 0.54 * l, scanner: l => 2.1 + 0.36 * l, blaster: l => l ? 8 * Math.pow(1.315, l) : 0
  };
  M.stats = function (s) {
    const u = s.up, fx = k => M.fx(s, k), B = M.BASE;
    return {
      drill: B.drill(u.drill) * (1 + fx('drill')), tank: B.tank(u.tank) * (1 + fx('tank')), cargo: Math.round((B.cargo(u.cargo) + fx('cargo')) * (1 + fx('pack'))),
      lift: B.jet(u.jet) * (1 + fx('jet')), guard: Math.min(0.7, fx('guard')), gun: u.blaster > 0, scan: u.scanner,
      hull: B.hull(u.hull) * (1 + fx('hull')), speed: B.engine(u.engine) * (1 + fx('speed')), cool: u.radiator,
      light: B.scanner(u.scanner) + fx('light'), dmg: B.blaster(u.blaster) * (1 + fx('dmg')), use: 1 - Math.min(0.6, fx('fuel')),
      luck: fx('luck'), regen: fx('regen'), price: (1 + fx('price')) * Math.pow(1.2, s.voyage)
    };
  };
  M.statText = function (id, l) {
    switch (id) {
      case 'drill': return Math.round(100 * M.BASE.drill(l)) + '%';
      case 'jet': return SB.num(M.BASE.jet(l), 1) + ' m/s';
      case 'tank': return String(Math.round(M.BASE.tank(l)));
      case 'cargo': return String(M.BASE.cargo(l));
      case 'hull': return SB.num(M.BASE.hull(l));
      case 'engine': return SB.num(M.BASE.engine(l), 1) + ' m/s';
      case 'radiator': return M.coolText(l);
      case 'scanner': return SB.num(M.BASE.scanner(l), 1) + ' m';
      default: return l ? SB.num(M.BASE.blaster(l)) : SB.t('none');
    }
  };
  M.coolText = function (l) {
    const g = l + 1.5;
    if (g >= 16) return 'max';
    const p = Math.floor(g / 4), n = SB.PLANETS[p];
    return SB.tx(n.name) + ' ' + Math.round((g - p * 4) / 4 * n.depth) + ' m';
  };
  M.cap = s => Math.min(SB.MAXL, Math.min(4, s.open) * 4);
  M.buyUp = function (s, id) {
    const l = s.up[id], c = M.upPrice(s, l);
    if (l >= M.cap(s) || s.money < c) return false;
    s.money -= c; s.up[id]++;
    return true;
  };
  M.itemMax = 5;
  M.itemCost = (s, it) => Math.round(SB.value(Math.min(16, (s.up.drill + s.up.cargo) / 2)) * it.cost);
  M.buyItem = function (s, it) {
    const c = M.itemCost(s, it);
    if (s.money < c || s.items[it.id] >= M.itemMax) return false;
    s.money -= c; s.items[it.id]++;
    return true;
  };
  M.perkCost = (s, p) => 1 + (s.perks[p.id] || 0);
  M.buyPerk = function (s, p) {
    const c = M.perkCost(s, p);
    if (s.dust < c || (s.perks[p.id] || 0) >= p.max) return false;
    s.dust -= c; s.perks[p.id] = (s.perks[p.id] || 0) + 1;
    return true;
  };
  M.orePrice = (s, i) => Math.round(SB.ORES[i].price * M.stats(s).price * (s.market && s.market.ore === i ? 1.5 : 1));
  M.worth = (s, cargo) => Object.keys(cargo).reduce((t, k) => t + cargo[k] * M.orePrice(s, +k), 0);
  M.sell = function (s, cargo, rate) {
    const lines = [], total = Math.round(M.worth(s, cargo) * (rate || 1));
    for (const k in cargo) {
      if (!cargo[k]) continue;
      lines.push({ ore: +k, n: cargo[k], v: cargo[k] * M.orePrice(s, +k) });
      for (const c of s.contracts) if (c.type === 'ore' && c.ore === +k) c.have = Math.min(c.need, c.have + cargo[k]);
    }
    s.money += total; s.st.earned += total;
    if (!s.market || --s.market.left <= 0) M.rollMarket(s);
    return { total, lines };
  };
  M.progress = function (s, type, n) { for (const c of s.contracts) if (c.type === type) c.have = Math.min(c.need, c.have + n); };
  M.newContract = function (s, slot) {
    const p = Math.min(3, s.planet), w = s.worlds[s.planet], f = Math.min(1, w.best / SB.PLANETS[s.planet].depth), g = s.planet > 3 ? 16 : SB.grade(p, w.best, 0);
    const types = ['ore', 'ore', 'kill', 'dig', 'chest'], have = s.contracts.map(c => c.type + c.ore);
    let c;
    for (let t = 0; t < 12; t++) {
      const type = w.best < 20 ? ['ore', 'dig', 'kill'][t % 3] : types[Math.floor(Math.random() * types.length)];
      c = { id: ++s.cid, type, have: 0, need: 1, ore: -1, dust: 1, pay: 0 };
      let k = 14;
      if (type === 'ore') {
        const top = Math.max(0, Math.min(5, Math.floor(f * 5 / 0.85))), lo = Math.max(0, top - 2);
        c.ore = p * 6 + lo + Math.floor(Math.random() * (top - lo + 1)); c.need = 6 + Math.floor(Math.random() * 7);
      }
      if (type === 'kill') { c.need = 3 + Math.floor(Math.random() * 5); k = 16; }
      if (type === 'dig') c.need = 120 + Math.floor(Math.random() * 9) * 10;
      if (type === 'chest') k = 18;
      c.pay = Math.round(SB.value(g) * k / 5) * 5;
      if (!have.includes(c.type + c.ore)) break;
    }
    if (slot === undefined) s.contracts.push(c); else s.contracts[slot] = c;
  };
  M.fill = function (s) { while (s.contracts.length < 3) M.newContract(s); };
  M.claim = function (s, i) {
    const c = s.contracts[i];
    if (!c || c.have < c.need) return null;
    s.money += c.pay; s.st.earned += c.pay; s.dust += c.dust; s.st.contracts++;
    M.newContract(s, i);
    return c;
  };
  M.swapCost = c => Math.round(c.pay * 0.15);
  M.swap = function (s, i) {
    const k = M.swapCost(s.contracts[i]);
    if (s.money < k) return false;
    s.money -= k; M.newContract(s, i);
    return true;
  };
  M.checkAch = function (s) {
    const out = [];
    for (const a of SB.ACHS) if (!s.ach.includes(a.id) && a.get(s) >= a.n) { s.ach.push(a.id); s.dust += 2; out.push(a); }
    return out;
  };
  M.resurvey = function (s, p) {
    const o = s.worlds[p];
    s.worlds[p] = { seed: rnd(), dug: '', lit: [], best: o.best, wreck: null, dead: o.dead };
  };
  M.voyageGain = s => 20 + s.voyage * 10;
  M.voyage = function (s) {
    const f = M.fresh();
    s.dust += M.voyageGain(s); s.voyage++;
    for (const k of ['money', 'planet', 'open', 'up', 'items', 'worlds', 'contracts', 'run', 'won', 'bots', 'outposts', 'bank', 'market', 'keys', 'bless']) s[k] = f[k];
    M.fill(s);
  };
})();
