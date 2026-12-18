/* ================= v3.202: hand-drawn hens at the heroes' detail — three breeds, standing, stepping and pecking ================= */
const HEN_BREEDS = {
  chick: { b: '#f4f0e6', l: '#ffffff', d: '#c8bfae', w: '#e2dccc', x: '#b0a690', t: '#d8d0c0', t2: '#a89e8a' },
  chickb: { b: '#c07a3c', l: '#e0a060', d: '#8a4a1e', w: '#a8602a', x: '#6a3412', t: '#3a2a1a', t2: '#5a3a1e' },
  chickk: { b: '#34303c', l: '#5a5666', d: '#1c1a22', w: '#2a2632', x: '#121016', t: '#1e3a2e', t2: '#2e5a44' },
};
function henArt(k, fr) {
  const C = HEN_BREEDS[k];
  return hdPaint(15, 13, {
    out: '#1a1220',
    draw: a => {
      const peck = fr === 2,
        hx = peck ? 3.4 : 4.1,
        hy = peck ? 7.6 : 4.3,
        step = fr === 1;
      /* tail fan */
      a.P(
        [
          [9.4, 6.6],
          [11.2, 1.6],
          [12.6, 2.2],
          [13.6, 4.2],
          [13.4, 7.4],
          [11.6, 8.6],
        ],
        C.t
      );
      a.P(
        [
          [10.4, 6.4],
          [11.6, 2.6],
          [12.4, 3.0],
          [12.9, 5.6],
          [11.8, 7.6],
        ],
        C.t2
      );
      a.L(
        [
          [11.2, 2.4],
          [11.9, 6.6],
        ],
        0.35,
        C.t
      );
      a.L(
        [
          [12.6, 3.2],
          [12.6, 6.8],
        ],
        0.35,
        C.t
      );
      /* legs */
      const leg = (x0, x1, y1) => {
        a.L(
          [
            [x0, 9.6],
            [x1, y1],
          ],
          0.55,
          '#e8a030'
        );
        a.L(
          [
            [x1 - 0.9, y1],
            [x1 + 0.5, y1],
          ],
          0.45,
          '#e8a030'
        );
        a.L(
          [
            [x1, y1],
            [x1 - 0.6, y1 + 0.4],
          ],
          0.35,
          '#c8801a'
        );
      };
      leg(7.4, step ? 6.6 : 7.2, 12.2);
      leg(9.2, step ? 9.9 : 9.3, 12.2);
      /* body */
      a.E(8.6, 7.6, 4.6, 3.3, C.d);
      a.E(8.4, 7.2, 4.3, 3.0, C.b);
      a.E(7.6, 6.2, 2.9, 1.6, C.l);
      a.E(9.2, 9.4, 3.4, 1.0, C.d);
      /* neck and head */
      a.P(
        [
          [5.2, 5.2],
          [hx + 0.6, hy - 1],
          [hx + 2.1, hy + 0.2],
          [7.4, 7.8],
          [5.6, 8.2],
        ],
        C.b
      );
      a.P(
        [
          [5.4, 5.6],
          [hx + 0.9, hy - 0.6],
          [hx + 1.4, hy + 0.2],
          [6.2, 6.6],
        ],
        C.l
      );
      a.E(hx, hy, 1.85, 1.75, C.b);
      a.E(hx - 0.4, hy - 0.5, 1.0, 0.9, C.l);
      /* comb, wattle and beak */
      for (const [dx, dy, r] of [
        [-0.9, -1.7, 0.62],
        [0.05, -2.05, 0.7],
        [1.0, -1.75, 0.6],
      ])
        a.E(hx + dx, hy + dy, r, r, '#d8282a');
      a.E(hx + 0.1, hy - 1.4, 1.3, 0.45, '#b8181c');
      a.E(hx - 0.3, hy - 2.1, 0.25, 0.2, '#ff6a5a');
      a.E(hx - 1.1, hy + 1.5, 0.55, 0.8, '#d8282a');
      a.E(hx - 1.2, hy + 1.3, 0.25, 0.35, '#ff6a5a');
      a.P(
        [
          [hx - 1.4, hy - 0.5],
          [hx - 3.0, hy + 0.15],
          [hx - 1.4, hy + 0.7],
        ],
        '#f0b030'
      );
      a.P(
        [
          [hx - 1.4, hy + 0.15],
          [hx - 2.9, hy + 0.25],
          [hx - 1.4, hy + 0.7],
        ],
        '#c8801a'
      );
      /* eye */
      a.E(hx - 0.55, hy - 0.25, 0.42, 0.45, '#1b1012');
      a.dot(hx - 0.7, hy - 0.55, '#ffffff');
      /* wing with feather rows */
      a.E(9.4, 7.1, 2.9, 1.85, C.w, -0.12);
      a.B(
        [
          [7.2, 7.0],
          [8.8, 7.9],
          [11.6, 7.4],
        ],
        0.35,
        C.x
      );
      a.B(
        [
          [7.6, 6.2],
          [9.4, 7.0],
          [11.8, 6.4],
        ],
        0.3,
        C.x
      );
      a.L(
        [
          [10.8, 8.2],
          [12.2, 7.4],
        ],
        0.3,
        C.x
      );
      a.E(8.4, 6.3, 1.4, 0.5, pShade(C.w, 0.18));
      if (peck) a.E(hx - 2.4, hy + 1.4, 0.3, 0.2, '#e8c870');
    },
  });
}
const HEN_ART = {};
function henCanvas(k, fr) {
  const key = k + fr;
  return HEN_ART[key] || (HEN_ART[key] = henArt(k, fr));
}
for (const k of Object.keys(HEN_BREEDS)) if (MON[k]) MON[k].hrHen = k;
hook(
  'isoPerson',
  'v3.202: hand drawn hens at the heroes detail',
  ip =>
    function (c, v, spr, X, Y, Z, o) {
      if (!spr || !spr.hrHen) return ip.apply(this, arguments);
      const s = v.s || 1,
        [px, py] = isoP(v, X, Y, Z),
        t = S.t,
        h = (X * 7.3 + Z * 13.1) % 5;
      const ph = (t * 0.55 + h) % 4,
        fr = ph < 0.45 ? 2 : (t * 3 + h) % 2 < 1 ? 0 : 1;
      const cv = hrEnsure(henCanvas(spr.hrHen, fr)),
        w = cv.width / 3,
        hh = cv.height / 3,
        flip = o && o.flip;
      c.fillStyle = 'rgba(16,8,8,.28)';
      c.beginPath();
      c.ellipse(px, py, 4 * s, 1.5 * s, 0, 0, 7);
      c.fill();
      c.save();
      c.translate(px, py);
      c.scale(s * (flip ? -1 : 1), s);
      c.imageSmoothingEnabled = false;
      c.drawImage(cv, -w / 2 - 0.5, -hh + 1, w, hh);
      c.restore();
      return [px, py];
    }
);
