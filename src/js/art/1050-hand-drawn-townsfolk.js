/* ================= v3.185: hand-drawn townsfolk — every townsperson drawn from a set of templates in their own colours ================= */
function tfFace(a, cx, y, P, o) {
  const s = P.s || '#eabf98',
    S1 = pShade(s, -0.18),
    lash = '#1b1012';
  a.ell(cx - 6, y, cx + 6, y + 12, s);
  a.poly(
    [
      [cx + 3, y + 2],
      [cx + 6, y + 5],
      [cx + 5, y + 10],
      [cx + 2, y + 12],
      [cx + 4, y + 7],
    ],
    S1
  );
  a.px(cx - 7, y + 6, s);
  a.px(cx + 7, y + 6, S1);
  if (o.shadow) {
    a.ell(cx - 6, y, cx + 6, y + 12, o.shadow);
    for (const ex of [cx - 4, cx + 2]) {
      a.rect(ex, y + 6, 2, 1, o.glow);
    }
    return;
  }
  for (const ex of [cx - 4, cx + 2]) {
    a.rect(ex, y + 5, 2, 1, lash);
    a.px(ex, y + 6, o.iris || '#2a1e1a');
    a.px(ex + 1, y + 6, '#f6f4f0');
  }
  if (o.fem) {
    a.px(cx - 5, y + 5, lash);
    a.px(cx + 4, y + 5, lash);
    a.px(cx - 4, y + 9, '#e8a0a0');
    a.px(cx + 3, y + 9, '#e8a0a0');
    a.rect(cx - 1, y + 10, 2, 1, '#c8606a');
  } else {
    const br = o.brow || pShade(P.h || '#3a2a1a', -0.3);
    a.rect(cx - 4, y + 3, 3, 1, br);
    a.rect(cx + 1, y + 3, 3, 1, br);
    if (!o.beard) a.rect(cx - 1, y + 10, 3, 1, pShade(s, -0.4));
  }
  a.px(cx, y + 7, S1);
  a.px(cx, y + 8, S1);
  if (o.beard) {
    const b = o.beard === true ? P.h || '#8a8a8a' : o.beard;
    a.poly(
      [
        [cx - 6, y + 7],
        [cx - 3, y + 9],
        [cx + 3, y + 9],
        [cx + 6, y + 7],
        [cx + 6, y + 12],
        [cx + 3, y + 17],
        [cx, y + 19],
        [cx - 3, y + 17],
        [cx - 6, y + 12],
      ],
      b
    );
    a.rect(cx - 2, y + 10, 4, 1, pShade(b, -0.35));
    for (const x of [cx - 3, cx, cx + 3]) a.line(x, y + 12, x, y + 16, pShade(b, -0.15));
  }
}
function tfHair(a, cx, y, h, o) {
  const hl = pShade(h, 0.3),
    hd = pShade(h, -0.25);
  if (o.bald) {
    a.rect(cx - 7, y + 5, 2, 5, h);
    a.rect(cx + 5, y + 5, 2, 5, h);
    a.line(cx - 3, y + 1, cx, y, '#ffffff');
    return;
  }
  a.ell(cx - 7, y, cx + 7, y + 9, h);
  a.rect(cx - 7, y + 4, 2, 6, h);
  a.rect(cx + 5, y + 4, 2, 6, h);
  a.poly(
    [
      [cx - 6, y + 3],
      [cx + 6, y + 3],
      [cx + 6, y + 6],
      [cx + 3, y + 5],
      [cx + 1, y + 7],
      [cx - 2, y + 5],
      [cx - 4, y + 7],
      [cx - 6, y + 6],
    ],
    h
  );
  a.line(cx - 4, y + 1, cx + 2, y, hl);
  a.line(cx - 5, y + 2, cx - 3, y + 1, hl);
  a.px(cx + 5, y + 3, hd);
  if (o.long) {
    a.poly(
      [
        [cx - 8, y + 4],
        [cx - 5, y + 4],
        [cx - 5, y + 17],
        [cx - 9, y + 19],
      ],
      h
    );
    a.poly(
      [
        [cx + 8, y + 4],
        [cx + 5, y + 4],
        [cx + 5, y + 17],
        [cx + 9, y + 19],
      ],
      hd
    );
  }
}
function tfHead(a, cx, y, P, o) {
  const h = P.h || '#3a2a1a';
  if (o.long || o.fem) tfHair(a, cx, y, h, { long: 1 });
  tfFace(a, cx, y + 2, P, o);
  if (!o.hood && !o.helmet) tfHair(a, cx, y, h, { bald: o.bald });
  if (o.hood) {
    const c = o.hood,
      cd = pShade(c, -0.3);
    a.poly(
      [
        [cx - 9, y + 14],
        [cx - 9, y + 4],
        [cx - 4, y - 1],
        [cx + 4, y - 1],
        [cx + 9, y + 4],
        [cx + 9, y + 14],
        [cx + 6, y + 14],
        [cx + 6, y + 5],
        [cx - 6, y + 5],
        [cx - 6, y + 14],
      ],
      c
    );
    a.line(cx + 8, y + 4, cx + 8, y + 13, cd);
    a.line(cx - 3, y, cx + 2, y - 1, pShade(c, 0.3));
  }
  if (o.mask)
    a.poly(
      [
        [cx - 6, y + 9],
        [cx + 6, y + 9],
        [cx + 6, y + 12],
        [cx + 3, y + 14],
        [cx - 3, y + 14],
        [cx - 6, y + 12],
      ],
      o.mask
    );
  if (o.hat) {
    a.rect(cx - 10, y + 3, 20, 2, o.hat);
    a.ell(cx - 6, y - 3, cx + 6, y + 4, o.hat);
    a.rect(cx - 6, y + 1, 12, 1, pShade(o.hat, 0.4));
    a.rect(cx - 10, y + 4, 20, 1, pShade(o.hat, -0.3));
    if (o.feather)
      a.poly(
        [
          [cx + 4, y - 1],
          [cx + 11, y - 6],
          [cx + 9, y - 1],
        ],
        o.feather
      );
  }
  if (o.straw) {
    a.ell(cx - 12, y + 2, cx + 12, y + 6, '#e8d080');
    a.ell(cx - 6, y - 3, cx + 6, y + 4, '#e8d080');
    a.rect(cx - 6, y + 1, 12, 1, '#a8702a');
    a.line(cx - 10, y + 5, cx + 10, y + 5, '#c8a858');
  }
  if (o.wizhat) {
    const c = o.wizhat;
    a.ell(cx - 11, y + 2, cx + 11, y + 6, c);
    a.poly(
      [
        [cx - 7, y + 4],
        [cx + 7, y + 4],
        [cx + 3, y - 3],
        [cx + 8, y - 5],
      ],
      c
    );
    a.line(cx - 3, y + 1, cx + 3, y - 2, pShade(c, 0.3));
    a.rect(cx - 7, y + 3, 14, 1, '#ffd34a');
  }
  if (o.helmet) {
    const c = o.helmet;
    a.ell(cx - 7, y - 1, cx + 7, y + 7, c);
    a.rect(cx - 8, y + 4, 16, 2, pShade(c, -0.25));
    a.line(cx - 4, y, cx + 1, y - 1, pShade(c, 0.4));
    if (o.lamp) {
      a.rect(cx - 1, y + 1, 3, 2, '#fff6c8');
      a.px(cx, y + 1, '#ffffff');
    }
  }
  if (o.crown) {
    a.poly(
      [
        [cx - 6, y + 2],
        [cx - 6, y - 3],
        [cx - 4, y],
        [cx - 2, y - 4],
        [cx, y - 1],
        [cx + 2, y - 4],
        [cx + 4, y],
        [cx + 6, y - 3],
        [cx + 6, y + 2],
      ],
      '#ffd34a'
    );
    a.rect(cx - 6, y + 1, 12, 1, '#c8902a');
    a.px(cx, y, '#e83a4a');
    a.px(cx - 4, y, '#3a8ae0');
    a.px(cx + 4, y, '#3a8ae0');
  }
  if (o.cap) {
    a.ell(cx - 6, y - 1, cx + 6, y + 4, '#f4f0e6');
    a.rect(cx - 6, y + 2, 12, 1, '#d8d0c0');
  }
  if (o.flower) {
    a.ell(cx + 3, y, cx + 6, y + 3, '#ff6a8a');
    a.px(cx + 4, y + 1, '#ffd34a');
  }
}
const TF = {
  man(a, P, o) {
    const cx = 18,
      s = P.s || '#eabf98',
      t = o.top || P.t || '#6a6a8a',
      T1 = pShade(t, 0.2),
      T2 = pShade(t, -0.25),
      pp = P.p || '#3a3a4a',
      k = P.k || '#3a2418';
    if (o.cape)
      a.poly(
        [
          [cx - 8, 16],
          [cx + 8, 16],
          [cx + 11, 33],
          [cx - 11, 33],
        ],
        o.cape
      );
    a.rect(cx - 6, 32, 5, 4, k);
    a.rect(cx + 1, 32, 5, 4, k);
    a.rect(cx - 6, 32, 5, 1, pShade(k, 0.3));
    a.rect(cx + 1, 32, 5, 1, pShade(k, 0.3));
    if (o.robe) {
      a.poly(
        [
          [cx - 8, 16],
          [cx + 8, 16],
          [cx + 10, 33],
          [cx - 10, 33],
        ],
        t
      );
      a.poly(
        [
          [cx - 8, 16],
          [cx - 4, 16],
          [cx - 6, 33],
          [cx - 10, 33],
        ],
        T1
      );
      a.poly(
        [
          [cx + 5, 16],
          [cx + 8, 16],
          [cx + 10, 33],
          [cx + 7, 33],
        ],
        T2
      );
      a.rect(cx - 10, 32, 20, 1, T2);
      a.line(cx, 18, cx, 31, T2);
    } else {
      a.rect(cx - 6, 25, 5, 7, pp);
      a.rect(cx + 1, 25, 5, 7, pp);
      a.rect(cx - 6, 25, 1, 7, pShade(pp, 0.2));
      a.rect(cx + 5, 25, 1, 7, pShade(pp, -0.25));
      a.poly(
        [
          [cx - 8, 16],
          [cx + 8, 16],
          [cx + 9, 26],
          [cx - 9, 26],
        ],
        t
      );
      a.poly(
        [
          [cx - 8, 16],
          [cx - 4, 16],
          [cx - 5, 26],
          [cx - 9, 26],
        ],
        T1
      );
      a.poly(
        [
          [cx + 5, 16],
          [cx + 8, 16],
          [cx + 9, 26],
          [cx + 6, 26],
        ],
        T2
      );
      a.rect(cx - 9, 24, 18, 2, pShade(pp, -0.3));
      a.rect(cx - 1, 24, 2, 2, '#c8a040');
    }
    if (o.apron) {
      a.poly(
        [
          [cx - 5, 18],
          [cx + 5, 18],
          [cx + 6, 31],
          [cx - 6, 31],
        ],
        o.apron === true ? '#f4f0e6' : o.apron
      );
      a.rect(cx - 5, 18, 10, 1, pShade(o.apron === true ? '#f4f0e6' : o.apron, -0.15));
    }
    if (o.vest) {
      a.poly(
        [
          [cx - 8, 16],
          [cx - 2, 16],
          [cx - 1, 25],
          [cx - 8, 25],
        ],
        o.vest
      );
      a.poly(
        [
          [cx + 2, 16],
          [cx + 8, 16],
          [cx + 8, 25],
          [cx + 1, 25],
        ],
        o.vest
      );
      a.px(cx - 2, 19, '#c8a040');
      a.px(cx - 2, 22, '#c8a040');
    }
    if (o.coat) {
      a.poly(
        [
          [cx - 8, 16],
          [cx - 1, 16],
          [cx - 1, 29],
          [cx - 9, 29],
        ],
        t
      );
      a.poly(
        [
          [cx + 1, 16],
          [cx + 8, 16],
          [cx + 9, 29],
          [cx + 1, 29],
        ],
        T2
      );
      a.poly(
        [
          [cx - 2, 16],
          [cx + 2, 16],
          [cx, 21],
        ],
        '#f4f0e6'
      );
    }
    a.rect(cx - 11, 17, 3, 8, o.robe ? t : T1);
    a.rect(cx + 8, 17, 3, 8, T2);
    a.rect(cx - 11, 25, 3, 3, s);
    a.rect(cx + 8, 25, 3, 3, pShade(s, -0.15));
    if (o.quill) {
      a.line(cx + 10, 26, cx + 14, 19, '#f0f0f0');
      a.line(cx + 11, 25, cx + 13, 21, '#d0d0d8');
    }
    a.rect(cx - 2, 14, 4, 3, pShade(s, -0.15));
    tfHead(a, cx, 1, P, o);
    if (o.lute) {
      a.ell(cx + 4, 20, cx + 12, 28, '#b8742a');
      a.ell(cx + 6, 22, cx + 10, 26, '#8a4a1a');
      a.ell(cx + 7, 23, cx + 9, 25, '#2a1408');
      a.rect(cx + 9, 12, 2, 10, '#6a3a1a');
      a.rect(cx + 8, 11, 4, 2, '#3a2010');
    }
    if (o.staff) {
      a.rect(cx + 12, 4, 2, 32, o.staff);
      a.ell(cx + 10, 1, cx + 15, 6, pShade(o.staff, 0.2));
    }
    if (o.spear) {
      a.rect(cx + 12, 4, 2, 32, '#6e4a2a');
      a.poly(
        [
          [cx + 11, 5],
          [cx + 13, -3 + 3],
          [cx + 15, 5],
        ],
        '#d8d8e8'
      );
      a.rect(cx + 10, 5, 6, 1, '#a8a8b8');
    }
    if (o.hammer) {
      a.rect(cx + 10, 18, 2, 10, '#6e4a2a');
      a.rect(cx + 8, 15, 6, 4, '#8a8a9a');
      a.rect(cx + 8, 15, 6, 1, '#b8b8c8');
    }
  },
  woman(a, P, o) {
    const cx = 18,
      s = P.s || '#eabf98',
      d = o.top || P.d || '#8a4a6a',
      D1 = pShade(d, 0.2),
      D2 = pShade(d, -0.25),
      k = P.k || '#3a2418';
    a.rect(cx - 5, 33, 4, 3, k);
    a.rect(cx + 1, 33, 4, 3, k);
    a.poly(
      [
        [cx - 7, 16],
        [cx + 7, 16],
        [cx + 8, 22],
        [cx + 12, 33],
        [cx - 12, 33],
        [cx - 8, 22],
      ],
      d
    );
    a.poly(
      [
        [cx - 7, 16],
        [cx - 3, 16],
        [cx - 4, 22],
        [cx - 7, 33],
        [cx - 12, 33],
        [cx - 8, 22],
      ],
      D1
    );
    a.poly(
      [
        [cx + 4, 16],
        [cx + 7, 16],
        [cx + 8, 22],
        [cx + 12, 33],
        [cx + 8, 33],
        [cx + 6, 22],
      ],
      D2
    );
    a.rect(cx - 12, 32, 24, 1, D2);
    for (const x of [cx - 6, cx, cx + 6]) a.line(x, 24, x + (x - cx) * 0.4, 31, D2);
    if (o.apron) {
      const ac = o.apron === true ? '#f4f0e6' : o.apron;
      a.poly(
        [
          [cx - 5, 20],
          [cx + 5, 20],
          [cx + 7, 32],
          [cx - 7, 32],
        ],
        ac
      );
      a.rect(cx - 5, 20, 10, 1, pShade(ac, -0.15));
    }
    if (o.panel)
      a.poly(
        [
          [cx - 3, 17],
          [cx + 3, 17],
          [cx + 5, 32],
          [cx - 5, 32],
        ],
        o.panel
      );
    a.rect(cx - 8, 21, 16, 1, o.sash || pShade(d, -0.35));
    a.rect(cx - 10, 17, 3, 7, d);
    a.rect(cx + 7, 17, 3, 7, D2);
    a.rect(cx - 10, 24, 3, 3, s);
    a.rect(cx + 7, 24, 3, 3, pShade(s, -0.15));
    a.rect(cx - 2, 14, 4, 3, pShade(s, -0.15));
    a.poly(
      [
        [cx - 4, 16],
        [cx + 4, 16],
        [cx, 19],
      ],
      pShade(s, -0.05)
    );
    tfHead(a, cx, 1, P, Object.assign({ fem: 1 }, o));
  },
  kid(a, P, o) {
    const cx = 18,
      s = P.s || '#eabf98',
      t = P.t || '#4a8ac8',
      pp = P.p || '#3a3a4a',
      k = P.k || '#3a2418';
    a.rect(cx - 5, 33, 4, 3, k);
    a.rect(cx + 1, 33, 4, 3, k);
    a.rect(cx - 5, 29, 4, 4, pp);
    a.rect(cx + 1, 29, 4, 4, pp);
    a.poly(
      [
        [cx - 6, 22],
        [cx + 6, 22],
        [cx + 7, 30],
        [cx - 7, 30],
      ],
      t
    );
    a.poly(
      [
        [cx - 6, 22],
        [cx - 3, 22],
        [cx - 4, 30],
        [cx - 7, 30],
      ],
      pShade(t, 0.2)
    );
    a.rect(cx - 9, 23, 3, 5, t);
    a.rect(cx + 6, 23, 3, 5, pShade(t, -0.2));
    a.rect(cx - 9, 28, 3, 2, s);
    a.rect(cx + 6, 28, 3, 2, s);
    a.rect(cx - 2, 20, 4, 2, pShade(s, -0.15));
    tfFace(a, cx, 10, P, {});
    tfHair(a, cx, 9, P.h || '#5a3a1a', {});
  },
  dwarf(a, P, o) {
    const cx = 18,
      s = P.s,
      t = P.t,
      b = P.b,
      B = P.B,
      pp = P.p,
      k = P.k,
      h = P.h,
      fem = o.fem;
    a.rect(cx - 8, 32, 6, 4, k);
    a.rect(cx + 2, 32, 6, 4, k);
    a.rect(cx - 7, 29, 5, 3, pp);
    a.rect(cx + 2, 29, 5, 3, pp);
    a.poly(
      [
        [cx - 10, 18],
        [cx + 10, 18],
        [cx + 11, 30],
        [cx - 11, 30],
      ],
      t
    );
    a.poly(
      [
        [cx - 10, 18],
        [cx - 6, 18],
        [cx - 7, 30],
        [cx - 11, 30],
      ],
      pShade(t, 0.2)
    );
    a.poly(
      [
        [cx + 7, 18],
        [cx + 10, 18],
        [cx + 11, 30],
        [cx + 8, 30],
      ],
      pShade(t, -0.25)
    );
    a.rect(cx - 11, 26, 22, 2, B);
    a.rect(cx - 2, 26, 4, 2, pShade(B, 0.3));
    if (o.apron)
      a.poly(
        [
          [cx - 6, 19],
          [cx + 6, 19],
          [cx + 7, 30],
          [cx - 7, 30],
        ],
        '#7a4a24'
      );
    a.rect(cx - 13, 19, 3, 7, pShade(t, 0.1));
    a.rect(cx + 10, 19, 3, 7, pShade(t, -0.25));
    a.rect(cx - 13, 26, 3, 3, s);
    a.rect(cx + 10, 26, 3, 3, pShade(s, -0.15));
    a.ell(cx - 7, 7, cx + 7, 19, s);
    a.poly(
      [
        [cx + 3, 9],
        [cx + 7, 12],
        [cx + 6, 17],
        [cx + 3, 19],
        [cx + 5, 14],
      ],
      pShade(s, -0.18)
    );
    for (const ex of [cx - 4, cx + 2]) {
      a.rect(ex, 12, 2, 1, '#1b1012');
      a.px(ex, 13, '#2a1e1a');
      a.px(ex + 1, 13, '#f6f4f0');
    }
    a.ell(cx - 1, 14, cx + 1, 16, pShade(s, -0.12));
    if (!fem) {
      a.poly(
        [
          [cx - 8, 14],
          [cx - 4, 16],
          [cx + 4, 16],
          [cx + 8, 14],
          [cx + 8, 20],
          [cx + 5, 26],
          [cx, 28],
          [cx - 5, 26],
          [cx - 8, 20],
        ],
        b
      );
      for (const x of [cx - 4, cx, cx + 4]) a.line(x, 18, x, 25, pShade(b, -0.18));
      a.rect(cx - 2, 17, 4, 1, pShade(b, -0.4));
      a.rect(cx - 4, 10, 3, 1, pShade(h, -0.3));
      a.rect(cx + 1, 10, 3, 1, pShade(h, -0.3));
    } else {
      a.rect(cx - 1, 17, 2, 1, '#c8606a');
      a.px(cx - 4, 16, '#e8a0a0');
      a.px(cx + 3, 16, '#e8a0a0');
      a.poly(
        [
          [cx - 9, 9],
          [cx - 6, 9],
          [cx - 7, 22],
          [cx - 10, 24],
        ],
        h
      );
      a.poly(
        [
          [cx + 9, 9],
          [cx + 6, 9],
          [cx + 7, 22],
          [cx + 10, 24],
        ],
        pShade(h, -0.2)
      );
    }
    a.ell(cx - 8, 5, cx + 8, 12, h);
    a.rect(cx - 8, 9, 16, 2, pShade(h, -0.25));
    a.line(cx - 4, 6, cx + 2, 5, pShade(h, 0.35));
    if (o.crown) {
      a.poly(
        [
          [cx - 6, 7],
          [cx - 6, 2],
          [cx - 4, 5],
          [cx - 2, 1],
          [cx, 4],
          [cx + 2, 1],
          [cx + 4, 5],
          [cx + 6, 2],
          [cx + 6, 7],
        ],
        '#ffd34a'
      );
      a.px(cx, 4, '#e83a4a');
    }
  },
  king(a, P, o) {
    const cx = 18,
      s = P.s,
      r = P.r,
      R = P.R,
      w = P.w,
      k = P.k,
      g = P.g;
    a.rect(cx - 6, 35, 5, 1, k);
    a.rect(cx + 1, 35, 5, 1, k);
    a.poly(
      [
        [cx - 9, 17],
        [cx + 9, 17],
        [cx + 12, 35],
        [cx - 12, 35],
      ],
      r
    );
    a.poly(
      [
        [cx - 9, 17],
        [cx - 5, 17],
        [cx - 8, 35],
        [cx - 12, 35],
      ],
      pShade(r, 0.18)
    );
    a.poly(
      [
        [cx + 6, 17],
        [cx + 9, 17],
        [cx + 12, 35],
        [cx + 9, 35],
      ],
      pShade(r, -0.25)
    );
    a.rect(cx - 2, 18, 4, 17, R);
    for (let y = 20; y < 34; y += 3) a.px(cx, y, '#1b1012');
    a.rect(cx - 12, 33, 24, 2, R);
    for (let x = cx - 11; x < cx + 12; x += 3) a.px(x, 34, '#1b1012');
    a.ell(cx - 10, 15, cx + 10, 20, R);
    a.rect(cx - 12, 19, 3, 8, r);
    a.rect(cx + 9, 19, 3, 8, pShade(r, -0.25));
    a.rect(cx - 12, 27, 3, 3, s);
    a.rect(cx + 9, 27, 3, 3, s);
    a.rect(cx + 12, 15, 2, 20, g);
    a.ell(cx + 11, 12, cx + 15, 16, '#e83a4a');
    tfFace(a, cx, 4, { s, h: w }, { beard: w, brow: w });
    a.rect(cx - 7, 6, 2, 6, w);
    a.rect(cx + 5, 6, 2, 6, w);
    a.ell(cx - 6, 3, cx + 6, 7, w);
    a.poly(
      [
        [cx - 6, 5],
        [cx - 6, 0],
        [cx - 4, 3],
        [cx - 2, -1 + 1],
        [cx, 2],
        [cx + 2, 0],
        [cx + 4, 3],
        [cx + 6, 0],
        [cx + 6, 5],
      ],
      g
    );
    a.rect(cx - 6, 4, 12, 1, pShade(g, -0.3));
    a.px(cx, 3, '#e83a4a');
    a.px(cx - 4, 4, '#3a8ae0');
    a.px(cx + 4, 4, '#3a8ae0');
  },
  queen(a, P, o) {
    TF.woman(a, { s: P.s, h: P.h, d: P.p, k: P.k }, { panel: P.P, crown: 1, sash: P.g });
  },
  guard(a, P, o) {
    const cx = 18;
    TF.man(a, { s: P.s, h: P.H, t: P.p, p: P.p, k: P.k }, { spear: 1, helmet: P.h });
    a.poly(
      [
        [cx - 6, 16],
        [cx + 6, 16],
        [cx + 6, 30],
        [cx - 6, 30],
      ],
      P.t
    );
    a.rect(cx - 1, 16, 2, 14, P.T);
    a.rect(cx - 6, 23, 12, 1, P.T);
    a.rect(cx - 6, 30, 12, 1, pShade(P.t, -0.3));
    a.rect(cx - 1, 7, 2, 5, P.H);
  },
  smith(a, P, o) {
    TF.man(
      a,
      { s: P.b, h: '#3a2a1a', t: P.s, p: '#4a3a2a', k: P.k },
      { bald: 1, beard: '#5a3a24', apron: P.a, hammer: 1 }
    );
  },
  nun(a, P, o) {
    const cx = 18;
    TF.woman(a, { s: P.s, h: P.v, d: P.b, k: P.k }, {});
    a.poly(
      [
        [cx - 9, 18],
        [cx - 9, 4],
        [cx - 5, 0],
        [cx + 5, 0],
        [cx + 9, 4],
        [cx + 9, 18],
        [cx + 6, 18],
        [cx + 6, 4],
        [cx - 6, 4],
        [cx - 6, 18],
      ],
      P.v
    );
    a.poly(
      [
        [cx - 7, 3],
        [cx + 7, 3],
        [cx + 7, 6],
        [cx - 7, 6],
      ],
      P.w
    );
    a.poly(
      [
        [cx - 6, 15],
        [cx + 6, 15],
        [cx + 4, 19],
        [cx - 4, 19],
      ],
      P.w
    );
    a.rect(cx - 1, 20, 2, 6, P.c);
    a.rect(cx - 3, 22, 6, 2, P.c);
  },
  wiz(a, P, o) {
    const cx = 18,
      h = P.h,
      H2 = P.H,
      b = P.b,
      B2 = P.B;
    a.rect(cx - 6, 34, 5, 2, P.k);
    a.rect(cx + 1, 34, 5, 2, P.k);
    a.poly(
      [
        [cx - 9, 14],
        [cx + 9, 14],
        [cx + 11, 34],
        [cx - 11, 34],
      ],
      b
    );
    a.poly(
      [
        [cx + 5, 14],
        [cx + 9, 14],
        [cx + 11, 34],
        [cx + 7, 34],
      ],
      B2
    );
    a.rect(cx - 11, 33, 22, 1, B2);
    a.line(cx, 17, cx, 32, B2);
    a.rect(cx - 12, 16, 3, 9, b);
    a.rect(cx + 9, 16, 3, 9, B2);
    a.rect(cx - 12, 25, 3, 3, P.s);
    a.rect(cx + 9, 25, 3, 3, P.s);
    a.rect(cx + 12, 2, 2, 34, P.w);
    a.ell(cx + 10, 0, cx + 15, 5, pShade(P.w, 0.2));
    a.poly(
      [
        [cx - 9, 16],
        [cx - 9, 5],
        [cx - 3, -1],
        [cx + 4, -1],
        [cx + 9, 5],
        [cx + 9, 16],
      ],
      h
    );
    a.poly(
      [
        [cx + 4, 0],
        [cx + 9, 5],
        [cx + 9, 16],
        [cx + 6, 16],
        [cx + 6, 6],
      ],
      H2
    );
    a.ell(cx - 6, 4, cx + 6, 15, P.d);
    a.rect(cx - 4, 8, 2, 1, P.y);
    a.rect(cx + 2, 8, 2, 1, P.y);
    a.poly(
      [
        [cx - 5, 11],
        [cx + 5, 11],
        [cx + 4, 18],
        [cx, 22],
        [cx - 4, 18],
      ],
      P.g
    );
    for (const x of [cx - 2, cx + 1]) a.line(x, 13, x, 19, pShade(P.g, -0.18));
  },
  inkwell(a, P, o) {
    TF.man(a, { s: P.s, h: '#3a2a1a', t: P.b, p: P.K, k: P.k }, { coat: 1, hat: P.K, feather: P.f, quill: 1 });
    const cx = 18;
    a.rect(cx - 8, 16, 16, 1, P.o);
    a.rect(cx - 2, 16, 4, 3, P.f);
  },
};

// #region TF_SPEC: see ../data/1049-tf-spec.js
/* TF_SPEC: see ../data/1049-tf-spec.js */
function tfSpecFor(spr) {
  let key = null;
  for (const k in NPCSPR)
    if (NPCSPR[k] === spr) {
      key = k;
      break;
    }
  if (key && TF_SPEC[key]) return TF_SPEC[key];
  if (key === 'maid') return TF_SPEC.maid;
  if (spr.map === VMAP.man) return ['man', {}];
  if (spr.map === VMAP.woman) return ['woman', {}];
  if (spr.map === VMAP.kid) return ['kid', {}];
  if (VMAP.dwarf && spr.map === VMAP.dwarf) return ['dwarf', {}];
  return null;
}
function tfBuild(spr, spec) {
  const H = spr.map.length * 3,
    a = hrPaint(36, H, H - 36),
    P = Object.assign({ s: '#eabf98', k: '#3a2418' }, spr.pal),
    o = {};
  for (const [k, v] of Object.entries(spec[1])) o[k] = typeof v === 'string' && v[0] === '@' ? P[v.slice(1)] : v;
  if (spec[0] === 'maid' || (spec[0] === 'woman' && P.a && o.apron)) o.apron = P.a || true;
  TF[spec[0]](a, P, o);
  return { W: 36, H, C: a.C, g: a.g, pal: P };
}
hook(
  'hrBuildNpc',
  'v3.185: hand drawn townsfolk',
  bn0 =>
    function (spr) {
      const sp = tfSpecFor(spr);
      if (sp) {
        try {
          return tfBuild(spr, sp);
        } catch (e) {
          errNote(e, 110);
        }
      }
      return bn0(spr);
    }
);

// #endregion
// #region towns, the homestead and other interiors draw at 3× too, unless the player…
/* towns, the homestead and other interiors draw at 3× too, unless the player has zoomed out */
const czBase = czZoomable,
  userZoomedOut = () => !!(TUI && TUI.on && czBase() && Math.min(TUI.z, czMax()) > 1.01);
const hrTown = () =>
  !!(S && S.scene === 'castle' && IM && !IM.ship && IM.id !== 'ship_top' && !hrBig() && !userZoomedOut());
{
  const hs2 = hrScene;
  hrScene = () => hs2() || hrTown();
}
// #endregion
// #region v3.185.1: towns stay zoomable (so the magnifier shows); at 1× the 3× drawing…
/* v3.185.1: towns stay zoomable (so the magnifier shows); at 1× the 3× drawing is not a zoom-out */
hook(
  'czActive',
  'v3.185: v3.185.1: towns stay zoomable (so the magnifier…',
  ca2 =>
    function () {
      if (hrTown()) return false;
      return ca2();
    }
);
// #endregion
