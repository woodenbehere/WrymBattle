/* v3.200.4: a person standing beside long furniture (the kitchen island, counters, tables) is sorted against each tile of it by
   where they actually are on screen, so nothing in front of them is drawn behind and nothing behind is drawn over them */
function isoDepthFix(items) {
  const tiles = items.filter(i => i.b);
  if (!tiles.length) return;
  for (const it of items) {
    if (it.hx == null) continue;
    const u = it.hx - it.hz,
      d = it.hx + it.hz;
    let lo = -1e9,
      hi = 1e9;
    for (const p of tiles) {
      const [x0, z0] = p.b,
        x1 = x0 + 1,
        z1 = z0 + 1,
        ua = x0 - z1,
        ub = x1 - z0;
      if (u < ua - 0.55 || u > ub + 0.55) continue;
      if (d < x0 + z0 - 2.2 || d > x1 + z1 + 1.2) continue;
      const uu = Math.max(ua, Math.min(ub, u)),
        df = 2 * Math.min(x1, z1 + uu) - uu;
      if (d >= df - 0.08) lo = Math.max(lo, p.z);
      else hi = Math.min(hi, p.z);
    }
    if (it.z <= lo) it.z = lo + 0.001;
    if (it.z >= hi && hi > lo) it.z = hi - 0.001;
  }
}
