/* ================= v3.234: sugarcane and the sugar mill — cane grows on the farm and regrows from its stubble; the mill crushes it, clarifies
   the juice, boils it down through a train of copper kettles, tests for the strike, spins out the molasses and (with the char filter) refines
   white sugar. The first batch is made by hand; after that the mill runs itself. Molasses becomes rum in the brewery. ================= */
Object.assign(CROPS, {
  sugarcane: {
    n: 'Sugarcane',
    s: 'Summer',
    days: 12,
    seed: 150,
    sell: 45,
    c: '#c8d870',
    c2: '#8aa83a',
    regrow: 8,
    setts: true,
  },
});
Object.assign(GOODS, {
  rawsugar: { n: 'Raw Cane Sugar', sell: 110 },
  canesugar: { n: 'White Cane Sugar', sell: 170 },
  molasses: { n: 'Molasses', sell: 70 },
  rum: { n: 'Rum', sell: 300 },
});
Object.assign(XCAT, { sugarcane: 'veg', rawsugar: 'sweet', canesugar: 'sweet', molasses: 'sweet', rum: 'drink' });
Object.assign(BUILD, {
  sugarmill: {
    n: 'Sugar Mill',
    cost: 10000,
    d: 'A roller mill, a clarifier and a train of copper kettles. Turns sugarcane into raw sugar and molasses.',
  },
  sugarref: {
    n: 'Char Filter',
    cost: 6000,
    need: 'sugarmill',
    d: 'A charcoal filter column and a second pan in the Sugar Mill. Refines raw sugar into white sugar.',
  },
});
BREWS.rum = { at: 'brewery', n: 'Rum', ing: [['molasses', 3]], days: 6, out: 2 };
Object.assign(RECIPES, {
  rumtot: { n: 'Tot of Homestead Rum', ing: [['rum', 1]], price: 130, tags: ['hearty'], learn: 0, star: 1 },
});
const MILL_BATCH = 12,
  MILL_WAGE = 150;
function mill() {
  const F = farm();
  return F.mill || (F.mill = { learned: false, batch: null, hand: false, runs: 0, best: 0 });
}
const caneFresh = () => {
  const F = farm();
  return F.caneCut != null && (S.flags.day || 1) - F.caneCut <= 1;
};
// #region cane regrows from the stubble (a "ratoon"); after three cuttings the stool…
/* cane regrows from the stubble (a "ratoon"); after three cuttings the stool is worn out and the plot is cleared for replanting */
hook(
  'harvestAt',
  'v3.234: cane regrows from the stubble (a "ratoon")…',
  ha =>
    function (k) {
      const F = farm(),
        p = F.plots[k];
      if (!p || p.c !== 'sugarcane') return ha(k);
      const C = CROPS.sugarcane,
        n = 3 + (Math.random() < 0.35 ? 1 : 0),
        r = (p.ratoon || 0) + 1;
      F.crates.sugarcane = (F.crates.sugarcane || 0) + n;
      F.harv = F.harv || {};
      F.harv.sugarcane = (F.harv.sugarcane || 0) + n;
      F.caneCut = S.flags.day || 1;
      F.plots[k] =
        r < 4 ? { st: 'planted', c: 'sugarcane', g: C.days - C.regrow, ratoon: r, wet: false } : { st: 'tilled' };
      return n;
    }
);
// #endregion
// #region a batch: fresh cane (cut today or yesterday) gives all its juice; older cane…
/* a batch: fresh cane (cut today or yesterday) gives all its juice; older cane has lost some of its sugar */
function millYield(cane, fresh, q) {
  const R = refined(),
    e = (fresh ? 1 : 0.6) * (0.85 + 0.3 * (q || 0.5));
  const sug = Math.max(1, Math.round(cane * 0.5 * e)),
    mol = Math.max(1, Math.round(cane * 0.25 * (fresh ? 1 : 0.8)));
  return R
    ? { canesugar: Math.max(1, Math.round(sug * 0.85)), rawsugar: 0, molasses: mol }
    : { rawsugar: sug, canesugar: 0, molasses: mol };
}
const refined = () => !!(S.flags.farm && farm().built.sugarref);
function millStart(n, q) {
  const F = farm(),
    M = mill(),
    d = S.flags.day || 1,
    have = F.crates.sugarcane || 0;
  n = Math.min(n, have);
  if (n < 1) return null;
  const fresh = caneFresh();
  F.crates.sugarcane = have - n;
  M.batch = { done: d + 1, cane: n, fresh, q: q || 0.5, out: millYield(n, fresh, q) };
  M.runs++;
  saveGame();
  return M.batch;
}
const millOutTxt = o =>
  [
    o.canesugar && `${o.canesugar} White Cane Sugar`,
    o.rawsugar && `${o.rawsugar} Raw Cane Sugar`,
    o.molasses && `${o.molasses} Molasses`,
  ]
    .filter(Boolean)
    .join(', ');
// #endregion
// #region the morning: a finished batch goes to the crates; the mill hand is paid and…
/* the morning: a finished batch goes to the crates; the mill hand is paid and starts the next */
hook(
  'farmDay',
  'v3.234: the morning: a finished batch goes to the…',
  fd =>
    function (d, last) {
      const r = fd(d, last);
      try {
        const F = farm();
        if (!F.built.sugarmill || !F.mill) return r;
        const M = F.mill,
          C = F.crates,
          news = [];
        if (M.batch && M.batch.done <= d) {
          for (const [k, v] of Object.entries(M.batch.out)) if (v) C[k] = (C[k] || 0) + v;
          news.push(`The sugar mill finished a batch: ${millOutTxt(M.batch.out)}.`);
          M.batch = null;
        }
        /* the mill hand is only paid on days there's a batch to run */
        if (M.hand && !M.batch && (C.sugarcane || 0) >= 3) {
          if (S.gil >= MILL_WAGE) {
            S.gil -= MILL_WAGE;
            M.paid = (M.paid || 0) + MILL_WAGE;
            const b = millStart(MILL_BATCH, 0.55);
            if (b)
              news.push(
                `Your mill hand fed ${b.cane} cane through the rollers${b.fresh ? '' : ' (a bit old, so less juice)'}.`
              );
          } else news.push('The mill hand couldn’t be paid this morning, so the sugar mill sat idle.');
        }
        if (last && news.length) F.news = (F.news || []).concat(news).slice(-8);
      } catch (e) {
        errNote(e, 'sugar:day');
      }
      return r;
    }
);

// #endregion
// #region on the farm: the mill building, east of the winery
/* ---------- on the farm: the mill building, east of the winery ---------- */
{
  const M = MAPS.farm,
    fb = M.build;
  M.build = function () {
    const g = fb.call(this);
    const B = S.flags && S.flags.farm ? farm().built : {};
    if (B.sugarmill) {
      this.buildings.push({ x: 33, y: 20, w: 5, h: 3, door: 35, farmb: 'sugar' });
      for (let y = 20; y < 23; y++) for (let x = 33; x < 38; x++) g[y][x] = 'H';
      g[22][35] = 'd';
    }
    return g;
  };
  M.doors['35,22'] = { farmsugar: true };
}
hook(
  'drawFarmBuilding',
  'v3.234: on the farm: the mill building, east of the…',
  dfb =>
    function (c, b) {
      if (b.farmb !== 'sugar') return dfb(c, b);
      const X = b.x * CT,
        Y = b.y * CT,
        w = b.w * CT,
        h = b.h * CT,
        f = (col, x, y, ww = 1, hh = 1) => {
          c.fillStyle = col;
          c.fillRect(X + x, Y + y, ww, hh);
        },
        dx = (b.door - b.x) * CT,
        ry = 17;
      f('#48a838', 0, 0, w, h);
      /* a corrugated tin roof, rusted at the seams */ for (let y = 0; y <= ry; y++) {
        const ins = Math.round((ry - y) * 1.2) + 2;
        f(y % 3 === 2 ? '#7a8088' : '#9aa0a8', ins, y + 2, w - 2 * ins, 1);
      }
      for (let x = 8; x < w - 8; x += 5) f('#6a7078', x, 4, 1, ry - 2);
      f('#a85a2a', 14, 6, 3, 1);
      f('#a85a2a', 40, 10, 4, 1);
      /* the tall brick chimney over the kettle furnace */ f('#7a3a2a', w - 16, -14, 8, ry + 2);
      for (let y = -14; y < ry; y += 3) f('#5a2a1e', w - 16, y, 8, 1);
      f('#9a4a32', w - 16, -14, 2, ry + 2);
      f('#3a2418', w - 17, -15, 10, 2);
      /* stone footing, plank walls, a wide wagon door */ f('#3a2418', 1, ry + 1, w - 2, h - ry - 1);
      f('#c8a878', 2, ry + 2, w - 4, h - ry - 3);
      for (let x = 2; x < w - 2; x += 5) f('#a8885a', x, ry + 2, 1, h - ry - 3);
      for (let y = h - 7; y < h - 1; y += 3)
        for (let x = 2; x < w - 2; x += 6) f('#8a8a9a', x + (((y / 3) | 0) % 2) * 3, y, 5, 2);
      f('#3a2418', dx - 1, ry + 5, 18, h - ry - 5);
      f('#7a4a24', dx, ry + 6, 16, h - ry - 6);
      f('#5a3418', dx + 7, ry + 6, 2, h - ry - 6);
      f('#5a3418', dx, ry + 11, 16, 1);
      f('#ffd34a', dx + 11, ry + 15, 1, 2);
      /* the sign: a sugar loaf */ f('#5a3418', dx + 1, ry - 1, 14, 6);
      f('#e8dcc0', dx + 2, ry, 12, 4);
      f('#f4f0e6', dx + 6, ry, 4, 3);
      f('#3a5a9a', dx + 5, ry + 3, 6, 1);
      /* a cart of cut cane by the wall */ f('#5a3418', 2, h - 12, 13, 5);
      f('#8a5a2a', 3, h - 11, 11, 3);
      for (let i = 0; i < 5; i++) f(i % 2 ? '#b8c860' : '#98a848', 2 + i * 2, h - 17, 2, 6);
      f('#3a2418', 4, h - 7, 3, 3);
      f('#3a2418', 10, h - 7, 3, 3);
      for (const wx of [w - 22]) {
        f('#3a2418', wx, ry + 5, 9, 8);
        f('#f0c870', wx + 1, ry + 6, 7, 6);
        f('#3a2418', wx + 4, ry + 6, 1, 6);
      }
    }
);
// #endregion
// #region smoke from the chimney while a batch is boiling
/* smoke from the chimney while a batch is boiling */
layer('castleRender', 'sugarmill-smoke', function (next) {
  const r = next();
  try {
    if (!IM || IM.id !== 'farm' || !S.camOff || !S.flags.farm) return r;
    const F = farm();
    if (!F.built.sugarmill || !(F.mill && F.mill.batch)) return r;
    const c = ctx,
      t = S.t,
      x = 33 * CT + 68 - S.camOff.x,
      y = 20 * CT - 14 - S.camOff.y;
    for (let k = 0; k < 6; k++) {
      const u = (t * 0.3 + k / 6) % 1;
      c.fillStyle = `rgba(210,210,215,${(0.5 * (1 - u)).toFixed(2)})`;
      c.beginPath();
      c.ellipse(x + Math.sin(u * 5 + k) * 3 + u * 8, y - u * 26, 1.5 + u * 4, 1.2 + u * 3, 0, 0, 7);
      c.fill();
    }
  } catch (e) {
    errNote(e, 'sugar:smoke');
  }
  return r;
});

// #endregion
// #region cane in the field: tall jointed stalks with long leaves
/* ---------- cane in the field: tall jointed stalks with long leaves ---------- */
hook(
  'drawExtraTile',
  'v3.234: cane in the field: tall jointed stalks with…',
  de =>
    function (t, tx, ty, f, ch) {
      if (t !== '1' || !IM || IM.id !== 'farm' || !S.flags.farm) return de.apply(this, arguments);
      const p = farm().plots[plotKey(tx, ty)];
      if (!p || p.c !== 'sugarcane' || (p.st !== 'planted' && p.st !== 'ready')) return de.apply(this, arguments);
      f(p.wet ? '#4a3018' : '#6a4a2a', 0, 0, 16, 16);
      for (let y = 2; y < 16; y += 4) f(p.wet ? '#3a2410' : '#5a3a1e', 1, y, 14, 1);
      const pr = p.st === 'ready' ? 1 : Math.min(0.95, (p.g || 0) / CROPS.sugarcane.days),
        hgt = Math.round(3 + pr * 12);
      for (const [x, sh] of [
        [3, 0],
        [7, 1],
        [11, 0],
      ]) {
        const top = 15 - hgt - sh;
        f('#7a8a3a', x, top, 2, 15 - top);
        f(pr > 0.6 ? '#b8c058' : '#8ab048', x, top, 1, 15 - top);
        for (let y = 13; y > top; y -= 3) f('#5a6a2a', x, y, 2, 1);
        if (pr > 0.3) {
          f('#5aa040', x - 2, top + 1, 2, 1);
          f('#5aa040', x + 2, top + 2, 2, 1);
          f('#6ab84a', x - 3, top + 2, 1, 1);
          f('#6ab84a', x + 4, top + 3, 1, 1);
        }
        if (pr >= 0.99) {
          f('#c8a8d8', x, top - 2, 1, 2);
          f('#e8d8f0', x + 1, top - 3, 1, 2);
        }
      }
    }
);
// #endregion
// #region and in the greenhouse beds
/* and in the greenhouse beds */
hook(
  'bigPlots',
  'v3.234: and in the greenhouse beds',
  bp =>
    function (c, V, items) {
      if (IM.id !== 'greenhouse') return bp(c, V, items);
      const F = S.flags.farm,
        R = IM.isoRooms[0],
        t = S.t,
        hid = [];
      /* the cane beds are drawn here, so the ordinary crop drawing sees them as bare soil */
      if (F)
        for (const k in F.plots) {
          const p = F.plots[k];
          if (k.startsWith('g:') && p && p.c === 'sugarcane' && (p.st === 'planted' || p.st === 'ready')) {
            hid.push([p, p.st, k]);
            p.st = 'tilled';
          }
        }
      try {
        bp(c, V, items);
      } finally {
        for (const [p, st] of hid) p.st = st;
      }
      for (const [p, , key] of hid) {
        const [x, y] = key.slice(2).split(',').map(Number),
          X = x - R.x,
          Z = y - R.z,
          z = X + Z + 1;
        const pr = p.st === 'ready' ? 1 : Math.min(0.95, (p.g || 0) / CROPS.sugarcane.days);
        items.push({
          z,
          f: () => {
            const s = V.s;
            for (const [dx, dz] of [
              [0.3, 0.4],
              [0.55, 0.6],
              [0.75, 0.35],
            ]) {
              const [px, py] = isoP(V, X + dx, 0, Z + dz),
                h = (4 + pr * 14) * s,
                sw = Math.sin(t * 1.3 + x + dx * 5) * 0.6 * pr;
              c.strokeStyle = '#7a8a3a';
              c.lineWidth = 1.3 * s;
              c.beginPath();
              c.moveTo(px, py);
              c.lineTo(px + sw, py - h);
              c.stroke();
              c.strokeStyle = pr > 0.6 ? '#c8c868' : '#9ac058';
              c.lineWidth = 0.5 * s;
              c.beginPath();
              c.moveTo(px - 0.4 * s, py);
              c.lineTo(px - 0.4 * s + sw, py - h);
              c.stroke();
              c.fillStyle = '#4a5a22';
              for (let k = 1; k < 5; k++) c.fillRect(px - 0.7 * s + (sw * k) / 5, py - (h * k) / 5, 1.4 * s, 0.4 * s);
              if (pr > 0.3) {
                c.strokeStyle = '#5aa040';
                c.lineWidth = 0.6 * s;
                for (const d of [-1, 1]) {
                  c.beginPath();
                  c.moveTo(px + sw, py - h * 0.85);
                  c.quadraticCurveTo(px + d * 4 * s + sw, py - h * 0.95, px + d * 6 * s + sw, py - h * 0.7);
                  c.stroke();
                }
              }
              if (pr >= 0.99) {
                c.fillStyle = '#d8c0e8';
                c.beginPath();
                c.ellipse(px + sw, py - h - 1.5 * s, 0.8 * s, 2 * s, 0, 0, 7);
                c.fill();
              }
            }
          },
        });
      }
    }
);

// #endregion
// #region inside the mill
/* ---------- inside the mill ---------- */
const SM_ROOM = { x: 1, z: 1, W: 12, D: 8 };
function smBuild() {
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
  set(2, 1, 'Բ');
  set(3, 1, 'Щ');
  set(2, 2, 'Щ');
  set(3, 2, 'Щ');
  set(5, 1, 'Գ');
  set(6, 1, 'Դ');
  set(7, 1, 'Ե');
  for (const x of [8, 9, 10]) set(x, 1, 'Щ');
  set(11, 2, 'Զ');
  set(12, 1, 'Է');
  set(12, 2, 'Щ');
  set(12, 4, 'Ը');
  set(12, 6, refined() ? 'Թ' : 'Լ');
  set(11, 8, 'Ժ');
  set(12, 8, 'Ի');
  set(1, 6, 'Ա');
  set(1, 7, 'Щ');
  set(1, 3, 'Խ');
  set(6, 9, 'E');
  set(7, 9, 'E');
  return g;
}
for (const c of 'ԱԲԳԴԵԶԷԸԹԺԻԼԽ') C_BLOCK.add(c);
for (const c of 'ԱԲԳԴԵԶԷԸԹԺԻԼԽ') BUMP_EXTRA.add(c);
const SM_ST = {
  wall: '#8a7a68',
  wall2: '#8a7a68',
  trim: '#3a2a1c',
  floor: '#8c8070',
  rug: '#6a4a2a',
  rugB: '#c8a040',
  curt: '#5a3a1c',
};
function smPaint(a, K, v) {
  const { P, wz, wx } = K;
  /* the chalkboard: the boiling points the old sugar makers swore by */ wz(a, 3.9, 5.6, 1.0, 2.1, '#3a2418');
  wz(a, 4.0, 5.5, 1.1, 2.0, '#2a3a30');
  for (const [y, w] of [
    [1.3, 1.1],
    [1.5, 0.8],
    [1.7, 1.2],
    [1.88, 0.7],
  ])
    wz(a, 4.15, 4.15 + w, y, y + 0.05, '#e8e8dc');
  wz(a, 4.15, 4.35, 1.3, 1.35, '#f0d060');
  /* the copper gutter from the mill to the clarifier */ a.L([P(3.0, 0.9, 0.9), P(4.6, 0.75, 0.9)], 1.1, '#b8642a');
  a.L([P(3.0, 0.92, 0.9), P(4.6, 0.77, 0.9)], 0.3, '#e8a058');
  /* tools on the wall: a cane knife, a skimmer, a long ladle */ for (const [x, col] of [
    [7.2, '#c8c8d0'],
    [7.7, '#a8703a'],
    [8.2, '#b8642a'],
  ]) {
    a.L([P(x, 2.6, 0.02), P(x, 1.6, 0.02)], 0.5, '#5a3418');
    const [tx, ty] = P(x, 1.55, 0.02);
    a.E(tx, ty, 1.4, 1.1, col);
  }
  /* a sack of lime and a coal-black char bin by the right wall */ wx(a, 3.2, 5.0, 0.1, 1.3, '#4a3a2c');
  for (const x of [4, 9]) {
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
const smRim = (K, a, x, z, r, y, col, w = 0.5) => {
  const pts = [];
  for (let i = 0; i <= 20; i++) {
    const t = -0.3 + (i * (Math.PI + 0.6)) / 20;
    pts.push(K.P(x + Math.cos(t) * r, y, z + Math.sin(t) * r));
  }
  a.L(pts, w, col);
};
Object.assign(HOME_TILE, {
  'Բ': (a, K, X, Z) => {
    const B =
      K.box; /* the three-roller mill: an iron frame on a stone bed, three fluted rollers, a great spur gear and the flywheel */
    B(a, X + 0.1, X + 1.9, 0, 0.35, Z + 0.1, Z + 1.6, '#6a6a74', '#8a8a96');
    for (let k = 0; k < 4; k++)
      K.q(
        a,
        [
          [X + 0.1 + k * 0.45, 0.05, Z + 1.601],
          [X + 0.5 + k * 0.45, 0.05, Z + 1.601],
          [X + 0.5 + k * 0.45, 0.3, Z + 1.601],
          [X + 0.1 + k * 0.45, 0.3, Z + 1.601],
        ],
        k % 2 ? '#7a7a84' : '#5a5a64'
      );
    K.q(
      a,
      [
        [X + 0.3, 0.36, Z + 1.3],
        [X + 1.7, 0.36, Z + 1.3],
        [X + 1.6, 0.36, Z + 1.62],
        [X + 0.4, 0.36, Z + 1.62],
      ],
      '#b8642a'
    );
    K.q(
      a,
      [
        [X + 0.35, 0.37, Z + 1.35],
        [X + 1.65, 0.37, Z + 1.35],
        [X + 1.58, 0.37, Z + 1.58],
        [X + 0.42, 0.37, Z + 1.58],
      ],
      '#a8b85a'
    );
    for (const x of [0.25, 1.65]) B(a, X + x, X + x + 0.12, 0.35, 1.75, Z + 0.35, Z + 1.25, '#2a2a32', '#4a4a56');
    B(a, X + 0.25, X + 1.77, 1.65, 1.78, Z + 0.35, Z + 1.25, '#2a2a32', '#4a4a56');
    const roll = (y, z) => {
      const pts = [];
      for (let i = 0; i <= 12; i++) {
        const t = (i / 12) * Math.PI * 2;
        pts.push([y + Math.sin(t) * 0.22, z + Math.cos(t) * 0.22]);
      }
      for (let i = 0; i < 12; i++) {
        const [y0, z0] = pts[i],
          [y1, z1] = pts[i + 1];
        K.q(
          a,
          [
            [X + 0.37, y0, Z + z0],
            [X + 1.65, y0, Z + z0],
            [X + 1.65, y1, Z + z1],
            [X + 0.37, y1, Z + z1],
          ],
          i % 2 ? '#5a5a66' : '#7a7a88'
        );
      }
      const [ex, ey] = K.P(X + 1.65, y, Z + z);
      a.E(ex, ey, 2.4, 2.4, '#3a3a44');
      a.E(ex, ey, 1.2, 1.2, '#9a9aa8');
    };
    roll(1.3, 0.8);
    roll(0.82, 0.55);
    roll(0.82, 1.05);
    /* cane going in, crushed fiber (bagasse) coming out */ for (let k = 0; k < 4; k++)
      a.L(
        [K.P(X + 0.5 + k * 0.3, 0.95, Z + 0.05), K.P(X + 0.55 + k * 0.3, 0.9, Z + 0.6)],
        1.0,
        k % 2 ? '#a8b850' : '#c8d070'
      );
    for (let k = 0; k < 6; k++) {
      const [bx, by] = K.P(X + 0.5 + k * 0.22, 0.42, Z + 1.75);
      a.E(bx, by, 1.6, 0.7, k % 2 ? '#c8b878' : '#a89860');
    }
    /* the big gear and the flywheel with its crank */ const [gx, gy] = K.P(X + 1.85, 1.05, Z + 0.8);
    a.E(gx, gy, 7, 7, '#2a2a32');
    a.E(gx, gy, 6, 6, '#4a4a56');
    for (let i = 0; i < 16; i++) {
      const t = (i / 16) * Math.PI * 2;
      a.E(gx + Math.cos(t) * 6.6, gy + Math.sin(t) * 6.6, 0.8, 0.8, '#2a2a32');
    }
    for (let i = 0; i < 6; i++) {
      const t = (i / 6) * Math.PI * 2;
      a.L(
        [
          [gx, gy],
          [gx + Math.cos(t) * 5, gy + Math.sin(t) * 5],
        ],
        0.6,
        '#2a2a32'
      );
    }
    a.E(gx, gy, 1.4, 1.4, '#9a9aa8');
    const [fx, fy] = K.P(X + 1.95, 0.95, Z + 1.55);
    a.E(fx, fy, 5, 5, '#3a2418');
    a.E(fx, fy, 4, 4, '#6a4220');
    a.E(fx, fy, 3.2, 3.2, '#3a2418');
    for (let i = 0; i < 4; i++) {
      const t = (i * Math.PI) / 2 + 0.4;
      a.L(
        [
          [fx, fy],
          [fx + Math.cos(t) * 3.4, fy + Math.sin(t) * 3.4],
        ],
        0.6,
        '#6a4220'
      );
    }
    a.L(
      [
        [fx + 2.5, fy - 2.5],
        [fx + 4.5, fy - 5],
      ],
      0.8,
      '#3a2418'
    );
    a.E(fx + 4.6, fy - 5.1, 0.9, 0.9, '#a8703a');
    return X + Z + 2.6;
  },
  'Գ': (a, K, X, Z) => {
    /* the clarifier: a round copper-lined tank on a brick firebox, mud gathering in the bottom */
    K.box(a, X + 0.1, X + 0.9, 0, 0.45, Z + 0.1, Z + 0.9, '#7a3a2a', '#8a4a3a');
    for (let y = 0.12; y < 0.45; y += 0.12)
      K.q(
        a,
        [
          [X + 0.1, y, Z + 0.901],
          [X + 0.9, y, Z + 0.901],
          [X + 0.9, y + 0.02, Z + 0.901],
          [X + 0.1, y + 0.02, Z + 0.901],
        ],
        '#5a2a1e'
      );
    K.q(
      a,
      [
        [X + 0.35, 0.05, Z + 0.91],
        [X + 0.65, 0.05, Z + 0.91],
        [X + 0.65, 0.3, Z + 0.91],
        [X + 0.35, 0.3, Z + 0.91],
      ],
      '#1a0a06'
    );
    K.q(
      a,
      [
        [X + 0.42, 0.07, Z + 0.92],
        [X + 0.58, 0.07, Z + 0.92],
        [X + 0.5, 0.25, Z + 0.92],
      ],
      '#ff8a2a'
    );
    K.cyl(a, X + 0.5, Z + 0.5, 0.44, 0.45, 1.25, '#a8582a', '#d8843a');
    bwHoops(K, a, X + 0.5, Z + 0.5, 0.44, [0.6, 1.05]);
    K.disc(a, X + 0.5, 1.25, Z + 0.5, 0.4, '#9a9a5a');
    K.disc(a, X + 0.47, 1.252, Z + 0.48, 0.26, '#b8b86a');
    for (let k = 0; k < 5; k++) {
      const [sx, sy] = K.P(X + 0.3 + k * 0.1, 1.255, Z + 0.35 + (k % 2) * 0.25);
      a.E(sx, sy, 1.2, 0.6, '#d8d0a0');
    }
    smRim(K, a, X + 0.5, Z + 0.5, 0.44, 1.25, '#e8a058', 0.4);
    K.box(a, X + 0.85, X + 1.0, 0.55, 0.62, Z + 0.48, Z + 0.56, '#8a8a96', '#c8c8d8');
  },
  'Դ': (a, K, X, Z) => {
    /* a crock of slaked lime with a scoop, and the long skimming paddle */ K.cyl(
      a,
      X + 0.35,
      Z + 0.45,
      0.24,
      0,
      0.5,
      '#8a7a5a',
      '#a8987a'
    );
    K.disc(a, X + 0.35, 0.5, Z + 0.45, 0.2, '#f0f0e8');
    K.disc(a, X + 0.33, 0.505, Z + 0.42, 0.1, '#ffffff');
    a.L([K.P(X + 0.35, 0.52, Z + 0.45), K.P(X + 0.55, 0.75, Z + 0.3)], 0.5, '#a8703a');
    K.cyl(a, X + 0.72, Z + 0.65, 0.12, 0, 0.2, '#6a4220', '#8a5a2a');
    a.L([K.P(X + 0.85, 0, Z + 0.25), K.P(X + 0.9, 1.6, Z + 0.2)], 0.7, '#a8703a');
    const [sx, sy] = K.P(X + 0.9, 1.62, Z + 0.2);
    a.E(sx, sy, 2, 1.2, '#c8c8d0');
    for (let k = -1; k <= 1; k++) a.R(sx + k * 0.8 - 0.2, sy - 0.4, 0.4, 0.8, '#6a6a74');
  },
  'Ե': (a, K, X, Z) => {
    const B =
      K.box; /* the kettle train: a long brick furnace with four copper kettles, biggest to smallest, the fire under the last one and the chimney at the first */
    B(a, X + 0.05, X + 3.95, 0, 0.72, Z + 0.08, Z + 0.95, '#7a3a2a', '#8a4a3a');
    for (let y = 0.12; y < 0.72; y += 0.12)
      K.q(
        a,
        [
          [X + 0.05, y, Z + 0.951],
          [X + 3.95, y, Z + 0.951],
          [X + 3.95, y + 0.02, Z + 0.951],
          [X + 0.05, y + 0.02, Z + 0.951],
        ],
        '#5a2a1e'
      );
    for (let k = 0; k < 16; k++)
      K.q(
        a,
        [
          [X + 0.05 + k * 0.245, 0.02 + (k % 2) * 0.12, Z + 0.952],
          [X + 0.07 + k * 0.245, 0.02 + (k % 2) * 0.12, Z + 0.952],
          [X + 0.07 + k * 0.245, 0.12 + (k % 2) * 0.12, Z + 0.952],
          [X + 0.05 + k * 0.245, 0.12 + (k % 2) * 0.12, Z + 0.952],
        ],
        '#5a2a1e'
      );
    K.q(
      a,
      [
        [X + 3.35, 0.06, Z + 0.96],
        [X + 3.8, 0.06, Z + 0.96],
        [X + 3.8, 0.42, Z + 0.96],
        [X + 3.35, 0.42, Z + 0.96],
      ],
      '#1a0a06'
    );
    for (const [x0, h, c] of [
      [3.4, 0.26, '#ff6a1a'],
      [3.5, 0.33, '#ffb02a'],
      [3.62, 0.24, '#ff6a1a'],
      [3.55, 0.15, '#ffe48a'],
    ])
      K.q(
        a,
        [
          [X + x0, 0.08, Z + 0.97],
          [X + x0 + 0.12, 0.08, Z + 0.97],
          [X + x0 + 0.06, 0.08 + h, Z + 0.97],
        ],
        c
      );
    B(a, X + 3.3, X + 3.85, 0.42, 0.48, Z + 0.9, Z + 1.0, '#3a3a44', '#5a5a66');
    const kets = [
      [0.5, 0.42, '#a8c060', '#c8d878'],
      [1.45, 0.36, '#c8b048', '#e0c860'],
      [2.35, 0.31, '#c8902a', '#e0a83a'],
      [3.2, 0.26, '#9a5a1e', '#b8702a'],
    ];
    for (const [x, r, j1, j2] of kets) {
      K.cyl(a, X + x, Z + 0.5, r + 0.04, 0.72, 0.78, '#3a2418', '#5a3a24');
      K.cyl(a, X + x, Z + 0.5, r, 0.72, 0.98, '#a8582a', '#d8843a');
      K.disc(a, X + x, 0.98, Z + 0.5, r - 0.04, j1);
      K.disc(a, X + x - 0.03, 0.982, Z + 0.47, (r - 0.04) * 0.6, j2);
      smRim(K, a, X + x, Z + 0.5, r, 0.98, '#f0b070', 0.4);
    }
    K.cyl(a, X + 0.2, Z + 0.18, 0.14, 0.72, 3.6, '#7a3a2a', '#9a4a32');
    for (let y = 0.9; y < 3.5; y += 0.2) K.cyl(a, X + 0.2, Z + 0.18, 0.145, y, y + 0.02, '#5a2a1e');
    /* the long-handled ladle resting across the last two kettles */ a.L(
      [K.P(X + 2.0, 1.0, Z + 0.85), K.P(X + 3.4, 1.15, Z + 0.2)],
      0.6,
      '#a8703a'
    );
    const [lx, ly] = K.P(X + 3.42, 1.1, Z + 0.2);
    a.E(lx, ly, 1.6, 1, '#b8642a');
    return X + Z + 4.2;
  },
  'Զ': (a, K, X, Z) => {
    /* bagasse, the crushed cane fiber, heaped up to feed the fire */ for (let k = 0; k < 26; k++) {
      const x = 0.15 + ((k * 0.37) % 1) * 0.7,
        z = 0.15 + ((k * 0.61) % 1) * 0.7,
        y = 0.04 + (k % 5) * 0.08 * (1 - Math.abs(x - 0.5) - Math.abs(z - 0.5));
      const [bx, by] = K.P(X + x, y, Z + z);
      a.E(bx, by, 1.8, 0.8, ['#c8b878', '#a89860', '#d8c890'][k % 3]);
    }
    for (let k = 0; k < 5; k++)
      a.L([K.P(X + 0.2 + k * 0.14, 0.1, Z + 0.3), K.P(X + 0.3 + k * 0.14, 0.32, Z + 0.55)], 0.4, '#8a7a4a');
  },
  'Է': (a, K, X, Z) => {
    const B =
      K.box; /* the coolers: shallow wooden troughs where the struck syrup grains into sugar, and a cup of cold water for the strike test */
    for (const z of [0.1, 1.05]) {
      B(a, X + 0.08, X + 0.92, 0, 0.35, Z + z, Z + z + 0.8, '#5a3418', '#7a4a24');
      K.q(
        a,
        [
          [X + 0.14, 0.36, Z + z + 0.06],
          [X + 0.86, 0.36, Z + z + 0.06],
          [X + 0.86, 0.36, Z + z + 0.74],
          [X + 0.14, 0.36, Z + z + 0.74],
        ],
        z < 1 ? '#c89a5a' : '#8a5a24'
      );
      for (let k = 0; k < 9; k++) {
        const [gx, gy] = K.P(X + 0.2 + (k % 3) * 0.25, 0.37, Z + z + 0.15 + Math.floor(k / 3) * 0.22);
        a.E(gx, gy, 0.7, 0.4, z < 1 ? '#e8c890' : '#a8703a');
      }
    }
    K.cyl(a, X + 0.75, Z + 1.0, 0.08, 0.0, 0.25, '#c8d8e8', '#e8f4fc');
    K.disc(a, X + 0.75, 0.25, Z + 1.0, 0.06, '#a8c8e8');
  },
  'Ը': (a, K, X, Z) => {
    const B =
      K.box; /* the centrifugal: a perforated drum in a cast casing, a belt pulley and a hand crank; molasses drips from the spout */
    for (const [x, z] of [
      [0.15, 0.15],
      [0.75, 0.15],
      [0.15, 0.75],
      [0.75, 0.75],
    ])
      B(a, X + x, X + x + 0.1, 0, 0.4, Z + z, Z + z + 0.1, '#2a2a32', '#4a4a56');
    K.cyl(a, X + 0.5, Z + 0.5, 0.42, 0.4, 1.05, '#4a4a56', '#6a6a78');
    smRim(K, a, X + 0.5, Z + 0.5, 0.42, 1.05, '#8a8a96', 0.6);
    K.disc(a, X + 0.5, 1.05, Z + 0.5, 0.36, '#2a2a30');
    K.cyl(a, X + 0.5, Z + 0.5, 0.3, 0.7, 1.0, '#9a9aa8', '#c8c8d8');
    for (let k = 0; k < 7; k++)
      for (let r = 0; r < 2; r++) {
        const t = -0.2 + k * 0.28,
          [hx, hy] = K.P(X + 0.5 + Math.cos(t) * 0.3, 0.78 + r * 0.12, Z + 0.5 + Math.sin(t) * 0.3);
        a.R(hx, hy, 0.5, 0.5, '#2a2a30');
      }
    K.disc(a, X + 0.5, 1.0, Z + 0.5, 0.22, '#e8d8a8');
    K.cyl(a, X + 0.5, Z + 0.5, 0.04, 1.0, 1.6, '#5a5a66', '#9a9aa8');
    const [px, py] = K.P(X + 0.5, 1.62, Z + 0.5);
    a.E(px, py, 3, 1.6, '#3a2418');
    a.E(px, py, 2.2, 1.1, '#6a4220');
    a.L([K.P(X + 0.5, 1.62, Z + 0.5), K.P(X + 0.95, 1.3, Z + 0.95)], 0.4, '#2a1a10');
    B(a, X + 0.88, X + 0.98, 0.4, 1.35, Z + 0.88, Z + 0.98, '#2a2a32', '#4a4a56');
    a.L([K.P(X + 0.93, 1.0, Z + 0.95), K.P(X + 1.1, 0.85, Z + 0.95)], 0.6, '#2a2a32');
    B(a, X + 0.1, X + 0.22, 0.4, 0.55, Z + 0.85, Z + 1.05, '#4a4a56', '#6a6a78');
    K.cyl(a, X + 0.16, Z + 1.15, 0.1, 0, 0.18, '#3a2418', '#5a3418');
    K.disc(a, X + 0.16, 0.18, Z + 1.15, 0.08, '#2a1408');
  },
  'Թ': (a, K, X, Z) => {
    const B =
      K.box; /* the char filter: a tall wooden column in bands of charcoal and sand, dark syrup in at the top, clear syrup out at the bottom, and the second pan */
    K.cyl(a, X + 0.4, Z + 0.45, 0.3, 0, 2.1, '#6a4220', '#8a5a2a');
    for (const y of [0.3, 0.9, 1.5, 2.0]) K.cyl(a, X + 0.4, Z + 0.45, 0.31, y, y + 0.05, '#3a3a44');
    K.q(
      a,
      [
        [X + 0.25, 0.4, Z + 0.745],
        [X + 0.55, 0.4, Z + 0.745],
        [X + 0.55, 1.8, Z + 0.745],
        [X + 0.25, 1.8, Z + 0.745],
      ],
      '#2a2420'
    );
    for (let k = 0; k < 6; k++)
      K.q(
        a,
        [
          [X + 0.26, 0.45 + k * 0.22, Z + 0.75],
          [X + 0.54, 0.45 + k * 0.22, Z + 0.75],
          [X + 0.54, 0.55 + k * 0.22, Z + 0.75],
          [X + 0.26, 0.55 + k * 0.22, Z + 0.75],
        ],
        k % 2 ? '#1a1614' : '#d8c898'
      );
    K.disc(a, X + 0.4, 2.1, Z + 0.45, 0.26, '#6a3a14');
    B(a, X + 0.38, X + 0.44, 0.15, 0.3, Z + 0.72, Z + 0.85, '#8a8a96', '#c8c8d8');
    K.cyl(a, X + 0.6, Z + 1.0, 0.32, 0, 0.3, '#a8582a', '#d8843a');
    K.disc(a, X + 0.6, 0.3, Z + 1.0, 0.28, '#f0e8c8');
    K.disc(a, X + 0.57, 0.302, Z + 0.97, 0.15, '#ffffff');
  },
  'Լ': (a, K, X, Z) => {
    const B = K.box;
    /* empty crates where the char filter will go */ for (const y0 of [0, 0.42]) {
      B(a, X + 0.12, X + 0.88, y0, y0 + 0.38, Z + 0.15, Z + 0.85, '#8a5a2a', '#a8703a');
      K.q(
        a,
        [
          [X + 0.12, y0 + 0.18, Z + 0.851],
          [X + 0.88, y0 + 0.18, Z + 0.851],
          [X + 0.88, y0 + 0.22, Z + 0.851],
          [X + 0.12, y0 + 0.22, Z + 0.851],
        ],
        '#6a4220'
      );
    }
  },
  'Ժ': (a, K, X, Z) => {
    const F = S.flags.farm ? farm().crates : {},
      n = Math.min(
        4,
        Math.ceil(((F.rawsugar || 0) + (F.canesugar || 0)) / 6)
      ); /* sacks of sugar, more as the stock grows */
    for (let i = 0; i < Math.max(1, n); i++) {
      const x = 0.3 + (i % 2) * 0.42,
        z = 0.3 + Math.floor(i / 2) * 0.36,
        y = 0;
      K.cyl(a, X + x, Z + z, 0.2, y, y + 0.42, '#c8b890', '#e0d0a8');
      K.cyl(a, X + x, Z + z, 0.1, y + 0.42, y + 0.52, '#b8a880', '#d0c098');
      a.L([K.P(X + x - 0.1, y + 0.44, Z + z + 0.1), K.P(X + x + 0.1, y + 0.44, Z + z + 0.1)], 0.4, '#8a5a2a');
      const [lx, ly] = K.P(X + x, y + 0.22, Z + z + 0.2);
      a.R(lx - 1.2, ly - 0.8, 2.4, 1.6, (F.canesugar || 0) > (F.rawsugar || 0) ? '#f4f0e6' : '#c89a5a');
    }
  },
  'Ի': (a, K, X, Z) => {
    /* barrels of molasses, one tapped */ for (const [x, z] of [
      [0.3, 0.35],
      [0.7, 0.62],
    ]) {
      K.cyl(a, X + x, Z + z, 0.24, 0, 0.62, '#5a3418', '#7a4a24');
      bwHoops(K, a, X + x, Z + z, 0.24, [0.12, 0.5]);
      K.disc(a, X + x, 0.62, Z + z, 0.2, '#2a1408');
    }
    K.box(a, X + 0.66, X + 0.74, 0.15, 0.22, Z + 0.84, Z + 0.92, '#8a8a96', '#c8c8d8');
    const [dx, dy] = K.P(X + 0.7, 0.12, Z + 0.9);
    a.E(dx, dy, 0.6, 1, '#3a1a08');
  },
  'Ա': (a, K, X, Z) => {
    const F = S.flags.farm ? farm().crates : {},
      n = Math.min(
        10,
        Math.ceil((F.sugarcane || 0) / 2)
      ); /* the cane rack: cut stalks stacked crosswise, more as the harvest comes in */
    for (const z of [0.1, 1.85]) K.box(a, X + 0.1, X + 0.9, 0, 0.15, Z + z, Z + z + 0.1, '#5a3418', '#7a4a24');
    for (let i = 0; i < Math.max(1, n); i++) {
      const y = 0.16 + Math.floor(i / 4) * 0.11,
        x = 0.18 + (i % 4) * 0.18;
      a.L([K.P(X + x, y, Z + 0.08), K.P(X + x + 0.04, y, Z + 1.95)], 1.2, i % 2 ? '#a8b850' : '#c8c868');
      for (let k = 1; k < 6; k++) {
        const [jx, jy] = K.P(X + x + 0.01, y, Z + k * 0.33);
        a.R(jx - 0.6, jy - 0.2, 1.2, 0.4, '#6a7a2a');
      }
    }
    return X + Z + 2;
  },
  'Խ': (a, K, X, Z) => {
    const B =
      K.box; /* the sugar maker's bench: a hydrometer in a jar of juice, the mill ledger, a sugar loaf in blue paper */
    for (const x of [0.1, 0.82])
      for (const z of [0.15, 0.75]) B(a, X + x, X + x + 0.08, 0, 0.82, Z + z, Z + z + 0.08, '#3a2418', '#5a3418');
    B(a, X + 0.05, X + 0.95, 0.82, 0.9, Z + 0.1, Z + 0.9, '#6a4220', '#a8703a');
    K.cyl(a, X + 0.3, Z + 0.35, 0.1, 0.9, 1.3, '#b8d8a8', '#e0f0d8');
    K.cyl(a, X + 0.3, Z + 0.35, 0.025, 1.1, 1.42, '#f4f0e6', '#ffffff');
    B(a, X + 0.5, X + 0.85, 0.9, 0.94, Z + 0.25, Z + 0.6, '#e8dcc0', '#f4f0e6');
    a.L([K.P(X + 0.55, 0.945, Z + 0.35), K.P(X + 0.8, 0.945, Z + 0.35)], 0.3, '#5a3418');
    const [sx, sy] = K.P(X + 0.4, 0.9, Z + 0.72);
    a.P(
      [
        [sx - 2.4, sy],
        [sx + 2.4, sy],
        [sx, sy - 6],
      ],
      '#3a5a9a'
    );
    a.P(
      [
        [sx - 1, sy - 3.6],
        [sx + 1, sy - 3.6],
        [sx, sy - 6],
      ],
      '#f4f0e6'
    );
  },
});
MAPS.sugarmill = {
  id: 'sugarmill',
  name: 'Sugar Mill',
  dynamic: true,
  w: 14,
  h: 10,
  parent: 'farm',
  parentPos: { x: 35 * CT + 8, y: 23 * CT + 8 },
  entry: { x: 6 * CT + 8, y: 8 * CT + 8 },
  leave: 'Back outside',
  get hello() {
    const M = S.flags.farm ? mill() : {};
    return M.batch
      ? 'Woodsmoke and hot sugar. The kettles are rolling.'
      : M.learned
        ? 'The rollers are still. Cane on the rack, kettles scrubbed and waiting.'
        : 'A roller mill, a clarifier and four copper kettles. Nobody has boiled sugar here yet.';
  },
  rooms: [{ n: 'Sugar Mill', x0: 1, y0: 1, x1: 12, y1: 8 }],
  npcs: [],
  build: smBuild,
  onEnter() {
    farmTick();
  },
  isoHome: true,
  isoRooms: [
    Object.assign(
      {
        n: 'Sugar Mill room',
        auto: true,
        stone: true,
        st: SM_ST,
        checker: ['#8c8070', '#80746a'],
        doors: { front: [[5, 7]] },
        win: { left: [[2.2, 3.6]] },
        paint: smPaint,
        lights: [
          [3, 2.8, 0],
          [9, 2.8, 0],
        ],
      },
      SM_ROOM
    ),
  ],
};
if (OUTDOOR.delete) OUTDOOR.delete('sugarmill');
// #endregion
// #region what each piece is, in a sentence or two
/* what each piece is, in a sentence or two */
const SM_LINES = {
  Բ: 'The three-roller mill. Cane is fed between the iron rollers twice; the juice runs down the gutter and the crushed fiber, bagasse, drops out the far side.',
  Գ: 'The clarifier. The juice is heated with a little lime: the muddy bits clump, the scum rises to be skimmed off and the rest sinks as mud.',
  Դ: 'A crock of slaked lime and the skimming paddle. Just a pinch of lime per kettle, or the sugar turns bitter.',
  Զ: 'Bagasse, the crushed cane fiber. It dries fast and burns hot, so the mill fuels its own fire. Nothing goes to waste.',
  Է: 'The coolers. Struck syrup is poured in here and stirred while the sugar crystals grow. A cup of cold water sits ready for the strike test.',
  Ը: 'The centrifugal. Spinning the drum flings the dark molasses out through the holes; the sugar crystals stay behind.',
  Թ: 'The char filter. Raw sugar is dissolved and run through charcoal, which holds on to the brown color. Clear syrup comes out and crystallizes white.',
  Լ: 'Empty crates. A charcoal filter column could stand here, for refining white sugar.',
  Ժ: 'Sacks of sugar, ready for the shipping bin or the diners.',
  Ի: 'Barrels of molasses. Thick, dark and very sweet. The brewery can turn it into rum.',
  Ա: 'The cane rack. Cut cane starts losing its sugar within a day, so it should go through the rollers quickly.',
  Խ: 'The sugar maker’s bench: a hydrometer floating in a jar of juice to measure how sweet it is, the mill ledger, and a sugar loaf in blue paper.',
};
function millMenu() {
  const F = farm(),
    M = mill(),
    d = S.flags.day || 1,
    have = F.crates.sugarcane || 0,
    fresh = caneFresh();
  const st = M.batch
    ? `A batch of ${M.batch.cane} cane is boiling; it’s done ${M.batch.done <= d ? 'by morning' : 'tomorrow morning'}.`
    : 'The kettles are cold.';
  const cane = `Cane on hand: ${have}${have ? ` (${fresh ? 'fresh' : 'cut a while ago, it has lost some sugar'})` : ''}.`;
  if (!M.learned) {
    return askChoice(
      `Sugar Mill · ${cane} Nobody has boiled sugar here yet. The first batch has to be made by hand, start to finish.`,
      [`Make the first batch by hand (needs 6 cane)`, 'How does it work?', 'Not now']
    ).then(c => {
      if (c === 0) {
        if (have < 6)
          return showDialog([
            'You need at least 6 stalks of cut cane. Sugarcane grows in summer, or in the greenhouse any time, and regrows after it’s cut.',
          ]);
        return smStart();
      }
      if (c === 1) return showDialog(smHowLines());
    });
  }
  const opts = [
    M.batch ? '(busy) Start a batch' : `Start a batch (up to ${MILL_BATCH} cane)`,
    'Walk through the process by hand',
    M.hand
      ? `Let the mill hand go (paid ${MILL_WAGE} G a working day)`
      : `Hire a mill hand (${MILL_WAGE} G a working day)`,
    'How does it work?',
    'Done',
  ];
  askChoice(
    `Sugar Mill · ${st} ${cane} ${refined() ? 'The char filter turns every batch into white sugar.' : 'Batches make raw (brown) sugar and molasses.'}`,
    opts
  ).then(c => {
    if (c === 0) {
      if (M.batch) return showDialog(['The kettles are already full. The batch finishes in the morning.']);
      if (have < 1) return showDialog(['There’s no cut cane on hand.']);
      const b = millStart(MILL_BATCH, 0.5);
      return showDialog([
        `${b.cane} cane go through the rollers and into the kettles${b.fresh ? '' : '. It was cut a while ago, so there’s less juice'}. By morning: ${millOutTxt(b.out)}.`,
      ]);
    }
    if (c === 1) {
      if (M.batch) return showDialog(['The kettles are busy until morning. Come back then.']);
      if (have < 6) return showDialog(['You need at least 6 stalks of cut cane.']);
      return smStart();
    }
    if (c === 2) {
      M.hand = !M.hand;
      saveGame();
      return showDialog([
        M.hand
          ? `You hire a mill hand at ${MILL_WAGE} G a working day. Each morning there’s cane on the rack, they feed it through the rollers.`
          : 'You pay the mill hand off. The mill runs only when you start it.',
      ]);
    }
    if (c === 3) return showDialog(smHowLines());
  });
}
const smHowLines = () => [
  '1. Cut and haul. Cane starts losing its sugar within a day of cutting, so it goes to the mill fast.',
  '2. Crush. Three iron rollers squeeze out a green juice. The crushed fiber, bagasse, becomes fuel.',
  '3. Clarify. Heat the juice with a pinch of lime and skim the scum. The dirt sinks as mud.',
  '4. Boil down. The juice is ladled from the biggest kettle to the smallest, thickening from green to gold to amber as the water boils away.',
  '5. Strike. A drop of syrup in cold water tells you when: a thread is too soon, a soft ball is just right, a hard crack has gone too far. Then it’s poured off to cool and grain into crystals.',
  '6. Spin. The centrifugal flings the molasses out, leaving raw sugar.',
  '7. Refine (with the char filter). Dissolve, filter through charcoal, crystallize again: white sugar.',
];
layer('interact', 'sugarmill', function (next, tx, ty) {
  if (IM && IM.id === 'farm' && !npcAt(tx, ty) && CASTLE[ty] && CASTLE[ty][tx] === 'd') {
    const D = (IM.doors || {})[tx + ',' + ty];
    if (D && D.farmsugar) {
      SND.fx('door');
      return enterInterior('sugarmill');
    }
  }
  if (IM && IM.id === 'sugarmill' && !npcAt(tx, ty)) {
    let t = CASTLE[ty] && CASTLE[ty][tx];
    if (t === 'Щ') {
      t = tx <= 3 && ty <= 2 ? 'Բ' : ty === 1 ? 'Ե' : tx === 12 ? 'Է' : tx === 1 ? 'Ա' : t;
    }
    if (t === 'Ե' || t === 'Բ') return millMenu();
    if (SM_LINES[t]) return showDialog([SM_LINES[t]]);
  }
  if (IM && IM.id === 'brewery' && !npcAt(tx, ty) && CASTLE[ty] && CASTLE[ty][tx] === 'Ծ')
    return showDialog([
      'The pot still. Molasses and water ferment into a “wash”; in the still, the alcohol boils off before the water, rises up the copper neck and drips out the coil as rum. It rests in oak to mellow.',
    ]);
  return next(tx, ty);
});
// #endregion
// #region the brewery gets a copper pot still for rum
/* the brewery gets a copper pot still for rum */
{
  const M = MAPS.brewery,
    b0 = M.build;
  M.build = function () {
    const g = b0.call(this);
    if (g[4][11] === 'u') g[4][11] = 'Ծ';
    return g;
  };
  C_BLOCK.add('Ծ');
  BUMP_EXTRA.add('Ծ');
}
HOME_TILE['Ծ'] = (a, K, X, Z) => {
  /* the pot still: a round copper pot on bricks, a swan neck, and a coil in a barrel of cooling water */ K.box(
    a,
    X + 0.1,
    X + 0.7,
    0,
    0.3,
    Z + 0.15,
    Z + 0.75,
    '#7a3a2a',
    '#8a4a3a'
  );
  K.cyl(a, X + 0.4, Z + 0.45, 0.3, 0.3, 0.75, '#a8582a', '#d8843a');
  K.cyl(a, X + 0.4, Z + 0.45, 0.2, 0.75, 0.92, '#c8743a', '#e8a058');
  K.cyl(a, X + 0.4, Z + 0.45, 0.06, 0.92, 1.25, '#c8743a', '#f0b070');
  a.L([K.P(X + 0.4, 1.25, Z + 0.45), K.P(X + 0.6, 1.35, Z + 0.6), K.P(X + 0.78, 1.0, Z + 0.78)], 0.8, '#c8743a');
  K.cyl(a, X + 0.82, Z + 0.82, 0.15, 0, 0.95, '#5a3418', '#7a4a24');
  bwHoops(K, a, X + 0.82, Z + 0.82, 0.15, [0.2, 0.7]);
  K.disc(a, X + 0.82, 0.95, Z + 0.82, 0.12, '#5a8aa8');
  K.box(a, X + 0.9, X + 0.98, 0.1, 0.16, Z + 0.9, Z + 0.98, '#c8743a', '#e8a058');
  K.cyl(a, X + 1.0, Z + 1.0, 0.06, 0, 0.12, '#c8d8e8', '#e8f4fc');
};
// #endregion
// #region steam, fire glow and a shimmer over the kettles while a batch is on
/* steam, fire glow and a shimmer over the kettles while a batch is on */
{
  let sig = '';
  hook(
    'homeRender',
    'v3.234: steam, fire glow and a shimmer over the kettles',
    hr =>
      function () {
        if (IM && IM.id === 'sugarmill') {
          const F = S.flags.farm ? farm() : {},
            s2 = JSON.stringify([
              !!(F.mill && F.mill.batch),
              refined(),
              Math.ceil(((F.crates || {}).sugarcane || 0) / 2),
              Math.ceil((((F.crates || {}).rawsugar || 0) + ((F.crates || {}).canesugar || 0)) / 6),
            ]);
          if (s2 !== sig) {
            sig = s2;
            /* only the mill's own rooms need repainting; every other room's picture stays cached */
            for (const R of IM.isoRooms || HOME_ROOMS) delete HOMEART[R.n];
          }
        }
        const r = hr.apply(this, arguments);
        try {
          if (IM && IM.id === 'sugarmill' && HOME_CUR && S.flags.farm && mill().batch) {
            const A = HOMEART[HOME_CUR.n];
            if (A) {
              const v = A.v,
                t = S.t,
                c = ctx;
              [
                [0.5, 1.45],
                [1.45, 1.25],
                [2.35, 1.05],
                [3.2, 0.9],
              ].forEach(([x, am], i) => {
                for (let k = 0; k < 4; k++) {
                  const u = (t * 0.5 + k / 4 + i * 0.2) % 1,
                    [px, py] = isoP(v, 6 + x + Math.sin(u * 6 + k + i) * 0.12, 1.0 + u * 1.1, 0.5);
                  c.fillStyle = `rgba(240,240,245,${(0.7 * am * (1 - u)).toFixed(2)})`;
                  c.fillRect(Math.round(px), Math.round(py), 2, 1);
                }
              });
              const [fx, fy] = isoP(v, 9.55, 0.25, 0.97),
                fl = 0.6 + 0.4 * Math.sin(t * 11) * Math.sin(t * 7.3);
              c.save();
              c.globalCompositeOperation = 'lighter';
              const g = c.createRadialGradient(fx, fy, 1, fx, fy, 20);
              g.addColorStop(0, `rgba(255,140,40,${0.4 * fl})`);
              g.addColorStop(1, 'rgba(255,90,20,0)');
              c.fillStyle = g;
              c.fillRect(fx - 20, fy - 20, 40, 40);
              c.restore();
            }
          }
        } catch (e) {
          errNote(e, 'sugar:fx');
        }
        return r;
      }
  );
}
// #endregion
// #region Bobby has thoughts
/* Bobby has thoughts */
try {
  const T = Object.values(BOB_TOPICS).find(t => t.qs && t.qs.some(q => q[0] === 'What about brewing and wine?'));
  if (T)
    T.qs.push([
      'What about sugarcane?',
      () => [
        'Bobby: Cane? Grows like a weed in the summer heat, and it comes back from the stump after you cut it. Three cuttings, then you replant.',
        'Bobby: Cut it and get it to the mill the same day. Leave it lying in the sun and half the sweet goes out of it.',
        'Bobby: Molasses from the mill goes to the brewery. Ferment it, run it through the pot still, and you’ve got rum.',
      ],
    ]);
} catch (e) {
  errNote(e, 'sugar:bobby');
}
// #endregion
