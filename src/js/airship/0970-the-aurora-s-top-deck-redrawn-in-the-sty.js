/* ================= v3.171: the Aurora's top deck, redrawn in the style of the SNES airships =================
   A long stepped hull: slate-blue deck planks, a brass balustrade all round, the hull side with portholes
   showing below the deck, an engine house and funnel at the stern, deck vents, the hatch amidships, the helm
   at the bow, and two propellers turning under the keel. */
{
  const M = MAPS.ship_top;
  M.w = 46;
  M.h = 22;
  M.entry = { x: 21 * CT + 8, y: 14 * CT + 8 };
  M.links = { '21,12': { to: 'ship_below', x: 12, y: 11 } };
  M.rooms = [{ n: 'Top Deck', x0: 0, y0: 0, x1: 41, y1: 17 }];
  const SPAN = { 8: [7, 25], 9: [6, 29], 10: [6, 34], 11: [6, 37], 12: [6, 37], 13: [6, 34], 14: [6, 29], 15: [7, 25] };
  const deck = (x, y) => {
    const s = SPAN[y];
    return !!s && x >= s[0] && x <= s[1];
  };
  M.build = function () {
    const g = gridFill(this.w, this.h, '~');
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++)
        if (deck(x, y))
          g[y][x] = [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ].some(([dx, dy]) => !deck(x + dx, y + dy))
            ? '='
            : 'u';
    /* the hull side below the deck edge, and the keel */
    for (let x = 0; x < this.w; x++) {
      let by = -1;
      for (let y = 15; y >= 8; y--)
        if (deck(x, y)) {
          by = y;
          break;
        }
      if (by < 0) continue;
      for (let k = 1; k <= 2; k++) if (g[by + k][x] === '~') g[by + k][x] = 'ɸ';
    }
    for (let x = 7; x <= 25; x++) g[18][x] = 'ʉ';
    /* engine house and funnel at the stern */
    for (let y = 10; y <= 13; y++) for (let x = 9; x <= 11; x++) g[y][x] = 'ʈ';
    for (const [x, y] of [
      [16, 9],
      [24, 9],
      [16, 14],
      [24, 14],
    ])
      g[y][x] = 'ɷ'; /* deck vents */
    g[12][21] = 'N';
    for (const [x, y] of [
      [7, 10],
      [8, 10],
      [7, 13],
      [8, 13],
    ])
      g[y][x] = 'ʎ'; /* exhaust pipes run over these */ /* the hatch below */
    g[11][34] = '@'; /* the helm */
    for (const [x, y] of [
      [13, 13],
      [13, 14],
      [14, 14],
      [27, 10],
      [28, 10],
      [27, 13],
    ])
      g[y][x] = '%'; /* crates and barrels */
    return g;
  };
  M.npcs = [
    {
      x: 33,
      y: 11,
      spr: 'dwarf2',
      talk: () => [
        'Helmsman Borin: She practically flies herself. The skystone engine never tires.',
        'Helmsman Borin: Take the wheel whenever you’re ready, or head below through the hatch for a bunk and a bite.',
      ],
    },
    {
      x: 34,
      y: 12,
      spr: 'dwarf',
      talk: () => [
        pick([
          'Lookout Pell: Clear skies from up here. Well… mostly.',
          'Lookout Pell: I can see Ironhold’s chimneys smoking from here! Probably.',
          'Lookout Pell: If the clouds go dark and start throwing lightning, that’s the storm wall. Don’t argue with it.',
        ]),
      ],
    },
    {
      x: 12,
      y: 14,
      spr: 'dwarf',
      talk: () => [
        'Engineer Tollen: Skystone engine’s purring. Mind the funnel, it’s hot enough to fry an egg.',
        'Engineer Tollen: Those two propellers under the keel? Hand-carved. Don’t ask what they cost.',
      ],
    },
  ];
}
{
  const L = MAPS.ship_below.links;
  for (const k in L)
    if (L[k].to === 'ship_top') {
      L[k].x = 21;
      L[k].y = 13;
    }
}
enterShip = function () {
  if (!(S.flags.ship && S.flags.ship.boarded)) return;
  enterInterior('ship_top', { x: 21 * CT + 8, y: 14 * CT + 8 });
};
for (const c of 'ɸʉʈ') C_BLOCK.add(c);
for (const c of 'ɸʉʈɷ') SHIP_T.add(c);
hook(
  'drawExtraTile',
  'v3.171: the aurora s top deck redrawn in the sty',
  de13 =>
    function (t, tx, ty, f, ch) {
      if (!(IM && IM.id === 'ship_top')) return de13(t, tx, ty, f, ch);
      const sky = q => q === '~' || q === 'ɸ' || q === 'ʉ' || q === undefined;
      const plank = () => {
        f('#3c4660', 0, 0, 16, 16);
        for (const y of [3, 7, 11, 15]) f('#2a3246', 0, y, 16, 1);
        for (const y of [0, 4, 8, 12]) f('#4c5874', 0, y, 16, 1);
        const o = (tx * 7 + ty * 3) % 4;
        for (let r = 0; r < 4; r++) {
          const jx = ((tx * 5 + r * 7 + ty) % 3) * 5 + o;
          if ((tx + r + ty) % 3 === 0) f('#2a3246', jx, r * 4, 1, 3);
        }
      };
      if (t === 'u') {
        plank();
        return;
      }
      if (t === '=') {
        plank();
        const up = sky(ch(tx, ty - 1)),
          dn = sky(ch(tx, ty + 1)),
          lf = sky(ch(tx - 1, ty)),
          rt = sky(ch(tx + 1, ty));
        const rail = vert => {
          if (!vert) {
            f('#6a4420', 0, 2, 16, 2);
            f('#e8c878', 0, 2, 16, 1);
            for (let x = 1; x < 16; x += 3) {
              f('#d8b060', x, 4, 2, 8);
              f('#f4e0a0', x, 4, 1, 8);
              f('#7a5024', x + 1, 5, 1, 7);
            }
            f('#8a5a28', 0, 12, 16, 3);
            f('#e8c878', 0, 12, 16, 1);
            f('#4a2c14', 0, 15, 16, 1);
          } else {
            f('#6a4420', 2, 0, 2, 16);
            f('#e8c878', 2, 0, 1, 16);
            for (let y = 1; y < 16; y += 3) {
              f('#d8b060', 4, y, 8, 2);
              f('#f4e0a0', 4, y, 8, 1);
            }
            f('#8a5a28', 12, 0, 3, 16);
            f('#e8c878', 12, 0, 1, 16);
            f('#4a2c14', 15, 0, 1, 16);
          }
        };
        if (up || dn) rail(false);
        else if (lf || rt) {
          rail(true);
          if (rt) {
            /* mirror: rails on the outer (right) side */ f('#3c4660', 0, 0, 16, 16);
            for (const y of [3, 7, 11, 15]) f('#2a3246', 0, y, 16, 1);
            f('#8a5a28', 1, 0, 3, 16);
            f('#e8c878', 3, 0, 1, 16);
            for (let y = 1; y < 16; y += 3) {
              f('#d8b060', 4, y, 8, 2);
              f('#f4e0a0', 4, y, 8, 1);
            }
            f('#6a4420', 12, 0, 2, 16);
            f('#e8c878', 13, 0, 1, 16);
          }
        }
        if ((up || dn) && (lf || rt)) {
          f('#4a2c14', lf ? 1 : 9, 0, 6, 16);
          f('#c89a48', lf ? 2 : 10, 1, 4, 14);
          f('#f4e0a0', lf ? 2 : 10, 1, 1, 14);
          f('#e8c878', lf ? 1 : 9, 0, 6, 2);
        } /* corner posts */
        return;
      }
      if (t === 'ɸ') {
        const top = !sky(ch(tx, ty - 1)) || ch(tx, ty - 1) === '=';
        f('#6a3a1c', 0, 0, 16, 16);
        for (const y of [4, 9, 14]) f('#4a2410', 0, y, 16, 1);
        f('#8a5228', 0, 0, 16, 1);
        f('#3a1c0a', (tx % 2) * 8 + 3, 0, 1, 16);
        if (top) {
          f('#c8a050', 0, 0, 16, 2);
          f('#f0d080', 0, 0, 16, 1);
          if (tx % 3 === 0) {
            f('#3a2410', 5, 5, 6, 6);
            f('#c8a050', 5, 5, 6, 1);
            f('#86b4f2', 6, 6, 4, 4);
            f('#d8f0ff', 6, 6, 2, 2);
          }
        } else {
          f('#4a2410', 0, 10, 16, 6);
          f('#2a1206', 0, 15, 16, 1);
          for (let x = 2; x < 16; x += 5) f('#c8a050', x, 5, 1, 1);
        }
        if (sky(ch(tx - 1, ty)) && ch(tx - 1, ty) === '~') {
          f('#3a1c0a', 0, 0, 2, 16);
        }
        if (ch(tx + 1, ty) === '~') {
          f('#3a1c0a', 14, 0, 2, 16);
        }
        return;
      }
      if (t === 'ʉ') {
        f('#7ab0e8', 0, 0, 16, 16);
        f('#8ec0f0', 0, 0, 16, 6);
        const l = ch(tx - 1, ty) !== 'ʉ',
          r = ch(tx + 1, ty) !== 'ʉ',
          x0 = 0,
          x1 = 16;
        f('#4a2410', x0, 0, x1 - x0, 8);
        f('#2a1206', x0, 7, x1 - x0, 2);
        f('#6a3a1c', x0, 1, x1 - x0, 1);
        if (tx % 4 === 1) f('#c8a050', 7, 3, 2, 2);
        if (l) f('#2a1206', 0, 0, 1, 9);
        if (r) f('#2a1206', 15, 0, 1, 9);
        return;
      }
      if (t === 'ɷ') {
        plank();
        f('#1e2434', 2, 3, 12, 10);
        for (let y = 4; y < 13; y += 2) f('#5a6478', 3, y, 10, 1);
        f('#8a94a8', 2, 3, 12, 1);
        return;
      }
      if (t === 'ʈ') {
        f('#3c4660', 0, 0, 16, 16);
        const L0 = ch(tx - 1, ty) !== 'ʈ',
          R0 = ch(tx + 1, ty) !== 'ʈ',
          T0 = ch(tx, ty - 1) !== 'ʈ',
          B0 = ch(tx, ty + 1) !== 'ʈ';
        f('#4a4e5a', 0, 0, 16, 16);
        f('#5c6270', L0 ? 1 : 0, T0 ? 1 : 0, 16 - (L0 ? 1 : 0) - (R0 ? 1 : 0), 16 - (T0 ? 1 : 0));
        if (L0) f('#2a2c34', 0, 0, 1, 16);
        if (R0) f('#2a2c34', 15, 0, 1, 16);
        if (B0) {
          f('#2a2c34', 0, 13, 16, 3);
          f('#8a6a3a', 0, 12, 16, 1);
        }
        if (T0) f('#9aa0ae', 0, 0, 16, 1);
        for (let x = 2; x < 16; x += 6) f('#c8a050', x, (ty % 2) * 6 + 3, 2, 2);
        f('#8a6a3a', 0, 7, 16, 1);
        if (tx === 9 && ty === 12) {
          f('#e8e0c8', 4, 4, 7, 7);
          f('#2a2c34', 4, 4, 7, 1);
          f('#c83a2a', 7, 6, 1, 3);
          f('#c83a2a', 7, 6, 3, 1);
        } /* a pressure gauge */
        return;
      }
      return de13(t, tx, ty, f, ch);
    }
);
// #region propellers turning under the keel
/* propellers turning under the keel */
{
  layer('castleRender', 'ship_top@10239', function (crA) {
    crA();
    if (!IM || IM.id !== 'ship_top' || !S.camOff) return;
    const c = ctx,
      o = S.camOff,
      t = S.t;
    for (const px of [11, 21]) {
      const x = px * CT + 8 - o.x,
        y = 18 * CT + 20 - o.y;
      c.fillStyle = '#4a2410';
      c.fillRect(x - 1, y - 12, 3, 10);
      c.fillRect(x - 5, y - 12, 10, 2);
      c.fillStyle = '#c8a050';
      c.fillRect(x - 5, y - 12, 10, 1); /* strut down from the keel */
      c.fillStyle = 'rgba(232,232,240,.22)';
      c.beginPath();
      c.ellipse(x, y, 14, 4, 0, 0, 7);
      c.fill(); /* blur of the spinning disc */
      for (let k = 0; k < 3; k++) {
        const a = t * 11 + k * 2.094,
          ex = Math.cos(a) * 14,
          ey = Math.sin(a) * 4,
          front = Math.sin(a) > 0;
        c.strokeStyle = front ? '#f0eadc' : '#a8a090';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + ex, y + ey);
        c.stroke();
      }
      c.lineWidth = 1;
      c.fillStyle = '#ffd34a';
      c.beginPath();
      c.arc(x, y, 2.5, 0, 7);
      c.fill();
      c.fillStyle = '#8a5a1a';
      c.fillRect(x, y, 1, 1);
    }
  });
}

// #endregion
// #region aim the camera a little low on the airship deck, so the hull and propellers…
/* aim the camera a little low on the airship deck, so the hull and propellers show below the rail */
{
  layer('castleRender', 'ship_top@10248', function (crB) {
    if (IM && IM.id === 'ship_top' && !S.cam && S.cpos) {
      S.cam = { x: S.cpos.x, y: S.cpos.y + 40 };
      try {
        return crB();
      } finally {
        S.cam = null;
      }
    }
    return crB();
  });
}

// #endregion
// #region v3.172.2: the Aurora's top deck can zoom out too
/* v3.172.2: the Aurora's top deck can zoom out too */
hook(
  'czZoomable',
  'v3.171: v3.172.2: the Aurora’s top deck can zoom out too',
  cz0 =>
    function () {
      return cz0() || !!(S && S.scene === 'castle' && IM && IM.id === 'ship_top');
    }
);

// #endregion
// #region v3.173: the Aurora's gas balloon hangs overhead, its underside and rigging…
/* v3.173: the Aurora's gas balloon hangs overhead, its underside and rigging showing above the top rail */
let AUR_BALLOON = null;
function aurBalloon() {
  if (AUR_BALLOON) return AUR_BALLOON;
  const W0 = 34 * CT,
    H0 = 6 * CT,
    c = document.createElement('canvas');
  c.width = W0;
  c.height = H0;
  const x = c.getContext('2d');
  const R = (a, b, w, h, col) => {
    x.fillStyle = col;
    x.fillRect(a, b, w, h);
  };
  /* the envelope: a full cigar-shaped body with a domed top, flat where it meets the girder, darker toward its underside */
  const half = W0 / 2,
    cyE = 44,
    flat = H0 - 14,
    shape = px => {
      const u = Math.min(1, Math.abs(px + 0.5 - half) / half),
        hh = 44 * Math.sqrt(Math.max(0, 1 - u ** 4));
      return { top: Math.round(cyE - hh), bot: Math.round(Math.min(flat, cyE + hh * 1.1)) };
    };
  for (let px = 0; px < W0; px++) {
    const { top, bot } = shape(px);
    if (bot - top <= 1) continue;
    for (let py = top; py < bot; py++) {
      const v = (py - top) / (bot - top);
      R(
        px,
        py,
        1,
        1,
        v < 0.08 ? '#8e8272' : v < 0.35 ? '#7a6e60' : v < 0.6 ? '#6a5e52' : v < 0.82 ? '#574c42' : '#463c34'
      );
    }
    if (px % 16 === 0 || px % 16 === 1) R(px, top + 1, 1, bot - top - 1, '#3e352e'); /* panel seams */
    if (px % 16 === 8) R(px, top + 1, 1, bot - top - 1, '#867a6a');
    R(px, top, 1, 1, '#a89a86');
  }
  for (const yy of [16, 36, 56]) {
    for (let px = 0; px < W0; px++) {
      const { top, bot } = shape(px);
      if (yy > top + 3 && yy < bot - 4) {
        R(px, yy, 1, 2, '#8a6a3a');
        if (px % 8 === 3) R(px, yy, 1, 1, '#e8c878');
      }
    }
  }
  /* a lighter sheen along the crown */ for (let px = 0; px < W0; px++) {
    const { top, bot } = shape(px),
      u = Math.abs(px - half) / half;
    if (u < 0.86 && bot - top > 12 && px % 16 !== 0 && px % 16 !== 1 && px % 16 !== 8) R(px, top + 3, 1, 2, '#958876');
  }
  /* the iron girder slung under it, with cross-bracing */
  const gy = H0 - 14,
    g0 = Math.round(W0 * 0.1),
    g1 = Math.round(W0 * 0.9);
  R(g0, gy, g1 - g0, 3, '#2e2a2a');
  R(g0, gy, g1 - g0, 1, '#9a8a6a');
  R(g0, gy + 9, g1 - g0, 3, '#2e2a2a');
  R(g0, gy + 9, g1 - g0, 1, '#c8a050');
  for (let px = g0; px < g1; px += 12) {
    for (let k = 0; k < 9; k++) {
      R(px + k, gy + 3 + k, 1, 1, '#4a4240');
      R(px + 11 - k, gy + 3 + k, 1, 1, '#4a4240');
    }
    R(px, gy + 3, 1, 6, '#3a3434');
  }
  return (AUR_BALLOON = c);
}
{
  layer('castleRender', 'ship_top@10270', function (crC) {
    crC();
    if (!IM || IM.id !== 'ship_top' || !S.camOff) return;
    const c = ctx,
      o = S.camOff,
      B = aurBalloon(),
      bx = 7 * CT - o.x,
      by = 7 * CT + 2 - B.height - o.y + Math.round(Math.sin(S.t * 1.1) * 1);
    /* rigging: ropes from the girder down to the posts of the top rail */
    c.strokeStyle = 'rgba(58,40,24,.85)';
    c.lineWidth = 1;
    c.beginPath();
    const mid = 21 * CT + 8 - o.x,
      G = IM.grid;
    for (let tx = 8; tx <= 34; tx += 2) {
      let ty = -1;
      for (let y = 0; y < G.length; y++)
        if (G[y][tx] === '=') {
          ty = y;
          break;
        }
      if (ty < 0) continue;
      const rx = tx * CT + 8 - o.x,
        ry = ty * CT + 3 - o.y,
        gx = Math.round(rx + (mid - rx) * 0.1),
        gy = by + B.height - 3;
      c.moveTo(gx + 0.5, gy);
      c.lineTo(rx + 0.5, ry);
    }
    c.stroke();
    c.drawImage(B, bx - 4 * CT, by);
  });
}

// #endregion
// #region v3.173.1: match the world-map sprite: a gold ram on the bow and a big…
/* v3.173.1: match the world-map sprite: a gold ram on the bow and a big propeller turning off the stern */
{
  layer('castleRender', 'ship_top@10277', function (crD) {
    crD();
    if (!IM || IM.id !== 'ship_top' || !S.camOff) return;
    const c = ctx,
      o = S.camOff,
      cy = 12 * CT - o.y;
    /* the bow ram, past the rail at the right */
    const bx = 38 * CT - o.x,
      L = 40,
      Hh = 13,
      tri = (a0, b0, len, hh, col) => {
        c.fillStyle = col;
        c.beginPath();
        c.moveTo(a0, b0 - hh);
        c.lineTo(a0 + len, b0);
        c.lineTo(a0, b0 + hh);
        c.closePath();
        c.fill();
      };
    c.fillStyle = '#4a3020';
    c.fillRect(bx - 3, cy - Hh - 2, 5, Hh * 2 + 4);
    c.fillStyle = '#e8c068';
    c.fillRect(bx - 3, cy - Hh - 2, 5, 1);
    for (let k = -Hh + 2; k < Hh; k += 6) {
      c.fillStyle = '#ffd34a';
      c.fillRect(bx - 2, cy + k, 2, 2);
    } /* collar flush with the bow */
    tri(bx + 1, cy, L + 3, Hh + 1, '#5a3a10');
    tri(bx + 2, cy, L, Hh, '#c8902a');
    tri(bx + 2, cy, L - 3, Hh - 2, '#ffd34a');
    c.fillStyle = '#fff3c4';
    c.beginPath();
    c.moveTo(bx + 2, cy - Hh + 2);
    c.lineTo(bx + L - 1, cy);
    c.lineTo(bx + 2, cy - 3);
    c.closePath();
    c.fill();
    c.fillStyle = '#b07820';
    c.beginPath();
    c.moveTo(bx + 2, cy + 3);
    c.lineTo(bx + L - 1, cy);
    c.lineTo(bx + 2, cy + Hh - 2);
    c.closePath();
    c.fill();
    c.fillStyle = '#8a5a1a';
    for (const k of [12, 24]) {
      const hh = Math.round((Hh - 2) * (1 - k / (L - 3)));
      c.fillRect(bx + 2 + k, cy - hh, 1, hh * 2);
    }
    c.fillStyle = '#fff8d8';
    c.fillRect(bx + L - 8, cy - 1, 4, 1);
    /* the stern propeller, on a shaft off the left end */
    const sx = 6 * CT - o.x,
      px = sx - 58;
    c.fillStyle = '#3a2418';
    c.fillRect(px, cy - 4, sx - px, 8);
    c.fillStyle = '#9a6a34';
    c.fillRect(px, cy - 4, sx - px, 2);
    c.fillStyle = '#c8a050';
    c.fillRect(px + 18, cy - 4, 3, 8);
    c.fillRect(px + 36, cy - 4, 3, 8);
    c.fillStyle = '#4a3020';
    c.fillRect(sx - 10, cy - 12, 8, 24);
    c.fillStyle = '#e8c068';
    c.fillRect(sx - 10, cy - 12, 8, 2);
    c.fillRect(sx - 10, cy + 10, 8, 2);
    c.fillStyle = 'rgba(232,232,240,.22)';
    c.beginPath();
    c.ellipse(px - 2, cy, 6, 40, 0, 0, 7);
    c.fill();
    const a = S.t * 16;
    for (let k = 0; k < 2; k++) {
      const ang = a + (k * Math.PI) / 2,
        len = Math.round(Math.abs(Math.cos(ang)) * 36) + 4;
      c.fillStyle = k ? '#e8e8f0' : '#c0c0d0';
      c.fillRect(px - 5 + k * 2, cy - len, 6, len * 2);
      c.fillStyle = k ? '#ffffff' : '#d8d8e4';
      c.fillRect(px - 5 + k * 2, cy - len, 2, len * 2);
    }
    c.fillStyle = '#8a5a1a';
    c.beginPath();
    c.arc(px - 2, cy, 7, 0, 7);
    c.fill();
    c.fillStyle = '#ffd34a';
    c.beginPath();
    c.arc(px - 2, cy, 5, 0, 7);
    c.fill();
    c.fillStyle = '#fff3c4';
    c.fillRect(px - 5, cy - 3, 2, 2);
  });
}

// #endregion
// #region v3.174: from the Aurora's deck you see the real ground below (whatever the…
/* v3.174: from the Aurora's deck you see the real ground below (whatever the ship is over), through a little haze */
hook(
  'drawCastleTex',
  'v3.171: v3.174: from the Aurora’s deck you see the real…',
  dct =>
    function () {
      dct();
      if (!IM || IM.id !== 'ship_top') return;
      const c = ctex.getContext('2d'),
        g = CASTLE;
      for (let y = 0; y < g.length; y++)
        for (let x = 0; x < g[y].length; x++) {
          if (g[y][x] === '~') c.clearRect(x * CT, y * CT, CT, CT);
          else if (g[y][x] === 'ʉ') c.clearRect(x * CT, y * CT + 9, CT, CT - 9);
        }
    }
);
function shipBackdrop(cx, cy, VW, VH) {
  const w = S.world,
    T = Math.floor(S.t * 2) % 2 && typeof tex2 !== 'undefined' && tex2 ? tex2 : tex;
  if (!T || !w) {
    ctx.fillStyle = '#7ab0e8';
    ctx.fillRect(0, 0, VW, VH);
    return;
  }
  const sc = 0.5,
    sw = VW / sc,
    sh = VH / sc,
    mx = (CW * CT - VW) / 2,
    my = (CH * CT - VH) / 2,
    par = 0.35;
  let sx = w.x + PAD - sw / 2 + ((cx - mx) * par) / sc,
    sy = w.y + PAD - sh / 2 + ((cy - my) * par) / sc;
  sx = Math.max(0, Math.min(T.width - sw, sx));
  sy = Math.max(0, Math.min(T.height - sh, sy));
  const sm = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(T, sx, sy, sw, sh, 0, 0, VW, VH);
  ctx.imageSmoothingEnabled = sm;
  ctx.fillStyle = 'rgba(176,206,240,.34)';
  ctx.fillRect(0, 0, VW, VH); /* altitude haze */
  const t = S.t;
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  for (let i = 0; i < 7; i++) {
    const k = i * 137.5,
      x = ((k * 3.1 + t * 14) % (VW + 160)) - 80,
      y = (k * 1.7) % VH,
      r = 14 + (i % 3) * 8;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.8, r * 0.7, 0, 0, 7);
    ctx.ellipse(x + r, y - r * 0.3, r, r * 0.6, 0, 0, 7);
    ctx.fill();
  }
}

// #endregion
// #region v3.175: twin exhaust pipes run from the engine house over the stern rail,…
/* v3.175: twin exhaust pipes run from the engine house over the stern rail, venting just ahead of the propeller */
C_BLOCK.add('ʎ');
hook(
  'drawExtraTile',
  'v3.171: v3.175: twin exhaust pipes run from the engine…',
  de14 =>
    function (t, tx, ty, f, ch) {
      if (t === 'ʎ' && IM && IM.id === 'ship_top') return drawExtraTile('u', tx, ty, f, ch);
      return de14(t, tx, ty, f, ch);
    }
);
{
  layer('castleRender', 'ship_top@10306', function (crE) {
    crE();
    if (!IM || IM.id !== 'ship_top' || !S.camOff) return;
    const c = ctx,
      o = S.camOff,
      X = v => v - o.x,
      Y = v => v - o.y,
      night = typeof isNight === 'function' && isNight();
    for (const [k, y] of [
      [0, 168],
      [1, 216],
    ]) {
      c.fillStyle = 'rgba(0,0,0,.25)';
      c.fillRect(X(70), Y(y + 4), 146 - 70, 3); /* shadow on the deck */
      c.fillStyle = '#1e1a1c';
      c.fillRect(X(70), Y(y - 4), 146 - 70, 8);
      c.fillStyle = '#4a4450';
      c.fillRect(X(70), Y(y - 3), 146 - 70, 6);
      c.fillStyle = '#8a8494';
      c.fillRect(X(70), Y(y - 3), 146 - 70, 2);
      c.fillStyle = '#2a2630';
      c.fillRect(X(144), Y(y - 6), 6, 12);
      c.fillStyle = '#c8a050';
      c.fillRect(X(144), Y(y - 6), 6, 1);
      c.fillRect(X(144), Y(y + 5), 6, 1); /* flange on the engine house */
      for (const bx of [128, 108, 88]) {
        c.fillStyle = '#8a6a2a';
        c.fillRect(X(bx), Y(y - 5), 3, 10);
        c.fillStyle = '#e8c878';
        c.fillRect(X(bx), Y(y - 5), 1, 10);
      }
      /* flared mouth */
      c.fillStyle = '#1e1a1c';
      c.beginPath();
      c.moveTo(X(71), Y(y - 4));
      c.lineTo(X(61), Y(y - 9));
      c.lineTo(X(61), Y(y + 9));
      c.lineTo(X(71), Y(y + 4));
      c.fill();
      c.fillStyle = '#5a5460';
      c.beginPath();
      c.moveTo(X(71), Y(y - 3));
      c.lineTo(X(62), Y(y - 7));
      c.lineTo(X(62), Y(y + 7));
      c.lineTo(X(71), Y(y + 3));
      c.fill();
      c.fillStyle = '#c8a050';
      c.fillRect(X(61), Y(y - 9), 1, 18);
      if (night) {
        c.fillStyle = 'rgba(255,140,50,.55)';
        c.beginPath();
        c.ellipse(X(61), Y(y), 3, 6, 0, 0, 7);
        c.fill();
      }
      /* smoke: alternate puffs from each pipe, streaming aft and corkscrewing in the propeller wash */
      for (let i = 0; i < 8; i++) {
        const q = (S.t * 0.75 + i / 8 + (k * 0.5) / 8) % 1,
          x = X(58) - q * 100,
          wob = q > 0.35 ? (q - 0.35) * 26 : 1.5,
          yy = Y(y) + Math.sin(q * 10 + S.t * 4 + k * 3) * wob,
          r = 2 + q * 7;
        c.fillStyle = `rgba(${night ? '90,86,100' : '128,126,138'},${(0.75 * (1 - q)).toFixed(2)})`;
        c.beginPath();
        c.arc(x, yy, r, 0, 7);
        c.fill();
      }
    }
  });
}
// #endregion
