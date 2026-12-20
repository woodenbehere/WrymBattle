/* v3.174: from the Aurora's deck you see the real ground below (whatever the ship is over), through a little haze */
hook(
  'drawCastleTex',
  'v3.171: v3.174: from the Aurora’s deck you see the real…',
  dct =>
    function () {
      dct();
      if (!IM || IM.id !== 'ship_top') return;
      const c = ctex.getContext('2d'),
        g = CASTLE;
      for (let y = 0; y < g.length; y++)
        for (let x = 0; x < g[y].length; x++) {
          if (g[y][x] === '~') c.clearRect(x * CT, y * CT, CT, CT);
          else if (g[y][x] === 'ʉ') c.clearRect(x * CT, y * CT + 9, CT, CT - 9);
        }
    }
);
function shipBackdrop(cx, cy, VW, VH) {
  const w = S.world,
    T = Math.floor(S.t * 2) % 2 && typeof tex2 !== 'undefined' && tex2 ? tex2 : tex;
  if (!T || !w) {
    ctx.fillStyle = '#7ab0e8';
    ctx.fillRect(0, 0, VW, VH);
    return;
  }
  const sc = 0.5,
    sw = VW / sc,
    sh = VH / sc,
    mx = (CW * CT - VW) / 2,
    my = (CH * CT - VH) / 2,
    par = 0.35;
  let sx = w.x + PAD - sw / 2 + ((cx - mx) * par) / sc,
    sy = w.y + PAD - sh / 2 + ((cy - my) * par) / sc;
  sx = Math.max(0, Math.min(T.width - sw, sx));
  sy = Math.max(0, Math.min(T.height - sh, sy));
  const sm = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(T, sx, sy, sw, sh, 0, 0, VW, VH);
  ctx.imageSmoothingEnabled = sm;
  ctx.fillStyle = 'rgba(176,206,240,.34)';
  ctx.fillRect(0, 0, VW, VH); /* altitude haze */
  const t = S.t;
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  for (let i = 0; i < 7; i++) {
    const k = i * 137.5,
      x = ((k * 3.1 + t * 14) % (VW + 160)) - 80,
      y = (k * 1.7) % VH,
      r = 14 + (i % 3) * 8;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.8, r * 0.7, 0, 0, 7);
    ctx.ellipse(x + r, y - r * 0.3, r, r * 0.6, 0, 0, 7);
    ctx.fill();
  }
}

