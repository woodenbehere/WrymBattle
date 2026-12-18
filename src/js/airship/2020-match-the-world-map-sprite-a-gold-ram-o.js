/* v3.173.1: match the world-map sprite: a gold ram on the bow and a big propeller turning off the stern */
{
  layer('castleRender', 'ship_top@10277', function (crD) {
    crD();
    if (!IM || IM.id !== 'ship_top' || !S.camOff) return;
    const c = ctx,
      o = S.camOff,
      cy = 12 * CT - o.y;
    /* the bow ram, past the rail at the right */
    const bx = 38 * CT - o.x,
      L = 40,
      Hh = 13,
      tri = (a0, b0, len, hh, col) => {
        c.fillStyle = col;
        c.beginPath();
        c.moveTo(a0, b0 - hh);
        c.lineTo(a0 + len, b0);
        c.lineTo(a0, b0 + hh);
        c.closePath();
        c.fill();
      };
    c.fillStyle = '#4a3020';
    c.fillRect(bx - 3, cy - Hh - 2, 5, Hh * 2 + 4);
    c.fillStyle = '#e8c068';
    c.fillRect(bx - 3, cy - Hh - 2, 5, 1);
    for (let k = -Hh + 2; k < Hh; k += 6) {
      c.fillStyle = '#ffd34a';
      c.fillRect(bx - 2, cy + k, 2, 2);
    } /* collar flush with the bow */
    tri(bx + 1, cy, L + 3, Hh + 1, '#5a3a10');
    tri(bx + 2, cy, L, Hh, '#c8902a');
    tri(bx + 2, cy, L - 3, Hh - 2, '#ffd34a');
    c.fillStyle = '#fff3c4';
    c.beginPath();
    c.moveTo(bx + 2, cy - Hh + 2);
    c.lineTo(bx + L - 1, cy);
    c.lineTo(bx + 2, cy - 3);
    c.closePath();
    c.fill();
    c.fillStyle = '#b07820';
    c.beginPath();
    c.moveTo(bx + 2, cy + 3);
    c.lineTo(bx + L - 1, cy);
    c.lineTo(bx + 2, cy + Hh - 2);
    c.closePath();
    c.fill();
    c.fillStyle = '#8a5a1a';
    for (const k of [12, 24]) {
      const hh = Math.round((Hh - 2) * (1 - k / (L - 3)));
      c.fillRect(bx + 2 + k, cy - hh, 1, hh * 2);
    }
    c.fillStyle = '#fff8d8';
    c.fillRect(bx + L - 8, cy - 1, 4, 1);
    /* the stern propeller, on a shaft off the left end */
    const sx = 6 * CT - o.x,
      px = sx - 58;
    c.fillStyle = '#3a2418';
    c.fillRect(px, cy - 4, sx - px, 8);
    c.fillStyle = '#9a6a34';
    c.fillRect(px, cy - 4, sx - px, 2);
    c.fillStyle = '#c8a050';
    c.fillRect(px + 18, cy - 4, 3, 8);
    c.fillRect(px + 36, cy - 4, 3, 8);
    c.fillStyle = '#4a3020';
    c.fillRect(sx - 10, cy - 12, 8, 24);
    c.fillStyle = '#e8c068';
    c.fillRect(sx - 10, cy - 12, 8, 2);
    c.fillRect(sx - 10, cy + 10, 8, 2);
    c.fillStyle = 'rgba(232,232,240,.22)';
    c.beginPath();
    c.ellipse(px - 2, cy, 6, 40, 0, 0, 7);
    c.fill();
    const a = S.t * 16;
    for (let k = 0; k < 2; k++) {
      const ang = a + (k * Math.PI) / 2,
        len = Math.round(Math.abs(Math.cos(ang)) * 36) + 4;
      c.fillStyle = k ? '#e8e8f0' : '#c0c0d0';
      c.fillRect(px - 5 + k * 2, cy - len, 6, len * 2);
      c.fillStyle = k ? '#ffffff' : '#d8d8e4';
      c.fillRect(px - 5 + k * 2, cy - len, 2, len * 2);
    }
    c.fillStyle = '#8a5a1a';
    c.beginPath();
    c.arc(px - 2, cy, 7, 0, 7);
    c.fill();
    c.fillStyle = '#ffd34a';
    c.beginPath();
    c.arc(px - 2, cy, 5, 0, 7);
    c.fill();
    c.fillStyle = '#fff3c4';
    c.fillRect(px - 5, cy - 3, 2, 2);
  });
}

