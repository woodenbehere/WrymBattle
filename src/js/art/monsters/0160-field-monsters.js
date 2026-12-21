/* ---------- field monsters ---------- */
// #region MON: see ../../data/0150-mon.js
/* MON: see ../../data/0150-mon.js */
for (const k in MON) {
  const m = MON[k];
  m.h = m.map.length;
  m.w = Math.max(...m.map.map(r => r.length));
}
Object.assign(MON, {
  goblin: {
    name: 'Goblin',
    hp: 1900,
    exp: 60,
    gil: 55,
    spd: 1.2,
    scale: 4,
    bg: 'plains',
    weak: ['ice'],
    absorb: null,
    steals: 1,
    steal: ['potion', 'ether'],
    drop: [{ id: 'potion', ch: 0.35 }],
    atk: [
      { name: 'Stab', lo: 230, hi: 300, w: 3, col: '#ffffff' },
      { name: 'Rock Toss', lo: 180, hi: 240, w: 1, col: '#a89478' },
    ],
    pal: { g: '#6aa84a', G: '#3e6e2c', e: '#ffd23a', d: '#1b1012', c: '#8a5a34', k: '#c8c8d8' },
    map: [
      '...GGGG.....',
      '..GggggG....',
      '.GgegggeG...',
      'G.gggggg.G..',
      '...gdddg....',
      '..ccccccc...',
      '.gcccccccg.k',
      'g.ccccccc.gk',
      '..ccccccc..k',
      '...gg..gg...',
      '...gg..gg...',
      '..GGG.GGG...',
    ],
  },
  bat: {
    name: 'Dusk Bat',
    hp: 1300,
    exp: 50,
    gil: 35,
    spd: 1.6,
    scale: 4,
    bg: 'forest',
    weak: ['thunder', 'holy'],
    absorb: null,
    steals: 1,
    steal: ['ether'],
    drop: [{ id: 'ether', ch: 0.15 }],
    atk: [
      { name: 'Bite', lo: 180, hi: 240, w: 3, col: '#ffffff' },
      { name: 'Screech', lo: 90, hi: 130, w: 1, all: true, type: 'mag', col: '#b48cff' },
    ],
    pal: { b: '#4a3a6a', B: '#2a1e40', w: '#6a4a8a', e: '#ff4a4a', t: '#ffffff' },
    map: [
      'w.............w',
      'ww....B.B....ww',
      'wwwbBbbbbbBbwww',
      '.wwwbbebebbwww.',
      '..wwbbbbbbbww..',
      '...w.btbtb.w...',
      '......bbb......',
    ],
  },
  scorpion: {
    name: 'Dune Scorpion',
    hp: 2600,
    exp: 110,
    gil: 85,
    spd: 1.05,
    scale: 4,
    bg: 'desert',
    weak: ['ice', 'water'],
    absorb: null,
    steals: 2,
    steal: ['potion', 'hipotion'],
    drop: [
      { id: 'hipotion', ch: 0.15 },
      { id: 'potion', ch: 0.3 },
    ],
    atk: [
      { name: 'Pincer', lo: 260, hi: 330, w: 2, col: '#ffffff' },
      { name: 'Venom Sting', lo: 340, hi: 420, w: 1, col: '#9df29a' },
    ],
    pal: { s: '#c8783a', S: '#7a4420', e: '#1b1012', t: '#ffd34a' },
    map: [
      '..........SSt...',
      '...........Ss...',
      '............sS..',
      '............Ss..',
      '.S.SssssssssS...',
      'SsesssssssssS...',
      '.SsssssssssS....',
      'S.S.S.S.S.S.....',
    ],
  },
  mandrake: {
    name: 'Mandrake',
    hp: 2300,
    exp: 95,
    gil: 70,
    spd: 0.95,
    scale: 4,
    bg: 'forest',
    weak: ['fire'],
    absorb: 'water',
    steals: 2,
    steal: ['ether', 'feather'],
    drop: [{ id: 'ether', ch: 0.25 }],
    atk: [
      { name: 'Root Lash', lo: 250, hi: 320, w: 2, col: '#c8a070' },
      { name: 'Shriek', lo: 150, hi: 200, w: 1, all: true, type: 'mag', col: '#e08a9a' },
    ],
    pal: { l: '#4aa040', L: '#2a6a2a', r: '#c8a070', R: '#8a6040', e: '#1b1012', m: '#7a2a2a' },
    map: [
      '..l.lL.l....',
      '.lLlLLlLl...',
      '..LlLLlL....',
      '...RrrrR....',
      '..RrererR...',
      '..RrrrrrR...',
      '..RrmmmrR...',
      '..RrrrrrR...',
      '.R.RrrrR.R..',
      'R..R...R..R.',
      '...R...R....',
      '..R.....R...',
    ],
  },
  salamander: {
    name: 'Ash Salamander',
    hp: 2900,
    exp: 130,
    gil: 100,
    spd: 1.15,
    scale: 4,
    bg: 'ash',
    weak: ['ice', 'water'],
    absorb: 'fire',
    steals: 2,
    steal: ['hipotion', 'ether'],
    drop: [{ id: 'hipotion', ch: 0.2 }],
    atk: [
      { name: 'Tail Whip', lo: 270, hi: 340, w: 2, col: '#ff7a2a' },
      { name: 'Cinder Spit', lo: 300, hi: 380, w: 1, type: 'mag', col: '#ffb03a' },
    ],
    pal: { a: '#c84a2a', A: '#7a2412', f: '#ffb03a', e: '#ffe14a' },
    map: [
      '..............f.',
      '.AA..........ff.',
      'Aeaa.AAAAA..ffa.',
      'aaaaaaaaaaaaaaA.',
      '.aaaaaaaaaaaaA..',
      '..A.A.....A.A...',
      '.AA.AA...AA.AA..',
    ],
  },
  ogre: {
    name: 'Hill Ogre',
    hp: 7800,
    exp: 420,
    gil: 380,
    spd: 0.9,
    scale: 4,
    big: true,
    bg: 'hills',
    weak: ['thunder'],
    absorb: null,
    steals: 1,
    steal: ['hipotion', 'elixir'],
    drop: [{ id: 'hipotion', ch: 0.6 }],
    atk: [
      { name: 'Club Smash', lo: 520, hi: 640, w: 3, col: '#ffffff' },
      { name: 'Ground Pound', lo: 260, hi: 330, w: 1, all: true, col: '#a89478' },
    ],
    pal: { o: '#a88a5a', O: '#6e5a38', e: '#1b1012', c: '#5a3a24', C: '#3a2414', l: '#7a4a2a', t: '#efe8d8' },
    map: [
      '....OOOO.....c',
      '...OooooO...cC',
      '...OeooeO..cC.',
      '...OoootO.cC..',
      '..OOooooOOcC..',
      '.OooooooooOC..',
      'OooOooooOooO..',
      'Oo.OooooO.oO..',
      'Oo.Ollllo.oO..',
      '...Olllll.....',
      '...OoO.OoO....',
      '...Oo...oO....',
      '..OOO...OOO...',
    ],
  },
  sentinel: {
    name: 'Vault Sentinel',
    hp: 11000,
    exp: 900,
    gil: 0,
    spd: 0.95,
    scale: 4,
    big: true,
    boss: true,
    bg: 'vault',
    weak: ['thunder', 'water'],
    absorb: null,
    steals: 1,
    steal: ['elixir'],
    drop: [],
    atk: [
      { name: 'Halberd Sweep', lo: 300, hi: 380, w: 2, all: true, col: '#c8c8d8' },
      { name: 'Crush', lo: 620, hi: 720, w: 2, col: '#ffffff' },
      { name: 'Ward Beam', lo: 480, hi: 580, w: 1, type: 'mag', col: '#86b4f2' },
    ],
    pal: { s: '#9a9aac', S: '#5a5a6e', g: '#d8a840', e: '#86b4f2', h: '#c8c8d8', w: '#6e4a2a' },
    map: [
      '....SSSS....h.',
      '...SssssS..hhh',
      '...SseesS...h.',
      '...SssssS...w.',
      '..SggggggS..w.',
      '.SssssssssS.w.',
      'SssSssssSssSw.',
      'Sss.SggS.sssw.',
      'Ss..SssS..ssw.',
      '....SssS....w.',
      '...SsS.SsS..w.',
      '...Ss...sS....',
      '..SSS...SSS...',
    ],
  },
  wardorb: {
    name: 'Ward Orb',
    hp: 2600,
    exp: 150,
    gil: 0,
    spd: 1.3,
    scale: 4,
    bg: 'vault',
    weak: ['holy'],
    absorb: 'ice',
    steals: 1,
    steal: ['ether'],
    drop: [],
    atk: [
      { name: 'Pulse', lo: 260, hi: 330, w: 2, type: 'mag', col: '#86b4f2' },
      { name: 'Static Field', lo: 120, hi: 160, w: 1, all: true, type: 'mag', col: '#ffe14a' },
    ],
    pal: { o: '#3a5ab0', O: '#22346e', h: '#86b4f2', w: '#ffffff', e: '#ffe14a' },
    map: [
      '...OOOO...',
      '.OOooooOO.',
      '.OohhoooO.',
      'OohwhoooOO',
      'OoohooeooO',
      'OooooeeeoO',
      'OooooooooO',
      '.OoooooooO',
      '.OOooooOO.',
      '...OOOO...',
    ],
  },
});
for (const k in MON) {
  const m = MON[k];
  m.h = m.map.length;
  m.w = Math.max(...m.map.map(r => r.length));
}
const SK_EL = { flame: 'fire', frost: 'ice', thunder: 'thunder', undine: 'water' };
function elemMult(elem, d = S.dragon) {
  if (!elem || !d) return 1;
  if (d.kind === 'wyrm' && d.variant === 'sky') {
    if (elem === 'thunder') return -1;
    if (elem === 'earth') return 2;
    if (elem === 'ice') return 1.5;
    if (elem === 'water') return 0.5;
    return 1;
  }
  if (d.kind === 'wyrm' && d.variant === 'earth') {
    if (elem === 'earth') return -1;
    if (elem === 'water') return 2;
    if (elem === 'ice') return 1.5;
    if (elem === 'thunder') return 0.5;
    return 1;
  }
  if (d.kind === 'wyrm' && d.variant === 'frost') {
    if (elem === 'ice') return -1;
    if (elem === 'fire') return 2;
    if (elem === 'water') return 0.5;
    return 1;
  }
  if (d.kind === 'wyrm') {
    if (elem === 'fire') return -1;
    const p2 = d.phase === 2;
    if (elem === 'ice') return p2 ? 0.5 : 2;
    if (elem === 'water') return p2 ? 2 : 1.5;
    return 1;
  }
  const m = MON[d.kind];
  if (m.absorb === elem) return -1;
  if (m.weak.includes(elem)) return 2;
  return 1;
}
function drawMon(c, def, cx, by, white, sc) {
  const s = sc || def.scale,
    ox = Math.round(cx - (def.w * s) / 2),
    oy = Math.round(by - def.h * s);
  for (let j = 0; j < def.h; j++) {
    const row = def.map[j];
    for (let i = 0; i < row.length; i++) {
      const ch = row[i];
      if (ch === '.') continue;
      const col = white ? '#ffffff' : def.pal[ch];
      if (!col) continue;
      c.fillStyle = col;
      c.fillRect(ox + (def.w - 1 - i) * s, oy + j * s, s, s);
    }
  }
}
const liveFoes = () => (S.foes || []).filter(f => !f.dead);
function setTarget(f) {
  if (!f) return;
  S.dragon = f;
  DX = f.ax;
  DY = f.ay;
}
const bestMult = e => Math.max(...liveFoes().map(f => elemMult(e, f)));
function hitAll(base, elem) {
  const keep = S.dragon;
  for (const f of liveFoes()) {
    setTarget(f);
    hitDragon(base * rnd(0.94, 1.06), elem);
  }
  if (keep && !keep.dead) setTarget(keep);
  else if (liveFoes()[0]) setTarget(liveFoes()[0]);
}
function layoutFoes() {
  const n = S.foes.length;
  if (S.foes[0].kind === 'wyrm') {
    const f = S.foes[0];
    f.ax = 86;
    f.ay = 86;
    f.bx = 68;
    f.by = 131;
    return;
  }
  const SL = {
    1: [[72, 130]],
    2: [
      [50, 104],
      [106, 136],
    ],
    3: [
      [44, 96],
      [104, 118],
      [44, 138],
    ],
    4: [
      [42, 92],
      [104, 98],
      [42, 138],
      [104, 140],
    ],
    5: [
      [36, 74],
      [98, 82],
      [36, 102],
      [98, 110],
      [36, 130],
    ],
    6: [
      [36, 72],
      [98, 80],
      [36, 100],
      [98, 108],
      [36, 128],
      [98, 134],
    ],
  }[Math.min(6, n)];
  S.foes.forEach((f, i) => {
    const m = MON[f.kind];
    f.s = m.big || n === 1 ? m.scale : n >= 5 ? 2 : 3;
    f.bx = SL[i][0];
    f.by = SL[i][1];
    f.ax = f.bx;
    f.ay = Math.round(f.by - (m.h * f.s) / 2);
  });
}
function makeEnemy(kind, n = 1) {
  if (kind === 'skywyrm')
    return {
      kind: 'wyrm',
      variant: 'sky',
      name: 'Zephyrion',
      label: 'Zephyrion',
      phase: 1,
      look: 5,
      hp: 90000,
      max: 90000,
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
  if (kind === 'earthwyrm')
    return {
      kind: 'wyrm',
      variant: 'earth',
      name: 'Gravemaw',
      label: 'Gravemaw',
      phase: 1,
      look: 4,
      hp: 40000,
      max: 40000,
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
  if (kind === 'frostwyrm')
    return {
      kind: 'wyrm',
      variant: 'frost',
      name: 'Frostfang',
      label: 'Frostfang',
      phase: 1,
      look: 3,
      hp: 32000,
      max: 32000,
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
  if (kind === 'wyrm')
    return {
      kind,
      name: 'Ember Dragon',
      phase: 1,
      look: 1,
      hp: 16000,
      max: 16000,
      atb: rnd(0, 20),
      queued: false,
      dx: 0,
      flash: 0,
      jaw: 0,
      charging: false,
      lastInferno: -99,
      turns: 0,
      steals: 4,
      alpha: 1,
      dead: false,
      gone: false,
      mouth: { x: 150, y: 62 },
    };
  const m = MON[kind],
    hp = Math.round(m.hp * (m.big ? 1 : n >= 3 ? 0.7 : n === 2 ? 0.85 : 1));
  return {
    kind,
    name: m.name,
    label: m.name,
    phase: 1,
    look: 1,
    hp,
    max: hp,
    atb: rnd(0, 30),
    queued: false,
    dx: 0,
    flash: 0,
    jaw: 0,
    charging: false,
    lastInferno: -99,
    turns: 0,
    steals: m.steals,
    alpha: 1,
    dead: false,
    gone: false,
    mouth: { x: 0, y: 0 },
  };
}
async function monsterAct() {
  const d = S.dragon;
  d.queued = false;
  d.atb = 0;
  if (d.dead || !alive().length) return;
  d.turns++;
  const def = MON[d.kind];
  let r = Math.random() * def.atk.reduce((s, a) => s + a.w, 0),
    a = def.atk[0];
  for (const x of def.atk) {
    r -= x.w;
    if (r <= 0) {
      a = x;
      break;
    }
  }
  if (a.st) return statusAtk(a);
  if (!a.all) return single(a.name, a.lo, a.hi, a.col || '#ffffff', a.type || 'phys');
  banner(a.name);
  await tween(200, p => (d.dx = 10 * Math.sin(p * Math.PI)));
  shake();
  for (const h of alive()) {
    for (let k = 0; k < 8; k++)
      part(h.x + rnd(-6, 6), h.y - rnd(0, 14), {
        vx: rnd(-30, 30),
        vy: rnd(-40, 10),
        life: 0.45,
        c: a.col || '#ffffff',
      });
    hurt(h, rnd(a.lo, a.hi), a.type || 'phys');
  }
  await sleep(500);
}
async function monDeath(d) {
  d.fading = true;
  say(`The ${d.label} is defeated!`);
  for (let i = 0; i < 10; i++) {
    d.alpha = i % 2 ? 0.3 : 1;
    for (let k = 0; k < 3; k++)
      part(d.ax + rnd(-20, 20), d.ay + rnd(-16, 16), {
        vx: rnd(-10, 10),
        vy: rnd(-30, -8),
        life: rnd(0.4, 0.8),
        c: pick(['#b48cff', '#ee7ad6', '#ffffff']),
      });
    await sleep(60);
  }
  await tween(400, p => (d.alpha = 1 - p));
  d.gone = true;
}
function rollDrops(f) {
  const got = [],
    m = MON[f.kind];
  for (const dr of m.drop)
    if (Math.random() < dr.ch) {
      S.items[dr.id] = (S.items[dr.id] || 0) + 1;
      got.push(ITEMS[dr.id].name);
    }
  return got;
}
// #endregion
