/* ================= v3.205: the horse, hand-drawn at the heroes' detail, from the side, the front and the back ================= */
const HORSE_ART = {};
function horseCanvas(coat, view, fr, part, tack) {
  const key = [coat, view, fr, part, tack ? 1 : 0].join('|');
  if (HORSE_ART[key]) return HORSE_ART[key];
  const C = HORSE_COATS[coat] || HORSE_COATS.chestnut,
    side = view === 's',
    Wd = side ? 25 : 16,
    blaze = coat === 'chestnut' || coat === 'palomino' || coat === 'bay',
    sock = coat === 'chestnut' || coat === 'black' || coat === 'bay';
  const cv = hdPaint(Wd, 18, {
    out: '#1a1220',
    draw: a => {
      const hoof = '#2a2024',
        sk = sock ? '#f0ece0' : C.b;
      if (side) {
        const tr = fr === 1;
        /* legs: far pair in shade, near pair in coat; at the trot the diagonal pairs swing */
        const leg = (x, dx, lift, near) => {
          const c = near ? C.b : C.s,
            kx = x + dx * 0.5,
            fx = x + dx;
          a.P(
            [
              [x - 0.9, 10.2],
              [x + 0.8, 10.2],
              [kx + 0.55, 13.2 - lift * 0.5],
              [kx - 0.55, 13.2 - lift * 0.5],
            ],
            c
          );
          a.P(
            [
              [kx - 0.5, 13.1 - lift * 0.5],
              [kx + 0.5, 13.1 - lift * 0.5],
              [fx + 0.45, 16.3 - lift],
              [fx - 0.45, 16.3 - lift],
            ],
            near ? sk : pShade(sk, -0.15)
          );
          a.R(fx - 0.6, 16.2 - lift, 1.25, 0.75, hoof);
        };
        leg(7.2, tr ? -1.0 : 0, tr ? 0.9 : 0, false);
        leg(17.0, tr ? 0.8 : 0, 0, false);
        leg(8.8, tr ? 0.7 : 0, 0, true);
        leg(18.6, tr ? -0.9 : 0, tr ? 0.8 : 0, true);
        /* tail */ a.B(
          [
            [19.9, 6.4],
            [22.2, 8.0],
            [23.0, 11.8],
            [22.6, 14.6],
          ],
          1.1,
          C.m
        );
        a.B(
          [
            [20.4, 6.8],
            [22.8, 9.4],
            [23.6, 13.2],
          ],
          0.5,
          pShade(C.m, 0.18)
        );
        /* body, chest and rump */ a.E(13.0, 8.8, 7.0, 3.5, C.s);
        a.E(12.8, 8.4, 6.8, 3.2, C.b);
        a.E(13.2, 10.6, 5.4, 1.1, C.s);
        a.E(12.4, 6.5, 5.0, 1.0, C.h);
        a.E(7.6, 9.0, 2.4, 2.8, C.b);
        a.E(18.6, 7.9, 2.8, 3.0, C.b);
        a.E(18.2, 6.5, 1.8, 0.9, C.h);
        if (C.dap) for (let i = 0; i < 14; i++) a.E(9 + ((i * 1.7) % 10), 6.6 + ((i * 1.3) % 3.4), 0.45, 0.35, C.h);
        /* neck, mane and head */ a.P(
          [
            [6.0, 10.2],
            [9.8, 7.2],
            [8.6, 4.6],
            [5.8, 2.0],
            [3.6, 3.2],
            [4.4, 7.2],
          ],
          C.b
        );
        a.P(
          [
            [4.6, 6.8],
            [6.0, 10.0],
            [7.2, 9.2],
            [5.4, 5.8],
          ],
          C.s
        );
        a.P(
          [
            [4.6, 1.4],
            [6.4, 1.8],
            [9.8, 6.4],
            [9.2, 7.6],
            [5.4, 3.6],
          ],
          C.m
        );
        for (let i = 0; i < 4; i++)
          a.L(
            [
              [5.6 + i * 1.0, 2.4 + i * 1.1],
              [6.0 + i * 1.0, 3.6 + i * 1.1],
            ],
            0.3,
            pShade(C.m, 0.2)
          );
        a.E(2.9, 4.5, 1.45, 2.8, C.b, 0.62);
        a.E(2.4, 3.8, 0.7, 1.4, C.h, 0.62);
        a.E(1.4, 6.3, 1.15, 0.95, C.n2);
        a.dot(0.7, 6.2, '#1a1012');
        a.L(
          [
            [0.6, 7.0],
            [1.6, 6.9],
          ],
          0.2,
          '#1a1012'
        );
        if (blaze)
          a.L(
            [
              [3.6, 2.6],
              [1.7, 5.9],
            ],
            0.55,
            '#f4f0e6'
          );
        a.P(
          [
            [4.2, 2.0],
            [4.8, 0.1],
            [5.5, 1.8],
          ],
          C.b
        );
        a.P(
          [
            [4.5, 1.6],
            [4.8, 0.6],
            [5.1, 1.6],
          ],
          C.n2
        );
        a.P(
          [
            [3.5, 1.9],
            [3.8, 0.4],
            [4.4, 1.7],
          ],
          C.s
        );
        a.P(
          [
            [3.6, 2.4],
            [4.6, 1.6],
            [4.4, 3.0],
          ],
          C.m
        );
        a.E(3.75, 3.05, 0.42, 0.38, '#1b1012');
        a.dot(3.6, 2.9, '#ffffff');
        if (tack) {
          a.L(
            [
              [4.4, 2.2],
              [2.4, 5.4],
              [1.0, 6.2],
            ],
            0.3,
            '#3a2418'
          );
          a.L(
            [
              [1.2, 6.6],
              [3.2, 5.6],
            ],
            0.3,
            '#3a2418'
          );
          a.B(
            [
              [1.4, 6.6],
              [6.6, 7.2],
              [10.6, 6.0],
            ],
            0.3,
            '#5a3418'
          );
          a.P(
            [
              [10.2, 5.6],
              [15.8, 5.6],
              [16.2, 8.8],
              [10.0, 8.8],
            ],
            '#7a1e1e'
          );
          a.L(
            [
              [10.0, 8.7],
              [16.2, 8.7],
            ],
            0.35,
            '#d8a840'
          );
          a.P(
            [
              [10.8, 5.0],
              [15.2, 5.0],
              [15.4, 6.6],
              [10.6, 6.6],
            ],
            '#5a3418'
          );
          a.E(11.0, 5.0, 0.7, 0.6, '#6a4220');
          a.E(15.1, 4.8, 0.6, 0.75, '#6a4220');
          a.L(
            [
              [13.0, 6.6],
              [13.2, 11.6],
            ],
            0.4,
            '#3a2418'
          );
          a.L(
            [
              [12.4, 10.8],
              [12.4, 12.4],
              [13.4, 12.4],
            ],
            0.3,
            '#9a9aa8'
          );
        }
      } else if (view === 'f') {
        const tr = fr === 1;
        if (part !== 'head') {
          a.R(4.6, 12, 1.3, 4.8, C.s);
          a.R(10.1, 12, 1.3, 4.8, C.s);
          a.R(4.5, 16.2, 1.5, 0.7, hoof);
          a.R(10.0, 16.2, 1.5, 0.7, hoof);
          const fl = (x, lift) => {
            a.P(
              [
                [x - 0.8, 10.4],
                [x + 0.8, 10.4],
                [x + 0.55, 13.4 - lift * 0.4],
                [x - 0.55, 13.4 - lift * 0.4],
              ],
              C.b
            );
            a.R(x - 0.5, 13.2 - lift * 0.4, 1.0, 3.0 - lift * 0.6, sk);
            a.R(x - 0.65, 16.2 - lift, 1.3, 0.75, hoof);
          };
          fl(6.4, tr ? 1 : 0);
          fl(9.6, tr ? 0 : 0);
          a.E(8, 9.0, 4.9, 3.3, C.s);
          a.E(8, 9.6, 3.7, 3.1, C.b);
          a.E(8, 8.6, 2.4, 1.4, C.h);
          a.L(
            [
              [8, 10.4],
              [8, 12.4],
            ],
            0.3,
            C.s
          );
          if (tack) {
            a.P(
              [
                [3.0, 6.6],
                [4.2, 6.4],
                [4.4, 9.6],
                [3.2, 9.8],
              ],
              '#7a1e1e'
            );
            a.P(
              [
                [13.0, 6.6],
                [11.8, 6.4],
                [11.6, 9.6],
                [12.8, 9.8],
              ],
              '#7a1e1e'
            );
            a.L(
              [
                [3.4, 9.6],
                [3.4, 11.6],
              ],
              0.3,
              '#9a9aa8'
            );
            a.L(
              [
                [12.6, 9.6],
                [12.6, 11.6],
              ],
              0.3,
              '#9a9aa8'
            );
            a.R(2.8, 11.6, 1.2, 0.4, '#9a9aa8');
            a.R(12.0, 11.6, 1.2, 0.4, '#9a9aa8');
          }
        }
        if (part !== 'body') {
          a.P(
            [
              [6.0, 10.4],
              [10.0, 10.4],
              [9.6, 4.8],
              [6.4, 4.8],
            ],
            C.b
          );
          a.P(
            [
              [5.6, 5.0],
              [6.6, 4.6],
              [6.4, 9.0],
              [5.4, 8.4],
            ],
            C.m
          );
          a.P(
            [
              [10.4, 5.0],
              [9.4, 4.6],
              [9.6, 9.0],
              [10.6, 8.4],
            ],
            C.m
          );
          a.E(8, 4.4, 1.75, 3.2, C.b);
          a.E(7.5, 3.4, 0.7, 1.4, C.h);
          a.E(8, 7.2, 1.5, 1.15, C.n2);
          a.dot(7.4, 7.6, '#1a1012');
          a.dot(8.5, 7.6, '#1a1012');
          if (blaze)
            a.L(
              [
                [8, 1.6],
                [8, 6.4],
              ],
              0.6,
              '#f4f0e6'
            );
          for (const s2 of [-1, 1]) {
            a.P(
              [
                [8 + s2 * 1.6, 2.2],
                [8 + s2 * 1.9, 0.1],
                [8 + s2 * 0.9, 1.6],
              ],
              C.b
            );
            a.P(
              [
                [8 + s2 * 1.55, 1.8],
                [8 + s2 * 1.75, 0.7],
                [8 + s2 * 1.15, 1.6],
              ],
              C.n2
            );
            a.E(8 + s2 * 1.55, 3.4, 0.38, 0.4, '#1b1012');
            a.dot(8 + s2 * 1.45, 3.25, '#ffffff');
          }
          a.P(
            [
              [7.2, 1.2],
              [8.8, 1.2],
              [8.6, 2.6],
              [8, 3.2],
              [7.4, 2.6],
            ],
            C.m
          );
          if (tack) {
            a.L(
              [
                [6.4, 2.4],
                [9.6, 2.4],
              ],
              0.35,
              '#3a2418'
            );
            a.L(
              [
                [6.6, 6.4],
                [9.4, 6.4],
              ],
              0.35,
              '#3a2418'
            );
            a.L(
              [
                [6.4, 2.4],
                [6.6, 6.8],
              ],
              0.3,
              '#3a2418'
            );
            a.L(
              [
                [9.6, 2.4],
                [9.4, 6.8],
              ],
              0.3,
              '#3a2418'
            );
          }
        }
      } else {
        const tr = fr === 1; /* from behind: front legs between, hind legs and the broad rump, tail down the middle */
        a.R(6.3, 12, 1.2, 4.8, C.s);
        a.R(8.5, 12, 1.2, 4.8, C.s);
        a.R(6.2, 16.2, 1.4, 0.7, hoof);
        a.R(8.4, 16.2, 1.4, 0.7, hoof);
        const hl = (x, lift) => {
          a.P(
            [
              [x - 1.3, 9.6],
              [x + 1.3, 9.6],
              [x + 0.6, 13.4 - lift * 0.4],
              [x - 0.6, 13.4 - lift * 0.4],
            ],
            C.b
          );
          a.R(x - 0.5, 13.2 - lift * 0.4, 1.0, 3.0 - lift * 0.6, sk);
          a.R(x - 0.65, 16.2 - lift, 1.3, 0.75, hoof);
        };
        hl(5.2, tr ? 1 : 0);
        hl(10.8, 0);
        a.E(8, 8.4, 4.8, 3.6, C.s);
        a.E(5.9, 8.0, 2.6, 3.0, C.b);
        a.E(10.1, 8.0, 2.6, 3.0, C.b);
        a.E(5.6, 6.6, 1.6, 1.0, C.h);
        a.E(9.8, 6.6, 1.6, 1.0, C.h);
        if (C.dap) for (let i = 0; i < 8; i++) a.E(4.4 + ((i * 1.9) % 7.4), 6.6 + ((i * 1.1) % 3), 0.4, 0.32, C.h);
        a.P(
          [
            [7.2, 5.0],
            [8.8, 5.0],
            [9.4, 12.6],
            [8.0, 14.6],
            [6.6, 12.6],
          ],
          C.m
        );
        a.L(
          [
            [8, 5.6],
            [8, 13.8],
          ],
          0.3,
          pShade(C.m, 0.2)
        );
        a.L(
          [
            [7.4, 6.0],
            [7.0, 12.4],
          ],
          0.25,
          pShade(C.m, -0.2)
        );
        a.P(
          [
            [6.4, 3.4],
            [9.6, 3.4],
            [9.2, 5.2],
            [6.8, 5.2],
          ],
          C.b
        );
        a.P(
          [
            [7.0, 1.8],
            [7.2, 0.2],
            [7.8, 1.8],
          ],
          C.b
        );
        a.P(
          [
            [8.2, 1.8],
            [8.8, 0.2],
            [9.0, 1.8],
          ],
          C.b
        );
        a.P(
          [
            [7.0, 2.0],
            [9.0, 2.0],
            [8.8, 4.4],
            [7.2, 4.4],
          ],
          C.m
        );
        if (tack) {
          a.P(
            [
              [3.2, 4.4],
              [12.8, 4.4],
              [12.6, 6.0],
              [3.4, 6.0],
            ],
            '#7a1e1e'
          );
          a.L(
            [
              [3.2, 6.0],
              [12.8, 6.0],
            ],
            0.3,
            '#d8a840'
          );
          a.E(8, 4.4, 2.4, 0.9, '#5a3418');
          a.L(
            [
              [3.0, 6.0],
              [3.0, 9.4],
            ],
            0.3,
            '#9a9aa8'
          );
          a.L(
            [
              [13.0, 6.0],
              [13.0, 9.4],
            ],
            0.3,
            '#9a9aa8'
          );
        }
      }
    },
  });
  return (HORSE_ART[key] = cv);
}
// #region any horse sprite now draws its hand-painted canvas
/* any horse sprite now draws its hand-painted canvas */
function horseKey(coat, view, fr) {
  const key = `horse_${coat}_${view}_${fr}`;
  if (!NPCSPR[key])
    NPCSPR[key] = {
      name: (HORSE_COATS[coat] || {}).n + ' horse',
      hrHorse: { coat, view, fr },
      map: new Array(16).fill(''),
      pal: {},
      grey: {},
    };
  return key;
}
horseSpr = function (coat, fr) {
  const k = horseKey(coat, 's', fr ? 1 : 0);
  NPCSPR['horse_' + coat + (fr ? '_b' : '')] = NPCSPR[k];
  return NPCSPR[k];
};
hook(
  'drawSprite',
  'v3.205: any horse sprite now draws its hand-painted…',
  ds =>
    function (c, spr, x, y, o) {
      const h = spr && spr.hrHorse;
      if (!h) return ds.apply(this, arguments);
      const cv = hrEnsure(horseCanvas(h.coat, h.view, h.fr, 'all', false)),
        w = cv.width / 3,
        hh = cv.height / 3;
      c.save();
      c.translate(Math.round(x), Math.round(y));
      if (o && o.flip && h.view === 's') c.scale(-1, 1);
      c.imageSmoothingEnabled = false;
      c.drawImage(cv, -w / 2, -hh + 0.5, w, hh);
      c.restore();
    }
);
// #endregion
// #region which way the rider is heading
/* which way the rider is heading */
function horseTrack(x0, y0) {
  const p = S.scene === 'map' ? S.world : S.cpos;
  if (!p) return;
  const dx = p.x - x0,
    dy = p.y - y0;
  if (Math.abs(dx) + Math.abs(dy) < 0.05) return;
  S._hview = Math.abs(dy) > Math.abs(dx) * 1.1 ? (dy > 0 ? 'f' : 'b') : 's';
}
hook(
  'mapUpdate',
  'v3.205: which way the rider is heading',
  mu =>
    function () {
      const w = S.world,
        x0 = w.x,
        y0 = w.y,
        r = mu.apply(this, arguments);
      if (horseRiding()) horseTrack(x0, y0);
      return r;
    }
);
hook(
  'castleUpdate',
  'v3.205: which way the rider is heading',
  cu =>
    function () {
      const p = S.cpos,
        x0 = p && p.x,
        y0 = p && p.y,
        r = cu.apply(this, arguments);
      if (p && horseRiding()) horseTrack(x0, y0);
      return r;
    }
);
function riderPose(c, lead, x, y, view, flip) {
  const spr = heroSpr(lead);
  if (!(spr.hrKey && HR.on && hrDrawPose(c, spr, x, y, view, 0, flip))) drawSprite(c, spr, x, y, { flip });
}
drawRider = function (c, x, y, moving, flip, lead) {
  const H = horse(),
    v = S._hview || 's',
    fr = moving ? Math.floor(S.t * 8) % 2 : 0,
    bob = moving && fr ? 1 : 0,
    cvs = (view, part) => hrEnsure(horseCanvas(H.coat, view, fr, part, true));
  c.fillStyle = 'rgba(0,0,0,.3)';
  ell(c, x, y, v === 's' ? 10 : 6, 2);
  c.save();
  c.imageSmoothingEnabled = false;
  const put = (cv, fl) => {
    const w = cv.width / 3,
      h = cv.height / 3;
    c.save();
    c.translate(Math.round(x), Math.round(y - bob));
    if (fl) c.scale(-1, 1);
    c.drawImage(cv, -w / 2, -h + 0.5, w, h);
    c.restore();
  };
  if (v === 's') {
    put(cvs('s', 'all'), flip);
    riderPose(c, lead, x + (flip ? -1.5 : 1.5), y - 8.4 - bob, 'f', flip);
  } else if (v === 'f') {
    put(cvs('f', 'body'));
    riderPose(c, lead, x, y - 7.6 - bob, 'f', false);
    put(cvs('f', 'head'));
  } else {
    put(cvs('b', 'all'));
    riderPose(c, lead, x, y - 7.4 - bob, 'b', false);
  }
  c.restore();
};
// #endregion
// #region the picker shows the new art at full detail
/* the picker shows the new art at full detail */
hpDraw = function () {
  const box = $('hpCoats');
  box.innerHTML = '';
  for (const [k, C] of Object.entries(HORSE_COATS)) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn' + (k === hpCoat ? '' : ' ghost');
    b.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:2px;padding:4px';
    const src = hrEnsure(horseCanvas(k, 's', 0, 'all', false)),
      cv2 = document.createElement('canvas');
    cv2.width = src.width;
    cv2.height = src.height;
    cv2.getContext('2d').drawImage(src, 0, 0);
    cv2.style.cssText = 'width:75px;height:54px;image-rendering:pixelated';
    b.appendChild(cv2);
    const s2 = document.createElement('span');
    s2.textContent = C.n;
    s2.style.fontSize = '11px';
    b.appendChild(s2);
    b.onclick = () => {
      hpCoat = k;
      hpDraw();
    };
    box.appendChild(b);
  }
};

// #endregion
// #region v3.205.2: a horse left on the world map waits where you got off; walk into…
/* v3.205.2: a horse left on the world map waits where you got off; walk into it to ride again, or call it from the action ring */
function drawParkedHorse() {
  const H = horse();
  if (!H || !H.map || H.riding || S.scene !== 'map') return;
  const w = S.world,
    sx = Math.round(H.map.x - w.x + W / 2),
    sy = Math.round(H.map.y - w.y + PY);
  if (sx < -30 || sx > W + 30 || sy < -30 || sy > H + 40) return;
  const t = tileAt(H.map.x, H.map.y),
    fr = Math.floor(S.t * 0.7) % 6 === 0 ? 1 : 0;
  ctx.fillStyle = 'rgba(0,0,0,.3)';
  ell(ctx, sx, sy, 9, 2);
  const k = horseKey(H.coat, 's', 0);
  ctx.save();
  if (t === T_FOREST || t === T_SWAMP) {
    ctx.beginPath();
    ctx.rect(sx - 20, sy - 40, 40, 40 - (t === T_FOREST ? 7 : 4));
    ctx.clip();
  }
  drawSprite(ctx, NPCSPR[k], sx, sy - (fr ? 0 : 0), { flip: H.map.flip });
  ctx.restore();
}
hook(
  'drawWalker',
  'v3.205: v3.205.2: a horse left on the world map waits…',
  dw =>
    function () {
      const H = horse(),
        w = S.world,
        behind = H && H.map && H.map.y <= w.y;
      if (behind) drawParkedHorse();
      const r = dw.apply(this, arguments);
      if (H && H.map && !behind) drawParkedHorse();
      return r;
    }
);
hook(
  'mapUpdate',
  'v3.205: v3.205.2: a horse left on the world map waits…',
  mu =>
    function () {
      const r = mu.apply(this, arguments),
        H = horse();
      if (H && H.map && !H.riding && S.scene === 'map') {
        const w = S.world,
          bt = S.flags.boat,
          sh = S.flags.ship,
          d = Math.hypot(w.x - H.map.x, w.y - H.map.y);
        if (H.mapLock) {
          if (d > 18) H.mapLock = false;
        } else if (d < 9 && !(bt && bt.boarded) && !(sh && sh.boarded) && !S.dlg) horseMount(true);
      }
      return r;
    }
);
hook(
  'sysChips',
  'v3.205: v3.205.2: a horse left on the world map waits…',
  sc =>
    function () {
      const L = sc.apply(this, arguments),
        H = horse();
      if (H && S.scene === 'map') {
        const i = L.findIndex(c => c.label === `Ride ${H.name}`);
        if (i >= 0) {
          if (H.map && (H.run || Math.hypot(S.world.x - H.map.x, S.world.y - H.map.y) < 48)) L.splice(i, 1);
          else L[i] = { label: `Call ${H.name}`, go: () => horseCall() };
        }
      }
      return L;
    }
);

// #endregion
// #region v3.206.1: calling the horse — it gallops up from wherever it is (or in from…
/* v3.206.1: calling the horse — it gallops up from wherever it is (or in from the edge of view) instead of appearing */
function horseCall() {
  const H = horse(),
    w = S.world;
  if (!H) return;
  let sx, sy;
  if (H.map) {
    const d = Math.hypot(H.map.x - w.x, H.map.y - w.y);
    if (d < 170) {
      sx = H.map.x;
      sy = H.map.y;
    } else {
      sx = w.x + ((H.map.x - w.x) / d) * 150;
      sy = w.y + ((H.map.y - w.y) / d) * 150;
    }
  } else {
    const a = Math.random() < 0.5 ? -1 : 1;
    sx = w.x + a * 150;
    sy = w.y + (Math.random() - 0.5) * 60;
  }
  H.map = { x: sx, y: sy, flip: sx < w.x };
  H.run = true;
  H.mapLock = false;
  saveGame();
  say(`You whistle. ${H.name} comes galloping!`);
  try {
    SND.fx('confirm');
  } catch (e) {
    errNote(e, 115);
  }
  renderMenu();
}
hook(
  'mapUpdate',
  'v3.205: v3.206.1: calling the horse — it gallops up…',
  mu =>
    function (dt) {
      const H = horse();
      if (H && H.run && H.map && S.scene === 'map' && !S.paused) {
        const w = S.world,
          dx = w.x - H.map.x,
          dy = w.y - H.map.y,
          d = Math.hypot(dx, dy),
          sp = Math.min(d, 150 * (dt || 0));
        if (d > 1) {
          H.map.x += (dx / d) * sp;
          H.map.y += (dy / d) * sp;
          H.map.vx = dx;
          H.map.vy = dy;
          if (Math.abs(dx) > Math.abs(dy) * 0.9) H.map.flip = dx > 0;
        }
        if (d < 10) {
          H.run = false;
        }
      }
      return mu.apply(this, arguments);
    }
);
// #endregion
// #region a running horse gallops in the direction it is heading
/* a running horse gallops in the direction it is heading */
hook(
  'drawParkedHorse',
  'v3.205: a running horse gallops in the direction it is…',
  dph =>
    function () {
      const H = horse();
      if (!H || !H.map || !H.run || H.riding || S.scene !== 'map') return dph();
      const w = S.world,
        sx = Math.round(H.map.x - w.x + W / 2),
        sy = Math.round(H.map.y - w.y + PY),
        fr = Math.floor(S.t * 12) % 2,
        vx = H.map.vx || 0,
        vy = H.map.vy || 0,
        view = Math.abs(vy) > Math.abs(vx) * 1.1 ? (vy > 0 ? 'f' : 'b') : 's';
      ctx.fillStyle = 'rgba(0,0,0,.3)';
      ell(ctx, sx, sy, view === 's' ? 9 : 5, 2);
      drawSprite(ctx, NPCSPR[horseKey(H.coat, view, fr)], sx, sy - (fr ? 1 : 0), { flip: H.map.flip });
      if (Math.floor(S.t * 10) % 3 === 0) {
        ctx.fillStyle = 'rgba(200,180,140,.6)';
        ctx.fillRect(sx + (H.map.flip ? -8 : 6), sy - 1, 2, 1);
      }
    }
);

// #endregion
// #region v3.206.2: the Sky Tree also hides a mounted hero and a waiting horse that…
/* v3.206.2: the Sky Tree also hides a mounted hero and a waiting horse that are behind its trunk */
function skyTreeCover(wx, wy, rx, ry, rw, rh) {
  const w = S.world;
  if (!w || !skyTreeSpr || w.camping || S.isleView || S.scene !== 'map') return;
  const tx = Math.floor(wx / TS),
    ty = Math.floor(wy / TS);
  if (ty >= SKY_AT.y || ty < SKY_AT.y - 16 || Math.abs(tx - SKY_AT.x) > 5) return;
  const Z = S.zoom || 1,
    ox = Math.round(w.x - (Z * W) / 2) - (W / 2 - (Z * W) / 2),
    oy = Math.round(w.y - (Z * H) / 2) - (H / 2 - (Z * H) / 2),
    q = skyTreeXY(),
    dx = Math.round(wx - w.x),
    dy = Math.round(wy - w.y);
  ctx.save();
  ctx.beginPath();
  ctx.rect(W / 2 + dx + rx, PY + dy + ry, rw, rh);
  ctx.clip();
  ctx.drawImage(skyTreeSpr, q.x - ox, q.y - oy);
  ctx.restore();
}
hook(
  'drawWalker',
  'v3.205: v3.206.2: the Sky Tree also hides a mounted…',
  dw =>
    function () {
      const r = dw.apply(this, arguments),
        w = S.world,
        H = horse(),
        f = S.flags || {};
      if (!w || (f.ship && f.ship.boarded) || (f.boat && f.boat.boarded)) return r;
      if (horseRiding()) skyTreeCover(w.x, w.y, -20, -40, 40, 44);
      if (H && H.map && !H.riding) skyTreeCover(H.map.x, H.map.y, -18, -30, 36, 33);
      return r;
    }
);
// #endregion
