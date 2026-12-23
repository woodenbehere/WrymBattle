/* ================= v3.274: the homestead on the world map is a small picture of the real one =================
   It covers four tiles by three, laid out like the homestead itself (which is 40 × 30 tiles, so 1.6 pixels stand for one):
   the field with the crops that are in it, the orchard, the vineyard, the ponds and hives, the animals, and every building
   that's been built. It's painted once and kept until something on it changes. Walking onto any part of it goes in. */
// #region where it is
const HMW = 64,
  HMH = 48,
  HM_UP = 6; /* room above the top edge for whatever is tall */
/* its top left corner, in world pixels */
const hmAt = () => WORLD && WORLD.farm && { x: (WORLD.farm.x - 2) * TS, y: (WORLD.farm.y - 1) * TS };
/* is this spot on the map part of the homestead? */
function onHomestead(x, y) {
  const A = hmAt();
  return !!A && x >= A.x && x < A.x + HMW && y >= A.y && y < A.y + HMH - 2;
}
/* the wood used to come down over its northwest corner */
WORLD_GEN_STEPS.push(G => {
  const F = G.farm;
  if (F && G.tiles[(F.y - 1) * WT + F.x - 2] === T_FOREST) G.tiles[(F.y - 1) * WT + F.x - 2] = T_GRASS;
});
// #endregion
// #region what it shows
/* the picture depends on nothing but this: what's built, planted and kept, and the season */
function hmState() {
  const F = S.flags.farm || {},
    st = seasonState(),
    A = F.animals || {},
    few = n => Math.min(3, Math.ceil((n || 0) / 4)),
    d = st.day,
    grown = (o, days) => Object.entries(o || {}).map(([k, v]) => k + (d - v.d >= days ? '+' : '-') + (v.k || ''));
  return {
    B: F.built || {},
    plots: Object.entries(F.plots || {}).filter(([k]) => !k.startsWith('g:')),
    orch: grown(F.orch, TREE_GROW),
    vines: grown(F.vines, VINE_GROW),
    hives: Object.keys(F.hives || {}),
    fish: (F.ponds || []).map(p => (p && p.fish && p.n ? 1 : 0)),
    cow: few(A.cow),
    sheep: few(A.sheep),
    chicken: few(A.chicken),
    se: st.se,
    snow: Math.round(st.snow * 4) / 4,
    ice: st.ice > 0.5,
  };
}
const hmKey = s =>
  JSON.stringify({ ...s, B: Object.keys(s.B), plots: s.plots.map(([k, p]) => [k, p.st, p.c, p.c && cropPart(p)]) });
/* how far along a crop is: 0 just sown, 1 growing, 2 ripe */
function cropPart(p) {
  const n = CROPS[p.c] ? CROPS[p.c].days : 1;
  return p.g >= n ? 2 : p.g >= n / 2 ? 1 : 0;
}
// #endregion
// #region painting it
const hmCv = document.createElement('canvas');
let hmShown = '';
function hmPaint(s) {
  const { snow, se } = s;
  hmCv.width = HMW; /* (also clears it) */
  hmCv.height = HMH + HM_UP;
  const c = hmCv.getContext('2d'),
    f = (col, x, y, w = 1, h = 1) => {
      c.fillStyle = col;
      c.fillRect(x, y + HM_UP, w, h);
    },
    white = snow >= 0.5,
    leaf = se === 'Fall' ? '#c8762a' : se === 'Winter' ? '#6a5a4a' : se === 'Spring' ? '#5ab84a' : '#2f8a34',
    leafD = se === 'Fall' ? '#8a4a1a' : se === 'Winter' ? '#4a3a2e' : se === 'Spring' ? '#2f8a3a' : '#1f6426';
  const P = { s, f, white, leaf, leafD };
  hmLand(P);
  hmPlants(P);
  hmPonds(P);
  hmBuildings(P);
  hmAnimals(P);
  hmFence(P);
}
function hmLand({ s, f, white }) {
  const { B } = s;
  /* the lane: in at the gate, and round in a horseshoe */
  const lane = white ? '#d0c8b8' : '#b8a888';
  f(lane, 23, 20, 19, 2);
  f(lane, 23, 20, 2, 25);
  f(lane, 40, 20, 2, 25);
  f(lane, 23, 43, 19, 2);
  f(lane, 31, 45, 4, 3);
  /* the field, a row for each row of plots */
  const rows = [2, 3, 4, 5].concat(B.field2 ? [6] : [], B.field3 ? [7] : []),
    fy = y => 2 + (y - 2) * 2,
    fh = rows.length * 2 + 2;
  f(white ? '#a89888' : '#7a5230', 2, 1, 29, fh);
  for (const y of rows) f(white ? '#8a7a6a' : '#5e3c20', 3, fy(y) + 1, 27, 1);
  for (const [k, p] of s.plots) {
    const [x, y] = k.split(',').map(Number),
      px = 3 + Math.round((x - 2) * 1.44);
    if (!rows.includes(y)) continue;
    if (p.st !== 'planted') continue;
    const g = cropPart(p),
      C = CROPS[p.c] || {};
    if (g === 0) f('#6ab04a', px, fy(y) + 1);
    else {
      f('#3f9a3a', px, fy(y), 1, 2);
      if (g === 2) f(C.c || '#f0d040', px, fy(y));
    }
  }
  if (B.scarecrow) {
    f('#5a3a1e', 25, 4, 1, 5);
    f('#c84a2a', 23, 5, 5, 1);
    f('#c84a2a', 24, 5, 3, 3);
    f('#f0d890', 25, 3, 1, 2);
    f('#5a3a1e', 24, 2, 3, 1);
  }
  /* the archery range below the field, and the volleyball court beside the house */
  f(white ? '#d8ccb4' : '#c09a5c', 3, 16, 20, 2);
  f('#c83a2a', 3, 16);
  f(white ? '#e8dcc0' : '#d8b878', 42, 15, 11, 3);
  f('#f4f4f4', 47, 14, 1, 4);
  if (B.well) {
    f('#7a5230', 32, 1, 5, 1);
    f('#5a3a1e', 32, 2, 1, 3);
    f('#5a3a1e', 36, 2, 1, 3);
    f('#8a8894', 32, 4, 5, 3);
    f('#4aa0e0', 33, 4, 3, 1);
  }
}
function hmPlants({ s, f, white, leaf, leafD }) {
  const { se } = s;
  /* the orchard: a stake where a tree could go, a sapling, or a tree with its fruit in season */
  const has = (list, x, y) => list.find(k => k.startsWith(x + ',' + y + '+') || k.startsWith(x + ',' + y + '-'));
  ORCH_SPOTS.forEach(([x, y], i) => {
    const t = has(s.orch, x, y),
      px = 39 + (i % 8) * 3,
      py = 1 + Math.floor(i / 8) * 6 + (i % 2);
    if (!t) return f(white ? '#b8a890' : '#8a6a3a', px + 1, py + 4);
    if (t.includes('-')) {
      f('#5a3a1e', px + 1, py + 3, 1, 2);
      return f(leaf, px + 1, py + 2);
    }
    const K = t.split('+')[1],
      ripe = FRUITS[K] && FRUITS[K].s === se;
    f('#5a3a1e', px + 1, py + 3, 1, 2);
    f(leafD, px, py, 3, 3);
    f(leaf, px, py - 1, 2, 3);
    if (white) f('#f4f8ff', px, py - 1, 2, 1);
    else if (ripe) {
      const col = { cherry: '#e8283a', peach: '#ffb08a', apple: '#ff4a3a', orange: '#ffa02a' }[K] || '#ff4a3a';
      f(col, px, py);
      f(col, px + 1, py + 2);
    }
  });
  /* the vineyard on its posts */
  VINE_SPOTS.forEach(([x, y]) => {
    const v = has(s.vines, x, y),
      px = x + 0,
      py = 20 + Math.round((y - 13) * 1.7);
    f('#8a6a3a', px, py, 1, 3);
    if (!v) return;
    f(leafD, px - 1, py + 1, 2, 2);
    f(leaf, px - 1, py, 2, 1);
    if (v.includes('+') && (se === 'Summer' || se === 'Fall')) f('#7a3ab0', px, py + 1, 1, 2);
  });
}
function hmPonds({ s, f, white }) {
  /* the four ponds, inside the horseshoe */
  [
    [26, 24],
    [34, 24],
    [26, 28],
    [34, 28],
  ].forEach(([x, y], i) => {
    f(white ? '#c8d0dc' : '#8a8a94', x - 1, y - 1, 7, 4);
    f(s.ice ? '#b8dcf0' : '#3a7ad8', x, y, 5, 2);
    f(s.ice ? '#e8f6ff' : '#7ab8f0', x + 1, y, 2, 1);
    if (s.fish[i] && !s.ice) f('#ff9a3a', x + 3, y + 1);
  });
}
function hmBuildings({ s, f, white }) {
  const { B, se } = s;
  /* buildings, from the back of the homestead to the front */
  const K = '#2a1a14';
  /* a barn-like building: x, its foot, width, wall height, roof height, colours */
  const shed = (x, foot, w, wh, rh, wall, roof, dark, door = '#4a2e1a') => {
    const y = foot - wh - rh;
    f(K, x - 1, y + rh, w + 2, wh + 1);
    f(wall, x, y + rh, w, wh);
    for (let k = 0; k < rh; k++) {
      const q = Math.max(0, rh - 1 - k);
      f(K, x - 2 + q, y + k, w + 4 - 2 * q, 1);
      f(white && k < rh - 1 ? '#f4f8ff' : k === rh - 1 ? dark : roof, x - 1 + q, y + k, w + 2 - 2 * q, 1);
    }
    f(K, x + 1, y - 1, w - 2, 1);
    if (door) f(door, x + Math.floor(w / 2) - 1, foot - 3, 2, 3);
    return y;
  };
  const glass = '#8ad0f0';
  /* the farmhouse: the biggest, with a chimney and a porch */
  f('#6a6a74', 29, 6, 2, 5);
  f(K, 29, 5, 2, 1);
  shed(27, 19, 11, 6, 5, '#f0e0b8', '#c0402c', '#8a2818');
  f(glass, 28, 14, 2, 2);
  f(glass, 35, 14, 2, 2);
  f('#8a6a3a', 26, 19, 13, 1);
  if (B.barn) {
    shed(12, 28, 8, 5, 5, '#c03028', '#565264', '#3a3848', null);
    f('#f4ece0', 14, 25, 4, 3);
    f('#8a2018', 15, 26, 2, 2);
    f('#f4ece0', 15, 21, 2, 1);
  }
  if (B.coop) {
    shed(13, 36, 6, 3, 3, '#c89248', '#d06a20', '#8a4210');
    f(glass, 13, 34);
  }
  if (B.rabbitry) {
    shed(13, 44, 7, 3, 3, '#a87838', '#92a44c', '#66743a');
    f('#e8e8e8', 14, 42);
    f('#e8e8e8', 18, 42);
  }
  if (B.stable) {
    shed(26, 41, 6, 3, 3, '#8a8894', '#565264', '#3a3848', null);
    f('#e8d8b0', 26, 38, 6, 1);
    f('#5a3418', 28, 38, 2, 3);
  }
  if (B.roastery) {
    f('#6a6874', 38, 32, 1, 4);
    shed(34, 41, 5, 3, 3, '#c0603e', '#565264', '#3a3848');
    f('#f0c060', 38, 39);
  }
  if (B.brewery) {
    f('#b05a34', 51, 18, 2, 6);
    shed(45, 28, 8, 4, 4, '#e0d4bc', '#94502c', '#643218');
    f('#5e3c20', 46, 24, 1, 4);
    f('#5e3c20', 51, 24, 1, 4);
  }
  if (B.winery) {
    shed(45, 36, 8, 3, 4, '#f0dcb8', '#d0502f', '#8e2e1a', '#5a2438');
    f('#7a3ab0', 46, 33);
    f('#7a3ab0', 51, 33);
    f('#4a8a34', 45, 33);
    f('#4a8a34', 52, 33);
  }
  if (B.aviary) {
    /* an iron cage under a slate roof */
    shed(45, 44, 8, 3, 3, '#3e3c4a', '#565264', '#2e2c3a', null);
    for (let x = 45; x < 53; x += 2) f('#9a9aa8', x, 41, 1, 3);
    f('#8ab4e8', 46, 42);
    f('#8ab4e8', 50, 42);
  }
  /* the hives, white boxes in a meadow of flowers */
  if (s.hives.length && se !== 'Winter')
    for (let k = 0; k < 14; k++)
      f(['#ff8ab8', '#ffd34a', '#ffffff', '#b48cff'][k % 4], 54 + ((k * 5) % 9), 19 + ((k * 7) % 11));
  HIVE_SPOTS.forEach(([x, y]) => {
    const i = (x - 33) / 2,
      j = y > 14 ? 1 : 0;
    if (!s.hives.includes(x + ',' + y)) return;
    f(K, 55 + i * 3, 21 + j * 4, 2, 3);
    f('#f0e4c8', 55 + i * 3, 21 + j * 4, 2, 2);
  });
  if (B.sugarmill) {
    f('#9a3a28', 61, 26, 1, 5);
    shed(56, 36, 6, 4, 3, '#ccaa78', '#96969c', '#66666e');
  }
  if (B.greenhouse) {
    shed(56, 45, 6, 4, 3, '#a8e0e8', '#c8f0f4', '#7ab8c8', null);
    f('#4fa848', 56, 42, 6, 2);
    f('#8a8894', 56, 44, 6, 1);
    for (const x of [58, 60]) f('#e8ffff', x, 39, 1, 5);
  }
}
function hmAnimals({ s, f }) {
  /* animals out in the grass */
  const spots = [
    [8, 24],
    [9, 29],
    [8, 34],
  ];
  for (let i = 0; i < s.cow; i++) {
    const [x, y] = spots[i];
    f('#ffffff', x, y, 3, 2);
    f('#2a2a2a', x + 1, y);
    f('#2a2a2a', x, y + 2);
    f('#2a2a2a', x + 2, y + 2);
  }
  for (let i = 0; i < s.sheep; i++) {
    f('#f4f0e4', 8 + (i % 2) * 2, 38 + i * 2, 2, 2);
    f('#3a3a3a', 10 + (i % 2) * 2, 38 + i * 2);
  }
  for (let i = 0; i < s.chicken; i++) {
    f('#ffffff', 20 + (i % 2), 32 + i * 2);
    f('#e83a2a', 20 + (i % 2), 31 + i * 2);
  }
}
function hmFence({ f, white }) {
  /* the fence all the way round, with the gate at the foot of the lane */
  const post = white ? '#e8eef8' : '#6a4424',
    rail = '#a07a48';
  for (const y of [0, 46]) {
    for (let x = 0; x < HMW; x++) if (!(y && x > 30 && x < 35)) f(rail, x, y, 1, 1);
    for (let x = 0; x < HMW; x += 4) if (!(y && x > 30 && x < 35)) f(post, x, y - 1, 1, 3);
  }
  for (const x of [0, HMW - 1]) {
    f(rail, x, 0, 1, 47);
    for (let y = 0; y < 46; y += 4) f(post, x, y - 1, 1, 2);
  }
  for (const x of [30, 35]) {
    f('#5a3a1e', x, 44, 1, 4);
    f('#e8c870', x, 43);
  }
}
// #endregion
// #region on the map
/* the picture, repainted if anything on it has changed (looked at twice a second) */
function hmPicture() {
  if (!hmShown || FRAME.n % 30 === 0) {
    const s = hmState(),
      k = hmKey(s);
    if (k !== hmShown) {
      hmPaint(s);
      hmShown = k;
    }
  }
  return hmCv;
}
/* where the world's top left corner falls on the screen, as mapRender works it out */
const hmOff = () => {
  const w = S.world,
    Z = S.zoom || 1;
  return [Math.round(w.x - (Z * W) / 2) - (W / 2 - (Z * W) / 2), Math.round(w.y - (Z * H) / 2) - (H / 2 - (Z * H) / 2)];
};
/* its spot on the screen, or null when it's out of sight */
function hmScreen() {
  const A = hmAt();
  if (!A || !S.flags) return null;
  const [ox, oy] = hmOff(),
    Z = S.zoom || 1,
    x = A.x - ox,
    y = A.y - oy;
  return x > W / 2 + (Z * W) / 2 ||
    y > H / 2 + (Z * H) / 2 ||
    x + HMW < W / 2 - (Z * W) / 2 ||
    y + HMH < H / 2 - (Z * H) / 2 - 8
    ? null
    : [x, y];
}
function drawHomestead() {
  const at = hmScreen();
  if (!at) return;
  const [x, y] = at;
  ctx.drawImage(hmPicture(), x, y - HM_UP);
  /* smoke from whatever has a fire in it */
  const B = (S.flags.farm && S.flags.farm.built) || {};
  for (const [cx, cy, on] of [
    [30, 4, true],
    [52, 17, B.brewery],
    [61, 25, B.sugarmill],
    [38, 31, B.roastery],
  ])
    if (on)
      for (let k = 0; k < 3; k++) {
        const t = (S.t * 0.35 + k / 3 + cx * 0.07) % 1;
        ctx.fillStyle = `rgba(236,236,244,${0.6 * (1 - t)})`;
        ctx.fillRect(
          Math.round(x + cx + Math.sin(t * 5 + k) * 1.5),
          Math.round(y + cy - t * 9),
          t > 0.4 ? 2 : 1,
          t > 0.4 ? 2 : 1
        );
      }
}
/* someone standing north of it is behind its roofs and trees */
const hmCut = document.createElement('canvas');
function hideBehindHomestead(F, X, Y, ox, oy) {
  const A = hmAt(),
    [, , bw, bh] = F.box;
  if (!A || F.y > A.y + 6 || X > A.x + HMW || X + bw < A.x || Y > A.y + HMH || Y + bh < A.y - HM_UP) return;
  hmCut.width = bw;
  hmCut.height = bh;
  hmCut.getContext('2d').drawImage(hmPicture(), A.x - X, A.y - HM_UP - Y);
  ctx.drawImage(hmCut, X - ox, Y - oy);
}
/* lamps in the windows after dark */
hook(
  'drawBlood',
  'v3.274: lamps in the homestead’s windows on the world map',
  db =>
    function (dt) {
      const r = db.apply(this, arguments),
        a = S.scene === 'map' ? nightAmt() : 0,
        at = a > 0.05 && hmScreen();
      if (!at) return r;
      const [x, y] = at,
        B = (S.flags.farm && S.flags.farm.built) || {},
        lamp = (lx, ly, w = 1, h = 1) => {
          ctx.fillStyle = `rgba(255,190,90,${0.16 * a})`;
          ctx.fillRect(x + lx - 2, y + ly - 1, w + 4, h + 2);
          ctx.fillRect(x + lx - 1, y + ly - 2, w + 2, h + 4);
          ctx.fillStyle = `rgba(255,222,130,${0.95 * a})`;
          ctx.fillRect(x + lx, y + ly, w, h);
        };
      lamp(28, 14, 2, 2);
      lamp(35, 14, 2, 2);
      lamp(30, 43);
      lamp(35, 43);
      if (B.brewery) lamp(48, 25, 2, 1);
      if (B.stable) lamp(28, 39, 2, 1);
      return r;
    }
);
// #endregion
// #region going in and coming out
/* walking onto any part of it goes in; coming out, or loading a save made on that ground, never sends you straight back */
hook(
  'mapUpdate',
  'v3.274: walk onto any part of the homestead to go in',
  mu =>
    function (dt) {
      const w = S.world,
        was = onHomestead(w.x, w.y),
        r = mu.apply(this, arguments),
        f = S.flags || {};
      if (S.scene !== 'map' || was || S.paused || S.dlg || !onHomestead(w.x, w.y)) return r;
      if ((f.ship && f.ship.boarded) || (f.boat && f.boat.boarded)) return r;
      enterInterior('farm');
      return r;
    }
);
/* leaveCastle calls this: you come out in front of the gate */
function outsideHomestead() {
  const A = hmAt();
  if (!A) return;
  S.world.x = A.x + 33;
  S.world.y = A.y + HMH + 5;
  S.world.townLock = false;
}
hook(
  'canLand',
  'v3.274: the Aurora doesn’t set down on the homestead',
  cl =>
    function () {
      return !onHomestead(S.world.x, S.world.y) && cl.apply(this, arguments);
    }
);
// #endregion
