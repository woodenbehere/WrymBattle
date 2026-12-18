/* ================= v3.204: walk-in Brewery and Winery, with every piece of kit; cows and sheep lie down to rest ================= */
const BW_ROOM = { x: 1, z: 1, W: 12, D: 8 };
const BW_VATS = [
  [3, 4],
  [5, 4],
  [7, 4],
  [9, 4],
];
function bwBuild(at) {
  return function () {
    const g = gridFill(14, 10, 'u');
    for (let x = 0; x < 14; x++) {
      g[0][x] = '#';
      g[9][x] = '#';
    }
    for (let y = 0; y < 10; y++) {
      g[y][0] = '#';
      g[y][13] = '#';
    }
    const set = (x, y, c) => (g[y][x] = c);
    if (at === 'brewery') {
      set(2, 1, 'Ж');
      set(3, 1, 'Щ');
      set(2, 2, 'Щ');
      set(3, 2, 'Щ');
      set(5, 1, 'Ю');
      set(7, 1, 'Я');
      set(9, 1, 'Ъ');
      set(10, 1, 'Ъ');
      set(12, 1, 'Ш');
      set(12, 2, 'Ш');
      set(1, 6, 'Ц');
      set(1, 7, 'Щ');
      set(11, 7, 'Ч');
      set(12, 7, 'Щ');
      set(12, 5, 'Ь');
    } else {
      set(2, 1, 'П');
      set(3, 1, 'Щ');
      set(2, 2, 'Щ');
      set(3, 2, 'Щ');
      set(5, 1, 'Д');
      set(12, 1, 'Л');
      set(12, 2, 'Л');
      set(1, 4, 'Ц');
      set(1, 5, 'Щ');
      set(1, 6, 'Ц');
      set(1, 7, 'Щ');
      set(11, 7, 'Б');
      set(12, 7, 'Щ');
      set(12, 5, 'Ь');
    }
    for (const [x, y] of BW_VATS) set(x, y, 'Ф');
    set(6, 9, 'E');
    set(7, 9, 'E');
    return g;
  };
}
for (const c of 'ЖЩЮЯФЦШЧЪПДЛБЬ') C_BLOCK.add(c);
for (const c of 'ЖЮЯФЦШЧЪПДЛБЬ') BUMP_EXTRA.add(c);
const BW_ST = {
  brewery: {
    wall: '#8a7a6a',
    wall2: '#8a7a6a',
    trim: '#4a3420',
    floor: '#9a8c7a',
    rug: '#7a3a1c',
    rugB: '#d8a840',
    curt: '#7a3a1c',
  },
  winery: {
    wall: '#7a7068',
    wall2: '#7a7068',
    trim: '#3a2a22',
    floor: '#a8603a',
    rug: '#5a1a3a',
    rugB: '#d8a840',
    curt: '#5a1a3a',
  },
};
function bwVats() {
  const at = IM && IM.id;
  return (S.flags.farm && farm().vats && farm().vats[at]) || [];
}
// #region pipes, gauges, hop bines, wine rack and lamps painted into the walls
/* pipes, gauges, hop bines, wine rack and lamps painted into the walls */
function bwPaint(a, K, v) {
  const at = IM.id,
    { P, wz, wx } = K;
  if (at === 'brewery') {
    for (const [x0, x1, y] of [
      [2.4, 4.6, 1.55],
      [4.6, 6.2, 1.15],
    ])
      a.L([P(x0, y, 0.35), P(x1, y, 0.35)], 1.2, '#b8642a');
    a.L([P(4.6, 1.55, 0.35), P(4.6, 1.15, 0.35)], 1.2, '#b8642a');
    a.L([P(4.2, 2.6, 0.05), P(4.2, 1.55, 0.35)], 1.0, '#9a5020');
    for (const x of [3.6, 5.4]) {
      const [gx, gy] = P(x, 2.2, 0.02);
      a.E(gx, gy, 2.2, 2.2, '#e8e0c8');
      a.E(gx, gy, 1.5, 1.5, '#f4f0e6');
      a.L(
        [
          [gx, gy],
          [gx + 1, gy - 0.8],
        ],
        0.3,
        '#a8281f'
      );
    }
    for (let i = 0; i < 4; i++) {
      const x = 8.4 + i * 0.75;
      a.L([P(x, 3.2, 0.02), P(x + 0.1, 2.0, 0.02)], 0.5, '#5a8a3a');
      for (let k = 0; k < 5; k++) {
        const [hx, hy] = P(x + 0.05 + (k % 2) * 0.12, 2.9 - k * 0.2, 0.03);
        a.E(hx, hy, 1.1, 1.4, k % 2 ? '#9ac85a' : '#7aa84a');
      }
    }
    wz(a, 6.6, 8.0, 1.5, 2.5, '#2a3a2a');
    wz(a, 6.7, 7.9, 1.6, 2.4, '#34483a');
    for (let i = 0; i < 4; i++)
      wz(a, 6.85, 6.85 + 0.4 + ((i * 3) % 4) * 0.18, 2.25 - i * 0.17, 2.29 - i * 0.17, '#e8e8e8');
    wx(a, 2.4, 4.2, 1.3, 2.6, '#3a2418');
    for (let i = 0; i < 3; i++) wx(a, 2.55 + i * 0.55, 2.95 + i * 0.55, 1.45, 2.45, '#5a3418');
  } else {
    wz(a, 6.8, 11.2, 0.15, 2.7, '#4a2a14');
    for (let r = 0; r < 6; r++)
      for (let c = 0; c < 10; c++) {
        const u = 7.0 + c * 0.42 + (r % 2) * 0.21,
          y = 0.35 + r * 0.39;
        if (u > 11) continue;
        wz(a, u, u + 0.3, y, y + 0.3, '#2a1408');
        wz(a, u + 0.08, u + 0.22, y + 0.08, y + 0.22, ['#3a6a2a', '#6a1a2a', '#2a4a2a', '#7a2a3a'][(r + c) % 4]);
      }
    wz(a, 6.8, 11.2, 2.7, 2.85, '#6a4220');
    a.L([P(3.6, 3.2, 0.02), P(3.6, 2.5, 0.02)], 0.4, '#3a2418');
  }
  for (const x of [4, 9]) {
    const [lx, ly] = P(x, 2.9, 0.02);
    a.L(
      [
        [lx, ly - 6],
        [lx, ly],
      ],
      0.4,
      '#2a2a30'
    );
    a.R(lx - 1.3, ly, 2.6, 2.8, '#2a2a30');
    a.R(lx - 0.9, ly + 0.4, 1.8, 2, '#ffd870');
  }
}
// #endregion
// #region the kit
/* the kit */
const bwHoops = (K, a, x, z, r, ys) => {
  for (const y of ys) {
    const arc = dy => {
      const pts = [];
      for (let i = 0; i <= 16; i++) {
        const t = -0.85 + i * (3.3 / 16);
        pts.push(K.P(x + Math.cos(t) * (r + 0.015), y + dy, z + Math.sin(t) * (r + 0.015)));
      }
      return pts;
    };
    a.L(arc(0), 0.75, '#3a3a44');
    a.L(arc(0.05), 0.3, '#6a6a76');
  }
};
Object.assign(HOME_TILE, {
  'Ж': (a, K, X, Z) => {
    const B = K.box; /* the copper brew kettle over a brick firebox */
    B(a, X + 0.1, X + 1.9, 0, 0.62, Z + 0.1, Z + 1.9, '#7a3a2a', '#8a4a3a');
    for (let y = 0.15; y < 0.6; y += 0.15)
      K.q(
        a,
        [
          [X + 0.1, y, Z + 1.901],
          [X + 1.9, y, Z + 1.901],
          [X + 1.9, y + 0.02, Z + 1.901],
          [X + 0.1, y + 0.02, Z + 1.901],
        ],
        '#5a2a1e'
      );
    K.q(
      a,
      [
        [X + 0.7, 0.08, Z + 1.91],
        [X + 1.3, 0.08, Z + 1.91],
        [X + 1.3, 0.48, Z + 1.91],
        [X + 0.7, 0.48, Z + 1.91],
      ],
      '#1a0a06'
    );
    for (const [x0, h, c] of [
      [0.78, 0.32, '#ff6a1a'],
      [0.95, 0.4, '#ffb02a'],
      [1.1, 0.28, '#ff6a1a'],
      [1.0, 0.2, '#ffe48a'],
    ])
      K.q(
        a,
        [
          [X + x0, 0.1, Z + 1.92],
          [X + x0 + 0.14, 0.1, Z + 1.92],
          [X + x0 + 0.07, 0.1 + h, Z + 1.92],
        ].concat([[X + x0 + 0.07, 0.1 + h, Z + 1.92]]),
        c
      );
    K.cyl(a, X + 1, Z + 1, 0.82, 0.62, 1.95, '#a8582a', '#d8843a');
    bwHoops(K, a, X + 1, Z + 1, 0.82, [0.95, 1.6]);
    K.cyl(a, X + 1, Z + 1, 0.84, 1.92, 2.0, '#8a4a1e', '#c8743a');
    K.cyl(a, X + 1, Z + 1, 0.62, 2.0, 2.18, '#c8743a', '#e8a058');
    K.cyl(a, X + 1, Z + 1, 0.34, 2.18, 2.32, '#c8743a', '#f0b070');
    K.cyl(a, X + 1, Z + 1, 0.12, 2.32, 3.5, '#5a5a66', '#8a8a96');
    const [hx, hy] = K.P(X + 1.55, 1.25, Z + 1.72);
    a.E(hx, hy, 1.6, 1.6, '#e8e0c8');
    a.E(hx, hy, 1.1, 1.1, '#ffffff');
    a.L(
      [
        [hx, hy],
        [hx + 0.7, hy - 0.6],
      ],
      0.3,
      '#a8281f'
    );
    B(a, X + 0.35, X + 0.55, 0.9, 1.05, Z + 1.75, Z + 2.0, '#8a8a96', '#c8c8d8');
    B(a, X + 0.3, X + 0.6, 1.05, 1.12, Z + 1.9, Z + 2.02, '#a8281f', '#c83a2a');
    K.cyl(a, X + 1.8, Z + 1.85, 0.04, 0.62, 1.6, '#5a3418');
  },
  'Ю': (a, K, X, Z) => {
    /* the lauter tun, a smaller copper vessel with a sparge arm */ K.cyl(
      a,
      X + 0.5,
      Z + 0.45,
      0.42,
      0,
      0.12,
      '#3a2418',
      '#5a3418'
    );
    K.cyl(a, X + 0.5, Z + 0.45, 0.4, 0.12, 1.35, '#a8582a', '#d8843a');
    bwHoops(K, a, X + 0.5, Z + 0.45, 0.4, [0.4, 1.0]);
    K.disc(a, X + 0.5, 1.35, Z + 0.45, 0.36, '#6a3418');
    K.disc(a, X + 0.5, 1.36, Z + 0.45, 0.3, '#c8a04a');
    a.L([K.P(X + 0.2, 1.5, Z + 0.45), K.P(X + 0.8, 1.5, Z + 0.45)], 0.6, '#8a8a96');
    K.cyl(a, X + 0.5, Z + 0.45, 0.05, 1.36, 1.6, '#8a8a96', '#c8c8d8');
    K.box(a, X + 0.45, X + 0.55, 0.15, 0.3, Z + 0.85, Z + 0.95, '#5a5a66', '#8a8a96');
  },
  'Я': (a, K, X, Z) => {
    const B = K.box; /* the malt mill: hopper on a frame, rollers and a crank wheel */
    for (const [x, z] of [
      [0.15, 0.2],
      [0.75, 0.2],
      [0.15, 0.75],
      [0.75, 0.75],
    ])
      B(a, X + x, X + x + 0.1, 0, 0.9, Z + z, Z + z + 0.1, '#5a3418', '#7a4a24');
    B(a, X + 0.1, X + 0.9, 0.9, 1.1, Z + 0.15, Z + 0.9, '#6a4220', '#8a5a2a');
    a.P(
      [
        K.P(X + 0.05, 1.75, Z + 0.1),
        K.P(X + 0.95, 1.75, Z + 0.1),
        K.P(X + 0.95, 1.75, Z + 0.95),
        K.P(X + 0.05, 1.75, Z + 0.95),
      ],
      '#a8703a'
    );
    a.P(
      [
        K.P(X + 0.05, 1.75, Z + 0.95),
        K.P(X + 0.95, 1.75, Z + 0.95),
        K.P(X + 0.62, 1.1, Z + 0.6),
        K.P(X + 0.38, 1.1, Z + 0.6),
      ],
      '#8a5a2a'
    );
    a.P(
      [
        K.P(X + 0.95, 1.75, Z + 0.1),
        K.P(X + 0.95, 1.75, Z + 0.95),
        K.P(X + 0.62, 1.1, Z + 0.6),
        K.P(X + 0.62, 1.1, Z + 0.35),
      ],
      '#6a4220'
    );
    K.disc(a, X + 0.5, 1.74, Z + 0.52, 0.32, '#d8b870');
    const [cx, cy] = K.P(X + 0.95, 1.0, Z + 0.5);
    a.E(cx, cy, 3.2, 3.2, '#3a2418');
    a.E(cx, cy, 2.4, 2.4, '#8a5a2a');
    for (let i = 0; i < 4; i++) {
      const t = (i * Math.PI) / 2;
      a.L(
        [
          [cx, cy],
          [cx + Math.cos(t) * 2.6, cy + Math.sin(t) * 2.6],
        ],
        0.35,
        '#3a2418'
      );
    }
    a.L(
      [
        [cx + 2.2, cy - 1.6],
        [cx + 3.4, cy - 3.0],
      ],
      0.5,
      '#3a2418'
    );
    B(a, X + 0.3, X + 0.7, 0, 0.35, Z + 0.25, Z + 0.7, '#c8a878', '#e0c898');
  },
  'Ъ': (a, K, X, Z, nb) => {
    const B = K.box;
    /* bales of dried hops */ for (const y0 of [0, 0.55]) {
      B(a, X + 0.06, X + 0.94, y0, y0 + 0.52, Z + 0.15, Z + 0.85, '#7a8a4a', '#9aaa5a');
      for (let i = 0; i < 4; i++) {
        const [hx, hy] = K.P(X + 0.2 + i * 0.2, y0 + 0.3, Z + 0.86);
        a.E(hx, hy, 1.1, 1.4, i % 2 ? '#a8c868' : '#8aa84a');
      }
      K.q(
        a,
        [
          [X + 0.06, y0 + 0.25, Z + 0.86],
          [X + 0.94, y0 + 0.25, Z + 0.86],
          [X + 0.94, y0 + 0.28, Z + 0.86],
          [X + 0.06, y0 + 0.28, Z + 0.86],
        ],
        '#5a3a1e'
      );
    }
  },
  'Ш': (a, K, X, Z) => HOME_TILE['Ȱ'](a, K, X, Z),
  'Ь': (a, K, X, Z) => {
    /* buckets, a mash paddle and a funnel */ for (const [x, z, c] of [
      [0.3, 0.35, '#8a5a2a'],
      [0.65, 0.6, '#8a8a96'],
    ]) {
      K.cyl(a, X + x, Z + z, 0.18, 0, 0.36, pShade(c, -0.2), c);
      K.disc(a, X + x, 0.36, Z + z, 0.14, '#2a2420');
      a.L([K.P(X + x - 0.17, 0.36, Z + z), K.P(X + x, 0.52, Z + z), K.P(X + x + 0.17, 0.36, Z + z)], 0.3, '#3a3a44');
    }
    a.L([K.P(X + 0.8, 0, Z + 0.2), K.P(X + 0.95, 1.4, Z + 0.15)], 0.6, '#a8703a');
    K.box(a, X + 0.86, X + 1.0, 1.2, 1.55, Z + 0.12, Z + 0.18, '#a8703a', '#c8904a');
  },
  'Ц': (a, K, X, Z) => {
    const B = K.box; /* a cradle of oak casks lying on their sides, two high */
    B(a, X + 0.05, X + 0.95, 0, 0.12, Z + 0.05, Z + 1.95, '#3a2418', '#5a3418');
    for (const z of [0.1, 1.0, 1.9])
      B(a, X + 0.05, X + 0.95, 0.12, 0.3, Z + z - 0.05, Z + z + 0.05, '#4a2a14', '#6a4220');
    for (const y of [0.5, 1.27]) for (const z of [0.5, 1.5]) bwCask(a, K, X + 0.08, X + 0.94, y, Z + z, 0.38);
    return X + Z + 2;
  },
  'Ч': (a, K, X, Z) => {
    const B = K.box; /* workbench: bottles, a hydrometer jar, a brewing log and a sack of malt */
    for (const x of [0.1, 1.8])
      for (const z of [0.2, 0.75]) B(a, X + x, X + x + 0.1, 0, 0.85, Z + z, Z + z + 0.08, '#3a2418', '#5a3418');
    B(a, X + 0.05, X + 1.95, 0.85, 0.95, Z + 0.12, Z + 0.88, '#6a4220', '#a8703a');
    B(a, X + 0.1, X + 1.9, 0.25, 0.3, Z + 0.2, Z + 0.82, '#5a3418', '#7a4a24');
    for (let i = 0; i < 5; i++) {
      const x = X + 0.3 + i * 0.16;
      K.cyl(a, x, Z + 0.35, 0.06, 0.95, 1.25, '#2a4a2a', '#3a6a3a');
      K.cyl(a, x, Z + 0.35, 0.025, 1.25, 1.36, '#2a4a2a', '#3a6a3a');
      K.cyl(a, x, Z + 0.35, 0.03, 1.36, 1.4, '#c8a060', '#e0c080');
    }
    K.cyl(a, X + 1.2, Z + 0.55, 0.09, 0.95, 1.35, '#b8d8e8', '#e8f4fc');
    K.cyl(a, X + 1.2, Z + 0.55, 0.03, 1.15, 1.45, '#f4f0e6', '#ffffff');
    B(a, X + 1.45, X + 1.85, 0.95, 0.99, Z + 0.3, Z + 0.7, '#e8dcc0', '#f4f0e6');
    a.L([K.P(X + 1.5, 0.995, Z + 0.4), K.P(X + 1.8, 0.995, Z + 0.4)], 0.3, '#5a3418');
    for (const [x, z] of [
      [0.4, 0.7],
      [1.0, 0.72],
    ])
      K.cyl(a, X + x, Z + z, 0.1, 0.95, 1.08, '#c8a060', '#e0c080');
  },
});
Object.assign(HOME_TILE, {
  'Ф': (a, K, X, Z) => {
    const at = IM.id,
      i = BW_VATS.findIndex(([x, y]) => x - 1 === X && y - 1 === Z),
      v = bwVats()[i],
      win = at === 'winery';
    /* a tall oak fermenting vat with iron hoops; a working batch shows through the top, with an airlock or a cloth */
    K.cyl(a, X + 0.5, Z + 0.5, 0.47, 0, 0.1, '#2a1a10', '#3a2418');
    K.cyl(a, X + 0.5, Z + 0.5, 0.45, 0.1, 1.6, win ? '#6a3a1c' : '#7a4a24', win ? '#8a5228' : '#9a6232');
    for (let k = 0; k < 7; k++) {
      const t = -0.1 + k * 0.29;
      a.L(
        [
          K.P(X + 0.5 + Math.cos(t) * 0.45, 0.12, Z + 0.5 + Math.sin(t) * 0.45),
          K.P(X + 0.5 + Math.cos(t) * 0.45, 1.58, Z + 0.5 + Math.sin(t) * 0.45),
        ],
        0.3,
        win ? '#4a2412' : '#5a3418'
      );
    }
    bwHoops(K, a, X + 0.5, Z + 0.5, 0.45, [0.25, 0.8, 1.4]);
    K.cyl(a, X + 0.5, Z + 0.5, 0.47, 1.58, 1.66, '#3a2418', '#6a4220');
    if (win && v) {
      K.disc(a, X + 0.5, 1.62, Z + 0.5, 0.4, '#4a0e24');
      K.disc(a, X + 0.45, 1.63, Z + 0.45, 0.24, '#7a2a4a');
      for (let k = 0; k < 5; k++) {
        const [gx, gy] = K.P(X + 0.3 + k * 0.1, 1.64, Z + 0.4 + (k % 2) * 0.2);
        a.E(gx, gy, 0.8, 0.6, '#9a4a6a');
      }
    } else if (v) {
      K.disc(a, X + 0.5, 1.66, Z + 0.5, 0.44, '#8a5a2a');
      K.cyl(a, X + 0.5, Z + 0.5, 0.05, 1.66, 1.95, '#c8e0f0', '#e8f4fc');
      K.disc(a, X + 0.5, 1.82, Z + 0.5, 0.07, '#e8c870');
    } else {
      K.disc(a, X + 0.5, 1.62, Z + 0.5, 0.4, '#2a1a10');
      K.box(a, X + 0.1, X + 0.9, 1.66, 1.7, Z + 0.2, Z + 0.8, '#8a5a2a', '#a8703a');
    }
    K.box(a, X + 0.45, X + 0.55, 0.2, 0.32, Z + 0.94, Z + 1.06, '#8a8a96', '#c8c8d8');
    K.box(a, X + 0.47, X + 0.53, 0.12, 0.2, Z + 1.0, Z + 1.05, '#5a5a66');
    K.q(
      a,
      [
        [X + 0.3, 1.1, Z + 0.951],
        [X + 0.7, 1.1, Z + 0.951],
        [X + 0.7, 1.32, Z + 0.951],
        [X + 0.3, 1.32, Z + 0.951],
      ],
      v ? '#2a2a30' : '#4a3a2a'
    );
    if (v) {
      const [tx, ty] = K.P(X + 0.36, 1.24, Z + 0.952);
      a.R(tx, ty, 2.2, 0.4, '#e8e8e8');
      a.R(tx, ty + 0.8, 1.4, 0.4, '#e8e8e8');
    }
  },
  'П': (a, K, X, Z) => {
    const B =
      K.box; /* the basket press: oak slats on a stone bed, a great iron screw, a cross-bar and a run-off spout */
    B(a, X + 0.1, X + 1.9, 0, 0.45, Z + 0.1, Z + 1.9, '#6a6a74', '#8a8a96');
    K.disc(a, X + 1, 0.451, Z + 1, 0.85, '#7a7a84');
    K.disc(a, X + 1, 0.452, Z + 1, 0.75, '#4a0e24');
    B(a, X + 0.9, X + 1.1, 0.1, 0.4, Z + 1.85, Z + 2.15, '#6a6a74', '#8a8a96');
    B(a, X + 0.95, X + 1.05, 0.05, 0.12, Z + 2.0, Z + 2.15, '#4a0e24');
    K.cyl(a, X + 1, Z + 1, 0.6, 0.45, 1.35, '#6a3a1c', '#8a5228');
    for (let k = 0; k < 10; k++) {
      const t = -0.2 + k * 0.19;
      a.L(
        [
          K.P(X + 1 + Math.cos(t) * 0.6, 0.47, Z + 1 + Math.sin(t) * 0.6),
          K.P(X + 1 + Math.cos(t) * 0.6, 1.33, Z + 1 + Math.sin(t) * 0.6),
        ],
        0.45,
        '#3a1a0c'
      );
    }
    bwHoops(K, a, X + 1, Z + 1, 0.6, [0.6, 1.2]);
    K.disc(a, X + 1, 1.36, Z + 1, 0.55, '#5a1a3a');
    for (let k = 0; k < 9; k++) {
      const [gx, gy] = K.P(X + 0.6 + (k % 3) * 0.4, 1.37, Z + 0.7 + Math.floor(k / 3) * 0.3);
      a.E(gx, gy, 1.1, 0.8, k % 2 ? '#7a2a5a' : '#5a1a4a');
    }
    B(a, X + 0.55, X + 1.45, 1.4, 1.55, Z + 0.75, Z + 1.25, '#5a3418', '#7a4a24');
    K.cyl(a, X + 1, Z + 1, 0.08, 1.55, 2.6, '#5a5a66', '#9a9aa8');
    for (let y = 1.7; y < 2.5; y += 0.12) K.cyl(a, X + 1, Z + 1, 0.1, y, y + 0.03, '#3a3a44');
    a.L([K.P(X + 0.3, 2.5, Z + 1), K.P(X + 1.7, 2.5, Z + 1)], 1.0, '#5a3418');
    a.L([K.P(X + 1, 2.5, Z + 0.3), K.P(X + 1, 2.5, Z + 1.7)], 1.0, '#6a4220');
    K.cyl(a, X + 1, Z + 1, 0.14, 2.42, 2.62, '#3a3a44', '#6a6a74');
    for (const x of [0.15, 1.75]) B(a, X + x, X + x + 0.1, 0.45, 2.8, Z + 0.95, Z + 1.05, '#3a2418', '#5a3418');
    B(a, X + 0.15, X + 1.85, 2.8, 2.9, Z + 0.92, Z + 1.08, '#3a2418', '#6a4220');
    K.cyl(a, X + 1.6, Z + 2.3, 0.2, 0, 0.28, '#6a3a1c', '#8a5228');
    K.disc(a, X + 1.6, 0.28, Z + 2.3, 0.16, '#5a0e2a');
  },
  'Д': (a, K, X, Z) => {
    /* the crushing tub, heaped with grapes, a wooden paddle across it */ K.cyl(
      a,
      X + 0.5,
      Z + 0.5,
      0.46,
      0,
      0.55,
      '#6a3a1c',
      '#8a5228'
    );
    bwHoops(K, a, X + 0.5, Z + 0.5, 0.46, [0.12, 0.42]);
    K.disc(a, X + 0.5, 0.55, Z + 0.5, 0.4, '#4a0e24');
    for (let k = 0; k < 14; k++) {
      const [gx, gy] = K.P(X + 0.2 + ((k * 0.37) % 1) * 0.6, 0.6 + (k % 3) * 0.03, Z + 0.2 + ((k * 0.61) % 1) * 0.6);
      a.E(gx, gy, 1.2, 1, ['#7a2a5a', '#5a1a4a', '#9a4a7a'][k % 3]);
    }
    a.L([K.P(X + 0.05, 0.7, Z + 0.2), K.P(X + 0.95, 0.65, Z + 0.85)], 0.7, '#a8703a');
    for (let k = 0; k < 3; k++) {
      const [lx, ly] = K.P(X + 0.3 + k * 0.2, 0.66, Z + 0.3);
      a.E(lx, ly, 1.2, 0.6, '#4a8a3a');
    }
  },
  'Л': (a, K, X, Z, nb) => {
    const B = K.box,
      apple = nb(0, -1) === 'Л'; /* lug crates of grapes (and apples for cider) */
    for (const y0 of [0, 0.42, 0.84]) {
      B(a, X + 0.08, X + 0.92, y0, y0 + 0.38, Z + 0.12, Z + 0.88, '#8a5a2a', '#a8703a');
      for (let k = 0; k < 3; k++)
        K.q(
          a,
          [
            [X + 0.08, y0 + 0.06 + k * 0.11, Z + 0.881],
            [X + 0.92, y0 + 0.06 + k * 0.11, Z + 0.881],
            [X + 0.92, y0 + 0.1 + k * 0.11, Z + 0.881],
            [X + 0.08, y0 + 0.1 + k * 0.11, Z + 0.881],
          ],
          '#6a4220'
        );
    }
    for (let k = 0; k < 10; k++) {
      const [gx, gy] = K.P(X + 0.2 + (k % 4) * 0.2, 1.23, Z + 0.25 + Math.floor(k / 4) * 0.22);
      a.E(gx, gy, 1.3, 1.1, apple ? (k % 3 ? '#c83a2a' : '#e8c040') : k % 2 ? '#7a2a5a' : '#5a1a4a');
    }
    if (!apple) {
      const [lx, ly] = K.P(X + 0.5, 1.25, Z + 0.4);
      a.E(lx, ly, 1.5, 0.7, '#4a8a3a');
    }
  },
  'Б': (a, K, X, Z) => {
    const B = K.box; /* bottling table: rows of bottles, a funnel, a corker and a basket of corks */
    for (const x of [0.1, 1.8])
      for (const z of [0.2, 0.75]) B(a, X + x, X + x + 0.1, 0, 0.85, Z + z, Z + z + 0.08, '#3a2418', '#5a3418');
    B(a, X + 0.05, X + 1.95, 0.85, 0.95, Z + 0.12, Z + 0.88, '#6a4220', '#a8703a');
    for (let r = 0; r < 2; r++)
      for (let i = 0; i < 6; i++) {
        const x = X + 0.2 + i * 0.14,
          z = Z + 0.3 + r * 0.2;
        K.cyl(a, x, z, 0.055, 0.95, 1.22, r ? '#2a4a2a' : '#5a1a2a', r ? '#3a6a3a' : '#7a2a3a');
        K.cyl(a, x, z, 0.022, 1.22, 1.34, '#2a4a2a', '#3a6a3a');
      }
    K.cyl(a, X + 1.3, Z + 0.5, 0.14, 1.15, 1.3, '#9a9aa8', '#c8c8d8');
    K.cyl(a, X + 1.3, Z + 0.5, 0.03, 0.95, 1.15, '#9a9aa8');
    B(a, X + 1.55, X + 1.75, 0.95, 1.4, Z + 0.4, Z + 0.55, '#5a5a66', '#8a8a96');
    a.L([K.P(X + 1.65, 1.4, Z + 0.47), K.P(X + 1.9, 1.55, Z + 0.47)], 0.4, '#3a3a44');
    K.cyl(a, X + 1.6, Z + 0.75, 0.12, 0.95, 1.05, '#a8703a', '#c8904a');
    for (let k = 0; k < 4; k++) {
      const [cx, cy] = K.P(X + 1.55 + (k % 2) * 0.08, 1.06, Z + 0.72 + (k > 1 ? 0.06 : 0));
      a.R(cx, cy, 1, 1, '#d8b880');
    }
  },
});
for (const at of ['brewery', 'winery']) {
  MAPS[at] = {
    id: at,
    name: BUILD[at].n,
    dynamic: true,
    w: 14,
    h: 10,
    parent: 'farm',
    parentPos: { x: 29 * CT + 8, y: (at === 'brewery' ? 17 : 21) * CT + 8 },
    entry: { x: 6 * CT + 8, y: 8 * CT + 8 },
    leave: 'Back outside',
    get hello() {
      const n = bwVats().length;
      return at === 'brewery'
        ? `Malt, hops and woodsmoke. ${n ? `${n} of ${VATS} vats are bubbling.` : 'The copper kettle waits for a brew.'}`
        : `Cool stone and the smell of oak and grapes. ${n ? `${n} of ${VATS} vats are working.` : 'The press and vats stand ready.'}`;
    },
    rooms: [{ n: BUILD[at].n, x0: 1, y0: 1, x1: 12, y1: 8 }],
    npcs: [],
    build: bwBuild(at),
    onEnter() {
      farmTick();
    },
    isoHome: true,
    isoRooms: [
      Object.assign(
        {
          n: BUILD[at].n + ' room',
          auto: true,
          stone: true,
          st: BW_ST[at],
          checker: at === 'winery' ? ['#a8603a', '#94522e'] : ['#9a8c7a', '#8c7e6c'],
          doors: { front: [[5, 7]] },
          win: { left: [[2.2, 3.4]] },
          paint: bwPaint,
          lights:
            at === 'brewery'
              ? [
                  [2, 1.6, 1],
                  [4, 2.8, 0],
                  [9, 2.8, 0],
                ]
              : [
                  [4, 2.8, 0],
                  [9, 2.8, 0],
                ],
        },
        BW_ROOM
      ),
    ],
  };
  if (OUTDOOR.delete) OUTDOOR.delete(at);
}
// #endregion
// #region the farm doors lead inside now; the vats and kettle or press run the brewing
/* the farm doors lead inside now; the vats and kettle or press run the brewing */
{
  layer('interact', 'farm@13122', function (ia, tx, ty) {
    const __A = Array.prototype.slice.call(arguments, 1);
    if (IM && IM.id === 'farm' && !npcAt(tx, ty) && CASTLE[ty] && CASTLE[ty][tx] === 'd') {
      const D = (IM.doors || {})[tx + ',' + ty];
      if (D && D.farmbrew) return enterInterior('brewery');
      if (D && D.farmwine) return enterInterior('winery');
    }
    if (IM && (IM.id === 'brewery' || IM.id === 'winery') && !npcAt(tx, ty)) {
      const at = IM.id,
        t = CASTLE[ty] && CASTLE[ty][tx],
        d = S.flags.day || 1;
      if (t === 'Ф') {
        const i = BW_VATS.findIndex(([x, y]) => x === tx && y === ty),
          v = bwVats()[i];
        if (v) {
          const B = BREWS[v.b];
          return showDialog([
            `Vat ${i + 1}: ${B.n}, ${v.done <= d ? 'ready: it goes to the crates in the morning' : `ready ${v.done - d === 1 ? 'tomorrow' : `in ${v.done - d} days`}`}. ${at === 'brewery' ? 'The airlock blips steadily.' : 'The must smells rich and sweet.'}`,
          ]);
        }
        return brewMenu(at);
      }
      if (t === 'Ж' || t === 'П') return brewMenu(at);
      const lines = {
        Ю: 'The lauter tun. Hot water sparges through the mash to rinse out the sweet wort.',
        Я: 'The malt mill. Barley goes in the hopper; turn the wheel and the rollers crack it.',
        Ъ: 'Bales of dried hops. They smell sharp and piney.',
        Ш: 'Sacks of malted barley.',
        Ь: 'Buckets, a mash paddle and a funnel.',
        Ц:
          at === 'brewery'
            ? 'Casks of finished ale, resting on their cradle.'
            : 'Oak casks of wine, aging in the cool.',
        Ч: 'The workbench: bottles, a hydrometer jar and Bobby’s brewing log.',
        Д: 'The crushing tub, heaped with grapes. Bobby stomps them barefoot, and won’t hear otherwise.',
        Л: 'Lug crates of grapes, and a crate of apples for cider.',
        Б: 'The bottling table: bottles, a funnel, a corker and a basket of corks.',
      };
      if (lines[t]) return showDialog([lines[t]]);
    }
    return ia.apply(this, __A);
  });
}
// #endregion
// #region when a batch starts or finishes, the vats are repainted
/* when a batch starts or finishes, the vats are repainted */
{
  const hr = homeRender;
  let sig = '';
  homeRender = function () {
    if (IM && (IM.id === 'brewery' || IM.id === 'winery')) {
      const s2 = IM.id + JSON.stringify(bwVats());
      if (s2 !== sig) {
        sig = s2;
        HOMEART = {};
      }
    }
    const r = hr.apply(this, arguments);
    if (IM && (IM.id === 'brewery' || IM.id === 'winery') && HOME_CUR) {
      const A = HOMEART[HOME_CUR.n];
      if (A) {
        const v = A.v,
          t = S.t,
          V = bwVats(),
          c = ctx;
        BW_VATS.forEach(([x, y], i) => {
          if (!V[i]) return;
          const X = x - 1 + 0.5,
            Z = y - 1 + 0.5;
          for (let k = 0; k < 3; k++) {
            const u = (t * 0.6 + k / 3 + i * 0.27) % 1,
              [px, py] = isoP(
                v,
                X + (IM.id === 'brewery' ? 0 : Math.sin(k * 2 + t) * 0.15),
                IM.id === 'brewery' ? 1.95 + u * 0.8 : 1.65 + u * 0.5,
                Z
              );
            c.fillStyle = `rgba(${IM.id === 'brewery' ? '240,250,255' : '200,120,160'},${(0.8 * (1 - u)).toFixed(2)})`;
            c.fillRect(Math.round(px), Math.round(py), 1, 1);
          }
        });
        if (IM.id === 'brewery') {
          const [fx, fy] = isoP(v, 2, 0.3, 2.9),
            fl = 0.6 + 0.4 * Math.sin(t * 11) * Math.sin(t * 7.3);
          c.save();
          c.globalCompositeOperation = 'lighter';
          const g = c.createRadialGradient(fx, fy, 1, fx, fy, 22);
          g.addColorStop(0, `rgba(255,140,40,${0.35 * fl})`);
          g.addColorStop(1, 'rgba(255,90,20,0)');
          c.fillStyle = g;
          c.fillRect(fx - 22, fy - 22, 44, 44);
          c.restore();
          for (let k = 0; k < 4; k++) {
            const u = (t * 0.35 + k / 4) % 1,
              [sx, sy] = isoP(v, 2 + Math.sin(u * 6 + k) * 0.1, 3.5 + u * 0.6, 2);
            c.fillStyle = `rgba(220,220,230,${(0.5 * (1 - u)).toFixed(2)})`;
            c.fillRect(Math.round(sx), Math.round(sy), 2, 1);
          }
        }
      }
    }
    return r;
  };
}
// #endregion
// #region cows and sheep lie down for a rest now and then
/* cows and sheep lie down for a rest now and then */
hook(
  'wanderNPCs',
  'v3.204: cows and sheep lie down for a rest now and then',
  wn =>
    function (dt) {
      if (IM && IM.id === 'barn')
        for (const n of NPCS) {
          if (!/^(cow|sheep)/.test(n.mon || '')) continue;
          if (n.lying) {
            n.lt -= dt;
            if (n.lt <= 0) {
              n.lying = false;
              n.wander = n.pen;
              n.ft = rnd(10, 25);
            }
            continue;
          }
          if (n.mode !== 'feed' && !n.ox && !n.oy && Math.random() < dt / 45) {
            n.lying = true;
            n.lt = rnd(18, 45);
            n.wander = null;
            n.eating = false;
          }
        }
      wn(dt);
    }
);
hook(
  'barnNpcs',
  'v3.204: cows and sheep lie down for a rest now and then',
  bn =>
    function () {
      const L = bn.apply(this, arguments);
      for (const n of L) if (n.lying) n.wander = null;
      return L;
    }
);

// #endregion
// #region a proper round cask lying along X: bulging staves, iron hoops and a planked…
/* a proper round cask lying along X: bulging staves, iron hoops and a planked head with a tap */
function bwCask(a, K, x0, x1, y, z, r) {
  const ring = (x, rr, n = 24) => {
    const o = [];
    for (let i = 0; i < n; i++) {
      const t = (i / n) * Math.PI * 2;
      o.push(K.P(x, y + Math.sin(t) * rr, z + Math.cos(t) * rr));
    }
    return o;
  };
  const hull = pts => {
    pts = pts.slice().sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    const cr = (o, a2, b) => (a2[0] - o[0]) * (b[1] - o[1]) - (a2[1] - o[1]) * (b[0] - o[0]);
    const lo = [],
      up = [];
    for (const p of pts) {
      while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop();
      lo.push(p);
    }
    for (const p of pts.slice().reverse()) {
      while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop();
      up.push(p);
    }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  };
  const xm = (x0 + x1) / 2,
    re = r * 0.84;
  a.P(hull(ring(x0, re).concat(ring(xm, r), ring(x1, re))), '#7a4a24');
  /* lit staves along the top, shadowed underside */
  const band = (t0, t1, col) => {
    const pts = [];
    for (const x of [x0, xm, x1]) {
      const rr = x === xm ? r : re;
      pts.push(K.P(x, y + Math.sin(t0) * rr, z + Math.cos(t0) * rr));
    }
    for (const x of [x1, xm, x0]) {
      const rr = x === xm ? r : re;
      pts.push(K.P(x, y + Math.sin(t1) * rr, z + Math.cos(t1) * rr));
    }
    a.P(pts, col);
  };
  band(0.9, 1.9, '#9a6232');
  band(1.25, 1.6, '#b07a44');
  band(-0.9, -0.1, '#5a3418');
  for (const t of [0.2, 0.65, 1.1, 2.0])
    a.L(
      [0, 1, 2].map(k => {
        const x = [x0, xm, x1][k],
          rr = k === 1 ? r : re;
        return K.P(x, y + Math.sin(t) * rr, z + Math.cos(t) * rr);
      }),
      0.3,
      '#5a3418'
    );
  /* hoops: the side of each ring that faces us */
  for (const [x, rr] of [
    [x0 + 0.1, re * 1.02],
    [x0 + 0.28, r * 0.97],
    [x1 - 0.28, r * 0.97],
    [x1 - 0.1, re * 1.02],
  ]) {
    const o = [];
    for (let i = 0; i <= 16; i++) {
      const t = -0.8 + i * (3.2 / 16);
      o.push(K.P(x, y + Math.sin(t) * rr, z + Math.cos(t) * rr));
    }
    a.L(o, 0.7, '#34343e');
  }
  /* the head */ a.P(ring(x1 + 0.005, re), '#6a3e1c');
  a.P(ring(x1 + 0.008, re * 0.82), '#9a6232');
  for (const dz of [-0.16, 0, 0.16])
    a.L([K.P(x1 + 0.01, y - re * 0.8, z + dz), K.P(x1 + 0.01, y + re * 0.8, z + dz)], 0.25, '#6a3e1c');
  const [tx, ty] = K.P(x1 + 0.02, y - re * 0.45, z);
  a.R(tx - 1, ty - 0.6, 2.4, 1.4, '#3a2418');
  a.R(tx - 0.4, ty + 0.4, 1, 1.2, '#5a5a66');
}
// #endregion
