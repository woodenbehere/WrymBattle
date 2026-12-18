/* ================= v3.222: hand-drawn dragons — every great wyrm drawn from scratch at 3× detail, in ten wingbeat frames, with its own head ================= */
const DRG = { NF: 10, HX: 84, HY: 8, HW: 80, HH: 80, cache: {}, order: [], last: 0 };
// #region DRG_PAL: see ../data/1419-drg-pal.js
/* DRG_PAL: see ../data/1419-drg-pal.js */
const drgKey = l => (l === 0 || l == null ? 1 : l);
const drgPhase = i => (i / DRG.NF) * Math.PI * 2,
  drgFl = i => Math.sin(drgPhase(i)) * 5,
  drgBob = i => Math.sin(drgPhase(i) + 1) * 1.2;
// #endregion
// #region drawing helpers on the hdPaint api
/* --- drawing helpers on the hdPaint api --- */
function drgCurve(pts, n) {
  /* catmull-rom through the points */ const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)],
      p1 = pts[i],
      p2 = pts[i + 1],
      p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < n; k++) {
      const t = k / n,
        t2 = t * t,
        t3 = t2 * t;
      out.push([
        0.5 *
          (2 * p1[0] +
            (-p0[0] + p2[0]) * t +
            (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
            (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 *
          (2 * p1[1] +
            (-p0[1] + p2[1]) * t +
            (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
            (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      ]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}
function drgTube(a, pts, r0, r1, col, dy) {
  const s = drgCurve(pts, 14);
  s.forEach(([x, y], i) => {
    const r = r0 + ((r1 - r0) * i) / (s.length - 1);
    a.E(x, y + (dy || 0), r, r, col);
  });
  return s;
}
const drgEllP = (cx, cy, rx, ry, n = 40) => {
  const p = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]);
  }
  return p;
};
const drgRot = (p, o, an) => {
  const c = Math.cos(an),
    s = Math.sin(an);
  return [o[0] + (p[0] - o[0]) * c - (p[1] - o[1]) * s, o[1] + (p[0] - o[0]) * s + (p[1] - o[1]) * c];
};
function drgScales(a, cx, cy, rx, ry, col, step) {
  /* little overlapping scale arcs, clipped to an ellipse */ a.clip(drgEllP(cx, cy, rx, ry), () => {
    for (let y = cy - ry, r = 0; y < cy + ry; y += step, r++)
      for (let x = cx - rx + ((r % 2) * step) / 2; x < cx + rx; x += step)
        a.B(
          [
            [x - step * 0.45, y],
            [x, y + step * 0.42],
            [x + step * 0.45, y],
          ],
          0.45,
          col
        );
  });
}
// #endregion
// #region a wing: bat (default), feathered (sky) or finned (tide)
/* ---- a wing: bat (default), feathered (sky) or finned (tide) ---- */
function drgWing(a, L, P, S0, E, tips, trail, near) {
  const m = near ? P.MEM2 : P.MEM,
    ml = near ? P.MEML : P.MEM2,
    rib = near ? P.RIB : pShade(P.RIB, -0.15),
    R = hdRand(near ? 7 : 3);
  if (L === 5) {
    /* feathered: coverts along the arm, long primaries fanning to the tips */ const fan = [...tips];
    const cols = near ? [P.MEM, P.MEM2, P.MEML] : [pShade(P.MEM, -0.12), P.MEM, P.MEM2];
    for (let k = 0; k < fan.length; k++) {
      const tp = fan[k],
        nx = k < fan.length - 1 ? fan[k + 1] : trail;
      for (let f = 0; f < 4; f++) {
        const u = f / 4,
          bx = E[0] + (S0[0] - E[0]) * u * 0.6,
          by = E[1] + (S0[1] - E[1]) * u * 0.6,
          tx = tp[0] + (nx[0] - tp[0]) * u,
          ty = tp[1] + (nx[1] - tp[1]) * u;
        const ang = Math.atan2(ty - by, tx - bx),
          len = Math.hypot(tx - bx, ty - by);
        a.E((bx + tx) / 2, (by + ty) / 2, len / 2, 2.6, cols[(k + f) % 2], ang);
        a.L(
          [
            [bx, by],
            [tx, ty],
          ],
          0.35,
          P.RIB
        );
      }
    }
    for (let f = 0; f < 7; f++) {
      const u = f / 7,
        x = S0[0] + (E[0] - S0[0]) * u,
        y = S0[1] + (E[1] - S0[1]) * u;
      a.E(x, y + 3, 5, 3.2, cols[2], -0.6);
      a.E(x + 1, y + 4, 3.6, 2, cols[1], -0.6);
    }
    a.L([S0, E], 2.2, P.D);
    a.L([S0, E], 1, P.B2);
    return;
  }
  /* membrane: scalloped between the fingers */ const pts = [S0, E];
  for (let k = 0; k < tips.length; k++) {
    pts.push(tips[k]);
    const nx = k < tips.length - 1 ? tips[k + 1] : trail,
      mx = (tips[k][0] + nx[0]) / 2,
      my = (tips[k][1] + nx[1]) / 2,
      cx = E[0] + (mx - E[0]) * 0.78,
      cy = E[1] + (my - E[1]) * 0.78;
    pts.push([cx, cy]);
  }
  pts.push(trail);
  a.P(pts, m);
  /* lighter panel near the arm, membrane veins */ a.P(
    [S0, E, tips[0], [(E[0] + tips[0][0]) / 2 + 4, (E[1] + tips[0][1]) / 2 + 6]],
    ml
  );
  for (const tp of tips)
    for (let v = 0; v < 2; v++) {
      const u = 0.3 + v * 0.3;
      a.B(
        [
          [E[0] + (tp[0] - E[0]) * u, E[1] + (tp[1] - E[1]) * u],
          [E[0] + (tp[0] - E[0]) * u + (R() - 0.5) * 6, E[1] + (tp[1] - E[1]) * u + 4],
          [E[0] + (tp[0] - E[0]) * (u + 0.2) + (R() - 0.5) * 8, E[1] + (tp[1] - E[1]) * (u + 0.2) + 8],
        ],
        0.35,
        pShade(m, -0.18)
      );
    }
  if (L === 4) {
    /* a tattered old wing: holes and a ragged edge */ for (let k = 0; k < 4; k++) {
      const tp = tips[k % tips.length],
        u = 0.45 + R() * 0.3;
      a.E(E[0] + (tp[0] - E[0]) * u + 3, E[1] + (tp[1] - E[1]) * u + 5, 1.4 + R(), 1 + R(), P.DD);
    }
  }
  if (L === 6) {
    /* fins: lines of spines and translucent stripes */ for (let k = 0; k < 6; k++) {
      const u = k / 6;
      a.L([S0, [tips[0][0] + (trail[0] - tips[0][0]) * u, tips[0][1] + (trail[1] - tips[0][1]) * u]], 0.4, P.MEML);
    }
  }
  /* bones: arm, then the fingers, with a thumb claw at the elbow */ a.L([S0, E], near ? 2.6 : 2.2, rib);
  a.L([S0, E], 0.8, near ? P.B2 : P.B);
  for (const tp of tips) {
    a.B([E, [(E[0] + tp[0]) / 2, (E[1] + tp[1]) / 2 - 1], tp], 1.2, rib);
    a.P(
      [
        [tp[0] - 0.8, tp[1]],
        [tp[0] + 0.8, tp[1]],
        [tp[0] - 1.8, tp[1] - 3],
      ],
      P.CLAW
    );
  }
  a.P(
    [
      [E[0] - 1, E[1]],
      [E[0] + 2, E[1] + 1],
      [E[0] + 3, E[1] - 4],
    ],
    P.CLAW
  );
  a.E(E[0], E[1], 1.8, 1.8, rib);
  if (L === 3) {
    /* icicles hang from the trailing edge */ for (let k = 0; k < tips.length; k++) {
      const nx = k < tips.length - 1 ? tips[k + 1] : trail;
      for (let q = 1; q < 3; q++) {
        const u = q / 3,
          x = tips[k][0] + (nx[0] - tips[k][0]) * u,
          y = tips[k][1] + (nx[1] - tips[k][1]) * u;
        a.P(
          [
            [x - 1.2, y - 1],
            [x + 1.2, y - 1],
            [x, y + 4 + q],
          ],
          P.ICE
        );
        a.L(
          [
            [x - 0.3, y],
            [x - 0.1, y + 2],
          ],
          0.3,
          '#ffffff'
        );
      }
    }
  }
  if (L === 2) {
    /* burning seams along the bones */ for (const tp of tips)
      a.B([E, [(E[0] + tp[0]) / 2, (E[1] + tp[1]) / 2 - 1], tp], 0.5, P.GLOW);
    a.L([S0, E], 0.5, P.GLOW);
  }
}
// #endregion
// #region the body frame: everything but the head
/* ---- the body frame: everything but the head ---- */
function drgBody(L, i) {
  const P = DRG_PAL[L],
    fl = drgFl(i),
    bob = drgBob(i);
  return hdPaint(190, 144, {
    out: P.out,
    ow: 2,
    draw(a) {
      const R = hdRand(L * 31 + 5),
        b = bob;
      /* far wing */ const fS = [84, 74 + b],
        fE = [66, 30 + fl];
      drgWing(
        a,
        L,
        P,
        fS,
        fE,
        [
          [36, 14 + fl * 1.3],
          [16, 44 + fl * 0.7],
          [26, 74],
        ],
        [62, 88 + b],
        false
      );
      /* tail: a thick tapering curl with its own tip */ const tail = [
        [54, 104 + b],
        [34, 106 + b * 0.6],
        [18, 112],
        [13, 124],
        [20, 134],
        [34, 137],
        [44, 134],
      ];
      const ts = drgTube(a, tail, 11, 3.2, P.D, 1);
      drgTube(a, tail, 10, 2.6, P.B);
      drgTube(
        a,
        [
          [54, 100 + b],
          [34, 101 + b * 0.6],
          [18, 108],
        ],
        5,
        2.4,
        P.B2,
        -2
      );
      drgTube(
        a,
        [
          [20, 132],
          [34, 135],
          [43, 133],
        ],
        1.6,
        1,
        P.BEL
      );
      const tp = ts[ts.length - 1],
        tq = ts[ts.length - 6];
      const ang = Math.atan2(tp[1] - tq[1], tp[0] - tq[0]),
        at = (x, y) => [tp[0] + Math.cos(ang) * x - Math.sin(ang) * y, tp[1] + Math.sin(ang) * x + Math.cos(ang) * y];
      if (L === 1 || L === 2) {
        a.P([at(-1, 0), at(4, -5), at(12, 0), at(4, 5)], P.SP2);
        a.P([at(1, 0), at(5, -2.4), at(9, 0), at(5, 2.4)], L === 2 ? P.GLOW : P.B3);
      } else if (L === 3) {
        for (const [dx, dy, s] of [
          [0, 0, 1],
          [3, -3, 0.7],
          [3, 3, 0.7],
        ]) {
          a.P([at(dx, dy - 1.6 * s), at(dx + 10 * s, dy), at(dx, dy + 1.6 * s)], P.ICE);
          a.L([at(dx + 1, dy), at(dx + 7 * s, dy)], 0.35, '#ffffff');
        }
      } else if (L === 4) {
        a.E(...at(4, 0), 6, 5, P.ROCK2);
        a.E(...at(3, -1), 4.6, 3.6, P.ROCK);
        for (const s of [-1, 1, 0])
          a.P([at(2, s * 3.4), at(4 + (s ? 1 : 6), s * (s ? 8 : 0) + (s ? 0 : 0)), at(6, s * 3.4)], P.ROCK3);
      } else if (L === 5) {
        for (let k = -2; k <= 2; k++) a.E(...at(7, k * 2.4), 7, 1.8, k % 2 ? P.MEML : P.MEM2, ang + k * 0.25);
      } else if (L === 6) {
        a.P([at(-2, 0), at(10, -9), at(6, 0), at(10, 9)], P.MEM2);
        for (const s of [-1, 1]) a.L([at(0, 0), at(9, s * 8)], 0.45, P.MEML);
      }
      /* ridge along the tail */ for (let k = 3; k < ts.length - 10; k += 6) {
        const p = ts[k],
          q = ts[k + 1],
          an = Math.atan2(q[1] - p[1], q[0] - p[0]) - Math.PI / 2,
          r = 10 - k * 0.12;
        const bx = p[0] + Math.cos(an) * r * 0.8,
          by = p[1] + Math.sin(an) * r * 0.8;
        if (L === 4) {
          a.E(bx, by, 2.4, 1.8, P.ROCK);
          a.E(bx - 0.4, by - 0.6, 1.4, 1, P.ROCK3);
        } else if (L === 5) a.E(bx, by, 2.2, 1.2, P.SP, an);
        else
          a.P(
            [
              [bx - 1.8, by + 1],
              [bx + Math.cos(an) * 4, by + Math.sin(an) * 4],
              [bx + 1.8, by + 1],
            ],
            L === 3 ? P.ICE : L === 6 ? P.MEM2 : P.SP
          );
      }
      /* back leg */ a.E(52, 108 + b, 13, 11, P.DD);
      a.E(52, 106 + b, 12, 10, P.D);
      a.E(50, 103 + b, 7, 5, P.B);
      a.P(
        [
          [42, 108 + b],
          [60, 110 + b],
          [58, 122],
          [64, 128],
          [64, 131],
          [42, 131],
          [44, 124],
          [46, 116],
        ],
        P.D
      );
      a.P(
        [
          [44, 126],
          [62, 126],
          [64, 131],
          [42, 131],
        ],
        pShade(P.D, -0.1)
      );
      for (const x of [44, 50, 56, 62])
        a.P(
          [
            [x, 129],
            [x + 2.4, 129],
            [x + 3.6, 132.5],
          ],
          P.CLAW
        );
      /* torso */ a.E(68, 101 + b, 37, 22, P.D);
      a.E(68, 99 + b, 36, 20, P.B);
      a.E(64, 92 + b, 28, 9, P.B2);
      a.E(60, 89 + b, 16, 4, P.B3);
      drgScales(a, 68, 99 + b, 34, 18, pShade(P.B, -0.16), 4.4);
      /* belly plates */ a.E(81, 109 + b, 23, 10, P.BEL2);
      a.E(81, 108 + b, 22, 9, P.BEL);
      a.clip(drgEllP(81, 108 + b, 22, 9), () => {
        for (let k = 0; k < 8; k++)
          a.L(
            [
              [61 + k * 5.6, 98 + b],
              [60 + k * 5.6, 120 + b],
            ],
            0.6,
            P.BEL2
          );
        a.E(78, 104 + b, 16, 3, P.BEL3);
      });
      if (L === 2) {
        /* lava seams split the hide */ for (const z of [
          [
            [46, 96],
            [54, 92],
            [60, 99],
            [68, 93],
            [74, 97],
          ],
          [
            [72, 90],
            [80, 97],
            [88, 92],
          ],
          [
            [52, 110],
            [62, 104],
            [70, 111],
          ],
          [
            [40, 100],
            [44, 108],
          ],
        ]) {
          a.L(
            z.map(([x, y]) => [x, y + b]),
            1.6,
            P.MEML
          );
          a.L(
            z.map(([x, y]) => [x, y + b]),
            0.6,
            P.GLOW
          );
        }
      }
      if (L === 4) {
        /* boulders, moss and crystals grown into its back */ for (const [x, y, r] of [
          [48, 86, 6],
          [60, 82, 7],
          [73, 81, 6],
          [85, 85, 5],
          [40, 93, 4.5],
        ]) {
          a.E(x, y + b + 1, r + 0.8, r * 0.8, P.ROCK2);
          a.E(x, y + b, r, r * 0.75, P.ROCK);
          a.E(x - r * 0.3, y + b - r * 0.3, r * 0.45, r * 0.3, P.ROCK3);
          a.L(
            [
              [x - r * 0.5, y + b + 1],
              [x + r * 0.2, y + b - 1],
            ],
            0.35,
            P.ROCK2
          );
        }
        for (const [x, y] of [
          [54, 83],
          [67, 80],
          [79, 82],
        ]) {
          a.E(x, y + b, 3, 1.2, P.MOSS);
          a.E(x + 1, y + b - 0.4, 1.6, 0.7, P.MOSS2);
        }
        for (const [x, y, h] of [
          [62, 78, 7],
          [46, 82, 5],
          [81, 79, 5],
        ]) {
          a.P(
            [
              [x - 1.6, y + b],
              [x, y + b - h],
              [x + 1.6, y + b],
            ],
            P.CRY2
          );
          a.P(
            [
              [x - 0.4, y + b],
              [x, y + b - h + 1],
              [x + 1.2, y + b],
            ],
            P.CRY
          );
        }
      } else {
        /* spines along the back */ for (let k = 0; k < 8; k++) {
          const x = 38 + k * 7.4,
            yy = 99 + b - 20 * Math.sqrt(Math.max(0, 1 - ((x - 68) / 36) ** 2)),
            h = L === 3 ? 7 + (k % 2) * 3 : 5 + Math.sin(k * 1.3) * 1.2;
          if (L === 5) {
            a.E(x, yy - 1, 3, 1.6, P.SP, -0.5);
            a.E(x + 0.4, yy - 1.4, 1.6, 0.8, P.SP2, -0.5);
            continue;
          }
          if (L === 6) {
            a.P(
              [
                [x - 3.6, yy + 2],
                [x + 1, yy - h - 1],
                [x + 3.6, yy + 2],
              ],
              P.MEM2
            );
            a.L(
              [
                [x, yy + 1],
                [x + 0.8, yy - h],
              ],
              0.4,
              P.MEML
            );
            continue;
          }
          a.P(
            [
              [x - 2.6, yy + 2],
              [x + 1.4, yy - h],
              [x + 2.6, yy + 2],
            ],
            L === 3 ? P.ICE : P.SP
          );
          a.P(
            [
              [x - 0.6, yy + 1],
              [x + 1.2, yy - h + 1.5],
              [x + 1.4, yy + 1],
            ],
            L === 3 ? '#ffffff' : P.SP2
          );
        }
      }
      if (L === 6) {
        /* gill slits and a shimmer of scales */ for (let k = 0; k < 3; k++)
          a.B(
            [
              [90 + k * 3, 90 + b],
              [92 + k * 3, 95 + b],
              [91 + k * 3, 100 + b],
            ],
            0.5,
            P.DD
          );
        for (let k = 0; k < 10; k++) a.dot(46 + R() * 44, 90 + R() * 14 + b, P.B3);
      }
      if (L === 5) {
        /* cloud wisps curl round its legs */ for (const [x, y] of [
          [40, 128],
          [64, 131],
          [100, 130],
        ]) {
          a.E(x, y, 7, 2.4, '#ffffff');
          a.E(x + 4, y - 1.4, 4, 2, '#f4f6ff');
        }
      }
      /* neck */ const neck = [
        [86, 100 + b],
        [94, 86 + b],
        [100, 74 + b],
        [110, 65 + b],
        [118, 61 + b],
      ];
      drgTube(a, neck, 9.4, 6.6, P.D, 1);
      drgTube(a, neck, 8.8, 6, P.B);
      drgTube(
        a,
        [
          [84, 94 + b],
          [92, 80 + b],
          [102, 70 + b],
          [112, 62 + b],
        ],
        3.6,
        2.4,
        P.B2,
        -2
      );
      const fr = drgTube(
        a,
        [
          [98, 104 + b],
          [103, 88 + b],
          [108, 77 + b],
          [116, 69 + b],
          [121, 66 + b],
        ],
        3.4,
        2.6,
        P.BEL
      );
      for (let k = 4; k < fr.length - 2; k += 5)
        a.L(
          [
            [fr[k][0] - 2.6, fr[k][1] - 1.2],
            [fr[k][0] + 2.6, fr[k][1] + 1.2],
          ],
          0.4,
          P.BEL2
        );
      for (let k = 0; k < 4; k++) {
        const p = drgCurve(neck, 10)[6 + k * 9];
        if (!p) continue;
        const x = p[0] - 5,
          y = p[1] - 6;
        if (L === 4) {
          a.E(x, y, 2.6, 2, P.ROCK);
          a.E(x - 0.6, y - 0.6, 1.2, 0.8, P.ROCK3);
        } else if (L === 5) a.E(x, y, 2.6, 1.2, P.SP, -0.9);
        else if (L === 6) {
          a.P(
            [
              [x - 2.6, y + 2.4],
              [x - 2, y - 4],
              [x + 2.6, y + 1],
            ],
            P.MEM2
          );
        } else
          a.P(
            [
              [x - 2, y + 2],
              [x - 1.6, y - 4.4],
              [x + 2.4, y + 1],
            ],
            L === 3 ? P.ICE : P.SP
          );
      }
      if (L === 5) {
        /* a feathered mane down the neck */ for (let k = 0; k < 7; k++) {
          const p = drgCurve(neck, 10)[2 + k * 5];
          a.E(p[0] - 6, p[1] - 3, 5, 2, k % 2 ? P.MEML : P.MEM2, -0.4 - k * 0.12);
        }
      }
      /* front leg */ a.E(96, 107 + b, 10, 9, P.D);
      a.E(95, 105 + b, 8, 7, P.B);
      a.E(93, 103 + b, 4, 3, P.B2);
      a.P(
        [
          [88, 108 + b],
          [104, 109 + b],
          [104, 121],
          [111, 127],
          [111, 131],
          [89, 131],
          [92, 121],
        ],
        P.B
      );
      a.P(
        [
          [96, 110 + b],
          [103, 110 + b],
          [103, 121],
          [99, 121],
        ],
        P.B2
      );
      a.P(
        [
          [89, 127],
          [111, 127],
          [111, 131],
          [89, 131],
        ],
        P.D
      );
      for (const x of [90, 96, 102, 108])
        a.P(
          [
            [x, 129],
            [x + 2.6, 129],
            [x + 4, 132.5],
          ],
          P.CLAW
        );
      a.P(
        [
          [104, 129],
          [106, 129],
          [107, 132],
        ],
        P.TOOTH
      );
      /* near wing, half folded over the body */ const nS = [80, 86 + b],
        nE = [60, 52 + fl * 0.8];
      drgWing(
        a,
        L,
        P,
        nS,
        nE,
        [
          [46, 44 + fl],
          [38, 70],
          [50, 92],
        ],
        [74, 98 + b],
        true
      );
    },
  });
}
// #endregion
// #region the head, with its jaw open by 0, 1/3, 2/3 or all the way
/* ---- the head, with its jaw open by 0, 1/3, 2/3 or all the way ---- */
function drgHead(L, jl) {
  const P = DRG_PAL[L],
    j = jl / 3,
    an = j * 0.36,
    hg = [116, 62],
    jw = p => drgRot(p, hg, an);
  return hdPaint(DRG.HW, DRG.HH, {
    out: P.out,
    ow: 2,
    tx: -DRG.HX,
    ty: -DRG.HY,
    draw(a) {
      /* horns, frills and manes behind the skull */
      if (L === 1 || L === 2) {
        for (const hp of [
          [
            [113, 50],
            [104, 40],
            [94, 36],
            [86, 38],
          ],
          [
            [120, 46],
            [113, 33],
            [103, 26],
            [94, 26],
          ],
        ]) {
          drgTube(a, hp, 2.6, 0.5, P.HORN2, 0.5);
          const sm = drgTube(a, hp, 2.1, 0.35, P.HORN);
          for (let k = 6; k < sm.length - 6; k += 6) a.E(sm[k][0], sm[k][1], 1.6 - k * 0.03, 0.35, P.HORN3, -0.9);
          if (L === 2) {
            const tp = sm[sm.length - 1];
            a.E(tp[0], tp[1], 1.3, 1.3, P.HORN3);
          }
        }
        for (const [x, y] of [
          [112, 60],
          [109, 56],
        ])
          a.P(
            [
              [x, y],
              [x - 7, y + 3],
              [x - 1, y + 3.4],
            ],
            P.SP2
          );
      }
      if (L === 3) {
        /* branching antlers of ice, and a frill of icicles */ const ant = (x, y, dx, dy, s) => {
          a.L(
            [
              [x, y],
              [x + dx, y + dy],
            ],
            1.6 * s,
            P.HORN3
          );
          a.L(
            [
              [x, y],
              [x + dx, y + dy],
            ],
            0.8 * s,
            P.HORN
          );
        };
        ant(113, 49, -16, -18, 1.2);
        ant(105, 40, -6, -2, 0.8);
        ant(101, 36, 2, -7, 0.8);
        ant(120, 46, -8, -22, 1.2);
        ant(115, 34, -6, -4, 0.8);
        ant(114, 30, 4, -6, 0.8);
        for (let k = 0; k < 5; k++)
          a.P(
            [
              [110 - k * 1.2, 54 + k * 2.6],
              [100 - k * 2.4, 56 + k * 3.4],
              [110 - k * 1.2, 57 + k * 2.6],
            ],
            P.ICE
          );
      }
      if (L === 4) {
        /* curled ram horns of old stone */ for (const [cx, cy, r, s] of [
          [110, 48, 7, 1],
          [116, 44, 6, 0.8],
        ]) {
          a.E(cx, cy, r + 1.6, r + 1.6, P.HORN3);
          a.E(cx, cy, r, r, P.HORN2);
          a.E(cx + 1, cy + 1, r * 0.55, r * 0.55, P.HORN3);
          a.E(cx + 0.4, cy + 0.4, r * 0.3, r * 0.3, P.HORN2);
          for (let k = 0; k < 6; k++) {
            const t = (k / 6) * Math.PI * 2;
            a.L(
              [
                [cx + Math.cos(t) * r * 0.55, cy + Math.sin(t) * r * 0.55],
                [cx + Math.cos(t) * (r + 1), cy + Math.sin(t) * (r + 1)],
              ],
              0.4,
              P.HORN3
            );
          }
        }
      }
      if (L === 5) {
        /* golden horns sweeping back, a crest of feathers */ for (let k = 0; k < 6; k++)
          a.E(108 - k * 2.4, 46 + k * 2.6, 7, 2, k % 2 ? P.MEML : P.MEM2, -0.5);
        for (const hp of [
          [
            [114, 48],
            [104, 40],
            [92, 37],
            [82, 40],
          ],
          [
            [120, 45],
            [112, 33],
            [100, 27],
            [88, 28],
          ],
        ]) {
          drgTube(a, hp, 1.8, 0.4, P.HORN2, 0.4);
          drgTube(a, hp, 1.3, 0.3, P.HORN);
        }
      }
      if (L === 6) {
        /* a webbed fin-frill fanned behind the jaw */ a.P(
          [
            [114, 46],
            [96, 32],
            [94, 46],
            [90, 58],
            [100, 66],
            [114, 62],
          ],
          P.MEM2
        );
        for (const t of [
          [96, 32],
          [94, 46],
          [90, 58],
          [100, 66],
        ])
          a.L([[113, 54], t], 0.7, P.MEML);
        a.P(
          [
            [118, 44],
            [112, 32],
            [122, 42],
          ],
          P.HORN
        );
      }
      /* lower jaw first, so the open mouth shows under the snout */
      if (j > 0) {
        a.P(
          [
            [114, 60],
            [148, 59],
            ...[
              [146, 62],
              [132, 64],
              [116, 65],
            ].map(jw),
          ],
          P.MOUTH
        );
        a.E(...jw([132, 62.6]), 9, 1.6, P.TONG);
      }
      a.P(
        [
          [114, 61],
          [146, 61],
          [144, 64.6],
          [132, 67],
          [118, 69],
        ].map(jw),
        P.B
      );
      a.P(
        [
          [118, 66],
          [140, 64],
          [132, 67],
          [118, 69],
        ].map(jw),
        P.BEL
      );
      for (const x of [122, 128, 134]) a.L([jw([x, 65]), jw([x, 67.6])], 0.35, P.BEL2);
      for (let x = 124; x < 144; x += 4) a.P([jw([x, 61.4]), jw([x + 1.4, 61.4]), jw([x + 0.7, 58.6])], P.TOOTH);
      if (L === 5 || L === 6) {
        /* barbels from the chin */ a.B([jw([140, 64]), jw([134, 72]), jw([140, 80])], 0.8, L === 5 ? P.HORN : P.MEM2);
      }
      /* the skull and snout */ a.P(
        [
          [106, 52],
          [113, 44],
          [126, 41],
          [138, 46],
          [147, 51],
          [152, 55],
          [152, 60],
          [140, 61],
          [126, 62],
          [112, 64],
        ],
        P.D
      );
      a.P(
        [
          [108, 51],
          [114, 44],
          [126, 42],
          [138, 47],
          [147, 52],
          [151, 56],
          [150, 60],
          [126, 60.6],
          [112, 62],
        ],
        P.B
      );
      a.P(
        [
          [114, 45],
          [126, 43],
          [136, 47],
          [128, 48],
          [118, 49],
        ],
        P.B2
      );
      a.E(140, 51, 7, 1.6, P.B2, 0.35);
      a.E(147, 54, 1.4, 1, P.DD);
      a.L(
        [
          [118, 57],
          [148, 58],
        ],
        0.4,
        pShade(P.B, -0.2)
      );
      drgScales(a, 124, 55, 12, 5, pShade(P.B, -0.15), 3.4);
      /* the brow ridge and eye */ a.P(
        [
          [118, 48],
          [132, 46],
          [130, 50],
          [120, 51],
        ],
        P.D
      );
      a.P(
        [
          [124, 49.6],
          [131, 49.6],
          [130.6, 52.6],
          [124.6, 52.6],
        ],
        P.EYE
      );
      a.P(
        [
          [127.4, 49.8],
          [128.4, 49.8],
          [128.2, 52.4],
          [127.6, 52.4],
        ],
        P.PUP
      );
      a.dot(129.6, 50.4, '#ffffff');
      a.L(
        [
          [121, 49],
          [133, 46.4],
        ],
        0.9,
        P.DD
      );
      for (let x = 130; x < 148; x += 4.4)
        a.P(
          [
            [x, 60.4],
            [x + 1.4, 60.4],
            [x + 0.7, 63.4],
          ],
          P.TOOTH
        );
      a.P(
        [
          [144, 60],
          [146, 60],
          [145, 64.4],
        ],
        P.TOOTH
      );
      /* per-wyrm face details */
      if (L === 1)
        for (const [x, y] of [
          [136, 45],
          [140, 47],
          [144, 49.6],
        ])
          a.P(
            [
              [x - 1, y + 0.6],
              [x + 0.4, y - 2.4],
              [x + 1.2, y + 0.6],
            ],
            P.SP2
          );
      if (L === 2) {
        a.L(
          [
            [116, 54],
            [122, 56],
            [128, 55],
            [134, 57],
          ],
          0.8,
          P.MEML
        );
        a.L(
          [
            [116, 54],
            [122, 56],
            [128, 55],
            [134, 57],
          ],
          0.35,
          P.GLOW
        );
        a.E(147, 54, 1.4, 1, P.GLOW);
      }
      if (L === 3) {
        a.L(
          [
            [116, 58],
            [140, 58.6],
          ],
          0.5,
          P.HORN2
        );
        for (let k = 0; k < 4; k++) a.dot(116 + k * 7, 47 + (k % 2) * 3, '#ffffff');
      }
      if (L === 4) {
        a.E(130, 44, 4, 2, P.ROCK);
        a.E(129, 43.4, 2, 1, P.ROCK3);
        a.P(
          [
            [144, 50],
            [147, 43],
            [149, 52],
          ],
          P.HORN
        );
        a.E(118, 56, 2.6, 1.2, P.MOSS);
      }
      if (L === 5) {
        a.B(
          [
            [150, 57],
            [158, 54],
            [164, 58],
            [160, 64],
          ],
          0.7,
          P.HORN
        );
        a.B(
          [
            [149, 58],
            [154, 62],
            [152, 70],
          ],
          0.6,
          P.HORN
        );
      }
      if (L === 6) {
        for (let k = 0; k < 3; k++)
          a.B(
            [
              [118 + k * 3, 54],
              [119 + k * 3, 57],
              [118 + k * 3, 60],
            ],
            0.45,
            P.DD
          );
        a.P(
          [
            [140, 46],
            [146, 40],
            [146, 50],
          ],
          P.MEM2
        );
      }
    },
  });
}
function drgFrame(L, i) {
  const C = DRG.cache[L] || (DRG.cache[L] = { b: [], h: [] });
  if (!DRG.order.includes(L)) {
    DRG.order.push(L);
    while (DRG.order.length > 3) delete DRG.cache[DRG.order.shift()];
  }
  return C;
}
function drgGet(L, i, jl) {
  const C = drgFrame(L),
    now = performance.now();
  let b = C.b[i],
    h = C.h[jl];
  const may = () => !C.b.some(Boolean) || now - DRG.last > 60;
  if (!b && may()) {
    C.b[i] = b = drgBody(L, i);
    DRG.last = performance.now();
  }
  if (!h && (!C.h.some(Boolean) || now - DRG.last > 60)) {
    C.h[jl] = h = drgHead(L, jl);
    DRG.last = performance.now();
  }
  if (!b) {
    for (let k = 1; k < DRG.NF; k++) {
      const q = C.b[(i + k) % DRG.NF] || C.b[(i - k + DRG.NF) % DRG.NF];
      if (q) {
        b = q;
        break;
      }
    }
  }
  if (!h) {
    for (let k = 0; k < 4; k++)
      if (C.h[k]) {
        h = C.h[k];
        break;
      }
  }
  return { b: hrEnsure(b), h: hrEnsure(h) };
}
const drgTmp = document.createElement('canvas');
// #endregion
// #region draw a whole dragon on any canvas: (x,y) is where the old 190×144 sheet's…
/* draw a whole dragon on any canvas: (x,y) is where the old 190×144 sheet's corner went, s its scale */
function dragonHD(c, d, t, x, y, s, o) {
  o = o || {};
  s = s || 1;
  const L = drgKey(d.look),
    i = ((Math.floor(((t * 3.1) / (Math.PI * 2)) * DRG.NF) % DRG.NF) + DRG.NF) % DRG.NF,
    jl = Math.max(0, Math.min(3, Math.round((d.jaw || 0) * 3))),
    bob = drgBob(i);
  const F = drgGet(L, i, jl);
  if (!F.b || !F.h) return false;
  const paint = (g, X, Y) => {
    g.drawImage(F.b, X, Y, 190 * s, 144 * s);
    g.drawImage(F.h, X + DRG.HX * s, Y + (DRG.HY + bob) * s, DRG.HW * s, DRG.HH * s);
  };
  if (o.sil || ((d.flash || 0) > 0 && Math.floor(t * 30) % 2 === 0)) {
    drgTmp.width = 570;
    drgTmp.height = 432;
    const tg = drgTmp.getContext('2d');
    tg.imageSmoothingEnabled = false;
    tg.save();
    tg.scale(3, 3);
    s0: {
      const ss = s;
      s = 1;
      paint(tg, 0, 0);
      s = ss;
    }
    tg.restore();
    tg.globalCompositeOperation = 'source-atop';
    tg.fillStyle = o.sil || 'rgba(255,255,255,.9)';
    tg.fillRect(0, 0, 570, 432);
    c.drawImage(drgTmp, x, y, 190 * s, 144 * s);
  } else paint(c, x, y);
  if (o.sil) return true;
  d.mouth = { x: 150, y: 62 + bob };
  if (L === 2) {
    const g = 0.5 + 0.5 * Math.sin(t * 5);
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha *= 0.22 * g;
    c.fillStyle = '#ff8a2a';
    for (const [px, py, r] of [
      [60, 96, 14],
      [82, 94, 9],
      [62, 108, 8],
    ]) {
      c.beginPath();
      c.ellipse(x + px * s, y + (py + bob) * s, r * s, r * 0.6 * s, 0, 0, 7);
      c.fill();
    }
    c.restore();
  }
  if (d.charging) {
    c.fillStyle = '#ffffff';
    c.fillRect(x + 125 * s, y + (50 + bob) * s, 4 * s, 2 * s);
    const r = 3 + Math.sin(t * 14) * 1.5;
    c.fillStyle = 'rgba(255,160,60,.75)';
    c.beginPath();
    c.ellipse(x + 151 * s, y + (62 + bob) * s, (r + 2) * s, (r + 2) * s, 0, 0, 7);
    c.fill();
    c.fillStyle = '#fff3c4';
    c.beginPath();
    c.ellipse(x + 151 * s, y + (62 + bob) * s, (r * 0.5 + 1) * s, (r * 0.5 + 1) * s, 0, 0, 7);
    c.fill();
  }
  return true;
}
// #endregion
// #region battle: the dragon is now drawn from the hand-drawn frames
/* battle: the dragon is now drawn from the hand-drawn frames */
hook(
  'battleRender',
  'v3.222: battle: the dragon is now drawn from the…',
  br0 =>
    function (dt) {
      const d = S.foes && S.foes[0];
      if (d && d.kind === 'wyrm' && !d.gone) {
        const dd = drawDragon,
          dr = ctx.drawImage;
        let hit = false;
        drawDragon = function () {};
        ctx.drawImage = function (im) {
          if (im === dc && !hit) {
            hit = true;
            try {
              if (dragonHD(ctx, d, S.t, arguments[1], arguments[2], 1)) return;
            } catch (e) {
              console.error(e);
            }
            dd(S.t);
          }
          return dr.apply(this, arguments);
        };
        try {
          return br0.apply(this, arguments);
        } finally {
          drawDragon = dd;
          ctx.drawImage = dr;
        }
      }
      return br0.apply(this, arguments);
    }
);
// #endregion
// #region the title screen: both dragons at full detail
/* the title screen: both dragons at full detail */
{
  titleCv.width = 1140;
  titleCv.height = 432;
  drawTitleArt = function (ms) {
    if (titleOv.hidden) return;
    const t = (ms / 1000) * 0.45;
    tctx.setTransform(1, 0, 0, 1, 0, 0);
    tctx.clearRect(0, 0, 1140, 432);
    tctx.imageSmoothingEnabled = false;
    for (const [look, x, flip, ph] of [
      [0, 0, false, 0],
      [2, 190, true, 1.7],
    ]) {
      const d = { look, jaw: Math.max(0, Math.sin(t * 0.9 + ph)) * 0.35, flash: 0 };
      tctx.save();
      tctx.scale(3, 3);
      if (flip) {
        tctx.translate(x + 190, 0);
        tctx.scale(-1, 1);
      } else tctx.translate(x, 0);
      try {
        if (!dragonHD(tctx, d, t + ph, 0, 0, 1)) {
          S.dragon = Object.assign({ mouth: 0, charging: false }, d);
          drawDragon(t + ph);
          tctx.drawImage(dc, 0, 0);
        }
      } catch (e) {
        errNote(e, 118);
      }
      tctx.restore();
    }
    requestAnimationFrame(drawTitleArt);
  };
}
// #endregion
// #region the opening chronicle
/* the opening chronicle */
hook(
  'iDragon',
  'v3.222: the opening chronicle',
  id0 =>
    function (t, x, y, sc, o) {
      o = o || {};
      const d = { look: o.look || 0, jaw: o.jaw || 0, flash: 0 };
      ic.save();
      ic.imageSmoothingEnabled = true;
      ic.globalAlpha = o.a == null ? 1 : o.a;
      let ok = false;
      try {
        ok = dragonHD(ic, d, t, x, y, sc, { sil: o.sil });
      } catch (e) {
        errNote(e, 119);
      }
      ic.restore();
      if (!ok) id0(t, x, y, sc, o);
    }
);
// #endregion
