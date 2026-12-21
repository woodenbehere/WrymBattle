/* ================= v3.214: detailed dungeon floors and walls — every dungeon paints its own ground and stonework ================= */
const DFL_T = 48;
/* the painted floor depends only on the map, so the last one is kept: going back in, or opening a chest (which
   rebuilds the dungeon's pieces), reuses it instead of painting about 20 MB of pixels again. It's let go on
   leaving the dungeons. */
let DFL_CACHE = {};
function dunFloorTheme() {
  const k = dbgKind(IM);
  return k;
}
hook(
  'dunBuild',
  'v3.214: detailed dungeon floors and walls',
  db =>
    function () {
      db.apply(this, arguments);
      const D = DUN,
        kind = dunFloorTheme(),
        P = IM.pal || {},
        rf = P.r || [],
        ff = P.f || [],
        sh = pShade,
        T = DFL_T;
      const cnt = {};
      for (const row of CASTLE) for (const ch of row) if (!DUN_UP[ch]) cnt[ch] = (cnt[ch] || 0) + 1;
      const plain = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
      const themed = ch => ch === plain || DUN_UP[ch] || 'cCOeIzU'.includes(ch);
      const hit = DFL_CACHE.id === IM.id && DFL_CACHE.cv,
        R0 = dbgRng(IM.id + 'fl');
      let nR = 0;
      const R = () => (nR++, R0()),
        r = (a, b) => a + R() * (b - a),
        pk = a => a[Math.floor(R() * a.length)];
      const cv = hit ? DFL_CACHE.cv : document.createElement('canvas');
      if (hit) {
        for (let i = 0; i < DFL_CACHE.nR; i++) R0(); /* the walls below draw from the same random sequence */
      } else {
        cv.width = CW * T;
        cv.height = CH * T;
        const g = cv.getContext('2d');
        g.imageSmoothingEnabled = false;
        g.drawImage(ctex, 0, 0, CW * CT, CH * CT, 0, 0, CW * T, CH * T);
        g.imageSmoothingEnabled = true;
        const ell = (x, y, rx, ry, c, rot) => {
          g.fillStyle = c;
          g.beginPath();
          g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, 7);
          g.fill();
        };
        const line = (pts, w, c) => {
          g.strokeStyle = c;
          g.lineWidth = w;
          g.lineCap = 'round';
          g.beginPath();
          pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
          g.stroke();
        };
        const poly = (pts, c) => {
          g.fillStyle = c;
          g.beginPath();
          pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
          g.closePath();
          g.fill();
        };
        const fr = (x, y) => y >= 0 && y < CH && x >= 0 && x < CW && !DUN_UP[CASTLE[y][x]];
        const base = ff[0] || '#6e5a44',
          b1 = ff[1] || sh(base, -0.1),
          b2 = ff[2] || sh(base, 0.12);
        /* per-theme surface for one tile; X,Y is the tile's corner in pixels */
        const crack = (X, Y, c) => {
          let x = X + r(8, 40),
            y = Y + r(8, 40);
          const pts = [[x, y]];
          for (let k = 0; k < 5; k++) {
            x += r(-6, 6);
            y += r(-6, 6);
            pts.push([x, y]);
          }
          line(pts, 0.9, c);
          if (R() < 0.5) line([pts[2], [pts[2][0] + r(-6, 6), pts[2][1] + r(-6, 6)]], 0.7, c);
        };
        const speck = (X, Y, n, cols, s0 = 0.6, s1 = 2) => {
          for (let k = 0; k < n; k++) ell(X + r(1, T - 1), Y + r(1, T - 1), r(s0, s1), r(s0, s1) * 0.7, pk(cols));
        };
        const flag = (X, Y, cols, mortar, div) => {
          g.fillStyle = mortar;
          g.fillRect(X, Y, T, T);
          const n = div || 2,
            q = T / n;
          for (let i = 0; i < n; i++)
            for (let j = 0; j < n; j++) {
              const x = X + i * q,
                y = Y + j * q,
                c = pk(cols);
              g.fillStyle = c;
              g.fillRect(x + 1.2, y + 1.2, q - 2.4, q - 2.4);
              g.fillStyle = sh(c, 0.12);
              g.fillRect(x + 1.2, y + 1.2, q - 2.4, 1.4);
              g.fillStyle = sh(c, -0.15);
              g.fillRect(x + 1.2, y + q - 2.6, q - 2.4, 1.4);
              for (let k = 0; k < 4; k++)
                ell(x + r(3, q - 3), y + r(3, q - 3), r(0.5, 1.4), r(0.4, 1), sh(c, r(-0.15, 0.1)));
            }
        };
        const tile = (x, y) => {
          const X = x * T,
            Y = y * T;
          switch (kind) {
            case 'dd1': {
              g.fillStyle = b2;
              g.fillRect(X, Y, T, T);
              speck(X, Y, 40, [base, b1, sh(b2, 0.1), sh(base, -0.2)], 0.5, 1.6);
              speck(X, Y, 6, ['#8a7a66', '#5a4c3c', '#a89880'], 1.4, 3);
              if (R() < 0.25)
                for (let k = 0; k < 3; k++) ell(X + r(8, 40), Y + r(8, 40), 2.2, 1.2, sh(b2, -0.18), r(0, 3));
              if (R() < 0.08) {
                ell(X + r(10, 38), Y + r(10, 38), 2, 1.4, '#ffd34a');
              }
              break;
            }
            case 'dd2': {
              g.fillStyle = sh(b1, -0.05);
              g.fillRect(X, Y, T, T);
              speck(X, Y, 30, [base, b2, sh(b1, -0.2)], 0.5, 1.8);
              if (R() < 0.4) {
                let x0 = X + r(4, 44),
                  y0 = Y + r(4, 44);
                const c = pk(['#86e0ff', '#b48cff']);
                const pts = [[x0, y0]];
                for (let k = 0; k < 4; k++) {
                  x0 += r(-8, 8);
                  y0 += r(-8, 8);
                  pts.push([x0, y0]);
                }
                line(pts, 1.6, sh(c, -0.4));
                line(pts, 0.6, c);
              }
              if (R() < 0.18) {
                const x0 = X + r(10, 38),
                  y0 = Y + r(12, 38),
                  c = pk(['#86e0ff', '#b48cff', '#c8a0ff']);
                poly(
                  [
                    [x0 - 3, y0],
                    [x0 - 1, y0 - 7],
                    [x0 + 1, y0 - 9],
                    [x0 + 3, y0],
                  ],
                  c
                );
                poly(
                  [
                    [x0 + 1, y0 - 9],
                    [x0 + 3, y0],
                    [x0 + 1, y0],
                  ],
                  sh(c, -0.3)
                );
              }
              break;
            }
            case 'dd3': {
              flag(X, Y, [b2, sh(b2, -0.05), base, sh(b2, 0.06)], sh(b1, -0.35), 2);
              if (R() < 0.3) crack(X, Y, sh(b1, -0.4));
              if (R() < 0.25)
                for (let k = 0; k < 5; k++)
                  ell(X + r(0, T), Y + (R() < 0.5 ? T / 2 : 0) + r(-1, 1), r(1, 2), 0.8, '#5a7a4a');
              break;
            }
            case 'dd4': {
              g.fillStyle = sh(b1, -0.05);
              g.fillRect(X, Y, T, T);
              speck(X, Y, 26, [base, b2, '#3e6a4a', '#2e5a3a'], 0.8, 2.6);
              for (let k = 0; k < 8; k++) {
                const x0 = X + r(2, 46),
                  y0 = Y + r(4, 46);
                line(
                  [
                    [x0, y0],
                    [x0 + r(-1, 1), y0 - r(2, 4)],
                  ],
                  0.7,
                  pk(['#4a8a4a', '#5aa05a'])
                );
              }
              if (R() < 0.2) {
                const x0 = X + r(10, 38),
                  y0 = Y + r(12, 40),
                  c = pk(['#3ab8a8', '#a86ad8', '#d86aa8']);
                line(
                  [
                    [x0, y0],
                    [x0, y0 - 4],
                  ],
                  1.2,
                  '#e8e8d8'
                );
                ell(x0, y0 - 4.5, 3, 1.6, c);
                ell(x0 - 0.8, y0 - 5, 1, 0.5, sh(c, 0.4));
              }
              if (R() < 0.3) ell(X + r(4, 44), Y + r(4, 44), 1, 1, '#7affd8');
              break;
            }
            case 'dd5': {
              g.fillStyle = '#2a1410';
              g.fillRect(X, Y, T, T);
              const pl = [
                [0, 0],
                [T * 0.55, 0],
                [T * 0.5, T * 0.45],
                [0, T * 0.5],
              ];
              const plates = [
                [
                  [1, 1],
                  [26, 1],
                  [24, 22],
                  [1, 24],
                ],
                [
                  [28, 1],
                  [47, 1],
                  [47, 26],
                  [26, 24],
                ],
                [
                  [1, 26],
                  [22, 26],
                  [24, 47],
                  [1, 47],
                ],
                [
                  [25, 26],
                  [47, 28],
                  [47, 47],
                  [26, 47],
                ],
              ];
              for (const pp of plates) {
                const c = pk([base, b1, sh(base, -0.1)]);
                poly(
                  pp.map(([a, b]) => [X + a + r(-1, 1), Y + b + r(-1, 1)]),
                  c
                );
                ell(X + pp[0][0] + 8, Y + pp[0][1] + 5, 4, 1.5, sh(c, 0.1));
              }
              g.globalAlpha = 0.85;
              line(
                [
                  [X + 25, Y],
                  [X + 25, Y + T],
                ],
                1.4,
                '#ff6a1a'
              );
              line(
                [
                  [X, Y + 25],
                  [X + T, Y + 25],
                ],
                1.4,
                '#ff6a1a'
              );
              g.globalAlpha = 1;
              line(
                [
                  [X + 25, Y],
                  [X + 25, Y + T],
                ],
                0.5,
                '#ffd34a'
              );
              line(
                [
                  [X, Y + 25],
                  [X + T, Y + 25],
                ],
                0.5,
                '#ffd34a'
              );
              break;
            }
            case 'mt1': {
              g.fillStyle = sh(b2, -0.05);
              g.fillRect(X, Y, T, T);
              speck(X, Y, 40, [base, b1, '#9a8a72', '#5a5040'], 0.6, 2);
              speck(X, Y, 4, ['#6a6458', '#8a8478'], 2.4, 4.4);
              if (R() < 0.45) ell(X + r(8, 40), Y + r(8, 40), r(6, 14), r(3, 7), '#f0f4fa', r(0, 3));
              break;
            }
            case 'mt2':
            case 'mt3': {
              g.fillStyle = '#e8f2fc';
              g.fillRect(X, Y, T, T);
              for (let k = 0; k < 4; k++)
                ell(X + r(0, T), Y + r(0, T), r(8, 18), r(3, 6), pk(['#f8fcff', '#d8e6f4', '#ffffff']), r(-0.3, 0.3));
              for (let k = 0; k < 6; k++) {
                g.fillStyle = '#ffffff';
                g.fillRect(X + r(0, T), Y + r(0, T), 1, 1);
              }
              if (R() < 0.12) {
                ell(X + r(10, 38), Y + r(10, 38), r(6, 10), r(3, 5), '#bfe0f8');
              }
              if (R() < 0.1)
                for (let k = 0; k < 4; k++) {
                  const x0 = X + 8 + k * 9,
                    y0 = Y + r(18, 30) + k * 2;
                  ell(x0, y0, 1.6, 2.4, '#c8d8ec');
                }
              break;
            }
            case 'tower': {
              const a = (x + y) % 2 ? b2 : sh(b2, -0.08);
              g.fillStyle = a;
              g.fillRect(X, Y, T, T);
              for (let k = 0; k < 3; k++) {
                let x0 = X + r(0, T),
                  y0 = Y + r(0, T);
                const pts = [[x0, y0]];
                for (let q = 0; q < 4; q++) {
                  x0 += r(-8, 8);
                  y0 += r(2, 8);
                  pts.push([x0, y0]);
                }
                line(pts, 0.5, sh(a, -0.18));
              }
              g.fillStyle = sh(b1, -0.2);
              g.fillRect(X, Y, T, 0.8);
              g.fillRect(X, Y, 0.8, T);
              if ((x + y) % 4 === 0) {
                poly(
                  [
                    [X, Y - 3],
                    [X + 3, Y],
                    [X, Y + 3],
                    [X - 3, Y],
                  ],
                  '#d8b040'
                );
              }
              g.fillStyle = 'rgba(255,255,255,.18)';
              g.fillRect(X + 3, Y + 3, T * 0.4, 1);
              break;
            }
            case 'sky': {
              g.fillStyle = base;
              g.fillRect(X, Y, T, T);
              for (let k = 0; k < 4; k++) {
                const y0 = Y + k * 12;
                g.fillStyle = pk([b1, b2, base, sh(base, -0.08)]);
                g.fillRect(X, y0 + 0.6, T, 11);
                for (let q = 0; q < 3; q++) {
                  const yy = y0 + r(2, 10);
                  line(
                    [
                      [X, yy],
                      [X + T, yy + r(-1, 1)],
                    ],
                    0.5,
                    sh(base, -0.22)
                  );
                }
                line(
                  [
                    [X, y0 + 0.3],
                    [X + T, y0 + 0.3],
                  ],
                  0.8,
                  sh(base, -0.35)
                );
              }
              if (R() < 0.2) {
                const x0 = X + r(10, 38),
                  y0 = Y + r(10, 38);
                ell(x0, y0, 3, 2, sh(base, -0.3));
                ell(x0, y0, 1.4, 0.9, sh(base, -0.5));
              }
              if (R() < 0.3)
                for (let k = 0; k < 4; k++)
                  ell(X + r(0, T), Y + r(0, T), r(1.4, 3), r(0.8, 1.6), pk(['#4a8a30', '#6aaa40']));
              break;
            }
            case 'warren': {
              g.fillStyle = b2;
              g.fillRect(X, Y, T, T);
              speck(X, Y, 40, [base, b1, sh(b2, 0.1), '#6a4a2e'], 0.5, 1.8);
              if (R() < 0.3) {
                let x0 = X + r(0, T),
                  y0 = Y + r(0, T);
                const pts = [[x0, y0]];
                for (let k = 0; k < 5; k++) {
                  x0 += r(-7, 7);
                  y0 += r(-7, 7);
                  pts.push([x0, y0]);
                }
                line(pts, 1.6, '#4a3018');
                line(pts, 0.6, '#6a4a28');
              }
              if (R() < 0.15)
                for (const [dx, dy] of [
                  [0, 0],
                  [2.4, -1],
                  [4.6, 0],
                  [2.4, 2.2],
                ])
                  ell(
                    X + 20 + dx,
                    Y + 20 + dy,
                    dx === 2.4 && dy === 2.2 ? 2 : 1,
                    dx === 2.4 && dy === 2.2 ? 1.6 : 0.9,
                    sh(b2, -0.25)
                  );
              if (R() < 0.15)
                for (let k = 0; k < 5; k++)
                  line(
                    [
                      [X + r(0, T), Y + r(0, T)],
                      [X + r(0, T), Y + r(0, T)],
                    ].map((p, i, a2) => (i ? [a2[0][0] + r(-5, 5), a2[0][1] + r(-2, 2)] : p)),
                    0.6,
                    '#c8a860'
                  );
              break;
            }
            case 'den': {
              flag(X, Y, [b2, base, sh(b2, -0.06), sh(base, 0.05)], sh(b1, -0.35), R() < 0.5 ? 2 : 3);
              if (R() < 0.35) crack(X, Y, sh(b1, -0.45));
              if (R() < 0.14) {
                ell(X + r(12, 36), Y + r(12, 36), 2.4, 1, '#e8e0c8', r(0, 3));
              }
              if (R() < 0.12)
                for (let k = 0; k < 3; k++)
                  line(
                    [
                      [X + 14 + k * 3, Y + 14],
                      [X + 20 + k * 3, Y + 26],
                    ],
                    0.6,
                    sh(b1, -0.4)
                  );
              break;
            }
            case 'gloam': {
              flag(X, Y, [b2, base, sh(b2, -0.05)], sh(b1, -0.45), 2);
              if (R() < 0.2) {
                const x0 = X + r(14, 34),
                  y0 = Y + r(14, 34);
                g.strokeStyle = 'rgba(180,140,255,.7)';
                g.lineWidth = 0.6;
                g.beginPath();
                g.arc(x0, y0, 4, 0, 7);
                g.stroke();
                line(
                  [
                    [x0 - 3, y0],
                    [x0 + 3, y0],
                  ],
                  0.5,
                  'rgba(180,140,255,.7)'
                );
                line(
                  [
                    [x0, y0 - 3],
                    [x0, y0 + 3],
                  ],
                  0.5,
                  'rgba(180,140,255,.7)'
                );
              }
              if (R() < 0.3) crack(X, Y, sh(b1, -0.5));
              break;
            }
            default: {
              g.fillStyle = b2;
              g.fillRect(X, Y, T, T);
              speck(X, Y, 30, [base, b1], 0.5, 1.6);
            }
          }
        };
        for (let y = 0; y < CH; y++)
          for (let x = 0; x < CW; x++) {
            const ch = CASTLE[y][x];
            if (!themed(ch)) continue;
            tile(x, y);
          }
        /* corners and edges: a soft shadow where floor meets wall, so walls sit on the ground */
        for (let y = 0; y < CH; y++)
          for (let x = 0; x < CW; x++) {
            if (!fr(x, y)) continue;
            const X = x * T,
              Y = y * T;
            const sides = [
              [
                0,
                -1,
                gr => {
                  gr = g.createLinearGradient(0, Y, 0, Y + 12);
                  return gr;
                },
                X,
                Y,
                T,
                12,
              ],
              [-1, 0, () => g.createLinearGradient(X, 0, X + 12, 0), X, Y, 12, T],
              [1, 0, () => g.createLinearGradient(X + T, 0, X + T - 10, 0), X + T - 10, Y, 10, T],
              [0, 1, () => g.createLinearGradient(0, Y + T, 0, Y + T - 8), X, Y + T - 8, T, 8],
            ];
            for (const [dx, dy, mk, rx, ry, rw, rh] of sides) {
              if (fr(x + dx, y + dy)) continue;
              const gr = mk();
              gr.addColorStop(0, 'rgba(0,0,0,.38)');
              gr.addColorStop(1, 'rgba(0,0,0,0)');
              g.fillStyle = gr;
              g.fillRect(rx, ry, rw, rh);
            }
          }
        DFL_CACHE = { id: IM.id, cv, nR };
      }
      D.fl = cv;
      D.flHD = true;
      /* walls in the dungeon's own stonework */
      const under = D.under,
        snow = !!IM.snow,
        top = under ? '#120f16' : snow ? '#f4f8fc' : sh(rf[2] || '#6e6258', 0.05);
      const wallStamp = v =>
        dunStamp((a, K) => {
          const h = DUN_H,
            Rw = dbgRng(IM.id + 'w' + v),
            rr = (p, q) => p + Rw() * (q - p),
            side = kind === 'sky' ? '#6a4424' : kind === 'mt1' ? '#6a645a' : rf[1] || '#5a5048',
            dark = rf[0] || '#3a322c',
            lite = rf[3] || '#7a6e62';
          const fz = (pts, c) =>
              K.q(
                a,
                pts.map(([u, y]) => [u, y, 1]),
                c
              ),
            fx = (pts, c) =>
              K.q(
                a,
                pts.map(([u, y]) => [1, y, u]),
                c
              ),
            lz = (pts, w, c) =>
              a.L(
                pts.map(([u, y]) => K.P(u, y, 1)),
                w,
                c
              ),
            lx = (pts, w, c) =>
              a.L(
                pts.map(([u, y]) => K.P(1, y, u)),
                w,
                c
              );
          const face = (F, L, col) => {
            F(
              [
                [0, 0],
                [1, 0],
                [1, h],
                [0, h],
              ],
              col
            );
            if (kind === 'tower' || kind === 'gloam' || kind === 'dd3') {
              const rows = kind === 'tower' ? 5 : 6,
                bh = h / rows;
              for (let i = 0; i < rows; i++) {
                const off = i % 2 ? 0.25 : 0;
                for (let u = -off; u < 1; u += 0.5) {
                  const u0 = Math.max(0, u),
                    u1 = Math.min(1, u + 0.5);
                  F(
                    [
                      [u0 + 0.02, i * bh + 0.02],
                      [u1 - 0.02, i * bh + 0.02],
                      [u1 - 0.02, (i + 1) * bh - 0.02],
                      [u0 + 0.02, (i + 1) * bh - 0.02],
                    ],
                    sh(col, rr(-0.1, 0.08))
                  );
                }
                L(
                  [
                    [0, i * bh],
                    [1, i * bh],
                  ],
                  0.35,
                  sh(col, -0.35)
                );
              }
              if (kind === 'gloam' && v === 1) {
                F(
                  [
                    [0.35, h * 0.35],
                    [0.65, h * 0.35],
                    [0.65, h * 0.8],
                    [0.35, h * 0.8],
                  ],
                  '#2a1a3a'
                );
                F(
                  [
                    [0.4, h * 0.4],
                    [0.6, h * 0.4],
                    [0.6, h * 0.75],
                    [0.4, h * 0.75],
                  ],
                  '#6a3a9a'
                );
              }
            } else if (kind === 'sky') {
              for (let u = 0.04; u < 1; u += rr(0.07, 0.13))
                L(
                  [
                    [u, 0],
                    [u + rr(-0.04, 0.04), h],
                  ],
                  rr(0.3, 0.8),
                  pk([sh(col, -0.25), sh(col, 0.12), '#3a2410'])
                );
              for (let k = 0; k < 3; k++) {
                const u = rr(0.1, 0.9),
                  y = rr(0.2, h - 0.2);
                F(
                  [
                    [u - 0.1, y - 0.06],
                    [u + 0.1, y - 0.06],
                    [u + 0.12, y + 0.06],
                    [u - 0.1, y + 0.08],
                  ],
                  '#4a8a30'
                );
              }
            } else if (kind === 'warren') {
              for (let k = 0; k < 10; k++) {
                const u = rr(0.05, 0.95),
                  y = rr(0.1, h - 0.1);
                F(
                  [
                    [u - 0.05, y - 0.03],
                    [u + 0.05, y - 0.03],
                    [u + 0.05, y + 0.03],
                    [u - 0.05, y + 0.03],
                  ],
                  pk([sh(col, -0.15), sh(col, 0.12), '#6a4a2e'])
                );
              }
              for (let k = 0; k < 3; k++) {
                let u = rr(0.1, 0.9),
                  y = h * 0.95;
                const pts = [[u, y]];
                for (let q = 0; q < 4; q++) {
                  u += rr(-0.08, 0.08);
                  y -= rr(0.1, 0.25);
                  pts.push([u, y]);
                }
                L(pts, 0.6, '#4a3018');
              }
            } else if (snow) {
              for (let i = 1; i < 5; i++)
                L(
                  [
                    [0, (h * i) / 5 + rr(-0.05, 0.05)],
                    [1, (h * i) / 5 + rr(-0.05, 0.05)],
                  ],
                  0.35,
                  sh(col, -0.2)
                );
              if (snow) {
                F(
                  [
                    [0, h - 0.18],
                    [1, h - 0.18],
                    [1, h],
                    [0, h],
                  ],
                  '#ffffff'
                );
                for (let k = 0; k < 5; k++) {
                  const u = 0.1 + k * 0.2,
                    d = rr(0.12, 0.3);
                  F(
                    [
                      [u - 0.045, h - 0.17],
                      [u + 0.045, h - 0.17],
                      [u + 0.01, h - 0.17 - d],
                      [u - 0.01, h - 0.17 - d],
                    ],
                    '#d8f0ff'
                  );
                }
              }
            } else {
              for (let k = 0; k < 7; k++) {
                const u = rr(0.05, 0.85),
                  y = rr(0.15, h - 0.3),
                  w2 = rr(0.12, 0.3),
                  hh = rr(0.12, 0.28);
                F(
                  [
                    [u, y],
                    [u + w2, y + rr(-0.04, 0.04)],
                    [u + w2 + 0.02, y + hh],
                    [u - 0.02, y + hh + rr(-0.03, 0.03)],
                  ],
                  sh(col, rr(-0.14, 0.1))
                );
                L(
                  [
                    [u, y + hh],
                    [u + w2, y + hh],
                  ],
                  0.3,
                  sh(col, -0.3)
                );
              }
              for (let i = 1; i < 4; i++)
                L(
                  [
                    [0, (h * i) / 4 + rr(-0.06, 0.06)],
                    [0.5, (h * i) / 4 + rr(-0.06, 0.06)],
                    [1, (h * i) / 4 + rr(-0.06, 0.06)],
                  ],
                  0.3,
                  sh(col, -0.25)
                );
              if (kind === 'dd5')
                for (let k = 0; k < 2; k++) {
                  let u = rr(0.1, 0.9),
                    y = rr(0.1, 0.5);
                  const pts = [[u, y]];
                  for (let q = 0; q < 4; q++) {
                    u += rr(-0.1, 0.1);
                    y += rr(0.1, 0.25);
                    pts.push([u, y]);
                  }
                  L(pts, 0.8, '#ff6a1a');
                  L(pts, 0.3, '#ffd34a');
                }
              if (kind === 'dd4' && v !== 2) {
                const u = rr(0.2, 0.8);
                F(
                  [
                    [u - 0.12, 0.42],
                    [u + 0.12, 0.42],
                    [u + 0.1, 0.5],
                    [u - 0.1, 0.5],
                  ],
                  pk(['#3ab8a8', '#a86ad8'])
                );
                L(
                  [
                    [u, 0.2],
                    [u, 0.42],
                  ],
                  0.5,
                  '#d8e0c8'
                );
              }
              if (kind === 'dd2' && v === 0) {
                const u = rr(0.2, 0.8);
                F(
                  [
                    [u - 0.06, 0.2],
                    [u, 0.7],
                    [u + 0.06, 0.2],
                  ],
                  '#b48cff'
                );
              }
              if (kind === 'den' && v === 2)
                for (let k = 0; k < 3; k++)
                  L(
                    [
                      [0.3 + k * 0.1, h * 0.7],
                      [0.4 + k * 0.1, h * 0.4],
                    ],
                    0.4,
                    sh(col, -0.4)
                  );
              if (kind === 'dd1' && v === 1) {
                F(
                  [
                    [0.4, 0],
                    [0.6, 0],
                    [0.6, h],
                    [0.4, h],
                  ],
                  '#5a4024'
                );
                L(
                  [
                    [0.42, 0],
                    [0.42, h],
                  ],
                  0.4,
                  '#7a5a34'
                );
              }
            }
            L(
              [
                [0, h],
                [1, h],
              ],
              0.6,
              sh(col, 0.18)
            );
          };
          face(fz, lz, side);
          face(fx, lx, sh(side, -0.22));
          K.q(
            a,
            [
              [0, h, 0],
              [1, h, 0],
              [1, h, 1],
              [0, h, 1],
            ],
            top
          );
          a.L(
            [K.P(0, h, 1), K.P(1, h, 1), K.P(1, h, 0)],
            0.7,
            under ? sh(side, 0.12) : snow ? '#ffffff' : sh(lite, 0.1)
          );
          if (kind === 'sky')
            K.q(
              a,
              [
                [0.1, h, 0.1],
                [0.9, h, 0.1],
                [0.9, h, 0.9],
                [0.1, h, 0.9],
              ],
              '#3e7a28'
            );
        }, DUN_H);
      for (let v = 0; v < 3; v++) D.W['R' + v] = wallStamp(v);
    }
);
hook(
  'enterInterior',
  'v3.258: the painted floor is let go on leaving the dungeons',
  ei =>
    function () {
      const r = ei.apply(this, arguments);
      if (!(IM && IM.dungeon)) DFL_CACHE = {};
      return r;
    }
);
