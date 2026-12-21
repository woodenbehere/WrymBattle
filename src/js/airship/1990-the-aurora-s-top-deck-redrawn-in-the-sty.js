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
for (const c of 'ɸʉʈʎ') C_BLOCK.add(c); /* ʎ: the deck under the exhaust pipes */
for (const c of 'ɸʉʈɷ') SHIP_T.add(c);
