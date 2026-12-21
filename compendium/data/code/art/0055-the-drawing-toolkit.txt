/* The drawing toolkit: the small set of painters and colour helpers that the hand-drawn art everywhere
   (heroes, monsters, dragons, summons, townsfolk, animals, furniture, fishing) is made with. They were first
   written alongside the scene that needed them (portraits, battle heroes, summons, fishing) and gathered here
   in v3.259 so there's one file to read. All are plain functions, so the order of files doesn't matter. */
// #region colours: lighten or darken, and mix
/* pShade(hex, k): k > 0 mixes towards white, k < 0 towards black. hdMix(a, b, t): t of the way from a to b. */
function pShade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16,
    g = (n >> 8) & 255,
    b = n & 255;
  const f = v => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))));
  return '#' + [f(r), f(g), f(b)].map(v => v.toString(16).padStart(2, '0')).join('');
}
function hdMix(a, b, t) {
  const p = h => {
      const n = parseInt(h.slice(1), 16);
      return [n >> 16, (n >> 8) & 255, n & 255];
    },
    A = p(a),
    B = p(b);
  return (
    '#' +
    A.map((v, i) =>
      Math.round(v + (B[i] - v) * t)
        .toString(16)
        .padStart(2, '0')
    ).join('')
  );
}
// #endregion
// #region a pixel-grid painter for 36-pixel-wide figures
/* hrPaint(W, H, oy): set pixels, lines, rects and faces on a grid of colours, for the hand-drawn hero sprites */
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
// #endregion
// #region a general painter: shapes at 3×, snapped to the colours used, with an optional dark outline
/* hdPaint(w, h, o): smooth shapes on a canvas three times the size, then every pixel snapped to the colours the
   drawing used, with an optional outline. hdRand(seed): a repeatable random sequence. */
function hdPaint(wl, hl, o) {
  const { cv, g, pal } = hdPaintCanvas(wl, hl, o);
  return hdPaintQuantize(o, cv, g, pal);
}
/* part of hdPaint */
function hdPaintCanvas(wl, hl, o) {
  const K = 3,
    cv = document.createElement('canvas');
  cv.width = Math.max(1, Math.ceil(wl * K));
  cv.height = Math.max(1, Math.ceil(hl * K));
  const g = cv.getContext('2d');
  g.setTransform(K, 0, 0, K, 0, 0);
  if (o.tx || o.ty) g.translate(o.tx || 0, o.ty || 0);
  const pal = new Set(),
    use = c => {
      pal.add(c);
      return c;
    },
    path = pts => {
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath();
    };
  const a = {
    g,
    P(pts, c) {
      g.fillStyle = use(c);
      path(pts);
      g.fill();
    },
    E(cx, cy, rx, ry, c, rot) {
      g.fillStyle = use(c);
      g.beginPath();
      g.ellipse(cx, cy, Math.max(o.emin || 0.05, rx), Math.max(o.emin || 0.05, ry), rot || 0, 0, Math.PI * 2);
      g.fill();
    },
    R(x, y, w, h, c) {
      g.fillStyle = use(c);
      g.fillRect(x, y, w, h);
    },
    L(pts, w, c) {
      g.strokeStyle = use(c);
      g.lineWidth = w;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.stroke();
    },
    B(pts, w, c) {
      g.strokeStyle = use(c);
      g.lineWidth = w;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.beginPath();
      g.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length - 1; i++) {
        const xc = (pts[i][0] + pts[i + 1][0]) / 2,
          yc = (pts[i][1] + pts[i + 1][1]) / 2;
        g.quadraticCurveTo(pts[i][0], pts[i][1], xc, yc);
      }
      const n = pts.length - 1;
      g.lineTo(pts[n][0], pts[n][1]);
      g.stroke();
    },
    clip(pts, fn) {
      g.save();
      path(pts);
      g.clip();
      fn();
      g.restore();
    },
    dot(x, y, c) {
      g.fillStyle = use(c);
      g.fillRect(Math.round(x * K) / K, Math.round(y * K) / K, 1 / K, 1 / K);
    },
  };
  o.draw(a);
  return { cv, g, pal };
}
/* part of hdPaint */
function hdPaintQuantize(o, cv, g, pal) {
  if (o.quant !== false && pal.size) {
    const cols = [...pal].map(h => {
      const n = parseInt(h.slice(1), 16);
      return [n >> 16, (n >> 8) & 255, n & 255];
    });
    g.setTransform(1, 0, 0, 1, 0, 0);
    const im = g.getImageData(0, 0, cv.width, cv.height),
      d = im.data,
      Wd = cv.width,
      Hd = cv.height;
    /* note the box the picture covers while we're visiting every pixel anyway, so the isometric pieces
       don't have to read the canvas back a second time to find it */
    let bx0 = 1e9,
      by0 = 1e9,
      bx1 = -1,
      by1 = -1;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < (o.cut || 110)) {
        d[i + 3] = 0;
        continue;
      }
      const px = (i >> 2) % Wd,
        py = ((i >> 2) / Wd) | 0;
      if (px < bx0) bx0 = px;
      if (px > bx1) bx1 = px;
      if (py < by0) by0 = py;
      if (py > by1) by1 = py;
      let best = 0,
        bd = 1e9;
      for (let k = 0; k < cols.length; k++) {
        const c = cols[k],
          dr = d[i] - c[0],
          dg = d[i + 1] - c[1],
          db = d[i + 2] - c[2],
          dd = dr * dr * 2 + dg * dg * 3 + db * db;
        if (dd < bd) {
          bd = dd;
          best = k;
        }
      }
      d[i] = cols[best][0];
      d[i + 1] = cols[best][1];
      d[i + 2] = cols[best][2];
      d[i + 3] = 255;
    }
    if (!o.out) cv._bb = bx1 < 0 ? null : [bx0, by0, bx1, by1];
    if (o.out) {
      const on = new Uint8Array(Wd * Hd);
      for (let i = 0; i < Wd * Hd; i++) on[i] = d[i * 4 + 3] ? 1 : 0;
      const oc = parseInt(o.out.slice(1), 16),
        nb =
          o.ow === 2
            ? [
                [1, 0],
                [-1, 0],
                [0, 1],
                [0, -1],
                [2, 0],
                [-2, 0],
                [0, 2],
                [0, -2],
                [1, 1],
                [-1, 1],
                [1, -1],
                [-1, -1],
              ]
            : [
                [1, 0],
                [-1, 0],
                [0, 1],
                [0, -1],
              ];
      for (let y = 0; y < Hd; y++)
        for (let x = 0; x < Wd; x++) {
          const i = y * Wd + x;
          if (on[i]) continue;
          for (const [dx, dy] of nb) {
            const X = x + dx,
              Y = y + dy;
            if (X >= 0 && Y >= 0 && X < Wd && Y < Hd && on[Y * Wd + X]) {
              d[i * 4] = oc >> 16;
              d[i * 4 + 1] = (oc >> 8) & 255;
              d[i * 4 + 2] = oc & 255;
              d[i * 4 + 3] = 255;
              break;
            }
          }
        }
    }
    g.putImageData(im, 0, 0);
  }
  return hrKeep(cv);
}
const hdRand = seed => {
  let s = seed % 2147483647 || 7;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
};
// #endregion
// #region keep a copy of a painted canvas, and repaint it if the phone wipes it
/* phones can wipe small cached canvases while the app is in the background: hrKeep keeps a copy of the pixels,
   hrEnsure checks one known pixel (at most once a second) and puts the copy back if it's gone */
function hrKeep(cv, data) {
  try {
    if (!cv) return cv;
    cv._keep = data || cv.getContext('2d').getImageData(0, 0, cv.width, cv.height);
    const d = cv._keep.data;
    for (let i = 3; i < d.length; i += 4)
      if (d[i] > 200) {
        const q = (i - 3) / 4;
        cv._probe = [q % cv.width, (q / cv.width) | 0];
        break;
      }
  } catch (e) {
    errNote(e, 103);
  }
  return cv;
}
function hrEnsure(cv) {
  if (!cv || !cv._keep || !cv._probe) return cv;
  const now = performance.now();
  if (cv._chk && now - cv._chk < 1000) return cv;
  cv._chk = now;
  try {
    if (cv.width !== cv._keep.width || cv.height !== cv._keep.height) {
      cv.width = cv._keep.width;
      cv.height = cv._keep.height;
    }
    const c = cv.getContext('2d');
    if (c.getImageData(cv._probe[0], cv._probe[1], 1, 1).data[3] === 0) c.putImageData(cv._keep, 0, 0);
  } catch (e) {
    errNote(e, 104);
  }
  return cv;
}
// #endregion
