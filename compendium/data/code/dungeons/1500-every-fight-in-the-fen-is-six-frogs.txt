/* v3.127: every fight in the fen is six frogs */
const FEN_SIX = () => {
  const B = 'bogfrog',
    D = 'dartfrog',
    G = 'bullfrog',
    w = wxType(),
    wet = w === 'rain' || w === 'storm';
  const forms = [
    [B, B, B, B, B, B],
    [B, B, D, B, B, D],
    [D, D, D, D, D, D],
    [G, B, B, G, B, B],
    [G, D, D, G, D, D],
    [B, D, G, B, D, G],
    [G, G, B, B, B, B],
  ];
  if (wet) forms.push([D, D, D, D, D, D], [D, B, D, B, D, B]);
  if (isNight()) forms.push([G, G, G, B, B, B]);
  return Math.random() < 0.08 ? ['frogking', B, B, D, B, B] : pick(forms).slice();
};
hook(
  'encounter',
  'v3.120: v3.127: every fight in the fen is six frogs',
  en9 =>
    function (kind) {
      try {
        const w = S.world,
          f = S.flags || {};
        if (w && !(f.ship && f.ship.boarded) && !(f.boat && f.boat.boarded) && tileAt(w.x, w.y) === T_SWAMP)
          kind = FEN_SIX();
      } catch (e) {
        errNote(e, 66);
      }
      return en9(kind);
    }
);
// #region carve the fen out of the southern bay when the world is generated
/* carve the fen out of the southern bay when the world is generated */
hook(
  'genWorld',
  'v3.120: carve the fen out of the southern bay when the…',
  gw0 =>
    function (seed, opt) {
      const G = gw0(seed, opt);
      if (seed !== WSEED) return G;
      const T = G.tiles,
        inR = (x, y) => x >= 44 && x <= 62 && y >= 48 && y <= 56,
        water = t => t === T_DEEP || t === T_SHAL;
      const st = 52 * WT + 53;
      if (!water(T[st])) return G;
      const seen = new Set([st]),
        q = [st];
      while (q.length) {
        const k = q.pop(),
          x = k % WT,
          y = (k / WT) | 0;
        T[k] = T_SWAMP;
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const X = x + dx,
            Y = y + dy,
            K = Y * WT + X;
          if (!inR(X, Y) || seen.has(K) || !water(T[K])) continue;
          seen.add(K);
          q.push(K);
        }
      }
      G.swamp = { x0: 44, y0: 48, x1: 62, y1: 56 };
      return G;
    }
);
// #endregion
// #region a boat left in the bay is moved out to open water
/* a boat left in the bay is moved out to open water */
hook(
  'buildWorld',
  'v3.120: a boat left in the bay is moved out to open…',
  bw9 =>
    function () {
      bw9();
      const bt = S && S.flags && S.flags.boat;
      if (!bt || bt.x == null || !WORLD) return;
      const tx = Math.floor(bt.x / TS),
        ty = Math.floor(bt.y / TS);
      if (WORLD.at(tx, ty) !== T_SWAMP) return;
      for (let r = 1; r < 20; r++)
        for (let dy = -r; dy <= r; dy++)
          for (let dx = -r; dx <= r; dx++) {
            if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
            if (WORLD.at(tx + dx, ty + dy) === T_DEEP) {
              bt.x = (tx + dx + 0.5) * TS;
              bt.y = (ty + dy + 0.5) * TS;
              if (bt.boarded && S.world) {
                S.world.x = bt.x;
                S.world.y = bt.y;
              }
              return;
            }
          }
    }
);
if (WORLD) buildWorld(); /* the first world was built before the fen existed */
// #endregion
