/* v3.108: on the world map, castle walls (and houses) in the row in front of the hero are drawn over him, so walking
   along the outside of a wall puts him behind it instead of standing on the battlements */
hook(
  'drawWalker',
  'v3.111: v3.108: on the world map, castle walls (and…',
  dw0 =>
    function () {
      dw0();
      const w = S.world;
      if (!w || w.camping || S.isleView || !WORLD || !WORLD.at) return;
      const f = S.flags || {};
      if ((f.ship && f.ship.boarded) || (f.boat && f.boat.boarded)) return;
      const T = Math.floor(S.t * 1.6) % 2 ? tex2 : tex;
      if (!T) return;
      const Z = S.zoom || 1,
        ox = Math.round(w.x - (Z * W) / 2) - (W / 2 - (Z * W) / 2),
        oy = Math.round(w.y - (Z * H) / 2) - (H / 2 - (Z * H) / 2);
      const hx0 = W / 2 - 10,
        hx1 = W / 2 + 10,
        hy0 = PY - 22,
        hy1 = PY + 3,
        row = Math.floor(w.y / TS);
      const ty0 = Math.max(row + 1, Math.floor((hy0 + oy) / TS)),
        ty1 = Math.floor((hy1 + oy) / TS),
        tx0 = Math.floor((hx0 + ox) / TS),
        tx1 = Math.floor((hx1 + ox) / TS);
      if (ty0 > ty1) return;
      let any = false;
      for (let ty = ty0; ty <= ty1 && !any; ty++)
        for (let tx = tx0; tx <= tx1; tx++) {
          const tt = WORLD.at(tx, ty);
          if (tt === T_WALL || tt === T_HOUSE) {
            any = true;
            break;
          }
        }
      if (!any) return;
      ctx.save();
      ctx.beginPath();
      ctx.rect(hx0, hy0, hx1 - hx0, hy1 - hy0);
      ctx.clip();
      for (let ty = ty0; ty <= ty1; ty++)
        for (let tx = tx0; tx <= tx1; tx++) {
          const tt = WORLD.at(tx, ty);
          if (tt !== T_WALL && tt !== T_HOUSE) continue;
          const sx = tx * TS,
            sy = ty * TS;
          ctx.drawImage(T, sx + PAD, sy + PAD, TS, TS, sx - ox, sy - oy, TS, TS);
        }
      ctx.restore();
    }
);
