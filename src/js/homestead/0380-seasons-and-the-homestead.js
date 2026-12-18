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
// #region v3.130: four fish-breeding ponds where the animal pen used to be. Stock a…
/* v3.130: four fish-breeding ponds where the animal pen used to be. Stock a pond with a pair of any fish you've caught;
   they breed every morning (up to 30), and anything over six breeders is netted into the larder for your diners' runners. */
const POND_RECTS = [
    [16, 14, 18, 15],
    [21, 14, 23, 15],
    [16, 17, 18, 18],
    [21, 17, 23, 18],
  ],
  POND_CAP = 30,
  POND_KEEP = 15,
  POND_R = 2 / 3;
C_BLOCK.add('ƥ');
function ponds() {
  const F = farm();
  if (!F.ponds) F.ponds = [0, 1, 2, 3].map(() => ({ fish: null, n: 0, auto: true }));
  return F.ponds;
}
const pondIx = (tx, ty) => POND_RECTS.findIndex(P => tx >= P[0] && tx <= P[2] && ty >= P[1] && ty <= P[3]);
// #endregion
// #region the pond the hero is facing, or else any pond right beside them (so it shows…
/* the pond the hero is facing, or else any pond right beside them (so it shows in the action menu) */
function pondNear() {
  if (!(IM && IM.id === 'farm') || !S.cpos) return -1;
  const x = Math.floor(S.cpos.x / CT),
    y = Math.floor(S.cpos.y / CT),
    D = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[S.face] || [0, 1];
  const f = pondIx(x + D[0], y + D[1]);
  if (f >= 0) return f;
  for (const [dx, dy] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    const i = pondIx(x + dx, y + dy);
    if (i >= 0) return i;
  }
  return -1;
}
hook(
  'farmDay',
  'v3.8: the pond the hero is facing, or else any pond…',
  fd0 =>
    function (k, last) {
      const r = fd0(k, last);
      try {
        const F = farm(),
          L = larder();
        for (const p of ponds()) {
          if (!p.fish || p.n < 2) continue;
          /* v3.134.1: logistic growth, x' = x + r·x·(1 − x/K): fast while the pond is sparse, slowing as it fills to capacity K */
          let x = p.x != null ? p.x : p.n;
          x += POND_R * x * (1 - x / POND_CAP);
          p.x = x;
          p.n = Math.min(POND_CAP, Math.round(x));
          /* v3.134.2: net down to half capacity each morning, where the S-curve grows fastest: r·K/4 = 5 fish a day per pond */
          if (p.auto && x >= POND_KEEP + 1) {
            const q = Math.floor(x - POND_KEEP + 1e-9);
            p.x = x - q;
            p.n = Math.round(p.x);
            L[p.fish] = (L[p.fish] || 0) + q;
            p.got = (p.got || 0) + q;
            if (last) {
              F.news = F.news || [];
              F.news.push(`I netted ${q} ${FISHD[p.fish].name} from the ponds into the larder.`);
            }
          }
          /* v3.134.3: frogs share every stocked pond and follow the same S-curve, so the ponds give frog legs as well (5 a day each) */
          {
            let y = p.fx != null ? p.fx : 2;
            y += POND_R * y * (1 - y / POND_CAP);
            p.fx = y;
            p.frogs = Math.min(POND_CAP, Math.round(y));
            if (p.auto && y >= POND_KEEP + 1) {
              const q = Math.floor(y - POND_KEEP + 1e-9);
              p.fx = y - q;
              p.frogs = Math.round(p.fx);
              L.m_frog = (L.m_frog || 0) + q;
              p.gotf = (p.gotf || 0) + q;
              if (last) {
                F.news = F.news || [];
                F.news.push(`I caught ${q} frogs in the ponds: ${q} Frog Legs into the larder.`);
              }
            }
          }
        }
      } catch (e) {
        errNote(e, 6);
      }
      return r;
    }
);
function pondRefresh() {
  if (IM && IM.id === 'farm' && S.scene === 'castle') {
    drawCastleTex();
    renderMenu();
  }
}
async function pondMenu(i) {
  const p = ponds()[i],
    nm = ['North-west', 'North-east', 'South-west', 'South-east'][i] + ' pond';
  if (!p.fish) {
    const B = carried(),
      L = larder(),
      have = Object.keys(FISHD)
        .map(id => [id, (B[id] || 0) + (L[id] || 0)])
        .filter(x => x[1] >= 2)
        .sort((a, b) => FISHD[a[0]].name.localeCompare(FISHD[b[0]].name));
    if (!have.length)
      return showDialog([
        `${nm}: clean water, no fish. Bring a pair of any fish you’ve caught (in your basket, pack or the larder) to start breeding them here.`,
      ]);
    const opts = have.slice(0, 7).map(([id, n]) => `${FISHD[id].name} (have ${n})`);
    const c = await askChoice(`${nm}: which fish should breed here? A pair goes in.`, [...opts, 'Not now']);
    if (c == null || c >= opts.length) return;
    const id = have[c][0];
    let need = 2 - takeCarried(id, 2);
    if (need > 0) {
      const t = Math.min(need, L[id] || 0);
      L[id] -= t;
      if (!L[id]) delete L[id];
    }
    Object.assign(p, { fish: id, n: 2, x: 2, fx: p.fx || 2, frogs: p.frogs || 2, auto: p.auto !== false, got: 0 });
    pondRefresh();
    return showDialog([`A pair of ${FISHD[id].name} slips into the ${nm.toLowerCase()}. They’ll breed every morning.`]);
  }
  const fn = FISHD[p.fish].name,
    spare = Math.max(0, p.n - 2),
    fspare = Math.max(0, (p.frogs || 0) - 2);
  const c = await askChoice(
    `${nm} · ${fn} ×${p.n} of ${POND_CAP}. They breed each morning, quickly while the pond is sparse and slower as it fills${p.auto ? `; once it reaches ${POND_KEEP}, Bobby nets the day’s growth into the larder every morning (about 5 a day)` : ''}.${p.got ? ` ${p.got} sent to the larder so far.` : ''} Frogs ×${p.frogs || 0}${p.gotf ? ` (${p.gotf} Frog Legs sent)` : ''}.`,
    [
      spare || fspare ? `Net ${spare} fish and ${fspare} frogs into the larder (keep pairs)` : 'Too few to net yet',
      p.auto ? 'Stop daily netting (let it fill)' : `Net the daily growth (about 5 a day)`,
      'Empty the pond (release them)',
      'Done',
    ]
  );
  if (c === 0 && (spare || fspare)) {
    const L = larder();
    if (spare) {
      L[p.fish] = (L[p.fish] || 0) + spare;
      p.n = 2;
      p.x = 2;
      p.got = (p.got || 0) + spare;
    }
    if (fspare) {
      L.m_frog = (L.m_frog || 0) + fspare;
      p.frogs = 2;
      p.fx = 2;
      p.gotf = (p.gotf || 0) + fspare;
    }
    pondRefresh();
    return showDialog([
      `You net ${spare} ${fn} and ${fspare} frogs (Frog Legs) into the larder. A breeding pair of each stays behind.`,
    ]);
  }
  if (c === 1) {
    p.auto = !p.auto;
    return showDialog([
      p.auto
        ? `Once the pond holds ${POND_KEEP} ${fn}, Bobby will net each day’s new fish into the larder, about 5 a day, keeping it at half full where they breed fastest.`
        : 'The fish will be left to fill the pond.',
    ]);
  }
  if (c === 2) {
    const ok = await askChoice(`Release all ${p.n} ${fn}?`, ['Release them', 'Keep them']);
    if (ok === 0) {
      p.fish = null;
      p.n = 0;
      p.x = 0;
      p.fx = null;
      p.frogs = 0;
      pondRefresh();
      return showDialog(['The pond is empty and ready for new fish.']);
    }
  }
}
{
  layer('interact', 'farm@4243', function (ia4, tx, ty) {
    if (IM && IM.id === 'farm' && !npcAt(tx, ty) && CASTLE[ty] && CASTLE[ty][tx] === 'ƥ') {
      const i = pondIx(tx, ty);
      if (i >= 0) return pondMenu(i);
    }
    return ia4(tx, ty);
  });
}
hook(
  'drawExtraTile',
  'v3.8: the pond the hero is facing, or else any pond…',
  de5 =>
    function (t, tx, ty, f, ch) {
      if (!(IM && IM.id === 'farm' && t === 'ƥ')) return de5(t, tx, ty, f, ch);
      const i = pondIx(tx, ty),
        P = POND_RECTS[i],
        p = S.flags.farm ? ponds()[i] : {},
        L = tx === P[0],
        R = tx === P[2],
        T = ty === P[1],
        Bm = ty === P[3];
      f('#48a838', 0, 0, 16, 16);
      f('#2a5aa8', 0, 0, 16, 16);
      for (let k = 0; k < 3; k++) f('#3a72c0', ((tx * 5 + ty * 3 + k * 7) % 12) + 1, 3 + k * 4, 4, 1);
      const rim = '#8a8a9a',
        rim2 = '#b0b0be';
      if (T) {
        f(rim, 0, 0, 16, 3);
        f(rim2, 0, 0, 16, 1);
      }
      if (Bm) {
        f(rim, 0, 13, 16, 3);
        f('#6a6a7a', 0, 15, 16, 1);
      }
      if (L) {
        f(rim, 0, 0, 3, 16);
        f(rim2, 0, 0, 1, 16);
      }
      if (R) {
        f(rim, 13, 0, 3, 16);
        f('#6a6a7a', 15, 0, 1, 16);
      }
      if ((tx + ty * 2) % 5 === 0) {
        f('#3a8a2a', 7, 6, 5, 4);
        f('#2a6a1e', 9, 6, 1, 2);
        if (p && p.frogs > 0) {
          f('#5ab83a', 8, 5, 3, 2);
          f('#3a8a2a', 7, 6, 1, 1);
          f('#3a8a2a', 11, 6, 1, 1);
          f('#1b1012', 8, 5, 1, 1);
          f('#1b1012', 10, 5, 1, 1);
        } else if (tx % 2) f('#f0a0c0', 8, 7, 2, 2);
      }
      if (p && p.fish) {
        const F = FISHD[p.fish],
          cells = (P[2] - P[0] + 1) * (P[3] - P[1] + 1),
          idx = (ty - P[1]) * (P[2] - P[0] + 1) + (tx - P[0]),
          show = Math.min(12, Math.ceil(p.n / 2.5));
        for (let s = idx; s < show; s += cells) {
          const x = 3 + ((s * 7 + tx) % 8),
            y = 4 + ((s * 5 + ty) % 7),
            dir = (s + tx) % 2;
          f(F.col || '#e8a040', x, y, 5, 2);
          f(F.belly || '#ffffff', x + 1, y + 1, 3, 1);
          f(F.col || '#e8a040', dir ? x - 2 : x + 5, y, 2, 2);
          f('#1b1012', dir ? x + 4 : x, y, 1, 1);
        }
      }
    }
);
// #endregion
// #region v3.125: the coop, barn and greenhouse each get their own look, spaced apart…
/* v3.125: the coop, barn and greenhouse each get their own look, spaced apart on the homestead */
function drawFarmBuilding(c, b) {
  const X = b.x * CT,
    Y = b.y * CT,
    w = b.w * CT,
    h = b.h * CT,
    f = (col, x, y, ww = 1, hh = 1) => {
      c.fillStyle = col;
      c.fillRect(X + x, Y + y, ww, hh);
    },
    dx = (b.door - b.x) * CT;
  f('#48a838', 0, 0, w, h);
  for (let k = 0; k < (w * h) / 90; k++) {
    const x = (k * 37) % (w - 3),
      y = (k * 53) % (h - 2);
    f('#2f7c24', x, y);
    f('#2f7c24', x + 2, y);
    f('#2f7c24', x + 1, y + 1);
  }
  if (b.farmb === 'coop') {
    const ry = 20;
    for (let y = 0; y <= ry; y++) {
      const ins = Math.round((ry - y) * 1.1) + 2;
      f(y % 4 === 3 ? '#8a4418' : '#b8642a', ins, y + 2, w - 2 * ins, 1);
    }
    f('#e8a050', w / 2 - 1, 2, 2, 2);
    f('#3a2418', 1, ry + 1, w - 2, h - ry - 1);
    for (let x = 2; x < w - 2; x++) f(x % 4 === 0 ? '#a87a3a' : '#c89a5a', x, ry + 2, 1, h - ry - 3);
    f('#8a5a2a', 2, ry + 2, w - 4, 1);
    f('#3a2418', dx + 2, 30, 12, h - 30);
    f('#6a4220', dx + 3, 31, 10, h - 31);
    f('#8a5a2a', dx + 4, 32, 3, h - 32);
    f('#ffd34a', dx + 11, 40, 1, 2);
    f('#f0e8d0', dx - 1, 22, 18, 7);
    f('#3a2418', dx - 1, 22, 18, 1);
    f('#f8f8f0', dx + 3, 24, 4, 3);
    f('#e83a3a', dx + 4, 23, 2, 1);
    f('#f0b030', dx + 2, 25, 1, 1);
    f('#f8f4e8', dx + 10, 24, 3, 4);
    f('#e8d8b8', dx + 12, 26, 1, 2);
    f('#3a2418', 40, 24, 10, 8);
    f('#86b8e8', 41, 25, 8, 6);
    f('#3a2418', 45, 25, 1, 6);
    f('#3a2418', 41, 28, 8, 1);
    f('#3a2418', 46, 39, 8, h - 39);
    f('#1a1008', 47, 40, 6, h - 40);
    f('#f8f8f0', 48, 44, 3, 2);
    f('#e83a3a', 49, 43, 1, 1);
    for (let k = 0; k < 9; k++) {
      f('#8a5a2a', 54 + k, 40 + Math.round(k * 0.8), 1, 2);
      if (k % 3 === 1) f('#5a3a1e', 54 + k, 40 + Math.round(k * 0.8), 1, 1);
    }
    return;
  }
  if (b.farmb === 'barn') {
    const ry = 26;
    for (let y = 0; y <= ry; y++) {
      const ins = y < 10 ? Math.round(16 - y * 0.5) : Math.round(((ry - y) * 11) / 16);
      f(y % 4 === 1 ? '#3a3a48' : '#5a5a6a', ins, y, w - 2 * ins, 1);
      f('#f0ece0', ins, y, 1, 1);
      f('#f0ece0', w - ins - 1, y, 1, 1);
    }
    f('#f0ece0', 0, ry, w, 2);
    f('#3a2418', 0, ry + 2, w, h - ry - 2);
    for (let x = 1; x < w - 1; x++) f(x % 5 === 0 ? '#8a2018' : '#b8302a', x, ry + 2, 1, h - ry - 3);
    f('#f0ece0', 1, ry + 2, 2, h - ry - 3);
    f('#f0ece0', w - 3, ry + 2, 2, h - ry - 3);
    const hx = w / 2 - 7;
    f('#f0ece0', hx, 5, 14, 13);
    f('#2a1810', hx + 2, 7, 10, 9);
    f('#e8c870', hx + 2, 12, 10, 4);
    f('#c8a04a', hx + 3, 13, 8, 1);
    for (let k = 0; k < 10; k++) {
      f('#f0ece0', hx + 2 + k, 7 + Math.round(k * 0.9), 1, 1);
    }
    const gx = dx - 8,
      gy = 40;
    f('#f0ece0', gx, gy, 32, h - gy);
    f('#a8281f', gx + 2, gy + 2, 13, h - gy - 2);
    f('#a8281f', gx + 17, gy + 2, 13, h - gy - 2);
    for (const ox of [gx + 2, gx + 17])
      for (let k = 0; k < 13; k++) {
        const yy = Math.round((k * (h - gy - 3)) / 12);
        f('#f0ece0', ox + k, gy + 2 + yy, 1, 1);
        f('#f0ece0', ox + 12 - k, gy + 2 + yy, 1, 1);
      }
    f('#f0ece0', gx + 2, gy + 12, 28, 1);
    f('#ffd34a', gx + 14, gy + 12, 1, 2);
    f('#ffd34a', gx + 17, gy + 12, 1, 2);
    for (const wx of [6, w - 14]) {
      f('#f0ece0', wx, ry + 6, 8, 8);
      f('#2a3a5a', wx + 1, ry + 7, 6, 6);
      f('#f0ece0', wx + 3, ry + 7, 1, 6);
      f('#f0ece0', wx + 1, ry + 9, 6, 1);
    }
    return;
  }
  if (b.farmb === 'rabbitry') {
    const ry = 18;
    for (let y = 0; y <= ry; y++) {
      const ins = Math.round((ry - y) * 1.2) + 2;
      f(y % 4 === 2 ? '#5a7a3a' : '#7a9a4a', ins, y + 1, w - 2 * ins, 1);
    }
    f('#a8c870', w / 2 - 1, 1, 2, 2);
    f('#3a2418', 1, ry + 1, w - 2, h - ry - 1);
    for (let x = 2; x < w - 2; x++) f(x % 5 === 0 ? '#8a6a3a' : '#b08a52', x, ry + 2, 1, h - ry - 3);
    for (const hx of [3, 40]) {
      f('#3a2418', hx, ry + 5, 20, 13);
      f('#d8d8e0', hx + 1, ry + 6, 18, 11);
      for (let k = 0; k < 18; k += 3) f('#9a9aa8', hx + 1 + k, ry + 6, 1, 11);
      for (let k = 0; k < 11; k += 3) f('#9a9aa8', hx + 1, ry + 6 + k, 18, 1);
      f('#f0ece8', hx + 6, ry + 12, 5, 3);
      f('#f0ece8', hx + 7, ry + 9, 1, 3);
      f('#f0ece8', hx + 9, ry + 9, 1, 3);
      f('#e08a9a', hx + 7, ry + 10, 1, 1);
      f('#1b1012', hx + 8, ry + 13, 1, 1);
    }
    f('#3a2418', dx + 2, 30, 12, h - 30);
    f('#6a4220', dx + 3, 31, 10, h - 31);
    f('#ffd34a', dx + 11, 40, 1, 2);
    f('#f0e8d0', dx - 1, ry + 1, 18, 8);
    f('#3a2418', dx - 1, ry + 1, 18, 1);
    f('#f08a2a', dx + 4, ry + 4, 6, 2);
    f('#f08a2a', dx + 5, ry + 6, 3, 1);
    f('#4aa83a', dx + 10, ry + 3, 2, 2);
    f('#4aa83a', dx + 11, ry + 2, 1, 1);
    return;
  }
  if (b.farmb === 'aviary') {
    const ry = 16;
    for (let y = 0; y <= ry; y++) {
      const ins = Math.round((ry - y) * 1.4) + 2;
      f(y % 4 === 1 ? '#3a3a48' : '#5a5a6a', ins, y, w - 2 * ins, 1);
    }
    f('#8a8a9a', w / 2 - 1, 0, 2, 3);
    f('#2a2a34', 1, ry, w - 2, h - ry);
    f('#4a4a58', 2, ry + 1, w - 4, h - ry - 2);
    for (let x = 3; x < w - 2; x += 4) f('#9a9aa8', x, ry + 1, 1, h - ry - 2);
    f('#9a9aa8', 2, ry + 1, w - 4, 1);
    f('#9a9aa8', 2, ry + 12, w - 4, 1);
    for (const hx of [8, 52]) {
      f('#8ab8e8', hx, ry + 5, 6, 4);
      f('#3a5a8a', hx - 2, ry + 4, 2, 3);
      f('#3a5a8a', hx + 6, ry + 4, 2, 3);
      f('#eabf98', hx + 2, ry + 3, 2, 2);
      f('#ffd34a', hx + 1, ry + 9, 1, 2);
      f('#ffd34a', hx + 4, ry + 9, 1, 2);
    }
    f('#2a1810', dx + 2, 32, 12, h - 32);
    f('#6a6a7a', dx + 3, 33, 10, h - 33);
    for (let x = dx + 4; x < dx + 13; x += 3) f('#2a2a34', x, 33, 1, h - 33);
    f('#ffd34a', dx + 11, 42, 1, 2);
    f('#f0e8d0', dx - 1, ry + 1, 18, 7);
    f('#3a2418', dx - 1, ry + 1, 18, 1);
    f('#8ab8e8', dx + 3, ry + 3, 10, 3);
    f('#3a5a8a', dx + 1, ry + 2, 3, 2);
    f('#3a5a8a', dx + 12, ry + 2, 3, 2);
    return;
  }
  if (b.farmb === 'glass') {
    const ry = 16;
    f('#4a8a3a', 2, ry, w - 4, h - ry - 8);
    for (let k = 0; k < 14; k++)
      f(k % 2 ? '#6ab84a' : '#3a7a2a', 4 + ((k * 13) % (w - 12)), ry + 6 + ((k * 7) % 14), 5, 4);
    for (let k = 0; k < 6; k++) f('#e85a7a', 6 + k * 12, ry + 8 + (k % 3) * 4, 2, 2);
    for (let y = 0; y <= ry; y++) {
      const ins = Math.round((ry - y) * 1.6) + 2;
      f(y === 0 || y === ry ? '#f0f8ff' : '#bfe0f8', ins, y, w - 2 * ins, 1);
      f('#f0f8ff', ins, y, 1, 1);
      f('#f0f8ff', w - ins - 1, y, 1, 1);
    }
    for (let x = 6; x < w - 4; x += 8) {
      const top = Math.max(0, ry - Math.round(Math.min(x, w - x) / 1.6));
      f('#f0f8ff', x, top, 1, ry - top);
    }
    c.save();
    c.globalAlpha = 0.4;
    f('#bfe0f8', 2, ry, w - 4, h - ry - 8);
    c.restore();
    f('#f0f8ff', 1, ry, w - 2, 2);
    for (let x = 1; x < w; x += 10) f('#f0f8ff', x, ry, 1, h - ry - 8);
    f('#f0f8ff', 1, ry + 11, w - 2, 1);
    f('#ffffff', 5, ry + 3, 2, 1);
    f('#ffffff', 25, ry + 3, 2, 1);
    f('#ffffff', 55, ry + 3, 2, 1);
    f('#6a6a7a', 0, h - 8, w, 8);
    for (let x = 0; x < w; x += 6) {
      const xx = x + (Math.floor(x / 6) % 2) * 3;
      f('#8a8a9a', xx, h - 7, Math.min(5, w - 1 - xx), 3);
    }
    f('#5a5a6a', 0, h - 8, w, 1);
    f('#f0f8ff', dx + 2, ry + 4, 12, h - ry - 4);
    f('#a8d0f0', dx + 3, ry + 5, 10, h - ry - 5);
    f('#4a8a3a', dx + 4, ry + 14, 8, h - ry - 14);
    c.save();
    c.globalAlpha = 0.45;
    f('#bfe0f8', dx + 3, ry + 5, 10, h - ry - 5);
    c.restore();
    f('#f0f8ff', dx + 8, ry + 5, 1, h - ry - 5);
    f('#ffd34a', dx + 11, ry + 20, 1, 2);
    return;
  }
}
hook(
  'drawOverlays',
  'v3.8: v3.125: the coop, barn and greenhouse each get…',
  dov3 =>
    function (c) {
      if (!IM || !(IM.buildings || []).some(b => b.farmb)) return dov3(c);
      const all = IM.buildings;
      IM.buildings = all.filter(b => !b.farmb);
      try {
        dov3(c);
      } finally {
        IM.buildings = all;
      }
      for (const b of all) if (b.farmb) drawFarmBuilding(c, b);
    }
);
// #endregion
// #region v3.123: the Chicken Coop — step inside to see every hen you own (up to 100).…
/* v3.123: the Chicken Coop — step inside to see every hen you own (up to 100). A straw aisle runs up the middle
   so the flock never hems you in; nest boxes line the back wall. */
const COOP_CAP = 100;
{
  const P = MON.chick;
  MON.chickb = { ...P, name: 'Hen', pal: { w: '#b8743a', r: '#e83a3a', y: '#f0b030', e: '#1b1012' }, map: P.map };
  MON.chickk = { ...P, name: 'Hen', pal: { w: '#3a3440', r: '#e83a3a', y: '#f0b030', e: '#f0f0f0' }, map: P.map };
  for (const k of ['chickb', 'chickk']) {
    const q = MON[k];
    q.h = q.map.length;
    q.w = Math.max(...q.map.map(r => r.length));
  }
}
const HEN_NAMES = [
  'Henrietta',
  'Clucky',
  'Pepper',
  'Nugget',
  'Biscuit',
  'Marigold',
  'Dot',
  'Ginger',
  'Speckles',
  'Penny',
  'Butter',
  'Maple',
  'Hazel',
  'Olive',
  'Rosie',
  'Daisy',
  'Goldie',
  'Pip',
  'Waffles',
  'Duchess',
  'Sunny',
  'Cinnamon',
  'Pearl',
  'Mabel',
];
const HEN_LINES = [
  'Bawk! She tilts her head at you.',
  'Bok bok. She is very proud of this morning’s egg.',
  'She pecks at a stray grain of corn.',
  'Cluck. She fluffs up and settles in the straw.',
  'She eyes your boots, decides they aren’t food, and wanders off.',
  'Bawk bawk! Someone is feeling chatty.',
];
let coopNpcCache = null,
  coopKey = -1;
function coopNpcs() {
  const n = Math.min(COOP_CAP, S && S.flags && S.flags.farm ? farm().animals.chicken || 0 : 0);
  if (coopNpcCache && coopKey === n) return coopNpcCache;
  coopKey = n;
  const L = [],
    pens = [
      [1, 4, 12, 14],
      [17, 4, 28, 14],
    ],
    spots = [];
  for (const [x0, y0, x1, y1] of pens)
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) spots.push([x, y, x0 < 14 ? pens[0] : pens[1]]);
  for (let k = 0; k < n; k++) {
    const [x, y, w] = spots[(k * 37) % spots.length],
      nm =
        HEN_NAMES[k % HEN_NAMES.length] + (k >= HEN_NAMES.length ? ' ' + (1 + Math.floor(k / HEN_NAMES.length)) : '');
    L.push({
      x,
      y,
      mon: ['chick', 'chickb', 'chickk'][k % 3],
      sc: 1,
      wander: w,
      talk: () => [`${nm}: ${HEN_LINES[(k + Math.floor(performance.now() / 4000)) % HEN_LINES.length]}`],
    });
  }
  coopNpcCache = L;
  return L;
}
MAPS.coop = {
  id: 'coop',
  name: 'Chicken Coop',
  dynamic: true,
  w: 30,
  h: 18,
  parent: 'farm',
  parentPos: { x: 10 * CT + 8, y: 21 * CT + 8 },
  entry: { x: 14 * CT + 8, y: 16 * CT + 8 },
  leave: 'Back outside',
  get hello() {
    const n = farm().animals.chicken || 0;
    return n
      ? `Warm straw and a lot of opinions. ${n} hen${n === 1 ? '' : 's'} live here.`
      : 'An empty coop, fresh straw and quiet nest boxes. Bobby sells chickens.';
  },
  rooms: [{ n: 'Chicken Coop', x0: 0, y0: 0, x1: 29, y1: 17 }],
  get npcs() {
    return coopNpcs();
  },
  build() {
    const g = gridFill(this.w, this.h, 'ç');
    for (let x = 0; x < this.w; x++) {
      g[0][x] = 'Ç';
      g[this.h - 1][x] = 'Ç';
    }
    for (let y = 0; y < this.h; y++) {
      g[y][0] = 'Ç';
      g[y][this.w - 1] = 'Ç';
    }
    for (let x = 1; x < this.w - 1; x++) g[1][x] = x >= 13 && x <= 16 ? 'ć' : 'ñ';
    for (let x = 2; x <= 11; x += 3) g[2][x] = 'Ñ';
    for (let x = 18; x <= 27; x += 3) g[2][x] = 'Ñ';
    for (let y = 2; y < this.h - 1; y++) {
      g[y][14] = g[y][15] = 'ð';
    }
    g[2][14] = 'ŵ';
    g[2][15] = 'ŵ';
    g[this.h - 1][14] = 'E';
    g[this.h - 1][15] = 'E';
    return g;
  },
  onEnter() {
    farmTick();
  },
};
OUTDOOR.delete('coop');
for (const c of ['Ç', 'ñ', 'Ñ', 'ŵ', 'ć']) C_BLOCK.add(c);
hook(
  'drawExtraTile',
  'v3.8: v3.123: the Chicken Coop — step inside to see…',
  de2 =>
    function (t, tx, ty, f, ch) {
      if (!(IM && (IM.id === 'coop' || IM.id === 'barn'))) return de2(t, tx, ty, f, ch);
      const r = k => ((((tx * 73856093) ^ (ty * 19349663) ^ (k * 83492791)) >>> 0) % 1000) / 1000;
      const straw = () => {
        f('#c8a04a', 0, 0, 16, 16);
        for (let k = 0; k < 6; k++) {
          const x = (r(k) * 14) | 0,
            y = (r(k + 9) * 15) | 0;
          f(k % 2 ? '#e8c870' : '#a8803a', x, y, 3, 1);
        }
      };
      const boards = () => {
        f('#8a5a2a', 0, 0, 16, 16);
        for (let y = 3; y < 16; y += 4) f('#6a4220', 0, y, 16, 1);
        f('#a8703a', (ty % 2) * 8, 0, 1, 16);
      };
      switch (t) {
        case 'ç':
          straw();
          break;
        case 'ð':
          boards();
          break;
        case 'Ç':
          f('#6a4220', 0, 0, 16, 16);
          f('#8a5a2a', 1, 0, 6, 16);
          f('#8a5a2a', 9, 0, 6, 16);
          f('#a8703a', 1, 0, 1, 16);
          f('#a8703a', 9, 0, 1, 16);
          break;
        case 'ć':
          f('#6a4220', 0, 0, 16, 16);
          f('#8a5a2a', 1, 0, 6, 16);
          f('#8a5a2a', 9, 0, 6, 16);
          f('#ffd34a', 6, 5, 4, 4);
          f('#ffffff', 7, 6, 1, 1);
          break;
        case 'ñ':
          f('#6a4220', 0, 0, 16, 16);
          f('#8a5a2a', 1, 2, 14, 13);
          f('#3a2410', 2, 4, 12, 8);
          f('#e8c870', 2, 9, 12, 3);
          {
            const F = S.flags.farm,
              lay = F && F.animals.chicken > 0 && (tx + ty) % 3 !== 0;
            if (lay) {
              f('#f8f4e8', 5, 8, 3, 3);
              f('#ffffff', 5, 8, 1, 1);
              if (tx % 2 === 0) {
                f('#e8d8b8', 9, 8, 3, 3);
              }
            }
          }
          f('#a8703a', 1, 2, 14, 1);
          break;
        case 'Ñ':
          straw();
          f('#5a3a1e', 1, 7, 14, 2);
          f('#8a5a2a', 1, 6, 14, 1);
          f('#5a3a1e', 2, 8, 2, 8);
          f('#5a3a1e', 12, 8, 2, 8);
          break;
        case 'ĥ':
          straw();
          f('#8a6a2a', 1, 3, 14, 12);
          f('#e8c870', 2, 4, 12, 10);
          f('#c8a04a', 2, 7, 12, 1);
          f('#c8a04a', 2, 11, 12, 1);
          f('#a8803a', 7, 4, 1, 10);
          break;
        case 'ḿ':
          boards();
          for (const x of [2, 9]) {
            f('#8a8a9a', x, 4, 5, 11);
            f('#c8c8d8', x, 4, 5, 2);
            f('#5a5a6a', x + 1, 2, 3, 2);
          }
          break;
        case 'Ŧ':
          straw();
          f('#5a3a1e', 0, 6, 16, 2);
          f('#8a5a2a', 0, 5, 16, 1);
          f('#5a3a1e', 0, 11, 16, 2);
          f('#5a3a1e', (tx % 2) * 12 + 1, 4, 2, 12);
          break;
        case 'ŵ':
          boards();
          f('#5a5a6a', 2, 4, 12, 10);
          f('#8a8a9a', 2, 4, 12, 2);
          f('#e8c870', 4, 7, 8, 4);
          f('#2a4a8a', 3, 11, 10, 2);
          break;
        default:
          return de2(t, tx, ty, f, ch);
      }
    }
);
{
  layer('interact', 'coop@4341', function (ia2, tx, ty) {
    if (IM && IM.id === 'coop' && !npcAt(tx, ty)) {
      const t = CASTLE[ty] && CASTLE[ty][tx],
        F = farm(),
        n = F.animals.chicken || 0;
      if (t === 'ñ')
        return showDialog([
          n
            ? `Nest boxes, warm and full. Your ${n} hen${n === 1 ? '' : 's'} lay ${n * 3} eggs a day, and Bobby gathers them into the shipping crates every morning.`
            : 'Empty nest boxes. Buy chickens from Bobby and they’ll fill up fast.',
        ]);
      if (t === 'ŵ') return showDialog(['A feed trough and water tin. Bobby keeps them topped up.']);
      if (t === 'Ñ') return showDialog(['A roosting perch, worn smooth by many small feet.']);
      if (t === 'ć')
        return showDialog([`The Chicken Coop · ${n} of ${COOP_CAP} hens. Buy more from Bobby (Animals tab).`]);
    }
    return ia2(tx, ty);
  });
}

// #endregion
// #region v3.124: the Barn — step inside to see every cow and sheep (up to 100 of…
/* v3.124: the Barn — step inside to see every cow and sheep (up to 100 of each). Cows graze the left stalls,
   sheep the right, with a plank aisle between and hay bales, milk cans and a water trough along the back. */
const BARN_CAP = 100;
{
  const P = MON.cow;
  MON.cowb = { ...P, name: 'Cow', pal: { ...P.pal, w: '#8a5a34', k: '#f4f0e8' }, map: P.map };
  MON.cowb.h = P.h;
  MON.cowb.w = P.w;
  const Q = MON.sheep;
  MON.sheepk = { ...Q, name: 'Sheep', pal: { ...Q.pal, w: '#4a4048', W: '#2e2830' }, map: Q.map };
  MON.sheepk.h = Q.h;
  MON.sheepk.w = Q.w;
}
const COW_NAMES = [
  'Bessie',
  'Clover',
  'Buttercup',
  'Daisy',
  'Moo-reen',
  'Annabelle',
  'Hazel',
  'Patches',
  'Rosie',
  'Magnolia',
  'Penelope',
  'Duchess',
  'Bluebell',
  'Honey',
  'Dolly',
  'Marigold',
];
const SHEEP_NAMES = [
  'Woolly',
  'Lamb Chop',
  'Fluff',
  'Cotton',
  'Shaun',
  'Dolly',
  'Bramble',
  'Cloud',
  'Nimbus',
  'Puff',
  'Barley',
  'Sage',
  'Willow',
  'Pippin',
  'Tumble',
  'Fleece',
];
const COW_LINES = [
  'Mooo. She chews thoughtfully.',
  'She swishes her tail at a fly.',
  'Moo! She nudges you for a scratch behind the ears.',
  'She looks at you with enormous, patient eyes.',
];
const SHEEP_LINES = [
  'Baa. Her wool is coming in thick.',
  'Baaa! She bumps your knee.',
  'She munches hay and ignores you completely.',
  'A very fluffy, very content sheep.',
];
let barnNpcCache = null,
  barnKey = '';
function barnNpcs() {
  const A = S && S.flags && S.flags.farm ? farm().animals : {},
    nc = Math.min(BARN_CAP, A.cow || 0),
    ns = Math.min(BARN_CAP, A.sheep || 0),
    key = nc + ',' + ns;
  if (barnNpcCache && barnKey === key) return barnNpcCache;
  barnKey = key;
  const L = [],
    mk = (n, pen, mons, names, lines, sc) => {
      const [x0, y0, x1, y1] = pen,
        sp = [];
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) sp.push([x, y]);
      for (let k = 0; k < n; k++) {
        const [x, y] = sp[(k * 37) % sp.length],
          nm = names[k % names.length] + (k >= names.length ? ' ' + (1 + Math.floor(k / names.length)) : '');
        L.push({
          x,
          y,
          mon: mons[k % mons.length],
          sc,
          wander: pen,
          talk: () => [`${nm}: ${lines[(k + Math.floor(performance.now() / 4000)) % lines.length]}`],
        });
      }
    };
  mk(nc, [1, 4, 16, 21], ['cow', 'cowb'], COW_NAMES, COW_LINES, 1.4);
  mk(ns, [21, 4, 36, 21], ['sheep', 'sheepk'], SHEEP_NAMES, SHEEP_LINES, 1.1);
  barnNpcCache = L;
  return L;
}
MAPS.barn = {
  id: 'barn',
  name: 'Barn',
  dynamic: true,
  w: 38,
  h: 24,
  parent: 'farm',
  parentPos: { x: 10 * CT + 8, y: 17 * CT + 8 },
  entry: { x: 18 * CT + 8, y: 22 * CT + 8 },
  leave: 'Back outside',
  get hello() {
    const A = farm().animals;
    return A.cow || A.sheep
      ? `Hay, warm breath and a lot of chewing. ${A.cow} cow${A.cow === 1 ? '' : 's'} and ${A.sheep} sheep live here.`
      : 'An empty barn, fresh hay and quiet stalls. Bobby sells cows and sheep.';
  },
  rooms: [{ n: 'Barn', x0: 0, y0: 0, x1: 37, y1: 23 }],
  get npcs() {
    return barnNpcs();
  },
  build() {
    const g = gridFill(this.w, this.h, 'ç');
    for (let x = 0; x < this.w; x++) {
      g[0][x] = 'Ç';
      g[this.h - 1][x] = 'Ç';
    }
    for (let y = 0; y < this.h; y++) {
      g[y][0] = 'Ç';
      g[y][this.w - 1] = 'Ç';
    }
    for (let x = 1; x < this.w - 1; x++) g[1][x] = x >= 17 && x <= 20 ? 'ć' : x % 5 === 0 ? 'ḿ' : 'ĥ';
    for (let x = 1; x <= 16; x++) g[2][x] = x % 4 === 2 ? 'ŵ' : 'ç';
    for (let x = 21; x <= 36; x++) g[2][x] = x % 4 === 3 ? 'ŵ' : 'ç';
    for (let y = 2; y < this.h - 1; y++) {
      g[y][17] = 'Ŧ';
      g[y][20] = 'Ŧ';
      g[y][18] = g[y][19] = 'ð';
    }
    g[12][17] = g[12][20] = 'ð';
    g[13][17] = g[13][20] = 'ð';
    g[this.h - 1][18] = 'E';
    g[this.h - 1][19] = 'E';
    return g;
  },
  onEnter() {
    farmTick();
  },
};
OUTDOOR.delete('barn');
for (const c of ['ĥ', 'ḿ', 'Ŧ']) C_BLOCK.add(c);
{
  layer('interact', 'barn@4376', function (ia3, tx, ty) {
    if (IM && IM.id === 'barn' && !npcAt(tx, ty)) {
      const t = CASTLE[ty] && CASTLE[ty][tx],
        A = farm().animals;
      if (t === 'ĥ') return showDialog(['Sweet-smelling hay, stacked high. Bobby keeps the loft full.']);
      if (t === 'ḿ')
        return showDialog([
          A.cow
            ? `Milk cans. Your ${A.cow} cow${A.cow === 1 ? '' : 's'} give ${A.cow} milk a day, gathered into the shipping crates each morning.`
            : 'Empty milk cans. Buy cows from Bobby to fill them.',
        ]);
      if (t === 'ŵ')
        return showDialog([
          A.sheep
            ? `A water trough. Your ${A.sheep} sheep give ${A.sheep} wool every other day.`
            : 'A water trough, clean and full.',
        ]);
      if (t === 'Ŧ') return showDialog(['A sturdy stall rail.']);
      if (t === 'ć')
        return showDialog([
          `The Barn · ${A.cow} of ${BARN_CAP} cows · ${A.sheep} of ${BARN_CAP} sheep. Buy more from Bobby (Animals tab).`,
        ]);
    }
    return ia3(tx, ty);
  });
}

// #endregion
// #region v3.131: the Rabbitry — buy a breeding pair, they multiply every morning (up…
/* v3.131: the Rabbitry — buy a breeding pair, they multiply every morning (up to 100), and everything over the
   breeders goes to the larder as Hare Haunch for the diners. Walk inside to see the bunnies. */
const RAB_CAP = 100,
  RAB_KEEP0 = 12,
  RAB_KEEP_MAX = 66,
  RAB_PAIR = 600;
// #endregion
// #region v3.141: you choose how many breeders stay in the hutches; more breeders,…
/* v3.141: you choose how many breeders stay in the hutches; more breeders, more Hare Haunch a day */
function rabKeep() {
  const R = rabbits();
  return Math.max(2, Math.min(RAB_KEEP_MAX, R.keep || RAB_KEEP0));
}
{
  const P = MON.thornhare,
    mp = P.map.map(r => r.replace(/[tT]/g, '.'));
  const mk = (b, d, w) => ({
    name: 'Rabbit',
    hp: 1,
    scale: 1,
    weak: [],
    pal: { b, d, w, e: '#1b1012', p: '#e08a9a' },
    map: mp,
    h: mp.length,
    w: Math.max(...mp.map(r => r.length)),
  });
  MON.bunny = mk('#c8a07a', '#7a5a3a', '#f4ece0');
  MON.bunnyw = mk('#f4f0ec', '#c8c0b8', '#ffffff');
  MON.bunnyg = mk('#9a9aa8', '#5a5a68', '#e8e8f0');
  MON.bunnyk = mk('#4a4048', '#2a2228', '#d8d0d8');
}
function rabbits() {
  const F = farm();
  if (!F.rabbits) F.rabbits = { n: 0, auto: true, got: 0 };
  return F.rabbits;
}
hook(
  'farmDay',
  'v3.8: v3.141: you choose how many breeders stay in the…',
  fd1 =>
    function (d, last) {
      const r = fd1(d, last);
      try {
        const F = farm(),
          R = rabbits();
        if (F.built.rabbitry && R.n >= 2) {
          R.n = Math.min(RAB_CAP, R.n + Math.max(1, Math.floor(R.n * 0.5)));
          if (R.auto && R.n > rabKeep()) {
            const q = R.n - rabKeep();
            R.n = rabKeep();
            const L = larder();
            L.m_hare = (L.m_hare || 0) + q;
            R.got = (R.got || 0) + q;
            if (last) {
              F.news = F.news || [];
              F.news.push(`The rabbitry sent ${q} Hare Haunch to the larder.`);
            }
          }
        }
      } catch (e) {
        errNote(e, 7);
      }
      return r;
    }
);
function rabbitRow(row, btn) {
  const B = farm().built,
    R = rabbits();
  if (!B.rabbitry)
    return row(
      'Rabbits',
      'Needs a Rabbitry (Build tab)',
      btn(`Buy a pair · ${fmtG(RAB_PAIR)}`, 'data-rab="buy"', true)
    );
  return row(
    'Rabbits',
    `${R.n} of ${RAB_CAP} owned · Hare Haunch daily · set breeders at the rabbitry sign`,
    btn(`Buy a pair · ${fmtG(RAB_PAIR)}`, 'data-rab="buy"', S.gil < RAB_PAIR || R.n >= RAB_CAP - 1)
  );
}
setTimeout(
  () =>
    fOv.addEventListener('click', e => {
      const b = e.target.closest('[data-rab]');
      if (!b || b.disabled) return;
      const R = rabbits();
      if (b.dataset.rab === 'buy' && S.gil >= RAB_PAIR) {
        S.gil -= RAB_PAIR;
        R.n = Math.min(RAB_CAP, R.n + 2);
        fNote = 'A pair of rabbits hops into the rabbitry.';
        if (IM && IM.id === 'rabbitry') NPCS = MAPS.rabbitry.npcs;
      }
      if (/^k-?\d+$/.test(b.dataset.rab)) {
        R.keep = Math.max(2, Math.min(RAB_KEEP_MAX, rabKeep() + Number(b.dataset.rab.slice(1))));
        fNote = `The rabbitry will keep ${R.keep} breeders, about ${Math.floor(R.keep * 0.5)} Hare Haunch a day.`;
      }
      if (b.dataset.rab === 'auto') {
        R.auto = !R.auto;
        fNote = R.auto
          ? `Extras over ${rabKeep()} will go to the larder each morning.`
          : 'The rabbits will be left to fill the hutches.';
      }
      drawFarm();
      saveGame();
    }),
  0
);
const RAB_LINES = [
  'She wiggles her nose at you.',
  'He thumps a hind foot, then forgets why.',
  'She nibbles a carrot top with great concentration.',
  'A very round rabbit, mid-flop.',
  'He does a little hop-twist in the straw.',
];
let rabNpcCache = null,
  rabKey = -1;
function rabNpcs() {
  const n = Math.min(RAB_CAP, S && S.flags && S.flags.farm ? rabbits().n : 0);
  if (rabNpcCache && rabKey === n) return rabNpcCache;
  rabKey = n;
  const L = [],
    pens = [
      [1, 4, 9, 12],
      [14, 4, 22, 12],
    ],
    sp = [];
  for (const P of pens) for (let y = P[1]; y <= P[3]; y++) for (let x = P[0]; x <= P[2]; x++) sp.push([x, y, P]);
  for (let k = 0; k < n; k++) {
    const [x, y, P] = sp[(k * 37) % sp.length];
    L.push({
      x,
      y,
      mon: ['bunny', 'bunnyw', 'bunnyg', 'bunnyk'][k % 4],
      sc: 1,
      wander: P,
      talk: () => [RAB_LINES[(k + Math.floor(performance.now() / 4000)) % RAB_LINES.length]],
    });
  }
  rabNpcCache = L;
  return L;
}
MAPS.rabbitry = {
  id: 'rabbitry',
  name: 'Rabbitry',
  dynamic: true,
  w: 24,
  h: 15,
  parent: 'farm',
  parentPos: { x: 10 * CT + 8, y: 25 * CT + 8 },
  entry: { x: 11 * CT + 8, y: 13 * CT + 8 },
  leave: 'Back outside',
  get hello() {
    const n = rabbits().n;
    return n
      ? `Soft straw and a lot of twitching noses. ${n} rabbit${n === 1 ? '' : 's'} live here.`
      : 'Empty hutches and fresh straw. Buy a breeding pair at the sign.';
  },
  rooms: [{ n: 'Rabbitry', x0: 0, y0: 0, x1: 23, y1: 14 }],
  get npcs() {
    return rabNpcs();
  },
  build() {
    const g = gridFill(this.w, this.h, 'ç');
    for (let x = 0; x < this.w; x++) {
      g[0][x] = 'Ç';
      g[this.h - 1][x] = 'Ç';
    }
    for (let y = 0; y < this.h; y++) {
      g[y][0] = 'Ç';
      g[y][this.w - 1] = 'Ç';
    }
    for (let x = 1; x < this.w - 1; x++) g[1][x] = x >= 10 && x <= 13 ? 'ć' : 'ħ';
    for (const x of [3, 7, 16, 20]) g[2][x] = 'ŵ';
    for (let y = 2; y < this.h - 1; y++) {
      g[y][11] = g[y][12] = 'ð';
    }
    g[this.h - 1][11] = 'E';
    g[this.h - 1][12] = 'E';
    return g;
  },
  onEnter() {
    farmTick();
  },
};
OUTDOOR.delete('rabbitry');
C_BLOCK.add('ħ');
hook(
  'drawExtraTile',
  'v3.8: v3.141: you choose how many breeders stay in the…',
  de6 =>
    function (t, tx, ty, f, ch) {
      if (!(IM && IM.id === 'rabbitry')) return de6(t, tx, ty, f, ch);
      if (t === 'ħ') {
        f('#6a4220', 0, 0, 16, 16);
        f('#8a5a2a', 1, 2, 14, 13);
        f('#d8d8e0', 2, 4, 12, 9);
        for (let k = 0; k < 12; k += 3) f('#9a9aa8', 2 + k, 4, 1, 9);
        for (let k = 0; k < 9; k += 3) f('#9a9aa8', 2, 4 + k, 12, 1);
        f('#e8c870', 2, 11, 12, 2);
        if (tx % 3 === 0) {
          f('#f0ece8', 6, 8, 4, 3);
          f('#f0ece8', 7, 6, 1, 2);
          f('#f0ece8', 9, 6, 1, 2);
        }
        f('#a8703a', 1, 2, 14, 1);
        return;
      }
      if (t === 'ŵ') {
        f('#c8a04a', 0, 0, 16, 16);
        f('#8a5a2a', 2, 6, 12, 7);
        f('#5a3a1e', 2, 6, 12, 1);
        for (const x of [4, 8, 11]) {
          f('#f08a2a', x, 8, 2, 4);
          f('#4aa83a', x, 7, 2, 1);
        }
        return;
      }
      const hx = IM.id;
      IM.id = 'coop';
      try {
        return de6(t, tx, ty, f, ch);
      } finally {
        IM.id = hx;
      }
    }
);
{
  layer('interact', 'rabbitry@4422', function (ia5, tx, ty) {
    if (IM && IM.id === 'rabbitry' && !npcAt(tx, ty)) {
      const t = CASTLE[ty] && CASTLE[ty][tx],
        R = rabbits();
      if (t === 'ħ')
        return showDialog([
          R.n
            ? `Warm hutches. ${R.n} rabbit${R.n === 1 ? '' : 's'}; they breed every morning.`
            : 'Empty hutches, waiting for a pair of rabbits.',
        ]);
      if (t === 'ŵ') return showDialog(['A trough of carrots and greens. Bobby keeps it full.']);
      if (t === 'ć') return rabSign();
    }
    if (IM && IM.id === 'farm' && !npcAt(tx, ty) && CASTLE[ty] && CASTLE[ty][tx] === 'd') {
      const D = (IM.doors || {})[tx + ',' + ty];
      if (D && D.farmrabbit) return enterInterior('rabbitry');
    }
    return ia5(tx, ty);
  });
}

// #endregion
// #region v3.132: the Harpy Aviary — harpies kept in iron cages; a breeding pair…
/* v3.132: the Harpy Aviary — harpies kept in iron cages; a breeding pair hatches more each morning (up to 40),
   and everything over the breeders goes to the larder as Harpy Wing for the diners. */
const HARP_CAP = 40,
  HARP_KEEP0 = 8,
  HARP_KEEP_MAX = 32,
  HARP_PAIR = 3000;
// #endregion
// #region v3.157: like the rabbitry, you choose how many harpies stay to breed; the…
/* v3.157: like the rabbitry, you choose how many harpies stay to breed; the rest go to the larder */
function harpKeep() {
  const R = harpies();
  return Math.max(2, Math.min(HARP_KEEP_MAX, R.keep || HARP_KEEP0));
}
function harpies() {
  const F = farm();
  if (!F.harpies) F.harpies = { n: 0, auto: true, got: 0 };
  return F.harpies;
}
hook(
  'farmDay',
  'v3.8: v3.157: like the rabbitry, you choose how many…',
  fd2 =>
    function (d, last) {
      const r = fd2(d, last);
      try {
        const F = farm(),
          R = harpies();
        if (F.built.aviary && R.n >= 2) {
          R.n = Math.min(HARP_CAP, R.n + Math.max(1, Math.floor(R.n * 0.25)));
          if (R.auto && R.n > harpKeep()) {
            const q = R.n - harpKeep();
            R.n = harpKeep();
            const L = larder();
            L.m_harpy = (L.m_harpy || 0) + q;
            R.got = (R.got || 0) + q;
            if (last) {
              F.news = F.news || [];
              F.news.push(`The aviary sent ${q} Harpy Wing to the larder.`);
            }
          }
        }
      } catch (e) {
        errNote(e, 8);
      }
      return r;
    }
);
function harpyRow(row, btn) {
  const B = farm().built,
    R = harpies();
  if (!B.aviary)
    return row(
      'Harpies',
      'Needs a Harpy Aviary (Build tab)',
      btn(`Buy a pair · ${fmtG(HARP_PAIR)}`, 'data-harp="buy"', true)
    );
  return row(
    'Harpies',
    `${R.n} of ${HARP_CAP} owned · Harpy Wing daily · set breeders at the aviary sign`,
    btn(`Buy a pair · ${fmtG(HARP_PAIR)}`, 'data-harp="buy"', S.gil < HARP_PAIR || R.n >= HARP_CAP - 1)
  );
}
function harpyBuy() {
  const R = harpies();
  if (S.gil < HARP_PAIR || R.n >= HARP_CAP - 1) return false;
  S.gil -= HARP_PAIR;
  R.n += 2;
  if (IM && IM.id === 'aviary') NPCS = MAPS.aviary.npcs;
  saveGame();
  return true;
}
setTimeout(
  () =>
    fOv.addEventListener('click', e => {
      const b = e.target.closest('[data-harp]');
      if (!b || b.disabled) return;
      const R = harpies();
      if (b.dataset.harp === 'buy' && harpyBuy()) fNote = 'A pair of harpies screeches its way into the aviary.';
      if (b.dataset.harp === 'auto') {
        R.auto = !R.auto;
        fNote = R.auto
          ? `Extras over ${harpKeep()} will go to the larder each morning.`
          : 'The harpies will be left to fill the cages.';
      }
      drawFarm();
      saveGame();
    }),
  0
);
const HARP_LINES = [
  'Skree! She rattles the bars and glares.',
  'He preens a blue wing and pointedly ignores you.',
  'She eyes your fingers with professional interest.',
  'A low, unfriendly hiss.',
  'He fluffs up and settles on his perch.',
];
const AV_CAGES = (() => {
  const o = [];
  for (const y of [9, 6, 3]) for (const x of [2, 3, 4, 5, 6, 7, 8, 9, 13, 14, 15, 16, 17, 18, 19, 20]) o.push([x, y]);
  return o;
})();
let avNpcCache = null,
  avKey = -1;
function avNpcs() {
  const n = Math.min(HARP_CAP, S && S.flags && S.flags.farm ? harpies().n : 0);
  if (avNpcCache && avKey === n) return avNpcCache;
  avKey = n;
  avNpcCache = AV_CAGES.slice(0, n).map(([x, y], k) => ({
    x,
    y,
    mon: k % 3 === 2 ? 'seaharpy' : 'harpy',
    sc: 1,
    talk: () => [HARP_LINES[(k + Math.floor(performance.now() / 4000)) % HARP_LINES.length]],
  }));
  return avNpcCache;
}
MAPS.aviary = {
  id: 'aviary',
  name: 'Harpy Aviary',
  dynamic: true,
  w: 23,
  h: 14,
  parent: 'farm',
  parentPos: { x: 29 * CT + 8, y: 26 * CT + 8 },
  entry: { x: 11 * CT + 8, y: 12 * CT + 8 },
  leave: 'Back outside',
  get hello() {
    const n = harpies().n;
    return n
      ? `Feathers, screeching and iron bars. ${n} harp${n === 1 ? 'y' : 'ies'} glare at you from their cages.`
      : 'Empty iron cages. Buy a breeding pair at the sign.';
  },
  rooms: [{ n: 'Harpy Aviary', x0: 0, y0: 0, x1: 22, y1: 13 }],
  get npcs() {
    return avNpcs();
  },
  build() {
    const g = gridFill(this.w, this.h, 'ʙ');
    for (let x = 0; x < this.w; x++) {
      g[0][x] = 'ʁ';
      g[this.h - 1][x] = 'ʁ';
    }
    for (let y = 0; y < this.h; y++) {
      g[y][0] = 'ʁ';
      g[y][this.w - 1] = 'ʁ';
    }
    for (const [x, y] of AV_CAGES) g[y][x] = 'ǂ';
    g[1][11] = 'ć';
    for (let y = 1; y < this.h - 1; y++) if (g[y][11] === 'ʙ') g[y][11] = 'ʙ';
    g[this.h - 1][11] = 'E';
    return g;
  },
  onEnter() {
    farmTick();
  },
};
OUTDOOR.delete('aviary');
for (const c of ['ǂ', 'ʁ']) C_BLOCK.add(c);
hook(
  'drawExtraTile',
  'v3.8: v3.157: like the rabbitry, you choose how many…',
  de7 =>
    function (t, tx, ty, f, ch) {
      if (!(IM && IM.id === 'aviary')) return de7(t, tx, ty, f, ch);
      if (t === 'ʙ') {
        f('#4a4a54', 0, 0, 16, 16);
        f('#3e3e48', 0, 0, 8, 8);
        f('#3e3e48', 8, 8, 8, 8);
        if ((tx * 3 + ty) % 5 === 0) {
          f('#8ab8e8', 5, 6, 3, 1);
          f('#e8f0ff', 6, 7, 2, 1);
        }
        return;
      }
      if (t === 'ʁ') {
        f('#2a2a34', 0, 0, 16, 16);
        f('#3a3a46', 1, 0, 6, 7);
        f('#3a3a46', 9, 8, 6, 7);
        f('#4a4a58', 1, 0, 6, 1);
        f('#4a4a58', 9, 8, 6, 1);
        return;
      }
      if (t === 'ǂ') {
        f('#2a2a30', 0, 0, 16, 16);
        f('#e8c870', 1, 12, 14, 3);
        f('#c8a04a', 2, 13, 12, 1);
        f('#5a3a1e', 2, 9, 12, 1);
        for (let x = 0; x < 16; x += 3) f('#9a9aa8', x, 0, 1, 16);
        f('#9a9aa8', 0, 0, 16, 1);
        f('#9a9aa8', 0, 15, 16, 1);
        f('#c8c8d8', 0, 0, 16, 1);
        return;
      }
      if (t === 'ć') {
        f('#2a2a34', 0, 0, 16, 16);
        f('#f0e8d0', 2, 3, 12, 8);
        f('#3a2418', 2, 3, 12, 1);
        f('#8ab8e8', 5, 6, 6, 2);
        f('#3a5a8a', 3, 5, 2, 2);
        f('#3a5a8a', 11, 5, 2, 2);
        return;
      }
      return de7(t, tx, ty, f, ch);
    }
);
{
  layer('interact', 'aviary@4464', function (ia6, tx, ty) {
    if (IM && IM.id === 'aviary' && !npcAt(tx, ty)) {
      const t = CASTLE[ty] && CASTLE[ty][tx],
        R = harpies();
      if (t === 'ǂ') return showDialog(['An empty iron cage with a perch and fresh straw.']);
      if (t === 'ć') return harpSign();
    }
    if (IM && IM.id === 'farm' && !npcAt(tx, ty) && CASTLE[ty] && CASTLE[ty][tx] === 'd') {
      const D = (IM.doors || {})[tx + ',' + ty];
      if (D && D.farmaviary) return enterInterior('aviary');
    }
    return ia6(tx, ty);
  });
}

hook(
  'drawExtraTile',
  'v3.8: v3.157: like the rabbitry, you choose how many…',
  de1 =>
    function (t, tx, ty, f, ch) {
      if (!(IM && (IM.id === 'farm' || IM.id === 'greenhouse') && '19078^'.includes(t))) return de1(t, tx, ty, f, ch);
      if (t === '^') {
        f('#5a6a7a', 0, 0, 16, 16);
        f('#bfe0f8', 1, 1, 6, 6);
        f('#bfe0f8', 9, 1, 6, 6);
        f('#a8d0f0', 1, 9, 6, 6);
        f('#a8d0f0', 9, 9, 6, 6);
        f('#ffffff', 2, 2, 2, 1);
        f('#ffffff', 10, 2, 2, 1);
        return;
      }
      const grass = () => {
        f('#48a838', 0, 0, 16, 16);
        f('#2f7c24', 3, 5);
        f('#2f7c24', 5, 5);
        f('#2f7c24', 11, 10);
        f('#2f7c24', 13, 10);
      };
      if (t === '9') {
        grass();
        f('#7a5a34', 0, 6, 16, 2);
        f('#7a5a34', 0, 11, 16, 2);
        f('#a07a48', 0, 6, 16, 1);
        for (const x of [1, 13]) {
          f('#5a3a1e', x, 3, 2, 12);
          f('#8a6a3a', x, 3, 1, 12);
        }
        return;
      }
      if (t === '0') {
        grass();
        f('#3a2418', 1, 4, 14, 11);
        f('#8a5a2a', 2, 5, 12, 9);
        f('#a8703a', 2, 5, 12, 2);
        f('#5a3a1e', 2, 9, 12, 1);
        f('#ffd34a', 7, 7, 2, 1);
        return;
      }
      if (t === '7') {
        grass();
        f('#5a5a6a', 2, 6, 12, 9);
        f('#8a8a9a', 2, 6, 12, 2);
        f('#2a4a8a', 4, 8, 8, 4);
        f('#5a3a1e', 2, 0, 2, 8);
        f('#5a3a1e', 12, 0, 2, 8);
        f('#8a5a2a', 1, 0, 14, 2);
        return;
      }
      if (t === '8') {
        grass();
        f('#5a3a1e', 7, 4, 2, 12);
        f('#8a5a2a', 2, 6, 12, 2);
        f('#e8c870', 5, 0, 6, 5);
        f('#3a2418', 6, 2, 1, 1);
        f('#3a2418', 9, 2, 1, 1);
        f('#a83a2a', 4, 0, 8, 1);
        f('#6a8a3a', 5, 7, 6, 5);
        return;
      }
      if (t === '1') {
        const p = S.flags.farm && S.flags.farm.plots[plotKey(tx, ty)];
        if (!p) {
          grass();
          f('#3e9030', 0, 0, 16, 1);
          f('#3e9030', 0, 15, 16, 1);
          f('#7a6a4a', ((tx * 3) % 11) + 2, ((ty * 5) % 11) + 2, 2, 2);
          return;
        }
        f(p.wet ? '#4a3018' : '#6a4a2a', 0, 0, 16, 16);
        for (let y = 2; y < 16; y += 4) f(p.wet ? '#3a2410' : '#5a3a1e', 1, y, 14, 1);
        if (p.st === 'planted' || p.st === 'ready') {
          const C = CROPS[p.c],
            pr = p.st === 'ready' ? 1 : Math.min(0.95, (p.g || 0) / C.days);
          if (pr < 0.34) {
            f('#5ac048', 7, 9, 2, 3);
            f('#8ae070', 6, 8, 1, 1);
            f('#8ae070', 9, 8, 1, 1);
          } else if (pr < 0.99) {
            f('#3a9a3a', 7, 5, 2, 8);
            f('#5ac048', 4, 6, 3, 2);
            f('#5ac048', 9, 7, 3, 2);
            f('#5ac048', 5, 10, 3, 2);
            f('#5ac048', 9, 10, 3, 2);
          } else {
            f('#3a9a3a', 7, 6, 2, 7);
            f('#5ac048', 3, 7, 4, 2);
            f('#5ac048', 9, 7, 4, 2);
            f(C.c, 5, 2, 6, 5);
            f(C.c2, 6, 3, 2, 2);
            f(C.c, 3, 10, 4, 3);
            f(C.c, 9, 10, 4, 3);
          }
        }
        if (p.st === 'dead') {
          f('#7a5a3a', 7, 6, 2, 7);
          f('#8a6a4a', 4, 8, 3, 1);
          f('#8a6a4a', 9, 9, 3, 1);
        }
      }
    }
);
const curPlot = () => {
  if (!IM || (IM.id !== 'farm' && IM.id !== 'greenhouse') || S.scene !== 'castle') return null;
  const x = Math.floor(S.cpos.x / CT),
    y = Math.floor(S.cpos.y / CT);
  return isPlot(x, y) ? plotKey(x, y) : null;
};
function plotsWhere(fn) {
  const F = farm(),
    o = [];
  if (inGH()) {
    for (let y = 2; y <= 13; y++)
      for (let x = 2; x <= 25; x++) {
        const k = 'g:' + x + ',' + y;
        if (fn(F.plots[k], k)) o.push(k);
      }
    return o;
  }
  for (const y of FIELD_ROWS())
    for (let x = FIELD_X0; x <= FIELD_X1; x++) {
      const k = x + ',' + y;
      if (fn(F.plots[k], k)) o.push(k);
    }
  return o;
}
const seedOk = c => inGH() || CROPS[c].s === season();
function farmMenuOpts() {
  const F = farm(),
    k = curPlot(),
    p = k && F.plots[k],
    o = [],
    wellHere = inGH() ? F.built.gwell : F.built.well;
  if (k) {
    if (!p) o.push(opt('fp:till', 'Till this plot', '', 'Break the ground'));
    else if (p.st === 'tilled')
      o.push(
        opt(
          'fp:plant',
          'Plant…',
          '',
          Object.keys(F.seeds).some(c => F.seeds[c] > 0) ? 'Choose seeds' : 'No seeds. Buy some from Bobby',
          !Object.keys(F.seeds).some(c => F.seeds[c] > 0)
        )
      );
    else if (p.st === 'planted')
      o.push(
        opt(
          'fp:water',
          p.wet || wellHere ? 'Watered' : 'Water',
          '',
          `${CROPS[p.c].n} · ${p.g || 0} of ${CROPS[p.c].days} days${wellHere ? ' · the well waters it' : ''}`,
          !!(p.wet || wellHere)
        )
      );
    else if (p.st === 'ready') o.push(opt('fp:harvest', 'Harvest', '', CROPS[p.c].n + ' is ready!'));
    else if (p.st === 'dead') o.push(opt('fp:clear', 'Clear', '', 'Pull the withered plants'));
  }
  const un = plotsWhere(p => !p).length,
    til = plotsWhere(p => p && p.st === 'tilled').length,
    dry = plotsWhere(p => p && p.st === 'planted' && !p.wet).length,
    rdy = plotsWhere(p => p && p.st === 'ready').length,
    dead = plotsWhere(p => p && p.st === 'dead').length;
  if (rdy) o.push(opt('fa:harvest', 'Harvest all', rdy + '', 'Bring in every ripe crop'));
  if (dry && !wellHere) o.push(opt('fa:water', 'Water all', dry + '', 'Water every thirsty plot'));
  if (til) o.push(opt('fa:plant', 'Plant all tilled', til + '', 'Sow one kind of seed across every tilled plot'));
  if (un) o.push(opt('fa:till', 'Till all', un + '', 'Break every untilled plot'));
  if (dead) o.push(opt('fa:clear', 'Clear all', dead + '', 'Pull the withered plants'));
  {
    const pi = pondNear();
    if (pi >= 0) {
      const q = ponds()[pi];
      o.unshift(
        opt(
          'fp:pond',
          'Fish pond…',
          q.fish ? q.n + '' : '',
          q.fish ? `${FISHD[q.fish].name} ×${q.n} of ${POND_CAP}` : 'Empty · stock it with a pair of fish'
        )
      );
    }
  }
  o.push(opt('farmsheet', 'Homestead', '', `${season()} · seeds, animals, building, selling`));
  return o.join('');
}
hook(
  'renderCastleMenu',
  'v3.8: v3.157: like the rabbitry, you choose how many…',
  rc0 =>
    function () {
      rc0();
      if (!(IM && (IM.id === 'farm' || IM.id === 'greenhouse')) || S.flags.solo) return;
      const h = cmdEl.querySelector('.cmd-h');
      if (h) h.insertAdjacentHTML('afterend', farmMenuOpts());
    }
);
function pickSeed(n) {
  const F = farm(),
    have = Object.keys(F.seeds).filter(c => F.seeds[c] > 0);
  if (!have.length) {
    say('No seeds. Bobby sells them.');
    return Promise.resolve(null);
  }
  return askChoice(`Plant which seeds?${n > 1 ? ` (${n} plots)` : ''}`, [
    ...have.map(c => `${CROPS[c].n} ×${F.seeds[c]}${seedOk(c) ? '' : ' (out of season)'}`),
    'Cancel',
  ]).then(i => (i < have.length ? have[i] : null));
}
function plantAt(k, c) {
  const F = farm();
  if (!seedOk(c)) {
    say(`${CROPS[c].n} seeds won’t sprout in ${season()}. They grow in ${CROPS[c].s}.`);
    return false;
  }
  if (!(F.seeds[c] > 0)) return false;
  F.seeds[c]--;
  F.plots[k] = { st: 'planted', c, g: 0, wet: k.startsWith('g:') ? !!F.built.gwell : wxRainy() || !!F.built.well };
  return true;
}
function harvestAt(k) {
  const F = farm(),
    p = F.plots[k],
    n = 1 + (Math.random() < 0.3 ? 1 : 0);
  F.crates[p.c] = (F.crates[p.c] || 0) + n;
  F.harv = F.harv || {};
  F.harv[p.c] = (F.harv[p.c] || 0) + n;
  F.plots[k] = { st: 'tilled' };
  return n;
}
function farmRefresh(msg) {
  if (msg) say(msg);
  drawCastleTex();
  renderMenu();
  saveGame();
}
async function farmCmd(a) {
  const F = farm(),
    k = curPlot();
  if (a === 'fp:pond') {
    const pi = pondNear();
    if (pi >= 0) await pondMenu(pi);
    return;
  }
  if (a === 'fp:till' && k) {
    F.plots[k] = { st: 'tilled' };
    return farmRefresh('You turn the soil.');
  }
  if (a === 'fp:plant' && k) {
    const c = await pickSeed(1);
    if (c && plantAt(k, c)) farmRefresh(`Planted ${CROPS[c].n}.`);
    return;
  }
  if (a === 'fp:water' && k) {
    F.plots[k].wet = true;
    return farmRefresh('Watered.');
  }
  if (a === 'fp:harvest' && k) {
    const c = F.plots[k].c,
      n = harvestAt(k);
    return farmRefresh(`Harvested ${n} ${CROPS[c].n}${n > 1 ? 's' : ''}.`);
  }
  if (a === 'fp:clear' && k) {
    F.plots[k] = { st: 'tilled' };
    return farmRefresh('Cleared.');
  }
  if (a === 'fa:till') {
    const L = plotsWhere(p => !p);
    for (const q of L) F.plots[q] = { st: 'tilled' };
    return farmRefresh(`Tilled ${L.length} plots. Your back aches.`);
  }
  if (a === 'fa:water') {
    const L = plotsWhere(p => p && p.st === 'planted' && !p.wet);
    for (const q of L) F.plots[q].wet = true;
    return farmRefresh(`Watered ${L.length} plots.`);
  }
  if (a === 'fa:harvest') {
    const L = plotsWhere(p => p && p.st === 'ready');
    let n = 0;
    for (const q of L) n += harvestAt(q);
    return farmRefresh(`Brought in ${n} crops. Drop them in the shipping bin to sell.`);
  }
  if (a === 'fa:clear') {
    const L = plotsWhere(p => p && p.st === 'dead');
    for (const q of L) F.plots[q] = { st: 'tilled' };
    return farmRefresh(`Cleared ${L.length} plots.`);
  }
  if (a === 'fa:plant') {
    const L = plotsWhere(p => p && p.st === 'tilled');
    const c = await pickSeed(L.length);
    if (!c) return;
    let n = 0;
    for (const q of L) {
      if (!plantAt(q, c)) break;
      n++;
    }
    if (n) farmRefresh(`Planted ${n} ${CROPS[c].n}.`);
    return;
  }
  if (a === 'farmsheet') return openFarm();
}
hook(
  'mapCmd',
  'v3.8: v3.157: like the rabbitry, you choose how many…',
  mc3 =>
    function (a) {
      if (/^f[pa]:|^farmsheet$/.test(a)) return farmCmd(a);
      return mc3(a);
    }
);
function sellOne(k, n) {
  const F = farm(),
    q = Math.min(F.crates[k] || 0, n);
  if (!q) return 0;
  const g = q * goodPrice(k);
  F.crates[k] -= q;
  S.gil += g;
  F.earned = (F.earned || 0) + g;
  renderMenu();
  saveGame();
  return g;
}
setTimeout(
  () =>
    fOv.addEventListener('click', e => {
      const b = e.target.closest('[data-sellk]');
      if (!b) return;
      const [k, n] = b.dataset.sellk.split(':'),
        q0 = farm().crates[k] || 0,
        q = n === 'all' ? q0 : Math.min(q0, +n),
        g = sellOne(k, q);
      if (g) fNote = `Bobby buys ${q} ${goodName(k)} for ${fmtG(g)}.`;
      drawFarm();
    }),
  0
);
function sellAll(keepFood) {
  const F = farm();
  let g = 0,
    n = 0;
  for (const k in F.crates) {
    const q = F.crates[k] || 0;
    if (!q || (keepFood && isFood(k))) continue;
    g += q * goodPrice(k);
    n += q;
    F.crates[k] = 0;
  }
  if (!n) {
    say('The shipping bin is empty. Harvest something first.');
    return;
  }
  S.gil += g;
  F.earned = (F.earned || 0) + g;
  say(`Bobby counts out ${fmtG(g)} for ${n} goods.`);
  renderMenu();
  saveGame();
}
function hobTalk() {
  openFarm();
  return null;
}
{
  layer('interact', 'greenhouse@4530', function (ia1, tx, ty) {
    if (IM && IM.id === 'greenhouse' && !npcAt(tx, ty) && CASTLE[ty][tx] === '7') {
      const L = plotsWhere(p => p && p.st === 'planted' && !p.wet);
      for (const q of L) farm().plots[q].wet = true;
      return farmRefresh('The greenhouse well hums. Every bed is watered.');
    }
    if (IM && IM.id === 'farm' && !npcAt(tx, ty)) {
      const t = CASTLE[ty][tx],
        D = (IM.doors || {})[tx + ',' + ty];
      if (t === '0') {
        const F = farm(),
          n = Object.values(F.crates).reduce((a, b) => a + (b || 0), 0);
        if (!n) {
          say('The shipping bin is empty.');
          return;
        }
        const g = Object.entries(F.crates).reduce((a, [k, q]) => a + (q || 0) * goodPrice(k), 0);
        const nf = Object.entries(F.crates).filter(([k, q]) => q > 0 && !isFood(k)),
          gn = nf.reduce((a, [k, q]) => a + q * goodPrice(k), 0),
          nn = nf.reduce((a, [, q]) => a + q, 0),
          food = n - nn;
        if (!food) {
          askChoice(`Ship ${n} goods for ${fmtG(g)}?`, ['Ship them', 'Not yet']).then(c => {
            if (c === 0) sellAll();
          });
          return;
        }
        askChoice(
          `Ship ${n} goods for ${fmtG(g)}? ${food} of them are food (eggs, milk, crops) that also stock your larder.`,
          [
            `Ship everything · ${fmtG(g)}`,
            nn ? `Ship only non-food · ${fmtG(gn)}` : 'Keep the food in the larder',
            `Not yet`,
          ]
        ).then(c => {
          if (c === 0) sellAll();
          else if (c === 1 && nn) sellAll(true);
        });
        return;
      }
      if (t === '7') {
        const L = plotsWhere(p => p && p.st === 'planted' && !p.wet);
        for (const q of L) farm().plots[q].wet = true;
        return farmRefresh('Cool well water. The field is watered.');
      }
      if (t === '8') return showDialog(['The scarecrow stares down every crow in the valley.']);
      if (t === 'd' && D) {
        if (D.farmhome) return guestRest();
        const F = farm(),
          A = F.animals;
        if (D.farmcoop) return enterInterior('coop');
        if (D.farmbarn) return enterInterior('barn');
        if (D.farmglass) return enterInterior('greenhouse');
      }
    }
    return ia1(tx, ty);
  });
}
'0789'.split('').forEach(c => {});

// #endregion
// #region the Homestead sheet
/* the Homestead sheet */
const fOv = document.createElement('div');
fOv.className = 'sheet';
fOv.id = 'fOv';
fOv.setAttribute('role', 'dialog');
fOv.setAttribute('aria-modal', 'true');
fOv.setAttribute('aria-label', 'Homestead');
fOv.hidden = true;
fOv.innerHTML =
  '<div class="card help"><div class="shop-h"><h2>Homestead</h2><span class="gil" id="fGil"></span></div><p class="tip" id="fMsg"></p><div class="chips" id="fTabs"></div><div class="slist" id="fList"></div><div class="arow"><button class="btn" id="fClose" type="button">Back ↩</button></div></div>';
$('shopOv').parentNode.appendChild(fOv);
let fTab = 'seeds',
  fNote = '';
function drawFarm() {
  const F = farm(),
    B = F.built,
    A = F.animals;
  $('fGil').textContent = fmtG(S.gil);
  $('fMsg').textContent =
    fNote ||
    `${seasonText()}. ${B.greenhouse ? 'Out-of-season seeds grow only in the greenhouse.' : 'Only seeds of the season will sprout.'}`;
  $('fTabs').innerHTML = [
    ['seeds', 'Seeds'],
    ['animals', 'Animals'],
    ['build', 'Build'],
    ['sell', 'Sell'],
  ]
    .map(([k, n]) => `<button type="button" class="chip" data-ft="${k}" aria-pressed="${k === fTab}">${n}</button>`)
    .join('');
  const row = (name, info, btns) =>
    `<div class="srow"><div class="sinfo"><b>${esc(name)}</b><span>${info}</span></div><div class="sbuy" style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">${btns}</div></div>`;
  const btn = (lab, data, dis) =>
    `<button type="button" class="btn sm" ${data}${dis ? ' disabled' : ''}>${lab}</button>`;
  let h = '';
  if (fTab === 'seeds') {
    const list = Object.keys(CROPS).filter(c => B.greenhouse || CROPS[c].s === season());
    h =
      list
        .map(c => {
          const C = CROPS[c];
          return row(
            C.setts ? C.n + ' setts (stem cuttings)' : C.n + ' seeds',
            `${C.setts ? 'Planted from cuttings, regrows after each harvest · ' : ''}${C.s}${C.s !== season() ? ' (greenhouse only now)' : ''} · ${C.days} days · sells for ${C.sell} G · have ${F.seeds[c] || 0}`,
            btn(`×1 · ${C.seed} G`, `data-seed="${c}:1"`, S.gil < C.seed) +
              btn(`×6 · ${C.seed * 6} G`, `data-seed="${c}:6"`, S.gil < C.seed * 6)
          );
        })
        .join('') +
      `<p class="tip">Next season (${SEASONS[(SEASONS.indexOf(season()) + 1) % 4]}) brings: ${Object.values(CROPS)
        .filter(C => C.s === SEASONS[(SEASONS.indexOf(season()) + 1) % 4])
        .map(C => C.n)
        .join(', ')}.</p>`;
  } else if (fTab === 'animals') {
    h =
      Object.entries(ANIMALS)
        .map(([k, a]) => {
          const home = B[a.home],
            cap = a.home === 'coop' ? COOP_CAP : BARN_CAP,
            used = A[k] || 0;
          return row(
            a.n,
            `${home ? `${A[k]} owned · ${GOODS[a.prod].n} ${a.every > 1 ? 'every other day' : 'daily'} (${GOODS[a.prod].sell} G)` : `Needs a ${BUILD[a.home].n}`}`,
            btn(`Buy · ${fmtG(a.cost)}`, `data-ani="${k}"`, !home || used >= cap || S.gil < a.cost) +
              (home
                ? btn(
                    `+10 · ${fmtG(a.cost * Math.min(10, Math.max(1, cap - used)))}`,
                    `data-ani="${k}:10"`,
                    used >= cap || S.gil < a.cost * Math.min(10, cap - used)
                  )
                : '') +
              (A[k] > 0 ? btn(`Sell · ${fmtG(Math.round(a.cost * 0.6))}`, `data-sellani="${k}"`) : '')
          );
        })
        .join('') +
      rabbitRow(row, btn) +
      harpyRow(row, btn) +
      '<p class="tip">Bobby buys animals back for 60% of what you paid.</p>';
  } else if (fTab === 'build') {
    h = Object.entries(BUILD)
      .map(([k, b]) =>
        row(
          b.n,
          esc(b.d) + (b.need && !B[b.need] ? ` (needs the ${BUILD[b.need].n} first)` : ''),
          B[k]
            ? '<span class="own">Built</span>'
            : btn(fmtG(b.cost), `data-bld="${k}"`, S.gil < b.cost || (b.need && !B[b.need]))
        )
      )
      .join('');
  } else {
    const ks = Object.keys(F.crates).filter(k => F.crates[k] > 0);
    const tot = ks.reduce((a, k) => a + F.crates[k] * goodPrice(k), 0);
    h =
      (ks.length
        ? '<div class="sellrows">' +
          ks
            .sort((a, b) => goodName(a).localeCompare(goodName(b)))
            .map(k => {
              const q = F.crates[k],
                p = goodPrice(k);
              return row(
                goodName(k),
                `×${q} · ${p} G each`,
                btn('Sell 1', `data-sellk="${k}:1"`) +
                  (q > 1 ? btn('Sell 10', `data-sellk="${k}:10"`) : '') +
                  btn(`All · ${fmtG(q * p)}`, `data-sellk="${k}:all"`)
              );
            })
            .join('') +
          '</div>' +
          row('Ship everything', `${fmtG(tot)} in all`, btn('Sell', 'data-sellall="1"'))
        : '<p class="tip">Nothing to sell yet. Harvest crops and keep animals.</p>') +
      `<p class="tip">Earned from the homestead so far: ${fmtG(F.earned || 0)}.</p>`;
  }
  $('fList').innerHTML = h;
}
fOv.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const F = farm();
  if (b.dataset.ft) {
    fTab = b.dataset.ft;
    fNote = '';
    return drawFarm();
  }
  if (b.dataset.seed) {
    const [c, n] = b.dataset.seed.split(':'),
      cost = CROPS[c].seed * +n;
    if (S.gil < cost) return;
    S.gil -= cost;
    F.seeds[c] = (F.seeds[c] || 0) + +n;
    fNote = `Bought ${n} ${CROPS[c].n} seed${+n > 1 ? 's' : ''}.`;
  }
  if (b.dataset.ani) {
    const [k, nq] = b.dataset.ani.split(':'),
      a = ANIMALS[k];
    const room = (a.home === 'coop' ? COOP_CAP : BARN_CAP) - (F.animals[k] || 0);
    const n = Math.min(+nq || 1, room);
    if (n < 1 || S.gil < a.cost * n) return;
    S.gil -= a.cost * n;
    F.animals[k] += n;
    fNote =
      n > 1
        ? `${n} new ${a.n.toLowerCase()}${k === 'sheep' ? '' : 's'} join the homestead!`
        : `A new ${a.n.toLowerCase()} joins the homestead!`;
    if (k === 'chicken' && IM && IM.id === 'coop') NPCS = MAPS.coop.npcs;
    if (k !== 'chicken' && IM && IM.id === 'barn') NPCS = MAPS.barn.npcs;
    if (IM && IM.id === 'farm') NPCS = MAPS.farm.npcs;
  }
  if (b.dataset.bld) {
    const k = b.dataset.bld,
      B = BUILD[k];
    if (S.gil < B.cost) return;
    S.gil -= B.cost;
    F.built[k] = true;
    fNote = `${B.n} built!`;
    if (k === 'gwell') {
      for (const q in F.plots) if (q.startsWith('g:') && F.plots[q].st === 'planted') F.plots[q].wet = true;
      fNote = 'Greenhouse Well built! It waters every bed each morning, starting now.';
    }
    if (k === 'well') {
      for (const q in F.plots) if (!q.startsWith('g:') && F.plots[q].st === 'planted') F.plots[q].wet = true;
      fNote = 'Well built! It waters every plot each morning, starting now.';
    }
    if (IM && (IM.id === 'farm' || IM.id === 'greenhouse')) {
      IM.grid = IM.build();
      CASTLE = IM.grid;
      if (IM.id === 'farm') NPCS = MAPS.farm.npcs;
      drawCastleTex();
    }
  }
  if (b.dataset.sellani) {
    const k = b.dataset.sellani,
      a = ANIMALS[k];
    if (!(F.animals[k] > 0)) return;
    F.animals[k]--;
    const g = Math.round(a.cost * 0.6);
    S.gil += g;
    F.earned = (F.earned || 0) + g;
    fNote = `Sold a ${a.n.toLowerCase()} to Bobby for ${fmtG(g)}.`;
    if (IM && IM.id === 'farm') NPCS = MAPS.farm.npcs;
  }
  if (b.dataset.sellall) {
    sellAll();
    fNote = 'Sold!';
  }
  saveGame();
  renderMenu();
  drawFarm();
});
$('fClose').onclick = () => {
  fNote = '';
  closeSheet(fOv);
  renderMenu();
};
function openFarm() {
  fNote = '';
  drawFarm();
  openSheet(fOv, $('fClose'));
}

// #endregion
// #region the homestead on the world map, a few leagues from Castle Valemont
/* the homestead on the world map, a few leagues from Castle Valemont */
hook(
  'genWorld',
  'v3.8: the homestead on the world map, a few leagues…',
  gw0 =>
    function (seed, opt) {
      const Wd = gw0(seed, opt);
      try {
        placeFarm(Wd);
      } catch (e) {
        errNote(e, 9);
      }
      return Wd;
    }
);
function placeFarm(Wd) {
  const c = Wd.castle;
  if (!c) return;
  const T = Wd.tiles,
    at = (x, y) => (x < 0 || y < 0 || x >= WT || y >= HT ? T_DEEP : T[y * WT + x]);
  const seen = new Uint8Array(WT * HT),
    q = [Math.floor(Wd.start.y / TS) * WT + Math.floor(Wd.start.x / TS)];
  seen[q[0]] = 1;
  while (q.length) {
    const k = q.pop(),
      x = k % WT,
      y = (k / WT) | 0;
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const X = x + dx,
        Y = y + dy;
      if (X < 0 || Y < 0 || X >= WT || Y >= HT) continue;
      const K = Y * WT + X;
      if (!seen[K] && !BLOCKED.has(T[K]) && T[K] !== T_DEEP && T[K] !== T_SHAL) {
        seen[K] = 1;
        q.push(K);
      }
    }
  }
  let best = null,
    bs = 1e9;
  for (let y = 2; y < HT - 2; y++)
    for (let x = 2; x < WT - 2; x++) {
      if (at(x, y) !== T_GRASS || !seen[y * WT + x]) continue;
      let ok = true;
      for (let yy = -1; yy <= 1 && ok; yy++)
        for (let xx = -1; xx <= 1; xx++)
          if (at(x + xx, y + yy) !== T_GRASS) {
            ok = false;
            break;
          }
      if (!ok) continue;
      const d = Math.hypot(x - c.x, y - c.y);
      if (d < 7 || d > 22) continue;
      if (Wd.lands.some(l => Math.hypot(l.x / TS - x, l.y / TS - y) < 5)) continue;
      const sc = Math.abs(d - 9) + ((x * 31 + y * 17) % 7) * 0.1;
      if (sc < bs) {
        bs = sc;
        best = { x, y };
      }
    }
  if (!best) return;
  T[best.y * WT + best.x] = T_TOWN;
  Wd.farm = best;
  Wd.lands.push({
    id: 'farm',
    name: 'Homestead',
    spr: 'town',
    size: 20,
    x: (best.x + 0.5) * TS,
    y: (best.y + 0.7) * TS,
    msg: 'Your homestead. Bobby waves from the fence.',
  });
}
hook(
  'buildWorld',
  'v3.8: the homestead on the world map, a few leagues…',
  bw0 =>
    function () {
      bw0();
      const F = WORLD.farm;
      if (!F) return;
      const P = PAD / TS;
      for (const cv of [tex, tex2]) {
        const c = cv.getContext('2d'),
          X = (F.x + P) * TS,
          Y = (F.y + P) * TS,
          f = (col, x, y, w = 1, h = 1) => {
            c.fillStyle = col;
            c.fillRect(X + x, Y + y, w, h);
          };
        f('#6a4a2a', -6, 9, 10, 6);
        for (let y = 10; y < 15; y += 2) f('#4a8a2a', -5, y, 8, 1);
        f('#3a2418', 2, 3, 12, 10);
        f('#e8d8b0', 3, 6, 10, 7);
        f('#a83a2a', 1, 1, 14, 5);
        f('#7a2418', 1, 5, 14, 1);
        f('#5a3a24', 7, 9, 2, 4);
        f('#7ab0e0', 4, 8, 2, 2);
        f('#7ab0e0', 10, 8, 2, 2);
        f('#8a6a3a', -6, 15, 22, 1);
        for (let x = -6; x < 16; x += 4) f('#5a3a1e', x, 13, 1, 3);
      }
    }
);
// #endregion
