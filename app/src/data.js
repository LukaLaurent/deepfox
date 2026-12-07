var SB = globalThis.SB || (globalThis.SB = {});

SB.VERSION = '1.3.0';
SB.WIDTH = 44;
SB.MAXL = 16;
SB.T = { AIR: 0, DIRT: 1, ROCK: 2, BOULDER: 3, GAS: 4, LAVA: 5, FROST: 6, RIFT: 7, CHEST: 8, LOG: 9, BEACON: 10, BED: 11, SHARD: 12, ORE: 20 };

SB.PLANETS = [
  { id: 'mossara', name: ['Mossara', 'Mossara'], tag: ['Soft soil and sleeping roots', 'Terre tendre et racines endormies'], depth: 300, grav: 17, dark: 0.86,
    soil: ['#8a6a45', '#6f6a3c', '#3f6350', '#2a4a52'], sky: ['#0d2b3e', '#2f8f86', '#f3c98b'], hill: ['#1c5a56', '#123f45'], grass: '#79d07a', glow: '#8ff0b0',
    hazards: { rock: 0.03, boulder: 0.012, gas: 0.008, lava: 0, frost: 0, rift: 0 }, mobs: ['crawler', 'bat', 'spitter'],
    boss: { name: ['Root Maw', 'Gueule-Racine'], color: '#6fcf73', atk: ['aim', 'charge', 'rain'] } },
  { id: 'cindara', name: ['Cindara', 'Cindara'], tag: ['Rivers of fire under the ash', 'Des fleuves de feu sous la cendre'], depth: 340, grav: 18, dark: 0.82,
    soil: ['#7d4a3c', '#6a3433', '#54272f', '#3b1c2b'], sky: ['#24101f', '#8a2f36', '#ffb057'], hill: ['#4c2029', '#30141f'], grass: '#e0825a', glow: '#ff8a4c',
    hazards: { rock: 0.035, boulder: 0.018, gas: 0.014, lava: 0.035, frost: 0, rift: 0 }, mobs: ['crawler', 'spitter', 'bat'],
    boss: { name: ['Ember Heart', 'Coeur de braise'], color: '#ff7a45', atk: ['ring', 'rain', 'aim', 'charge'] } },
  { id: 'glacine', name: ['Glacine', 'Glacine'], tag: ['Blue ice and frozen breath', 'Glace bleue et souffle gelé'], depth: 380, grav: 15, dark: 0.84,
    soil: ['#86aecb', '#5f8ab3', '#436796', '#2f4579'], sky: ['#101c45', '#4a7fc4', '#e6f4ff'], hill: ['#47699f', '#2c4478'], grass: '#f2fbff', glow: '#9fe4ff',
    hazards: { rock: 0.04, boulder: 0.022, gas: 0.008, lava: 0, frost: 0.03, rift: 0 }, mobs: ['bat', 'wisp', 'spitter'],
    boss: { name: ['Frost Weaver', 'Tisse-Givre'], color: '#8fd8ff', atk: ['ring', 'laser', 'summon', 'aim'] } },
  { id: 'umbra', name: ['Umbra', 'Umbra'], tag: ['Low gravity and torn space', 'Faible gravité et espace déchiré'], depth: 420, grav: 11, dark: 0.94,
    soil: ['#5c4a80', '#49386f', '#36295c', '#241c45'], sky: ['#08061a', '#35206b', '#b06be0'], hill: ['#2c1f55', '#1a1238'], grass: '#b98cff', glow: '#c99bff',
    hazards: { rock: 0.045, boulder: 0.02, gas: 0.015, lava: 0.012, frost: 0.012, rift: 0.008 }, mobs: ['wisp', 'spitter', 'bat'],
    boss: { name: ['The Quiet Eye', "L'Oeil muet"], color: '#c07bff', atk: ['laser', 'ring', 'charge', 'rain', 'summon'] } },
  { id: 'hollow', name: ['The Hollow', 'Le Gouffre'], tag: ['No bottom. A new map every fall', 'Sans fond. Une carte neuve à chaque chute'], depth: 1500, grav: 14, dark: 0.93, endless: true,
    soil: ['#7a3f5f', '#4a3f7a', '#2f5a78', '#235c58'], sky: ['#050510', '#3b1d4f', '#ff7a9c'], hill: ['#301a44', '#1c1030'], grass: '#ff9dbb', glow: '#ff9dbb',
    hazards: { rock: 0.05, boulder: 0.022, gas: 0.016, lava: 0.018, frost: 0.014, rift: 0.006 }, mobs: ['wisp', 'spitter', 'bat', 'crawler'] }
];

SB.ORES = [
  ['Copper', 'Cuivre', '#e08a52'], ['Mossite', 'Mossite', '#79c95f'], ['Silver', 'Argent', '#d5dde6'], ['Amber', 'Ambre', '#ffb638'], ['Gold', 'Or', '#ffd94a'], ['Emerald', 'Émeraude', '#35e08a'],
  ['Obsidian', 'Obsidienne', '#8a7a9c'], ['Sulphur', 'Soufre', '#f2ef4f'], ['Garnet', 'Grenat', '#d8405a'], ['Fire opal', 'Opale de feu', '#ff8f6b'], ['Ruby', 'Rubis', '#ff3f5f'], ['Sunstone', 'Pierre solaire', '#ffc24a'],
  ['Quartz', 'Quartz', '#f3f6ff'], ['Cobalt', 'Cobalt', '#4c7dff'], ['Aquamarine', 'Aigue-marine', '#55e6dc'], ['Sapphire', 'Saphir', '#3f8cff'], ['Moonstone', 'Pierre de lune', '#cfd4ff'], ['Diamond', 'Diamant', '#b8fbff'],
  ['Amethyst', 'Améthyste', '#b06bff'], ['Voidglass', 'Verre du vide', '#7a6bd8'], ['Pulsarite', 'Pulsarite', '#ff6bd5'], ['Iridium', 'Iridium', '#a8f0d0'], ['Dark pearl', 'Perle noire', '#9c8fc0'], ['Starheart', "Coeur d'étoile", '#fff0a0']
].map((o, i) => ({ i, name: [o[0], o[1]], color: o[2], price: Math.round(8 * Math.pow(1.55, Math.floor(i / 6) * 4 + (i % 6) * 0.75)) }));

SB.UPS = [
  { id: 'drill', icon: 'drill', name: ['Drill', 'Foreuse'], desc: ['Digs faster in hard ground', 'Creuse plus vite les sols durs'] },
  { id: 'tank', icon: 'fuel', name: ['Fuel tank', 'Réservoir'], desc: ['Stay down longer', 'Reste en bas plus longtemps'] },
  { id: 'cargo', icon: 'cargo', name: ['Cargo bay', 'Soute'], desc: ['Carry more ore', 'Transporte plus de minerai'] },
  { id: 'hull', icon: 'hull', name: ['Hull', 'Coque'], desc: ['Survive more hits', 'Encaisse plus de chocs'] },
  { id: 'engine', icon: 'engine', name: ['Engine', 'Moteur'], desc: ['Move sideways faster', 'Va plus vite sur les côtés'] },
  { id: 'radiator', icon: 'radiator', name: ['Climate shield', 'Bouclier thermique'], desc: ['Safe at greater depth', 'En sécurité plus bas'] },
  { id: 'scanner', icon: 'scanner', name: ['Scanner', 'Scanner'], desc: ['Pushes back the dark', "Fait reculer l'obscurité"] },
  { id: 'blaster', icon: 'blaster', name: ['Blaster', 'Blaster'], desc: ['Stronger automatic shots', 'Tirs automatiques plus forts'] }
];

SB.ITEMS = [
  { id: 'fuel', icon: 'fuel', key: '1', name: ['Fuel cell', 'Cellule de carburant'], desc: ['Restores 50% fuel', 'Rend 50% du carburant'], cost: 5 },
  { id: 'repair', icon: 'hull', key: '2', name: ['Repair kit', 'Kit de réparation'], desc: ['Restores 50% hull', 'Rend 50% de la coque'], cost: 6 },
  { id: 'bomb', icon: 'bomb', key: '3', name: ['Bomb', 'Bombe'], desc: ['Blasts rock and creatures', 'Souffle roche et créatures'], cost: 4 },
  { id: 'recall', icon: 'recall', key: '4', name: ['Recall', 'Rappel'], desc: ['Back to base with your cargo', 'Retour à la base avec la cargaison'], cost: 14 }
];

SB.PERKS = [
  { id: 'fuel', icon: 'fuel', name: ['Lean burn', 'Sobriété'], desc: ['-4% fuel use', '-4% de consommation'], v: 0.04, max: 5 },
  { id: 'price', icon: 'coin', name: ['Good haggler', 'Bon vendeur'], desc: ['+5% ore value', '+5% de valeur du minerai'], v: 0.05, max: 10 },
  { id: 'drill', icon: 'drill', name: ['Sharp teeth', 'Dents affûtées'], desc: ['+5% dig speed', '+5% de vitesse de forage'], v: 0.05, max: 8 },
  { id: 'hull', icon: 'hull', name: ['Thick fur', 'Fourrure épaisse'], desc: ['+6% hull', '+6% de coque'], v: 0.06, max: 8 },
  { id: 'luck', icon: 'gem', name: ['Lucky vein', 'Filon chanceux'], desc: ['+3% chance of double ore', '+3% de chance de minerai double'], v: 0.03, max: 8 },
  { id: 'dmg', icon: 'blaster', name: ['Keen eye', 'Oeil vif'], desc: ['+6% blaster damage', '+6% de dégâts du blaster'], v: 0.06, max: 8 },
  { id: 'regen', icon: 'radiator', name: ['Self repair', 'Auto-réparation'], desc: ['+0.15% hull per second', '+0,15% de coque par seconde'], v: 0.0015, max: 5 },
  { id: 'insure', icon: 'cargo', name: ['Insurance', 'Assurance'], desc: ['Paid 6% of lost cargo', 'Touche 6% de la cargaison perdue'], v: 0.06, max: 5 }
];

SB.RELICS = [
  ['Clay whistle', 'Sifflet en argile', 'speed', 0.05], ['Seed lantern', 'Lanterne-graine', 'light', 0.8], ['Root compass', 'Boussole-racine', 'fuel', 0.06], ['Beetle shell', 'Carapace de scarabée', 'hull', 0.08], ['Old coin', 'Vieille pièce', 'price', 0.06],
  ['Ash mask', 'Masque de cendre', 'hull', 0.08], ['Cinder tooth', 'Dent de braise', 'drill', 0.06], ['Bronze bell', 'Cloche de bronze', 'luck', 0.04], ['Lava drop', 'Goutte de lave', 'dmg', 0.1], ['Kiln idol', 'Idole du four', 'cargo', 4],
  ['Ice harp', 'Harpe de glace', 'fuel', 0.06], ['Frozen moth', 'Papillon gelé', 'light', 0.8], ['Snow crown', 'Couronne de neige', 'price', 0.08], ['Glass fang', 'Croc de verre', 'dmg', 0.1], ['Blue ember', 'Braise bleue', 'regen', 0.002],
  ['Silent clock', 'Horloge muette', 'speed', 0.06], ['Folded map', 'Carte pliée', 'cargo', 6], ['Void seed', 'Graine du vide', 'drill', 0.08], ['Twin mirror', 'Miroir jumeau', 'luck', 0.05], ["Sable's scarf", 'Écharpe de Sable', 'price', 0.1]
].map((r, i) => ({ i, planet: Math.floor(i / 5), name: [r[0], r[1]], fx: r[2], v: r[3] }));

SB.FX = {
  speed: ['+{v}% speed', '+{v}% de vitesse'], light: ['Wider light', 'Lumière plus large'], fuel: ['-{v}% fuel use', '-{v}% de consommation'], hull: ['+{v}% hull', '+{v}% de coque'],
  price: ['+{v}% ore value', '+{v}% de valeur'], drill: ['+{v}% dig speed', '+{v}% de forage'], luck: ['+{v}% double ore', '+{v}% de minerai double'], dmg: ['+{v}% damage', '+{v}% de dégâts'],
  cargo: ['+{n} cargo', '+{n} de soute'], regen: ['Slow hull repair', 'Répare la coque']
};

SB.LOGS = [
  ['Day 3. The moss hums when I stop drilling. I hum back. It seems polite.', 'Jour 3. La mousse fredonne quand je coupe la foreuse. Je lui réponds, par politesse.'],
  ['Day 9. Found a door with no house. Someone dug here long before foxes could fly.', "Jour 9. Une porte sans maison. Quelqu'un creusait ici bien avant que les renards volent."],
  ['Day 14. The roots all point the same way: down. I think they are listening.', "Jour 14. Les racines pointent toutes vers le bas. Je crois qu'elles écoutent."],
  ['Day 20. Something very large turned over in its sleep. I left a lamp on for it.', "Jour 20. Quelque chose d'énorme s'est retourné dans son sommeil. Je lui ai laissé une lampe."],
  ['Day 41. Cindara. My boots melted. My second boots also melted.', 'Jour 41. Cindara. Mes bottes ont fondu. Mes autres bottes aussi.'],
  ['Day 47. The fire moves like a pulse. I counted: one beat every nine minutes.', "Jour 47. Le feu bat comme un pouls. J'ai compté : un battement toutes les neuf minutes."],
  ['Day 52. Old kilns, thousands of them. They were not making pots. They were keeping something warm.', 'Jour 52. Des milliers de vieux fours. Pas pour des pots. Pour garder quelque chose au chaud.'],
  ['Day 58. Mossara beats too, only slower. I checked my notes twice.', "Jour 58. Mossara bat aussi, plus lentement. J'ai vérifié deux fois."],
  ['Day 80. Glacine is so quiet that I can hear my own fur.', "Jour 80. Glacine est si calme que j'entends ma propre fourrure."],
  ['Day 86. The weaver saw me and kept weaving. The pattern is a star chart. Four worlds, one thread.', "Jour 86. La tisseuse m'a vu et a continué. Son motif est une carte : quatre mondes, un seul fil."],
  ['Day 91. These are not planets. Planets do not dream.', 'Jour 91. Ce ne sont pas des planètes. Les planètes ne rêvent pas.'],
  ['Day 95. If you read this, pack a scarf. Mine is the red one, if you find it.', "Jour 95. Si tu lis ceci, prends une écharpe. La mienne est rouge, si tu la trouves."],
  ['Day 120. Umbra. Dropped a bolt. It fell sideways, then apologised.', "Jour 120. Umbra. J'ai lâché un boulon. Il est tombé de côté, puis s'est excusé."],
  ['Day 128. The eye does not guard anything. It is waiting for someone to blink first.', "Jour 128. L'oeil ne garde rien. Il attend que quelqu'un cligne le premier."],
  ['Day 133. Four hearts of one sleeping star. We are not miners. We are the alarm clock.', "Jour 133. Quatre coeurs d'une étoile endormie. On n'est pas des mineurs. On est le réveil."],
  ['Last entry. The bottom opened and it was warm. Going further. Come and find me. Sable.', "Dernière note. Le fond s'est ouvert et il faisait bon. Je continue. Viens me trouver. Sable."]
];

SB.ACHS = [
  ['dig100', ['First dirt', 'Première terre'], ['Dig 100 tiles', 'Creuse 100 blocs'], s => s.st.dug, 100],
  ['dig2k', ['Mole envy', 'Jalousie de taupe'], ['Dig 2,000 tiles', 'Creuse 2 000 blocs'], s => s.st.dug, 2000],
  ['dig10k', ['Planet eater', 'Mangeur de planètes'], ['Dig 10,000 tiles', 'Creuse 10 000 blocs'], s => s.st.dug, 10000],
  ['ore200', ['Pocketful', 'Plein les poches'], ['Collect 200 ores', 'Ramasse 200 minerais'], s => s.st.ore, 200],
  ['ore2k', ['Ore baron', 'Baron du minerai'], ['Collect 2,000 ores', 'Ramasse 2 000 minerais'], s => s.st.ore, 2000],
  ['kinds12', ['Sampler', 'Échantillons'], ['Find 12 kinds of ore', 'Trouve 12 minerais'], s => s.ores.length, 12],
  ['kinds24', ['Geologist', 'Géologue'], ['Find every ore', 'Trouve tous les minerais'], s => s.ores.length, 24],
  ['kill25', ['Pest control', 'Dératisation'], ['Defeat 25 creatures', 'Bats 25 créatures'], s => s.st.kills, 25],
  ['kill250', ['Cave warden', 'Gardien des grottes'], ['Defeat 250 creatures', 'Bats 250 créatures'], s => s.st.kills, 250],
  ['chest5', ['Nosy fox', 'Renard curieux'], ['Open 5 chests', 'Ouvre 5 coffres'], s => s.st.chests, 5],
  ['relic10', ['Collector', 'Collection'], ['Own 10 relics', 'Possède 10 reliques'], s => s.relics.length, 10],
  ['relic20', ['Curator', 'Conservation'], ['Own every relic', 'Possède toutes les reliques'], s => s.relics.length, 20],
  ['log8', ['Reader', 'Lecture'], ['Find 8 logs', 'Trouve 8 notes'], s => s.logs.length, 8],
  ['log16', ["Sable's friend", 'Sur les pas de Sable'], ['Find every log', 'Trouve toutes les notes'], s => s.logs.length, 16],
  ['con10', ['Reliable', 'Parole tenue'], ['Finish 10 contracts', 'Termine 10 contrats'], s => s.st.contracts, 10],
  ['con40', ['Company fox', 'Renard de confiance'], ['Finish 40 contracts', 'Termine 40 contrats'], s => s.st.contracts, 40],
  ['wreck', ['Second chance', 'Seconde chance'], ['Recover a wreck', 'Récupère une épave'], s => s.st.wrecks, 1],
  ['boss1', ['Giant waker', 'Réveil géant'], ['Defeat a boss', 'Bats un boss'], s => s.st.bosses, 1],
  ['boss4', ['Four hearts', 'Quatre coeurs'], ['Defeat four bosses', 'Bats quatre boss'], s => s.st.bosses, 4],
  ['hollow300', ['Still falling', 'La chute continue'], ['Reach 300 m in The Hollow', 'Atteins 300 m dans le Gouffre'], s => s.st.hollow, 300]
].map(a => ({ id: a[0], name: a[1], desc: a[2], get: a[3], n: a[4] }));

SB.value = g => 8 * Math.pow(1.55, g);
SB.grade = (p, y, v) => (p < 4 ? p * 4 + 4 * Math.max(0, y) / SB.PLANETS[p].depth : 16 + Math.max(0, y) / 120) + (v || 0) * 0.8;
SB.COSTK = 0.82;
SB.upCost = l => Math.round(SB.value(l) * (10 + 5 * l) * SB.COSTK / 5) * 5;
SB.hash = function (x, y, s) {
  let h = Math.imul(x + 0x9e37, 0x27d4eb2d) ^ Math.imul(y + 0x85eb, 0x165667b1) ^ Math.imul(s | 0, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
