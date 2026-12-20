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

