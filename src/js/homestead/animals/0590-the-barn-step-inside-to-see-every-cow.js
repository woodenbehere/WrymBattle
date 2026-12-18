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

