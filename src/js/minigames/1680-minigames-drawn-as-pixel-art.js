/* ================= v3.241: minigames drawn as pixel art — the sugar, coffee, roasting and coffee-bar scenes render at the game's native 256x144 and are scaled up crisp; text uses the game's pixel fonts ================= */
const PXMG = { q: null };
function pxmgOff(G) {
  if (G._px) return G._px;
  const mk = (w, h) => {
    const o = document.createElement('canvas');
    o.width = w;
    o.height = h;
    return o;
  };
  /* the scene is drawn at x3 as before, then point-sampled down to 1x (one sample per pixel centre: hard edges, no blur) and blown back up crisp */
  const big = mk(768, 432),
    sm = mk(256, 144),
    g = big.getContext('2d'),
    s = sm.getContext('2d');
  s.imageSmoothingEnabled = false;
  G._px = { big, sm, g, s };
  return G._px;
}
function pxmgFrame(G, fn, self, args) {
  const real = G.c,
    P = pxmgOff(G);
  P.g.setTransform(1, 0, 0, 1, 0, 0);
  P.g.clearRect(0, 0, 768, 432);
  G.c = P.g;
  PXMG.q = [];
  let r;
  try {
    r = fn.apply(self, args);
  } finally {
    G.c = real;
  }
  const q = PXMG.q;
  PXMG.q = null;
  P.s.clearRect(0, 0, 256, 144);
  P.s.drawImage(P.big, 0, 0, 768, 432, 0, 0, 256, 144);
  real.setTransform(1, 0, 0, 1, 0, 0);
  real.imageSmoothingEnabled = false;
  real.clearRect(0, 0, real.canvas.width, real.canvas.height);
  real.drawImage(P.sm, 0, 0, real.canvas.width, real.canvas.height);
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
// #region text is queued during the 1x pass and drawn afterwards at full resolution,…
/* text is queued during the 1x pass and drawn afterwards at full resolution, so it stays sharp */
function pxmgText(c, txt, x, y, col, size, align, stroke, face, origFont) {
  if (!PXMG.q) return false;
  const m = c.getTransform(),
    X = m.a * x + m.c * y + m.e,
    Y = m.b * x + m.d * y + m.f,
    sc = Math.hypot(m.a, m.b);
  if (c.globalAlpha < 0.05) return true;
  const px = Math.max(4, (size || 6) * sc * (face === 'd' ? 1.05 : 1.3));
  c.font = origFont;
  const mw = c.measureText(String(txt)).width * sc * 1.04;
  PXMG.q.push({
    txt: String(txt),
    x: X,
    y: Y,
    col: col,
    align: align || 'center',
    stroke: stroke ? Math.max(0.6, px * 0.18) : 0,
    mw,
    font: face === 'd' ? `${px}px Silkscreen,"Courier New",monospace` : `${px}px VT323,"Courier New",monospace`,
  });
  return true;
}
hook(
  'smLabel',
  'v3.241: text is queued during the 1x pass and drawn…',
  sl =>
    function (c, txt, x, y, col, size, align) {
      if (pxmgText(c, txt, x, y, col || '#f4ecd8', size || 6, align, true, 'b', `bold ${size || 6}px monospace`))
        return;
      return sl.apply(this, arguments);
    }
);
hook(
  'baText',
  'v3.241: text is queued during the 1x pass and drawn…',
  bt =>
    function (c, txt, x, y, col, size) {
      if (
        pxmgText(c, txt, x, y, col || '#2a1a12', size || 5, 'center', false, 'b', `bold ${size || 5}px Georgia,serif`)
      )
        return;
      return bt.apply(this, arguments);
    }
);
hook(
  'smDraw',
  'v3.241: text is queued during the 1x pass and drawn…',
  f =>
    function () {
      return SMG ? pxmgFrame(SMG, f, this, arguments) : f.apply(this, arguments);
    }
);
hook(
  'prDraw',
  'v3.241: text is queued during the 1x pass and drawn…',
  f =>
    function () {
      return PRG ? pxmgFrame(PRG, f, this, arguments) : f.apply(this, arguments);
    }
);
hook(
  'baDraw',
  'v3.241: text is queued during the 1x pass and drawn…',
  f =>
    function () {
      return BA ? pxmgFrame(BA, f, this, arguments) : f.apply(this, arguments);
    }
);
{
  const st = document.createElement('style');
  st.textContent = `#smOv canvas{image-rendering:pixelated}
#smOv .vbsc{font:13px Silkscreen,"Courier New",monospace;letter-spacing:.04em;border-radius:0;border:2px solid #6a5a4a;background:rgba(18,12,10,.9)}
#smOv .vbmsg{font:20px/1.1 VT323,"Courier New",monospace;border-radius:0;border:2px solid #6a5a4a}
#smOv .smteach{font:20px/1.12 VT323,"Courier New",monospace;border-radius:0;border:2px solid #6a4a2a;box-shadow:3px 3px 0 rgba(30,16,8,.55);background:#f2e6cc}
#smOv .vbx{border-radius:0;border:2px solid #6a5a4a}`;
  document.head.appendChild(st);
}
// #endregion
