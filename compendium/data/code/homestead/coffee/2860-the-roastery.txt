/* ================= v3.236: the Roastery — green coffee from the grove is roasted light, medium or dark in a drum roaster on the farm.
   The first roast is done by hand: charge the hot drum, watch the color and listen for first and second crack, drop the beans, and cool them fast.
   Roasted beans rest a day, then go to the diners, which can serve coffee now. ================= */
Object.assign(GOODS, {
  roast_l: { n: 'Light Roast Coffee', sell: 150 },
  roast_m: { n: 'Medium Roast Coffee', sell: 160 },
  roast_d: { n: 'Dark Roast Coffee', sell: 160 },
});
Object.assign(XCAT, { roast_l: 'coffee', roast_m: 'coffee', roast_d: 'coffee' });
Object.assign(BUILD, {
  roastery: {
    n: 'Roastery',
    cost: 9000,
    d: 'A cast-iron drum roaster, a cooling tray, a grinder and a cupping table. Roasts green coffee from the grove.',
  },
});
if (typeof TAG_NAME !== 'undefined') TAG_NAME.cozy = TAG_NAME.cozy || 'cozy';
Object.assign(RECIPES, {
  coffeecup: { n: 'Cup of House Coffee', ing: [['any:coffee', 1]], price: 60, tags: ['light'], learn: 0, star: 1 },
  coffeecs: {
    n: 'Coffee with Cream and Sugar',
    ing: [
      ['any:coffee', 1],
      ['milk', 1],
      ['canesugar', 1],
    ],
    price: 95,
    tags: ['sweet'],
    learn: 0,
    star: 1,
  },
  espressoshot: { n: 'Espresso', ing: [['roast_d', 1]], price: 80, tags: ['hearty'], learn: 0, star: 1 },
  caffelatte: {
    n: 'Café Latte',
    ing: [
      ['any:coffee', 1],
      ['milk', 2],
    ],
    price: 120,
    tags: ['sweet', 'light'],
    learn: 0,
    star: 1,
  },
});
const ROAST_LV = {
  l: { n: 'Light', k: 'roast_l', lo: 395, hi: 415, col: '#b8783a' },
  m: { n: 'Medium', k: 'roast_m', lo: 415, hi: 432, col: '#7a4a24' },
  d: { n: 'Dark', k: 'roast_d', lo: 432, hi: 450, col: '#3a2014' },
};
const ROAST_BATCH = 10,
  ROASTER_WAGE = 110;
function roastery() {
  const F = farm();
  return F.roast || (F.roast = { learned: false, batch: null, hand: false, runs: 0, lv: 'm' });
}
const greenHave = () => {
  const C = farm().crates;
  return (C.greencoffee_w || 0) + (C.greencoffee_n || 0);
};
function greenTake(n) {
  const C = farm().crates;
  let got = 0;
  for (const k of ['greencoffee_w', 'greencoffee_n']) {
    const q = Math.min(n - got, C[k] || 0);
    C[k] = (C[k] || 0) - q;
    got += q;
  }
  return got;
}
function roastStart(lv, n, q) {
  const R = roastery(),
    d = S.flags.day || 1;
  n = greenTake(Math.min(n, greenHave()));
  if (n < 1) return null;
  const out = Math.max(1, Math.round(n * 0.84 * (0.9 + 0.2 * (q || 0.5))));
  R.batch = { lv, done: d + 1, n, out };
  R.runs++;
  saveGame();
  return R.batch;
}
hook(
  'farmDay',
  'v3.236: the roastery',
  fd =>
    function (d, last) {
      const r = fd(d, last);
      try {
        const F = farm();
        if (!F.built.roastery || !F.roast) return r;
        const R = F.roast,
          news = [];
        if (R.batch && R.batch.done <= d) {
          const L = ROAST_LV[R.batch.lv];
          F.crates[L.k] = (F.crates[L.k] || 0) + R.batch.out;
          news.push(
            `The roastery’s ${L.n.toLowerCase()} roast has rested: ${R.batch.out} lbs of coffee in the crates.`
          );
          R.batch = null;
        }
        /* the roaster is only paid on days there's coffee to roast */
        if (R.hand && !R.batch && greenHave() >= 3) {
          if (S.gil >= ROASTER_WAGE) {
            S.gil -= ROASTER_WAGE;
            const b = roastStart(R.lv || 'm', ROAST_BATCH, 0.55);
            if (b) news.push(`Your roaster roasted ${b.n} lbs of green coffee ${ROAST_LV[b.lv].n.toLowerCase()}.`);
          } else news.push('The roaster couldn’t be paid, so the drum stayed cold.');
        }
        if (last && news.length) F.news = (F.news || []).concat(news).slice(-8);
      } catch (e) {
        errNote(e, 'roast:day');
      }
      return r;
    }
);
// #region on the farm, beside the stable
/* ---------- on the farm, beside the stable ---------- */
{
  const M = MAPS.farm,
    fb = M.build;
  M.build = function () {
    const g = fb.call(this);
    const B = S.flags && S.flags.farm ? farm().built : {};
    if (B.roastery) {
      this.buildings.push({ x: 21, y: 23, w: 4, h: 3, door: 22, farmb: 'roast' });
      for (let y = 23; y < 26; y++) for (let x = 21; x < 25; x++) g[y][x] = 'H';
      g[25][22] = 'd';
    }
    return g;
  };
  M.doors['22,25'] = { farmroast: true };
}
hook(
  'drawFarmBuilding',
  'v3.236: on the farm, beside the stable',
  dfb =>
    function (c, b) {
      if (b.farmb !== 'roast') return dfb(c, b);
      const X = b.x * CT,
        Y = b.y * CT,
        w = b.w * CT,
        h = b.h * CT,
        f = (col, x, y, ww = 1, hh = 1) => {
          c.fillStyle = col;
          c.fillRect(X + x, Y + y, ww, hh);
        },
        dx = (b.door - b.x) * CT,
        ry = 16;
      f('#48a838', 0, 0, w, h);
      /* red brick, a dark slate roof and a tin stack with a little cap */ for (let y = 0; y <= ry; y++) {
        const ins = Math.round((ry - y) * 1.1) + 2;
        f(y % 3 === 1 ? '#3a3a48' : '#4a4a5a', ins, y + 2, w - 2 * ins, 1);
      }
      f('#8a8a96', w - 14, -8, 4, ry);
      f('#b8b8c8', w - 14, -8, 1, ry);
      f('#5a5a66', w - 16, -10, 8, 2);
      f('#3a2418', 1, ry + 1, w - 2, h - ry - 1);
      f('#9a4a34', 2, ry + 2, w - 4, h - ry - 3);
      for (let y = ry + 3; y < h - 1; y += 3)
        for (let x = 2 + (((y / 3) | 0) % 2) * 3; x < w - 2; x += 6) f('#b85a40', x, y, 5, 2);
      f('#3a2418', dx, ry + 5, 14, h - ry - 5);
      f('#5a3a22', dx + 1, ry + 6, 12, h - ry - 6);
      f('#ffd34a', dx + 10, ry + 14, 1, 2);
      /* the sign: a steaming cup */ f('#3a2418', dx - 1, ry - 2, 16, 7);
      f('#f4ecd8', dx, ry - 1, 14, 5);
      f('#6a3a1c', dx + 4, ry, 6, 3);
      f('#6a3a1c', dx + 10, ry + 1, 2, 1);
      f('#c8c8d0', dx + 5, ry - 4, 1, 2);
      f('#c8c8d0', dx + 7, ry - 5, 1, 2);
      f('#3a2418', w - 20, ry + 5, 9, 8);
      f('#f0c870', w - 19, ry + 6, 7, 6);
      f('#3a2418', w - 16, ry + 6, 1, 6);
    }
);
layer('castleRender', 'roastery-smoke', function (next) {
  const r = next();
  try {
    if (!IM || IM.id !== 'farm' || !S.camOff || !S.flags.farm) return r;
    const F = farm();
    if (!F.built.roastery || !(F.roast && F.roast.batch)) return r;
    const c = ctx,
      t = S.t,
      x = 21 * CT + 52 - S.camOff.x,
      y = 23 * CT - 10 - S.camOff.y;
    for (let k = 0; k < 5; k++) {
      const u = (t * 0.35 + k / 5) % 1;
      c.fillStyle = `rgba(150,120,90,${(0.45 * (1 - u)).toFixed(2)})`;
      c.beginPath();
      c.ellipse(x + Math.sin(u * 5 + k) * 3 + u * 6, y - u * 22, 1.4 + u * 3.5, 1 + u * 2.6, 0, 0, 7);
      c.fill();
    }
  } catch (e) {
    errNote(e, 'roast:smoke');
  }
  return r;
});
// #endregion
// #region inside
/* ---------- inside ---------- */
const RO_ROOM = { x: 1, z: 1, W: 12, D: 8 };
function roBuild() {
  const g = gridFill(14, 10, 'u');
  for (let x = 0; x < 14; x++) {
    g[0][x] = '#';
    g[9][x] = '#';
  }
  for (let y = 0; y < 10; y++) {
    g[y][0] = '#';
    g[y][13] = '#';
  }
  const set = (x, y, c) => (g[y][x] = c);
  set(2, 1, 'ო');
  set(3, 1, 'Щ');
  set(2, 2, 'Щ');
  set(3, 2, 'Щ');
  set(2, 3, 'Щ');
  set(3, 3, 'Щ');
  set(1, 6, 'პ');
  set(1, 7, 'Щ');
  set(6, 1, 'ჟ');
  set(8, 1, 'რ');
  set(10, 1, 'ს');
  set(11, 1, 'Щ');
  set(12, 4, 'ტ');
  set(12, 6, 'უ');
  set(12, 8, 'ქ');
  set(6, 9, 'E');
  set(7, 9, 'E');
  return g;
}
for (const c of 'ოპჟრსტუქ') {
  C_BLOCK.add(c);
  BUMP_EXTRA.add(c);
}
const RO_ST = {
  wall: '#6a4a3a',
  wall2: '#6a4a3a',
  trim: '#2a1a14',
  floor: '#7a6050',
  rug: '#5a2a1a',
  rugB: '#c8a040',
  curt: '#3a1a10',
};
function roPaint(a, K, v) {
  const { P, wz, wx } =
    K; /* the roast log chalkboard, a burlap sack hung as a curtain, and the exhaust pipe running up the wall */
  wz(a, 4.2, 5.9, 1.0, 2.1, '#3a2418');
  wz(a, 4.3, 5.8, 1.1, 2.0, '#2a2a2a');
  for (const [y, w, col] of [
    [1.3, 1.0, '#e8e8dc'],
    [1.48, 0.7, '#f0c060'],
    [1.66, 1.1, '#e8e8dc'],
    [1.84, 0.6, '#e88060'],
  ])
    wz(a, 4.45, 4.45 + w, y, y + 0.05, col);
  a.L([P(2.4, 1.95, 0.3), P(2.4, 3.2, 0.05)], 1.6, '#5a5a66');
  a.L([P(2.45, 1.95, 0.3), P(2.45, 3.2, 0.05)], 0.4, '#9a9aa8');
  wx(a, 2.6, 4.2, 1.0, 2.4, '#a8885a');
  for (let k = 0; k < 4; k++) wx(a, 2.7 + k * 0.4, 2.75 + k * 0.4, 1.05, 2.35, '#8a6a40');
  for (const x of [7, 10]) {
    const [lx, ly] = P(x, 2.9, 0.02);
    a.L(
      [
        [lx, ly - 6],
        [lx, ly],
      ],
      0.4,
      '#2a2a30'
    );
    a.R(lx - 1.3, ly, 2.6, 2.8, '#2a2a30');
    a.R(lx - 0.9, ly + 0.4, 1.8, 2, '#ffd870');
  }
}
Object.assign(HOME_TILE, {
  'ო': (a, K, X, Z) => {
    const B = K.box,
      P = K.P,
      on =
        S.flags.farm &&
        farm().roast &&
        farm().roast
          .batch; /* the drum roaster: a cast-iron body on legs, a front plate with a sight glass and the trier, the hopper, the stack, and the cooling tray in front */
    for (const [x, z] of [
      [0.25, 0.25],
      [1.6, 0.25],
      [0.25, 1.1],
      [1.6, 1.1],
    ])
      B(a, X + x, X + x + 0.14, 0, 0.55, Z + z, Z + z + 0.14, '#2a2a30', '#4a4a52');
    B(a, X + 0.15, X + 1.85, 0.55, 1.75, Z + 0.15, Z + 1.35, '#2a2a32', '#3e3e48');
    K.q(
      a,
      [
        [X + 0.15, 0.55, Z + 1.351],
        [X + 1.85, 0.55, Z + 1.351],
        [X + 1.85, 1.75, Z + 1.351],
        [X + 0.15, 1.75, Z + 1.351],
      ],
      '#3a3a44'
    );
    K.q(
      a,
      [
        [X + 0.2, 0.6, Z + 1.352],
        [X + 1.8, 0.6, Z + 1.352],
        [X + 1.8, 0.7, Z + 1.352],
        [X + 0.2, 0.7, Z + 1.352],
      ],
      '#c8582a'
    );
    for (let k = 0; k < 6; k++)
      K.q(
        a,
        [
          [X + 0.3 + k * 0.25, 0.6, Z + 1.353],
          [X + 0.4 + k * 0.25, 0.6, Z + 1.353],
          [X + 0.35 + k * 0.25, 0.6 + (on ? 0.12 : 0.04), Z + 1.353],
        ],
        on ? '#ffb02a' : '#5a3a2a'
      );
    const [fx, fy] = P(X + 1.0, 1.15, Z + 1.36);
    a.E(fx, fy, 6, 6, '#5a5a66');
    a.E(fx, fy, 5, 5, '#8a8a96');
    a.E(fx, fy, 3.4, 3.4, '#2a1a10');
    a.E(fx - 1, fy - 1, 1.2, 1.2, 'rgba(255,255,255,.4)');
    for (let i = 0; i < 8; i++) {
      const t = (i / 8) * Math.PI * 2;
      a.E(fx + Math.cos(t) * 4.4, fy + Math.sin(t) * 4.4, 0.5, 0.5, '#c8c8d0');
    }
    if (on) for (let k = 0; k < 5; k++) a.E(fx - 1.6 + k * 0.8, fy + 1.2, 0.7, 0.5, '#6a3a1a');
    B(a, X + 1.45, X + 1.6, 1.25, 1.32, Z + 1.35, Z + 1.6, '#c8a060', '#e0c080');
    B(a, X + 0.35, X + 0.5, 1.45, 1.5, Z + 1.35, Z + 1.55, '#a8703a', '#c8904a');
    a.P(
      [P(X + 0.7, 2.4, Z + 0.5), P(X + 1.3, 2.4, Z + 0.5), P(X + 1.3, 2.4, Z + 1.0), P(X + 0.7, 2.4, Z + 1.0)],
      '#9a9aa8'
    );
    a.P(
      [P(X + 0.7, 2.4, Z + 1.0), P(X + 1.3, 2.4, Z + 1.0), P(X + 1.1, 1.75, Z + 0.8), P(X + 0.9, 1.75, Z + 0.8)],
      '#6a6a74'
    );
    a.P(
      [P(X + 1.3, 2.4, Z + 0.5), P(X + 1.3, 2.4, Z + 1.0), P(X + 1.1, 1.75, Z + 0.8), P(X + 1.1, 1.75, Z + 0.7)],
      '#4a4a56'
    );
    for (let k = 0; k < 6; k++) {
      const [bx, by] = P(X + 0.82 + (k % 3) * 0.12, 2.41, Z + 0.65 + Math.floor(k / 3) * 0.15);
      a.E(bx, by, 0.8, 0.5, '#a8b078');
    }
    K.cyl(a, X + 1.75, Z + 0.4, 0.1, 1.75, 2.6, '#5a5a66', '#9a9aa8');
    /* the cooling tray: a round perforated pan on a stand, with stirring arms */ for (const [x, z] of [
      [0.5, 1.95],
      [1.5, 1.95],
      [1.0, 2.75],
    ])
      B(a, X + x - 0.05, X + x + 0.05, 0, 0.6, Z + z - 0.05, Z + z + 0.05, '#2a2a30', '#4a4a52');
    K.cyl(a, X + 1, Z + 2.25, 0.62, 0.6, 0.75, '#4a4a56', '#6a6a78');
    K.disc(a, X + 1, 0.751, Z + 2.25, 0.56, '#2a2a30');
    for (let k = 0; k < 26; k++) {
      const an = k * 2.399,
        r = Math.sqrt(k / 26) * 0.5,
        [bx, by] = P(X + 1 + Math.cos(an) * r, 0.755, Z + 2.25 + Math.sin(an) * r);
      a.E(bx, by, 0.9, 0.55, on ? '#5a3418' : '#3a3a40');
    }
    K.cyl(a, X + 1, Z + 2.25, 0.04, 0.75, 1.0, '#8a8a96', '#c8c8d8');
    a.L([P(X + 0.5, 0.8, Z + 2.25), P(X + 1.5, 0.8, Z + 2.25)], 0.6, '#8a8a96');
    a.L([P(X + 1, 0.8, Z + 1.75), P(X + 1, 0.8, Z + 2.75)], 0.6, '#8a8a96');
    return X + Z + 3.2;
  },
  'პ': (a, K, X, Z) => {
    const C = S.flags.farm ? farm().crates : {},
      n = Math.min(
        6,
        Math.ceil(((C.greencoffee_w || 0) + (C.greencoffee_n || 0)) / 5)
      ); /* burlap sacks of green coffee from the grove, stamped with a cherry */
    for (let i = 0; i < Math.max(1, n); i++) {
      const x = 0.3 + (i % 2) * 0.4,
        z = 0.3 + (Math.floor(i / 2) % 3) * 0.5,
        y = i >= 6 ? 0.42 : 0;
      K.cyl(a, X + x, Z + z, 0.2, y, y + 0.42, '#a8885a', '#c8a878');
      K.cyl(a, X + x, Z + z, 0.1, y + 0.42, y + 0.5, '#988050', '#b89868');
      const [lx, ly] = K.P(X + x, y + 0.24, Z + z + 0.2);
      a.E(lx, ly, 1.2, 1.2, '#c8182a');
      a.E(lx, ly - 0.2, 0.4, 0.3, '#4a8a3a');
    }
    return X + Z + 2;
  },
  'ჟ': (a, K, X, Z) => {
    const C = S.flags.farm ? farm().crates : {}; /* three resting bins with brass scoops, one for each roast */
    [
      ['roast_l', '#b8783a'],
      ['roast_m', '#7a4a24'],
      ['roast_d', '#3a2014'],
    ].forEach(([k, col], i) => {
      const x = 0.2 + i * 0.3;
      K.box(a, X + x, X + x + 0.26, 0, 0.7, Z + 0.25, Z + 0.75, '#6a4a2a', '#8a6a3a');
      K.q(
        a,
        [
          [X + x + 0.03, 0.701, Z + 0.28],
          [X + x + 0.23, 0.701, Z + 0.28],
          [X + x + 0.23, 0.701, Z + 0.72],
          [X + x + 0.03, 0.701, Z + 0.72],
        ],
        (C[k] || 0) > 0 ? col : '#2a1a10'
      );
      if ((C[k] || 0) > 0)
        for (let q = 0; q < 4; q++) {
          const [bx, by] = K.P(X + x + 0.07 + (q % 2) * 0.1, 0.71, Z + 0.35 + Math.floor(q / 2) * 0.2);
          a.E(bx, by, 0.6, 0.4, pShade(col, 0.2));
        }
      const [lx, ly] = K.P(X + x + 0.13, 0.4, Z + 0.751);
      a.R(lx - 1.2, ly - 0.8, 2.4, 1.6, '#e8dcc0');
    });
    a.L([K.P(X + 0.4, 0.72, Z + 0.5), K.P(X + 0.55, 0.95, Z + 0.35)], 0.6, '#c8a040');
  },
  'რ': (a, K, X, Z) => {
    const B = K.box,
      P =
        K.P; /* the burr grinder: a cast-iron body, a glass hopper of beans, a big red flywheel, and a drawer of grounds */
    B(a, X + 0.25, X + 0.75, 0, 0.9, Z + 0.3, Z + 0.7, '#8a1a1a', '#a82a2a');
    K.q(
      a,
      [
        [X + 0.3, 0.2, Z + 0.701],
        [X + 0.7, 0.2, Z + 0.701],
        [X + 0.7, 0.38, Z + 0.701],
        [X + 0.3, 0.38, Z + 0.701],
      ],
      '#5a3418'
    );
    K.cyl(a, X + 0.5, Z + 0.5, 0.18, 0.9, 1.3, '#c8d8e0', '#e8f4fc');
    K.disc(a, X + 0.5, 1.1, Z + 0.5, 0.15, '#5a3418');
    const [wx, wy] = P(X + 0.82, 0.65, Z + 0.5);
    a.E(wx, wy, 4.2, 4.2, '#8a1a1a');
    a.E(wx, wy, 3.4, 3.4, '#2a0a0a');
    for (let i = 0; i < 5; i++) {
      const t = (i / 5) * Math.PI * 2;
      a.L(
        [
          [wx, wy],
          [wx + Math.cos(t) * 3.6, wy + Math.sin(t) * 3.6],
        ],
        0.5,
        '#a82a2a'
      );
    }
    a.E(wx, wy, 0.8, 0.8, '#c8a040');
    a.L(
      [
        [wx + 3, wy - 2],
        [wx + 4.4, wy - 3.4],
      ],
      0.6,
      '#3a2418'
    );
    const [gx, gy] = P(X + 0.5, 1.32, Z + 0.5);
    a.E(gx, gy, 1.4, 0.6, '#c8a040');
  },
  'ს': (a, K, X, Z) => {
    const B =
      K.box; /* the cupping table: rows of cups of fresh grounds, round spoons, a kettle, and bowls of each roast */
    for (const x of [0.1, 1.8])
      for (const z of [0.2, 0.75]) B(a, X + x, X + x + 0.08, 0, 0.82, Z + z, Z + z + 0.08, '#3a2418', '#5a3418');
    B(a, X + 0.05, X + 1.95, 0.82, 0.9, Z + 0.12, Z + 0.88, '#6a4220', '#a8703a');
    for (let r = 0; r < 2; r++)
      for (let i = 0; i < 5; i++) {
        const x = X + 0.3 + i * 0.28,
          z = Z + 0.35 + r * 0.28;
        K.cyl(a, x, z, 0.07, 0.9, 1.0, '#e8e4dc', '#f4f0ea');
        K.disc(a, x, 1.0, z, 0.055, ['#b8783a', '#7a4a24', '#3a2014'][(i + r) % 3]);
      }
    a.L([K.P(X + 0.4, 1.02, Z + 0.75), K.P(X + 0.7, 1.02, Z + 0.75)], 0.4, '#c8c8d0');
    K.cyl(a, X + 1.75, Z + 0.6, 0.1, 0.9, 1.12, '#b8642a', '#d8843a');
    a.L([K.P(X + 1.65, 1.05, Z + 0.6), K.P(X + 1.55, 1.1, Z + 0.55)], 0.4, '#b8642a');
  },
  'ტ': (a, K, X, Z) => {
    const B = K.box; /* the bagging bench: a brass scale, kraft bags and a roll of twine */
    for (const x of [0.1, 0.82])
      for (const z of [0.15, 0.75]) B(a, X + x, X + x + 0.08, 0, 0.82, Z + z, Z + z + 0.08, '#3a2418', '#5a3418');
    B(a, X + 0.05, X + 0.95, 0.82, 0.9, Z + 0.1, Z + 0.9, '#6a4220', '#a8703a');
    B(a, X + 0.2, X + 0.45, 0.9, 0.98, Z + 0.3, Z + 0.55, '#c8a040', '#e0c060');
    K.cyl(a, X + 0.32, Z + 0.42, 0.12, 0.98, 1.0, '#c8a040', '#f0d070');
    B(a, X + 0.55, X + 0.7, 0.9, 1.15, Z + 0.25, Z + 0.4, '#a8885a', '#c8a878');
    B(a, X + 0.72, X + 0.87, 0.9, 1.12, Z + 0.5, Z + 0.65, '#a8885a', '#c8a878');
    K.cyl(a, X + 0.3, Z + 0.75, 0.06, 0.9, 1.0, '#c8b890', '#e0d0a8');
  },
  'უ': (a, K, X, Z) => {
    const B = K.box;
    /* shelves of coffee tins with painted labels */ B(
      a,
      X + 0.1,
      X + 0.9,
      0,
      1.8,
      Z + 0.3,
      Z + 0.7,
      '#5a3418',
      '#7a4a24'
    );
    for (const y of [0.3, 0.85, 1.4]) {
      B(a, X + 0.12, X + 0.88, y, y + 0.05, Z + 0.3, Z + 0.7, '#6a4220', '#8a5a2a');
      for (let i = 0; i < 3; i++) {
        K.cyl(
          a,
          X + 0.25 + i * 0.25,
          Z + 0.5,
          0.09,
          y + 0.05,
          y + 0.35,
          ['#a8281f', '#2a5a8a', '#c8a040'][((i + y * 3) | 0) % 3],
          '#d8d0c0'
        );
      }
    }
  },
  'ქ': (a, K, X, Z) => {
    const C = S.flags.farm ? farm().crates : {},
      n = Math.min(
        6,
        Math.ceil(((C.roast_l || 0) + (C.roast_m || 0) + (C.roast_d || 0)) / 4)
      ); /* a crate of roasted coffee in kraft bags, ready for the diners */
    K.box(a, X + 0.1, X + 0.9, 0, 0.35, Z + 0.15, Z + 0.85, '#8a5a2a', '#a8703a');
    for (let i = 0; i < Math.max(1, n); i++) {
      const x = 0.25 + (i % 3) * 0.25,
        z = 0.35 + Math.floor(i / 3) * 0.3;
      K.box(a, X + x - 0.08, X + x + 0.08, 0.35, 0.65, Z + z - 0.08, Z + z + 0.08, '#a8885a', '#c8a878');
      const [lx, ly] = K.P(X + x, 0.5, Z + z + 0.081);
      a.R(lx - 0.8, ly - 0.6, 1.6, 1.2, '#6a3a1c');
    }
  },
});
MAPS.roastery = {
  id: 'roastery',
  name: 'Roastery',
  dynamic: true,
  w: 14,
  h: 10,
  parent: 'farm',
  parentPos: { x: 22 * CT + 8, y: 26 * CT + 8 },
  entry: { x: 6 * CT + 8, y: 8 * CT + 8 },
  leave: 'Back outside',
  get hello() {
    const R = S.flags.farm ? roastery() : {};
    return R.batch
      ? 'The air is thick with the smell of fresh-roasted coffee. A batch is resting.'
      : R.learned
        ? 'Burlap, cast iron and the ghost of a hundred roasts.'
        : 'A drum roaster, a cooling tray and a grinder. Cold, and waiting for its first roast.';
  },
  rooms: [{ n: 'Roastery', x0: 1, y0: 1, x1: 12, y1: 8 }],
  npcs: [],
  build: roBuild,
  onEnter() {
    farmTick();
  },
  isoHome: true,
  isoRooms: [
    Object.assign(
      {
        n: 'Roastery room',
        auto: true,
        stone: true,
        st: RO_ST,
        checker: ['#7a6050', '#6e5648'],
        doors: { front: [[5, 7]] },
        win: { left: [[4.4, 5.6]] },
        paint: roPaint,
        lights: [
          [4, 2.8, 0],
          [8, 2.8, 0],
        ],
      },
      RO_ROOM
    ),
  ],
};
if (OUTDOOR.delete) OUTDOOR.delete('roastery');
const RO_LINES = {
  პ: 'Sacks of green coffee from the grove. Green beans keep for a year; roasted beans are best within a few weeks.',
  ჟ: 'Resting bins for each roast. Fresh-roasted coffee gives off gas for a day or two, so it rests before it’s brewed.',
  რ: 'The burr grinder. Coarse for a pot of coffee, fine as sand for espresso.',
  ს: 'The cupping table. Roasters taste every batch: grounds in a cup, hot water, wait four minutes, break the crust and slurp from a spoon.',
  ტ: 'The bagging bench: a brass scale, kraft paper bags and twine.',
  უ: 'Shelves of coffee tins.',
  ქ: 'Roasted coffee, bagged and ready for the runners to take to the diners.',
};
function roastMenu() {
  const F = farm(),
    R = roastery(),
    d = S.flags.day || 1,
    g = greenHave(),
    st = R.batch
      ? `A ${ROAST_LV[R.batch.lv].n.toLowerCase()} roast is resting; it’s ready by morning.`
      : 'The drum is cold.';
  const have = `Green coffee: ${g} lbs (${F.crates.greencoffee_w || 0} washed, ${F.crates.greencoffee_n || 0} natural).`;
  if (!R.learned)
    return askChoice(`Roastery · ${have} Nobody has roasted here yet. The first roast is done by hand.`, [
      'Roast the first batch by hand (needs 5 lbs)',
      'How does roasting work?',
      'Not now',
    ]).then(c => {
      if (c === 0) {
        if (g < 5) return showDialog(['You need at least 5 lbs of green coffee from the grove.']);
        return roStart();
      }
      if (c === 1) return showDialog(roHow());
    });
  return askChoice(`Roastery · ${st} ${have}`, [
    R.batch ? '(busy) Roast a batch' : `Roast a batch (up to ${ROAST_BATCH} lbs)`,
    'Roast by hand',
    R.hand
      ? `Let the roaster go (paid ${ROASTER_WAGE} G a working day)`
      : `Hire a roaster (${ROASTER_WAGE} G a working day)`,
    `House roast for the roaster: ${ROAST_LV[R.lv || 'm'].n}`,
    'How does roasting work?',
    'Done',
  ]).then(c => {
    if (c === 0) {
      if (R.batch) return showDialog(['The last batch is still resting. Come back in the morning.']);
      if (g < 1) return showDialog(['There’s no green coffee. The grove makes it.']);
      return askChoice('How dark?', [
        'Light: bright and fruity',
        'Medium: sweet and balanced',
        'Dark: bold and smoky',
        'Cancel',
      ]).then(k => {
        if (k > 2 || k == null) return;
        const lv = 'lmd'[k],
          b = roastStart(lv, ROAST_BATCH, 0.5);
        showDialog([
          `${b.n} lbs of green coffee go into the drum and come out ${ROAST_LV[lv].n.toLowerCase()} roast. They lose about a sixth of their weight as water and smoke. ${b.out} lbs rest overnight.`,
        ]);
      });
    }
    if (c === 1) {
      if (R.batch) return showDialog(['The drum’s busy until morning.']);
      if (g < 5) return showDialog(['You need at least 5 lbs of green coffee.']);
      return roStart();
    }
    if (c === 2) {
      R.hand = !R.hand;
      saveGame();
      return showDialog([
        R.hand
          ? `You hire a roaster at ${ROASTER_WAGE} G a day. Each morning they roast whatever green coffee is on hand, ${ROAST_LV[R.lv || 'm'].n.toLowerCase()}.`
          : 'You let the roaster go.',
      ]);
    }
    if (c === 3) {
      R.lv = { l: 'm', m: 'd', d: 'l' }[R.lv || 'm'];
      saveGame();
      return showDialog([`The roaster will roast ${ROAST_LV[R.lv].n.toLowerCase()} from now on.`]);
    }
    if (c === 4) return showDialog(roHow());
  });
}
const roHow = () => [
  '1. Charge. The green beans go into a drum that’s already hot, around 400°F.',
  '2. Drying. For the first few minutes the beans turn from green to yellow as water steams off. It smells like hay and bread.',
  '3. Browning. The beans turn tan, then brown. Sugars and proteins are reacting, making hundreds of new flavors.',
  '4. First crack. Around 390°F the beans pop like popcorn as steam bursts out. Drop them soon after for a light roast.',
  '5. Development. A few minutes more for a medium roast.',
  '6. Second crack. Around 435°F a quieter, quicker crackle; oils rise to the surface. That’s a dark roast. Much past it, and it burns.',
  '7. Cool fast. The beans keep cooking from their own heat, so they’re stirred in a cooling tray to stop the roast.',
];
layer('interact', 'roastery', function (next, tx, ty) {
  if (IM && IM.id === 'farm' && !npcAt(tx, ty) && CASTLE[ty] && CASTLE[ty][tx] === 'd') {
    const D = (IM.doors || {})[tx + ',' + ty];
    if (D && D.farmroast) {
      SND.fx('door');
      return enterInterior('roastery');
    }
  }
  if (IM && IM.id === 'roastery' && !npcAt(tx, ty)) {
    let t = CASTLE[ty] && CASTLE[ty][tx];
    if (t === 'Щ') t = tx <= 3 && ty <= 3 ? 'ო' : tx === 1 ? 'პ' : ty === 1 ? 'ს' : t;
    if (t === 'ო') return roastMenu();
    if (RO_LINES[t]) return showDialog([RO_LINES[t]]);
  }
  return next(tx, ty);
});
{
  const hr = homeRender;
  let sig = '';
  homeRender = function () {
    if (IM && IM.id === 'roastery') {
      const F = S.flags.farm ? farm() : {},
        C = F.crates || {},
        s2 = JSON.stringify([
          !!(F.roast && F.roast.batch),
          Math.ceil(((C.greencoffee_w || 0) + (C.greencoffee_n || 0)) / 5),
          C.roast_l > 0,
          C.roast_m > 0,
          C.roast_d > 0,
          Math.ceil(((C.roast_l || 0) + (C.roast_m || 0) + (C.roast_d || 0)) / 4),
        ]);
      if (s2 !== sig) {
        sig = s2;
        HOMEART = {};
      }
    }
    const r = hr.apply(this, arguments);
    try {
      if (IM && IM.id === 'roastery' && HOME_CUR && S.flags.farm && roastery().batch) {
        const A = HOMEART[HOME_CUR.n];
        if (A) {
          const v = A.v,
            t = S.t,
            c = ctx;
          for (let k = 0; k < 5; k++) {
            const u = (t * 0.4 + k / 5) % 1,
              [px, py] = isoP(v, 2.75 + Math.sin(u * 6 + k) * 0.1, 2.6 + u * 1.2, 0.4);
            c.fillStyle = `rgba(200,190,180,${(0.55 * (1 - u)).toFixed(2)})`;
            c.fillRect(Math.round(px), Math.round(py), 2, 1);
          }
        }
      }
    } catch (e) {
      errNote(e, 'roast:fx');
    }
    return r;
  };
}
try {
  const T = Object.values(BOB_TOPICS).find(t => t.qs && t.qs.some(q => q[0] === 'What about sugarcane?'));
  if (T)
    T.qs.push([
      'What about coffee?',
      () => [
        'Bobby: Coffee? Roast it light and it tastes like fruit. Roast it dark and it tastes like a campfire. I like mine somewhere in the middle, black.',
        'Bobby: Let the beans rest a day after roasting. Fresh out of the drum, they’re still breathing out gas.',
      ],
    ]);
} catch (e) {
  errNote(e, 'roast:bobby');
}
// #endregion
// #region roasting by hand
/* ---------- roasting by hand ---------- */
function roBg(c, t) {
  smRoomBg(c, t);
  c.fillStyle = 'rgba(60,20,10,.15)';
  c.fillRect(0, 0, 256, 104);
}
const RO_COL = [
  [300, '#8a9a6a'],
  [340, '#c8c080'],
  [365, '#d8b070'],
  [385, '#b8783a'],
  [410, '#8a5428'],
  [430, '#5a3418'],
  [450, '#2e1a10'],
  [480, '#120a06'],
];
function roBeanCol(T) {
  let a = RO_COL[0];
  for (const b of RO_COL) {
    if (T <= b[0]) return smMix(a[1], b[1], (T - a[0]) / Math.max(1, b[0] - a[0]));
    a = b;
  }
  return RO_COL[RO_COL.length - 1][1];
}
const RO_STEPS = {
  charge: {
    title: 'Charge the drum',
    teach:
      'The drum is heated before the beans go in, to about 400°F. Too cool and the beans bake slowly and taste flat; too hot and the outsides scorch. Charge when the needle is in the green.',
    init(s) {
      s.T = 250;
      s.hold = false;
    },
    btns: s => [
      ['heat', 'Stoke the burner (hold)', false, 1],
      ['charge', 'Charge! Drop the green beans in', false],
    ],
    act(s, a) {
      if (a === 'charge') {
        const ok = s.T >= 385 && s.T <= 420;
        s.score = ok ? 1 : Math.max(0.3, 1 - Math.abs(s.T - 400) / 80);
        s.end = ok
          ? `Charged at ${Math.round(s.T)}°F. The beans hiss as they hit the hot drum.`
          : s.T < 385
            ? `Charged at ${Math.round(s.T)}°F. A bit cool; it’ll be a slow roast.`
            : `Charged at ${Math.round(s.T)}°F. Hot! Watch for scorching.`;
        s.done = 1.3;
      }
    },
    update(s, dt) {
      s.T += (s.hold ? 40 : -14) * dt;
      s.T = Math.max(200, Math.min(480, s.T));
    },
    draw(c, s, t) {
      roBg(c, t);
      roDrum(c, t, null, s.hold ? 1 : 0.35, 0);
      smGauge(c, 6, 24, 66, (s.T - 250) / 220, (385 - 250) / 220, (420 - 250) / 220, `Drum ${Math.round(s.T)}°F`);
    },
  },
  roast: {
    title: 'Roast',
    teach:
      'Watch the color and listen. Green turns yellow, then tan, then brown. First crack pops like popcorn: drop soon after for light. A little longer for medium. At second crack, a fast crackle, it’s dark. Pull the trier to look at a sample.',
    init(s, G) {
      s.T = 200;
      s.rate = 1;
      s.fc = false;
      s.sc = false;
      s.pops = [];
      s.trier = 0;
      s.goal = G.goal || G.cfg.goal || 'm';
    },
    btns: s => [
      ['heat', 'More heat (hold)', false, 1],
      ['trier', 'Pull the trier', false],
      ['drop', 'Drop the beans!', false],
    ],
    act(s, a) {
      if (a === 'trier') {
        s.trier = 1.6;
        s.msg =
          s.T < 330
            ? 'Still green-gray and grassy.'
            : s.T < 370
              ? 'Yellow, and it smells like fresh bread.'
              : s.T < 392
                ? 'Tan, getting toasty.'
                : s.T < 414
                  ? 'Cinnamon brown: a light roast.'
                  : s.T < 434
                    ? 'Chestnut brown: medium.'
                    : s.T < 452
                      ? 'Dark chocolate, oils shining: dark.'
                      : 'Black and smoking! Drop it now!';
      }
      if (a === 'drop') {
        const lv = s.T < 395 ? null : s.T < 415 ? 'l' : s.T < 432 ? 'm' : s.T < 455 ? 'd' : 'x';
        s.lv = lv;
        const want = ROAST_LV[s.goal];
        s.score = lv === s.goal ? 1 : lv === 'x' || !lv ? 0.2 : 0.6;
        s.end = !lv
          ? `Dropped at ${Math.round(s.T)}°F, before first crack. Underdeveloped: grassy and sour.`
          : lv === 'x'
            ? `Dropped at ${Math.round(s.T)}°F. Burnt! Bitter and ashy.`
            : `Dropped at ${Math.round(s.T)}°F: ${ROAST_LV[lv].n.toLowerCase()} roast${lv === s.goal ? ', just what you wanted' : ` (you were aiming for ${want.n.toLowerCase()})`}.`;
        s.done = 1.6;
        s.dropT = 1.6;
      }
    },
    update(s, dt) {
      if (s.done) {
        s.dropT = Math.max(0, (s.dropT || 0) - dt);
        return;
      }
      s.rate = s.hold ? Math.min(2.2, s.rate + dt * 0.8) : Math.max(0.4, s.rate - dt * 0.5);
      s.T += s.rate * dt * 9;
      if (s.trier) s.trier = Math.max(0, s.trier - dt);
      if (s.T > 385 && !s.fc) {
        s.fc = true;
        s.msg = 'Pop! Pop-pop! First crack!';
      }
      if (s.T > 435 && !s.sc) {
        s.sc = true;
        s.msg = 'Crackle-crackle… second crack!';
      }
      if ((s.T > 385 && s.T < 405) || (s.T > 435 && s.T < 450))
        if (Math.random() < dt * (s.T > 435 ? 14 : 7))
          s.pops.push({ x: 96 + Math.random() * 60, y: 50 + Math.random() * 24, t: 0.5, big: s.T < 420 });
      for (const p of s.pops) p.t -= dt;
      s.pops = s.pops.filter(p => p.t > 0);
      if (s.T > 480 && !s.done) {
        s.lv = 'x';
        s.score = 0.15;
        s.end = 'Smoke pours out of the drum. Burnt! Drop sooner next time.';
        s.done = 1.6;
      }
    },
    draw(c, s, t) {
      roBg(c, t);
      roDrum(c, t, roBeanCol(s.T), 0.3 + s.rate * 0.3, s.done ? 1 - (s.dropT || 0) / 1.6 : 0);
      for (const p of s.pops)
        smLabel(c, p.big ? 'pop!' : 'crk', p.x, p.y - (0.5 - p.t) * 12, p.big ? '#ffe8a0' : '#ffc0a0', p.big ? 6 : 4.5);
      if (s.trier) {
        smRR(c, 170, 70, 70, 34, 4, 'rgba(20,12,16,.85)', '#c8a040', 0.8);
        for (let i = 0; i < 9; i++) {
          c.save();
          c.translate(182 + i * 6, 86 + (i % 2) * 4);
          c.rotate(i);
          smEll(c, 0, 0, 3.2, 2.2, roBeanCol(s.T), '#1b1012', 0.4);
          smLine(
            c,
            [
              [-2, 0],
              [2, 0],
            ],
            'rgba(0,0,0,.5)',
            0.4
          );
          c.restore();
        }
        smLabel(c, 'The trier', 205, 76, '#f4ecd8', 4.5);
      }
      smGauge(
        c,
        6,
        24,
        66,
        (s.T - 200) / 280,
        (ROAST_LV[s.goal].lo - 200) / 280,
        (ROAST_LV[s.goal].hi - 200) / 280,
        `Beans ${Math.round(s.T)}°F`
      );
      smLabel(c, `Aim: ${ROAST_LV[s.goal].n}`, 39, 46, '#ffd34a', 5);
      smRR(c, 184, 24, 66, 8, 2, '#2a2024');
      for (const [i, [T, col]] of RO_COL.entries()) ((c.fillStyle = col), c.fillRect(185 + i * 8, 25, 8, 6));
      const mk = 185 + Math.max(0, Math.min(63, ((s.T - 300) / 180) * 64));
      smPoly(
        c,
        [
          [mk, 23],
          [mk - 2, 20],
          [mk + 2, 20],
        ],
        '#ffd34a'
      );
      smLabel(c, 'Color', 217, 38, '#f4ecd8', 4.5);
    },
  },
  cool: {
    title: 'Cool fast',
    teach:
      'Roasted beans keep cooking from their own heat. Stir them in the cooling tray while air is pulled through, and get them down to room temperature in a few minutes, so the roast stops right where you want it.',
    init(s, G) {
      s.T = 420;
      s.col = G.lastCol || '#7a4a24';
    },
    btns: s => [['stir', 'Stir (hold)', false, 1]],
    update(s, dt) {
      s.T -= (s.hold ? 70 : 12) * dt;
      s.ang = (s.ang || 0) + (s.hold ? dt * 4 : dt * 0.5);
      if (s.T <= 110 && !s.done) {
        s.tt = s.tt || 0;
        s.score = 1;
        s.end = 'Cool enough to touch. The roast is locked in.';
        s.done = 1.2;
      }
      s.tt = (s.tt || 0) + dt;
      if (s.tt > 14 && !s.done) {
        s.score = 0.5;
        s.end = 'Slow to cool; the roast crept a little darker.';
        s.done = 1.2;
      }
    },
    draw(c, s, t) {
      roBg(c, t);
      const cx = 128,
        cy = 82;
      smEll(c, cx, cy + 6, 72, 20, '#3a3a44');
      smEll(c, cx, cy, 70, 18, '#5a5a66');
      smEll(c, cx, cy, 64, 15, '#2a2a30', false);
      for (let i = 0; i < 160; i++) {
        const an = i * 2.399 + s.ang * 0.3,
          r = Math.sqrt(i / 160) * 60;
        smEll(c, cx + Math.cos(an) * r, cy + Math.sin(an) * r * 0.24, 1.8, 1.1, s.col, false);
      }
      for (let k = 0; k < 2; k++) {
        const a = s.ang + k * Math.PI;
        smLine(
          c,
          [
            [cx, cy - 4],
            [cx + Math.cos(a) * 60, cy + Math.sin(a) * 14 - 2],
          ],
          '#9a9aa8',
          1.4
        );
      }
      smRR(c, cx - 3, cy - 24, 6, 22, 2, '#8a8a96');
      if (s.T > 150)
        for (let k = 0; k < 6; k++) {
          const u = (t * 0.8 + k / 6) % 1;
          smEll(
            c,
            cx - 40 + k * 16,
            cy - 10 - u * 30,
            3 + u * 4,
            2 + u * 3,
            `rgba(220,210,200,${(0.4 * (1 - u)).toFixed(2)})`,
            false
          );
        }
      smGauge(c, 6, 24, 66, 1 - (s.T - 80) / 340, 1 - (110 - 80) / 340, 1, `Beans ${Math.round(s.T)}°F`);
    },
  },
};
function roDrum(c, t, beanCol, flame, dump) {
  const cx = 110,
    cy = 58; /* stand, burner, the drum cut away so you can see the beans tumbling, the hopper and the stack */
  smRR(c, cx - 56, 94, 112, 12, 2, '#2a2a30');
  for (const x of [cx - 50, cx + 44]) smRR(c, x, 96, 6, 14, 1, '#2a2a30');
  for (let k = 0; k < 9; k++) {
    const h = 4 + flame * 10 + Math.sin(t * 12 + k * 2) * 2;
    smPoly(
      c,
      [
        [cx - 40 + k * 10, 94],
        [cx - 37 + k * 10, 94 - h],
        [cx - 34 + k * 10, 94],
      ],
      k % 2 ? '#ffb02a' : '#ff6a1a',
      false
    );
  }
  smRR(c, cx - 50, 30, 100, 58, 8, '#3a3a44');
  smRR(c, cx - 44, 36, 88, 46, 6, '#1a1418', false);
  if (beanCol) {
    const n = Math.round(70 * (1 - dump));
    for (let i = 0; i < n; i++) {
      const a = t * 2.2 + i * 0.37,
        r = 8 + (i % 5) * 6,
        x = cx + Math.cos(a) * r * 1.5,
        y = cy + 8 + Math.abs(Math.sin(a)) * r * 0.9 - (i % 3) * 2;
      if (y > cy + 30 || y < cy - 18) continue;
      c.save();
      c.translate(x, y);
      c.rotate(a);
      smEll(c, 0, 0, 3, 2, beanCol, false);
      c.fillStyle = 'rgba(0,0,0,.35)';
      c.fillRect(-2, -0.3, 4, 0.6);
      c.restore();
    }
  }
  for (let i = 0; i < 6; i++) {
    const a = t * 2.2 + (i * Math.PI) / 3;
    smLine(
      c,
      [
        [cx + Math.cos(a) * 10, cy + 8 + Math.sin(a) * 10],
        [cx + Math.cos(a) * 40, cy + 8 + Math.sin(a) * 20],
      ],
      '#5a5a66',
      1.2
    );
  }
  smPoly(
    c,
    [
      [cx - 16, 8],
      [cx + 16, 8],
      [cx + 6, 30],
      [cx - 6, 30],
    ],
    '#8a8a96'
  );
  smRR(c, cx + 40, 4, 10, 28, 2, '#5a5a66');
  if (flame > 0.5)
    for (let k = 0; k < 3; k++) {
      const u = (t * 0.5 + k / 3) % 1;
      smEll(
        c,
        cx + 45 + u * 6,
        2 - u * 10,
        3 + u * 3,
        2 + u * 2,
        `rgba(200,190,180,${(0.5 * (1 - u)).toFixed(2)})`,
        false
      );
    }
  if (dump > 0) {
    smEll(c, cx + 64, 100, 24, 7, '#5a5a66');
    for (let i = 0; i < 40 * dump; i++)
      smEll(c, cx + 48 + ((i * 7) % 34), 99 - (i % 3), 1.8, 1.1, beanCol || '#7a4a24', false);
  }
}
function roStart() {
  const R = roastery();
  askChoice('What roast are you aiming for?', [
    'Light: bright and fruity',
    'Medium: sweet and balanced',
    'Dark: bold and smoky',
    'Not now',
  ]).then(k => {
    if (k == null || k > 2) return;
    const goal = 'lmd'[k],
      n = Math.min(greenHave(), ROAST_BATCH);
    prRun({
      title: 'Roasting',
      steps: ['charge', 'roast', 'cool'],
      defs: RO_STEPS,
      bg: roBg,
      goal,
      finish(q, G) {
        const sr = G.lastLv;
        const lv = sr === 'x' || !sr ? 'm' : sr;
        const got = greenTake(n),
          k = ROAST_LV[lv].k,
          out = Math.max(1, Math.round(got * 0.84 * (sr === 'x' || !sr ? 0.6 : 0.9 + 0.2 * q)));
        farm().crates[k] = (farm().crates[k] || 0) + out;
        const first = !R.learned;
        R.learned = true;
        R.runs++;
        saveGame();
        return {
          head: first ? 'Your first roast!' : 'Roast done',
          lines: [
            [`${got} lbs of green coffee became`, '#f4ecd8'],
            [`${out} lbs of ${ROAST_LV[lv].n} Roast`, '#e8c890'],
            ['about a sixth of the weight steams away', '#c8b898'],
          ],
          btn: 'Bag it up',
          note: first
            ? 'From now on you can roast a batch from the menu, or hire a roaster. Roasted coffee goes to the crates; the diners’ runners take it from there, and the diners can put coffee on the menu.'
            : 'Hand-roasted coffee comes out a little better.',
          art: c => {
            for (let i = 0; i < 3; i++) {
              smRR(c, 100 + i * 20, 94, 14, 18, 2, '#a8885a');
              smRR(c, 103 + i * 20, 100, 8, 6, 1, ROAST_LV[lv].col, false);
            }
          },
        };
      },
    });
    PRG.goal = goal;
  });
}
// #endregion
// #region keep what the roast step decided, for the cooling step and the result
/* keep what the roast step decided, for the cooling step and the result */
hook(
  'prNext',
  'v3.236: keep what the roast step decided, for the…',
  nx =>
    function () {
      const G = PRG;
      if (G && G.s && G.steps[G.i] === 'roast') {
        G.lastLv = G.s.lv;
        G.lastCol = roBeanCol(G.s.T);
      }
      return nx.apply(this, arguments);
    }
);
// #endregion
