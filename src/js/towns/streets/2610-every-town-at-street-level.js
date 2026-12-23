/* ================= v3.220: every town at street level — Valemont, Thornwick, Ironhold, Highmere, Stormhaven and Gloamhollow, each painted for its own land ================= */
// #region STOWNS: see ../../data/2600-stowns.js
/* STOWNS: see ../../data/2600-stowns.js */
// #endregion
// #region register every new scene alongside Coralhaven's
/* register every new scene alongside Coralhaven's */
for (const t in STOWNS) {
  const T = STOWNS[t];
  if (t === 'coralhaven') {
    for (const id of T.scenes) ST_SCENES[id].town = 'coralhaven';
    continue;
  }
  for (const id in T.scenes) {
    const sc = T.scenes[id];
    sc.town = t;
    ST_SCENES[id] = sc;
    /* the places people stop: before the doors, on a bench, a pair to chat, a sweep of the street */
    const sp = [];
    for (const d of sc.doors) sp.push({ x: d.x + (d.x < 128 ? 14 : -14), y: ST_FLOOR + 8, act: 'front' });
    sp.push(
      { x: 76, y: 110, act: 'sit', face: 1 },
      { x: 132, y: 122, act: 'chat', face: 1 },
      { x: 146, y: 122, act: 'chat', face: -1 },
      { x: 196, y: 128, act: 'sweep', face: -1 },
      { x: 30, y: 126, act: 'reach', face: 1 },
      { x: 220, y: 112, act: 'front' }
    );
    ST_SPOTS[id] = sp;
    const pool = T.folk,
      lines = T.lines;
    ST_AMBIENT[id] = [0, 1].map(i => [pool[(i + id.length) % pool.length], [lines[(i + id.length) % lines.length]]]);
  }
}
const stTown = () => (IM && STOWNS[IM.id] ? IM.id : null);
const stSceneOf = (t, n) => {
  if (t === 'coralhaven')
    return n._stS || (n._stS = n.y <= 8 ? 'north' : n.y >= 17 ? 'south' : n.x < 14 ? 'quay' : 'chapel');
  const T = STOWNS[t];
  for (const id in T.scenes) {
    const r = T.scenes[id].rect;
    if (n.x >= r[0] && n.x < r[2] && n.y >= r[1] && n.y < r[3]) return id;
  }
  return T.entry;
};
// #endregion
// #region painting a town scene
/* ---------- painting a town scene ---------- */
// #endregion
// #region STH: see ../../data/2590-sth.js
/* STH: see ../../data/2590-sth.js */
let stPaintT = function (id) {
  const { sc, t, T, cv, g, sh } = stPaintTSetup(id);
  const R = dbgRng('stT' + id),
    r = (a, b) => a + R() * (b - a),
    pk = a => a[Math.floor(R() * a.length)],
    lights = [],
    th = STOWNS[t].theme;
  const { rect, ell, poly, line, glowAt, wallTex } = stPaintTScenery(id, sc, T, g, sh, R, r, pk, lights, th);
  stPaintTRoof(sc, T, g, sh, r, pk, th, rect, ell, poly, line, glowAt, wallTex);
  return stPaintTGloamProps(t, cv, g, r, lights, th, ell, line, glowAt);
};
/* part of stPaintT */
function stPaintTScenery(id, sc, T, g, sh, R, r, pk, lights, th) {
  const { rect, ell, poly, line, glowAt } = stPaintTHelpers(T, g, lights);
  if (th === 'village' || th === 'farm') {
    stPaintTVillageFarm(id, g, r, pk, th, rect, ell, poly, line);
  } else if (th === 'dwarf') {
    /* the cavern vault: rock, stalactites, a far glow of forges, hanging chains */
    stPaintTDwarf(g, r, pk, ell, poly, line, glowAt);
  } else if (th === 'arcane') {
    stPaintTArcane(r, rect, ell, poly, glowAt);
  } else if (th === 'storm') {
    stPaintTStorm(sc, R, r, pk, rect, ell, line);
  } else if (th === 'gloam') {
    for (let i = 0; i < 140; i++) ell(r(0, W), r(0, ST_FLOOR), r(2, 9), r(1, 4), pk(['#120c1c', '#1a1228', '#0e0a16']));
    for (let i = 0; i < 18; i++) {
      const x = r(0, W),
        h = r(8, 26);
      poly(
        [
          [x - 3, 0],
          [x + 3, 0],
          [x, h],
        ],
        '#140e1e'
      );
    }
    for (let i = 0; i < 30; i++) {
      g.fillStyle = `rgba(190,150,255,${r(0.3, 0.9)})`;
      g.fillRect(r(0, W), r(0, 70), 0.7, 0.7);
    }
    if (sc.ship) {
      /* v3.226.4: the Aurora as she looks from her own deck — beige envelope, dark hull with brass portholes, gold rails, the iron cabin, a golden dragon at the bow, and her propellers */
      const { x, hy, h0, h1 } = stPaintTAurora(g, r, rect, ell, poly, line);
      const { fx, fy, nk } = stPaintTShipRail(g, rect, ell, line, glowAt, x, hy, h0, h1);
      const { hx, hy2 } = stPaintTShipRigging(ell, poly, line, fx, fy, nk);
      stPaintTShipLights(g, ell, glowAt, hy, h1, hx, hy2);
    }
  }
  /* ---- the ground ---- */
  const wallTex = stPaintTGround(sc, T, g, sh, r, pk, th, rect, ell, line, glowAt);
  return { rect, ell, poly, line, glowAt, wallTex };
}
/* part of stPaintT */
function stPaintTRoof(sc, T, g, sh, r, pk, th, rect, ell, poly, line, glowAt, wallTex) {
  const roof = (x0, x1, yb, h, c) => {
    const tp = T.roof;
    if (tp === 'slab') {
      rect(x0 - 3, yb - 5, x1 - x0 + 6, 5, c);
      for (let x = x0 - 3; x < x1 + 3; x += 6) rect(x, yb - 8, 4, 3, c);
      rect(x0 - 3, yb - 1, x1 - x0 + 6, 1, sh(c, -0.3));
    } else if (tp === 'spire') {
      stPaintTSpire(sh, ell, poly, line, x0, x1, yb, h, c);
    } else if (tp === 'gothic') {
      stPaintTGothic(poly, line, x0, x1, yb, h, c);
    } else {
      stPaintTOther(sh, r, th, ell, poly, line, x0, x1, yb, h, c, tp);
    }
  };
  const { win, door } = stPaintTWindows(T, sh, pk, th, rect, ell, line, glowAt);
  const ICON = stPaintTShopIcons(rect, ell, poly, line);
  const { sign, n, lotW } = stPaintTSigns(sc, th, rect, line, ICON);
  sc.doors.forEach((d, i) => {
    const big = d.big,
      w = big ? 150 : d.kind === 'barn' ? 70 : lotW - 4,
      x0 = d.x - w / 2,
      top = big ? 18 : d.kind === 'house' || d.kind === 'barn' ? 34 + ((d.v || 0) % 2) * 6 : 26,
      wall = T.walls[(i + (d.v || 0)) % T.walls.length],
      rc = T.roofs[(i * 2 + (d.v || 0)) % T.roofs.length];
    if (d.kind === 'barn') {
      rect(x0, top, w, ST_FLOOR - top, '#a83a2a');
      for (let x = x0 + 3; x < x0 + w; x += 5)
        line(
          [
            [x, top],
            [x, ST_FLOOR],
          ],
          0.4,
          '#7a2a1a'
        );
      poly(
        [
          [x0 - 4, top],
          [x0 + w + 4, top],
          [x0 + w / 2, top - 18],
        ],
        '#5a3a22'
      );
      rect(d.x - 12, ST_FLOOR - 26, 24, 26, '#7a2a1a');
      line(
        [
          [d.x - 12, ST_FLOOR - 26],
          [d.x + 12, ST_FLOOR],
        ],
        1,
        '#f4f0e6'
      );
      line(
        [
          [d.x + 12, ST_FLOOR - 26],
          [d.x - 12, ST_FLOOR],
        ],
        1,
        '#f4f0e6'
      );
      g.strokeStyle = '#f4f0e6';
      g.lineWidth = 1;
      g.strokeRect(d.x - 12, ST_FLOOR - 26, 24, 26);
      ell(d.x, top - 6, 4, 4, '#3a2a1a');
      return;
    }
    wallTex(x0, top, w, ST_FLOOR - top, wall);
    rect(x0, ST_FLOOR - 3, w, 3, sh(wall, -0.25));
    roof(x0, x0 + w, top, big ? 18 : 14, rc);
    if (T.roof === 'tile' || T.roof === 'thatch' || T.roof === 'slate') {
      rect(x0 + w - 12, top - 14, 5, 11, sh(wall, -0.3));
      rect(x0 + w - 12.6, top - 15, 6.2, 2, '#4a3a30');
    }
    if (big) {
      for (let k = 0; k < 4; k++) win(x0 + 12 + k * 34, top + 10, 10, 12);
      for (const k of [0, 3]) win(x0 + 12 + k * 34, ST_FLOOR - 26, 10, 14);
      if (th === 'dwarf') {
        for (const bx of [x0 + 30, x0 + w - 36]) {
          rect(bx, top + 6, 8, 34, '#a82a2a');
          poly(
            [
              [bx, top + 40],
              [bx + 8, top + 40],
              [bx + 4, top + 44],
            ],
            '#a82a2a'
          );
          ell(bx + 4, top + 20, 2.4, 2.4, '#ffd34a');
        }
      }
    } else {
      if (w > 50) {
        win(x0 + 8, top + 7, 9, 9);
        win(x0 + w - 17, top + 7, 9, 9);
      } else win(x0 + w / 2 - 4.5, top + 7, 9, 9);
      if (w > 40 && d.kind !== 'house') {
        win(x0 + 5, ST_FLOOR - 20, 6, 8);
        win(x0 + w - 11, ST_FLOOR - 20, 6, 8);
      }
    }
    if (th === 'dwarf' && !big) {
      ell(x0 + 6, top + 18, 3, 2, '#ff8a2a');
      glowAt(x0 + 6, top + 18, 16);
    }
    door(d.x, th === 'gloam' ? '#3a2a4a' : th === 'arcane' ? '#6a4ab0' : th === 'dwarf' ? '#5a4a3a' : '#7a4a24', big);
    sign(d.x + (big ? 24 : 16), top + (big ? 20 : 16), d.kind);
  });
  /* ---- fixtures ---- */
  const barrel = stPaintTFixtures(sc, g, r, pk, th, rect, ell, poly, line, glowAt, n);
  stPaintTVillageProps(g, r, pk, th, rect, ell, poly, line, glowAt, barrel);
}
/* part of stPaintT */
function stPaintTSetup(id) {
  const sc = ST_SCENES[id],
    t = sc.town,
    T = STH[STOWNS[t].theme],
    K = 3,
    cv = document.createElement('canvas');
  cv.width = W * K;
  cv.height = H * K;
  const g = cv.getContext('2d');
  g.setTransform(K, 0, 0, K, 0, 0);
  const sh = pShade;
  return { sc, t, T, cv, g, sh };
}
/* part of stPaintT */
function stPaintTHelpers(T, g, lights) {
  const rect = (x, y, w, h, c) => {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
    },
    ell = (x, y, rx, ry, c, rot) => {
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, 7);
      g.fill();
    },
    poly = (p, c) => {
      g.fillStyle = c;
      g.beginPath();
      p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath();
      g.fill();
    },
    line = (p, w, c) => {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.lineCap = 'round';
      g.beginPath();
      p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.stroke();
    };
  const glowAt = (x, y, rr) => lights.push([x, y, rr]);
  /* ---- the backdrop ---- */
  const sk = g.createLinearGradient(0, 0, 0, ST_FLOOR);
  sk.addColorStop(0, T.sky[0]);
  sk.addColorStop(1, T.sky[1]);
  g.fillStyle = sk;
  g.fillRect(0, 0, W, ST_FLOOR);
  return { rect, ell, poly, line, glowAt };
}
/* part of stPaintT */
function stPaintTVillageFarm(id, g, r, pk, th, rect, ell, poly, line) {
  for (let i = 0; i < 4; i++) {
    const x = r(0, W),
      y = r(6, 24);
    ell(x, y, r(10, 18), r(3, 5), '#ffffff');
    ell(x + 7, y - 2, r(6, 10), r(3, 4), '#f4faff');
  }
  for (const [yb, c, a] of [
    [70, '#8ab870', 26],
    [80, '#6aa050', 18],
    [92, '#5a9040', 10],
  ]) {
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(0, ST_FLOOR);
    for (let x = 0; x <= W; x += 8) g.lineTo(x, yb - Math.sin(x * 0.025 + a) * a * 0.6);
    g.lineTo(W, ST_FLOOR);
    g.fill();
  }
  if (th === 'farm')
    for (let k = 0; k < 6; k++) {
      g.strokeStyle = k % 2 ? '#c8a850' : '#8ab060';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(0, 78 + k * 3);
      g.lineTo(W, 74 + k * 3.4);
      g.stroke();
    }
  /* a windmill on the hill */ const mx = th === 'farm' ? 40 : 214;
  rect(mx - 4, 54, 8, 22, '#e8dcc0');
  poly(
    [
      [mx - 5, 54],
      [mx + 5, 54],
      [mx, 46],
    ],
    '#8a4a2a'
  );
  const a0 = id.length * 0.7;
  for (let k = 0; k < 4; k++) {
    const a = a0 + (k * Math.PI) / 2;
    line(
      [
        [mx, 52],
        [mx + Math.cos(a) * 14, 52 + Math.sin(a) * 14],
      ],
      1,
      '#6a4a2a'
    );
    poly(
      [
        [mx + Math.cos(a) * 3, 52 + Math.sin(a) * 3],
        [mx + Math.cos(a) * 14, 52 + Math.sin(a) * 14],
        [mx + Math.cos(a + 0.25) * 13, 52 + Math.sin(a + 0.25) * 13],
        [mx + Math.cos(a + 0.3) * 3, 52 + Math.sin(a + 0.3) * 3],
      ],
      '#f4f0e6'
    );
  }
  for (let i = 0; i < 7; i++) {
    const x = r(0, W),
      y = r(72, 90);
    ell(x, y, r(5, 9), r(4, 7), pk(['#3a7a3a', '#4a8a3a', '#2e6a2e']));
    rect(x - 0.6, y + 4, 1.2, 4, '#5a3a1e');
  }
}
/* part of stPaintT */
function stPaintTDwarf(g, r, pk, ell, poly, line, glowAt) {
  for (let i = 0; i < 120; i++) ell(r(0, W), r(0, ST_FLOOR), r(2, 8), r(1, 4), pk(['#2a2024', '#3a2e2a', '#241c20']));
  for (let i = 0; i < 22; i++) {
    const x = r(0, W),
      h = r(6, 22),
      w2 = r(2, 5);
    poly(
      [
        [x - w2, 0],
        [x + w2, 0],
        [x, h],
      ],
      '#2a2024'
    );
    line(
      [
        [x - w2 * 0.4, 1],
        [x, h * 0.8],
      ],
      0.4,
      '#4a3a34'
    );
  }
  const fg = g.createRadialGradient(128, ST_FLOOR, 4, 128, ST_FLOOR, 140);
  fg.addColorStop(0, 'rgba(255,120,40,.35)');
  fg.addColorStop(1, 'rgba(255,120,40,0)');
  g.fillStyle = fg;
  g.fillRect(0, 0, W, ST_FLOOR);
  for (const x of [40, 128, 216]) {
    line(
      [
        [x, 0],
        [x, 26],
      ],
      0.5,
      '#5a5a64'
    );
    ell(x, 28, 3, 2.2, '#3a3a40');
    ell(x, 28.6, 2, 1.4, '#ffb03a');
    glowAt(x, 28, 26);
  }
}
/* part of stPaintT */
function stPaintTArcane(r, rect, ell, poly, glowAt) {
  for (let i = 0; i < 4; i++) {
    const x = r(0, W),
      y = r(8, 30);
    ell(x, y, r(12, 20), r(3, 5), '#fff6ff');
  }
  for (const [x, h, c] of [
    [30, 60, '#c8b8e8'],
    [80, 74, '#b8a8e0'],
    [190, 66, '#c8b8e8'],
    [236, 80, '#a898d8'],
  ]) {
    rect(x - 4, ST_FLOOR - h, 8, h, c);
    poly(
      [
        [x - 6, ST_FLOOR - h],
        [x + 6, ST_FLOOR - h],
        [x, ST_FLOOR - h - 16],
      ],
      '#6a4ab0'
    );
    ell(x, ST_FLOOR - h - 18, 2, 2, '#e8d8ff');
  }
  for (let i = 0; i < 5; i++) {
    const x = r(20, 236),
      y = r(10, 40);
    poly(
      [
        [x, y - 5],
        [x + 3, y],
        [x, y + 5],
        [x - 3, y],
      ],
      'rgba(200,180,255,.8)'
    );
    glowAt(x, y, 10);
  }
}
/* part of stPaintT */
function stPaintTStorm(sc, R, r, pk, rect, ell, line) {
  for (let i = 0; i < 9; i++) {
    const x = r(-20, W),
      y = r(4, 36);
    ell(x, y, r(20, 36), r(6, 10), pk(['#3a4252', '#4a5262', '#2e3442']));
  }
  if (sc.sea || R() < 2) {
    rect(0, 62, W, ST_FLOOR - 62, '#2a4a6a');
    for (let i = 0; i < 40; i++) {
      const x = r(0, W),
        y = r(64, ST_FLOOR - 2);
      line(
        [
          [x, y],
          [x + 3, y - 1.4],
          [x + 6, y],
        ],
        0.5,
        'rgba(220,235,255,.6)'
      );
    }
  }
  line(
    [
      [180, 0],
      [176, 14],
      [182, 16],
      [174, 34],
    ],
    1.2,
    'rgba(230,240,255,.85)'
  );
}
/* part of stPaintT */
function stPaintTAurora(g, r, rect, ell, poly, line) {
  const x = 128,
    by = 24,
    rx = 88,
    ry = 19,
    hy = 58,
    h0 = x - 84,
    h1 = x + 76;
  for (let i = 0; i < 10; i++) ell(r(0, W), r(80, ST_FLOOR), r(16, 30), r(3, 6), 'rgba(120,90,170,.18)');
  /* the envelope */ ell(x, by + 1, rx + 1.2, ry + 1.2, '#4a4234');
  ell(x, by, rx, ry, '#9a8e76');
  ell(x - 1, by - 2, rx - 3, ry - 3, '#ada28a');
  ell(x - 4, by - 6, rx - 14, ry - 9, '#bfb59e');
  ell(x - 10, by - 11, rx - 40, 2.2, '#d6cdb8');
  g.save();
  g.beginPath();
  g.ellipse(x, by, rx, ry, 0, 0, 7);
  g.clip();
  ell(x, by + ry + 2, rx - 4, 8, '#8a7f68');
  g.restore();
  for (let xx = x - rx + 14; xx <= x + rx - 10; xx += 16) {
    const h = ry * Math.sqrt(Math.max(0, 1 - ((xx - x) / rx) ** 2));
    line(
      [
        [xx + 1.5, by - h + 1],
        [xx - 1.5, by],
        [xx + 1.5, by + h - 1],
      ],
      0.45,
      '#6e6352'
    );
  }
  line(
    [
      [x - rx + 6, by + 5],
      [x + rx - 6, by + 5],
    ],
    0.4,
    '#7a6e5a'
  );
  line(
    [
      [x - rx + 8, by - 8],
      [x + rx - 8, by - 8],
    ],
    0.35,
    '#8a7e68'
  );
  /* rigging from the envelope to the rail */ for (const [a, b] of [
    [x - 60, h0 + 18],
    [x - 30, x - 40],
    [x + 4, x - 6],
    [x + 36, x + 30],
    [x + 62, h1 - 18],
  ]) {
    line(
      [
        [a, by + ry - 1],
        [b, hy - 5],
      ],
      0.35,
      '#2a2420'
    );
    ell(a, by + ry - 1, 0.9, 0.9, '#3a3028');
  }
  /* the rear propeller on its shaft */ rect(h0 - 12, hy + 3, 14, 2.2, '#4a4e58');
  rect(h0 - 12, hy + 3, 14, 0.6, '#8a8e98');
  ell(h0 - 13, hy + 4, 2.4, 2.4, '#c8a040');
  /* the hull: a raised stern, the long waist, the bow sweeping up to the figurehead */
  poly(
    [
      [h0, hy],
      [h1, hy],
      [h1 + 8, hy + 6],
      [h1 - 2, hy + 19],
      [h0 + 30, hy + 18],
      [h0 + 4, hy + 14],
    ],
    '#3a2416'
  );
  poly(
    [
      [h0 + 0.8, hy + 0.8],
      [h1, hy + 0.8],
      [h1 + 6.6, hy + 6],
      [h1 - 2.4, hy + 18],
      [h0 + 30, hy + 17.2],
      [h0 + 4.6, hy + 13.2],
    ],
    '#5a3a24'
  );
  for (const t of [0.3, 0.55, 0.8])
    line(
      [
        [h0 + 2 + t * 3, hy + 1 + t * 13],
        [h0 + 30, hy + 1 + t * 16.4],
        [h1 - 2 + t * 3, hy + 1 + t * 17],
      ],
      0.45,
      '#43291a'
    );
  line(
    [
      [h0 + 1, hy + 1],
      [h1 + 3, hy + 1],
    ],
    0.8,
    '#c8a040'
  );
  return { x, hy, h0, h1 };
}
/* part of stPaintT */
function stPaintTShipRail(g, rect, ell, line, glowAt, x, hy, h0, h1) {
  for (const px of [h0 + 12, h0 + 32, x - 20, x + 4, x + 28, x + 52]) {
    const py = hy + 7.5;
    ell(px, py, 2.6, 2.2, '#c8a040');
    ell(px, py, 1.8, 1.5, '#7ab8e0');
    ell(px - 0.5, py - 0.4, 0.6, 0.5, '#e8fbff');
    glowAt(px, py, 10);
  }
  /* the deck edge */ rect(h0, hy - 1, h1 - h0, 1, '#5a5e68');
  /* the iron engine house aft, riveted, with its door — standing on the deck behind the rail */ rect(
    h0 + 16,
    hy - 13,
    30,
    12,
    '#5a5e68'
  );
  rect(h0 + 16, hy - 13, 30, 2, '#7a7e88');
  rect(h0 + 16, hy - 13, 1, 12, '#6a6e78');
  for (let k = 0; k < 6; k++) {
    ell(h0 + 19 + k * 5, hy - 10, 0.45, 0.45, '#a8acb4');
    ell(h0 + 19 + k * 5, hy - 3, 0.45, 0.45, '#a8acb4');
  }
  rect(h0 + 30, hy - 9, 6, 8, '#2a2c32');
  rect(h0 + 31, hy - 8, 4, 1.4, '#c8c0b0');
  /* the gold rail runs the whole length, in front of the engine house, with a gate where the gangway meets the deck */ const gate =
    [x - 6, x + 6];
  const rail = (a, b, y) => {
    rect(a, y - 5, b - a, 0.9, '#c8a868');
    rect(a, y - 5, b - a, 0.35, '#f0d898');
    for (let px = a; px <= b; px += 5) rect(px, y - 5, 0.8, 5, '#a88850');
  };
  /* crates and the wheel */ for (const [cx, cw] of [
    [x - 4, 7],
    [x + 4, 6],
    [x + 40, 7],
  ]) {
    rect(cx, hy - cw, cw, cw, '#9a6a3a');
    rect(cx, hy - cw, cw, 1, '#b88a50');
    line(
      [
        [cx, hy - cw],
        [cx + cw, hy],
      ],
      0.3,
      '#6a4a28'
    );
  }
  {
    const wx = h1 - 12,
      wy = hy - 6;
    g.strokeStyle = '#a8783a';
    g.lineWidth = 0.8;
    g.beginPath();
    g.arc(wx, wy, 3.2, 0, 7);
    g.stroke();
    for (let k = 0; k < 8; k++) {
      const an = (k * Math.PI) / 4;
      line(
        [
          [wx, wy],
          [wx + Math.cos(an) * 4.2, wy + Math.sin(an) * 4.2],
        ],
        0.4,
        '#a8783a'
      );
    }
    rect(wx - 0.6, wy, 1.2, 6, '#6a4628');
  }
  rail(h0 + 1, gate[0], hy);
  rail(gate[1], h1 + 2, hy);
  rect(gate[0] - 0.6, hy - 6, 1.4, 6, '#c8a040');
  rect(gate[1] - 0.8, hy - 6, 1.4, 6, '#c8a040');
  /* outrigger arms reaching out from the hull toward us, each with a propeller */ for (const ax of [x - 36, x + 16]) {
    rect(ax - 2, hy + 4, 4, 3, '#3a3e46');
    ell(ax, hy + 9, 3.2, 3.2, '#3a3e46');
    ell(ax, hy + 9, 2.2, 2.2, '#5a5e68');
    rect(ax - 1.6, hy + 3.4, 3.2, 0.8, '#c8a040');
  }
  /* mooring lines down to the dock posts */ for (const [a, b] of [
    [x - 48, 90],
    [x + 40, 166],
  ]) {
    g.strokeStyle = '#c8b890';
    g.lineWidth = 0.45;
    g.beginPath();
    g.moveTo(a, hy + 15);
    g.quadraticCurveTo((a + b) / 2, ST_FLOOR - 2, b, ST_FLOOR - 9);
    g.stroke();
  }
  /* the golden dragon at the bow: a neck rising from the prow, horned head, open jaw, red gem eye */ const fx = h1 + 4,
    fy = hy + 2;
  const nk = [
    [fx - 6, fy + 14],
    [fx, fy + 8],
    [fx + 4, fy],
    [fx + 5, fy - 8],
  ];
  return { fx, fy, nk };
}
/* part of stPaintT */
function stPaintTShipRigging(ell, poly, line, fx, fy, nk) {
  for (let k = 0; k <= 12; k++) {
    const u = k / 12,
      q = nk[Math.min(3, Math.floor(u * 3))],
      q2 = nk[Math.min(3, Math.floor(u * 3) + 1)],
      f = u * 3 - Math.floor(u * 3),
      px = q[0] + (q2[0] - q[0]) * f,
      py = q[1] + (q2[1] - q[1]) * f,
      rr = 4.2 - u * 1.4;
    ell(px, py, rr + 0.6, rr + 0.6, '#6a4a18');
    ell(px, py, rr, rr, '#c8963a');
    ell(px - 1, py, rr * 0.45, rr * 0.6, '#e8c060');
  }
  for (let k = 0; k < 5; k++) {
    const py = fy + 12 - k * 4,
      px = fx - 4 + k * 2;
    poly(
      [
        [px - 2, py],
        [px - 6, py - 2.4],
        [px - 2.4, py - 2],
      ],
      '#e8c060'
    );
  }
  const hx = fx + 5,
    hy2 = fy - 10;
  poly(
    [
      [hx - 5, hy2 - 3],
      [hx + 4, hy2 - 6],
      [hx + 16, hy2 - 3],
      [hx + 22, hy2],
      [hx + 14, hy2 + 1.4],
      [hx + 4, hy2 + 3],
      [hx - 4, hy2 + 3],
    ],
    '#6a4a18'
  );
  poly(
    [
      [hx - 4, hy2 - 2.4],
      [hx + 4, hy2 - 5.2],
      [hx + 15.6, hy2 - 2.6],
      [hx + 21, hy2 - 0.2],
      [hx + 14, hy2 + 0.8],
      [hx + 4, hy2 + 2.4],
      [hx - 3.4, hy2 + 2.4],
    ],
    '#c8963a'
  );
  poly(
    [
      [hx + 2, hy2 - 4],
      [hx + 14, hy2 - 2.6],
      [hx + 6, hy2 - 1],
    ],
    '#f0d080'
  );
  poly(
    [
      [hx - 2, hy2 + 2],
      [hx + 14, hy2 + 2.6],
      [hx + 18, hy2 + 5.4],
      [hx + 4, hy2 + 6],
    ],
    '#6a4a18'
  );
  poly(
    [
      [hx - 1.4, hy2 + 2.4],
      [hx + 13.6, hy2 + 3],
      [hx + 17, hy2 + 5],
      [hx + 4, hy2 + 5.4],
    ],
    '#b8862e'
  );
  for (let k = 0; k < 4; k++) {
    line(
      [
        [hx + 6 + k * 3, hy2 + 1.2],
        [hx + 6.4 + k * 3, hy2 + 2.4],
      ],
      0.45,
      '#fff3c4'
    );
    line(
      [
        [hx + 6 + k * 3, hy2 + 4.8],
        [hx + 6.4 + k * 3, hy2 + 3.6],
      ],
      0.45,
      '#fff3c4'
    );
  }
  for (const [a, b, c2] of [
    [
      [hx - 2, hy2 - 3],
      [hx - 12, hy2 - 9],
      [hx - 14, hy2 - 7],
    ],
    [
      [hx + 1, hy2 - 4.6],
      [hx - 8, hy2 - 13],
      [hx - 10, hy2 - 11],
    ],
  ]) {
    poly([a, b, c2, [a[0] + 2, a[1] + 1]], '#e8c060');
    line([a, b], 0.4, '#8a6420');
  }
  ell(hx + 7, hy2 - 2.2, 1.4, 1, '#e83a4a');
  return { hx, hy2 };
}
/* part of stPaintT */
function stPaintTShipLights(g, ell, glowAt, hy, h1, hx, hy2) {
  ell(hx + 6.7, hy2 - 2.5, 0.45, 0.3, '#ffd0d8');
  glowAt(hx + 7, hy2 - 2.2, 6);
  ell(hx + 19, hy2 - 1.2, 0.6, 0.5, '#3a2410');
  for (const [a, b] of [
    [h1 - 6, hy + 8],
    [h1 - 1, hy + 12],
  ]) {
    g.strokeStyle = '#e0b050';
    g.lineWidth = 0.5;
    g.beginPath();
    g.arc(a, b, 1.8, 0, 5.2);
    g.stroke();
  }
}
/* part of stPaintT */
function stPaintTGround(sc, T, g, sh, r, pk, th, rect, ell, line, glowAt) {
  rect(0, ST_FLOOR, W, H - ST_FLOOR, T.ground[0]);
  for (let row = 0; row < 14; row++) {
    const tt = row / 14,
      y = ST_FLOOR + 2 + (H - ST_FLOOR) * tt * tt * 1.02,
      sz = 2.4 + tt * 5;
    for (let x = -4 + (row % 2) * sz; x < W + 6; x += sz * 2.1) {
      if (th === 'arcane' || th === 'dwarf' || th === 'gloam') {
        rect(x - sz, y - 1 - tt * 2, sz * 1.9, 1.6 + tt * 3.4, pk(T.cob));
      } else ell(x + r(-0.6, 0.6), y, sz, 1 + tt * 2.2, pk(T.cob));
    }
  }
  if (th === 'farm')
    for (let i = 0; i < 50; i++)
      line(
        [
          [r(0, W), r(ST_FLOOR + 4, H)],
          [0, 0],
        ].map((p, j, a) => (j ? [a[0][0] + r(-2, 2), a[0][1] - r(1, 3)] : p)),
        0.5,
        '#6a8a3a'
      );
  if (th === 'storm')
    for (let i = 0; i < 14; i++) ell(r(0, W), r(ST_FLOOR + 6, H), r(5, 12), r(1, 2), 'rgba(140,170,200,.35)');
  if (th === 'gloam')
    for (let i = 0; i < 10; i++) {
      const x = r(10, W - 10),
        y = r(ST_FLOOR + 8, H - 4);
      g.strokeStyle = 'rgba(180,140,255,.5)';
      g.lineWidth = 0.5;
      g.beginPath();
      g.arc(x, y, 2.4, 0, 7);
      g.stroke();
    }
  if (sc.lava) {
    const lg = g.createLinearGradient(0, ST_FLOOR + 30, 0, ST_FLOOR + 36);
    lg.addColorStop(0, '#ffd34a');
    lg.addColorStop(1, '#c83a0a');
    g.fillStyle = lg;
    g.fillRect(0, ST_FLOOR + 31, 52, 4);
    glowAt(26, ST_FLOOR + 33, 34);
    rect(0, ST_FLOOR + 30, 52, 1, '#2a1a14');
    rect(0, ST_FLOOR + 35, 52, 1, '#2a1a14');
  }
  /* ---- buildings ---- */
  const wallTex = (x, y, w, h, c) => {
    rect(x, y, w, h, c);
    if (T.mat === 'timber') {
      for (let i = 0; i < (w * h) / 40; i++)
        ell(x + r(1, w - 1), y + r(1, h - 1), r(0.8, 2), r(0.5, 1.2), sh(c, r(-0.06, 0.04)));
      const tb = '#5a3a22';
      rect(x, y, w, 2, tb);
      rect(x, y + h / 2 - 1, w, 2, tb);
      rect(x, y, 2, h, tb);
      rect(x + w - 2, y, 2, h, tb);
      for (let k = 1; k < 4; k++) {
        const bx = x + (k * w) / 4;
        rect(bx - 1, y, 2, h, tb);
        if (k % 2)
          line(
            [
              [bx, y + 2],
              [bx + w / 8, y + h / 2 - 1],
            ],
            1.4,
            tb
          );
      }
    } else if (T.mat === 'stone' || T.mat === 'slate' || T.mat === 'dark') {
      for (let yy = y; yy < y + h; yy += 4)
        for (let xx = x + ((yy / 4) % 2) * 4; xx < x + w; xx += 8) {
          rect(xx + 0.3, yy + 0.3, Math.min(7.4, x + w - xx - 0.3), 3.4, sh(c, r(-0.1, 0.06)));
        }
      if (T.mat === 'dark') rect(x, y, w, 1.4, '#6a3a9a');
    } else if (T.mat === 'marble') {
      for (let i = 0; i < 8; i++) {
        let xx = x + r(0, w),
          yy = y + r(0, h);
        const p = [[xx, yy]];
        for (let k = 0; k < 3; k++) {
          xx += r(-3, 3);
          yy += r(1, 4);
          p.push([xx, yy]);
        }
        line(p, 0.3, 'rgba(180,170,200,.6)');
      }
      for (const px of [x + 1, x + w - 5]) {
        rect(px, y, 4, h, '#ffffff');
        rect(px + 3, y, 1, h, '#d8d4e4');
      }
      rect(x, y, w, 2.4, '#d8b850');
    }
  };
  return wallTex;
}
/* part of stPaintT */
function stPaintTSpire(sh, ell, poly, line, x0, x1, yb, h, c) {
  poly(
    [
      [x0 - 3, yb],
      [x1 + 3, yb],
      [(x0 + x1) / 2, yb - h * 1.8],
    ],
    c
  );
  line(
    [
      [(x0 + x1) / 2, yb - h * 1.8],
      [(x0 + x1) / 2, yb - h * 1.8 - 6],
    ],
    0.8,
    '#d8b850'
  );
  ell((x0 + x1) / 2, yb - h * 1.8 - 6.5, 1.4, 1.4, '#e8d8ff');
  for (let k = 1; k < 4; k++)
    line(
      [
        [x0 - 3 + (k * (x1 - x0 + 6)) / 8, yb],
        [(x0 + x1) / 2, yb - h * 1.8],
      ],
      0.35,
      sh(c, 0.2)
    );
}
/* part of stPaintT */
function stPaintTGothic(poly, line, x0, x1, yb, h, c) {
  poly(
    [
      [x0 - 3, yb],
      [x1 + 3, yb],
      [x1 - 6, yb - h * 1.4],
      [(x0 + x1) / 2, yb - h * 1.9],
      [x0 + 6, yb - h * 1.4],
    ],
    c
  );
  line(
    [
      [x0 - 3, yb],
      [x0 + 6, yb - h * 1.4],
      [(x0 + x1) / 2, yb - h * 1.9],
      [x1 - 6, yb - h * 1.4],
      [x1 + 3, yb],
    ],
    0.6,
    '#7a4ab0'
  );
}
/* part of stPaintT */
function stPaintTOther(sh, r, th, ell, poly, line, x0, x1, yb, h, c, tp) {
  poly(
    [
      [x0 - 4, yb],
      [x1 + 4, yb],
      [x1 - 4, yb - h],
      [x0 + 4, yb - h],
    ],
    c
  );
  if (tp === 'thatch') {
    for (let i = 0; i < 60; i++) {
      const xx = r(x0 - 2, x1 + 2),
        yy = r(yb - h + 1, yb - 1);
      line(
        [
          [xx, yy],
          [xx + r(-0.8, 0.8), yy + 2],
        ],
        0.35,
        sh(c, r(-0.25, 0.1))
      );
    }
    line(
      [
        [x0 - 4, yb],
        [x1 + 4, yb],
      ],
      1.4,
      sh(c, -0.2)
    );
  } else {
    for (let y = yb - 2; y > yb - h; y -= 2.6)
      line(
        [
          [x0 - 2 + (yb - y) * 0.5, y],
          [x1 + 2 - (yb - y) * 0.5, y],
        ],
        0.5,
        sh(c, -0.18)
      );
    line(
      [
        [x0 - 4, yb],
        [x1 + 4, yb],
      ],
      1,
      sh(c, -0.3)
    );
  }
  if (th === 'storm') {
    line(
      [
        [x1 - 6, yb - h],
        [x1 - 6, yb - h - 12],
      ],
      0.7,
      '#9aa0b0'
    );
    ell(x1 - 6, yb - h - 12.5, 1, 1, '#c8d0e0');
  }
}
/* part of stPaintT */
function stPaintTWindows(T, sh, pk, th, rect, ell, line, glowAt) {
  const win = (x, y, w, h) => {
    const glowC = th === 'gloam' ? '#b48cff' : th === 'dwarf' ? '#ffb050' : '#86c8e8';
    rect(x - 1, y - 1, w + 2, h + 1, T.mat === 'timber' ? '#5a3a22' : '#4a4048');
    if (th === 'gloam' || th === 'arcane') {
      ell(x + w / 2, y, w / 2 + 1, w / 2 + 1, T.mat === 'marble' ? '#d8b850' : '#4a4048');
      ell(x + w / 2, y, w / 2, w / 2, glowC);
    }
    rect(x, y, w, h - 1, glowC);
    line(
      [
        [x + w / 2, y],
        [x + w / 2, y + h - 1],
      ],
      0.6,
      T.mat === 'timber' ? '#5a3a22' : '#3a3040'
    );
    line(
      [
        [x, y + h / 2],
        [x + w, y + h / 2],
      ],
      0.6,
      T.mat === 'timber' ? '#5a3a22' : '#3a3040'
    );
    if (th !== 'gloam' && th !== 'dwarf')
      line(
        [
          [x + 1, y + 1],
          [x + 3, y + 3],
        ],
        0.6,
        'rgba(255,255,255,.7)'
      );
    if (th === 'village' || th === 'farm') {
      rect(x - 2, y + h - 0.4, w + 4, 1.6, '#8a5a30');
      for (let k = 0; k < 3; k++) ell(x + (k * w) / 2, y + h - 1, 1, 1, pk(['#e84a6a', '#ffd34a', '#f4f0e6']));
    }
    glowAt(x + w / 2, y + h / 2, 14);
  };
  const door = (x, c, big) => {
    const y = ST_FLOOR,
      w = big ? 20 : 14;
    rect(x - w / 2 - 2, y - (big ? 30 : 24), w + 4, big ? 30 : 24, T.mat === 'timber' ? '#4a3018' : '#3a3038');
    ell(x, y - (big ? 30 : 24), w / 2 + 2, 5, T.mat === 'timber' ? '#4a3018' : '#3a3038');
    rect(x - w / 2, y - (big ? 28 : 22), w, big ? 28 : 22, c);
    ell(x, y - (big ? 28 : 22), w / 2, 3.4, c);
    line(
      [
        [x, y - (big ? 30 : 24)],
        [x, y],
      ],
      0.6,
      sh(c, -0.3)
    );
    for (const yy of [y - (big ? 22 : 17), y - 6])
      line(
        [
          [x - w / 2, yy],
          [x - w / 2 + 4, yy],
        ],
        0.8,
        '#3a3a40'
      );
    ell(x + 2.8, y - 11, 0.9, 0.9, '#ffd34a');
    for (let k = 0; k < 2; k++) rect(x - w / 2 - 2 - k * 2, y + k * 2, w + 4 + k * 4, 2, sh(T.ground[0], -k * 0.1));
  };
  return { win, door };
}
/* part of stPaintT */
function stPaintTShopIcons(rect, ell, poly, line) {
  const ICON = {
    weapon: (x, y) => {
      line(
        [
          [x - 3, y + 3],
          [x + 3, y - 3],
        ],
        1,
        '#8a8a96'
      );
      line(
        [
          [x - 2.4, y + 0.6],
          [x - 0.6, y + 2.4],
        ],
        0.9,
        '#c8a040'
      );
    },
    armor: (x, y) => {
      poly(
        [
          [x - 3, y - 3],
          [x + 3, y - 3],
          [x + 3, y],
          [x, y + 3.4],
          [x - 3, y],
        ],
        '#3858c0'
      );
      line(
        [
          [x, y - 2.6],
          [x, y + 2.6],
        ],
        0.6,
        '#ffd34a'
      );
    },
    item: (x, y) => {
      ell(x, y + 1, 2.6, 2.6, '#e84a6a');
      rect(x - 0.8, y - 3, 1.6, 2.4, '#c8c8d4');
    },
    magic: (x, y) => {
      rect(x - 3, y - 2.4, 6, 5, '#7a3a9a');
      line(
        [
          [x, y - 2.4],
          [x, y + 2.6],
        ],
        0.5,
        '#ffd34a'
      );
    },
    inn: (x, y) => {
      rect(x - 3.6, y - 0.4, 7.2, 2.4, '#a82a2a');
      rect(x - 3.6, y - 2, 2.4, 2, '#ffffff');
    },
    guild: (x, y) => {
      line(
        [
          [x - 3, y - 3],
          [x + 3, y + 3],
        ],
        0.8,
        '#8a8a96'
      );
      line(
        [
          [x + 3, y - 3],
          [x - 3, y + 3],
        ],
        0.8,
        '#8a8a96'
      );
    },
    diner: (x, y) => {
      ell(x, y, 3, 2, '#f4f0e6');
      ell(x, y - 0.4, 2, 1.2, '#e84a3a');
    },
    dojo: (x, y) => {
      rect(x - 3, y - 1, 6, 2, '#c8a860');
      line(
        [
          [x - 3, y - 3],
          [x + 3, y + 3],
        ],
        0.6,
        '#6a4a2a'
      );
    },
    hall: (x, y) => {
      poly(
        [
          [x - 3, y + 2],
          [x - 3, y - 1],
          [x - 1.5, y + 0.5],
          [x, y - 2.4],
          [x + 1.5, y + 0.5],
          [x + 3, y - 1],
          [x + 3, y + 2],
        ],
        '#ffd34a'
      );
    },
  };
  return ICON;
}
/* part of stPaintT */
function stPaintTSigns(sc, th, rect, line, ICON) {
  const sign = (x, y, kind) => {
    if (!ICON[kind]) return;
    line(
      [
        [x - 8, y - 6],
        [x + 8, y - 6],
      ],
      0.9,
      '#2a1a10'
    );
    line(
      [
        [x - 5, y - 6],
        [x - 5, y - 3],
      ],
      0.5,
      '#2a1a10'
    );
    line(
      [
        [x + 5, y - 6],
        [x + 5, y - 3],
      ],
      0.5,
      '#2a1a10'
    );
    rect(x - 7, y - 3, 14, 10, '#6a4428');
    rect(x - 6, y - 2, 12, 8, th === 'gloam' ? '#2a2038' : '#f4e4c0');
    ICON[kind](x, y + 2);
  };
  const n = sc.doors.length,
    lotW = sc.sea ? 68 : n >= 4 ? 56 : n === 3 ? 74 : n === 2 ? 100 : 150;
  return { sign, n, lotW };
}
/* part of stPaintT */
function stPaintTFixtures(sc, g, r, pk, th, rect, ell, poly, line, glowAt, n) {
  if (sc.skyroad) {
    const x = 128;
    rect(x - 34, 10, 68, ST_FLOOR - 10, '#4a4248');
    poly(
      [
        [x - 34, 10],
        [x + 34, 10],
        [x + 30, 4],
        [x - 30, 4],
      ],
      '#3a3238'
    );
    g.fillStyle = '#1a1418';
    g.beginPath();
    g.moveTo(x - 22, ST_FLOOR);
    g.lineTo(x - 22, 34);
    g.quadraticCurveTo(x, 8, x + 22, 34);
    g.lineTo(x + 22, ST_FLOOR);
    g.fill();
    if (!S.flags.blasted) {
      for (let i = 0; i < 26; i++) {
        const bx = r(x - 22, x + 22),
          by = r(30, ST_FLOOR);
        ell(bx, by, r(3, 7), r(2, 5), pk(['#6a5a4a', '#7a6a58', '#5a4a3a', '#8a7a68']));
      }
      line(
        [
          [x - 3, 40],
          [x + 1, 54],
          [x - 2, 70],
        ],
        1.4,
        '#86e0ff'
      );
      glowAt(x, 56, 20);
    } else {
      const sg = g.createLinearGradient(0, 0, 0, ST_FLOOR);
      sg.addColorStop(0, 'rgba(200,230,255,.5)');
      sg.addColorStop(1, 'rgba(200,230,255,0)');
      g.fillStyle = sg;
      g.fillRect(x - 22, 8, 44, ST_FLOOR - 8);
    }
    for (const dx of [-30, 26]) {
      rect(x + dx, 14, 4, ST_FLOOR - 14, '#5a5258');
    }
    g.fillStyle = '#c8a040';
    g.font = 'bold 4px monospace';
    g.textAlign = 'center';
    g.fillText('SKY ROAD', x, 20);
    paintStreetMurals(rect, line);
  }
  if (sc === ST_SCENES.i_plaza) paintStreetLift(g, rect, line, { push: l => glowAt(...l) }); /* v3.272 */
  /* ---- props on the street ---- */
  const bench = (x, y) => {
    rect(x - 8, y - 6, 16, 2, '#8a5a30');
    rect(x - 8, y - 10, 16, 1.6, '#8a5a30');
    for (const dx of [-7, 6]) rect(x + dx, y - 10, 1.4, 10, '#3a3a40');
  };
  const barrel = (x, y) => {
    ell(x, y - 4, 3.2, 4, '#7a4a24');
    line(
      [
        [x - 3.2, y - 6],
        [x + 3.2, y - 6],
      ],
      0.5,
      '#3a3a40'
    );
    line(
      [
        [x - 3.2, y - 2],
        [x + 3.2, y - 2],
      ],
      0.5,
      '#3a3a40'
    );
    ell(x, y - 8, 2.6, 0.8, '#8a5a30');
  };
  const lamp = (x, c) => {
    line(
      [
        [x, ST_FLOOR],
        [x, ST_FLOOR - 30],
      ],
      1,
      '#3a3a40'
    );
    rect(x - 2.4, ST_FLOOR - 34, 5.8, 5, '#3a3a40');
    rect(x - 1.6, ST_FLOOR - 33, 4.2, 3.4, c);
    glowAt(x + 0.5, ST_FLOOR - 31, 26);
  };
  bench(76, 110);
  if (n !== 1 || !sc.ship) {
    const lc = th === 'gloam' ? '#c8a0ff' : th === 'arcane' ? '#e8d8ff' : '#ffe08a';
    for (const d of sc.doors.slice(0, -1)) lamp(d.x + 31, lc);
  }
  return barrel;
}
/* part of stPaintT */
function stPaintTVillageProps(g, r, pk, th, rect, ell, poly, line, glowAt, barrel) {
  if (th === 'village' || th === 'farm') {
    for (const [x, y] of [
      [16, ST_FLOOR + 6],
      [244, ST_FLOOR + 5],
    ])
      barrel(x, y);
    /* hay bale and a cart */ rect(200, ST_FLOOR + 2, 14, 8, '#d8b860');
    for (let i = 0; i < 10; i++)
      line(
        [
          [200 + r(0, 14), ST_FLOOR + 2 + r(0, 8)],
          [0, 0],
        ].map((p, j, a) => (j ? [a[0][0] + 1.5, a[0][1]] : p)),
        0.3,
        '#a88a3a'
      );
    if (th === 'farm') {
      line(
        [
          [0, ST_FLOOR + 20],
          [60, ST_FLOOR + 20],
        ],
        0.8,
        '#8a6a42'
      );
      for (let x = 4; x < 60; x += 8) rect(x, ST_FLOOR + 14, 1.4, 8, '#8a6a42');
    }
  }
  if (th === 'dwarf') {
    /* an anvil, a mine cart, glowing crystal */ rect(18, ST_FLOOR + 2, 10, 3, '#3a3a44');
    rect(20, ST_FLOOR + 5, 6, 5, '#2a2a34');
    poly(
      [
        [18, ST_FLOOR + 2],
        [12, ST_FLOOR + 3],
        [18, ST_FLOOR + 4],
      ],
      '#3a3a44'
    );
    rect(222, ST_FLOOR, 18, 8, '#5a4a3a');
    for (let i = 0; i < 5; i++) ell(225 + i * 3, ST_FLOOR - 1, 1.6, 1.4, pk(['#8a8a96', '#ffd34a', '#86e0ff']));
    ell(226, ST_FLOOR + 9, 2, 2, '#2a2a30');
    ell(236, ST_FLOOR + 9, 2, 2, '#2a2a30');
    for (const x of [6, 250]) {
      poly(
        [
          [x - 3, ST_FLOOR],
          [x - 1, ST_FLOOR - 16],
          [x + 2, ST_FLOOR - 18],
          [x + 3, ST_FLOOR],
        ],
        '#86e0ff'
      );
      glowAt(x, ST_FLOOR - 8, 24);
    }
  }
  if (th === 'arcane') {
    for (const x of [20, 236]) {
      ell(x, ST_FLOOR + 2, 6, 2, '#c8c0d8');
      rect(x - 1, ST_FLOOR - 14, 2, 14, '#e8e0f0');
      ell(x, ST_FLOOR - 17, 3, 3, '#b8a0ff');
      glowAt(x, ST_FLOOR - 17, 20);
    }
    g.strokeStyle = 'rgba(160,120,255,.6)';
    g.lineWidth = 0.7;
    g.beginPath();
    g.ellipse(196, ST_FLOOR + 24, 14, 4, 0, 0, 7);
    g.stroke();
  }
  if (th === 'storm') {
    for (const x of [14, 246]) {
      line(
        [
          [x, ST_FLOOR + 4],
          [x, ST_FLOOR - 40],
        ],
        1,
        '#8a90a0'
      );
      poly(
        [
          [x - 2, ST_FLOOR - 40],
          [x + 2, ST_FLOOR - 40],
          [x, ST_FLOOR - 46],
        ],
        '#c8d0e0'
      );
    }
    barrel(30, ST_FLOOR + 6);
    for (let k = 0; k < 4; k++)
      line(
        [
          [200, ST_FLOOR - 8 + k * 1.6],
          [216, ST_FLOOR - 8 + k * 1.6],
        ],
        0.35,
        '#6a5a3a'
      );
  }
}
/* part of stPaintT */
function stPaintTGloamProps(t, cv, g, r, lights, th, ell, line, glowAt) {
  if (th === 'gloam') {
    for (const x of [14, 242]) {
      line(
        [
          [x, ST_FLOOR + 2],
          [x, ST_FLOOR - 34],
        ],
        1,
        '#2a2238'
      );
      ell(x, ST_FLOOR - 37, 3, 3.6, '#b48cff');
      glowAt(x, ST_FLOOR - 37, 24);
    }
    for (let i = 0; i < 6; i++) {
      const x = r(20, 236),
        y = r(20, 60);
      ell(x, y, 1.6, 1.6, '#d8c0ff');
      glowAt(x, y, 10);
    }
  }
  const vg = g.createLinearGradient(0, ST_FLOOR, 0, H);
  vg.addColorStop(0, 'rgba(0,0,0,.14)');
  vg.addColorStop(0.3, 'rgba(0,0,0,0)');
  g.fillStyle = vg;
  g.fillRect(0, ST_FLOOR, W, H - ST_FLOOR);
  if (!STOWNS[t].outdoor) {
    g.fillStyle = 'rgba(10,6,16,.18)';
    g.fillRect(0, 0, W, H);
  }
  return { cv, lights };
}
hook(
  'stPaint',
  'v3.220: painting a town scene',
  sp =>
    function (id) {
      id = String(id).split('|')[0];
      const sc = ST_SCENES[id];
      if (sc && sc.town && sc.town !== 'coralhaven') return stPaintT(id);
      return sp.apply(this, arguments);
    }
);
// #endregion
// #region town-wide animation: rain and lightning over Stormhaven, embers in Ironhold,…
/* town-wide animation: rain and lightning over Stormhaven, embers in Ironhold, motes in Gloamhollow and Highmere, birds over the farmland */
{
  layer('castleRender', 'coralhaven@14915', function (cr) {
    const __A = Array.prototype.slice.call(arguments, 1);
    const r = cr.apply(this, __A);
    if (!stActive()) return r;
    const t = stTown();
    if (t === 'coralhaven') return r;
    const c = ctx,
      T = S.t,
      th = STOWNS[t].theme;
    c.save();
    if (th === 'storm') {
      c.strokeStyle = 'rgba(200,215,235,.45)';
      c.lineWidth = 0.5;
      for (let i = 0; i < 60; i++) {
        const x = ((i * 53 + T * 160) % (W + 40)) - 20,
          y = (i * 37 + T * 300) % H;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x - 3, y + 7);
        c.stroke();
      }
      const f = (T * 0.7) % 6;
      if (f < 0.12 || (f > 0.3 && f < 0.36)) {
        c.fillStyle = 'rgba(230,240,255,.35)';
        c.fillRect(0, 0, W, H);
      }
    } else if (th === 'dwarf') {
      for (let i = 0; i < 14; i++) {
        const u = (T * 0.3 + i / 14) % 1;
        c.fillStyle = `rgba(255,${140 + i * 6},60,${0.8 * (1 - u)})`;
        c.fillRect((i * 41 + Math.sin(T + i) * 6) % W, ST_FLOOR - u * 90, 0.8, 0.8);
      }
    } else if (th === 'gloam' || th === 'arcane') {
      for (let i = 0; i < 14; i++) {
        const u = (T * 0.08 + i / 14) % 1;
        c.fillStyle =
          th === 'gloam'
            ? `rgba(200,160,255,${0.7 * Math.sin(u * Math.PI)})`
            : `rgba(255,240,255,${0.7 * Math.sin(u * Math.PI)})`;
        c.fillRect((i * 67 + Math.sin(T * 0.6 + i) * 10) % W, ST_FLOOR - 10 - u * 80, 1, 1);
      }
    } else if (nightAmt() < 0.6) {
      for (let i = 0; i < 3; i++) {
        const x = ((T * (10 + i * 4) + i * 90) % (W + 40)) - 20,
          y = 14 + i * 9 + Math.sin(T * 1.3 + i) * 4,
          fl = Math.sin(T * 8 + i * 2) * 2;
        c.strokeStyle = '#2a2a30';
        c.lineWidth = 0.6;
        c.beginPath();
        c.moveTo(x - 2.6, y - fl * 0.5);
        c.quadraticCurveTo(x - 1.2, y - 1.4, x, y);
        c.quadraticCurveTo(x + 1.2, y - 1.4, x + 2.6, y - fl * 0.5);
        c.stroke();
      }
    }
    c.restore();
    return r;
  });
}
// #endregion
// #region the Sky Road rubble and the airship are things you walk up to
/* the Sky Road rubble and the airship are things you walk up to */
/* (v3.220) the Sky Road rubble and the airship are things you can walk up to and use */
function streetFixtures(dt) {
  if (!stActive() || S.dlg || S.paused) return;
  const sc = ST_SCENES[ST.scene];
  if (!sc) return;
  if (
    (sc.skyroad || sc.ship) &&
    ST.y < ST_FLOOR + 4 &&
    Math.abs(ST.x - 128) < 14 &&
    S.world.moving &&
    !sc.doors.some(d => Math.abs(d.x - ST.x) < 8)
  ) {
    const key = 'fx' + ST.scene;
    bumpT += dt;
    if (key !== bumpKey || bumpT > 1.4) {
      bumpKey = key;
      bumpT = 0;
      S.world.moving = false;
      if (sc.skyroad) {
        if (!S.flags.blasted) return interact(16, 7);
      } else {
        const n = (MAPS[IM.id].npcs || []).find(q => q.ship);
        if (n) {
          const L = n.talk();
          if (L) showDialog(L);
        }
      }
    }
  }
  return;
}
// #endregion
