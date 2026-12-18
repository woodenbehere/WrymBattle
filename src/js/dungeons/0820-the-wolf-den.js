/* ---------- v3.120: the Wolf Den — a cave in the central mountains that runs twenty levels deep. Six wolves to every fight,
   each level tougher than the last, and Moonfang, the Pack Alpha, at the bottom. ---------- */
const DEN_AT = { x: 40, y: 32 };
{
  const GW = MON.wolf,
    W = o => {
      const m = Object.assign({}, GW, { bg: 'wolfden', steals: 1 }, o);
      m.h = m.map.length;
      m.w = Math.max(...m.map.map(r => r.length));
      return m;
    };
  MON.denwolf = W({
    name: 'Grey Wolf',
    hp: 3000,
    exp: 110,
    gil: 80,
    spd: 1.6,
    weak: ['fire'],
    steal: ['potion'],
    drop: [{ id: 'potion', ch: 0.35 }],
    atk: [
      { name: 'Snap', lo: 300, hi: 370, w: 3, col: '#ffffff' },
      { name: 'Pack Feint', lo: 200, hi: 250, w: 1, col: '#c8c8d0' },
    ],
    pal: { ...GW.pal, ...tintPal(GW.pal, '#9a9aa8', 0.55) },
  });
  MON.frostwolf = W({
    name: 'Frost Wolf',
    hp: 3600,
    exp: 130,
    gil: 95,
    spd: 1.3,
    weak: ['fire'],
    absorb: 'ice',
    steal: ['ether'],
    drop: [{ id: 'ether', ch: 0.3 }],
    atk: [
      { name: 'Rime Fang', lo: 340, hi: 420, w: 3, col: '#bfefff' },
      { name: 'Icy Breath', lo: 220, hi: 270, w: 1, all: true, type: 'mag', col: '#bfefff' },
    ],
    pal: { ...GW.pal, ...tintPal(GW.pal, '#e8f4ff', 0.6) },
  });
  MON.shadowwolf = W({
    name: 'Shadow Wolf',
    hp: 3300,
    exp: 140,
    gil: 100,
    spd: 1.7,
    weak: ['holy', 'fire'],
    steal: ['hipotion'],
    drop: [{ id: 'hipotion', ch: 0.25 }],
    atk: [
      { name: 'Shade Bite', lo: 360, hi: 440, w: 3, col: '#6a3aa8' },
      { name: 'Night Veil', lo: 180, hi: 220, w: 1, type: 'mag', col: '#3a2a5a', st: 'confuse', ch: 0.3 },
    ],
    pal: { ...GW.pal, ...tintPal(GW.pal, '#1e1a2a', 0.7) },
  });
  MON.direwolf = W({
    name: 'Dire Wolf',
    hp: 5200,
    exp: 200,
    gil: 140,
    spd: 1.1,
    scale: 5,
    weak: ['fire'],
    steal: ['hipotion', 'ether'],
    drop: [{ id: 'hipotion', ch: 0.35 }],
    atk: [
      { name: 'Rending Jaws', lo: 460, hi: 560, w: 3, col: '#ffffff' },
      { name: 'Bowl Over', lo: 300, hi: 360, w: 1, all: true, type: 'phys', col: '#a8845a' },
    ],
    pal: { ...GW.pal, ...tintPal(GW.pal, '#6a4a2a', 0.5) },
  });
  MON.moonfang = W({
    name: 'Moonfang, the Pack Alpha',
    bg: 'alphalair',
    hp: 30000,
    exp: 5000,
    gil: 3800,
    spd: 1.5,
    scale: 6,
    weak: ['fire'],
    steal: ['elixir'],
    drop: [{ id: 'elixir', ch: 1 }],
    atk: [
      { name: 'Alpha Bite', lo: 760, hi: 880, w: 3, col: '#ffffff' },
      {
        name: 'Howl of the Pack',
        lo: 340,
        hi: 400,
        w: 1,
        all: true,
        type: 'mag',
        col: '#bfd8ff',
        st: 'confuse',
        ch: 0.3,
      },
      { name: 'Moon Rend', lo: 480, hi: 560, w: 1, all: true, type: 'phys', col: '#e8f0ff' },
      { name: 'Savage Lunge', lo: 1000, hi: 1150, w: 1, col: '#ff5a5a' },
    ],
    pal: { ...GW.pal, ...tintPal(GW.pal, '#dfe8ff', 0.65) },
  });
}
function tintPal(p, c, a) {
  return Object.fromEntries(Object.entries(p).map(([k, v]) => [k, tintHex(v, c, a)]));
}
BGS.wolfden = { sky: ['#2a2a32', '#5a5a66'], far: '#3a3a44', g: ['#6a6a74', '#2a2a32'], spk: ['#8a8a96', '#3a3a44'] };
BGS.alphalair = { sky: ['#1a0e14', '#4a1e24'], far: '#2a141a', g: ['#5a2a2a', '#1e0e0e'], spk: ['#e8f0ff', '#6a2a2a'] };
const WD_WOLVES = ['wolf', 'denwolf', 'frostwolf', 'shadowwolf', 'direwolf'];
const WD_TIERS = [
  {
    p: 'Young',
    c: '#9a9aa8',
    name: 'Den Mouth',
    pal: {
      f: ['#6a6a72', '#5e5e66', '#76767e'],
      r: ['#2a2a30', '#3a3a42', '#4a4a52', '#5a5a62', '#1e1e24'],
      g: ['#ffe8a0', '#c8c8d0', '#ff9a2a'],
    },
  },
  {
    p: 'Wild',
    c: '#c8b89a',
    name: 'Bone Caverns',
    pal: {
      f: ['#6e665a', '#625a4e', '#7a7266'],
      r: ['#2a2620', '#3a342c', '#4a4238', '#5a5246', '#1e1a16'],
      g: ['#f0e8d0', '#c8b89a', '#ff9a2a'],
    },
  },
  {
    p: 'Savage',
    c: '#5a6a9a',
    name: 'Howling Depths',
    pal: {
      f: ['#4a5064', '#40465a', '#565c70'],
      r: ['#14182a', '#20263a', '#2a304a', '#363e5a', '#0e1220'],
      g: ['#bfefff', '#e8f0ff', '#86a8ff'],
    },
  },
  {
    p: 'Elder',
    c: '#a83a3a',
    name: 'Alpha’s Lair',
    pal: {
      f: ['#5a3a3a', '#4e3232', '#664242'],
      r: ['#1e0e0e', '#2e1616', '#3a1e1e', '#4a2626', '#140a0a'],
      g: ['#e8f0ff', '#ffe8a0', '#ff5a5a'],
    },
  },
];
// #region every level is tougher than the one above it
/* every level is tougher than the one above it */
const wdMult = n => 0.75 + (n - 1) * 0.075;
for (let n = 1; n <= 20; n++) {
  const t = Math.min(3, Math.floor((n - 1) / 5)),
    T = WD_TIERS[t],
    m = wdMult(n);
  for (const b of WD_WOLVES) {
    const B = MON[b],
      id = `wd${n}_${b}`;
    MON[id] = {
      ...B,
      name: `${T.p} ${B.name}`,
      hp: Math.round(B.hp * m),
      exp: Math.round(B.exp * 1.5 * m),
      gil: Math.round(B.gil * 1.5 * m),
      bg: t === 3 ? 'alphalair' : 'wolfden',
      atk: B.atk.map(a => ({ ...a, lo: Math.round(a.lo * (0.7 + 0.3 * m)), hi: Math.round(a.hi * (0.7 + 0.3 * m)) })),
      pal: tintPal(B.pal, T.c, 0.18),
    };
    CUT_OF[id] = 'wolf';
  }
}
CUT_OF.moonfang = 'wolf';
// #endregion
// #region the levels
/* the levels */
const WDG = {};
function wdGen(n) {
  if (!WDG[n])
    WDG[n] = caveGen(66001 + n * 131, 21 + ((n * 4) % 7), 14 + ((n * 3) % 4), {
      exit: n === 1,
      tower: true,
      chests: n % 5 === 0 ? 2 : 1,
      saves: n % 5 === 0 || n === 19 ? [0.5] : [],
      rooms: 4,
      alcoves: 3,
      loops: 1,
      fill: 0.3,
    });
  return WDG[n];
}
function makeDenFloor(n) {
  const r = wdGen(n),
    t = Math.min(3, Math.floor((n - 1) / 5)),
    T = WD_TIERS[t],
    links = {},
    chests = {},
    npcs = [],
    grid = r.grid.map(row => row.slice());
  if (n > 1) {
    const p = wdGen(n - 1);
    links[r.up.x + ',' + r.up.y] = { to: 'wd' + (n - 1), x: p.back.x, y: p.back.y };
  }
  if (n < 20) {
    const q = wdGen(n + 1);
    links[r.down.x + ',' + r.down.y] = { to: 'wd' + (n + 1), x: q.start.x, y: q.start.y };
  } else {
    grid[r.down.y][r.down.x] = 'c';
    chests[r.down.x + ',' + r.down.y] = { item: 'megalixir', n: 1 };
    npcs.push({
      x: r.down.x,
      y: r.down.y,
      mon: 'moonfang',
      sc: 1,
      when: () => !S.flags.wolfAlpha,
      talk: () => {
        bossFight(
          [
            'Moonlight spills down a shaft onto a heap of old bones. A silver wolf the size of a horse rises from it.',
            'Moonfang, the Pack Alpha, throws back her head and howls, and the pack answers!',
          ],
          ['moonfang', 'wd20_direwolf', 'wd20_shadowwolf', 'wd20_frostwolf', 'wd20_denwolf', 'wd20_direwolf']
        );
        return null;
      },
    });
  }
  const loot = [
    { item: 'potion', n: 3 },
    { item: 'ether', n: 2 },
    { gil: 700 * (t + 1) },
    { item: 'hipotion', n: 2 },
    { item: 'antidote', n: 3 },
    { item: 'hiether', n: 1 },
    { item: 'elixir', n: 1 },
  ];
  r.chests.forEach((k, j) => {
    if (!chests[k]) chests[k] = loot[(n * 7 + j * 3) % Math.min(loot.length, 3 + t * 2)];
  });
  const sp = r.spots.slice(0, 4);
  if (n === 1 && sp[0])
    npcs.push({
      x: sp[0].x,
      y: sp[0].y,
      spr: 'ranger',
      talk: () => {
        const top = Math.min(15, Math.floor((S.flags.denMax || 1) / 5) * 5);
        if (top < 5)
          return [
            'Hunter Brannoc: Twenty levels of den, and the pack gets meaner the deeper you go. They hunt in sixes down here.',
            'Make it to the fifth level and I can lead you back down by the hunters’ trail.',
          ];
        showDialog(
          [
            `Hunter Brannoc: You’ve been as deep as level ${S.flags.denMax}. Stay close; I’ll take you down to level ${top}.`,
          ],
          () => {
            const g = wdGen(top);
            flash('#3a3a42', 400);
            enterInterior('wd' + top, { x: g.start.x * CT + 8, y: g.start.y * CT + 8 });
          }
        );
        return null;
      },
    });
  const b = k => WD_WOLVES[(n + k * 2) % 5],
    id = k => `wd${n}_${b(k)}`;
  return {
    id: 'wd' + n,
    name: `The Wolf Den · Level ${n}`,
    dungeon: true,
    pal: T.pal,
    w: grid[0].length,
    h: grid.length,
    entry: { x: r.start.x * CT + 8, y: r.start.y * CT + 8 },
    hello:
      n === 1
        ? 'The Wolf Den. The cave smells of fur and old bones, and somewhere far below, something howls.'
        : n === 20
          ? 'Alpha’s Lair. Moonlight falls through a crack in the mountain onto a bed of bones.'
          : n % 5 === 1
            ? `Level ${n}: the ${T.name}.`
            : `Level ${n} of the Wolf Den.`,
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
      S.flags.denMax = Math.max(S.flags.denMax || 0, n);
    },
    ...(n === 1 ? { leave: 'Leave the Wolf Den', out: 'You step out of the den into the mountain wind.' } : {}),
  };
}
hook(
  'ensureMap',
  'v3.120: the levels',
  em2 =>
    function (id) {
      if (!MAPS[id] && /^wd\d+$/.test(id || '')) {
        const n = +id.slice(2);
        if (n >= 1 && n <= 20) MAPS[id] = makeDenFloor(n);
      }
      return em2(id);
    }
);
// #endregion
// #region tunnels down, lit passages up, bones in the caverns, moonlight in the lair
/* tunnels down, lit passages up, bones in the caverns, moonlight in the lair */
function denArt(c) {
  const f = (col, x, y, w = 1, h = 1) => {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
    },
    T = CT,
    t = performance.now() / 1000,
    n = +IM.id.slice(2),
    tier = Math.min(3, Math.floor((n - 1) / 5));
  for (let y = 0; y < CASTLE.length; y++)
    for (let x = 0; x < CASTLE[y].length; x++) {
      const ch = CASTLE[y][x],
        X = x * T,
        Y = y * T,
        P = IM.pal.f,
        h = (x * 7 + y * 13 + n * 3) % 17;
      if (ch === 'U') {
        f(P[0], X, Y, T, T);
        f('#1a1a20', X + 1, Y + 2, 14, 13);
        f('#0a0a0e', X + 3, Y + 4, 10, 11);
        f('#000000', X + 5, Y + 7, 6, 8);
        f(P[2], X + 1, Y + 1, 14, 1);
        const b = Math.round(Math.sin(t * 3));
        f('#ffe8a0', X + 7, Y + 9 + b, 2, 1);
        f('#ffe8a0', X + 6, Y + 10 + b, 4, 1);
      } else if (ch === 'N') {
        f(P[0], X, Y, T, T);
        f('#3a3a42', X + 2, Y, 12, T);
        f('#a8a090', X + 4, Y, 8, T);
        f('#e8e0c8', X + 6, Y, 4, T);
        f('rgba(255,245,220,.3)', X + 1, Y + 8, 14, 8);
      } else if (ch === 'm' && (tier === 1 || tier === 3) && h === 0) {
        f('#e8e0c8', X + 3, Y + 8, 8, 1);
        f('#e8e0c8', X + 2, Y + 7, 2, 3);
        f('#e8e0c8', X + 10, Y + 7, 2, 3);
        if ((x + y) % 2) {
          f('#e8e0c8', X + 5, Y + 11, 1, 3);
          f('#e8e0c8', X + 4, Y + 10, 3, 1);
        }
      } else if (ch === 'm' && tier === 3 && h === 5) {
        const a = 0.18 + 0.08 * Math.sin(t * 1.5 + x);
        f(`rgba(220,232,255,${a})`, X, Y, T, T);
      } else if (ch === 'R' && tier === 2 && h === 3) {
        f('#bfefff', X + 6, Y + 12, 1, 4);
        f('#e8f0ff', X + 9, Y + 13, 1, 3);
      }
    }
}
hook(
  'drawOverlays',
  'v3.120: tunnels down, lit passages up, bones in the…',
  dov10 =>
    function (c) {
      dov10(c);
      if (IM && /^wd\d+$/.test(IM.id)) denArt(c);
    }
);
hook(
  'showOver',
  'v3.120: tunnels down, lit passages up, bones in the…',
  so7 =>
    function (win) {
      so7(win);
      if (win && S.foes && S.foes.some(f => f.kind === 'moonfang') && !S.flags.wolfAlpha) {
        S.flags.wolfAlpha = true;
        const p = $('overP');
        if (p) p.textContent += ' Moonfang, the Pack Alpha, is defeated! Something glints among the bones.';
        saveGame();
      }
    }
);
// #endregion
// #region Moonfang brings the whole pack: she stays big on the left, five wolves to…
/* Moonfang brings the whole pack: she stays big on the left, five wolves to her right */
hook(
  'layoutFoes',
  'v3.120: Moonfang brings the whole pack: she stays big…',
  lf0 =>
    function () {
      lf0();
      const F = S.foes;
      if (!F || F.length < 5 || (F[0].kind !== 'moonfang' && F[0].kind !== 'frogking')) return;
      const pos = [
        [48, 126],
        [110, 70],
        [148, 78],
        [110, 100],
        [148, 108],
        [110, 130],
      ];
      F.forEach((f, i) => {
        const m = MON[f.kind];
        f.s = i === 0 ? 4 : 2;
        f.bx = pos[i][0];
        f.by = pos[i][1];
        f.ax = f.bx;
        f.ay = Math.round(f.by - (m.h * f.s) / 2);
      });
    }
);
// #endregion
// #region the cave mouth on the world map
/* the cave mouth on the world map */
const T_DEN = 25;
ENTRANCES.add(T_DEN);
TILE_NAME[T_DEN] = 'The Wolf Den';
hook(
  'genWorld',
  'v3.120: the cave mouth on the world map',
  gw3 =>
    function (seed, opt) {
      const G = gw3(seed, opt);
      if (seed !== WSEED) return G;
      const { x, y } = DEN_AT;
      G.tiles[y * WT + x] = T_DEN;
      G.lands.push({ id: 'wolfden', name: 'The Wolf Den', x: (x + 0.5) * TS, y: (y + 0.5) * TS });
      return G;
    }
);
function drawDenMouth(c, X, Y) {
  const f = (col, x, y, w = 1, h = 1) => {
    c.fillStyle = col;
    c.fillRect(X + x, Y + y, w, h);
  };
  for (let y = 5; y < 16; y++) {
    const hw = y < 9 ? Math.round(Math.sqrt(Math.max(0, 25 - (9 - y) ** 2))) : 5;
    f('#2a1e14', 8 - hw - 1, y, hw * 2 + 2, 1);
    f('#0e0a08', 8 - hw, y, hw * 2, 1);
  }
  f('#000000', 5, 10, 6, 6);
  f('#5a4a3a', 2, 14, 3, 2);
  f('#5a4a3a', 12, 13, 3, 3);
  f('#8a7a6a', 2, 14, 1, 1);
  f('#8a7a6a', 13, 13, 1, 1);
  f('#e8e0c8', 4, 15, 4, 1);
  f('#e8e0c8', 3, 14, 1, 2);
  f('#e8e0c8', 8, 15, 1, 1);
  f('#e8e0c8', 11, 15, 3, 1);
}
hook(
  'buildWorld',
  'v3.120: the cave mouth on the world map',
  bw11 =>
    function () {
      bw11();
      if (!tex || !WORLD) return;
      const P = PAD / TS,
        X = (DEN_AT.x + P) * TS,
        Y = (DEN_AT.y + P) * TS;
      for (const T of [tex, tex2]) if (T) drawDenMouth(T.getContext('2d'), X, Y);
      if (worldMini) {
        const m = worldMini.getContext('2d');
        m.fillStyle = '#0e0a08';
        m.fillRect(DEN_AT.x, DEN_AT.y, 1, 1);
      }
    }
);
hook(
  'mapUpdate',
  'v3.120: the cave mouth on the world map',
  mu3 =>
    function (dt) {
      mu3(dt);
      const w = S.world;
      if (!w || S.scene !== 'map' || S.cut || S.paused || w.camping) return;
      const f = S.flags || {};
      if ((f.ship && f.ship.boarded) || (f.boat && f.boat.boarded)) return;
      if (WORLD.at(Math.floor(w.x / TS), Math.floor(w.y / TS)) === T_DEN) {
        if (!w.denLock) {
          w.denLock = true;
          w.moving = false;
          enterInterior('wd1');
        }
      } else w.denLock = false;
    }
);
// #endregion
// #region v3.114: Croakmire Fen, a walkable swamp in the southern bay, home to frogs…
/* v3.114: Croakmire Fen, a walkable swamp in the southern bay, home to frogs and nothing but frogs */
BGS.swamp = { sky: ['#3a4a3a', '#8a9a7a'], far: '#2a3a24', g: ['#4a5a30', '#1e2a14'], spk: ['#6a7a3a', '#2a3a1a'] };
{
  const FROG = o => {
    const m = Object.assign({ spd: 1, scale: 4, bg: 'swamp', absorb: 'water', weak: ['ice'], steals: 1 }, o);
    m.h = m.map.length;
    m.w = Math.max(...m.map.map(r => r.length));
    return m;
  };
  const FR = [
    '..ww....ww..',
    '.wewG..Gwew.',
    '.GggggggggG.',
    'Ggsggggggsgg',
    'GggyyyyyyggG',
    'Ggyyyyyyyygg',
    '.GGggGGggGG.',
    'GG.G....G.GG',
  ];
  const BIG = [
    '...ww....ww...',
    '..wewG..Gwew..',
    '.GggggggggggG.',
    'Gggsggggggsggg',
    'GgggyyyyyygggG',
    'GggyyyyyyyyggG',
    'Gggyyyyyyyyggg',
    '.GGgggGGgggGG.',
    'GG.GG....GG.GG',
  ];
  MON.bogfrog = FROG({
    name: 'Bog Frog',
    hp: 2600,
    exp: 80,
    gil: 50,
    steal: ['antidote', 'potion'],
    drop: [{ id: 'antidote', ch: 0.25 }],
    atk: [
      { name: 'Tongue Lash', lo: 260, hi: 320, w: 3, col: '#e88ad0' },
      { name: 'Mud Leap', lo: 300, hi: 360, w: 1, col: '#7a5a3a' },
    ],
    pal: { g: '#6a7a2a', G: '#3a4a1a', s: '#4a3a1a', y: '#c8c070', e: '#1b1012', w: '#ffffff' },
    map: FR,
  });
  MON.dartfrog = FROG({
    name: 'Poison Dart Frog',
    hp: 1600,
    exp: 70,
    gil: 55,
    spd: 1.5,
    scale: 3,
    weak: ['fire'],
    steal: ['antidote'],
    drop: [{ id: 'antidote', ch: 0.5 }],
    atk: [
      { name: 'Toxic Touch', lo: 180, hi: 220, w: 2, col: '#5ab8f2', st: 'poison', ch: 0.5 },
      { name: 'Warning Colors', lo: 120, hi: 150, w: 1, all: true, type: 'mag', col: '#ff9a2a' },
    ],
    pal: { b: '#2a8af0', B: '#1a4ab0', k: '#101018', e: '#1b1012', w: '#ffffff' },
    map: ['.ww....ww.', 'wewb..bwew', 'bbbbbbbbbb', 'bkbbkbbkbb', 'bbbkbbkbbb', '.BbbBBbbB.', 'BB.B..B.BB'],
  });
  MON.bullfrog = FROG({
    name: 'Giant Bullfrog',
    hp: 4600,
    exp: 160,
    gil: 110,
    spd: 0.9,
    scale: 5,
    steal: ['potion', 'ether'],
    drop: [{ id: 'potion', ch: 0.35 }],
    atk: [
      { name: 'Belly Slam', lo: 380, hi: 460, w: 2, col: '#c8c070' },
      { name: 'Bellow', lo: 220, hi: 260, w: 1, all: true, type: 'mag', col: '#a8c8a0' },
      { name: 'Tongue Lash', lo: 300, hi: 360, w: 2, col: '#e88ad0' },
    ],
    pal: { g: '#4a7a2a', G: '#2a4a1a', s: '#2a3a12', y: '#e8e070', e: '#1b1012', w: '#ffffff' },
    map: BIG,
  });
  MON.frogking = FROG({
    name: 'Frog King',
    hp: 9000,
    exp: 600,
    gil: 500,
    spd: 1,
    scale: 5,
    steal: ['ether', 'potion'],
    drop: [
      { id: 'ether', ch: 0.6 },
      { id: 'potion', ch: 0.6 },
    ],
    atk: [
      { name: 'Royal Croak', lo: 300, hi: 360, w: 2, all: true, type: 'mag', col: '#ffd34a' },
      { name: 'Crown Crush', lo: 520, hi: 620, w: 1, col: '#ffe14a' },
      { name: 'Tongue Lash', lo: 340, hi: 400, w: 2, col: '#e88ad0' },
    ],
    pal: {
      c: '#ffd34a',
      r: '#d8283a',
      g: '#3a8a3a',
      G: '#1e5a1e',
      s: '#5a3a8a',
      y: '#f0e8a0',
      e: '#1b1012',
      w: '#ffffff',
    },
    map: ['....c.cc.c....', '....crrrrc....', ...BIG],
  });
  CUTS.frog = { n: 'Frog Legs', v: 60, from: ['bogfrog', 'dartfrog', 'bullfrog', 'frogking'] };
  for (const k of CUTS.frog.from) CUT_OF[k] = 'frog';
}
ENC[T_SWAMP] = [
  ['bogfrog'],
  ['bogfrog', 'bogfrog'],
  ['dartfrog', 'dartfrog'],
  ['dartfrog', 'bogfrog', 'dartfrog'],
  ['bullfrog'],
  ['toad', 'bogfrog'],
  ['bullfrog', 'bogfrog'],
  ['bogfrog', 'bogfrog', 'bogfrog'],
  ['frogking', 'bogfrog', 'bogfrog'],
];
hook(
  'encPool',
  'v3.120: v3.114: Croakmire Fen, a walkable swamp in the…',
  ep9 =>
    function (t) {
      if (t !== T_SWAMP) return ep9(t);
      const base = ENC[T_SWAMP].filter(f => f[0] !== 'frogking' || Math.random() < 0.35);
      let pool = base.slice();
      if (isNight())
        pool = pool.concat([
          ['bullfrog', 'bogfrog'],
          ['toad', 'toad'],
          ['bogfrog', 'bogfrog', 'bogfrog'],
        ]);
      const w = wxType();
      if (w === 'rain' || w === 'storm')
        pool = pool.concat([['toad'], ['toad', 'bogfrog'], ['dartfrog', 'dartfrog', 'dartfrog']]);
      return pool;
    }
);
hook(
  'landBg',
  'v3.120: v3.114: Croakmire Fen, a walkable swamp in the…',
  lb0 =>
    function (b) {
      const r = lb0(b);
      if (!S || S.battleReturn !== 'map' || !S.world || !WORLD || !WORLD.at) return r;
      const f = S.flags || {};
      if ((f.ship && f.ship.boarded) || (f.boat && f.boat.boarded)) return r;
      return WORLD.at(Math.floor(S.world.x / TS), Math.floor(S.world.y / TS)) === T_SWAMP ? 'swamp' : r;
    }
);
// #endregion
// #region v3.127: every fight in the fen is six frogs
/* v3.127: every fight in the fen is six frogs */
const FEN_SIX = () => {
  const B = 'bogfrog',
    D = 'dartfrog',
    G = 'bullfrog',
    w = wxType(),
    wet = w === 'rain' || w === 'storm';
  const forms = [
    [B, B, B, B, B, B],
    [B, B, D, B, B, D],
    [D, D, D, D, D, D],
    [G, B, B, G, B, B],
    [G, D, D, G, D, D],
    [B, D, G, B, D, G],
    [G, G, B, B, B, B],
  ];
  if (wet) forms.push([D, D, D, D, D, D], [D, B, D, B, D, B]);
  if (isNight()) forms.push([G, G, G, B, B, B]);
  return Math.random() < 0.08 ? ['frogking', B, B, D, B, B] : pick(forms).slice();
};
hook(
  'encounter',
  'v3.120: v3.127: every fight in the fen is six frogs',
  en9 =>
    function (kind) {
      try {
        const w = S.world,
          f = S.flags || {};
        if (w && !(f.ship && f.ship.boarded) && !(f.boat && f.boat.boarded) && tileAt(w.x, w.y) === T_SWAMP)
          kind = FEN_SIX();
      } catch (e) {
        errNote(e, 66);
      }
      return en9(kind);
    }
);
// #endregion
// #region carve the fen out of the southern bay when the world is generated
/* carve the fen out of the southern bay when the world is generated */
hook(
  'genWorld',
  'v3.120: carve the fen out of the southern bay when the…',
  gw0 =>
    function (seed, opt) {
      const G = gw0(seed, opt);
      if (seed !== WSEED) return G;
      const T = G.tiles,
        inR = (x, y) => x >= 44 && x <= 62 && y >= 48 && y <= 56,
        water = t => t === T_DEEP || t === T_SHAL;
      const st = 52 * WT + 53;
      if (!water(T[st])) return G;
      const seen = new Set([st]),
        q = [st];
      while (q.length) {
        const k = q.pop(),
          x = k % WT,
          y = (k / WT) | 0;
        T[k] = T_SWAMP;
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const X = x + dx,
            Y = y + dy,
            K = Y * WT + X;
          if (!inR(X, Y) || seen.has(K) || !water(T[K])) continue;
          seen.add(K);
          q.push(K);
        }
      }
      G.swamp = { x0: 44, y0: 48, x1: 62, y1: 56 };
      return G;
    }
);
// #endregion
// #region a boat left in the bay is moved out to open water
/* a boat left in the bay is moved out to open water */
hook(
  'buildWorld',
  'v3.120: a boat left in the bay is moved out to open…',
  bw9 =>
    function () {
      bw9();
      const bt = S && S.flags && S.flags.boat;
      if (!bt || bt.x == null || !WORLD) return;
      const tx = Math.floor(bt.x / TS),
        ty = Math.floor(bt.y / TS);
      if (WORLD.at(tx, ty) !== T_SWAMP) return;
      for (let r = 1; r < 20; r++)
        for (let dy = -r; dy <= r; dy++)
          for (let dx = -r; dx <= r; dx++) {
            if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
            if (WORLD.at(tx + dx, ty + dy) === T_DEEP) {
              bt.x = (tx + dx + 0.5) * TS;
              bt.y = (ty + dy + 0.5) * TS;
              if (bt.boarded && S.world) {
                S.world.x = bt.x;
                S.world.y = bt.y;
              }
              return;
            }
          }
    }
);
if (WORLD) buildWorld(); /* the first world was built before the fen existed */
// #endregion
// #region v3.113: St. Joseph holding the Christ Child, in a white lily garden,…
/* v3.113: St. Joseph holding the Christ Child, in a white lily garden, mirroring Mary and her roses on the other side of the church door */
const LILY_BEDS = [
    [24, 15],
    [22, 15],
    [22, 14],
  ],
  JOSEPH_AT = [23, 15];
{
  const b2 = MAPS.coralhaven.build;
  MAPS.coralhaven.build = function () {
    const g = b2.call(this);
    for (const [x, y] of [...LILY_BEDS, JOSEPH_AT]) g[y][x] = '`';
    return g;
  };
}
function lilyGardenArt(c) {
  const f = (col, x, y, w = 1, h = 1) => {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
    },
    T = CT;
  for (const [tx, ty] of [...LILY_BEDS, JOSEPH_AT]) {
    const X = tx * T,
      Y = ty * T;
    f('#5aa848', X, Y, T, T);
    f('#7a5a3a', X, Y + T - 3, T, 3);
    f('#9a7a52', X, Y + T - 3, T, 1);
    f('#6a4a2a', X, Y + 3, T, 10);
  }
  const lily = (X, Y) => {
    f('#ffffff', X, Y, 3, 2);
    f('#e8ecf0', X, Y + 1, 1, 1);
    f('#ffffff', X + 1, Y - 1, 1, 1);
    f('#ffe14a', X + 1, Y + 1, 1, 1);
    f('#f0f4e0', X + 1, Y + 2, 1, 1);
  };
  const bed = (X, Y, s) => {
    /* strap leaves */ f('#2a6a2a', X + 1, Y + 6, 14, 7);
    f('#3a8a34', X + 2, Y + 5, 12, 7);
    for (const [x, y, hh] of [
      [2, 4, 7],
      [5, 2, 9],
      [8, 3, 8],
      [11, 2, 9],
      [13, 4, 7],
    ]) {
      f('#4aa040', X + x, Y + y, 1, hh);
      f('#2a6a2a', X + x + 1, Y + y + 2, 1, hh - 2);
    }
    const fl = [
      [1, 4],
      [6, 2],
      [11, 3],
      [3, 8],
      [9, 7],
      [12, 9],
      [6, 10],
    ];
    fl.forEach(([x, y], i) => {
      if ((i + s) % 7 === 6) {
        f('#d8f0c0', X + x + 1, Y + y, 1, 2);
        return;
      }
      lily(X + x, Y + y);
    });
  };
  for (const [tx, ty] of LILY_BEDS) bed(tx * T, ty * T, tx + ty);
  const X = JOSEPH_AT[0] * T,
    Y = JOSEPH_AT[1] * T;
  /* a lily at each side of the pedestal, like Mary's roses */
  f('#2a6a2a', X, Y + 7, 4, 6);
  lily(X + 1, Y + 8);
  f('#2a6a2a', X + 12, Y + 7, 4, 6);
  lily(X + 12, Y + 9);
  f('#8a8a9a', X + 3, Y + 9, 10, 4);
  f('#b8b8c8', X + 3, Y + 9, 10, 1);
  f('#6a6a7a', X + 2, Y + 12, 12, 1);
  const jx = X + 4,
    jy = Y - 10;
  /* halo */ f('#ffd34a', jx + 1, jy - 2, 4, 1);
  f('#ffd34a', jx, jy - 1, 1, 1);
  f('#ffd34a', jx + 5, jy - 1, 1, 1);
  /* head, hair and beard */ f('#f4f0e6', jx + 1, jy, 4, 4);
  f('#8a6a44', jx + 1, jy, 4, 1);
  f('#eac8a8', jx + 2, jy + 1, 2, 2);
  f('#8a6a44', jx + 1, jy + 3, 4, 2);
  f('#a8845a', jx + 2, jy + 4, 2, 1);
  /* robe and brown mantle */ f('#f4f0e6', jx + 1, jy + 5, 4, 13);
  f('#e0dcd0', jx + 3, jy + 10, 1, 8);
  f('#8a6a3a', jx, jy + 5, 1, 13);
  f('#8a6a3a', jx + 1, jy + 5, 1, 4);
  f('#a8845a', jx, jy + 5, 1, 1);
  f('#6a8a5a', jx + 2, jy + 12, 1, 5);
  f('#8a6a3a', jx + 1, jy + 17, 4, 1);
  f('#5a3a1a', jx + 2, jy + 18, 2, 1);
  /* the lily staff in his right hand */ f('#c8a060', jx - 1, jy + 1, 1, 15);
  f('#eac8a8', jx - 1, jy + 8, 1, 1);
  lily(jx - 2, jy - 1);
  f('#4aa040', jx, jy + 2, 1, 1);
  /* the Christ Child on his left arm */ f('#ffd34a', jx + 5, jy + 3, 3, 1);
  f('#ffd34a', jx + 4, jy + 4, 1, 1);
  f('#ffd34a', jx + 8, jy + 4, 1, 1);
  f('#c89a5a', jx + 5, jy + 4, 3, 1);
  f('#eac8a8', jx + 5, jy + 5, 3, 2);
  f('#ffffff', jx + 5, jy + 7, 3, 4);
  f('#eac8a8', jx + 8, jy + 7, 1, 1);
  f('#e8e8f0', jx + 5, jy + 10, 3, 1);
  f('#eac8a8', jx + 5, jy + 11, 1, 1);
  /* Joseph's arm cradling him */ f('#8a6a3a', jx + 4, jy + 9, 4, 2);
  f('#eac8a8', jx + 7, jy + 9, 1, 1);
}
hook(
  'drawOverlays',
  'v3.120: v3.113: St. Joseph holding the Christ Child, in…',
  dov7 =>
    function (c) {
      dov7(c);
      if (IM && IM.id === 'coralhaven') lilyGardenArt(c);
    }
);
MAPS.coralhaven.npcs.push({
  x: JOSEPH_AT[0],
  y: JOSEPH_AT[1],
  mon: 'blank',
  talk: () => [
    'A white statue of St. Joseph stands among the lilies, holding the Christ Child in the crook of his arm.',
    'In his other hand is a staff that has burst into a white lily. Someone keeps the garden weeded and watered.',
  ],
});
// #endregion
// #region v3.116.2: a cobblestone path from Coralhaven's main walkway to the church door
/* v3.116.2: a cobblestone path from Coralhaven's main walkway to the church door */
{
  const b3 = MAPS.coralhaven.build;
  MAPS.coralhaven.build = function () {
    const g = b3.call(this);
    for (let x = 16; x <= 25; x++) if (g[16][x] === 'g') g[16][x] = 's';
    if (g[15][25] === 'g') g[15][25] = 's';
    return g;
  };
  MAPS.coralhaven.grid = null;
}
// #endregion
// #region v3.112: press and hold Exit (touch ring or command panel) to cast it at…
/* v3.112: press and hold Exit (touch ring or command panel) to cast it at once, no second tap needed */
{
  let LP = null,
    eatClick = null;
  const HOLD = 550;
  const exitBtn = e => {
    const b = e.target.closest && e.target.closest('button[data-a="exit"]');
    return b && (tRing.contains(b) || cmdEl.contains(b)) && !b.disabled && !b.classList.contains('dis') ? b : null;
  };
  const stop = () => {
    if (!LP) return;
    clearTimeout(LP.t);
    LP.b.classList.remove('holding');
    LP = null;
  };
  document.addEventListener(
    'pointerdown',
    e => {
      const b = exitBtn(e);
      if (!b || S.scene === 'battle') return;
      stop();
      b.classList.add('holding');
      LP = {
        b,
        x: e.clientX,
        y: e.clientY,
        t: setTimeout(() => {
          const B = LP && LP.b;
          stop();
          if (!B || !exitOk() || !exitReady()) return;
          eatClick = B;
          setTimeout(() => {
            if (eatClick === B) eatClick = null;
          }, 800);
          try {
            navigator.vibrate && navigator.vibrate(35);
          } catch (_) {
            errNote(_, 67);
          }
          if (!tRing.hidden) closeRing();
          castExit();
        }, HOLD),
      };
    },
    true
  );
  document.addEventListener(
    'pointermove',
    e => {
      if (LP && Math.hypot(e.clientX - LP.x, e.clientY - LP.y) > 14) stop();
    },
    true
  );
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) document.addEventListener(ev, stop, true);
  document.addEventListener(
    'click',
    e => {
      if (eatClick && eatClick.contains(e.target)) {
        e.stopImmediatePropagation();
        e.preventDefault();
        eatClick = null;
      }
    },
    true
  );
  document.addEventListener(
    'contextmenu',
    e => {
      if (exitBtn(e)) e.preventDefault();
    },
    true
  );
}
// #endregion
