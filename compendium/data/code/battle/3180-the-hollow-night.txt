/* ================= v3.273: the Beacon Keeper and the Hollow Night, the two bosses of the Dawn Lantern (story/3170) =================
   The Keeper feels only fire and holy light. The Hollow Night can only be hurt while the lantern burns: it burns for a few
   of the boss's turns, then gutters, and any hero can spend a turn to light it again with the Lantern command. The boss
   also snuffs out one hero's magic at a time; relighting the lantern gives it back.
   S.hollow = { lit: turns of light left, phase: 1 to 3, k: turns since the last snuffing } exists only in that battle. */
// #region the two bosses
Object.assign(MON, {
  beaconkeeper: {
    name: 'Beacon Keeper',
    hp: 620000,
    exp: 24000,
    gil: 12000,
    spd: 1.35,
    scale: 4,
    big: true,
    boss: true,
    bg: 'summit',
    weak: ['fire', 'holy'],
    steals: 0,
    steal: [],
    drop: [{ id: 'megalixir', ch: 1 }],
    atk: [
      { name: 'Lamplighter’s Pike', lo: 5200, hi: 6000, w: 3, col: '#bfefff' },
      { name: 'Two Hundred Winters', lo: 2900, hi: 3500, w: 3, all: true, type: 'mag', col: '#86e0ff' },
      { name: 'Frozen Watch', lo: 1400, hi: 1800, w: 2, type: 'mag', col: '#e8f8ff', st: 'stone', ch: 0.35 },
    ],
    pal: { i: '#a8d8f0', I: '#5a94bc', w: '#eefaff', d: '#23405e', e: '#ffd34a', p: '#6a5a4a' },
    map: [
      '......wwww......',
      '.....wiiiiw.....',
      '.....idddiI.....',
      '.....ieddeI.....',
      '.....iIddII.....',
      '..wwiiiiiiiiww..',
      '.wiiIiiiiiiIiiw.',
      '.iiI.iiIIii.Iii.',
      '.iI..iiiiii..Ii.',
      '.iI..IiiiiI..Ii.',
      '.wi..iIIIIi..iw.',
      '.pp..iiiiii.....',
      '.p...iiIIii.....',
      '.p...iI..Ii.....',
      '.p...iI..Ii.....',
      '.p..wiI..Iiw....',
      '.p..IIII.IIII...',
    ],
  },
  hollownight: {
    name: 'Hollow Night',
    hp: 1500000,
    exp: 90000,
    gil: 60000,
    spd: 1.45,
    scale: 4,
    big: true,
    boss: true,
    bg: 'summit',
    weak: ['holy'],
    steals: 0,
    steal: [],
    drop: [
      { id: 'megalixir', ch: 1 },
      { id: 'megalixir', ch: 1 },
    ],
    /* these are for the bestiary and the auto-battler; hollowAct picks by phase from HOLLOW_ATK */
    atk: [{ name: 'Falling Dark', lo: 2900, hi: 3500, w: 1, all: true, type: 'mag', col: '#6a5ac8' }],
    pal: { k: '#0c0a1c', K: '#1c1838', v: '#3a3270', s: '#e8ecff', m: '#f4e8b0', e: '#ffffff' },
    map: [
      '...m........m...',
      '..mm........mm..',
      '..mm........mm..',
      '...mm.kkkk.mm...',
      '....mkkKKkkm....',
      '.....kKKKKk.....',
      '.....keKKek.....',
      '....kkKKKKkk....',
      '..kkkKkkkkKkkk..',
      '.kkKkkskkkkkKkk.',
      '.kKkkkkkkskkkKk.',
      'kKkk.kkkkkk.kkKk',
      'kkk..kskkkk..kkk',
      'vkv.kkkkkskk.vkv',
      'v.v.kkkskkkk.v.v',
      '...kkkkkkkkkk...',
      '..kkskkkkkkskk..',
      '..kkkkkskkkkkk..',
      '.kk.kkk..kkk.kk.',
    ],
  },
});
for (const k of ['beaconkeeper', 'hollownight']) {
  MON[k].h = MON[k].map.length;
  MON[k].w = Math.max(...MON[k].map.map(r => r.length));
}
Object.assign(CUT_OF, { beaconkeeper: 'salt', hollownight: 'truffle' });
// #endregion
// #region how they look
/* the Beacon Keeper: a lamplighter in armour of ice, his pike in one hand and light behind his visor */
MON_ART.beaconkeeper = (a, C, sh) => {
  const i = C('i'),
    I = C('I'),
    w = C('w'),
    d = C('d'),
    e = C('e'),
    p = C('p');
  /* the pike, with a dead lamp hanging from its hook */
  a.L(
    [
      [1.4, 17],
      [1.4, 0.6],
    ],
    0.55,
    p
  );
  a.B(
    [
      [1.4, 0.8],
      [2.8, -0.2],
      [3.6, 1.2],
    ],
    0.45,
    p
  );
  a.R(2.9, 1.4, 1.5, 2, d);
  a.L(
    [
      [2.9, 1.4],
      [4.4, 1.4],
    ],
    0.3,
    I
  );
  /* a torn cloak, frozen stiff */
  a.P(
    [
      [4.2, 5.4],
      [11.8, 5.4],
      [14, 13.4],
      [12.4, 12.6],
      [11.6, 14.6],
      [10, 13],
      [6, 13],
      [4.4, 14.6],
      [3.8, 12.6],
      [2.4, 13.4],
    ],
    sh(I, -0.45)
  );
  /* legs */
  for (const x of [5.4, 8.8]) {
    a.P(
      [
        [x, 11],
        [x + 2.2, 11],
        [x + 2.4, 16],
        [x - 0.3, 16],
      ],
      I
    );
    a.P(
      [
        [x + 0.3, 11],
        [x + 1.4, 11],
        [x + 1.3, 15.6],
        [x + 0.2, 15.6],
      ],
      i
    );
    a.P(
      [
        [x - 1, 17],
        [x - 0.4, 15.6],
        [x + 2.6, 15.6],
        [x + 2.8, 17],
      ],
      sh(I, -0.2)
    );
    a.E(x + 1, 13.2, 0.9, 0.6, w);
  }
  /* breastplate and belt */
  a.P(
    [
      [4.4, 5.4],
      [11.6, 5.4],
      [11, 10],
      [9.6, 12],
      [6.4, 12],
      [5, 10],
    ],
    I
  );
  a.P(
    [
      [5.2, 5.8],
      [9.6, 5.8],
      [8.6, 10.2],
      [7, 11],
      [5.8, 9.6],
    ],
    i
  );
  a.L(
    [
      [8, 6],
      [8, 11],
    ],
    0.3,
    sh(I, -0.25)
  );
  for (const [x, y] of [
    [6.2, 7],
    [9.8, 7.6],
    [7, 9.4],
  ])
    a.L(
      [
        [x, y],
        [x + 0.9, y + 0.9],
      ],
      0.28,
      w
    );
  a.R(5.2, 10.8, 5.6, 0.9, d);
  a.E(8, 11.2, 0.6, 0.6, e);
  /* arms: one on the pike, one hanging */
  a.B(
    [
      [4.6, 6.6],
      [2.4, 7.8],
      [1.5, 9.6],
    ],
    1.7,
    I
  );
  a.B(
    [
      [4.4, 6.4],
      [2.4, 7.4],
      [1.6, 9],
    ],
    0.8,
    i
  );
  a.B(
    [
      [11.4, 6.6],
      [13.4, 8.6],
      [13.2, 11.4],
    ],
    1.7,
    I
  );
  a.B(
    [
      [11.6, 6.4],
      [13.6, 8.4],
      [13.5, 10.8],
    ],
    0.7,
    i
  );
  a.E(1.5, 9.8, 1.05, 1, sh(i, -0.1));
  a.E(13.2, 11.8, 1.1, 1, sh(i, -0.1));
  /* icicles off the far arm, and spikes on the shoulders */
  for (const [x, y, l] of [
    [12.4, 12.4, 1.8],
    [13.2, 12.6, 2.6],
    [14, 12.2, 1.5],
  ])
    a.P(
      [
        [x - 0.35, y],
        [x + 0.35, y],
        [x, y + l],
      ],
      w
    );
  for (const s of [-1, 1]) {
    a.E(8 + s * 4, 5.8, 1.9, 1.4, i);
    a.P(
      [
        [8 + s * 3, 5],
        [8 + s * 5.4, 2.6],
        [8 + s * 4.8, 5.6],
      ],
      w
    );
    a.P(
      [
        [8 + s * 4.6, 5.4],
        [8 + s * 7, 4.4],
        [8 + s * 5.4, 6.6],
      ],
      sh(i, 0.3)
    );
  }
  /* the helm: a crest of ice, a dark slot, and something still awake in it */
  a.P(
    [
      [5.8, 5.2],
      [5.6, 2],
      [6.6, 0.6],
      [9.4, 0.6],
      [10.4, 2],
      [10.2, 5.2],
      [8, 6],
    ],
    I
  );
  a.P(
    [
      [6.2, 4.8],
      [6.1, 2.2],
      [7, 1],
      [8.4, 1],
      [8, 5.4],
    ],
    i
  );
  a.P(
    [
      [6.4, 1],
      [7, -1],
      [7.7, 0.4],
      [8.3, -1],
      [8.8, 0.4],
      [9.6, -0.8],
      [9.6, 1.1],
    ],
    w
  );
  a.P(
    [
      [6, 2.7],
      [10, 2.7],
      [9.6, 3.9],
      [8, 4.2],
      [6.4, 3.9],
    ],
    d
  );
  for (const x of [7, 9]) {
    a.E(x, 3.3, 0.55, 0.4, e);
    a.dot(x, 3.2, '#ffffff');
  }
  for (const x of [6.6, 7.4, 8.4, 9.3])
    a.P(
      [
        [x - 0.3, 4.9],
        [x + 0.3, 4.9],
        [x, 6.3],
      ],
      w
    );
};
/* the Hollow Night: a cloak with no one in it, a crescent moon for horns, and stars showing through the tears */
MON_ART.hollownight = (a, C, sh) => {
  const k = C('k'),
    K = C('K'),
    v = C('v'),
    s = C('s'),
    m = C('m'),
    e = C('e');
  /* the moon it wears */
  a.B(
    [
      [1.8, 0.4],
      [1.9, 3.4],
      [4.6, 5],
      [8, 5.4],
      [11.4, 5],
      [14.1, 3.4],
      [14.2, 0.4],
    ],
    1.15,
    m
  );
  a.B(
    [
      [2.3, 1.6],
      [2.8, 3.4],
      [5, 4.6],
    ],
    0.4,
    sh(m, 0.6)
  );
  a.B(
    [
      [13.7, 1.6],
      [13.2, 3.4],
      [11, 4.6],
    ],
    0.4,
    sh(m, -0.25)
  );
  /* sleeves, ending in long fingers of dark */
  for (const q of [-1, 1]) {
    const X = x => 8 + q * x;
    a.P(
      [
        [X(2.6), 7.4],
        [X(5.6), 8.4],
        [X(8), 11.6],
        [X(7.6), 13.6],
        [X(6), 13],
        [X(4.6), 11.4],
        [X(3), 11.4],
      ],
      v
    );
    a.P(
      [
        [X(2.6), 7.8],
        [X(5.2), 8.9],
        [X(7.3), 11.8],
        [X(6.2), 12.6],
        [X(4.6), 10.9],
        [X(3), 11],
      ],
      K
    );
    for (const [x, y, dx] of [
      [6.1, 12.8, -0.4],
      [6.9, 13.2, 0],
      [7.6, 13, 0.5],
    ])
      a.B(
        [
          [X(x), y],
          [X(x + dx), y + 1.4],
          [X(x + dx * 2 - 0.3), y + 2.7],
        ],
        0.5,
        k
      );
  }
  /* the cloak, wide and ragged at the hem */
  a.P(
    [
      [5.2, 6.6],
      [10.8, 6.6],
      [12.4, 10],
      [13.6, 16.4],
      [12.4, 15.6],
      [11.8, 18.4],
      [10.4, 16.4],
      [9.2, 18.8],
      [8, 16.8],
      [6.8, 18.8],
      [5.6, 16.4],
      [4.2, 18.4],
      [3.6, 15.6],
      [2.4, 16.4],
      [3.6, 10],
    ],
    v
  );
  a.P(
    [
      [5.6, 7],
      [10.4, 7],
      [11.8, 10.4],
      [12.7, 15.4],
      [11.7, 17],
      [10.4, 15.4],
      [9.2, 17.6],
      [8, 15.6],
      [6.8, 17.6],
      [5.6, 15.4],
      [4.3, 17],
      [3.3, 15.4],
      [4.2, 10.4],
    ],
    K
  );
  /* where it's torn open there is only sky */
  a.P(
    [
      [7.2, 7.4],
      [8.8, 7.4],
      [10.6, 12],
      [10.2, 15],
      [8, 16],
      [5.8, 15],
      [5.4, 12],
    ],
    k
  );
  for (const [x, y] of [
    [5, 9],
    [4.4, 13],
    [11.2, 9.6],
    [11.8, 13.6],
  ]) {
    const q = x < 8 ? -1 : 1;
    a.B(
      [
        [x, y],
        [x + q * 0.5, y + 1.6],
        [x + q * 0.4, y + 3],
      ],
      0.3,
      sh(v, -0.35)
    );
  }
  for (const [x, y, r] of [
    [7.1, 10, 0.55],
    [9.2, 12.4, 0.75],
    [6.7, 13.6, 0.5],
  ]) {
    a.L(
      [
        [x - r, y],
        [x + r, y],
      ],
      0.22,
      s
    );
    a.L(
      [
        [x, y - r],
        [x, y + r],
      ],
      0.22,
      s
    );
    a.dot(x, y, '#ffffff');
  }
  for (const [x, y] of [
    [8.2, 8.7],
    [8.9, 10.3],
    [6.3, 11.6],
    [7.8, 11.9],
    [7.6, 14.6],
    [9.4, 14.4],
    [8.6, 13.5],
    [4.4, 11.4],
    [11.5, 11.8],
    [5, 15],
    [12, 15],
  ])
    a.dot(x, y, s);
  /* the hood, deep, with two cold points a long way inside */
  a.P(
    [
      [4.7, 7.8],
      [4.9, 3.6],
      [6.4, 1.6],
      [8, 1],
      [9.6, 1.6],
      [11.1, 3.6],
      [11.3, 7.8],
      [8, 8.8],
    ],
    v
  );
  a.P(
    [
      [5.2, 7.4],
      [5.4, 3.9],
      [6.7, 2.2],
      [8, 1.7],
      [9.3, 2.2],
      [10.6, 3.9],
      [10.8, 7.4],
      [8, 8.4],
    ],
    K
  );
  a.E(8, 5.4, 2.1, 2.5, k);
  for (const x of [7, 9]) {
    a.E(x, 5.1, 0.5, 0.36, sh(v, 0.45));
    a.E(x, 5.1, 0.27, 0.27, e);
  }
};
// #endregion
// #region what the Hollow Night does in each phase
const HOLLOW_ATK = {
  1: [
    { name: 'Hour of the Wolf', lo: 5100, hi: 5800, w: 3, col: '#b4a8ff' },
    { name: 'Falling Dark', lo: 2900, hi: 3500, w: 3, all: true, type: 'mag', col: '#6a5ac8' },
  ],
  2: [
    { name: 'Hour of the Wolf', lo: 5700, hi: 6400, w: 2, col: '#b4a8ff' },
    { name: 'Moonless Tide', lo: 3700, hi: 4300, w: 3, all: true, type: 'mag', col: '#4a6ad8' },
    { name: 'Bad Dream', lo: 1400, hi: 1800, w: 1, all: true, type: 'mag', col: '#e88ad0', st: 'confuse', ch: 0.3 },
  ],
  3: [
    { name: 'Hour of the Wolf', lo: 6200, hi: 7200, w: 2, col: '#b4a8ff' },
    { name: 'Starless', lo: 4300, hi: 5100, w: 4, all: true, type: 'mag', col: '#3a3270' },
    { name: 'Bad Dream', lo: 1800, hi: 2100, w: 1, all: true, type: 'mag', col: '#e88ad0', st: 'confuse', ch: 0.3 },
  ],
};
const HOLLOW_LIGHT = { 1: 5, 2: 4, 3: 4 }; /* how many of its turns the lantern lasts, in each phase */
const HOLLOW_FLOOR = { 1: 2 / 3, 2: 1 / 3, 3: 0 }; /* the HP each phase stops at */
const HOLLOW_LINE = {
  2: 'The Hollow Night opens like a door. The lantern goes out!',
  3: 'The last stars go out. The Hollow Night is all that is left… and the lantern is dark!',
};
// #endregion
// #region the Keeper: only fire and holy light reach him
hook(
  'elemMult',
  'v3.273: the Beacon Keeper feels only fire and holy light',
  em =>
    function (elem, d = S.dragon) {
      if (d && d.kind === 'beaconkeeper' && elem !== 'fire' && elem !== 'holy') return 0;
      return em(elem, d);
    }
);
// #endregion
// #region the lantern in battle
function hollowBegin() {
  for (const h of S.heroes) h.snuff = false;
  S.hollow = S.foes.some(f => f.kind === 'hollownight') ? { lit: HOLLOW_LIGHT[1], phase: 1, k: 0 } : null;
}
BATTLE_START_AFTER.push(hollowBegin);
const inHollow = () => S.scene === 'battle' && !!S.hollow;
function hollowDark(line) {
  S.hollow.lit = 0;
  SND.fx('tick');
  flash('#05030f', 700);
  say(line);
  renderMenu();
}
/* a hero spends their turn lighting it again, which also gives back any magic it snuffed out */
async function relightLantern(h) {
  await castPose(h, '#ffd34a', 420);
  S.hollow.lit = HOLLOW_LIGHT[S.hollow.phase];
  const back = S.heroes.filter(x => x.snuff);
  for (const x of back) x.snuff = false;
  flash('#fff0c0', 500);
  for (let k = 0; k < 34; k++)
    part(LAN_AT.x + rnd(-4, 4), LAN_AT.y - 8, {
      vx: rnd(-70, 70),
      vy: rnd(-70, 20),
      life: rnd(0.4, 0.9),
      c: pick(['#ffd34a', '#fff6d0', '#ff9a3a']),
      s: pick([1, 1, 2]),
    });
  say(
    `${h.name} lights the lantern. The Hollow Night has a shape again!` +
      (back.length ? ` ${back.map(x => x.name).join(' and ')} can use magic again.` : '')
  );
  await sleep(420);
}
hook(
  'doHero',
  'v3.273: the Lantern command, and snuffed-out magic',
  dh =>
    async function (h, kind, id, tg) {
      if (kind === 'lantern') return inHollow() ? relightLantern(h) : undefined;
      if (kind === 'skill' && h.snuff && inHollow() && SK[id] && SK[id].mp) {
        pop(h.x, h.y - 12, 'Snuffed out', 'lbl');
        say(`${h.name}’s magic won’t catch. Light the lantern!`);
        await sleep(350);
        return;
      }
      return dh(h, kind, id, tg);
    }
);
/* a snuffed-out hero can't pay for any spell, so the menus grey them out and the auto-battler passes over them */
hook(
  'mpCost',
  'v3.273: snuffed-out magic',
  mp =>
    function (h, sk) {
      const n = mp(h, sk);
      return n && h && h.snuff && inHollow() ? 9999 : n;
    }
);
/* the Lantern command, which renderMenu puts in the battle menu */
function lanternOpt() {
  const n = S.hollow.lit;
  return opt(
    'lantern',
    n ? 'Lantern' : 'Light lantern',
    n ? 'lit' : null,
    n ? 'Feed the flame so it burns longer' : 'Light it: nothing hurts the Hollow Night in the dark',
    false,
    n ? '' : 'lim'
  );
}
hook(
  'aiChoose',
  'v3.273: automatic heroes light the lantern, and don’t cast snuffed-out magic',
  ai =>
    function (h) {
      if (!inHollow()) return ai(h);
      if (!S.hollow.lit && !S.hollow.going) {
        S.hollow.going = h.key;
        return { kind: 'lantern' };
      }
      const c = ai(h);
      return c && c.kind === 'skill' && h.snuff && SK[c.id] && SK[c.id].mp ? { kind: 'fight' } : c;
    }
);
// #endregion
// #region hurting it: nothing in the dark, and each phase stops the blow that ends it
hook(
  'hitDragon',
  'v3.273: nothing hurts the Hollow Night in the dark',
  hd =>
    function (v, elem, crit) {
      const d = S.dragon;
      if (d && d.kind === 'beaconkeeper' && !elemMult(elem || 'none', d)) {
        pop(DX, DY, 'No effect', 'miss');
        if (!S.noted.keeper) say('It glances off the ice. Only fire and holy light reach the Keeper!');
        S.noted.keeper = 1;
        return;
      }
      if (!d || d.kind !== 'hollownight' || !S.hollow) return hd(v, elem, crit);
      if (!S.hollow.lit) {
        pop(DX, DY, 'Lost in the dark', 'miss');
        if (!S.noted.dark) say('The blow passes through nothing at all. Someone has to light the lantern!');
        S.noted.dark = 1;
        return;
      }
      hd(v, elem, crit);
      const p = S.hollow.phase,
        floor = Math.ceil(d.max * HOLLOW_FLOOR[p]);
      if (p < 3 && d.hp <= floor) {
        d.hp = floor;
        d.dead = false;
        S.hollow.phase = p + 1;
        S.hollow.k = 0;
        S.noted.dark = 0;
        d.charging = false;
        shake();
        banner(p === 1 ? 'Phase 2 · The Moonless Hour' : 'Phase 3 · The Last Hour');
        hollowDark(HOLLOW_LINE[p + 1]);
      }
    }
);
// #endregion
// #region its turns
async function hollowSnuff(d) {
  const casters = S.heroes.filter(h => !h.ko && !h.stone && h.maxmp > 0),
    fresh = casters.filter(h => !h.snuff),
    t = pick(fresh.length ? fresh : casters);
  if (!t) return false;
  banner('Snuff');
  await tween(200, p => (d.dx = 14 * Math.sin(p * Math.PI)));
  for (const h of S.heroes) h.snuff = h === t;
  const walls = S.heroes.filter(h => h.wall > 0);
  for (const h of walls) h.wall = 0;
  for (let k = 0; k < 22; k++)
    part(t.x + rnd(-8, 8), t.y - rnd(0, 18), {
      vy: rnd(-26, -6),
      life: rnd(0.4, 0.9),
      c: pick(['#1c1838', '#3a3270', '#6a5ac8']),
      s: 2,
    });
  pop(t.x, t.y - 14, 'Snuffed out', 'lbl');
  say(`${t.name}’s magic goes out like a candle.${walls.length ? ' The Wall goes with it.' : ''}`);
  renderMenu();
  await sleep(600);
  return true;
}
async function hollowAct(d) {
  const H = S.hollow;
  d.queued = false;
  d.atb = 0;
  if (d.dead || !alive().length) return;
  d.turns++;
  H.k++;
  H.going = null;
  if (H.lit && --H.lit === 0) hollowDark('The lantern gutters, and goes dark.');
  /* the last hour: one turn of warning, then everything; the lantern’s light takes the edge off it */
  if (d.charging) {
    d.charging = false;
    const k = H.lit ? 0.6 : 1;
    banner('The Last Hour');
    flash('#05030f', 900);
    shake();
    await sleep(350);
    for (const h of alive()) hurt(h, rnd(8200, 9000) * k, 'mag');
    await sleep(500);
    return;
  }
  if (H.phase === 3 && d.turns % 5 === 0) {
    d.charging = true;
    banner('');
    say('The Hollow Night breathes in, and keeps breathing in… Defend, or light the lantern!');
    await sleep(700);
    return;
  }
  if (H.k % 4 === 2 && (await hollowSnuff(d))) return;
  const list = HOLLOW_ATK[H.phase];
  let r = Math.random() * list.reduce((s, a) => s + a.w, 0);
  const a = list.find(x => (r -= x.w) <= 0) || list[0];
  if (a.st) return statusAtk(a);
  if (!a.all) return single(a.name, a.lo, a.hi, a.col, 'phys');
  banner(a.name);
  await tween(200, p => (d.dx = 10 * Math.sin(p * Math.PI)));
  shake();
  for (const h of alive()) {
    for (let k = 0; k < 8; k++)
      part(h.x + rnd(-6, 6), h.y - rnd(0, 14), { vx: rnd(-30, 30), vy: rnd(-40, 10), life: 0.45, c: a.col });
    hurt(h, rnd(a.lo, a.hi), 'mag');
  }
  await sleep(500);
}
hook(
  'monsterAct',
  'v3.273: the Hollow Night’s turns',
  ma =>
    async function () {
      const d = S.dragon;
      return d && d.kind === 'hollownight' && S.hollow ? hollowAct(d) : ma.apply(this, arguments);
    }
);
// #endregion
// #region the lantern and the dark, drawn over the battle
const LAN_AT = { x: 160, y: 128 };
let lanCv = {};
/* the lantern itself: a brass cage and cap, with a flame inside while it's lit. Kept once drawn */
function lanternArt(lit) {
  const k = lit ? 'lit' : 'dark';
  if (!lanCv[k])
    lanCv[k] = hrKeep(
      hdPaint(12, 20, {
        out: '#140c14',
        draw: a => {
          const g = '#c89a3a',
            G = '#8a6420';
          a.L(
            [
              [3.4, 5],
              [4, 1.6],
              [8, 1.6],
              [8.6, 5],
            ],
            0.7,
            G
          );
          a.P(
            [
              [2.4, 7],
              [6, 3.6],
              [9.6, 7],
            ],
            g
          );
          a.R(2.8, 7, 6.4, 9, lit ? '#ffb84a' : '#241c34');
          if (lit) {
            a.E(6, 11.8, 2.2, 3.4, '#ffd34a');
            a.E(6, 12.6, 1.2, 2.2, '#fff6d0');
          } else a.E(6, 14.4, 0.7, 0.5, '#7a3a2a');
          for (const x of [2.8, 6, 9.2])
            a.L(
              [
                [x, 7],
                [x, 16],
              ],
              0.5,
              G
            );
          a.R(1.8, 16, 8.4, 2, g);
          a.R(2.6, 18, 6.8, 1, G);
        },
      })
    );
  return hrEnsure(lanCv[k]);
}
hook(
  'battleRender',
  'v3.273: the lantern and the dark',
  br =>
    function (dt) {
      const r = br.apply(this, arguments);
      if (!inHollow()) return r;
      const H = S.hollow,
        { x, y } = LAN_AT,
        fl = 0.9 + 0.1 * Math.sin(S.t * 9) * Math.sin(S.t * 4.3);
      H.dim = (H.dim == null ? 0 : H.dim) + ((H.lit ? 0 : 1) - (H.dim || 0)) * Math.min(1, dt * 4);
      ctx.save();
      /* never bright, even by lantern light */
      ctx.fillStyle = `rgba(6,4,24,${0.42 + 0.32 * H.dim})`;
      ctx.fillRect(-W, -300, W * 3, 900);
      if (H.lit) {
        const R = (70 + H.lit * 12) * fl,
          g = ctx.createRadialGradient(x, y - 8, 2, x, y - 8, R);
        g.addColorStop(0, 'rgba(255,206,120,.5)');
        g.addColorStop(0.5, 'rgba(255,170,80,.2)');
        g.addColorStop(1, 'rgba(255,170,70,0)');
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = g;
        ctx.fillRect(x - R, y - 8 - R, R * 2, R * 2);
        ctx.globalCompositeOperation = 'source-over';
      }
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(lanternArt(!!H.lit), x - 6, y - 19, 12, 20);
      /* a pip for each turn of light left */
      for (let k = 0; k < HOLLOW_LIGHT[H.phase]; k++) {
        ctx.fillStyle = k < H.lit ? '#ffd34a' : '#2a2440';
        ctx.fillRect(x - HOLLOW_LIGHT[H.phase] * 2 + k * 4, y + 3, 3, 2);
      }
      for (const h of S.heroes)
        if (h.snuff && !h.ko) {
          /* a snuffed candle, still smoking */
          const hx = Math.round(h.x),
            hy = Math.round(h.y) - 24;
          ctx.fillStyle = '#0c0a1c';
          ctx.fillRect(hx - 2, hy - 1, 5, 6);
          ctx.fillStyle = '#d8d0f0';
          ctx.fillRect(hx - 1, hy, 3, 4);
          ctx.fillStyle = '#b4a8ff';
          for (let k = 0; k < 3; k++) ctx.fillRect(Math.round(hx + Math.sin(S.t * 3 + k) * 1.4), hy - 2 - k * 2, 1, 1);
        }
      ctx.restore();
      return r;
    }
);
// #endregion
