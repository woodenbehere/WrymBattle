/* ================= v3.221: richer towns — set pieces, street clutter, plants, animals and moving parts in every scene ================= */
hook(
  'stPaintT',
  'v3.221: richer towns',
  pt =>
    function (id) {
      const o = pt.apply(this, arguments),
        g = o.cv.getContext('2d');
      g.setTransform(3, 0, 0, 3, 0, 0);
      const sc = ST_SCENES[id],
        th = STOWNS[sc.town].theme,
        sh = pShade,
        R = dbgRng('det' + id),
        r = (a, b) => a + R() * (b - a),
        pk = a => a[Math.floor(R() * a.length)],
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
        poly = (p, c) => {
          g.fillStyle = c;
          g.beginPath();
          p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
          g.closePath();
          g.fill();
        },
        line = (p, w, c) => {
          g.strokeStyle = c;
          g.lineWidth = w;
          g.lineCap = 'round';
          g.beginPath();
          p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
          g.stroke();
        };
      const L = o.lights,
        glow = (x, y, rr) => L.push([x, y, rr]),
        doorAt = x => sc.doors.some(d => Math.abs(d.x - x) < 14);
      /* ---- shared pieces ---- */
      const crate = (x, y, s = 1) => {
        rect(x, y - 7 * s, 8 * s, 7 * s, '#a8804a');
        rect(x, y - 7 * s, 8 * s, 1, '#c8a060');
        line(
          [
            [x, y - 7 * s],
            [x + 8 * s, y],
          ],
          0.5,
          '#7a5a30'
        );
        line(
          [
            [x + 8 * s, y - 7 * s],
            [x, y],
          ],
          0.5,
          '#7a5a30'
        );
        g.strokeStyle = '#6a4a28';
        g.lineWidth = 0.5;
        g.strokeRect(x, y - 7 * s, 8 * s, 7 * s);
      };
      const barrel = (x, y, s = 1) => {
        ell(x, y - 4 * s, 3.2 * s, 4 * s, '#7a4a24');
        ell(x - 1 * s, y - 4.6 * s, 1 * s, 3 * s, '#8a5a30');
        line(
          [
            [x - 3.2 * s, y - 6 * s],
            [x + 3.2 * s, y - 6 * s],
          ],
          0.5,
          '#3a3a40'
        );
        line(
          [
            [x - 3.2 * s, y - 2 * s],
            [x + 3.2 * s, y - 2 * s],
          ],
          0.5,
          '#3a3a40'
        );
        ell(x, y - 8 * s, 2.6 * s, 0.8 * s, '#8a5a30');
      };
      const sack = (x, y, c = '#d8c8a0') => {
        ell(x, y - 3, 3.4, 3.4, c);
        poly(
          [
            [x - 1.4, y - 6],
            [x + 1.4, y - 6],
            [x + 0.8, y - 8],
            [x - 0.8, y - 8],
          ],
          sh(c, -0.1)
        );
        line(
          [
            [x - 1.4, y - 6],
            [x + 1.4, y - 6],
          ],
          0.4,
          '#8a6a42'
        );
      };
      const pot = (x, y, c) => {
        poly(
          [
            [x - 3, y - 5],
            [x + 3, y - 5],
            [x + 2.2, y],
            [x - 2.2, y],
          ],
          '#c86a3a'
        );
        rect(x - 3.4, y - 5.6, 6.8, 1.2, '#a8502a');
        for (let k = 0; k < 6; k++) ell(x + r(-3, 3), y - 7 - r(0, 3), 1.2, 1.2, k % 2 ? c : '#3a8a3a');
      };
      const cat = (x, y, c) => {
        ell(x, y - 2, 3, 1.8, c);
        ell(x + 3, y - 3.6, 1.6, 1.4, c);
        poly(
          [
            [x + 2.2, y - 4.8],
            [x + 2.6, y - 6],
            [x + 3, y - 4.8],
          ],
          c
        );
        poly(
          [
            [x + 3.4, y - 4.8],
            [x + 3.8, y - 6],
            [x + 4.2, y - 4.8],
          ],
          c
        );
        line(
          [
            [x - 3, y - 2],
            [x - 5, y - 4],
            [x - 4.4, y - 6],
          ],
          0.8,
          c
        );
      };
      const ivy = (x, top, h) => {
        for (let k = 0; k < 26; k++) {
          const yy = top + r(0, h),
            xx = x + r(-4, 4) + Math.sin(yy * 0.3) * 2;
          ell(xx, yy, r(1, 2), r(0.8, 1.4), pk(['#3a7a3a', '#4a8a3a', '#2e6a2e', '#5a9a4a']));
        }
        line(
          [
            [x, top + h],
            [x + 2, top + h * 0.5],
            [x - 1, top],
          ],
          0.4,
          '#5a3a1e'
        );
      };
      const flowers = (x, y, w, cols) => {
        rect(x, y - 3, w, 3, '#6a4a2a');
        for (let k = 0; k < w / 1.6; k++) ell(x + 1 + k * 1.6, y - 4 - r(0, 2), 1.1, 1.1, pk(cols));
        for (let k = 0; k < w / 3; k++) ell(x + 1 + k * 3, y - 3, 1.4, 0.8, '#3a8a3a');
      };
      const lantern = (x, y, c) => {
        line(
          [
            [x, y - 6],
            [x, y - 2],
          ],
          0.4,
          '#3a3a40'
        );
        rect(x - 1.8, y - 2, 3.6, 4.4, '#3a3a40');
        rect(x - 1.2, y - 1.4, 2.4, 3.2, c);
        glow(x, y, 14);
      };
      const stall = (x, w, awn, goods) => {
        rect(x, F - 10, w, 10, '#8a6a42');
        rect(x, F - 10, w, 1.4, '#a8885a');
        for (let i = 0; i < w; i += 3)
          poly(
            [
              [x + i, F - 17],
              [x + i + 3, F - 17],
              [x + i + 3, F - 13],
              [x + i, F - 13],
            ],
            (i / 3) % 2 ? '#f4f0e6' : awn
          );
        rect(x, F - 14, 1, 4, '#5a4428');
        rect(x + w - 1, F - 14, 1, 4, '#5a4428');
        for (let i = 0; i < w / 3.2; i++) ell(x + 2 + i * 3.2, F - 11, 1.5, 1.2, pk(goods));
      };
      const smokeSpots = [];
      /* weathering on the walls only (never on the sky) */
      for (const d of sc.doors) {
        const w = d.big ? 150 : 56,
          x0 = d.x - w / 2;
        for (let k = 0; k < 5; k++) {
          const x = x0 + r(4, w - 4),
            y = r(F - 40, F - 6);
          ell(x, y, r(2, 5), r(1, 3), 'rgba(60,40,30,.10)');
        }
        if (th === 'village' || th === 'farm') {
          if (R() < 0.5) ivy(x0 + r(4, 10), F - 42, 40);
          rect(x0 + 3, F - 1.2, w - 6, 1.2, 'rgba(60,90,40,.35)');
        }
        if (th === 'dwarf')
          for (const xx of [x0 + 4, x0 + w - 6]) {
            ell(xx, F - 30, 1.6, 1.6, '#3a3a40');
            ell(xx, F - 30, 0.9, 0.9, '#6a6a74');
          }
        if (th === 'storm')
          for (let k = 0; k < 6; k++)
            line(
              [
                [x0 + r(2, w - 2), F - 46 + r(0, 6)],
                [0, 0],
              ].map((p, j, a) => (j ? [a[0][0], a[0][1] + r(6, 16)] : p)),
              0.5,
              'rgba(40,50,70,.4)'
            );
        if (th === 'gloam')
          for (let k = 0; k < 3; k++) {
            const x = x0 + r(6, w - 6),
              y = r(F - 40, F - 10);
            g.strokeStyle = 'rgba(180,140,255,.5)';
            g.lineWidth = 0.4;
            g.beginPath();
            g.arc(x, y, 1.6, 0, 7);
            g.stroke();
            line(
              [
                [x - 1.2, y],
                [x + 1.2, y],
              ],
              0.3,
              'rgba(180,140,255,.5)'
            );
          }
      }
      const A = []; /* animated bits, drawn each frame by the renderer */
      switch (id) {
        case 'v_west':
          stall(118, 26, '#c84a3a', ['#e84a3a', '#ffb03a', '#8ac84a', '#c83a8a']);
          crate(146, F + 6);
          crate(154, F + 5, 0.8);
          barrel(16, F + 6);
          barrel(246, F + 5);
          flowers(60, F + 2, 14, ['#e84a6a', '#ffd34a', '#f4f0e6']);
          sack(196, F + 6);
          sack(203, F + 7, '#c8b080');
          cat(212, F + 40, '#e8904a');
          A.push(
            { k: 'hen', x: 120, y: F + 22 },
            { k: 'hen', x: 136, y: F + 26 },
            { k: 'smoke', x: 44, y: 20 },
            { k: 'smoke', x: 232, y: 20 }
          );
          break;
        case 'v_square': {
          /* a stone fountain with a little statue, a notice board and an oak */ const fx = 200;
          ell(fx, F + 18, 20, 6, '#8a8a7a');
          ell(fx, F + 16, 18, 5, '#a8a898');
          ell(fx, F + 16, 15, 3.8, '#5ab8d8');
          rect(fx - 2, F - 4, 4, 20, '#c8c0b0');
          ell(fx, F - 4, 5, 1.6, '#c8c0b0');
          ell(fx, F - 9, 2.4, 3, '#d8d0c0');
          A.push({ k: 'fountain', x: fx, y: F - 6, b: F + 16 });
          rect(40, F - 26, 26, 18, '#8a6a42');
          rect(42, F - 24, 22, 14, '#c8a878');
          for (let k = 0; k < 5; k++)
            rect(44 + (k % 3) * 7, F - 22 + Math.floor(k / 3) * 6, 5, 4.6, pk(['#f4f0e6', '#ffe8a0', '#e8e0d0']));
          rect(44, F - 8, 2, 10, '#6a4a2a');
          rect(60, F - 8, 2, 10, '#6a4a2a');
          line(
            [
              [20, F + 4],
              [22, F - 20],
              [18, F - 36],
            ],
            4,
            '#6a4a2a'
          );
          for (let k = 0; k < 26; k++)
            ell(18 + r(-16, 16), F - 40 + r(-12, 10), r(4, 8), r(3, 6), pk(['#3a7a3a', '#4a8a3a', '#2e6a2e']));
          flowers(90, F + 3, 16, ['#e84a6a', '#ffd34a', '#e8a0f0']);
          flowers(150, F + 3, 16, ['#ffffff', '#ffd34a', '#e84a6a']);
          A.push({ k: 'hen', x: 96, y: F + 30 }, { k: 'smoke', x: 180, y: 4 });
          break;
        }
        case 'v_east': {
          /* the mill stream with a little bridge, flour sacks and a wheelbarrow */ rect(0, F + 22, W, 6, '#4a8ac8');
          for (let i = 0; i < 20; i++)
            line(
              [
                [r(0, W), F + 24 + r(0, 3)],
                [0, 0],
              ].map((p, j, a) => (j ? [a[0][0] + 3, a[0][1]] : p)),
              0.4,
              'rgba(255,255,255,.6)'
            );
          rect(0, F + 21, W, 1, '#6a5a3a');
          rect(0, F + 28, W, 1, '#6a5a3a');
          poly(
            [
              [112, F + 28],
              [146, F + 28],
              [142, F + 18],
              [116, F + 18],
            ],
            '#8a6a42'
          );
          for (let x = 116; x < 144; x += 3)
            line(
              [
                [x, F + 18],
                [x - 1, F + 28],
              ],
              0.4,
              '#5a4428'
            );
          line(
            [
              [114, F + 16],
              [144, F + 16],
            ],
            0.8,
            '#6a4a2a'
          );
          A.push({ k: 'stream', y: F + 24 });
          for (const x of [64, 70]) sack(x, F + 8);
          sack(67, F + 4, '#e8e0d0');
          poly(
            [
              [176, F + 8],
              [196, F + 8],
              [192, F + 2],
              [180, F + 2],
            ],
            '#8a8a96'
          );
          ell(178, F + 9, 2.4, 2.4, '#3a3a40');
          line(
            [
              [192, F + 4],
              [202, F + 10],
            ],
            0.8,
            '#6a4a2a'
          );
          line(
            [
              [60, 40],
              [94, 44],
              [128, 40],
            ],
            0.4,
            '#e8e0d0'
          );
          for (let i = 0; i < 6; i++) rect(68 + i * 9, 42, 5, 7, pk(['#e84a4a', '#f4f0e6', '#4a8ae8', '#ffd34a']));
          cat(246, F + 36, '#3a3a3a');
          A.push({ k: 'smoke', x: 110, y: 22 }, { k: 'smoke', x: 240, y: 22 });
          break;
        }
        case 't_main': {
          rect(18, F - 2, 30, 10, '#8a6a42');
          for (let k = 0; k < 4; k++) ell(22 + k * 7, F + 10, 3.4, 3.4, '#3a2a1a');
          for (let i = 0; i < 40; i++)
            line(
              [
                [20 + r(0, 26), F - 2 - r(0, 8)],
                [0, 0],
              ].map((p, j, a) => (j ? [a[0][0] + r(-2, 2), a[0][1] - 2] : p)),
              0.5,
              '#d8b860'
            );
          ell(33, F - 6, 14, 6, '#d8b860');
          line(
            [
              [56, F + 8],
              [62, F - 14],
            ],
            0.6,
            '#6a4a2a'
          );
          for (const d of [-1, 0, 1])
            line(
              [
                [62, F - 14],
                [62 + d * 1.4, F - 18],
              ],
              0.4,
              '#8a8a96'
            );
          for (const [x, c] of [
            [222, '#e8902a'],
            [232, '#d8802a'],
            [242, '#e8a03a'],
          ]) {
            ell(x, F + 8, 4, 3, c);
            rect(x - 0.4, F + 4, 0.8, 1.6, '#3a6a2a');
          }
          for (const x of [96, 104]) {
            rect(x - 2.4, F - 4, 4.8, 10, '#c8c8d0');
            ell(x, F - 4, 2.4, 0.8, '#a8a8b0');
          }
          A.push(
            { k: 'hen', x: 150, y: F + 20 },
            { k: 'hen', x: 170, y: F + 28 },
            { k: 'hen', x: 140, y: F + 32 },
            { k: 'smoke', x: 42, y: 24 }
          );
          break;
        }
        case 't_lane': {
          for (let row = 0; row < 3; row++) {
            rect(110, F + 6 + row * 7, 60, 2, '#5a3a20');
            for (let k = 0; k < 10; k++)
              ell(113 + k * 6, F + 5 + row * 7, 2, 1.6, pk(['#3a8a3a', '#5aa04a', '#e84a3a']));
          }
          for (let x = 104; x < 176; x += 4) rect(x, F + 2, 1.4, 6, '#f4f0e6');
          line(
            [
              [104, F + 3],
              [176, F + 3],
            ],
            0.6,
            '#f4f0e6'
          );
          for (const x of [232, 244]) {
            rect(x - 4, F - 6, 8, 10, '#d8b860');
            for (let k = 0; k < 3; k++)
              line(
                [
                  [x - 4, F - 4 + k * 3],
                  [x + 4, F - 4 + k * 3],
                ],
                0.4,
                '#a8883a'
              );
            ell(x, F - 7, 4, 1.4, '#c8a048');
          }
          A.push({ k: 'bees', x: 238, y: F - 10 }, { k: 'hen', x: 60, y: F + 26 }, { k: 'smoke', x: 100, y: 24 });
          rect(16, F + 8, 20, 5, '#8a8a96');
          rect(17, F + 8, 18, 2, '#5ab8d8');
          break;
        }
        case 'i_north':
          for (let k = 0; k < 3; k++) lantern(60 + k * 68, 30, '#ffb050');
          rect(0, F + 30, W, 2, '#5a5a64');
          for (let x = 0; x < W; x += 8) rect(x, F + 29, 4, 4, '#3a2a1e');
          crate(150, F + 6);
          crate(96, F + 5, 0.8);
          A.push({ k: 'embers', x: 128, y: F - 20 });
          break;
        case 'i_west': {
          /* the great forge: brick hearth, bellows, anvil, quench barrel */ const fx = 128;
          rect(fx - 20, F - 30, 40, 30, '#6a4a3a');
          for (let y = F - 30; y < F; y += 4)
            for (let x = fx - 20 + ((y / 4) % 2) * 4; x < fx + 20; x += 8)
              rect(x + 0.3, y + 0.3, 7.4, 3.4, sh('#7a5040', r(-0.1, 0.06)));
          rect(fx - 12, F - 18, 24, 14, '#2a0a04');
          rect(fx - 10, F - 14, 20, 8, '#ff7a1a');
          rect(fx - 7, F - 12, 14, 4, '#ffd34a');
          glow(fx, F - 10, 40);
          A.push({ k: 'forge', x: fx, y: F - 14 });
          poly(
            [
              [fx + 20, F - 12],
              [fx + 32, F - 16],
              [fx + 32, F - 8],
              [fx + 20, F - 6],
            ],
            '#6a4a2a'
          );
          rect(fx + 30, F + 4, 12, 3, '#3a3a44');
          rect(fx + 33, F + 7, 6, 5, '#2a2a34');
          barrel(fx - 32, F + 8);
          A.push({ k: 'steam', x: fx - 32, y: F });
          for (let k = 0; k < 3; k++)
            line(
              [
                [fx + 48 + k * 4, F - 14],
                [fx + 48 + k * 4, F + 2],
              ],
              0.8,
              '#a8a8b4'
            );
          break;
        }
        case 'i_plaza': {
          /* a statue of the first dwarf king and braziers */ const sx = 60;
          rect(sx - 10, F - 4, 20, 8, '#6a6260');
          rect(sx - 7, F - 10, 14, 6, '#7a7270');
          rect(sx - 4, F - 30, 8, 20, '#8a8a90');
          ell(sx, F - 33, 4, 4, '#9a9aa0');
          poly(
            [
              [sx - 4, F - 36],
              [sx + 4, F - 36],
              [sx, F - 42],
            ],
            '#d8b040'
          );
          poly(
            [
              [sx - 5, F - 30],
              [sx + 5, F - 30],
              [sx + 6, F - 12],
              [sx - 6, F - 12],
            ],
            '#7a7a84'
          );
          line(
            [
              [sx + 5, F - 28],
              [sx + 12, F - 42],
            ],
            1,
            '#9a9aa0'
          );
          for (const x of [196, 232]) {
            rect(x - 1.4, F - 14, 2.8, 20, '#3a3a44');
            ell(x, F - 14, 5, 2, '#3a3a44');
            A.push({ k: 'brazier', x, y: F - 16 });
            glow(x, F - 18, 30);
          }
          break;
        }
        case 'i_east': {
          for (let k = 0; k < 4; k++) {
            const x = 170 + k * 9;
            ell(x, F + 6, 4, 3, pk(['#6a6a74', '#8a8a96']));
            ell(x, F + 5, 1.2, 1, '#ffd34a');
          }
          stall(120, 28, '#3a6a3a', ['#c8a060', '#b88a5a', '#d8d0c0']);
          for (let k = 0; k < 5; k++) {
            ell(20 + k * 6, F + 4, 2, 3, '#d8e0c8');
            ell(20 + k * 6, F + 1, 3.4, 2, pk(['#3ab8a8', '#a86ad8', '#d86aa8']));
            glow(20 + k * 6, F + 1, 8);
          }
          rect(244, F - 2, 12, 1.4, '#6a4a2a');
          for (const x of [246, 252]) {
            rect(x - 1, F - 5, 2, 3, '#c8a060');
          }
          A.push({ k: 'embers', x: 220, y: F });
          break;
        }
        case 'h_main': {
          /* a crystal fountain, floating books and a telescope */ const fx = 128;
          ell(fx, F + 20, 22, 6, '#c8c0d8');
          ell(fx, F + 18, 19, 4.6, '#a8d8ff');
          rect(fx - 2, F - 2, 4, 20, '#e8e0f0');
          poly(
            [
              [fx - 4, F - 2],
              [fx, F - 14],
              [fx + 4, F - 2],
            ],
            '#b8a0ff'
          );
          glow(fx, F - 8, 30);
          A.push({ k: 'fountain', x: fx, y: F - 12, b: F + 18, c: '#c8e0ff' });
          A.push({ k: 'books', x: 60, y: F - 20 }, { k: 'books', x: 200, y: F - 26 });
          line(
            [
              [232, F - 30],
              [244, F - 40],
            ],
            1.4,
            '#8a6a42'
          );
          ell(244, F - 40, 1.6, 1.6, '#d8b850');
          line(
            [
              [236, F - 30],
              [232, F - 18],
            ],
            0.6,
            '#5a3a1e'
          );
          line(
            [
              [236, F - 30],
              [240, F - 18],
            ],
            0.6,
            '#5a3a1e'
          );
          break;
        }
        case 'h_lane': {
          for (let k = 0; k < 12; k++) {
            const x = 150 + k * 8,
              y = F + 6 + (k % 2) * 3;
            line(
              [
                [x, y],
                [x, y - 6],
              ],
              0.5,
              '#3a8a3a'
            );
            ell(x, y - 7, 1.6, 1.6, pk(['#b8a0ff', '#86e0ff', '#ffb8f0']));
            glow(x, y - 7, 6);
          }
          for (const x of [96, 170]) {
            ell(x, F - 6, 6, 8, '#3a7a4a');
            ell(x, F - 14, 4, 5, '#4a8a5a');
            rect(x - 1, F, 2, 4, '#6a4a2a');
          }
          A.push({ k: 'owl', x: 236, y: F - 36 });
          rect(232, F - 32, 10, 1.4, '#6a4a2a');
          rect(236, F - 32, 1.4, 32, '#6a4a2a');
          break;
        }
        case 's_north':
          for (const x of [50, 182]) {
            barrel(x, F + 6, 1.2);
            A.push({ k: 'drip', x, y: F - 4 });
          }
          for (let k = 0; k < 3; k++) lantern(64 + k * 64, F - 30, '#ffe08a');
          for (let k = 0; k < 5; k++) ell(r(20, 236), r(F + 10, H - 6), r(6, 14), r(1.4, 2.6), 'rgba(150,180,210,.35)');
          crate(110, F + 6);
          crate(118, F + 5, 0.8);
          A.push({ k: 'vane', x: 94, y: 30 }, { k: 'vane', x: 224, y: 30 });
          break;
        case 's_quay': {
          rect(176, 72, 60, 5, '#5a4a3a');
          for (let x = 178; x < 236; x += 4)
            line(
              [
                [x, 72],
                [x, 77],
              ],
              0.4,
              '#3a3028'
            );
          for (const x of [180, 200, 220]) rect(x, 77, 2, 10, '#3a3028');
          A.push({ k: 'boat', x: 206, y: 86 }, { k: 'boat', x: 150, y: 80, c: '#3a5a8a' });
          for (let k = 0; k < 4; k++)
            line(
              [
                [24, F - 8 + k * 1.6],
                [42, F - 8 + k * 1.6],
              ],
              0.35,
              '#6a5a3a'
            );
          rect(24, F - 10, 1, 12, '#5a4428');
          rect(42, F - 10, 1, 12, '#5a4428');
          for (const x of [100, 110]) {
            rect(x - 4, F + 2, 8, 6, '#8a6a42');
            for (let k = 0; k < 3; k++)
              line(
                [
                  [x - 4, F + 2 + k * 2],
                  [x + 4, F + 2 + k * 2],
                ],
                0.3,
                '#3a3028'
              );
          }
          break;
        }
        case 's_square': {
          /* the storm-tower: a copper coil that drinks the lightning */ const tx = 128;
          rect(tx - 3, F - 60, 6, 62, '#6a5a48');
          for (let k = 0; k < 8; k++) ell(tx, F - 56 + k * 6, 5, 1.6, '#c8783a');
          ell(tx, F - 64, 6, 6, '#9aa0b0');
          ell(tx, F - 64, 3, 3, '#e8f0ff');
          glow(tx, F - 64, 30);
          A.push({ k: 'arc', x: tx, y: F - 64 });
          ell(220, F + 16, 14, 4, '#5a6068');
          ell(220, F + 15, 12, 3, '#6a8aa8');
          for (let k = 0; k < 6; k++) ell(r(20, 236), r(F + 10, H - 6), r(6, 14), r(1.4, 2.6), 'rgba(150,180,210,.35)');
          break;
        }
        case 'g_west': {
          /* a bubbling cauldron, hanging cages, stacks of books */ const cx = 128;
          ell(cx, F + 10, 10, 4, '#1a1424');
          poly(
            [
              [cx - 10, F + 2],
              [cx + 10, F + 2],
              [cx + 8, F + 12],
              [cx - 8, F + 12],
            ],
            '#2a2234'
          );
          ell(cx, F + 2, 10, 3, '#3a8a5a');
          glow(cx, F, 24);
          A.push({ k: 'cauldron', x: cx, y: F + 2 });
          for (const d of [-6, 6])
            line(
              [
                [cx + d, F + 12],
                [cx + d * 1.4, F + 16],
              ],
              0.8,
              '#2a2234'
            );
          for (const x of [60, 196]) {
            line(
              [
                [x, 0],
                [x, 24],
              ],
              0.4,
              '#5a5a6a'
            );
            rect(x - 4, 24, 8, 10, 'rgba(0,0,0,0)');
            g.strokeStyle = '#5a5a6a';
            g.lineWidth = 0.5;
            g.strokeRect(x - 4, 24, 8, 10);
            for (let k = 1; k < 4; k++)
              line(
                [
                  [x - 4 + k * 2, 24],
                  [x - 4 + k * 2, 34],
                ],
                0.3,
                '#5a5a6a'
              );
            ell(x, 30, 1.4, 1.4, '#c8a0ff');
            glow(x, 30, 10);
          }
          for (let k = 0; k < 4; k++) rect(20, F + 6 - k * 2.4, 12 - k, 2.2, pk(['#6a3a8a', '#3a2a5a', '#8a2a3a']));
          break;
        }
        case 'g_dock': {
          A.push(
            { k: 'prop', x: 128 - 84 - 13, y: 58 + 4, r: 10 },
            { k: 'prop', x: 128 - 36, y: 58 + 9, r: 7, face: 1 },
            { k: 'prop', x: 128 + 16, y: 58 + 9, r: 7, face: 1 }
          );
          for (const x of [90, 166]) {
            rect(x - 2, F - 10, 4, 16, '#3a2a2a');
            for (let k = 0; k < 4; k++) ell(x, F - 6 + k * 3, 2.6, 1, '#5a5a6a');
          }
          poly(
            [
              [118, F],
              [138, F],
              [134, 57],
              [122, 57],
            ],
            '#5a4a3a'
          );
          for (let y = 59; y < F; y += 3)
            line(
              [
                [121, y],
                [135, y],
              ],
              0.4,
              '#3a2a1e'
            );
          line(
            [
              [118, F],
              [122, 57],
            ],
            0.6,
            '#c8a868'
          );
          line(
            [
              [138, F],
              [134, 57],
            ],
            0.6,
            '#c8a868'
          );
          for (const [x, s] of [
            [60, 1],
            [70, 0.8],
            [196, 1],
          ])
            crate(x, F + 6, s);
          for (let k = 0; k < 3; k++) {
            ell(206 + k * 4, F + 3, 1.4, 2.4, '#5ab8f0');
            glow(206 + k * 4, F + 2, 6);
          }
          A.push({ k: 'mist', y: F - 8 });
          break;
        }
        case 'g_east': {
          const ox = 128;
          poly(
            [
              [ox - 6, F + 4],
              [ox + 6, F + 4],
              [ox + 3, F - 50],
              [ox, F - 56],
              [ox - 3, F - 50],
            ],
            '#1e1628'
          );
          for (let k = 0; k < 6; k++) {
            const y = F - 44 + k * 8;
            g.strokeStyle = '#b48cff';
            g.lineWidth = 0.6;
            g.beginPath();
            g.arc(ox, y, 1.6, 0, 7);
            g.stroke();
          }
          glow(ox, F - 24, 30);
          A.push({ k: 'runes', x: ox, y: F - 24 });
          for (let k = 0; k < 8; k++) {
            const x = r(20, 236),
              y = F + r(4, 30);
            if (Math.abs(x - ox) < 16) continue;
            line(
              [
                [x, y],
                [x, y - 3],
              ],
              0.5,
              '#d8d0e0'
            );
            ell(x, y - 3.4, 2, 1.2, pk(['#b48cff', '#5ab8f0', '#86e0ff']));
            glow(x, y - 3, 6);
          }
          g.strokeStyle = 'rgba(220,220,240,.35)';
          g.lineWidth = 0.3;
          for (let k = 0; k < 6; k++) {
            g.beginPath();
            g.moveTo(2, 4);
            g.lineTo(2 + k * 4, 4 + 16 - k * 2.4);
            g.stroke();
          }
          break;
        }
      }
      o.anim = A;
      return o;
    }
);
ST.cache = {};
// #region the moving parts
/* ---- the moving parts ---- */
// #endregion
// #region v3.233.1: street animations (fountain spray, smoke, embers…) belong to the…
/* v3.233.1: street animations (fountain spray, smoke, embers…) belong to the scenery, so they're drawn under the people; only ground mist drifts in front */
function stAnims(front) {
  const key = ST.scene + (S.flags.blasted ? '|b' : ''),
    P = ST.cache[key];
  if (!P || !P.anim) return;
  const c = ctx,
    t = S.t;
  c.save();
  for (const a of P.anim) {
    if ((a.k === 'mist') !== !!front) continue;
    switch (a.k) {
      case 'hen': {
        const ph = (t * 0.8 + a.x) % 4,
          peck = ph < 0.6,
          x = a.x + Math.sin(t * 0.3 + a.x) * 10,
          f = Math.cos(t * 0.3 + a.x) > 0 ? 1 : -1;
        c.fillStyle = '#f4f0e6';
        c.beginPath();
        c.ellipse(x, a.y - 2.4, 2.6, 1.8, 0, 0, 7);
        c.fill();
        c.beginPath();
        c.ellipse(x + f * 2, a.y - (peck ? 2 : 4), 1.2, 1.2, 0, 0, 7);
        c.fill();
        c.fillStyle = '#d8283a';
        c.fillRect(x + f * 2 - 0.4, a.y - (peck ? 3.4 : 5.4), 0.8, 0.8);
        c.fillStyle = '#f0b030';
        c.fillRect(x + f * 3, a.y - (peck ? 1.8 : 3.8), 0.8, 0.5);
        c.fillRect(x - 0.6, a.y - 0.6, 0.4, 1);
        c.fillRect(x + 0.6, a.y - 0.6, 0.4, 1);
        break;
      }
      case 'smoke': {
        if (nightAmt() > 0.8) break;
        c.fillStyle = 'rgba(235,235,240,.35)';
        for (let i = 0; i < 5; i++) {
          const u = (t * 0.25 + i / 5) % 1;
          c.beginPath();
          c.ellipse(a.x + Math.sin(u * 6 + i) * 2 + u * 6, a.y - u * 16, 1.6 + u * 3, 1.2 + u * 2, 0, 0, 7);
          c.fill();
        }
        break;
      }
      case 'fountain': {
        c.strokeStyle = a.c || 'rgba(190,230,255,.85)';
        c.lineWidth = 0.5;
        for (const d of [-1, 1])
          for (let k = 0; k < 3; k++) {
            const ph = (t * 2 + k / 3) % 1;
            c.beginPath();
            c.moveTo(a.x, a.y);
            c.quadraticCurveTo(a.x + d * 6, a.y - 4, a.x + d * (8 + ph * 4), a.b - 2);
            c.stroke();
          }
        c.fillStyle = 'rgba(255,255,255,.6)';
        for (let k = 0; k < 4; k++) {
          c.fillRect(a.x - 12 + ((t * 20 + k * 7) % 24), a.b - 1 + Math.sin(t * 3 + k), 1, 0.5);
        }
        break;
      }
      case 'stream': {
        c.fillStyle = 'rgba(255,255,255,.6)';
        for (let k = 0; k < 12; k++) {
          const x = (k * 29 + t * 14) % W;
          if (x > 108 && x < 148) continue;
          /* the ripples run under the bridge, not over it */ c.fillRect(x, a.y + (k % 3), 3, 0.5);
        }
        break;
      }
      case 'bees': {
        c.fillStyle = '#ffd34a';
        for (let k = 0; k < 5; k++) {
          const x = a.x + Math.sin(t * 3 + k * 1.7) * 8,
            y = a.y + Math.cos(t * 2.6 + k) * 5;
          c.fillRect(x, y, 1, 0.8);
        }
        break;
      }
      case 'embers':
      case 'forge': {
        for (let k = 0; k < 10; k++) {
          const u = (t * 0.6 + k / 10) % 1;
          c.fillStyle = `rgba(255,${150 + k * 8},60,${1 - u})`;
          c.fillRect(a.x + Math.sin(t * 2 + k) * (a.k === 'forge' ? 6 : 20), a.y - u * 30, 0.8, 0.8);
        }
        if (a.k === 'forge') {
          const f = 0.5 + 0.5 * Math.sin(t * 9);
          c.fillStyle = `rgba(255,200,80,${0.25 * f})`;
          c.fillRect(a.x - 10, a.y - 2, 20, 8);
        }
        break;
      }
      case 'steam': {
        c.fillStyle = 'rgba(230,230,240,.4)';
        for (let k = 0; k < 4; k++) {
          const u = (t * 0.4 + k / 4) % 1;
          c.beginPath();
          c.ellipse(a.x + Math.sin(u * 5) * 2, a.y - u * 14, 1.4 + u * 2, 1 + u * 1.4, 0, 0, 7);
          c.fill();
        }
        break;
      }
      case 'brazier': {
        for (let k = 0; k < 3; k++) {
          const h = 4 + Math.sin(t * 10 + k * 2 + a.x) * 1.6;
          c.fillStyle = k ? '#ffd34a' : '#ff7a1a';
          c.beginPath();
          c.moveTo(a.x - 3 + k * 1.5, a.y);
          c.quadraticCurveTo(a.x - 1.5 + k * 1.5, a.y - h * 1.4, a.x + k * 1.5, a.y);
          c.fill();
        }
        break;
      }
      case 'books': {
        const y = a.y + Math.sin(t * 1.4 + a.x) * 2;
        c.save();
        c.translate(a.x, y);
        c.rotate(Math.sin(t * 0.8 + a.x) * 0.2);
        c.fillStyle = '#6a3a9a';
        c.fillRect(-4, -1, 8, 3);
        c.fillStyle = '#f4f0e6';
        c.fillRect(-3.4, -1.6, 3.2, 1.6);
        c.fillRect(0.2, -1.6, 3.2, 1.6);
        c.restore();
        c.fillStyle = 'rgba(200,180,255,.6)';
        c.fillRect(a.x + Math.sin(t * 2) * 6, y + 4, 0.8, 0.8);
        break;
      }
      case 'owl': {
        const bl = Math.sin(t * 0.7) > 0.95;
        c.fillStyle = '#8a6a42';
        c.beginPath();
        c.ellipse(a.x, a.y, 3, 4, 0, 0, 7);
        c.fill();
        c.fillStyle = '#ffd34a';
        c.fillRect(a.x - 2, a.y - 2, 1.4, bl ? 0.3 : 1.4);
        c.fillRect(a.x + 0.6, a.y - 2, 1.4, bl ? 0.3 : 1.4);
        break;
      }
      case 'drip': {
        for (let k = 0; k < 2; k++) {
          const u = (t * 1.2 + k / 2) % 1;
          c.fillStyle = 'rgba(170,200,240,.8)';
          c.fillRect(a.x + 2, a.y + u * 10, 0.6, 1.2);
        }
        break;
      }
      case 'vane': {
        const ang = Math.sin(t * 1.3 + a.x) * 1.2;
        c.strokeStyle = '#c8d0e0';
        c.lineWidth = 0.6;
        c.beginPath();
        c.moveTo(a.x, a.y + 6);
        c.lineTo(a.x, a.y - 2);
        c.stroke();
        c.beginPath();
        c.moveTo(a.x - Math.cos(ang) * 5, a.y - 2);
        c.lineTo(a.x + Math.cos(ang) * 5, a.y - 2);
        c.stroke();
        c.fillStyle = '#c8d0e0';
        c.fillRect(a.x + Math.cos(ang) * 5 - 1, a.y - 3, 2, 2);
        break;
      }
      case 'boat': {
        const y = a.y + Math.sin(t * 1.6 + a.x) * 1.2,
          rk = Math.sin(t * 1.3 + a.x) * 0.06;
        c.save();
        c.translate(a.x, y);
        c.rotate(rk);
        c.fillStyle = a.c || '#7a3a2a';
        c.beginPath();
        c.moveTo(-11, 0);
        c.lineTo(11, 0);
        c.lineTo(8, 5);
        c.lineTo(-8, 5);
        c.fill();
        c.fillStyle = '#5a4428';
        c.fillRect(0, -14, 1, 14);
        c.fillStyle = '#d8d0c0';
        c.beginPath();
        c.moveTo(1, -13);
        c.lineTo(8, -3);
        c.lineTo(1, -3);
        c.fill();
        c.restore();
        break;
      }
      case 'arc': {
        if (Math.sin(t * 5) > 0.3) {
          c.strokeStyle = 'rgba(200,230,255,.9)';
          c.lineWidth = 0.6;
          for (let k = 0; k < 2; k++) {
            c.beginPath();
            let x = a.x,
              y = a.y;
            c.moveTo(x, y);
            const d = k ? 1 : -1;
            for (let s = 0; s < 5; s++) {
              x += d * (2 + Math.random() * 3);
              y += (Math.random() - 0.5) * 5;
              c.lineTo(x, y);
            }
            c.stroke();
          }
        }
        break;
      }
      case 'cauldron': {
        for (let k = 0; k < 4; k++) {
          const u = (t * 0.7 + k / 4) % 1;
          c.fillStyle = `rgba(140,255,180,${0.8 * (1 - u)})`;
          c.beginPath();
          c.arc(a.x - 5 + k * 3.4, a.y - u * 8, 1 + u, 0, 7);
          c.fill();
        }
        c.fillStyle = 'rgba(120,220,150,.5)';
        c.fillRect(a.x - 6 + Math.sin(t * 3) * 3, a.y - 0.4, 2, 0.8);
        break;
      }
      case 'mist': {
        for (let k = 0; k < 5; k++) {
          const x = ((k * 61 + t * 6) % (W + 60)) - 30;
          c.fillStyle = 'rgba(130,100,180,.12)';
          c.beginPath();
          c.ellipse(x, a.y + Math.sin(t + k) * 2, 30, 4, 0, 0, 7);
          c.fill();
        }
        break;
      }
      case 'prop': {
        const an = t * 9,
          R = a.r || 7;
        if (a.face) {
          c.fillStyle = 'rgba(232,200,120,.16)';
          c.beginPath();
          c.arc(a.x, a.y, R, 0, 7);
          c.fill();
          c.strokeStyle = '#c89a3a';
          c.lineWidth = 1.4;
          for (let k = 0; k < 4; k++) {
            const q = an + (k * Math.PI) / 2;
            c.beginPath();
            c.moveTo(a.x, a.y);
            c.lineTo(a.x + Math.cos(q) * R, a.y + Math.sin(q) * R);
            c.stroke();
          }
          c.fillStyle = '#e8c060';
          c.beginPath();
          c.arc(a.x, a.y, 1.6, 0, 7);
          c.fill();
          break;
        }
        c.fillStyle = 'rgba(232,200,120,.16)';
        c.beginPath();
        c.ellipse(a.x, a.y, R * 0.22, R, 0, 0, 7);
        c.fill();
        c.strokeStyle = '#c89a3a';
        c.lineWidth = 1.3;
        for (let k = 0; k < 4; k++) {
          const q = an + (k * Math.PI) / 2;
          c.beginPath();
          c.moveTo(a.x, a.y);
          c.lineTo(a.x + Math.cos(q) * R * 0.22, a.y + Math.sin(q) * R);
          c.stroke();
        }
        c.fillStyle = '#e8c060';
        c.beginPath();
        c.ellipse(a.x, a.y, 1.4, 1.8, 0, 0, 7);
        c.fill();
        break;
      }
      case 'runes': {
        for (let k = 0; k < 6; k++) {
          const y = a.y - 20 + k * 8,
            al = 0.4 + 0.4 * Math.sin(t * 2 + k);
          c.fillStyle = `rgba(190,150,255,${al})`;
          c.fillRect(a.x - 1, y - 1, 2, 2);
        }
        break;
      }
    }
  }
  c.restore();
}
{
  layer('castleRender', 'street-mist', function (cr) {
    const r = cr.apply(this, Array.prototype.slice.call(arguments, 1));
    if (stActive()) stAnims(true);
    return r;
  });
}
// #endregion
