/* ---------- v3.9: the southwest and northeast isles, and Maelstrom the Water Dragon ---------- */
const ISLES = {
  sw: { cx: 9, cy: 57, rx: 7, ry: 5, town: 'coralhaven', name: 'Coralhaven', isle: 'the Coral Reach' },
  ne: { cx: 84, cy: 6, rx: 9, ry: 4.6, town: 'stormhaven', name: 'Stormhaven', isle: 'the Storm Isles' },
};
function stampIsle(Wd, I, seed) {
  const T = Wd.tiles,
    set = new Set(),
    h = (x, y) => {
      let n = Math.imul(x + seed, 73856093) ^ Math.imul(y + seed * 3, 19349663);
      n = Math.imul(n ^ (n >>> 13), 1274126177);
      return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
    };
  const wet = t => t === T_DEEP || t === T_SHAL;
  for (let y = Math.floor(I.cy - I.ry - 3); y <= I.cy + I.ry + 3; y++)
    for (let x = Math.floor(I.cx - I.rx - 3); x <= I.cx + I.rx + 3; x++) {
      if (x < 1 || y < 1 || x >= WT - 1 || y >= HT - 1) continue;
      const k = y * WT + x;
      if (!wet(T[k])) continue;
      const d = ((x - I.cx) / I.rx) ** 2 + ((y - I.cy) / I.ry) ** 2 + (h(x, y) - 0.5) * 0.35;
      if (d < 1) {
        set.add(k);
        T[k] =
          d > 0.72
            ? T_SAND
            : d < 0.35
              ? h(x + 7, y) < 0.45
                ? T_FOREST
                : h(x, y + 5) < 0.3
                  ? T_HILLS
                  : T_GRASS
              : h(x + 3, y + 9) < 0.25
                ? T_FOREST
                : T_GRASS;
      } else if (d < 1.5 && T[k] === T_DEEP) T[k] = T_SHAL;
    }
  const tx = Math.round(I.cx),
    ty = Math.round(I.cy);
  for (let yy = -1; yy <= 1; yy++)
    for (let xx = -1; xx <= 1; xx++) {
      const k = (ty + yy) * WT + tx + xx;
      T[k] = T_GRASS;
      set.add(k);
    }
  T[ty * WT + tx] = T_TOWN;
  Wd.lands.push({
    id: I.town,
    name: I.name,
    spr: 'town',
    size: 24,
    x: (tx + 0.5) * TS,
    y: (ty + 0.7) * TS,
    msg: `${I.name}, on ${I.isle}.`,
  });
  return { set, cx: tx, cy: ty };
}
hook(
  'genWorld',
  'v3.9: the southwest and northeast isles and ma',
  gw1 =>
    function (seed, opt) {
      const Wd = gw1(seed, opt);
      try {
        Wd.isles2 = { sw: stampIsle(Wd, ISLES.sw, 311), ne: stampIsle(Wd, ISLES.ne, 733) };
        const T = Wd.tiles;
        let best = null;
        for (let y = 50; y < HT - 3; y++)
          for (let x = 80; x < WT - 3; x++) {
            let ok = true;
            for (let yy = -3; yy <= 3 && ok; yy++)
              for (let xx = -3; xx <= 3; xx++)
                if (T[(y + yy) * WT + x + xx] !== T_DEEP) {
                  ok = false;
                  break;
                }
            if (ok) {
              best = { x, y };
              if (x >= 86 && y >= 55) break;
            }
          }
        Wd.whirl = best;
      } catch (e) {
        console.warn(e);
      }
      return Wd;
    }
);
const newIsleAt = k => !!(WORLD.isles2 && (WORLD.isles2.sw.set.has(k) || WORLD.isles2.ne.set.has(k)));
function isleOf(px, py) {
  if (!WORLD.isles2) return null;
  const k = Math.floor(py / TS) * WT + Math.floor(px / TS);
  return WORLD.isles2.sw.set.has(k) ? 'sw' : WORLD.isles2.ne.set.has(k) ? 'ne' : null;
}
hook(
  'buildWorld',
  'v3.9: the southwest and northeast isles and ma',
  bw1 =>
    function () {
      bw1();
      if (!WORLD.isles2) return;
      const P = PAD / TS;
      for (const key of ['sw', 'ne']) {
        const I = WORLD.isles2[key],
          roof = key === 'sw' ? '#e8706a' : '#5a6a9a';
        for (const cv of [tex, tex2]) {
          const c = cv.getContext('2d'),
            X = (I.cx + P) * TS,
            Y = (I.cy + P) * TS,
            f = (col, x, y, w = 1, h = 1) => {
              c.fillStyle = col;
              c.fillRect(X + x, Y + y, w, h);
            };
          const house = (x, y) => {
            f('#3a2418', x - 1, y + 2, 9, 6);
            f('#f0e0b8', x, y + 3, 7, 5);
            f(roof, x - 1, y, 9, 3);
            f('#5a3a24', x + 3, y + 5, 1, 3);
            f('#7ab0e0', x + 1, y + 4, 1, 1);
          };
          f('#8a8a9a', -3, -2, 22, 2);
          f('#8a8a9a', -3, 14, 22, 2);
          f('#8a8a9a', -3, -2, 2, 18);
          f('#8a8a9a', 17, -2, 2, 18);
          house(0, 1);
          house(8, 6);
          house(9, -1);
          f('#c8b07a', 6, 14, 4, 2);
        }
      }
    }
);

// #region the far isles' monsters: very dangerous
/* the far isles' monsters: very dangerous */
Object.assign(MON, {
  basilisk: {
    name: 'Basilisk',
    hp: 16000,
    exp: 1900,
    gil: 1000,
    spd: 1,
    scale: 4,
    bg: 'plains',
    weak: ['ice'],
    steals: 1,
    steal: ['xpotion', 'remedy'],
    drop: [
      { id: 'remedy', ch: 0.3 },
      { id: 'xpotion', ch: 0.15 },
    ],
    atk: [
      { name: 'Crushing Jaws', lo: 700, hi: 820, w: 3, col: '#ffffff' },
      { name: 'Petrifying Gaze', lo: 0, hi: 0, w: 1, all: true, type: 'mag', col: '#c8b080', st: 'stone', ch: 0.3 },
      { name: 'Tail Lash', lo: 420, hi: 500, w: 1, all: true, col: '#a8d080' },
    ],
    pal: { g: '#6a8a5a', G: '#4a6a3a', b: '#c8d8a0', e: '#ffd34a', r: '#e83a3a', t: '#ffffff' },
    map: [
      '..........GG..',
      '...gggg..gGg..',
      '..gegggggggG..',
      'rgtgggbbbbggg.',
      '..gggbbbbbbggG',
      '...ggggggggg..',
      '...g.g...g.g..',
      '..gg.gg.gg.gg.',
    ],
  },
  krakenling: {
    name: 'Krakenling',
    hp: 14000,
    exp: 1700,
    gil: 900,
    spd: 1.2,
    scale: 4,
    bg: 'plains',
    weak: ['thunder'],
    absorb: 'water',
    steals: 1,
    steal: ['hiether'],
    drop: [{ id: 'hiether', ch: 0.25 }],
    atk: [
      { name: 'Ink Blast', lo: 380, hi: 460, w: 2, all: true, type: 'mag', col: '#3a2a5a', st: 'confuse', ch: 0.25 },
      { name: 'Crushing Coil', lo: 720, hi: 840, w: 3, col: '#b48cff' },
    ],
    pal: { p: '#8a4ab0', P: '#5a2a7a', e: '#ffe14a', s: '#e8b0f0' },
    map: [
      '...pppppp...',
      '..pppppppp..',
      '..ppeppepp..',
      '..pppppppp..',
      '...pPPPPp...',
      '..pspspsps..',
      '.pp.pp.pp.p.',
      'p..p..p..p.p',
      'p.p..p..p..p',
    ],
  },
  abysswalker: {
    name: 'Abyss Walker',
    hp: 22000,
    exp: 2800,
    gil: 1500,
    spd: 1,
    scale: 4,
    bg: 'plains',
    weak: ['holy'],
    steals: 1,
    steal: ['megalixir'],
    drop: [
      { id: 'megalixir', ch: 0.06 },
      { id: 'xpotion', ch: 0.3 },
    ],
    atk: [
      { name: 'Abyssal Blade', lo: 820, hi: 940, w: 3, col: '#5ab8d8' },
      { name: 'Drowning Dark', lo: 480, hi: 560, w: 2, all: true, type: 'mag', col: '#1a3a78' },
    ],
    pal: { a: '#1e2a44', A: '#0e1626', c: '#5ab8d8', e: '#86e0ff', s: '#c8ccd8' },
    map: [
      '....aaaa....',
      '...aAaaAa...',
      '...aeccea...',
      '...aaaaaa.s.',
      '.aaaccccaas.',
      'aA.acccca.s.',
      'aa.aAAAAa.s.',
      '...aaaaaa...',
      '...aa..aa...',
      '...aA..Aa...',
      '..aaa..aaa..',
    ],
  },
  wyvern: {
    name: 'Wyvern',
    hp: 18000,
    exp: 2200,
    gil: 1200,
    spd: 1.3,
    scale: 4,
    bg: 'storm',
    weak: ['ice'],
    steals: 1,
    steal: ['xpotion'],
    drop: [{ id: 'xpotion', ch: 0.25 }],
    atk: [
      { name: 'Venom Tail', lo: 640, hi: 760, w: 2, col: '#a8f05a', st: 'poison', ch: 0.6 },
      { name: 'Gale Dive', lo: 760, hi: 880, w: 2, col: '#ffffff' },
      { name: 'Storm Breath', lo: 460, hi: 540, w: 2, all: true, type: 'mag', col: '#ffe14a' },
    ],
    pal: { g: '#7a6a3a', G: '#4a3a1e', w: '#a88a5a', e: '#ff3a3a', y: '#ffd34a' },
    map: [
      'ww..........ww',
      'wGw...gg...wGw',
      '.wGw.gegg.wGw.',
      '..wGwggggwGw..',
      '...gggggggg...',
      '....gGGGGg....',
      '....gggggg..gg',
      '.....g..g..gg.',
      '....gg..gg....',
    ],
  },
  ironclad: {
    name: 'Ironclad',
    hp: 20000,
    exp: 2400,
    gil: 1400,
    spd: 0.9,
    scale: 4,
    big: true,
    bg: 'storm',
    weak: ['thunder', 'water'],
    steals: 1,
    steal: ['hiether', 'megalixir'],
    drop: [{ id: 'hiether', ch: 0.3 }],
    atk: [
      { name: 'Iron Ram', lo: 880, hi: 1000, w: 3, col: '#ffffff' },
      { name: 'Shrapnel', lo: 420, hi: 500, w: 2, all: true, col: '#c8ccd8' },
    ],
    pal: { i: '#7a7e8a', I: '#4a4e5a', r: '#a85a2a', e: '#ff5a3a', y: '#ffd34a' },
    map: [
      '...IIIIIIII...',
      '..IiiiiiiiiI..',
      '.IiiyiiiiyiiI.',
      'IiiiiiiiiiiiiI',
      'IirrrrrrrrrriI',
      'IiiiieiieiiiiI',
      '.IiiiiiiiiiiI.',
      '..IIIIIIIIII..',
      '.II.II..II.II.',
    ],
  },
  nightmare: {
    name: 'Nightmare',
    hp: 17000,
    exp: 2100,
    gil: 1100,
    spd: 1.4,
    scale: 4,
    bg: 'storm',
    weak: ['holy'],
    steals: 1,
    steal: ['remedy'],
    drop: [{ id: 'remedy', ch: 0.3 }],
    atk: [
      { name: 'Trample', lo: 700, hi: 820, w: 2, col: '#ffffff' },
      { name: 'Night Terror', lo: 300, hi: 380, w: 2, all: true, type: 'mag', col: '#b48cff', st: 'confuse', ch: 0.35 },
      { name: 'Cinderstorm Mane', lo: 500, hi: 580, w: 1, all: true, type: 'mag', col: '#ff5a3a' },
    ],
    pal: { k: '#1e1a2a', K: '#0e0a16', f: '#b48cff', e: '#ff3a3a' },
    map: [
      'ff..........',
      'fkkk........',
      '.kekk.......',
      '.kkkkkkkkk..',
      '..kkkkkkkkkf',
      '.kkkkkkkkkkf',
      '..kK.kk.Kk..',
      '..k..k...k..',
      '.kk.kk..kk..',
    ],
  },
});
for (const k of ['basilisk', 'krakenling', 'abysswalker', 'wyvern', 'ironclad', 'nightmare']) {
  const q = MON[k];
  q.h = q.map.length;
  q.w = Math.max(...q.map.map(r => r.length));
}
const ENC_SW = [
    ['basilisk'],
    ['krakenling', 'krakenling'],
    ['abysswalker'],
    ['basilisk', 'krakenling'],
    ['abysswalker', 'krakenling'],
  ],
  ENC_NE = [['wyvern'], ['ironclad'], ['nightmare', 'wyvern'], ['ironclad', 'nightmare'], ['wyvern', 'wyvern']];
hook(
  'encPool',
  'v3.9: the far isles’ monsters: very dangerous',
  ep1 =>
    function (t) {
      const base = ep1(t);
      const i = isleOf(S.world.x, S.world.y);
      if (!i || !base) return base;
      return i === 'sw' ? ENC_SW : ENC_NE;
    }
);

// #endregion
// #region gear of the far isles
/* gear of the far isles */
Object.assign(GEAR, {
  coralblade: { name: 'Coral Blade', slot: 'weapon', who: ['fighter'], atk: 96, str: 10, price: 52000 },
  coralkris: { name: 'Coral Kris', slot: 'weapon', who: ['thief'], atk: 70, spd: 5, price: 44000 },
  tidestaff: { name: 'Tide Staff', slot: 'weapon', who: ['white', 'summoner'], atk: 14, mag: 36, price: 46000 },
  coralmail: { name: 'Coral Mail', slot: 'body', who: ['fighter'], def: 58, mdef: 20, price: 46000 },
  nautilushelm: { name: 'Nautilus Helm', slot: 'head', who: ['fighter', 'thief'], def: 26, mdef: 14, price: 26000 },
  stormrod: { name: 'Storm Rod', slot: 'weapon', who: ['black'], atk: 8, mag: 42, price: 52000 },
  galewhip: { name: 'Gale Whip', slot: 'weapon', who: ['summoner'], atk: 34, mag: 20, price: 40000 },
  stormedge: { name: 'Storm Edge', slot: 'weapon', who: ['thief'], atk: 84, spd: 6, price: 56000 },
  thundershield: { name: 'Thunder Shield', slot: 'shield', who: ['fighter', 'thief'], def: 36, mdef: 20, price: 40000 },
  galecape: { name: 'Gale Cape', slot: 'acc', who: ALLC, spd: 8, mdef: 12, price: 36000 },
  stormcrown: { name: 'Storm Crown', slot: 'head', who: MAGES, def: 18, mdef: 26, mag: 8, price: 42000 },
  shadowfang: { name: 'Shadowfang', slot: 'weapon', who: ['thief'], atk: 96, spd: 8, price: 0 },
  nightveil: { name: 'Night Veil', slot: 'body', who: ['thief'], def: 44, mdef: 24, spd: 5, price: 0 },
  maelstromring: { name: 'Maelstrom Ring', slot: 'acc', who: ALLC, str: 12, mag: 12, mdef: 12, res: 'water', price: 0 },
});
Object.assign(SHOPS, {
  cweapon: {
    name: 'Coralhaven Arms',
    hello: 'Blades grown from living coral. Harder than steel, and twice as pretty.',
    stock: ['coralblade', 'coralkris', 'tidestaff', 'crystalsword', 'sasuke', 'seraphstaff', 'wizardrod'],
  },
  carmor: {
    name: 'Coralhaven Armory',
    hello: 'Shells, scales and stout mail for the reef.',
    stock: ['coralmail', 'nautilushelm', 'crystalshield', 'crystalmail', 'arcanerobe', 'shadowgarb', 'magusring'],
  },
  citem: {
    name: 'Coralhaven Stores',
    hello: 'Salt-cured supplies. You’ll want plenty out here.',
    stock: ['xpotion', 'hiether', 'megalixir', 'elixir', 'remedy', 'feather', 'tent'],
  },
  cmagic: {
    name: 'Reef Library',
    hello: 'Tomes recovered from sunken ships. Mostly dry.',
    stock: ['regen', 'shell', 'curaga', 'arise', 'flare', 'meteor', 'firaga', 'blizzaga', 'thundaga'],
  },
  sweapon: {
    name: 'Stormhaven Forge',
    hello: 'Lightning-tempered steel. Mind the sparks.',
    stock: ['stormedge', 'stormrod', 'galewhip', 'crystalsword', 'kotetsu', 'seraphstaff'],
  },
  sarmor: {
    name: 'Stormhaven Outfitter',
    hello: 'Gear for people who walk into storms on purpose.',
    stock: ['thundershield', 'stormcrown', 'galecape', 'crystalhelm', 'crystalmail', 'arcanerobe', 'shadowgarb'],
  },
  sitem: {
    name: 'Stormhaven Stores',
    hello: 'Dry goods, mostly. We try.',
    stock: ['xpotion', 'hiether', 'megalixir', 'elixir', 'remedy', 'feather', 'tent'],
  },
  smagic: {
    name: 'Thunder Spire',
    hello: 'The magi of the north sell what they don’t need. Which is a lot.',
    stock: ['regen', 'shell', 'curaga', 'arise', 'flare', 'meteor', 'bahamut', 'odin', 'phoenix'],
  },
});

// #endregion
// #region the island towns
/* the island towns */
function makeIsleTown(id, o) {
  return {
    id,
    name: o.name,
    w: 30,
    h: 18,
    entry: { x: 15 * CT, y: 16 * CT + 8 },
    hello: o.hello,
    leave: 'Leave ' + o.name,
    build() {
      const g = gridFill(this.w, this.h, 'g'),
        set = (x, y, c) => {
          if (x >= 0 && y >= 0 && x < this.w && y < this.h) g[y][x] = c;
        };
      for (let x = 1; x < this.w - 1; x++) set(x, 8, 's');
      for (let y = 8; y < this.h; y++) {
        set(14, y, 's');
        set(15, y, 's');
      }
      this.buildings = [
        { x: 2, y: 2, w: 5, h: 5, door: 4, roof: o.roofs[0], sign: 'weapon' },
        { x: 8, y: 2, w: 5, h: 5, door: 10, roof: o.roofs[1], sign: 'armor' },
        { x: 17, y: 2, w: 5, h: 5, door: 19, roof: o.roofs[2], sign: 'item' },
        { x: 23, y: 2, w: 5, h: 5, door: 25, roof: o.roofs[3], sign: 'magic' },
        { x: 2, y: 10, w: 6, h: 5, door: 4, roof: '#c8902a', sign: 'inn' },
        { x: 8, y: 10, w: 5, h: 5, door: 10, roof: '#a82a2a', sign: 'guild' },
        { x: 18, y: 10, w: 4, h: 4, door: 19, roof: o.roofs[1] },
        { x: 23, y: 10, w: 5, h: 4, door: 25, roof: o.roofs[0] },
      ];
      for (const b of this.buildings) {
        for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) set(x, y, 'H');
        set(b.door, b.y + b.h - 1, 'd');
      }
      set(14, this.h - 1, 'E');
      set(15, this.h - 1, 'E');
      return g;
    },
    doors: {
      '4,6': { shop: o.shops[0] },
      '10,6': { shop: o.shops[1] },
      '19,6': { shop: o.shops[2] },
      '25,6': { shop: o.shops[3] },
      '4,14': { inn: true },
      '10,14': { guildboard: true },
      '19,13': { house: o.houses[0] },
      '25,13': { house: o.houses[1] },
    },
    npcs: o.npcs,
  };
}
MAPS.coralhaven = makeIsleTown('coralhaven', {
  name: 'Coralhaven',
  hello: 'Coralhaven. Pink coral walls, salt in the air, and everyone armed to the teeth.',
  roofs: ['#e8706a', '#f0a07a', '#5ab8a8', '#7a5ab0'],
  shops: ['cweapon', 'carmor', 'citem', 'cmagic'],
  houses: [
    ['A pearl diver’s house. Nets and shells hang everywhere.'],
    ['The door is locked. Someone inside is singing sea shanties.'],
  ],
  npcs: [
    {
      x: 16,
      y: 12,
      spr: 'man',
      wander: [13, 9, 17, 15],
      talk: () => [
        'Harbormaster: Nobody sails to the southeast. There’s a whirlpool out there big enough to swallow a castle.',
        'Harbormaster: Old sailors say a dragon sleeps at the bottom of it. Maelstrom, they call it.',
      ],
    },
    {
      x: 22,
      y: 8,
      spr: 'woman2',
      wander: [18, 8, 28, 9],
      talk: () => ['Diver: The basilisks out past the walls can turn you to stone with a look. Carry Stonebalm. Lots.'],
    },
    {
      x: 6,
      y: 8,
      spr: 'ranger',
      talk: () => [
        'Ranger: If you made it here alive, you’re tougher than most. The Abyss Walkers on this isle hunt in the dark water. Bring holy magic.',
      ],
    },
    {
      x: 12,
      y: 15,
      spr: 'guard',
      guard: true,
      talk: () => ['Guard: Stay inside the walls after dark. Unless you’re looking for trouble. Some people are.'],
    },
  ],
});
MAPS.stormhaven = makeIsleTown('stormhaven', {
  name: 'Stormhaven',
  hello: 'Stormhaven. Lightning rods on every roof, and thunder that never quite stops.',
  roofs: ['#5a6a9a', '#4a5a7a', '#6a8aa8', '#8a6ab0'],
  shops: ['sweapon', 'sarmor', 'sitem', 'smagic'],
  houses: [
    ['A storm-watcher’s house. Weathervanes spin on every windowsill.'],
    ['A sailmaker’s home. Canvas is stacked to the rafters.'],
  ],
  npcs: [
    {
      x: 16,
      y: 12,
      spr: 'elder',
      wander: [13, 9, 17, 15],
      talk: () => [
        'Storm-watcher: The tower on the lost isle? Its door is held shut by the sea itself.',
        'Storm-watcher: The tides answer to Maelstrom, the Water Dragon, in the great whirlpool of the southeast. Break it, and the seal breaks with it.',
      ],
    },
    {
      x: 22,
      y: 8,
      spr: 'adventurer',
      wander: [18, 8, 28, 9],
      talk: () => ['Adventurer: Ironclads out there shrug off swords. Thunder cracks their shells.'],
    },
    {
      x: 6,
      y: 8,
      spr: 'mage',
      talk: () => ['Mage: Wyverns spit venom. Keep Antidotes handy, or a Cleric who knows Heal.'],
    },
    { x: 12, y: 15, spr: 'guard', guard: true, talk: () => ['Guard: Welcome to Stormhaven. Mind the lightning rods.'] },
    {
      x: 21,
      y: 9,
      spr: 'mage',
      talk: () => [
        'Mage: There’s a chasm a short walk from town with no bottom anyone has found. Violet lights drift up out of it at night.',
        'Mage: Black wizards live down there, they say. A whole city of them. Only an airship could get down.',
      ],
    },
  ],
});
OUTDOOR.add('coralhaven');
OUTDOOR.add('stormhaven');
HOME_MAPS.add('coralhaven');
HOME_MAPS.add('stormhaven');
THIEF_TOWNS.push('coralhaven', 'stormhaven');
TOWNS.coralhaven = { name: 'Coralhaven', shops: [], castle: false, hello: '' };
TOWNS.stormhaven = { name: 'Stormhaven', shops: [], castle: false, hello: '' };
GUILD_MASTERS.coralhaven = {
  name: 'Madame Brine',
  spr: 'rogue2',
  talk() {
    const f = S.flags;
    if (thiefRank() < 4)
      return ['Madame Brine: Cute. Come back when the whole Guild knows your name, little Cutpurse.'];
    if (!f.brineGift) {
      f.brineGift = true;
      S.bag.shadowfang = (S.bag.shadowfang || 0) + 1;
      saveGame();
      return [
        'Madame Brine: A Ninja, all the way out here. I heard you were coming.',
        'Madame Brine: Take this. It was forged for someone who never needed to strike twice.',
        'Received the Shadowfang!',
      ];
    }
    return ['Madame Brine: Sell to Nim if you like. He sends his love. Or his invoices.'];
  },
};
GUILD_MASTERS.stormhaven = {
  name: 'The Gale',
  spr: 'rogue3',
  talk() {
    const f = S.flags;
    if (thiefRank() < 4) return ['The Gale: (A shape in the rafters says nothing. Only Ninja are answered here.)'];
    if (!f.galeGift) {
      f.galeGift = true;
      S.bag.nightveil = (S.bag.nightveil || 0) + 1;
      saveGame();
      return [
        'The Gale: You found the last guild. Good.',
        'The Gale: Wear this. Storms can’t see through it, and neither can guards.',
        'Received the Night Veil!',
      ];
    }
    return ['The Gale: Walk where no one sees.'];
  },
};
GUILD_HATCH.coralhaven = [27, 9];
GUILD_HATCH.stormhaven = [27, 9];
for (const t of ['coralhaven', 'stormhaven']) {
  MAPS['tg_' + t] = makeThiefGuild(t, [GUILD_HATCH[t][0], GUILD_HATCH[t][1] - 1]);
  MAPS['tg_' + t].name = `Thieves’ Guild of ${MAPS[t].name}`;
  MAPS[t].night = [guard(14, 12, [13, 9, 16, 16]), guard(20, 8, [1, 8, 28, 9]), hatchNpc(t)];
}
{
  layer('interact', 'coralhaven@4690', function (ia2, tx, ty) {
    if (IM && (IM.id === 'coralhaven' || IM.id === 'stormhaven') && !S.flags.solo && !npcAt(tx, ty)) {
      const D = (IM.doors || {})[tx + ',' + ty];
      if (D && D.guildboard) return openGuild(false);
    }
    return ia2(tx, ty);
  });
}

// #endregion
// #region boats may land on any beach of the far isles
/* boats may land on any beach of the far isles */
// #endregion
// #region Maelstrom, the Water Dragon, in the whirlpool of the southeast
/* Maelstrom, the Water Dragon, in the whirlpool of the southeast */
const TIDE = ['#ffffff', '#bfefff', '#86e0ff', '#5ab8d8', '#2a6ab8'];
hook(
  'makeEnemy',
  'v3.9: Maelstrom, the Water Dragon, in the whirlpool of…',
  me0 =>
    function (kind, n) {
      if (kind === 'tidewyrm')
        return {
          kind: 'wyrm',
          variant: 'tide',
          name: 'Maelstrom',
          label: 'Maelstrom',
          phase: 1,
          look: 6,
          hp: 70000,
          max: 70000,
          atb: rnd(0, 20),
          queued: false,
          dx: 0,
          flash: 0,
          jaw: 0,
          charging: false,
          lastInferno: 0,
          turns: 0,
          steals: 3,
          alpha: 1,
          dead: false,
          gone: false,
          mouth: { x: 150, y: 62 },
        };
      return me0(kind, n);
    }
);
hook(
  'elemMult',
  'v3.9: Maelstrom, the Water Dragon, in the whirlpool of…',
  em0 =>
    function (elem, d = S.dragon) {
      if (elem && d && d.kind === 'wyrm' && d.variant === 'tide') {
        if (elem === 'water') return -1;
        if (elem === 'thunder') return 2;
        if (elem === 'ice') return 1.5;
        if (elem === 'fire') return 0.5;
        return 1;
      }
      return em0(elem, d);
    }
);
async function tideAct(d) {
  if (d.charging) {
    d.charging = false;
    d.lastInferno = d.turns;
    return breathAtk('Tidal Wave', 950, 1050, true, TIDE, 'water');
  }
  if (d.turns - d.lastInferno >= 4) {
    d.charging = true;
    banner('');
    say('Maelstrom sinks beneath the waves. The whole sea begins to turn…');
    await sleep(700);
    return;
  }
  const r = Math.random();
  if (r < 0.24) return single('Riptide Fang', 800, 900, '#bfefff');
  if (r < 0.42)
    return statusAtk({
      name: 'Undertow',
      lo: 300,
      hi: 360,
      all: true,
      type: 'mag',
      col: '#5ab8d8',
      st: 'confuse',
      ch: 0.2,
    });
  if (r < 0.58)
    return statusAtk({
      name: 'Brine Spray',
      lo: 280,
      hi: 340,
      all: true,
      type: 'mag',
      col: '#7ae8c8',
      st: 'poison',
      ch: 0.4,
    });
  if (r < 0.7 && d.hp < d.max * 0.8) {
    banner('Rising Tide');
    const v = 4000;
    d.hp = Math.min(d.max, d.hp + v);
    pop(DX, DY, v, 'heal');
    say('The sea pours into Maelstrom’s wounds!');
    await sleep(600);
    return;
  }
  return breathAtk('Water Jet', 580, 660, false, TIDE, 'water');
}
function towerSealed() {
  const f = S.flags;
  return !f.tideWyrm && !f.twEntered && !Object.keys(f).some(k => /^tg(25|50|75)$|^skyWyrm$/.test(k));
}
hook(
  'enterInterior',
  'v3.9: Maelstrom, the Water Dragon, in the whirlpool of…',
  ei2 =>
    function (id, pos) {
      if (/^tw\d+$/.test(id)) S.flags.twEntered = true;
      return ei2(id, pos);
    }
);
function drawWhirl(dt) {
  const Wh = WORLD.whirl;
  if (!Wh || S.flags.tideWyrm || S.scene !== 'map') return;
  const cx = (Wh.x + 0.5) * TS - S.world.x + W / 2,
    cy = (Wh.y + 0.5) * TS - S.world.y + PY;
  if (zOff(cx, cy, 60)) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, 0.6);
  for (let k = 0; k < 5; k++) {
    const r = 8 + k * 7;
    ctx.strokeStyle = `rgba(${k % 2 ? '191,239,255' : '90,184,216'},${0.75 - k * 0.12})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    const a0 = S.t * (2.6 - k * 0.35) + k;
    ctx.arc(0, 0, r, a0, a0 + 4.2);
    ctx.stroke();
  }
  ctx.fillStyle = '#0a1a48';
  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, 7);
  ctx.fill();
  ctx.restore();
  ctx.lineWidth = 1;
}
{
  layer('tickClock', 'map@4711', function (tc4, dt) {
    tc4(dt);
    const Wh = WORLD.whirl,
      bt = S.flags.boat;
    if (!Wh || S.flags.tideWyrm || S.scene !== 'map' || !bt || !bt.boarded || S.cut) return;
    const w = S.world,
      cx = (Wh.x + 0.5) * TS,
      cy = (Wh.y + 0.5) * TS,
      d = Math.hypot(w.x - cx, w.y - cy);
    if (d < 3 * TS && d > 1) {
      const pull = Math.min(28, 3 * TS - d) * dt;
      w.x += ((cx - w.x) / d) * pull;
      w.y += ((cy - w.y) / d) * pull;
    }
    if (d < 10 && !S.whirlGo) {
      S.whirlGo = true;
      S.cut = true;
      say('The whirlpool drags the ship down into its eye…');
      flash('#86e0ff', 600);
      shake();
      setTimeout(() => {
        S.cut = false;
        S.whirlGo = false;
        S.battleReturn = 'map';
        startBattle(['tidewyrm']);
      }, 1200);
    }
  });
}
// #endregion
