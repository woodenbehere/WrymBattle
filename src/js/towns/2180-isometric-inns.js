/* ================= v3.187: isometric inns — each room is a little diorama seen from above at an angle, front walls cut away ================= */
const ISOV = { hall: { W: 12, D: 10, RH: 3.6, x0: 118, y0: 34 }, room: { W: 10, D: 7, RH: 3.6, x0: 113, y0: 48 } },
  ISO_A = 10,
  ISO_B = 5,
  ISO_C = 9;
const isoP = (v, X, Y, Z) => {
  const k = v.s || 1;
  return [v.x0 + (X - Z) * ISO_A * k, v.y0 + ((X + Z) * ISO_B - Y * ISO_C) * k];
};
const HALL_TABLES = [
    [6, 5],
    [9, 5],
    [5, 8],
    [8, 8],
  ],
  ROOM_BEDS = [1, 3, 5, 7, 9];
function isoGrid(W, D, fn) {
  const GW = W + 2,
    GH = D + 2,
    g = gridFill(GW, GH, 'u'),
    set = (x, y, c) => {
      if (x >= 0 && y >= 0 && x < GW && y < GH) g[y][x] = c;
    };
  for (let x = 0; x < GW; x++) {
    set(x, 0, '`');
    set(x, GH - 1, '`');
  }
  for (let y = 0; y < GH; y++) {
    set(0, y, '`');
    set(GW - 1, y, '`');
  }
  fn(set);
  return g;
}
function isoHallGrid() {
  const T = INN_TILES;
  return isoGrid(12, 10, set => {
    set(5, 11, 'E');
    set(6, 11, 'E');
    for (let x = 1; x <= 5; x++) {
      set(x, 1, '`');
      set(x, 2, T.bar);
    }
    set(7, 1, 'U');
    set(8, 1, 'U');
    set(6, 1, '`');
    for (let x = 10; x <= 12; x++) set(x, 1, T.piano);
    set(10, 2, T.piano);
    set(11, 2, T.piano);
    set(9, 1, '`');
    for (const [x, y] of HALL_TABLES) set(x, y, T.table);
    set(1, 9, T.fire);
    set(1, 10, T.fire);
    set(11, 9, T.desk);
    set(12, 9, T.desk);
    set(12, 5, T.plant);
  });
}
function isoRoomGrid() {
  const T = INN_TILES;
  return isoGrid(10, 7, set => {
    set(5, 8, 'N');
    set(6, 8, 'N');
    for (const x of ROOM_BEDS) {
      set(x, 1, T.bed);
      set(x, 2, T.bed);
    }
    for (const x of [2, 4, 6, 8]) set(x, 1, T.stand);
    set(1, 4, T.wardrobe);
    set(1, 5, T.wardrobe);
    set(10, 4, T.plant);
  });
}
// #region the painter's kit
/* the painter's kit */
/* the box of non-transparent pixels in a painted canvas: hdPaint notes it as it snaps the colours (cv._bb);
   otherwise the pixels are read back and scanned */
function paintBounds(cv) {
  if (cv._bb !== undefined) return cv._bb;
  const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data,
    Wd = cv.width;
  let x0 = 1e9,
    y0 = 1e9,
    x1 = -1,
    y1 = -1;
  for (let i = 3, p = 0; i < d.length; i += 4, p++)
    if (d[i]) {
      const x = p % Wd,
        y = (p / Wd) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  return x1 < 0 ? null : [x0, y0, x1, y1];
}
function isoKit(v) {
  const P = (X, Y, Z) => isoP(v, X, Y, Z),
    sh = pShade,
    q = (a, pts, c) =>
      a.P(
        pts.map(p => P(...p)),
        c
      );
  const box = (a, x0, x1, y0, y1, z0, z1, c, top) => {
    q(
      a,
      [
        [x1, y0, z0],
        [x1, y1, z0],
        [x1, y1, z1],
        [x1, y0, z1],
      ],
      sh(c, -0.2)
    );
    q(
      a,
      [
        [x0, y0, z1],
        [x1, y0, z1],
        [x1, y1, z1],
        [x0, y1, z1],
      ],
      c
    );
    q(
      a,
      [
        [x0, y1, z0],
        [x1, y1, z0],
        [x1, y1, z1],
        [x0, y1, z1],
      ],
      top || sh(c, 0.16)
    );
  };
  const k = v.s || 1,
    disc = (a, x, y, z, r, c) => {
      const [px, py] = P(x, y, z);
      a.E(px, py, 1.414 * ISO_A * r * k, 1.414 * ISO_B * r * k, c);
    };
  const cyl = (a, x, z, r, y0, y1, c, top) => {
    const [px, p0] = P(x, y0, z),
      p1 = P(x, y1, z)[1],
      rx = 1.414 * ISO_A * r * k,
      ry = 1.414 * ISO_B * r * k;
    a.E(px, p0, rx, ry, sh(c, -0.15));
    a.R(px - rx, p1, rx * 2, p0 - p1, c);
    a.R(px - rx, p1, rx * 0.5, p0 - p1, sh(c, 0.12));
    a.E(px, p1, rx, ry, top || sh(c, 0.18));
  };
  const wz = (a, x0, x1, y0, y1, c, z = 0) =>
      q(
        a,
        [
          [x0, y0, z],
          [x1, y0, z],
          [x1, y1, z],
          [x0, y1, z],
        ],
        c
      ),
    wx = (a, z0, z1, y0, y1, c, x = 0) =>
      q(
        a,
        [
          [x, y0, z0],
          [x, y1, z0],
          [x, y1, z1],
          [x, y0, z1],
        ],
        c
      );
  const pieces = [];
  const piece = (z, draw) => {
    const cv = hdPaint(256, 144, { draw }),
      bb = paintBounds(cv);
    if (!bb) return;
    const [x0, y0, x1, y1] = bb;
    const o = document.createElement('canvas');
    o.width = x1 - x0 + 1;
    o.height = y1 - y0 + 1;
    o.getContext('2d').drawImage(cv, -x0, -y0);
    pieces.push({ z, cv: hrKeep(o), x: x0 / 3, y: y0 / 3, w: o.width / 3, h: o.height / 3 });
  };
  return { P, q, box, disc, cyl, wz, wx, piece, pieces };
}
// #endregion
// #region floor slab, plank floor, the two back walls with stripes, wainscot and a…
/* floor slab, plank floor, the two back walls with stripes, wainscot and a pale cut edge, a rug */
function isoShell(a, K, v, st, o) {
  const { P, q, wz, wx } = K,
    sh = pShade,
    W = v.W,
    D = v.D,
    RH = v.RH,
    wc = o.wall || st.wall,
    wc2 = o.wall2 || st.wall2,
    cap = '#efe6d6',
    T = 0.28;
  a.R(0, 0, 256, 144, '#28324a');
  a.E(...P(W / 2, -0.8, D / 2), 150, 62, '#2e3954');
  q(
    a,
    [
      [0, 0, D],
      [W, 0, D],
      [W, -0.75, D],
      [0, -0.75, D],
    ],
    sh(st.trim, -0.15)
  );
  q(
    a,
    [
      [W, 0, -T],
      [W, 0, D],
      [W, -0.75, D],
      [W, -0.75, -T],
    ],
    sh(st.trim, -0.32)
  );
  if (o.checker) {
    for (let z = 0, i = 0; z < D; z += 0.5, i++)
      for (let x = 0, j = 0; x < W; x += 0.5, j++)
        q(
          a,
          [
            [x, 0, z],
            [x + 0.5, 0, z],
            [x + 0.5, 0, z + 0.5],
            [x, 0, z + 0.5],
          ],
          (i + j) % 2 ? o.checker[0] : o.checker[1]
        );
  } else
    for (let z = 0, i = 0; z < D; z += 0.5, i++) {
      q(
        a,
        [
          [0, 0, z],
          [W, 0, z],
          [W, 0, z + 0.5],
          [0, 0, z + 0.5],
        ],
        [st.floor, sh(st.floor, 0.07), sh(st.floor, -0.05)][i % 3]
      );
      a.L([P(0, 0, z), P(W, 0, z)], 0.45, sh(st.floor, -0.28));
      for (let x = (i * 1.7) % 3; x < W; x += 3) a.L([P(x, 0, z), P(x, 0, z + 0.5)], 0.45, sh(st.floor, -0.28));
    }
  a.L([P(0, 0, D), P(W, 0, D)], 0.6, sh(st.floor, 0.2));
  a.L([P(W, 0, 0), P(W, 0, D)], 0.6, sh(st.floor, 0.1));
  if (o.rug) {
    const [r0, r1, z0, z1] = o.rug,
      rq = (i, c) =>
        q(
          a,
          [
            [r0 + i, 0, z0 + i],
            [r1 - i, 0, z0 + i],
            [r1 - i, 0, z1 - i],
            [r0 + i, 0, z1 - i],
          ],
          c
        );
    rq(0, st.rugB);
    rq(0.2, st.rug);
    rq(0.55, sh(st.rug, -0.15));
    rq(0.7, st.rug);
    const cx = (r0 + r1) / 2,
      cz = (z0 + z1) / 2,
      rr = Math.min(r1 - r0, z1 - z0) * 0.3,
      dia = f => [
        [cx - rr * f, 0, cz],
        [cx, 0, cz - rr * f],
        [cx + rr * f, 0, cz],
        [cx, 0, cz + rr * f],
      ];
    q(a, dia(1), st.rugB);
    q(a, dia(0.72), sh(st.rug, -0.2));
    q(a, dia(0.32), st.rugB);
    for (let x = r0 + 0.15; x < r1; x += 0.35) a.L([P(x, 0, z1), P(x, 0, z1 + 0.2)], 0.5, st.rugB);
    for (let z = z0 + 0.15; z < z1; z += 0.35) a.L([P(r1, 0, z), P(r1 + 0.2, 0, z)], 0.5, st.rugB);
  }
  /* walls */
  wz(a, 0, W, 0, RH, wc);
  wx(a, 0, D, 0, RH, sh(wc, -0.1));
  for (let x = 0.25; x < W; x += 1) wz(a, x, x + 0.5, 1.1, RH, wc2);
  for (let z = 0.25; z < D; z += 1) wx(a, z, z + 0.5, 1.1, RH, sh(wc2, -0.1));
  wz(a, 0, W, 0, 1.1, st.trim);
  wx(a, 0, D, 0, 1.1, sh(st.trim, -0.1));
  for (let x = 0.15; x < W - 0.5; x += 1) wz(a, x, x + 0.8, 0.18, 0.92, sh(st.trim, 0.14));
  for (let z = 0.15; z < D - 0.5; z += 1) wx(a, z, z + 0.8, 0.18, 0.92, sh(st.trim, 0.04));
  wz(a, 0, W, 1.1, 1.24, sh(st.rugB, -0.1));
  wx(a, 0, D, 1.1, 1.24, sh(st.rugB, -0.2));
  wz(a, 0, W, RH - 0.22, RH, sh(st.trim, 0.12));
  wx(a, 0, D, RH - 0.22, RH, sh(st.trim, 0.02));
  a.L([P(0, 0, 0), P(0, RH, 0)], 0.7, sh(wc, -0.35));
  wz(a, 0, W, 0, 0.12, sh(st.trim, -0.35));
  wx(a, 0, D, 0, 0.12, sh(st.trim, -0.4));
  q(
    a,
    [
      [-T, RH, -T],
      [W, RH, -T],
      [W, RH, 0],
      [0, RH, 0],
      [0, RH, D],
      [-T, RH, D],
    ],
    cap
  );
  q(
    a,
    [
      [-T, -0.75, D],
      [0, -0.75, D],
      [0, RH, D],
      [-T, RH, D],
    ],
    '#d8cebc'
  );
  q(
    a,
    [
      [W, -0.75, -T],
      [W, RH, -T],
      [W, RH, 0],
      [W, -0.75, 0],
    ],
    '#c4baa8'
  );
}
// #endregion
// #region the tavern hall
/* ---------- the tavern hall ---------- */
function isoPaintHall(st) {
  const v = ISOV.hall,
    K = isoKit(v),
    { P, q, box, disc, cyl, wz, wx, piece } = K,
    S = st,
    sh = pShade;
  const shell = isoPaintHallShell(v, K, P, q, box, wz, wx, S, sh);
  /* furniture cut into per-tile pieces so people sort in front of and behind it */
  return isoPaintHallFurniture(v, K, P, box, disc, cyl, piece, S, sh, shell);
}
/* part of isoPaintHall */
function isoPaintHallShell(v, K, P, q, box, wz, wx, S, sh) {
  const shell = hdPaint(256, 144, {
    draw: a => {
      isoShell(a, K, v, S, { rug: [3, 10.5, 3.4, 9.2] });
      /* back wall behind the bar: bottle shelves and the sign */
      wz(a, 0.3, 4.8, 1.3, 2.95, sh(S.trim, -0.25));
      const cols = ['#3a8a3a', '#8a2a2a', '#2a4a8a', '#c8902a', '#6a2a6a', '#d8d0c0', '#2a6a6a'];
      for (const y of [1.45, 2.2]) {
        wz(a, 0.3, 4.8, y, y + 0.08, sh(S.trim, 0.25));
        for (let i = 0, x = 0.45; x < 4.6; x += 0.3, i++) {
          const c = cols[(i * 3 + Math.round(y * 4)) % 7],
            h = 0.42 + (i % 3) * 0.1;
          wz(a, x, x + 0.18, y + 0.08, y + 0.08 + h, c);
          wz(a, x + 0.05, x + 0.13, y + 0.08 + h, y + 0.24 + h, c);
          wz(a, x + 0.02, x + 0.05, y + 0.14, y + h, '#f4eedc');
        }
      }
      wz(a, 0.4, 4.7, 3.0, 3.45, sh(S.trim, -0.35));
      wz(a, 0.5, 4.6, 3.06, 3.39, sh(S.trim, 0.18));
      /* arch with the stairs up */
      {
        const cx = 7,
          w = 1.7,
          h = 2.15,
          ar = ww => {
            const pts = [
              [cx - ww / 2, 0, 0],
              [cx - ww / 2, h, 0],
            ];
            for (let i = 0; i <= 12; i++) {
              const an = Math.PI - (i * Math.PI) / 12;
              pts.push([cx + (Math.cos(an) * ww) / 2, h + ((Math.sin(an) * ww) / 2) * 0.9, 0]);
            }
            pts.push([cx + ww / 2, 0, 0]);
            return pts;
          };
        q(a, ar(w + 0.35), sh(S.trim, -0.15));
        q(a, ar(w), '#1c1216');
        for (let i = 0; i < 6; i++)
          wz(a, cx - w / 2 + 0.05, cx + w / 2 - 0.05, i * 0.38, i * 0.38 + 0.1, sh(S.floor, -0.2 - i * 0.05));
      }
      /* piano, bench, a landscape above */
      wz(a, 9.3, 11.6, 1.9, 3.15, S.rugB);
      wz(a, 9.42, 11.48, 2.02, 3.03, '#4a6a8a');
      wz(a, 9.42, 11.48, 2.02, 2.45, '#3a5a3a');
      {
        const [x, y] = P(10.9, 2.75, 0);
        a.E(x, y, 2.4, 2.4, '#e8d8a0');
      }
      box(a, 9.1, 11.9, 0, 1.55, 0.05, 0.75, '#2a1a14', '#3a2418');
      box(a, 9.25, 11.75, 1.0, 1.1, 0.75, 1.05, '#3a2418');
      box(a, 9.35, 11.65, 0.96, 1.04, 0.75, 1.0, '#f4f0e6', '#f4f0e6');
      for (let x = 9.45; x < 11.6; x += 0.2) a.L([P(x, 1.04, 0.78), P(x, 1.04, 0.98)], 0.35, '#8a867a');
      for (let i = 0, x = 9.55; x < 11.5; x += 0.2, i++)
        if (i % 7 !== 2 && i % 7 !== 6) box(a, x, x + 0.09, 1.04, 1.08, 0.76, 0.88, '#1a1210', '#1a1210');
      box(a, 9.1, 11.9, 0, 0.98, 0.75, 0.9, '#2e1c14');
      box(a, 11.25, 11.33, 1.55, 2, 0.3, 0.38, S.rugB);
      for (const dx of [-0.25, 0, 0.25]) box(a, 11.27 + dx, 11.33 + dx, 2, 2.22, 0.32, 0.37, '#f4f0e6', '#ffffff');
      box(a, 9.6, 11.4, 0.45, 0.58, 1.25, 1.75, '#5a3424');
      for (const x of [9.7, 11.2]) box(a, x, x + 0.1, 0, 0.45, 1.3, 1.4, '#3a2014');
      for (const x of [9.7, 11.2]) box(a, x, x + 0.1, 0, 0.45, 1.6, 1.7, '#3a2014');
      /* left wall: window over the bar end, the stage and its drapes, the fireplace */
      wx(a, 0.9, 2.6, 1.6, 3.0, sh(S.trim, -0.2));
      wx(a, 1.02, 2.48, 1.72, 2.88, '#9ac8e8');
      wx(a, 1.02, 2.48, 2.35, 2.88, '#c8e4f4');
      wx(a, 1.72, 1.78, 1.72, 2.88, sh(S.trim, -0.2));
      wx(a, 0.75, 1.05, 1.5, 3.2, S.curt);
      wx(a, 2.45, 2.75, 1.5, 3.2, S.curt);
      wx(a, 3, 7, 0.4, 3.25, sh(S.curt, -0.35));
      {
        const [x, y] = P(0, 1.9, 5);
        a.E(x, y, 13, 9, sh(S.rugB, -0.1));
        a.E(x, y, 9, 6, sh(S.curt, -0.45));
      }
      for (let z = 3; z < 7; z += 0.4) wx(a, z, z + 0.18, 0.4, 3.3, sh(S.curt, 0.06));
      wx(a, 3, 3.7, 0.4, 3.4, S.curt);
      wx(a, 6.3, 7, 0.4, 3.4, S.curt);
      for (let z = 3; z < 7; z += 0.5) a.P([P(0, 3.4, z), P(0, 3.4, z + 0.5), P(0, 3.05, z + 0.25)], S.curt);
      wx(a, 3, 7, 3.35, 3.5, S.rugB);
      box(a, 0, 2.2, 0, 0.4, 3, 7, sh(S.floor, 0.15), sh(S.floor, 0.3));
      for (let z = 3.4; z < 7; z += 0.5) a.L([P(0, 0.4, z), P(2.2, 0.4, z)], 0.35, sh(S.floor, -0.05));
      wx(a, 7.8, 9.8, 0, 2.6, '#8a8278');
      for (let y = 0, i = 0; y < 2.5; y += 0.35, i++)
        for (let z = 7.8 + (i % 2 ? 0.3 : 0); z < 9.7; z += 0.6)
          a.L([P(0, y, z), P(0, y, Math.min(9.8, z + 0.55))], 0.35, '#5a544c');
      wx(a, 8.3, 9.3, 0, 1.35, '#1a1010');
      wx(a, 7.6, 10, 2.6, 2.8, sh(S.trim, 0.1));
      /* sconces */ for (const z of [2.9, 7.4]) wx(a, z - 0.06, z + 0.06, 2.2, 2.55, S.rugB);
      for (const x of [5.4, 8.6]) wz(a, x - 0.06, x + 0.06, 2.2, 2.55, S.rugB);
      /* doormat at the open front */ q(
        a,
        [
          [4.2, 0, 9.1],
          [5.8, 0, 9.1],
          [5.8, 0, 9.85],
          [4.2, 0, 9.85],
        ],
        sh(S.rug, -0.25)
      );
      q(
        a,
        [
          [4.35, 0, 9.22],
          [5.65, 0, 9.22],
          [5.65, 0, 9.73],
          [4.35, 0, 9.73],
        ],
        sh(S.rugB, -0.2)
      );
    },
  });
  return shell;
}
/* part of isoPaintHall */
function isoPaintHallFurniture(v, K, P, box, disc, cyl, piece, S, sh, shell) {
  for (let i = 0; i < 5; i++)
    piece(i + 0.5 + 1.5, a => {
      box(a, i, i + 1, 0, 0.95, 1, 1.85, '#7a4a24', '#c8904a');
      box(a, i, i + 1, 0.12, 0.8, 1.85, 1.87, '#8e5a2e', '#8e5a2e');
      box(a, i, i + 1, 0.92, 1.04, 0.95, 1.95, '#9a6232', '#e0a860');
      a.L([P(i, 0.25, 2.0), P(i + 1, 0.25, 2.0)], 0.8, '#e0b048');
      if (i === 4) {
        box(a, 4.88, 5, 0, 1.04, 0.95, 1.95, '#7a4a24', '#e0a860');
      }
      if (i === 0 || i === 2 || i === 4) box(a, i + 0.35, i + 0.55, 1.04, 1.32, 1.25, 1.45, '#d8b048', '#f4e4a0');
      if (i === 1) box(a, i + 0.4, i + 0.6, 1.04, 1.24, 1.3, 1.5, '#b0a890', '#e8e0d0');
      if (i === 3) {
        cyl(a, i + 0.5, 1.35, 0.22, 1.04, 1.6, '#8a5a2a');
      }
    });
  for (const [gx, gy] of HALL_TABLES) {
    const x = gx - 0.5,
      z = gy - 0.5;
    piece(x + z, a => {
      for (const [dx, dz] of [
        [-0.4, 0],
        [0, -0.4],
      ]) {
        const cx = x + dx,
          cz = z + dz;
        box(a, cx - 0.16, cx + 0.16, 0, 0.45, cz - 0.16, cz + 0.16, '#5a3418', '#7a4a24');
        if (dx) box(a, cx - 0.16, cx - 0.08, 0.45, 1.0, cz - 0.16, cz + 0.16, '#6a3a1c');
        else box(a, cx - 0.16, cx + 0.16, 0.45, 1.0, cz - 0.16, cz - 0.08, '#6a3a1c');
      }
      cyl(a, x, z, 0.06, 0, 0.72, '#3a2010');
      disc(a, x, 0.72, z, 0.42, '#5a3418');
      disc(a, x, 0.76, z, 0.4, '#f0e8d8');
      disc(a, x, 0.77, z, 0.24, '#e0d4bc');
      box(a, x - 0.03, x + 0.03, 0.77, 0.98, z - 0.03, z + 0.03, '#f4f0e6', '#ffffff');
      cyl(a, x + 0.18, z + 0.08, 0.07, 0.77, 0.92, '#c8902a', '#f4e4a0');
      cyl(a, x - 0.12, z + 0.2, 0.07, 0.77, 0.92, '#c8902a', '#f4e4a0');
      for (const [dx, dz] of [
        [0.42, 0],
        [0, 0.42],
      ]) {
        const cx = x + dx,
          cz = z + dz;
        box(a, cx - 0.16, cx + 0.16, 0, 0.45, cz - 0.16, cz + 0.16, '#5a3418', '#7a4a24');
      }
    });
  }
  for (const i of [0, 1])
    piece(10 + i + 0.5 + 8.5, a => {
      const x0 = 10 + i,
        x1 = 11 + i;
      box(a, x0, x1, 0, 0.95, 8.05, 8.95, '#6a3a1c', '#c8904a');
      box(a, x0, x1, 0.15, 0.8, 8.95, 8.97, '#7a4a24', '#7a4a24');
      box(a, x0 - (i ? 0 : 0.04), x1 + (i ? 0.04 : 0), 0.92, 1.02, 8, 9, '#9a6232', '#e0a860');
      if (!i) {
        box(a, 10.2, 10.7, 1.02, 1.06, 8.3, 8.7, '#d8d0c0', '#f4f0e6');
        a.L([P(10.45, 1.06, 8.32), P(10.45, 1.06, 8.68)], 0.3, '#8a7a6a');
      } else {
        disc(a, 11.3, 1.04, 8.6, 0.1, '#e0b048');
        box(a, 11.27, 11.33, 1.04, 1.16, 8.57, 8.63, '#e0b048');
        box(a, 11.6, 11.66, 1.02, 1.5, 8.3, 8.36, '#3a3028');
        box(a, 11.48, 11.78, 1.5, 1.7, 8.2, 8.46, '#e8c050', '#f8e078');
      }
    });
  piece(9.3, a => {
    box(a, 0, 0.55, 0, 0.25, 8, 9.6, '#6a625a', '#8a8278');
    box(a, 0, 0.3, 2.6, 2.75, 7.7, 10.1, sh(S.trim, -0.1), sh(S.trim, 0.15));
  });
  piece(11.5 + 4.5, a => {
    cyl(a, 11.5, 4.5, 0.26, 0, 0.48, '#a8582a');
    for (let i = 0; i < 10; i++) {
      const an = i * 0.63,
        [px, py] = P(11.5 + Math.cos(an) * 0.22, 0.75 + (i % 3) * 0.2, 4.5 + Math.sin(an) * 0.22);
      a.E(px, py, 3, 1.7, i % 2 ? '#3a8a3a' : '#2a6a2a', an);
    }
  });
  return { shell, pieces: K.pieces, v };
}
// #endregion
// #region the guest room upstairs
/* ---------- the guest room upstairs ---------- */
const QUILT_C = ['#c8302a', '#3a6ac8', '#e8e8f0', '#2a2a3a', '#8a4ac8'];
function isoPaintRoom(st) {
  const v = ISOV.room,
    K = isoKit(v),
    { P, q, box, disc, cyl, wz, wx, piece } = K,
    S = st,
    sh = pShade;
  const shell = hdPaint(256, 144, {
    draw: a => {
      isoShell(a, K, v, S, { rug: [1.8, 8.6, 3, 6.4], wall: st.room, wall2: pShade(st.room, 0.1) });
      wx(a, 4.6, 6.4, 1.5, 3.0, sh(S.trim, -0.2));
      wx(a, 4.72, 6.28, 1.62, 2.88, '#9ac8e8');
      wx(a, 4.72, 6.28, 2.3, 2.88, '#c8e4f4');
      wx(a, 5.47, 5.53, 1.62, 2.88, sh(S.trim, -0.2));
      wx(a, 4.4, 4.75, 1.4, 3.2, S.curt);
      wx(a, 6.25, 6.6, 1.4, 3.2, S.curt);
      wz(a, 3.9, 6.1, 1.9, 3.05, S.rugB);
      wz(a, 4.02, 5.98, 2.02, 2.93, '#2a3a6a');
      for (let i = 0; i < 8; i++) {
        const [x, y] = P(4.2 + i * 0.22, 2.2 + ((i * 7) % 5) * 0.12, 0);
        a.R(x, y, 0.7, 0.7, '#f4f0c0');
      }
      {
        const [x, y] = P(5.6, 2.7, 0);
        a.E(x, y, 2, 2, '#f4f0c0');
      }
      for (const x of [2, 8]) wz(a, x - 0.06, x + 0.06, 2.2, 2.55, S.rugB);
      for (const z of [2.4, 6.6]) wx(a, z - 0.06, z + 0.06, 2.2, 2.55, S.rugB);
      q(
        a,
        [
          [4.2, 0, 6.2],
          [5.8, 0, 6.2],
          [5.8, 0, 6.9],
          [4.2, 0, 6.9],
        ],
        '#1a1214'
      );
      for (let i = 0; i < 3; i++)
        q(
          a,
          [
            [4.25, 0, 6.25 + i * 0.22],
            [5.75, 0, 6.25 + i * 0.22],
            [5.75, 0, 6.35 + i * 0.22],
            [4.25, 0, 6.35 + i * 0.22],
          ],
          sh(S.floor, -0.25 - i * 0.08)
        );
    },
  });
  ROOM_BEDS.forEach((gx, i) => {
    const x0 = gx - 1,
      x1 = gx,
      qc = QUILT_C[i];
    piece(x0 + 0.5 + 0.3, a => {
      box(a, x0 + 0.02, x1 - 0.02, 0, 1.3, 0, 0.12, '#6a3a1c', '#7a4a24');
      for (let j = 0; j < 3; j++) box(a, x0 + 0.15 + j * 0.27, x0 + 0.3 + j * 0.27, 0.6, 1.15, 0.12, 0.13, '#8a5a2a');
      box(a, x0 + 0.06, x1 - 0.06, 0, 0.48, 0.12, 1.95, '#5a3418', '#6a3a1c');
      box(a, x0 + 0.08, x1 - 0.08, 0.48, 0.6, 0.12, 1.92, '#e8e4d8', '#f4f0e6');
      box(a, x0 + 0.15, x1 - 0.15, 0.6, 0.74, 0.18, 0.55, '#e8e8f0', '#ffffff');
    });
    piece(x0 + 0.5 + 1.5, a => {
      box(a, x0 + 0.07, x1 - 0.07, 0.5, 0.7, 0.62, 1.94, sh(qc, -0.15), qc);
      box(a, x0 + 0.07, x1 - 0.07, 0.5, 0.71, 0.62, 0.85, sh(qc, 0.05), sh(qc, 0.22));
      for (let z = 1.05; z < 1.9; z += 0.28) a.L([P(x0 + 0.07, 0.71, z), P(x1 - 0.07, 0.71, z)], 0.3, sh(qc, -0.12));
      box(a, x0 + 0.02, x1 - 0.02, 0, 0.78, 1.95, 2.05, '#6a3a1c', '#7a4a24');
      box(a, x0, x0 + 0.1, 0, 0.95, 1.93, 2.07, '#5a3418');
      box(a, x1 - 0.1, x1, 0, 0.95, 1.93, 2.07, '#5a3418');
    });
  });
  for (const gx of [2, 4, 6, 8]) {
    const x = gx - 0.5;
    piece(x + 0.4, a => {
      box(a, x - 0.32, x + 0.32, 0, 0.6, 0.06, 0.7, '#6a3a1c', '#8a5a2a');
      box(a, x - 0.04, x + 0.04, 0.6, 0.85, 0.35, 0.43, S.rugB);
      const [lx, ly] = P(x, 0.98, 0.39);
      a.P(
        [
          [lx - 2.2, ly + 1.8],
          [lx + 2.2, ly + 1.8],
          [lx + 1.2, ly - 1.4],
          [lx - 1.2, ly - 1.4],
        ],
        '#f8e0a0'
      );
    });
  }
  piece(0.4 + 4, a => {
    box(a, 0, 0.75, 0, 2.7, 3.05, 4.95, '#6a3a1c', '#7a4a24');
    box(a, 0.75, 0.77, 0.2, 2.5, 3.15, 3.95, '#7a4a24', '#7a4a24');
    box(a, 0.75, 0.77, 0.2, 2.5, 4.05, 4.85, '#7a4a24', '#7a4a24');
    box(a, 0.77, 0.82, 1.2, 1.4, 3.85, 3.9, S.rugB);
    box(a, 0.77, 0.82, 1.2, 1.4, 4.1, 4.15, S.rugB);
  });
  piece(9.5 + 3.5, a => {
    cyl(a, 9.5, 3.5, 0.26, 0, 0.48, '#a8582a');
    for (let i = 0; i < 10; i++) {
      const an = i * 0.63,
        [px, py] = P(9.5 + Math.cos(an) * 0.22, 0.75 + (i % 3) * 0.2, 3.5 + Math.sin(an) * 0.22);
      a.E(px, py, 3, 1.7, i % 2 ? '#3a8a3a' : '#2a6a2a', an);
    }
  });
  return { shell, pieces: K.pieces, v };
}
// #endregion
// #region maps
/* ---------- maps ---------- */
function makeInn(town, back) {
  const st = INN_STYLE[town] || INN_STYLE.village,
    id = 'inn_' + town,
    rid = 'innr_' + town;
  const H = {
    id,
    inn: true,
    iso: 'hall',
    town,
    name: st.name,
    w: 14,
    h: 12,
    parent: town,
    parentPos: back,
    entry: { x: 5 * CT + 16, y: 10 * CT + 8 },
    hello: `${st.name}. Warm light, a crackling fire, and the clink of mugs.`,
    leave: 'Step outside',
    rooms: [
      { n: st.name + ' · Bar', x0: 1, y0: 1, x1: 6, y1: 3 },
      { n: st.name + ' · Stage', x0: 1, y0: 4, x1: 2, y1: 7 },
      { n: st.name + ' · Hall', x0: 0, y0: 0, x1: 13, y1: 11 },
    ],
    links: { '7,1': { to: rid, x: 5, y: 7 }, '8,1': { to: rid, x: 5, y: 7 } },
    build() {
      return isoHallGrid();
    },
    npcs: isoHallNpcs(town),
    onEnter() {
      H.isoArt = isoPaintHall(st);
    },
  };
  const R = {
    id: rid,
    inn: true,
    iso: 'room',
    town,
    name: st.name + ' · Guest Room',
    w: 12,
    h: 9,
    parent: town,
    parentPos: back,
    entry: { x: 5 * CT + 8, y: 7 * CT + 8 },
    hello: 'Upstairs: five beds, fresh sheets, and a window over the street.',
    leave: 'Step outside',
    rooms: [{ n: st.name + ' · Guest Room', x0: 0, y0: 0, x1: 11, y1: 8 }],
    links: { '5,8': { to: id, x: 7, y: 2 }, '6,8': { to: id, x: 7, y: 2 } },
    build() {
      return isoRoomGrid();
    },
    npcs: [
      {
        x: 6,
        y: 4,
        spr: 'maid',
        wander: [2, 3, 9, 6],
        talk: () => [
          `Maid: ${pick(['Fresh sheets on every bed. Five beds, five sets.', 'Mind the wardrobe door, it sticks.', 'Rent a room at the desk downstairs, then the beds are yours.'])}`,
        ],
      },
    ],
    onEnter() {
      R.isoArt = isoPaintRoom(st);
    },
  };
  MAPS[id] = H;
  MAPS[rid] = R;
  return H;
}
function isoHallNpcs(town) {
  const L = innNpcs(town),
    at = { barkeep: [3, 1], clerk: [12, 8], bard: [1, 5], pianist: [11, 2], drunk: [3, 10] },
    seq = [
      [2, 3],
      [5, 3],
      [10, 5],
      [7, 8],
    ],
    out = [];
  let k = 0;
  for (const n of L) {
    if (n.spr === 'maid') continue;
    if (n.wander) {
      if (n.spr === 'dancer') {
        n.x = 5;
        n.y = 6;
        n.wander = [3, 6, 8, 7];
      } else {
        n.x = 10;
        n.y = 10;
        n.wander = [8, 10, 12, 10];
      }
    } else if (at[n.spr]) {
      [n.x, n.y] = at[n.spr];
    } else {
      [n.x, n.y] = seq[k++ % seq.length];
    }
    out.push(n);
  }
  return out;
}
hook(
  'ensureMap',
  'v3.187: maps',
  em0 =>
    function (id) {
      if (id && !MAPS[id] && /^innr?_/.test(id)) {
        makeInn(id.replace(/^innr?_/, ''), null);
      }
      return em0(id);
    }
);
// #endregion
// #region drawing
/* ---------- drawing ---------- */
function isoPerson(c, v, spr, X, Y, Z, o) {
  let r;
  if (spr && spr._sit && !(o && o.lie)) r = isoPartySeated(c, v, spr, X, Y, Z, o); /* v3.251 */
  else {
    r = isoPersonLifted(c, v, spr, X, Y, Z, o);
    isoMissileCharge(c, v, spr, X, Z, o, r); /* v3.251 */
  }
  /* v3.253: note where each hero stands on screen, for their speech bubbles */
  try {
    if (spr && r) PTY_SCR.set(spr, { x: r[0], y: r[1] - 15 * (v.s || 1), t: S.t });
  } catch (e) {
    errNote(e, 'f3150');
  }
  return r;
}
/* v3.244: while the hero jumps, the figure is drawn raised */
function isoPersonLifted(c, v, spr, X, Y, Z, o) {
  const h = o && o.pose && !S.sitting ? jumpH() : 0;
  if (!h) return isoPersonPosed(c, v, spr, X, Y, Z, o);
  const s = (v && v.s) || 1;
  c.save();
  c.translate(0, -h * s * 0.9);
  const r = isoPersonPosed(c, v, spr, X, Y, Z, o);
  c.restore();
  return r;
}
/* v3.240: the hero sitting on a chair or bench (S.sitting), or lying on a bed */
function isoPersonPosed(c, v, spr, X, Y, Z, o) {
  const Q = S.sitting;
  if (Q && o && o.pose)
    return Q.lie ? isoPersonDrawn(c, v, spr, X, Q.y, Z - 0.08, { lie: true }) : drawSeatedHero(c, v, spr, X, Y, Z, o);
  return isoPersonDrawn(c, v, spr, X, Y, Z, o);
}
/* animals have their own hand-drawn pictures; everyone else is a figure */
function isoPersonDrawn(c, v, spr, X, Y, Z, o) {
  if (spr && spr.hrAni) return drawIsoAnimal(c, v, spr, X, Y, Z, o); /* v3.203 */
  if (spr && spr.hrHen) return drawIsoHen(c, v, spr, X, Y, Z, o); /* v3.202 */
  return isoFigure(c, v, spr, X, Y, Z, o);
}
/* a figure standing in a painted room: its shadow, then the sprite scaled to the room (lying down if o.lie) */
function isoFigure(c, v, spr, X, Y, Z, o) {
  const s = (spr.map && spr.map.length < 15 && !(o && o.lie) ? 15 / spr.map.length : 1) * (v.s || 1),
    [px, py] = isoP(v, X, Y, Z);
  c.fillStyle = 'rgba(16,8,8,.3)';
  c.beginPath();
  c.ellipse(px, py, 4.5 * (v.s || 1), 1.8 * (v.s || 1), 0, 0, 7);
  c.fill();
  c.save();
  c.translate(px, py);
  if (s !== 1) c.scale(s, s);
  if (!(
    o &&
    o.pose &&
    spr.hrKey &&
    HR.on &&
    typeof hrDrawPose === 'function' &&
    hrDrawPose(c, spr, 0, 0, o.pose.v, o.pose.st, o.flip)
  ))
    drawSprite(c, spr, 0, 0, o || {});
  c.restore();
  return [px, py];
}
function isoRender() {
  const A = IM.isoArt;
  if (!A) return;
  const { c, t, st, hall, P, flame } = isoRenderRoom(A);
  isoRenderFlames(c, t, st, hall, P, flame);
}
/* part of isoRender */
function isoRenderRoom(A) {
  const v = A.v,
    c = ctx,
    t = S.t,
    n = isNight(),
    st = INN_STYLE[IM.town] || INN_STYLE.village,
    hall = IM.iso === 'hall',
    P = (X, Y, Z) => isoP(v, X, Y, Z);
  c.save();
  c.imageSmoothingEnabled = false;
  c.drawImage(hrEnsure(A.shell), 0, 0, W, H);
  const onStage = (X, Z) => hall && X < 2.2 && Z > 3 && Z < 7,
    lift = (spr, X, Z) => (onStage(X, Z) ? 0.4 : 0);
  const items = A.pieces.map(p => ({ z: p.z, f: () => c.drawImage(hrEnsure(p.cv), p.x, p.y, p.w, p.h) }));
  for (const q of NPCS) {
    if (q.when && !q.when()) continue;
    const X = q.x - 0.5 + (q.ox || 0) / CT,
      Z = q.y - 0.5 + (q.oy || 0) / CT;
    items.push({
      z: X + Z + 0.05,
      f: () => {
        if (q.sleep) {
          const [px, py] = isoPerson(c, v, NPCSPR[q.spr], X, 0, Z, { lie: true });
          fishText(c, 'z', px + 5 + Math.sin(t * 2), py - 9 - ((t * 6) % 5), 9, '#e8e8f0');
        } else isoPerson(c, v, NPCSPR[q.spr], X, lift(0, X, Z), Z, { flip: q.face > 0 });
      },
    });
  }
  const p = S.cpos,
    lead = S.flags.solo ? thief() : S.heroes.find(h => !h.ko) || S.heroes[0],
    w = S.world,
    PX = p.x / CT - 1,
    PZ = p.y / CT - 1;
  if (!S.resting)
    items.push({
      z: PX + PZ + 0.05,
      f: () => {
        const [px, py] = isoPerson(c, v, heroSpr(lead), PX, lift(0, PX, PZ), PZ, {
          flip: w.face > 0,
          pose: heroPoseOf(w),
        });
        S.pScreen = { x: px, y: py - 8 };
        S.pRaw = S.pScreen;
        const top = stage.classList.contains('msgTop');
        if (!top && py > H * 0.62) stage.classList.add('msgTop');
        else if (top && py < H * 0.5) stage.classList.remove('msgTop');
      },
    });
  if (!hall && S.resting)
    S.heroes.slice(0, 5).forEach((h, i) => {
      const x = ROOM_BEDS[i] - 0.5;
      items.push({
        z: x + 0.6,
        f: () => {
          const sp = heroSpr(h),
            hh = sp.map.length,
            [px, py] = P(x, 0.72, 0.36);
          c.save();
          c.beginPath();
          c.rect(px - 9, py - 14, 18, 15);
          c.clip();
          c.translate(px, py + hh * 0.6);
          drawSprite(c, sp, 0, 0, {});
          c.restore();
          fishText(c, 'z', px + 5 + Math.sin(t * 2 + i), py - 8 - ((t * 6 + i * 3) % 6), 9, '#e8e8f0');
        },
      });
    });
  items.sort((a, b) => a.z - b.z).forEach(i => i.f());
  const glow = (X, Y, Z, r, al) => {
    const [px, py] = P(X, Y, Z),
      R = r * (1 + Math.sin(t * 7 + X * 3 + Z) * 0.05),
      g = c.createRadialGradient(px, py, 0, px, py, R);
    g.addColorStop(0, `rgba(255,196,110,${al * (n ? 1.6 : 1)})`);
    g.addColorStop(1, 'rgba(255,196,110,0)');
    c.fillStyle = g;
    c.fillRect(px - R, py - R, R * 2, R * 2);
  };
  const flame = (X, Y, Z, s = 1) => {
    const [px, py] = P(X, Y, Z),
      f = Math.sin(t * 11 + X * 5 + Z * 3) * 0.25;
    c.fillStyle = '#ff9a2a';
    c.beginPath();
    c.ellipse(px, py - 1 * s, 0.7 * s, (1.4 + f) * s, 0, 0, 7);
    c.fill();
    c.fillStyle = '#ffe88a';
    c.beginPath();
    c.ellipse(px, py - 0.6 * s, 0.35 * s, (0.8 + f * 0.5) * s, 0, 0, 7);
    c.fill();
  };
  c.globalCompositeOperation = 'lighter';
  if (hall) {
    glow(0, 2.5, 2.9, 16, 0.13);
    glow(0, 2.5, 7.4, 16, 0.13);
    glow(5.4, 2.5, 0, 16, 0.13);
    glow(8.6, 2.5, 0, 16, 0.13);
    glow(11.3, 2.2, 0.35, 12, 0.16);
    glow(0.3, 0.7, 8.8, 30, 0.24);
    glow(11.6, 1.6, 8.3, 10, 0.16);
    for (const [gx, gy] of HALL_TABLES) glow(gx - 0.5, 1, gy - 0.5, 13, 0.17);
  } else {
    for (const x of [2, 8]) glow(x, 2.5, 0, 14, 0.13);
    for (const z of [2.4, 6.6]) glow(0, 2.5, z, 14, 0.13);
    for (const gx of [2, 4, 6, 8]) glow(gx - 0.5, 1, 0.39, 12, 0.2);
  }
  c.globalCompositeOperation = 'source-over';
  return { c, t, st, hall, P, flame };
}
/* part of isoRender */
function isoRenderFlames(c, t, st, hall, P, flame) {
  if (hall) {
    for (const [gx, gy] of HALL_TABLES) flame(gx - 0.5, 0.98, gy - 0.5);
    for (const dx of [-0.25, 0, 0.25]) flame(11.3 + dx, 2.22, 0.35, 0.7);
    for (const z of [2.9, 7.4]) flame(0.08, 2.6, z);
    for (const x of [5.4, 8.6]) flame(x, 2.6, 0.08);
    for (let i = 0; i < 5; i++) {
      const z = 8.4 + i * 0.2,
        [fx, fy] = P(0.05, 0.05, z),
        h = 3.2 + Math.sin(t * 9 + i * 1.7) * 1.2 + (i % 2);
      c.fillStyle = i % 2 ? '#ff7a2a' : '#ffa83a';
      c.beginPath();
      c.moveTo(fx - 1, fy);
      c.quadraticCurveTo(fx + Math.sin(t * 6 + i) * 0.8, fy - h * 0.6, fx, fy - h);
      c.quadraticCurveTo(fx + 0.8, fy - h * 0.5, fx + 1, fy);
      c.fill();
    }
    {
      const [fx, fy] = P(0.05, 0.15, 8.8);
      c.fillStyle = '#fff3a0';
      c.beginPath();
      c.ellipse(fx, fy - 0.6, 1.8, 0.8, 0, 0, 7);
      c.fill();
      for (let k = 0; k < 3; k++) {
        const pp = (t * 0.8 + k * 0.33) % 1;
        c.fillStyle = `rgba(255,170,60,${1 - pp})`;
        c.fillRect(fx - 1.5 + k * 1.5, fy - 3 - pp * 10, 0.5, 0.5);
      }
    }
    for (let z = 3.3; z < 7; z += 0.75) {
      const [x, y] = P(2.22, 0.22, z);
      c.fillStyle = `rgba(255,243,196,${0.55 + Math.sin(t * 3 + z) * 0.25})`;
      c.beginPath();
      c.ellipse(x, y, 0.8, 0.5, 0, 0, 7);
      c.fill();
    }
    const note = (X, Y, Z, k, col) => {
      const [x, y] = P(X, Y, Z),
        pp = (t * 0.5 + k * 0.31) % 1,
        nx = x + pp * 7 + Math.sin(t * 2 + k) * 2,
        ny = y - pp * 12;
      c.globalAlpha = 1 - pp;
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(nx, ny, 1, 0.75, -0.4, 0, 7);
      c.fill();
      c.fillRect(nx + 0.6, ny - 4, 0.4, 4);
      c.fillRect(nx + 0.6, ny - 4, 1.6, 0.5);
      c.globalAlpha = 1;
    };
    for (let k = 0; k < 3; k++) note(0.5, 2.4, 4.5, k, '#ffe08a');
    if (NPCS.some(q => q.spr === 'pianist' && (!q.when || q.when())))
      for (let k = 0; k < 3; k++) note(10.5, 2.4, 0.5, k + 5, '#c8e0ff');
    {
      const [sx, sy] = P(2.55, 3.23, 0);
      c.save();
      c.translate(sx, sy);
      c.transform(1, ISO_B / ISO_A, 0, 1, 0, 0);
      fishText(c, st.name.toUpperCase(), 0, 0, 7, '#ffd34a', 'center');
      c.restore();
    }
  } else
    for (const gx of [2, 4, 6, 8]) {
    }
  c.restore();
  S.camOff = { x: 0, y: 0 };
}
{
  layer('castleRender', 'iso@11780', function (crI) {
    const __A = Array.prototype.slice.call(arguments, 1);
    if (IM && IM.iso && IM.isoArt) {
      isoRender();
      return;
    }
    return crI.apply(this, __A);
  });
}
// #endregion
// #region steering is by screen direction: up on screen is up-and-back into the room
/* steering is by screen direction: up on screen is up-and-back into the room */
/* (v3.187) in a painted (isometric) room, up on the screen is up: the keys or the stick are turned into grid
   directions for the walk; moving diagonally into something you can use counts as bumping into it */
function isoSteer(dt) {
  if (!(IM && (IM.iso || IM.isoHome))) return castleWalk(dt);
  let sx = 0,
    sy = 0;
  if (keys.arrowleft || keys.a) sx -= 1;
  if (keys.arrowright || keys.d) sx += 1;
  if (keys.arrowup || keys.w) sy -= 1;
  if (keys.arrowdown || keys.s) sy += 1;
  sx *= ISO_A;
  sy *= ISO_B;
  if (steer) {
    const L = Math.hypot(steer.x, steer.y);
    if (L > 5) {
      sx = steer.x / L;
      sy = steer.y / L;
    }
  }
  if (!sx && !sy) return castleWalk(dt);
  if (Math.abs(sy) > 0.01) S.world.view = sy < 0 ? 'b' : 'f';
  const gx = sx / (2 * ISO_A) + sy / (2 * ISO_B),
    gz = -sx / (2 * ISO_A) + sy / (2 * ISO_B),
    ks = ['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'a', 'd', 'w', 's'],
    saved = ks.map(k => keys[k]),
    st0 = steer;
  ks.forEach(k => (keys[k] = false));
  steer = { x: gx * 1000, y: gz * 1000 };
  const p = S.cpos,
    x0 = p.x,
    y0 = p.y,
    id0 = IM.id;
  try {
    castleWalk(dt);
    /* moving diagonally on the grid: if one axis is blocked by something you can use, that counts as bumping into it */
    if (IM.id === id0 && !S.dlg && !S.paused && S.scene === 'castle') {
      const L = Math.hypot(gx, gz),
        ux = gx / L,
        uz = gz / L,
        cands = [];
      if (Math.abs(ux) > 0.3 && Math.abs(p.x - x0) < 0.01) cands.push([Math.sign(ux), 0]);
      if (Math.abs(uz) > 0.3 && Math.abs(p.y - y0) < 0.01) cands.push([0, Math.sign(uz)]);
      for (const [dx, dy] of cands) {
        const tx = Math.floor((p.x + dx * 9) / CT),
          ty = Math.floor((p.y + dy * 9) / CT);
        if (tx === Math.floor(p.x / CT) && ty === Math.floor(p.y / CT)) continue;
        const ch = CASTLE[ty] && CASTLE[ty][tx];
        if (npcAt(tx, ty) || 'LcCBbQqKwdJMXZ@_&[]'.includes(ch) || BUMP_EXTRA.has(ch)) {
          const key = tx + ',' + ty;
          if (key !== bumpKey || bumpT > 1.4) {
            bumpKey = key;
            bumpT = 0;
            S.world.moving = false;
            S.hdir = [dx, dy];
            interact(tx, ty);
          }
          break;
        }
      }
    }
  } finally {
    ks.forEach((k, i) => (keys[k] = saved[i]));
    steer = st0;
    if (Math.abs(sx) > 0.2) S.world.face = sx > 0 ? 1 : -1;
  }
}
// #endregion
// #region rest: wake upstairs in the guest room
/* rest: wake upstairs in the guest room */
{
  const irC = innRest;
  innRest = async function () {
    const inn = IM && IM.iso,
      g0 = S.gil;
    const r = await irC.apply(this, arguments);
    if (inn && IM && IM.iso && S.gil < g0 && !S.flags.solo) {
      const rid = 'innr_' + IM.town,
        pos = { x: 5 * CT + 8, y: 4 * CT + 8 };
      if (IM.id === rid) {
        S.cpos = pos;
      } else {
        const h = MAPS[rid].hello;
        MAPS[rid].hello = 'You wake upstairs in the guest room. HP and MP fully restored.';
        enterInterior(rid, pos);
        MAPS[rid].hello = h;
      }
    }
    return r;
  };
}
// #endregion
