/* ================= v3.230: Bobby, hand-drawn from scratch like the heroes — from his portrait: black hair greying at the temples, a bushy
   mustache and stubble, a red flannel shirt with the sleeves rolled, blue overalls with brass buttons, and work boots — front and back, with a walk ================= */
const BOB_PAL = { s: '#d8a070', h: '#1c1a20', g: '#8a8890', f: '#b8423a', o: '#3a5a8a', k: '#5a3a22', c: '#e8e0c8' };
function bobLegs(a, P, back) {
  const [L, R] = P._lift || [0, 0],
    o = P.o,
    O1 = pShade(o, 0.2),
    O2 = pShade(o, -0.28),
    k = P.k,
    K1 = pShade(k, 0.28),
    K2 = pShade(k, -0.4);
  /* denim legs, cuffs rolled once */ a.poly(
    [
      [10, 30],
      [16, 30],
      [15, 37 - L],
      [10, 37 - L],
    ],
    o
  );
  a.poly(
    [
      [17, 30],
      [23, 30],
      [23, 37 - R],
      [18, 37 - R],
    ],
    o
  );
  a.line(back ? 15 : 11, 31, back ? 15 : 11, 36 - L, back ? O2 : O1);
  a.line(back ? 18 : 22, 31, back ? 18 : 22, 36 - R, back ? O1 : O2);
  a.line(16, 30, 16, 33, O2);
  a.rect(10, 36 - L, 6, 1, O1);
  a.rect(17, 36 - R, 7, 1, O1);
  /* work boots */ for (const [x, d] of [
    [8, L],
    [17, R],
  ]) {
    a.rect(x, 37 - d, 8, 4, k);
    a.rect(x, 37 - d, 8, 1, K1);
    a.rect(x, 40 - d, 8, 1, K2);
    a.rect(back ? x + 5 : x, 38 - d, 2, 2, pShade(k, -0.15));
    a.px(x + 3, 38 - d, '#c8a050');
  }
}
function bobFlannel(a, x0, y0, w, h, f) {
  const F1 = pShade(f, -0.3),
    F2 = pShade(f, -0.15),
    F3 = pShade(f, 0.12);
  a.rect(x0, y0, w, h, f);
  for (let x = x0 + 1; x < x0 + w; x += 4) a.line(x, y0, x, y0 + h - 1, F1);
  for (let y = y0 + 2; y < y0 + h; y += 3) a.line(x0, y, x0 + w - 1, y, F2);
  a.line(x0, y0, x0, y0 + h - 1, F3);
}
HR_ART.bobby = function (a, P) {
  const sw = P._sw || 0,
    s = P.s,
    S1 = pShade(s, -0.18),
    S2 = pShade(s, -0.32),
    SL = pShade(s, 0.18),
    h = P.h,
    HL = pShade(h, 0.35),
    gr = P.g,
    f = P.f,
    o = P.o,
    O1 = pShade(o, 0.2),
    O2 = pShade(o, -0.28),
    ink = '#1b1012';
  bobLegs(a, P, false);
  /* flannel shirt body */ bobFlannel(a, 8, 20, 17, 11, f);
  /* overall bib, straps and brass buttons */ a.poly(
    [
      [11, 23],
      [21, 23],
      [22, 31],
      [10, 31],
    ],
    o
  );
  a.line(11, 23, 10, 31, O1);
  a.line(21, 23, 22, 31, O2);
  a.rect(11, 23, 11, 1, O1);
  a.rect(13, 25, 6, 3, O2);
  a.rect(13, 25, 6, 1, o);
  a.px(16, 26, O1);
  /* the bib pocket, with a pencil stub */ a.px(14, 24, '#e8c060');
  a.px(14, 23, '#e8c060');
  a.line(10, 20, 12, 23, o);
  a.line(11, 20, 13, 23, o);
  a.line(22, 20, 20, 23, o);
  a.line(21, 20, 19, 23, o);
  a.px(12, 23, '#e8c060');
  a.px(20, 23, '#e8c060');
  a.px(12, 22, '#fff0a0');
  a.px(20, 22, '#fff0a0');
  a.rect(9, 30, 15, 1, O2);
  a.rect(10, 30, 3, 1, o);
  /* sleeves rolled to the elbow, strong forearms */ const ly = sw,
    ry = -sw;
  bobFlannel(a, 5, 21, 4, 6, f);
  a.rect(5, 26, 4, 1, '#e0c8b0');
  a.rect(5, 27, 3, 4 + ly, s);
  a.line(5, 27, 5, 30 + ly, S1);
  a.rect(4, 31 + ly, 4, 3, s);
  a.px(4, 33 + ly, S1);
  bobFlannel(a, 24, 21, 4, 6, f);
  a.rect(24, 26, 4, 1, '#e0c8b0');
  a.rect(25, 27, 3, 4 + ry, s);
  a.line(27, 27, 27, 30 + ry, S1);
  a.rect(25, 31 + ry, 4, 3, s);
  a.px(28, 33 + ry, S1);
  /* collar and neck */ a.rect(13, 19, 7, 2, S1);
  a.poly(
    [
      [12, 20],
      [15, 22],
      [13, 22],
    ],
    P.c
  );
  a.poly(
    [
      [21, 20],
      [18, 22],
      [20, 22],
    ],
    P.c
  );
  /* a weathered, friendly face */ a.ell(10, 5, 22, 19, s);
  a.rect(11, 10, 2, 6, SL);
  a.poly(
    [
      [20, 8],
      [22, 12],
      [21, 17],
      [18, 19],
    ],
    S1
  );
  a.rect(9, 11, 2, 4, s);
  a.px(9, 13, S1);
  a.rect(22, 11, 2, 4, S1);
  a.px(23, 13, S2);
  /* short black hair, neatly cut, grey at the temples */ a.ell(10, 3, 22, 9, h, 'h');
  a.rect(10, 6, 1, 5, h, 'h');
  a.rect(22, 6, 1, 5, h, 'h');
  a.poly(
    [
      [11, 7],
      [14, 6],
      [18, 7],
      [21, 6],
      [21, 8],
      [18, 8],
      [14, 8],
      [11, 8],
    ],
    h,
    'h'
  );
  a.line(12, 4, 17, 3, HL);
  a.line(18, 4, 20, 5, HL);
  a.rect(10, 9, 1, 3, gr);
  a.rect(22, 9, 1, 3, pShade(gr, -0.15));
  a.px(11, 8, gr);
  a.px(21, 8, gr);
  /* brows, smiling crinkled eyes, crow's feet */ a.rect(12, 10, 3, 1, h);
  a.rect(18, 10, 3, 1, h);
  a.rect(12, 12, 3, 1, ink);
  a.px(12, 13, S1);
  a.px(14, 13, S1);
  a.rect(18, 12, 3, 1, ink);
  a.px(18, 13, S1);
  a.px(20, 13, S1);
  a.px(11, 12, S2);
  a.px(11, 13, S2);
  a.px(21, 12, S2);
  a.px(21, 13, S2);
  /* nose, rosy cheeks */ a.rect(16, 12, 1, 3, S1);
  a.px(17, 14, S2);
  a.px(15, 14, S1);
  a.px(13, 14, '#d8806a');
  a.px(19, 14, '#c8705a');
  /* the bushy black mustache, a smile under it, and stubble */ a.rect(13, 15, 7, 2, h);
  a.px(12, 16, h);
  a.px(20, 16, h);
  a.px(12, 17, h);
  a.px(20, 17, h);
  a.line(14, 15, 18, 15, pShade(h, 0.18));
  a.rect(14, 17, 5, 1, '#8a3a2a');
  a.px(13, 17, pShade(s, -0.3));
  a.px(19, 17, pShade(s, -0.3));
  for (const [x, y] of [
    [12, 18],
    [14, 18],
    [16, 18],
    [18, 18],
    [20, 18],
    [13, 19],
    [15, 19],
    [17, 19],
    [19, 19],
    [11, 16],
    [21, 16],
  ])
    a.px(x, y, pShade(s, -0.26));
};
HR_BACK.bobby = function (a, P) {
  const sw = P._sw || 0,
    s = P.s,
    S1 = pShade(s, -0.18),
    h = P.h,
    HL = pShade(h, 0.3),
    HD = pShade(h, -0.3),
    gr = P.g,
    f = P.f,
    o = P.o,
    O1 = pShade(o, 0.2),
    O2 = pShade(o, -0.28);
  bobLegs(a, P, true);
  bobFlannel(a, 8, 20, 17, 11, f);
  /* the seat of the overalls, two back pockets, and the straps crossing in an X */ a.rect(9, 27, 15, 4, o);
  a.rect(9, 27, 15, 1, O1);
  a.rect(10, 28, 5, 3, O2);
  a.rect(18, 28, 5, 3, O2);
  a.rect(10, 28, 5, 1, o);
  a.rect(18, 28, 5, 1, o);
  a.line(10, 20, 21, 27, o);
  a.line(11, 20, 22, 27, o);
  a.line(22, 20, 11, 27, o);
  a.line(21, 20, 10, 27, o);
  a.rect(15, 22, 3, 3, O2);
  a.px(16, 23, '#e8c060');
  const ly = -sw,
    ry = sw;
  bobFlannel(a, 5, 21, 4, 6, f);
  a.rect(5, 26, 4, 1, '#e0c8b0');
  a.rect(5, 27, 3, 4 + ly, S1);
  a.rect(4, 31 + ly, 4, 3, S1);
  bobFlannel(a, 24, 21, 4, 6, f);
  a.rect(24, 26, 4, 1, '#e0c8b0');
  a.rect(25, 27, 3, 4 + ry, S1);
  a.rect(25, 31 + ry, 4, 3, S1);
  /* collar, neck and the back of his head */ a.rect(13, 18, 7, 3, S1);
  a.rect(12, 19, 9, 2, P.c);
  a.rect(12, 20, 9, 1, pShade(P.c, -0.2));
  a.ell(10, 3, 22, 18, h, 'h');
  a.rect(10, 6, 1, 7, h, 'h');
  a.rect(22, 6, 1, 7, HD, 'h');
  a.line(11, 4, 18, 3, HL);
  a.line(12, 7, 14, 6, HL);
  a.line(19, 9, 21, 12, HD);
  a.rect(10, 10, 1, 3, gr);
  a.rect(22, 10, 1, 3, pShade(gr, -0.15));
  a.rect(13, 16, 7, 1, pShade(gr, -0.1));
  a.rect(13, 17, 7, 1, S1); /* a greying nape */
  a.rect(9, 11, 1, 4, s);
  a.rect(23, 11, 1, 4, S1);
};
{
  /* Bobby joins the heroes' drawing: same size, same 3× hand-drawn sprite, poses for walking */ const B = NPCSPR.bobby;
  B.pal = Object.assign({}, B.pal, BOB_PAL, { t: '#b8423a', p: '#3a5a8a', k: '#5a3a22' });
  B.map = ['............', '............', ...VMAP.man];
  B.hrKey = 'bobby';
  SPR.bobby = B;
  try {
    HR.cache.delete('bobby');
  } catch (e) {
    errNote(e, 153);
  }
}
// #region while Bobby walks: front, back or side view by direction, and a stepping…
/* while Bobby walks: front, back or side view by direction, and a stepping walk cycle */
{
  const view = n => {
    if (!(n.ox || n.oy)) return null;
    const dx = -Math.sign(n.ox || 0),
      dy = -Math.sign(n.oy || 0);
    return Math.abs(n.oy || 0) > Math.abs(n.ox || 0)
      ? { v: dy < 0 ? 'b' : 'f', flip: false }
      : { v: 'f', flip: dx > 0 };
  };
  /* Bobby's place in the people list, found again only when the list changes */
  let bobL = null,
    bobLen = -1,
    bobN = null;
  hook(
    'drawSprite',
    'v3.230: while Bobby walks: front, back or side view',
    ds =>
      function (c, spr, x, y, o) {
        if (
          spr === NPCSPR.bobby &&
          !(o && (o.lie || o.ko)) &&
          typeof hrDrawPose === 'function' &&
          HR.on &&
          hrScene() &&
          c === ctx
        ) {
          const L = NPCS || [];
          if (L !== bobL || L.length !== bobLen || !bobN || bobN.spr !== 'bobby') {
            bobL = L;
            bobLen = L.length;
            bobN = L.find(q => q.spr === 'bobby') || null;
          }
          const n = bobN;
          const V = n && view(n);
          if (V) {
            const st = [1, 0, 2, 0][Math.floor(S.t * 7) % 4];
            if (hrDrawPose(c, spr, x, y, V.v, st, V.flip)) return;
          }
        }
        return ds.apply(this, arguments);
      }
  );
}
// #endregion
