/* v3.168: Bobby makes human mistakes below 'Play to win'.
   Easy: one move deep, grabs material without checking the recapture, sometimes doesn't notice a capture at all, and
   often settles for a decent move instead of the best. Friendly: checks your best reply, but now and then overlooks it. */
function chBobby(G, level, seen) {
  if (level >= 2) return chBest(G, 3, 12, seen);
  let ms = chLegal(G);
  if (!ms.length) return null;
  if (level === 0 && Math.random() < 0.25) {
    const q = ms.filter(m => !m.x);
    if (q.length) ms = q;
  } /* misses captures */
  const score = m => {
    const N = chMake(G, m),
      opp = chLegal(N);
    if (!opp.length) return chCheck(N) ? 99999 : 0;
    if (level === 0 || Math.random() < 0.18) return -chEval(N); /* doesn't look at your reply */
    let best = -1e9;
    for (const r of opp) {
      const v = -chQ(chMake(N, r), -1e9, 1e9, 1);
      if (v > best) best = v;
    }
    return -best;
  };
  const noise = level === 0 ? 140 : 55,
    L = ms.map(m => ({ m, v: score(m) + (Math.random() - 0.5) * noise })).sort((a, b) => b.v - a.v);
  if (L[0].v > 50000) return L[0].m; /* he never misses mate in one */
  const loose = level === 0 ? 0.3 : 0.1;
  return (Math.random() < loose ? L[Math.floor(Math.random() * Math.min(4, L.length))] : L[0]).m;
}
