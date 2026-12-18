/* ---------- sprites (12px wide, facing left) ---------- */
// #region SPR: see ../data/0009-spr.js
/* SPR: see ../data/0009-spr.js */
function greyOf(hex) {
  const n = parseInt(hex.slice(1), 16);
  const l = Math.round(((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) * 0.5 + 18);
  return `rgb(${l},${l - 5},${l + 6})`;
}
for (const k in SPR) {
  SPR[k].grey = {};
  for (const c in SPR[k].pal) SPR[k].grey[c] = greyOf(SPR[k].pal[c]);
}
function drawSprite(c, spr, x, y, o) {
  const m = spr.map,
    h = m.length,
    w = spr.wd || 12;
  const pal = o.ko || o.stone ? spr.grey : o.white ? null : spr.pal;
  if (o.ko || o.lie) {
    const ox = Math.round(x - h / 2),
      oy = Math.round(y - w + 4);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const ch = m[j][i];
        if (!ch || ch === '.') continue;
        c.fillStyle = pal[ch] || '#777';
        c.fillRect(ox + (h - 1 - j), oy + i, 1, 1);
      }
    return;
  }
  const ox = Math.round(x - w / 2),
    oy = Math.round(y - h);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const ch = m[j][i];
      if (!ch || ch === '.') continue;
      const col = pal ? pal[ch] : '#ffffff';
      if (!col) continue;
      c.fillStyle = col;
      c.fillRect(ox + (o.flip ? w - 1 - i : i), oy + j, 1, 1);
    }
}
// #endregion
