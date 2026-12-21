/* ================= v3.178: high-detail battle sprites — the battle screen draws at 3× and the party is drawn at 3× the detail ================= */
const HR = { on: true, Z: 3, cache: new Map() };
function hrShade(hex, k) {
  return pShade(hex, k);
}
// #region scale3x: a pixel-art upscaler that rounds staircase edges
/* scale3x: a pixel-art upscaler that rounds staircase edges */
function hrScale3(m, w) {
  const h = m.length,
    g = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? '.' : m[y][x] || '.'),
    out = [];
  for (let y = 0; y < h * 3; y++) out.push(new Array(w * 3).fill('.'));
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const A = g(x - 1, y - 1),
        B = g(x, y - 1),
        C = g(x + 1, y - 1),
        D = g(x - 1, y),
        E = g(x, y),
        F = g(x + 1, y),
        G = g(x - 1, y + 1),
        H = g(x, y + 1),
        I = g(x + 1, y + 1);
      let e = [E, E, E, E, E, E, E, E, E];
      if (B !== H && D !== F) {
        e[0] = D === B ? D : E;
        e[1] = (D === B && E !== C) || (B === F && E !== A) ? B : E;
        e[2] = B === F ? F : E;
        e[3] = (D === B && E !== G) || (D === H && E !== A) ? D : E;
        e[5] = (B === F && E !== I) || (H === F && E !== C) ? F : E;
        e[6] = D === H ? D : E;
        e[7] = (D === H && E !== I) || (H === F && E !== G) ? H : E;
        e[8] = H === F ? F : E;
      }
      for (let k = 0; k < 9; k++) out[y * 3 + ((k / 3) | 0)][x * 3 + (k % 3)] = e[k];
    }
  return out;
}
const HR_KEYS = [
  'fighter',
  'thief',
  'white',
  'black',
  'summoner',
  'fighterP',
  'thiefP',
  'whiteP',
  'blackP',
  'summonerP',
];
// #endregion
// #region a little raster: colours on a grid, with region-aware light and shade
/* a little raster: colours on a grid, with region-aware light and shade */
function hrGrid(spr) {
  const m = spr.map,
    w = 12,
    g = hrScale3(
      m.map(r => r.padEnd(w, '.')),
      w
    ),
    H = g.length,
    W = 36,
    pal = spr.pal;
  const C = g.map(r => r.map(ch => (ch === '.' ? null : pal[ch] || null)));
  const same = (x, y, ch) => x >= 0 && y >= 0 && x < W && y < H && g[y][x] === ch;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const ch = g[y][x];
      if (!C[y][x] || ch === 'e') continue;
      const lt = !same(x, y - 1, ch) || !same(x - 1, y, ch),
        dk = !same(x + 1, y, ch) || !same(x, y + 1, ch),
        dk2 = !same(x + 2, y, ch) || !same(x, y + 2, ch);
      if (dk) C[y][x] = hrShade(C[y][x], -0.22);
      else if (lt) C[y][x] = hrShade(C[y][x], 0.16);
      else if (dk2) C[y][x] = hrShade(C[y][x], -0.09);
    }
  return { W, H, C, g, pal };
}
function hrCanvas(G, fn) {
  const cv = document.createElement('canvas');
  cv.width = G.W + 2;
  cv.height = G.H + 2;
  const c = cv.getContext('2d'),
    id = c.createImageData(cv.width, cv.height),
    D = id.data;
  const put = (x, y, hex) => {
    const i = ((y + 1) * cv.width + (x + 1)) * 4;
    const n = parseInt(hex.slice(1), 16);
    D[i] = n >> 16;
    D[i + 1] = (n >> 8) & 255;
    D[i + 2] = n & 255;
    D[i + 3] = 255;
  };
  const solid = (x, y) => x >= 0 && y >= 0 && x < G.W && y < G.H && !!G.C[y][x];
  for (let y = -1; y <= G.H; y++)
    for (let x = -1; x <= G.W; x++) {
      if (solid(x, y)) {
        const col = fn(G.C[y][x]);
        if (col) put(x, y, col);
      } else if (solid(x + 1, y) || solid(x - 1, y) || solid(x, y + 1) || solid(x, y - 1)) {
        const col = fn('#1a1220', true);
        if (col) put(x, y, col);
      }
    }
  c.putImageData(id, 0, 0);
  return hrKeep(cv, id);
}
function hrHex(rgb) {
  const m = rgb.match(/\d+/g);
  return (
    '#' +
    m
      .slice(0, 3)
      .map(v => (+v).toString(16).padStart(2, '0'))
      .join('')
  );
}
// #endregion
// #region hand-placed detail on top of the shaded base
/* hand-placed detail on top of the shaded base */
function hrBuild(k) {
  const spr = SPR[k];
  {
    const base = k.replace('P', ''),
      prom = k.endsWith('P');
    if (HR_ART[base]) {
      const H = spr.map.length * 3,
        a = hrPaint(36, H, H - 42);
      HR_ART[base](a, spr.pal, prom);
      return { W: 36, H, C: a.C, g: a.g, pal: spr.pal };
    }
  }
  const G = hrGrid(spr),
    C = G.C,
    P = spr.pal,
    base = k.replace('P', ''),
    prom = k.endsWith('P');
  const { px, rect, has } = hrBuildTrimPixels(spr, G, C, P, base, prom);
  /* ---- per-hero touches ---- */
  return hrBuildPerHeroTouches(G, P, base, prom, px, rect, has);
}
/* part of hrBuild */
function hrBuildTrimPixels(spr, G, C, P, base, prom) {
  const ok = (x, y) => x >= 0 && y >= 0 && x < G.W && y < G.H;
  const px = (x, y, c) => {
    if (ok(x, y)) C[y][x] = c;
  };
  const rect = (x, y, w, h, c) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  };
  const has = (x, y) => ok(x, y) && !!C[y][x];
  /* ---- single trim pixels inside cloth become small stitches instead of 3×3 blocks ---- */
  const M = spr.map;
  for (let j = 1; j < M.length - 1; j++)
    for (let i = 1; i < 11; i++) {
      const ch = M[j][i];
      if (!ch || ch === '.' || ch === 'e' || ch === 's' || ch === 'f') continue;
      const nb = [M[j - 1][i], M[j + 1][i], M[j][i - 1], M[j][i + 1]];
      const b = nb[0];
      if (nb.every(n => n === b) && b !== ch && P[b] && P[ch] && 'bB'.includes(b)) {
        for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) C[j * 3 + y][i * 3 + x] = P[b];
        px(i * 3 + 1, j * 3, P[ch]);
        px(i * 3 + 1, j * 3 + 1, pShade(P[ch], 0.25));
        px(i * 3 + 1, j * 3 + 2, P[ch]);
        px(i * 3, j * 3 + 1, P[ch]);
        px(i * 3 + 2, j * 3 + 1, P[ch]);
      }
    }
  if (['white', 'black', 'summoner'].includes(base)) {
    const bb = P.b;
    for (const fx of [13, 21])
      for (let y = 26; y < G.H - 4; y++) {
        if (G.g[y][fx] === 'b' && C[y][fx] === bb) px(fx, y, pShade(bb, -0.13));
        if (G.g[y][fx + 1] === 'b' && C[y][fx + 1] === bb) px(fx + 1, y, pShade(bb, 0.07));
      }
  }
  /* ---- the face: two eyes, brows, nose and mouth in place of the one-pixel eye ---- */
  let ey = -1,
    ex = -1;
  spr.map.forEach((r, j) => {
    const i = r.indexOf('e');
    if (i >= 0 && ey < 0) {
      ey = j;
      ex = i;
    }
  });
  if (ey >= 0) {
    const sk = P.s || P.f,
      sh = pShade(sk, -0.2),
      Y = ey * 3,
      X = ex * 3;
    rect(X, Y, 3, 3, sk);
    const hair = P.h && base !== 'black' ? pShade(P.h, -0.45) : '#2a1a20',
      iris =
        base === 'summoner'
          ? '#7a4ab8'
          : base === 'thief'
            ? '#3a7a4a'
            : base === 'white'
              ? '#5a3a20'
              : base === 'black'
                ? '#ffd23a'
                : '#4a5a7a';
    const eye = x => {
      px(x, Y, '#1b1012');
      px(x + 1, Y, '#1b1012');
      px(x, Y + 1, base === 'black' && !prom ? '#ffd23a' : '#1b1012');
      px(x + 1, Y + 1, '#f4f2ee');
      px(x, Y + 2, iris);
      px(x + 1, Y + 2, '#f4f2ee');
    };
    const female = base === 'white' || base === 'summoner';
    eye(X - 2);
    eye(X + 2);
    if (!female && base !== 'black') {
      px(X - 2, Y - 1, hair);
      px(X - 1, Y - 1, hair);
      px(X + 2, Y - 1, hair);
      px(X + 3, Y - 1, hair);
    }
    if (female) {
      px(X - 3, Y, '#1b1012');
      px(X - 2, Y - 1, '#1b1012');
      px(X + 4, Y, '#1b1012');
    }
    px(X, Y + 3, sh);
    px(X - 1, Y + 3, sh); /* nose */
    const mY = Y + 5;
    if (base !== 'black') {
      px(X - 1, mY, pShade(sk, -0.38));
      px(X, mY, pShade(sk, -0.38));
      if (female) {
        px(X - 3, Y + 4, '#e89a92');
        px(X + 3, Y + 4, '#e89a92');
        px(X - 1, mY, '#c8606a');
        px(X, mY, '#c8606a');
      }
    }
    if (base === 'black') {
      /* the hood shades the face; the eyes glow */ for (let i = X - 4; i <= X + 6; i++) {
        if (has(i, Y - 1)) px(i, Y - 1, pShade(sk, -0.55));
      }
    }
  }
  return { px, rect, has };
}
/* part of hrBuild */
function hrBuildPerHeroTouches(G, P, base, prom, px, rect, has) {
  if (base === 'fighter') {
    /* a proper sword in the left hand */
    for (let y = 18; y < 27; y++) {
      px(0, y, null);
      px(1, y, '#c8d2dc');
      px(2, y, '#f4f8fc');
      px(3, y, '#8a96a2');
    }
    px(1, 17, '#c8d2dc');
    px(2, 16, '#f4f8fc');
    px(2, 17, '#f4f8fc');
    rect(0, 27, 5, 1, P.g);
    px(0, 27, pShade(P.g, 0.3));
    rect(1, 28, 2, 3, '#5b3b24');
    px(1, 31, P.g);
    px(2, 31, pShade(P.g, -0.2));
    /* helmet shine */ for (let i = 0; i < 4; i++) px(14 + i, 2 + (i >> 1), '#ffffff');
    if (!prom) {
      rect(10, 21, 3, 3, P.g);
      px(10, 21, pShade(P.g, 0.4));
      px(12, 23, pShade(P.g, -0.3));
    }
  }
  if (base === 'thief') {
    /* a slim dagger held point-down */ rect(0, 23, 3, 5, null);
    rect(2, 24, 5, 1, '#c8a050');
    px(2, 24, '#ffe08a');
    for (let y = 25; y < 31; y++) {
      px(3, y, '#f4f6fa');
      px(4, y, '#9aa0ac');
    }
    px(3, 31, '#c8ccd8');
    /* belt and pouch */ const bl = pShade(P.d || '#43301e', -0.2);
    for (let x = 9; x < 27; x++) if (has(x, 27)) px(x, 27, bl);
    rect(21, 28, 4, 3, pShade(P.b, -0.35));
    px(22, 28, '#c8a050');
  }
  if (base === 'white') {
    /* staff with a crook and a gold cross on the chest */ const cx = 17,
      cy = 23;
    px(cx, cy - 2, '#ffe08a');
    for (let j = -1; j <= 3; j++) px(cx, cy + j, P.w === '#c9a24a' ? '#d8b24a' : '#d8b24a');
    px(cx - 1, cy, '#d8b24a');
    px(cx + 1, cy, '#d8b24a');
    px(cx - 2, cy, '#a8822a');
    px(cx + 2, cy, '#a8822a');
    if (prom) {
      px(0, 0, '#ffffff');
      px(1, 1, '#bdf4ff');
    }
  }
  if (base === 'black') {
    /* beard strands */ for (let x = 8; x < 26; x += 3)
      for (let y = 18; y < 24; y++) if (G.g[y] && G.g[y][x] === 'g') px(x, y, '#b8b8c4');
    if (prom) {
      for (let x = 8; x < 28; x++)
        for (let y = 0; y < 24; y++) if (G.g[y][x] === 'n' && (x + y) % 4 === 0) px(x, y, '#5ac878');
    }
  }
  if (base === 'summoner') {
    /* flowing strands through the hair */ const hl = pShade(P.h, 0.28),
      hd = pShade(P.h, -0.25);
    for (const [x0, y0, len] of [
      [19, 5, 9],
      [23, 6, 11],
      [27, 9, 9],
      [15, 4, 4],
    ])
      for (let t = 0; t < len; t++) {
        const x = x0 + (t >> 2),
          y = y0 + t;
        if (G.g[y] && G.g[y][x] === 'h') {
          px(x, y, hl);
          if (G.g[y][x + 1] === 'h') px(x + 1, y, hd);
        }
      }
    const cy = prom ? 7 : 6;
    rect(8, cy, 10, 1, '#d8b24a');
    px(12, cy, '#c84a8a');
    px(12, cy + 1, '#c84a8a');
  }
  return G;
}
const hrToHex = c => {
  if (!c) return c;
  if (c[0] === '#') return c.length === 7 ? c : c;
  return hrHex(c);
};
for (const k of HR_KEYS) if (SPR[k]) SPR[k].hrKey = k;
function hrSet(k) {
  const spr = SPR[k],
    sig = k + '|' + Object.values(spr.pal).join(',') + spr.map.join('');
  let e = HR.cache.get(k);
  if (e && e.sig === sig) return e;
  const G = hrBuild(k),
    mk = f => hrCanvas(G, f);
  e = {
    sig,
    W: G.W,
    H: G.H,
    n: mk(c => c),
    grey: mk((c, o) => (o ? '#141018' : hrToHex(greyOf(c)))),
    white: mk((c, o) => (o ? null : '#ffffff')),
    sick: mk(c => hrToHex(sickCol(c))),
    spk: [],
  };
  for (let y = 0; y < G.H; y++) for (let x = 0; x < G.W; x++) if ('hHbB'.includes(G.g[y][x])) e.spk.push([x, y]);
  HR.cache.set(k, e);
  return e;
}
// #endregion
// #region the battle screen draws at 3× so each hero pixel lands on a real screen pixel
/* the battle screen draws at 3× so each hero pixel lands on a real screen pixel */
const hrBig = () => document.body.classList.contains('bigmap');
/* where the 3× hand-drawn sprites are used: battles and fishing, towns and interiors (unless zoomed out, v3.184),
   the inns (v3.184), the airship's decks (v3.190, v3.191), the painted isometric rooms (v3.192), the big farm buildings
   (v3.197), the dungeons (v3.198, also while fading in) and the street scenes (v3.217) */
function hrScene() {
  if (S && (S.scene === 'battle' || S.scene === 'fish')) return true;
  if (hrTown()) return true;
  if (!S || !IM) return false;
  if (S.scene === 'castle' && (IM.inn || IM.id === 'ship_top' || IM.id === 'ship_below')) return true;
  if (S.scene === 'castle' && (IM.isoHome || IM.iso || IM.isoShip || IM.isoBig)) return true;
  if ((S.scene === 'castle' || (S.scene === 'trans' && S.transIn)) && IM.dungeon) return true;
  return stActive();
}
hook(
  'setZoom',
  'v3.178: the battle screen draws at 3× so each hero…',
  sz =>
    function (z) {
      if (HR.on && hrScene() && !hrBig()) {
        z = HR.Z;
        S._hrZ = true;
      }
      return sz(z);
    }
);
hook(
  'render',
  'v3.178: the battle screen draws at 3× so each hero…',
  rd =>
    function (dt) {
      try {
        if (HR.on && hrScene() && !hrBig()) {
          if ((S.zoom || 1) !== HR.Z || cv.width !== W * HR.Z) setZoom(HR.Z);
        } else if (S && S._hrZ && !hrScene()) {
          S._hrZ = false;
          if (S.zoom === HR.Z && !hrBig()) {
            setZoom(1);
            try {
              syncTZoom(true);
            } catch (e) {
              errNote(e, 101);
            }
          }
        }
      } catch (e) {
        errNote(e, 102);
      }
      return rd.apply(this, arguments);
    }
);
/* (v3.178) a hero (or anyone with a hand-drawn sprite) on the battle screen, at the camp or in town: the 3× picture,
   lying down, crouched when poisoned, with a sparkle for the shiny ones */
function drawSpriteHd(c, spr, x, y, o) {
  const e = hrSet(spr.hrKey),
    L = 1 / HR.Z,
    hh = spr.map.length,
    cw = (e.W + 2) * L,
    ch = (e.H + 2) * L;
  const img = hrEnsure(o.ko || o.stone ? e.grey : o.white ? e.white : o.poison && !o.lie ? e.sick : e.n);
  c.save();
  c.imageSmoothingEnabled = false;
  if (o.ko || o.lie) {
    const ox = Math.round(x - hh / 2),
      oy = Math.round(y - 12 + 4);
    c.translate(ox + e.H * L, oy - L);
    c.rotate(Math.PI / 2);
    c.drawImage(img, 0, 0, cw, ch);
    c.restore();
    return;
  }
  let ox = Math.round(x - 6),
    oy = Math.round(y - hh);
  if (o.flip) {
    c.translate(2 * ox + 12, 0);
    c.scale(-1, 1);
  }
  if (o.poison && !o.stone) {
    /* crouched and sickly: the legs fold, the body sinks two pixels */ const wob = Math.round(
        Math.sin(S.t * 5 + x) * 0.6
      ),
      top = e.H - 18 + 1;
    ox += wob;
    c.drawImage(img, 0, 0, e.W + 2, top, ox - L, oy - L + 2, cw, top * L);
    c.drawImage(img, 0, top, e.W + 2, e.H + 2 - top, ox - L, oy - L + 2 + top * L, cw, (e.H + 2 - top - 6) * L);
  } else c.drawImage(img, ox - L, oy - L, cw, ch);
  if (spr.sparkle && !o.white && !o.stone && !o.ko && e.spk.length) {
    const now = performance.now() / 1000;
    for (let k = 0; k < 4; k++) {
      const slot = Math.floor(now * 2.2 + k * 0.37),
        hs = Math.sin((slot * 7.13 + k * 31.7 + ox * 0.01) * 12.9898) * 43758.5453,
        r = hs - Math.floor(hs),
        ph = (now * 2.2 + k * 0.37) % 1,
        a = Math.sin(ph * Math.PI);
      if (a < 0.15) continue;
      const [i, j] = e.spk[Math.floor(r * e.spk.length)];
      c.globalAlpha = a;
      c.fillStyle = '#d8f4ff';
      c.fillRect(ox + i * L, oy + j * L, L, L);
      c.globalAlpha = a * 0.5;
      c.fillRect(ox + (i - 1) * L, oy + j * L, L, L);
      c.fillRect(ox + (i + 1) * L, oy + j * L, L, L);
      c.fillRect(ox + i * L, oy + (j - 1) * L, L, L);
      c.fillRect(ox + i * L, oy + (j + 1) * L, L, L);
    }
    c.globalAlpha = 1;
  }
  c.restore();
}
// #endregion
