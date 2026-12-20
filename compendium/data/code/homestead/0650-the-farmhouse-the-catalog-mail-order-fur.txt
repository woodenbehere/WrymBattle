/* ---------- v3.11: the farmhouse, the catalog, mail-order furniture ---------- */
const FURN = {
  table: { n: 'Oak Table', price: 600, d: 'A sturdy table for four.', say: 'Solid oak. Not a single wobble.' },
  chair: { n: 'Rocking Chair', price: 350, d: 'Creaks just right.', say: 'You sit and rock for a while. Peaceful.' },
  shelf: {
    n: 'Bookshelf',
    price: 900,
    d: 'Filled with well-thumbed books.',
    say: () =>
      pick([
        '“Dragons of the Western Reaches,” well-thumbed.',
        '“Turnips and You.” Someone underlined a lot of it.',
        '“A Thief’s Guide to Honest Living.” Suspiciously short.',
        '“The Tale of the Ninth Moon.” Dog-eared at the good part.',
      ]),
  },
  fern: { n: 'Potted Fern', price: 200, d: 'Green and leafy.', say: 'It seems happy here.' },
  sunflower: {
    n: 'Sunflower Pot',
    price: 250,
    d: 'Always faces the window.',
    say: 'It turns a little toward the light.',
  },
  lamp: { n: 'Brass Lamp', price: 400, d: 'A warm glow for long nights.', say: 'A soft, warm light.' },
  dresser: {
    n: 'Dresser',
    price: 1200,
    d: 'Room for everyone’s socks.',
    say: 'Five drawers. One is entirely mismatched socks.',
  },
  clock: {
    n: 'Grandfather Clock',
    price: 2500,
    d: 'Chimes on the hour.',
    say: () => `Tick… tock. It reads ${clockText()}.`,
  },
  tank: {
    n: 'Fish Tank',
    price: 3000,
    d: 'Little fish dart through the weeds.',
    say: 'Tiny fish dart between the weeds. Very calming.',
  },
  armor: {
    n: 'Armor Stand',
    price: 4000,
    d: 'Shows off your old gear.',
    say: 'Polished and proud. Garrick salutes it.',
  },
  piano: { n: 'Piano', price: 8000, d: 'Plays a mean waltz.', say: 'You plink out a few notes. Senna hums along.' },
  trophy: {
    n: 'Dragon Trophy',
    price: 12000,
    d: 'A great carved dragon head for above the hearth.',
    say: 'Carved from driftwood, but it still looks fierce.',
  },
  rugr: { n: 'Red Rug', price: 500, walk: true, d: 'Walk on it. That’s what it’s for.' },
  rugb: { n: 'Blue Rug', price: 500, walk: true, d: 'Cool and soft underfoot.' },
  rugw: { n: 'Woven Rug', price: 700, walk: true, d: 'Hand-woven by the Highmere weavers.' },
};
const RUGCOL = { rugr: ['#a8302a', '#e8b048'], rugb: ['#2a4a8a', '#bfe0f8'], rugw: ['#c8902a', '#5a3a1e'] };
Object.assign(MON, {
  f_bed: {
    pal: { w: '#5a3a1e', W: '#8a5a2a', q: '#3a7a5a', Q: '#5aa07a', p: '#f0f0f0' },
    map: [
      'wwwwwwwwwwww',
      'wppppWppppw.',
      'wppppWppppw.',
      'wqqqqqqqqqw.',
      'wQqQqQqQqQw.',
      'wqqqqqqqqqw.',
      'wQqQqQqQqQw.',
      'wqqqqqqqqqw.',
      'wwwwwwwwwwww',
      'w.........w.',
    ],
  },
  f_hearth: {
    pal: { s: '#8a8a9a', S: '#5a5a6a', k: '#1a1418', f: '#ff8a2a', y: '#ffd34a', r: '#e8402a' },
    map: [
      'SSSSSSSSSSSS',
      'ssssssssssss',
      'sSkkkkkkkkSs',
      'sSkkkkkkkkSs',
      'sSkkyfkkkkSs',
      'sSkfyyfrkkSs',
      'sSkrfyyfrkSs',
      'sSSSSSSSSSSs',
      'ssssssssssss',
    ],
  },
  f_mag: {
    pal: { w: '#7a4a24', W: '#a8703a', m: '#e8402a', p: '#f0f0f0' },
    map: ['...mmmmp...', '...mppmp...', 'WWWWWWWWWWW', 'wwwwwwwwwww', '.w.......w.', '.w.......w.', '.w.......w.'],
  },
  f_table: {
    pal: { k: '#2a1608', W: '#c8904a', w: '#8a5a2a' },
    map: [
      'kkkkkkkkkkkkkk',
      'kWWWWWWWWWWWWk',
      'kWWWWWWWWWWWWk',
      'kwwwwwwwwwwwwk',
      'kkkkkkkkkkkkkk',
      '.kw........wk.',
      '.kw........wk.',
      '.kk........kk.',
    ],
  },
  f_chair: {
    pal: { w: '#7a4a24', W: '#a8703a', c: '#a8302a' },
    map: [
      '...WWWW..',
      '...wccw..',
      '...wccw..',
      '...wccw..',
      'WWWWWWW..',
      'wccccccw.',
      'w.....w..',
      'w.....w..',
      'WWWWWWWWW',
    ],
  },
  f_shelf: {
    pal: { w: '#5a3a1e', W: '#8a5a2a', a: '#a8302a', b: '#2a6ab8', c: '#3a8a3a', d: '#e8c048' },
    map: [
      'WWWWWWWWWWWW',
      'WabcdabcdacW',
      'WabcdabcdacW',
      'WWWWWWWWWWWW',
      'WcdabcdabdbW',
      'WcdabcdabdbW',
      'WWWWWWWWWWWW',
      'WbadcbadcabW',
      'WbadcbadcabW',
      'WWWWWWWWWWWW',
      'w..........w',
    ],
  },
  f_fern: {
    pal: { g: '#3a9a3a', G: '#5ac048', p: '#a8502a', P: '#7a3418' },
    map: ['..G...G..', '.gGg.gGg.', 'G.gGgGg.G', '.GgGgGgG.', '..gGgGg..', '..ppppp..', '..pPPPp..', '...ppp...'],
  },
  f_sunflower: {
    pal: { y: '#ffd34a', b: '#5a3a1e', g: '#3a9a3a', p: '#a8502a' },
    map: ['.yyy...', '.ybby..', '.ybby..', '..yyy..', '...g...', '..gg...', '...gg..', '...g...', '..ppp..', '..ppp..'],
  },
  f_lamp: {
    pal: { y: '#ffd34a', Y: '#fff3c4', b: '#c8902a', k: '#5a3a1e' },
    map: ['.yyyy.', 'yYYYYy', 'yyyyyy', '..bb..', '..bb..', '..bb..', '..bb..', '..bb..', '.kkkk.'],
  },
  f_dresser: {
    pal: { w: '#7a4a24', W: '#a8703a', k: '#ffd34a' },
    map: [
      'WWWWWWWWWWWW',
      'wwwwwwwwwwww',
      'wWWWWWWWWWWw',
      'wwwwwkkwwwww',
      'wWWWWWWWWWWw',
      'wwwwwkkwwwww',
      'wWWWWWWWWWWw',
      'wwwwwkkwwwww',
      'w..........w',
    ],
  },
  f_clock: {
    pal: { w: '#5a3a1e', W: '#8a5a2a', f: '#f0ecd0', k: '#1a1418', g: '#ffd34a' },
    map: [
      '.WWWWW.',
      'WfffffW',
      'WfkfkfW',
      'WffkffW',
      'WfffffW',
      '.WWWWW.',
      '.wwwww.',
      '.wgwww.',
      '.wwgww.',
      '.wwwww.',
      '.wwwww.',
      'WWWWWWW',
    ],
  },
  f_tank: {
    pal: { f: '#5a5a6a', w: '#5ab8d8', W: '#86e0ff', o: '#f08a2a', g: '#3a9a3a', y: '#ffd34a' },
    map: [
      'ffffffffffff',
      'fWWWWWWWWWWf',
      'fwwwowwwwwwf',
      'fwwwwwwwywwf',
      'fwgwwwwwwwwf',
      'fwgwwgwowwgf',
      'ffffffffffff',
      '.f........f.',
    ],
  },
  f_armor: {
    pal: { a: '#a8a8b8', A: '#6a6a7a', r: '#a8302a', w: '#5a3a1e' },
    map: [
      '...aaaa...',
      '..aAaaAa..',
      '..aaaaaa..',
      '...aaaa...',
      '.aaaaaaaa.',
      'aAaarraaAa',
      'a.aarraa.a',
      '..aaaaaa..',
      '..aAaaAa..',
      '...w..w...',
      '...w..w...',
      '..wwwwww..',
    ],
  },
  f_piano: {
    pal: { k: '#1a1418', K: '#3a3438', w: '#f0f0f0' },
    map: [
      'kkkkkkkkkkkkkk',
      'kKKKKKKKKKKKKk',
      'kKKKKKKKKKKKKk',
      'kkkkkkkkkkkkkk',
      'wkwkwwkwkwkwwk',
      'wkwkwwkwkwkwwk',
      'wwwwwwwwwwwwww',
      'kkkkkkkkkkkkkk',
      '.k..........k.',
      '.k..........k.',
    ],
  },
  f_trophy: {
    pal: { w: '#7a4a24', W: '#a8703a', d: '#c8302a', D: '#8a1a1a', h: '#e8e0c8', e: '#ffd34a' },
    map: [
      '..h......h....',
      '..hh....hh....',
      '...dddddd.....',
      '..dDdddDdd....',
      '..ddeddeddd...',
      '...dddddddddd.',
      '....dDDDdd.hhh',
      '....dddddd....',
      '..WWWWWWWWWW..',
      '..wwwwwwwwww..',
    ],
  },
  box: {
    pal: { b: '#a8703a', B: '#7a4a24', t: '#e8d8b0' },
    map: ['BBBBBBBBBB', 'bbbbttbbbb', 'bbbbttbbbb', 'BBBBBBBBBB', 'bbbbttbbbb', 'bbbbttbbbb', 'BBBBBBBBBB'],
  },
  mailbox: {
    pal: { r: '#c8302a', R: '#8a1a1a', w: '#5a3a1e', f: '#ffd34a' },
    map: [
      '.rrrrrr.f',
      '.rRRRRrff',
      'rrrrrrrrf',
      'rRRRRRRR.',
      'rrrrrrrr.',
      '...ww....',
      '...ww....',
      '...ww....',
      '...ww....',
      '..wwww...',
    ],
  },
});
for (const k in MON)
  if (k.startsWith('f_') || k === 'box' || k === 'mailbox') {
    const q = MON[k];
    q.name = q.name || k;
    q.hp = 1;
    q.scale = 1;
    q.weak = [];
    q.h = q.map.length;
    q.w = Math.max(...q.map.map(r => r.length));
  }
function home() {
  const f = S.flags;
  if (!f.home) f.home = { inv: {}, placed: [], orders: [], boxes: {}, cart: {} };
  return f.home;
}
const boxCount = () => Object.values(home().boxes).reduce((a, b) => a + (b || 0), 0);
// #region mail deliveries arrive the next morning
/* mail deliveries arrive the next morning */
{
  layer('tickClock', 'farm@4755', function (tc5, dt) {
    tc5(dt);
    const h = S.flags.home;
    if (h && h.orders.length) {
      const d = S.flags.day || 1,
        due = h.orders.filter(o => o.due <= d);
      if (due.length) {
        h.orders = h.orders.filter(o => o.due > d);
        for (const o of due) h.boxes[o.id] = (h.boxes[o.id] || 0) + 1;
        if (IM && IM.id === 'farm' && S.scene === 'castle') NPCS = MAPS.farm.npcs;
        say(`The mail cart came by. ${due.length} box${due.length > 1 ? 'es' : ''} waiting by the farmhouse.`);
        saveGame();
      }
    }
    if (S.scene === 'castle' && S.cpos) {
      const q = S._lp || S.cpos,
        dx = S.cpos.x - q.x,
        dy = S.cpos.y - q.y;
      if (Math.abs(dx) + Math.abs(dy) > 0.3)
        S.hdir = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)];
      S._lp = { x: S.cpos.x, y: S.cpos.y };
    }
  });
}

// #endregion
// #region the farm gets a mailbox and the delivery pile
/* the farm gets a mailbox and the delivery pile */
hook(
  'farmNpcs',
  'v3.11: the farm gets a mailbox and the delivery pile',
  fn0 =>
    function () {
      const h = S && S.flags && S.flags.home,
        bc = h ? boxCount() : 0,
        key = bc + '|';
      if (farmNpcs._k !== key) {
        farmNpcCache = null;
        farmNpcs._k = key;
      }
      const L = fn0();
      if (!L._home) {
        L._home = true;
        L.push({
          x: 16,
          y: 11,
          mon: 'mailbox',
          oy: 7,
          talk: () => [
            pick([
              'The mailbox. Nothing but a spider in it today.',
              'The little red flag is down. No mail.',
              'The mailbox creaks open. Empty.',
            ]),
          ],
        });
        if (bc)
          for (let k = 0; k < Math.min(3, bc); k++)
            L.push({
              x: [23, 24, 24][k],
              y: [11, 11, 10][k],
              mon: 'box',
              oy: 7,
              talk: () => {
                const H = home(),
                  n = boxCount();
                askChoice(
                  `${n} delivery box${n > 1 ? 'es' : ''} from the Valemont Home Goods Catalog. Carry ${n > 1 ? 'them' : 'it'} inside?`,
                  ['Carry inside', 'Leave them']
                ).then(c => {
                  if (c !== 0) return;
                  for (const id in H.boxes) {
                    H.inv[id] = (H.inv[id] || 0) + H.boxes[id];
                  }
                  H.boxes = {};
                  farmNpcs._k = null;
                  NPCS = MAPS.farm.npcs;
                  say('You haul everything into the farmhouse. Time to decorate!');
                  saveGame();
                  renderMenu();
                });
                return null;
              },
            });
      }
      return L;
    }
);

// #endregion
// #region the farmhouse interior
/* the farmhouse interior */
MAPS.farmhouse = {
  id: 'farmhouse',
  name: 'Farmhouse',
  dynamic: true,
  w: 24,
  h: 16,
  parent: 'farm',
  parentPos: { x: 19 * CT + 8, y: 12 * CT + 8 },
  entry: { x: 6 * CT + 8, y: 14 * CT + 8 },
  hello: 'Home. It smells like woodsmoke and bread.',
  leave: 'Step outside',
  rooms: [
    { n: 'Bedroom', x0: 0, y0: 0, x1: 10, y1: 6 },
    { n: 'Kitchen', x0: 12, y0: 0, x1: 23, y1: 6 },
    { n: 'Living Room', x0: 0, y0: 7, x1: 10, y1: 15 },
    { n: 'Dining Room', x0: 12, y0: 7, x1: 23, y1: 15 },
  ],
  get npcs() {
    return homeNpcs();
  },
  build() {
    const g = gridFill(this.w, this.h, 'u');
    for (let x = 0; x < this.w; x++) {
      g[0][x] = '`';
      g[this.h - 1][x] = '`';
    }
    for (let y = 0; y < this.h; y++) {
      g[y][0] = '`';
      g[y][this.w - 1] = '`';
    }
    for (let x = 1; x < this.w - 1; x++) g[7][x] = '`';
    for (let y = 1; y < this.h - 1; y++) g[y][11] = '`';
    g[7][5] = g[7][6] = 'u';
    g[7][17] = g[7][18] = 'u';
    g[10][11] = g[11][11] = 'u';
    g[this.h - 1][6] = 'E';
    g[this.h - 1][7] = 'E';
    /* bedroom: big bed; kitchen: icebox, counters, stove, sink and island; living room: two couches and a low table; dining room: table for six */
    g[1][2] = g[1][3] = g[2][2] = g[2][3] = 'κ';
    [
      ['α', 13],
      ['δ', 14],
      ['β', 15],
      ['δ', 16],
      ['γ', 17],
      ['δ', 18],
    ].forEach(([c, x]) => (g[1][x] = c));
    for (let x = 15; x <= 17; x++) g[4][x] = 'ε';
    for (let x = 2; x <= 4; x++) {
      g[9][x] = 'ζ';
      g[11][x] = 'η';
      g[13][x] = 'ξ';
    }
    for (let x = 15; x <= 17; x++) {
      g[9][x] = 'ι';
      g[10][x] = 'θ';
      g[11][x] = 'θ';
      g[12][x] = 'ο';
    }
    return g;
  },
};
C_BLOCK.add('`');
for (const c of 'αβγδεζηθικξο') C_BLOCK.add(c);
const HOME_CLEAR = new Set([
  '5,6',
  '6,6',
  '5,8',
  '6,8',
  '17,6',
  '18,6',
  '17,8',
  '18,8',
  '10,10',
  '10,11',
  '12,10',
  '12,11',
  '6,13',
  '7,13',
  '6,14',
  '7,14',
]);
const HOME_FIXED = [
  { x: 8, y: 1, mon: 'f_hearth', talk: () => ['The fire crackles. The whole bedroom feels warmer for it.'] },
  {
    x: 9,
    y: 8,
    mon: 'f_mag',
    talk: () => {
      openCatalog(true);
      return null;
    },
  },
];
let homeCache = null,
  homeKey = '';
function homeNpcs() {
  const h = S && S.flags && S.flags.home,
    key = JSON.stringify(h ? h.placed : []);
  if (homeCache && key === homeKey) return homeCache;
  homeKey = key;
  const L = HOME_FIXED.map(n => ({ ...n, oy: 7, fixed: true }));
  for (const p of h ? h.placed : []) {
    const F = FURN[p.id];
    if (!F || F.walk) continue;
    L.push({
      x: p.x,
      y: p.y,
      mon: 'f_' + p.id,
      oy: 7,
      furn: p.id,
      talk: () => [typeof F.say === 'function' ? F.say() : F.say],
    });
  }
  homeCache = L;
  return L;
}
hook(
  'drawExtraTile',
  'v3.11: the farmhouse interior',
  de2 =>
    function (t, tx, ty, f, ch) {
      if (!isWoodRoom()) return de2(t, tx, ty, f, ch);
      if (t === '`') {
        f('#6a4a2a', 0, 0, 16, 16);
        for (const y of [0, 5, 10]) f('#4a3018', 0, y + 4, 16, 1);
        f('#8a6a3a', 0, 0, 16, 1);
        if (ty === 0 && tx % 4 === 1) {
          f('#3a2418', 3, 3, 10, 9);
          f('#86b4f2', 4, 4, 8, 7);
          f('#bfe0f8', 4, 4, 3, 3);
          f('#3a2418', 7, 4, 1, 7);
          f('#3a2418', 4, 7, 8, 1);
        }
        if (!C_BLOCK.has(ch(tx, ty + 1))) f('#2a1608', 0, 14, 16, 2);
        return;
      }
      const r = de2(t, tx, ty, f, ch);
      const h = S.flags.home;
      if (t === 'u' && h && IM.id === 'farmhouse') {
        const p = h.placed.find(q => q.x === tx && q.y === ty && FURN[q.id] && FURN[q.id].walk);
        if (p) {
          const [c1, c2] = RUGCOL[p.id];
          f(c1, 1, 1, 14, 14);
          f(c2, 1, 1, 14, 1);
          f(c2, 1, 14, 14, 1);
          f(c2, 1, 1, 1, 14);
          f(c2, 14, 1, 1, 14);
          f(c2, 5, 5, 6, 6);
          f(c1, 6, 6, 4, 4);
        }
      }
      return r;
    }
);
{
  layer('interact', 'farm@4789', function (ia3, tx, ty) {
    if (IM && IM.id === 'farm' && !npcAt(tx, ty)) {
      const D = (IM.doors || {})[tx + ',' + ty];
      if (CASTLE[ty][tx] === 'd' && D && D.farmhome) return enterInterior('farmhouse');
    }
    return ia3(tx, ty);
  });
}

// #endregion
// #region decorating
/* decorating */
const faceTile = () => {
  const d = S.hdir || [0, -1];
  return { x: Math.floor(S.cpos.x / CT) + d[0], y: Math.floor(S.cpos.y / CT) + d[1] };
};
function canPlace(id, x, y) {
  const h = home(),
    F = FURN[id];
  if (!CASTLE[y] || CASTLE[y][x] !== 'u') return false;
  if (HOME_CLEAR.has(x + ',' + y)) return false;
  const px = Math.floor(S.cpos.x / CT),
    py = Math.floor(S.cpos.y / CT);
  if (!F.walk && px === x && py === y) return false;
  if (HOME_FIXED.some(n => n.x === x && n.y === y)) return false;
  return !h.placed.some(
    q => q.x === x && q.y === y && (!!FURN[q.id].walk === !!F.walk || (!F.walk && !FURN[q.id].walk))
  );
}
function homeMenuOpts() {
  const h = home(),
    t = faceTile(),
    here = { x: Math.floor(S.cpos.x / CT), y: Math.floor(S.cpos.y / CT) },
    o = [];
  const at =
    h.placed.find(q => q.x === t.x && q.y === t.y && !FURN[q.id].walk) ||
    h.placed.find(q => q.x === here.x && q.y === here.y && FURN[q.id].walk) ||
    h.placed.find(q => q.x === t.x && q.y === t.y);
  const n = Object.values(h.inv).reduce((a, b) => a + (b || 0), 0);
  if (n) o.push(opt('hm:place', 'Place furniture', n + '', 'Set something down on the tile in front of you'));
  if (at) o.push(opt('hm:take', 'Pick up ' + FURN[at.id].n, '', 'Put it back in storage to move it'));
  o.push(opt('hm:cat', 'Read the catalog', '', 'Browse the Valemont Home Goods Catalog'));
  return o.join('');
}
hook(
  'renderCastleMenu',
  'v3.11: decorating',
  rc1 =>
    function () {
      rc1();
      if (!(IM && IM.id === 'farmhouse')) return;
      const h = cmdEl.querySelector('.cmd-h');
      if (h) h.insertAdjacentHTML('afterend', homeMenuOpts());
    }
);
{
  layer('tickClock', 'farmhouse@4803', function (tc6, dt) {
    tc6(dt);
    if (S.scene === 'castle' && IM && IM.id === 'farmhouse') {
      const t = faceTile(),
        k = t.x + ',' + t.y + '|' + Math.floor(S.cpos.x / CT) + ',' + Math.floor(S.cpos.y / CT);
      if (k !== S.homeKey) {
        S.homeKey = k;
        renderMenu();
      }
    }
  });
}
async function homeCmd(a) {
  const h = home();
  if (a === 'hm:cat') return openCatalog(true);
  if (a === 'hm:take') {
    const t = faceTile(),
      here = { x: Math.floor(S.cpos.x / CT), y: Math.floor(S.cpos.y / CT) };
    const i = h.placed.findIndex(q => q.x === t.x && q.y === t.y && !FURN[q.id].walk);
    const j =
      i >= 0
        ? i
        : h.placed.findIndex(
            q => ((q.x === here.x && q.y === here.y) || (q.x === t.x && q.y === t.y)) && FURN[q.id].walk
          );
    if (j < 0) return;
    const p = h.placed.splice(j, 1)[0];
    h.inv[p.id] = (h.inv[p.id] || 0) + 1;
    NPCS = MAPS.farmhouse.npcs;
    drawCastleTex();
    say(`Picked up the ${FURN[p.id].n}.`);
    saveGame();
    return renderMenu();
  }
  if (a === 'hm:place') {
    const ids = Object.keys(h.inv).filter(k => h.inv[k] > 0);
    if (!ids.length) return;
    const t = faceTile();
    const c = await askChoice('Place what in front of you?', [
      ...ids.map(k => `${FURN[k].n}${h.inv[k] > 1 ? ' ×' + h.inv[k] : ''}`),
      'Cancel',
    ]);
    if (c >= ids.length) return;
    const id = ids[c];
    if (!canPlace(id, t.x, t.y)) {
      say('There’s no room there. Face an open spot on the floor.');
      return;
    }
    h.inv[id]--;
    h.placed.push({ id, x: t.x, y: t.y });
    NPCS = MAPS.farmhouse.npcs;
    drawCastleTex();
    say(`Placed the ${FURN[id].n}.`);
    saveGame();
    return renderMenu();
  }
}
hook(
  'mapCmd',
  'v3.11: decorating',
  mc4 =>
    function (a) {
      if (/^hm:/.test(a)) return homeCmd(a);
      return mc4(a);
    }
);

// #endregion
// #region the Valemont Home Goods Catalog
/* the Valemont Home Goods Catalog */
const cOv = document.createElement('div');
cOv.className = 'sheet';
cOv.id = 'cOv';
cOv.setAttribute('role', 'dialog');
cOv.setAttribute('aria-modal', 'true');
cOv.setAttribute('aria-label', 'Home Goods Catalog');
cOv.hidden = true;
cOv.innerHTML =
  '<div class="card help"><div class="shop-h"><h2>Valemont Home Goods</h2><span class="gil" id="cGil"></span></div><p class="tip" id="cMsg"></p><div class="slist" id="cList"></div><div class="slist" id="cCart" style="margin-top:8px"></div><div class="arow" id="cBtns"></div></div>';
$('shopOv').parentNode.appendChild(cOv);
let catMail = false,
  catNote = '';
const cartTotal = () => Object.entries(home().cart).reduce((a, [k, n]) => a + FURN[k].price * n, 0),
  cartCount = () => Object.values(home().cart).reduce((a, b) => a + b, 0);
function drawCatalog() {
  const h = home(),
    tot = cartTotal(),
    n = cartCount();
  $('cGil').textContent = fmtG(S.gil);
  $('cMsg').textContent =
    catNote ||
    (catMail
      ? 'Mark what you want, then mail the order. It arrives in boxes by the farmhouse the next morning.'
      : 'The new issue! Mark what you’d like, then mail the order from the mailbox by the farmhouse.');
  $('cList').innerHTML = Object.entries(FURN)
    .map(
      ([k, F]) =>
        `<div class="srow"><div class="sinfo"><b>${esc(F.n)}</b><span>${esc(F.d)}${F.walk ? ' Lies flat; you can walk on it.' : ''}${h.inv[k] ? ` · ${h.inv[k]} in storage` : ''}${h.cart[k] ? ` · <b>${h.cart[k]} on order</b>` : ''}</span></div><div class="sbuy" style="display:flex;gap:6px;align-items:center"><span class="own">${fmtG(F.price)}</span>${h.cart[k] ? `<button type="button" class="btn sm" data-cminus="${k}" aria-label="Remove one ${esc(F.n)}">−</button>` : ''}<button type="button" class="btn sm" data-cplus="${k}" aria-label="Add one ${esc(F.n)}">+</button></div></div>`
    )
    .join('');
  $('cCart').innerHTML = n
    ? `<div class="srow"><div class="sinfo"><b>Order form</b><span>${Object.entries(h.cart)
        .map(([k, q]) => `${FURN[k].n}${q > 1 ? ' ×' + q : ''}`)
        .join(', ')}</span></div><div class="sbuy"><span class="own">${fmtG(tot)}</span></div></div>`
    : '';
  $('cBtns').innerHTML =
    (catMail && n
      ? `<button class="btn" type="button" id="cMail"${S.gil < tot ? ' disabled' : ''}>Mail the order · ${fmtG(tot)}</button>`
      : '') +
    (n ? '<button class="btn" type="button" id="cClear">Clear order</button>' : '') +
    '<button class="btn" type="button" id="cClose">Back ↩</button>';
  $('cClose').onclick = () => {
    catNote = '';
    closeSheet(cOv);
    renderMenu();
    saveGame();
  };
  if ($('cClear'))
    $('cClear').onclick = () => {
      h.cart = {};
      catNote = '';
      drawCatalog();
    };
  if ($('cMail'))
    $('cMail').onclick = () => {
      if (S.gil < tot) return;
      S.gil -= tot;
      const due = (S.flags.day || 1) + 1;
      for (const [k, q] of Object.entries(h.cart)) for (let i = 0; i < q; i++) h.orders.push({ id: k, due });
      h.cart = {};
      catNote = `Order mailed! ${n} item${n > 1 ? 's' : ''} will arrive by the farmhouse tomorrow morning.`;
      saveGame();
      drawCatalog();
    };
}
cOv.addEventListener('click', e => {
  const h = home(),
    p = e.target.closest('[data-cplus]'),
    m = e.target.closest('[data-cminus]');
  if (p) {
    const k = p.dataset.cplus;
    h.cart[k] = (h.cart[k] || 0) + 1;
    catNote = '';
    drawCatalog();
  } else if (m) {
    const k = m.dataset.cminus;
    h.cart[k] = Math.max(0, (h.cart[k] || 0) - 1);
    if (!h.cart[k]) delete h.cart[k];
    catNote = '';
    drawCatalog();
  }
});
function openCatalog(mail) {
  catMail = mail;
  catNote = '';
  drawCatalog();
  openSheet(cOv, $('cClose'));
}
// #endregion
