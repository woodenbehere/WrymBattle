/* ================= v3.242: hand-drawn villager portraits (the heroes' and Bobby's 32x32 style) — coffee-bar customers and the diner chess regulars ================= */
const VP_IRIS = ['#3a5a8a', '#4a2e1c', '#2e5a3a', '#6a4a2a', '#3a3a4a'];
const VP_CACHE = new Map();
// #region look: s skin, h hair, sh clothes, st hair style 0-7, hat 0-4, gl glasses, bd…
/* look: s skin, h hair, sh clothes, st hair style 0-7, hat 0-4, gl glasses, bd 0/1/2 (none, mustache, beard), fr freckles, er earrings, gw garment 0-4, ir iris, age 0/1 */
function vpLook(seed) {
  let a = seed >>> 0 || 1;
  const r = () => {
      a = (a * 1664525 + 1013904223) >>> 0;
      return a / 4294967296;
    },
    pk = L => L[Math.floor(r() * L.length)];
  const old = r() < 0.18,
    fem = r() < 0.55,
    st = fem ? pk([1, 2, 5, 6, 7, 1, 7]) : pk([0, 3, 4, 6, 0, 3]);
  return {
    s: pk(BA_SKIN),
    h: old ? pk(['#b8b4ae', '#d8d4cc', '#8e8a86']) : pk(BA_HAIR),
    sh: pk(BA_SHIRT),
    st,
    age: old ? 1 : 0,
    hat: r() < 0.22 ? pk([1, 2, 3, 4]) : 0,
    gl: r() < 0.18,
    bd: !fem && r() < 0.35 ? pk([1, 2]) : 0,
    fr: r() < 0.2,
    er: fem && r() < 0.4,
    gw: fem ? pk([1, 2, 0, 4]) : pk([0, 3, 2, 4]),
    ir: pk(VP_IRIS),
  };
}
function vilPort(L, mood, frame) {
  const key = JSON.stringify([L, mood || 'n', frame || 0]);
  let cv = VP_CACHE.get(key);
  if (cv) return cv;
  cv = document.createElement('canvas');
  cv.width = 32;
  cv.height = 32;
  const x = cv.getContext('2d');
  const R = (X, Y, W, H, col) => {
      x.fillStyle = col;
      x.fillRect(X, Y, W, H);
    },
    D = (X, Y, col) => R(X, Y, 1, 1, col);
  const skin = L.s,
    sk2 = pShade(skin, -0.18),
    sk3 = pShade(skin, -0.32),
    skL = pShade(skin, 0.22),
    ink = '#1b1012',
    hair = L.h,
    hd = pShade(hair, -0.3),
    hl = pShade(hair, 0.35),
    sh = L.sh,
    shD = pShade(sh, -0.3),
    shL = pShade(sh, 0.25);
  if (frame) {
    R(0, 0, 32, 32, '#3a2c1e');
    R(1, 1, 30, 30, '#4a3826');
    R(3, 3, 26, 26, '#56422c');
    R(6, 6, 20, 20, '#604a32');
  }
  /* long hair falls behind the shoulders */
  if (L.st === 1 || L.st === 5) {
    R(6, 9, 4, 17, hd);
    R(22, 9, 4, 17, hd);
    R(7, 10, 2, 14, hair);
    R(23, 10, 1, 14, hd);
  }
  if (L.st === 6) {
    R(6, 4, 20, 14, hair);
    R(5, 7, 22, 9, hair);
    R(4, 9, 2, 6, hd);
    R(26, 9, 2, 6, hd);
    for (let k = 0; k < 9; k++) D(6 + ((k * 7) % 20), 5 + ((k * 5) % 11), hl);
  }
  /* shoulders and clothes */
  for (let y = 23; y < 32; y++) {
    const w = Math.min(30, (16 + (y - 23) * 2.2) | 0),
      x0 = 16 - (w >> 1);
    R(x0, y, w, 1, sh);
    R(x0, y, 2, 1, shD);
    R(x0 + w - 3, y, 3, 1, shD);
    R(x0 + 2, y, 2, 1, shL);
  }
  if (L.gw === 0) {
    R(12, 22, 3, 3, '#f2ece0');
    R(17, 22, 3, 3, '#e2dccc');
    D(16, 25, shD);
    D(16, 27, shD);
    D(16, 29, shD);
  } /* collared shirt */ else if (L.gw === 1) {
    R(11, 22, 10, 3, '#f6f0e4');
    for (let k = 11; k < 21; k += 2) D(k, 25, '#f6f0e4');
    D(16, 23, '#e86a8a');
    D(15, 23, pShade('#e86a8a', -0.2));
  } /* dress with a lace collar and a little bow */ else if (L.gw === 2) {
    R(11, 25, 10, 7, '#f0e8d8');
    R(11, 25, 10, 1, '#ffffff');
    R(10, 24, 2, 2, '#e0d4c0');
    R(20, 24, 2, 2, '#e0d4c0');
    D(16, 28, '#c8b8a0');
  } /* apron */ else if (L.gw === 3) {
    R(7, 25, 6, 7, '#4a3424');
    R(19, 25, 6, 7, '#4a3424');
    R(13, 23, 6, 9, '#ece4d4');
    D(12, 27, '#d8b048');
    D(12, 30, '#d8b048');
  } /* vest over a shirt */ else {
    R(10, 22, 12, 3, pShade(sh, 0.45));
    R(10, 22, 12, 1, pShade(sh, 0.6));
    R(18, 24, 3, 5, pShade(sh, 0.35));
    R(19, 28, 3, 2, pShade(sh, 0.2));
  } /* knitted scarf */
  /* neck and face */
  R(13, 19, 6, 5, sk2);
  R(13, 19, 6, 1, sk3);
  R(14, 22, 4, 1, sk3);
  R(10, 7, 12, 13, skin);
  R(11, 6, 10, 1, skin);
  R(9, 9, 1, 8, skin);
  R(22, 9, 1, 8, skin);
  R(11, 20, 10, 1, skin);
  R(12, 21, 8, 1, sk2);
  R(20, 9, 2, 10, sk2);
  R(19, 18, 2, 2, sk2);
  R(10, 8, 2, 4, skL);
  R(8, 12, 1, 4, skin);
  R(23, 12, 1, 4, sk2);
  D(8, 13, sk2);
  D(23, 13, sk3);
  if (L.er) {
    D(8, 16, '#e8c048');
    D(23, 16, '#c8a038');
  }
  /* eyes by mood */
  const brow = L.age ? pShade(hair, -0.15) : pShade(hair, -0.35);
  if (mood === 'happy') {
    R(11, 14, 3, 1, ink);
    R(18, 14, 3, 1, ink);
    D(11, 13, ink);
    D(20, 13, ink);
    D(12, 13, ink);
    D(19, 13, ink);
    R(11, 10, 3, 1, brow);
    R(18, 10, 3, 1, brow);
  } else {
    R(11, 13, 3, 2, '#f4f0ea');
    R(18, 13, 3, 2, '#f4f0ea');
    R(12, 13, 2, 2, L.ir);
    R(19, 13, 2, 2, L.ir);
    D(12, 13, ink);
    D(19, 13, ink);
    R(11, 12, 3, 1, ink);
    R(18, 12, 3, 1, ink);
    if (mood === 'cross') {
      R(11, 10, 3, 1, brow);
      R(18, 10, 3, 1, brow);
      D(13, 11, brow);
      D(18, 11, brow);
    } else {
      R(11, 10, 3, 1, brow);
      R(18, 10, 3, 1, brow);
    }
  }
  if (L.age) {
    D(10, 15, sk3);
    D(21, 15, sk3);
    R(13, 8, 6, 1, sk2);
    D(12, 17, sk2);
    D(19, 17, sk2);
  }
  R(15, 15, 1, 3, sk2);
  D(16, 17, sk3); /* nose */
  if (L.fr)
    for (const [a, b] of [
      [11, 16],
      [13, 16],
      [12, 17],
      [19, 16],
      [20, 17],
      [18, 16],
    ])
      D(a, b, pShade(skin, -0.25));
  else {
    D(11, 16, '#e88a7a');
    D(20, 16, '#d87a6a');
  }
  if (mood === 'happy') {
    R(13, 18, 6, 1, ink);
    R(14, 19, 4, 1, '#8a2a2a');
    D(13, 18, sk3);
    D(18, 18, sk3);
  } else if (mood === 'cross') {
    R(14, 19, 4, 1, sk3);
    D(13, 20, sk3);
    D(18, 20, sk3);
  } else R(14, 19, 4, 1, sk3);
  if (L.bd === 1) {
    R(12, 18, 8, 1, hair);
    R(11, 19, 2, 1, hair);
    R(19, 19, 2, 1, hair);
    R(13, 18, 6, 1, hl);
  }
  if (L.bd === 2) {
    R(10, 16, 2, 4, hair);
    R(20, 16, 2, 4, hd);
    R(11, 19, 10, 2, hair);
    R(12, 21, 8, 1, hair);
    R(13, 22, 6, 1, hd);
    R(13, 18, 6, 1, hair);
    R(14, 19, 4, 1, mood === 'happy' ? '#8a2a2a' : sk3);
  }
  if (L.gl) {
    const f = '#3a2a20';
    R(10, 12, 5, 4, f);
    R(17, 12, 5, 4, f);
    R(11, 13, 3, 2, 'rgba(220,235,255,.35)');
    R(18, 13, 3, 2, 'rgba(220,235,255,.35)');
    R(15, 13, 2, 1, f);
    D(9, 13, f);
    D(22, 13, f);
    if (mood !== 'happy') {
      D(12, 13, L.ir);
      D(19, 13, L.ir);
    }
    D(11, 13, '#ffffff');
    D(18, 13, '#ffffff');
  }
  /* hair styles */
  const st = L.st;
  if (st === 0) {
    R(9, 3, 14, 5, hair);
    R(8, 5, 2, 5, hair);
    R(22, 5, 2, 5, hd);
    R(10, 7, 3, 2, hair);
    R(15, 7, 3, 1, hair);
    R(19, 7, 3, 2, hd);
    R(11, 3, 9, 1, hl);
    R(9, 4, 4, 1, hl);
    D(13, 2, hair);
    D(17, 2, hair);
  } /* short and tousled */ else if (st === 1) {
    R(9, 3, 14, 5, hair);
    R(8, 5, 2, 8, hair);
    R(22, 5, 2, 8, hd);
    R(10, 7, 4, 2, hair);
    R(18, 7, 4, 3, hd);
    R(11, 3, 8, 1, hl);
    R(9, 5, 3, 1, hl);
  } /* long and straight */ else if (st === 2) {
    R(9, 4, 14, 4, hair);
    R(8, 6, 2, 5, hair);
    R(22, 6, 2, 5, hd);
    R(10, 7, 12, 1, hair);
    R(12, 0, 8, 4, hair);
    R(13, 0, 6, 1, hl);
    R(12, 1, 2, 2, hl);
    R(18, 1, 2, 3, hd);
    R(11, 4, 6, 1, hl);
    D(16, 4, '#e86a8a');
  } /* top bun with a pin */ else if (st === 3) {
    R(9, 3, 14, 4, hair);
    R(8, 5, 2, 5, hair);
    R(22, 5, 2, 4, hd);
    R(15, 7, 7, 2, hair);
    R(10, 7, 2, 1, hair);
    R(10, 3, 4, 1, hl);
    R(16, 4, 6, 1, hl);
    D(14, 4, hd);
    D(14, 5, hd);
  } /* short with a side part */ else if (st === 4) {
    R(10, 5, 12, 2, pShade(skin, -0.06));
    R(11, 4, 10, 1, pShade(skin, -0.02));
    D(12, 5, skL);
    R(8, 8, 2, 5, hair);
    R(22, 8, 2, 5, hd);
    R(9, 7, 1, 2, hair);
    R(22, 7, 1, 2, hd);
  } /* balding, hair at the sides */ else if (st === 5) {
    R(9, 3, 14, 5, hair);
    R(8, 5, 2, 5, hair);
    R(22, 5, 2, 5, hd);
    R(10, 7, 5, 2, hair);
    R(17, 7, 5, 2, hd);
    R(15, 6, 2, 2, hd);
    R(11, 3, 8, 1, hl);
    for (let y = 11; y < 27; y += 3) {
      R(6, y, 3, 2, hair);
      R(23, y, 3, 2, hd);
      D(7, y, hl);
    }
    R(6, 27, 3, 1, '#e86a8a');
    R(23, 27, 3, 1, '#c84a6a');
  } /* two braids with ribbons */ else if (st === 6) {
    R(8, 3, 16, 5, hair);
    R(9, 2, 14, 1, hair);
    R(7, 6, 3, 6, hair);
    R(22, 6, 3, 6, hd);
    R(10, 7, 12, 1, hd);
    for (const [a, b] of [
      [10, 3],
      [14, 2],
      [18, 3],
      [8, 6],
      [22, 7],
      [12, 5],
      [20, 5],
    ])
      D(a, b, hl);
  } /* curly */ else if (st === 7) {
    R(9, 3, 14, 5, hair);
    R(8, 5, 2, 6, hair);
    R(22, 5, 2, 6, hd);
    R(10, 7, 5, 2, hair);
    R(18, 7, 4, 2, hd);
    R(11, 3, 8, 1, hl);
    R(23, 4, 3, 3, hair);
    R(25, 6, 2, 7, hd);
    R(26, 12, 2, 4, hd);
    D(24, 4, '#e86a8a');
    D(24, 5, '#c84a6a');
  } /* ponytail with a scrunchie */
  /* hats */
  if (L.hat === 1) {
    const s = '#e0c070',
      sd = '#b89848';
    R(4, 7, 24, 2, s);
    R(4, 8, 24, 1, sd);
    R(9, 2, 14, 5, s);
    R(10, 1, 12, 1, s);
    R(9, 5, 14, 1, '#c8483a');
    R(10, 2, 6, 1, pShade(s, 0.25));
    for (let k = 5; k < 27; k += 3) D(k, 7, sd);
  } /* straw hat */ else if (L.hat === 2) {
    const c2 = '#5a5048',
      cd = pShade(c2, -0.3);
    R(8, 3, 16, 4, c2);
    R(9, 2, 13, 1, c2);
    R(15, 6, 10, 2, cd);
    R(9, 3, 6, 1, pShade(c2, 0.25));
    D(16, 3, cd);
  } /* flat cap */ else if (L.hat === 3) {
    const k2 = pShade(sh, 0.15),
      kd = pShade(k2, -0.3);
    R(8, 2, 16, 7, k2);
    R(7, 5, 2, 10, k2);
    R(23, 5, 2, 10, kd);
    R(9, 2, 14, 1, pShade(k2, 0.3));
    for (let a = 9; a < 23; a += 3) D(a, 4, '#f4ecd8');
    R(22, 14, 4, 4, kd);
  } /* headscarf */ else if (L.hat === 4) {
    R(20, 4, 4, 3, '#e86a8a');
    D(21, 4, '#ffb0c8');
    R(21, 5, 2, 1, '#ffd24a');
    R(19, 6, 2, 1, '#5a9a4a');
  } /* a flower in the hair */
  if (frame) {
    x.fillStyle = '#14100a';
    x.fillRect(0, 0, 32, 1);
    x.fillRect(0, 31, 32, 1);
    x.fillRect(0, 0, 1, 32);
    x.fillRect(31, 0, 1, 32);
  }
  VP_CACHE.set(key, cv);
  return cv;
}

// #endregion
// #region coffee bar: each customer is a hand-drawn portrait
/* ---- coffee bar: each customer is a hand-drawn portrait ---- */
hook(
  'baCustomer',
  'v3.242: coffee bar: each customer is a hand-drawn…',
  bc =>
    function (i) {
      const o = bc.apply(this, arguments);
      if (!o.bob) o.vp = vpLook(Math.floor(Math.random() * 1e9));
      return o;
    }
);
hook(
  'baDrawCust',
  'v3.242: coffee bar: each customer is a hand-drawn…',
  bd =>
    function (c, o, x, y, mood, t) {
      if (!o || !o.vp) return bd.apply(this, arguments);
      /* drawn on the x3 scene at 6 px per portrait pixel, so after the 1x pass each portrait pixel is a clean 2x2 block */
      const m = c.getTransform(),
        k = m.a,
        X = Math.round((m.a * x + m.e - 32 * k) / 6) * 6,
        Y = Math.round((m.d * (y - 34) + m.f) / 6) * 6 + (Math.sin(t * 2) > 0.6 ? 6 : 0);
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.imageSmoothingEnabled = false;
      const P = vilPort(o.vp, mood === 'happy' ? 'happy' : mood === 'cross' ? 'cross' : 'n', 0),
        S6 = k * 2;
      c.drawImage(P, X, Y, 32 * S6, 32 * S6);
      c.restore();
    }
);
// #endregion
// #region Bobby at the coffee bar uses his portrait the same way
/* Bobby at the coffee bar uses his portrait the same way */
hook(
  'baDrawCust',
  'v3.242: Bobby at the coffee bar uses his portrait the…',
  bd =>
    function (c, o, x, y, mood, t) {
      if (!o || !o.bob) return bd.apply(this, arguments);
      const P = baBobImg();
      if (!(P && P.complete && P.naturalWidth)) return bd.apply(this, arguments);
      const m = c.getTransform(),
        k = m.a,
        X = Math.round((m.a * x + m.e - 32 * k) / 6) * 6,
        Y = Math.round((m.d * (y - 34) + m.f) / 6) * 6;
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.imageSmoothingEnabled = false;
      c.drawImage(baBobCut(P), 1, 1, 30, 30, X + k * 2, Y + k * 2, 30 * k * 2, 30 * k * 2);
      c.restore();
    }
);
// #endregion
// #region v3.242.1: Bobby without his lamplit portrait backdrop, so he stands in the…
/* v3.242.1: Bobby without his lamplit portrait backdrop, so he stands in the coffee bar like the other customers */
let BA_BOBCUT = null;
function baBobCut(P) {
  if (BA_BOBCUT) return BA_BOBCUT;
  const cv = document.createElement('canvas');
  cv.width = 32;
  cv.height = 32;
  const g = cv.getContext('2d');
  g.drawImage(P, 0, 0);
  const d = g.getImageData(0, 0, 32, 32),
    a = d.data,
    key = ['#3a2c1e', '#4a3826', '#56422c', '#604a32', '#14100a'].map(h => [
      parseInt(h.slice(1, 3), 16),
      parseInt(h.slice(3, 5), 16),
      parseInt(h.slice(5, 7), 16),
    ]);
  for (let i = 0; i < a.length; i += 4)
    if (key.some(k => Math.abs(a[i] - k[0]) + Math.abs(a[i + 1] - k[1]) + Math.abs(a[i + 2] - k[2]) < 6)) a[i + 3] = 0;
  g.putImageData(d, 0, 0);
  return (BA_BOBCUT = cv);
}

// #endregion
// #region chess at every diner: a regular keeps a board by the window and will play anyone
/* ---- chess at every diner: a regular keeps a board by the window and will play anyone ---- */
// #endregion
// #region DCH_OPP: see ../../data/1689-dch-opp.js
/* DCH_OPP: see ../../data/1689-dch-opp.js */
const DCH_TABLE = [12, 6],
  DCH_SEAT = [12, 5],
  DCH_YOU = [12, 7];
let CH_OPP = null;
for (const t of Object.keys(DINER_TOWNS)) {
  const M = MAPS['diner_' + t];
  if (!M || !DCH_OPP[t]) continue;
  const b0 = M.build;
  M.build = function () {
    const g = b0.call(this);
    const [tx, ty] = DCH_TABLE;
    if (g[ty] && g[ty][tx] === 'u') {
      g[ty][tx] = 'ɮ';
      if (g[DCH_SEAT[1]][DCH_SEAT[0]] === 'u') g[DCH_SEAT[1]][DCH_SEAT[0]] = 'ι';
      if (g[DCH_YOU[1]][DCH_YOU[0]] === 'u') g[DCH_YOU[1]][DCH_YOU[0]] = 'ο';
    }
    return g;
  };
}
function dchOffer(t) {
  const O = DCH_OPP[t];
  if (!O) return;
  const R = (S.flags.chessOpp || {})[t] || { w: 0, l: 0, d: 0 },
    rec = R.w + R.l + R.d ? ` (You’re ${R.w}–${R.l}${R.d ? `–${R.d}` : ''} against ${O.n.split(' ').pop()}.)` : '';
  return askChoice(
    `${O.n} looks up from the board. “${pick(['Game of chess? You take White.', 'Care for a game? I’ll set them up.', 'Fancy a match?'])}”${rec}`,
    ['Easy game', 'Friendly game', 'Play to win', 'Not now']
  ).then(c => {
    if (c >= 0 && c <= 2) {
      CH_OPP = Object.assign({ t }, O);
      chStart(c);
    }
  });
}
// #endregion
// #region the regular sits at the board whenever the diner is open for business
/* the regular sits at the board whenever the diner is open for business */
hook(
  'dinerNpcs',
  'v3.242: the regular sits at the board whenever the…',
  dn =>
    function (t) {
      const L = dn.apply(this, arguments);
      const O = DCH_OPP[t];
      if (!O || !dinerOf(t) || L.some(n => n.dch)) return L;
      const g = IM && IM.dinerTown === t ? CASTLE : null;
      if (g && !(g[DCH_TABLE[1]] && g[DCH_TABLE[1]][DCH_TABLE[0]] === 'ɮ')) return L;
      L.push({
        x: DCH_SEAT[0],
        y: DCH_SEAT[1],
        spr: O.spr,
        sit: true,
        dch: 1,
        face: 1,
        talk: () => {
          dchOffer(t);
          return null;
        },
      });
      return L;
    }
);
layer('interact', 'diner-chess', function (next, tx, ty) {
  if (IM && IM.dinerTown && DCH_OPP[IM.dinerTown] && CASTLE[ty] && CASTLE[ty][tx] === 'ɮ') {
    if (!dinerOf(IM.dinerTown))
      return showDialog(['A chessboard by the window, dusty. Nobody plays while the diner is closed.']);
    return dchOffer(IM.dinerTown);
  }
  return next(tx, ty);
});
// #endregion
// #region playing someone who is not Bobby: their lines, their portrait, their own record
/* playing someone who is not Bobby: their lines, their portrait, their own record */
hook(
  'chStart',
  'v3.242: playing someone who is not Bobby: their lines…',
  cs =>
    function (level) {
      const O = CH_OPP;
      if (!O) return cs.apply(this, arguments);
      const keep = Object.assign({}, CH_LINES);
      Object.assign(CH_LINES, O.lines);
      try {
        cs.apply(this, arguments);
      } catch (e) {
        Object.assign(CH_LINES, keep);
        CH_OPP = null;
        throw e;
      }
      if (CHG) {
        CHG.opp = O;
        CHG.keepLines = keep;
        CHG.pB = new Image();
        CHG.pB.src = vilPort(O.look, 'n', 1).toDataURL();
        if (CHG.nm && CHG.nm[0]) CHG.nm[0].textContent = O.n;
        CHG.msg = pick(O.lines.start);
      }
    }
);
hook(
  'chDraw',
  'v3.242: playing someone who is not Bobby: their lines…',
  cd =>
    function () {
      const H = CHG;
      if (H && H.opp) {
        const nm = H.opp.n.split(' ').pop();
        if (H.msg && /Bobby/.test(H.msg)) H.msg = H.msg.replace(/Bobby/g, nm);
        if (H.nm && H.nm[0] && H.nm[0].textContent !== H.opp.n) H.nm[0].textContent = H.opp.n;
      }
      return cd.apply(this, arguments);
    }
);
hook(
  'chFinish',
  'v3.242: playing someone who is not Bobby: their lines…',
  cf =>
    function (res, msg) {
      const H = CHG;
      if (!H || !H.opp) return cf.apply(this, arguments);
      const nm = H.opp.n.split(' ').pop();
      const bob = Object.assign({}, S.flags.chess || { w: 0, l: 0, d: 0 }),
        logN = (S.flags.chessLog || []).length,
        rec = H.rec;
      H.rec = null;
      const r = cf.call(
        this,
        res,
        String(msg)
          .replace(/Bobby/g, nm)
          .replace('slaps his knee', 'slaps the table')
          .replace(
            'shakes your hand: “Good game. Same time tomorrow?”',
            'shakes your hand: “Good game. Come back anytime.”'
          )
          .replace(/Forty winters of practice, partner/, 'Better luck next time')
      );
      S.flags.chess = bob;
      if (S.flags.chessLog) S.flags.chessLog.length = logN;
      H.rec = rec;
      const A = (S.flags.chessOpp = S.flags.chessOpp || {}),
        R = (A[H.opp.t] = A[H.opp.t] || { w: 0, l: 0, d: 0 });
      R[res]++;
      if (res === 'w') {
        const prize = [60, 150, 300][H.level] || 60;
        S.gil += prize;
        H.msg += ` (+${prize} G, the house pot)`;
      }
      saveGame();
      return r;
    }
);
hook(
  'chEnd',
  'v3.242: playing someone who is not Bobby: their lines…',
  ce =>
    function (quit) {
      const H = CHG;
      if (!H || !H.opp) return ce.apply(this, arguments);
      const nm = H.opp.n.split(' ').pop(),
        sy = say;
      say = function (t) {
        return sy.call(
          this,
          String(t).replace(/Bobby/g, nm).replace('I’ll remember where the pieces were', 'Same time tomorrow?')
        );
      };
      try {
        return ce.apply(this, arguments);
      } finally {
        say = sy;
        Object.assign(CH_LINES, H.keepLines);
        CH_OPP = null;
      }
    }
);

// #endregion
// #region v3.243: St. Joseph's lily garden and Our Lady's rose garden made into real…
/* v3.243: St. Joseph's lily garden and Our Lady's rose garden made into real gardens on the chapel street — stone-edged beds, tall lilies, rose bushes and a climbing rose arch */
hook(
  'stPaint',
  'v3.242: v3.243: St. Joseph’s lily garden and Our Lady’s…',
  sp =>
    function (id) {
      const o = sp.apply(this, arguments);
      if (id !== 'chapel' || !(IM && IM.id === 'coralhaven')) return o;
      const g = o.cv.getContext('2d');
      g.save();
      g.setTransform(3, 0, 0, 3, 0, 0);
      const R = dbgRng('garden'),
        r = (a, b) => a + R() * (b - a),
        F = ST_FLOOR;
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
        line = (p, w, c) => {
          g.strokeStyle = c;
          g.lineWidth = w;
          g.lineCap = 'round';
          g.beginPath();
          p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
          g.stroke();
        },
        poly = (p, c) => {
          g.fillStyle = c;
          g.beginPath();
          p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
          g.closePath();
          g.fill();
        };
      /* a low whitewashed coral wall around each bed, soil, and a grass verge */
      const bed = nx => {
        ell(nx, F + 6.5, 27, 2.2, 'rgba(40,30,20,.25)');
        rect(nx - 26, F - 2, 52, 6, '#5a3e24');
        for (let i = 0; i < 22; i++) ell(r(nx - 25, nx + 25), r(F - 1.5, F + 3), r(0.6, 1.4), r(0.3, 0.6), '#7a5634');
        rect(nx - 27, F + 3, 54, 3.6, '#e4dccb');
        rect(nx - 27, F + 3, 54, 0.8, '#fbf6ea');
        rect(nx - 27, F + 5.8, 54, 0.8, '#b8ae9a');
        for (let x = nx - 27; x < nx + 27; x += 6.5) rect(x, F + 3.6, 0.5, 2.4, '#c8bea8');
        rect(nx - 28, F - 2, 2, 8.6, '#e4dccb');
        rect(nx + 26, F - 2, 2, 8.6, '#d4ccb8');
        rect(nx - 28, F - 2.6, 2, 0.8, '#fbf6ea');
        rect(nx + 26, F - 2.6, 2, 0.8, '#fbf6ea');
      };
      const leaf = (x, y, dx, dy, c) =>
        poly(
          [
            [x, y],
            [x + dx * 0.5 + dy * 0.25, y + dy * 0.5 - dx * 0.25],
            [x + dx, y + dy],
            [x + dx * 0.5 - dy * 0.25, y + dy * 0.5 + dx * 0.25],
          ],
          c
        );
      /* Madonna lilies: tall stems, blade leaves, white trumpets with gold stamens */
      const lily = (x, yb, h, face) => {
        const top = yb - h;
        line(
          [
            [x, yb],
            [x + face * 0.6, top],
          ],
          0.55,
          '#3f8a3a'
        );
        for (let k = 1; k < 4; k++) {
          const y = yb - (h * k) / 4.2;
          leaf(x + face * 0.15 * k, y, -2.6, -1.6, '#4aa044');
          leaf(x + face * 0.15 * k, y - 1, 2.6, -1.8, '#3a8a36');
        }
        const X = x + face * 0.6,
          Y = top;
        g.save();
        g.translate(X, Y);
        g.scale(1.55, 1.55);
        g.translate(-X, -Y);
        /* a soft grey edge so white petals read against the whitewash */ for (const [ox, oy] of [
          [-0.35, 0],
          [0.35, 0],
          [0, -0.35],
          [0, 0.35],
        ]) {
          g.save();
          g.translate(ox, oy);
          poly(
            [
              [X, Y + 0.6],
              [X - 2.6, Y - 2.2],
              [X - 1.2, Y - 2.6],
              [X - 0.8, Y - 3.2],
              [X + 0.8, Y - 3.2],
              [X + 1.2, Y - 2.6],
              [X + 2.6, Y - 2.2],
            ],
            'rgba(90,96,90,.55)'
          );
          g.restore();
        }
        poly(
          [
            [X, Y + 0.6],
            [X - 2.6, Y - 2.2],
            [X - 1.2, Y - 2.6],
          ],
          '#ffffff'
        );
        poly(
          [
            [X, Y + 0.6],
            [X + 2.6, Y - 2.2],
            [X + 1.2, Y - 2.6],
          ],
          '#f2f4f6'
        );
        poly(
          [
            [X, Y + 0.6],
            [X - 0.8, Y - 3.2],
            [X + 0.8, Y - 3.2],
          ],
          '#ffffff'
        );
        poly(
          [
            [X, Y + 0.6],
            [X - 1.6, Y - 1.4],
            [X + 1.6, Y - 1.4],
          ],
          '#e2e8ec'
        );
        line(
          [
            [X, Y],
            [X, Y - 2.6],
          ],
          0.25,
          '#e8c030'
        );
        ell(X - 0.5, Y - 2.8, 0.35, 0.35, '#c88a20');
        ell(X + 0.5, Y - 2.7, 0.35, 0.35, '#c88a20');
        g.restore();
        if (h > 9) {
          const bx = X - face * 1.2,
            by = Y + 2.4;
          line(
            [
              [X - face * 0.3, Y + 1.6],
              [bx, by],
            ],
            0.35,
            '#3f8a3a'
          );
          ell(bx - face * 0.4, by - 0.6, 0.7, 1.3, '#e8f0d8', face * 0.6);
        }
      };
      /* roses: dark bushes studded with layered blooms */
      const rose = (x, y, s, c) => {
        ell(x, y, 1.5 * s, 1.3 * s, pShade(c, -0.28));
        ell(x - 0.2 * s, y - 0.2 * s, 1.15 * s, 1 * s, c);
        ell(x + 0.2 * s, y - 0.4 * s, 0.6 * s, 0.5 * s, pShade(c, 0.22));
        line(
          [
            [x - 0.6 * s, y - 0.1 * s],
            [x + 0.4 * s, y + 0.3 * s],
          ],
          0.25 * s,
          pShade(c, -0.4)
        );
      };
      const bush = (x, yb, w, h, cols) => {
        for (let i = 0; i < 14; i++)
          ell(x + r(-w, w), yb - r(1, h), r(1.6, 2.6), r(1.2, 2), i % 3 ? '#2f6a2e' : '#3d7f38');
        for (let i = 0; i < 6; i++) leaf(x + r(-w, w), yb - r(1, h), r(-2, 2), -1.6, '#4a9440');
        for (let i = 0; i < Math.round(w * 1.1); i++)
          rose(x + r(-w + 0.8, w - 0.8), yb - r(2, h + 0.5), r(0.8, 1.15), cols[i % cols.length]);
      };
      /* ---- St. Joseph (x 120, centred between the diner and the chapel): banks of lilies either side of the pedestal, tallest at the back ---- */
      const J = 120;
      bed(J);
      for (const [dx, h] of [
        [-24, 16],
        [-21, 13],
        [-18, 18],
        [-15, 12],
        [-11, 9],
        [11, 9],
        [15, 12],
        [18, 18],
        [21, 13],
        [24, 16],
        [-22.5, 8],
        [22.5, 8],
        [-13, 6],
        [13, 6],
      ])
        lily(J + dx + r(-0.6, 0.6), F + 1, h + r(-1, 1), dx < 0 ? -1 : 1);
      for (const dx of [-7, -4, 4, 7]) {
        ell(J + dx, F - 0.4, 2, 1.2, '#3d8a38');
        lily(J + dx, F + 1.5, 4.5, dx < 0 ? -1 : 1);
      }
      /* lilies growing up the niche sides */ for (const s of [-1, 1])
        for (let k = 0; k < 3; k++) lily(J + s * 15.5, F - 4 - k * 10, 7, s);
      /* ---- Our Lady (x 232, the same distance from the chapel door): rose bushes in her colours, and a climbing rose round the niche arch ---- */
      const M = 232,
        RC = ['#d8283a', '#e84a6a', '#f08aa0', '#c81e3a', '#ffd0dc'];
      bed(M);
      bush(M - 19, F + 1, 6, 9, RC);
      bush(M + 19, F + 1, 6, 9, RC);
      bush(M - 9, F + 1, 3.5, 5, ['#e84a6a', '#ffd0dc']);
      bush(M + 9, F + 1, 3.5, 5, ['#d8283a', '#f08aa0']);
      const top = F - 52,
        arch = [];
      for (let i = 0; i <= 40; i++) {
        const t = i / 40;
        let x, y;
        if (t < 0.35) {
          x = M - 15;
          y = F - 2 - (t / 0.35) * (F - 2 - (top + 12));
        } else if (t < 0.65) {
          const a = Math.PI * (1 - (t - 0.35) / 0.3);
          x = M + 15 * Math.cos(a);
          y = top + 12 - 15 * Math.sin(a) * 0.9;
        } else {
          x = M + 15;
          y = top + 12 + ((t - 0.65) / 0.35) * (F - 2 - (top + 12));
        }
        arch.push([x, y]);
      }
      line(arch, 0.9, '#3a6a2e');
      for (let i = 0; i < arch.length; i += 1) {
        const [x, y] = arch[i];
        ell(x + r(-1.4, 1.4), y + r(-1.2, 1.2), r(1.4, 2.2), r(1.1, 1.7), i % 2 ? '#2f6a2e' : '#3d7f38');
      }
      for (let i = 1; i < arch.length; i += 2) {
        const [x, y] = arch[i];
        rose(x + r(-1.2, 1.2), y + r(-1, 1), r(0.85, 1.15), RC[i % RC.length]);
      }
      for (let i = 0; i < 8; i++) {
        const [x, y] = arch[Math.floor(r(2, 38))];
        leaf(x, y, r(-2.4, 2.4), r(-1.6, 1.6), '#4a9440');
      }
      /* a few fallen petals on the cobbles */ for (let i = 0; i < 10; i++)
        ell(M + r(-28, 28), F + r(7, 12), 0.6, 0.35, RC[i % 3], r(0, 3));
      for (let i = 0; i < 6; i++) ell(J + r(-26, 26), F + r(7, 11), 0.6, 0.35, '#f4f6f0', r(0, 3));
      g.restore();
      return o;
    }
);
// #endregion
