/* v3.243: St. Joseph's lily garden and Our Lady's rose garden made into real gardens on the chapel street — stone-edged beds, tall lilies, rose bushes and a climbing rose arch */
hook(
  'stPaint',
  'v3.242: v3.243: St. Joseph’s lily garden and Our Lady’s…',
  sp =>
    function (id) {
      const o = sp.apply(this, arguments);
      if (id !== 'chapel' || !(IM && IM.id === 'coralhaven')) return o;
      const g = o.cv.getContext('2d');
      g.save();
      g.setTransform(3, 0, 0, 3, 0, 0);
      const R = dbgRng('garden'),
        r = (a, b) => a + R() * (b - a),
        F = ST_FLOOR;
      const rect = (x, y, w, h, c) => {
          g.fillStyle = c;
          g.fillRect(x, y, w, h);
        },
        ell = (x, y, rx, ry, c, rot) => {
          g.fillStyle = c;
          g.beginPath();
          g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, 7);
          g.fill();
        },
        line = (p, w, c) => {
          g.strokeStyle = c;
          g.lineWidth = w;
          g.lineCap = 'round';
          g.beginPath();
          p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
          g.stroke();
        },
        poly = (p, c) => {
          g.fillStyle = c;
          g.beginPath();
          p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
          g.closePath();
          g.fill();
        };
      /* a low whitewashed coral wall around each bed, soil, and a grass verge */
      const bed = nx => {
        ell(nx, F + 6.5, 27, 2.2, 'rgba(40,30,20,.25)');
        rect(nx - 26, F - 2, 52, 6, '#5a3e24');
        for (let i = 0; i < 22; i++) ell(r(nx - 25, nx + 25), r(F - 1.5, F + 3), r(0.6, 1.4), r(0.3, 0.6), '#7a5634');
        rect(nx - 27, F + 3, 54, 3.6, '#e4dccb');
        rect(nx - 27, F + 3, 54, 0.8, '#fbf6ea');
        rect(nx - 27, F + 5.8, 54, 0.8, '#b8ae9a');
        for (let x = nx - 27; x < nx + 27; x += 6.5) rect(x, F + 3.6, 0.5, 2.4, '#c8bea8');
        rect(nx - 28, F - 2, 2, 8.6, '#e4dccb');
        rect(nx + 26, F - 2, 2, 8.6, '#d4ccb8');
        rect(nx - 28, F - 2.6, 2, 0.8, '#fbf6ea');
        rect(nx + 26, F - 2.6, 2, 0.8, '#fbf6ea');
      };
      const leaf = (x, y, dx, dy, c) =>
        poly(
          [
            [x, y],
            [x + dx * 0.5 + dy * 0.25, y + dy * 0.5 - dx * 0.25],
            [x + dx, y + dy],
            [x + dx * 0.5 - dy * 0.25, y + dy * 0.5 + dx * 0.25],
          ],
          c
        );
      /* Madonna lilies: tall stems, blade leaves, white trumpets with gold stamens */
      const lily = (x, yb, h, face) => {
        const top = yb - h;
        line(
          [
            [x, yb],
            [x + face * 0.6, top],
          ],
          0.55,
          '#3f8a3a'
        );
        for (let k = 1; k < 4; k++) {
          const y = yb - (h * k) / 4.2;
          leaf(x + face * 0.15 * k, y, -2.6, -1.6, '#4aa044');
          leaf(x + face * 0.15 * k, y - 1, 2.6, -1.8, '#3a8a36');
        }
        const X = x + face * 0.6,
          Y = top;
        g.save();
        g.translate(X, Y);
        g.scale(1.55, 1.55);
        g.translate(-X, -Y);
        /* a soft grey edge so white petals read against the whitewash */ for (const [ox, oy] of [
          [-0.35, 0],
          [0.35, 0],
          [0, -0.35],
          [0, 0.35],
        ]) {
          g.save();
          g.translate(ox, oy);
          poly(
            [
              [X, Y + 0.6],
              [X - 2.6, Y - 2.2],
              [X - 1.2, Y - 2.6],
              [X - 0.8, Y - 3.2],
              [X + 0.8, Y - 3.2],
              [X + 1.2, Y - 2.6],
              [X + 2.6, Y - 2.2],
            ],
            'rgba(90,96,90,.55)'
          );
          g.restore();
        }
        poly(
          [
            [X, Y + 0.6],
            [X - 2.6, Y - 2.2],
            [X - 1.2, Y - 2.6],
          ],
          '#ffffff'
        );
        poly(
          [
            [X, Y + 0.6],
            [X + 2.6, Y - 2.2],
            [X + 1.2, Y - 2.6],
          ],
          '#f2f4f6'
        );
        poly(
          [
            [X, Y + 0.6],
            [X - 0.8, Y - 3.2],
            [X + 0.8, Y - 3.2],
          ],
          '#ffffff'
        );
        poly(
          [
            [X, Y + 0.6],
            [X - 1.6, Y - 1.4],
            [X + 1.6, Y - 1.4],
          ],
          '#e2e8ec'
        );
        line(
          [
            [X, Y],
            [X, Y - 2.6],
          ],
          0.25,
          '#e8c030'
        );
        ell(X - 0.5, Y - 2.8, 0.35, 0.35, '#c88a20');
        ell(X + 0.5, Y - 2.7, 0.35, 0.35, '#c88a20');
        g.restore();
        if (h > 9) {
          const bx = X - face * 1.2,
            by = Y + 2.4;
          line(
            [
              [X - face * 0.3, Y + 1.6],
              [bx, by],
            ],
            0.35,
            '#3f8a3a'
          );
          ell(bx - face * 0.4, by - 0.6, 0.7, 1.3, '#e8f0d8', face * 0.6);
        }
      };
      /* roses: dark bushes studded with layered blooms */
      const rose = (x, y, s, c) => {
        ell(x, y, 1.5 * s, 1.3 * s, pShade(c, -0.28));
        ell(x - 0.2 * s, y - 0.2 * s, 1.15 * s, 1 * s, c);
        ell(x + 0.2 * s, y - 0.4 * s, 0.6 * s, 0.5 * s, pShade(c, 0.22));
        line(
          [
            [x - 0.6 * s, y - 0.1 * s],
            [x + 0.4 * s, y + 0.3 * s],
          ],
          0.25 * s,
          pShade(c, -0.4)
        );
      };
      const bush = (x, yb, w, h, cols) => {
        for (let i = 0; i < 14; i++)
          ell(x + r(-w, w), yb - r(1, h), r(1.6, 2.6), r(1.2, 2), i % 3 ? '#2f6a2e' : '#3d7f38');
        for (let i = 0; i < 6; i++) leaf(x + r(-w, w), yb - r(1, h), r(-2, 2), -1.6, '#4a9440');
        for (let i = 0; i < Math.round(w * 1.1); i++)
          rose(x + r(-w + 0.8, w - 0.8), yb - r(2, h + 0.5), r(0.8, 1.15), cols[i % cols.length]);
      };
      /* ---- St. Joseph (x 120, centred between the diner and the chapel): banks of lilies either side of the pedestal, tallest at the back ---- */
      const J = 120;
      bed(J);
      for (const [dx, h] of [
        [-24, 16],
        [-21, 13],
        [-18, 18],
        [-15, 12],
        [-11, 9],
        [11, 9],
        [15, 12],
        [18, 18],
        [21, 13],
        [24, 16],
        [-22.5, 8],
        [22.5, 8],
        [-13, 6],
        [13, 6],
      ])
        lily(J + dx + r(-0.6, 0.6), F + 1, h + r(-1, 1), dx < 0 ? -1 : 1);
      for (const dx of [-7, -4, 4, 7]) {
        ell(J + dx, F - 0.4, 2, 1.2, '#3d8a38');
        lily(J + dx, F + 1.5, 4.5, dx < 0 ? -1 : 1);
      }
      /* lilies growing up the niche sides */ for (const s of [-1, 1])
        for (let k = 0; k < 3; k++) lily(J + s * 15.5, F - 4 - k * 10, 7, s);
      /* ---- Our Lady (x 232, the same distance from the chapel door): rose bushes in her colours, and a climbing rose round the niche arch ---- */
      const M = 232,
        RC = ['#d8283a', '#e84a6a', '#f08aa0', '#c81e3a', '#ffd0dc'];
      bed(M);
      bush(M - 19, F + 1, 6, 9, RC);
      bush(M + 19, F + 1, 6, 9, RC);
      bush(M - 9, F + 1, 3.5, 5, ['#e84a6a', '#ffd0dc']);
      bush(M + 9, F + 1, 3.5, 5, ['#d8283a', '#f08aa0']);
      const top = F - 52,
        arch = [];
      for (let i = 0; i <= 40; i++) {
        const t = i / 40;
        let x, y;
        if (t < 0.35) {
          x = M - 15;
          y = F - 2 - (t / 0.35) * (F - 2 - (top + 12));
        } else if (t < 0.65) {
          const a = Math.PI * (1 - (t - 0.35) / 0.3);
          x = M + 15 * Math.cos(a);
          y = top + 12 - 15 * Math.sin(a) * 0.9;
        } else {
          x = M + 15;
          y = top + 12 + ((t - 0.65) / 0.35) * (F - 2 - (top + 12));
        }
        arch.push([x, y]);
      }
      line(arch, 0.9, '#3a6a2e');
      for (let i = 0; i < arch.length; i += 1) {
        const [x, y] = arch[i];
        ell(x + r(-1.4, 1.4), y + r(-1.2, 1.2), r(1.4, 2.2), r(1.1, 1.7), i % 2 ? '#2f6a2e' : '#3d7f38');
      }
      for (let i = 1; i < arch.length; i += 2) {
        const [x, y] = arch[i];
        rose(x + r(-1.2, 1.2), y + r(-1, 1), r(0.85, 1.15), RC[i % RC.length]);
      }
      for (let i = 0; i < 8; i++) {
        const [x, y] = arch[Math.floor(r(2, 38))];
        leaf(x, y, r(-2.4, 2.4), r(-1.6, 1.6), '#4a9440');
      }
      /* a few fallen petals on the cobbles */ for (let i = 0; i < 10; i++)
        ell(M + r(-28, 28), F + r(7, 12), 0.6, 0.35, RC[i % 3], r(0, 3));
      for (let i = 0; i < 6; i++) ell(J + r(-26, 26), F + r(7, 11), 0.6, 0.35, '#f4f6f0', r(0, 3));
      g.restore();
      return o;
    }
);
