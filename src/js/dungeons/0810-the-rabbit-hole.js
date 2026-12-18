/* ---------- v3.116: the Rabbit Hole — a warren in the northern grassland that runs twenty levels down. Nothing but hares
   (every one drops a Hare Haunch), and the Hare King waits at the bottom. ---------- */
const HOLE_AT = { x: 40, y: 20 };
{
  const TH = MON.thornhare,
    base = TH.map,
    H = o => {
      const m = Object.assign({}, TH, { bg: 'warren', steals: 1, absorb: null }, o);
      m.h = m.map.length;
      m.w = Math.max(...m.map.map(r => r.length));
      return m;
    };
  MON.burrowhare = H({
    name: 'Burrow Hare',
    hp: 2200,
    exp: 80,
    gil: 50,
    spd: 1.5,
    weak: ['ice'],
    steal: ['potion'],
    drop: [{ id: 'potion', ch: 0.4 }],
    atk: [
      { name: 'Hind Kick', lo: 260, hi: 330, w: 3, col: '#ffffff' },
      { name: 'Burrow Ambush', lo: 340, hi: 400, w: 1, col: '#a8845a' },
    ],
    pal: { b: '#8a6a4a', d: '#4a3424', w: '#e8dcc8', e: '#1b1012', p: '#e08a9a', t: '#8a6a4a', T: '#4a3424' },
    map: base,
  });
  MON.jackalope = H({
    name: 'Jackalope',
    hp: 3000,
    exp: 110,
    gil: 70,
    spd: 1.3,
    weak: ['fire'],
    steal: ['ether'],
    drop: [{ id: 'ether', ch: 0.25 }],
    atk: [
      { name: 'Antler Charge', lo: 340, hi: 420, w: 3, col: '#e8d8b0' },
      { name: 'Tangle Horns', lo: 200, hi: 250, w: 1, all: true, type: 'phys', col: '#c8a868' },
    ],
    pal: {
      b: '#b0905a',
      d: '#6a5030',
      w: '#f0e4cc',
      e: '#1b1012',
      p: '#e08a9a',
      t: '#b0905a',
      T: '#6a5030',
      a: '#efe0b8',
    },
    map: ['a.a.a.........', '.aaa..........', '..a...........', ...base],
  });
  MON.fangbunny = H({
    name: 'Fang Bunny',
    hp: 1900,
    exp: 95,
    gil: 60,
    spd: 1.7,
    weak: ['fire'],
    steal: ['hipotion'],
    drop: [{ id: 'hipotion', ch: 0.2 }],
    atk: [
      { name: 'Vorpal Bite', lo: 420, hi: 520, w: 2, col: '#ff5a5a' },
      { name: 'Nibble', lo: 200, hi: 260, w: 2, col: '#ffffff' },
    ],
    pal: { b: '#f4f4f8', d: '#a8a8b8', w: '#ffffff', e: '#d8283a', p: '#f0a0b0', t: '#f4f4f8', T: '#c8c8d4' },
    map: base,
  });
  MON.moonrabbit = H({
    name: 'Moon Rabbit',
    hp: 2800,
    exp: 130,
    gil: 90,
    spd: 1.2,
    weak: ['fire'],
    steal: ['ether'],
    drop: [{ id: 'ether', ch: 0.35 }],
    atk: [
      { name: 'Moonbeam', lo: 240, hi: 300, w: 2, all: true, type: 'mag', col: '#ffe14a' },
      { name: 'Mochi Pound', lo: 320, hi: 380, w: 2, col: '#ffffff', st: 'confuse', ch: 0.25 },
    ],
    pal: {
      b: '#b8c8e8',
      d: '#6a7aa0',
      w: '#ffffff',
      e: '#1b1012',
      p: '#f0a0b0',
      t: '#b8c8e8',
      T: '#7a8ab0',
      y: '#ffe14a',
    },
    map: base.map((r, i) => (i === 3 ? r.slice(0, 3) + 'y' + r.slice(4) : r)),
  });
  MON.hareking = H({
    name: 'Hare King',
    hp: 24000,
    exp: 3800,
    gil: 3000,
    spd: 1.4,
    scale: 6,
    weak: ['fire'],
    steal: ['elixir'],
    drop: [{ id: 'elixir', ch: 1 }],
    atk: [
      { name: 'Royal Kick', lo: 620, hi: 740, w: 3, col: '#ffffff' },
      { name: 'Thump of the Warren', lo: 300, hi: 360, w: 1, all: true, type: 'phys', col: '#a8845a' },
      { name: 'Carrot Cudgel', lo: 820, hi: 960, w: 1, col: '#ff9a2a' },
      { name: 'Warren Rally', lo: 260, hi: 320, w: 1, all: true, type: 'mag', col: '#ffd34a', st: 'confuse', ch: 0.25 },
    ],
    pal: {
      b: '#9a7a5a',
      d: '#5a3a24',
      w: '#f0e8dc',
      e: '#1b1012',
      p: '#e08a9a',
      t: '#d8283a',
      T: '#8a1a24',
      c: '#ffd34a',
      r: '#d8283a',
    },
    map: [
      '.c.c.c........',
      '.ccccc........',
      ...base.map((r, i) => (i >= 6 && i <= 9 ? r.replace(/\.(?=d)/, 'r') : r)),
    ],
  });
}
BGS.warren = { sky: ['#2a1e14', '#5a4430'], far: '#3a2a1e', g: ['#7a5a3a', '#3a2a1a'], spk: ['#9a7a52', '#4a3424'] };
BGS.moonhollow = {
  sky: ['#141a34', '#3a3a6a'],
  far: '#2a2a4a',
  g: ['#4a4a6a', '#1e1e34'],
  spk: ['#b8f0ff', '#6a6a9a'],
};
const RH_HARES = ['thornhare', 'burrowhare', 'jackalope', 'fangbunny', 'moonrabbit'];
const RH_TIERS = [
  {
    p: 'Burrow',
    c: '#a8845a',
    m: 0.8,
    name: 'Shallow Burrows',
    pal: {
      f: ['#8a6a42', '#7a5a36', '#9a7a4e'],
      r: ['#3a2a1a', '#5a4028', '#6a4a2e', '#7a5a3a', '#2a1e12'],
      g: ['#ffe8a0', '#7ac84a', '#ff9a2a'],
    },
  },
  {
    p: 'Root',
    c: '#8a6a3a',
    m: 1.05,
    name: 'Root Tunnels',
    pal: {
      f: ['#7a5a36', '#6a4a2c', '#8a6a42'],
      r: ['#2e2214', '#4a3420', '#5a4028', '#6a5032', '#22180e'],
      g: ['#c8a868', '#7ac84a', '#ffe8a0'],
    },
  },
  {
    p: 'Warren',
    c: '#6a5a4a',
    m: 1.35,
    name: 'Deep Warren',
    pal: {
      f: ['#5a4a3a', '#4e4032', '#6a5a48'],
      r: ['#1e1810', '#2e261a', '#3a3024', '#4a3e2e', '#16120c'],
      g: ['#ff9a2a', '#ffe8a0', '#c8a868'],
    },
  },
  {
    p: 'Moon',
    c: '#b8c8e8',
    m: 1.75,
    name: 'Moonlit Hollow',
    pal: {
      f: ['#4a4a62', '#3e3e56', '#5a5a74'],
      r: ['#14142a', '#22223e', '#2e2e4e', '#3a3a5e', '#0e0e1e'],
      g: ['#b8f0ff', '#ffe14a', '#e88ad0'],
    },
  },
];
RH_TIERS.forEach((T, t) => {
  for (const b of RH_HARES) {
    const m = MON[b],
      nm = m.name.split(' ').pop(),
      id = `rh${t}_${b}`;
    MON[id] = {
      ...m,
      name: `${T.p} ${nm === 'Thornhare' ? 'Hare' : nm}`,
      hp: Math.round(m.hp * T.m),
      exp: Math.round(m.exp * 1.4 * T.m),
      gil: Math.round(m.gil * 1.4 * T.m),
      bg: t === 3 ? 'moonhollow' : 'warren',
      atk: m.atk.map(a => ({
        ...a,
        lo: Math.round(a.lo * (0.75 + 0.3 * T.m)),
        hi: Math.round(a.hi * (0.75 + 0.3 * T.m)),
      })),
      pal: Object.fromEntries(Object.entries(m.pal).map(([k, v]) => [k, tintHex(v, T.c, 0.25)])),
    };
    CUT_OF[id] = 'hare';
  }
});
CUT_OF.hareking = 'hare';
// #region the levels
/* the levels */
const RHG = {};
function rhGen(n) {
  if (!RHG[n])
    RHG[n] = caveGen(55001 + n * 113, 20 + ((n * 3) % 7), 14 + ((n * 5) % 4), {
      exit: n === 1,
      tower: true,
      chests: n % 5 === 0 ? 2 : 1,
      saves: n % 5 === 0 || n === 19 ? [0.5] : [],
      rooms: 4,
      alcoves: 3,
      loops: 1,
      fill: 0.3,
    });
  return RHG[n];
}
function makeWarrenFloor(n) {
  const r = rhGen(n),
    t = Math.min(3, Math.floor((n - 1) / 5)),
    T = RH_TIERS[t],
    links = {},
    chests = {},
    npcs = [],
    grid = r.grid.map(row => row.slice());
  if (n > 1) {
    const p = rhGen(n - 1);
    links[r.up.x + ',' + r.up.y] = { to: 'rh' + (n - 1), x: p.back.x, y: p.back.y };
  }
  if (n < 20) {
    const q = rhGen(n + 1);
    links[r.down.x + ',' + r.down.y] = { to: 'rh' + (n + 1), x: q.start.x, y: q.start.y };
  } else {
    grid[r.down.y][r.down.x] = 'c';
    chests[r.down.x + ',' + r.down.y] = { item: 'megalixir', n: 1 };
    npcs.push({
      x: r.down.x,
      y: r.down.y,
      mon: 'hareking',
      sc: 1,
      when: () => !S.flags.hareKing,
      talk: () => {
        bossFight(
          [
            'At the bottom of the warren, a throne of carrot tops and tangled roots.',
            'The Hare King thumps the ground once, twice… and his guard bursts out of the walls!',
          ],
          ['hareking', 'rh3_fangbunny', 'rh3_fangbunny']
        );
        return null;
      },
    });
  }
  const loot = [
    { item: 'potion', n: 3 },
    { item: 'ether', n: 2 },
    { gil: 600 * (t + 1) },
    { item: 'antidote', n: 3 },
    { item: 'hipotion', n: 2 },
    { item: 'hiether', n: 1 },
    { item: 'elixir', n: 1 },
  ];
  r.chests.forEach((k, j) => {
    if (!chests[k]) chests[k] = loot[(n * 3 + j * 5) % Math.min(loot.length, 3 + t * 2)];
  });
  const sp = r.spots.slice(0, 4);
  if (n === 1 && sp[0])
    npcs.push({
      x: sp[0].x,
      y: sp[0].y,
      spr: 'farmer',
      talk: () => {
        const top = Math.min(15, Math.floor((S.flags.warrenMax || 1) / 5) * 5);
        if (top < 5)
          return [
            'Burrow Warden: Twenty levels down, and nothing but hares the whole way. Good eating, if you can catch them.',
            'Get down to the fifth level and I can slide you back there through my old tunnels.',
          ];
        showDialog(
          [
            `Burrow Warden: You’ve been down to level ${S.flags.warrenMax}. Tuck in your elbows; I’ll slide you down to level ${top}.`,
          ],
          () => {
            const g = rhGen(top);
            flash('#5a4028', 400);
            enterInterior('rh' + top, { x: g.start.x * CT + 8, y: g.start.y * CT + 8 });
          }
        );
        return null;
      },
    });
  const b = k => RH_HARES[(n + k * 2) % 5],
    id = k => `rh${t}_${b(k)}`;
  return {
    id: 'rh' + n,
    name: `The Rabbit Hole · Level ${n}`,
    dungeon: true,
    pal: T.pal,
    w: grid[0].length,
    h: grid.length,
    entry: { x: r.start.x * CT + 8, y: r.start.y * CT + 8 },
    hello:
      n === 1
        ? 'Down the rabbit hole. The tunnel smells of earth and clover, and something is thumping in the dark below.'
        : n === 20
          ? 'The bottom of the warren. A royal thumping echoes off the walls.'
          : n % 5 === 1
            ? `Level ${n}: the ${T.name}.`
            : `Level ${n} of the Rabbit Hole.`,
    build: () => grid.map(row => row.slice()),
    links,
    chests,
    npcs,
    enc: [
      [id(0), id(0), id(0), id(0), id(0), id(0)],
      [id(0), id(0), id(0), id(1), id(1), id(1)],
      [id(1), id(1), id(1), id(1), id(2), id(2)],
      [id(0), id(1), id(2), id(0), id(1), id(2)],
      [id(2), id(2), id(2), id(0), id(0), id(0)],
      [id(1), id(1), id(1), id(1), id(1), id(1)],
    ],
    onEnter() {
      S.flags.warrenMax = Math.max(S.flags.warrenMax || 0, n);
    },
    ...(n === 1 ? { leave: 'Climb out of the Rabbit Hole', out: 'You climb out into the open air.' } : {}),
  };
}
hook(
  'ensureMap',
  'v3.116: the levels',
  em1 =>
    function (id) {
      if (!MAPS[id] && /^rh\d+$/.test(id || '')) {
        const n = +id.slice(2);
        if (n >= 1 && n <= 20) MAPS[id] = makeWarrenFloor(n);
      }
      return em1(id);
    }
);
// #endregion
// #region the way down is a burrow hole; the way back up a sunlit tunnel; the lowest…
/* the way down is a burrow hole; the way back up a sunlit tunnel; the lowest levels glow with mushrooms */
function warrenArt(c) {
  const f = (col, x, y, w = 1, h = 1) => {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
    },
    T = CT,
    t = performance.now() / 1000,
    moon = /^rh(1[6-9]|20)$/.test(IM.id);
  for (let y = 0; y < CASTLE.length; y++)
    for (let x = 0; x < CASTLE[y].length; x++) {
      const ch = CASTLE[y][x],
        X = x * T,
        Y = y * T,
        P = IM.pal.f;
      if (ch === 'U') {
        f(P[0], X, Y, T, T);
        f(P[1], X, Y + T - 2, T, 2);
        f('#3a2a1a', X + 1, Y + 3, 14, 10);
        f('#1a120a', X + 2, Y + 4, 12, 8);
        f('#000000', X + 4, Y + 6, 8, 5);
        f(P[2], X + 2, Y + 2, 12, 1);
        f(P[2], X + 1, Y + 13, 14, 1);
        const b = Math.round(Math.sin(t * 3));
        f('#ffe8a0', X + 7, Y + 7 + b, 2, 1);
        f('#ffe8a0', X + 6, Y + 6 + b, 4, 1);
      } else if (ch === 'N') {
        f(P[0], X, Y, T, T);
        f('#3a2a1a', X + 2, Y, 12, T);
        f('#c8b07a', X + 4, Y, 8, T);
        f('#f0e0a8', X + 6, Y, 4, T);
        f('rgba(255,250,220,.35)', X + 1, Y + 8, 14, 8);
        for (const [lx, ly] of [
          [2, 1],
          [12, 3],
          [1, 9],
        ])
          f('#4a8a30', X + lx, Y + ly, 2, 2);
      } else if (moon && ch === 'R' && (x * 7 + y * 13) % 11 === 0) {
        const g = 0.6 + 0.4 * Math.sin(t * 2 + x + y);
        f('#e8f0ff', X + 6, Y + 9, 4, 3);
        f(`rgba(184,240,255,${g})`, X + 5, Y + 7, 6, 3);
        f('#ffffff', X + 7, Y + 8, 1, 1);
      } else if (/^rh([6-9]|10)$/.test(IM.id) && ch === 'R' && (x * 5 + y * 3) % 9 === 0) {
        f('#6a4a2a', X + 7, Y + 10, 1, 6);
        f('#6a4a2a', X + 8, Y + 12, 3, 1);
        f('#4a3420', X + 10, Y + 13, 1, 3);
      }
    }
}
hook(
  'drawOverlays',
  'v3.116: the way down is a burrow hole; the way back up…',
  dov9 =>
    function (c) {
      dov9(c);
      if (IM && /^rh\d+$/.test(IM.id)) warrenArt(c);
    }
);
hook(
  'showOver',
  'v3.116: the way down is a burrow hole; the way back up…',
  so6 =>
    function (win) {
      so6(win);
      if (win && S.foes && S.foes.some(f => f.kind === 'hareking') && !S.flags.hareKing) {
        S.flags.hareKing = true;
        const p = $('overP');
        if (p) p.textContent += ' The Hare King is defeated! His throne hides a treasure.';
        saveGame();
      }
    }
);
// #endregion
// #region the hole on the world map
/* the hole on the world map */
const T_HOLE = 24;
ENTRANCES.add(T_HOLE);
TILE_NAME[T_HOLE] = 'The Rabbit Hole';
hook(
  'genWorld',
  'v3.116: the hole on the world map',
  gw2 =>
    function (seed, opt) {
      const G = gw2(seed, opt);
      if (seed !== WSEED) return G;
      const { x, y } = HOLE_AT;
      G.tiles[y * WT + x] = T_HOLE;
      G.lands.push({ id: 'warren', name: 'The Rabbit Hole', x: (x + 0.5) * TS, y: (y + 0.5) * TS });
      return G;
    }
);
hook(
  'mapUpdate',
  'v3.116: the hole on the world map',
  mu2 =>
    function (dt) {
      mu2(dt);
      const w = S.world;
      if (!w || S.scene !== 'map' || S.cut || S.paused || w.camping) return;
      const f = S.flags || {};
      if ((f.ship && f.ship.boarded) || (f.boat && f.boat.boarded)) return;
      if (WORLD.at(Math.floor(w.x / TS), Math.floor(w.y / TS)) === T_HOLE) {
        if (!w.holeLock) {
          w.holeLock = true;
          w.moving = false;
          enterInterior('rh1');
        }
      } else w.holeLock = false;
    }
);
// #endregion
// #region v3.121: Willow Pond, just east of the homestead. Stand on the dock and…
/* v3.121: Willow Pond, just east of the homestead. Stand on the dock and choose Fish to catch freshwater fish; the pond restocks every day. */
const POND_AT = { x: 79, y: 29 },
  POND_TILES = [
    [78, 30],
    [79, 30],
    [80, 30],
    [81, 30],
    [77, 31],
    [78, 31],
    [79, 31],
    [80, 31],
    [81, 31],
    [78, 32],
    [79, 32],
    [80, 32],
  ];
const T_POND = 26,
  T_PDOCK = 27;
BLOCKED.add(T_POND);
Object.assign(TILE_NAME, { [T_POND]: 'Willow Pond', [T_PDOCK]: 'Willow Pond' });
FISH.push(
  {
    id: 'bluegill',
    name: 'Bluegill',
    min: 10,
    max: 22,
    w: 30,
    str: 0.4,
    sta: 2,
    depth: [50, 90],
    col: '#5a7aa8',
    belly: '#ffb04a',
    round: true,
    len: 7,
    price: 15,
    fresh: true,
  },
  {
    id: 'perch',
    name: 'Yellow Perch',
    min: 12,
    max: 30,
    w: 24,
    str: 0.6,
    sta: 3,
    depth: [56, 100],
    col: '#c8b040',
    belly: '#f0e8c0',
    stripe: '#3a4a1a',
    len: 9,
    price: 30,
    fresh: true,
  },
  {
    id: 'crappie',
    name: 'Crappie',
    min: 15,
    max: 30,
    w: 20,
    str: 0.6,
    sta: 3,
    depth: [50, 96],
    col: '#b8c0b0',
    belly: '#ffffff',
    spots: '#3a3a3a',
    len: 9,
    price: 35,
    fresh: true,
  },
  {
    id: 'trout',
    name: 'Rainbow Trout',
    min: 25,
    max: 60,
    w: 14,
    str: 1.1,
    sta: 5,
    depth: [50, 100],
    col: '#7a9a6a',
    belly: '#f0d8e0',
    stripe: '#e86a8a',
    spots: '#2a2a2a',
    len: 13,
    price: 90,
    fresh: true,
  },
  {
    id: 'bass',
    name: 'Largemouth Bass',
    min: 25,
    max: 60,
    w: 12,
    str: 1.3,
    sta: 5,
    depth: [60, 110],
    col: '#5a7a3a',
    belly: '#e8e8b0',
    stripe: '#2a3a1a',
    len: 13,
    price: 110,
    fresh: true,
  },
  {
    id: 'carp',
    name: 'Common Carp',
    min: 30,
    max: 80,
    w: 10,
    str: 1.5,
    sta: 7,
    depth: [90, 126],
    col: '#a8884a',
    belly: '#e8d8a0',
    len: 16,
    price: 70,
    fresh: true,
  },
  {
    id: 'catfish',
    name: 'Channel Catfish',
    min: 35,
    max: 90,
    w: 8,
    str: 1.8,
    sta: 8,
    depth: [110, 128],
    col: '#6a6a7a',
    belly: '#d8d8e0',
    spots: '#2a2a34',
    len: 17,
    price: 130,
    fresh: true,
  },
  {
    id: 'pike',
    name: 'Northern Pike',
    min: 50,
    max: 110,
    w: 4,
    str: 2.2,
    sta: 8,
    depth: [60, 110],
    col: '#4a6a3a',
    belly: '#e8e8c0',
    spots: '#d8e0a0',
    len: 22,
    price: 260,
    fresh: true,
  },
  {
    id: 'koi',
    name: 'Golden Koi',
    min: 40,
    max: 80,
    w: 1.5,
    str: 1.6,
    sta: 7,
    depth: [60, 110],
    col: '#ff9a2a',
    belly: '#ffffff',
    spots: '#ffffff',
    len: 15,
    price: 900,
    fresh: true,
  }
);
for (const f of FISH) if (f.fresh) FISHD[f.id] = f;
hook(
  'genWorld',
  'v3.116: v3.121: Willow Pond, just east of the…',
  gw4 =>
    function (seed, opt) {
      const G = gw4(seed, opt);
      if (seed !== WSEED) return G;
      for (const [x, y] of POND_TILES) G.tiles[y * WT + x] = T_POND;
      G.tiles[POND_AT.y * WT + POND_AT.x] = T_PDOCK;
      G.lands.push({ id: 'pond', name: 'Willow Pond', x: (POND_AT.x + 0.5) * TS, y: (POND_AT.y + 1.5) * TS });
      return G;
    }
);
const onPondDock = () => {
  const w = S.world,
    f = S.flags || {};
  return !!(
    w &&
    S.scene === 'map' &&
    !((f.ship && f.ship.boarded) || (f.boat && f.boat.boarded)) &&
    WORLD &&
    WORLD.at(Math.floor(w.x / TS), Math.floor(w.y / TS)) === T_PDOCK
  );
};
function pondSchool() {
  const day = S.flags.day || 1;
  let P = S.flags.pond;
  if (!P || P.day !== day) {
    const pool = FISH.filter(f => f.fresh),
      tot = pool.reduce((a, b) => a + b.w, 0),
      roll = () => {
        let r = Math.random() * tot;
        for (const p of pool) {
          r -= p.w;
          if (r <= 0) return p;
        }
        return pool[0];
      };
    const fish = [];
    for (let i = 0, n = 4 + Math.floor(Math.random() * 4) + fishBoost(); i < n; i++) {
      const sp = roll();
      fish.push({ id: sp.id, size: Math.round(sp.min + (sp.max - sp.min) * Math.pow(Math.random(), 1.6)) });
    }
    P = S.flags.pond = { day, fish };
  }
  return Object.assign(P, {
    x: (POND_AT.x + 0.5) * TS,
    y: (POND_AT.y + 1.5) * TS,
    pond: true,
    chest: false,
    ttl: 999,
    ph: 1,
  });
}
hook(
  'nearSchool',
  'v3.116: v3.121: Willow Pond, just east of the…',
  ns0 =>
    function () {
      if (onPondDock()) {
        const P = pondSchool();
        return P.fish.length ? P : null;
      }
      return ns0();
    }
);
hook(
  'mapUpdate',
  'v3.116: v3.121: Willow Pond, just east of the…',
  mu4 =>
    function (dt) {
      mu4(dt);
      const on = onPondDock();
      if (on !== !!S.onDock) {
        S.onDock = on;
        renderMenu();
        if (on) {
          const P = pondSchool();
          say(
            P.fish.length
              ? `Willow Pond. ${P.fish.length} fish are rising; choose Fish to cast from the dock.`
              : 'Willow Pond is fished out for today. It restocks tomorrow.'
          );
        }
      }
    }
);
// #endregion
// #region the fishing scene, pond edition: a wooden dock, reeds and lily pads
/* the fishing scene, pond edition: a wooden dock, reeds and lily pads */
function pondDock() {
  const c = ctx,
    f = (col, x, y, w = 1, h = 1) => {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
    };
  for (const px of [204, 226, 248]) {
    f('#3a2410', px, FSURF - 4, 3, FBOT - FSURF + 4);
    f('#5a3a1e', px, FSURF - 4, 1, FBOT - FSURF + 4);
  }
  f('#5a3a1e', 198, FSURF - 6, 58, 4);
  f('#8a5a2a', 198, FSURF - 6, 58, 2);
  for (let x = 200; x < 256; x += 7) f('#6a4424', x, FSURF - 6, 1, 4);
  f('#48a838', 248, FSURF - 14, 8, 8);
  f('#3a8a2a', 250, FSURF - 16, 6, 2);
}
function pondSurface() {
  const c = ctx,
    f = (col, x, y, w = 1, h = 1) => {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
    };
  for (const [x, s] of [
    [22, 0],
    [70, 1],
    [118, 0],
    [160, 1],
  ]) {
    const b = Math.round(Math.sin(S.t * 1.2 + x) * 0.6);
    f('#3a8a2a', x, FSURF - 1 + b, 9, 2);
    f('#5aaa3a', x + 1, FSURF - 1 + b, 6, 1);
    f('#2e5a46', x + 6, FSURF - 1 + b, 1, 1);
    if (s) f('#f0a0c0', x + 3, FSURF - 2 + b, 2, 1);
  }
  for (const x of [4, 10, 186]) {
    f('#4a7a2a', x, FSURF - 18, 1, 22);
    f('#4a7a2a', x + 2, FSURF - 14, 1, 18);
    f('#6a4224', x, FSURF - 22, 1, 4);
    f('#6a4224', x + 2, FSURF - 17, 1, 3);
  }
}
// #endregion
