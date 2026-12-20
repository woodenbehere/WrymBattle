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
