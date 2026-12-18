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

