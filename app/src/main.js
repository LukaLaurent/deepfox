var SB = globalThis.SB || (globalThis.SB = {});

(function () {
  const M = SB.Meta, U = SB.UI, A = SB.Audio, t = SB.t, tx = SB.tx, $ = q => document.querySelector(q), KEY = 'deepfox.save';
  const App = SB.App = { started: false, wiped: false };
  const log = (level, msg) => { try { if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') fetch('/api/log', { method: 'POST', body: JSON.stringify({ level, msg }) }).catch(() => { }); } catch (e) { } };
  addEventListener('error', e => log('error', e.message + ' ' + e.filename + ':' + e.lineno));
  addEventListener('unhandledrejection', e => log('error', String(e.reason)));
  let s, fresh = false;
  try { const raw = localStorage.getItem(KEY) || localStorage.getItem('starburrow.save'); if (raw) s = M.migrate(JSON.parse(raw)); } catch (e) { log('error', 'save ' + e.message); try { localStorage.setItem('deepfox.broken', localStorage.getItem(KEY) || localStorage.getItem('starburrow.save')); } catch (x) { } }
  if (!s) { s = M.fresh(); fresh = true; s.opt.lang = (navigator.language || 'en').startsWith('fr') ? 'fr' : 'en'; }
  SB.lang = s.opt.lang; M.fill(s);
  const g = App.game = new SB.Game(s), view = App.view = new SB.View($('#cv'));
  view.setGame(g); U.bind(g);
  const dark = matchMedia('(prefers-color-scheme: dark)');
  App.options = function () {
    SB.lang = s.opt.lang; document.documentElement.lang = s.opt.lang; A.sfx = +s.opt.sfx; A.music = +s.opt.music; A.volume();
    document.documentElement.dataset.theme = s.opt.theme === 'system' ? (dark.matches ? 'dark' : 'light') : s.opt.theme;
    App.save();
  };
  dark.addEventListener('change', () => App.options());
  App.save = function () {
    if (App.wiped) return;
    try { g.snapshot(); localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { if (!App.warned) { App.warned = true; log('error', 'save ' + e.message); } }
  };
  App.load = function (v) {
    try { const o = JSON.parse(v); if (!o || !o.worlds || !o.up || !o.st) throw 0; App.wiped = true; localStorage.setItem(KEY, JSON.stringify(M.migrate(o))); location.reload(); } catch (e) { App.wiped = false; U.toast('close', t('badsave')); }
  };
  App.reset = function () { App.wiped = true; localStorage.removeItem(KEY); localStorage.removeItem('starburrow.save'); location.reload(); };
  App.travel = function (p, clean) {
    if (!clean) g.snapshot();
    const first = !s.seen.includes(p);
    s.run = null; s.planet = p; g.enter(p); view.setGame(g); U.start = -1; view.flash = 1; A.play('warp'); App.save(); U.show('planets');
    if (first) { s.seen.push(p); U.dialog({ title: t('welcome', { p: tx(SB.PLANETS[p].name) }), text: tx(SB.PLANETS[p].tag), html: U.lines(SB.INTRO[p].map(l => ['check', tx(l)])) }); }
  };
  App.bot = function (id) { if (App.playing() && s.bots[id] && !g.callBot(id)) A.play('no'); };
  App.item = function (id) { if (App.playing() && !g.useItem(id)) A.play('no'); };
  App.playing = () => App.started && !U.open && !U.dlg && !g.dead && !SB.Tut.paused;

  const keys = {}, inp = { x: 0, y: 0 };
  const MAP = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', Space: 'u', ArrowDown: 'd', KeyS: 'd' };
  const clear = () => { for (const k in keys) keys[k] = false; stick.id = null; joy.classList.remove('on'); };
  addEventListener('keydown', e => {
    const typing = /^(TEXTAREA|INPUT)$/.test(document.activeElement.tagName);
    if (e.code === 'Escape') { e.preventDefault(); if (U.dlg) { if (U.dlg.cancel) U.answer(false); } else if (App.started) U.open ? U.hide() : U.show(); return; }
    if (typing || U.dlg || !App.started) return;
    if (SB.Tut.paused && !U.open) { if (/^(Enter|Space|KeyE)$/.test(e.code) && !e.repeat) { e.preventDefault(); SB.Tut.go(); } return; }
    if (e.code === 'KeyE' && !e.repeat) { U.open ? U.hide() : U.context(); return; }
    if (U.open || e.ctrlKey || e.metaKey) return;
    const i = SB.ITEMS.find(i => e.code === 'Digit' + i.key || e.code === 'Numpad' + i.key);
    if (i && !e.repeat) return App.item(i.id);
    const bt = SB.BOTS.find(b => b.key && (e.code === 'Digit' + b.key || e.code === 'Numpad' + b.key));
    if (bt && !e.repeat) return App.bot(bt.id);
    if (MAP[e.code]) { keys[e.code] = true; e.preventDefault(); }
  });
  addEventListener('keyup', e => { keys[e.code] = false; });
  addEventListener('blur', () => clear());
  const stick = { id: null, x: 0, y: 0, dx: 0, dy: 0 }, joy = $('#joy');
  const cv = $('#cv');
  cv.addEventListener('pointerdown', e => {
    A.unlock(); if (!App.playing() || stick.id !== null) return;
    stick.id = e.pointerId; stick.x = e.clientX; stick.y = e.clientY; stick.dx = stick.dy = 0; cv.setPointerCapture(e.pointerId);
    joy.style.left = e.clientX + 'px'; joy.style.top = e.clientY + 'px'; joy.firstElementChild.style.transform = ''; joy.classList.add('on');
  });
  cv.addEventListener('pointermove', e => {
    if (e.pointerId !== stick.id) return;
    let dx = e.clientX - stick.x, dy = e.clientY - stick.y; const d = Math.hypot(dx, dy);
    if (d > 70) { stick.x += dx * (1 - 70 / d); stick.y += dy * (1 - 70 / d); dx *= 70 / d; dy *= 70 / d; joy.style.left = stick.x + 'px'; joy.style.top = stick.y + 'px'; }
    stick.dx = Math.max(-1, Math.min(1, dx / 42)); stick.dy = Math.max(-1, Math.min(1, dy / 42)); joy.firstElementChild.style.transform = `translate(${dx * 0.7}px,${dy * 0.7}px)`;
  });
  const up = e => { if (e.pointerId === stick.id) { stick.id = null; stick.dx = stick.dy = 0; joy.classList.remove('on'); } };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  addEventListener('contextmenu', e => { if (e.target === cv) e.preventDefault(); });
  document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) { A.unlock(); U.click(b); } });
  document.addEventListener('input', e => { const r = e.target.dataset && e.target.dataset.r; if (r) { s.opt[r] = +e.target.value; App.options(); if (r === 'sfx') A.play('ore'); } });
  $('#panel').addEventListener('click', e => { if (e.target.id === 'panel') U.hide(); });

  let pad = {};
  function read() {
    const on = c => Object.keys(MAP).some(k => MAP[k] === c && keys[k]);
    inp.x = (on('r') ? 1 : 0) - (on('l') ? 1 : 0); inp.y = (on('d') ? 1 : 0) - (on('u') ? 1 : 0);
    if (stick.id !== null) { inp.x = stick.dx; inp.y = stick.dy; }
    const gp = navigator.getGamepads && [...navigator.getGamepads()].find(q => q);
    if (gp) {
      const b = i => gp.buttons[i] && gp.buttons[i].pressed, ax = gp.axes[0] + (b(15) ? 1 : 0) - (b(14) ? 1 : 0), ay = gp.axes[1] + (b(13) ? 1 : 0) - (b(12) ? 1 : 0);
      if (Math.abs(ax) > 0.25) inp.x = Math.max(-1, Math.min(1, ax)); if (Math.abs(ay) > 0.25) inp.y = Math.max(-1, Math.min(1, ay)); if (b(0)) inp.y = -1;
      [[4, 'fuel'], [5, 'repair'], [2, 'bomb'], [3, 'recall']].forEach(([i, k]) => { const d = b(i); if (d && !pad[i]) App.item(k); pad[i] = d; });
      const c = b(1); if (c && !pad.c && App.playing()) U.context(); pad.c = c;
    }
  }
  const SND = { ore: 'ore', clank: 'clank', shot: 'shot', spit: 'spit', hit: 'hit', kill: 'kill', hurt: 'hurt', full: 'full', chest: 'chest', beacon: 'beacon', warp: 'warp', boss: 'boss', item: 'item', sold: 'sold', shard: 'first', wreck: 'chest', warn: 'warn', land: 'land', thud: 'land', log: 'chest', rift: 'warp', norecall: 'no', dash: 'spit', chain: 'ore', pluck: 'item', fossil: 'first', key: 'first', mimic: 'boss', crew: 'win', shrine: 'beacon', fever: 'beacon', quake: 'boss', hauled: 'sold', rise: 'spit', mole: 'item', nokey: 'clank', buried: 'first', outpost: 'sold', record: 'first', treasure: 'win', glint: 'first', meteor: 'land', metgot: 'chest' };
  function handle(e) {
    view.on(e);
    if (SND[e.type]) A.play(e.type === 'ore' && e.first ? 'first' : SND[e.type]);
    switch (e.type) {
      case 'gas': case 'bomb': A.boom(0.6); break;
      case 'shatter': case 'lava': case 'zone': A.boom(0.25); break;
      case 'ore': if (e.first) U.toast('gem', t('newore'), tx(SB.ORES[e.ore].name), SB.Art.oreIcon(e.ore)); if (s.st.ore > 3) U.hint('h_ore', true); break;
      case 'full': U.hint('h_full'); break;
      case 'clank': if (e.v === SB.T.ROCK || e.v === SB.T.BOULDER) U.hint('h_rock', true); break;
      case 'hard': A.play('clank'); U.hint('h_hard'); break;
      case 'norecall': U.hint('h_norecall'); break;
      case 'shatter': U.hint('h_boulder', true); break;
      case 'sold': U.receipt(e); U.hint('h_base', true); break;
      case 'dock': M.checkAch(s).forEach(a => U.toast('dust', t('ach'), tx(a.name))); App.save(); break;
      case 'chest': if (e.relic !== undefined) U.toast('gem', t('newrelic'), tx(SB.RELICS[e.relic].name) + ', ' + U.fxText(SB.RELICS[e.relic])); else U.toast('coin', t(e.kind) + ' +' + SB.num(e.pay), (e.item ? tx(SB.ITEMS.find(i => i.id === e.item).name) + ', ' : '') + '+' + e.dust + ' ' + t('dust')); if (e.mod) U.toast('hangar', t('newmod', { n: tx(SB.MOD[e.mod].name) }), tx(SB.MOD[e.mod].desc)); if (e.key) U.toast('key', t('gotkey')); if (e.map) U.toast('planets', t('tmap'), t('tmapt')); break;
      case 'key': U.toast('key', t('gotkey')); break;
      case 'nokey': U.hint('nokey'); break;
      case 'mimic': U.hint('mimic'); break;
      case 'buried': U.hint('buried'); break;
      case 'glint': U.hint('glint'); break;
      case 'meteor': U.hint('meteor'); break;
      case 'fever': U.hint('fever'); break;
      case 'quake': U.hint('quake'); break;
      case 'outpost': U.toast('coin', t('outgot', { n: SB.num(e.n) })); break;
      case 'hauled': U.toast('hauler', t('hauled'), '+' + SB.num(e.total)); break;
      case 'fossil': U.toast('bone', e.done ? t('fossild', { n: tx(SB.FOSSILS[e.p]) }) : t('fossil', { n: e.n }), e.done ? '+6 ' + t('dust') : tx(SB.FOSSILS[e.p])); break;
      case 'crew': { const q = SB.CREW.find(k => k.id === e.id); clear(); U.dialog({ title: e.id === 'sable' ? tx(q.name) : t('rescued'), text: e.id === 'sable' ? t('sablet') : tx(q.name), html: `<p class="note">${tx(q.desc)}</p>`, art: c => { c.scale(330, 330); SB.Art.fox(c, false, false); } }); App.save(); break; }
      case 'shrine': clear(); U.dialog({ title: t('shrine'), text: t('shrinet'), nook: true, choices: e.list.map(id => { const q = SB.BLESS.find(k => k.id === id); return { icon: q.icon, name: tx(q.name), sub: tx(q.desc), then: () => g.bless(id) }; }) }); break;
      case 'trader': clear(); trader(); break;
      case 'log': U.dialog({ title: t('logf'), text: tx(SB.LOGS[e.i]), ok: t('close') }); break;
      case 'beacon': U.toast('planets', t('beaconlit'), t('beaconh')); App.save(); break;
      case 'wreck': U.toast('cargo', t('wreckgot')); App.save(); break;
      case 'boss': U.hint('h_boss'); break;
      case 'die': A.boom(0.8); A.play('lose'); App.save(); clear(); setTimeout(deadDialog, 1100); break;
      case 'win': A.boom(0.9); A.play('win'); clear(); App.save(); setTimeout(() => {
        const b = SB.PLANETS[e.p];
        U.dialog({ title: t('win', { n: tx(b.boss.name) }), text: e.p === 3 ? t('win_f') : t('win_t', { p: tx(b.name) }), html: `<div class="loot"><span class="cost">${U.ic('coin')}+${SB.num(e.pay)}</span><span class="cost st">${U.ic('dust')}+5</span></div>`, ok: t('again'), art: c => { c.scale(44, 44); SB.Art.boss(c, { hit: 0, hp: 1, max: 1, x: 0, y: 0 }, e.p, b.boss.color, 1, 0, 5); }, then: () => { g.home('win'); U.show('planets'); } });
      }, 1600); break;
    }
  }
  function trader() {
    U.dialog({ title: t('trader'), ok: t('close'), choices: [['fuel', 'fuel'], ['hull', 'hull'], ['key', 'key']].map(([k, i]) => ({ icon: i, name: t('tr_' + k), sub: SB.num(g.tradeCost(k)), off: s.money < g.tradeCost(k) || (k === 'fuel' && g.pod.fuel > g.st.tank * 0.97) || (k === 'hull' && g.pod.hull > g.st.hull * 0.97), then: () => { g.trade(k); trader(); } })) });
  }
  function deadDialog() {
    const d = g.dead; if (!d) return;
    const text = t('dead_at', { n: d.depth, p: tx(g.map.def.name) }) + '. ' + (d.kept ? t('dead_kept', { n: d.n }) : d.n ? t('dead_lost', { n: d.n }) : t('dead_none'));
    U.dialog({ title: t(d.why === 'fuel' ? 'dead_fuel' : 'dead'), text, html: d.ins ? `<p class="note">${t('dead_ins', { n: SB.num(d.ins) })}</p>` : '', ok: t('again'), art: c => { c.scale(190, 190); c.rotate(0.2); SB.Art.pod(c, { dir: 1, face: 'side', t: 1, flame: 0, sad: true }); }, then: () => { g.respawn(); view.setGame(g); App.save(); } });
  }
  const STEP = 1 / 60;
  let prev = 0, acc = 0, saveT = 0, warnT = 0, hudT = 0, skip = 0;
  const was = { x: 0, y: 0 };
  function paint(dt, live) {
    const p = g.pod, x = p.x, y = p.y, a = acc / STEP, smooth = live && !g.dead && Math.abs(x - was.x) < 0.6 && Math.abs(y - was.y) < 0.6;
    if (smooth) { p.x = was.x + (x - was.x) * a; p.y = was.y + (y - was.y) * a; }
    try { view.draw(Math.min(dt, 0.05), !App.started); } finally { p.x = x; p.y = y; }
  }
  function tick(dt, draw) {
    const live = App.playing() && !document.hidden;
    if (live) {
      read(); acc += dt;
      while (acc >= STEP) { acc -= STEP; was.x = g.pod.x; was.y = g.pod.y; g.step(STEP, inp); if (g.dead) { acc = 0; break; } }
      const p = g.pod;
      saveT += dt; if (saveT > 4) { saveT = 0; App.save(); M.checkAch(s).forEach(a => U.toast('dust', t('ach'), tx(a.name))); }
      warnT -= dt;
      if (warnT <= 0 && !g.docked && p.y > 0) {
        if (p.heat > 0 && !g.boss) { U.hint('h_heat'); A.play('warn'); warnT = 2; }
        else if (!g.boss && p.fuel < Math.max(g.st.tank * 0.12, g.homeFuel())) { U.hint('h_fuel'); A.play('warn'); warnT = 5; }
        else if (p.y > 22 && g.sight() < 1.6) { U.hint('h_dark', true); warnT = 4; }
        else if (p.hull < g.st.hull * 0.3) { U.hint('h_hull'); A.play('warn'); warnT = 6; }
      }
    }
    if (App.started && !document.hidden) SB.Tut.tick(g);
    if (g.events.length) { const list = g.events.splice(0); for (const e of list) handle(e); }
    A.loops(live && g.pod.dig, live && g.pod.flame > 0.5);
    if (App.started) A.tick(g.map.p, Math.max(0, g.pod.y) / g.map.depth, !!g.boss);
    if (draw === false) return;
    skip = U.open ? (skip + 1) % 6 : 0;
    if (!skip) paint(dt, live);
    hudT -= dt;
    if (App.started && hudT <= 0) { hudT = 0.05; U.tick(); }
  }
  App.tick = tick;
  function frame(now) { requestAnimationFrame(frame); const dt = Math.min(0.1, (now - prev) / 1000 || 0); prev = now; view.pace(dt); try { tick(dt); } catch (e) { if (!App.crash) { App.crash = true; log('error', e.stack); console.error(e); } } }
  addEventListener('resize', () => view.resize());
  addEventListener('pagehide', () => App.save());
  document.addEventListener('visibilitychange', () => { if (document.hidden) { App.save(); clear(); A.loops(false, false); } });
  App.begin = function () {
    if (App.started) return;
    A.unlock(); App.started = true; document.body.classList.add('live'); $('#title').classList.add('off'); U.hud();
    if (g.dead) deadDialog();
    cv.focus();
  };
  App.options(); U.hud();
  $('#title .sub').textContent = t('title'); $('#start').textContent = fresh || !s.st.dug ? t('play') : t('resume'); $('#nova').textContent = t('powered');
  $('#start').onclick = App.begin;
  $('#start').focus({ preventScroll: true });
  const lc = $('#mascot').getContext('2d'); lc.translate(160, 160); lc.scale(250, 250); SB.Art.pod(lc, { dir: 1, face: 'down', t: 1.33, flame: 0 });
  document.body.classList.add('ready');
  log('info', 'start ' + SB.VERSION);
  requestAnimationFrame(frame);
})();
