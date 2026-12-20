/* ================= v3.235: the hidden coffee grove — a wild grove of coffee in a corner of the forest by the swamp. An old regular at the
   Valemont diner has heard of it. Clear and prune the bushes, pick the red cherries, hire a picking crew, and process the cherries washed or
   natural into green coffee for the roastery. The first batch is processed by hand. ================= */
Object.assign(GOODS, {
  cherries: { n: 'Coffee Cherries', sell: 20 },
  greencoffee_w: { n: 'Green Coffee (washed)', sell: 90 },
  greencoffee_n: { n: 'Green Coffee (natural)', sell: 90 },
});
Object.assign(XCAT, { cherries: 'fruit', greencoffee_w: 'spice', greencoffee_n: 'spice' });
const GV_W = 26,
  GV_H = 18,
  PICK_WAGE = 120,
  GV_CREW_MAX = 4,
  GV_RIPEN = 4;
const GV_BUSHES = [];
for (const y of [3, 5, 7, 9, 11]) for (let x = 3; x <= 17; x += 2) GV_BUSHES.push([x + (y % 4 === 1 ? 1 : 0), y]);
function grove() {
  return (
    S.flags.grove ||
    (S.flags.grove = {
      found: false,
      b: {},
      cherries: 0,
      batches: [],
      crew: 0,
      shed: false,
      learned: false,
      method: 'w',
      runs: 0,
    })
  );
}
const gvBush = (x, y) => {
  const G = grove(),
    k = x + ',' + y;
  return G.b[k] || (G.b[k] = { st: 'wild' });
};
const gvRipe = b => b.st === 'tame' && (S.flags.day || 1) >= b.rip;
// #region where the grove hides: a forest tile on the edge of the swamp, the one…
/* where the grove hides: a forest tile on the edge of the swamp, the one nearest Castle Valemont */
function gvSpot() {
  if (WORLD.grove !== undefined) return WORLD.grove;
  let best = null;
  const C = WORLD.castle || { x: WT / 2, y: HT / 2 };
  for (let y = 1; y < HT - 1; y++)
    for (let x = 1; x < WT - 1; x++) {
      if (WORLD.at(x, y) !== T_FOREST) continue;
      if (
        ![
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ].some(([dx, dy]) => WORLD.at(x + dx, y + dy) === T_SWAMP)
      )
        continue;
      const d = Math.hypot(x - C.x, y - C.y);
      if (!best || d < best.d) best = { x, y, d };
    }
  return (WORLD.grove = best);
}
hook(
  'mapUpdate',
  'v3.235: where the grove hides: a forest tile on the…',
  mu =>
    function (dt) {
      mu(dt);
      try {
        const w = S.world;
        if (!w || S.scene !== 'map' || S.cut || S.paused || w.townLock) return;
        const f = S.flags || {};
        if ((f.ship && f.ship.boarded) || (f.boat && f.boat.boarded)) return;
        const g = gvSpot();
        if (!g) return;
        const tx = Math.floor(w.x / TS),
          ty = Math.floor(w.y / TS);
        if (tx === g.x && ty === g.y) {
          const G = grove(),
            first = !G.found;
          G.found = true;
          if (!G.lastDay) G.lastDay = S.flags.day || 1;
          w.moving = false;
          enterInterior('coffeegrove');
          if (first)
            showDialog([
              'You push through a wall of ferns and vines… and step into a sunny clearing. Rows of glossy, dark-leaved bushes, tangled and gone wild, hung with red berries.',
              'Coffee! Someone planted this grove long ago and walked away from it.',
            ]);
        }
      } catch (e) {
        errNote(e, 'grove:enter');
      }
    }
);
// #endregion
// #region once you've heard the rumor, a few red berries show through the trees on…
/* once you've heard the rumor, a few red berries show through the trees on that tile */
hook(
  'mapRender',
  'v3.235: once you’ve heard the rumor, a few red berries…',
  mr =>
    function (dt) {
      mr.apply(this, arguments);
      try {
        const g = WORLD.grove,
          f = S.flags;
        if (!g || !f || !(f.groveRumor || (f.grove && f.grove.found)) || (S.zoom || 1) !== 1) return;
        const w = S.world,
          X = g.x * TS - w.x + W / 2,
          Y = g.y * TS - w.y + H / 2;
        if (X < -16 || Y < -16 || X > W || Y > H) return;
        for (const [x, y] of [
          [4, 9],
          [6, 10],
          [11, 7],
          [10, 11],
          [5, 12],
          [12, 10],
        ]) {
          ctx.fillStyle = '#d8283a';
          ctx.fillRect(Math.round(X + x), Math.round(Y + y), 1, 1);
        }
        ctx.fillStyle = 'rgba(255,200,200,.8)';
        ctx.fillRect(Math.round(X + 11), Math.round(Y + 6), 1, 1);
      } catch (e) {
        errNote(e, 'grove:hint');
      }
    }
);
// #endregion
// #region Old Tobin at the Valemont diner
/* Old Tobin at the Valemont diner */
hook(
  'dinerNpcs',
  'v3.235: Old Tobin at the Valemont diner',
  dn =>
    function (t) {
      const L = dn(t);
      if (t !== 'village' || L.some(n => n.tobin)) return L;
      L.push({
        x: 10,
        y: 6,
        spr: 'farmer',
        face: -1,
        tobin: 1,
        talk: () => {
          const G = S.flags.grove,
            f = S.flags;
          if (G && G.found)
            return [
              pick([
                'Tobin: You found it? The grove by the swamp? Well, I’ll be. Bring me a cup someday.',
                'Tobin: Coffee from our own woods. My cousin’s goat was right all along.',
              ]),
            ];
          f.groveRumor = true;
          return [
            'Old Tobin: Strange thing. My cousin’s goat went missing down in the swamp woods, southwest of the castle. Came back two days later, jittery as a squirrel, chewing on little red berries.',
            'Old Tobin: Folks say there’s a wild grove hidden down there, right where the forest meets the swamp. Something nobody’s tended in fifty years. Coffee, maybe.',
            'Old Tobin: You’d have to push through the trees to find it. Look for red berries.',
          ];
        },
      });
      return L;
    }
);

// #endregion
// #region the grove itself
/* ---------- the grove itself ---------- */
MAPS.coffeegrove = {
  id: 'coffeegrove',
  name: 'The Hidden Grove',
  dynamic: true,
  w: GV_W,
  h: GV_H,
  entry: { x: 12 * CT + 8, y: 15 * CT + 8 },
  out: 'You push back through the ferns into the forest.',
  get hello() {
    const G = grove(),
      t = Object.values(G.b).filter(b => b.st === 'tame').length;
    return t
      ? `The hidden grove. ${t} of ${GV_BUSHES.length} bushes tended${G.crew ? `, ${G.crew} picker${G.crew > 1 ? 's' : ''} at work` : ''}.`
      : 'The hidden grove. Wild coffee, tangled and overgrown.';
  },
  rooms: [{ n: 'Hidden Grove', x0: 0, y0: 0, x1: GV_W - 1, y1: GV_H - 1 }],
  get npcs() {
    return gvNpcs();
  },
  build() {
    const g = gridFill(GV_W, GV_H, 's');
    for (let x = 0; x < GV_W; x++) {
      g[0][x] = '^';
      g[GV_H - 1][x] = '^';
    }
    for (let y = 0; y < GV_H; y++) {
      g[y][0] = '^';
      g[y][GV_W - 1] = '^';
    }
    for (const [x, y] of GV_BUSHES) g[y][x] = 'ა';
    for (const [x, y] of [
      [2, 2],
      [19, 4],
      [2, 8],
      [19, 10],
      [2, 13],
    ])
      g[y][x] = 'ბ';
    g[2][21] = 'კ';
    g[2][22] = 'Щ';
    g[3][21] = 'Щ';
    g[3][22] = 'Щ';
    g[6][21] = 'ი';
    for (const [x, y] of [
      [22, 6],
      [23, 6],
      [21, 7],
      [22, 7],
      [23, 7],
    ])
      g[y][x] = 'Щ';
    g[9][23] = 'მ';
    for (const x of [3, 5, 7, 9]) g[14][x] = 'გ';
    for (const x of [4, 6, 8, 10]) g[14][x] = 'Щ';
    g[13][15] = 'დ';
    g[13][16] = 'ე';
    g[13][17] = 'ვ';
    g[13][18] = 'Щ';
    g[14][20] = 'ზ';
    g[14][22] = 'თ';
    g[12][23] = 'ლ';
    g[GV_H - 1][12] = 'E';
    g[GV_H - 1][13] = 'E';
    return g;
  },
  onEnter() {
    gvTick();
    BIGART = null;
  },
  isoBig: true,
};
MAPS.coffeegrove.isoRooms = [
  {
    n: 'The Hidden Grove',
    x: 1,
    z: 1,
    W: GV_W - 2,
    D: GV_H - 2,
    RH: 2.6,
    st: {
      wall: '#2a4a22',
      wall2: '#2a4a22',
      trim: '#1a3018',
      floor: '#5a8a3a',
      rug: '#5a8a3a',
      rugB: '#5a8a3a',
      curt: '#1a3018',
    },
  },
];
for (const c of 'აბგდევზთიკლმ') C_BLOCK.add(c);
if (OUTDOOR.add) OUTDOOR.add('coffeegrove');
function gvNpcs() {
  const G = grove(),
    L = [];
  const spots = [
    [6, 4],
    [12, 6],
    [8, 10],
    [14, 8],
  ];
  for (let i = 0; i < G.crew; i++) {
    const [x, y] = spots[i];
    L.push({
      x,
      y,
      spr: ['farmer', 'woman2', 'man', 'woman'][i],
      wander: { x0: 3, y0: 3, x1: 18, y1: 12 },
      talk: () => [
        pick([
          'Picker: Only the red ones! Green beans make a sour cup.',
          'Picker: Ripe cherries come off with a little twist. The green ones hang on.',
          'Picker: The shade trees keep the bushes happy. Coffee hates full sun.',
          'Picker: Five pounds of cherries makes about one pound of beans, once the fruit and husks are off.',
        ]),
      ],
    });
  }
  return L;
}
// #endregion
// #region the day: tended bushes ripen; the crew clears, picks and processes
/* the day: tended bushes ripen; the crew clears, picks and processes */
function gvDay(d, last) {
  const G = S.flags.grove;
  if (!G || !G.found) return;
  const news = [],
    F = farm();
  for (let i = G.batches.length - 1; i >= 0; i--) {
    const b = G.batches[i];
    if (b.done <= d) {
      const k = b.m === 'w' ? 'greencoffee_w' : 'greencoffee_n';
      if (F) {
        F.crates[k] = (F.crates[k] || 0) + b.out;
        news.push(
          `The grove finished a ${b.m === 'w' ? 'washed' : 'natural'} batch: ${b.out} green coffee, carted to the farm.`
        );
      }
      G.batches.splice(i, 1);
    }
  }
  if (G.crew > 0) {
    const cost = G.crew * PICK_WAGE;
    if (S.gil >= cost) {
      S.gil -= cost;
      let cleared = 0,
        picked = 0;
      for (let i = 0; i < G.crew; i++) {
        const w = GV_BUSHES.map(([x, y]) => gvBush(x, y)).find(b => b.st === 'wild');
        if (w) {
          w.st = 'tame';
          w.rip = d + 2;
          cleared++;
        }
      }
      let cap = G.crew * 6;
      for (const [x, y] of GV_BUSHES) {
        const b = gvBush(x, y);
        if (cap > 0 && gvRipe(b)) {
          b.rip = d + GV_RIPEN;
          G.cherries += 5;
          picked++;
          cap--;
        }
      }
      news.push(
        `Your ${G.crew} picker${G.crew > 1 ? 's' : ''} ${cleared ? `cleared ${cleared} wild bush${cleared > 1 ? 'es' : ''} and ` : ''}picked ${picked * 5} pounds of cherries.`
      );
      if (G.learned)
        while (G.cherries >= 10 && G.batches.length < 4) {
          const n = Math.min(G.cherries, 30);
          G.cherries -= n;
          gvBatch(G.method, n, 0.55);
        }
    } else news.push('The pickers couldn’t be paid this morning, so they sat in the shade all day.');
  }
  if (last && news.length && F) F.news = (F.news || []).concat(news).slice(-8);
  BIGART = null;
}
function gvBatch(m, n, q) {
  const G = grove(),
    d = S.flags.day || 1,
    out = Math.max(1, Math.round((n / 5) * (0.85 + 0.3 * (q || 0.5))));
  G.batches.push({ m, n, out, done: d + (m === 'w' ? 3 : 6) });
  G.runs++;
  saveGame();
  return out;
}
function gvTick() {
  const d = S.flags.day || 1;
  const G = S.flags.grove;
  if (!G) return;
  for (let k = G.lastDay || d; k < d; k++) gvDay(k + 1, k + 1 === d);
  G.lastDay = d;
}
layer('tickClock', 'grove-day', function (next, dt) {
  const r = next(dt);
  try {
    if (S.flags && S.flags.grove && S.flags.grove.found && (S.flags.grove.lastDay || 0) < (S.flags.day || 1)) gvTick();
  } catch (e) {
    errNote(e, 'grove:tick');
  }
  return r;
});

// #endregion
// #region drawing the grove
/* ---------- drawing the grove ---------- */
const gvShade = pShade;
Object.assign(BIG_TILE, {
  'ა': (K, X, Z, tx, ty) => {
    const b = gvBush(tx, ty),
      wild = b.st === 'wild',
      ripe = gvRipe(b),
      d = S.flags.day || 1,
      grow = b.st === 'tame' ? Math.max(0, 1 - (b.rip - d) / GV_RIPEN) : 0;
    return [
      [X - 0.15, Z - 0.15, X + 1.15, Z + 1.15, wild ? 2.1 : 1.9],
      a => {
        const P = K.P,
          cx = X + 0.5,
          cz = Z + 0.5,
          seed = tx * 7 + ty * 13;
        /* shadow on the ground */ a.P(
          [P(cx - 0.55, 0, cz - 0.4), P(cx + 0.5, 0, cz - 0.5), P(cx + 0.6, 0, cz + 0.45), P(cx - 0.45, 0, cz + 0.55)],
          'rgba(20,40,10,.35)'
        );
        if (wild) {
          /* overgrown: a tangled mound with climbing vines and stray branches */ for (let i = 0; i < 130; i++) {
            const r = ((i * 37 + seed) % 97) / 97,
              an = i * 2.399 + seed,
              h = 0.15 + r * 1.75,
              rr = (1 - h / 2.1) * 0.72 * Math.sqrt(((i * 53) % 89) / 89 + 0.15);
            const [px, py] = P(cx + Math.cos(an) * rr, h, cz + Math.sin(an) * rr);
            a.E(px, py, 3.2, 2.0, ['#1a3414', '#24441a', '#2e521e', '#3a6024', '#46702a'][i % 5]);
            if (i % 9 === 0) a.E(px + 0.8, py - 0.6, 1, 0.5, '#6a9a48');
          }
          for (let k = 0; k < 6; k++) {
            const an = k * 1.1 + seed;
            a.L(
              [
                P(cx + Math.cos(an) * 0.5, 0, cz + Math.sin(an) * 0.5),
                P(cx + Math.cos(an + 0.5) * 0.3, 1.1, cz + Math.sin(an + 0.5) * 0.3),
                P(cx + Math.cos(an + 1) * 0.45, 1.8, cz + Math.sin(an + 1) * 0.45),
              ],
              0.5,
              '#5a4a24'
            );
          }
          for (let i = 0; i < 12; i++) {
            const an = i * 1.7 + seed,
              h = 0.5 + (i % 5) * 0.3;
            const [px, py] = P(cx + Math.cos(an) * 0.5, h, cz + Math.sin(an) * 0.5);
            a.E(px, py, 0.9, 0.9, i % 3 ? '#a8283a' : '#6a8a2a');
          }
          return;
        }
        /* a pruned bush: a short trunk, layered branches of paired glossy leaves, cherries clustered along the branches */
        a.L([P(cx, 0, cz), P(cx, 0.5, cz)], 1.6, '#5a4024');
        for (let lv = 0; lv < 4; lv++) {
          const h = 0.45 + lv * 0.33,
            rr = 0.55 - lv * 0.1;
          for (let k = 0; k < 6; k++) {
            const an = (k * Math.PI) / 3 + lv * 0.5;
            a.L([P(cx, h - 0.05, cz), P(cx + Math.cos(an) * rr, h + 0.08, cz + Math.sin(an) * rr)], 0.45, '#5a4024');
            for (let j = 1; j <= 3; j++) {
              const u = j / 3.2,
                [lx, ly] = P(cx + Math.cos(an) * rr * u, h + 0.04 + u * 0.06, cz + Math.sin(an) * rr * u);
              a.E(lx - 1.1, ly, 1.5, 0.8, lv % 2 ? '#2a5a24' : '#326a2a');
              a.E(lx + 1.1, ly - 0.3, 1.5, 0.8, '#3a7a30');
              a.E(lx + 0.2, ly - 0.6, 0.6, 0.3, '#7ab060');
              if (lv < 3 && j > 1 && grow > 0.2) {
                const ripeK = grow >= 0.99,
                  col = ripeK ? ((k + j + lv) % 5 === 0 ? '#d8a030' : '#c8182a') : grow > 0.6 ? '#a8b040' : '#6aa040';
                for (let q = 0; q < 3; q++) a.E(lx - 0.8 + q * 0.8, ly + 0.9, 0.75, 0.75, col);
                if (ripeK) a.E(lx - 0.6, ly + 0.6, 0.25, 0.25, '#ff8080');
              }
            }
          }
        }
        const [tx2, ty2] = P(cx, 2.0, cz);
        if (grow < 0.2 && b.st === 'tame')
          for (let q = 0; q < 5; q++) a.E(tx2 - 4 + q * 2, ty2 + 5 + (q % 2), 0.8, 0.8, '#f8f4ec');
        if (ripe) {
          const [sx, sy] = P(cx + 0.5, 1.6, cz - 0.3);
          a.E(sx, sy, 1, 1, 'rgba(255,255,255,.5)');
        }
      },
    ];
  },
  'ბ': (K, X, Z, tx, ty) => [
    [X - 0.8, Z - 0.8, X + 1.8, Z + 1.8, 4.2],
    a => {
      const P = K.P,
        cx = X + 0.5,
        cz = Z + 0.5; /* a tall shade tree: rough trunk, broad canopy */
      a.P(
        [P(cx - 0.8, 0, cz - 0.6), P(cx + 0.9, 0, cz - 0.7), P(cx + 1, 0, cz + 0.8), P(cx - 0.7, 0, cz + 0.9)],
        'rgba(20,40,10,.3)'
      );
      K.cyl(a, cx, cz, 0.16, 0, 2.6, '#4a3420', '#5a4028');
      for (let k = 0; k < 5; k++)
        a.L([P(cx - 0.1 + k * 0.05, 0.2, cz + 0.15), P(cx - 0.08 + k * 0.05, 2.4, cz + 0.15)], 0.3, '#3a2414');
      a.L([P(cx, 2.0, cz), P(cx + 0.6, 2.8, cz - 0.2)], 1, '#4a3420');
      a.L([P(cx, 2.2, cz), P(cx - 0.5, 3.0, cz + 0.2)], 1, '#4a3420');
      for (let i = 0; i < 70; i++) {
        const an = i * 2.399,
          r = Math.sqrt(((i * 41) % 97) / 97) * 1.15,
          h = 2.8 + (((i * 17) % 13) / 13) * 1.2 - r * 0.4;
        const [px, py] = P(cx + Math.cos(an) * r, h, cz + Math.sin(an) * r);
        a.E(px, py, 3, 2, ['#1e4a1c', '#2a5a22', '#36702a', '#428036'][i % 4]);
      }
    },
  ],
  'კ': (K, X, Z) => [
    [X, Z, X + 2, Z + 2, 0.5],
    a => {
      const P = K.P;
      /* the spring: a clear pool ringed with mossy stones */ a.P(
        [
          P(X + 0.2, 0, Z + 0.4),
          P(X + 1.2, 0, Z + 0.1),
          P(X + 1.9, 0, Z + 0.7),
          P(X + 1.6, 0, Z + 1.8),
          P(X + 0.5, 0, Z + 1.7),
        ],
        '#3a6a8a'
      );
      a.P(
        [
          P(X + 0.4, 0.01, Z + 0.6),
          P(X + 1.2, 0.01, Z + 0.35),
          P(X + 1.6, 0.01, Z + 0.8),
          P(X + 1.4, 0.01, Z + 1.5),
          P(X + 0.6, 0.01, Z + 1.4),
        ],
        '#5a9ac0'
      );
      for (let i = 0; i < 11; i++) {
        const an = (i / 11) * Math.PI * 2,
          [sx, sy] = P(X + 1 + Math.cos(an) * 0.85, 0.08, Z + 1 + Math.sin(an) * 0.8);
        a.E(sx, sy, 2.2, 1.5, i % 2 ? '#7a7a6a' : '#6a6a5a');
        a.E(sx - 0.5, sy - 0.6, 1, 0.5, '#5a8a3a');
      }
      for (const [x, z] of [
        [0.3, 0.3],
        [1.7, 1.6],
      ])
        for (let k = 0; k < 4; k++)
          a.L([P(X + x + k * 0.05, 0, Z + z), P(X + x + k * 0.08 - 0.05, 0.5 + k * 0.05, Z + z)], 0.4, '#5a8a3a');
    },
  ],
  'ი': (K, X, Z) => {
    const G = S.flags.grove || {};
    return [
      [X, Z, X + 3, Z + 2, 2.4],
      a => {
        const B = K.box,
          P = K.P; /* the pickers' shed: a ruin until you rebuild it */
        if (!G.shed) {
          for (const [x, z] of [
            [0.1, 0.1],
            [2.8, 0.1],
            [0.1, 1.8],
          ])
            B(a, X + x, X + x + 0.12, 0, 1.3 + ((x + z) % 1) * 0.4, Z + z, Z + z + 0.12, '#4a3420', '#5a4028');
          B(a, X + 0.1, X + 2.9, 0, 0.15, Z + 0.1, Z + 1.9, '#5a4a3a', '#6a5a48');
          for (let k = 0; k < 6; k++)
            B(
              a,
              X + 0.3 + k * 0.35,
              X + 0.5 + k * 0.35,
              0.15,
              0.2,
              Z + 0.4 + (k % 3) * 0.4,
              Z + 1.3,
              '#6a5038',
              '#7a6044'
            );
          a.L([P(X + 0.2, 1.4, Z + 0.2), P(X + 2.0, 0.4, Z + 1.6)], 1.2, '#4a3420');
          for (let i = 0; i < 20; i++) {
            const [vx, vy] = P(X + 0.1 + (i % 5) * 0.6, 0.3 + (i % 4) * 0.25, Z + 0.15 + ((i * 3) % 5) * 0.35);
            a.E(vx, vy, 1.6, 1, i % 2 ? '#2a4a1c' : '#3a5a24');
          }
          return;
        }
        B(a, X + 0.1, X + 2.9, 0, 1.4, Z + 0.15, Z + 1.85, '#7a5a3a', '#8a6a48');
        for (let x = 0.3; x < 2.9; x += 0.3)
          K.q(
            a,
            [
              [X + x, 0, Z + 1.851],
              [X + x + 0.02, 0, Z + 1.851],
              [X + x + 0.02, 1.4, Z + 1.851],
              [X + x, 1.4, Z + 1.851],
            ],
            '#5a4028'
          );
        K.q(
          a,
          [
            [X + 1.2, 0, Z + 1.86],
            [X + 1.8, 0, Z + 1.86],
            [X + 1.8, 1.1, Z + 1.86],
            [X + 1.2, 1.1, Z + 1.86],
          ],
          '#3a2418'
        );
        for (const [x0, x1] of [
          [0.4, 0.9],
          [2.1, 2.6],
        ])
          K.q(
            a,
            [
              [X + x0, 0.6, Z + 1.86],
              [X + x1, 0.6, Z + 1.86],
              [X + x1, 1.0, Z + 1.86],
              [X + x0, 1.0, Z + 1.86],
            ],
            '#f0c870'
          );
        a.P([P(X, 1.4, Z + 2.05), P(X + 3, 1.4, Z + 2.05), P(X + 3, 2.3, Z + 1), P(X, 2.3, Z + 1)], '#6a7a4a');
        a.P([P(X, 1.4, Z - 0.05), P(X + 3, 1.4, Z - 0.05), P(X + 3, 2.3, Z + 1), P(X, 2.3, Z + 1)], '#5a6a3a');
        for (let x = 0.2; x < 3; x += 0.25) a.L([P(X + x, 1.42, Z + 2.05), P(X + x, 2.28, Z + 1.02)], 0.35, '#4a5a2a');
        K.cyl(a, X + 0.3, Z + 2.25, 0.18, 0, 0.5, '#5a3418', '#7a4a24');
        for (let q = 0; q < 6; q++) {
          const [cx2, cy2] = K.P(X + 0.24 + (q % 3) * 0.06, 0.52, Z + 2.2 + Math.floor(q / 3) * 0.08);
          a.E(cx2, cy2, 0.7, 0.7, '#c8182a');
        }
      },
    ];
  },
  'მ': (K, X, Z) => [
    [X, Z, X + 1, Z + 1, 1.6],
    a => {
      const B = K.box,
        G = S.flags.grove || {};
      /* a notice board: PICKERS WANTED */ B(a, X + 0.45, X + 0.55, 0, 1.5, Z + 0.45, Z + 0.55, '#4a3420', '#5a4028');
      B(a, X + 0.1, X + 0.9, 0.8, 1.45, Z + 0.5, Z + 0.56, '#6a4a2a', '#8a6a3a');
      K.q(
        a,
        [
          [X + 0.18, 0.88, Z + 0.57],
          [X + 0.82, 0.88, Z + 0.57],
          [X + 0.82, 1.36, Z + 0.57],
          [X + 0.18, 1.36, Z + 0.57],
        ],
        '#e8dcc0'
      );
      for (let k = 0; k < 4; k++)
        a.L(
          [K.P(X + 0.24, 1.28 - k * 0.1, Z + 0.575), K.P(X + 0.24 + (k % 2 ? 0.4 : 0.55), 1.28 - k * 0.1, Z + 0.575)],
          0.4,
          '#3a2418'
        );
      const [rx, ry] = K.P(X + 0.7, 1.08, Z + 0.575);
      a.E(rx, ry, 1.2, 1.2, '#c8182a');
    },
  ],
  'გ': (K, X, Z, tx) => {
    const G = S.flags.grove || {},
      nat = (G.batches || []).filter(b => b.m === 'n'),
      i = (tx - 3) / 2,
      on = nat[i];
    return [
      [X, Z, X + 2, Z + 1, 1.1],
      a => {
        const B = K.box; /* a raised drying bed: legs, a mesh screen, cherries spread thin */
        for (const x of [0.1, 1.8])
          for (const z of [0.15, 0.75]) B(a, X + x, X + x + 0.08, 0, 0.8, Z + z, Z + z + 0.08, '#4a3420', '#5a4028');
        B(a, X + 0.05, X + 1.95, 0.8, 0.88, Z + 0.1, Z + 0.9, '#6a4a2a', '#8a6a3a');
        K.q(
          a,
          [
            [X + 0.12, 0.885, Z + 0.16],
            [X + 1.88, 0.885, Z + 0.16],
            [X + 1.88, 0.885, Z + 0.84],
            [X + 0.12, 0.885, Z + 0.84],
          ],
          '#3a3a3a'
        );
        for (let u = 0.2; u < 1.85; u += 0.15)
          a.L([K.P(X + u, 0.886, Z + 0.16), K.P(X + u, 0.886, Z + 0.84)], 0.2, '#5a5a5a');
        if (on) {
          const d = S.flags.day || 1,
            pr = Math.max(0, Math.min(1, 1 - (on.done - d) / 6)),
            col = gvMix('#c8182a', '#4a1a14', pr);
          for (let k = 0; k < 44; k++) {
            const [cx2, cy2] = K.P(X + 0.2 + (k % 11) * 0.15, 0.9, Z + 0.22 + Math.floor(k / 11) * 0.16);
            a.E(cx2, cy2, 0.85 - pr * 0.2, 0.6, col);
          }
        }
      },
    ];
  },
  'დ': (K, X, Z) => [
    [X, Z, X + 1, Z + 1, 1.8],
    a => {
      const B = K.box,
        P =
          K.P; /* the hand depulper: a hopper over a spiked drum, a big crank wheel, pulp out one chute, beans the other */
      for (const [x, z] of [
        [0.15, 0.2],
        [0.75, 0.2],
        [0.15, 0.75],
        [0.75, 0.75],
      ])
        B(a, X + x, X + x + 0.1, 0, 0.8, Z + z, Z + z + 0.1, '#4a4a52', '#6a6a74');
      B(a, X + 0.1, X + 0.9, 0.8, 0.9, Z + 0.15, Z + 0.85, '#5a5a64', '#7a7a86');
      K.cyl(a, X + 0.5, Z + 0.5, 0.28, 0.9, 1.2, '#7a7a86', '#9a9aa8');
      a.P(
        [P(X + 0.2, 1.65, Z + 0.2), P(X + 0.8, 1.65, Z + 0.2), P(X + 0.8, 1.65, Z + 0.8), P(X + 0.2, 1.65, Z + 0.8)],
        '#8a6a3a'
      );
      a.P(
        [P(X + 0.2, 1.65, Z + 0.8), P(X + 0.8, 1.65, Z + 0.8), P(X + 0.6, 1.2, Z + 0.6), P(X + 0.4, 1.2, Z + 0.6)],
        '#6a4a2a'
      );
      for (let k = 0; k < 6; k++) {
        const [cx2, cy2] = P(X + 0.32 + (k % 3) * 0.12, 1.66, Z + 0.4 + Math.floor(k / 3) * 0.15);
        a.E(cx2, cy2, 0.9, 0.7, '#c8182a');
      }
      const [wx, wy] = P(X + 0.95, 1.05, Z + 0.5);
      a.E(wx, wy, 3.4, 3.4, '#3a3a44');
      a.E(wx, wy, 2.6, 2.6, '#6a6a74');
      for (let i = 0; i < 4; i++) {
        const t = (i * Math.PI) / 2;
        a.L(
          [
            [wx, wy],
            [wx + Math.cos(t) * 2.8, wy + Math.sin(t) * 2.8],
          ],
          0.4,
          '#3a3a44'
        );
      }
      a.L(
        [
          [wx + 2.4, wy - 1.8],
          [wx + 3.4, wy - 3.2],
        ],
        0.6,
        '#3a3a44'
      );
      B(a, X + 0.05, X + 0.3, 0.3, 0.5, Z + 0.85, Z + 1.05, '#6a6a74', '#8a8a96');
      const [px, py] = P(X + 0.15, 0.05, Z + 1.05);
      a.E(px, py, 2.4, 0.9, '#8a2a20');
    },
  ],
  'ე': (K, X, Z) => {
    const G = S.flags.grove || {},
      on = (G.batches || []).some(b => b.m === 'w');
    return [
      [X, Z, X + 1, Z + 1, 0.9],
      a => {
        const B = K.box; /* the fermentation tank: stone, waist-high, beans resting under water */
        B(a, X + 0.05, X + 0.95, 0, 0.75, Z + 0.08, Z + 0.92, '#8a8a7a', '#a8a898');
        K.q(
          a,
          [
            [X + 0.15, 0.76, Z + 0.18],
            [X + 0.85, 0.76, Z + 0.18],
            [X + 0.85, 0.76, Z + 0.82],
            [X + 0.15, 0.76, Z + 0.82],
          ],
          on ? '#7a8a6a' : '#4a5a4a'
        );
        if (on)
          for (let k = 0; k < 12; k++) {
            const [bx, by] = K.P(X + 0.22 + (k % 4) * 0.17, 0.765, Z + 0.28 + Math.floor(k / 4) * 0.18);
            a.E(bx, by, 0.8, 0.5, '#e8d8a8');
          }
        for (let k = 0; k < 4; k++)
          K.q(
            a,
            [
              [X + 0.05 + k * 0.23, 0.1, Z + 0.921],
              [X + 0.25 + k * 0.23, 0.1, Z + 0.921],
              [X + 0.25 + k * 0.23, 0.65, Z + 0.921],
              [X + 0.05 + k * 0.23, 0.65, Z + 0.921],
            ],
            k % 2 ? '#7a7a6a' : '#9a9a8a'
          );
      },
    ];
  },
  'ვ': (K, X, Z) => [
    [X, Z, X + 2, Z + 1, 0.6],
    a => {
      const B = K.box,
        P = K.P,
        t =
          performance.now() /
          1000; /* the washing channel: a long wooden trough with running water; floaters skimmed off the top */
      B(a, X + 0.05, X + 1.95, 0, 0.45, Z + 0.25, Z + 0.75, '#5a4028', '#7a5a38');
      K.q(
        a,
        [
          [X + 0.1, 0.46, Z + 0.3],
          [X + 1.9, 0.46, Z + 0.3],
          [X + 1.9, 0.46, Z + 0.7],
          [X + 0.1, 0.46, Z + 0.7],
        ],
        '#6a9ab8'
      );
      for (let k = 0; k < 5; k++) {
        const u = (k / 5) % 1;
        a.L([P(X + 0.2 + u * 1.6, 0.47, Z + 0.4), P(X + 0.35 + u * 1.6, 0.47, Z + 0.45)], 0.3, '#c8e4f4');
      }
      for (let k = 0; k < 8; k++) {
        const [bx, by] = P(X + 0.3 + k * 0.2, 0.465, Z + 0.55);
        a.E(bx, by, 0.7, 0.45, '#d8c898');
      }
      a.L([P(X + 1.95, 0.4, Z + 0.5), P(X + 2.1, 0.1, Z + 0.5)], 0.8, '#6a9ab8');
    },
  ],
  'ზ': (K, X, Z) => [
    [X, Z, X + 1, Z + 1, 1.9],
    a => {
      const P = K.P; /* the hulling mortar: a hollowed log with a long pestle; a winnowing basket beside it */
      K.cyl(a, X + 0.4, Z + 0.45, 0.3, 0, 0.75, '#6a4a2a', '#8a6a3a');
      K.disc(a, X + 0.4, 0.751, Z + 0.45, 0.2, '#3a2414');
      for (let k = 0; k < 6; k++) {
        const [bx, by] = P(X + 0.32 + (k % 3) * 0.07, 0.755, Z + 0.4 + Math.floor(k / 3) * 0.08);
        a.E(bx, by, 0.6, 0.4, '#c8b888');
      }
      a.L([P(X + 0.42, 0.6, Z + 0.45), P(X + 0.5, 1.9, Z + 0.35)], 1.2, '#a8804a');
      const [bx, by] = P(X + 0.78, 0.12, Z + 0.8);
      a.E(bx, by, 4, 1.6, '#a8804a');
      a.E(bx, by, 3.2, 1.2, '#c8a868');
      for (let k = 0; k < 5; k++) a.E(bx - 2 + k, by, 0.5, 0.3, '#e8d8a8');
    },
  ],
  'თ': (K, X, Z) => [
    [X, Z, X + 1, Z + 1, 1.0],
    a => {
      const B = K.box; /* the sorting table: green beans spread out, the bad ones picked into a cup */
      for (const x of [0.1, 0.82])
        for (const z of [0.15, 0.75]) B(a, X + x, X + x + 0.08, 0, 0.82, Z + z, Z + z + 0.08, '#4a3420', '#5a4028');
      B(a, X + 0.05, X + 0.95, 0.82, 0.88, Z + 0.1, Z + 0.9, '#6a4a2a', '#a8804a');
      for (let k = 0; k < 30; k++) {
        const [bx, by] = K.P(X + 0.15 + (k % 6) * 0.13, 0.885, Z + 0.2 + Math.floor(k / 6) * 0.13);
        a.E(bx, by, 0.7, 0.45, k % 11 === 3 ? '#3a2a1a' : '#b8c08a');
      }
      K.cyl(a, X + 0.8, Z + 0.25, 0.08, 0.88, 0.98, '#c8b890', '#e0d0a8');
    },
  ],
  'ლ': (K, X, Z) => {
    const F = S.flags.farm ? farm().crates : {};
    return [
      [X, Z, X + 1, Z + 1, 1.0],
      a => {
        /* burlap sacks of green coffee, stamped with a cherry */ for (const [x, z, y] of [
          [0.3, 0.35, 0],
          [0.7, 0.4, 0],
          [0.5, 0.7, 0],
          [0.5, 0.5, 0.45],
        ]) {
          K.cyl(a, X + x, Z + z, 0.2, y, y + 0.42, '#a8885a', '#c8a878');
          K.cyl(a, X + x, Z + z, 0.1, y + 0.42, y + 0.5, '#988050', '#b89868');
          const [lx, ly] = K.P(X + x, y + 0.22, Z + z + 0.2);
          a.E(lx, ly, 1, 1, '#c8182a');
        }
      },
    ];
  },
});
const gvMix = (a, b, t) => {
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)),
    A = p(a),
    B = p(b);
  return (
    '#' +
    A.map((v, i) =>
      Math.round(v + (B[i] - v) * t)
        .toString(16)
        .padStart(2, '0')
    ).join('')
  );
};
// #endregion
// #region the clearing: grass, a path, the forest wall all round and the swamp…
/* the clearing: grass, a path, the forest wall all round and the swamp creeping in at the left */
hook(
  'bigPaint',
  'v3.235: the clearing: grass, a path, the forest wall…',
  bp =>
    function (R) {
      const A = bp(R);
      if (!IM || IM.id !== 'coffeegrove') return A;
      const v = A.v,
        K = bigKit(v),
        { P, q } = K;
      A.shell = hdPaint(v.cw, v.ch, {
        draw: a => {
          a.R(0, 0, v.cw, v.ch, '#16241a');
          q(
            a,
            [
              [0, 0, 0],
              [R.W, 0, 0],
              [R.W, 0, R.D],
              [0, 0, R.D],
            ],
            '#4a7a30'
          );
          for (let i = 0; i < R.W * R.D * 4; i++) {
            const x = (((i * 73) % 997) / 997) * R.W,
              z = (((i * 131) % 991) / 991) * R.D,
              an = (i % 7) * 0.45;
            a.L(
              [P(x, 0, z), P(x + Math.cos(an) * 0.18, 0.12, z + Math.sin(an) * 0.18)],
              0.4,
              ['#5a8a3a', '#3e6a28', '#6a9a48'][i % 3]
            );
          }
          for (let z = 0; z < R.D; z++) {
            const w = Math.max(0, 2.4 - Math.abs(z - 9) * 0.25);
            if (w > 0)
              q(
                a,
                [
                  [0, 0, z],
                  [w, 0, z],
                  [w + 0.2, 0, z + 1],
                  [0, 0, z + 1],
                ],
                '#3a4a2a'
              );
          }
          for (let i = 0; i < 14; i++) {
            const z = 4 + i * 0.9,
              x = 0.2 + (i % 3) * 0.4;
            q(
              a,
              [
                [x, 0, z],
                [x + 0.7, 0, z + 0.1],
                [x + 0.6, 0, z + 0.5],
                [x, 0, z + 0.45],
              ],
              '#3a5a4a'
            );
            for (let k = 0; k < 3; k++)
              a.L([P(x + 0.2 + k * 0.15, 0, z + 0.2), P(x + 0.2 + k * 0.15, 0.6, z + 0.15)], 0.4, '#5a7a3a');
          }
          for (let z = R.D - 2; z >= 12; z -= 0.5)
            q(
              a,
              [
                [11, 0, z],
                [13, 0, z],
                [13, 0, z + 0.5],
                [11, 0, z + 0.5],
              ],
              z % 1 ? '#8a6a3a' : '#7a5a30'
            );
          for (let x = 3; x < 11; x += 0.5)
            q(
              a,
              [
                [x, 0, 12.6],
                [x + 0.5, 0, 12.6],
                [x + 0.5, 0, 13.4],
                [x, 0, 13.4],
              ],
              '#7a5a30'
            );
          for (let x = -1; x <= R.W; x += 0.7) {
            const h = 2.2 + ((x * 7) % 3) * 0.4;
            for (let i = 0; i < 14; i++) {
              const an = i * 2.399,
                r = (((i * 31) % 17) / 17) * 0.7;
              const [px, py] = P(x + Math.cos(an) * r, h + (((i * 13) % 7) / 7) * 0.9, -0.3 + Math.sin(an) * r * 0.4);
              a.E(px, py, 4, 2.6, ['#14301a', '#1e4022', '#284e26'][i % 3]);
            }
            a.L([P(x, 0, -0.2), P(x, h, -0.2)], 1, '#2a1a10');
          }
          for (let z = 0; z <= R.D; z += 0.7) {
            const h = 2.0 + ((z * 5) % 3) * 0.4;
            for (let i = 0; i < 12; i++) {
              const an = i * 2.399,
                r = (((i * 31) % 17) / 17) * 0.6;
              const [px, py] = P(-0.3 + Math.sin(an) * r * 0.4, h + (((i * 13) % 7) / 7) * 0.8, z + Math.cos(an) * r);
              a.E(px, py, 3.6, 2.4, ['#14301a', '#1e4022', '#284e26'][i % 3]);
            }
            a.L([P(-0.2, 0, z), P(-0.2, h, z)], 1, '#2a1a10');
          }
        },
      });
      return A;
    }
);
// #endregion
// #region fireflies and swamp mist after dark, a few butterflies by day
/* fireflies and swamp mist after dark, a few butterflies by day */
layer('castleRender', 'grove-air', function (next) {
  const r = next();
  try {
    if (!IM || IM.id !== 'coffeegrove') return r;
    const c = ctx,
      t = S.t,
      n = typeof nightAmt === 'function' ? nightAmt() : 0;
    if (n > 0.3) {
      c.save();
      c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 18; i++) {
        const x = (i * 57 + Math.sin(t * 0.7 + i) * 20) % W,
          y = 40 + ((i * 23) % 90) + Math.sin(t * 1.3 + i * 2) * 6,
          f = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7);
        c.fillStyle = `rgba(220,255,120,${(0.8 * f * n).toFixed(2)})`;
        c.fillRect(x, y, 1.2, 1.2);
      }
      c.restore();
      c.fillStyle = `rgba(150,170,150,${(0.12 * n).toFixed(2)})`;
      for (let i = 0; i < 4; i++) {
        const x = ((t * 4 + i * 90) % (W + 80)) - 40;
        c.beginPath();
        c.ellipse(x, 90 + i * 12, 40, 5, 0, 0, 7);
        c.fill();
      }
    } else
      for (let i = 0; i < 3; i++) {
        const x = (t * 14 + i * 80) % W,
          y = 50 + i * 20 + Math.sin(t * 3 + i) * 8,
          f = Math.sin(t * 14 + i) > 0;
        c.fillStyle = ['#f8d84a', '#f8f4ec', '#e88a3a'][i];
        c.fillRect(x - (f ? 2 : 1), y, f ? 1.5 : 1, 1);
        c.fillRect(x + 1, y, f ? 1.5 : 1, 1);
      }
  } catch (e) {
    errNote(e, 'grove:air');
  }
  return r;
});

// #endregion
// #region working the grove
/* ---------- working the grove ---------- */
layer('interact', 'coffeegrove', function (next, tx, ty) {
  if (!IM || IM.id !== 'coffeegrove' || npcAt(tx, ty)) return next(tx, ty);
  let t = CASTLE[ty] && CASTLE[ty][tx];
  const G = grove(),
    d = S.flags.day || 1;
  if (t === 'Щ') {
    t =
      ty <= 3 && tx >= 21
        ? 'კ'
        : ty >= 6 && ty <= 7 && tx >= 21
          ? 'ი'
          : ty === 14 && tx <= 10
            ? 'გ'
            : ty === 13 && tx === 18
              ? 'ვ'
              : t;
    if (t === 'გ') tx = tx - 1;
  }
  if (t === 'ა') {
    const b = gvBush(tx, ty);
    if (b.st === 'wild')
      return askChoice(
        'A wild coffee bush, smothered in vines and grown far too tall. Clear the vines and prune it back? (about an hour of work)',
        ['Clear and prune it', 'Leave it']
      ).then(c => {
        if (c !== 0) return;
        b.st = 'tame';
        b.rip = d + 2;
        S.flags.clock = (S.flags.clock || 0) + 60;
        BIGART = null;
        saveGame();
        showDialog([
          'You cut away the vines and prune the bush back to waist height, so the light gets in and the cherries are in reach. It will fruit again in a couple of days.',
        ]);
      });
    if (gvRipe(b)) {
      b.rip = d + GV_RIPEN;
      G.cherries += 5;
      BIGART = null;
      saveGame();
      return showDialog([
        pick([
          'You pick the red cherries one by one and leave the green ones to ripen. 5 pounds of cherries in the basket.',
          'Twist, and the ripe cherries drop into your basket. The green ones hold on tight. 5 pounds picked.',
        ]) + ` (${G.cherries} lbs waiting to be processed.)`,
      ]);
    }
    const left = b.rip - d;
    return showDialog([
      left >= GV_RIPEN - 1
        ? 'Freshly picked. Tiny white flowers are already opening, sweet as jasmine.'
        : left > 1
          ? `Green cherries, hard and sour. Ripe in about ${left} days.`
          : 'The cherries are blushing red. Ripe tomorrow.',
    ]);
  }
  if (t === 'ი') {
    if (G.shed)
      return showDialog([
        `The pickers’ shed. Bunks, baskets and a pot of coffee on the stove. ${G.crew ? `${G.crew} picker${G.crew > 1 ? 's' : ''} live here.` : 'Empty for now.'}`,
      ]);
    return askChoice('A collapsed shed under the vines. Rebuild it so a picking crew can live here? (2,500 G)', [
      'Rebuild it (2,500 G)',
      'Not now',
    ]).then(c => {
      if (c !== 0) return;
      if (S.gil < 2500) return showDialog(['You need 2,500 G.']);
      S.gil -= 2500;
      G.shed = true;
      BIGART = null;
      renderMenu();
      saveGame();
      showDialog([
        'Carpenters from Valemont clear the vines and raise a snug shed with bunks, a stove and a roof that doesn’t leak. Now you can hire pickers at the notice board.',
      ]);
    });
  }
  if (t === 'მ') return gvCrewMenu();
  if (t === 'დ' || t === 'ე' || t === 'ვ' || t === 'გ' || t === 'ზ' || t === 'თ') return gvProcessMenu(t);
  if (t === 'ლ') {
    const F = S.flags.farm ? farm().crates : {};
    return showDialog([
      `Burlap sacks for green coffee. Finished batches are carted to the farm crates: ${F.greencoffee_w || 0} washed and ${F.greencoffee_n || 0} natural there now.`,
    ]);
  }
  if (t === 'კ')
    return showDialog([
      'A clear, cold spring. The washed process needs plenty of clean water, and this is why the grove was planted here.',
    ]);
  if (t === 'ბ')
    return showDialog([
      'A tall shade tree. Coffee grows best in dappled light, under the canopy, the way it grows wild in the hills where it came from.',
    ]);
  return next(tx, ty);
});
function gvCrewMenu() {
  const G = grove();
  if (!G.shed)
    return showDialog([
      'PICKERS WANTED, says the notice. But there’s nowhere for a crew to sleep until the shed is rebuilt.',
    ]);
  return askChoice(
    `Pickers: ${G.crew} of ${GV_CREW_MAX}, ${PICK_WAGE} G a day each (${G.crew * PICK_WAGE} G a day now). Each morning they clear a wild bush each, pick every ripe bush they can, and${G.learned ? ` process the cherries ${G.method === 'w' ? 'washed' : 'natural'}.` : ' leave the cherries for you to process (do your first batch by hand).'}`,
    [
      G.crew < GV_CREW_MAX ? `Hire a picker (${PICK_WAGE} G a day)` : '(full) Hire a picker',
      G.crew ? 'Let a picker go' : '(none) Let a picker go',
      G.learned
        ? `Process ${G.method === 'w' ? 'natural' : 'washed'} from now on`
        : '(first batch by hand) Choose a method',
      'Done',
    ]
  ).then(c => {
    if (c === 0 && G.crew < GV_CREW_MAX) {
      G.crew++;
      saveGame();
      return showDialog([`A new picker moves into the shed. ${G.crew} on the crew now.`]);
    }
    if (c === 1 && G.crew > 0) {
      G.crew--;
      saveGame();
      return showDialog(['You pay a picker off with a little extra for the road.']);
    }
    if (c === 2 && G.learned) {
      G.method = G.method === 'w' ? 'n' : 'w';
      saveGame();
      return showDialog([
        G.method === 'w'
          ? 'Washed: the fruit is pulped off, the beans ferment a day in water, then they’re washed and dried. A clean, bright cup. Three days.'
          : 'Natural: the whole cherries dry in the sun on the beds, then the dried fruit is hulled off. A sweet, fruity cup. Six days.',
      ]);
    }
  });
}
function gvProcessMenu(t) {
  const G = grove(),
    lines = {
      დ: 'The depulper. Cherries go in the hopper; the spiked drum strips the fruit off and the two beans inside drop out the other chute.',
      ე: 'The fermentation tank. Pulped beans rest under water for a day; the sticky fruit layer left on them breaks down and washes away.',
      ვ: 'The washing channel. Beans are pushed along through running water. The good, heavy beans sink; the light, bad ones float and are skimmed off.',
      გ: 'A raised drying bed. Air flows under the mesh so the cherries dry evenly and don’t mold. They have to be raked and turned often.',
      ზ: 'The hulling mortar. Pounding cracks off the papery husk, the parchment, and a toss in the basket blows the chaff away.',
      თ: 'The sorting table. Black, broken or bug-bitten beans are picked out by hand. One bad bean can spoil a whole pot.',
    }[t];
  if (!G.learned)
    return askChoice(`${lines} ${G.cherries} lbs of cherries are waiting.`, [
      'Process the first batch by hand (needs 10 lbs)',
      'Not now',
    ]).then(c => {
      if (c !== 0) return;
      if (G.cherries < 10)
        return showDialog(['You need at least 10 pounds of ripe cherries. Pick some from the tended bushes.']);
      gcStart();
    });
  const busy = G.batches
    .map(
      b =>
        `${b.m === 'w' ? 'washed' : 'natural'} ready ${b.done <= (S.flags.day || 1) ? 'by morning' : `in ${b.done - (S.flags.day || 1)} days`}`
    )
    .join(', ');
  return askChoice(
    `${lines} ${G.cherries} lbs of cherries waiting. ${G.batches.length ? `Batches: ${busy}.` : 'Nothing processing.'}`,
    [`Start a washed batch (3 days)`, `Start a natural batch (6 days)`, 'Process a batch by hand', 'Done']
  ).then(c => {
    if (c === 0 || c === 1) {
      if (G.batches.length >= 4) return showDialog(['Every tank and bed is in use.']);
      if (G.cherries < 10) return showDialog(['You need at least 10 pounds of cherries.']);
      const n = Math.min(G.cherries, 30);
      G.cherries -= n;
      const o = gvBatch(c === 0 ? 'w' : 'n', n, 0.5);
      BIGART = null;
      return showDialog([
        `${n} lbs of cherries go into a ${c === 0 ? 'washed' : 'natural'} batch. In ${c === 0 ? 3 : 6} days: about ${o} lbs of green coffee, carted to the farm.`,
      ]);
    }
    if (c === 2) {
      if (G.cherries < 10) return showDialog(['You need at least 10 pounds of cherries.']);
      return gcStart();
    }
  });
}
// #endregion
