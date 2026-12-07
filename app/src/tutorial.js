var SB = globalThis.SB || (globalThis.SB = {});

(function () {
  Object.assign(SB.STR, {
    t_drive: ['Drive', 'Roule'], t_drive_k: ['Press left or right to drive off the pad.', 'Appuie à gauche ou à droite pour quitter la plateforme.'], t_drive_t: ['Drag your finger left or right to drive off the pad.', 'Glisse le doigt à gauche ou à droite pour quitter la plateforme.'],
    t_down: ['Drill down', 'Creuse vers le bas'], t_down_k: ['Off the pad, hold down.', 'Hors de la plateforme, maintiens bas.'], t_down_t: ['Off the pad, drag down and hold.', 'Hors de la plateforme, glisse vers le bas et maintiens.'],
    t_side: ['Drill sideways', 'Creuse sur le côté'], t_side_k: ['Hold left or right against the dirt. It works in flight too.', 'Maintiens gauche ou droite contre la terre. Ça marche aussi en vol.'], t_side_t: ['Drag toward the dirt and hold. It works in flight too.', 'Glisse vers la terre et maintiens. Ça marche aussi en vol.'],
    t_jet: ['Jetpack', 'Jetpack'], t_jet_k: ['Hold up to fly. It is slow until you upgrade it.', "Maintiens haut pour voler. C'est lent tant qu'il n'est pas amélioré."], t_jet_t: ['Drag up to fly. It is slow until you upgrade it.', "Glisse vers le haut pour voler. C'est lent tant qu'il n'est pas amélioré."],
    t_ore: ['Collect 3 ores', 'Ramasse 3 minerais'], t_ore_k: ['Drill through the coloured stones.', 'Fore les pierres colorées.'],
    t_home: ['Go home', 'Rentre'], t_home_k: ['Fly back up and land on the pad. Ore is sold and fuel refilled.', 'Remonte et pose-toi sur la plateforme. Le minerai est vendu, le plein est fait.'],
    t_base: ['Open the base', 'Ouvre la base'], t_base_k: ['Press E or the button below.', 'Appuie sur E ou sur le bouton en bas.'], t_base_t: ['Tap the button below.', 'Touche le bouton en bas.'],
    t_buy: ['Buy your first upgrade', 'Achète ta première amélioration'], t_buy_k: ['Any one you like. The drill is a good start.', 'Celle que tu veux. La foreuse est un bon début.'],
    t_skip: ['Skip', 'Passer'], t_next: ['Next', 'Suivant'], t_done: ['Start digging', 'Creuser'], t_again: ['Replay tutorial', 'Revoir le tutoriel'],
    t_bars: ['Your gauges', 'Tes jauges'], t_bars_k: ['Top left. Going home refills the first two.', 'En haut à gauche. Rentrer remplit les deux premières.'], u_fuel: ['Fuel. At zero, the pod is lost. The bar flashes when you must turn back.', 'Carburant. À zéro, la capsule est perdue. La barre clignote quand il faut rentrer.'], u_hull: ['Hull. Hits wear it down.', "Coque. Les coups l'abîment."], u_cargo: ['Cargo. When it is full, you cannot pick up more ore.', 'Soute. Pleine, elle ne prend plus de minerai.'],
    t_top: ['Your money', 'Ton argent'], t_top_k: ['Top right.', 'En haut à droite.'], u_coin: ['Money. Buys upgrades and supplies.', 'Argent. Achète améliorations et provisions.'], u_dust: ['Stardust. Rare. Buys permanent perks.', "Poussière d'étoile. Rare. Achète des talents permanents."], u_menu: ['Menu. Contracts, guide and settings.', 'Menu. Contrats, guide et réglages.'],
    t_deep: ['Depth', 'Profondeur'], t_deep_k: ['The bar on the right.', 'La barre de droite.'], u_dot: ['The dot is you. The marks are beacons that take you home.', 'Le point, c\'est toi. Les traits sont des balises qui te ramènent.'], u_dark: ['The deeper you go, the less you see. The scanner helps.', 'Plus tu descends, moins tu vois. Le scanner aide.'],
    t_items: ['Supplies', 'Provisions'], t_items_k: ['Press 1 to 4 to use one. Buy more at the base.', "Appuie sur 1 à 4 pour t'en servir. Rachètes-en à la base."], t_items_t: ['Tap one to use it. Buy more at the base.', "Touche-en une pour t'en servir. Rachètes-en à la base."],
    t_foes: ['Creatures', 'Créatures'], t_foes_k: ['They live in caves. The blaster shoots them on its own, once you buy it.', 'Elles vivent dans les grottes. Le blaster tire tout seul, une fois acheté.'],
    t_lost: ['If you lose the pod', 'Si tu perds la capsule'], t_lost_k: ['You keep your money and upgrades.', 'Tu gardes ton argent et tes améliorations.'], u_wreck: ['Your cargo stays in a wreck. Dig back to it to recover everything.', 'La cargaison reste dans une épave. Retourne la chercher.'], u_twice: ['Lose a second load first, and the old wreck is gone.', "Si tu perds une autre cargaison avant, l'ancienne disparaît."],
    guide: ['Guide', 'Guide'], g_move: ['Moving', 'Se déplacer'], g_ground: ['Underground', 'Sous terre'], g_foes: ['Creatures', 'Créatures'], g_life: ['Staying alive', 'Survivre'], g_more: ['More to discover on other planets', "D'autres choses à découvrir ailleurs"]
  });
  const keyArt = { l: 'M14 7l-5 5 5 5', r: 'M10 7l5 5-5 5', u: 'M7 14l5-5 5 5', d: 'M7 10l5 5 5-5' };
  const key = k => k.length > 1 ? `<kbd class="kc">${k.slice(1)}</kbd>` : `<span class="kc"><svg class="ic" viewBox="0 0 24 24"><path d="${keyArt[k]}"/></svg></span>`;
  const STEPS = [
    { id: 'drive', keys: ['l', 'r'], get: (g, b) => (g.tel.drive - b.drive) / 4 },
    { id: 'down', keys: ['d'], get: (g, b) => (g.tel.down - b.down) / 6 },
    { id: 'side', keys: ['l', 'r'], get: (g, b) => (g.tel.side - b.side) / 2 },
    { id: 'jet', keys: ['u'], get: (g, b) => (g.tel.jet - b.jet) / 1 },
    { id: 'ore', keys: [], get: (g, b) => Math.max(g.load, g.s.st.ore - b.ore) / 3 },
    { id: 'bars', tour: '.hl', rows: () => [['fuel', 'u_fuel'], ['hull', 'u_hull'], ['cargo', 'u_cargo']] },
    { id: 'top', tour: '.hr', rows: () => [['coin', 'u_coin'], ['dust', 'u_dust'], ['menu', 'u_menu']] },
    { id: 'deep', tour: '.gauge', rows: () => [['planets', 'u_dot'], ['scanner', 'u_dark']] },
    { id: 'home', keys: ['u'], get: g => g.docked ? 1 : 0 },
    { id: 'base', keys: ['kE'], get: () => SB.UI.open ? 1 : 0 },
    { id: 'buy', keys: [], get: (g, b) => sum(g.s) > b.sum ? 1 : 0 },
    { id: 'items', tour: '.items', rows: () => SB.ITEMS.map(i => [i.icon, i.desc, i.name]) },
    { id: 'foes', tour: '', rows: () => [['f:crawler', PAGES[3][1][0][3], PAGES[3][1][0][2]], ['f:bat', PAGES[3][1][1][3], PAGES[3][1][1][2]], ['f:spitter', PAGES[3][1][2][3], PAGES[3][1][2][2]]] },
    { id: 'lost', tour: '', rows: () => [['cargo', 'u_wreck'], ['close', 'u_twice']] }
  ];
  const sum = s => Object.values(s.up).reduce((a, b) => a + b, 0);
  const Tut = SB.Tut = { on: false, base: null, step: -1 };
  const touch = () => matchMedia('(pointer: coarse)').matches;
  const $ = q => document.querySelector(q);
  Tut.active = s => s.tut >= 0 && s.tut < STEPS.length;
  Tut.id = s => Tut.active(s) ? STEPS[s.tut].id : '';
  Tut.mark = function (g) { Tut.base = Object.assign({ ore: g.s.st.ore, sum: sum(g.s), tel: g.tel }, g.tel); Tut.step = g.s.tut; };
  Tut.text = id => SB.t(touch() && SB.STR['t_' + id + '_t'] ? 't_' + id + '_t' : 't_' + id + '_k');
  Tut.stop = function (g) { g.s.tut = 99; g.easy = false; Tut.paused = false; Tut.draw(g); };
  Tut.go = () => { Tut.next = true; };
  Tut.ring = function (st) {
    const r = $('#ring'), e = st && st.tour !== undefined && Tut.paused ? st.tour && $(st.tour) : null, on = !!(st && st.tour !== undefined && Tut.paused);
    r.classList.toggle('on', on);
    if (!on) return;
    const b = e ? e.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 }, p = e ? 7 : 0;
    Object.assign(r.style, { left: b.left - p + 'px', top: b.top - p + 'px', width: b.width + p * 2 + 'px', height: b.height + p * 2 + 'px', borderWidth: e ? '' : '0' });
  };
  Tut.draw = function (g) {
    const s = g.s, e = $('#tut'), st = STEPS[s.tut];
    document.body.dataset.tut = Tut.id(s);
    const tour = !!st && st.tour !== undefined;
    e.classList.toggle('on', !!st); e.classList.toggle('tour', tour);
    Tut.ring(st);
    if (!st) return;
    if (tour) {
      const tx = v => typeof v === 'string' ? SB.t(v) : SB.tx(v);
      e.innerHTML = `<div class="tt"><small>${s.tut + 1} / ${STEPS.length}</small><b>${SB.t('t_' + st.id)}</b><p>${Tut.text(st.id)}</p><ul class="lines">${st.rows().map(([i, d, n]) => `<li>${i[1] === ':' ? `<img src="${Tut.foeIcon(i.slice(2))}" alt="">` : SB.UI.ic(i)}<span>${n ? `<b class="ln">${tx(n)}</b>` : ''}${tx(d)}</span></li>`).join('')}</ul></div><button class="btn sk" data-a="skip">${SB.t('t_skip')}</button><button class="btn pri" data-a="tnext">${SB.t(s.tut === STEPS.length - 1 ? 't_done' : 't_next')}</button>`;
      return;
    }
    e.innerHTML = `<canvas width="112" height="112"></canvas><div class="tt"><small>${s.tut + 1} / ${STEPS.length}</small><b>${SB.t('t_' + st.id)}</b><p>${Tut.text(st.id)}</p><div class="prog"><i></i></div></div>${touch() ? '' : `<div class="ks">${st.keys.map(key).join('')}</div>`}<button class="btn sk" data-a="skip">${SB.t('t_skip')}</button>`;
    const c = e.querySelector('canvas').getContext('2d'); c.translate(56, 62); c.scale(190, 190); SB.Art.fox(c, false, false);
  };
  Tut.tick = function (g) {
    const s = g.s;
    g.easy = Tut.active(s) && s.tut < STEPS.findIndex(q => q.id === 'base');
    const cur = Tut.active(s) ? STEPS[s.tut] : null, hold = !!cur && cur.tour !== undefined && !SB.UI.open && !SB.UI.dlg && !g.dead;
    if (hold !== !!Tut.paused) { Tut.paused = hold; Tut.next = false; Tut.ring(cur); }
    if (!cur) return;
    if (Tut.step !== s.tut || !Tut.base || Tut.base.tel !== g.tel) { const redraw = Tut.step !== s.tut; Tut.mark(g); if (redraw) Tut.draw(g); }
    if (cur.tour !== undefined) Tut.ring(cur);
    const st = cur, v = cur.tour !== undefined ? (hold && Tut.next ? 1 : 0) : Math.max(0, Math.min(1, st.get(g, Tut.base) || 0)), bar = $('#tut .prog i');
    if (bar) bar.style.width = v * 100 + '%';
    if (v < 1) return;
    if (st.id === 'home') s.money = Math.max(s.money, SB.Meta.upPrice(s, 0) + 10);
    if (st.tour === undefined) SB.Audio.play('first');
    s.tut++; Tut.next = false;
    if (SB.UI.open) SB.UI.render();
    if (!Tut.active(s)) {
      Tut.stop(g); SB.App.save();
    }
  };

  const icon = {};
  Tut.tileIcon = function (v) {
    if (icon[v]) return icon[v];
    const cv = document.createElement('canvas'); cv.width = cv.height = 80;
    const c = cv.getContext('2d'), V = SB.App.view, S = SB.SPECIAL.has(v);
    c.scale(80, 80);
    if (!S) { c.beginPath(); c.roundRect(0, 0, 1, 1, 0.2); c.clip(); c.fillStyle = '#7a5f45'; c.fillRect(0, 0, 1, 1); V.feature(c, v, 3, 5, [122, 95, 69], 1); }
    else { c.beginPath(); c.roundRect(0, 0, 1, 1, 0.2); c.fillStyle = '#3d3040'; c.fill(); c.translate(0.1, 0.06); c.scale(0.8, 0.88); V.special(c, v, '#8ff0b0'); }
    return icon[v] = cv.toDataURL();
  };
  Tut.foeIcon = function (k) {
    if (icon[k]) return icon[k];
    const cv = document.createElement('canvas'); cv.width = cv.height = 80;
    const c = cv.getContext('2d'); c.translate(40, 40); c.scale(72, 72); SB.Art.foe(c, { type: k, hit: 0, dir: 1, seen: 1, x: 0, y: 0 }, '#79d07a', 0.3);
    return icon[k] = cv.toDataURL();
  };
  const T = SB.T;
  const PAGES = [
    ['g_move', [
      [0, 'i:drill', ['Drill', 'Forer'], ['Hold down on the ground, or sideways against a wall, even in flight. Hold up under a ceiling to drill upward, slower.', 'Maintiens bas au sol, ou un côté contre une paroi, même en vol. Maintiens haut sous un plafond pour forer vers le haut, plus lentement.']],
      [0, 'i:jet', ['Jetpack', 'Jetpack'], ['Hold up to fly. Slow at first, faster with upgrades.', "Maintiens haut pour voler. Lent au début, plus rapide une fois amélioré."]],
      [0, 'i:scanner', ['Darkness', 'Obscurité'], ['Your light shrinks as you go down. Upgrade the scanner to see again.', "Ta lumière rétrécit en descendant. Améliore le scanner pour y voir."]],
      [0, 'i:planets', ['Beacons', 'Balises'], ['Touch one to light it. It takes you home, and you can start from it.', "Touche-en une pour l'allumer. Elle te ramène, et tu peux en repartir."]]
    ]],
    ['g_life', [
      [0, 'i:fuel', ['Fuel', 'Carburant'], ['Drains underground. The bar flashes when you have just enough to get back.', 'Se vide sous terre. La barre clignote quand il en reste juste assez pour rentrer.']],
      [0, 'i:radiator', ['Climate shield', 'Bouclier thermique'], ['Too deep for your shield, the hull melts. The workshop shows the safe depth.', "Trop bas pour ton bouclier, la coque fond. L'atelier indique la profondeur sûre."]],
      [0, 'i:blaster', ['Blaster', 'Blaster'], ['Fires on its own once you own one.', 'Tire tout seul dès que tu en as un.']],
      [0, 'i:cargo', ['Wreck', 'Épave'], ['A lost pod leaves its cargo behind. Touch the wreck to take it all back. A second loss erases the first.', 'Une capsule perdue laisse sa cargaison. Touche l\'épave pour tout reprendre. Une seconde perte efface la première.']],
      [0, 'i:gem', ['Chain', 'Chaîne'], ['Three ores in a row, quickly, pay a bonus that keeps growing.', "Trois minerais d'affilée, vite, rapportent une prime qui grimpe."]]
    ]],
    ['g_ground', [
      [0, T.ROCK, ['Rock', 'Roche'], ['Only a bomb breaks it.', 'Seule une bombe la casse.']], [0, T.BOULDER, ['Boulder', 'Rocher'], ['Falls when you dig under it.', 'Tombe si tu creuses dessous.']], [0, T.GAS, ['Gas pocket', 'Poche de gaz'], ['Explodes when drilled. Look for faint bubbles.', 'Explose au forage. Repère les bulles pâles.']],
      [0, T.SHARD, ['Stardust', "Poussière d'étoile"], ['Pays for perks and paint.', 'Sert aux talents et à la peinture.']], [0, T.CHEST, ['Chest', 'Coffre'], ['Relics, money and supplies. Some are buried: follow the golden glimmer.', "Reliques, argent, provisions. Certains sont enfouis : suis la lueur dorée."]], [0, T.LOG, ['Log', 'Note'], ['A page left by Sable.', 'Une page laissée par Sable.']],
      [1, T.LAVA, ['Lava', 'Lave'], ['Burns the hull when drilled.', 'Brûle la coque au forage.']], [1, T.VAULT, ['Vault', 'Coffre-fort'], ['Needs a key. Always holds a module or a fortune.', "Il faut une clé. Contient un module ou une fortune."]], [1, 'i:planets', ['Treasure map', 'Carte au trésor'], ['Some chests hold one. The red marker leads to a golden chest.', 'Certains coffres en cachent une. Le repère rouge mène à un coffre doré.']], [1, 'i:dust', ['Meteor', 'Météorite'], ['Sometimes falls on the surface. Drive over it.', 'Tombe parfois à la surface. Roule dessus.']], [1, T.TRADER, ['Trader', 'Marchand'], ['Fuel, repairs and keys, for a price.', 'Carburant, réparations et clés, contre paiement.']], [1, T.CREW, ['Lost miner', 'Mineur perdu'], ['Rescue them and they help you for good.', "Sauve-le et il t'aide pour toujours."]], [1, T.FOSSIL, ['Fossil', 'Fossile'], ['Four pieces complete a skeleton.', 'Quatre pièces forment un squelette.']],
      [2, T.FROST, ['Frost vent', 'Évent de givre'], ['Slows the pod for a while.', 'Ralentit la capsule un moment.']], [2, T.SHRINE, ['Shrine', 'Autel'], ['Choose a gift that lasts until you go home.', "Choisis un don qui dure jusqu'au retour."]], [3, T.RIFT, ['Rift', 'Faille'], ['Throws you somewhere near.', 'Te projette non loin.']]
    ]],
    ['g_foes', [
      [0, 'f:crawler', ['Crawler', 'Rampant'], ['Walks the cave floor.', 'Arpente le sol des grottes.']], [0, 'f:bat', ['Bat', 'Chauve-souris'], ['Charges when it sees you.', "Fonce dès qu'elle te voit."]], [0, 'f:spitter', ['Spitter', 'Cracheur'], ['Stays put and shoots.', 'Immobile, mais il tire.']],
      [1, 'f:worm', ['Worm', 'Ver'], ['Lunges through solid ground.', 'Bondit à travers la terre.']], [1, 'f:mimic', ['Mimic', 'Mimique'], ['A hungry chest. Beat it for what it ate.', 'Un coffre affamé. Bats-le pour son butin.']], [2, 'f:wisp', ['Wisp', 'Feu follet'], ['Floats through walls.', 'Flotte à travers les murs.']], [3, 'f:shade', ['Shade', 'Ombre'], ['Vanishes, then strikes from close by.', 'Disparaît, puis frappe de tout près.']],
      [1, 'f:glint', ['Glint', 'Éclat'], ['Harmless and rich. Shoot it before it vanishes.', "Inoffensif et riche. Abats-le avant qu'il disparaisse."]], [1, 'i:key', ['Elite', 'Élite'], ['A golden ring marks a tough one. It may drop a key.', 'Un anneau doré signale un costaud. Il peut lâcher une clé.']]
    ]]
  ];
  Tut.page = function (s) {
    const tx = SB.tx, art = a => typeof a === 'number' ? `<img src="${Tut.tileIcon(a)}" alt="">` : a[0] === 'f' ? `<img src="${Tut.foeIcon(a.slice(2))}" alt="">` : SB.UI.ic(a.slice(2));
    return PAGES.map(([h, l]) => `<h2>${SB.t(h)}</h2><div class="grid tight">${l.filter(e => e[0] < s.open || s.voyage).map(e => `<div class="card rel"><div class="ico">${art(e[1])}</div><div class="tx"><h3>${tx(e[2])}</h3><p>${tx(e[3])}</p></div></div>`).join('')}</div>`).join('') + (s.open < 4 && !s.voyage ? `<p class="note more">${SB.t('g_more')}</p>` : '');
  };
})();
