/* ---------- v3.35.2: guards keep their distance when Vesh steps outside ---------- */
// #region when Vesh comes out of the inn, a house or the guild onto a night street,…
/* when Vesh comes out of the inn, a house or the guild onto a night street, any guard near him is sent to the far side of
   their beat, and the guards can't spot him for a moment while he gets his bearings */
function clearGuards() {
  if (!S.flags.solo || !IM) return;
  const p = S.cpos,
    px = p.x / CT,
    py = p.y / CT;
  for (const n of NPCS) {
    if (!n.guard || !n.wander || Math.hypot(n.x + 0.5 - px, n.y + 0.5 - py) >= 6) continue;
    const [x0, y0, x1, y1] = n.wander,
      far = [];
    let best = null;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const c = CASTLE[y] && CASTLE[y][x];
        if (!c || C_BLOCK.has(c) || c === 'E' || NPCS.some(o => o !== n && o.x === x && o.y === y)) continue;
        const d = Math.hypot(x + 0.5 - px, y + 0.5 - py);
        if (d >= 7) far.push({ x, y });
        if (!best || d > best.d) best = { x, y, d };
      }
    const t = far.length ? pick(far) : best;
    if (t) {
      n.x = t.x;
      n.y = t.y;
      n.ox = n.oy = 0;
      n.wt = rnd(2.5, 4);
    }
  }
  S.soloGrace = 2.5;
}
hook(
  'enterInterior',
  'v3.35.2: when Vesh comes out of the inn, a house or the…',
  ei =>
    function (...a) {
      const r = ei.apply(this, a);
      try {
        if (S.flags.solo && IM && MAPS[IM.id] && MAPS[IM.id].night) clearGuards();
      } catch (e) {
        errNote(e, 29);
      }
      return r;
    }
);
hook(
  'soloTick',
  'v3.35.2: when Vesh comes out of the inn, a house or the…',
  st =>
    function (dt) {
      if (!S.soloLast) clearGuards();
      if (S.soloGrace > 0) S.soloGrace -= dt;
      return st(dt);
    }
);
// #endregion
