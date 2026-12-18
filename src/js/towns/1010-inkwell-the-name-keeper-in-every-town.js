/* ---------- v3.40: Inkwell, the name-keeper in every town ---------- */
const INK_TOWNS = ['village', 'town', 'ironhold', 'highmere', 'coralhaven', 'stormhaven', 'umbra'],
  INK_SPOT = {};
const heroDefault = h => CL[h.key].name;
function applyNames() {
  const N = (S.flags && S.flags.names) || {};
  for (const h of S.heroes) {
    h.name = N[h.key] || heroDefault(h);
  }
}
hook(
  'loadGame',
  'v3.40: inkwell the name keeper in every town',
  lg =>
    function (...a) {
      const r = lg.apply(this, a);
      try {
        applyNames();
        buildParty();
        renderMenu();
      } catch (e) {
        errNote(e, 32);
      }
      return r;
    }
);
function inkSpot() {
  if (INK_SPOT[IM.id]) return INK_SPOT[IM.id];
  const G = CASTLE,
    H = G.length,
    Wd = G[0].length,
    ok = (x, y) =>
      x > 0 &&
      y > 0 &&
      x < Wd - 1 &&
      y < H - 1 &&
      !C_BLOCK.has(G[y][x]) &&
      G[y][x] !== 'E' &&
      !NPCS.some(n => n.x === x && n.y === y);
  const e = IM.entry || { x: (Wd / 2) * CT, y: (H - 2) * CT },
    sx = Math.floor(e.x / CT),
    sy = Math.floor(e.y / CT),
    seen = new Set([sx + ',' + sy]),
    q = [[sx, sy, 0]];
  while (q.length) {
    const [x, y, d] = q.shift();
    if (
      d >= 3 &&
      ok(x, y) &&
      [
        [-1, -1],
        [0, -1],
        [1, -1],
        [-1, 0],
        [1, 0],
        [-1, 1],
        [0, 1],
        [1, 1],
      ].every(([a, b]) => ok(x + a, y + b))
    )
      return (INK_SPOT[IM.id] = [x, y]);
    for (const [a, b] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nx = x + a,
        ny = y + b,
        k = nx + ',' + ny;
      if (seen.has(k) || !G[ny] || G[ny][nx] == null || C_BLOCK.has(G[ny][nx])) continue;
      seen.add(k);
      q.push([nx, ny, d + 1]);
    }
  }
  return null;
}
const INK_LINES = [
  'Inkwell: Names are ink, friend, and ink can be scraped and written fresh.',
  'Inkwell: Every hero deserves a name that fits. Shall I amend the record?',
  'Inkwell: Careful with the quill. I only just cleaned it.',
];
hook(
  'enterInterior',
  'v3.40: inkwell the name keeper in every town',
  ei2 =>
    function (...a) {
      const r = ei2.apply(this, a);
      try {
        if (IM && INK_TOWNS.includes(IM.id) && !NPCS.some(n => n.inkwell)) {
          const p = inkSpot();
          if (p) {
            const n = {
              x: p[0],
              y: p[1],
              spr: 'inkwell',
              inkwell: true,
              wander: [
                Math.max(1, p[0] - 5),
                Math.max(1, p[1] - 3),
                Math.min(CW - 2, p[0] + 5),
                Math.min(CH - 2, p[1] + 3),
              ],
              _home: true,
              _sx: p[0],
              _sy: p[1],
              _gone: homeTime(),
            };
            n.when = () => !homeTime() || n._leaving;
            /* v3.91: Inkwell strolls around town and walks home at dusk like everyone else */ NPCS.push(
              Object.assign(n, {
                talk: () => [
                  pick(INK_LINES),
                  'Inkwell: When you want a name changed, just tap me on the shoulder twice.',
                ],
              })
            );
          }
        }
      } catch (e) {
        console.warn(e);
      }
      return r;
    }
);
