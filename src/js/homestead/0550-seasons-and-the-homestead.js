/* ---------- v3.8: seasons, and the homestead ---------- */
const SEASONS = ['Fall', 'Winter', 'Spring', 'Summer'];
function seasonAt(d) {
  return SEASONS[Math.floor(((d || 1) - 1) / 45) % 4];
}
function season() {
  return seasonAt(S && S.flags ? S.flags.day : 1);
}
function seasonText() {
  const d = S.flags.day || 1;
  return `${season()}, day ${((d - 1) % 45) + 1} of 45 · Year ${Math.floor((d - 1) / 180) + 1}`;
}
hook(
  'skyText',
  'v3.8: seasons and the homestead',
  st1 =>
    function () {
      let s = st1();
      if (season() === 'Winter') s = s.replace('Rain', 'Snow').replace('Storm', 'Blizzard');
      return s + ' · ' + season();
    }
);
const SEASON_TINT = {
  Fall: 'rgba(214,120,40,.13)',
  Winter: 'rgba(236,244,255,.24)',
  Spring: 'rgba(255,186,220,.07)',
  Summer: 'rgba(255,228,120,.06)',
};
function drawSeason(dt) {
  if (S && S.scene === 'castle' && IM && IM.id === 'ship_top') return;
  let ox, oy;
  if (S.scene === 'map' || (S.scene === 'trans' && !S.transIn)) {
    ox = S.world.x;
    oy = S.world.y;
  } else if (S.scene === 'castle' && IM && OUTDOOR.has(IM.id) && S.camOff) {
    ox = S.camOff.x;
    oy = S.camOff.y;
  } else return;
  const se = season();
  ctx.fillStyle = SEASON_TINT[se];
  ctx.fillRect(0, 0, W, H);
  if (se === 'Winter' && wxRainy()) {
    const n = wxType() === 'storm' ? 140 : 80;
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    for (let k = 0; k < n; k++) {
      const x =
          ((((k * 53 + S.t * (12 + (k % 5) * 4) + Math.sin(S.t + k) * 8 - ox * 0.2) % (W + 10)) + W + 10) % (W + 10)) -
          5,
        y = ((k * 37 + S.t * (26 + (k % 4) * 6)) % (H + 6)) - 3;
      ctx.fillRect(Math.round(x), Math.round(y), k % 3 ? 1 : 2, k % 3 ? 1 : 2);
    }
  }
  if (se === 'Fall' && !wxRainy()) {
    ctx.fillStyle = 'rgba(232,128,40,.75)';
    for (let k = 0; k < 10; k++) {
      const x = ((k * 71 + S.t * 14) % (W + 10)) - 5,
        y = ((k * 29 + S.t * 18) % (H + 6)) - 3;
      ctx.fillRect(Math.round(x + Math.sin(S.t * 2 + k) * 4), Math.round(y), 2, 1);
    }
  }
  if (se === 'Spring' && !wxRainy()) {
    ctx.fillStyle = 'rgba(255,200,226,.8)';
    for (let k = 0; k < 8; k++) {
      const x = ((k * 83 + S.t * 10) % (W + 10)) - 5,
        y = ((k * 41 + S.t * 12) % (H + 6)) - 3;
      ctx.fillRect(Math.round(x + Math.sin(S.t * 1.6 + k) * 5), Math.round(y), 1, 1);
    }
  }
}

// #region crops, animals and buildings
/* crops, animals and buildings */
const CROPS = {
  turnip: { n: 'Turnip', s: 'Spring', days: 4, seed: 30, sell: 70, c: '#f4ecf4', c2: '#b06ad0' },
  potato: { n: 'Potato', s: 'Spring', days: 6, seed: 50, sell: 120, c: '#c8a060', c2: '#8a6a3a' },
  strawberry: { n: 'Strawberry', s: 'Spring', days: 8, seed: 90, sell: 200, c: '#e83a4a', c2: '#ffffff' },
  tomato: { n: 'Tomato', s: 'Summer', days: 6, seed: 60, sell: 130, c: '#e8402a', c2: '#ff8a6a' },
  corn: { n: 'Corn', s: 'Summer', days: 9, seed: 100, sell: 220, c: '#f0d040', c2: '#fff3a0' },
  melon: { n: 'Melon', s: 'Summer', days: 11, seed: 160, sell: 380, c: '#5ab04a', c2: '#a8f05a' },
  carrot: { n: 'Carrot', s: 'Fall', days: 5, seed: 40, sell: 95, c: '#f08a2a', c2: '#ffb46a' },
  wheat: { n: 'Wheat', s: 'Fall', days: 6, seed: 45, sell: 105, c: '#e8c870', c2: '#fff0b0' },
  pumpkin: { n: 'Pumpkin', s: 'Fall', days: 11, seed: 150, sell: 360, c: '#f0802a', c2: '#ffb03a' },
  snowroot: { n: 'Snowroot', s: 'Winter', days: 7, seed: 80, sell: 180, c: '#e8f0ff', c2: '#86b4f2' },
  frostberry: { n: 'Frostberry', s: 'Winter', days: 9, seed: 120, sell: 270, c: '#86b4f2', c2: '#e8f8ff' },
};
const ANIMALS = {
  chicken: { n: 'Chicken', home: 'coop', cost: 800, prod: 'egg', every: 1 },
  cow: { n: 'Cow', home: 'barn', cost: 3000, prod: 'milk', every: 1 },
  sheep: { n: 'Sheep', home: 'barn', cost: 2500, prod: 'wool', every: 2 },
};
const GOODS = { egg: { n: 'Egg', sell: 45 }, milk: { n: 'Milk', sell: 160 }, wool: { n: 'Wool', sell: 260 } };
const BUILD = {
  coop: {
    n: 'Chicken Coop',
    cost: 2000,
    d: 'Houses up to 100 chickens. Each lays three eggs every day. Step inside to visit them.',
  },
  barn: {
    n: 'Barn',
    cost: 6000,
    d: 'Houses up to 100 cows and 100 sheep. Step inside to visit them. Milk daily, wool every other day.',
  },
  well: { n: 'Well', cost: 3000, d: 'Waters every plot each morning, so crops grow even when you’re away.' },
  scarecrow: { n: 'Scarecrow', cost: 800, d: 'Keeps the crows off your crops.' },
  field2: { n: 'Clear more land', cost: 4000, d: 'Clears another row of 19 plots.' },
  field3: { n: 'Clear the far field', cost: 8000, need: 'field2', d: 'Clears the last row of 19 plots.' },
  greenhouse: {
    n: 'Greenhouse',
    cost: 15000,
    d: 'A glass house with 288 beds inside, four times the full field. Any seed grows there in any season, and nothing withers.',
  },
  gwell: {
    n: 'Greenhouse Well',
    cost: 5000,
    need: 'greenhouse',
    d: 'A pump well inside the greenhouse that waters every bed each morning.',
  },
  aviary: {
    n: 'Harpy Aviary',
    cost: 12000,
    d: 'Iron cages for up to 40 harpies. Start with a breeding pair; they hatch new harpies each morning, and the extras go to the larder as Harpy Wing for your diners.',
  },
  rabbitry: {
    n: 'Rabbitry',
    cost: 4000,
    d: 'Hutches for up to 100 rabbits. Start with a breeding pair; they multiply every morning, and the extras go to the larder as Hare Haunch for your diners.',
  },
};
const goodName = k => (CROPS[k] ? CROPS[k].n : GOODS[k] ? GOODS[k].n : k),
  goodPrice = k => (CROPS[k] ? CROPS[k].sell : GOODS[k] ? GOODS[k].sell : 0);
function farm() {
  const f = S.flags;
  if (!f.farm)
    f.farm = {
      plots: {},
      crates: {},
      seeds: {},
      animals: { chicken: 0, cow: 0, sheep: 0 },
      built: {},
      lastDay: f.day || 1,
      news: [],
      earned: 0,
    };
  return f.farm;
}
const FIELD_ROWS = () => {
    const B = farm().built;
    return [2, 3, 4, 5].concat(B.field2 ? [6] : [], B.field3 ? [7] : []);
  },
  FIELD_X0 = 2,
  FIELD_X1 = 20;
const inGH = () => !!(IM && IM.id === 'greenhouse');
const FARM_YARD = { x0: 2, x1: 10, y0: 2, y1: 5 };
const isPlot = (x, y) =>
  inGH() ? x >= 2 && x <= 25 && y >= 2 && y <= 13 : x >= FIELD_X0 && x <= FIELD_X1 && FIELD_ROWS().includes(y);
const plotKey = (x, y) => (inGH() ? 'g:' : '') + x + ',' + y;
function farmDay(d, last) {
  /* v3.138: the ledger notes everything that came in or was used */
  flowSync();
  flowInFarm = true;
  const a = homeStock();
  try {
    const F = farm(),
      snap = farmStockSnap(F),
      e0 = F.earned || 0;
    farmGrow(d, last);
    pondsDay(d, last); /* v3.134 */
    rabbitryDay(d, last); /* v3.141 */
    aviaryDay(d, last); /* v3.157 */
    orchardDay(d, last); /* v3.134 */
    farmHistoryDay(F, snap, e0, d); /* v3.135 */
  } finally {
    flowInFarm = false;
  }
  farmFlowDay(d, a);
  sugarMillDay(d, last); /* v3.234 */
  roasteryDay(d, last); /* v3.236 */
}
/* the crops grow (or wither, or the crows get one) and the animals give eggs, milk and wool */
function farmGrow(d, last) {
  const F = farm(),
    B = F.built,
    rain = last && wxRainy(),
    news = [];
  for (const k in F.plots) {
    const p = F.plots[k];
    if (p.st !== 'planted') continue;
    const C = CROPS[p.c];
    const gh = k.startsWith('g:');
    if (!gh && seasonAt(d) !== C.s) {
      p.st = 'dead';
      news.push(`${C.n} withered as the season turned.`);
      continue;
    }
    if (p.wet || (gh ? B.gwell : B.well || rain)) {
      p.g = (p.g || 0) + 1;
      if (p.g >= C.days) p.st = 'ready';
    }
    p.wet = gh ? !!B.gwell : !!B.well;
  }
  if (!B.scarecrow) {
    const pl = Object.keys(F.plots).filter(k => !k.startsWith('g:') && F.plots[k].st === 'planted');
    if (pl.length && Math.random() < 0.25) {
      const k = pick(pl);
      news.push(`Crows got into the field and ate a ${CROPS[F.plots[k].c].n}.`);
      F.plots[k] = { st: 'tilled' };
    }
  }
  const A = F.animals;
  if (B.coop && A.chicken) F.crates.egg = (F.crates.egg || 0) + A.chicken * 3;
  if (B.barn && A.cow) F.crates.milk = (F.crates.milk || 0) + A.cow;
  if (B.barn && A.sheep && d % 2 === 0) F.crates.wool = (F.crates.wool || 0) + A.sheep;
  F.news = (F.news || []).concat(news).slice(-6);
}
function farmTick() {
  const F = farm(),
    d = S.flags.day || 1;
  if (F.lastDay >= d) return;
  const from = Math.max(F.lastDay + 1, d - 60);
  for (let k = from; k <= d; k++) farmDay(k, k === d);
  F.lastDay = d;
  if (IM && (IM.id === 'farm' || IM.id === 'greenhouse') && S.scene === 'castle') {
    drawCastleTex();
    renderMenu();
  }
}
{
  layer('tickClock', 'farm@4157', function (tc3, dt) {
    tc3(dt);
    if (S.flags.farm) farmTick();
    if (S.scene === 'castle' && IM && (IM.id === 'farm' || IM.id === 'greenhouse')) {
      const k = Math.floor(S.cpos.x / CT) + ',' + Math.floor(S.cpos.y / CT);
      if (k !== S.farmKey) {
        S.farmKey = k;
        renderMenu();
      }
    }
  });
}

// #endregion
// #region the homestead map
/* the homestead map */
OUTDOOR.add('farm');
TOWNS.farm = { name: 'Homestead', shops: [], castle: false, hello: '' };
Object.assign(MON, {
  chick: {
    name: 'Chicken',
    hp: 1,
    scale: 1,
    weak: [],
    pal: { w: '#f8f8f0', r: '#e83a3a', y: '#f0b030', e: '#1b1012' },
    map: ['..rr..', '..ww..', '.wewy.', 'wwwww.', '.www..', '..y.y.'],
  },
  cow: {
    name: 'Cow',
    hp: 1,
    scale: 1,
    weak: [],
    pal: { w: '#f4f0e8', k: '#2a2420', p: '#e8a0a0', h: '#c8b080', e: '#1b1012' },
    map: ['h..........', 'wk.........', 'ewkwwkwwkw.', 'pwwwkkwwwww', '..wkwwwkww.', '..ww...ww..', '..kk...kk..'],
  },
  sheep: {
    name: 'Sheep',
    hp: 1,
    scale: 1,
    weak: [],
    pal: { w: '#f0ece0', W: '#d8d0c0', k: '#2a2420', e: '#ffffff' },
    map: ['.wwwwwww..', 'kwWwwWwww.', 'kewwwwWww.', 'kkwwWwwwW.', '..wwwwww..', '..k...k...', '..k...k...'],
  },
});
for (const k of ['chick', 'cow', 'sheep']) {
  const q = MON[k];
  q.h = q.map.length;
  q.w = Math.max(...q.map.map(r => r.length));
}
let farmNpcCache = null,
  farmNpcKey = '';
function farmNpcs() {
  const bc = farmMailboxKey(); /* v3.11 */
  let L = farmFolk();
  L = farmMailbox(L, bc); /* v3.11 */
  L = bobbyOutdoors(L); /* v3.159 */
  L = bobbyBackHome(L); /* v3.159 */
  L = pokerNightReminder(L); /* v3.169 */
  L = bobbyOnPorch(L); /* v3.170 */
  L = horseByStable(L); /* v3.200 */
  L = bobbyAtWork(L); /* v3.224 */
  if (shipHorse())
    L = L.filter(n => n !== HORSE_NPC); /* v3.250: only one horse at a time: while it's aboard the Aurora, not here */
  /* v3.251: the heroes who are spending time at the farm */
  MAPS.farm._baseNpcs = L;
  const P = ptyFor('farm');
  return P.length ? L.concat(P) : L;
}
/* Bobby and the farm animals (cached until the animals or the coop and barn change) */
function farmFolk() {
  const F = S && S.flags && S.flags.farm ? farm() : null,
    A = F ? F.animals : {},
    B = F ? F.built : {},
    key = JSON.stringify([A, B.coop, B.barn]);
  if (farmNpcCache && key === farmNpcKey) return farmNpcCache;
  farmNpcKey = key;
  const L = [{ x: 15, y: 13, spr: 'bobby', talk: () => hobTalk() }];
  const spots = [];
  for (let y = 11; y <= 14; y++) for (let x = 15; x <= 22; x++) if (y !== 12 || x < 17) spots.push([x, y]);
  let i = 0;
  const add = (mon, n, talk) => {
    for (let k = 0; k < n; k++) {
      const [x, y] = spots[(i++ * 7) % spots.length];
      L.push({
        x,
        y,
        mon,
        sc: mon === 'cow' ? 2 : mon === 'sheep' ? 1.25 : 1,
        wander: [15, 11, 22, 14],
        talk: () => [talk],
      });
    }
  };

  farmNpcCache = L;
  return L;
}
MAPS.farm = {
  id: 'farm',
  name: 'Homestead',
  dynamic: true,
  w: 40,
  h: 30,
  entry: { x: 19 * CT + 8, y: 28 * CT + 8 },
  leave: 'Leave the homestead',
  hello: 'Your homestead. The fields wait, and so do the chores.',
  rooms: [{ n: 'Homestead', x0: 0, y0: 0, x1: 39, y1: 29 }],
  get npcs() {
    return farmNpcs();
  },
  onEnter() {
    if (!S.flags.farmMet) {
      S.flags.farmMet = true;
      farm();
      saveGame();
      showDialog([
        'Bobby: Well now, visitors! This land’s lain fallow since the dragon burned the valley.',
        'Bobby: King Aldous says it’s yours if you’ll work it. I’ll stay on and sell you seed.',
        'Bobby: Stand on a plot and the menu shows what to do: till it, plant, water, harvest. Crops only grow on days they’re watered, unless it rains.',
        'Bobby: Every crop has its season. Three moons to a season: Fall, Winter, Spring, then Summer.',
        'Bobby: Drop your harvest in the shipping bin and I’ll pay fair. Build a coop or a barn and you can keep animals too.',
      ]);
      return;
    }
    farmTick();
    const F = farm();
    /* v3.205.1: no daily report from Bobby on arrival */ F.news = [];
  },
  build() {
    const g = gridFill(this.w, this.h, 'g'),
      set = (x, y, c) => {
        if (x >= 0 && y >= 0 && x < this.w && y < this.h) g[y][x] = c;
      },
      B = S.flags && S.flags.farm ? farm().built : {};
    for (let x = 0; x < this.w; x++) {
      set(x, 0, '9');
      set(x, this.h - 1, '9');
    }
    for (let y = 0; y < this.h; y++) {
      set(0, y, '9');
      set(this.w - 1, y, '9');
    }
    /* v3.134: the horseshoe homestead — a U-shaped lane inside the gate, every building on it, the land wrapped around */
    for (let x = 14; x <= 25; x++) {
      set(x, 12, 's');
      set(x, 27, 's');
    }
    for (let y = 12; y <= 27; y++) {
      set(14, y, 's');
      set(25, y, 's');
    }
    set(19, 28, 's');
    set(20, 28, 's');
    set(19, 29, 'E');
    set(20, 29, 'E');
    for (const y of FIELD_ROWS()) for (let x = FIELD_X0; x <= FIELD_X1; x++) set(x, y, '1');
    set(16, 10, '0');
    if (B.well) set(21, 4, '7');
    if (B.scarecrow) set(21, 6, '8');
    for (const P of POND_RECTS) for (let y = P[1]; y <= P[3]; y++) for (let x = P[0]; x <= P[2]; x++) set(x, y, 'ƥ');
    const Fm = S.flags && S.flags.farm ? farm() : null;
    for (let y = 13; y <= 19; y++) for (let x = 33; x <= 38; x++) set(x, y, 'ǁ');
    for (const [x, y] of ORCH_SPOTS) set(x, y, Fm && Fm.orch && Fm.orch[x + ',' + y] ? 'Ő' : 'ŏ');
    for (const [x, y] of VINE_SPOTS) set(x, y, Fm && Fm.vines && Fm.vines[x + ',' + y] ? 'Ű' : 'ŭ');
    for (const [x, y] of HIVE_SPOTS) set(x, y, Fm && Fm.hives && Fm.hives[x + ',' + y] ? 'Ĭ' : 'ĭ');
    this.buildings = [{ x: 17, y: 8, w: 6, h: 4, door: 19, roof: '#a83a2a', wall: '#e8d8b0' }];
    if (B.barn) this.buildings.push({ x: 8, y: 13, w: 5, h: 4, door: 10, farmb: 'barn' });
    if (B.coop) this.buildings.push({ x: 9, y: 18, w: 4, h: 3, door: 10, farmb: 'coop' });
    if (B.rabbitry) this.buildings.push({ x: 9, y: 22, w: 4, h: 3, door: 10, farmb: 'rabbitry' });
    if (B.greenhouse) this.buildings.push({ x: 34, y: 24, w: 5, h: 3, door: 36, farmb: 'glass' });
    if (B.brewery) this.buildings.push({ x: 27, y: 13, w: 5, h: 4, door: 29, farmb: 'brew' });
    if (B.winery) this.buildings.push({ x: 27, y: 18, w: 5, h: 3, door: 29, farmb: 'wine' });
    if (B.aviary) this.buildings.push({ x: 27, y: 22, w: 5, h: 4, door: 29, farmb: 'aviary' });
    for (const b of this.buildings) {
      for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) set(x, y, 'H');
      set(b.door, b.y + b.h - 1, 'd');
    }
    return g;
  },
  doors: {
    '19,11': { farmhome: true },
    '10,16': { farmbarn: true },
    '10,20': { farmcoop: true },
    '10,24': { farmrabbit: true },
    '36,26': { farmglass: true },
    '29,16': { farmbrew: true },
    '29,20': { farmwine: true },
    '29,25': { farmaviary: true },
  },
};
for (const c of ['9', '0', '7', '8', '^']) C_BLOCK.add(c);
MAPS.greenhouse = {
  id: 'greenhouse',
  name: 'Greenhouse',
  dynamic: true,
  w: 28,
  h: 18,
  parent: 'farm',
  parentPos: { x: 36 * CT + 8, y: 27 * CT + 8 },
  entry: { x: 13 * CT + 8, y: 16 * CT + 8 },
  hello: 'Warm, damp air and the smell of soil. Every season is growing season in here.',
  leave: 'Back outside',
  rooms: [{ n: 'Greenhouse', x0: 0, y0: 0, x1: 27, y1: 17 }],
  npcs: [],
  build() {
    const g = gridFill(this.w, this.h, 's');
    for (let x = 0; x < this.w; x++) {
      g[0][x] = '^';
      g[this.h - 1][x] = '^';
    }
    for (let y = 0; y < this.h; y++) {
      g[y][0] = '^';
      g[y][this.w - 1] = '^';
    }
    for (let y = 2; y <= 13; y++) for (let x = 2; x <= 25; x++) g[y][x] = '1';
    g[this.h - 1][13] = 'E';
    g[this.h - 1][14] = 'E';
    if (S.flags.farm && farm().built.gwell) g[15][17] = '7';
    return g;
  },
  onEnter() {
    farmTick();
  },
};
OUTDOOR.delete('greenhouse');
// #endregion
