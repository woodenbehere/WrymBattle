/* ================= v3.245: the coffee and sugar minigames finished like the hand-drawn summons — 3× detail, every pixel snapped to the scene's own palette (no soft edges), and a dark outline round every shape ================= */
const HDMG = {
  pal: new Map(),
  list: [],
  alpha: [],
  grads: [],
  ver: 0,
  lut: null,
  lutVer: -1,
  col: new Map(),
  imgs: new WeakMap(),
  seen: new Set() /* colour strings already added to this palette: setting one again costs a single lookup */,
  fin: null /* the last finished frame, so the next only redoes what changed */,
};
function hdmgSeen(v) {
  hdmgTrack(v);
  HDMG.seen.add(v);
}
function hdmgParse(v) {
  if (typeof v !== 'string') return null;
  let c = HDMG.col.get(v);
  if (c !== undefined) return c;
  const g = hdmgParse.g || (hdmgParse.g = document.createElement('canvas').getContext('2d'));
  g.fillStyle = '#000000';
  g.fillStyle = v;
  const s = g.fillStyle;
  c = null;
  if (/^#/.test(s)) {
    const n = parseInt(s.slice(1), 16);
    c = [n >> 16, (n >> 8) & 255, n & 255, 1];
  } else {
    const m = s.match(/rgba?\(([^)]+)\)/);
    if (m) {
      const p = m[1].split(',').map(Number);
      c = [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
    }
  }
  HDMG.col.set(v, c);
  return c;
}
function hdmgAdd(r, g, b) {
  const k = (r << 16) | (g << 8) | b;
  if (HDMG.pal.has(k)) return;
  HDMG.pal.set(k, HDMG.list.length);
  HDMG.list.push([r, g, b]);
  HDMG.ver++;
  /* every translucent colour seen so far also lands on this new solid */ for (const [ar, ag, ab, a] of HDMG.alpha)
    hdmgAddRaw(r + (ar - r) * a, g + (ag - g) * a, b + (ab - b) * a);
}
function hdmgAddRaw(r, g, b) {
  /* blends are rounded to the lookup's own precision, so near-duplicates merge */ r = (Math.round(r) & 248) + 4;
  g = (Math.round(g) & 248) + 4;
  b = (Math.round(b) & 248) + 4;
  const k = (r << 16) | (g << 8) | b;
  if (HDMG.pal.has(k)) return;
  HDMG.pal.set(k, HDMG.list.length);
  HDMG.list.push([r, g, b]);
  HDMG.ver++;
}
function hdmgTrack(v) {
  const c = hdmgParse(v);
  if (!c) return;
  const [r, g, b] = c,
    a = Math.round(c[3] * 20) / 20;
  if (a >= 0.97) {
    hdmgAdd(r, g, b);
    return;
  }
  if (a < 0.04) return;
  if (HDMG.alpha.length >= 10) return;
  const key = r + ',' + g + ',' + b + ',' + a.toFixed(2);
  if (HDMG.alpha.some(x => x.key === key)) return;
  const e = [r, g, b, a];
  e.key = key;
  HDMG.alpha.push(e);
  for (const s of HDMG.list.slice()) hdmgAddRaw(s[0] + (r - s[0]) * a, s[1] + (g - s[1]) * a, s[2] + (b - s[2]) * a);
}
// #region banded gradients, like hand pixel art: each pair of stops gets three…
/* banded gradients, like hand pixel art: each pair of stops gets three in-between steps */
function hdmgGrad(G) {
  const stops = [];
  const ac = G.addColorStop.bind(G);
  G.addColorStop = function (o, c) {
    const p = hdmgParse(c);
    if (p) {
      if (p[3] >= 0.97) hdmgAdd(p[0], p[1], p[2]);
      else hdmgTrack(c);
      for (const q of stops)
        if (q[3] >= 0.97 && p[3] >= 0.97)
          for (const t of [0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875])
            hdmgAddRaw(q[0] + (p[0] - q[0]) * t, q[1] + (p[1] - q[1]) * t, q[2] + (p[2] - q[2]) * t);
      stops.push(p);
    }
    return ac(o, c);
  };
  return G;
}
function hdmgImg(src) {
  /* small sprites and portraits keep their own colours */ let L = HDMG.imgs.get(src);
  if (L === undefined) {
    L = null;
    try {
      const w = src.naturalWidth || src.width,
        h = src.naturalHeight || src.height;
      if (w && h && w * h <= 96 * 96) {
        const cv = document.createElement('canvas');
        cv.width = w;
        cv.height = h;
        const g = cv.getContext('2d');
        g.drawImage(src, 0, 0);
        const d = g.getImageData(0, 0, w, h).data,
          seen = new Set();
        for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) seen.add((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]);
        L = [...seen];
      }
    } catch (e) {
      errNote(e, 'hdmg-img');
    }
    if (L !== null || src.complete !== false) HDMG.imgs.set(src, L);
  }
  if (L) for (const k of L) hdmgAdd(k >> 16, (k >> 8) & 255, k & 255);
}
function hdmgCtx(g) {
  if (g._hd) return g;
  g._hd = 1;
  const P = CanvasRenderingContext2D.prototype,
    fd = Object.getOwnPropertyDescriptor(P, 'fillStyle'),
    sd = Object.getOwnPropertyDescriptor(P, 'strokeStyle');
  Object.defineProperty(g, 'fillStyle', {
    get() {
      return fd.get.call(this);
    },
    set(v) {
      if (typeof v === 'string' && !HDMG.seen.has(v)) hdmgSeen(v);
      fd.set.call(this, v);
    },
    configurable: true,
  });
  Object.defineProperty(g, 'strokeStyle', {
    get() {
      return sd.get.call(this);
    },
    set(v) {
      if (typeof v === 'string' && !HDMG.seen.has(v)) hdmgSeen(v);
      sd.set.call(this, v);
    },
    configurable: true,
  });
  const lg = g.createLinearGradient.bind(g),
    rg = g.createRadialGradient.bind(g);
  g.createLinearGradient = (...a) => hdmgGrad(lg(...a));
  g.createRadialGradient = (...a) => hdmgGrad(rg(...a));
  const di = g.drawImage.bind(g);
  g.drawImage = function (src, ...a) {
    if (src && src !== g.canvas) hdmgImg(src);
    return di(src, ...a);
  };
  return g;
}
// #endregion
// #region snap + outline, on the full 768×432 frame
/* snap + outline, on the full 768×432 frame */
function hdmgFinish(g, W, H) {
  const { d, N, u32, L, n } = hdmgFinishRead(g, W, H);
  if (!n) return;
  const { raw, F, x0, y0, x1, y1 } = hdmgFinishLuminance(W, H, N, u32, L, n);
  hdmgFinishApply(g, W, H, d, L, n, raw, F, x0, y0, x1, y1);
}
/* part of hdmgFinish */
function hdmgFinishRead(g, W, H) {
  const im = g.getImageData(0, 0, W, H),
    d = im.data,
    N = W * H,
    u32 = new Uint32Array(d.buffer);
  /* palette lookup, kept incrementally: a new colour only gets checked against the pixels' current best, never a full rebuild */
  if (!HDMG.lut || HDMG.lutReset) {
    HDMG.lut = new Int32Array(32768).fill(-1);
    HDMG.lutN = new Int32Array(32768);
    HDMG.lutD = new Float32Array(32768);
    HDMG.lutReset = false;
    HDMG.lum = new Float32Array(0);
    HDMG.px = HDMG.dark = null; /* with the brightnesses: left over from a game with more colours, they didn't fit (v3.272) */
  }
  const L = HDMG.list,
    n = L.length;
  return { d, N, u32, L, n };
}
/* part of hdmgFinish */
function hdmgFinishLuminance(W, H, N, u32, L, n) {
  if (HDMG.lum.length < n) {
    const lum = new Float32Array(Math.max(n, 64) * 2),
      px = new Uint32Array(lum.length),
      dk = new Uint32Array(lum.length),
      o = Math.min(HDMG.lumN || 0, HDMG.lum.length);
    lum.set(HDMG.lum);
    px.set(HDMG.px || []);
    dk.set(HDMG.dark || []);
    for (let i = o; i < n; i++) {
      const [r, gg, b] = L[i];
      lum[i] = 0.3 * r + 0.59 * gg + 0.11 * b;
      px[i] = (255 << 24) | (b << 16) | (gg << 8) | r;
      const k = 0.38;
      dk[i] = (255 << 24) | (Math.round(b * k + 14) << 16) | (Math.round(gg * k + 8) << 8) | Math.round(r * k + 10);
    }
    HDMG.lum = lum;
    HDMG.px = px;
    HDMG.dark = dk;
    HDMG.lumN = n;
  } else if (HDMG.lumN < n) {
    for (let i = HDMG.lumN; i < n; i++) {
      const [r, gg, b] = L[i];
      HDMG.lum[i] = 0.3 * r + 0.59 * gg + 0.11 * b;
      HDMG.px[i] = (255 << 24) | (b << 16) | (gg << 8) | r;
      const k = 0.38;
      HDMG.dark[i] =
        (255 << 24) | (Math.round(b * k + 14) << 16) | (Math.round(gg * k + 8) << 8) | Math.round(r * k + 10);
    }
    HDMG.lumN = n;
  }
  /* Only the part of the frame that changed since the last one is worked out again. The colour lookup is
     per pixel, and a pixel's outline depends only on pixels up to two away, so with the changed box R:
     look up R again, then redo the outline for R grown by 2 (reading pixels up to 4 away), and copy that
     patch into the finished picture. A new colour in the palette changes the lookup everywhere: then the
     whole frame is redone. */
  const raw = u32;
  let F = HDMG.fin;
  const full = !F || F.W !== W || F.H !== H || F.n !== n;
  if (full) {
    const cv = F && F.W === W && F.H === H ? F.cv : document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const out = new ImageData(W, H);
    F = HDMG.fin = {
      W,
      H,
      n,
      raw: new Uint32Array(N),
      idx: new Int32Array(N),
      ink: new Uint8Array(N),
      out,
      o32: new Uint32Array(out.data.buffer),
      cv,
      g: cv.getContext('2d'),
    };
  }
  let x0 = 0,
    y0 = 0,
    x1 = W - 1,
    y1 = H - 1;
  if (!full) {
    const pr = F.raw;
    x0 = W;
    y0 = H;
    x1 = -1;
    y1 = -1;
    for (let y = 0, i = 0; y < H; y++)
      for (let x = 0; x < W; x++, i++)
        if (raw[i] !== pr[i]) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
  }
  return { raw, F, x0, y0, x1, y1 };
}
/* part of hdmgFinish */
function hdmgFinishApply(g, W, H, d, L, n, raw, F, x0, y0, x1, y1) {
  if (x1 >= 0) {
    F.raw.set(raw);
    const lut = HDMG.lut,
      lutN = HDMG.lutN,
      lutD = HDMG.lutD,
      idx = F.idx;
    for (let y = y0; y <= y1; y++)
      for (let x = x0, i = y * W + x0; x <= x1; x++, i++) {
        const p = i * 4;
        if (d[p + 3] < 8) {
          idx[i] = -1;
          continue;
        }
        const r = d[p],
          gg = d[p + 1],
          b = d[p + 2],
          q = ((r >> 3) << 10) | ((gg >> 3) << 5) | (b >> 3);
        let k = lut[q];
        if (k < 0 || lutN[q] < n) {
          const R = (r & 248) + 4,
            G2 = (gg & 248) + 4,
            B = (b & 248) + 4;
          let bd = k < 0 ? 1e9 : lutD[q];
          for (let j = k < 0 ? 0 : lutN[q]; j < n; j++) {
            const c = L[j],
              dr = R - c[0],
              dg = G2 - c[1],
              db = B - c[2],
              dd = dr * dr * 2 + dg * dg * 3 + db * db;
            if (dd < bd) {
              bd = dd;
              k = j;
            }
          }
          lut[q] = k;
          lutN[q] = n;
          lutD[q] = bd;
        }
        idx[i] = k;
      }
    /* outline: wherever two areas of clearly different brightness meet, the darker side gets a two-pixel inked edge */
    const ex0 = Math.max(0, x0 - 2),
      ey0 = Math.max(0, y0 - 2),
      ex1 = Math.min(W - 1, x1 + 2),
      ey1 = Math.min(H - 1, y1 + 2),
      sx0 = Math.max(0, x0 - 4),
      sy0 = Math.max(0, y0 - 4),
      sx1 = Math.min(W - 1, x1 + 4),
      sy1 = Math.min(H - 1, y1 + 4),
      lum = HDMG.lum,
      ink = F.ink,
      T = 34;
    for (let y = ey0; y <= ey1; y++) ink.fill(0, y * W + ex0, y * W + ex1 + 1);
    for (let y = sy0; y <= sy1; y++)
      for (let x = sx0; x <= sx1; x++) {
        const i = y * W + x,
          a = idx[i];
        if (a < 0) continue;
        if (x + 1 < W) {
          const b = idx[i + 1];
          if (b >= 0 && b !== a) {
            const dl = lum[a] - lum[b];
            if (dl > T) {
              ink[i + 1] = 1;
              if (x + 2 < W) ink[i + 2] = 1;
            } else if (dl < -T) {
              ink[i] = 1;
              if (x > 0) ink[i - 1] = 1;
            }
          }
        }
        if (y + 1 < H) {
          const b = idx[i + W];
          if (b >= 0 && b !== a) {
            const dl = lum[a] - lum[b];
            if (dl > T) {
              ink[i + W] = 1;
              if (y + 2 < H) ink[i + 2 * W] = 1;
            } else if (dl < -T) {
              ink[i] = 1;
              if (y > 0) ink[i - W] = 1;
            }
          }
        }
      }
    const px = HDMG.px,
      dk = HDMG.dark,
      o32 = F.o32;
    for (let y = ey0; y <= ey1; y++)
      for (let x = ex0, i = y * W + ex0; x <= ex1; x++, i++) {
        const a = idx[i];
        o32[i] = a < 0 ? raw[i] : ink[i] ? dk[a] : px[a];
      }
    F.g.putImageData(F.out, 0, 0, ex0, ey0, ex1 - ex0 + 1, ey1 - ey0 + 1);
  }
  const op = g.globalCompositeOperation;
  g.globalCompositeOperation = 'copy';
  CanvasRenderingContext2D.prototype.drawImage.call(
    g,
    F.cv,
    0,
    0
  ); /* not the tracking drawImage: no colours to collect here */
  g.globalCompositeOperation = op;
}
// #endregion
// #region a new run of a minigame starts a new palette
/* a new run of a minigame starts a new palette */
function hdmgReset() {
  HDMG.seen.clear();
  HDMG.fin = null;
  HDMG.pal.clear();
  HDMG.list.length = 0;
  HDMG.alpha.length = 0;
  HDMG.ver++;
  HDMG.lutReset = true;
  HDMG.lumN = 0;
}
// #endregion
// #region a long session (the light changing through dusk) can pile up colours; past a…
/* a long session (the light changing through dusk) can pile up colours; past a limit, start the palette fresh from the next frame */
function hdmgTrim() {
  if (HDMG.list.length > 2400) {
    hdmgReset();
    HDMG.trims = (HDMG.trims || 0) + 1;
  }
}
hook(
  'prRun',
  'v3.245: a long session (the light changing through…',
  f =>
    function () {
      hdmgReset();
      return f.apply(this, arguments);
    }
);
hook(
  'baStart',
  'v3.245: a long session (the light changing through…',
  f =>
    function () {
      hdmgReset();
      return f.apply(this, arguments);
    }
);
function pxmgOff(G) {
  if (G._px) return G._px;
  const big = document.createElement('canvas');
  big.width = 768;
  big.height = 432;
  const g = hdmgCtx(big.getContext('2d', { willReadFrequently: true }));
  return (G._px = { big, g });
}
function pxmgFrame(G, fn, self, args) {
  hdmgTrim();
  const real = G.c,
    P = pxmgOff(G);
  P.g.setTransform(1, 0, 0, 1, 0, 0);
  P.g.globalAlpha = 1;
  P.g.clearRect(0, 0, 768, 432);
  G.c = P.g;
  PXMG.q = [];
  PXMG.post = [];
  let r;
  try {
    r = fn.apply(self, args);
  } finally {
    G.c = real;
  }
  const q = PXMG.q,
    post = PXMG.post || [];
  PXMG.q = null;
  PXMG.post = null;
  P.g.setTransform(1, 0, 0, 1, 0, 0);
  try {
    hdmgFinish(P.g, 768, 432);
  } catch (e) {
    errNote(e, 'hdmg');
  }
  /* finished pixel art (portraits) goes on after the pass, so it isn't re-inked; it tucks behind the counter */
  for (const I of post) {
    P.g.save();
    P.g.imageSmoothingEnabled = false;
    P.g.beginPath();
    P.g.rect(0, 0, 768, I.clipY);
    P.g.clip();
    P.g.drawImage(I.img, ...I.a);
    P.g.restore();
  }
  real.setTransform(1, 0, 0, 1, 0, 0);
  real.imageSmoothingEnabled = false;
  real.clearRect(0, 0, real.canvas.width, real.canvas.height);
  real.drawImage(P.big, 0, 0, real.canvas.width, real.canvas.height);
  const k = real.canvas.width / 768;
  for (const T of q) {
    real.save();
    real.setTransform(k, 0, 0, k, 0, 0);
    real.translate(T.x, T.y);
    real.font = T.font;
    real.textAlign = T.align;
    real.textBaseline = 'middle';
    if (T.stroke) {
      real.lineJoin = 'round';
      real.lineWidth = T.stroke;
      real.strokeStyle = 'rgba(20,12,16,.9)';
      real.strokeText(T.txt, 0, 0, T.mw);
    }
    real.fillStyle = T.col;
    real.fillText(T.txt, 0, 0, T.mw);
    real.restore();
  }
  return r;
}
// #endregion
// #region the coffee-bar portraits are queued for after the pass (counter top is at y…
/* the coffee-bar portraits are queued for after the pass (counter top is at y 96 on the 256-wide scene) */
function hdmgPost(img, ...a) {
  if (!PXMG.post) return false;
  PXMG.post.push({ img, a, clipY: 96 * 3 });
  return true;
}
{
  baDrawCust = (f =>
    function (c, o) {
      const di = c.drawImage;
      c.drawImage = function (img, ...a) {
        if ((img instanceof HTMLCanvasElement && img.width === 32) || (img && img.tagName === 'IMG'))
          if (hdmgPost(img, ...a)) return;
        return di.call(this, img, ...a);
      };
      const own = Object.prototype.hasOwnProperty.call(c, 'drawImage');
      try {
        return f.apply(this, arguments);
      } finally {
        if (own) c.drawImage = di;
        else delete c.drawImage;
      }
    })(baDrawCust);
}

// #endregion
// #region v3.245: the coffee bar's equipment, redrawn by hand (finished by the…
/* ---- v3.245: the coffee bar's equipment, redrawn by hand (finished by the summon-style pass: palette-snapped, inked) ---- */
const BK = {
  red: '#b8302c',
  redL: '#de4a3c',
  redH: '#f47a62',
  redD: '#7a1c1c',
  ch: '#c8ccd4',
  chL: '#eef0f4',
  chD: '#7a808c',
  chDD: '#4a4e58',
  blk: '#2a2628',
  blkL: '#4a4448',
  wood: '#6a3a1c',
  woodL: '#9a5a2e',
  cer: '#f6f1e6',
  cerS: '#d8cfbe',
  cerD: '#a89a84',
  cof: '#3a1a0a',
  crema: '#c8864a',
  cremaL: '#e8b070',
  milk: '#fbf6ea',
};
const bkR = (c, x, y, w, h, r, f) => smRR(c, x, y, w, h, r, f, false);
// #endregion
// #region chrome: a band of light down the left, a dark edge on the right
/* chrome: a band of light down the left, a dark edge on the right */
function bkChrome(c, x, y, w, h, r) {
  bkR(c, x, y, w, h, r, BK.ch);
  c.fillStyle = BK.chL;
  c.fillRect(x + w * 0.14, y + 0.6, Math.max(0.8, w * 0.14), h - 1.2);
  c.fillStyle = BK.chD;
  c.fillRect(x + w * 0.78, y + 0.6, Math.max(0.8, w * 0.16), h - 1.2);
}
// #endregion
// #region the espresso machine
/* ---------- the espresso machine ---------- */
function bkMachine(c, o) {
  let x0, x1, yt, yb, gx;
  ({ x0, x1, yt, yb, gx, o } = bkMachineBody(c, o));
  /* group head */ return bkMachineGroupHead(c, o, x0, x1, yt, yb, gx);
}
/* part of bkMachine */
function bkMachineBody(c, o) {
  o = o || {};
  const x0 = 116,
    x1 = 196,
    yt = 30,
    yb = 96,
    mx = (x0 + x1) / 2,
    gx = o.gx || 148;
  /* shadow on the wall and counter */ c.fillStyle = 'rgba(60,40,30,.18)';
  c.fillRect(x1, yt + 6, 4, yb - yt - 6);
  smEll(c, mx + 2, yb + 1.2, 44, 2.2, 'rgba(40,24,16,.35)', false);
  /* cup warmer on top: rail and two upturned cups */ bkChrome(c, x0 + 4, yt - 3, x1 - x0 - 8, 3, 1);
  for (const cx of [x0 + 16, x0 + 30]) {
    smPoly(
      c,
      [
        [cx - 5, yt - 3],
        [cx + 5, yt - 3],
        [cx + 4, yt - 10],
        [cx - 4, yt - 10],
      ],
      BK.cer,
      false
    );
    c.fillStyle = BK.cerS;
    c.fillRect(cx + 1.5, yt - 9.4, 2.4, 6.2);
    smEll(c, cx, yt - 10, 4, 0.9, BK.cerS, false);
  }
  for (let x = x0 + 6; x < x1 - 6; x += 4) {
    c.fillStyle = BK.chD;
    c.fillRect(x, yt - 3, 1, 3);
  }
  /* the red enamel body with lit and shaded faces */ bkR(c, x0, yt, x1 - x0, yb - yt - 6, 4, BK.red);
  c.fillStyle = BK.redL;
  c.fillRect(x0 + 2, yt + 2, 7, yb - yt - 12);
  c.fillStyle = BK.redH;
  c.fillRect(x0 + 3, yt + 3, 2, yb - yt - 16);
  c.fillStyle = BK.redD;
  c.fillRect(x1 - 9, yt + 2, 7, yb - yt - 12);
  /* top trim */ bkChrome(c, x0, yt, x1 - x0, 4, 2);
  /* the chrome front panel with the maker's plate */ bkChrome(c, x0 + 8, yt + 8, x1 - x0 - 16, 16, 2);
  smEll(c, mx, yt + 16, 13, 5, '#2a2024', false);
  smEll(c, mx, yt + 16, 12, 4.2, '#e8c060', false);
  smEll(c, mx, yt + 16, 10.6, 3.2, '#3a2a20', false);
  c.fillStyle = '#e8c060';
  for (const [dx, w] of [
    [-7, 2],
    [-4, 1],
    [-2, 3],
    [2, 1],
    [4, 3],
  ])
    c.fillRect(mx + dx, yt + 15.4, w, 1.2);
  /* pressure gauge */ const gxp = x0 + 16,
    gyp = yt + 16;
  smCirc(c, gxp, gyp, 6.4, BK.chD, false);
  smCirc(c, gxp, gyp, 5.6, BK.chL, false);
  smCirc(c, gxp, gyp, 4.6, '#fbf8ee', false);
  c.fillStyle = '#3a8a3a';
  c.beginPath();
  c.arc(gxp, gyp, 4.2, -2.4, -1.2);
  c.lineTo(gxp, gyp);
  c.fill();
  smCirc(c, gxp, gyp, 3.2, '#fbf8ee', false);
  for (let k = 0; k < 7; k++) {
    const a = -3.6 + k * 0.6;
    c.fillStyle = '#2a2024';
    c.fillRect(gxp + Math.cos(a) * 3.9 - 0.25, gyp + Math.sin(a) * 3.9 - 0.25, 0.5, 0.5);
  }
  const na = -3.6 + (o.press || 0) * 3.6;
  smLine(
    c,
    [
      [gxp, gyp],
      [gxp + Math.cos(na) * 3.6, gyp + Math.sin(na) * 3.6],
    ],
    '#c8283a',
    0.6
  );
  smCirc(c, gxp, gyp, 0.7, '#2a2024', false);
  /* second gauge for the boiler */ const bx = x1 - 16;
  smCirc(c, bx, gyp, 6.4, BK.chD, false);
  smCirc(c, bx, gyp, 5.6, BK.chL, false);
  smCirc(c, bx, gyp, 4.6, '#fbf8ee', false);
  const nb = -2.2 + (o.boil || 0.7) * 1.4;
  smLine(
    c,
    [
      [bx, gyp],
      [bx + Math.cos(nb) * 3.6, gyp + Math.sin(nb) * 3.6],
    ],
    '#c8283a',
    0.6
  );
  smCirc(c, bx, gyp, 0.7, '#2a2024', false);
  /* brew lever and steam knob */ bkChrome(c, x0 + 5, yt + 28, 8, 4, 2);
  smRR(c, x0 + 7, yt + 27, 3, 2, 1, BK.blk, false);
  smCirc(c, x1 - 9, yt + 30, 3.4, BK.blk, false);
  smCirc(c, x1 - 10, yt + 29, 1.2, BK.blkL, false);
  return { x0, x1, yt, yb, gx, o };
}
/* part of bkMachine */
function bkMachineGroupHead(c, o, x0, x1, yt, yb, gx) {
  const gy = yt + 34;
  smPoly(
    c,
    [
      [gx - 10, gy],
      [gx + 10, gy],
      [gx + 8, gy + 8],
      [gx - 8, gy + 8],
    ],
    BK.ch,
    false
  );
  c.fillStyle = BK.chL;
  c.fillRect(gx - 7, gy + 1, 3, 6);
  c.fillStyle = BK.chD;
  c.fillRect(gx + 4, gy + 1, 3, 6);
  bkR(c, gx - 9, gy + 8, 18, 2.4, 1, BK.chD);
  /* portafilter locked in, handle to the right */ if (o.pf !== false) {
    bkChrome(c, gx - 9, gy + 10, 18, 4, 1.5);
    smPoly(
      c,
      [
        [gx + 8, gy + 11],
        [gx + 26, gy + 13],
        [gx + 26, gy + 16],
        [gx + 8, gy + 14],
      ],
      BK.blk,
      false
    );
    c.fillStyle = BK.blkL;
    c.fillRect(gx + 10, gy + 11.6, 14, 0.8);
    smRR(c, gx - 3, gy + 14, 6, 2.4, 1, BK.chD, false);
  }
  /* steam wand */ const wx = x1 - 8;
  smLine(
    c,
    [
      [wx, yt + 34],
      [wx + 2, yt + 40],
      [wx + 7, yt + 52],
    ],
    BK.chD,
    2.2
  );
  smLine(
    c,
    [
      [wx, yt + 34],
      [wx + 2, yt + 40],
      [wx + 7, yt + 52],
    ],
    BK.ch,
    1.2
  );
  smCirc(c, wx + 7, yt + 52.6, 1.2, BK.chD, false);
  /* drip tray with grille */ bkChrome(c, x0 + 4, yb - 8, x1 - x0 - 8, 6, 1.5);
  for (let x = x0 + 8; x < x1 - 8; x += 3) {
    c.fillStyle = BK.chDD;
    c.fillRect(x, yb - 6.6, 1.6, 1.4);
    c.fillRect(x, yb - 4.4, 1.6, 1.4);
  }
  /* feet */ for (const fx of [x0 + 6, x1 - 12]) {
    bkR(c, fx, yb - 2, 6, 2, 1, BK.blk);
  }
  return { gx, gy, cupY: yb - 8, wandX: wx + 7, wandY: yt + 53 };
}
// #endregion
// #region cups, pitchers and the rest
/* ---------- cups, pitchers and the rest ---------- */
function bkCup(c, x, yb, w, h, fill, o) {
  o = o || {};
  /* a tulip cup on its saucer */ if (o.saucer !== false) {
    smEll(c, x, yb + 0.4, w * 0.95, 2.2, BK.cerD, false);
    smEll(c, x, yb - 0.3, w * 0.9, 1.8, BK.cer, false);
  }
  smPoly(
    c,
    [
      [x - w / 2, yb - h],
      [x + w / 2, yb - h],
      [x + w * 0.42, yb - h * 0.2],
      [x + w * 0.3, yb - 0.6],
      [x - w * 0.3, yb - 0.6],
      [x - w * 0.42, yb - h * 0.2],
    ],
    BK.cer,
    false
  );
  c.fillStyle = BK.cerS;
  c.beginPath();
  c.moveTo(x + w * 0.16, yb - h + 0.8);
  c.lineTo(x + w * 0.44, yb - h + 0.8);
  c.lineTo(x + w * 0.36, yb - h * 0.2);
  c.lineTo(x + w * 0.26, yb - 1);
  c.lineTo(x + w * 0.1, yb - 1);
  c.fill();
  c.fillStyle = '#ffffff';
  c.fillRect(x - w * 0.36, yb - h + 1.4, 1, h * 0.55);
  /* handle */ c.beginPath();
  c.ellipse(x + w * 0.52, yb - h * 0.55, h * 0.22, h * 0.26, 0, -1.6, 1.6);
  c.lineWidth = 1.4;
  c.strokeStyle = BK.cer;
  c.stroke();
  c.lineWidth = 0.6;
  c.strokeStyle = BK.cerD;
  c.beginPath();
  c.ellipse(x + w * 0.52, yb - h * 0.55, h * 0.22 + 0.7, h * 0.26 + 0.7, 0, -1.2, 1.3);
  c.stroke();
  smEll(c, x, yb - h, w / 2, 1.6, BK.cerD, false);
  smEll(c, x, yb - h + 0.3, w / 2 - 0.8, 1.2, fill || BK.cof, false);
  if (o.crema) {
    smEll(c, x, yb - h + 0.3, w / 2 - 1, 1.1, BK.crema, false);
    smEll(c, x - 1, yb - h + 0.1, w / 4, 0.5, BK.cremaL, false);
  }
}
function bkSteam(c, x, y, t, n) {
  for (let k = 0; k < (n || 3); k++) {
    const u = (t * 0.7 + k / 3) % 1,
      sx = x + (k - 1) * 2.4 + Math.sin(t * 2 + k * 2) * 1.4;
    c.fillStyle = `rgba(255,255,255,${0.55 * (1 - u)})`;
    c.fillRect(Math.round(sx * 2) / 2, y - u * 12, 1.2, 2.2);
  }
}
function bkPitcher(c, x, yb, h, o) {
  o = o || {};
  /* a steel milk jug with a pouring spout and handle */ const w = 20;
  smPoly(
    c,
    [
      [x - w / 2, yb - h],
      [x + w / 2, yb - h],
      [x + w / 2 - 1, yb],
      [x - w / 2 + 1, yb],
    ],
    BK.ch,
    false
  );
  c.fillStyle = BK.chL;
  c.fillRect(x - w / 2 + 2, yb - h + 1, 3, h - 2);
  c.fillStyle = BK.chD;
  c.fillRect(x + w / 2 - 5, yb - h + 1, 3, h - 2);
  smPoly(
    c,
    [
      [x - w / 2 - 4, yb - h - 2],
      [x - w / 2 + 1, yb - h],
      [x - w / 2 + 1, yb - h + 3],
    ],
    BK.ch,
    false
  );
  c.beginPath();
  c.ellipse(x + w / 2 + 2, yb - h * 0.55, 3, h * 0.3, 0, -1.6, 1.6);
  c.lineWidth = 1.6;
  c.strokeStyle = BK.chD;
  c.stroke();
  bkR(c, x - w / 2, yb - h, w, 1.4, 0.6, BK.chL);
  if (o.top != null) {
    c.fillStyle = BK.milk;
    c.fillRect(x - w / 2 + 1, o.top, w - 2, 1.6);
  }
}
function bkPortafilter(c, x, y, o) {
  o = o || {};
  /* basket, spouts and a wooden handle */ bkChrome(c, x - 11, y, 22, 5, 2);
  smEll(c, x, y, 11, 2, BK.chD, false);
  smEll(c, x, y + 0.2, 9.4, 1.4, o.fill || BK.chDD, false);
  smPoly(
    c,
    [
      [x + 10, y + 1],
      [x + 28, y + 2.6],
      [x + 28, y + 5.4],
      [x + 10, y + 4],
    ],
    BK.blk,
    false
  );
  c.fillStyle = BK.blkL;
  c.fillRect(x + 12, y + 1.8, 14, 0.8);
  bkR(c, x - 3, y + 5, 6, 2, 1, BK.chD);
}
// #endregion
// #region the grinder
/* ---------- the grinder ---------- */
function bkGrinder(c, s, t) {
  const x = 150,
    yb = 96;
  smEll(c, x + 2, yb + 1, 20, 2, 'rgba(40,24,16,.35)', false);
  /* base and catch cup */ bkR(c, x - 18, yb - 6, 36, 6, 2, BK.blk);
  c.fillStyle = BK.blkL;
  c.fillRect(x - 16, yb - 5, 32, 1);
  /* body */ smPoly(
    c,
    [
      [x - 12, yb - 6],
      [x + 12, yb - 6],
      [x + 10, yb - 46],
      [x - 10, yb - 46],
    ],
    BK.blk,
    false
  );
  c.fillStyle = BK.blkL;
  c.fillRect(x - 9, yb - 45, 4, 38);
  c.fillStyle = '#1a1618';
  c.fillRect(x + 6, yb - 45, 3, 38);
  /* chrome collar and the dial */ bkChrome(c, x - 12, yb - 50, 24, 5, 2);
  const dy = yb - 30;
  smCirc(c, x, dy, 9, BK.chD, false);
  smCirc(c, x, dy, 8, BK.ch, false);
  smCirc(c, x, dy, 6, '#e8e4dc', false);
  for (let k = 0; k < 9; k++) {
    const a = -2.6 + k * 0.65;
    c.fillStyle = k < 3 ? '#8a5a2a' : k > 5 ? '#3a2a20' : '#6a4a2a';
    c.fillRect(x + Math.cos(a) * 7 - 0.4, dy + Math.sin(a) * 7 - 0.4, 0.8, 0.8);
  }
  const da = (s.set === 'fine' ? 1 : s.set === 'coarse' ? -1 : 0) * 1.6 - 1.57;
  smLine(
    c,
    [
      [x, dy],
      [x + Math.cos(da) * 5.2, dy + Math.sin(da) * 5.2],
    ],
    '#c8283a',
    1.1
  );
  smCirc(c, x, dy, 1.2, BK.chDD, false);
  /* hopper: a glass cone of beans with a lid */ const hy = yb - 50;
  smPoly(
    c,
    [
      [x - 13, hy - 26],
      [x + 13, hy - 26],
      [x + 5, hy],
      [x - 5, hy],
    ],
    'rgba(210,230,238,.55)',
    false
  );
  const bed = hy - 17 + Math.min(6, (s.dose || 0) * 4),
    wAt = y => 5 + ((hy - y) * 8) / 26;
  smPoly(
    c,
    [
      [x - wAt(bed), bed],
      [x + wAt(bed), bed],
      [x + 5, hy],
      [x - 5, hy],
    ],
    '#3a1a0a',
    false
  );
  for (let r = 0; r < 6; r++) {
    const y = bed + 1 + r * 2.8;
    if (y > hy - 1) break;
    const w = wAt(y) - 1;
    for (let bx = x - w + (r % 2) * 1.6; bx < x + w; bx += 3.2) {
      smEll(c, bx, y, 1.5, 1, (r + Math.round(bx)) % 3 ? '#5e3016' : '#7a4020', false);
      c.fillStyle = '#2a1208';
      c.fillRect(bx - 0.15, y - 0.7, 0.3, 1.4);
    }
  }
  c.fillStyle = 'rgba(255,255,255,.6)';
  c.fillRect(x - 10, hy - 24, 1.4, 18);
  smEll(c, x, hy - 26, 13, 2.4, 'rgba(190,215,225,.75)', false);
  bkR(c, x - 12, hy - 30, 24, 4, 2, BK.blk);
  smCirc(c, x, hy - 31, 2, BK.blkL, false);
  /* spout and grounds falling into the dosing cup */ bkChrome(c, x - 3, yb - 21, 6, 4, 1);
  const cy = yb - 6;
  bkChrome(c, x - 9, cy - 10, 18, 10, 2);
  const lv = Math.min(1, (s.dose || 0) / 1.4);
  if (lv > 0) {
    c.fillStyle = s.set === 'fine' ? '#4a2a14' : '#6a4220';
    c.fillRect(x - 7, cy - 1 - 8 * lv, 14, 8 * lv);
    for (let k = 0; k < 6; k++) {
      c.fillStyle = '#2a1608';
      c.fillRect(x - 6 + ((k * 5) % 12), cy - 1 - 8 * lv + (k % 2), 0.8, 0.8);
    }
  }
  if (s.hold && s.set)
    for (let k = 0; k < 6; k++) {
      c.fillStyle = '#4a2a14';
      c.fillRect(x - 1.5 + Math.random() * 3, yb - 17 + Math.random() * 7, 0.8, 0.8);
    }
  smLabel(c, 'coarse', x - 17, dy - 8, '#f4ecd8', 3.4);
  smLabel(c, 'fine', x + 15, dy - 8, '#f4ecd8', 3.4);
}
// #endregion
// #region the pour-over
/* ---------- the pour-over ---------- */
function bkPour(c, s, t) {
  const x = 170,
    yb = 96,
    h = Math.min(1, s.lv * 0.85);
  smEll(c, x + 2, yb + 1, 18, 2, 'rgba(40,24,16,.35)', false);
  /* glass carafe */ smPoly(
    c,
    [
      [x - 14, yb - 30],
      [x + 14, yb - 30],
      [x + 17, yb - 6],
      [x + 13, yb],
      [x - 13, yb],
      [x - 17, yb - 6],
    ],
    'rgba(215,232,240,.55)',
    false
  );
  c.fillStyle = BK.cof;
  const lh = 26 * h;
  if (lh > 0) c.fillRect(x - 15, yb - 1 - lh, 30, lh);
  c.fillStyle = '#5a2a12';
  if (lh > 1) c.fillRect(x - 15, yb - 1 - lh, 30, 1);
  c.fillStyle = 'rgba(255,255,255,.7)';
  c.fillRect(x - 13, yb - 27, 1.2, 22);
  c.fillStyle = '#c8283a';
  c.fillRect(x + 14, yb - 1 - 26 * 0.92 * 0.85, 4, 0.8);
  bkR(c, x - 15, yb - 33, 30, 3, 1.5, BK.wood);
  c.fillStyle = BK.woodL;
  c.fillRect(x - 14, yb - 33, 28, 0.8);
  /* ceramic dripper with ribs */ const dy = yb - 34;
  smPoly(
    c,
    [
      [x - 17, dy - 20],
      [x + 17, dy - 20],
      [x + 6, dy],
      [x - 6, dy],
    ],
    BK.cer,
    false
  );
  c.fillStyle = BK.cerS;
  c.beginPath();
  c.moveTo(x + 6, dy - 19);
  c.lineTo(x + 16, dy - 19);
  c.lineTo(x + 6, dy - 1);
  c.lineTo(x + 2, dy - 1);
  c.fill();
  for (let k = -2; k <= 2; k++) {
    smLine(
      c,
      [
        [x + k * 4.4, dy - 18],
        [x + k * 1.4, dy - 2],
      ],
      'rgba(168,154,132,.6)',
      0.4
    );
  }
  smEll(c, x, dy - 20, 17, 3, BK.cerD, false);
  smEll(c, x, dy - 20, 15.6, 2.2, '#6a4220', false);
  const bl = s.lv > 0.05 && s.lv < 0.2 ? Math.min(1, s.wait / 2) : s.lv > 0.2 ? 1 : 0;
  smEll(c, x, dy - 20.4, 11, 1 + bl * 1.6, '#8a5428', false);
  smEll(c, x - 2, dy - 21, 5, 0.6 + bl * 0.6, '#a86a34', false);
  if (s.lv > 0.05 && s.lv < 0.2 && s.wait < 2)
    for (let k = 0; k < 6; k++) {
      const u = (t * 1.5 + k / 6) % 1;
      smCirc(c, x - 9 + k * 3.6, dy - 21 - u * 3, 0.5 + u * 0.8, 'rgba(255,240,220,.7)', false);
    }
  /* gooseneck kettle */ const kx = x + (s.hold ? -2 : 24),
    ky = s.hold ? 30 : 36;
  smPoly(
    c,
    [
      [kx - 1, ky],
      [kx + 21, ky],
      [kx + 24, ky + 14],
      [kx - 4, ky + 14],
    ],
    BK.ch,
    false
  );
  c.fillStyle = BK.chL;
  c.fillRect(kx + 1, ky + 1, 3, 12);
  c.fillStyle = BK.chD;
  c.fillRect(kx + 17, ky + 1, 3, 12);
  bkR(c, kx + 3, ky - 3, 14, 3, 1.5, BK.chD);
  smCirc(c, kx + 10, ky - 4, 1.4, BK.blk, false);
  c.beginPath();
  c.moveTo(kx + 21, ky + 2);
  c.quadraticCurveTo(kx + 30, ky + 2, kx + 27, ky + 12);
  c.lineWidth = 1.8;
  c.strokeStyle = BK.blk;
  c.stroke();
  c.beginPath();
  c.moveTo(kx - 2, ky + 11);
  c.quadraticCurveTo(kx - 6, ky + 2, kx - 12, ky - 4);
  c.lineWidth = 1.6;
  c.strokeStyle = BK.chD;
  c.stroke();
  c.lineWidth = 0.7;
  c.strokeStyle = BK.chL;
  c.stroke();
  if (s.hold) {
    c.strokeStyle = 'rgba(200,230,250,.85)';
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(kx - 12, ky - 4);
    c.quadraticCurveTo(kx - 13, ky + 4, x + Math.sin(t * 4) * 4, dy - 20);
    c.stroke();
  }
  if (s.hold && s.lv < 0.95) {
    c.fillStyle = '#4a2410';
    c.fillRect(x - 0.5, dy, 1, Math.max(0, yb - 1 - lh - dy));
  }
  bkSteam(c, x, dy - 24, t, 2);
}
// #endregion
// #region tamping
/* ---------- tamping ---------- */
function bkTamp(c, s, t) {
  const x = 168,
    yb = 96,
    py = yb - 11;
  /* rubber mat */ bkR(c, x - 24, yb - 4, 48, 4, 1.5, '#3a3438');
  c.fillStyle = '#4e464c';
  c.fillRect(x - 22, yb - 4, 44, 1);
  /* the tamper drops onto the grounds as soon as you press, then sinks a little as the coffee packs down */
  const surf = py + 0.4 + s.p * 1.6,
    goal = s.hold || s.p > 0 ? surf : yb - 48;
  s.ty = s.ty == null ? yb - 48 : s.ty + (goal - s.ty) * Math.min(1, s.hold ? 0.35 : 0.15);
  const y = Math.min(s.ty, surf);
  bkPortafilter(c, x, py, { fill: '#4a2a14' });
  c.fillStyle = '#4a2a14';
  smEll(c, x, surf, 9.2, 1.3, s.p > 0.3 ? '#3e2210' : '#4a2a14', false);
  for (let k = 0; k < 7; k++) {
    c.fillStyle = '#2a1608';
    c.fillRect(x - 7 + k * 2.2, surf - 0.4 + (k % 2) * 0.4, 0.8, 0.6);
  }
  /* tamper: wooden handle, steel shaft and base; the base sits inside the basket */ const touching = y >= surf - 0.2;
  if (!touching) {
    c.fillStyle = 'rgba(40,24,16,.25)';
    smEll(c, x, surf, 8, 1, 'rgba(40,24,16,.25)', false);
  }
  smPoly(
    c,
    [
      [x - 4, y - 27],
      [x + 4, y - 27],
      [x + 5, y - 9],
      [x - 5, y - 9],
    ],
    BK.wood,
    false
  );
  c.fillStyle = BK.woodL;
  c.fillRect(x - 3, y - 26, 2, 16);
  smEll(c, x, y - 27, 4.4, 2.6, BK.woodL, false);
  bkChrome(c, x - 3, y - 9, 6, 4, 1);
  bkChrome(c, x - 9.4, y - 5, 18.8, 5, 1.5);
  /* the front lip of the basket and the handle go back over the tamper base */ if (touching) {
    c.save();
    c.beginPath();
    c.rect(x - 12, py + 0.2, 24, 6);
    c.clip();
    bkChrome(c, x - 11, py, 22, 5, 2);
    c.restore();
    smPoly(
      c,
      [
        [x + 10, py + 1],
        [x + 28, py + 2.6],
        [x + 28, py + 5.4],
        [x + 10, py + 4],
      ],
      BK.blk,
      false
    );
    c.fillStyle = BK.blkL;
    c.fillRect(x + 12, py + 1.8, 14, 0.8);
    if (s.hold) {
      c.fillStyle = 'rgba(255,255,255,.75)';
      for (const d of [-13, 13]) c.fillRect(x + d, y - 2 + Math.sin(t * 20) * 0.4, d > 0 ? 2.4 : -2.4, 0.6);
    }
  }
}
// #endregion
// #region add-ins
/* ---------- add-ins ---------- */
function bkAddins(c, s, t, o) {
  const x = 176,
    yb = 96;
  bkCup(c, x, yb, 26, 24, smMix('#4a2410', '#c8986a', Math.min(1, s.cream * 0.35)));
  bkSteam(c, x, yb - 28, t, 3);
  /* cream jug */ const jx = x + 38;
  smPoly(
    c,
    [
      [jx - 6, yb - 16],
      [jx + 6, yb - 16],
      [jx + 7, yb - 1],
      [jx - 7, yb - 1],
    ],
    BK.cer,
    false
  );
  c.fillStyle = BK.cerS;
  c.fillRect(jx + 2, yb - 15, 4, 14);
  smPoly(
    c,
    [
      [jx - 6, yb - 16],
      [jx - 10, yb - 19],
      [jx - 5, yb - 13],
    ],
    BK.cer,
    false
  );
  smEll(c, jx, yb - 16, 6, 1.4, '#fffaf0', false);
  c.beginPath();
  c.ellipse(jx + 7.5, yb - 9, 2.6, 4, 0, -1.6, 1.6);
  c.lineWidth = 1.2;
  c.strokeStyle = BK.cer;
  c.stroke();
  /* sugar bowl with cubes and a spoon */ const sx = x - 38;
  smPoly(
    c,
    [
      [sx - 11, yb - 10],
      [sx + 11, yb - 10],
      [sx + 8, yb - 1],
      [sx - 8, yb - 1],
    ],
    '#3a5a9a',
    false
  );
  c.fillStyle = '#5a7aba';
  c.fillRect(sx - 9, yb - 9, 4, 7);
  c.fillStyle = '#2a4478';
  c.fillRect(sx + 5, yb - 9, 3, 7);
  smEll(c, sx, yb - 10, 11, 2, '#2a4478', false);
  for (const [dx, dy] of [
    [-5, -11],
    [-1, -12],
    [3, -11],
    [6, -12],
    [1, -13.4],
  ]) {
    bkR(c, sx + dx - 1.4, yb + dy - 1.4, 2.8, 2.6, 0.4, '#ffffff');
    c.fillStyle = '#d8dce4';
    c.fillRect(sx + dx + 0.4, yb + dy - 1, 0.9, 2);
  }
  smLine(
    c,
    [
      [sx + 6, yb - 12],
      [sx + 14, yb - 22],
    ],
    BK.chD,
    1.2
  );
  smEll(c, sx + 5, yb - 11.4, 2, 1, BK.ch, false);
  baText(c, `cream ×${s.cream}`, jx, yb + 5, '#fff6e0', 5);
  baText(c, `sugar ×${s.sugar}`, sx, yb + 5, '#fff6e0', 5);
}
// #endregion
// #region chocolate and whipped cream
/* ---------- chocolate and whipped cream ---------- */
function bkChoc(c, s, t) {
  const x = 168,
    yb = 96;
  bkCup(c, x, yb, 24, 24, BK.cof);
  /* sauce bottle with a pump */ const bx = x + 30;
  smPoly(
    c,
    [
      [bx - 7, yb - 34],
      [bx + 7, yb - 34],
      [bx + 8, yb - 1],
      [bx - 8, yb - 1],
    ],
    '#5a2a14',
    false
  );
  c.fillStyle = '#7a3a1c';
  c.fillRect(bx - 6, yb - 33, 3, 31);
  bkR(c, bx - 6, yb - 24, 12, 10, 1.5, '#f4e8d0');
  c.fillStyle = '#5a2a14';
  c.fillRect(bx - 4, yb - 21, 8, 1.2);
  c.fillRect(bx - 3, yb - 18, 6, 1);
  bkChrome(c, bx - 3, yb - 38, 6, 4, 1);
  const ph = s.anim ? 3 : 0;
  smLine(
    c,
    [
      [bx, yb - 38],
      [bx, yb - 46 + ph],
    ],
    BK.chD,
    1.6
  );
  bkR(c, bx - 5, yb - 48 + ph, 10, 3, 1.4, BK.blk);
  smLine(
    c,
    [
      [bx - 3, yb - 44 + ph],
      [bx - 14, yb - 40 + ph],
      [x + 4, yb - 30],
    ],
    BK.chD,
    1
  );
  if (s.anim)
    smLine(
      c,
      [
        [x + 4, yb - 30],
        [x + 2, yb - 24],
      ],
      '#2a1006',
      1.6
    );
  baText(c, `pumps ×${s.n}`, x, yb + 5, '#fff6e0', 5);
}
function bkWhip(c, s, t) {
  const x = 170,
    yb = 96;
  bkCup(c, x, yb, 26, 24, BK.cof);
  for (let i = 0; i < Math.floor(s.h * 8); i++) {
    const r = 11 - i * 1.25;
    if (r < 1) break;
    const y = yb - 25 - i * 2.6,
      dx = Math.sin(i * 1.3) * 1.2;
    smEll(c, x + dx, y, r, 2.6, '#e8e0d0', false);
    smEll(c, x + dx - 0.6, y - 0.5, r - 0.8, 2, '#fffaf0', false);
    c.fillStyle = '#ffffff';
    c.fillRect(x + dx - r * 0.6, y - 1.2, r * 0.5, 0.8);
  }
  if (s.h > 0.6)
    for (let k = 0; k < 7; k++) {
      c.fillStyle = ['#e83a5a', '#3a8ae8', '#f8d84a', '#5ac85a'][k % 4];
      c.fillRect(x - 5 + k * 1.6, yb - 27 - s.h * 20 + (k % 3), 0.9, 1.8);
    }
  /* whipped-cream siphon */ const wx = x + 30;
  bkChrome(c, wx - 6, yb - 40, 12, 30, 3);
  bkR(c, wx - 5, yb - 44, 10, 4, 1.5, BK.blk);
  smLine(
    c,
    [
      [wx - 4, yb - 44],
      [wx - 12, yb - 48 - (s.hold ? 2 : 0)],
    ],
    BK.blk,
    1.6
  );
  bkChrome(c, wx - 2, yb - 10, 4, 6, 1);
  c.fillStyle = '#d8283a';
  c.fillRect(wx - 6, yb - 30, 12, 3);
}
// #endregion
// #region latte art: the cup seen from above
/* ---------- latte art: the cup seen from above ---------- */
function bkArtCup(c, cx, cy, R) {
  smEll(c, cx + 2, cy + 3, R + 16, R * 0.55 + 12, 'rgba(40,24,16,.25)', false);
  smCirc(c, cx, cy, R + 14, BK.cerD, false);
  smCirc(c, cx, cy, R + 13, BK.cer, false);
  smCirc(c, cx, cy, R + 10, BK.cerS, false);
  /* handle */ bkR(c, cx + R + 5, cy - 4, 12, 8, 4, BK.cer);
  c.fillStyle = BK.cerS;
  c.fillRect(cx + R + 7, cy + 1, 9, 2);
  smCirc(c, cx, cy, R + 6, BK.cerD, false);
  smCirc(c, cx, cy, R + 5.2, BK.cer, false);
  c.fillStyle = '#ffffff';
  c.beginPath();
  c.arc(cx, cy, R + 4.4, 3.5, 4.6);
  c.arc(cx, cy, R + 1.6, 4.6, 3.5, true);
  c.fill();
  smCirc(c, cx, cy, R + 0.8, '#6a3a1a', false);
  smCirc(c, cx, cy, R, '#8a5428', false);
  smCirc(c, cx, cy, R * 0.92, '#9a6030', false);
  for (let i = 0; i < 34; i++) {
    const a = i * 2.4,
      rr = R * 0.85 * Math.sqrt(i / 34);
    c.fillStyle = i % 3 ? '#7a4620' : '#b07a40';
    c.fillRect(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 1, 1);
  }
}
// #endregion
// #region the background: a proper café wall
/* ---------- the background: a proper café wall ---------- */
hook(
  'baBg',
  'v3.245: the background: a proper café wall',
  bg =>
    function (c, t) {
      bg.apply(this, arguments);
      /* chalkboard menu */ const mx = 78,
        my = 8;
      bkR(c, mx - 1, my - 1, 36, 30, 1.5, '#6a3a1c');
      bkR(c, mx + 1, my + 1, 32, 26, 1, '#26302a');
      c.fillStyle = 'rgba(255,255,255,.08)';
      c.fillRect(mx + 2, my + 2, 30, 8);
      c.fillStyle = '#f4ecd8';
      for (const [y, w] of [
        [my + 5, 16],
        [my + 10, 22],
        [my + 14, 18],
        [my + 18, 24],
        [my + 22, 14],
      ])
        c.fillRect(mx + 5, y, w, 0.8);
      c.fillStyle = '#e8c060';
      for (const y of [my + 10, my + 14, my + 18]) c.fillRect(mx + 29, y, 2, 0.8);
      smCirc(c, mx + 29, my + 5, 1.4, '#e86a8a', false);
      /* wainscot under the tiles */ c.fillStyle = '#7a4a24';
      c.fillRect(0, 86, 256, 10);
      c.fillStyle = '#8e5a2e';
      for (let x = 0; x < 256; x += 16) c.fillRect(x + 1, 87, 14, 8);
      c.fillStyle = '#a06a36';
      c.fillRect(0, 86, 256, 1.2);
    }
);
// #endregion
// #region each step now draws with the hand-drawn kit (same controls, same gauges)
/* each step now draws with the hand-drawn kit (same controls, same gauges) */
{
  const G = (c, v, lo, hi, lab, row) => smGauge(c, 200, 22 + (row || 0) * 22, 50, v, lo, hi, lab);
  BA_STEPS.grind.draw = function (c, s, t) {
    bkGrinder(c, s, t);
    G(c, s.dose / 1.4, (0.9 - 0.12 * baD().band) / 1.4, (0.9 + 0.12 * baD().band) / 1.4, 'Dose');
  };
  BA_STEPS.pour.draw = function (c, s, t) {
    bkPour(c, s, t);
  };
  BA_STEPS.tamp.draw = function (c, s, t) {
    bkTamp(c, s, t);
    G(c, s.p, 0.65 - 0.1 * baD().band, 0.65 + 0.1 * baD().band, 'Pressure');
  };
  BA_STEPS.pull.draw = function (c, s, t) {
    const f = Math.min(1, s.sec / 30),
      M = bkMachine(c, { press: s.hold ? Math.min(1, 0.3 + s.sec / 40) : 0.12, gx: 146 });
    const lv = 10 * f;
    bkCup(c, M.gx, M.cupY, 16, 13, f > 0.12 ? BK.cof : '#e8dccb', { saucer: false, crema: f > 0.45 });
    if (s.hold)
      for (const d of [-1.6, 1.6])
        smLine(
          c,
          [
            [M.gx + d, M.gy + 16],
            [M.gx + d * 0.4, M.cupY - 2 - lv],
          ],
          s.sec < 10 ? '#3a1a0a' : s.sec < 30 ? '#a8642a' : '#e0b070',
          0.9
        );
    if (s.hold) bkSteam(c, M.gx, M.cupY - 14, t, 2);
    smLabel(c, `${Math.floor(s.sec)} s`, 225, 50, '#f4ecd8', 7);
    G(c, Math.min(1, s.sec / 45), (27.5 - 2.6 * baD().band) / 45, (27.5 + 2.6 * baD().band) / 45, 'Shot time');
  };
  BA_STEPS.serve.draw = function (c, s, t) {
    bkCup(c, 170, 96, 18, 14, BK.cof, { crema: true });
    bkSteam(c, 170, 80, t, 3);
  };
  BA_STEPS.steam.draw = function (c, s, t) {
    const M = bkMachine(c, { boil: 0.6 + (s.hold ? 0.3 : 0), gx: 140 }),
      px = M.wandX + 2,
      yb = M.cupY;
    bkPitcher(c, px, yb, 24);
    /* the milk shows at the rim; foam domes up over it as it stretches */ const rim = yb - 24,
      fh = s.foam * 5;
    smEll(c, px, rim + 0.6, 9, 1.6, BK.milk, false);
    if (fh > 0.4) {
      smEll(c, px, rim + 0.4 - fh * 0.4, 8.4, 1.2 + fh * 0.5, '#ffffff', false);
      c.fillStyle = '#ece4d4';
      c.fillRect(px - 4, rim - fh * 0.5, 8, 0.6);
    }
    const top = rim - fh;
    if (s.hold) {
      for (let k = 0; k < 6; k++) {
        const u = (t * 2 + k / 6) % 1;
        smCirc(c, px + 4 + Math.sin(k) * 3, top - u * 16, 0.8 + u * 1.6, 'rgba(255,255,255,.7)', false);
      }
      if (!s.deep && Math.sin(t * 30) > 0) smLabel(c, 'tss-tss', px - 22, top - 6, '#5a5a66', 4);
    }
    G(
      c,
      (s.T - 40) / 160,
      (147.5 - 8 * baD().band - 40) / 160,
      (147.5 + 8 * baD().band - 40) / 160,
      `${Math.round(s.T)}°F`
    );
    G(c, s.foam, s.goal - 0.12 * baD().band, s.goal + 0.12 * baD().band, 'Foam', 1);
  };
  {
    const ad = BA_STEPS.art.draw;
    BA_STEPS.art.draw = function (c, s, t) {
      const cx = 176,
        cy = 62,
        R = 40;
      bkArtCup(c, cx, cy, R);
      if (!s.final)
        for (let i = 0; i < s.path.length; i += 2) {
          const [px, py] = s.path[i];
          c.fillStyle = 'rgba(255,255,255,.75)';
          c.fillRect(px - 0.6, py - 0.6, 1.2, 1.2);
        }
      if (s.final) baArtFill(c, s, cx, cy);
      if (s.pts.length > 1 && !s.final) {
        c.lineCap = 'round';
        c.lineJoin = 'round';
        c.strokeStyle = '#fbf6ea';
        c.lineWidth = 5;
        c.beginPath();
        s.pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
        c.stroke();
        c.strokeStyle = '#ffffff';
        c.lineWidth = 2.5;
        c.stroke();
      }
      if (!s.final && !s.pts.length) {
        const [sx, sy] = s.path[0];
        smCirc(c, sx, sy, 3, '#f8d860', false);
        smCirc(c, sx, sy, 1.4, '#ffffff', false);
        smLabel(c, 'start', sx, sy - 7, '#ffffff', 4.4);
      }
    };
  }
  BA_STEPS.addins.draw = function (c, s, t, o) {
    bkAddins(c, s, t, o);
  };
  BA_STEPS.choc.draw = function (c, s, t) {
    bkChoc(c, s, t);
  };
  BA_STEPS.whip.draw = function (c, s, t) {
    bkWhip(c, s, t);
    G(c, s.h / 1.3, (0.75 - 0.15 * baD().band) / 1.3, (0.75 + 0.15 * baD().band) / 1.3, 'Cream');
  };
}

// #endregion
// #region v3.245: the roaster, redrawn by hand: a cast-iron drum roaster in deep green…
/* ---- v3.245: the roaster, redrawn by hand: a cast-iron drum roaster in deep green enamel with brass trim ---- */
function roDrum(c, t, beanCol, flame, dump) {
  const cx = 110,
    cy = 58,
    GR = '#2e5a44',
    GRL = '#4a7a5e',
    GRH = '#6a9a7a',
    GRD = '#1a3a2a',
    BR = '#c8963a',
    BRL = '#f0c868',
    BRD = '#8a5e1e',
    IR = '#2a2a30',
    IRL = '#4a4a54';
  smEll(c, cx + 4, 106, 62, 3, 'rgba(30,16,10,.4)', false);
  /* legs and the burner box with flames showing through the grate */ for (const x of [cx - 50, cx + 42]) {
    smRR(c, x, 88, 8, 18, 1.5, IR, false);
    c.fillStyle = IRL;
    c.fillRect(x + 1, 89, 2, 16);
  }
  smRR(c, cx - 46, 84, 92, 12, 2, IR, false);
  c.fillStyle = '#120c0c';
  c.fillRect(cx - 42, 86, 84, 8);
  for (let k = 0; k < 12; k++) {
    const h = 2 + flame * 6 + Math.sin(t * 12 + k * 2) * 1.5;
    smPoly(
      c,
      [
        [cx - 40 + k * 7, 94],
        [cx - 37.5 + k * 7, 94 - h],
        [cx - 35 + k * 7, 94],
      ],
      k % 2 ? '#ffb02a' : '#ff6a1a',
      false
    );
    if (flame > 0.5)
      smPoly(
        c,
        [
          [cx - 39 + k * 7, 94],
          [cx - 37.5 + k * 7, 94 - h * 0.5],
          [cx - 36 + k * 7, 94],
        ],
        '#fff0a0',
        false
      );
  }
  for (let x = cx - 42; x < cx + 42; x += 6) {
    c.fillStyle = IRL;
    c.fillRect(x, 86, 1.4, 8);
  }
  /* the drum housing */ smRR(c, cx - 52, 24, 104, 62, 10, GR, false);
  c.fillStyle = GRL;
  c.fillRect(cx - 48, 28, 10, 54);
  c.fillStyle = GRH;
  c.fillRect(cx - 46, 30, 3, 48);
  c.fillStyle = GRD;
  c.fillRect(cx + 38, 28, 10, 54);
  /* brass bands and rivets */ for (const y of [30, 80]) {
    smRR(c, cx - 52, y - 2, 104, 4, 2, BR, false);
    c.fillStyle = BRL;
    c.fillRect(cx - 50, y - 2, 100, 1);
    for (let x = cx - 46; x < cx + 50; x += 8) {
      smCirc(c, x, y, 0.9, BRD, false);
      c.fillStyle = BRL;
      c.fillRect(x - 0.5, y - 0.6, 0.6, 0.6);
    }
  }
  /* the round sight window: beans tumbling inside */ const wx = cx - 4,
    wy = cy + 2,
    R = 22;
  smCirc(c, wx, wy, R + 5, BRD, false);
  smCirc(c, wx, wy, R + 4, BR, false);
  c.fillStyle = BRL;
  c.beginPath();
  c.arc(wx, wy, R + 4, 3.4, 4.9);
  c.arc(wx, wy, R + 1, 4.9, 3.4, true);
  c.fill();
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4;
    smCirc(c, wx + Math.cos(a) * (R + 2.5), wy + Math.sin(a) * (R + 2.5), 0.9, BRD, false);
  }
  smCirc(c, wx, wy, R, '#1a1012', false);
  c.save();
  c.beginPath();
  c.arc(wx, wy, R - 0.5, 0, 7);
  c.clip();
  const glow = c.createRadialGradient(wx, wy + R, 2, wx, wy + R, R * 1.6);
  glow.addColorStop(0, `rgba(255,120,40,${(0.25 + flame * 0.3).toFixed(2)})`);
  glow.addColorStop(1, 'rgba(255,120,40,0)');
  c.fillStyle = glow;
  c.fillRect(wx - R, wy - R, R * 2, R * 2);
  /* vanes turning */ for (let i = 0; i < 4; i++) {
    const a = t * 2.2 + (i * Math.PI) / 2;
    smLine(
      c,
      [
        [wx, wy],
        [wx + Math.cos(a) * R, wy + Math.sin(a) * R],
      ],
      '#3a3a44',
      1.4
    );
  }
  if (beanCol) {
    const n = Math.round(46 * (1 - dump));
    for (let i = 0; i < n; i++) {
      const a = t * 2.2 + i * 0.41,
        r = 4 + (i % 5) * 3.6,
        x = wx + Math.cos(a) * r * 1.2,
        y = wy + 6 + Math.abs(Math.sin(a)) * r * 0.7 - (i % 3) * 1.6;
      if (Math.hypot(x - wx, y - wy) > R - 2) continue;
      c.save();
      c.translate(x, y);
      c.rotate(a);
      smEll(c, 0, 0, 2.4, 1.6, beanCol, false);
      c.fillStyle = 'rgba(0,0,0,.45)';
      c.fillRect(-1.6, -0.25, 3.2, 0.5);
      c.fillStyle = 'rgba(255,255,255,.25)';
      c.fillRect(-1.2, -1.2, 1.2, 0.6);
      c.restore();
    }
  }
  smCirc(c, wx, wy, 2.6, IRL, false);
  c.restore();
  c.fillStyle = 'rgba(255,255,255,.35)';
  c.beginPath();
  c.arc(wx, wy, R - 2, 3.6, 4.4);
  c.arc(wx, wy, R - 5, 4.4, 3.6, true);
  c.fill();
  /* thermometer dial and the trier port */ const tx = cx + 34,
    ty = 44;
  smCirc(c, tx, ty, 7, BRD, false);
  smCirc(c, tx, ty, 6, BR, false);
  smCirc(c, tx, ty, 4.8, '#fbf6e6', false);
  const na = -3.4 + Math.min(1, flame) * 2.4;
  smLine(
    c,
    [
      [tx, ty],
      [tx + Math.cos(na) * 3.8, ty + Math.sin(na) * 3.8],
    ],
    '#c8283a',
    0.6
  );
  smCirc(c, tx, ty, 0.8, IR, false);
  smRR(c, tx - 4, 58, 10, 5, 1.5, BR, false);
  smRR(c, tx + 5, 59, 6, 3, 1, IR, false);
  /* hand crank on the side */ smCirc(c, cx - 52, cy, 5, BRD, false);
  smCirc(c, cx - 52, cy, 4, BR, false);
  const ca = t * 2.2;
  smLine(
    c,
    [
      [cx - 52, cy],
      [cx - 52 + Math.cos(ca) * 7, cy + Math.sin(ca) * 7],
    ],
    IR,
    1.4
  );
  smCirc(c, cx - 52 + Math.cos(ca) * 7, cy + Math.sin(ca) * 7, 1.6, '#6a3a1c', false);
  /* hopper with a slide gate */ smPoly(
    c,
    [
      [cx - 18, 2],
      [cx + 18, 2],
      [cx + 7, 20],
      [cx - 7, 20],
    ],
    '#8a8a96',
    false
  );
  c.fillStyle = '#b0b0bc';
  c.fillRect(cx - 15, 3, 5, 15);
  c.fillStyle = '#5a5a66';
  c.fillRect(cx + 9, 3, 4, 14);
  smRR(c, cx - 19, 0, 38, 3, 1.4, BR, false);
  smRR(c, cx - 9, 20, 18, 4, 1, IR, false);
  smRR(c, cx + 8, 21, 8, 2, 1, BR, false);
  /* the stack, with smoke when the fire is up */ smRR(c, cx + 40, 0, 10, 26, 1.5, IR, false);
  c.fillStyle = IRL;
  c.fillRect(cx + 41, 1, 2, 24);
  smRR(c, cx + 38, 10, 14, 3, 1, BR, false);
  if (flame > 0.5)
    for (let k = 0; k < 3; k++) {
      const u = (t * 0.5 + k / 3) % 1;
      smEll(
        c,
        cx + 45 + u * 6,
        -2 - u * 10,
        3 + u * 3,
        2 + u * 2,
        `rgba(210,200,190,${(0.55 * (1 - u)).toFixed(2)})`,
        false
      );
    }
  /* the drop door, and the beans pouring out into the cooling tray */ smRR(c, cx + 46, 66, 10, 10, 2, IR, false);
  if (dump > 0) {
    smEll(c, cx + 64, 100, 24, 7, '#5a5a66');
    smEll(c, cx + 64, 99, 22, 5.6, '#3a3a44', false);
    for (let i = 0; i < 40 * dump; i++)
      smEll(c, cx + 48 + ((i * 7) % 34), 99 - (i % 3), 1.8, 1.1, beanCol || '#7a4a24', false);
    for (let k = 0; k < 5; k++) {
      c.fillStyle = beanCol || '#7a4a24';
      c.fillRect(cx + 56 + k * 1.4, 76 + ((t * 40 + k * 7) % 20), 1.6, 1.2);
    }
  }
}
// #endregion
