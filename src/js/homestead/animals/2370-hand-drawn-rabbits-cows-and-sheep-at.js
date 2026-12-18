/* ================= v3.203: hand-drawn rabbits, cows and sheep at the heroes' detail ================= */
const ANI_PAL = {
  bunny: { b: '#c8a07a', d: '#8a6440', l: '#e8c8a0', u: '#f4ece0' },
  bunnyw: { b: '#f4f0ec', d: '#c8c0b8', l: '#ffffff', u: '#ffffff' },
  bunnyg: { b: '#9a9aa8', d: '#62626e', l: '#bcbcc8', u: '#e8e8f0' },
  bunnyk: { b: '#4a4048', d: '#2a2228', l: '#6a6068', u: '#d8d0d8' },
  cow: { b: '#f4f0e8', d: '#c8c0b4', l: '#ffffff', sp: '#2a2630', sp2: '#45404c', f: '#f4f0e8', m: '#e8a0a0' },
  cowb: { b: '#8a5a34', d: '#62401e', l: '#a8744a', sp: '#f4f0e8', sp2: '#d8d0c4', f: '#f4f0e8', m: '#e8a0a0' },
  sheep: { w: '#f0ece0', wd: '#cfc6b2', wl: '#ffffff', f: '#3a3238', fl: '#5a5058' },
  sheepk: { w: '#4a4048', wd: '#2e2830', wl: '#6a6068', f: '#1e1a20', fl: '#3a3438' },
};
function bunnyArt(k, fr) {
  const C = ANI_PAL[k];
  return hdPaint(14, 11, {
    out: '#1a1220',
    draw: a => {
      const hop = fr === 1,
        nib = fr === 2,
        dy = hop ? -1.2 : 0,
        hx = nib ? 3.4 : 3.9,
        hy = (nib ? 6.6 : 5.4) + dy;
      /* hind foot, body, belly */
      if (hop) {
        a.E(10.6, 8.6, 2.4, 0.75, C.d, -0.35);
      } else a.E(8.6, 9.9, 2.5, 0.75, C.d);
      a.E(8.4, 7.2 + dy, hop ? 4.4 : 3.9, hop ? 2.5 : 2.9, C.d);
      a.E(8.2, 6.9 + dy, hop ? 4.1 : 3.6, hop ? 2.2 : 2.6, C.b);
      a.E(7.4, 5.7 + dy, 2.2, 1.2, C.l);
      a.E(7.0, 8.6 + dy, 2.2, 1.0, C.u);
      a.E(10.0, 7.6 + dy, 1.7, 1.3, C.d);
      a.E(9.8, 7.3 + dy, 1.4, 1.05, C.b);
      a.E(12.2, 6.4 + dy, 1.0, 1.0, '#ffffff');
      a.E(12.0, 6.2 + dy, 0.55, 0.55, '#f4f0ec');
      /* front paws */ a.E(5.0, 9.8 + (hop ? -1.6 : 0), 0.7, 0.45, C.u);
      a.E(6.0, 9.9 + (hop ? -1.3 : 0), 0.65, 0.4, C.u);
      /* head and ears */
      const ea = nib ? 0.7 : 0.15;
      for (const [ox, rot] of [
        [0.5, -0.18 - ea],
        [1.3, 0.12 - ea * 0.6],
      ]) {
        a.E(hx + ox, hy - 2.8 + (nib ? 0.9 : 0), 0.75, 2.2, C.d, rot);
        a.E(hx + ox, hy - 2.7 + (nib ? 0.9 : 0), 0.38, 1.6, '#e8a0b0', rot);
      }
      a.E(hx, hy, 2.1, 1.85, C.b);
      a.E(hx - 0.5, hy - 0.6, 1.0, 0.8, C.l);
      a.E(hx - 0.9, hy + 0.8, 0.9, 0.7, C.u);
      a.E(hx - 0.6, hy - 0.3, 0.42, 0.48, '#1b1012');
      a.dot(hx - 0.75, hy - 0.6, '#ffffff');
      a.E(hx - 2.0, hy + 0.4, 0.3, 0.25, '#e87890');
      a.L(
        [
          [hx - 1.7, hy + 0.7],
          [hx - 2.8, hy + 0.5],
        ],
        0.12,
        '#d8d0c8'
      );
      a.L(
        [
          [hx - 1.7, hy + 0.9],
          [hx - 2.7, hy + 1.1],
        ],
        0.12,
        '#d8d0c8'
      );
    },
  });
}
function cowArt(k, fr) {
  const C = ANI_PAL[k];
  return hdPaint(25, 17, {
    out: '#1a1220',
    draw: a => {
      const st = fr === 1,
        gr = fr === 2;
      /* tail */ a.B(
        [
          [20.6, 6.2],
          [22.0, 8.0],
          [22.4, 11.4],
        ],
        0.45,
        C.d
      );
      a.E(22.4, 11.8, 0.6, 0.9, C.sp === '#f4f0e8' ? '#3a2a1e' : '#2a2630');
      /* legs (far pair darker) */
      const leg = (x, y0, lift, c, h) => {
        a.R(x, y0, 1.5, 15.6 - y0 - lift, c);
        a.R(x, 15.4 - lift, 1.5, 0.8, '#2a2024');
      };
      leg(st ? 6.6 : 7.4, 10.6, 0, C.d);
      leg(st ? 17.6 : 18.6, 10.6, 0, C.d);
      leg(st ? 9.6 : 8.8, 10.8, st ? 0.5 : 0, C.b);
      leg(st ? 19.6 : 19.0, 10.8, 0, C.b);
      /* udder */ if (k === 'cow' || k === 'cowb') {
        a.E(15.6, 11.6, 1.6, 0.9, C.m);
        a.R(14.8, 12.2, 0.35, 0.6, '#d88888');
        a.R(16.2, 12.2, 0.35, 0.6, '#d88888');
      }
      /* body */ a.E(14.0, 8.2, 7.6, 3.9, C.d);
      a.E(13.8, 7.8, 7.3, 3.6, C.b);
      a.E(12.6, 6.0, 5.0, 1.5, C.l);
      a.clip(
        [
          [6.4, 4.2],
          [21.6, 4.2],
          [21.6, 12.0],
          [6.4, 12.0],
        ],
        () => {
          for (const [x, y, rx, ry] of [
            [11.0, 6.6, 2.4, 1.9],
            [17.6, 8.6, 2.2, 2.4],
            [14.6, 10.6, 1.6, 0.9],
            [19.6, 5.6, 1.4, 1.2],
          ]) {
            a.E(x, y, rx, ry, C.sp);
            a.E(x - 0.4, y - 0.4, rx * 0.55, ry * 0.5, C.sp2);
          }
        }
      );
      /* head */ const hx = gr ? 3.2 : 3.8,
        hy = gr ? 11.6 : 6.4;
      a.P(
        [
          [7.6, 5.2],
          [hx + 1.6, hy - 1.6],
          [hx + 2.4, hy + 1.4],
          [8.4, 10.0],
        ],
        C.b
      );
      a.E(hx, hy, 2.5, 2.3, C.f);
      a.E(hx - 0.6, hy - 0.8, 1.2, 0.9, pShade(C.f, 0.12));
      a.E(hx - 1.4, hy + 1.4, 1.6, 1.15, C.m);
      a.E(hx - 2.1, hy + 1.3, 0.28, 0.3, '#a85a5a');
      a.E(hx - 1.1, hy + 1.5, 0.28, 0.3, '#a85a5a');
      a.E(hx + 1.8, hy - 1.5, 1.3, 0.55, C.b, -0.4);
      a.E(hx + 1.8, hy - 1.5, 0.75, 0.3, '#e8a0a0', -0.4);
      a.P(
        [
          [hx + 0.4, hy - 2.0],
          [hx + 0.1, hy - 3.4],
          [hx + 0.9, hy - 2.2],
        ],
        '#e8dcc0'
      );
      a.P(
        [
          [hx + 1.2, hy - 2.1],
          [hx + 1.6, hy - 3.3],
          [hx + 1.8, hy - 2.1],
        ],
        '#e8dcc0'
      );
      a.E(hx - 0.4, hy - 0.4, 0.45, 0.5, '#1b1012');
      a.dot(hx - 0.55, hy - 0.7, '#ffffff');
      if (gr) {
        a.L(
          [
            [hx - 2.6, hy + 2.4],
            [hx - 2.2, hy + 1.6],
          ],
          0.25,
          '#5aa83a'
        );
        a.L(
          [
            [hx - 1.6, hy + 2.5],
            [hx - 1.4, hy + 1.8],
          ],
          0.25,
          '#4a9a2a'
        );
      }
      if (k === 'cow' || k === 'cowb') {
        a.L(
          [
            [8.2, 10.4],
            [9.4, 10.6],
          ],
          0.2,
          pShade(C.b, -0.2)
        );
      }
    },
  });
}
function sheepArt(k, fr) {
  const C = ANI_PAL[k];
  return hdPaint(19, 14, {
    out: '#1a1220',
    draw: a => {
      const st = fr === 1,
        gr = fr === 2;
      const leg = (x, lift, c) => {
        a.R(x, 9.6, 0.95, 4.2 - lift, c);
        a.R(x - 0.1, 13.4 - lift, 1.15, 0.5, '#141014');
      };
      leg(st ? 5.8 : 6.4, 0, C.fl);
      leg(st ? 13.2 : 13.8, 0, C.fl);
      leg(st ? 7.8 : 7.2, st ? 0.4 : 0, C.f);
      leg(st ? 14.8 : 14.4, 0, C.f);
      /* wool: a cloud of overlapping puffs */
      const puffs = [
        [6.6, 6.4, 2.4],
        [9.0, 5.0, 2.6],
        [11.8, 5.0, 2.6],
        [14.2, 6.0, 2.4],
        [15.2, 8.2, 2.0],
        [12.8, 9.0, 2.4],
        [9.8, 9.2, 2.4],
        [7.2, 8.8, 2.2],
        [10.4, 7.0, 2.8],
      ];
      for (const [x, y, r] of puffs) a.E(x, y, r + 0.25, r * 0.9 + 0.25, C.wd);
      for (const [x, y, r] of puffs) a.E(x - 0.15, y - 0.25, r, r * 0.88, C.w);
      for (const [x, y, r] of puffs) a.E(x - 0.6, y - 0.9, r * 0.42, r * 0.32, C.wl);
      for (const [x, y] of [
        [8.2, 6.6],
        [11.0, 6.4],
        [13.4, 7.6],
        [10.0, 8.6],
        [12.0, 4.6],
      ])
        a.B(
          [
            [x - 0.5, y],
            [x, y - 0.4],
            [x + 0.5, y],
          ],
          0.22,
          C.wd
        );
      /* head */ const hx = gr ? 3.0 : 3.4,
        hy = gr ? 9.6 : 5.6;
      a.E(hx + 1.6, hy - 1.2, 1.6, 1.4, C.w);
      a.E(hx + 1.2, hy - 1.7, 0.9, 0.6, C.wl);
      a.E(hx, hy, 1.55, 1.85, C.f);
      a.E(hx - 0.4, hy - 0.6, 0.7, 0.7, C.fl);
      a.E(hx + 1.4, hy - 0.4, 1.1, 0.42, C.f, 0.5);
      a.E(hx - 1.0, hy + 1.2, 0.5, 0.35, '#2a2024');
      a.E(hx - 0.5, hy - 0.3, 0.38, 0.4, '#f4f0e0');
      a.dot(hx - 0.6, hy - 0.35, '#1b1012');
      if (gr) {
        a.L(
          [
            [hx - 1.4, hy + 2.4],
            [hx - 1.1, hy + 1.7],
          ],
          0.22,
          '#5aa83a'
        );
        a.L(
          [
            [hx - 0.4, hy + 2.5],
            [hx - 0.3, hy + 1.9],
          ],
          0.22,
          '#4a9a2a'
        );
      }
    },
  });
}
const ANI_FN = {
    bunny: bunnyArt,
    bunnyw: bunnyArt,
    bunnyg: bunnyArt,
    bunnyk: bunnyArt,
    cow: cowArt,
    cowb: cowArt,
    sheep: sheepArt,
    sheepk: sheepArt,
  },
  ANI_ART = {};
const aniCanvas = (k, fr) => ANI_ART[k + fr] || (ANI_ART[k + fr] = fr === 3 ? aniLie(k) : ANI_FN[k](k, fr));
// #region lying down: the standing animal sunk into the straw, legs folded under
/* lying down: the standing animal sunk into the straw, legs folded under */
function aniLie(k) {
  const base = hrEnsure(aniCanvas(k, 0)),
    W = base.width / 3,
    H = base.height / 3,
    cow = /^cow/.test(k),
    sh = cow ? 4.3 : 3.7,
    C = ANI_PAL[k];
  return hdPaint(W, H, {
    quant: false,
    draw: a => {
      a.clip(
        [
          [0, 0],
          [W, 0],
          [W, H - 1],
          [0, H - 1],
        ],
        () => a.g.drawImage(base, 0, sh, W, H)
      );
      const leg = cow ? C.d : C.fl;
      for (const [x, r] of cow
        ? [
            [7.4, 1.5],
            [18.2, 1.7],
          ]
        : [
            [6.6, 1.1],
            [14.0, 1.2],
          ]) {
        a.E(x, H - 1.4, r + 0.25, 0.85, '#1a1220');
        a.E(x, H - 1.5, r, 0.65, leg);
      }
      a.L(
        [
          [1.5, H - 1],
          [W - 2, H - 1],
        ],
        0.35,
        '#1a1220'
      );
    },
  });
}
for (const k in ANI_FN) if (MON[k]) MON[k].hrAni = k;
hook(
  'isoPerson',
  'v3.203: lying down: the standing animal sunk into the…',
  ip =>
    function (c, v, spr, X, Y, Z, o) {
      if (!spr || !spr.hrAni) return ip.apply(this, arguments);
      const k = spr.hrAni,
        s = v.s || 1,
        [px, py] = isoP(v, X, Y, Z),
        t = S.t,
        h = (X * 7.3 + Z * 13.1) % 7;
      const rab = /^bunny/.test(k),
        ph = (t * (rab ? 0.5 : 0.3) + h) % 5;
      let fr;
      if (!rab && o && o.rest) fr = 3;
      else if (rab) fr = ph < 0.5 ? 1 : ph < 1.4 ? 2 : 0;
      /* cows and sheep only eat at the hay racks: a long slow mouthful with the head down, then up to chew */ else if (
        o &&
        o.eat
      ) {
        const cyc = (t + ((o.seed || 0) % 6)) % 7;
        fr = cyc < 4.2 ? 2 : 0;
      } else fr = o && o.mv ? Math.floor(t * 4) % 2 : 0;
      const cv = hrEnsure(aniCanvas(k, fr)),
        w = cv.width / 3,
        hh = cv.height / 3,
        flip = o && o.flip,
        sw = rab ? 4 : /^cow/.test(k) ? 9 : 7;
      c.fillStyle = 'rgba(16,8,8,.28)';
      c.beginPath();
      c.ellipse(px, py, sw * s, 1.8 * s, 0, 0, 7);
      c.fill();
      c.save();
      c.translate(px, py);
      c.scale(s * (flip ? -1 : 1), s);
      c.imageSmoothingEnabled = false;
      c.drawImage(cv, -w / 2, -hh + 1, w, hh);
      c.restore();
      return [px, py];
    }
);

// #endregion
// #region v3.203.1: horse and rider push through forest canopy and wade through swamp…
/* v3.203.1: horse and rider push through forest canopy and wade through swamp like the party does on foot */
function drawRiderWild(lead) {
  const w = S.world,
    t = tileAt(w.x, w.y),
    c = ctx,
    clip = cut => {
      c.save();
      c.beginPath();
      c.rect(W / 2 - 20, cut - 40, 40, 40);
      c.clip();
      drawRider(c, W / 2, PY, w.moving, w.face > 0, lead);
      c.restore();
    };
  if (t === T_FOREST) {
    const cut = PY - 7;
    clip(cut);
    const sw = w.moving ? Math.round(Math.sin(w.walkT * 9)) : 0,
      L = [1, 2, 1, 2, 2, 1, 0, 1, 2, 1, 0, 1, 2, 2, 1, 2, 1, 2, 1, 0, 1, 2, 2, 1, 2, 1, 1];
    for (let i = 0; i < L.length; i++) {
      const x = W / 2 - 13 + i + (i % 3 === 0 ? sw : 0),
        hgt = L[i];
      c.fillStyle = '#174d1e';
      c.fillRect(x, cut, 1, 2);
      if (hgt) {
        c.fillStyle = i % 4 === 1 ? '#4aa040' : '#2a7a2e';
        c.fillRect(x, cut - hgt, 1, hgt);
      }
    }
    c.fillStyle = '#4aa040';
    for (const i of [1, 4, 9, 12, 15, 20, 24]) c.fillRect(W / 2 - 13 + i + (i % 2 ? sw : 0), cut - L[i] - 1, 1, 1);
    for (const [i, hh] of [
      [-11, 3],
      [-5, 2],
      [3, 3],
      [9, 2],
    ]) {
      c.fillStyle = '#2a7a2e';
      c.fillRect(W / 2 + i + sw, cut - hh - 1, 2, 1);
    }
    return;
  }
  if (t === T_SWAMP) {
    const cut = PY - 4;
    clip(cut);
    const ph = S.t * 3,
      rip = w.moving ? (S.t * 2) % 1 : (S.t * 0.6) % 1;
    c.fillStyle = '#3a5a32';
    c.fillRect(W / 2 - 12, cut, 25, 2);
    c.fillStyle = '#4a6e3e';
    c.fillRect(W / 2 - 11, cut, 23, 1);
    c.fillStyle = `rgba(200,224,170,${(0.55 * (1 - rip)).toFixed(2)})`;
    const rw = Math.round(9 + rip * 6);
    c.fillRect(W / 2 - rw, cut + 1, 2, 1);
    c.fillRect(W / 2 + rw - 1, cut + 1, 2, 1);
    if (w.moving) {
      c.fillStyle = 'rgba(220,236,200,.7)';
      const sp = Math.floor(S.t * 8) % 2;
      c.fillRect(W / 2 - 9 + sp, cut - 1, 1, 1);
      c.fillRect(W / 2 + 8 - sp, cut - 1, 1, 1);
    }
    const sw = w.moving ? Math.round(Math.sin(w.walkT * 9)) : Math.round(Math.sin(ph) * 0.6);
    for (const [i, hg, col] of [
      [-13, 5, '#6a8a3a'],
      [-11, 3, '#8aa84a'],
      [-10, 6, '#5a7a32'],
      [10, 4, '#8aa84a'],
      [11, 6, '#6a8a3a'],
      [13, 3, '#5a7a32'],
    ]) {
      c.fillStyle = col;
      c.fillRect(W / 2 + i + (hg > 4 ? sw : 0), cut - hg + 1, 1, hg);
    }
    c.fillStyle = '#8a5a2a';
    c.fillRect(W / 2 - 10 + sw, cut - 6, 1, 2);
    c.fillRect(W / 2 + 11 + sw, cut - 6, 1, 2);
    return;
  }
  drawRider(c, W / 2, PY, w.moving, w.face > 0, lead);
}

// #endregion
// #region v3.203.2: hay racks in the barn; cows and sheep amble over to them to eat,…
/* v3.203.2: hay racks in the barn; cows and sheep amble over to them to eat, then wander off again */
const BARN_RACKS = [
  [5, 9],
  [6, 9],
  [11, 15],
  [12, 15],
  [26, 9],
  [27, 9],
  [31, 15],
  [32, 15],
];
{
  const bb = MAPS.barn.build;
  MAPS.barn.build = function () {
    const g = bb.apply(this, arguments);
    for (const [x, y] of BARN_RACKS) g[y][x] = 'Ȗ';
    return g;
  };
}
C_BLOCK.add('Ȗ');
BUMP_EXTRA.add('Ȗ');
BIG_TILE['Ȗ'] = (K, X, Z, tx, ty, nb) => [
  [X, Z, X + 1, Z + 1, 1.6],
  a => {
    const B = K.box,
      l = nb(-1, 0) === 'Ȗ',
      r = nb(1, 0) === 'Ȗ',
      x0 = X + (l ? 0 : 0.06),
      x1 = X + (r ? 1 : 0.94);
    B(a, x0, x1, 0, 0.45, Z + 0.2, Z + 0.8, '#5a3418', '#7a4a24');
    B(a, x0 + 0.02, x1 - 0.02, 0.45, 0.75, Z + 0.24, Z + 0.76, '#c8a04a', '#e8c870');
    for (const z of [0.2, 0.8])
      for (let u = x0 + 0.05; u < x1; u += 0.22) a.L([K.P(u, 0.45, Z + z), K.P(u, 1.3, Z + z)], 0.4, '#5a3418');
    for (const z of [0.2, 0.8]) a.L([K.P(x0, 1.3, Z + z), K.P(x1, 1.3, Z + z)], 0.6, '#6a4220');
    if (!l)
      for (const z of [0.2, 0.8]) B(a, X + 0.04, X + 0.12, 0, 1.4, Z + z - 0.04, Z + z + 0.04, '#3a2418', '#6a4220');
    if (!r)
      for (const z of [0.2, 0.8]) B(a, X + 0.88, X + 0.96, 0, 1.4, Z + z - 0.04, Z + z + 0.04, '#3a2418', '#6a4220');
    for (let i = 0; i < 5; i++) {
      const u = x0 + 0.1 + (i * (x1 - x0 - 0.2)) / 4;
      a.L([K.P(u, 0.75, Z + 0.5), K.P(u + 0.08, 1.05 + (i % 2) * 0.12, Z + 0.45)], 0.5, '#e8c870');
    }
  },
];
{
  layer('interact', 'barn@13015', function (ia, tx, ty) {
    const __A = Array.prototype.slice.call(arguments, 1);
    if (IM && IM.id === 'barn' && !npcAt(tx, ty) && CASTLE[ty] && CASTLE[ty][tx] === 'Ȗ')
      return showDialog([
        pick([
          'A hay rack, packed with sweet meadow hay. Bobby tops it up every morning.',
          'Fresh hay. The cows and sheep wander over whenever they’re peckish.',
        ]),
      ]);
    return ia.apply(this, __A);
  });
}
function barnSpots(cow) {
  const S2 = [];
  for (const [x, y] of BARN_RACKS) {
    if (cow !== x < 17) continue;
    for (const [dx, dy] of [
      [0, -1],
      [0, 1],
    ]) {
      const X = x + dx,
        Y = y + dy;
      if (CASTLE[Y] && !C_BLOCK.has(CASTLE[Y][X])) S2.push([X, Y, x]);
    }
  }
  return S2;
}
hook(
  'wanderNPCs',
  'v3.203: v3.203.2: hay racks in the barn; cows and sheep…',
  wn =>
    function (dt) {
      if (!(IM && IM.id === 'barn')) return wn(dt);
      const p = S.cpos,
        ptx = Math.floor(p.x / CT),
        pty = Math.floor(p.y / CT);
      for (const n of NPCS) {
        if (!/^(cow|sheep)/.test(n.mon || '')) continue;
        if (!n.pen) n.pen = n.wander;
        if (n.lying) continue;
        n.ft = (n.ft == null ? Math.random() * 20 : n.ft) - dt;
        if (n.ft <= 0) {
          if (n.mode === 'feed') {
            n.mode = 'roam';
            n.eating = false;
            n.wander = n.pen;
            n.ft = rnd(18, 40);
          } else {
            const sp = barnSpots(/^cow/.test(n.mon));
            if (sp.length) {
              n.mode = 'feed';
              n.goal = sp[Math.floor(Math.random() * sp.length)];
              n.wander = null;
              n.ft = rnd(22, 40);
            } else n.ft = 30;
          }
        }
        if (n.mode === 'feed' && !n.ox && !n.oy && !S.dlg) {
          const [gx, gy, rx] = n.goal;
          if (n.x === gx && n.y === gy) {
            n.eating = true;
            n.face = rx > n.x ? 1 : rx < n.x ? -1 : n.face || 1;
            continue;
          }
          n.eating = false;
          n.st = (n.st || 0) - dt;
          if (n.st > 0) continue;
          n.st = rnd(0.5, 1.1);
          const opts = [
            [Math.sign(gx - n.x), 0],
            [0, Math.sign(gy - n.y)],
          ].filter(([a, b]) => a || b);
          let moved = false;
          for (const [dx, dy] of opts) {
            const tx = n.x + dx,
              ty = n.y + dy;
            if (
              C_BLOCK.has(CASTLE[ty][tx]) ||
              (tx === ptx && ty === pty) ||
              NPCS.some(o => o !== n && o.x === tx && o.y === ty)
            )
              continue;
            n.x = tx;
            n.y = ty;
            n.ox = -dx * CT;
            n.oy = -dy * CT;
            if (dx) n.face = dx;
            moved = true;
            break;
          }
          if (!moved && Math.random() < 0.15) {
            n.mode = 'roam';
            n.wander = n.pen;
            n.ft = rnd(8, 20);
          }
        }
      }
      wn(dt);
    }
);
// #endregion
