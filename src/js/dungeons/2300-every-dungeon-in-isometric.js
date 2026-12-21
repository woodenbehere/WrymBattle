/* ================= v3.198: every dungeon in isometric — rock walls stand up as blocks, the floor is the dungeon's own art, and the view scrolls with you ================= */
const DUN_S = 1.6,
  DUN_H = 1.45,
  DUN_R = 0.6; /* v3.208: people and things are drawn at DUN_R of a tile, so every room and hall is about 3x roomier */
let DUN = null;
// #region a stamp: one tile's worth of art painted once, then drawn wherever it stands
/* a stamp: one tile's worth of art painted once, then drawn wherever it stands */
function dunStamp(draw, hgt) {
  const v = { W: 1, D: 1, RH: 3.6, x0: 24, y0: 12 + (hgt || 2) * ISO_C * DUN_S, s: DUN_S },
    K = isoKit(v),
    cv = hdPaint(48, v.y0 + 24, { draw: a => draw(a, K) });
  return { cv: hrKeep(cv), dx: -24, dy: -v.y0, w: 48, h: v.y0 + 24 };
}
function dunBuild() {
  const P = IM.pal,
    snow = !!IM.snow,
    RC = P ? P.r : ['#4a4038', '#5a5048', '#6e6258', '#7a6e62', '#3a322c'],
    GC = P && P.g ? P.g : ['#b48cff', '#f0e8ff', '#6a48b0'],
    sh = pShade;
  const top = snow ? '#e8f0f8' : RC[2],
    side = RC[1],
    dark = RC[0];
  const block = (h, k, extra) =>
    dunStamp((a, K) => {
      K.box(a, 0, 1, 0, h, 0, 1, side, top);
      K.q(
        a,
        [
          [1, 0, 0],
          [1, h, 0],
          [1, h, 1],
          [1, 0, 1],
        ],
        sh(side, -0.22)
      );
      const P2 = K.P;
      a.L([P2(0, h, 1), P2(1, h, 1), P2(1, h, 0)], 0.5, sh(top, 0.12));
      if (!snow) {
        K.q(
          a,
          [
            [0.15 + k * 0.1, h, 0.2],
            [0.55 + k * 0.1, h, 0.2],
            [0.55 + k * 0.1, h, 0.55],
            [0.15 + k * 0.1, h, 0.55],
          ],
          RC[3]
        );
        K.q(
          a,
          [
            [0.6 - k * 0.15, h, 0.6],
            [0.85 - k * 0.15, h, 0.6],
            [0.85 - k * 0.15, h, 0.85],
            [0.6 - k * 0.15, h, 0.85],
          ],
          RC[4]
        );
      } else {
        K.q(
          a,
          [
            [0, h - 0.25, 1],
            [1, h - 0.25, 1],
            [1, h, 1],
            [0, h, 1],
          ],
          '#ffffff'
        );
        K.q(
          a,
          [
            [1, h - 0.25, 0],
            [1, h - 0.25, 1],
            [1, h, 1],
            [1, h, 0],
          ],
          '#d8e4f0'
        );
      }
      for (let i = 0; i < 3; i++) {
        const y = h * (0.25 + i * 0.25);
        a.L([P2(0.1 + ((i + k) % 3) * 0.25, y, 1), P2(0.35 + ((i + k) % 3) * 0.25, y, 1)], 0.4, sh(side, -0.15));
        a.L(
          [P2(1, y + 0.1, 0.15 + ((i * 2 + k) % 3) * 0.25), P2(1, y + 0.1, 0.4 + ((i * 2 + k) % 3) * 0.25)],
          0.4,
          sh(side, -0.3)
        );
      }
      if (extra) extra(a, K, h);
    }, h);
  const gem = (a, K, h) => {
    for (const [x, z, ht] of [
      [0.3, 1.01, 0.9],
      [0.7, 1.01, 0.6],
    ]) {
      const [px, py] = K.P(x, 0.15, z);
      a.P(
        [
          [px - 2, py],
          [px, py - ht * ISO_C * DUN_S],
          [px + 2, py],
        ],
        GC[0]
      );
      a.P(
        [
          [px - 0.6, py - 1],
          [px, py - ht * ISO_C * DUN_S + 2],
          [px + 0.6, py - 1],
        ],
        GC[1]
      );
    }
    for (const [z, ht] of [[0.4, 0.8]]) {
      const [px, py] = K.P(1.01, 0.15, z);
      a.P(
        [
          [px - 2, py],
          [px, py - ht * ISO_C * DUN_S],
          [px + 2, py],
        ],
        GC[2]
      );
      a.P(
        [
          [px - 0.6, py - 1],
          [px, py - ht * ISO_C * DUN_S + 2],
          [px + 0.6, py - 1],
        ],
        GC[0]
      );
    }
  };
  const metal = (a, K, h) => {
    K.q(
      a,
      [
        [0.1, 0.2, 1.001],
        [0.9, 0.2, 1.001],
        [0.9, h - 0.2, 1.001],
        [0.1, h - 0.2, 1.001],
      ],
      '#8a8a9a'
    );
    for (let i = 0; i < 4; i++) {
      const [px, py] = K.P(0.25 + i * 0.18, h * 0.6, 1.002);
      a.R(px, py, 1, 1, '#3a8ab8');
    }
  };
  const W = {};
  for (let k = 0; k < 3; k++) W['R' + k] = block(DUN_H, k);
  W.G = block(DUN_H, 1, gem);
  W.M = block(DUN_H, 0, metal);
  W.j = dunStamp((a, K) => {
    K.box(a, 0, 1, 0, DUN_H, 0, 1, '#1a1820', '#2a2630');
  }, DUN_H);
  const chest = (open, gr) =>
    dunStamp((a, K) => {
      const B = K.box,
        w = gr ? '#c89a3a' : '#8a5a2a',
        band = gr ? '#f2d070' : '#5a3418';
      B(a, 0.15, 0.85, 0, 0.45, 0.25, 0.8, w, sh(w, 0.18));
      B(a, 0.45, 0.55, 0, 0.45, 0.8, 0.81, band);
      if (open) {
        B(a, 0.17, 0.83, 0.45, 0.46, 0.27, 0.78, '#1a1008');
        B(a, 0.15, 0.85, 0.45, 0.9, 0.2, 0.26, w, band);
      } else {
        B(a, 0.13, 0.87, 0.45, 0.62, 0.23, 0.82, gr ? '#d8a840' : '#a8703a', sh(gr ? '#d8a840' : '#a8703a', 0.18));
        B(a, 0.44, 0.56, 0.32, 0.45, 0.82, 0.83, '#ffd34a');
      }
    }, 1);
  W.c0 = chest(0, 0);
  W.c1 = chest(1, 0);
  W.C0 = chest(0, 1);
  W.C1 = chest(1, 1);
  W.O = dunStamp((a, K) => {
    K.cyl(a, 0.5, 0.5, 0.1, 0, 0.55, '#e8d8c0', '#c8b8a0');
    K.disc(a, 0.5, 0.6, 0.5, 0.42, '#7a1e44');
    K.cyl(a, 0.5, 0.5, 0.38, 0.6, 0.78, '#a82a5a', '#e84a8a');
    const [x, y] = K.P(0.4, 0.79, 0.45);
    a.R(x, y, 1.4, 1, '#ffb8d8');
    a.R(x + 5, y + 1, 1, 1, '#ffffff');
  }, 1.2);
  W.e = dunStamp((a, K) => {
    for (const [x, z, h, c1, c2] of [
      [0.4, 0.5, 1.1, '#5a8ab8', '#bfefff'],
      [0.65, 0.6, 0.7, '#86b4f2', '#e8f8ff'],
    ]) {
      const [px, py] = K.P(x, 0, z),
        t = h * ISO_C * DUN_S;
      a.P(
        [
          [px - 2.4, py],
          [px - 1, py - t],
          [px + 0.6, py - t - 1.5],
          [px + 2.4, py],
        ],
        c1
      );
      a.P(
        [
          [px - 0.4, py - 1],
          [px, py - t],
          [px + 1.2, py - 1],
        ],
        c2
      );
    }
  }, 1.4);
  W.I = dunStamp((a, K) => {
    K.box(a, 0.12, 0.88, 0, 0.75, 0.12, 0.88, '#86b4f2', '#e8f8ff');
    K.q(
      a,
      [
        [0.88, 0, 0.12],
        [0.88, 0.75, 0.12],
        [0.88, 0.75, 0.88],
        [0.88, 0, 0.88],
      ],
      '#5a8ab8'
    );
    const [x, y] = K.P(0.35, 0.5, 0.88);
    a.R(x, y, 2, 1, '#e8f8ff');
  }, 1);
  W.z = dunStamp((a, K) => {
    K.cyl(a, 0.5, 0.5, 0.03, 0, 0.55, '#3a8a4a');
    const [x, y] = K.P(0.5, 0.6, 0.5);
    a.E(x, y, 3, 2, '#ffffff');
    a.E(x, y - 1, 2, 1.6, '#bfefff');
    a.E(x, y - 0.5, 0.8, 0.8, '#86b4f2');
  }, 1);
  W.U = dunStamp((a, K) => {
    const c = snow ? '#d8e0e8' : P ? P.f[2] : '#a89a88';
    for (let i = 0; i < 4; i++) K.box(a, 0.1, 0.9, 0, (i + 1) * 0.28, 0.08, 0.9 - i * 0.2, sh(c, -0.1), c);
    const [x, y] = K.P(0.5, 1.15, 0.15);
    a.R(x - 1, y - 1, 2, 2, '#ffd34a');
  }, 1.4);
  /* the floor: the dungeon's own tile art, with anything that now stands up painted over as plain floor */
  const fl = document.createElement('canvas');
  fl.width = CW * CT;
  fl.height = CH * CT;
  const g = fl.getContext('2d');
  g.drawImage(ctex, 0, 0);
  const up = new Set(['c', 'C', 'O', 'e', 'I', 'z', 'U', 'R', 'G', 'M', 'j']);
  for (let y = 0; y < CH; y++)
    for (let x = 0; x < CW; x++) {
      if (!up.has(CASTLE[y][x])) continue;
      const f = (col, px, py, w = 1, h = 1) => {
        g.fillStyle = col;
        g.fillRect(x * CT + px, y * CT + py, w, h);
      };
      drawMtTile(IM.snow && CASTLE[y][x] !== 'm' ? 'i' : 'm', x, y, f, (a, b) =>
        b < 0 || b >= CH || a < 0 || a >= CW ? 'R' : CASTLE[b][a]
      );
    }
  const kind = [],
    fr = (x, y) => y >= 0 && y < CH && x >= 0 && x < CW && !DUN_UP[CASTLE[y][x]];
  /* back walls (floor only in front of them) stand tall; walls with floor behind them, and solid rock, stay low so every path can be seen */
  for (let y = 0; y < CH; y++) {
    const r = [];
    for (let x = 0; x < CW; x++) {
      if (!DUN_UP[CASTLE[y][x]]) {
        r.push(0);
        continue;
      }
      let nf = false;
      for (let dy = -1; dy <= 1 && !nf; dy++)
        for (let dx = -1; dx <= 1; dx++)
          if (fr(x + dx, y + dy)) {
            nf = true;
            break;
          }
      r.push(nf ? 1 : 3);
    }
    kind.push(r);
  }
  DUN = { id: IM.id, W, fl, kind, sig: dunSig(), cam: null, plain: dunPlain() };
}
/* the plain floor letter: the commonest tile on the map that doesn't stand up */
function dunPlain() {
  const cnt = {};
  for (const row of CASTLE) for (const ch of row) if (!DUN_UP[ch]) cnt[ch] = (cnt[ch] || 0) + 1;
  return Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
}
const dunSig = () => IM.id + '|' + JSON.stringify(S.flags.chests || {}) + '|' + JSON.stringify(S.flags.lilies || {});
const DUN_UP = { R: 1, G: 1, M: 1, j: 1 };
const dunOn = () =>
  !!(
    IM &&
    IM.dungeon &&
    (S.scene === 'castle' || (S.scene === 'trans' && S.transIn)) &&
    CASTLE &&
    CASTLE.length === CH
  );
{
  layer('castleRender', 'any@12601', function (cr) {
    const __A = Array.prototype.slice.call(arguments, 1);
    if (dunOn() && !S.cut) {
      dunRender();
      return;
    }
    return cr.apply(this, __A);
  });
}
hook(
  'castleUpdate',
  'v3.198: a stamp: one tile’s worth of art painted once…',
  cu =>
    function (dt) {
      if (IM && IM.dungeon && !IM.iso) {
        IM.iso = 'dun';
        try {
          return cu.apply(this, arguments);
        } finally {
          IM.iso = undefined;
        }
      }
      return cu.apply(this, arguments);
    }
);
hook(
  'czZoomable',
  'v3.198: a stamp: one tile’s worth of art painted once…',
  cz =>
    function () {
      if (S && S.scene === 'castle' && IM && IM.dungeon) return false;
      return cz();
    }
);
{
  const hs = hrScene;
  hrScene = () => hs() || !!(S && (S.scene === 'castle' || (S.scene === 'trans' && S.transIn)) && IM && IM.dungeon);
}
hook(
  'enterInterior',
  'v3.198: a stamp: one tile’s worth of art painted once…',
  ei =>
    function () {
      const r = ei.apply(this, arguments);
      DUN = null;
      return r;
    }
);
for (const ch of 'cCOeIzUG') BUMP_EXTRA.add(ch);

// #endregion
// #region night burglary: the sleeping houses are isometric rooms too, dark but for a…
/* night burglary: the sleeping houses are isometric rooms too, dark but for a little light around the thief */
AUTO_ST.house = {
  wall: '#a88a6a',
  wall2: '#b09272',
  trim: '#5a3a1e',
  floor: '#8a6a44',
  rug: '#6a3a3a',
  rugB: '#c8a060',
  curt: '#4a5a7a',
};
hook(
  'ensureMap',
  'v3.198: night burglary: the sleeping houses are…',
  em =>
    function (id) {
      const r = em.apply(this, arguments);
      const M = MAPS[id];
      if (M && /^h_/.test(id) && !M.isoHome) {
        M.isoHome = true;
        M.isoRooms = [
          {
            n: 'House ' + id,
            auto: true,
            x: 1,
            z: 1,
            W: 9,
            D: 6,
            st: AUTO_ST.house,
            doors: { front: [[4, 5]] },
            win: { left: [[2.2, 3.6]], back: [[4.2, 5.4]] },
            rugs: [[3, 7, 2.5, 5]],
          },
        ];
      }
      return r;
    }
);
hook(
  'homeRender',
  'v3.198: night burglary: the sleeping houses are…',
  hr =>
    function () {
      hr.apply(this, arguments);
      if (!IM || !/^h_/.test(IM.id)) return;
      const p = S.pScreen || { x: W / 2, y: H / 2 },
        c = ctx,
        L = (IM.light || 1) * 46,
        g = c.createRadialGradient(p.x, p.y, L * 0.25, p.x, p.y, L);
      g.addColorStop(0, 'rgba(8,10,28,0)');
      g.addColorStop(1, 'rgba(8,10,28,.82)');
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
    }
);

// #endregion
// #region the host's podium by the diner door: the server waits behind it instead of…
/* the host's podium by the diner door: the server waits behind it instead of blocking the way in */
HOME_TILE['ʮ'] = (a, K, X, Z) => {
  const B = K.box;
  B(a, X + 0.2, X + 0.8, 0, 0.08, Z + 0.2, Z + 0.8, '#3a2410', '#5a3418');
  B(a, X + 0.28, X + 0.72, 0.08, 1.0, Z + 0.28, Z + 0.72, '#6a4220', '#8a5a2a');
  K.q(
    a,
    [
      [X + 0.72, 0.2, Z + 0.32],
      [X + 0.73, 0.2, Z + 0.32],
      [X + 0.73, 0.9, Z + 0.32],
      [X + 0.72, 0.9, Z + 0.32],
    ],
    '#d8a840'
  );
  K.q(
    a,
    [
      [X + 0.32, 0.45, Z + 0.73],
      [X + 0.68, 0.45, Z + 0.73],
      [X + 0.68, 0.75, Z + 0.73],
      [X + 0.32, 0.75, Z + 0.73],
    ],
    '#5a3418'
  );
  K.q(
    a,
    [
      [X + 0.18, 1.0, Z + 0.2],
      [X + 0.82, 1.0, Z + 0.2],
      [X + 0.86, 1.18, Z + 0.8],
      [X + 0.14, 1.18, Z + 0.8],
    ].map(([x, y, z]) => [x, y + (z - Z - 0.2) * 0 - 0, z]),
    '#8a5a2a'
  );
  B(a, X + 0.15, X + 0.85, 1.0, 1.08, Z + 0.18, Z + 0.82, '#6a4220', '#a8703a');
  B(a, X + 0.25, X + 0.7, 1.08, 1.13, Z + 0.3, Z + 0.72, '#e8e0c8', '#f4f0e6');
  a.L([K.P(X + 0.475, 1.13, Z + 0.3), K.P(X + 0.475, 1.13, Z + 0.72)], 0.4, '#a8a090');
  B(a, X + 0.27, X + 0.45, 1.13, 1.15, Z + 0.35, Z + 0.5, '#a82a2a');
  K.cyl(a, X + 0.75, Z + 0.72, 0.06, 1.08, 1.16, '#c8a040', '#ffd34a');
  K.disc(a, X + 0.75, 1.2, Z + 0.72, 0.02, '#ffd34a');
};
// #endregion
