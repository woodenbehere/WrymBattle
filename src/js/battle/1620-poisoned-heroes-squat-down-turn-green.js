/* v3.104: poisoned heroes squat down, turn green, and have green bubbles swirling over their heads */
const SICK_C = new Map();
function sickCol(c) {
  if (!c) return c;
  let r = SICK_C.get(c);
  if (r) return r;
  const m = /^#?([0-9a-f]{6})$/i.exec(c);
  if (!m) {
    SICK_C.set(c, c);
    return c;
  }
  const n = parseInt(m[1], 16),
    R = n >> 16,
    G = (n >> 8) & 255,
    B = n & 255;
  const L = R * 0.3 + G * 0.59 + B * 0.11;
  r = `rgb(${Math.round(R * 0.62 + L * 0.06)},${Math.min(255, Math.round(G * 0.72 + L * 0.22 + 48))},${Math.round(B * 0.5 + L * 0.05)})`;
  SICK_C.set(c, r);
  return r;
}
hook(
  'drawSprite',
  'v3.111: v3.104: poisoned heroes squat down, turn green…',
  dsP =>
    function (c, spr, x, y, o) {
      if (!o || !o.poison || o.ko || o.lie || o.stone || !spr || !spr.map) return dsP(c, spr, x, y, o);
      const m = spr.map,
        hh = m.length,
        w = 12,
        drop = new Set([hh - 6, hh - 4]); /* fold two rows out of the legs: a crouch */
      const wob = Math.round(Math.sin(S.t * 5 + x) * 0.6),
        ox = Math.round(x - w / 2) + wob,
        oy = Math.round(y - hh + drop.size);
      let row = 0;
      for (let j = 0; j < hh; j++) {
        if (drop.has(j)) continue;
        for (let i = 0; i < w; i++) {
          const ch = m[j][i];
          if (!ch || ch === '.') continue;
          const col = o.white ? '#ffffff' : sickCol(spr.pal[ch]);
          if (!col) continue;
          c.fillStyle = col;
          c.fillRect(ox + (o.flip ? w - 1 - i : i), oy + row, 1, 1);
        }
        row++;
      }
      /* splay the feet a little so the crouch reads at this size */
      const fy = oy + row - 1;
      c.fillStyle = sickCol((spr.pal && (spr.pal.k || spr.pal.d)) || '#3a3a3a');
      c.fillRect(ox + 1, fy, 2, 1);
      c.fillRect(ox + w - 3, fy, 2, 1);
    }
);
function drawPoisonBubbles(c, x, top, seed) {
  const t = S.t;
  for (let k = 0; k < 5; k++) {
    const a = t * 2.6 + k * 1.2566 + seed,
      rise = (t * 0.7 + k * 0.21 + seed * 0.13) % 1,
      bx = x + Math.cos(a) * (6 - rise * 2),
      by = top - 4 - rise * 9 + Math.sin(a) * 2,
      s = rise < 0.6 ? 2 : rise < 0.85 ? 3 : 2;
    c.globalAlpha = rise > 0.85 ? 1 - (rise - 0.85) / 0.15 : 1;
    c.fillStyle = '#4ab83a';
    c.fillRect(Math.round(bx) - 1, Math.round(by) - 1, s, s);
    c.fillStyle = '#b8ff7a';
    c.fillRect(Math.round(bx) - 1, Math.round(by) - 1, 1, 1);
    if (rise > 0.92) {
      c.fillStyle = '#a8f05a';
      c.fillRect(Math.round(bx) - 2, Math.round(by) - 2, 1, 1);
      c.fillRect(Math.round(bx) + 1, Math.round(by) - 2, 1, 1);
    }
  }
  c.globalAlpha = 1;
}
