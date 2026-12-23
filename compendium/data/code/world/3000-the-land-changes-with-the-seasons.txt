/* ================= v3.247: the land changes with the seasons — autumn colour, bare trees, snow that builds up day by day through winter and melts in spring, blossom, frozen shallows ================= */
function seasonState(day = (S && S.flags && S.flags.day) || 1) {
  const se = seasonAt(day),
    d = ((day - 1) % 45) + 1,
    cl = v => Math.max(0, Math.min(1, v));
  let snow = 0,
    depth = 0,
    fall = 0,
    bloom = 0,
    ice = 0,
    bare = 0;
  if (se === 'Fall') {
    fall = cl(d / 22);
    bare = cl((d - 28) / 17) * 0.7;
    if (d >= 41) snow = ((d - 40) / 5) * 0.12;
  } else if (se === 'Winter') {
    snow = cl(0.12 + (d - 1) / 26) * 0.96;
    depth = cl((d - 1) / 40);
    ice = cl((d - 8) / 26);
    bare = 1;
  } else if (se === 'Spring') {
    snow = d <= 14 ? 0.9 * Math.pow(1 - (d - 1) / 14, 1.6) : 0;
    ice = cl(0.7 - (d - 1) / 8);
    bloom = Math.sin(Math.PI * Math.min(1, d / 40));
    bare = cl(1 - (d - 1) / 10);
  }
  return { se, d, day, snow, depth, fall, bloom, ice, bare };
}
// #region a stable noise: smooth blobs (so snow lies in drifts) plus a little…
/* a stable noise: smooth blobs (so snow lies in drifts) plus a little per-pixel grain */
const SN = { grid: null, G: 0 };
/* Only the coarse grid of random values is kept (one per 14 × 14 pixels, about 13,000 numbers for the world
   map); each pixel's value is worked out from it when needed. Keeping a value for every pixel of the world
   would take about 10 MB. */
function snNoise(W, H) {
  const C = 14,
    GW = Math.ceil(W / C) + 2,
    GH = Math.ceil(H / C) + 2;
  let a = 1234567;
  const g = new Float32Array(GW * GH);
  for (let i = 0; i < g.length; i++) {
    a = (a * 1103515245 + 12345) >>> 0;
    g[i] = (a >>> 8) / 16777216;
  }
  return { g, GW, C };
}
function snAt(N, x, y) {
  const { g, GW, C } = N,
    gy = y / C,
    y0 = gy | 0,
    fy = gy - y0,
    sy = fy * fy * (3 - 2 * fy),
    gx = x / C,
    x0 = gx | 0,
    fx = gx - x0,
    sx = fx * fx * (3 - 2 * fx),
    i = y0 * GW + x0;
  const v = (g[i] * (1 - sx) + g[i + 1] * sx) * (1 - sy) + (g[i + GW] * (1 - sx) + g[i + GW + 1] * sx) * sy;
  let h = (x * 374761393 + y * 668265263) >>> 0;
  h = ((h ^ (h >>> 13)) * 1274126177) >>> 0;
  return v * 0.9 + ((h >>> 8) / 16777216) * 0.1;
}
// #endregion
// #region recolour one canvas for the season. skip(x,y) keeps pixels (fields, special…
/* recolour one canvas for the season. skip(x,y) keeps pixels (fields, special tiles) untouched */
const SEA_NOSNOW = new Set([0xf0dcae, 0x5b3b1f, 0xc4a46e, 0x3b2b1b]); /* the Frostfang trail stays trodden */
function seasonPaint(src, dst, st, skip, bias) {
  const g = seasonRows(src, dst, st, skip, bias);
  while (!g.next().done);
  return dst;
}
/* the same, pausing after every few rows, so a big picture can be spread over many frames */
function* seasonRows(src, dst, st, skip, bias) {
  const W = src.width,
    H = src.height;
  if (dst !== src) {
    dst.width = W;
    dst.height = H;
  }
  const sg = src.getContext('2d', { willReadFrequently: true }),
    im = sg.getImageData(0, 0, W, H),
    d = im.data;
  const key = W + 'x' + H;
  if (!SN[key]) SN[key] = snNoise(W, H);
  const N = SN[key];
  const { snow, depth, fall, bloom, ice, bare, se } = st;
  const AUT = [
    [216, 122, 42],
    [184, 58, 40],
    [224, 176, 64],
    [150, 96, 40],
    [200, 90, 34],
  ];
  for (let y = 0, i = 0; y < H; y++) {
    if (y % 8 === 7) yield;
    for (let x = 0; x < W; x++, i += 4) {
      if (d[i + 3] < 10) continue;
      if (skip && skip(x, y)) continue;
      let r = d[i],
        g = d[i + 1],
        b = d[i + 2];
      const lum = (r * 0.3 + g * 0.59 + b * 0.11) / 255,
        n = snAt(N, x, y);
      const water = b > r + 30 && b > g + 8,
        veg = !water && g > r + 10 && g >= b - 6;
      if (water) {
        /* the shallows freeze from the edges inward */ if (ice > 0 && lum > 0.3) {
          const f = ice * (lum > 0.4 ? 1 : 0.55);
          if (n < f * 0.95) {
            const k = 0.6 + lum * 0.5;
            r = Math.min(255, 196 * k + 20);
            g = Math.min(255, 222 * k + 16);
            b = Math.min(255, 240 * k + 14);
            if ((x * 7 + y * 13) % 23 === 0) {
              r -= 30;
              g -= 20;
              b -= 10;
            }
          }
        }
      } else {
        if (veg) {
          const canopy = lum < 0.36,
            clump = snAt(N, (x >> 2) * 4, (y >> 2) * 4) || n;
          if (fall > 0) {
            const A = AUT[Math.floor(clump * 997) % AUT.length],
              amt = Math.min(1, fall * (canopy ? 1.25 : 0.8)) * (clump > 0.12 ? 1 : 0.35),
              s = Math.max(0.35, lum / 0.42);
            if (canopy) {
              r += (A[0] * s - r) * amt;
              g += (A[1] * s - g) * amt;
              b += (A[2] * s - b) * amt;
            } else {
              const t = amt * 0.6;
              r += (170 * s - r) * t;
              g += (160 * s - g) * t;
              b += (72 * s - b) * t;
            }
          }
          if (bare > 0) {
            /* leaves gone: grey-brown branches and dun grass, except the evergreens */ const ever =
              clump < 0.33 && canopy;
            if (!ever) {
              const t = bare * (canopy ? 0.75 : 0.55),
                s = Math.max(0.4, lum / 0.4);
              r += (118 * s - r) * t;
              g += (104 * s - g) * t;
              b += (80 * s - b) * t;
            }
          }
          if (se === 'Spring' && bare < 0.5) {
            const t = 0.22 * (1 - bare);
            r += (108 - r) * t;
            g += (214 - g) * t;
            b += (86 - b) * t;
            if (canopy && bloom > 0) {
              let h = ((x * 2654435761) ^ (y * 40503)) >>> 0;
              h = (h ^ (h >>> 15)) >>> 0;
              if (h % 1000 < bloom * 70) {
                const pink = (h >>> 10) % 3;
                r = pink ? 255 : 250;
                g = pink ? (pink === 1 ? 184 : 206) : 248;
                b = pink ? 216 : 240;
              }
            }
          }
          if (se === 'Summer') {
            const t = 0.08;
            r += (r * 1.05 - r) * t;
            g = Math.min(255, g + 4);
          }
        }
        /* snow: settles first on open ground and high places, drifts deepen as winter goes on; outlines, ridges and evergreens keep showing through */
        const lava =
          (d[i] > 190 && d[i + 1] < 150 && d[i + 2] < 90) || SEA_NOSNOW.has((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]);
        if (snow > 0 && !lava) {
          const keepDark = lum < 0.17 + (1 - depth) * 0.06,
            ph = (((x * 2246822519) ^ (y * 3266489917)) >>> 0) % 100;
          const evergreen = veg && lum < 0.33 && ph < 55 - depth * 25;
          const cover = snow + (lum > 0.55 ? 0.08 : 0) + (veg && lum < 0.36 ? -0.08 : 0) + (bias ? bias(x, y) : 0);
          if (n < cover && !keepDark && !evergreen) {
            const ln = Math.min(1, lum / 0.6),
              t = Math.min(1, 0.18 + ln * 0.82 + depth * 0.06);
            r = 150 + (255 - 150) * t;
            g = 170 + (255 - 170) * t;
            b = 206 + (255 - 206) * t;
            if ((x * 13 + y * 7) % 37 === 0 && depth < 0.7) {
              r -= 18;
              g -= 12;
              b -= 4;
            }
          } else if (n < cover + 0.06 && !keepDark) {
            r += (230 - r) * 0.4;
            g += (236 - g) * 0.4;
            b += (246 - b) * 0.4;
          } else if (keepDark && n < cover) {
            r = r * 0.85 + 20;
            g = g * 0.85 + 24;
            b = b * 0.85 + 36;
          }
        }
      }
      d[i] = r;
      d[i + 1] = g;
      d[i + 2] = b;
    }
  }
  (dst === src ? sg : dst.getContext('2d')).putImageData(im, 0, 0);
}
// #endregion
// #region Ember Peak is always too hot for snow: the cone and its ash fields stay…
/* Ember Peak is always too hot for snow: the cone and its ash fields stay bare, and the snow thins out as you near the heat */
function volcHeat(px, off, land = WORLD) {
  const L = land && land.lands && land.lands.find(l => l.id === 'peak');
  if (!L) return {};
  const cx = L.x / TS,
    cy = L.y / TS,
    hot = t => t === T_ASH || t === T_PEAK;
  /* most of the map is far from the peak, where only the distance check matters: don't work that out exactly */
  const tAt = (x, y) => land.at(Math.floor((x - off) / px), Math.floor((y - off) / px)),
    dist = (x, y) => {
      const dx = (x - off) / px - cx,
        dy = ((y - off) / px - cy) * 1.2;
      return dx > 14 || dx < -14 || dy > 14 || dy < -14 ? 99 : Math.hypot(dx, dy);
    };
  return {
    skip: (x, y) => {
      const t = tAt(x, y);
      return hot(t) || dist(x, y) < 5.5;
    },
    bias: (x, y) => {
      const d = dist(x, y);
      return d < 14 ? -(1.1 * (1 - d / 14)) : 0;
    },
  };
}
// #endregion
// #region the world map: seasonal copies of the map texture, rebuilt once a day
/* ---- the world map: seasonal copies of the map texture, rebuilt once a day ---- */
const WSEA = { key: '', a: null, b: null, src: null, src2: null, day: 0, job: null };
function seasonKey(st) {
  return [st.se, st.d].join(':');
}
/* colour the world map for this day, for up to ms milliseconds; the copies shown change only when both are finished */
function seasonSome(ms, st, land = WORLD) {
  const k = seasonKey(st) + ':' + tex.width;
  if (WSEA.key === k && WSEA.src === tex && WSEA.src2 === tex2) return;
  let J = WSEA.job;
  try {
    if (!J || J.k !== k || J.src !== tex || J.src2 !== tex2) {
      const V = volcHeat(TS, PAD, land),
        a = document.createElement('canvas'),
        b = document.createElement('canvas');
      J = WSEA.job = { k, src: tex, src2: tex2, a, b };
      J.g = (function* () {
        yield* seasonRows(J.src, a, st, V.skip, V.bias);
        yield* seasonRows(J.src2, b, st, V.skip, V.bias);
      })();
    }
    const end = performance.now() + ms;
    while (!J.g.next().done) if (performance.now() >= end) return;
    for (const old of [WSEA.a, WSEA.b]) if (old) old.width = 0; /* give the memory back now */
    WSEA.a = J.a;
    WSEA.b = J.b;
  } catch (e) {
    errNote(e, 'season-map');
    WSEA.a = WSEA.b = null;
  }
  WSEA.key = k;
  WSEA.src = tex;
  WSEA.src2 = tex2;
  WSEA.day = st.day;
  WSEA.job = null;
}
hook(
  'mapRender',
  'v3.247: the world map: seasonal copies of the map…',
  mr =>
    function (dt) {
      if (!tex) return mr.apply(this, arguments);
      /* when a new day dawns, yesterday's colours stay up for the second or two that today's take (v3.269) */
      const st = seasonState(),
        dawn = WSEA.a && WSEA.src === tex && WSEA.src2 === tex2 && st.day === WSEA.day + 1;
      seasonSome(dawn ? 3 : Infinity, st);
      if (!WSEA.a) return mr.apply(this, arguments);
      const t0 = tex,
        t1 = tex2;
      tex = WSEA.a;
      tex2 = WSEA.b;
      try {
        return mr.apply(this, arguments);
      } finally {
        tex = t0;
        tex2 = t1;
      }
    }
);
// #endregion
// #region outdoor places (the homestead, the towns): their ground gets the same treatment
/* ---- outdoor places (the homestead, the towns): their ground gets the same treatment ---- */
const SEA_KEEP = new Set(['1']),
  SEA_PATH = new Set(['s', 'v', 'l', 'a', 'E', '.']); /* paths stay trampled clear longer */
hook(
  'drawCastleTex',
  'v3.247: outdoor places (the homestead, the towns)…',
  dct =>
    function () {
      const r = dct.apply(this, arguments);
      try {
        if (IM && OUTDOOR.has(IM.id) && IM.id !== 'ship_top') {
          const st = seasonState();
          IM._seaKey = seasonKey(st);
          seasonPaint(
            ctex,
            ctex,
            st,
            (x, y) => {
              const row = CASTLE[(y / CT) | 0];
              return row && SEA_KEEP.has(row[(x / CT) | 0]);
            },
            (x, y) => {
              const row = CASTLE[(y / CT) | 0],
                ch = row && row[(x / CT) | 0];
              return SEA_PATH.has(ch) ? -0.32 : 0;
            }
          );
        }
      } catch (e) {
        errNote(e, 'season-ctex');
      }
      return r;
    }
);
// #endregion
// #region a new day while you're outside: repaint the ground so the snow grows (or melts)
/* a new day while you're outside: repaint the ground so the snow grows (or melts) */
layer('tickClock', 'season-repaint', function (next, ...a) {
  const r = next(...a);
  try {
    if (
      S.scene === 'castle' &&
      IM &&
      OUTDOOR.has(IM.id) &&
      IM.id !== 'ship_top' &&
      IM._seaKey &&
      IM._seaKey !== seasonKey(seasonState())
    )
      drawCastleTex();
  } catch (e) {
    errNote(e, 'season-tick');
  }
  return r;
});
// #endregion
// #region the flat tint can be lighter now that the land itself shows the season
/* the flat tint can be lighter now that the land itself shows the season */
SEASON_TINT.Winter = 'rgba(236,244,255,.08)';
SEASON_TINT.Fall = 'rgba(214,120,40,.05)';
// #endregion
// #region the season and the snow depth in the calendar line
/* the season and the snow depth in the calendar line */
function snowWord(st) {
  return st.snow <= 0
    ? ''
    : st.se === 'Spring'
      ? 'snow melting'
      : st.snow < 0.3
        ? 'a dusting of snow'
        : st.snow < 0.7
          ? 'snow on the ground'
          : st.depth < 0.5
            ? 'deep snow'
            : 'deep drifts';
}
// #endregion
// #region the corner minimap follows the season too
/* the corner minimap follows the season too */
const MSEA = { key: '', c: null };
hook(
  'drawMini',
  'v3.247: the corner minimap follows the season too',
  dm =>
    function () {
      if (S.scene === 'castle' || !worldMini) return dm.apply(this, arguments);
      const st = seasonState(),
        k = seasonKey(st);
      if (MSEA.key !== k || MSEA.src !== worldMini) {
        try {
          const V = volcHeat(1, 0);
          MSEA.c = seasonPaint(
            worldMini,
            MSEA.c || document.createElement('canvas'),
            Object.assign({}, st, { depth: 0 }),
            V.skip,
            V.bias
          );
        } catch (e) {
          errNote(e, 'season-mini');
          MSEA.c = null;
        }
        MSEA.key = k;
        MSEA.src = worldMini;
      }
      if (!MSEA.c) return dm.apply(this, arguments);
      const w0 = worldMini;
      worldMini = MSEA.c;
      try {
        return dm.apply(this, arguments);
      } finally {
        worldMini = w0;
      }
    }
);
// #endregion
// #region the archery range through the year
/* ---- the archery range through the year ---- */
function arSea() {
  return (AG && AG._sea) || (AG && (AG._sea = seasonState())) || seasonState();
}
hook(
  'arTreeline',
  'v3.247: the archery range through the year',
  tl =>
    function (c, dark, mix, t) {
      const st = arSea();
      if (st.se === 'Summer' || (st.se === 'Spring' && st.bare <= 0 && st.bloom <= 0)) return tl.apply(this, arguments);
      const far = mix(st.se === 'Winter' ? '#9ab0c8' : '#7aa8c8', '#1a2440', dark * 0.9),
        far2 = mix(st.se === 'Winter' ? '#c8d4e2' : st.se === 'Fall' ? '#8a9a5a' : '#5e9a7a', '#14261e', dark * 0.85);
      for (let k = 0; k < 4; k++) {
        const x = ((k * 71 + t * 0.02 * (k + 1)) % 300) - 30,
          y = 10 + ((k * 7) % 20);
        const W = mix(st.se === 'Winter' ? '#e8ecf2' : '#ffffff', '#5a6488', dark),
          Sh = mix(st.se === 'Winter' ? '#b8c0cc' : '#d8e4f0', '#3a4466', dark);
        for (const [dx, dy, r] of [
          [0, 0, 6],
          [7, -2, 7],
          [14, 0, 6],
          [7, 2, 6],
          [20, 1, 4],
        ]) {
          c.fillStyle = Sh;
          c.beginPath();
          c.arc(x + dx, y + dy + 1.4, r, 0, 7);
          c.fill();
        }
        for (const [dx, dy, r] of [
          [0, -0.6, 5.4],
          [7, -2.8, 6.4],
          [14, -0.6, 5.4],
          [20, 0.4, 3.4],
        ]) {
          c.fillStyle = W;
          c.beginPath();
          c.arc(x + dx, y + dy, r, 0, 7);
          c.fill();
        }
      }
      c.fillStyle = far;
      c.beginPath();
      c.moveTo(0, 62);
      for (let x = 0; x <= 256; x += 8) c.lineTo(x, 54 - Math.sin(x * 0.03) * 5 - Math.sin(x * 0.071 + 1) * 3);
      c.lineTo(256, 72);
      c.lineTo(0, 72);
      c.fill();
      if (st.snow > 0.3) {
        c.fillStyle = mix('#f4f8fc', '#3a4466', dark * 0.8);
        c.beginPath();
        c.moveTo(0, 62);
        for (let x = 0; x <= 256; x += 8) c.lineTo(x, 54 - Math.sin(x * 0.03) * 5 - Math.sin(x * 0.071 + 1) * 3);
        for (let x = 256; x >= 0; x -= 8)
          c.lineTo(x, 58 - Math.sin(x * 0.03) * 5 - Math.sin(x * 0.071 + 1) * 3 + Math.sin(x * 0.4) * 1.5);
        c.fill();
      }
      c.fillStyle = far2;
      c.beginPath();
      c.moveTo(0, 64);
      for (let x = 0; x <= 256; x += 8) c.lineTo(x, 60 - Math.sin(x * 0.05 + 2) * 3);
      c.lineTo(256, 72);
      c.lineTo(0, 72);
      c.fill();
      const AUT = ['#d87a2a', '#b83a28', '#e0b040', '#c86a2a', '#a85a2a'],
        Tr = mix('#5a3a1e', '#1e1410', dark * 0.8),
        SN = mix('#f4f8fc', '#4a5470', dark * 0.8),
        PD = mix('#1e4a2a', '#0a1a12', dark * 0.85),
        PM = mix('#2e5a34', '#10221a', dark * 0.85);
      for (let i = 0; i < 22; i++) {
        const x = i * 12.4 - 6 + ((i * 37) % 5),
          h = 8 + ((i * 53) % 7),
          pine = i % 5 === 2,
          base = 70;
        if (Math.abs(x - TCX) < 24 && h < 12) continue;
        if (pine) {
          c.fillStyle = Tr;
          c.fillRect(x - 0.8, base - 4, 1.6, 4);
          c.fillStyle = PD;
          c.beginPath();
          c.moveTo(x, base - h - 8);
          c.lineTo(x + 6, base - 3);
          c.lineTo(x - 6, base - 3);
          c.fill();
          c.fillStyle = PM;
          c.beginPath();
          c.moveTo(x, base - h - 8);
          c.lineTo(x - 1, base - 4);
          c.lineTo(x - 6, base - 3);
          c.fill();
          if (st.snow > 0.15) {
            c.fillStyle = SN;
            for (const [y0, w] of [
              [base - h - 8, 1.5],
              [base - h - 3, 3],
              [base - h + 2, 4.6],
            ]) {
              c.beginPath();
              c.moveTo(x, y0);
              c.lineTo(x + w, y0 + 2.6);
              c.lineTo(x - w, y0 + 2.6);
              c.fill();
            }
          }
          continue;
        }
        const leafy = st.se === 'Fall' ? 1 - st.bare * ((i * 7) % 3 ? 1 : 0.6) : st.se === 'Spring' ? 1 - st.bare : 0;
        /* trunk and branches show through thinning leaves */ c.strokeStyle = Tr;
        c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(x, base);
        c.lineTo(x, base - h);
        c.stroke();
        c.lineWidth = 0.8;
        for (const [a, l] of [
          [-0.9, 6],
          [-0.3, 7],
          [0.4, 6.5],
          [1, 5.5],
        ]) {
          c.beginPath();
          c.moveTo(x, base - h + 3);
          c.lineTo(x + Math.sin(a) * l, base - h + 3 - Math.cos(a) * l);
          c.stroke();
        }
        c.lineWidth = 0.5;
        for (const [a, l] of [
          [-1.3, 5],
          [1.4, 4.6],
          [0, 8],
        ]) {
          c.beginPath();
          c.moveTo(x, base - h);
          c.lineTo(x + Math.sin(a) * l, base - h - Math.cos(a) * l);
          c.stroke();
        }
        if (leafy > 0) {
          const col =
              st.se === 'Fall'
                ? AUT[i % AUT.length]
                : (i * 3) % 4 === 1
                  ? '#f8b8d0'
                  : (i * 3) % 4 === 2
                    ? '#fbf0f4'
                    : '#8ad860',
            cd = pShade(col, -0.25),
            cl = pShade(col, 0.25);
          for (let k = 0; k < Math.round(22 * leafy); k++) {
            const a = k * 2.4,
              rr = 1 + ((k * 5) % 6),
              lx = x + Math.cos(a) * rr * 1.1,
              ly = base - h - 1 + Math.sin(a) * rr * 0.85;
            c.fillStyle = mix(k % 3 ? col : k % 2 ? cd : cl, '#141a20', dark * 0.8);
            c.fillRect(lx - 1, ly - 1, 2.2, 2);
          }
        }
        if (st.snow > 0.2) {
          c.fillStyle = SN;
          for (const [a, l] of [
            [-0.9, 6],
            [-0.3, 7],
            [0.4, 6.5],
            [1, 5.5],
          ]) {
            const ex = x + Math.sin(a) * l * 0.7,
              ey = base - h + 3 - Math.cos(a) * l * 0.7;
            c.fillRect(ex - 1.2, ey - 0.9, 2.4, 0.8);
          }
          c.fillRect(x - 1, base - h - 1, 2, 0.8);
        }
      }
    }
);
hook(
  'arGround',
  'v3.247: the archery range through the year',
  gr =>
    function (c, dark, mix, G) {
      const st = arSea();
      if (st.se === 'Summer') return gr.apply(this, arguments);
      /* grass by season */ const base =
        st.se === 'Fall'
          ? ['#9aa84a', '#a8b058', '#7a8a3a']
          : st.se === 'Winter'
            ? ['#8a9468', '#96a072', '#6a7450']
            : ['#78c050', '#88d060', '#5aa040'];
      const g1 = mix(base[0], '#1e3424', dark * 0.85),
        g2 = mix(base[1], '#24402a', dark * 0.85),
        gd = mix(base[2], '#142a1c', dark * 0.85);
      c.fillStyle = g1;
      c.fillRect(0, 70, 256, 74);
      for (let k = 0; k < 7; k++) {
        const y0 = 70 + Math.pow(k / 7, 1.6) * 74,
          y1 = 70 + Math.pow((k + 1) / 7, 1.6) * 74;
        if (k % 2) {
          c.fillStyle = g2;
          c.fillRect(0, y0, 256, y1 - y0);
        }
      }
      const lane = mix('#c8aa70', '#3a3428', dark * 0.6),
        laneD = mix('#a88a52', '#2e2a20', dark * 0.6),
        laneL = mix('#e0c88e', '#4a4232', dark * 0.6);
      c.fillStyle = lane;
      c.beginPath();
      c.moveTo(TCX - 14, 72);
      c.lineTo(TCX + 14, 72);
      c.lineTo(200, 144);
      c.lineTo(-10, 144);
      c.closePath();
      c.fill();
      c.fillStyle = laneD;
      for (let k = 0; k < 26; k++) {
        const p = ((k * 37) % 100) / 100,
          y = 72 + p * p * 72,
          w = 28 + p * 210,
          x = TCX - 14 - p * 110 + (((k * 53) % 100) / 100) * w;
        c.fillRect(x, y, 1 + p * 3, 0.6 + p * 0.8);
      }
      /* the snow blanket: patches that join up as the days go by; the lane stays trodden down the middle */
      const S1 = mix('#f4f8fc', '#3a4466', dark * 0.75),
        S2 = mix('#d8e4f0', '#2a3450', dark * 0.75),
        S3 = mix('#ffffff', '#4a5478', dark * 0.7);
      if (st.snow > 0) {
        if (st.snow > 0.92) {
          c.fillStyle = S1;
          c.fillRect(0, 70, 256, 74);
          for (let k = 0; k < 7; k++) {
            const y0 = 70 + Math.pow(k / 7, 1.6) * 74;
            c.fillStyle = k % 2 ? S2 : S1;
            c.fillRect(0, y0, 256, 1 + k);
          }
        } else
          for (let k = 0; k < 170; k++) {
            let h = (k * 2654435761) >>> 0;
            h = (h ^ (h >>> 13)) >>> 0;
            if ((h % 1000) / 1000 > st.snow * 1.08) continue;
            const p = ((h >>> 10) % 100) / 100,
              y = 71 + p * p * 73,
              s = 0.6 + p * 2.4,
              x = ((h >>> 3) % 280) - 12;
            c.fillStyle = k % 4 ? S1 : S2;
            c.beginPath();
            c.ellipse(x, y, (5 + ((h >>> 7) % 9)) * s, (1.2 + ((h >>> 11) % 3) * 0.5) * s, 0, 0, 7);
            c.fill();
          }
        if (st.snow > 0.45) {
          c.fillStyle = mix('#b8a48a', '#2e2a26', dark * 0.6);
          c.beginPath();
          c.moveTo(TCX - 4, 72);
          c.lineTo(TCX + 4, 72);
          c.lineTo(116, 144);
          c.lineTo(74, 144);
          c.closePath();
          c.fill();
          c.fillStyle = mix('#8a7a66', '#24201c', dark * 0.6);
          for (let k = 0; k < 14; k++) {
            const p = k / 14,
              y = 72 + p * p * 72,
              x = TCX - 2 + p * p * (93 - TCX) + (k % 2 ? 3 * p : -3 * p);
            c.fillRect(x, y, 1 + p * 2, 0.6 + p);
          }
        }
      } else {
        c.fillStyle = laneL;
        for (let k = 0; k < 16; k++) {
          const p = ((k * 61) % 100) / 100,
            y = 72 + p * p * 72,
            w = 28 + p * 210,
            x = TCX - 14 - p * 110 + (((k * 29) % 100) / 100) * w;
          c.fillRect(x, y, 1 + p * 2, 0.5 + p * 0.5);
        }
      }
      c.fillStyle = mix(st.snow > 0.45 ? '#7a8aa8' : '#f4f0e6', '#5a5a60', dark * 0.6);
      for (const p of [0.3, 0.62]) {
        const q = p * p,
          y = 72 + q * 72,
          xl = TCX - 14 + (-10 - (TCX - 14)) * q,
          xr = TCX + 14 + (200 - (TCX + 14)) * q;
        c.fillRect(xl, y, xr - xl, 0.8 + p);
      }
      /* tufts, flowers, fallen leaves */ for (let k = 0; k < 60; k++) {
        const p = ((k * 43) % 100) / 100,
          y = 74 + p * p * 70,
          x = (k * 97) % 256,
          inLane = x > TCX - 14 - p * 110 && x < TCX + 14 + p * 100;
        if (inLane && st.se !== 'Fall') continue;
        const s = 0.6 + p * 1.6;
        if (st.snow < 0.7 && !inLane) {
          c.fillStyle = gd;
          c.fillRect(x, y - s * 2, s * 0.6, s * 2);
          c.fillRect(x + s, y - s * 1.4, s * 0.6, s * 1.4);
        }
        if (st.se === 'Spring' && k % 4 === 0 && st.snow < 0.2) {
          c.fillStyle = ['#f8d84a', '#ffffff', '#e86a8a', '#b88af0'][k % 4 === 0 ? (k >> 2) % 4 : 0];
          c.fillRect(x + s * 0.3, y - s * 2.6, s, s);
        }
        if (st.se === 'Fall') {
          c.fillStyle = ['#d87a2a', '#b83a28', '#e0b040'][k % 3];
          c.fillRect(x - s, y - s * 0.4, s * 1.6, s * 0.8);
          c.fillRect(x + s * 2, y + s * 0.3, s * 1.2, s * 0.6);
        }
      }
      /* fences with snow along the rails */ const post = mix('#8a5a2e', '#2a1c12', dark * 0.7),
        postL = mix('#b07a44', '#3a2818', dark * 0.7),
        postD = mix('#5a3a1e', '#1a120c', dark * 0.7);
      for (const side of [-1, 1]) {
        const pts = [];
        for (let k = 0; k <= 6; k++) {
          const p = k / 6,
            q = p * p,
            y = 70 + q * 76,
            x = side < 0 ? TCX - 40 - q * (TCX + 26) : TCX + 40 + q * (256 - TCX - 14);
          pts.push([x, y, 0.5 + q * 4.5]);
        }
        for (const hh of [0.55, 0.25]) {
          c.strokeStyle = postD;
          c.lineWidth = 1.6;
          c.beginPath();
          pts.forEach(([x, y, s], i) => {
            const Y = y - s * 7 * hh * 2;
            i ? c.lineTo(x, Y) : c.moveTo(x, Y);
          });
          c.stroke();
          c.strokeStyle = postL;
          c.lineWidth = 0.6;
          c.beginPath();
          pts.forEach(([x, y, s], i) => {
            const Y = y - s * 7 * hh * 2 - 0.6;
            i ? c.lineTo(x, Y) : c.moveTo(x, Y);
          });
          c.stroke();
          if (st.snow > 0.15) {
            c.strokeStyle = S3;
            c.lineWidth = 0.5 + st.snow * 0.9;
            c.beginPath();
            pts.forEach(([x, y, s], i) => {
              const Y = y - s * 7 * hh * 2 - 1.1 - st.snow * 0.3;
              i ? c.lineTo(x, Y) : c.moveTo(x, Y);
            });
            c.stroke();
          }
        }
        for (const [x, y, s] of pts) {
          c.fillStyle = post;
          c.fillRect(x - s * 0.7, y - s * 7, s * 1.4, s * 7);
          c.fillStyle = postL;
          c.fillRect(x - s * 0.7, y - s * 7, s * 0.4, s * 7);
          c.fillStyle = postD;
          c.fillRect(x - s * 0.8, y - s * 7 - s * 0.4, s * 1.6, s * 0.5);
          if (st.snow > 0.15) {
            c.fillStyle = S3;
            c.beginPath();
            c.ellipse(x, y - s * 7 - s * 0.5, s * 0.9, s * (0.35 + st.depth * 0.5), 0, 0, 7);
            c.fill();
          }
        }
      }
      /* hay bales, capped with snow in winter */ for (const [x, y, s] of [
        [TCX - 44, 78, 1],
        [TCX + 38, 77, 0.9],
        [TCX + 52, 80, 1.1],
      ]) {
        const H = mix('#e0c060', '#3e3622', dark * 0.7),
          HD = mix('#b0903a', '#2a2418', dark * 0.7),
          HL = mix('#f8e08a', '#4a4230', dark * 0.7);
        c.fillStyle = HD;
        c.fillRect(x - 7 * s, y - 6 * s, 14 * s, 7 * s);
        c.fillStyle = H;
        c.fillRect(x - 7 * s, y - 7 * s, 14 * s, 6 * s);
        c.fillStyle = HL;
        c.fillRect(x - 7 * s, y - 7 * s, 14 * s, 1.4 * s);
        c.fillStyle = HD;
        c.fillRect(x - 3 * s, y - 7 * s, 0.8 * s, 7 * s);
        c.fillRect(x + 3 * s, y - 7 * s, 0.8 * s, 7 * s);
        if (st.snow > 0.1) {
          const dd = (0.8 + st.depth * 2.2) * s;
          c.fillStyle = S3;
          c.beginPath();
          c.moveTo(x - 7.4 * s, y - 7 * s + 0.4);
          c.quadraticCurveTo(x, y - 7 * s - dd * 1.6, x + 7.4 * s, y - 7 * s + 0.4);
          c.lineTo(x + 7 * s, y - 7 * s + dd * 0.6);
          c.lineTo(x - 7 * s, y - 7 * s + dd * 0.6);
          c.fill();
        }
      }
    }
);
hook(
  'arButt',
  'v3.247: the archery range through the year',
  bt =>
    function (c, cx, cy, r, dark, mix) {
      const r0 = bt.apply(this, arguments),
        st = arSea();
      if (st.snow > 0.2) {
        const R = r + 7,
          dd = 1 + st.depth * 3;
        c.fillStyle = mix('#ffffff', '#4a5478', dark * 0.7);
        c.beginPath();
        c.arc(cx, cy, R + 0.5, Math.PI * 1.12, Math.PI * 1.88);
        c.arc(cx, cy, R - dd, Math.PI * 1.84, Math.PI * 1.16, true);
        c.fill();
        c.fillRect(cx - R * 0.9, cy + R * 0.86 - dd * 0.5, R * 1.8, dd * 0.6);
      }
      return r0;
    }
);
// #endregion
// #region drifting leaves, petals or snowflakes in front of everything but the bow
/* drifting leaves, petals or snowflakes in front of everything but the bow */
hook(
  'arFlag',
  'v3.247: drifting leaves, petals or snowflakes in front…',
  fl =>
    function (c, G, dark, mix) {
      const r = fl.apply(this, arguments),
        st = arSea(),
        t = G.t;
      if (st.se === 'Winter' || (st.snow > 0.4 && st.se !== 'Spring')) {
        const n = typeof wxRainy === 'function' && wxRainy() ? 70 : 22;
        c.fillStyle = '#ffffff';
        for (let k = 0; k < n; k++) {
          const x = ((k * 53 + t * (0.25 + (k % 4) * 0.08) + Math.sin(t * 0.03 + k) * 6) % 270) - 7,
            y = ((k * 37 + t * (0.35 + (k % 5) * 0.1)) % 150) - 4;
          const s = k % 3 ? 0.8 : 1.4;
          c.fillRect(x, y, s, s);
        }
      } else if (st.se === 'Fall') {
        for (let k = 0; k < 14; k++) {
          const x = ((k * 71 + t * 0.4) % 280) - 12 + Math.sin(t * 0.05 + k) * 8,
            y = ((k * 29 + t * 0.3) % 150) - 4;
          c.fillStyle = ['#d87a2a', '#b83a28', '#e0b040'][k % 3];
          c.save();
          c.translate(x, y);
          c.rotate(t * 0.05 + k);
          c.fillRect(-1.2, -0.6, 2.4, 1.2);
          c.restore();
        }
      } else if (st.se === 'Spring' && st.bloom > 0.2) {
        for (let k = 0; k < 10; k++) {
          const x = ((k * 83 + t * 0.3) % 280) - 12 + Math.sin(t * 0.04 + k) * 10,
            y = ((k * 41 + t * 0.22) % 150) - 4;
          c.fillStyle = k % 2 ? '#f8b8d0' : '#ffffff';
          c.fillRect(x, y, 1.2, 1);
        }
      }
      return r;
    }
);
hook(
  'arStart',
  'v3.247: drifting leaves, petals or snowflakes in front…',
  as =>
    function () {
      const r = as.apply(this, arguments);
      if (AG) AG._sea = seasonState();
      return r;
    }
);

// #endregion
// #region v3.247.4: getting up is foolproof — a chess game ends with you standing, any…
/* v3.247.4: getting up is foolproof — a chess game ends with you standing, any push of the stick stands you up, and the green button says STAND while you're seated */
hook(
  'chEnd',
  'v3.247: v3.247.4: getting up is foolproof — a chess…',
  ce =>
    function () {
      const r = ce.apply(this, arguments);
      try {
        if (S.sitting) sitStand();
        JUMP.t = -1;
      } catch (e) {
        errNote(e, 'chess-stand');
      }
      return r;
    }
);
heroJump = (f =>
  function () {
    if (S && S.scene === 'castle' && S.sitting && !S.dlg && !S.chOn) {
      sitStand();
      JUMP.t = -1;
      try {
        SND.fx('step');
      } catch (e) {
        errNote(e, 'stand');
      }
      return;
    }
    return f.apply(this, arguments);
  })(heroJump);
{
  const B = document.getElementById('bjump'),
    lab = [...B.childNodes].find(n => n.nodeType === 3);
  let was = null;
  onFrame(() => {
    const sit = !!(S && S.sitting);
    if (sit !== was) {
      was = sit;
      if (lab) lab.textContent = sit ? 'STAND' : 'JUMP';
      B.setAttribute('aria-label', sit ? 'Stand up' : 'Jump');
      B.classList.toggle('stand', sit);
    }
  }, 'jump/stand label');
  const st = document.createElement('style');
  st.textContent = '#actpad #bjump.stand svg{transform:rotate(180deg)}';
  document.head.appendChild(st);
}

// #endregion
// #region v3.247.5: never wedged inside furniture — if you're standing somewhere you…
/* v3.247.5: never wedged inside furniture — if you're standing somewhere you can't walk (say a save from while you were seated), you're moved to the nearest open floor */
function unstick() {
  const p = S.cpos;
  if (!p || S.sitting || cwalk(p.x, p.y)) return false;
  const tx0 = Math.floor(p.x / CT),
    ty0 = Math.floor(p.y / CT);
  for (let r = 1; r < 8; r++) {
    let best = null,
      bd = 1e9;
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const x = (tx0 + dx) * CT + 8,
          y = (ty0 + dy) * CT + 8;
        if (!cwalk(x, y) || npcAt(tx0 + dx, ty0 + dy)) continue;
        const d = Math.hypot(x - p.x, y - p.y);
        if (d < bd) {
          bd = d;
          best = { x, y };
        }
      }
    if (best) {
      p.x = best.x;
      p.y = best.y;
      return true;
    }
  }
  return false;
}
/* castleUpdate checks four times a second that the hero isn't stuck inside something */
let unstickT = 0;
function unstickCheck(dt) {
  if (S.scene === 'castle' && !S.sitting && !S.cut && !S.lock && (unstickT -= dt || 0) <= 0) {
    unstickT = 0.25;
    try {
      unstick();
    } catch (e) {
      errNote(e, 'unstick');
    }
  }
}
// #endregion
// #region a save made while seated stores the spot you'll stand up to, not the chair
/* a save made while seated stores the spot you'll stand up to, not the chair */
hook(
  'saveGame',
  'v3.247: a save made while seated stores the spot you’ll…',
  sg =>
    function () {
      const Q = S && S.sitting;
      if (!Q) return sg.apply(this, arguments);
      const keep = { x: S.cpos.x, y: S.cpos.y };
      S.cpos = { x: Q.prev.x, y: Q.prev.y };
      try {
        return sg.apply(this, arguments);
      } finally {
        S.cpos = keep;
      }
    }
);

// #endregion
// #region v3.247.7: the Mill Lane stream is water — people keep to the banks and cross…
/* v3.247.7: the Mill Lane stream is water — people keep to the banks and cross on the bridge */
const ST_WATER = { v_east: { y0: ST_FLOOR + 20, y1: ST_FLOOR + 30, bridge: [115, 143] } };
function stWet(sc, x, y) {
  const Wt = ST_WATER[sc];
  return !!Wt && y > Wt.y0 && y < Wt.y1 && !(x > Wt.bridge[0] && x < Wt.bridge[1]);
}
function stBank(sc, y, from) {
  const Wt = ST_WATER[sc];
  const up = from != null ? from <= (Wt.y0 + Wt.y1) / 2 : y <= (Wt.y0 + Wt.y1) / 2;
  return up ? Wt.y0 : Wt.y1;
}
/* (v3.247.7) the Mill Lane stream is water: a step into it slides along the bank, or goes back (ox, oy: where
   the hero stood before the step) */
function streetStreamBank(ox, oy) {
  if (stActive() && ST_WATER[ST.scene] && stWet(ST.scene, ST.x, ST.y)) {
    const nx = ST.x,
      ny = ST.y;
    if (!stWet(ST.scene, nx, oy)) ST.y = oy;
    else if (!stWet(ST.scene, ox, ny)) ST.x = ox;
    else if (stWet(ST.scene, ox, oy)) ST.y = stBank(ST.scene, ny);
    else {
      ST.x = ox;
      ST.y = oy;
    }
  }
}
hook(
  'stFolkTick',
  'v3.247: v3.247.7: the Mill Lane stream is water…',
  ft =>
    function (dt) {
      const sc = ST.scene,
        Wt = ST_WATER[sc];
      if (!Wt) return ft.apply(this, arguments);
      const L = stFolk(),
        prev = L.map(f => f.y);
      const r = ft.apply(this, arguments);
      L.forEach((f, i) => {
        if (stWet(sc, f.x, f.y)) f.y = stBank(sc, f.y, prev[i]);
      });
      return r;
    }
);
hook(
  'stFolk',
  'v3.247: v3.247.7: the Mill Lane stream is water…',
  sf =>
    function () {
      const L = sf.apply(this, arguments);
      try {
        const sc = ST.scene;
        if (ST_WATER[sc]) for (const f of L) if (stWet(sc, f.x, f.y)) f.y = stBank(sc, f.y);
      } catch (e) {
        errNote(e, 'st-water');
      }
      return L;
    }
);
// #endregion
