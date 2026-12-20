/* ================= v3.215: walk into every shop — each one is an isometric room with its own keeper, counter and wares ================= */
const SHOP_KIND = k =>
  /weapon|arcgear/.test(k)
    ? 'weapon'
    : /armor/.test(k)
      ? 'armor'
      : /item/.test(k)
        ? 'item'
        : k === 'dojo'
          ? 'dojo'
          : k === 'runehall'
            ? 'rune'
            : 'magic';
const SHOP_TOWN_ST = {
  village: {
    wall: '#8a6a48',
    wall2: '#94744e',
    trim: '#4a3018',
    floor: '#a8784a',
    rug: '#7a2a2a',
    rugB: '#d8a840',
    curt: '#3a5a8a',
  },
  town: {
    wall: '#8a6a48',
    wall2: '#94744e',
    trim: '#4a3018',
    floor: '#a8784a',
    rug: '#2a5a3a',
    rugB: '#d8a840',
    curt: '#7a2a2a',
  },
  ironhold: {
    wall: '#6a625a',
    wall2: '#6a625a',
    trim: '#3a2a1e',
    floor: '#7a6a58',
    rug: '#7a3a1e',
    rugB: '#d89040',
    curt: '#a84a2a',
    stone: 1,
  },
  highmere: {
    wall: '#c8c0d8',
    wall2: '#d0c8e0',
    trim: '#5a4a7a',
    floor: '#d8d0e4',
    rug: '#4a3a8a',
    rugB: '#e8c048',
    curt: '#6a4ab0',
    stone: 1,
  },
  coralhaven: {
    wall: '#5aa8a8',
    wall2: '#62b0b0',
    trim: '#2a5a6a',
    floor: '#d8c8a0',
    rug: '#2a6a8a',
    rugB: '#f0d8a0',
    curt: '#e87a6a',
  },
  stormhaven: {
    wall: '#5a6478',
    wall2: '#626c80',
    trim: '#2a3040',
    floor: '#7a7a84',
    rug: '#2a3a6a',
    rugB: '#ffe14a',
    curt: '#3a4a7a',
    stone: 1,
  },
  umbra: {
    wall: '#3a3048',
    wall2: '#423852',
    trim: '#1e1628',
    floor: '#4a4058',
    rug: '#5a1e3a',
    rugB: '#b48cff',
    curt: '#6a3a9a',
    stone: 1,
  },
};
const SHOP_KEEPER = {
  weapon: {
    village: 'smith',
    ironhold: 'dwarfsmith',
    highmere: 'magus2',
    coralhaven: 'angler',
    stormhaven: 'ranger',
    umbra: 'bwiz2',
  },
  armor: { village: 'man', ironhold: 'dwarf2', coralhaven: 'woman2', stormhaven: 'adventurer', umbra: 'bwiz3' },
  item: {
    village: 'woman',
    town: 'clerk',
    ironhold: 'dwarfgirl',
    highmere: 'sorceress2',
    coralhaven: 'woman2',
    stormhaven: 'farmer',
    umbra: 'bwiz4',
  },
  magic: { village: 'mage', highmere: 'sorceress', coralhaven: 'magus3', stormhaven: 'magus', umbra: 'bwiz1' },
  dojo: { ironhold: 'adventurer' },
  rune: { ironhold: 'dwarfelder' },
};
// #region the furniture
/* the furniture */
const shopBox = (a, K, x0, x1, y0, y1, z0, z1, c, t) => K.box(a, x0, x1, y0, y1, z0, z1, c, t);
Object.assign(HOME_TILE, {
  /* the shop counter: panelled front, a worn top, a till and a bell on the middle stretch */
  'Ω': (a, K, X, Z, nb) => {
    const B = K.box,
      w = '#6a4220',
      t = '#a8703a';
    B(a, X, X + 1, 0, 0.95, Z + 0.2, Z + 0.8, w, t);
    K.q(
      a,
      [
        [X + 0.1, 0.12, Z + 0.801],
        [X + 0.9, 0.12, Z + 0.801],
        [X + 0.9, 0.82, Z + 0.801],
        [X + 0.1, 0.82, Z + 0.801],
      ],
      '#7a4e28'
    );
    K.q(
      a,
      [
        [X + 0.16, 0.2, Z + 0.802],
        [X + 0.84, 0.2, Z + 0.802],
        [X + 0.84, 0.74, Z + 0.802],
        [X + 0.16, 0.74, Z + 0.802],
      ],
      '#8a5a30'
    );
    B(a, X - 0.02, X + 1.02, 0.95, 1.02, Z + 0.16, Z + 0.84, '#5a3418', '#c8884a');
    if (nb(-1, 0) === 'Ω' && nb(1, 0) === 'Ω' && nb(-2, 0) !== 'Ω') {
      B(a, X + 0.2, X + 0.7, 1.02, 1.3, Z + 0.3, Z + 0.65, '#8a8a96', '#c8c8d4');
      B(a, X + 0.25, X + 0.65, 1.3, 1.38, Z + 0.32, Z + 0.45, '#3a3a44', '#ffd34a');
    }
    if (nb(1, 0) !== 'Ω') {
      K.cyl(a, X + 0.6, Z + 0.5, 0.08, 1.02, 1.1, '#c8a040', '#ffd34a');
      K.disc(a, X + 0.6, 1.16, Z + 0.5, 0.03, '#ffffff');
    }
  },
  /* weapon rack: swords, a spear and an axe on pegs */
  'Ψ': (a, K, X, Z) => {
    const B = K.box,
      P = K.P;
    B(a, X + 0.05, X + 0.95, 0, 2.1, Z + 0.05, Z + 0.2, '#5a3418', '#7a4a24');
    for (const y of [0.6, 1.3, 1.9]) B(a, X + 0.05, X + 0.95, y, y + 0.06, Z + 0.2, Z + 0.3, '#3a2410', '#6a4220');
    for (const [x, len, c] of [
      [0.2, 1.3, '#d8d8e4'],
      [0.38, 1.1, '#c8c8d4'],
      [0.56, 1.4, '#e8e8f0'],
    ]) {
      a.L([P(X + x, 0.5, Z + 0.26), P(X + x, 0.5 + len, Z + 0.26)], 0.9, c);
      a.L([P(X + x - 0.06, 0.62, Z + 0.26), P(X + x + 0.06, 0.62, Z + 0.26)], 0.9, '#c8a040');
      a.L([P(X + x, 0.42, Z + 0.26), P(X + x, 0.58, Z + 0.26)], 0.8, '#5a3418');
    }
    a.L([P(X + 0.8, 0.1, Z + 0.26), P(X + 0.8, 2.0, Z + 0.26)], 0.6, '#6a4220');
    a.P([P(X + 0.76, 2.0, Z + 0.26), P(X + 0.8, 2.25, Z + 0.26), P(X + 0.84, 2.0, Z + 0.26)], '#e8e8f0');
    a.L([P(X + 0.7, 1.3, Z + 0.27), P(X + 0.92, 1.3, Z + 0.27)], 0.5, '#6a4220');
    a.P(
      [
        P(X + 0.84, 1.18, Z + 0.27),
        P(X + 0.95, 1.24, Z + 0.27),
        P(X + 0.95, 1.46, Z + 0.27),
        P(X + 0.84, 1.42, Z + 0.27),
      ],
      '#a8a8b4'
    );
  },
  /* armour stand: a full suit on a post */
  'Φ': (a, K, X, Z) => {
    const B = K.box;
    K.disc(a, X + 0.5, 0, Z + 0.5, 0.3, '#3a2a1a');
    B(a, X + 0.46, X + 0.54, 0, 0.55, Z + 0.46, Z + 0.54, '#5a3418');
    B(a, X + 0.3, X + 0.42, 0.1, 0.6, Z + 0.42, Z + 0.58, '#8a8a9a', '#b8b8c8');
    B(a, X + 0.58, X + 0.7, 0.1, 0.6, Z + 0.42, Z + 0.58, '#8a8a9a', '#b8b8c8');
    B(a, X + 0.26, X + 0.74, 0.6, 1.35, Z + 0.36, Z + 0.64, '#9a9aac', '#c8c8d8');
    K.q(
      a,
      [
        [X + 0.3, 0.75, Z + 0.641],
        [X + 0.7, 0.75, Z + 0.641],
        [X + 0.7, 1.25, Z + 0.641],
        [X + 0.3, 1.25, Z + 0.641],
      ],
      '#b8b8c8'
    );
    a.L([K.P(X + 0.5, 0.75, Z + 0.645), K.P(X + 0.5, 1.25, Z + 0.645)], 0.4, '#d8a840');
    B(a, X + 0.16, X + 0.3, 1.1, 1.4, Z + 0.4, Z + 0.6, '#8a8a9a', '#c8c8d8');
    B(a, X + 0.7, X + 0.84, 1.1, 1.4, Z + 0.4, Z + 0.6, '#8a8a9a', '#c8c8d8');
    K.cyl(a, X + 0.5, Z + 0.5, 0.17, 1.4, 1.75, '#a8a8b8', '#d8d8e8');
    K.q(
      a,
      [
        [X + 0.4, 1.55, Z + 0.671],
        [X + 0.6, 1.55, Z + 0.671],
        [X + 0.6, 1.6, Z + 0.671],
        [X + 0.4, 1.6, Z + 0.671],
      ],
      '#1a1a24'
    );
    B(a, X + 0.47, X + 0.53, 1.75, 1.95, Z + 0.45, Z + 0.55, '#a82a2a');
  },
  /* shields hung on the wall above a low chest */
  'Γ': (a, K, X, Z) => {
    const B = K.box,
      P = K.P;
    B(a, X + 0.05, X + 0.95, 0, 0.6, Z + 0.1, Z + 0.6, '#5a3418', '#7a4a24');
    B(a, X + 0.05, X + 0.95, 0.55, 0.62, Z + 0.1, Z + 0.6, '#c8a040');
    for (const [x, y, c, c2] of [
      [0.28, 1.4, '#3858c0', '#ffd34a'],
      [0.72, 1.55, '#a82a2a', '#e8e8f0'],
      [0.5, 2.1, '#2a6a3a', '#d8a840'],
    ]) {
      const pts = [];
      for (let i = 0; i <= 12; i++) {
        const t = (i / 12) * Math.PI * 2;
        pts.push(P(X + x + Math.cos(t) * 0.2, y + Math.sin(t) * 0.28, Z + 0.08));
      }
      a.P(pts, '#5a5a6a');
      const p2 = [];
      for (let i = 0; i <= 12; i++) {
        const t = (i / 12) * Math.PI * 2;
        p2.push(P(X + x + Math.cos(t) * 0.16, y + Math.sin(t) * 0.23, Z + 0.081));
      }
      a.P(p2, c);
      a.L([P(X + x, y - 0.2, Z + 0.082), P(X + x, y + 0.2, Z + 0.082)], 0.6, c2);
      a.L([P(X + x - 0.13, y, Z + 0.082), P(X + x + 0.13, y, Z + 0.082)], 0.6, c2);
    }
  },
  /* tall shelves of potions, jars and parcels */
  'Σ': (a, K, X, Z) => {
    const B = K.box;
    B(a, X + 0.04, X + 0.96, 0, 2.2, Z + 0.04, Z + 0.42, '#5a3418', '#7a4a24');
    K.q(
      a,
      [
        [X + 0.08, 0.1, Z + 0.421],
        [X + 0.92, 0.1, Z + 0.421],
        [X + 0.92, 2.1, Z + 0.421],
        [X + 0.08, 2.1, Z + 0.421],
      ],
      '#3a2210'
    );
    const cols = ['#e84a4a', '#4a8ae8', '#5ad85a', '#e8c84a', '#c84ae8', '#4ad8d8'];
    let s = (X * 7 + Z * 13) | 0;
    for (const y of [0.12, 0.68, 1.24, 1.8]) {
      B(a, X + 0.06, X + 0.94, y - 0.04, y, Z + 0.06, Z + 0.44, '#6a4220', '#8a5a30');
      for (let i = 0; i < 4; i++) {
        s = (s * 31 + 7) % 97;
        const x = X + 0.14 + i * 0.2,
          c = cols[s % 6];
        if (s % 5 === 0) B(a, x - 0.06, x + 0.08, y, y + 0.22, Z + 0.2, Z + 0.36, '#c8a070', '#e8c890');
        else {
          K.cyl(a, x, Z + 0.3, 0.06, y, y + 0.24, c, pShade(c, 0.3));
          K.cyl(a, x, Z + 0.3, 0.025, y + 0.24, y + 0.32, '#d8d0c0');
          K.disc(a, x - 0.02, y + 0.18, Z + 0.36, 0.015, '#ffffff');
        }
      }
    }
  },
  /* barrels and a crate */
  'Ξ': (a, K, X, Z) => {
    K.cyl(a, X + 0.32, Z + 0.32, 0.26, 0, 0.85, '#7a4a24', '#9a6a3a');
    for (const y of [0.15, 0.7]) K.cyl(a, X + 0.32, Z + 0.32, 0.265, y, y + 0.05, '#3a3a40');
    K.disc(a, X + 0.32, 0.86, Z + 0.32, 0.18, '#8a5a30');
    K.box(a, X + 0.5, X + 0.95, 0, 0.5, Z + 0.5, Z + 0.95, '#8a6a3a', '#a8885a');
    a.L([K.P(X + 0.5, 0.25, Z + 0.95), K.P(X + 0.95, 0.25, Z + 0.95)], 0.4, '#5a3a1a');
    K.cyl(a, X + 0.75, Z + 0.25, 0.18, 0, 0.55, '#c8b080', '#e8d0a0');
    a.L([K.P(X + 0.68, 0.55, Z + 0.25), K.P(X + 0.82, 0.6, Z + 0.25)], 0.5, '#8a6a3a');
  },
  /* forge and anvil */
  'Λ': (a, K, X, Z) => {
    const B = K.box;
    B(a, X + 0.05, X + 0.95, 0, 0.8, Z + 0.05, Z + 0.7, '#5a5048', '#7a6a5a');
    B(a, X + 0.18, X + 0.82, 0.5, 0.8, Z + 0.4, Z + 0.71, '#2a0a04');
    K.q(
      a,
      [
        [X + 0.22, 0.55, Z + 0.711],
        [X + 0.78, 0.55, Z + 0.711],
        [X + 0.78, 0.75, Z + 0.711],
        [X + 0.22, 0.75, Z + 0.711],
      ],
      '#ff7a1a'
    );
    K.q(
      a,
      [
        [X + 0.3, 0.58, Z + 0.712],
        [X + 0.7, 0.58, Z + 0.712],
        [X + 0.7, 0.68, Z + 0.712],
        [X + 0.3, 0.68, Z + 0.712],
      ],
      '#ffd34a'
    );
    B(a, X + 0.3, X + 0.7, 0.8, 2.2, Z + 0.15, Z + 0.45, '#4a4038', '#6a5a4a');
    B(a, X + 0.35, X + 0.65, 0, 0.45, Z + 0.78, Z + 0.9, '#3a3a44');
    B(a, X + 0.2, X + 0.8, 0.45, 0.6, Z + 0.74, Z + 0.94, '#4a4a56', '#8a8a96');
    a.P([K.P(X + 0.2, 0.52, Z + 0.84), K.P(X + 0.02, 0.55, Z + 0.84), K.P(X + 0.2, 0.6, Z + 0.84)], '#4a4a56');
  },
  /* bookcase */
  'Θ': (a, K, X, Z) => {
    const B = K.box;
    B(a, X + 0.04, X + 0.96, 0, 2.3, Z + 0.04, Z + 0.4, '#4a2a14', '#6a4220');
    let s = (X * 11 + Z * 5) | 0;
    const cols = ['#8a2a2a', '#2a4a8a', '#2a6a3a', '#6a3a8a', '#8a6a2a', '#3a3a4a'];
    for (const y of [0.1, 0.66, 1.22, 1.78]) {
      B(a, X + 0.06, X + 0.94, y - 0.04, y, Z + 0.06, Z + 0.42, '#5a3418', '#7a4a24');
      let x = X + 0.1;
      while (x < X + 0.86) {
        s = (s * 29 + 11) % 101;
        const w = 0.06 + (s % 4) * 0.02,
          h = 0.32 + (s % 5) * 0.04,
          c = cols[s % 6];
        B(a, x, x + w, y, y + h, Z + 0.12, Z + 0.4, c, pShade(c, 0.25));
        a.L([K.P(x + w * 0.5, y + h * 0.3, Z + 0.401), K.P(x + w * 0.5, y + h * 0.7, Z + 0.401)], 0.3, '#d8b040');
        x += w + 0.01;
      }
    }
  },
  /* a crystal ball on a carved pedestal */
  'Π': (a, K, X, Z) => {
    K.cyl(a, X + 0.5, Z + 0.5, 0.28, 0, 0.12, '#3a2a4a', '#5a4a6a');
    K.cyl(a, X + 0.5, Z + 0.5, 0.12, 0.12, 0.9, '#4a3a5a', '#6a5a7a');
    K.cyl(a, X + 0.5, Z + 0.5, 0.22, 0.9, 1.0, '#5a4a6a', '#c8a040');
    K.disc(a, X + 0.5, 1.22, Z + 0.5, 0.26, '#5a3a9a');
    K.disc(a, X + 0.5, 1.22, Z + 0.5, 0.2, '#8a6ae8');
    K.disc(a, X + 0.45, 1.3, Z + 0.45, 0.08, '#e8d8ff');
    K.disc(a, X + 0.55, 1.16, Z + 0.55, 0.05, '#c8a8ff');
  },
  /* a straw training dummy */
  'Υ': (a, K, X, Z) => {
    const B = K.box,
      P = K.P;
    K.disc(a, X + 0.5, 0, Z + 0.5, 0.22, '#4a3418');
    B(a, X + 0.46, X + 0.54, 0, 1.8, Z + 0.46, Z + 0.54, '#6a4220', '#8a5a30');
    B(a, X + 0.12, X + 0.88, 1.2, 1.3, Z + 0.46, Z + 0.54, '#6a4220', '#8a5a30');
    K.cyl(a, X + 0.5, Z + 0.5, 0.2, 0.7, 1.45, '#c8a860', '#e8c880');
    for (const y of [0.85, 1.1, 1.35]) a.L([P(X + 0.3, y, Z + 0.7), P(X + 0.7, y, Z + 0.7)], 0.4, '#8a6a3a');
    K.cyl(a, X + 0.5, Z + 0.5, 0.15, 1.5, 1.82, '#c8a860', '#e8c880');
    a.L([P(X + 0.38, 1.66, Z + 0.66), P(X + 0.62, 1.66, Z + 0.66)], 0.5, '#a82a2a');
  },
  /* a glass display case with treasures inside */
  'Δ': (a, K, X, Z) => {
    const B = K.box;
    B(a, X + 0.08, X + 0.92, 0, 0.6, Z + 0.15, Z + 0.85, '#5a3418', '#7a4a24');
    B(a, X + 0.12, X + 0.88, 0.6, 0.62, Z + 0.18, Z + 0.82, '#c8a040');
    for (const [x, c] of [
      [0.3, '#ffd34a'],
      [0.5, '#86e0ff'],
      [0.7, '#e84a6a'],
    ]) {
      K.disc(a, X + x, 0.66, Z + 0.5, 0.07, c);
      K.disc(a, X + x - 0.02, 0.69, Z + 0.48, 0.025, '#ffffff');
    }
    K.q(
      a,
      [
        [X + 0.1, 0.62, Z + 0.84],
        [X + 0.9, 0.62, Z + 0.84],
        [X + 0.9, 1.0, Z + 0.84],
        [X + 0.1, 1.0, Z + 0.84],
      ],
      'rgba(200,230,255,.25)'
    );
    K.q(
      a,
      [
        [X + 0.9, 0.62, Z + 0.16],
        [X + 0.9, 0.62, Z + 0.84],
        [X + 0.9, 1.0, Z + 0.84],
        [X + 0.9, 1.0, Z + 0.16],
      ],
      'rgba(200,230,255,.18)'
    );
    K.q(
      a,
      [
        [X + 0.1, 1.0, Z + 0.16],
        [X + 0.9, 1.0, Z + 0.16],
        [X + 0.9, 1.0, Z + 0.84],
        [X + 0.1, 1.0, Z + 0.84],
      ],
      'rgba(220,240,255,.3)'
    );
    a.L([K.P(X + 0.1, 1.0, Z + 0.84), K.P(X + 0.9, 1.0, Z + 0.84), K.P(X + 0.9, 1.0, Z + 0.16)], 0.4, '#c8a040');
  },
  /* a runestone carved with glowing marks */
  'Ϟ': (a, K, X, Z) => {
    const B = K.box,
      P = K.P;
    B(a, X + 0.2, X + 0.8, 0, 1.7, Z + 0.3, Z + 0.7, '#5a5a66', '#7a7a86');
    a.P([P(X + 0.2, 1.7, Z + 0.7), P(X + 0.5, 2.0, Z + 0.7), P(X + 0.8, 1.7, Z + 0.7)], '#5a5a66');
    for (const [y0, y1, x0, x1] of [
      [0.4, 0.8, 0.35, 0.55],
      [0.9, 1.3, 0.6, 0.4],
      [1.35, 1.6, 0.38, 0.62],
    ])
      a.L([P(X + x0, y0, Z + 0.705), P(X + x1, y1, Z + 0.705)], 0.5, '#86e0ff');
  },
});
for (const ch of 'ΩΨΦΓΣΞΛΘΠΥΔϞ') C_BLOCK.add(ch);
BUMP_EXTRA.add('Ω');
// #endregion
// #region the room layouts
/* the room layouts */
function shopLayout(kind, g) {
  const W2 = 12,
    set = (x, y, c) => {
      if (g[y] && g[y][x] !== undefined) g[y][x] = c;
    };
  for (let x = 3; x <= 8; x++) set(x, 3, 'Ω');
  const back = {
    weapon: ['Ψ', 'Ψ', 'Λ', 'Ψ', 'Ψ', 'Ψ'],
    armor: ['Φ', 'Γ', 'Γ', 'Γ', 'Γ', 'Φ'],
    item: ['Σ', 'Σ', 'Σ', 'Σ', 'Σ', 'Σ'],
    magic: ['Θ', 'Θ', 'Θ', 'Θ', 'Θ', 'Θ'],
    dojo: ['Ψ', 'Ψ', 'Ψ', 'Ψ', 'Γ', 'Γ'],
    rune: ['Θ', 'Θ', 'Ϟ', 'Ϟ', 'Θ', 'Θ'],
  }[kind];
  [1, 2, 3, 8, 9, 10].forEach((x, i) => set(x, 1, back[i]));
  const side = {
    weapon: [
      ['Δ', 1, 5],
      ['Ξ', 10, 5],
      ['Ψ', 10, 4],
      ['Λ', 1, 4],
    ],
    armor: [
      ['Φ', 1, 5],
      ['Φ', 10, 5],
      ['Δ', 10, 4],
      ['Ξ', 1, 4],
    ],
    item: [
      ['Ξ', 1, 5],
      ['Ξ', 10, 5],
      ['Σ', 10, 4],
      ['Ξ', 1, 4],
    ],
    magic: [
      ['Π', 1, 5],
      ['Θ', 10, 5],
      ['Δ', 10, 4],
      ['Θ', 1, 4],
    ],
    dojo: [
      ['Υ', 2, 5],
      ['Υ', 9, 5],
      ['Υ', 2, 6],
      ['Υ', 9, 6],
    ],
    rune: [
      ['Ϟ', 1, 5],
      ['Ϟ', 10, 5],
      ['Π', 10, 4],
      ['Θ', 1, 4],
    ],
  }[kind];
  for (const [c, x, y] of side) set(x, y, c);
  if (kind === 'magic' || kind === 'rune')
    for (const [x, y] of [
      [5, 5],
      [6, 5],
      [5, 6],
      [6, 6],
    ])
      set(x, y, 'A');
  else if (kind === 'dojo' || kind === 'armor' || kind === 'weapon')
    for (let x = 4; x <= 7; x++) for (let y = 5; y <= 6; y++) set(x, y, 'r');
  set(5, 8, 'E');
  set(6, 8, 'E');
  return g;
}
const SHOP_MAPS = {};
for (const town of Object.keys(SHOP_TOWN_ST)) {
  const M = MAPS[town];
  if (!M || !M.doors) continue;
  for (const k of Object.keys(M.doors)) {
    const D = M.doors[k];
    if (!D.shop || !SHOPS[D.shop]) continue;
    const key = D.shop,
      kind = SHOP_KIND(key),
      id = 'shop_' + town + '_' + key,
      [dx, dy] = k.split(',').map(Number),
      st = SHOP_TOWN_ST[town];
    const keeper = (SHOP_KEEPER[kind] || {})[town] || (SHOP_KEEPER[kind] || {}).village || 'man';
    MAPS[id] = {
      id,
      name: SHOPS[key].name,
      shopKey: key,
      shopKind: kind,
      w: 12,
      h: 9,
      parent: town,
      parentPos: { x: dx * CT + 8, y: (dy + 1) * CT + 8 },
      entry: { x: 6 * CT, y: 7 * CT + 8 },
      hello: SHOPS[key].hello,
      rooms: [],
      doors: {},
      chests: {},
      build() {
        const g = gridFill(12, 9, 'u');
        for (let x = 0; x < 12; x++) {
          g[0][x] = '`';
          g[8][x] = '`';
        }
        for (let y = 0; y < 9; y++) {
          g[y][0] = '`';
          g[y][11] = '`';
        }
        return shopLayout(kind, g);
      },
      npcs: [
        {
          x: 6,
          y: 2,
          spr: keeper,
          talk: () => {
            openShop(key);
            return null;
          },
        },
      ],
    };
    SHOP_MAPS[id] = 1;
    D.toShop = id;
    autoIso(
      id,
      { wall: st.wall, wall2: st.wall2, trim: st.trim, floor: st.floor, rug: st.rug, rugB: st.rugB, curt: st.curt },
      {
        stone: !!st.stone,
        doors: { front: [[4, 6]] },
        win: { left: [[2.2, 3.8]], back: [[4.2, 4.8]] },
        lights: [
          [3, 2.4, 4],
          [8, 2.4, 4],
        ],
      }
    );
  }
}
// #endregion
// #region the front door now leads inside; the counter (or the keeper) does the trading
/* the front door now leads inside; the counter (or the keeper) does the trading */
{
  layer('interact', 'shopKey@14331', function (ia, tx, ty) {
    const __A = Array.prototype.slice.call(arguments, 1);
    const t = CASTLE && CASTLE[ty] && CASTLE[ty][tx];
    if (t === 'd' && IM && !npcAt(tx, ty) && !S.flags.solo) {
      const D = (IM.doors || {})[tx + ',' + ty];
      if (D && D.toShop) {
        SND.fx('door');
        return enterInterior(D.toShop);
      }
    }
    if (IM && IM.shopKey && t === 'Ω' && !npcAt(tx, ty)) return openShop(IM.shopKey);
    return ia.apply(this, __A);
  });
}

// #endregion
// #region v3.215.1: the world holds still while the command ring is open (and while…
/* v3.215.1: the world holds still while the command ring is open (and while picking an amount from its slider) */
{
  layer('tickClock', 'undefined@14336', function (tcR, dt) {
    const __A = Array.prototype.slice.call(arguments, 1);
    if (
      (typeof TUI !== 'undefined' && TUI.ring && !tRing.hidden) ||
      (document.getElementById('slOv') && !document.getElementById('slOv').hidden)
    )
      return;
    return tcR.apply(this, __A);
  });
}
// #endregion
