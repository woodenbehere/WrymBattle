/* ---------- Deepdelve Mine, Ironhold and the airship Aurora ---------- */
Object.assign(MON, {
  crawler: {
    name: 'Deep Crawler',
    hp: 4200,
    exp: 230,
    gil: 170,
    spd: 1.2,
    scale: 4,
    bg: 'deep',
    weak: ['fire'],
    absorb: null,
    steals: 2,
    steal: ['hipotion', 'potion'],
    drop: [{ id: 'hipotion', ch: 0.25 }],
    atk: [
      { name: 'Mandibles', lo: 460, hi: 540, w: 3, col: '#ffffff' },
      { name: 'Acid Spit', lo: 380, hi: 460, w: 1, type: 'mag', col: '#a8f05a' },
    ],
    pal: { A: '#4a2a5a', a: '#8a5aa0', e: '#ff5a3a', l: '#2a1a2a' },
    map: [
      '..aa............',
      '.AaAa...........',
      'AeaaAAaAAaAAaA..',
      'AaaaaaaaaaaaaaaA',
      '.AAaAAaAAaAAaAA.',
      '.l.l.l.l.l.l.l..',
      'l.l.l.l.l.l.l.l.',
    ],
  },
  mole: {
    name: 'Burrow Mole',
    hp: 5000,
    exp: 250,
    gil: 190,
    spd: 0.95,
    scale: 4,
    bg: 'deep',
    weak: ['water'],
    absorb: null,
    steals: 2,
    steal: ['hipotion', 'ether'],
    drop: [{ id: 'ether', ch: 0.15 }],
    atk: [
      { name: 'Claw', lo: 480, hi: 560, w: 3, col: '#ffffff' },
      { name: 'Tremor', lo: 260, hi: 320, w: 1, all: true, col: '#a8987a' },
    ],
    pal: { M: '#3a2a1e', m: '#7a5a3e', e: '#1b1012', n: '#f0a8a8', N: '#c87a7a', c: '#e8e0c8' },
    map: [
      '...MMMMM....',
      '..MmmmmmM...',
      '.MmemmmmmM..',
      'NnmmmmmmmmM.',
      'NNnmmmmmmmM.',
      '.MmmmmmmmmM.',
      '.MmmmmmmmmM.',
      '..MmmmmmmM..',
      '.cc.M..M.cc.',
      'ccc.....ccc.',
    ],
  },
  spider: {
    name: 'Crystal Spider',
    hp: 4600,
    exp: 270,
    gil: 230,
    spd: 1.35,
    scale: 4,
    bg: 'crystal',
    weak: ['thunder'],
    absorb: 'ice',
    steals: 1,
    steal: ['ether'],
    drop: [{ id: 'ether', ch: 0.25 }],
    atk: [
      { name: 'Fang', lo: 440, hi: 520, w: 3, col: '#ffffff' },
      { name: 'Crystal Web', lo: 240, hi: 300, w: 1, all: true, type: 'mag', col: '#e0c8ff' },
    ],
    pal: { g: '#b48cff', G: '#6a48b0', w: '#f0e8ff', e: '#ff3a6a', l: '#3a2a5a' },
    map: [
      '....w..w......',
      '...gGwgGw.....',
      '..GgggggggG...',
      '.eeGgggggggG..',
      '.GGgggggggGG..',
      'l.l.GGGG.l.l..',
      '.l.l.l.l.l.l..',
      'l..l..l..l..l.',
    ],
  },
  shade: {
    name: 'Gloom Shade',
    hp: 3800,
    exp: 290,
    gil: 210,
    spd: 1.4,
    scale: 4,
    bg: 'deep',
    weak: ['holy', 'fire'],
    absorb: 'thunder',
    steals: 1,
    steal: ['ether', 'hipotion'],
    drop: [{ id: 'ether', ch: 0.3 }],
    atk: [
      { name: 'Drain Touch', lo: 460, hi: 540, w: 3, type: 'mag', col: '#8a7ab8' },
      { name: 'Dread', lo: 260, hi: 320, w: 1, all: true, type: 'mag', col: '#5a4a8a' },
    ],
    pal: { S: '#24203a', s: '#5a548a', e: '#ffd34a' },
    map: [
      '...SSSS...',
      '..SsssssS.',
      '.SseesssS.',
      '.SssssssS.',
      '.SsSssSsS.',
      'SssssssssS',
      'SsSssssSsS',
      '.SssssssS.',
      '.SsSssSsS.',
      '..S.SS.S..',
      '.S..S..S..',
      '....S.....',
    ],
  },
  slug: {
    name: 'Magma Slug',
    hp: 6800,
    exp: 350,
    gil: 270,
    spd: 0.8,
    scale: 4,
    bg: 'magma',
    weak: ['ice', 'water'],
    absorb: 'fire',
    steals: 1,
    steal: ['hipotion', 'elixir'],
    drop: [{ id: 'hipotion', ch: 0.4 }],
    atk: [
      { name: 'Lava Spit', lo: 560, hi: 640, w: 3, type: 'mag', col: '#ff7a2a' },
      { name: 'Magma Wave', lo: 300, hi: 360, w: 1, all: true, type: 'mag', col: '#ffb03a' },
    ],
    pal: { F: '#c84a1a', f: '#ffb03a', e: '#1b1012', l: '#ff7a2a', o: '#5a2a1a' },
    map: [
      '..ff............',
      '.fFFf...........',
      'fFeFFFFFFFFf....',
      'FFFFFFFFFFFFFFf.',
      'FFlFFFlFFFFlFFFf',
      'ooooooooooooooo.',
      '..o...o...o.....',
    ],
  },
  magmaworm: {
    name: 'Magma Worm',
    hp: 26000,
    exp: 3500,
    gil: 4000,
    spd: 1.05,
    scale: 4,
    big: true,
    boss: true,
    bg: 'magma',
    weak: ['ice', 'water'],
    absorb: 'fire',
    steals: 1,
    steal: ['elixir'],
    drop: [],
    atk: [
      { name: 'Crushing Coil', lo: 760, hi: 880, w: 3, col: '#ffffff' },
      { name: 'Magma Breath', lo: 420, hi: 500, w: 2, all: true, type: 'mag', col: '#ff7a2a' },
      { name: 'Tremor', lo: 380, hi: 440, w: 1, all: true, col: '#a8987a' },
    ],
    pal: { W: '#5a160a', w: '#c8401a', e: '#ffd34a', t: '#ffffff', l: '#ffb03a' },
    map: [
      '..WWWW..........',
      '.WwwwwW.........',
      'WweewwwW........',
      'WwwwwwwWW.......',
      'WtwtwwwwW.......',
      '.WtWtWwwwW......',
      '....WwwwwW......',
      '.....WwwwwW.....',
      '......WwwwwW....',
      '.....WwlwwwW....',
      '....WwwwlwwW....',
      '..WWwwwwwwwWWW..',
      '.WwwwwlwwwwwwwW.',
      'WWWWWWWWWWWWWWWW',
    ],
  },
});
for (const k of ['crawler', 'mole', 'spider', 'shade', 'slug', 'magmaworm']) {
  const q = MON[k];
  q.h = q.map.length;
  q.w = Math.max(...q.map.map(r => r.length));
}
Object.assign(BGS, {
  deep: {
    cave: true,
    sky: ['#0e0a14', '#2a2232'],
    far: '#1a1420',
    g: ['#4a4048', '#1c181e'],
    spk: ['#6a5e66', '#3a3238'],
  },
  crystal: {
    cave: true,
    sky: ['#120e24', '#3a2a5a'],
    far: '#241a3a',
    g: ['#4a4060', '#1e1a2a'],
    spk: ['#b48cff', '#5e5478'],
  },
  magma: {
    cave: true,
    sky: ['#1a0806', '#5a1a0a'],
    far: '#2a1010',
    g: ['#5a3a2e', '#1e0c08'],
    spk: ['#7a4a34', '#ff7a2a'],
  },
});
Object.assign(GEAR, {
  dwarfaxe: { name: 'Dwarven Axe', slot: 'weapon', who: ['fighter'], atk: 70, str: 6, price: 24000 },
  shadowedge: { name: 'Shadow Edge', slot: 'weapon', who: ['thief'], atk: 46, spd: 3, price: 19000 },
  runicstaff: { name: 'Runic Staff', slot: 'weapon', who: ['white', 'summoner'], atk: 10, mag: 22, price: 18000 },
  magmarod: { name: 'Magma Rod', slot: 'weapon', who: ['black'], atk: 4, mag: 26, price: 19000 },
  wyrmwhip: { name: 'Dragonbone Whip', slot: 'weapon', who: ['summoner'], atk: 28, mag: 14, price: 18000 },
  adamantshield: { name: 'Adamant Shield', slot: 'shield', who: ['fighter', 'thief'], def: 22, mdef: 8, price: 12000 },
  dwarfhelm: { name: 'Dwarven Helm', slot: 'head', who: ['fighter', 'thief'], def: 16, mdef: 6, price: 9000 },
  adamantarmor: { name: 'Adamant Armor', slot: 'body', who: ['fighter'], def: 40, mdef: 10, price: 20000 },
  ninjagarb: { name: 'Ninja Garb', slot: 'body', who: ['thief'], def: 26, mdef: 10, spd: 2, price: 15000 },
  runicrobe: { name: 'Runic Robe', slot: 'body', who: MAGES, def: 18, mdef: 24, mag: 6, price: 15000 },
  ironring: { name: 'Iron Ring', slot: 'acc', who: ALLC, def: 10, mdef: 4, price: 4000 },
});
Object.assign(SHOPS, {
  dwarfweapon: {
    name: 'Ironhold Forge',
    hello: 'Dwarven steel, folded a hundred times. Nothing finer under the earth.',
    stock: ['dwarfaxe', 'shadowedge', 'runicstaff', 'magmarod', 'wyrmwhip'],
  },
  dwarfarmor: {
    name: 'Ironhold Armory',
    hello: 'Adamant plate and runed robes. Built to outlast you.',
    stock: ['adamantshield', 'dwarfhelm', 'adamantarmor', 'ninjagarb', 'runicrobe', 'ironring'],
  },
});
QUESTS.push(
  {
    id: 'crawlers',
    name: 'Deep Trouble',
    desc: 'Deep Crawlers swarm Deepdelve Mine. Defeat 5.',
    kind: 'crawler',
    n: 5,
    rank: 2,
    rew: { gil: 2500, exp: 1500 },
  },
  {
    id: 'slugs',
    name: 'Molten Menace',
    desc: 'Magma Slugs ooze through the deepest mine levels. Defeat 3.',
    kind: 'slug',
    n: 3,
    rank: 3,
    rew: { gil: 4000, gear: 'ironring' },
  }
);
VMAP.dwarf = [
  '............',
  '............',
  '...hhhh.....',
  '..hhhhhh....',
  '..hseseh....',
  '..bsssbb....',
  '..bbbbbb....',
  '.tbbbbbbt...',
  '.tttttttts..',
  '..tBBBBt....',
  '..pp..pp....',
  '.kkk..kkk...',
];
Object.assign(NPCSPR, {
  dwarf: { pal: VPAL({ h: '#8a8a9a', b: '#8a5a2a', t: '#3a5a8a', B: '#c8902a', p: '#3a3a46' }), map: VMAP.dwarf },
  dwarf2: { pal: VPAL({ h: '#a8703a', b: '#2a1e16', t: '#3e6e3a', B: '#8a6a3a', p: '#4a3a2a' }), map: VMAP.dwarf },
  dwarfelder: { pal: VPAL({ h: '#6a48b0', b: '#f0f0f8', t: '#4a3a6a', B: '#ffd34a', p: '#2a2a3a' }), map: VMAP.dwarf },
  dwarfchief: { pal: VPAL({ h: '#ffd34a', b: '#c8401a', t: '#a82a2a', B: '#ffd34a', p: '#3a2418' }), map: VMAP.dwarf },
  dwarfsmith: { pal: VPAL({ h: '#3a3a46', b: '#e87a2a', t: '#7a4a24', B: '#3a2418', p: '#3a3a46' }), map: VMAP.dwarf },
  dwarfgirl: { pal: VPAL({ h: '#c8401a', b: '#eabf98', t: '#7a48b0', B: '#e8c068', p: '#4a3a5a' }), map: VMAP.dwarf },
});
// #region the Aurora: drawn bow-right, mirrored when flying west
/* the Aurora: drawn bow-right, mirrored when flying west */
const SHIP = {
  pal: {
    p: '#6e4a1e',
    P: '#e8c068',
    q: '#fff3c4',
    r: '#4a3020',
    h: '#3a2418',
    H: '#9a6a34',
    g: '#86e0ff',
    b: '#ffd34a',
    y: '#86e0ff',
    w: '#e8e8f0',
  },
  map: [
    '........pppppppppppppppp........',
    '.....pppPPPPPPPPPPPPPPPPppp.....',
    '....pPPPPqPPPPPPPPqPPPPPPPPp....',
    '...pPPPPPqPPPPPPPPqPPPPPPPPPp...',
    '...pPPPPPqPPPPPPPPqPPPPPPPPPPp..',
    '....pPPPPqPPPPPPPPqPPPPPPPPPp...',
    '.....pppPPPPPPPPPPPPPPPPPPpp....',
    '........pppppppppppppppppp......',
    '..........r...r....r...r........',
    '.w........r...r....r...r.....b..',
    'www.hhhhhhhhhhhhhhhhhhhhhhhhhbbb',
    '.w..hHHHHHHHHHHHHHHHHHHHHHHHHHb.',
    '.w..hHgHHHgHHHgHHHgHHHgHHHHHHh..',
    '....hHHHHHHHHHHHHHHHHHHHHHHHHh..',
    '.....hhHHHHHHHHHHHHHHHHHHHHhh...',
    '.......hhhhhhhhhhhhhhhhhhhhh....',
    '..........yy....yy....yy........',
  ],
};
SHIP.h = SHIP.map.length;
SHIP.w = 32;
function drawShip(c, cx, by, sc, flip, lit) {
  const s = sc || 1,
    ox = Math.round(cx - (SHIP.w * s) / 2),
    oy = Math.round(by - SHIP.h * s),
    spin = Math.floor(S.t * 12) % 2;
  for (let j = 0; j < SHIP.h; j++) {
    const row = SHIP.map[j];
    for (let i = 0; i < row.length; i++) {
      let ch = row[i];
      if (i < 3 && j >= 9 && j <= 12) {
        ch = '.';
        if (
          spin
            ? (i === 1 && j !== 12) || j === 10
            : ((i === 0 || i === 2) && (j === 9 || j === 11)) || (i === 1 && j === 10)
        )
          ch = 'w';
      }
      if (ch === '.') continue;
      if (ch === 'y' && !lit) continue;
      let col = SHIP.pal[ch];
      if (ch === 'y' || ch === 'g') col = Math.floor(S.t * 3) % 2 ? '#bff4ff' : '#86e0ff';
      c.fillStyle = col;
      c.fillRect(ox + (flip ? SHIP.w - 1 - i : i) * s, oy + j * s, s, s);
    }
  }
}
function drawParkedShip() {
  const sh = S.flags && S.flags.ship;
  if (!sh || sh.boarded || sh.x == null) return;
  const w = S.world,
    sx = Math.round(sh.x - w.x + W / 2),
    sy = Math.round(sh.y - w.y + PY);
  if (zOff(sx, sy, 40)) return;
  ctx.fillStyle = 'rgba(0,0,0,.28)';
  ell(ctx, sx, sy + 1, 12, 2.5);
  drawShip(ctx, sx, sy - 2 + Math.round(Math.sin(S.t * 1.6)), 1, sh.flip, false);
}
const LAND_OK = t => !BLOCKED.has(t) && !ENTRANCES.has(t) && t !== T_PORT;
const delveOpen = () => !!(S.flags.key && S.flags.wyrm2);
function delveBarred() {
  const f = S.flags,
    need = [];
  if (!f.key)
    need.push(
      f.ogre
        ? 'report the Hill Ogre’s defeat to King Aldous'
        : 'complete King Aldous’s quest: slay the Hill Ogre in the hills'
    );
  if (!f.wyrm2) need.push('defeat Frostfang atop Frostfang Peak');
  return [
    'Heavy timbers bar the mouth of Deepdelve Mine. A royal notice is nailed across them:',
    '“Sealed by order of King Aldous. None may enter until the realm’s champions have proven themselves.”',
    'Still to do: ' + need.join(', and ') + '.',
  ];
}

function landShip() {
  const w = S.world,
    sh = S.flags.ship;
  if (!sh || !sh.boarded) return;
  if (!canLand())
    return say(
      overIsle()
        ? 'A howling wind off the Tower of Aether shoves the Aurora away. She cannot land on the isle.'
        : 'No open ground below. Fly over grass, sand, forest or hills to land.'
    );
  w.x = (Math.floor(w.x / TS) + 0.5) * TS;
  w.y = (Math.floor(w.y / TS) + 0.5) * TS;
  Object.assign(sh, { boarded: false, x: w.x, y: w.y, lock: true, flip: w.face < 0 });
  w.danger = Math.max(w.danger, 10);
  w.townLock = true;
  say('The Aurora settles gently onto the ground. Walk back aboard to fly again.');
  renderMenu();
  saveGame();
}
function placeShip() {
  const d = WORLD.delve,
    ok = t => [T_GRASS, T_SAND, T_FOREST, T_HILLS, T_DESERT].includes(t);
  let best = null;
  if (d)
    for (let r = 2; r <= 8 && !best; r++)
      for (let dy = r; dy >= -r && !best; dy--)
        for (let dx = -r; dx <= r; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
          if (ok(WORLD.at(d.x + dx, d.y + dy))) {
            best = { x: d.x + dx, y: d.y + dy };
            break;
          }
        }
  const p = best ? { x: (best.x + 0.5) * TS, y: (best.y + 0.5) * TS } : { x: WORLD.start.x, y: WORLD.start.y };
  S.flags.ship = { found: true, x: p.x, y: p.y, boarded: false, lock: false, flip: false };
}

// #endregion
// #region five generated floors, built together so their stairs can point at each other
/* five generated floors, built together so their stairs can point at each other */
const DD_PAL = {
  dd1: {
    f: ['#6e5a44', '#5e4c38', '#86705a'],
    r: ['#2a2018', '#4a3c30', '#5e4c3e', '#6a5848', '#2a2018'],
    g: ['#ffd34a', '#fff3c4', '#c8902a'],
  },
  dd2: {
    f: ['#4a4060', '#3e3652', '#5e5478'],
    r: ['#1e1a2a', '#3a3250', '#4a4266', '#564c78', '#1e1a2a'],
    g: ['#b48cff', '#f0e8ff', '#6a48b0'],
  },
  dd3: {
    f: ['#6a7488', '#5a6478', '#8a94a8'],
    r: ['#22262f', '#3e4658', '#4e586c', '#5a6478', '#22262f'],
    g: ['#86e0ff', '#e8f8ff', '#3a8ab8'],
    slab: true,
  },
  dd4: {
    f: ['#3e5a4e', '#344c42', '#5a7a66'],
    r: ['#18221e', '#2e3e36', '#3c5046', '#486050', '#18221e'],
    g: ['#7ae8c8', '#e8fff8', '#2a9a7a'],
  },
  dd5: {
    f: ['#5a3a2e', '#4a2e24', '#7a4a34'],
    r: ['#1e0c08', '#3e1e16', '#56281c', '#6a3424', '#1e0c08'],
    g: ['#ff7a2a', '#ffd34a', '#c83a0a'],
  },
  ironhold: {
    f: ['#4a4652', '#3e3a46', '#5a5664'],
    r: ['#1e1e26', '#3a3a46', '#4a4a5a', '#56566a', '#1e1e26'],
    g: ['#86e0ff', '#e8f8ff', '#3a8ab8'],
  },
};
// #endregion
// #region DD_SPEC: see ../data/0360-dd-spec.js
/* DD_SPEC: see ../data/0360-dd-spec.js */
const DD = {};
(function buildDeep() {
  for (const sp of DD_SPEC) DD[sp.id] = caveGen(sp.seed, sp.w, sp.h, sp.o);
  DD_SPEC.forEach((sp, i) => {
    const r = DD[sp.id],
      links = {},
      chests = {},
      lore = {},
      npcs = [];
    const above = i > 0 ? DD[DD_SPEC[i - 1].id] : null,
      below = i < DD_SPEC.length - 1 ? DD[DD_SPEC[i + 1].id] : null;
    if (above) links[r.up.x + ',' + r.up.y] = { to: DD_SPEC[i - 1].id, x: above.back.x, y: above.back.y };
    links[r.down.x + ',' + r.down.y] = below
      ? { to: DD_SPEC[i + 1].id, x: below.start.x, y: below.start.y }
      : { to: 'ironhold', x: 16, y: 23 };
    r.chests.forEach((k, j) => {
      chests[k] = sp.chest[j % sp.chest.length];
    });
    (r.tablets || []).forEach((k, j) => {
      lore[k] = sp.lore[j];
    });
    const spots = r.spots.slice(),
      take = near => {
        const want = Math.round(r.depth * near);
        spots.sort((p, q) => Math.abs(p.d - want) - Math.abs(q.d - want));
        const s = spots.shift();
        for (let k = spots.length - 1; k >= 0; k--)
          if (Math.abs(spots[k].x - s.x) < 3 && Math.abs(spots[k].y - s.y) < 3) spots.splice(k, 1);
        return s;
      };
    if (sp.id === 'dd1') {
      const k = take(0),
        d = take(0.08);
      DD.lift = { x: d.x, y: d.y };
      npcs.push(
        {
          x: k.x,
          y: k.y,
          spr: 'dwarf',
          talk: () =>
            S.flags.worm
              ? [
                  'Kellin: You brought down Gravemaw? The road to Ironhold is open again!',
                  'Kellin: Tell the King that Kellin’s still keeping watch up here.',
                ]
              : [
                  'Kellin: Hold! Surface folk, down in Deepdelve? I’m Kellin, scout of Ironhold.',
                  'Kellin: Gravemaw, an Earth Dragon, woke in the deep and collapsed every tunnel around our city. My people are trapped down there, King and Queen with them.',
                  'Kellin: Ironhold lies at the bottom of the mine, six levels down. The dragon coils at the bottom of the fifth. They say it hates water.',
                ],
        },
        {
          x: d.x,
          y: d.y,
          spr: 'dwarfsmith',
          talk: () => {
            if (!S.flags.ironhold)
              return [
                'Dorn: This is the lift down to Ironhold. The winch is worked from the bottom, and nobody down there answers.',
                'Dorn: Make it to the city and we can ride up and down whenever you like.',
              ];
            return [
              'Dorn: The city’s winch is working again, thanks to you.',
              'Dorn: Step onto the lift and pull the lever. It goes down to Ironhold and to any level you’ve already reached.',
            ];
          },
        }
      );
    }
    if (sp.id === 'dd4') {
      const h = take(0.7);
      npcs.push({
        x: h.x,
        y: h.y,
        spr: 'dwarfgirl',
        when: () => !S.flags.hildeDone,
        talk: () => {
          S.flags.hildeDone = true;
          S.bag.ironring = (S.bag.ironring || 0) + 1;
          saveGame();
          return [
            'Hilde: Oh, thank the stone! I’m Hilde, a crystal-cutter from Ironhold.',
            'Hilde: The spores put me to sleep, and when I woke the shades had taken my pack and the Earth Dragon had sealed the way home.',
            'Hilde: Take my Iron Ring. It’s all I have left. I’ll follow your trail back down.',
            'Received the Iron Ring!',
          ];
        },
      });
    }
    if (sp.id === 'dd5')
      npcs.push({
        x: r.down.x,
        y: r.down.y,
        mon: 'earthicon',
        sc: 2,
        when: () => !S.flags.worm,
        talk: () => {
          bossFight(
            [
              'The cavern floor splits open. Rocks rain from the ceiling.',
              'Gravemaw, the Earth Dragon, heaves itself out of the stone, coiled across the only way down to Ironhold!',
            ],
            ['earthwyrm']
          );
          return null;
        },
      });
    MAPS[sp.id] = {
      id: sp.id,
      name: sp.name,
      dungeon: true,
      pal: DD_PAL[sp.id],
      w: sp.w,
      h: sp.h,
      entry: { x: r.start.x * CT + 8, y: r.start.y * CT + 8 },
      hello: sp.hello,
      build: () => r.grid.map(row => row.slice()),
      links,
      chests,
      lore,
      enc: sp.enc,
      npcs,
      ...(i === 0 ? { leave: 'Leave the mine', out: 'You climb out into the sea wind of the northern cape.' } : {}),
    };
  });
})();

// #endregion
// #region Ironhold, the dwarf city on the sixth level
/* Ironhold, the dwarf city on the sixth level */
const IRON_LORE = {
  '10,7': ['A mural: silver airships sail above the clouds, trailing the banners of the Sky Folk.'],
  '12,7': ['A mural: a great fire dragon tears through the sky fleet. Ships fall burning into the sea.'],
  '21,7': [
    'A mural: one ship, the Aurora, dives down a shaft of light into the earth. Dwarves seal the stone behind her.',
  ],
  '23,7': [
    'A mural: a dwarf holds a glowing heart of stone before a wall of rubble. Above, the ship rises into a clear sky.',
    'Carved beneath it: “When the sky is clear of fire, let the heart of the deep set her free.”',
  ],
};
MAPS.ironhold = {
  id: 'ironhold',
  name: 'Ironhold',
  dynamic: true,
  pal: DD_PAL.ironhold,
  w: 34,
  h: 26,
  entry: { x: 16 * CT + 8, y: 23 * CT + 8 },
  hello: 'Ironhold, city of the dwarves. Forges glow and hammers ring under a vault of stone.',
  lore: IRON_LORE,
  rubble: [
    'A wall of fused stone seals the old Sky Road. Through a crack you glimpse a great wooden hull, and a faint blue glow.',
    'Dwarven powder has only scorched it.',
  ],
  onEnter() {
    if (!S.flags.ironhold) {
      S.flags.ironhold = true;
    }
  },
  build() {
    const g = gridFill(this.w, this.h, 'R'),
      set = (x, y, c) => {
        if (x >= 0 && y >= 0 && x < this.w && y < this.h) g[y][x] = c;
      },
      rect = (x0, y0, x1, y1, c) => {
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, c);
      };
    rect(9, 1, 24, 5, 'y');
    for (let x = 15; x <= 18; x++) set(x, 0, 'j');
    rect(16, 6, 17, 7, 'y');
    if (!S.flags.blasted) {
      set(16, 7, 'X');
      set(17, 7, 'X');
    }
    rect(2, 8, 31, 23, 'y');
    for (const x of [10, 12, 21, 23]) set(x, 7, 'M');
    for (const x of [4, 7, 27, 30]) set(x, 7, 'G');
    for (const [x, y] of [
      [9, 1],
      [24, 1],
      [9, 5],
      [24, 5],
    ])
      set(x, y, 'G');
    for (const [x, y] of [
      [9, 17],
      [10, 17],
      [9, 18],
      [10, 18],
    ])
      set(x, y, 'V');
    this.buildings = [
      { x: 3, y: 9, w: 5, h: 5, door: 5, roof: '#5a5a6a', wall: '#a89a88', sign: 'weapon' },
      { x: 9, y: 9, w: 5, h: 5, door: 11, roof: '#3a5a8a', wall: '#a89a88', sign: 'armor' },
      { x: 20, y: 9, w: 5, h: 5, door: 22, roof: '#3e6e3a', wall: '#a89a88', sign: 'item' },
      { x: 26, y: 9, w: 5, h: 5, door: 28, roof: '#8a6a3a', wall: '#a89a88', sign: 'inn' },
      { x: 3, y: 15, w: 5, h: 4, door: 5, roof: '#6a48b0', wall: '#9a8c7a', sign: 'magic' },
      { x: 13, y: 16, w: 8, h: 5, door: 16, roof: '#a82a2a', wall: '#b8a890', sign: 'guild' },
      { x: 24, y: 16, w: 5, h: 4, door: 26, roof: '#a8402a', wall: '#9a8c7a', sign: 'dojo' },
    ];
    rect(2, 1, 8, 6, 'y');
    rect(25, 1, 31, 6, 'y');
    set(5, 7, 'y');
    set(28, 7, 'y');
    this.buildings.push(...IRON_HOUSES);
    for (const b of this.buildings) {
      for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) set(x, y, 'H');
      set(b.door, b.y + b.h - 1, 'd');
    }
    set(16, 24, 'U');
    return g;
  },
  links: { '16,24': { to: 'dd5', x: 0, y: 0 } },
  doors: {
    '5,13': { shop: 'dwarfweapon' },
    '11,13': { shop: 'dwarfarmor' },
    '22,13': { shop: 'item' },
    '28,13': { inn: true },
    '5,18': { house: ['A dwarf family’s home. The smell of mushroom stew drifts out.'] },
    '16,20': { to: 'ironhall' },
    '26,19': { house: ['A crystal-cutter’s workshop. Half-finished gems sparkle on every bench.'] },
  },
  npcs: [
    { x: 16, y: 5, ship: true, when: () => !S.flags.shipUp, talk: () => null },
    {
      x: 15,
      y: 10,
      spr: 'dwarfelder',
      talk: () =>
        S.flags.blasted
          ? [
              'Elder Thrain: Seren would be proud. The Aurora flies again!',
              'Elder Thrain: Her skystone engine never tires. She will carry you over sea and mountain alike.',
            ]
          : [
              'Elder Thrain: Sit, sit. You will want to hear the tale of the Aurora.',
              'Elder Thrain: Five hundred years ago the Sky Folk sailed above the clouds in ships of oak and skystone.',
              'Elder Thrain: They came down the Sky Road, a great shaft from the northern cape, to trade with Ironhold.',
              'Elder Thrain: Then the Ember Dragon woke and burned their fleet out of the sky. One ship escaped: the Aurora, flown by Captain Seren.',
              'Elder Thrain: Seren brought her down the Sky Road, and our forefathers sealed the shaft behind her so the dragon would never find her.',
              'Elder Thrain: Her last words were, “Wake her when the sky is clear of fire.” And now you tell me the Ember Dragon is dead…',
              'Elder Thrain: Then the time has come. Their Majesties will want to thank you themselves. The Royal Hall is just south of here.',
            ],
    },
    {
      x: 18,
      y: 9,
      spr: 'dwarfchief',
      talk: () => {
        const f = S.flags;
        if (f.blasted)
          return [
            'Forgemaster Brannoc: Did you see her fly? Straight up the old Sky Road!',
            'Forgemaster Brannoc: The Aurora waits up top, beside Deepdelve Mine. Gorrim’s lift will take you up.',
          ];
        if (!f.audience)
          return [
            'Forgemaster Brannoc: You’re the ones who broke Gravemaw? Hammers and anvils, the whole city owes you!',
            'Forgemaster Brannoc: King Durgan and Queen Sigrun are asking for you. The Royal Hall is the big red-roofed building, south of the plaza.',
          ];
        showDialog(['Forgemaster Brannoc: Stand back, friends. Let’s wake her up!'], blastSequence);
        return null;
      },
    },
    {
      x: 6,
      y: 14,
      spr: 'dwarfsmith',
      wander: [2, 14, 13, 15],
      talk: () => ['Smith Durra: Adamant takes a week at the forge to fold. Worth every gold, mind you.'],
    },
    {
      x: 24,
      y: 15,
      spr: 'dwarf',
      wander: [20, 14, 31, 15],
      talk: () => [
        S.flags.blasted
          ? 'Miner: An airship! I never believed the old stories.'
          : 'Miner: Brannoc has stared at that rubble every day for forty years.',
      ],
    },
    {
      x: 22,
      y: 22,
      spr: 'dwarf2',
      wander: [18, 21, 31, 23],
      talk: () => ['Dwarf: Mind the forge pool. Lava doesn’t care how brave you are.'],
    },
    {
      x: 28,
      y: 15,
      spr: 'dwarfgirl',
      when: () => !!S.flags.hildeDone,
      talk: () => ['Hilde: Home again, thanks to you! My pack is lost, but my head is still on my shoulders.'],
    },
    {
      x: 13,
      y: 22,
      spr: 'dwarf',
      talk: () => [
        'Gorrim: That’s the mine lift beside me. Step on and pull the lever to ride up to the mine entrance.',
        'Gorrim: It stops at every level you’ve reached, too.',
      ],
    },
  ],
};
MAPS.ironhold.links['16,24'] = { to: 'dd5', x: DD.dd5.back.x, y: DD.dd5.back.y };

// #endregion
// #region blasting the Aurora free
/* blasting the Aurora free */
async function blastSequence() {
  const f = S.flags;
  S.cut = true;
  for (const k in keys) keys[k] = false;
  steer = null;
  S.cpos = { x: 16 * CT + 8, y: 10 * CT + 8 };
  S.world.face = 1;
  const scr = (x, y) => ({ x: x - (S.camOff ? S.camOff.x : 0), y: y - (S.camOff ? S.camOff.y : 0) }),
    c0 = { x: 17 * CT, y: 10 * CT + 8 },
    c1 = { x: 17 * CT, y: 4 * CT + 8 };
  await tween(1000, p => {
    const e = p * p * (3 - 2 * p);
    S.cam = { x: c0.x, y: c0.y + (c1.y - c0.y) * e };
  });
  say('Brannoc packs heartfire powder into the rubble and lights the fuse…');
  for (let k = 0; k < 16; k++) {
    const q = scr(17 * CT + rnd(-6, 6), 8 * CT + 4 - k * 0.5);
    part(q.x, q.y, { vx: rnd(-20, 20), vy: rnd(-30, -10), life: 0.4, c: pick(['#ffd34a', '#ff7a2a', '#ffffff']) });
    await sleep(70);
  }
  flash('#ffffff', 700);
  shake();
  f.blasted = true;
  IM.grid = IM.build();
  CASTLE = IM.grid;
  drawCastleTex();
  {
    const q = scr(17 * CT, 7 * CT + 8);
    for (let k = 0; k < 90; k++)
      part(q.x + rnd(-14, 14), q.y + rnd(-6, 6), {
        vx: rnd(-60, 60),
        vy: rnd(-70, 10),
        g: 60,
        life: rnd(0.5, 1.2),
        c: pick(['#a8987a', '#6a5a4a', '#ff7a2a', '#ffd34a', '#c8c0b0']),
        s: 2,
      });
  }
  await sleep(1100);
  shake();
  say('The sealing stone shatters! Deep in the cavern, a skystone engine hums to life…');
  for (let k = 0; k < 30; k++) {
    const q = scr(17 * CT + rnd(-40, 40), 5 * CT + rnd(-8, 10));
    part(q.x, q.y, { vy: rnd(-30, -10), life: rnd(0.6, 1.2), c: pick(['#86e0ff', '#bff4ff', '#ffffff']) });
    await sleep(40);
  }
  await sleep(500);
  await tween(2800, p => {
    S.shipRise = p * p;
    if (Math.random() < 0.5) {
      const q = scr(17 * CT + rnd(-30, 30), 5 * CT + 16 - p * p * 200);
      part(q.x, q.y, { vy: rnd(10, 40), life: 0.6, c: pick(['#86e0ff', '#bff4ff']) });
    }
  });
  f.shipUp = true;
  S.shipRise = 0;
  placeShip();
  say('The Aurora soars up the old Sky Road toward the surface!');
  await tween(900, p => {
    const e = p * p * (3 - 2 * p);
    S.cam = { x: c1.x + (S.cpos.x - c1.x) * e, y: c1.y + (S.cpos.y - c1.y) * e };
  });
  S.cam = null;
  S.cut = false;
  saveGame();
  renderMenu();
  showDialog([
    'Forgemaster Brannoc: HA! Did you see her go? Straight up the Sky Road like she was never asleep!',
    'Forgemaster Brannoc: She’ll be waiting on the surface, beside Deepdelve Mine. Take Gorrim’s lift up.',
    'King Durgan: The Aurora is yours, heroes. Walk aboard and she’ll carry you anywhere under the sky. Fly her well!',
  ]);
}
// #endregion
