/* ---------- Frostfang Peak: mountain dungeon ---------- */
Object.assign(MON, {
  harpy: {
    name: 'Frost Harpy',
    hp: 3000,
    exp: 160,
    gil: 120,
    spd: 1.4,
    scale: 4,
    bg: 'mtn',
    weak: ['fire', 'thunder'],
    absorb: null,
    steals: 1,
    steal: ['ether', 'hipotion'],
    drop: [{ id: 'ether', ch: 0.2 }],
    atk: [
      { name: 'Talon', lo: 380, hi: 460, w: 3, col: '#ffffff' },
      { name: 'Gale', lo: 220, hi: 280, w: 1, all: true, type: 'mag', col: '#bfefff' },
    ],
    pal: { f: '#8ab8e8', F: '#3a5a8a', s: '#eabf98', h: '#e8f0ff', e: '#1b1012', t: '#ffd34a' },
    map: [
      'FF..........FF',
      'fFF...hh...FFf',
      'ffFF.hseh.FFff',
      '.ffFFhsshFFff.',
      '..ffFfsssfFff..',
      '...fffssfff...',
      '....ffffff....',
      '.....ffff.....',
      '.....t..t.....',
      '....tt..tt....',
    ],
  },
  crag: {
    name: 'Crag Lizard',
    hp: 3600,
    exp: 180,
    gil: 140,
    spd: 1.1,
    scale: 4,
    bg: 'mtn',
    weak: ['ice', 'water'],
    absorb: null,
    steals: 2,
    steal: ['hipotion', 'potion'],
    drop: [{ id: 'hipotion', ch: 0.2 }],
    atk: [
      { name: 'Bite', lo: 420, hi: 500, w: 3, col: '#ffffff' },
      { name: 'Rock Slide', lo: 240, hi: 300, w: 1, all: true, col: '#a89478' },
    ],
    pal: { c: '#8a7a5a', C: '#5a4a32', e: '#ffd34a', s: '#c8c0b0' },
    map: [
      '......s.s.s.....',
      '..CCCcCcCcCC....',
      '.CecccccccccCC..',
      'CccccccccccccccC',
      '.CccCCccccCCccC.',
      '..C.C...C..C.C..',
      '.CC.CC.CC.CC.CC.',
    ],
  },
  wisp: {
    name: 'Snow Wisp',
    hp: 2200,
    exp: 140,
    gil: 90,
    spd: 1.3,
    scale: 4,
    bg: 'mtn',
    weak: ['fire', 'holy'],
    absorb: 'ice',
    steals: 1,
    steal: ['ether'],
    drop: [{ id: 'ether', ch: 0.3 }],
    atk: [
      { name: 'Chill', lo: 360, hi: 440, w: 2, type: 'mag', col: '#bfefff' },
      { name: 'Hail', lo: 180, hi: 230, w: 1, all: true, type: 'mag', col: '#ffffff' },
    ],
    pal: { w: '#e8f8ff', b: '#a8d8f8', B: '#5a9ad8', e: '#3a5ab0' },
    map: [
      '....ww....',
      '...wbbw...',
      '..wbwwbw..',
      '.wbweewbw.',
      '.wbwwwwbw.',
      '..wbbbbw..',
      '...wbbw...',
      '..w.ww.w..',
      '.w..ww..w.',
      '....w.....',
    ],
  },
  golem: {
    name: 'Rime Golem',
    hp: 6200,
    exp: 300,
    gil: 220,
    spd: 0.8,
    scale: 4,
    bg: 'mtn',
    weak: ['fire'],
    absorb: 'ice',
    steals: 1,
    steal: ['hipotion', 'elixir'],
    drop: [{ id: 'hipotion', ch: 0.4 }],
    atk: [
      { name: 'Ice Fist', lo: 560, hi: 660, w: 3, col: '#bfefff' },
      { name: 'Tremor', lo: 280, hi: 340, w: 1, all: true, col: '#a8b4c8' },
    ],
    pal: { i: '#a8d8f8', I: '#5a8ab8', w: '#e8f8ff', e: '#3a5ab0' },
    map: [
      '....IIIIII....',
      '...IiiiiiiI...',
      '...IieiieiI...',
      '...IiiiiiiI...',
      '..IIIiiiiIII..',
      '.IiiiIiiIiiiI.',
      'IiwiiIiiIiiwiI',
      'Iii.IiiiiI.iiI',
      'Ii..IiiiiI..iI',
      '....IiiiiI....',
      '...IiiI.IiiI..',
      '...Iii...iiI..',
      '..IIII...IIII.',
    ],
  },
  yeti: {
    name: 'Mountain Yeti',
    hp: 5200,
    exp: 260,
    gil: 200,
    spd: 1.05,
    scale: 4,
    bg: 'mtn',
    weak: ['fire'],
    absorb: null,
    steals: 1,
    steal: ['hipotion', 'ether'],
    drop: [{ id: 'hipotion', ch: 0.3 }],
    atk: [
      { name: 'Maul', lo: 520, hi: 620, w: 3, col: '#ffffff' },
      { name: 'Roar', lo: 200, hi: 260, w: 1, all: true, type: 'mag', col: '#e8f0f8' },
    ],
    pal: { F: '#a8a8c0', f: '#f0f0f8', s: '#8a9ab8', e: '#e84040', t: '#ffffff', c: '#3a3a46' },
    map: [
      '....FFFFFF....',
      '...FffffffF...',
      '...FsesseF....',
      '...FssttsF....',
      '..FFfssssfFF..',
      '.FffffffffffF.',
      'FfffFffffFfffF',
      'Fcf.FffffF.fcF',
      'cc..FffffF..cc',
      '....FffffF....',
      '...FffFFffF...',
      '...Fff..ffF...',
      '..FFFF..FFFF..',
    ],
  },
  yetiking: {
    name: 'Yeti Chieftain',
    hp: 14000,
    exp: 1200,
    gil: 800,
    spd: 1,
    scale: 4,
    big: true,
    boss: true,
    bg: 'mtn',
    weak: ['fire'],
    absorb: null,
    steals: 1,
    steal: ['elixir'],
    drop: [],
    atk: [
      { name: 'Crushing Maul', lo: 700, hi: 820, w: 3, col: '#ffffff' },
      { name: 'Avalanche Roar', lo: 380, hi: 460, w: 1, all: true, col: '#e8f0f8' },
      { name: 'Ice Breath', lo: 300, hi: 360, w: 1, all: true, type: 'mag', col: '#bfefff' },
    ],
    pal: { F: '#7a6a5a', f: '#e8dcc8', s: '#6a7a98', e: '#ffd34a', t: '#ffffff', c: '#2a2a34' },
    map: null,
  },
  frosticon: {
    name: 'Frostfang',
    hp: 1,
    scale: 1,
    weak: [],
    pal: { h: '#ffffff', B: '#5a86b8', b: '#d8f0ff', e: '#ff5a8a', t: '#ffffff', m: '#2e4e80', M: '#4a72b0' },
    map: [
      '......hh............',
      '.....hBBh....mm.....',
      '....BeBBBB..mMMm....',
      '...BBBBttB.mMMMMm...',
      '...BBBB...mMMMMMMm..',
      '....BBB..BBBBBBBMMm.',
      '.....BBBBBBBBBBBB.Mm',
      '......BbbbbbbbBB..m.',
      '......BbbbbbbbB.....',
      '.......BB...BB......',
      '......BBB..BBB......',
    ],
  },
});
MON.yetiking.map = MON.yeti.map;
for (const k of ['harpy', 'crag', 'wisp', 'golem', 'yeti', 'yetiking', 'frosticon']) {
  const q = MON[k];
  q.h = q.map.length;
  q.w = Math.max(...q.map.map(r => r.length));
}
Object.assign(BGS, {
  mtn: { sky: ['#5a7ab8', '#d8e8f8'], far: '#8a9ab8', g: ['#d8e0e8', '#8a96a8'], spk: ['#ffffff', '#a8b4c8'] },
  summit: { sky: ['#3a4a8a', '#c8d8f0'], far: '#e8f0f8', g: ['#e8f0f8', '#9aa8bc'], spk: ['#ffffff', '#bfd0e4'] },
});
Object.assign(GEAR, {
  frostward: { name: 'Frost Ward', slot: 'acc', who: ALLC, def: 4, mdef: 10, res: 'ice', price: 6000 },
  climberband: { name: "Climber's Band", slot: 'acc', who: ALLC, def: 4, spd: 3, price: 3000 },
  frostbrand: { name: 'Frostbrand', slot: 'weapon', who: ['fighter'], atk: 60, str: 6, price: 14000 },
  rimecrown: { name: 'Rime Crown', slot: 'head', who: ALLC, def: 12, mdef: 12, mag: 5, price: 10000 },
});
NPCSPR.miner = { pal: VPAL({ h: '#ffd34a', t: '#7a5a3a', p: '#4a4a5a' }), map: VMAP.man };
const ICE = ['#ffffff', '#e8f8ff', '#bfefff', '#86b4f2', '#5a8ab8'];
const MT1 = [
    'RRRRRRRRRRRRRRRRRRRRRRRRRRRRRR',
    'RRRRRRRRRRRRRRRRRRRRRRRRRUmRRR',
    'RRRmmmmmmRRRRRRRRRRRRRRmmmmRRR',
    'RRmmmemmmmRRRRRRRRRRRRmmmmmRRR',
    'RRmmmmmmmmmRRRRRRRRRRmmmmmmRRR',
    'RRRmmcmmmmmmRRRRRRRRmmmmjjmmRR',
    'RRRRmmmmRmmmmmRRRRRmmmmjjjmmRR',
    'RRRRRRRRRRmmmmmmmmmmmmmmjmmmRR',
    'RRRRRRRRRRRmmmmmmmmmmemmmmmRRR',
    'RRRRRRRRRRRRmmmRRRRmmmmmmRRRRR',
    'RRRmmmmmRRRRmmmRRRRRRmmmRRRRRR',
    'RRmmzmmmmRRmmmmRRRRRRmmmRRRRRR',
    'RRmmmmmmmmmmmmRRRRRRmmmmmRRRRR',
    'RRRmmmmmmmmmmRRRRRRmmmcmmRRRRR',
    'RRRRRmmmRRRRRRRRRRmmmmmmmRRRRR',
    'RRRRRmmmRRRRRRRRRmmmmmmRRRRRRR',
    'RRRRRmmmmmmmmmmmmmmmmRRRRRRRRR',
    'RRRRRRmmmmm*mmmmmmmRRRRRRRRRRR',
    'RRRRRRRRRmmmmmmmmRRRRRRRRRRRRR',
    'RRRRRRRRRRRmmmmmRRRRRRRRRRRRRR',
    'RRRRRRRRRRRRmmmRRRRRRRRRRRRRRR',
    'RRRRRRRRRRRRRERRRRRRRRRRRRRRRR',
  ],
  MT2 = [
    'RRRRRRRRRRRRRRRRRRRRRRRRRRRRRR',
    'RRRRRRRRRRRRRRUiRRRRRRRRRRRRRR',
    'RRRRRRRRRRRRRiiiiRRRRRRRiiiiRR',
    'RRRiizRRRRRRRiiiiiRRRRRiiiiiRR',
    'RRiiiiiiRRRRiiIiiiiRRRRiiiiiRR',
    'RRiiciiiiRRiiiiiiiiiRRRRiiiRRR',
    'RRRiiiiiiiiiiiiiIiiiiRRRRiRRRR',
    'RRRRRiiiiiiiiiiiiiiiiiiiiiRRRR',
    'RRRRRRRiiiiIIiiiiiiiiiiiiiRRRR',
    'RRRRRRRRiiiiiiiiiRRRRRRRRRRRRR',
    'RRRRRRRRRRiiiii*iiRRRRRRRRRRRR',
    'RRRRRRRRRRRiiiiiiiiiRRRRRRRRRR',
    'RRRiiiiRRRRRRiiiiiiiiRRRRRRRRR',
    'RRiiiiiiRRRRRRRiiiiiiiiiRRRRRR',
    'RRiiiiiiiiRRRRRRRiiiiiiiiRRRRR',
    'RRRiiiiiiiiRRRRRRRRiiiiiiiRRRR',
    'RRRRRiiiiiiiiiRRRRRRiiiiiRRRRR',
    'RRRRRRRRiiiiiiiiRRRRRiiiRRRRRR',
    'RRRRRRRRRRRiiiiiiiiiiiiRRRRRRR',
    'RRRRRRRRRRRRRiiiiiiiiRRRRRRRRR',
    'RRRRRRRRRRRRRRRiiNiRRRRRRRRRRR',
    'RRRRRRRRRRRRRRRRRRRRRRRRRRRRRR',
  ],
  MT3 = [
    'RRRRRRRRRRRRRRRRRRRRRRRRRR',
    'RRRRRRRRRRiiiiiiRRRRRRRRRR',
    'RRRRRRRRiiiiiiiiiiRRRRRRRR',
    'RRRRRRRiiiiiiiiiiiiRRRRRRR',
    'RRRRRRRiiiiiiiiciiiRRRRRRR',
    'RRRRRRRRiiiiiiiiiiRRRRRRRR',
    'RRRRRRRRRRRiiiiRRRRRRRRRRR',
    'RRRRRRRRRRRRii*RRRRRRRRRRR',
    'RRRRRRRRRRRiiiiiRRRRRRRRRR',
    'RRRRiiiRRRiiiiiiiRRRRRRRRR',
    'RRRiiziiiiiiIiiiiiiRRRRRRR',
    'RRRRiiiiiiiiiiiiiiiiiRRRRR',
    'RRRRRRRRiiiiiiiiiiiiiiiRRR',
    'RRRRRRRRRRRRRiiiiiiiiiiRRR',
    'RRRRRRRRRRRRRRRRiiiiiiRRRR',
    'RRRRRRRRRRRRRRRRRRiNiRRRRR',
    'RRRRRRRRRRRRRRRRRRRRRRRRRR',
    'RRRRRRRRRRRRRRRRRRRRRRRRRR',
  ];
const mtGrid = rows => rows.map(r => r.split(''));
const onSave = () => S.scene === 'castle' && ctileAt(S.cpos.x, S.cpos.y) === '*';
function bossFight(lines, form) {
  showDialog(lines, async () => {
    S.battleReturn = 'castle';
    S.transIn = true;
    for (let i = 0; i < 2; i++) {
      flash('#bfefff', 140);
      await sleep(170);
    }
    startBattle(form);
    flash('#000000', 450);
  });
}
Object.assign(MAPS, {
  mt1: {
    id: 'mt1',
    name: 'Frostfang Trail',
    dungeon: true,
    w: 30,
    h: 22,
    entry: { x: 13 * CT + 8, y: 19 * CT + 8 },
    hello: 'The trail into Frostfang Peak. Cold air spills from the caves.',
    leave: 'Leave the mountain',
    out: 'You climb back down to the foothills.',
    build() {
      return mtGrid(MT1);
    },
    links: { '25,1': { to: 'mt2', x: 17, y: 19 } },
    chests: { '5,5': { item: 'hipotion', n: 2 }, '22,13': { gear: 'mythrilhelm' } },
    enc: [['harpy', 'harpy'], ['crag'], ['crag', 'wisp'], ['wisp', 'wisp', 'wisp'], ['harpy', 'crag']],
    npcs: [
      {
        x: 16,
        y: 17,
        spr: 'miner',
        talk: () => {
          const f = S.flags;
          if (f.pickDone) return ['Brom: Back to work for me. Watch yourselves up top.'];
          if (f.pick) {
            f.pickDone = true;
            S.gil += 2000;
            S.items.hipotion = (S.items.hipotion || 0) + 3;
            saveGame();
            renderMenu();
            return [
              'Brom: My lucky pickaxe! You found it!',
              'Brom: Take this. Every gold I had stashed, and a few potions besides.',
              'Received 2,000 G and 3 Greater Potions!',
            ];
          }
          return [
            'Brom: Thank the stars, travelers! I’m Brom. I mine these caves.',
            'Brom: A Rime Golem chased me off the Icy Ledges and I dropped my lucky pickaxe up there.',
            'Brom: Bring it back and I’ll make it worth your while.',
          ];
        },
      },
    ],
  },
  mt2: {
    id: 'mt2',
    name: 'Icy Ledges',
    dungeon: true,
    snow: true,
    w: 30,
    h: 22,
    entry: { x: 17 * CT + 8, y: 19 * CT + 8 },
    hello: 'The Icy Ledges. Wind howls across the snow.',
    build() {
      return mtGrid(MT2);
    },
    links: { '17,20': { to: 'mt1', x: 25, y: 2 }, '14,1': { to: 'mt3', x: 19, y: 14 } },
    chests: { '4,5': { flag: 'pick', msg: 'Found Brom’s lucky pickaxe! Return it to the miner on the trail.' } },
    enc: [['yeti'], ['golem'], ['harpy', 'harpy', 'harpy'], ['crag', 'crag'], ['wisp', 'golem'], ['yeti', 'wisp']],
    npcs: [
      {
        x: 25,
        y: 6,
        mon: 'yetiking',
        when: () => !S.flags.yeti,
        talk: () => {
          bossFight(
            ['A huge Yeti Chieftain blocks the narrow ledge!', 'It beats its chest and roars.'],
            ['yeti', 'yetiking', 'yeti']
          );
          return null;
        },
      },
      {
        x: 26,
        y: 4,
        spr: 'ranger',
        talk: () => {
          const f = S.flags;
          if (f.climberDone) return ['Kessa: I’m staying put until my legs stop shaking. Good luck at the summit!'];
          f.climberDone = true;
          S.bag.climberband = (S.bag.climberband || 0) + 1;
          saveGame();
          return [
            'Kessa: You beat the Yeti Chieftain?! I’ve been stuck on this ledge for two days!',
            'Kessa: Take my Climber’s Band. It kept me nimble on the ice.',
            'Received the Climber’s Band!',
            'Kessa: The stairs to the summit are at the top of the ledges. Frostfang nests at the very peak.',
          ];
        },
      },
      {
        x: 4,
        y: 14,
        spr: 'elder',
        talk: () => {
          const f = S.flags,
            n = Object.keys(f.lilies || {}).length;
          if (f.hermitDone)
            return ['Hermit Oswin: Frostfang breathes ice. Fire is its bane, and it drinks ice magic like water.'];
          if (n >= 3) {
            f.hermitDone = true;
            S.bag.frostward = (S.bag.frostward || 0) + 1;
            saveGame();
            return [
              'Hermit Oswin: Three Frost Lilies! Their petals hold the mountain’s cold.',
              'Hermit Oswin: I’ve woven them into a charm. Wear it and Frostfang’s ice will bite half as hard.',
              'Received the Frost Ward!',
              'Hermit Oswin: Fire is its bane. And don’t waste ice spells on it.',
            ];
          }
          return [
            'Hermit Oswin: Few climbers make it this far. Fewer come back down.',
            `Hermit Oswin: Bring me three Frost Lilies from these slopes and I’ll make you a charm against the dragon’s breath. (${n} of 3)`,
          ];
        },
      },
    ],
  },
  mt3: {
    id: 'mt3',
    name: 'Frozen Summit',
    dungeon: true,
    snow: true,
    w: 26,
    h: 18,
    entry: { x: 19 * CT + 8, y: 14 * CT + 8 },
    hello: 'The Frozen Summit. Something vast stirs beneath the snow.',
    build() {
      return mtGrid(MT3);
    },
    links: { '19,15': { to: 'mt2', x: 14, y: 2 } },
    chests: { '15,4': { item: 'elixir', n: 1 } },
    enc: [
      ['golem', 'wisp'],
      ['yeti', 'harpy'],
      ['harpy', 'harpy', 'wisp', 'wisp'],
      ['golem', 'golem'],
    ],
    npcs: [
      {
        x: 13,
        y: 2,
        mon: 'frosticon',
        when: () => !S.flags.wyrm2,
        talk: () => {
          bossFight(
            ['The summit shakes. Ice cracks across the stone.', 'Frostfang, the Rime Dragon, rises from the snow!'],
            ['frostwyrm']
          );
          return null;
        },
      },
    ],
  },
});
function drawMtTile(t, tx, ty, f, ch) {
  const r = k => ((((tx * 73856093) ^ (ty * 19349663) ^ (k * 83492791)) >>> 0) % 1000) / 1000,
    snow = IM && IM.snow,
    P = IM && IM.pal;
  const RC = P ? P.r : ['#4a4038', '#5a5048', '#6e6258', '#7a6e62', '#3a322c'],
    GC = P && P.g ? P.g : ['#b48cff', '#f0e8ff', '#6a48b0'];
  const floor = () => {
    if (snow) {
      f('#e8f0f8', 0, 0, 16, 16);
      f('#c8d8e8', (r(1) * 12) | 0, (r(2) * 14) | 0, 4, 1);
      f('#ffffff', (r(3) * 14) | 0, (r(4) * 14) | 0, 2, 1);
    } else if (P) {
      f(P.f[0], 0, 0, 16, 16);
      if (P.slab) {
        f(P.f[1], 0, 0, 16, 1);
        f(P.f[1], 0, 0, 1, 16);
        f(P.f[1], tx % 2 ? 8 : 0, 8, 8, 1);
        f(P.f[2], 1, 1, 6, 1);
      }
      f(P.f[1], (r(1) * 13) | 0, (r(2) * 14) | 0, 3, 2);
      f(P.f[2], (r(3) * 14) | 0, (r(4) * 14) | 0, 2, 1);
    } else {
      f('#8a7a68', 0, 0, 16, 16);
      f('#7a6a58', (r(1) * 13) | 0, (r(2) * 14) | 0, 3, 2);
      f('#a8988a', (r(3) * 14) | 0, (r(4) * 14) | 0, 2, 1);
    }
  };
  const rock = () => {
    f(RC[0], 0, 0, 16, 16);
    f(RC[1], 1, 1, 14, 13);
    f(RC[2], 2, 2, 6, 5);
    f(RC[3], 9, 6, 5, 4);
    f(RC[4], 0, 14, 16, 2);
    if (snow && ch(tx, ty - 1) !== 'R') {
      f('#e8f0f8', 0, 0, 16, 4);
      f('#ffffff', 1, 0, 10, 1);
    }
    if (snow && ch(tx, ty + 1) !== 'R') f('#c8d8e8', 0, 13, 16, 1);
  };
  (Object.prototype.hasOwnProperty.call(MT_TILE, t) ? MT_TILE[t] : MT_TILE._default)?.({
    GC,
    P,
    RC,
    ch,
    f,
    floor,
    r,
    rock,
    snow,
    t,
    tx,
    ty,
  });
}
const MT_TILE = {
  R($k) {
    const { rock } = $k;
    rock();
  },
  m($k) {
    const { floor } = $k;
    floor();
  },
  get i() {
    return this.m;
  },
  y($k) {
    const { P, f, ty } = $k;
    const b = P ? P.f : ['#4a4652', '#3e3a46', '#5a5664'];
    f(b[0], 0, 0, 16, 16);
    f(b[1], 0, 7, 16, 1);
    f(b[1], 0, 15, 16, 1);
    f(b[1], ty % 2 ? 4 : 12, 0, 1, 7);
    f(b[1], ty % 2 ? 10 : 2, 8, 1, 7);
    f(b[2], 1, 0, 5, 1);
    f(b[2], 9, 8, 5, 1);
  },
  G($k) {
    const { GC, f, r, rock } = $k;
    rock();
    {
      const a = (r(5) * 6) | 0;
      f(GC[2], 3 + a, 4, 3, 10);
      f(GC[0], 4 + a, 3, 2, 10);
      f(GC[1], 4 + a, 3, 1, 4);
      f(GC[2], (9 - a / 2) | 0, 7, 3, 7);
      f(GC[0], (10 - a / 2) | 0, 6, 2, 7);
      f(GC[1], (10 - a / 2) | 0, 6, 1, 2);
    }
  },
  M($k) {
    const { f, r, rock } = $k;
    rock();
    f('#2a2a34', 2, 1, 12, 14);
    f('#8a8a9a', 3, 2, 10, 12);
    f('#a8a8b8', 3, 2, 10, 1);
    for (const y of [4, 7, 10])
      for (let x = 4; x < 12; x += 2) if (r(x + y) > 0.3) f('#3a8ab8', x, y, 1 + (r(x * y) > 0.5 ? 1 : 0), 1);
    f('#86e0ff', 7, 12, 2, 1);
  },
  X($k) {
    const { f, floor } = $k;
    floor();
    for (const [x, y, w, h, c] of [
      [0, 6, 7, 6, '#6a5a4a'],
      [5, 2, 7, 8, '#7a6a58'],
      [9, 7, 7, 8, '#5a4a3a'],
      [2, 10, 6, 5, '#8a7a68'],
    ]) {
      f('#2a2018', x, y + h - 1, w, 1);
      f(c, x, y, w, h - 1);
      f('#a8987a', x + 1, y, w - 2, 1);
    }
    f('#ff7a2a', 7, 13, 1, 1);
  },
  O($k) {
    const { f, floor } = $k;
    floor();
    f('#e8d8c0', 7, 8, 3, 7);
    f('#c8b8a0', 9, 8, 1, 7);
    f('#a82a5a', 2, 3, 13, 6);
    f('#e84a8a', 3, 2, 11, 5);
    f('#ffb8d8', 5, 3, 2, 1);
    f('#ffffff', 10, 4, 1, 1);
    f('#ffffff', 6, 5, 1, 1);
    f('#7a1e44', 2, 8, 13, 1);
  },
  V($k) {
    const { ch, f, r, tx, ty } = $k;
    f('#8a1e0a', 0, 0, 16, 16);
    f('#c83a0a', 1, 1, 14, 14);
    for (let k = 0; k < 4; k++) f(k % 2 ? '#ff7a2a' : '#ffb03a', (r(k) * 12) | 0, (r(k + 5) * 12) | 0, 4, 2);
    f('#ffd34a', (r(9) * 12) | 0, (r(10) * 13) | 0, 2, 1);
    for (const [dx, dy, x, y, w, h] of [
      [0, -1, 0, 0, 16, 1],
      [0, 1, 0, 15, 16, 1],
      [-1, 0, 0, 0, 1, 16],
      [1, 0, 15, 0, 1, 16],
    ])
      if (ch(tx + dx, ty + dy) !== 'V') f('#3a1008', x, y, w, h);
  },
  I($k) {
    const { f, floor } = $k;
    floor();
    f('#5a8ab8', 2, 3, 12, 12);
    f('#a8d8f8', 3, 3, 10, 10);
    f('#e8f8ff', 4, 4, 4, 3);
    f('#86b4f2', 10, 9, 3, 3);
  },
  j($k) {
    const { f } = $k;
    f('#1a1820', 0, 0, 16, 16);
    f('#2a2630', 0, 0, 16, 2);
    f('#3a3440', 2, 0, 3, 1);
  },
  e($k) {
    const { f, floor } = $k;
    floor();
    f('#5a8ab8', 5, 6, 3, 8);
    f('#bfefff', 6, 4, 2, 9);
    f('#86b4f2', 9, 8, 3, 6);
    f('#e8f8ff', 10, 7, 1, 5);
  },
  Z($k) {
    const { f, tx, ty } = $k;
    f('#3a2418', 0, 0, 16, 16);
    f('#5a3418', 1, 1, 14, 14);
    for (const y of [2, 7, 12]) {
      f('#3a2418', 1, y + 3, 14, 1);
      for (let x = 2; x < 14; x += 2)
        f(['#a82a2a', '#3a5ab0', '#3e8a46', '#c8902a', '#7a48b0'][(x + y + tx) % 5], x, y, 1 + ((x * ty) % 2), 3);
    }
  },
  A($k) {
    const { f, floor, t } = $k;
    f('#b4ab98', 0, 0, 16, 16);
    f('#9a9282', 0, 0, 16, 1);
    f('#9a9282', 0, 0, 1, 16);
    const g = Math.floor(S.t * 2) % 2 ? '#b48cff' : '#86e0ff';
    f(g, 2, 2, 12, 1);
    f(g, 2, 13, 12, 1);
    f(g, 2, 2, 1, 12);
    f(g, 13, 2, 1, 12);
    f(g, 7, 4, 2, 8);
    f(g, 4, 7, 8, 2);
  },
  U($k) {
    const { P, RC, f, floor, snow } = $k;
    floor();
    for (let k = 0; k < 4; k++) {
      f(RC[1], 2, 13 - k * 3, 12, 1);
      f(snow ? '#d8e0e8' : P ? P.f[2] : '#a89a88', 2, 11 - k * 3, 12, 2);
    }
    f('#ffd34a', 7, 1, 2, 2);
  },
  N($k) {
    const { RC, f, floor } = $k;
    floor();
    f('#1a1610', 2, 2, 12, 12);
    for (let k = 0; k < 3; k++) f(RC[0], 3 + k, 4 + k * 3, 10 - k * 2, 2);
    f('#ffd34a', 7, 13, 2, 2);
  },
  '*'($k) {
    const { f, floor } = $k;
    floor();
    {
      const g = ['#86b4f2', '#bfefff'];
      f(g[0], 4, 2, 8, 1);
      f(g[0], 4, 13, 8, 1);
      f(g[0], 2, 4, 1, 8);
      f(g[0], 13, 4, 1, 8);
      f(g[0], 3, 3, 1, 1);
      f(g[0], 12, 3, 1, 1);
      f(g[0], 3, 12, 1, 1);
      f(g[0], 12, 12, 1, 1);
      f(g[1], 7, 6, 2, 4);
      f(g[1], 6, 7, 4, 2);
      f('#ffffff', 7, 7, 2, 2);
    }
  },
  z($k) {
    const { f, floor, tx, ty } = $k;
    floor();
    if (!(S.flags.lilies || {})[chestKey(tx, ty)]) {
      f('#3a8a4a', 7, 9, 2, 5);
      f('#ffffff', 5, 5, 6, 4);
      f('#bfefff', 6, 4, 4, 6);
      f('#86b4f2', 7, 6, 2, 2);
    }
  },
};
