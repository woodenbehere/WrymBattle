/* v3.173: the Aurora's gas balloon hangs overhead, its underside and rigging showing above the top rail */
let AUR_BALLOON = null;
function aurBalloon() {
  if (AUR_BALLOON) return AUR_BALLOON;
  const W0 = 34 * CT,
    H0 = 6 * CT,
    c = document.createElement('canvas');
  c.width = W0;
  c.height = H0;
  const x = c.getContext('2d');
  const R = (a, b, w, h, col) => {
    x.fillStyle = col;
    x.fillRect(a, b, w, h);
  };
  /* the envelope: a full cigar-shaped body with a domed top, flat where it meets the girder, darker toward its underside */
  const half = W0 / 2,
    cyE = 44,
    flat = H0 - 14,
    shape = px => {
      const u = Math.min(1, Math.abs(px + 0.5 - half) / half),
        hh = 44 * Math.sqrt(Math.max(0, 1 - u ** 4));
      return { top: Math.round(cyE - hh), bot: Math.round(Math.min(flat, cyE + hh * 1.1)) };
    };
  for (let px = 0; px < W0; px++) {
    const { top, bot } = shape(px);
    if (bot - top <= 1) continue;
    for (let py = top; py < bot; py++) {
      const v = (py - top) / (bot - top);
      R(
        px,
        py,
        1,
        1,
        v < 0.08 ? '#8e8272' : v < 0.35 ? '#7a6e60' : v < 0.6 ? '#6a5e52' : v < 0.82 ? '#574c42' : '#463c34'
      );
    }
    if (px % 16 === 0 || px % 16 === 1) R(px, top + 1, 1, bot - top - 1, '#3e352e'); /* panel seams */
    if (px % 16 === 8) R(px, top + 1, 1, bot - top - 1, '#867a6a');
    R(px, top, 1, 1, '#a89a86');
  }
  for (const yy of [16, 36, 56]) {
    for (let px = 0; px < W0; px++) {
      const { top, bot } = shape(px);
      if (yy > top + 3 && yy < bot - 4) {
        R(px, yy, 1, 2, '#8a6a3a');
        if (px % 8 === 3) R(px, yy, 1, 1, '#e8c878');
      }
    }
  }
  /* a lighter sheen along the crown */ for (let px = 0; px < W0; px++) {
    const { top, bot } = shape(px),
      u = Math.abs(px - half) / half;
    if (u < 0.86 && bot - top > 12 && px % 16 !== 0 && px % 16 !== 1 && px % 16 !== 8) R(px, top + 3, 1, 2, '#958876');
  }
  /* the iron girder slung under it, with cross-bracing */
  const gy = H0 - 14,
    g0 = Math.round(W0 * 0.1),
    g1 = Math.round(W0 * 0.9);
  R(g0, gy, g1 - g0, 3, '#2e2a2a');
  R(g0, gy, g1 - g0, 1, '#9a8a6a');
  R(g0, gy + 9, g1 - g0, 3, '#2e2a2a');
  R(g0, gy + 9, g1 - g0, 1, '#c8a050');
  for (let px = g0; px < g1; px += 12) {
    for (let k = 0; k < 9; k++) {
      R(px + k, gy + 3 + k, 1, 1, '#4a4240');
      R(px + 11 - k, gy + 3 + k, 1, 1, '#4a4240');
    }
    R(px, gy + 3, 1, 6, '#3a3434');
  }
  return (AUR_BALLOON = c);
}
{
  layer('castleRender', 'ship_top@10270', function (crC) {
    crC();
    if (!IM || IM.id !== 'ship_top' || !S.camOff) return;
    const c = ctx,
      o = S.camOff,
      B = aurBalloon(),
      bx = 7 * CT - o.x,
      by = 7 * CT + 2 - B.height - o.y + Math.round(Math.sin(S.t * 1.1) * 1);
    /* rigging: ropes from the girder down to the posts of the top rail */
    c.strokeStyle = 'rgba(58,40,24,.85)';
    c.lineWidth = 1;
    c.beginPath();
    const mid = 21 * CT + 8 - o.x,
      G = IM.grid;
    for (let tx = 8; tx <= 34; tx += 2) {
      let ty = -1;
      for (let y = 0; y < G.length; y++)
        if (G[y][tx] === '=') {
          ty = y;
          break;
        }
      if (ty < 0) continue;
      const rx = tx * CT + 8 - o.x,
        ry = ty * CT + 3 - o.y,
        gx = Math.round(rx + (mid - rx) * 0.1),
        gy = by + B.height - 3;
      c.moveTo(gx + 0.5, gy);
      c.lineTo(rx + 0.5, ry);
    }
    c.stroke();
    c.drawImage(B, bx - 4 * CT, by);
  });
}

