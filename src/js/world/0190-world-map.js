/* ---------- world map ---------- */
const WT = 96,
  HT = 64,
  TS = 16;
const T_DEEP = 0,
  T_SHAL = 1,
  T_SAND = 2,
  T_GRASS = 3,
  T_FOREST = 4,
  T_HILLS = 5,
  T_MTN = 6,
  T_DESERT = 7,
  T_ASH = 8,
  T_TOWN = 9,
  T_CASTLE = 10,
  T_PEAK = 11,
  T_WALL = 12,
  T_ROAD = 13,
  T_HOUSE = 14,
  T_LAWN = 15,
  T_CAVE = 16,
  T_DELVE = 17,
  T_TOWER = 18,
  T_ARC = 19,
  T_PORT = 20,
  T_SWAMP = 21;
const BLOCKED = new Set([T_DEEP, T_SHAL, T_MTN, T_PEAK, T_WALL, T_HOUSE]);
const ENTRANCES = new Set([T_TOWN, T_CASTLE, T_CAVE, T_DELVE, T_TOWER, T_ARC]);
/* Later features add their own landmarks to a generated world. Each feature's file adds its step here when it loads,
   so a world generated before that file has loaded doesn't have it yet. The steps, in order: the homestead (v3.8),
   the southwest and northeast isles (v3.9), the Storm Isles chasm (v3.21), Coralhaven on the east shore (v3.23), the
   Sky Tree (v3.115), the Rabbit Hole (v3.116), Willow Pond (v3.121), the Wolf Den (v3.120) and the fen (v3.120). */
const WORLD_GEN_STEPS = [];
function genWorld(seed, opt) {
  /* the base world, then each landmark step that feature files have added so far (they add themselves as they load) */
  const r = genLand(seed, opt);
  for (const step of WORLD_GEN_STEPS) step(r, seed, opt);
  return r;
}
/* the land itself, from the seed: continents, mountains, rivers, forests and the towns' places */
function genLand(seed, opt) {
  let hash, tiles, at, set, pk;
  ({ hash, tiles, at, set, pk, opt } = genLandNoise(seed, opt));
  const { start, seen, reach, town, castle } = genLandReach(seed, hash, tiles, pk);
  let { village, village2, lands, cave } = genLandVillages(tiles, set, pk, seen, town, castle);
  let delve, valley;
  ({ delve, valley, cave } = genLandDelveValley(seed, hash, tiles, pk, start, seen, lands, cave));
  let isle;
  ({ isle, valley } = genLandIsle(tiles, set, start, lands, cave, valley));
  let port;
  ({ port, isle } = genLandPort(seed, opt, hash, tiles, lands, isle));
  let counts;
  ({ counts, port } = genLandCounts(opt, tiles, start, seen, castle, lands, isle, port));
  return {
    tiles,
    at,
    start: { x: (start.x + 0.5) * TS, y: (start.y + 0.5) * TS },
    lands,
    reach,
    counts,
    town,
    castle,
    village,
    village2,
    cave,
    delve,
    valley,
    isle,
    port,
    portUp: !!(port && opt.port),
  };
}
/* part of genLand */
function genLandNoise(seed, opt) {
  opt = opt || {};
  const hash = (i, j, s) => {
    let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 1442695041);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    n ^= n >>> 16;
    return (n >>> 0) / 4294967296;
  };
  const sm = t => t * t * (3 - 2 * t);
  const vnoise = (x, y, s) => {
    const i = Math.floor(x),
      j = Math.floor(y),
      fx = sm(x - i),
      fy = sm(y - j);
    const a = hash(i, j, s),
      b = hash(i + 1, j, s),
      c = hash(i, j + 1, s),
      d = hash(i + 1, j + 1, s);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };
  const fbm = (x, y, s) =>
    vnoise(x, y, s) * 0.55 + vnoise(x * 2.1, y * 2.1, s + 7) * 0.28 + vnoise(x * 4.3, y * 4.3, s + 13) * 0.17;
  const tiles = new Uint8Array(WT * HT),
    hgt = new Float32Array(WT * HT);
  for (let y = 0; y < HT; y++)
    for (let x = 0; x < WT; x++) {
      const nx = x / WT - 0.5,
        ny = y / HT - 0.5,
        d = Math.sqrt((nx * 1.15) ** 2 + (ny * 1.55) ** 2);
      const h = fbm(x / 13, y / 13, seed) * 0.8 + 0.5 - d * 1.25;
      const m = fbm(x / 17 + 40, y / 17 + 40, seed + 99);
      let t;
      if (h < 0.3) t = T_DEEP;
      else if (h < 0.355) t = T_SHAL;
      else if (h < 0.4) t = T_SAND;
      else if (h > 0.8) t = T_MTN;
      else if (h > 0.69) t = T_HILLS;
      else if (m < 0.37) t = T_DESERT;
      else if (m > 0.58) t = T_FOREST;
      else t = T_GRASS;
      tiles[y * WT + x] = t;
      hgt[y * WT + x] = h;
    }
  const at = (x, y) => (x < 0 || y < 0 || x >= WT || y >= HT ? T_DEEP : tiles[y * WT + x]);
  const set = (x, y, t) => {
    if (x >= 0 && y >= 0 && x < WT && y < HT) tiles[y * WT + x] = t;
  };
  // Ember Peak: land tile nearest a point west of centre
  let best = null,
    bd = 1e9;
  for (let y = 6; y < HT - 12; y++)
    for (let x = 6; x < WT - 6; x++) {
      const t = at(x, y);
      if (t === T_GRASS || t === T_HILLS || t === T_FOREST) {
        const dd = (x - WT * 0.34) ** 2 + (y - HT * 0.42) ** 2;
        if (dd < bd) {
          bd = dd;
          best = { x, y };
        }
      }
    }
  const pk = best;
  for (let y = -4; y <= 4; y++)
    for (let x = -5; x <= 5; x++) {
      const r = (x / 5) ** 2 + (y / 4) ** 2;
      if (r <= 1) {
        const t = at(pk.x + x, pk.y + y);
        if (!BLOCKED.has(t) || t === T_MTN) set(pk.x + x, pk.y + y, T_ASH);
      }
    }
  for (let y = -1; y <= 0; y++) for (let x = -1; x <= 1; x++) set(pk.x + x, pk.y + y, T_PEAK);
  for (let y = 1; y <= 7; y++) {
    const t = at(pk.x, pk.y + y);
    if (BLOCKED.has(t)) set(pk.x, pk.y + y, y < 4 ? T_ASH : T_GRASS);
  }
  return { hash, tiles, at, set, pk, opt };
}
/* part of genLand */
function genLandReach(seed, hash, tiles, pk) {
  const start = { x: pk.x, y: pk.y + 3 };
  // flood fill from start
  const seen = new Uint8Array(WT * HT),
    q = [start.y * WT + start.x];
  seen[q[0]] = 1;
  while (q.length) {
    const k = q.pop(),
      x = k % WT,
      y = (k / WT) | 0;
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const X = x + dx,
        Y = y + dy;
      if (X < 0 || Y < 0 || X >= WT || Y >= HT) continue;
      const K = Y * WT + X;
      if (!seen[K] && !BLOCKED.has(tiles[K])) {
        seen[K] = 1;
        q.push(K);
      }
    }
  }
  let reach = 0;
  for (const v of seen) reach += v;
  // town and castle on reachable grass, at set distances from the peak
  const placeAt = (dmin, dmax, avoid) => {
    let b = null,
      bs = -1;
    for (let y = 3; y < HT - 3; y++)
      for (let x = 3; x < WT - 3; x++) {
        const k = y * WT + x;
        if (!seen[k] || tiles[k] !== T_GRASS) continue;
        const d = Math.hypot(x - pk.x, y - pk.y);
        if (d < dmin || d > dmax) continue;
        if (avoid && Math.hypot(x - avoid.x, y - avoid.y) < 18) continue;
        let g = 0;
        for (let yy = -1; yy <= 1; yy++)
          for (let xx = -1; xx <= 1; xx++) if (tiles[(y + yy) * WT + x + xx] === T_GRASS) g++;
        const sc = g * 10 + hash(x, y, seed + 5);
        if (sc > bs) {
          bs = sc;
          b = { x, y };
        }
      }
    return b;
  };
  const town = placeAt(14, 24, null),
    castle = placeAt(28, 60, town);
  return { start, seen, reach, town, castle };
}
/* part of genLand */
function genLandVillages(tiles, set, pk, seen, town, castle) {
  let village = null,
    village2 = null;
  if (castle) {
    const cx = castle.x,
      cy = castle.y,
      x0 = cx - 4,
      x1 = cx + 4,
      y0 = cy - 3,
      y1 = cy + 5;
    if (x0 >= 1 && x1 < WT - 1 && y0 >= 1 && y1 < HT - 2) {
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++)
          tiles[y * WT + x] = x === x0 || x === x1 || y === y0 || y === y1 ? T_WALL : T_LAWN;
      for (let y = cy + 1; y <= y1; y++) tiles[y * WT + cx] = T_ROAD;
      village = { x: cx - 2, y: cy + 3 };
      village2 = { x: cx + 2, y: cy + 3 };
      for (const sd of [-1, 1])
        for (const [dx, dy] of [
          [3, -2],
          [3, -1],
          [2, -2],
        ])
          tiles[(cy + 3 + dy) * WT + cx + sd * dx] = T_HOUSE;
      // road from the gate out to open, reachable land
      const inC = (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1,
        st = (y1 + 1) * WT + cx,
        prev = new Map([[st, -1]]),
        q = [st];
      let end = -1;
      while (q.length) {
        const k = q.shift(),
          x = k % WT,
          y = (k / WT) | 0;
        if (seen[k] && !BLOCKED.has(tiles[k]) && !inC(x, y)) {
          end = k;
          break;
        }
        for (const [dx, dy] of [
          [0, 1],
          [-1, 0],
          [1, 0],
          [0, -1],
        ]) {
          const X = x + dx,
            Y = y + dy,
            K = Y * WT + X;
          if (X < 1 || Y < 1 || X >= WT - 1 || Y >= HT - 1 || inC(X, Y) || prev.has(K)) continue;
          prev.set(K, k);
          q.push(K);
        }
      }
      for (let k = end; k !== -1; k = prev.get(k)) tiles[k] = T_ROAD;
    }
  }
  if (town) set(town.x, town.y, T_TOWN);
  if (castle) set(castle.x, castle.y, T_CASTLE);
  if (village) set(village.x, village.y, T_TOWN);
  if (village2) set(village2.x, village2.y, T_TOWN);
  const lands = [
    {
      id: 'peak',
      name: 'Ember Peak',
      spr: 'volcano',
      size: 46,
      x: (pk.x + 0.5) * TS,
      y: (pk.y + 0.5) * TS,
      msg: "Ember Peak. The dragon's lair lies quiet now.",
    },
  ];
  if (town)
    lands.push({
      id: 'town',
      name: 'Thornwick',
      spr: 'town',
      size: 26,
      x: (town.x + 0.5) * TS,
      y: (town.y + 0.7) * TS,
      msg: 'Thornwick. Townsfolk wave as the heroes pass.',
    });
  if (castle)
    lands.push({
      id: 'castle',
      name: 'Castle Valemont',
      spr: 'castle',
      size: 30,
      x: (castle.x + 0.5) * TS,
      y: (castle.y + 0.7) * TS,
      msg: 'Castle Valemont. Its gates stay shut, for now.',
    });
  if (village)
    lands.push({
      id: 'village',
      name: 'Valemont Village',
      spr: 'town',
      size: 26,
      x: (village.x + 0.5) * TS,
      y: (village.y + 0.7) * TS,
      msg: 'Valemont Village, in the shadow of the castle.',
    });
  if (village2)
    lands.push({
      id: 'village',
      name: 'Valemont Village',
      spr: 'town',
      size: 26,
      x: (village2.x + 0.5) * TS,
      y: (village2.y + 0.7) * TS,
      msg: 'Valemont Village, in the shadow of the castle.',
    });
  let cave = null;
  return { village, village2, lands, cave };
}
/* part of genLand */
function genLandDelveValley(seed, hash, tiles, pk, start, seen, lands, cave) {
  {
    let best = -1;
    for (let y = 4; y < HT - 4; y++)
      for (let x = 4; x < WT - 4; x++) {
        if (tiles[y * WT + x] !== T_MTN) continue;
        let mt = 0;
        for (let yy = -3; yy <= 3; yy++)
          for (let xx = -3; xx <= 3; xx++) if (tiles[(y + yy) * WT + x + xx] === T_MTN) mt++;
        const nb = [
          [0, 1],
          [1, 0],
          [-1, 0],
          [0, -1],
        ].some(([dx, dy]) => {
          const k = (y + dy) * WT + x + dx;
          return seen[k] && !BLOCKED.has(tiles[k]) && tiles[k] !== T_LAWN && tiles[k] !== T_ROAD;
        });
        if (!nb || mt < 12) continue;
        const sc = mt + Math.hypot(x - start.x, y - start.y) * 0.4 + hash(x, y, seed + 11) * 3;
        if (sc > best && Math.hypot(x - pk.x, y - pk.y) > 12) {
          best = sc;
          cave = { x, y };
        }
      }
  }
  if (cave) {
    tiles[cave.y * WT + cave.x] = T_CAVE;
    lands.push({
      id: 'mountain',
      name: 'Frostfang Peak',
      spr: 'town',
      size: 20,
      x: (cave.x + 0.5) * TS,
      y: (cave.y + 0.5) * TS,
      msg: 'Frostfang Peak. A trail winds up into the snow.',
    });
  }
  // Deepdelve Mine: the northernmost open tile you can walk to
  let delve = null;
  for (let y = 1; y < HT - 1 && !delve; y++) {
    const row = [];
    for (let x = 1; x < WT - 1; x++) {
      const k = y * WT + x;
      if (seen[k] && [T_GRASS, T_SAND, T_FOREST, T_HILLS, T_DESERT].includes(tiles[k])) row.push(x);
    }
    if (row.length) delve = { x: row[Math.floor(row.length / 2)], y };
  }
  if (delve) {
    tiles[delve.y * WT + delve.x] = T_DELVE;
    lands.push({
      id: 'delve',
      name: 'Deepdelve Mine',
      spr: 'town',
      size: 20,
      x: (delve.x + 0.5) * TS,
      y: (delve.y + 0.5) * TS,
      msg: 'Deepdelve Mine. Warm air rises from a timbered shaft on the northern cape.',
    });
  }
  // a hidden valley in the mountains, walled in by peaks so only an airship can reach it
  let valley = null;
  return { delve, valley, cave };
}
/* part of genLand */
function genLandIsle(tiles, set, start, lands, cave, valley) {
  {
    const bw = 11,
      bh = 9,
      cands = [];
    for (let y = 2; y < HT - bh - 2; y++)
      for (let x = 2; x < WT - bw - 2; x++) {
        let m = 0,
          bad = false;
        for (let yy = y; yy < y + bh && !bad; yy++)
          for (let xx = x; xx < x + bw; xx++) {
            const t = tiles[yy * WT + xx];
            if (t === T_MTN) m++;
            else if (![T_HILLS, T_FOREST, T_GRASS, T_DESERT].includes(t)) {
              bad = true;
              break;
            }
          }
        if (
          !bad &&
          m >= bw * bh * 0.6 &&
          (!cave || Math.max(Math.abs(cave.x - (x + 5)), Math.abs(cave.y - (y + 4))) > 4)
        )
          cands.push({ x, y, m });
      }
    cands.sort((a, b) => b.m - a.m);
    const flood = inB => {
      const s2 = new Uint8Array(WT * HT),
        q = [start.y * WT + start.x];
      s2[q[0]] = 1;
      while (q.length) {
        const k = q.pop(),
          x = k % WT,
          y = (k / WT) | 0;
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const X = x + dx,
            Y = y + dy;
          if (X < 0 || Y < 0 || X >= WT || Y >= HT || (inB && inB(X, Y))) continue;
          const K = Y * WT + X;
          if (!s2[K] && !BLOCKED.has(tiles[K])) {
            s2[K] = 1;
            q.push(K);
          }
        }
      }
      return s2;
    };
    const base = flood(null),
      ok = (bx, by) => {
        const inB = (x, y) => x >= bx && x < bx + bw && y >= by && y < by + bh,
          r = flood(inB);
        for (let k = 0; k < WT * HT; k++) if (base[k] && !r[k] && !inB(k % WT, (k / WT) | 0)) return false;
        return true;
      };
    for (const c of cands.slice(0, 40))
      if (ok(c.x, c.y)) {
        valley = { x: c.x + 5, y: c.y + 4, bx: c.x, by: c.y };
        break;
      }
    if (valley) {
      for (let yy = valley.by; yy < valley.by + bh; yy++)
        for (let xx = valley.bx; xx < valley.bx + bw; xx++) {
          const dx = (xx - valley.x) / 3.6,
            dy = (yy - valley.y) / 2.6;
          tiles[yy * WT + xx] = dx * dx + dy * dy <= 1 ? T_GRASS : T_MTN;
        }
      for (const [x, y] of [
        [2, 1],
        [3, 0],
        [-3, 0],
      ])
        set(valley.x + x, valley.y + y, T_FOREST);
      set(valley.x, valley.y - 1, T_ARC);
      set(valley.x - 2, valley.y + 1, T_TOWN);
      lands.push({
        id: 'arcanum',
        name: 'Castle Arcanum',
        spr: 'castle',
        size: 30,
        x: (valley.x + 0.5) * TS,
        y: (valley.y - 0.3) * TS,
        msg: 'Castle Arcanum. Violet spires rise from a valley no road can reach.',
      });
      lands.push({
        id: 'highmere',
        name: 'Highmere',
        spr: 'town',
        size: 26,
        x: (valley.x - 1.5) * TS,
        y: (valley.y + 1.7) * TS,
        msg: 'Highmere, the hidden village of the magi.',
      });
    }
  }
  // the Isle of Aether, sunk in the northwestern sea until the magi raise it
  let isle = null;
  return { isle, valley };
}
/* part of genLand */
function genLandPort(seed, opt, hash, tiles, lands, isle) {
  {
    let best = null,
      bd = 1e9;
    for (let y = 6; y < HT / 2; y++)
      for (let x = 9; x < WT / 2; x++) {
        let ok = true;
        for (let yy = -6; yy <= 6 && ok; yy++)
          for (let xx = -9; xx <= 9; xx++) {
            const X = x + xx,
              Y = y + yy;
            if (X < 0 || Y < 0 || X >= WT || Y >= HT || tiles[Y * WT + X] !== T_DEEP) {
              ok = false;
              break;
            }
          }
        if (ok) {
          const d = (x - 10) ** 2 + (y - 8) ** 2;
          if (d < bd) {
            bd = d;
            best = { x, y };
          }
        }
      }
    if (best) {
      isle = { cx: best.x, cy: best.y, set: new Set(), tiles: new Map(), up: !!opt.isle };
      for (let yy = -4; yy <= 4; yy++)
        for (let xx = -6; xx <= 6; xx++) {
          const r = Math.sqrt((xx / 6.2) ** 2 + (yy / 4.2) ** 2) + (hash(xx + 50, yy + 50, seed + 31) - 0.5) * 0.18;
          if (r > 1) continue;
          const k = (best.y + yy) * WT + best.x + xx;
          isle.set.add(k);
          isle.tiles.set(
            k,
            xx === 0 && yy === 0
              ? T_TOWER
              : r > 0.76
                ? T_SAND
                : hash(xx + 80, yy + 80, seed + 37) < 0.3 && r > 0.35
                  ? T_FOREST
                  : T_GRASS
          );
        }
      if (isle.up) {
        for (const [k, t] of isle.tiles) tiles[k] = t;
        lands.push({
          id: 'tower',
          name: 'Tower of Aether',
          spr: 'town',
          size: 20,
          x: (best.x + 0.5) * TS,
          y: (best.y + 0.5) * TS,
          msg: 'The Tower of Aether. Its top is lost in the clouds.',
        });
      }
    }
  }
  // a port on the mainland coast nearest the isle, built later by Valemont's shipwrights
  let port = null;
  return { port, isle };
}
/* part of genLand */
function genLandCounts(opt, tiles, start, seen, castle, lands, isle, port) {
  if (isle) {
    const isW = t => t === T_DEEP || t === T_SHAL,
      wr = new Uint8Array(WT * HT),
      q = [];
    for (const k of isle.set) {
      const x = k % WT,
        y = (k / WT) | 0;
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const K = (y + dy) * WT + x + dx;
        if (!isle.set.has(K) && isW(tiles[K]) && !wr[K]) {
          wr[K] = 1;
          q.push(K);
        }
      }
    }
    while (q.length) {
      const k = q.shift(),
        x = k % WT,
        y = (k / WT) | 0;
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const X = x + dx,
          Y = y + dy;
        if (X < 0 || Y < 0 || X >= WT || Y >= HT) continue;
        const K = Y * WT + X;
        if (!wr[K] && !isle.set.has(K) && isW(tiles[K])) {
          wr[K] = 1;
          q.push(K);
        }
      }
    }
    // a pier on the coast east of Castle Valemont, running two tiles out over the water
    let bs = 1e9;
    const ref = castle || start;
    for (let k = 0; k < WT * HT; k++) {
      if (!seen[k] || (tiles[k] !== T_SAND && tiles[k] !== T_GRASS)) continue;
      const x = k % WT,
        y = (k / WT) | 0;
      if (castle && x <= castle.x + 4) continue;
      for (const [dx, dy, pen] of [
        [1, 0, 0],
        [0, 1, 3],
        [0, -1, 3],
        [-1, 0, 6],
      ]) {
        const c = [1, 2, 3].map(i => [x + dx * i, y + dy * i]);
        if (!c.every(([X, Y]) => X >= 0 && Y >= 0 && X < WT && Y < HT && isW(tiles[Y * WT + X]) && wr[Y * WT + X]))
          continue;
        const sc = Math.hypot(x - ref.x, (y - ref.y) * 1.5) + pen;
        if (sc < bs) {
          bs = sc;
          port = { x, y, dir: [dx, dy], pier: [c[0], c[1]], wx: c[2][0], wy: c[2][1] };
        }
      }
    }
    if (port && opt.port) {
      for (const [X, Y] of port.pier) tiles[Y * WT + X] = T_PORT;
      lands.push({
        id: 'port',
        name: 'Eastern Port',
        spr: 'town',
        size: 16,
        x: (port.pier[0][0] + 0.5) * TS,
        y: (port.pier[0][1] + 0.5) * TS,
        msg: 'The Eastern Port. Valemont’s ship rocks at the end of the pier.',
      });
    }
  }
  const counts = {};
  for (const t of tiles) counts[t] = (counts[t] || 0) + 1;
  return { counts, port };
}

const WSEED = 16,
  PAD = 160,
  PY = H / 2 + 7;
let WORLD = null,
  tex = null,
  tex2 = null,
  worldMini = null,
  castleMini = null;
const miniEl = $('mini'),
  mctx = miniEl.getContext('2d');
function drawMini() {
  const solo = !!(S.flags && S.flags.solo),
    hide = solo || miniOff;
  if (miniEl.hidden !== hide) miniEl.hidden = hide;
  if (miniX.hidden !== hide) miniX.hidden = hide;
  if (miniM.hidden !== (solo || !miniOff)) miniM.hidden = solo || !miniOff;
  if (hide) return;
  const castle = S.scene === 'castle';
  if (!castle) worldPicture();
  const base = castle ? castleMini : worldMini;
  if (!base) return;
  if (miniEl.width !== base.width || miniEl.height !== base.height) {
    miniEl.width = base.width;
    miniEl.height = base.height;
  }
  mctx.imageSmoothingEnabled = false;
  mctx.drawImage(base, 0, 0);
  const on = Math.floor(S.t * 4) % 2 === 0,
    sc = castle ? 3 : 1,
    px = castle ? S.cpos.x / CT : S.world.x / TS,
    py = castle ? S.cpos.y / CT : S.world.y / TS;
  const fog = castle && isFogMap();
  if (fog) mctx.drawImage(fogLayer(sc), 0, 0);
  if (castle) {
    mctx.fillStyle = '#86b4f2';
    const ff = fog ? fogArr(IM) : null;
    for (const n of NPCS) {
      if (n.when && !n.when()) continue;
      if (ff && !fogHas(ff, n.x, n.y)) continue;
      mctx.fillRect(n.x * sc + 1, n.y * sc + 1, 1, 1);
    }
  } else {
    for (const l of WORLD.lands) {
      mctx.fillStyle =
        l.id === 'peak'
          ? '#ff7a2a'
          : l.id === 'castle'
            ? '#ffffff'
            : l.id === 'mountain'
              ? '#bfefff'
              : l.id === 'delve'
                ? '#ffd34a'
                : l.id === 'arcanum'
                  ? '#b48cff'
                  : l.id === 'tower'
                    ? '#ffffff'
                    : l.id === 'port' || l.id === 'cdock'
                      ? '#c8a870'
                      : '#ff6a4a';
      mctx.fillRect(Math.floor(l.x / TS) - 1, Math.floor(l.y / TS) - 1, 3, 3);
    }
    if (stormOn()) {
      const I = WORLD.isle;
      mctx.fillStyle = 'rgba(90,96,120,.85)';
      for (let a = 0; a < 6.283; a += 0.12) {
        const x = Math.round(I.cx + 0.5 + Math.cos(a + S.t * 0.1) * STX),
          y = Math.round(I.cy + 0.5 + Math.sin(a + S.t * 0.1) * STY);
        mctx.fillRect(x, y, 2, 2);
      }
    }
    const bt = S.flags && S.flags.boat;
    if (bt && !bt.boarded && bt.x != null) {
      mctx.fillStyle = '#f0f0f0';
      mctx.fillRect(Math.floor(bt.x / TS) - 1, Math.floor(bt.y / TS), 2, 2);
    }
    const sh = S.flags && S.flags.ship;
    if (sh && !sh.boarded && sh.x != null) {
      mctx.fillStyle = '#86e0ff';
      mctx.fillRect(Math.floor(sh.x / TS) - 1, Math.floor(sh.y / TS), 3, 2);
    }
    const hz = S.flags && S.flags.horse;
    if (hz && hz.map && !hz.riding) {
      mctx.fillStyle = '#e8a860';
      mctx.fillRect(Math.floor(hz.map.x / TS) - 1, Math.floor(hz.map.y / TS) - 1, 2, 2);
      mctx.fillStyle = '#5a2a10';
      mctx.fillRect(Math.floor(hz.map.x / TS) - 1, Math.floor(hz.map.y / TS) - 2, 1, 1);
    }
  }
  mctx.fillStyle = on ? '#ffffff' : '#ff3a3a';
  mctx.fillRect(Math.round(px * sc) - 1, Math.round(py * sc) - 1, castle ? 3 : 2, castle ? 3 : 2);
}
const TILE_NAME = {
  [T_TOWER]: 'Tower of Aether',
  [T_ARC]: 'Castle Arcanum',
  [T_PORT]: 'Eastern Port',
  [T_DELVE]: 'Deepdelve Mine',
  [T_DEEP]: 'Open Sea',
  [T_SHAL]: 'Shallows',
  [T_MTN]: 'Mountains',
  [T_WALL]: 'Castle Wall',
  [T_HOUSE]: 'Valemont Village',
  [T_CAVE]: 'Frostfang Trail',
  [T_LAWN]: 'Castle Grounds',
  [T_ROAD]: 'Valemont Road',
  [T_SAND]: 'Coast',
  [T_GRASS]: 'Grasslands',
  [T_FOREST]: 'Forest',
  [T_HILLS]: 'Hills',
  [T_DESERT]: 'Desert',
  [T_ASH]: 'Ashlands',
  [T_SWAMP]: 'Croakmire Fen',
  [T_TOWN]: 'Thornwick',
  [T_CASTLE]: 'Castle Valemont',
};
const ENC = {
  [T_GRASS]: [
    ['thornhare'],
    ['thornhare', 'thornhare'],
    ['goblin', 'goblin'],
    ['goblin', 'thornhare', 'goblin'],
    ['slime'],
    ['goblin'],
  ],
  [T_FOREST]: [
    ['wolf'],
    ['wolf', 'wolf'],
    ['mandrake', 'slime'],
    ['bat', 'bat', 'bat'],
    ['mandrake'],
    ['wolf', 'mandrake'],
  ],
  [T_DESERT]: [['ray'], ['scorpion', 'scorpion'], ['ray', 'scorpion'], ['bat', 'bat'], ['scorpion']],
  [T_SAND]: [['ray'], ['thornhare', 'thornhare'], ['scorpion'], ['goblin', 'goblin', 'goblin']],
  [T_HILLS]: [['imp', 'imp'], ['goblin', 'imp', 'goblin'], ['imp'], ['ogre'], ['bat', 'imp', 'bat', 'imp']],
  [T_ASH]: [['salamander'], ['salamander', 'imp'], ['imp', 'imp', 'imp'], ['salamander', 'salamander']],
};
const RATE = { [T_SWAMP]: 1.3, [T_FOREST]: 1.4, [T_DESERT]: 1.2, [T_HILLS]: 1.2, [T_ASH]: 1.1 };
/* Later features draw their landmarks onto the world map texture after it's painted. Each feature's file adds its step
   here when it loads. The steps, in order: the homestead (v3.8), the isles' harbours (v3.9), the Storm Isles chasm
   (v3.21), the boardwalk to Coralhaven's pier (v3.23), the Sky Tree (v3.115) and the Wolf Den (v3.120). */
const WORLD_DRAW_STEPS = [];
/* what has to be put right in the game whenever the land changes: moving a boat left in the fen out to open water (v3.120) */
const WORLD_READY_STEPS = [];
/* (v3.269) The land is worked out at once, because the game needs it straight away. The picture of it takes much longer,
   so it's painted a few rows a frame (paintSome, from the main loop) while the title screen is up, or finished on the
   spot when something is about to show it (worldPicture). It depends only on the seed and two story events, so a map
   that's already right is never painted again. */
let worldKey = '', /* which land WORLD is */
  paintedKey = '', /* which land tex, tex2 and worldMini show */
  painting = null; /* { key, land, g }: the painting under way */
const WORLDS = new Map();
/* the land for these story flags, worked out the first time it's asked for */
function worldFor(flags) {
  const isle = !!(flags && flags.islandUp),
    port = !!(flags && flags.port),
    key = [isle, port, WORLD_GEN_STEPS.length].join();
  if (!WORLDS.has(key)) WORLDS.set(key, genWorld(WSEED, { isle, port }));
  return { key, land: WORLDS.get(key) };
}
function buildWorld() {
  const w = worldFor(S && S.flags);
  worldKey = w.key;
  WORLD = w.land;
  for (const step of WORLD_READY_STEPS) step();
}
/* paint for up to ms milliseconds, if the picture isn't of this land yet; says whether it's finished */
function paintSome(ms, key = worldKey, land = WORLD) {
  if (paintedKey === key || !land) return true;
  if (!painting || painting.key !== key) painting = { key, land, g: paintWorld() };
  const end = performance.now() + ms,
    now = WORLD;
  WORLD = land; /* the painters look at WORLD */
  try {
    do if (painting.g.next().done) {
        paintedKey = key;
        painting = null;
        return true;
      }
    while (performance.now() < end);
  } catch (e) {
    painting = null;
    throw e;
  } finally {
    WORLD = now;
  }
  return false;
}
/* call before showing the world map or the mini-map: finishes the picture if it isn't ready */
const worldPicture = () => paintSome(Infinity);
/* paint it all again: the phone threw the pictures away, or they're about to be compared */
function repaintWorld() {
  paintedKey = '';
  painting = null;
  worldPicture();
}
/* paint the whole map (two frames of it, for moving water and lava) and the mini-map, pausing after every row. The new
   pictures replace the old ones only when they're finished. */
function* paintWorld() {
  const { P, tw, th, isWater, hsh, TREE } = drawWorldSetup();
  function drawTile(c, tx, ty, fr) {
    const t = WORLD.at(tx, ty),
      X = (tx + P) * TS,
      Y = (ty + P) * TS,
      r = k => hsh(tx, ty, k);
    const f = (col, x, y, w = 1, h = 1) => {
      c.fillStyle = col;
      c.fillRect(X + x, Y + y, w, h);
    };
    const grass = () => {
      f('#48a838', 0, 0, 16, 16);
      for (let k = 0; k < 4; k++) {
        const x = 1 + ((r(k) * 12) | 0),
          y = 1 + ((r(k + 4) * 12) | 0);
        f('#2f7c24', x, y);
        f('#2f7c24', x + 2, y);
        f('#2f7c24', x + 1, y + 1);
      }
      for (let k = 0; k < 2; k++) f('#70c850', (r(k + 9) * 14) | 0, (r(k + 11) * 15) | 0, 2, 1);
    };
    switch (t) {
      case T_DEEP:
      case T_SHAL: {
        drawWorldShal(isWater, tx, ty, fr, t, r, f);
        break;
      }
      case T_SAND:
        f('#e8d090', 0, 0, 16, 16);
        for (let k = 0; k < 5; k++) f(k % 2 ? '#d0b070' : '#f8e8b0', (r(k) * 15) | 0, (r(k + 6) * 15) | 0);
        break;
      case T_GRASS:
      case T_TOWN:
      case T_CASTLE:
        grass();
        break;
      case T_FOREST:
        drawWorldForest(TREE, f);
        break;
      case T_HILLS:
        drawWorldHills(f, grass);
        break;
      case 26: {
        drawWorldPond(fr, r, f);
        break;
      }
      case 27: {
        drawWorldPondDock(f);
        break;
      }
      case 25:
      case T_MTN:
      case T_CAVE:
        drawWorldCave(f);
        break;
      case 24: {
        drawWorldRabbitHole(r, f);
        break;
      }
      case 22:
      case 23:
        grass();
        break;
      case T_SWAMP: {
        drawWorldSwamp(fr, r, f);
        break;
      }
      case T_DESERT:
        drawWorldDesert(r, f);
        break;
      case T_DELVE:
        drawWorldDelve(fr, f);
        break;
      case T_ARC:
      case T_TOWER:
        grass();
        break;
      case T_PORT: {
        drawWorldPort(tx, ty, fr, r, f);
        break;
      }
      case T_LAWN:
        grass();
        break;
      case T_ROAD:
        f('#c8a870', 0, 0, 16, 16);
        for (let k = 0; k < 5; k++)
          f(k % 2 ? '#a88a58' : '#dcc08a', (r(k) * 15) | 0, (r(k + 6) * 15) | 0, k % 3 ? 1 : 2, 1);
        break;
      case T_WALL: {
        drawWorldWall(tx, ty, f);
        break;
      }
      case T_HOUSE: {
        drawWorldHouse(r, f, grass);
        break;
      }
      case T_ASH:
      case T_PEAK:
        drawWorldPeak(fr, r, f);
        break;
    }
  }
  function drawLandmarks(c, fr) {
    const at = drawWorldLandmarkHelpers(P, c, fr);
    drawWorldVillages(P, fr, at);
  }
  yield* drawWorldTexture(P, tw, th, isWater, drawTile, drawLandmarks);
  for (const step of WORLD_DRAW_STEPS) step();
}
/* part of paintWorld */
function drawWorldSetup() {
  const P = PAD / TS,
    TW = WT + P * 2,
    TH = HT + P * 2;
  const isWater = t => t === T_DEEP || t === T_SHAL;
  const hsh = (x, y, k) => {
    let n = Math.imul(x + 999, 73856093) ^ Math.imul(y + 999, 19349663) ^ Math.imul(k, 83492791);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  };
  const TREE = ['..xxxx..', '.xhhxxx.', 'xhhxxxxx', 'xhxxxxxx', 'xxxxxxxd', '.xxxxxd.', '..dddd..'];
  return { P, tw: TW * TS, th: TH * TS, isWater, hsh, TREE };
}
/* part of paintWorld */
function drawWorldShal(isWater, tx, ty, fr, t, r, f) {
  const deep = t === T_DEEP;
  f(deep ? '#2048b8' : '#3068d8', 0, 0, 16, 16);
  for (let k = 0; k < 3; k++) {
    const x = ((r(k) * 11) | 0) + (fr ? 2 : 0),
      y = 2 + ((r(k + 5) * 12) | 0);
    f(deep ? '#4878e0' : '#68a0f0', x, y, 4, 1);
    f(deep ? '#4878e0' : '#68a0f0', x + 1, y - 1, 2, 1);
  }
  if (r(9) < 0.3) f('#c8e0ff', ((r(10) * 14) | 0) + (fr ? 1 : 0), (r(11) * 15) | 0);
  const N = isWater(WORLD.at(tx, ty - 1)),
    Sx = isWater(WORLD.at(tx, ty + 1)),
    Wx = isWater(WORLD.at(tx - 1, ty)),
    E = isWater(WORLD.at(tx + 1, ty));
  const foam = (x, y, w, h, horiz) => {
    for (let i = 0; i < (horiz ? w : h); i++) {
      if (((i + (fr ? 1 : 0)) >> 1) % 2) continue;
      horiz ? f('#e8f6ff', x + i, y) : f('#e8f6ff', x, y + i);
    }
  };
  if (!N) {
    f('#90c8f8', 0, 0, 16, 2);
    foam(0, 0, 16, 1, true);
  }
  if (!Sx) {
    f('#90c8f8', 0, 14, 16, 2);
    foam(0, 15, 16, 1, true);
  }
  if (!Wx) {
    f('#90c8f8', 0, 0, 2, 16);
    foam(0, 0, 1, 16, false);
  }
  if (!E) {
    f('#90c8f8', 14, 0, 2, 16);
    foam(15, 0, 1, 16, false);
  }
}
/* part of paintWorld */
function drawWorldForest(TREE, f) {
  f('#14421a', 0, 0, 16, 16);
  for (const [ox, oy] of [
    [0, 0],
    [8, 0],
    [-4, 8],
    [4, 8],
    [12, 8],
  ])
    for (let j = 0; j < 7; j++)
      for (let i = 0; i < 8; i++) {
        const ch = TREE[j][i],
          x = ox + i,
          y = oy + j + 1;
        if (ch === '.' || x < 0 || x > 15 || y > 15) continue;
        f(ch === 'h' ? '#4aa040' : ch === 'd' ? '#174d1e' : '#2a7a2e', x, y);
      }
}
/* part of paintWorld */
function drawWorldHills(f, grass) {
  grass();
  for (const [ox, oy, s] of [
    [1, 5, 1],
    [8, 8, 0.85],
  ]) {
    const rows = [2, 4, 5, 6, 6, 6];
    for (let yy = 0; yy < 6; yy++) {
      const half = Math.round(rows[yy] * s);
      f(yy === 5 ? '#226a26' : '#3c9a34', ox + 6 - half, oy + yy, half * 2, 1);
      if (yy < 3) f('#68c050', ox + 6 - half, oy + yy, Math.max(1, half - 1), 1);
    }
  }
}
/* part of paintWorld */
function drawWorldPond(fr, r, f) {
  f('#3e7e86', 0, 0, 16, 16);
  f('#4a8e92', 0, 0, 16, 1);
  for (let k = 0; k < 3; k++) {
    const x = (r(k + 80) * 12) | 0,
      y = 2 + ((r(k + 83) * 11) | 0);
    f(fr ? '#6aaeaa' : '#5a9e9e', x + (fr ? 1 : 0), y, 3, 1);
  }
  if (r(86) < 0.45) {
    const x = 2 + ((r(87) * 10) | 0),
      y = 3 + ((r(88) * 9) | 0);
    f('#4a9a3a', x, y, 3, 2);
    f('#3e7e86', x + 1, y, 1, 1);
    if (r(89) < 0.4) f('#f0a0c0', x, y);
  }
}
/* part of paintWorld */
function drawWorldPondDock(f) {
  f('#48a838', 0, 0, 16, 16);
  f('#3e7e86', 0, 9, 16, 7);
  f('#4a8e92', 0, 9, 16, 1);
  f('#5a3a1e', 3, 4, 10, 12);
  f('#8a5a2a', 4, 4, 8, 12);
  for (let y = 5; y < 16; y += 3) f('#6a4424', 4, y, 8, 1);
  f('#3a2410', 4, 14, 1, 2);
  f('#3a2410', 11, 14, 1, 2);
}
/* part of paintWorld */
function drawWorldCave(f) {
  f('#9a7448', 0, 0, 16, 16);
  for (const [ax, ay, hh] of [
    [5, 1, 14],
    [11, 5, 10],
  ])
    for (let yy = 0; yy < hh; yy++) {
      const half = Math.round(yy * 0.55 + 0.5),
        y = ay + yy;
      if (y > 15) break;
      f('#c8a070', ax - half, y, half, 1);
      f('#7a5432', ax, y, half + 1, 1);
      f('#3e2814', ax - half, y);
      f('#3e2814', ax + half, y);
      if (yy === 0) f('#3e2814', ax, y);
    }
  f('#5a3c20', 4, 9, 1, 3);
  f('#5a3c20', 11, 11, 1, 2);
}
/* part of paintWorld */
function drawWorldRabbitHole(r, f) {
  f('#48a838', 0, 0, 16, 16);
  for (let k = 0; k < 4; k++) f('#5ab848', (r(k + 70) * 14) | 0, (r(k + 74) * 14) | 0, 2, 1);
  f('#6a4a2a', 2, 6, 12, 8);
  f('#8a6a42', 1, 7, 14, 6);
  f('#9a7a4e', 3, 6, 10, 2);
  f('#3a2410', 4, 8, 8, 5);
  f('#1a0e06', 5, 9, 6, 4);
  f('#000000', 6, 10, 4, 3);
  f('#7a5a36', 2, 13, 12, 1);
  f('#5a3a1a', 13, 1, 1, 7);
  f('#c8a868', 11, 1, 5, 3);
  f('#8a6a42', 12, 2, 3, 1);
  f('#ff9a2a', 1, 11, 1, 3);
  f('#ff9a2a', 2, 12, 1, 1);
  f('#4aa040', 1, 9, 1, 2);
  f('#5ab848', 0, 10, 1, 1);
}
/* part of paintWorld */
function drawWorldSwamp(fr, r, f) {
  f('#4a5a2c', 0, 0, 16, 16);
  for (let k = 0; k < 3; k++) f('#3e4a22', (r(k + 40) * 13) | 0, (r(k + 43) * 14) | 0, 3 + ((r(k + 46) * 3) | 0), 2);
  for (let k = 0; k < 3; k++) f('#5e7234', (r(k + 50) * 14) | 0, (r(k + 53) * 15) | 0, 2, 1);
  if (r(20) < 0.75) {
    const px = 1 + ((r(21) * 7) | 0),
      py = 2 + ((r(22) * 8) | 0),
      pw = 5 + ((r(23) * 3) | 0);
    f('#2e4a3a', px, py, pw, 3);
    f('#2e4a3a', px + 1, py - 1, pw - 2, 1);
    f('#2e4a3a', px + 1, py + 3, pw - 2, 1);
    f('#4e7a5a', px + 1 + (fr ? 1 : 0), py, 2, 1);
    if (r(24) < 0.55) {
      f('#5aa040', px + pw - 3, py + 1, 3, 2);
      f('#2e4a3a', px + pw - 2, py + 1, 1, 1);
      if (r(26) < 0.3) f('#f0a0c0', px + pw - 3, py + 1);
    }
    if (fr && r(25) < 0.7) f('#9ac8aa', px + 2, py + 1);
    else if (!fr && r(25) > 0.4) f('#9ac8aa', px + 3, py + 2);
  }
  for (let k = 0; k < 2; k++)
    if (r(30 + k) < 0.8) {
      const x = 1 + ((r(32 + k) * 13) | 0),
        y = 6 + ((r(34 + k) * 6) | 0);
      f('#7a9a3a', x, y, 1, 5);
      f('#5a7a2a', x + 1, y + 1, 1, 4);
      f('#6a4224', x, y - 2, 1, 2);
      if (r(36 + k) < 0.5) {
        f('#7a9a3a', x + 2, y + 2, 1, 3);
        f('#6a4224', x + 2, y, 1, 2);
      }
    }
}
/* part of paintWorld */
function drawWorldDesert(r, f) {
  f('#e0bc68', 0, 0, 16, 16);
  for (let k = 0; k < 2; k++) {
    const y = 3 + k * 7 + ((r(k) * 3) | 0);
    for (let x = 0; x < 16; x++) {
      const yy = y + Math.round(Math.sin((x + r(k + 3) * 8) * 0.5));
      f('#c49a48', x, yy);
      if (x % 3 === 0) f('#f0d890', x, yy - 1);
    }
  }
}
/* part of paintWorld */
function drawWorldDelve(fr, f) {
  f('#e8d090', 0, 0, 16, 16);
  f('#d0b070', 2, 13, 3, 1);
  f('#2a1e16', 3, 5, 10, 11);
  f('#120c08', 4, 6, 8, 10);
  f('#7a5a34', 2, 4, 12, 2);
  f('#7a5a34', 2, 4, 2, 12);
  f('#7a5a34', 12, 4, 2, 12);
  f('#a07a48', 2, 4, 12, 1);
  f('#5a3a1e', 6, 9, 4, 1);
  f('#5a3a1e', 6, 12, 4, 1);
  f(fr ? '#fff3c4' : '#ffd34a', 7, 1, 2, 2);
  f('#5a3a24', 7, 3, 2, 1);
}
/* part of paintWorld */
function drawWorldPort(tx, ty, fr, r, f) {
  f('#3068d8', 0, 0, 16, 16);
  f('#68a0f0', (r(1) * 10) | 0, (r(2) * 14) | 0, 4, 1);
  const DK = dockAt(tx, ty),
    hz = !DK || DK.dir[1] === 0;
  if (hz) {
    f('#3a2418', 0, 3, 16, 10);
    for (let x = 0; x < 16; x += 4) {
      f('#a07a48', x, 4, 3, 8);
      f('#c8985a', x, 4, 3, 1);
    }
    f('#5a3a1e', 1, 13, 2, 3);
    f('#5a3a1e', 13, 13, 2, 3);
    f('#90c8f8', 0, 15, 16, 1);
  } else {
    f('#3a2418', 3, 0, 10, 16);
    for (let y = 0; y < 16; y += 4) {
      f('#a07a48', 4, y, 8, 3);
      f('#c8985a', 4, y, 8, 1);
    }
    f('#5a3a1e', 1, 1, 2, 3);
    f('#5a3a1e', 13, 1, 2, 3);
    f('#5a3a1e', 1, 12, 2, 3);
    f('#5a3a1e', 13, 12, 2, 3);
  }
  if (DK && DK.pier[1][0] === tx && DK.pier[1][1] === ty) {
    f('#5a3a1e', hz ? 13 : 12, hz ? 0 : 13, 2, hz ? 4 : 3);
    f(fr ? '#fff3c4' : '#ffd34a', hz ? 12 : 11, hz ? 0 : 12, 4, 2);
  }
}
/* part of paintWorld */
function drawWorldWall(tx, ty, f) {
  f('#7a7a8a', 0, 0, 16, 16);
  for (let row = 0; row < 4; row++) {
    const y = row * 4 + 3;
    f('#55556a', 0, y, 16, 1);
    const off = row % 2 ? 4 : 0;
    f('#55556a', off + 3, y - 3, 1, 3);
    f('#55556a', off + 11, y - 3, 1, 3);
  }
  f('#a8a8b8', 0, 0, 16, 1);
  const W2 = q => q === T_WALL;
  if (!W2(WORLD.at(tx, ty - 1))) {
    f('#5a5a6a', 0, 0, 16, 3);
    for (let x = 0; x < 16; x += 4) f('#b8b8c8', x, 0, 2, 2);
  }
  if (!W2(WORLD.at(tx, ty + 1))) f('#44444f', 0, 14, 16, 2);
}
/* part of paintWorld */
function drawWorldHouse(r, f, grass) {
  grass();
  const roof = ['#c83c28', '#3858c0', '#7a48b0', '#3e8a46'][(r(1) * 4) | 0];
  f('#3a2418', 2, 5, 13, 10);
  f('#f0e0b8', 3, 7, 11, 7);
  f(roof, 1, 2, 15, 4);
  f('#00000033', 1, 5, 15, 1);
  f('#5a3a24', 7, 10, 2, 4);
  f('#7ab0e0', 4, 8, 2, 2);
  f('#7ab0e0', 11, 8, 2, 2);
}
/* part of paintWorld */
function drawWorldPeak(fr, r, f) {
  f('#5a4640', 0, 0, 16, 16);
  f('#6e5850', (r(1) * 14) | 0, (r(2) * 14) | 0, 2, 1);
  if (r(3) < 0.45) {
    const x = (r(4) * 12) | 0,
      y = (r(5) * 13) | 0;
    f('#d8541c', x, y, 3, 1);
    f('#d8541c', x + 2, y + 1, 2, 1);
    f(fr ? '#ffb03a' : '#ff7a2a', x + 1, y);
  }
}
/* part of paintWorld */
function drawWorldLandmarkHelpers(P, c, fr) {
  const at = (x, y, draw) => {
    const f = (col, a, b, w = 1, h = 1) => {
      c.fillStyle = col;
      c.fillRect(x + a, y + b, w, h);
    };
    draw(f);
  };
  const pk = WORLD.lands[0],
    px = Math.round(pk.x / TS - 0.5),
    py = Math.round(pk.y / TS - 0.5);
  at((px - 1 + P) * TS, (py - 1 + P) * TS, f => {
    for (let yy = 0; yy < 32; yy++) {
      const half = Math.min(24, Math.round(7 + yy * 0.56));
      f('#7a5a48', 24 - half, yy, half, 1);
      f('#4a3028', 24, yy, half, 1);
      f('#24140c', 24 - half, yy);
      f('#24140c', 23 + half, yy);
    }
    f('#24140c', 16, 0, 16, 3);
    f('#ff7a2a', 18, 0, 12, 2);
    f(fr ? '#fff3c4' : '#ffd34a', 21, 0, 6, 1);
    for (const [x, y, h] of [
      [20, 3, 9],
      [26, 4, 7],
      [23, 6, 11],
    ]) {
      f('#d8541c', x, y, 1, h);
      f(fr ? '#ffb03a' : '#ff7a2a', x, y + (fr ? 2 : 5), 1, 2);
    }
  });
  if (WORLD.town)
    at((WORLD.town.x + P) * TS, (WORLD.town.y + P) * TS, f => {
      const house = (x, y) => {
        f('#3a2418', x - 1, y + 2, 9, 6);
        f('#f0e0b8', x, y + 3, 7, 5);
        f('#c83c28', x - 1, y, 9, 3);
        f('#8a2418', x - 1, y + 2, 9, 1);
        f('#5a3a24', x + 3, y + 5, 1, 3);
        f('#7ab0e0', x + 1, y + 4, 1, 1);
      };
      house(1, 1);
      house(8, 6);
      f('#2a7a2e', 10, 0, 4, 3);
      f('#4aa040', 10, 0, 2, 1);
      f('#5a3a24', 11, 3, 1, 2);
      f('#c8b07a', 0, 13, 16, 2);
    });
  if (WORLD.cave)
    at((WORLD.cave.x + P) * TS, (WORLD.cave.y + P) * TS, f => {
      /* v3.247.6: Frostfang's way in is a trail: switchbacks with stone steps climbing to a notch in the rock, a signpost and a cairn */
      const T = '#f0dcae',
        E = '#5b3b1f',
        St = '#c4a46e',
        R = '#6e6e7a',
        RL = '#9a9aa6',
        RD = '#4a4a54';
      /* grey crags either side, the notch between them at the top */ for (const [x, y, w, h] of [
        [0, 0, 5, 6],
        [0, 6, 3, 4],
        [11, 0, 5, 5],
        [13, 5, 3, 4],
      ])
        f(R, x, y, w, h);
      for (const [x, y, w] of [
        [1, 0, 3],
        [0, 6, 2],
        [12, 0, 3],
        [13, 5, 2],
      ])
        f(RL, x, y, w, 1);
      f(RD, 4, 1, 1, 5);
      f(RD, 11, 1, 1, 4);
      f(RD, 2, 9, 1, 1);
      const P = [
        [7, 13, 3, 3],
        [4, 11, 5, 2],
        [3, 10, 3, 2],
        [4, 8, 8, 2],
        [10, 7, 3, 2],
        [6, 5, 6, 2],
        [6, 3, 3, 2],
        [7, 0, 2, 3],
      ];
      for (const [x, y, w, h] of P) f(E, x - 1, y - (y ? 1 : 0), w + 2, h + (y ? 2 : 1));
      for (const [x, y, w, h] of P) f(T, x, y, w, h);
      for (const [x, y, w] of [
        [7, 14, 3],
        [4, 11, 3],
        [6, 8, 3],
        [10, 7, 2],
        [7, 5, 3],
        [6, 3, 2],
      ])
        f(St, x, y, w, 1);
      f('#3b2b1b', 7, 0, 2, 1);
      /* signpost */ f('#5a3a1e', 13, 11, 1, 5);
      f('#8a5a2e', 11, 10, 5, 2);
      f('#c08a50', 11, 10, 5, 1);
      f('#3a2410', 12, 11, 3, 1);
      /* cairn */ f('#7a7a84', 0, 14, 4, 2);
      f('#9a9aa4', 1, 13, 2, 1);
      f('#c8c8d0', 1, 12, 1, 1);
      f('#5a5a64', 0, 15, 4, 1);
    });
  return at;
}
/* part of paintWorld */
function drawWorldVillages(P, fr, at) {
  for (const V of [WORLD.village, WORLD.village2].filter(Boolean))
    at((V.x + P) * TS, (V.y + P) * TS, f => {
      const house = (x, y, roof, dark) => {
        f('#3a2418', x - 1, y + 2, 9, 6);
        f('#f0e0b8', x, y + 3, 7, 5);
        f(roof, x - 1, y, 9, 3);
        f(dark, x - 1, y + 2, 9, 1);
        f('#5a3a24', x + 3, y + 5, 1, 3);
      };
      house(1, 0, '#3858c0', '#24348a');
      house(8, 1, '#7a48b0', '#46286e');
      house(4, 7, '#a8402a', '#6e2418');
      f('#c8b07a', 0, 14, 16, 2);
    });
  if (WORLD.castle)
    at((WORLD.castle.x + P) * TS - 8, (WORLD.castle.y + P) * TS - 16, f => {
      f('#3a3a48', 3, 9, 26, 23);
      f('#a8a8b8', 4, 10, 24, 21);
      f('#8a8a9a', 4, 10, 24, 2);
      for (let x = 4; x < 28; x += 4) f('#a8a8b8', x, 8, 2, 2);
      for (const x of [0, 24]) {
        f('#3a3a48', x, 5, 8, 27);
        f('#b8b8c8', x + 1, 6, 6, 25);
        f('#787888', x + 5, 6, 2, 25);
        f('#3858c0', x - 1, 1, 10, 5);
        f('#6888e8', x, 1, 4, 2);
        f('#24348a', x - 1, 5, 10, 1);
      }
      f('#3a3a48', 11, 0, 10, 14);
      f('#b8b8c8', 12, 1, 8, 12);
      f('#3858c0', 10, -1, 12, 3);
      f('#e84040', 16, -6, 1, 5);
      f('#e84040', 17, -6, 3, 2);
      f('#2a2a34', 13, 22, 6, 10);
      f('#5a4a3a', 14, 23, 4, 9);
      f('#ffd34a', 15, 5, 2, 3);
    });
  if (WORLD.valley) {
    const V = WORLD.valley;
    at((V.x + P) * TS - 4, (V.y - 1 + P) * TS - 14, f => {
      f('#2a1a4a', 2, 10, 20, 20);
      f('#8a7ab8', 3, 11, 18, 18);
      f('#6a5a98', 3, 11, 18, 2);
      for (let x = 3; x < 21; x += 4) f('#8a7ab8', x, 8, 2, 3);
      for (const x of [0, 16]) {
        f('#2a1a4a', x, 4, 8, 26);
        f('#a89ad8', x + 1, 5, 6, 24);
        f('#6a5a98', x + 5, 5, 2, 24);
        f('#6a48b0', x - 1, 0, 10, 5);
        f('#b48cff', x, 0, 4, 2);
      }
      f('#2a1a4a', 9, -4, 6, 20);
      f('#c8b8f0', 10, -3, 4, 18);
      f('#6a48b0', 8, -8, 8, 5);
      f('#b48cff', 9, -8, 3, 2);
      f(fr ? '#fff3c4' : '#ffd34a', 11, -12, 2, 4);
      f('#1e1a2a', 10, 22, 4, 8);
      f('#86e0ff', 11, 2, 2, 3);
    });
    at((V.x - 2 + P) * TS, (V.y + 1 + P) * TS, f => {
      const house = (x, y, roof, dark) => {
        f('#3a2418', x - 1, y + 2, 9, 6);
        f('#f0e0b8', x, y + 3, 7, 5);
        f(roof, x - 1, y, 9, 3);
        f(dark, x - 1, y + 2, 9, 1);
        f('#5a3a24', x + 3, y + 5, 1, 3);
      };
      house(1, 1, '#6a48b0', '#46286e');
      house(8, 6, '#3a5ab0', '#24348a');
      f(fr ? '#fff3c4' : '#ffd34a', 12, 1, 2, 2);
    });
  }
  if (WORLD.isle && WORLD.isle.up) {
    const I = WORLD.isle;
    at((I.cx + P) * TS, (I.cy + P) * TS - 44, f => towerArt(f, fr));
  }
}
/* part of paintWorld */
function* drawWorldTexture(P, tw, th, isWater, drawTile, drawLandmarks) {
  const canvas = (w, h) => {
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    cv.addEventListener('contextrestored', () => setTimeout(repaintLost, 30)); /* the phone wiped it: see core/1310 */
    return cv;
  };
  const a = canvas(tw, th),
    b = canvas(tw, th),
    mini = canvas(WT, HT);
  const c = a.getContext('2d');
  c.fillStyle = '#2048b8';
  c.fillRect(0, 0, tw, th);
  for (let ty = -P; ty < HT + P; ty++) {
    for (let tx = -P; tx < WT + P; tx++) drawTile(c, tx, ty, 0);
    yield;
  }
  drawLandmarks(c, 0);
  const c2 = b.getContext('2d');
  c2.drawImage(a, 0, 0);
  for (let ty = -P; ty < HT + P; ty++) {
    for (let tx = -P; tx < WT + P; tx++) {
      const t = WORLD.at(tx, ty);
      if (isWater(t) || t === T_ASH || t === T_PEAK || t === T_DELVE || t === T_SWAMP) drawTile(c2, tx, ty, 1);
    }
    yield;
  }
  drawLandmarks(c2, 1);
  const MC = {
    [T_DEEP]: '#1a3a9a',
    [T_SHAL]: '#3068d8',
    [T_SAND]: '#e8d090',
    [T_GRASS]: '#48a838',
    [T_FOREST]: '#1d5a24',
    [T_HILLS]: '#7ab04a',
    [T_MTN]: '#8a6a48',
    [T_DESERT]: '#e0bc68',
    [T_ASH]: '#5a4640',
    [T_SWAMP]: '#5a7a3a',
    22: '#ffd34a',
    23: '#2e7a24',
    24: '#8a6a42',
    25: '#2a1e14',
    26: '#3e8a8a',
    27: '#8a5a2a',
    [T_PEAK]: '#ff7a2a',
    [T_TOWN]: '#ff6a4a',
    [T_CASTLE]: '#ffffff',
    [T_WALL]: '#d0d0d8',
    [T_ROAD]: '#c8a870',
    [T_HOUSE]: '#c84a2a',
    [T_LAWN]: '#5ab848',
    [T_CAVE]: '#e8f0ff',
    [T_DELVE]: '#ffd34a',
    [T_TOWER]: '#ffffff',
    [T_ARC]: '#b48cff',
    [T_PORT]: '#a07a48',
  };
  const mc = mini.getContext('2d');
  for (let y = 0; y < HT; y++)
    for (let x = 0; x < WT; x++) {
      mc.fillStyle = MC[WORLD.at(x, y)] || '#000';
      mc.fillRect(x, y, 1, 1);
    }
  tex = a;
  tex2 = b;
  worldMini = mini;
}
const tileAt = (x, y) => WORLD.at(Math.floor(x / TS), Math.floor(y / TS));
const walkable = (x, y) => !BLOCKED.has(tileAt(x, y)) && !bloodShut(x, y);
function mapRender(dt) {
  const w = S.world,
    T = Math.floor(S.t * 1.6) % 2 ? tex2 : tex;
  const Z = S.zoom || 1;
  ctx.fillStyle = '#2048b8';
  ctx.fillRect(W / 2 - (Z * W) / 2, H / 2 - (Z * H) / 2, W * Z, H * Z);
  ctx.drawImage(
    T,
    Math.round(w.x - (Z * W) / 2) + PAD,
    Math.round(w.y - (Z * H) / 2) + PAD,
    W * Z,
    H * Z,
    W / 2 - (Z * W) / 2,
    H / 2 - (Z * H) / 2,
    W * Z,
    H * Z
  );
  drawSchools();
  drawParkedShip();
  drawParkedBoat();
  drawStorm(dt, false);
  drawWalker();
  drawTowerFront();
  drawStorm(dt, true);
}
function towerArt(f, fr) {
  f('#5a6a8a', 1, 6, 14, 54);
  f('#e8e8f0', 2, 6, 12, 54);
  f('#c8c8d8', 10, 6, 4, 54);
  for (let y = 12; y < 58; y += 9) {
    f('#86e0ff', 2, y, 12, 1);
    f('#3a4a6a', 6, y + 3, 3, 4);
  }
  f('#5a6a8a', 3, 0, 10, 7);
  f('#ffffff', 4, 1, 8, 5);
  f(fr ? '#fff6c0' : '#ffe14a', 7, -4, 2, 4);
  f('#1e1a2a', 6, 52, 4, 8);
}
const TOWER_SPR = [0, 1].map(fr => {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 64;
  const x = c.getContext('2d');
  towerArt((col, a, b, w = 1, h = 1) => {
    x.fillStyle = col;
    x.fillRect(a, b + 4, w, h);
  }, fr);
  return c;
});
function drawTowerFront() {
  const I = WORLD && WORLD.isle,
    w = S.world;
  if (!I || !I.up || w.camping || S.isleView) return;
  if (w.y >= I.cy * TS + 4 || Math.abs(w.x - (I.cx + 0.5) * TS) > TS * 1.5 || w.y < I.cy * TS - 70) return;
  if ((S.flags.ship && S.flags.ship.boarded) || (S.flags.boat && S.flags.boat.boarded)) return;
  ctx.drawImage(
    TOWER_SPR[Math.floor(S.t * 1.6) % 2],
    Math.round(I.cx * TS - w.x + W / 2),
    Math.round(I.cy * TS - 48 - w.y + H / 2)
  );
  const lead = S.heroes.find(h => !h.ko) || S.heroes[0],
    bob = w.moving && Math.floor(w.walkT * 8) % 2 ? 1 : 0;
  ctx.globalAlpha = 0.35;
  drawSprite(ctx, heroSpr(lead), W / 2, PY - bob, { flip: w.face > 0 });
  ctx.globalAlpha = 1;
}
function drawWalker() {
  const w = S.world;
  if (w.camping || S.isleView) return;
  {
    const bt = S.flags && S.flags.boat;
    if (bt && bt.boarded) {
      drawBoat(ctx, W / 2, PY + 3 + Math.round(Math.sin(S.t * 2)), w.face < 0);
      return;
    }
  }
  {
    const sh = S.flags && S.flags.ship;
    if (sh && sh.boarded) {
      const b = Math.round(Math.sin(S.t * 2.2) * 1.5);
      ctx.fillStyle = 'rgba(0,0,0,.22)';
      ell(ctx, W / 2, PY + 3, 11, 2.2);
      drawShip(ctx, W / 2, PY - 9 + b, 1, w.face < 0, true);
      return;
    }
  }
  const lead = S.heroes.find(h => !h.ko) || S.heroes[0];
  const bob = w.moving && Math.floor(w.walkT * 8) % 2 ? 1 : 0;
  if (tileAt(w.x, w.y) === T_FOREST) {
    /* deep in the trees: only head and shoulders show above the canopy */
    const cut = PY - 6;
    ctx.save();
    ctx.beginPath();
    ctx.rect(W / 2 - 14, cut - 30, 28, 30);
    ctx.clip();
    drawSprite(ctx, heroSpr(lead), W / 2, PY - bob, { flip: w.face > 0 });
    ctx.restore();
    const sw = w.moving ? Math.round(Math.sin(w.walkT * 9)) : 0,
      L = [1, 2, 1, 2, 2, 1, 0, 1, 2, 1, 0, 1, 2, 2, 1, 2, 1];
    for (let i = 0; i < 17; i++) {
      const x = W / 2 - 8 + i + (i % 3 === 0 ? sw : 0),
        hgt = L[i];
      ctx.fillStyle = '#174d1e';
      ctx.fillRect(x, cut, 1, 2);
      if (hgt) {
        ctx.fillStyle = i % 4 === 1 ? '#4aa040' : '#2a7a2e';
        ctx.fillRect(x, cut - hgt, 1, hgt);
      }
    }
    ctx.fillStyle = '#4aa040';
    for (const i of [1, 4, 12, 15]) ctx.fillRect(W / 2 - 8 + i + (i % 2 ? sw : 0), cut - L[i] - 1, 1, 1);
  } else if (tileAt(w.x, w.y) === T_SWAMP) {
    /* v3.138.1: wading through the fen: shins in murky water, reeds around the knees */
    const cut = PY - 3;
    ctx.save();
    ctx.beginPath();
    ctx.rect(W / 2 - 14, cut - 30, 28, 30);
    ctx.clip();
    drawSprite(ctx, heroSpr(lead), W / 2, PY - bob, { flip: w.face > 0 });
    ctx.restore();
    const ph = S.t * 3,
      rip = w.moving ? (S.t * 2) % 1 : (S.t * 0.6) % 1;
    ctx.fillStyle = '#3a5a32';
    ctx.fillRect(W / 2 - 7, cut, 15, 2);
    ctx.fillStyle = '#4a6e3e';
    ctx.fillRect(W / 2 - 6, cut, 13, 1);
    ctx.fillStyle = `rgba(200,224,170,${(0.55 * (1 - rip)).toFixed(2)})`;
    const rw = Math.round(5 + rip * 5);
    ctx.fillRect(W / 2 - rw, cut + 1, 2, 1);
    ctx.fillRect(W / 2 + rw - 1, cut + 1, 2, 1);
    ctx.fillRect(W / 2 - rw + 2, cut, rw * 2 - 4, 0);
    const sw = w.moving ? Math.round(Math.sin(w.walkT * 9)) : Math.round(Math.sin(ph) * 0.6);
    for (const [i, hg, c] of [
      [-8, 5, '#6a8a3a'],
      [-6, 3, '#8aa84a'],
      [-5, 6, '#5a7a32'],
      [5, 4, '#8aa84a'],
      [6, 6, '#6a8a3a'],
      [8, 3, '#5a7a32'],
    ]) {
      const x = W / 2 + i,
        top = cut - hg + 1;
      ctx.fillStyle = c;
      ctx.fillRect(x + (hg > 4 ? sw : 0), top, 1, Math.ceil(hg / 2));
      ctx.fillRect(x, top + Math.ceil(hg / 2), 1, Math.floor(hg / 2) + 1);
    }
    ctx.fillStyle = '#8a5a2a';
    ctx.fillRect(W / 2 - 5 + sw, cut - 6, 1, 2);
    ctx.fillRect(W / 2 + 6 + sw, cut - 6, 1, 2);
  } else {
    ctx.fillStyle = 'rgba(0,0,0,.3)';
    ell(ctx, W / 2, PY, 5, 1.5);
    drawSprite(ctx, heroSpr(lead), W / 2, PY - bob, { flip: w.face > 0 });
  }
}
const keys = {};
let steer = null,
  steerId = null;
const MOVE_KEYS = ['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'];
addEventListener('keydown', e => {
  if (
    (S.scene !== 'map' && S.scene !== 'castle') ||
    (e.target.closest && e.target.closest('.sheet:not([hidden]),select'))
  )
    return;
  const k = e.key.toLowerCase();
  if (MOVE_KEYS.includes(k)) {
    keys[k] = true;
    e.preventDefault();
  }
});
addEventListener('keyup', e => {
  keys[e.key.toLowerCase()] = false;
});
addEventListener('blur', () => {
  for (const k in keys) keys[k] = false;
  steer = null;
});
function setSteer(e) {
  const r = cv.getBoundingClientRect(),
    ps =
      S.scene === 'castle' && S.pScreen
        ? S.pScreen
        : { x: W / 2, y: (PY - 7 + (((S.zoom || 1) - 1) * H) / 2) / (S.zoom || 1) };
  steer = { x: ((e.clientX - r.left) / r.width) * W - ps.x, y: ((e.clientY - r.top) / r.height) * H - ps.y };
}
stage.addEventListener('pointerdown', e => {
  if (e.target === miniEl) {
    miniEl.classList.toggle('big');
    return;
  }
  if ((S.scene !== 'map' && S.scene !== 'castle') || e.target.closest('.overlay,.dlg,button')) return;
  steerId = e.pointerId;
  try {
    stage.setPointerCapture(e.pointerId);
  } catch (_) {
    errNote(_, 1);
  }
  setSteer(e);
});
stage.addEventListener('pointermove', e => {
  if (e.pointerId === steerId) setSteer(e);
});
const endSteer = e => {
  if (e.pointerId === steerId) {
    steer = null;
    steerId = null;
  }
};
stage.addEventListener('pointerup', endSteer);
stage.addEventListener('pointercancel', endSteer);
function nearLand() {
  const w = S.world;
  for (const l of WORLD.lands) if (Math.hypot(l.x - w.x, l.y - w.y) < (l.id === 'peak' ? 40 : 22)) return l;
  return null;
}
function placeName() {
  const l = nearLand();
  return l ? l.name : TILE_NAME[tileAt(S.world.x, S.world.y)] || 'Wilds';
}
function mapUpdate(dt) {
  horseGallopUp(dt); /* v3.206.1: a called horse runs to you */
  const w = S.world,
    x0 = w.x,
    y0 = w.y;
  mapMove(dt);
  climbEntrancesCheck(); /* the Sky Tree, the Rabbit Hole and the Wolf Den */
  pondDockCheck(); /* v3.116: Willow Pond */
  if (horseRiding()) horseTrack(x0, y0); /* v3.205: which way the rider is heading */
  horseWaitsOnMap(); /* v3.205.2 */
  groveEntranceCheck(); /* v3.235: the hidden coffee grove */
}
/* one frame on the world map: walking, sailing or flying, the camera, encounters and the places you step onto */
function mapMove(dt) {
  const w = S.world;
  if (w.camping || S.paused || S.cut) {
    w.moving = false;
    return;
  }
  if (S.knock && S.knock.t > 0) {
    S.knock.t -= dt;
    w.x = Math.max(TS, Math.min(WT * TS - TS, w.x + S.knock.vx * dt));
    w.y = Math.max(TS, Math.min(HT * TS - TS, w.y + S.knock.vy * dt));
    w.moving = true;
    w.walkT += dt;
    return;
  }
  let { vx, vy, L } = mapMoveInput(w);
  if (!L) return;
  vx /= L;
  vy /= L;
  const sh = S.flags && S.flags.ship,
    fly = !!(sh && sh.boarded),
    bt = S.flags && S.flags.boat,
    sail = !!(bt && bt.boarded && !fly),
    sp = (fly ? 150 : sail ? 110 : horseRiding() ? 72 * 1.7 * horseMul() : 72) * dt,
    ox = w.x,
    oy = w.y;
  if (sail) {
    const wet = (x, y) => {
      const t = tileAt(x, y);
      return t === T_DEEP || t === T_SHAL;
    };
    for (const [px, py, c] of [
      [w.x + vx * 12, w.y, vx],
      [w.x, w.y + vy * 12, vy],
    ])
      if (Math.abs(c) > 0.15 && tileAt(px, py) === T_PORT) {
        Object.assign(bt, {
          boarded: false,
          x: (Math.floor(w.x / TS) + 0.5) * TS,
          y: (Math.floor(w.y / TS) + 0.5) * TS,
          lock: true,
          flip: w.face < 0,
        });
        w.x = (Math.floor(px / TS) + 0.5) * TS;
        w.y = (Math.floor(py / TS) + 0.5) * TS;
        w.townLock = true;
        w.moving = false;
        say('The ship ties up at the pier. Walk back aboard to set sail again.');
        renderMenu();
        saveGame();
        return;
      }
    if (wet(w.x + vx * sp, w.y)) w.x += vx * sp;
    if (wet(w.x, w.y + vy * sp)) w.y += vy * sp;
    if (Math.abs(vx) > 0.2) w.face = vx > 0 ? 1 : -1;
    {
      const bx = Math.abs(vx) > 0.15 && w.x === ox,
        by = Math.abs(vy) > 0.15 && w.y === oy;
      if (bx || by) {
        const cx = Math.floor(w.x / TS),
          cy = Math.floor(w.y / TS);
        let pb = null;
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            if (!dx && !dy) continue;
            if (WORLD.at(cx + dx, cy + dy) !== T_PORT) continue;
            const d = Math.hypot((cx + dx + 0.5) * TS - w.x, (cy + dy + 0.5) * TS - w.y);
            if (d <= TS * 1.6 && (!pb || d < pb.d)) pb = { x: cx + dx, y: cy + dy, d };
          }
        if (pb) {
          Object.assign(bt, { boarded: false, x: (cx + 0.5) * TS, y: (cy + 0.5) * TS, lock: true, flip: w.face < 0 });
          w.x = (pb.x + 0.5) * TS;
          w.y = (pb.y + 0.5) * TS;
          w.townLock = true;
          w.moving = false;
          say('The ship ties up at the pier. Walk back aboard to set sail again.');
          renderMenu();
          saveGame();
          return;
        }
      }
    }
    if (w.x === ox && w.y === oy) {
      const ax = w.x + vx * 12,
        ay = w.y + vy * 12,
        t = tileAt(ax, ay);
      const onIsle =
        (WORLD.isle && WORLD.isle.set.has(Math.floor(ay / TS) * WT + Math.floor(ax / TS))) ||
        newIsleAt(Math.floor(ay / TS) * WT + Math.floor(ax / TS));
      if (!BLOCKED.has(t) && !ENTRANCES.has(t) && !(t === T_PORT || onIsle)) {
        if (performance.now() - (S.dockSayT || 0) > 2500) {
          S.dockSayT = performance.now();
          say('No place to tie up here. On the main island the ship can only dock at the Eastern Port pier.');
        }
      } else if (!BLOCKED.has(t) && !ENTRANCES.has(t)) {
        Object.assign(bt, {
          boarded: false,
          x: (Math.floor(w.x / TS) + 0.5) * TS,
          y: (Math.floor(w.y / TS) + 0.5) * TS,
          lock: true,
          flip: w.face < 0,
        });
        w.x = (Math.floor(ax / TS) + 0.5) * TS;
        w.y = (Math.floor(ay / TS) + 0.5) * TS;
        w.townLock = true;
        say(
          t === T_PORT
            ? 'The ship ties up at the pier. Walk back aboard to set sail again.'
            : 'The party wades ashore. Walk back to the ship to set sail again.'
        );
        renderMenu();
        saveGame();
      }
      w.moving = false;
      return;
    }
  } else if (!fly && bt && bt.x != null) {
    if (bt.lock) {
      if (Math.hypot(w.x - bt.x, w.y - bt.y) > 20) bt.lock = false;
    } else if (Math.hypot(w.x + vx * 10 - bt.x, w.y + vy * 10 - bt.y) < 12) {
      bt.boarded = true;
      w.x = bt.x;
      w.y = bt.y;
      w.moving = false;
      say('All aboard! Steer into the isle’s beaches to land, or back into the pier to dock.');
      renderMenu();
      saveGame();
      return;
    }
  }
  return mapMoveStep(dt, w, vx, vy, sh, fly, sail, sp, ox, oy);
}
/* part of mapMove */
function mapMoveStep(dt, w, vx, vy, sh, fly, sail, sp, ox, oy) {
  if (sail) {
  } else if (fly) {
    w.x = Math.max(TS, Math.min(WT * TS - TS, w.x + vx * sp));
    w.y = Math.max(TS, Math.min(HT * TS - TS, w.y + vy * sp));
    if (stormHit(ox, oy)) return;
  } else {
    if (walkable(w.x + vx * sp, w.y)) w.x += vx * sp;
    if (walkable(w.x, w.y + vy * sp)) w.y += vy * sp;
  }
  if (Math.abs(vx) > 0.2) w.face = vx > 0 ? 1 : -1;
  w.walkT += dt;
  const moved = Math.hypot(w.x - ox, w.y - oy);
  if (!moved) {
    w.moving = false;
    return;
  }
  w.dist += moved;
  if (S.flags) {
    const st = stObj(),
      k = fly ? 'fly' : sail ? 'sail' : 'px';
    st[k] += moved;
  }
  if (fly || sail) {
    w.dist = 0;
    saveT += dt;
    if (saveT > 8) {
      saveT = 0;
      saveGame();
    }
    const pn = placeName();
    if (pn !== w.place) {
      w.place = pn;
      renderMenu();
    }
    return;
  }
  return mapMoveShip(dt, w, sh);
}
/* part of mapMove */
function mapMoveInput(w) {
  let vx = 0,
    vy = 0;
  if (keys.arrowleft || keys.a) vx -= 1;
  if (keys.arrowright || keys.d) vx += 1;
  if (keys.arrowup || keys.w) vy -= 1;
  if (keys.arrowdown || keys.s) vy += 1;
  if (steer) {
    const L = Math.hypot(steer.x, steer.y);
    if (L > 5) {
      vx = steer.x / L;
      vy = steer.y / L;
    }
  }
  const L = Math.hypot(vx, vy);
  w.moving = L > 0;
  return { vx, vy, L };
}
/* part of mapMove */
function mapMoveShip(dt, w, sh) {
  if (sh && sh.x != null) {
    const dd = Math.hypot(w.x - sh.x, w.y - sh.y);
    if (sh.lock) {
      if (dd > 14) sh.lock = false;
    } else if (dd < 9) {
      sh.boarded = true;
      w.x = sh.x;
      w.y = sh.y;
      w.moving = false;
      say('All aboard the Aurora! Fly anywhere, then choose Land to set down on open ground.');
      renderMenu();
      saveGame();
      return;
    }
  }
  {
    const tx = Math.floor(w.x / TS),
      ty = Math.floor(w.y / TS);
    if (WORLD.at(tx, ty) === T_CASTLE) {
      if (!w.townLock) {
        enterCastle();
        return;
      }
    } else if (WORLD.at(tx, ty) === T_CAVE) {
      if (!w.townLock) {
        enterInterior('mt1');
        return;
      }
    } else if (WORLD.at(tx, ty) === T_ARC) {
      if (!w.townLock) {
        enterInterior('arcanum');
        return;
      }
    } else if (WORLD.at(tx, ty) === T_TOWER) {
      if (!w.townLock) {
        if (towerSealed()) {
          w.townLock = true;
          showDialog([
            'A wall of seawater stands around the tower’s door, held in place by some force far away.',
            '(Sailors in the far isles say the tides answer to Maelstrom, the Water Dragon, who sleeps in a great whirlpool in the southeast sea. Only a ship can reach it.)',
          ]);
          return;
        }
        enterInterior('tw1');
        return;
      }
    } else if (WORLD.at(tx, ty) === T_DELVE) {
      if (!w.townLock) {
        w.townLock = true;
        if (delveOpen()) {
          enterInterior('dd1');
          return;
        }
        showDialog(delveBarred());
        return;
      }
    } else if (WORLD.at(tx, ty) === T_TOWN) {
      if (!w.townLock) {
        const tl = WORLD.lands.find(q => TOWNS[q.id] && Math.floor(q.x / TS) === tx && Math.floor(q.y / TS) === ty);
        if (tl) {
          enterInterior(tl.id);
          return;
        }
      }
    } else w.townLock = false;
  }
  saveT += dt;
  if (saveT > 8) {
    saveT = 0;
    saveGame();
  }
  const l = nearLand(),
    lid = l ? l.id : null;
  if (lid !== w.lastLand) {
    w.lastLand = lid;
    if (l) say(l.msg);
    renderMenu();
  }
  const pn = placeName();
  if (pn !== w.place) {
    w.place = pn;
    renderMenu();
  }
  while (w.dist >= TS) {
    w.dist -= TS;
    w.steps++;
    if (w.steps % 2 === 0) poisonStep();
    const t = tileAt(w.x, w.y),
      pool = encPool(t);
    if (w.enc && pool && !l && !horseRiding()) {
      w.danger -= (RATE[t] || 1) * encRateMul() * (isBloodMoon() && !inValley(w.x, w.y) ? 2.5 : 1);
      if (w.danger <= 0) {
        w.danger = 14 + Math.floor(Math.random() * 14);
        encounter(pick(pool));
        return;
      }
    }
  }
}
const pix = document.createElement('canvas');
pix.width = W;
pix.height = H;
const pixc = pix.getContext('2d');
function pixelate(c, s) {
  const w2 = Math.max(1, Math.round(W / s)),
    h2 = Math.max(1, Math.round(H / s));
  pixc.clearRect(0, 0, W, H);
  pixc.imageSmoothingEnabled = false;
  pixc.drawImage(cv, 0, 0, w2, h2);
  c.imageSmoothingEnabled = false;
  c.drawImage(pix, 0, 0, w2, h2, 0, 0, W, H);
}
async function encounter(kind) {
  S.battleReturn = 'map';
  S.transIn = false;
  S.scene = 'trans';
  for (const k in keys) keys[k] = false;
  steer = null;
  S.world.moving = false;
  renderMenu();
  for (let i = 0; i < 2; i++) {
    flash('#ffffff', 140);
    await sleep(170);
  }
  await addFx(650, (c, p) => {
    pixelate(c, 1 + p * 15);
    c.fillStyle = `rgba(0,0,0,${p})`;
    c.fillRect(0, 0, W, H);
  });
  startBattle(kind);
  flash('#000000', 450);
}
async function camp() {
  const w = S.world;
  if (w.camping || S.scene !== 'map') return;
  const rw = await restWhen('The tent is up.');
  if (!rw) {
    S.items.tent = (S.items.tent || 0) + 1;
    renderMenu();
    return;
  }
  w.camping = true;
  w.moving = false;
  renderMenu();
  say(rw === 'night' ? 'The party naps until dark…' : 'The party pitches camp for the night…');
  await campScene(5600);
  for (const h of S.heroes) {
    h.ko = false;
    h.hp = h.maxhp;
    h.mp = h.maxmp;
    h.poison = h.stone = h.confuse = false;
  }
  if (rw === 'morning') toMorning();
  else toNightfall();
  w.camping = false;
  w.danger = Math.max(w.danger, 10);
  say(
    rw === 'night'
      ? 'Nightfall. Everyone is rested: HP and MP fully restored.'
      : 'Morning. Everyone is rested: HP and MP fully restored.'
  );
  renderMenu();
}
/* Later features add steps to the start of every battle. Each feature's file adds its step when it loads: steps
   before the setup run newest first, steps after it in the order they were added. A battle started while the game is
   still loading (the opening fight) only gets the steps added so far. */
const BATTLE_START_BEFORE = [],
  BATTLE_START_AFTER = [];
function startBattle(kind) {
  /* steps that feature files add (newest first) run before the battle is set up, and the rest after */
  for (const step of BATTLE_START_BEFORE) step(kind);
  const r = beginBattle(kind);
  for (const step of BATTLE_START_AFTER) step(r, kind);
  return r;
}
/* set up the battle: the foes (a kind, or a list of kinds), the field, the heroes' places and gauges, and switch to the battle scene */
function beginBattle(kind) {
  S.heroes.forEach((h, j) => {
    h.y = 55 + j * 19;
  });
  Object.assign(S, {
    scene: 'battle',
    clock: 0,
    busy: false,
    over: false,
    actQ: [],
    readyQ: [],
    menu: null,
    turns: 0,
    stolen: 0,
    noted: {},
    parts: [],
    fx: [],
    escaped: false,
    onContinue: null,
  });
  const kinds = Array.isArray(kind) ? kind : [kind];
  S.foes = kinds.map(k => makeEnemy(k, kinds.length));
  {
    const cnt = {},
      seen = {};
    for (const f of S.foes) cnt[f.name] = (cnt[f.name] || 0) + 1;
    for (const f of S.foes)
      if (cnt[f.name] > 1) {
        seen[f.name] = (seen[f.name] || 0) + 1;
        f.label = f.name + ' ' + 'ABCDEFGH'[seen[f.name] - 1];
      }
  }
  layoutFoes();
  setTarget(S.foes[0]);
  S.log = [
    kinds[0] === 'wyrm'
      ? 'The Ember Dragon blocks the mountain pass.'
      : kinds[0] === 'frostwyrm'
        ? 'Frostfang, the Rime Dragon, descends!'
        : kinds[0] === 'earthwyrm'
          ? 'Gravemaw, the Earth Dragon, rises from the stone!'
          : kinds[0] === 'tidewyrm'
            ? 'Maelstrom, the Water Dragon, rises from the whirlpool!'
            : kinds[0] === 'skywyrm'
              ? 'Zephyrion, the Sky Dragon, descends from the storm!'
              : S.foes.length > 1
                ? `${S.foes.map(f => f.label).join(', ')} attack!`
                : `A ${S.foes[0].name} appears!`,
  ];
  for (const h of S.heroes) {
    Object.assign(h, {
      atb: h.ko ? 0 : rnd(10, 60),
      ready: false,
      queued: false,
      defend: false,
      guard: false,
      protect: 0,
      haste: 0,
      shell: 0,
      regen: 0,
      dx: 0,
      dy: 0,
      flash: 0,
      cast: null,
      coverHit: false,
      confuse: false,
      ptick: 0,
    });
    h.x = homeX(h);
  }
  const bgk =
    kinds[0] === 'tidewyrm'
      ? 'storm'
      : kinds[0] === 'skywyrm'
        ? 'storm'
        : kinds[0] === 'earthwyrm'
          ? 'deep'
          : kinds[0] === 'frostwyrm'
            ? 'summit'
            : kinds[0] === 'wyrm'
              ? null
              : landBg(MON[kinds[0]].bg);
  if (bgk) makeFieldBg(bgk);
  else makeBg();
  S.snow = bgk === 'mtn' || bgk === 'summit';
  S.rain = S.battleReturn === 'map' && !!S.wyrmDone && wxRainy();
  if (S.rain && season() === 'Winter') {
    S.rain = false;
    S.snow = true;
  }
  if (S.battleReturn === 'map' && S.wyrmDone && bgk) {
    const b2 = bg.getContext('2d');
    if (isNight()) {
      b2.fillStyle = isBloodMoon() ? 'rgba(120,10,24,.55)' : 'rgba(10,14,40,.45)';
      b2.fillRect(0, 0, W, H);
      if (isBloodMoon()) {
        b2.save();
        b2.globalCompositeOperation = 'source-over';
        b2.fillStyle = 'rgba(255,60,50,.25)';
        b2.beginPath();
        b2.arc(206, 16, 11, 0, 7);
        b2.fill();
        b2.fillStyle = '#e8403a';
        b2.beginPath();
        b2.arc(206, 16, 7, 0, 7);
        b2.fill();
        b2.fillStyle = '#b81c24';
        b2.fillRect(203, 14, 2, 2);
        b2.fillRect(208, 18, 2, 1);
        b2.restore();
      }
    } else if (wxType() !== 'clear') {
      b2.fillStyle = 'rgba(40,44,60,.22)';
      b2.fillRect(0, 0, W, H);
    }
  }
  $('bossBox').dataset.k = '';
  $('over').hidden = true;
  bannerEl.hidden = true;
  popsEl.innerHTML = '';
  stage.classList.remove('map', 'castle');
  renderMenu();
}
function toMap(msg) {
  for (const h of S.heroes)
    Object.assign(h, {
      atb: 0,
      ready: false,
      queued: false,
      defend: false,
      guard: false,
      protect: 0,
      haste: 0,
      shell: 0,
      regen: 0,
      dx: 0,
      dy: 0,
      flash: 0,
      cast: null,
      coverHit: false,
      confuse: false,
      ptick: 0,
    });
  Object.assign(S, {
    scene: 'map',
    over: false,
    busy: false,
    menu: null,
    actQ: [],
    readyQ: [],
    fx: [],
    parts: [],
    onContinue: null,
  });
  S.world.danger = Math.max(S.world.danger, 8);
  S.world.place = placeName();
  $('over').hidden = true;
  bannerEl.hidden = true;
  popsEl.innerHTML = '';
  stage.classList.add('map');
  if (msg) say(msg);
  renderMenu();
  saveGame();
}
