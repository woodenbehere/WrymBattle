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

