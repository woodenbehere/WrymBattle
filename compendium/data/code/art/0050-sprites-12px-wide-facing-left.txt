/* ---------- sprites (12px wide, facing left) ---------- */
// #region SPR: see ../data/0040-spr.js
/* SPR: see ../data/0040-spr.js */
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
  if (spr && spr._pty && c === ctx && S && IM && IM.id === 'farm') drawPartyOnFarm(c, spr, x, y, o); /* v3.251 */
  else drawSpriteDirect(c, spr, x, y, o);
  /* v3.253: note where each hero stands on screen, for their speech bubbles */
  try {
    if (spr && spr._pty && c === ctx) PTY_SCR.set(spr, { x, y: y - 17, t: S.t });
  } catch (e) {
    errNote(e, 'f3150');
  }
}
/* the sprite drawn the best way there is for it */
function drawSpriteDirect(c, spr, x, y, o) {
  if (spr === NPCSPR.bobby && drawBobbyWalking(c, spr, x, y, o)) return; /* v3.230 */
  if (spr && spr.hrHorse) return drawHorseSprite(c, spr, x, y, o); /* v3.205 */
  hrRegisterTownsfolk(c, spr); /* v3.184 */
  o = o || {};
  if (
    HR.on &&
    S &&
    spr &&
    spr.hrKey &&
    ((c === ctx && hrScene() && (S.zoom || 1) === HR.Z) || (HR.campCtx && c === HR.campCtx))
  )
    return drawSpriteHd(c, spr, x, y, o); /* v3.178 */
  if (o.poison && !o.ko && !o.lie && !o.stone && spr && spr.map) return drawSickSprite(c, spr, x, y, o); /* v3.111 */
  drawSpritePixels(c, spr, x, y, o);
  drawSpriteSparkle(c, spr, x, y, o); /* v3.53: Morrow's robe and hood glitter */
}
/* the 12-pixel sprite itself, pixel by pixel: standing (flipped to face right if asked), or lying on its side */
function drawSpritePixels(c, spr, x, y, o) {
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
