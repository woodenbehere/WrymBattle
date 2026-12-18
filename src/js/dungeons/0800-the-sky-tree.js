/* ---------- v3.115: the Sky Tree — a giant tree north-east of Thornwick that climbs into the clouds. Twenty floors of boughs
   joined by vines, nothing but birds (every one drops Harpy Wings), and the Harpy Queen nesting at the top. ---------- */
const SKY_AT = { x: 22, y: 35 };
// #region the new birds
/* the new birds */
{
  const B = o => {
    const m = Object.assign({ spd: 1.3, scale: 4, bg: 'skytree', steals: 1, weak: ['thunder'] }, o);
    m.h = m.map.length;
    m.w = Math.max(...m.map.map(r => r.length));
    return m;
  };
  MON.skhawk = B({
    name: 'Bough Hawk',
    hp: 2600,
    exp: 140,
    gil: 100,
    spd: 1.6,
    steal: ['potion', 'ether'],
    drop: [{ id: 'potion', ch: 0.3 }],
    atk: [
      { name: 'Talon Dive', lo: 360, hi: 440, w: 3, col: '#ffffff' },
      { name: 'Wing Buffet', lo: 200, hi: 250, w: 1, all: true, type: 'mag', col: '#c8e8a0' },
    ],
    pal: { b: '#8a5a2a', B: '#5a3a1a', w: '#f0e8d8', e: '#1b1012', y: '#ffd34a' },
    map: [
      'B............B',
      'bB....bb....Bb',
      'bbB..bwwb..Bbb',
      '.bbbbwewwbbbb.',
      '..bbbwwwwbbb..',
      '....bwwwwb....',
      '.....bwwb.....',
      '......yy......',
      '.....y..y.....',
    ],
  });
  MON.skowl = B({
    name: 'Hollow Owl',
    hp: 3200,
    exp: 150,
    gil: 110,
    spd: 1,
    weak: ['fire'],
    steal: ['ether'],
    drop: [{ id: 'ether', ch: 0.3 }],
    atk: [
      { name: 'Silent Talon', lo: 340, hi: 420, w: 3, col: '#ffffff' },
      { name: 'Hypnotic Stare', lo: 160, hi: 200, w: 1, type: 'mag', col: '#ffd34a', st: 'confuse', ch: 0.35 },
    ],
    pal: { o: '#8a7a5a', O: '#5a4a30', w: '#f0e8d0', y: '#ffd34a', e: '#1b1012', k: '#d8a040' },
    map: [
      'O........O',
      'OOooooooOO',
      'ooyyooyyoo',
      'oyeyooyeyo',
      'ooyyokyyoo',
      'oowwwwwwoo',
      'Oowwwwwwoo',
      '.oowwwwoo.',
      '..kk..kk..',
    ],
  });
  MON.skroc = B({
    name: 'Sky Roc',
    hp: 5200,
    exp: 240,
    gil: 170,
    spd: 1.1,
    scale: 5,
    steal: ['hipotion'],
    drop: [{ id: 'hipotion', ch: 0.35 }],
    atk: [
      { name: 'Crushing Talons', lo: 440, hi: 520, w: 3, col: '#ffffff' },
      { name: 'Hurricane Wings', lo: 260, hi: 320, w: 1, all: true, type: 'mag', col: '#bfefff' },
    ],
    pal: { r: '#c88a3a', R: '#8a5a1a', w: '#ffffff', e: '#1b1012', y: '#ffd34a', c: '#f0d8a0' },
    map: [
      'RR............RR',
      'rRR....cc....RRr',
      'rrRR..cecc..RRrr',
      'rrrRRcccccRRRrrr',
      '.rrrrrcccccrrrr.',
      '..rrrrcccccrrr..',
      '....rrcccccrr...',
      '.....rrcccrr....',
      '......yy.yy.....',
    ],
  });
  const hq = MON.harpy;
  MON.harpyqueen = B({
    name: 'Harpy Queen',
    hp: 26000,
    exp: 4200,
    gil: 3200,
    spd: 1.5,
    scale: 6,
    weak: ['thunder'],
    steal: ['elixir'],
    drop: [{ id: 'elixir', ch: 1 }],
    atk: [
      { name: 'Royal Talons', lo: 700, hi: 800, w: 3, col: '#ffffff' },
      {
        name: 'Queen’s Shriek',
        lo: 320,
        hi: 380,
        w: 1,
        all: true,
        type: 'mag',
        col: '#e88ad0',
        st: 'confuse',
        ch: 0.3,
      },
      { name: 'Gale of the Crown', lo: 440, hi: 520, w: 1, all: true, type: 'mag', col: '#bfefff' },
      { name: 'Skyfall Dive', lo: 900, hi: 1020, w: 1, col: '#ffd34a' },
    ],
    pal: { ...hq.pal, f: '#b48cff', F: '#6a3aa8', h: '#fff0f8', t: '#ffd34a', y: '#ffd34a', r: '#d8283a' },
    map: ['....y.yy.y....', '....yryyry....', ...hq.map],
  });
}
BGS.skytree = { sky: ['#5a9ae8', '#d8ecf8'], far: '#3a7a2a', g: ['#8a5a2a', '#4a2a14'], spk: ['#a87a44', '#5a3a1a'] };
BGS.skycloud = { sky: ['#7ab0f0', '#ffffff'], far: '#e8f0f8', g: ['#c8a878', '#7a5a3a'], spk: ['#ffffff', '#b89868'] };
const SK_BIRDS = ['harpy', 'skhawk', 'skowl', 'skroc', 'thunderbird'];
const SK_TIERS = [
  {
    p: 'Bough',
    c: '#7ac84a',
    m: 0.8,
    name: 'Lower Boughs',
    pal: {
      f: ['#8a5a2a', '#7a4a22', '#9a6a34'],
      r: ['#1e3a12', '#2e5a1e', '#3e7a28', '#4a8a30', '#142a0c'],
      g: ['#ffe8a0', '#ffffff', '#7ac84a'],
    },
  },
  {
    p: 'Leafy',
    c: '#4aa040',
    m: 1.05,
    name: 'Middle Boughs',
    pal: {
      f: ['#9a6a3a', '#8a5a2a', '#aa7a44'],
      r: ['#245a1a', '#347a24', '#4a9a30', '#5aaa3a', '#1a4a12'],
      g: ['#ffe8a0', '#ffffff', '#9ae86a'],
    },
  },
  {
    p: 'Canopy',
    c: '#a8e070',
    m: 1.35,
    name: 'High Canopy',
    pal: {
      f: ['#a87a4a', '#986a3a', '#b88a54'],
      r: ['#3a7a2a', '#5a9a3a', '#7aba4a', '#8aca5a', '#2a6a1e'],
      g: ['#ffffff', '#ffe8a0', '#c8f0a0'],
    },
  },
  {
    p: 'Cloud',
    c: '#e8f8ff',
    m: 1.75,
    name: 'Cloud Crown',
    pal: {
      f: ['#c8a878', '#b89868', '#d8b888'],
      r: ['#98a8b8', '#b8c8d8', '#d8e4f0', '#eef4fa', '#7a8a9a'],
      g: ['#ffffff', '#ffe14a', '#86e0ff'],
    },
  },
];
SK_TIERS.forEach((T, t) => {
  for (const b of SK_BIRDS) {
    const m = MON[b],
      nm = m.name.split(' ').pop(),
      id = `sk${t}_${b}`;
    MON[id] = {
      ...m,
      name: `${T.p} ${nm}`,
      hp: Math.round(m.hp * T.m),
      exp: Math.round(m.exp * 1.4 * T.m),
      gil: Math.round(m.gil * 1.4 * T.m),
      bg: t === 3 ? 'skycloud' : 'skytree',
      atk: m.atk.map(a => ({
        ...a,
        lo: Math.round(a.lo * (0.75 + 0.3 * T.m)),
        hi: Math.round(a.hi * (0.75 + 0.3 * T.m)),
      })),
      pal: Object.fromEntries(Object.entries(m.pal).map(([k, v]) => [k, tintHex(v, T.c, 0.3)])),
    };
    CUT_OF[id] = 'harpy';
  }
});
CUT_OF.harpyqueen = 'harpy';
// #endregion
// #region the floors
/* the floors */
const SKG = {};
function skyGen(n) {
  if (!SKG[n])
    SKG[n] = caveGen(77001 + n * 97, 20 + ((n * 5) % 7), 14 + ((n * 3) % 4), {
      exit: n === 1,
      tower: true,
      chests: n % 5 === 0 ? 2 : 1,
      saves: n % 5 === 0 || n === 19 ? [0.5] : [],
      rooms: 4,
      alcoves: 2,
      loops: 1,
      fill: 0.3,
    });
  return SKG[n];
}
function makeSkyFloor(n) {
  const r = skyGen(n),
    t = Math.min(3, Math.floor((n - 1) / 5)),
    T = SK_TIERS[t],
    links = {},
    chests = {},
    npcs = [],
    grid = r.grid.map(row => row.slice());
  if (n > 1) {
    const p = skyGen(n - 1);
    links[r.up.x + ',' + r.up.y] = { to: 'sk' + (n - 1), x: p.back.x, y: p.back.y };
  }
  if (n < 20) {
    const q = skyGen(n + 1);
    links[r.down.x + ',' + r.down.y] = { to: 'sk' + (n + 1), x: q.start.x, y: q.start.y };
  } else {
    grid[r.down.y][r.down.x] = 'c';
    chests[r.down.x + ',' + r.down.y] = { item: 'megalixir', n: 1 };
    npcs.push({
      x: r.down.x,
      y: r.down.y,
      mon: 'harpyqueen',
      sc: 1,
      when: () => !S.flags.harpyQueen,
      talk: () => {
        bossFight(
          [
            'A nest the size of a cottage, woven from whole branches and wrapped in cloud.',
            'The Harpy Queen rises from it, her crown flashing, and screams for her guard!',
          ],
          ['harpyqueen', 'sk3_harpy', 'sk3_harpy']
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
    if (!chests[k]) chests[k] = loot[(n * 5 + j * 3) % Math.min(loot.length, 3 + t * 2)];
  });
  const sp = r.spots.slice(0, 4);
  if (n === 1 && sp[0])
    npcs.push({
      x: sp[0].x,
      y: sp[0].y,
      spr: 'elder',
      talk: () => {
        const top = Math.min(15, Math.floor((S.flags.skyMax || 1) / 5) * 5);
        if (top < 5)
          return [
            'Old Druid: Twenty boughs to the clouds, and only birds live up there. Every one of them sheds harpy wings, if that’s what you’re after.',
            'Climb to the fifth bough and I can lift you back up there along the vines.',
          ];
        showDialog(
          [
            `Old Druid: You have climbed to bough ${S.flags.skyMax}. Hold on to the vine; I’ll send you up to bough ${top}.`,
          ],
          () => {
            const g = skyGen(top);
            flash('#9ae86a', 400);
            enterInterior('sk' + top, { x: g.start.x * CT + 8, y: g.start.y * CT + 8 });
          }
        );
        return null;
      },
    });
  const b = k => SK_BIRDS[(n + k * 2) % 5],
    id = k => `sk${t}_${b(k)}`;
  return {
    id: 'sk' + n,
    name: `The Sky Tree · Bough ${n}`,
    dungeon: true,
    pal: T.pal,
    w: grid[0].length,
    h: grid.length,
    entry: { x: r.start.x * CT + 8, y: r.start.y * CT + 8 },
    hello:
      n === 1
        ? 'Inside the Sky Tree. Vines as thick as rope climb toward a sliver of sky far above.'
        : n === 20
          ? 'The crown of the Sky Tree, above the clouds. Something enormous is nesting here.'
          : n % 5 === 1
            ? `Bough ${n}: the ${T.name}.`
            : `Bough ${n} of the Sky Tree.`,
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
      S.flags.skyMax = Math.max(S.flags.skyMax || 0, n);
    },
    ...(n === 1 ? { leave: 'Leave the Sky Tree', out: 'You step out under the roots of the Sky Tree.' } : {}),
  };
}
hook(
  'ensureMap',
  'v3.115: the floors',
  em0 =>
    function (id) {
      if (!MAPS[id] && /^sk\d+$/.test(id || '')) {
        const n = +id.slice(2);
        if (n >= 1 && n <= 20) MAPS[id] = makeSkyFloor(n);
      }
      return em0(id);
    }
);
// #endregion
// #region vines: the way up is a vine ladder, the way down a vine-ringed hole in the bough
/* vines: the way up is a vine ladder, the way down a vine-ringed hole in the bough */
function skyVinesArt(c) {
  const f = (col, x, y, w = 1, h = 1) => {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
    },
    T = CT,
    t = performance.now() / 1000;
  for (let y = 0; y < CASTLE.length; y++)
    for (let x = 0; x < CASTLE[y].length; x++) {
      const ch = CASTLE[y][x];
      if (ch !== 'U' && ch !== 'N') continue;
      const X = x * T,
        Y = y * T,
        P = IM.pal.f;
      f(P[0], X, Y, T, T);
      f(P[1], X, Y + T - 2, T, 2);
      if (ch === 'U') {
        for (const vx of [3, 11]) {
          f('#1e4a14', vx, Y, 0, 0);
          f('#2e6a1e', X + vx, Y - 6, 2, T + 6);
          f('#4a9a30', X + vx, Y - 6, 1, T + 6);
        }
        for (let k = 0; k < 5; k++) f('#5a3a1a', X + 4, Y - 4 + k * 4, 7, 1);
        for (const [lx, ly] of [
          [1, -4],
          [13, 0],
          [1, 6],
          [13, 9],
          [2, 12],
        ]) {
          f('#6ac04a', X + lx, Y + ly, 2, 2);
          f('#9ae86a', X + lx, Y + ly, 1, 1);
        }
        const b = Math.round(Math.sin(t * 3) * 1);
        f('#ffe8a0', X + 7, Y - 9 + b, 2, 1);
        f('#ffe8a0', X + 6, Y - 8 + b, 4, 1);
      } else {
        f('#14240c', X + 2, Y + 3, 12, 9);
        f('#0a1406', X + 4, Y + 5, 8, 5);
        f('#5a3a1a', X + 1, Y + 2, 14, 1);
        f('#5a3a1a', X + 1, Y + 12, 14, 1);
        f('#2e6a1e', X + 7, Y + 4, 2, 9);
        f('#4a9a30', X + 7, Y + 4, 1, 9);
        for (const [lx, ly] of [
          [1, 1],
          [12, 2],
          [0, 11],
          [13, 12],
          [5, 1],
        ]) {
          f('#6ac04a', X + lx, Y + ly, 2, 2);
        }
      }
    }
}
hook(
  'drawOverlays',
  'v3.115: vines: the way up is a vine ladder, the way…',
  dov8 =>
    function (c) {
      dov8(c);
      if (IM && /^sk\d+$/.test(IM.id)) skyVinesArt(c);
    }
);
// #endregion
// #region the Harpy Queen falls
/* the Harpy Queen falls */
hook(
  'showOver',
  'v3.115: the Harpy Queen falls',
  so5 =>
    function (win) {
      so5(win);
      if (win && S.foes && S.foes.some(f => f.kind === 'harpyqueen') && !S.flags.harpyQueen) {
        S.flags.harpyQueen = true;
        const p = $('overP');
        if (p) p.textContent += ' The Harpy Queen is defeated! Her nest holds a treasure.';
        saveGame();
      }
    }
);
// #endregion
// #region the tree on the world map
/* the tree on the world map */
const T_TREE = 22,
  T_TREEB = 23;
BLOCKED.add(T_TREEB);
ENTRANCES.add(T_TREE);
Object.assign(TILE_NAME, { [T_TREE]: 'The Sky Tree', [T_TREEB]: 'The Sky Tree' });
hook(
  'genWorld',
  'v3.115: the tree on the world map',
  gw1 =>
    function (seed, opt) {
      const G = gw1(seed, opt);
      if (seed !== WSEED) return G;
      const T = G.tiles,
        { x, y } = SKY_AT;
      for (let dy = -3; dy <= 0; dy++) for (let dx = -1; dx <= 1; dx++) T[(y + dy) * WT + x + dx] = T_TREEB;
      T[y * WT + x] = T_TREE;
      G.lands.push({ id: 'skytree', name: 'The Sky Tree', x: (x + 0.5) * TS, y: (y + 0.5) * TS });
      return G;
    }
);
let skyTreeSpr = null;
const SKY_SW = 160,
  SKY_SH = 256;
function makeSkyTreeSprite() {
  const W2 = SKY_SW,
    H2 = SKY_SH,
    cv2 = document.createElement('canvas');
  cv2.width = W2;
  cv2.height = H2;
  const c = cv2.getContext('2d');
  /* v3.137: the Cloudspire — a slender, vine-wrapped trunk that climbs straight up into a cloud bank */
  const F = (col, x, y, w = 1, h = 1) => {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
    },
    rnd2 = k => {
      const s = Math.sin(k * 127.1) * 43758.5453;
      return s - Math.floor(s);
    };
  const disc = (cx, cy, r, col, ry) => {
    ry = ry || r;
    c.fillStyle = col;
    for (let yy = -ry; yy <= ry; yy++) {
      const w = Math.round(r * Math.sqrt(Math.max(0, 1 - (yy / ry) ** 2)));
      c.fillRect(cx - w, cy + yy, w * 2 + 1, 1);
    }
  };
  const BASE = 254,
    TOP = 0,
    cxAt = y => 80 + Math.round(Math.sin(y * 0.035) * 2.5),
    hwAt = y => Math.round(4 + ((y - TOP) / (BASE - TOP)) * 6);
  /* roots flaring into the ground */
  for (const [ex, ey] of [
    [58, 252],
    [66, 255],
    [102, 252],
    [94, 255],
  ]) {
    for (let k = 0; k <= 12; k++) {
      const q = k / 12,
        x = Math.round(80 + (ex - 80) * q),
        y = Math.round(240 + (ey - 240) * q);
      F('#3a2818', x - 2, y, 5, 2);
      F('#6a5040', x - 1, y, 3, 1);
    }
  }
  /* the trunk */
  for (let y = TOP + 30; y < BASE; y++) {
    const cx = cxAt(y),
      hw = hwAt(y);
    F('#3a2818', cx - hw - 1, y, hw * 2 + 2, 1);
    F('#6a5040', cx - hw, y, hw * 2, 1);
    F('#8a6a50', cx - hw + 1, y, 2, 1);
    F('#4a3424', cx + hw - 2, y, 2, 1);
    if (rnd2(y) < 0.25) F('#4a3424', cx - hw + 3 + Math.floor(rnd2(y + 9) * Math.max(1, hw * 2 - 6)), y, 1, 2);
  }
  /* the doorway */
  for (let y = 230; y < BASE; y++) {
    const hw = y < 235 ? Math.round(Math.sqrt(Math.max(0, 25 - (235 - y) ** 2))) : 5;
    F('#2a1808', 80 - hw - 1, y, hw * 2 + 2, 1);
    F('#140a04', 80 - hw, y, hw * 2, 1);
  }
  F('#ffb43a', 72, 234, 2, 3);
  F('#fff0a0', 72, 234, 1, 1);
  /* two vines spiralling up the trunk */
  for (const ph of [0, Math.PI])
    for (let y = 20; y < 228; y++) {
      const cx = cxAt(y),
        hw = hwAt(y),
        s = Math.sin(y * 0.07 + ph),
        x = Math.round(cx + s * hw);
      if (Math.cos(y * 0.07 + ph) < -0.2) continue;
      F('#2e6a1e', x, y, 2, 1);
      if (y % 10 === 0) {
        F('#5ab040', x - 2, y, 2, 2);
        F('#4a9a3a', x + 2, y + 2, 2, 1);
      }
    }
  /* leafy ledges where small branches break out */
  const ledge = (y, side, len, r) => {
    const cx = cxAt(y),
      x0 = cx + side * hwAt(y),
      x1 = x0 + side * len;
    for (let k = 0; k <= len; k++) {
      const x = x0 + side * k,
        yy = y - Math.round(k * 0.35);
      F('#3a2818', x, yy, 1, 3);
      F('#6a5040', x, yy, 1, 1);
    }
    const lx = x1,
      ly = y - Math.round(len * 0.35) - 2;
    disc(lx, ly + 2, r, '#143a10', Math.round(r * 0.6));
    disc(lx, ly, r, '#1e5a1a', Math.round(r * 0.6));
    disc(lx - 1, ly - 1, Math.round(r * 0.7), '#2e7a24', Math.round(r * 0.4));
    disc(lx - 2, ly - 2, Math.round(r * 0.4), '#4a9a3a', Math.round(r * 0.25));
  };
  ledge(196, -1, 14, 10);
  ledge(160, 1, 16, 11);
  ledge(124, -1, 15, 10);
  ledge(92, 1, 12, 9);
  ledge(64, -1, 10, 8);
  /* the cloud bank swallowing the top of the spire */
  const cloud = (cx, cy, r) => {
    const ry = Math.round(r * 0.5);
    disc(cx, cy + 3, r, '#9aa8bc', ry);
    disc(cx, cy + 1, r, '#c8d4e2', ry);
    disc(cx - 2, cy - 1, Math.round(r * 0.85), '#e6edf5', Math.round(ry * 0.85));
    disc(cx - 4, cy - 3, Math.round(r * 0.5), '#ffffff', Math.round(ry * 0.5));
  };
  /* v3.138.4: the whole bank sits inside the picture, so it reads as one rounded cloud instead of being sliced at the edges */
  for (const [cx, cy, r] of [
    [24, 44, 16],
    [136, 44, 16],
    [44, 50, 18],
    [116, 50, 18],
    [80, 54, 20],
    [34, 30, 20],
    [126, 30, 20],
    [58, 24, 22],
    [102, 24, 22],
    [80, 22, 26],
    [80, 36, 30],
  ])
    cloud(cx, cy, r);
  /* stray wisps further down */
  for (const [cx, cy, r] of [
    [34, 108, 9],
    [128, 140, 10],
    [44, 178, 7],
  ])
    cloud(cx, cy, r);
  return cv2;
}
const skyTreeXY = () => ({ x: SKY_AT.x * TS + 8 - 80, y: (SKY_AT.y + 1) * TS - SKY_SH + 2 });
const skySprLost = () => {
  try {
    return !skyTreeSpr || skyTreeSpr.getContext('2d').getImageData(80, SKY_SH - 40, 1, 1).data[3] === 0;
  } catch (e) {
    return true;
  }
};
// #endregion
// #region Android can wipe canvases while the app is in the background; repaint the…
/* Android can wipe canvases while the app is in the background; repaint the tree if its picture came back blank */
hook(
  'repaintLost',
  'v3.115: Android can wipe canvases while the app is in…',
  rl0 =>
    function () {
      const r = rl0();
      try {
        if (S.scene !== 'castle' && skyTreeSpr && skySprLost()) {
          skyTreeSpr = null;
          buildWorld();
        }
      } catch (e) {
        errNote(e, 65);
      }
      return r;
    }
);
hook(
  'buildWorld',
  'v3.115: Android can wipe canvases while the app is in…',
  bw10 =>
    function () {
      bw10();
      if (!tex || !WORLD) return;
      skyTreeSpr = makeSkyTreeSprite();
      const q = skyTreeXY();
      for (const T of [tex, tex2])
        if (T) {
          const c = T.getContext('2d');
          c.imageSmoothingEnabled = false;
          c.drawImage(skyTreeSpr, q.x + PAD, q.y + PAD);
        }
      if (worldMini) {
        const m = worldMini.getContext('2d');
        m.fillStyle = '#2e7a24';
        m.fillRect(SKY_AT.x - 1, SKY_AT.y - 5, 3, 5);
        m.fillStyle = '#ffffff';
        m.fillRect(SKY_AT.x - 2, SKY_AT.y - 7, 5, 2);
        m.fillStyle = '#ffd34a';
        m.fillRect(SKY_AT.x, SKY_AT.y, 1, 1);
      }
    }
);
// #endregion
// #region walking behind the tree puts the hero behind it
/* walking behind the tree puts the hero behind it */
hook(
  'drawWalker',
  'v3.115: walking behind the tree puts the hero behind it',
  dw1 =>
    function () {
      dw1();
      const w = S.world;
      if (!w || !skyTreeSpr || w.camping || S.isleView) return;
      const f = S.flags || {};
      if ((f.ship && f.ship.boarded) || (f.boat && f.boat.boarded)) return;
      const tx = Math.floor(w.x / TS),
        ty = Math.floor(w.y / TS);
      if (ty >= SKY_AT.y || ty < SKY_AT.y - 16 || Math.abs(tx - SKY_AT.x) > 5) return;
      const Z = S.zoom || 1,
        ox = Math.round(w.x - (Z * W) / 2) - (W / 2 - (Z * W) / 2),
        oy = Math.round(w.y - (Z * H) / 2) - (H / 2 - (Z * H) / 2),
        q = skyTreeXY(),
        sx = q.x - ox,
        sy = q.y - oy;
      ctx.save();
      ctx.beginPath();
      ctx.rect(W / 2 - 10, PY - 22, 20, 25);
      ctx.clip();
      ctx.drawImage(skyTreeSpr, sx, sy);
      ctx.restore();
    }
);
// #endregion
// #region stepping into the doorway
/* stepping into the doorway */
hook(
  'mapUpdate',
  'v3.115: stepping into the doorway',
  mu1 =>
    function (dt) {
      mu1(dt);
      const w = S.world;
      if (!w || S.scene !== 'map' || S.cut || S.paused || w.camping) return;
      const f = S.flags || {};
      if ((f.ship && f.ship.boarded) || (f.boat && f.boat.boarded)) return;
      if (WORLD.at(Math.floor(w.x / TS), Math.floor(w.y / TS)) === T_TREE) {
        if (!w.treeLock) {
          w.treeLock = true;
          w.moving = false;
          enterInterior('sk1');
        }
      } else w.treeLock = false;
    }
);
if (WORLD) buildWorld();
// #endregion
