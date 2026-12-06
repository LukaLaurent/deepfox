var SB = globalThis.SB || (globalThis.SB = {});

(function () {
  const M = SB.Meta, t = SB.t, tx = SB.tx, n = (v, d) => SB.num(v, d);
  const $ = q => document.querySelector(q);
  const P = {
    fuel: '<path d="M12 3c4 5 6 7.500 6 11a6 6 0 0 1-12 0c0-3.500 2-6 6-11z"/>', hull: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/>', cargo: '<path d="M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8"/>', drill: '<path d="M6 4h12l-1.500 5h-9zM8 9l4 12 4-12M8.500 12h7"/>',
    engine: '<path d="M12 3c3 2 4 5 4 9H8c0-4 1-7 4-9zM8 10l-3 4v3l3-2M16 10l3 4v3l-3-2M10 18l2 3 2-3"/>', radiator: '<path d="M12 3v18M4 7.500l16 9M20 7.500l-16 9"/>', scanner: '<circle cx="12" cy="12" r="2"/><path d="M7.500 7.500a6.400 6.400 0 0 0 0 9M16.500 7.500a6.400 6.400 0 0 1 0 9M4.500 4.500a10.600 10.600 0 0 0 0 15M19.500 4.500a10.600 10.600 0 0 1 0 15"/>',
    blaster: '<circle cx="12" cy="12" r="6"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>', bomb: '<circle cx="11" cy="14" r="6.500"/><path d="M15 9l2.500-2.500M17.500 6.500c1-2 2.500-2 3.500-1"/>', recall: '<path d="M12 20V9M7 13l5-5 5 5M5 4h14"/>',
    coin: '<circle cx="12" cy="12" r="8.500"/><path d="M12 8l3.500 4L12 16l-3.500-4z"/>', dust: '<path d="M12 2.500l2.300 7.200 7.200 2.300-7.200 2.300L12 21.500l-2.300-7.200L2.500 12l7.200-2.300z"/>', gem: '<path d="M6 4h12l3 5-9 11L3 9zM3 9h18M9 9l3 11 3-11"/>', workshop: '<path d="M14.500 6.500a4 4 0 0 1 5-3l-2.500 2.500 1 2 2 1 2.500-2.500a4 4 0 0 1-5.500 4.500L9 19a2.100 2.100 0 0 1-3-3l8-8z" transform="translate(-1.500 .5)"/>',
    contracts: '<path d="M6 3h12v18H6zM9 8h6M9 12h6M9 16h3"/>', planets: '<circle cx="12" cy="12" r="5.500"/><path d="M6.500 13.500C3 15.500 2 17 2.500 18c1 1.500 7 0 12-3s8-6.500 7-8c-.6-1-2.500-.8-6 .5"/>', collection: '<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14"/>',
    settings: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', check: '<path d="M5 13l4 4L19 7"/>', depth: '<path d="M12 4v14M7 13l5 5 5-5"/>'
  };
  Object.assign(P, { jet: '<path d="M8 4h3v9H8zM13 4h3v9h-3zM8 16l1.500 4 1.500-4M13 16l1.500 4 1.500-4"/>', key: '<circle cx="8" cy="14" r="4"/><path d="M11 11l8-8M16 6l3 3"/>', hangar: '<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 8V4M9.500 13v1M14.500 13v1M2.500 12v3M21.500 12v3"/>', guide: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.4-1 .9-1 1.700M12 17v.2"/>', bone: '<path d="M7 9a2.500 2.500 0 1 1 2-3.500L18.500 15a2.500 2.500 0 1 1-3 3.500L6 9"/>', hauler: '<path d="M4 13h16v6H4zM12 13V4M8 8l4-4 4 4"/>', magpie: '<path d="M3 9c4 0 6 1 9 4 3-3 5-4 9-4-1 5-4 9-9 9s-8-4-9-9z"/>', mole: '<path d="M5 11a7 7 0 0 1 14 0v2H5zM8 13l4 8 4-8"/>', sentry: '<rect x="4" y="8" width="10" height="7" rx="2"/><path d="M14 11h7M9 15v5M6 20h6"/>' });
  P.perks = P.dust;
  const ic = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${P[k] || ''}</svg>`;
  const U = SB.UI = { open: false, tab: 'workshop', start: -1, ic };
  let G, last = {}, queue = [], bossShown = false;
  U.bind = g => { G = g; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const price = v => `<span class="cost">${ic('coin')}${n(v)}</span>`, dust = v => `<span class="cost st">${ic('dust')}${n(v)}</span>`;

  U.hud = function () {
    $('#hud').innerHTML = `
      <div class="hl"><div class="bar fuel" role="img" aria-label="${t('fuel')}">${ic('fuel')}<div class="tr"><i></i><b></b></div></div><div class="bar hull" role="img" aria-label="${t('hull')}">${ic('hull')}<div class="tr"><i></i><b></b></div></div><div class="bar cargo" role="img" aria-label="${t('cargo')}">${ic('cargo')}<div class="tr"><i></i><b></b></div></div></div>
      <div class="hc"><div class="depth"></div><div class="pname"></div></div>
      <div class="hr"><div class="pill mon">${ic('coin')}<b></b></div><div class="pill dst">${ic('dust')}<b></b></div>${G.s.open > 1 || G.s.keys ? `<div class="pill kys">${ic('key')}<b></b></div>` : ''}<button class="ib" data-a="menu" aria-label="${t('menu')}">${ic('menu')}</button></div>
      <div class="bossbar"><span></span><div class="tr"><i></i></div></div>
      <div id="hint" role="status"></div>
      <div class="gauge"><div class="gl"></div><div class="gm"></div></div>
      <div class="ctx"><button class="btn pri" data-a="ctx"></button></div>
      <div class="items">${SB.ITEMS.map(i => `<button class="item" data-a="item" data-k="${i.id}" aria-label="${tx(i.name)}" title="${tx(i.name)}">${ic(i.icon)}<b></b><kbd>${i.key}</kbd></button>`).join('')}${SB.BOTS.filter(b => b.active && G.s.bots[b.id]).map(b => `<button class="item bot" data-a="bot" data-k="${b.id}" aria-label="${tx(b.name)}" title="${tx(b.name)}">${ic(b.icon)}<b></b><kbd>${b.key}</kbd></button>`).join('')}</div>`;
    last = {}; U.nbots = JSON.stringify(G.s.bots) + G.s.open;
  };
  const set = (k, v, fn) => { if (last[k] !== v) { last[k] = v; fn(v); } };
  U.tick = function () {
    const s = G.s, p = G.pod, st = G.st;
    const bar = (k, v, m, lowAt) => { const f = Math.max(0, Math.min(1, v / m)); set(k, Math.round(f * 200) + '/' + Math.ceil(v) + '/' + m, () => { const e = $('.bar.' + k); e.querySelector('i').style.width = f * 100 + '%'; e.querySelector('b').textContent = k === 'cargo' ? v + ' / ' + m : n(Math.ceil(v)); e.classList.toggle('low', k === 'cargo' ? f >= 1 : k === 'fuel' ? !G.docked && !G.boss && v < Math.max(m * 0.12, G.homeFuel()) : f < lowAt); }); };
    bar('fuel', p.fuel, st.tank, 0.3); bar('hull', p.hull, st.hull, 0.35); bar('cargo', G.load, st.cargo);
    for (const b of SB.BOTS) if (b.active && s.bots[b.id]) { const e = $(`.bot[data-k=${b.id}]`), cd = Math.ceil(G.botT[b.id] || 0); if (e) set('bt' + b.id, cd + (G.docked ? 'd' : ''), () => { e.querySelector('b').textContent = cd || ''; e.classList.toggle('none', cd > 0 || G.docked); }); }
    if ($('.kys')) set('kys', s.keys, v => { $('.kys b').textContent = n(v); });
    if (U.nbots !== JSON.stringify(s.bots) + s.open) U.hud();
    set('depth', Math.max(0, Math.floor(p.y + 0.5)), v => { $('.depth').textContent = n(v) + ' m'; });
    const bl = s.bless && SB.BLESS.find(q => q.id === s.bless), fv = G.fever > 0 ? Math.ceil(G.fever) : 0;
    set('pn', [G.map.def.id, SB.lang, s.bless, fv].join(), () => { $('.pname').textContent = fv ? t('fever') + ' ' + fv : tx(G.map.def.name) + (bl ? ' · ' + tx(bl.name) : ''); });
    set('mon', s.money, v => { $('.mon b').textContent = n(v); }); set('dst', s.dust, v => { $('.dst b').textContent = n(v); });
    for (const i of SB.ITEMS) set('it' + i.id, s.items[i.id] + (G.docked ? 'd' : ''), () => { const e = $(`.item[data-k=${i.id}]`); e.querySelector('b').textContent = s.items[i.id]; e.classList.toggle('none', !s.items[i.id] || G.docked); });
    const cx = G.docked ? 'base' : G.beacon >= 0 && !G.boss ? 'tobase' : '';
    set('ctx', cx + SB.lang, () => { const e = $('.ctx'); e.classList.toggle('on', !!cx); if (cx) e.firstElementChild.innerHTML = t(cx) + '<kbd>E</kbd>'; });
    const ready = s.contracts.filter(c => c.have >= c.need).length;
    set('rdy', ready, v => { if (v > (U.lastReady || 0)) U.toast('contracts', t('cdone')); U.lastReady = v; });
    const N = G.map.def.endless ? Math.max(150, Math.ceil((p.y + 60) / 150) * 150) : G.map.depth;
    set('gp', Math.round(Math.max(0, p.y) / N * 400), v => { $('.gm').style.top = v / 4 + '%'; });
    set('gl', N + '|' + G.rec.lit.join() + '|' + (G.rec.wreck ? G.rec.wreck.y : ''), () => { $('.gl').innerHTML = G.map.beacons.filter(b => b.y < N).map((b, i) => `<i class="${G.rec.lit.includes(i) ? 'lit' : ''}" style="top:${b.y / N * 100}%"></i>`).join('') + (G.rec.wreck ? `<i class="wr" style="top:${G.rec.wreck.y / N * 100}%"></i>` : ''); });
    const b = G.boss;
    if (!!b !== bossShown) { bossShown = !!b; $('.bossbar').classList.toggle('on', bossShown); }
    if (b) set('bn', G.map.p + SB.lang, () => { $('.bossbar span').textContent = tx(G.map.def.boss.name); });
    if (b) set('bh', Math.round(b.hp / b.max * 300), v => { $('.bossbar i').style.width = v / 3 + '%'; });
  };
  let hintT;
  U.hint = function (k, once) {
    const s = G.s;
    if (once && SB.Tut.active(s)) return;
    if (once) { if (s.hints[k]) return; s.hints[k] = 1; }
    const e = $('#hint'); e.textContent = t(k); e.classList.add('on'); clearTimeout(hintT); hintT = setTimeout(() => e.classList.remove('on'), once ? 5500 : 2200);
  };
  U.toast = function (icon, title, sub, img) {
    const e = document.createElement('div'); e.className = 'toast';
    e.innerHTML = (img ? `<img src="${img}" alt="">` : ic(icon)) + `<div><b>${esc(title)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div>`;
    const box = $('#toasts'); box.append(e); while (box.children.length > 3) box.firstChild.remove();
    setTimeout(() => { e.classList.add('out'); setTimeout(() => e.remove(), 300); }, 3800);
  };
  U.receipt = function (r) {
    const e = $('#receipt');
    e.innerHTML = `<h3>${t('sold')}</h3><div class="rl">${r.lines.sort((a, b) => b.v - a.v).slice(0, 6).map(l => `<span><img src="${SB.Art.oreIcon(l.ore)}" alt="">${l.n}</span>`).join('')}</div><div class="rt">${ic('coin')}<b>0</b></div>`;
    e.classList.add('on');
    const b = e.querySelector('b'), t0 = performance.now();
    (function up(now) { const k = Math.min(1, Math.max(0, (now - t0) / 900)); b.textContent = '+' + n(Math.round(r.total * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(up); })(t0);
    clearTimeout(U.rt); U.rt = setTimeout(() => e.classList.remove('on'), 3400);
  };

  U.dialog = function (o) {
    queue.push(o); if (!U.dlg) nextDlg();
  };
  let before = null;
  function nextDlg() {
    const o = U.dlg = queue.shift(), w = $('#dlg');
    if (!o) { w.classList.remove('on'); if (before && before.isConnected) before.focus(); before = null; return; }
    if (!before) before = document.activeElement;
    w.innerHTML = `<div class="card" role="dialog" aria-modal="true" aria-label="${esc(o.title)}">${o.art ? `<canvas width="240" height="240"></canvas>` : ''}<h2>${esc(o.title)}</h2>${o.text ? `<p>${esc(o.text)}</p>` : ''}${o.html || ''}${o.choices ? `<div class="chs">${o.choices.map((q, i) => `<button class="ch" data-c="${i}" ${q.off ? 'disabled' : ''}><span class="ico st">${ic(q.icon)}</span><span class="tx"><b>${esc(q.name)}</b>${q.sub ? `<small>${q.sub}</small>` : ''}</span></button>`).join('')}</div>` : ''}<div class="row" ${o.nook ? 'hidden' : ''}>${o.cancel ? `<button class="btn" data-d="0">${t('cancel')}</button>` : ''}<button class="btn ${o.danger ? 'dan' : 'pri'}" data-d="1">${esc(o.ok || t('ok'))}</button></div></div>`;
    w.classList.add('on');
    if (o.art) { const c = w.querySelector('canvas').getContext('2d'); c.translate(120, 120); o.art(c); }
    w.querySelector(o.choices ? '[data-c]:not(:disabled)' : '[data-d="1"]')?.focus({ preventScroll: true });
    w.onclick = e => { const q = e.target.closest('[data-c]'); if (q && !q.disabled) { const h = o.choices[+q.dataset.c]; U.dlg = null; SB.Audio.play('buy'); h.then(); nextDlg(); return; } const b = e.target.closest('[data-d]'); if (b) U.answer(b.dataset.d === '1'); };
  }
  U.answer = function (yes) {
    const o = U.dlg; if (!o) return;
    const val = yes && o.read ? o.read() : true;
    U.dlg = null; SB.Audio.play('tap');
    if (yes && o.then) o.then(val);
    nextDlg();
  };

  U.lines = l => `<ul class="lines">${l.map(([i, x]) => `<li>${ic(i)}<span>${esc(x)}</span></li>`).join('')}</ul>`;
  U.show = function (tab) {
    U.open = true; U.tab = tab || (G.docked ? 'workshop' : 'contracts');
    const lit = G.rec.lit; const safe = lit.filter(i => SB.grade(G.map.p, G.map.beacons[i].y + 8, 0) < G.st.cool + 1.5);
    U.start = safe.length ? Math.max(...safe) : -1;
    $('#panel').classList.add('on'); U.render();
    $('#panel .pf .pri').focus({ preventScroll: true });
  };
  U.hide = function () { U.open = false; $('#panel').classList.remove('on'); if (document.activeElement) document.activeElement.blur(); };
  const TABS = () => G.docked ? ['workshop', 'hangar', 'contracts', 'planets', 'perks', 'collection', 'guide', 'settings'] : ['contracts', 'collection', 'guide', 'settings'];
  U.render = function () {
    const s = G.s, tabs = TABS();
    if (!tabs.includes(U.tab)) U.tab = tabs[0];
    const body = $('#panel .pb'), keep = body && U.lastTab === U.tab ? body.scrollTop : 0; U.lastTab = U.tab;
    const focus = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.f : null;
    const dot = k => k === 'contracts' ? s.contracts.some(c => c.have >= c.need) : k === 'perks' ? SB.PERKS.some(p => (s.perks[p.id] || 0) < p.max && M.perkCost(s, p) <= s.dust) : k === 'workshop' ? SB.UPS.some(u => s.up[u.id] < M.cap(s) && M.upPrice(s, s.up[u.id]) <= s.money) : false;
    const starts = G.docked && G.rec.lit.length ? `<div class="starts"><span>${t('startfrom')}</span><div class="chips">${[-1, ...G.rec.lit.slice().sort((a, b) => a - b)].map(i => `<button class="chip ${U.start === i ? 'on' : ''}" data-a="start" data-k="${i}" data-f="st${i}" aria-pressed="${U.start === i}">${i < 0 ? t('surface') : n(G.map.beacons[i].y) + ' m'}</button>`).join('')}</div></div>` : '<div class="starts"></div>';
    $('#panel').innerHTML = `<div class="sheet"><header class="ph"><h1>${t(U.tab)}</h1><div class="pill">${ic('coin')}<b>${n(s.money)}</b></div><div class="pill">${ic('dust')}<b>${n(s.dust)}</b></div></header>
      <nav class="tabs" role="tablist">${tabs.map(k => `<button role="tab" aria-selected="${k === U.tab}" class="tab ${k === U.tab ? 'on' : ''}" data-a="tab" data-k="${k}" data-f="tab${k}" aria-label="${t(k)}">${ic(k)}<span>${t(k)}</span>${dot(k) ? '<em></em>' : ''}</button>`).join('')}</nav>
      <div class="pb" tabindex="-1">${PAGES[U.tab](s)}</div><footer class="pf">${starts}<button class="btn pri big" data-a="dig" data-f="dig">${G.docked ? t('dig') : t('resume')}</button></footer></div>`;
    $('#panel .pb').scrollTop = keep;
    if (focus) { const e = $(`#panel [data-f="${focus}"]`); if (e) e.focus({ preventScroll: true }); }
  };

  const PAGES = {
    workshop(s) {
      const cap = M.cap(s);
      return `${SB.Tut.id(s) === 'buy' ? `<p class="note tutn"><b>${t('t_buy')}.</b> ${t('t_buy_k')}</p>` : ''}<div class="grid">${SB.UPS.map(u => {
        const l = s.up[u.id], c = M.upPrice(s, l), max = l >= cap;
        return `<div class="card up"><div class="ico">${ic(u.icon)}</div><div class="tx"><h3>${tx(u.name)}</h3><p>${tx(u.desc)}</p></div><div class="pips">${Array.from({ length: 4 }, (q, i) => `<i class="${l - Math.min(12, Math.floor(Math.min(l, 15) / 4) * 4) > i ? 'on' : ''}"></i>`).join('')}<small>${t('level', { n: l })}</small></div><div class="vals"><span>${M.statText(u.id, l)}</span>${max ? '' : `<b>${M.statText(u.id, l + 1)}</b>`}</div><button class="btn ${max || s.money < c ? '' : 'acc'}" data-a="up" data-k="${u.id}" data-f="up${u.id}" ${max || s.money < c ? 'disabled' : ''}>${max ? t('maxed') : price(c)}</button></div>`;
      }).join('')}</div>${cap < SB.MAXL && SB.UPS.every(u => s.up[u.id] >= cap) ? `<p class="note">${t('next')}</p>` : ''}<h2>${t('supplies')}</h2><div class="grid">${SB.ITEMS.map(i => {
        const c = M.itemCost(s, i), full = s.items[i.id] >= M.itemMax;
        return `<div class="card sup"><div class="ico">${ic(i.icon)}</div><div class="tx"><h3>${tx(i.name)} <small>${s.items[i.id]} / ${M.itemMax}</small></h3><p>${tx(i.desc)}</p></div><button class="btn" data-a="buy" data-k="${i.id}" data-f="buy${i.id}" ${full || s.money < c ? 'disabled' : ''}>${full ? t('full') : price(c)}</button></div>`;
      }).join('')}</div>`;
    },
    guide(s) { return SB.Tut.page(s); },
    hangar(s) {
      const open = s.open > 1, sl = M.slots(s);
      const bots = open ? `<h2>${t('robots')}</h2><div class="grid">${SB.BOTS.map(b => { const l = s.bots[b.id] || 0, c = M.botCost(s, b), max = l >= SB.BOTMAX, ok = M.botOpen(s, b); return `<div class="card sup ${ok ? '' : 'lock'}"><div class="ico">${ic(ok ? b.icon : 'lock')}</div><div class="tx"><h3>${tx(b.name)} <small>${l} / ${SB.BOTMAX}</small></h3><p>${ok ? tx(b.desc) : t('onplanet', { p: tx(SB.PLANETS[b.planet].name) })}</p>${ok ? `<small>${tx(b.stat(Math.max(1, l)))}</small>` : ''}</div>${ok ? `<button class="btn ${max || s.money < c ? '' : 'acc'}" data-a="robot" data-k="${b.id}" data-f="rb${b.id}" ${max || s.money < c ? 'disabled' : ''}>${max ? ic('check') : price(c)}</button>` : ''}</div>`; }).join('')}</div><h2>${t('modules')} <small>${t('slots', { a: s.eq.length, b: sl })}</small></h2>${s.mods.length ? `<div class="grid">${SB.MODS.filter(m => s.mods.includes(m.id)).map(m => { const on = s.eq.includes(m.id); return `<div class="card sup ${on ? 'done' : ''}"><div class="ico st">${ic(m.icon)}</div><div class="tx"><h3>${tx(m.name)}</h3><p>${tx(m.desc)}</p></div><button class="btn" data-a="equip" data-k="${m.id}" data-f="eq${m.id}" ${!on && s.eq.length >= sl ? 'disabled' : ''}>${t(on ? 'remove' : 'equip')}</button></div>`; }).join('')}</div>` : `<p class="note">${t('nomods')}</p>`}` : `<p class="note">${t('later')}</p>`;
      return bots + `<h2>${t('paint')}</h2><div class="tiles">${SB.PAINTS.map(p => { const own = s.paints.includes(p.id), on = s.paint === p.id; return `<button class="cell pt ${on ? 'on' : ''}" data-a="paint" data-k="${p.id}" data-f="pt${p.id}" aria-pressed="${on}" ${!own && s.dust < SB.PAINTCOST ? 'disabled' : ''}><img src="${SB.Art.podIcon(p.id)}" alt=""><b>${tx(p.name)}</b>${own ? `<small>${t(on ? 'inuse' : 'use')}</small>` : dust(SB.PAINTCOST)}</button>`; }).join('')}</div>`;
    },
    contracts(s) {
      return `${s.market ? `<p class="note mk"><img src="${SB.Art.oreIcon(s.market.ore)}" alt="">${t('market', { o: tx(SB.ORES[s.market.ore].name).toLowerCase() })}</p>` : ''}<div class="list">${s.contracts.map((c, i) => {
        const done = c.have >= c.need, img = c.type === 'ore' ? `<img src="${SB.Art.oreIcon(c.ore)}" alt="">` : ic({ kill: 'blaster', dig: 'drill', chest: 'cargo' }[c.type]);
        return `<div class="card con ${done ? 'done' : ''}"><div class="ico">${img}</div><div class="tx"><h3>${t('c_' + c.type, { n: c.need, o: c.ore >= 0 ? tx(SB.ORES[c.ore].name).toLowerCase() : '' })}</h3><div class="prog"><i style="width:${c.have / c.need * 100}%"></i></div><small>${n(c.have)} / ${n(c.need)}</small></div><div class="rew">${price(c.pay)}${dust(c.dust)}</div>${G.docked ? (done ? `<button class="btn acc" data-a="claim" data-k="${i}" data-f="cl${i}">${t('claim')}</button>` : `<button class="btn" data-a="swap" data-k="${i}" data-f="cl${i}" ${s.money < M.swapCost(c) ? 'disabled' : ''}>${t('swap')} ${price(M.swapCost(c))}</button>`) : ''}</div>`;
      }).join('')}</div>`;
    },
    planets(s) {
      return `<div class="grid pl">${SB.PLANETS.map((p, i) => {
        const open = i < s.open && (i < 4 || s.won), w = s.worlds[i], here = i === s.planet;
        return `<div class="card planet ${open ? '' : 'lock'}"><div class="orb" style="--a:${p.sky[2]};--b:${p.soil[1]};--c:${p.soil[3]}">${open ? '' : ic('lock')}</div><div class="tx"><h3>${tx(p.name)}</h3><p>${open ? tx(p.tag) : t('locked')}</p>${open ? `<small>${t('best', { n: n(Math.floor(w.best)) })}${p.boss ? '<br>' + (w.dead ? t('awake') : t('asleep', { n: tx(p.boss.name) })) : ''}${s.outposts[i] ? '<br>' + t('outrate', { n: n(Math.round(M.outRate(s, i))) }) : ''}</small>` : ''}</div>${open ? `<div class="row">${here ? `<span class="tag">${t('here')}</span>` : `<button class="btn acc" data-a="go" data-k="${i}" data-f="go${i}">${t('travel')}</button>`}${i < 4 && w.dead ? `<button class="btn" data-a="outp" data-k="${i}" data-f="op${i}" ${(s.outposts[i] || 0) >= 5 || s.money < M.outCost(s, i) ? 'disabled' : ''}>${t('outpost')} ${s.outposts[i] || 0} / 5 ${(s.outposts[i] || 0) >= 5 ? '' : price(M.outCost(s, i))}</button>` : ''}${here && i < 4 && w.dug ? `<button class="btn" data-a="resurvey" data-f="rs">${t('resurvey')}</button>` : ''}</div>` : ''}</div>`;
      }).join('')}<div class="card planet voy"><div class="orb star">${ic('dust')}</div><div class="tx"><h3>${t('voyage')}${s.voyage ? ` <small>${t('voyagen', { n: s.voyage + 1 })}</small>` : ''}</h3><p>${s.won ? t('voyaget', { n: M.voyageGain(s) }) : t('voyagel')}</p></div>${s.won ? `<div class="row"><button class="btn" data-a="voyage" data-f="voy">${t('voyage')}</button></div>` : ''}</div></div>`;
    },
    perks(s) {
      return `<p class="note">${t('perkt')}</p><div class="grid">${SB.PERKS.map(p => {
        const l = s.perks[p.id] || 0, c = M.perkCost(s, p), max = l >= p.max;
        return `<div class="card sup"><div class="ico st">${ic(p.icon)}</div><div class="tx"><h3>${tx(p.name)} <small>${l} / ${p.max}</small></h3><p>${tx(p.desc)}</p></div><button class="btn ${max || s.dust < c ? '' : 'acc'}" data-a="perk" data-k="${p.id}" data-f="pk${p.id}" ${max || s.dust < c ? 'disabled' : ''}>${max ? ic('check') : dust(c)}</button></div>`;
      }).join('')}</div>`;
    },
    collection(s) {
      const h = (k, a, b) => `<h2>${t(k)} <small>${a} / ${b}</small></h2>`;
      return `<h2>${t('stats')}</h2><div class="tiles">${['time', 'dug', 'ore', 'kills', 'chain', 'deaths', 'earned'].map(k => `<div class="cell stc"><b>${k === 'time' ? Math.floor(s.st.time / 3600) + ' h ' + Math.floor(s.st.time / 60 % 60) + ' min' : n(s.st[k])}</b><small>${t('s_' + k)}</small></div>`).join('')}</div>` + h('ores', s.ores.length, 24) + `<div class="tiles">${SB.ORES.map(o => s.ores.includes(o.i) ? `<div class="cell"><img src="${SB.Art.oreIcon(o.i)}" alt=""><b>${tx(o.name)}</b>${price(M.orePrice(s, o.i))}</div>` : `<div class="cell off"><img src="${SB.Art.oreIcon(o.i)}" alt=""><b>?</b></div>`).join('')}</div>` +
        h('relics', s.relics.length, 20) + `<div class="grid tight">${SB.RELICS.map(r => { const has = s.relics.includes(r.i); return `<div class="card rel ${has ? '' : 'off'}"><div class="ico st">${ic(has ? 'gem' : 'lock')}</div><div class="tx"><h3>${has ? tx(r.name) : '?'}</h3><p>${has ? U.fxText(r) : t('relich', { p: tx(SB.PLANETS[r.planet].name) })}</p></div></div>`; }).join('')}</div>` +
        h('crewt', s.crew.length, 7) + `<div class="grid tight">${SB.CREW.map(c => { const has = s.crew.includes(c.id); return `<div class="card rel ${has ? '' : 'off'}"><div class="ico">${ic(has ? 'check' : 'lock')}</div><div class="tx"><h3>${has ? tx(c.name) : '?'}</h3><p>${has ? tx(c.desc) : tx(SB.PLANETS[c.planet].name)}</p></div></div>`; }).join('')}</div>` +
        h('fossils', s.fossils.length, 12) + `<div class="grid tight">${SB.FOSSILS.slice(1).map((f, i) => { const k = M.fossilSet(s, i + 1); return `<div class="card rel ${k ? '' : 'off'}"><div class="ico st">${ic('bone')}</div><div class="tx"><h3>${k ? tx(f) : '?'}</h3><p>${tx(SB.PLANETS[i + 1].name)}</p><div class="prog"><i style="width:${k * 25}%"></i></div></div></div>`; }).join('')}</div>` +
        h('logs', s.logs.length, 16) + `<div class="list">${s.logs.length ? s.logs.slice().sort((a, b) => a - b).map(i => `<blockquote>${tx(SB.LOGS[i])}</blockquote>`).join('') : `<p class="note">${t('unknown')}</p>`}</div>` +
        h('achs', s.ach.length, SB.ACHS.length) + `<div class="grid tight">${SB.ACHS.map(a => { const has = s.ach.includes(a.id); return `<div class="card rel ${has ? '' : 'off'}"><div class="ico st">${ic(has ? 'check' : 'lock')}</div><div class="tx"><h3>${tx(a.name)}</h3><p>${tx(a.desc)}</p>${has ? '' : `<div class="prog"><i style="width:${Math.min(1, a.get(s) / a.n) * 100}%"></i></div>`}</div></div>`; }).join('')}</div>`;
    },
    settings(s) {
      const seg = (k, opts) => `<div class="seg">${opts.map(([v, l]) => `<button class="${s.opt[k] === v ? 'on' : ''}" aria-pressed="${s.opt[k] === v}" data-a="opt" data-k="${k}" data-v="${v}" data-f="${k}${v}">${l}</button>`).join('')}</div>`;
      const row = (l, c) => `<div class="set"><span>${l}</span>${c}</div>`, sl = k => `<input type="range" min="0" max="1" step="0.05" value="${s.opt[k]}" data-r="${k}" aria-label="${t(k)}">`;
      return `<div class="card sets">${row(t('language'), seg('lang', [['en', 'English'], ['fr', 'Français']]))}${row(t('theme'), seg('theme', [['light', t('light')], ['system', t('system')], ['dark', t('dark')]]))}${row(t('sfx'), sl('sfx'))}${row(t('music'), sl('music'))}${row(t('shake'), seg('shake', [[true, t('on')], [false, t('off')]]))}${row(t('help'), `<button class="btn" data-a="tutor" data-f="tutor">${t('t_again')}</button>`)}${row(t('save'), `<div class="row"><button class="btn" data-a="copy" data-f="copy">${t('copy')}</button><button class="btn" data-a="load" data-f="load">${t('load')}</button><button class="btn dan" data-a="reset" data-f="reset">${t('reset')}</button></div>`)}</div><h2>${t('controls')}</h2><p class="note">${t('keys')}</p><h2>${t('about')}</h2><div class="card about"><img src="assets/icon.svg" alt=""><div><h3>Deepfox</h3><p>${t('version', { n: SB.VERSION })}</p><p class="sig"><img src="assets/nova-icon.svg" alt="">NovaFox</p></div></div>`;
    }
  };
  U.fxText = r => tx(SB.FX[r.fx]).replace('{v}', Math.round(r.v * 100)).replace('{n}', r.v);

  U.click = function (b) {
    const s = G.s, k = b.dataset.k, a = b.dataset.a, A = SB.Audio;
    const buy = ok => { A.play(ok ? 'buy' : 'no'); G.refresh(); SB.App.save(); U.render(); };
    switch (a) {
      case 'menu': A.play('tap'); U.show(G.docked ? 'workshop' : 'contracts'); break;
      case 'ctx': U.context(); break;
      case 'item': SB.App.item(k); b.blur(); break;
      case 'bot': SB.App.bot(k); b.blur(); break;
      case 'tnext': A.play('tap'); SB.Tut.go(); break;
      case 'skip': A.play('tap'); SB.Tut.stop(G); SB.App.save(); break;
      case 'tutor': s.tut = 0; SB.Tut.step = -1; U.hide(); break;
      case 'robot': buy(M.buyBot(s, SB.BOTS.find(q => q.id === k))); break;
      case 'equip': buy(M.equip(s, k)); break;
      case 'paint': buy(M.buyPaint(s, k)); break;
      case 'outp': buy(M.buyOut(s, +k)); break;
      case 'tab': A.play('tap'); U.tab = k; U.render(); break;
      case 'start': A.play('tap'); U.start = +k; U.render(); break;
      case 'dig': U.hide(); A.play('tap'); if (G.docked && U.start >= 0) G.warpTo(U.start); break;
      case 'up': buy(M.buyUp(s, k)); break;
      case 'buy': buy(M.buyItem(s, SB.ITEMS.find(i => i.id === k))); break;
      case 'perk': buy(M.buyPerk(s, SB.PERKS.find(p => p.id === k))); break;
      case 'claim': buy(M.claim(s, +k)); break;
      case 'swap': buy(M.swap(s, +k)); break;
      case 'go': SB.App.travel(+k); break;
      case 'resurvey': U.dialog({ title: t('resurveyq'), text: t('resurveyt'), cancel: 1, danger: 1, ok: t('resurvey'), then: () => { M.resurvey(s, s.planet); SB.App.travel(s.planet, true); } }); break;
      case 'voyage': U.dialog({ title: t('voyage'), text: t('voyaget', { n: M.voyageGain(s) }), cancel: 1, ok: t('voyage'), then: () => { M.voyage(s); SB.App.travel(0, true); } }); break;
      case 'opt': { const v = b.dataset.v; s.opt[k] = v === 'true' ? true : v === 'false' ? false : v; SB.App.options(); A.play('tap'); U.hud(); SB.Tut.draw(G); U.render(); break; }
      case 'copy': SB.App.save(); navigator.clipboard.writeText(localStorage.getItem('deepfox.save')).then(() => U.toast('check', t('copied')), () => U.toast('close', t('nocopy'))); break;
      case 'load': U.dialog({ title: t('load'), html: `<textarea id="imp" aria-label="${t('paste')}" placeholder="${t('paste')}"></textarea>`, cancel: 1, ok: t('load'), read: () => $('#imp').value, then: v => SB.App.load(v) }); break;
      case 'reset': U.dialog({ title: t('resetq'), text: t('resett'), cancel: 1, danger: 1, ok: t('reset'), then: () => SB.App.reset() }); break;
    }
  };
  U.context = function () {
    if (G.docked) { SB.Audio.play('tap'); U.show('workshop'); }
    else if (G.beacon >= 0 && !G.boss) G.home('beacon');
  };
})();
