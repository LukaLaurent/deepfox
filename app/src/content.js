var SB = globalThis.SB || (globalThis.SB = {});

Object.assign(SB.T, { BURIED: 13, VAULT: 14, FOSSIL: 15, SHRINE: 16, TRADER: 17, CREW: 18, MIMIC: 19 });
SB.SPECIAL = new Set([SB.T.CHEST, SB.T.LOG, SB.T.VAULT, SB.T.SHRINE, SB.T.TRADER, SB.T.CREW, SB.T.MIMIC]);

SB.MODS = [
  { id: 'feather', icon: 'jet', name: ['Feather rig', 'Harnais plume'], desc: ['+25% jetpack speed', '+25% de vitesse du jetpack'], fx: { jet: 0.25 } },
  { id: 'overdrive', icon: 'drill', name: ['Overdrive', 'Surrégime'], desc: ['+25% dig speed, +15% fuel use', '+25% de forage, +15% de consommation'], fx: { drill: 0.25, fuel: -0.15 } },
  { id: 'greed', icon: 'coin', name: ['Greedy scale', 'Balance avide'], desc: ['+20% ore value, -15% hull', '+20% de valeur, -15% de coque'], fx: { price: 0.2, hull: -0.15 } },
  { id: 'cannon', icon: 'blaster', name: ['Glass cannon', 'Canon de verre'], desc: ['+45% damage, -10% hull', '+45% de dégâts, -10% de coque'], fx: { dmg: 0.45, hull: -0.1 } },
  { id: 'twin', icon: 'blaster', name: ['Twin barrel', 'Double canon'], desc: ['Two shots at 65% damage', 'Deux tirs à 65% de dégâts'], fx: {} },
  { id: 'siphon', icon: 'fuel', name: ['Siphon', 'Siphon'], desc: ['Each kill gives 6% fuel', 'Chaque victoire rend 6% de carburant'], fx: {} },
  { id: 'leech', icon: 'hull', name: ['Leech plating', 'Blindage sangsue'], desc: ['Each kill repairs 4% hull', 'Chaque victoire répare 4% de coque'], fx: {} },
  { id: 'plow', icon: 'drill', name: ['Long bit', 'Longue mèche'], desc: ['20% chance to dig two tiles', '20% de chance de creuser deux blocs'], fx: {} },
  { id: 'lamp', icon: 'scanner', name: ['Sun lamp', 'Lampe solaire'], desc: ['Much wider light', 'Lumière bien plus large'], fx: { light: 2 } },
  { id: 'shell', icon: 'hull', name: ['Turtle shell', 'Carapace'], desc: ['-15% damage taken', '-15% de dégâts subis'], fx: { guard: 0.15 } },
  { id: 'pack', icon: 'cargo', name: ['Folding crate', 'Caisse pliante'], desc: ['+20% cargo', '+20% de soute'], fx: { pack: 0.2 } },
  { id: 'clover', icon: 'gem', name: ['Iron clover', 'Trèfle de fer'], desc: ['+8% double ore, longer chains', '+8% de minerai double, chaînes plus longues'], fx: { luck: 0.08 } }
];
SB.MOD = Object.fromEntries(SB.MODS.map(m => [m.id, m]));

SB.CREW = [
  { id: 'bramble', planet: 1, color: '#c98a4a', name: ['Bramble, engineer', 'Bramble, mécano'], desc: ['Upgrades cost 6% less', 'Améliorations 6% moins chères'], fx: { cost: 0.06 } },
  { id: 'juniper', planet: 1, color: '#8d7a6a', name: ['Juniper, cook', 'Juniper, cuistot'], desc: ['+8% fuel tank', '+8% de réservoir'], fx: { tank: 0.08 } },
  { id: 'flint', planet: 2, color: '#6f7f96', name: ['Flint, gunner', 'Flint, artilleur'], desc: ['+10% blaster damage', '+10% de dégâts'], fx: { dmg: 0.1 } },
  { id: 'willow', planet: 2, color: '#d8c7a0', name: ['Willow, scout', 'Willow, éclaireur'], desc: ['Wider light', 'Lumière plus large'], fx: { light: 1 } },
  { id: 'ash', planet: 3, color: '#4f4a58', name: ['Ash, trader', 'Ash, négoce'], desc: ['+10% ore value', '+10% de valeur du minerai'], fx: { price: 0.1 } },
  { id: 'rowan', planet: 3, color: '#b5553c', name: ['Rowan, medic', 'Rowan, soins'], desc: ['+10% hull', '+10% de coque'], fx: { hull: 0.1 } },
  { id: 'sable', planet: 4, color: '#2f2a36', name: ['Sable', 'Sable'], desc: ['+10% double ore, +10% ore value', '+10% de minerai double, +10% de valeur'], fx: { luck: 0.1, price: 0.1 } }
];

SB.BLESS = [
  { id: 'midas', icon: 'gem', name: ['Rich hands', 'Mains riches'], desc: ['+30% double ore', '+30% de minerai double'], fx: { luck: 0.3 } },
  { id: 'wings', icon: 'jet', name: ['Wings', 'Ailes'], desc: ['+50% jetpack speed', '+50% de vitesse du jetpack'], fx: { jet: 0.5 } },
  { id: 'lantern', icon: 'scanner', name: ['Lantern', 'Lanterne'], desc: ['Far wider light', 'Lumière immense'], fx: { light: 3.5 } },
  { id: 'fury', icon: 'blaster', name: ['Fury', 'Fureur'], desc: ['+60% blaster damage', '+60% de dégâts'], fx: { dmg: 0.6 } },
  { id: 'teeth', icon: 'drill', name: ['Stone teeth', 'Dents de pierre'], desc: ['+40% dig speed', '+40% de forage'], fx: { drill: 0.4 } },
  { id: 'ward', icon: 'hull', name: ['Ward', 'Protection'], desc: ['-35% damage taken', '-35% de dégâts subis'], fx: { guard: 0.35 } }
];

SB.BOTS = [
  { id: 'hauler', icon: 'hauler', key: '5', planet: 1, g: 5, active: true, name: ['Hauler', 'Porteur'], desc: ['Flies your cargo home and sells it', 'Rapporte et vend ta cargaison'], stat: l => [`${76 + 4 * l}%, ${150 - 20 * l} s`, `${76 + 4 * l}%, ${150 - 20 * l} s`] },
  { id: 'magpie', icon: 'magpie', planet: 1, g: 6, name: ['Magpie', 'Pie'], desc: ['Plucks ore around you', 'Arrache le minerai autour de toi'], stat: l => [`Every ${SB.num(8 - l, 0)} s`, `Toutes les ${SB.num(8 - l, 0)} s`] },
  { id: 'mole', icon: 'mole', key: '6', planet: 2, g: 9, active: true, name: ['Mole', 'Taupe'], desc: ['Digs a tunnel ahead and sends you the ore', "Creuse un tunnel et t'envoie le minerai"], stat: l => [`${8 + 3 * l} tiles`, `${8 + 3 * l} blocs`] },
  { id: 'sentry', icon: 'sentry', planet: 2, g: 10, name: ['Sentry', 'Sentinelle'], desc: ['A second gun beside you', 'Un second canon à tes côtés'], stat: l => [`${30 + 10 * l}% damage`, `${30 + 10 * l}% de dégâts`] }
];
SB.BOTMAX = 5;

SB.PAINTS = [
  { id: 'sand', name: ['Sand', 'Sable clair'], c: ['#fff4e2', '#f4c987', '#cf8c4c', '#e0693f'] },
  { id: 'mint', name: ['Mint', 'Menthe'], c: ['#f0fff6', '#8fe0bb', '#3f9f82', '#2b6f78'] },
  { id: 'berry', name: ['Berry', 'Baie'], c: ['#fff0f6', '#f08fb0', '#b04a78', '#6a2a5c'] },
  { id: 'sky', name: ['Sky', 'Ciel'], c: ['#f2f9ff', '#8fc4f0', '#4578b8', '#f0b640'] },
  { id: 'coal', name: ['Coal', 'Charbon'], c: ['#8d93a2', '#4d5262', '#2b2e3a', '#ff7a45'] },
  { id: 'lilac', name: ['Lilac', 'Lilas'], c: ['#f8f2ff', '#c4a0f0', '#7a55b8', '#ffd94a'] },
  { id: 'gold', name: ['Gold', 'Or'], c: ['#fffbe0', '#ffd94a', '#c08a1c', '#8a3a2a'] },
  { id: 'void', name: ['Void', 'Vide'], c: ['#5a4a8a', '#2c2058', '#140c2e', '#7de8e0'] }
];
SB.PAINTCOST = 4;

SB.FOSSILS = [
  ['Moss serpent', 'Serpent-mousse'], ['Cinder ox', 'Boeuf de cendre'], ['Frost whale', 'Baleine de givre'], ['Night heron', 'Héron de nuit']
];

SB.INTRO = [
  [],
  [['Lava burns when you drill it', 'La lave brûle quand tu la fores'], ['Robots are for sale in the Hangar', 'Des robots sont en vente au Hangar'], ['Lost miners wait for help', "Des mineurs perdus attendent de l'aide"], ['Beware of chests that breathe', 'Méfie-toi des coffres qui respirent']],
  [['Frost vents slow the pod', 'Les évents de givre ralentissent la capsule'], ['Old shrines grant a gift for one trip', 'Des autels offrent un don pour un trajet'], ['The ground sometimes shakes', 'Le sol tremble parfois'], ['The Mole and the Sentry are for sale', 'La Taupe et la Sentinelle sont en vente']],
  [['Gravity is weak here', 'La gravité est faible ici'], ['Rifts throw you elsewhere', 'Les failles te projettent ailleurs'], ['Shades vanish and reappear', 'Les ombres disparaissent et reviennent']],
  [['No bottom and no second chance for lost cargo', 'Pas de fond, et la cargaison perdue ne revient pas'], ['Someone left a light on, very far down', "Quelqu'un a laissé une lampe allumée, très bas"]]
];

SB.ACHS.push(...[
  ['chain8', ['Chain reaction', 'Réaction en chaîne'], ['Chain 8 ores', 'Enchaîne 8 minerais'], s => s.st.chain, 8],
  ['buried5', ['Good nose', 'Bon flair'], ['Find 5 buried chests', 'Trouve 5 coffres enfouis'], s => s.st.buried, 5],
  ['vault3', ['Locksmith', 'Serrurier'], ['Open 3 vaults', 'Ouvre 3 coffres-forts'], s => s.st.vaults, 3],
  ['mimic3', ['Not a chest', 'Pas un coffre'], ['Defeat 3 mimics', 'Bats 3 mimiques'], s => s.st.mimics, 3],
  ['elite10', ['Big game', 'Gros gibier'], ['Defeat 10 elites', 'Bats 10 élites'], s => s.st.elites, 10],
  ['crew6', ['Search party', 'Équipe de secours'], ['Rescue 6 miners', 'Sauve 6 mineurs'], s => s.crew.filter(c => c !== 'sable').length, 6],
  ['sable', ['Found you', 'Te voilà'], ['Find Sable', 'Retrouve Sable'], s => s.crew.includes('sable') ? 1 : 0, 1],
  ['mods6', ['Tinkerer', 'Bricoleur'], ['Own 6 modules', 'Possède 6 modules'], s => s.mods.length, 6],
  ['mods12', ['Full toolbox', 'Boîte complète'], ['Own every module', 'Possède tous les modules'], s => s.mods.length, 12],
  ['fossil6', ['Bone picker', "Chercheur d'os"], ['Find 6 fossils', 'Trouve 6 fossiles'], s => s.fossils.length, 6],
  ['fossil12', ['Museum piece', 'Pièce de musée'], ['Complete every skeleton', 'Complète tous les squelettes'], s => s.fossils.length, 12],
  ['bots4', ['Robot friends', 'Amis robots'], ['Own every robot', 'Possède tous les robots'], s => SB.BOTS.filter(b => s.bots[b.id]).length, 4]
].map(a => ({ id: a[0], name: a[1], desc: a[2], get: a[3], n: a[4] })));

(function () {
  const at = SB.UPS.findIndex(u => u.id === 'tank');
  SB.UPS.splice(at, 0, { id: 'jet', icon: 'jet', name: ['Jetpack', 'Jetpack'], desc: ['Rises faster', 'Monte plus vite'] });
  SB.PLANETS.forEach((p, i) => {
    p.dark = [0.96, 0.95, 0.955, 0.98, 0.97][i];
    if (i > 0) p.mobs = p.mobs.concat('worm');
    if (i > 2) p.mobs = p.mobs.concat('shade');
  });
  SB.upCost = l => Math.round(SB.value(l) * (7 + 5 * l) * SB.COSTK / 5) * 5;
})();
