/* ================= v3.179: hand-drawn battle sprites — each hero drawn from scratch at 36 wide ================= */
function hrPaint(W, H, oy) {
  const C = [...Array(H)].map(() => Array(W).fill(null)),
    g = [...Array(H)].map(() => Array(W).fill('.'));
  const set = (x, y, c, t) => {
    x = Math.round(x);
    y = Math.round(y + oy);
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    C[y][x] = c;
    g[y][x] = c ? t || 'x' : '.';
  };
  const line = (x0, y0, x1, y1, c, t) => {
    x0 = Math.round(x0);
    y0 = Math.round(y0);
    x1 = Math.round(x1);
    y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0),
      dy = -Math.abs(y1 - y0),
      sx = x0 < x1 ? 1 : -1,
      sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      set(x0, y0, c, t);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) {
        e += dy;
        x0 += sx;
      }
      if (e2 <= dx) {
        e += dx;
        y0 += sy;
      }
    }
  };
  const a = {
    W,
    H,
    C,
    g,
    px: set,
    line,
    rect(x, y, w, h, c, t) {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c, t);
    },
    poly(p, c, t) {
      const xs = p.map(q => q[0]),
        ys = p.map(q => q[1]);
      for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++)
        for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) {
          let ins = false;
          for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
            const [xi, yi] = p[i],
              [xj, yj] = p[j];
            if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins;
          }
          if (ins) set(x, y, c, t);
        }
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) line(p[j][0], p[j][1], p[i][0], p[i][1], c, t);
    },
    ell(x0, y0, x1, y1, c, t) {
      const cx = (x0 + x1) / 2,
        cy = (y0 + y1) / 2,
        rx = (x1 - x0) / 2 + 0.5,
        ry = (y1 - y0) / 2 + 0.5;
      for (let y = Math.floor(y0); y <= y1; y++)
        for (let x = Math.floor(x0); x <= x1; x++) {
          const u = (x - cx) / rx,
            v = (y - cy) / ry;
          if (u * u + v * v <= 1.02) set(x, y, c, t);
        }
    },
    has(x, y) {
      y = Math.round(y + oy);
      return x >= 0 && y >= 0 && x < W && y < H && !!C[y][x];
    },
    /* a simple face looking left: two eyes, brows, nose, mouth */
    face(x, y, o) {
      const sk = o.s,
        ir = o.iris || '#3a2a20',
        lash = '#1b1012';
      for (const ex of [x, x + 5]) {
        a.rect(ex, y, 2, 1, lash);
        a.px(ex, y + 1, lash);
        a.px(ex + 1, y + 1, '#f6f4f0');
        a.px(ex, y + 2, ir);
        a.px(ex + 1, y + 2, '#f6f4f0');
        a.px(ex, y + 1, o.glow || lash);
      }
      if (o.fem) {
        a.px(x - 1, y, lash);
        a.px(x + 7, y, lash);
        a.px(x + 1, y - 1, lash);
        a.px(x + 6, y - 1, lash);
        a.rect(x - 1, y + 4, 1, 1, '#e8a0a0');
        a.rect(x + 6, y + 4, 2, 1, '#e8a0a0');
      } else if (o.brow) {
        a.rect(x, y - 2, 3, 1, o.brow);
        a.rect(x + 5, y - 2, 3, 1, o.brow);
      }
      a.px(x + 3, y + 3, pShade(sk, -0.22));
      a.px(x + 3, y + 2, pShade(sk, -0.12));
      if (!o.noMouth) {
        a.rect(x + 2, y + 5, 2, 1, o.fem ? '#c8606a' : pShade(sk, -0.4));
      }
    },
  };
  return a;
}
const HR_ART = {
  fighter(a, P, prom) {
    const [L, R] = P._lift || [0, 0],
      sw = P._sw || 0;
    const s = P.s,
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
    if (prom) {
      a.poly(
        [
          [20, 22],
          [27, 23],
          [31, 38],
          [24, 39],
          [21, 30],
        ],
        c,
        'c'
      );
      a.poly(
        [
          [26, 23],
          [31, 38],
          [28, 38],
          [25, 28],
        ],
        pShade(c, -0.28),
        'c'
      );
    }
    /* legs and boots */ a.rect(10, 32, 5, 7 - L, leg);
    a.rect(10, 32, 1, 7 - L, pShade(leg, 0.15));
    a.rect(18, 32, 5, 7 - R, leg);
    a.rect(22, 32, 1, 7 - R, pShade(leg, -0.2));
    if (prom) {
      a.rect(10, 35, 5, 1, arD);
      a.rect(18, 35, 5, 1, arD);
    }
    a.rect(8, 38 - L, 7, 4, k);
    a.rect(12, 38 - L, 3, 4, kd);
    a.rect(17, 38 - R, 7, 4, k);
    a.rect(21, 38 - R, 3, 4, kd);
    a.rect(8, 38 - L, 7, 1, pShade(k, 0.2));
    a.rect(17, 38 - R, 7, 1, pShade(k, 0.2));
    /* body */ a.poly(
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
    if (prom) {
      a.rect(12, 23, 9, 9, b);
      a.rect(12, 23, 1, 9, B1);
      a.rect(15, 24, 3, 7, g);
      a.rect(13, 26, 7, 2, g);
      a.px(16, 24, G1);
      a.px(14, 26, G1);
    } else {
      a.line(9, 23, 22, 31, '#6a4428');
      a.line(10, 23, 23, 31, '#8a5a32');
      a.rect(14, 25, 3, 3, g);
      a.px(14, 25, G1);
      a.px(16, 27, gd);
    }
    a.rect(7, 31, 19, 2, prom ? gd : '#5b3b24');
    a.rect(14, 31, 4, 2, g);
    a.px(15, 31, G1);
    /* pauldrons */ const pc = prom ? P.a : bd;
    a.ell(5, 20, 12, 26, pc);
    a.ell(6, 20, 11, 23, pShade(pc, 0.22));
    a.ell(20, 20, 27, 26, pc);
    a.ell(21, 20, 26, 22, pShade(pc, 0.15));
    a.rect(20, 25, 8, 1, pShade(pc, -0.3));
    /* arms */ a.poly(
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
    a.px(26, 32, S1);
    /* sword */ for (let y = 7; y < 26; y++) {
      a.px(2, y, '#8a96a2');
      a.px(3, y, '#f4f8fc');
      a.px(4, y, '#b8c2cc');
    }
    a.px(3, 6, '#f4f8fc');
    a.px(3, 5, '#c8d2dc');
    a.rect(0, 26, 8, 1, g);
    a.rect(0, 26, 8, 1, g);
    a.px(0, 26, G1);
    a.px(7, 26, gd);
    a.rect(2, 27, 4, 3, s);
    a.px(2, 29, S1);
    a.rect(3, 30, 2, 1, '#5b3b24');
    a.rect(3, 31, 2, 1, g);
    /* head */ a.rect(12, 19, 5, 3, S1);
    a.poly(
      [
        [7, 10],
        [18, 10],
        [19, 15],
        [17, 19],
        [14, 21],
        [10, 21],
        [8, 18],
        [7, 14],
      ],
      s
    );
    a.poly(
      [
        [16, 12],
        [19, 15],
        [17, 19],
        [14, 21],
        [16, 17],
      ],
      S1
    );
    a.rect(9, 19, 6, 1, pShade(s, -0.3)); /* stubble */
    a.ell(6, 1, 25, 16, hm, 'h');
    /* v3.202.1: the helmet's dome no longer spills over the face */ a.poly(
      [
        [7, 11],
        [18, 11],
        [19, 15],
        [17, 19],
        [14, 21],
        [10, 21],
        [8, 18],
        [7, 14],
      ],
      s
    );
    a.poly(
      [
        [16, 12],
        [19, 15],
        [17, 19],
        [14, 21],
        [16, 17],
      ],
      S1
    );
    a.rect(9, 19, 6, 1, pShade(s, -0.3));
    a.poly(
      [
        [17, 9],
        [24, 9],
        [25, 16],
        [20, 19],
        [18, 14],
      ],
      hm,
      'h'
    );
    a.poly(
      [
        [20, 8],
        [28, 10],
        [27, 14],
        [22, 15],
      ],
      hmD,
      'h'
    );
    a.rect(6, 9, 14, 2, hmD);
    a.rect(6, 9, 14, 1, prom ? g : pShade(hm, -0.15));
    a.line(11, 4, 15, 3, '#ffffff');
    a.line(10, 6, 11, 5, hmH);
    a.ell(21, 3, 24, 7, pShade(hm, -0.15));
    a.poly(
      [
        [7, 11],
        [18, 11],
        [18, 13],
        [7, 13],
      ],
      s
    );
    if (prom) {
      a.rect(14, 0, 4, 2, g);
      a.px(15, 0, G1);
      a.rect(15, 2, 2, 1, gd);
    }
    a.face(9, 13, { s, brow: '#2a1a12', iris: '#5a3a20' });
    a.px(18, 13, '#2a1a12');
    a.px(18, 14, '#2a1a12');
  },
  thief(a, P, prom) {
    const [L, R] = P._lift || [0, 0],
      sw = P._sw || 0;
    const s = P.s,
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
    /* legs, a low ready stance */ a.poly(
      [
        [10, 31],
        [15, 31],
        [13, 38 - L],
        [9, 38 - L],
      ],
      bd
    );
    a.poly(
      [
        [18, 31],
        [23, 31],
        [25, 38 - R],
        [20, 38 - R],
      ],
      bd
    );
    a.rect(10, 31, 1, 6 - L, pShade(bd, 0.2));
    a.rect(6, 38 - L, 8, 4, k);
    a.rect(11, 38 - L, 3, 4, kd);
    a.rect(19, 38 - R, 8, 4, k);
    a.rect(24, 38 - R, 3, 4, kd);
    a.rect(6, 38 - L, 8, 1, pShade(k, 0.25));
    a.rect(19, 38 - R, 8, 1, pShade(k, 0.25));
    /* tunic */ a.poly(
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
    a.line(16, 23, 16, 29, pShade(b, -0.28));
    for (let y = 24; y < 29; y += 2) a.px(15, y, pShade(b, -0.28));
    a.rect(8, 29, 17, 2, bd);
    a.rect(14, 29, 3, 2, '#c8a050');
    a.px(15, 29, '#ffe08a');
    a.rect(21, 30, 4, 4, pShade(b, -0.3));
    a.rect(21, 30, 4, 1, pShade(b, -0.1));
    a.px(22, 31, '#c8a050');
    /* scarf with a tail */ const tl = prom ? 35 : 30;
    a.poly(
      [
        [21, 21],
        [tl, 23],
        [tl, 26],
        [23, 25],
      ],
      c,
      'c'
    );
    a.poly(
      [
        [24, 24],
        [tl, 25],
        [tl, 26],
        [24, 25],
      ],
      cd,
      'c'
    );
    a.rect(9, 21, 14, 3, c);
    a.rect(9, 23, 14, 1, cd);
    /* arms and the dagger */ a.poly(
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
    a.px(1, 29, '#ffe08a');
    for (let y = 30; y < 36; y++) {
      a.px(2, y, '#f4f6fa');
      a.px(3, y, '#9aa0ac');
    }
    a.px(2, 36, '#c8ccd8');
    a.rect(23, 24, 3, 6, b);
    a.rect(23, 29, 3, 3, s);
    a.px(25, 31, S1);
    if (!prom) {
      /* a mess of green hair swept back */ a.ell(7, 4, 24, 16, h, 'h');
      a.poly(
        [
          [18, 5],
          [31, 8],
          [24, 11],
        ],
        h,
        'h'
      );
      a.poly(
        [
          [20, 10],
          [31, 14],
          [23, 15],
        ],
        h,
        'h'
      );
      a.poly(
        [
          [22, 13],
          [28, 18],
          [21, 17],
        ],
        D1,
        'h'
      );
      a.rect(12, 19, 5, 3, S1);
      a.poly(
        [
          [8, 10],
          [18, 10],
          [19, 15],
          [17, 19],
          [14, 21],
          [10, 21],
          [8, 18],
          [7, 14],
        ],
        s
      );
      a.poly(
        [
          [16, 12],
          [19, 15],
          [17, 19],
          [14, 21],
          [16, 17],
        ],
        S1
      );
      a.poly(
        [
          [7, 9],
          [19, 8],
          [17, 12],
          [14, 10],
          [12, 13],
          [10, 10],
          [7, 13],
        ],
        h,
        'h'
      );
      a.line(10, 6, 17, 5, H1);
      a.line(20, 7, 27, 8, H1);
      a.line(21, 11, 28, 13, D1);
      a.px(12, 8, H1);
      a.poly(
        [
          [7, 12],
          [18, 12],
          [18, 14],
          [7, 14],
        ],
        s
      );
      a.face(9, 13, { s, brow: pShade(h, -0.5), iris: '#3a7a4a' });
    } else {
      /* a dark hood, mask and red headband */ a.ell(6, 4, 25, 21, h, 'h');
      a.poly(
        [
          [20, 6],
          [28, 12],
          [26, 22],
          [21, 20],
        ],
        D1,
        'h'
      );
      a.poly(
        [
          [8, 11],
          [18, 11],
          [18, 15],
          [8, 15],
        ],
        s
      );
      a.face(9, 12, { s, noMouth: 1, iris: '#3a3a4a' });
      a.poly(
        [
          [7, 15],
          [19, 15],
          [19, 19],
          [15, 22],
          [9, 22],
          [7, 19],
        ],
        P.m
      );
      a.line(8, 16, 18, 16, pShade(P.m, 0.2));
      a.rect(7, 9, 17, 2, c, 'c');
      a.poly(
        [
          [23, 9],
          [34, 6],
          [35, 9],
          [24, 12],
        ],
        c,
        'c'
      );
      a.poly(
        [
          [23, 11],
          [33, 13],
          [32, 15],
          [23, 12],
        ],
        cd,
        'c'
      );
      a.rect(7, 10, 17, 1, cd);
    }
  },
  white(a, P, prom) {
    const [L, R] = P._lift || [0, 0],
      sw = P._sw || 0;
    const s = P.s,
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
    /* staff */ for (let y = 3; y < 42; y++) {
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
      a.px(5, 1, pShade(w, 0.35));
    }
    /* robe */ a.poly(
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
    for (const fx of [13, 19]) for (let y = 30; y < 37; y++) a.px(fx, y, pShade(b, -0.1));
    a.rect(6 + sw, 37, 21, 2, tr);
    a.rect(6 + sw, 37, 21, 1, trL);
    const cg = prom ? '#e8c048' : '#d8b24a';
    a.rect(15, 25, 2, 7, cg);
    a.rect(13, 27, 6, 2, cg);
    a.px(15, 25, pShade(cg, 0.35));
    a.px(13, 27, pShade(cg, 0.35));
    /* sleeves and hands */ a.poly(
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
        [27, 30],
        [22, 31],
        [20, 26],
      ],
      bd
    );
    a.rect(22, 30, 5, 1, tr);
    a.rect(23, 31, 3, 2, s);
    a.rect(9, 39, 5, 3 - L, k);
    a.rect(18, 39, 5, 3 - R, k);
    a.rect(12, 39, 2, 3 - L, pShade(k, -0.3));
    a.rect(21, 39, 2, 3 - R, pShade(k, -0.3));
    /* the hood */ a.ell(6, 3, 26, 24, h, 'h');
    a.poly(
      [
        [20, 5],
        [26, 12],
        [26, 20],
        [22, 24],
        [21, 14],
      ],
      HD,
      'h'
    );
    a.line(9, 5, 14, 4, '#ffffff');
    a.poly(
      [
        [7, 9],
        [18, 9],
        [19, 14],
        [18, 20],
        [14, 23],
        [10, 23],
        [7, 20],
        [6, 14],
      ],
      HS
    );
    a.poly(
      [
        [8, 10],
        [17, 10],
        [18, 14],
        [17, 19],
        [14, 21],
        [10, 21],
        [8, 18],
        [8, 14],
      ],
      s
    );
    a.poly(
      [
        [16, 13],
        [18, 14],
        [17, 19],
        [14, 21],
        [16, 17],
      ],
      S1
    );
    for (const [x, y] of [
      [7, 10],
      [8, 9],
      [7, 12],
      [8, 11],
      [7, 15],
      [17, 9],
      [18, 11],
      [16, 9],
      [18, 13],
      [9, 9],
    ])
      a.px(x, y, '#2a1a14');
    a.line(6, 13, 7, 8, tr);
    a.line(7, 8, 12, 6, tr);
    a.line(12, 6, 18, 7, tr);
    a.line(18, 7, 20, 13, tr);
    a.line(20, 13, 19, 20, tr);
    if (prom) {
      a.rect(10, 6, 8, 1, '#e8c048');
      a.rect(13, 4, 2, 2, P.r);
      a.px(13, 4, '#86b0ff');
    }
    a.face(9, 13, { s, fem: 1, iris: '#4a2a18' });
  },
  black(a, P, prom) {
    const [L, R] = P._lift || [0, 0],
      sw = P._sw || 0;
    const f = P.f || P.s,
      F1 = pShade(f, -0.3),
      g = P.g,
      gd = pShade(g, -0.18),
      b = P.b,
      B = P.B || pShade(b, -0.3),
      w = P.w,
      k = P.k;
    /* staff */ for (let y = prom ? 2 : 6; y < 42; y++) {
      a.px(2, y, w);
      a.px(3, y, pShade(w, -0.3));
    }
    if (prom) {
      a.ell(0, -2, 4, 2, '#5ac878');
      a.px(1, -1, '#c8ffd8');
    } else {
      a.ell(0, 3, 5, 7, w);
      a.px(1, 4, pShade(w, 0.3));
      a.px(4, 6, pShade(w, -0.35));
    }
    /* robe */ a.poly(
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
    for (const fx of [13, 18]) for (let y = 31; y < 37; y++) a.px(fx, y, pShade(b, -0.12));
    a.rect(6 + sw, 37, 22, 2, B, 'b');
    a.rect(8, 30, 18, 1, '#c8b070');
    a.line(12, 31, 11, 35, '#c8b070');
    a.px(11, 36, '#e8d090');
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
    a.rect(9, 39, 5, 3 - L, k);
    a.rect(18, 39, 5, 3 - R, k);
    if (!prom) {
      /* the hood, deep in shadow; only the eyes and the beard catch the light */ const h = P.h,
        HH = P.H || pShade(h, -0.3);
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
      a.poly(
        [
          [8, 9],
          [18, 9],
          [19, 15],
          [17, 21],
          [9, 21],
          [7, 14],
        ],
        P.d || '#24242c'
      );
      a.poly(
        [
          [9, 13],
          [17, 13],
          [18, 16],
          [16, 19],
          [10, 19],
        ],
        F1
      );
      a.rect(10, 13, 2, 1, P.y || '#ffd23a');
      a.rect(14, 13, 2, 1, P.y || '#ffd23a');
      a.px(10, 12, pShade(P.y || '#ffd23a', -0.4));
      a.px(14, 12, pShade(P.y || '#ffd23a', -0.4));
      a.px(13, 15, pShade(f, -0.5));
      a.poly(
        [
          [9, 17],
          [18, 17],
          [19, 24],
          [15, 30],
          [12, 28],
          [9, 23],
        ],
        g
      );
      for (const x of [11, 14, 17]) a.line(x, 19, x - 1, 26, gd);
      a.px(14, 29, gd);
    } else {
      /* a tall pointed hat with a green band, and a great white beard */ const t = P.t,
        T = P.T || pShade(t, 0.3);
      a.ell(9, 10, 25, 22, g);
      a.poly(
        [
          [8, 12],
          [19, 12],
          [20, 16],
          [18, 19],
          [10, 19],
          [8, 15],
        ],
        f
      );
      a.poly(
        [
          [17, 13],
          [20, 16],
          [18, 19],
          [16, 17],
        ],
        F1
      );
      a.face(10, 14, { s: f, brow: '#f0f0f8', iris: '#2a2a3a', noMouth: 1 });
      a.poly(
        [
          [7, 17],
          [21, 17],
          [23, 26],
          [16, 33],
          [12, 31],
          [7, 24],
        ],
        g
      );
      for (const x of [10, 13, 16, 19]) a.line(x, 20, x - 1, 29, gd);
      a.rect(12, 18, 5, 1, pShade(f, -0.4));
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
      a.line(12, 7, 15, 0, T);
      a.line(15, 0, 18, -4, T);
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
      sw = P._sw || 0;
    const h = P.h,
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
    /* hair falling down her back */ a.poly(
      [
        [10, 8],
        [25, 7],
        [29, 16],
        [30, 26],
        [28, 32],
        [23, 33],
        [21, 24],
        [13, 20],
      ],
      h,
      'h'
    );
    a.poly(
      [
        [25, 12],
        [29, 18],
        [30, 27],
        [28, 32],
        [26, 31],
        [27, 22],
      ],
      D1,
      'h'
    );
    for (const [x, y] of [
      [23, 16],
      [25, 20],
      [26, 24],
      [26, 28],
    ])
      a.rect(x, y, 1, 4, H1, 'h');
    if (prom) {
      /* a rose-pink mantle from the shoulder */ a.poly(
        [
          [22, 23],
          [27, 24],
          [33, 38],
          [30, 40],
          [24, 36],
        ],
        P.c || '#c84a8a',
        'c'
      );
      a.poly(
        [
          [27, 24],
          [33, 38],
          [31, 39],
          [27, 30],
        ],
        pShade(P.c || '#c84a8a', -0.25),
        'c'
      );
    }
    /* robe */ a.poly(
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
    a.rect(4 + sw, 38, 25, 2, bd, 'b');
    for (const [x, y] of [
      [10, 27],
      [20, 27],
      [9, 34],
      [22, 34],
    ]) {
      if (prom) {
        a.px(x, y, g);
        a.px(x - 1, y + 1, g);
        a.px(x + 1, y + 1, g);
        a.px(x, y + 2, g);
        a.px(x, y + 1, G1);
      } else a.rect(x, y, 1, 3, bd, 'b');
    }
    a.rect(18, 28, 1, 9, pShade(b, -0.12), 'b');
    /* sash and belt */ a.rect(8, 31, 16, 2, g);
    a.rect(8, 31, 16, 1, G1);
    a.rect(14, 33, 2, 4, g);
    a.px(14, 33, G1);
    a.rect(13, 31, 4, 2, gd);
    a.px(14, 31, G1);
    /* sleeves and hands */ a.poly(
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
    a.px(4, 30, S1);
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
    a.px(25, 33, S1);
    /* neck and collar */ a.rect(12, 21, 4, 3, S1);
    a.rect(8, 23, 14, 2, g);
    a.rect(8, 23, 14, 1, G1);
    a.rect(14, 24, 3, 2, '#c84a8a');
    a.px(15, 25, G1);
    /* head */ a.ell(6, 5, 25, 22, h, 'h');
    a.poly(
      [
        [6, 11],
        [17, 11],
        [18, 16],
        [17, 20],
        [14, 22],
        [10, 22],
        [7, 19],
        [6, 15],
      ],
      s
    );
    a.poly(
      [
        [16, 13],
        [18, 16],
        [17, 20],
        [14, 22],
        [15, 18],
      ],
      S1
    );
    /* bangs and a lock framing the face */ a.poly(
      [
        [6, 6],
        [20, 6],
        [19, 11],
        [16, 13],
        [14, 11],
        [11, 13],
        [9, 11],
        [6, 13],
      ],
      h,
      'h'
    );
    for (const [x, y] of [
      [9, 7],
      [10, 7],
      [11, 8],
      [14, 7],
      [15, 8],
    ])
      a.px(x, y, H1);
    a.rect(10, 6, 6, 1, H1);
    a.poly(
      [
        [5, 11],
        [7, 11],
        [7, 21],
        [6, 24],
        [5, 22],
      ],
      h,
      'h'
    );
    a.rect(5, 17, 1, 6, D1);
    /* circlet */ a.rect(6, 10, 12, 1, g);
    a.rect(7, 10, 10, 1, G1);
    a.px(11, 10, '#c84a8a');
    a.px(11, 11, g);
    /* horn ornaments */ const hy = prom ? -2 : 0;
    a.poly(
      [
        [7, 2 + hy],
        [9, 2 + hy],
        [10, 7],
        [7, 7],
      ],
      o
    );
    a.rect(9, 3 + hy, 1, 5 - hy, O1);
    a.poly(
      [
        [20, 2 + hy],
        [22, 2 + hy],
        [22, 7],
        [19, 7],
      ],
      o
    );
    a.rect(22, 3 + hy, 1, 5 - hy, O1);
    if (prom) {
      a.rect(8, 4, 13, 1, g);
      a.rect(9, 4, 11, 1, G1);
    }
    a.face(8, 14, { s, fem: 1, iris: '#7a4ab8' });
    /* boots */ a.rect(7, 40, 5, 2 - L / 2, k);
    a.rect(10, 40, 2, 2 - L / 2, pShade(k, -0.4));
    a.rect(18, 40, 5, 2 - R / 2, k);
    a.rect(21, 40, 2, 2 - R / 2, pShade(k, -0.4));
  },
};

// #region v3.179.1: island and open-sea encounters pay one-eighth the EXP and gold
/* ---- v3.179.1: island and open-sea encounters pay one-eighth the EXP and gold ---- */
const ISLE_SEA_RM = 1 / 8;
hook(
  'encounter',
  'v3.179: v3.179.1: island and open-sea encounters pay…',
  enc0 =>
    function (kind) {
      try {
        const ks = Array.isArray(kind) ? kind : [kind],
          sea = ks.length && ks.every(k => MON[k] && MON[k].bg === 'sea'),
          isle = S.world && isleOf(S.world.x, S.world.y);
        S._rmNext = sea || isle ? ISLE_SEA_RM : 1;
      } catch (e) {
        S._rmNext = 1;
      }
      return enc0.apply(this, arguments);
    }
);
hook(
  'startBattle',
  'v3.179: v3.179.1: island and open-sea encounters pay…',
  sbR =>
    function () {
      S.battleRM = S._rmNext || 1;
      S._rmNext = 1;
      return sbR.apply(this, arguments);
    }
);
// #endregion
