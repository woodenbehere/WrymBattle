/* ---------- Deepdelve: seeded cave generator ---------- */
function caveGen(seed, w, h, o) {
  const { rand, g, isF, sx, sy, dist } = caveGenCarve(seed, w, h, o);
  const { tiles, nb4, ring, far, back, used } = caveGenReach(w, h, o, g, isF, sx, sy, dist);
  const { chests, saves, tablets, spots } = caveGenChests(w, h, o, rand, g, isF, dist, tiles, nb4, ring, far, used);
  return caveGenResult(g, sx, sy, far, back, chests, saves, tablets, spots);
}
/* part of caveGen */
function caveGenCarve(seed, w, h, o) {
  let a = seed >>> 0;
  const rand = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const g = [];
  for (let y = 0; y < h; y++) g.push(Array(w).fill('R'));
  const inb = (x, y) => x >= 1 && y >= 1 && x < w - 1 && y < h - 1,
    isF = (x, y) => inb(x, y) && g[y][x] === 'm';
  const sx = Math.floor(w / 2),
    sy = h - 3;
  const carve = (x, y) => {
    if (inb(x, y)) g[y][x] = 'm';
  };
  // a winding chain of chambers from the bottom to the top, joined by tunnels, with dead-end side alcoves
  const room = (x, y, rx, ry) => {
    for (let yy = -ry; yy <= ry; yy++)
      for (let xx = -rx; xx <= rx; xx++)
        if ((xx / (rx + 0.5)) ** 2 + (yy / (ry + 0.5)) ** 2 <= 1 && rand() > 0.06) carve(x + xx, y + yy);
  };
  const tunnel = (x0, y0, x1, y1, wide) => {
    let x = x0,
      y = y0,
      guard = 0;
    while ((x !== x1 || y !== y1) && guard++ < 400) {
      const dx = Math.sign(x1 - x),
        dy = Math.sign(y1 - y);
      if (rand() < 0.22) {
        if (rand() < 0.5) x += rand() < 0.5 ? 1 : -1;
        else y += rand() < 0.5 ? 1 : -1;
      } else if (dx && (!dy || rand() < Math.abs(x1 - x) / (Math.abs(x1 - x) + Math.abs(y1 - y)))) x += dx;
      else y += dy;
      x = Math.max(2, Math.min(w - 3, x));
      y = Math.max(2, Math.min(h - 3, y));
      carve(x, y);
      if (wide && rand() < 0.55) carve(x + (rand() < 0.5 ? 1 : 0), y + (rand() < 0.5 ? 1 : 0));
    }
  };
  const n = o.rooms || 7,
    pts = [{ x: sx, y: sy }];
  let side = rand() < 0.5 ? -1 : 1;
  for (let i = 1; i <= n; i++) {
    const y = Math.round(sy - ((sy - 3) * i) / n + (rand() - 0.5) * 2),
      span = (w - 8) / 2;
    side = -side;
    const x = Math.round(w / 2 + side * (span * (0.35 + rand() * 0.65)));
    pts.push({ x: Math.max(4, Math.min(w - 5, x)), y: Math.max(3, Math.min(h - 4, y)) });
  }
  for (let i = 1; i < pts.length; i++) {
    tunnel(pts[i - 1].x, pts[i - 1].y, pts[i].x, pts[i].y, rand() < 0.6);
    room(pts[i].x, pts[i].y, 2 + Math.floor(rand() * 2), 1 + Math.floor(rand() * 2));
  }
  carve(sx, sy);
  carve(sx, sy - 1);
  carve(sx, sy - 2);
  for (let k = 0; k < (o.alcoves || 4); k++) {
    const p = pts[1 + Math.floor(rand() * (pts.length - 1))],
      dir = p.x < w / 2 ? 1 : -1,
      len = 4 + Math.floor(rand() * 6),
      ey = Math.max(2, Math.min(h - 3, p.y + Math.round((rand() - 0.5) * 6)));
    const ex = Math.max(2, Math.min(w - 3, p.x + dir * len));
    tunnel(p.x, p.y, ex, ey, false);
  }
  for (let k = 0; k < (o.loops || 1); k++) {
    const i = 1 + Math.floor(rand() * (pts.length - 2)),
      j = Math.min(pts.length - 1, i + 2);
    tunnel(pts[i].x, pts[i].y, pts[j].x, pts[j].y, false);
  }
  // smooth: knock out single-tile wall specks so corridors read cleanly
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++)
      if (g[y][x] === 'R') {
        let n = 0;
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ])
          if (g[y + dy][x + dx] === 'm') n++;
        if (n >= 4) g[y][x] = 'm';
      }
  // bfs from the start
  const dist = () => {
    const d = new Map(),
      q = [[sx, sy]];
    d.set(sx + ',' + sy, 0);
    while (q.length) {
      const [x, y] = q.shift(),
        k = d.get(x + ',' + y);
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const X = x + dx,
          Y = y + dy,
          K = X + ',' + Y;
        if (!d.has(K) && isF(X, Y)) {
          d.set(K, k + 1);
          q.push([X, Y]);
        }
      }
    }
    return d;
  };
  return { rand, g, isF, sx, sy, dist };
}
/* part of caveGen */
function caveGenReach(w, h, o, g, isF, sx, sy, dist) {
  let D = dist();
  // drop unreachable pockets
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (g[y][x] === 'm' && !D.has(x + ',' + y)) g[y][x] = 'R';
  const tiles = [...D.entries()].map(([k, v]) => {
    const [x, y] = k.split(',').map(Number);
    return { x, y, d: v };
  });
  const nb4 = (x, y) =>
    [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ].filter(([dx, dy]) => isF(x + dx, y + dy)).length;
  const ring = (x, y, s = 1) => {
    for (let yy = -1; yy <= s; yy++) for (let xx = -1; xx <= s; xx++) if (!isF(x + xx, y + yy)) return false;
    return true;
  };
  // stairs down: the farthest tile that has a neighbour to arrive on
  const far = tiles
    .filter(t => t.y > 1 && nb4(t.x, t.y) >= 1 && !(Math.abs(t.x - sx) < 3 && Math.abs(t.y - sy) < 3))
    .sort((p, q) => q.d - p.d)[0];
  g[sy + 1][sx] = o.exit ? 'E' : o.tower ? 'N' : 'U';
  g[far.y][far.x] = o.tower ? 'U' : 'N';
  // the tile beside the stairs down that leads back toward the start
  let back = null;
  for (const [dx, dy] of [
    [0, 1],
    [1, 0],
    [-1, 0],
    [0, -1],
  ]) {
    const X = far.x + dx,
      Y = far.y + dy;
    if (isF(X, Y) && D.get(X + ',' + Y) === far.d - 1) {
      back = { x: X, y: Y };
      break;
    }
  }
  const used = new Set([sx + ',' + sy, far.x + ',' + far.y, back.x + ',' + back.y]);
  return { tiles, nb4, ring, far, back, used };
}
/* part of caveGen */
function caveGenChests(w, h, o, rand, g, isF, dist, tiles, nb4, ring, far, used) {
  const near = (x, y, r) =>
    [...used].some(k => {
      const [a2, b2] = k.split(',').map(Number);
      return Math.abs(a2 - x) <= r && Math.abs(b2 - y) <= r;
    });
  // chests in dead ends, far from the start
  const chests = [];
  const dead = tiles.filter(t => nb4(t.x, t.y) === 1 && g[t.y][t.x] === 'm' && t.d > 6).sort((p, q) => q.d - p.d);
  for (const t of dead) {
    if (chests.length >= (o.chests || 2)) break;
    if (near(t.x, t.y, 2)) continue;
    g[t.y][t.x] = 'c';
    chests.push(t.x + ',' + t.y);
    used.add(t.x + ',' + t.y);
  }
  // extra chests in open spots if not enough dead ends
  for (const t of tiles
    .filter(t => t.d > 8)
    .sort((p, q) => ((p.x * 7 + p.y * 13) % 17) - ((q.x * 7 + q.y * 13) % 17))) {
    if (chests.length >= (o.chests || 2)) break;
    if (near(t.x, t.y, 3) || !ring(t.x, t.y)) continue;
    g[t.y][t.x] = 'c';
    chests.push(t.x + ',' + t.y);
    used.add(t.x + ',' + t.y);
  }
  // save circles: open spots at the given fractions of the way through
  const saves = [];
  for (const fr of o.saves || []) {
    const want = Math.round(far.d * fr);
    const c = tiles
      .filter(t => g[t.y][t.x] === 'm' && ring(t.x, t.y) && !near(t.x, t.y, 2))
      .sort((p, q) => Math.abs(p.d - want) - Math.abs(q.d - want))[0];
    if (c) {
      g[c.y][c.x] = '*';
      saves.push(c.x + ',' + c.y);
      used.add(c.x + ',' + c.y);
    }
  }
  // blocking decor (pools, mushrooms) only where every surrounding tile is open floor, so paths never break
  for (const dc of o.decor || []) {
    let n = 0;
    const cand = tiles.filter(t => t.d > 3).sort(() => rand() - 0.5);
    for (const t of cand) {
      if (n >= dc.n) break;
      const s = dc.big && rand() < 0.6 ? 2 : 1;
      if (!ring(t.x, t.y, s) || near(t.x, t.y, 2)) continue;
      for (let yy = 0; yy < s; yy++) for (let xx = 0; xx < s; xx++) g[t.y + yy][t.x + xx] = dc.c;
      n++;
    }
  }
  // wall dressing: crystals and lore tablets on walls that face open floor
  const face = [];
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) if (g[y][x] === 'R' && isF(x, y + 1)) face.push({ x, y });
  if (o.crystal) for (const p of face) if (rand() < o.crystal) g[p.y][p.x] = 'G';
  const tablets = [];
  if (o.tablets) {
    const D2 = dist();
    const fc = face
      .filter(p => D2.has(p.x + ',' + (p.y + 1)))
      .sort((p, q) => D2.get(p.x + ',' + (p.y + 1)) - D2.get(q.x + ',' + (q.y + 1)));
    for (let i = 0; i < o.tablets; i++) {
      const p = fc[Math.floor(((i + 0.6) / (o.tablets + 0.2)) * (fc.length - 1))];
      if (!p) continue;
      g[p.y][p.x] = 'M';
      tablets.push(p.x + ',' + p.y);
    }
  }
  const spots = tiles
    .filter(t => g[t.y][t.x] === 'm' && ring(t.x, t.y) && !near(t.x, t.y, 1))
    .sort((p, q) => p.d - q.d);
  return { chests, saves, tablets, spots };
}
/* part of caveGen */
function caveGenResult(g, sx, sy, far, back, chests, saves, tablets, spots) {
  return {
    grid: g,
    spots,
    start: { x: sx, y: sy },
    up: { x: sx, y: sy + 1 },
    down: { x: far.x, y: far.y },
    back,
    chests,
    saves,
    tablets,
    depth: far.d,
  };
}
