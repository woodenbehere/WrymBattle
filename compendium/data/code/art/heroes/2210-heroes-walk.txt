/* ================= v3.189: heroes walk — step frames for every hero, and hand-drawn back views for walking up into a room ================= */
const HR_BACK = {
  fighter(a, P, prom) {
    const [L, R] = P._lift || [0, 0],
      s = P.s,
      S1 = pShade(s, -0.18),
      hm = P.h,
      hmH = pShade(hm, 0.3),
      hmD = P.H || pShade(hm, -0.35),
      g = P.g,
      G1 = pShade(g, 0.35),
      gd = pShade(g, -0.3),
      k = P.k,
      kd = pShade(k, -0.4),
      b = P.b,
      B1 = pShade(b, 0.18),
      bd = P.d || pShade(b, -0.35);
    const ar = prom ? P.a : b,
      arH = pShade(ar, 0.22),
      arD = prom ? P.A || pShade(ar, -0.3) : bd,
      leg = prom ? P.a : pShade(b, -0.12),
      c = P.c || '#b8323a';
    /* calves and boot heels */ a.rect(10, 32, 5, 7 - L, leg);
    a.rect(14, 32, 1, 7 - L, pShade(leg, -0.2));
    a.rect(18, 32, 5, 7 - R, leg);
    a.rect(18, 32, 1, 7 - R, pShade(leg, 0.12));
    for (const [x, d] of [
      [9, L],
      [17, R],
    ]) {
      a.rect(x, 38 - d, 6, 4, k);
      a.rect(x, 38 - d, 6, 1, pShade(k, 0.2));
      a.rect(x, 41 - d, 6, 1, kd);
      a.rect(x + 4, 38 - d, 2, 4, kd);
    }
    /* back plate */ a.poly(
      [
        [8, 22],
        [24, 22],
        [25, 33],
        [7, 33],
      ],
      ar
    );
    a.poly(
      [
        [8, 22],
        [11, 22],
        [10, 33],
        [7, 33],
      ],
      arH
    );
    a.poly(
      [
        [21, 22],
        [24, 22],
        [25, 33],
        [22, 33],
      ],
      arD
    );
    a.line(16, 23, 16, 30, pShade(ar, -0.25));
    if (!prom) {
      a.line(22, 23, 9, 31, '#6a4428');
      a.line(23, 23, 10, 31, '#8a5a32');
      a.rect(17, 25, 3, 4, '#5b3b24');
      a.rect(17, 25, 3, 1, '#7a5230');
    }
    a.rect(7, 31, 19, 2, prom ? gd : '#5b3b24');
    a.rect(19, 31, 3, 2, g);
    /* arms: the sword hand on the left, the other hanging */ a.poly(
      [
        [6, 24],
        [10, 25],
        [7, 30],
        [3, 29],
      ],
      prom ? P.a : b
    );
    a.rect(23, 25, 4, 6, prom ? arD : b);
    a.rect(23, 30, 4, 3, s);
    a.px(23, 32, S1);
    for (let y = 7; y < 26; y++) {
      a.px(2, y, '#8a96a2');
      a.px(3, y, '#f4f8fc');
      a.px(4, y, '#b8c2cc');
    }
    a.px(3, 6, '#f4f8fc');
    a.px(3, 5, '#c8d2dc');
    a.rect(0, 26, 8, 1, g);
    a.px(0, 26, G1);
    a.px(7, 26, gd);
    a.rect(2, 27, 4, 3, s);
    a.px(2, 29, S1);
    a.rect(3, 30, 2, 1, '#5b3b24');
    a.rect(3, 31, 2, 1, g);
    /* a long cape for the paladin */ if (prom) {
      a.poly(
        [
          [8, 21],
          [24, 21],
          [27, 37 - Math.max(L, R)],
          [5, 37 - Math.max(L, R)],
        ],
        c,
        'c'
      );
      a.poly(
        [
          [20, 21],
          [24, 21],
          [27, 37],
          [22, 37],
        ],
        pShade(c, -0.28),
        'c'
      );
      a.poly(
        [
          [8, 21],
          [11, 21],
          [8, 37],
          [5, 37],
        ],
        pShade(c, 0.15),
        'c'
      );
      for (const x of [13, 18]) a.line(x, 24, x + (x > 15 ? 1 : -1), 36, pShade(c, -0.18));
      a.rect(8, 21, 16, 2, pShade(c, -0.35), 'c');
      a.ell(8, 20, 11, 23, g);
      a.ell(21, 20, 24, 23, g);
    }
    /* pauldrons */ const pc = prom ? P.a : bd;
    a.ell(5, 20, 12, 26, pc);
    a.ell(6, 20, 11, 23, pShade(pc, 0.22));
    a.ell(20, 20, 27, 26, pc);
    a.ell(21, 20, 26, 22, pShade(pc, 0.15));
    a.rect(20, 25, 8, 1, pShade(pc, -0.3));
    /* the back of the helmet, a sliver of cheek on the left */ a.rect(12, 18, 6, 4, S1);
    a.poly(
      [
        [6, 12],
        [8, 12],
        [8, 18],
        [7, 19],
      ],
      s
    );
    a.ell(6, 1, 25, 19, hm, 'h');
    a.poly(
      [
        [19, 3],
        [25, 9],
        [25, 16],
        [20, 18],
      ],
      pShade(hm, -0.18),
      'h'
    );
    a.rect(6, 15, 20, 2, hmD, 'h');
    a.rect(6, 15, 20, 1, pShade(hm, -0.08));
    a.rect(12, 17, 7, 2, pShade(hmD, -0.2));
    a.line(16, 2, 16, 10, hmH);
    a.line(10, 4, 12, 3, '#ffffff');
    a.ell(20, 3, 23, 7, pShade(hm, -0.15));
    if (prom) {
      a.rect(14, 0, 4, 2, g);
      a.px(15, 0, G1);
      a.rect(15, 2, 2, 8, g);
    }
  },
  thief(a, P, prom) {
    const [L, R] = P._lift || [0, 0],
      s = P.s,
      S1 = pShade(s, -0.18),
      h = P.h,
      H1 = pShade(h, 0.25),
      D1 = pShade(h, -0.3),
      b = P.b,
      B1 = pShade(b, 0.18),
      bd = P.d,
      k = P.k,
      kd = pShade(k, -0.4),
      c = P.c,
      cd = pShade(c, -0.3);
    a.poly(
      [
        [10, 31],
        [15, 31],
        [14, 38 - L],
        [9, 38 - L],
      ],
      bd
    );
    a.poly(
      [
        [18, 31],
        [23, 31],
        [24, 38 - R],
        [19, 38 - R],
      ],
      bd
    );
    a.rect(14, 31, 1, 6 - L, pShade(bd, -0.2));
    for (const [x, d] of [
      [6, L],
      [19, R],
    ]) {
      a.rect(x, 38 - d, 8, 4, k);
      a.rect(x, 38 - d, 8, 1, pShade(k, 0.25));
      a.rect(x, 41 - d, 8, 1, kd);
    }
    a.poly(
      [
        [9, 22],
        [23, 22],
        [24, 32],
        [8, 32],
      ],
      b
    );
    a.poly(
      [
        [9, 22],
        [11, 22],
        [10, 32],
        [8, 32],
      ],
      B1
    );
    a.poly(
      [
        [21, 22],
        [23, 22],
        [24, 32],
        [22, 32],
      ],
      pShade(b, -0.22)
    );
    a.line(16, 23, 16, 30, pShade(b, -0.28));
    a.rect(8, 29, 17, 2, bd);
    a.rect(8, 30, 4, 4, pShade(b, -0.3));
    a.rect(8, 30, 4, 1, pShade(b, -0.1));
    a.px(9, 31, '#c8a050');
    a.rect(17, 29, 6, 2, pShade(bd, 0.15));
    /* dagger hand on the left */ a.poly(
      [
        [9, 23],
        [5, 26],
        [4, 28],
        [8, 28],
        [11, 25],
      ],
      B1
    );
    a.rect(2, 26, 3, 3, s);
    a.px(2, 28, S1);
    a.rect(1, 29, 5, 1, '#c8a050');
    for (let y = 30; y < 36; y++) {
      a.px(2, y, '#f4f6fa');
      a.px(3, y, '#9aa0ac');
    }
    a.px(2, 36, '#c8ccd8');
    a.rect(23, 24, 3, 6, b);
    a.rect(23, 29, 3, 3, s);
    a.px(23, 31, S1);
    /* scarf knotted at the nape, tails streaming */ const tl = prom ? 33 : 29;
    a.rect(9, 20, 14, 3, c);
    a.rect(9, 22, 14, 1, cd);
    a.ell(14, 20, 18, 24, c, 'c');
    a.poly(
      [
        [16, 23],
        [tl - 6, 30],
        [tl - 8, 32],
        [15, 25],
      ],
      c,
      'c'
    );
    a.poly(
      [
        [17, 22],
        [tl, 27],
        [tl - 1, 29],
        [17, 24],
      ],
      cd,
      'c'
    );
    if (!prom) {
      a.rect(12, 18, 6, 3, S1);
      a.poly(
        [
          [6, 11],
          [8, 11],
          [8, 17],
          [7, 18],
        ],
        s
      );
      a.ell(6, 2, 25, 19, h, 'h');
      a.poly(
        [
          [18, 4],
          [30, 7],
          [24, 11],
        ],
        h,
        'h'
      );
      a.poly(
        [
          [20, 10],
          [30, 14],
          [23, 16],
        ],
        h,
        'h'
      );
      a.poly(
        [
          [7, 15],
          [11, 22],
          [13, 17],
        ],
        h,
        'h'
      );
      a.poly(
        [
          [13, 15],
          [16, 23],
          [19, 16],
        ],
        h,
        'h'
      );
      a.poly(
        [
          [19, 15],
          [23, 21],
          [24, 14],
        ],
        D1,
        'h'
      );
      a.line(10, 5, 17, 4, H1);
      a.line(20, 7, 27, 8, H1);
      a.line(9, 10, 13, 14, D1);
      a.line(15, 9, 16, 15, D1);
      a.line(21, 9, 21, 14, D1);
      a.px(12, 7, H1);
    } else {
      a.ell(6, 3, 25, 21, h, 'h');
      a.poly(
        [
          [19, 5],
          [26, 12],
          [25, 21],
          [20, 20],
        ],
        D1,
        'h'
      );
      a.line(10, 6, 15, 5, pShade(h, 0.25));
      a.rect(6, 9, 19, 2, c, 'c');
      a.rect(6, 10, 19, 1, cd);
      a.ell(14, 8, 18, 12, c, 'c');
      a.poly(
        [
          [17, 10],
          [30, 14],
          [29, 17],
          [17, 12],
        ],
        c,
        'c'
      );
      a.poly(
        [
          [17, 11],
          [27, 19],
          [25, 20],
          [16, 12],
        ],
        cd,
        'c'
      );
    }
  },
  white(a, P, prom) {
    const [L, R] = P._lift || [0, 0],
      sw = P._sw || 0,
      s = P.s,
      S1 = pShade(s, -0.2),
      h = P.h,
      HD = pShade(h, -0.12),
      HS = pShade(h, -0.4),
      b = P.b,
      bd = P.d || pShade(b, -0.2),
      tr = prom ? P.g || '#e8c048' : P.r,
      trL = pShade(tr, 0.3),
      w = P.w,
      k = P.k;
    for (let y = 3; y < 42; y++) {
      a.px(2, y, w);
      a.px(3, y, pShade(w, -0.25));
    }
    a.px(2, 3, pShade(w, 0.3));
    if (prom) {
      a.ell(0, -1, 4, 3, P.o);
      a.px(1, 0, '#ffffff');
      a.rect(1, 4, 3, 1, pShade(w, 0.3));
    } else {
      a.line(2, 3, 4, 1, w);
      a.line(4, 1, 6, 2, w);
      a.px(6, 3, w);
    }
    a.rect(9, 39, 5, 3 - L, k);
    a.rect(18, 39, 5, 3 - R, k);
    a.poly(
      [
        [9, 22],
        [23, 22],
        [26 + sw, 38],
        [6 + sw, 38],
      ],
      b
    );
    a.poly(
      [
        [19, 22],
        [23, 22],
        [26 + sw, 38],
        [21 + sw, 38],
      ],
      bd
    );
    a.poly(
      [
        [9, 22],
        [11, 22],
        [9 + sw, 38],
        [6 + sw, 38],
      ],
      pShade(b, 0.06)
    );
    a.line(16, 24, 16 + sw, 37, pShade(b, -0.1));
    a.rect(6 + sw, 37, 21, 2, tr);
    a.rect(6 + sw, 37, 21, 1, trL);
    if (prom) {
      a.rect(15, 26, 2, 7, tr);
      a.rect(13, 28, 6, 2, tr);
    }
    a.poly(
      [
        [9, 23],
        [4, 27],
        [4, 31],
        [9, 30],
        [11, 25],
      ],
      b
    );
    a.rect(4, 30, 5, 1, tr);
    a.rect(2, 27, 3, 3, s);
    a.px(2, 29, S1);
    a.poly(
      [
        [22, 23],
        [26, 29],
        [23, 31],
        [20, 26],
      ],
      bd
    );
    a.rect(22, 30, 5, 1, tr);
    a.rect(23, 31, 3, 2, s);
    /* the hood from behind, its cowl point falling down the back */ a.poly(
      [
        [9, 20],
        [23, 20],
        [17, 31],
        [15, 31],
      ],
      HD,
      'h'
    );
    a.line(16, 21, 16, 30, HS);
    a.ell(6, 3, 26, 23, h, 'h');
    a.poly(
      [
        [19, 5],
        [26, 12],
        [26, 20],
        [22, 23],
        [20, 14],
      ],
      HD,
      'h'
    );
    a.line(9, 5, 14, 4, '#ffffff');
    a.line(10, 22, 22, 22, tr);
    a.line(8, 21, 10, 22, tr);
    a.line(22, 22, 24, 21, tr);
    if (prom) {
      a.line(16, 4, 16, 20, '#e8c048');
      a.line(13, 10, 19, 10, '#e8c048');
    }
  },
  black(a, P, prom) {
    const [L, R] = P._lift || [0, 0],
      sw = P._sw || 0,
      f = P.f || P.s,
      F1 = pShade(f, -0.3),
      g = P.g,
      gd = pShade(g, -0.18),
      b = P.b,
      B = P.B || pShade(b, -0.3),
      w = P.w,
      k = P.k;
    for (let y = prom ? 2 : 6; y < 42; y++) {
      a.px(2, y, w);
      a.px(3, y, pShade(w, -0.3));
    }
    if (prom) {
      a.ell(0, -2, 4, 2, '#5ac878');
      a.px(1, -1, '#c8ffd8');
    } else {
      a.ell(0, 3, 5, 7, w);
      a.px(1, 4, pShade(w, 0.3));
    }
    a.rect(9, 39, 5, 3 - L, k);
    a.rect(18, 39, 5, 3 - R, k);
    a.poly(
      [
        [9, 23],
        [24, 23],
        [27 + sw, 38],
        [6 + sw, 38],
      ],
      b,
      'b'
    );
    a.poly(
      [
        [20, 23],
        [24, 23],
        [27 + sw, 38],
        [22 + sw, 38],
      ],
      B,
      'b'
    );
    a.poly(
      [
        [9, 23],
        [11, 23],
        [9 + sw, 38],
        [6 + sw, 38],
      ],
      pShade(b, 0.12),
      'b'
    );
    a.line(16, 25, 16 + sw, 37, pShade(b, -0.15));
    a.rect(6 + sw, 37, 22, 2, B, 'b');
    a.rect(8, 30, 18, 1, '#c8b070');
    a.poly(
      [
        [9, 24],
        [4, 28],
        [3, 32],
        [8, 31],
        [11, 26],
      ],
      b,
      'b'
    );
    a.rect(2, 28, 3, 3, f);
    a.px(2, 30, F1);
    a.poly(
      [
        [22, 24],
        [27, 31],
        [23, 32],
        [20, 27],
      ],
      B,
      'b'
    );
    a.rect(24, 31, 3, 2, f);
    if (!prom) {
      const h = P.h,
        HH = P.H || pShade(h, -0.3);
      a.poly(
        [
          [9, 21],
          [23, 21],
          [18, 30],
          [14, 30],
        ],
        HH,
        'h'
      );
      a.ell(6, 2, 26, 24, h, 'h');
      a.poly(
        [
          [14, 4],
          [22, -3],
          [24, 6],
        ],
        h,
        'h'
      );
      a.poly(
        [
          [19, 1],
          [22, -3],
          [24, 6],
          [21, 7],
        ],
        HH,
        'h'
      );
      a.poly(
        [
          [20, 6],
          [26, 12],
          [26, 21],
          [22, 24],
          [21, 14],
        ],
        HH,
        'h'
      );
      a.line(9, 6, 13, 4, pShade(h, 0.3));
      a.line(16, 8, 16, 21, HH);
    } else {
      const t = P.t,
        T = P.T || pShade(t, 0.3);
      /* the beard shows past his ears */ a.poly(
        [
          [7, 15],
          [10, 15],
          [9, 25],
          [7, 22],
        ],
        g
      );
      a.poly(
        [
          [21, 15],
          [24, 15],
          [24, 22],
          [22, 25],
        ],
        gd
      );
      a.ell(8, 9, 24, 21, pShade(g, -0.06));
      for (const x of [11, 14, 17, 20]) a.line(x, 12, x, 20, gd);
      a.ell(2, 8, 31, 12, t, 'h');
      a.ell(4, 8, 29, 10, T, 'h');
      a.poly(
        [
          [9, 9],
          [23, 9],
          [20, 0],
          [23, -7],
          [27, -10],
          [17, -3],
          [13, 2],
        ],
        t,
        'h'
      );
      a.line(20, 1, 23, -6, pShade(t, -0.25));
      a.poly(
        [
          [10, 5],
          [22, 5],
          [22, 7],
          [10, 7],
        ],
        P.n,
        'h'
      );
      a.line(10, 5, 22, 5, pShade(P.n, 0.3));
    }
  },
  summoner(a, P, prom) {
    const [L, R] = P._lift || [0, 0],
      sw = P._sw || 0,
      h = P.h,
      H1 = pShade(h, 0.25),
      D1 = pShade(h, -0.32),
      D2 = pShade(h, -0.5),
      s = P.s,
      S1 = pShade(s, -0.16),
      b = P.b,
      B1 = pShade(b, 0.2),
      bd = P.d || pShade(b, -0.35),
      g = prom ? P.g || '#e8c048' : '#d8b24a',
      G1 = pShade(g, 0.35),
      gd = pShade(g, -0.3),
      o = P.o,
      O1 = pShade(o, -0.28),
      k = P.k || '#4a3020';
    a.rect(7, 40, 5, 2 - L / 2, k);
    a.rect(18, 40, 5, 2 - R / 2, k);
    a.poly(
      [
        [9, 24],
        [22, 24],
        [24, 32],
        [28 + sw, 39],
        [4 + sw, 39],
        [7, 31],
      ],
      b,
      'b'
    );
    a.poly(
      [
        [9, 24],
        [12, 24],
        [10, 32],
        [7 + sw, 39],
        [4 + sw, 39],
        [7, 31],
      ],
      B1,
      'b'
    );
    a.poly(
      [
        [19, 24],
        [22, 24],
        [24, 32],
        [28 + sw, 39],
        [22 + sw, 39],
      ],
      pShade(b, -0.15),
      'b'
    );
    a.rect(4 + sw, 38, 25, 2, bd, 'b');
    a.line(16, 33, 16 + sw, 38, pShade(b, -0.12));
    /* the sash ties in a bow at the back */ a.rect(8, 31, 16, 2, g);
    a.rect(8, 31, 16, 1, G1);
    a.ell(13, 30, 16, 34, g);
    a.ell(16, 30, 19, 34, g);
    a.rect(15, 31, 2, 2, gd);
    a.poly(
      [
        [15, 33],
        [13, 38],
        [15, 38],
        [16, 34],
      ],
      g
    );
    a.poly(
      [
        [16, 33],
        [18, 38],
        [20, 37],
        [17, 33],
      ],
      gd
    );
    a.poly(
      [
        [9, 25],
        [5, 28],
        [4, 30],
        [8, 30],
        [11, 27],
      ],
      B1,
      'b'
    );
    a.rect(2, 28, 3, 3, s);
    a.px(2, 30, S1);
    a.poly(
      [
        [21, 25],
        [25, 29],
        [25, 31],
        [22, 31],
        [20, 28],
      ],
      b,
      'b'
    );
    a.rect(23, 31, 3, 3, s);
    if (prom) {
      a.poly(
        [
          [18, 23],
          [26, 24],
          [28, 36],
          [20, 35],
        ],
        P.c || '#c84a8a',
        'c'
      );
      a.poly(
        [
          [23, 24],
          [26, 24],
          [28, 36],
          [25, 35],
        ],
        pShade(P.c || '#c84a8a', -0.25),
        'c'
      );
    }
    a.rect(8, 23, 14, 2, g);
    a.rect(8, 23, 14, 1, G1);
    /* long hair down her back */ a.poly(
      [
        [7, 10],
        [24, 10],
        [26, 20],
        [25, 31],
        [22, 35],
        [16, 36],
        [10, 34],
        [7, 28],
        [6, 18],
      ],
      h,
      'h'
    );
    a.poly(
      [
        [20, 12],
        [26, 20],
        [25, 31],
        [22, 35],
        [19, 34],
        [22, 24],
      ],
      D1,
      'h'
    );
    for (const [x, y, l] of [
      [11, 14, 14],
      [14, 16, 16],
      [17, 15, 17],
      [20, 18, 12],
    ])
      a.line(x, y, x + (x > 15 ? 1 : -1), y + l, x === 14 ? H1 : D1);
    a.poly(
      [
        [13, 33],
        [16, 38],
        [19, 33],
      ],
      h,
      'h'
    );
    a.ell(6, 4, 25, 19, h, 'h');
    a.poly(
      [
        [18, 5],
        [25, 10],
        [25, 17],
        [20, 14],
      ],
      D1,
      'h'
    );
    a.line(9, 6, 15, 5, H1);
    a.line(10, 8, 12, 7, H1);
    a.poly(
      [
        [5, 11],
        [7, 11],
        [7, 17],
        [6, 19],
      ],
      s
    );
    a.rect(6, 10, 19, 1, g);
    a.rect(7, 10, 17, 1, G1);
    a.rect(14, 10, 3, 2, g);
    const hy = prom ? -2 : 0;
    a.poly(
      [
        [6, 2 + hy],
        [8, 2 + hy],
        [9, 7],
        [6, 7],
      ],
      o
    );
    a.rect(8, 3 + hy, 1, 5 - hy, O1);
    a.poly(
      [
        [21, 2 + hy],
        [23, 2 + hy],
        [23, 7],
        [20, 7],
      ],
      o
    );
    a.rect(23, 3 + hy, 1, 5 - hy, O1);
    if (prom) {
      a.rect(8, 4, 15, 1, g);
    }
  },
};
const heroPoseOf = w => ({ v: w.view || 'f', st: w.moving ? [1, 0, 2, 0][Math.floor(w.walkT * 7) % 4] : 0 });
const HR_POSE = new Map();
function hrPose(k, view, step) {
  const spr = SPR[k],
    base = k.replace('P', ''),
    prom = k.endsWith('P'),
    fn = view === 'b' ? HR_BACK[base] : HR_ART[base];
  if (!spr || !fn) return null;
  const sig = k + '|' + view + '|' + step + '|' + Object.values(spr.pal).join(',');
  let cv = HR_POSE.get(sig);
  if (cv) return hrEnsure(cv);
  const H = spr.map.length * 3,
    a = hrPaint(36, H, H - 42),
    P = Object.assign({}, spr.pal, {
      _lift: step === 1 ? [3, 0] : step === 2 ? [0, 3] : [0, 0],
      _sw: step === 1 ? 1 : step === 2 ? -1 : 0,
    });
  fn(a, P, prom);
  cv = hrCanvas({ W: 36, H, C: a.C }, c => c);
  HR_POSE.set(sig, cv);
  return cv;
}
// #region draw a hero in a pose at feet (x,y) in the current transform; same anchor as…
/* draw a hero in a pose at feet (x,y) in the current transform; same anchor as drawSprite */
function hrDrawPose(c, spr, x, y, view, step, flip) {
  const img = hrPose(spr.hrKey, view, step);
  if (!img) return false;
  const L = 1 / HR.Z,
    hh = spr.map.length,
    cw = img.width * L,
    ch = img.height * L;
  c.save();
  c.imageSmoothingEnabled = false;
  let ox = x - 6,
    oy = y - hh - (step ? L : 0);
  if (flip) {
    c.translate(2 * ox + 12, 0);
    c.scale(-1, 1);
  }
  c.drawImage(img, ox - L, oy - L, cw, ch);
  c.restore();
  return true;
}
// #endregion
