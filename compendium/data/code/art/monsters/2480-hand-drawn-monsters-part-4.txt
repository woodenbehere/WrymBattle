/* ================= hand-drawn monsters, part 4 — night prowlers and the birds of the Sky Tree ================= */
// #region The great cats share one stalking pose; each breed adds its own markings
/* The great cats share one stalking pose; each breed adds its own markings */
/* the big cats (panther, jaguar, tiger, lion, lynx, sabre-tooth) share one drawing: bigCat(kind) is the monster art for one of them */
function bigCat(kind) {
  return (a, C, sh) => bigCatArt(kind, a, C, sh);
}
function bigCatArt(kind, a, C, sh) {
  const { b, B, e, n, t, s, m } = bigCatArtTail(kind, a, C, sh);
  /* head */ bigCatArtHead(kind, a, sh, b, B, e, n, t, s, m);
  bigCatArtMarkings(a, sh, t);
}
/* part of bigCatArt */
function bigCatArtTail(kind, a, C, sh) {
  const b = C('b'),
    B = C('B'),
    e = C('e'),
    n = C('n'),
    t = C('t'),
    s = C('s', null),
    m = C('m', null);
  /* tail */ a.B(
    [
      [13.4, 5.0],
      [14.8, 3.8],
      [15.4, 2.4],
      [15.0, 1.4],
    ],
    0.8,
    B
  );
  a.B(
    [
      [13.4, 5.0],
      [14.6, 3.8],
      [15.1, 2.5],
    ],
    0.45,
    b
  );
  if (kind === 'lynx') {
    a.E(15, 1.8, 0.6, 0.6, B);
  }
  /* far legs */ a.L(
    [
      [4.4, 6.6],
      [3.8, 9.4],
    ],
    0.8,
    B
  );
  a.L(
    [
      [12.2, 6.4],
      [13, 9.4],
    ],
    0.8,
    B
  );
  /* body */ a.E(8.6, 5.6, 5.6, 1.9, B);
  a.E(8.5, 5.4, 5.4, 1.65, b);
  a.E(8.4, 6.6, 4.4, 0.6, sh(b, 0.15));
  a.E(8, 4.4, 4.2, 0.5, sh(b, -0.08));
  if (s) {
    if (kind === 'jaguar') {
      for (const [x, y] of [
        [5, 5],
        [7, 4.6],
        [9, 5.2],
        [11, 4.8],
        [6.2, 6.2],
        [10, 6.2],
        [12.2, 5.6],
        [8, 5.8],
      ]) {
        a.E(x, y, 0.55, 0.45, s);
        a.E(x, y, 0.25, 0.2, sh(b, 0.1));
      }
    } else if (kind === 'tiger') {
      for (let i = 0; i < 7; i++) {
        const x = 4.6 + i * 1.3;
        a.B(
          [
            [x, 3.9],
            [x + 0.4, 5.0],
            [x - 0.1, 6.2],
          ],
          0.35,
          s
        );
      }
    } else
      for (const [x, y] of [
        [6, 5.6],
        [9, 5.2],
        [11.6, 5.8],
      ])
        a.E(x, y, 0.4, 0.3, s);
  }
  /* near legs */ a.P(
    [
      [3.0, 5.6],
      [4.6, 5.8],
      [4.2, 8.4],
      [3.6, 9.4],
      [2.6, 9.4],
      [3.2, 8.0],
    ],
    b
  );
  a.E(2.9, 9.4, 0.9, 0.35, B);
  a.P(
    [
      [11.0, 5.4],
      [12.6, 5.0],
      [12.4, 7.6],
      [11.8, 9.4],
      [10.8, 9.4],
      [11.2, 7.6],
    ],
    b
  );
  a.E(11.1, 9.4, 0.9, 0.35, B);
  return { b, B, e, n, t, s, m };
}
/* part of bigCatArt */
function bigCatArtHead(kind, a, sh, b, B, e, n, t, s, m) {
  if (m) {
    a.E(2.6, 3.6, 2.8, 3.0, m);
    for (let k = 0; k < 8; k++) {
      const an = k * 0.8;
      a.E(2.6 + Math.cos(an) * 2.6, 3.6 + Math.sin(an) * 2.6, 0.8, 0.8, sh(m, -0.1));
    }
  }
  a.E(2.4, 3.4, 2.0, 1.7, B);
  a.E(2.4, 3.3, 1.8, 1.5, b);
  const ear = x => {
    a.P(
      [
        [x - 0.7, 2.2],
        [x, kind === 'lynx' ? -0.4 : 0.4],
        [x + 0.7, 2.2],
      ],
      B
    );
    a.P(
      [
        [x - 0.35, 2.0],
        [x, 1.0],
        [x + 0.35, 2.0],
      ],
      sh(b, 0.15)
    );
    if (kind === 'lynx')
      a.L(
        [
          [x, -0.4],
          [x, -1],
        ],
        0.25,
        B
      );
  };
  if (!m) {
    ear(1.4);
    ear(3.4);
  }
  a.P(
    [
      [1.0, 3.6],
      [-0.2, 4.0],
      [-0.2, 4.8],
      [1.2, 5.0],
    ],
    b
  );
  a.E(0.6, 4.6, 0.9, 0.6, t);
  a.E(-0.1, 4.0, 0.35, 0.28, n);
  a.L(
    [
      [-0.1, 4.2],
      [-0.1, 4.7],
    ],
    0.15,
    n
  );
  if (kind === 'saber') {
    a.P(
      [
        [0.2, 4.8],
        [0.4, 6.8],
        [0.7, 4.8],
      ],
      t
    );
    a.P(
      [
        [1.0, 4.8],
        [1.2, 6.4],
        [1.4, 4.8],
      ],
      t
    );
  } else
    a.P(
      [
        [0.3, 4.9],
        [0.45, 5.5],
        [0.6, 4.9],
      ],
      t
    );
  if (kind === 'tiger')
    for (const [x, y] of [
      [2.4, 2.2],
      [3.2, 2.6],
      [3.6, 3.6],
    ])
      a.L(
        [
          [x, y],
          [x + 0.5, y + 0.3],
        ],
        0.25,
        s
      );
  a.E(1.6, 3.0, 0.5, 0.35, e);
  a.E(1.6, 3.0, 0.15, 0.3, '#1b1012');
  a.dot(1.4, 2.9, '#ffffff');
}
/* part of bigCatArt */
function bigCatArtMarkings(a, sh, t) {
  for (const y of [4.4, 4.8])
    a.L(
      [
        [0.4, y],
        [-1, y + (y - 4.6) * 2],
      ],
      0.1,
      sh(t, -0.1)
    );
}
for (const k of ['panther', 'jaguar', 'tiger', 'lion', 'lynx', 'saber']) MON_ART['n_' + k] = bigCat(k);

// #endregion
// #region Night Wraith: a tattered shroud around a void with cold eyes
/* Night Wraith: a tattered shroud around a void with cold eyes */
MON_ART.n_wraith = (a, C, sh) => {
  const H = C('H'),
    h = C('h'),
    d = C('d'),
    e = C('e'),
    c = C('c');
  a.P(
    [
      [2, 4],
      [1.2, 8],
      [2, 10.6],
      [3, 9.4],
      [4, 11.8],
      [5.2, 9.8],
      [6.2, 11.4],
      [7.4, 9.8],
      [8.6, 11.2],
      [9.4, 9.2],
      [10.6, 10.0],
      [10.2, 6.2],
      [9.8, 4],
    ],
    H
  );
  a.P(
    [
      [2.6, 4.4],
      [2, 8],
      [2.8, 9.2],
      [4, 9.6],
      [5.4, 9],
      [6.6, 9.8],
      [8, 9],
      [9.4, 8.6],
      [9.6, 6],
      [9.2, 4.4],
    ],
    h
  );
  for (const [x, y] of [
    [4, 6.6],
    [7.6, 7.2],
    [5.8, 8.4],
  ])
    a.B(
      [
        [x, y],
        [x + 0.2, y + 1],
        [x - 0.1, y + 1.6],
      ],
      0.25,
      H
    );
  a.B(
    [
      [2.4, 6],
      [0.8, 6.6],
      [-0.2, 6.4],
    ],
    0.7,
    h
  );
  a.B(
    [
      [9.6, 6],
      [11.2, 6.6],
      [12.2, 6.4],
    ],
    0.7,
    h
  );
  for (const [x, dd] of [
    [-0.2, -1],
    [12.2, 1],
  ])
    for (const k of [-0.4, 0, 0.4])
      a.L(
        [
          [x, 6.4],
          [x + dd * 0.6, 6.4 + k],
        ],
        0.2,
        c
      );
  a.P(
    [
      [2.2, 5.6],
      [2, 2.4],
      [4, 0.2],
      [6, -0.2],
      [8, 0.2],
      [10, 2.4],
      [9.8, 5.6],
    ],
    H
  );
  a.P(
    [
      [2.8, 5],
      [2.8, 2.6],
      [4.4, 0.8],
      [7.6, 0.8],
      [9.2, 2.6],
      [9.2, 5],
    ],
    h
  );
  a.E(6, 3.6, 2.8, 2.2, d);
  for (const ex of [4.8, 7.2]) {
    a.E(ex, 3.4, 0.55, 0.4, e);
    a.E(ex, 3.4, 0.25, 0.2, '#ffffff');
  }
  a.E(6, 4.8, 0.8, 0.25, sh(e, -0.4));
};

// #endregion
// #region Night Gargoyle: horned, winged and grinning, crouched on its haunches
/* Night Gargoyle: horned, winged and grinning, crouched on its haunches */
MON_ART.n_gargoyle = (a, C, sh) => {
  const W = C('W'),
    k = C('k'),
    K = C('K'),
    e = C('e'),
    t = C('t'),
    c = C('c');
  const wing = m => {
    const X = x => 7 + m * x;
    a.P(
      [
        [X(2), 4],
        [X(3.6), 2.2],
        [X(5.2), 0.6],
        [X(7), -0.2],
        [X(6.8), 1.6],
        [X(6), 2.2],
        [X(6.2), 3.2],
        [X(5), 3.2],
        [X(4.6), 4.4],
        [X(3.2), 4.2],
        [X(2.6), 5.2],
      ],
      W
    );
    a.L(
      [
        [X(2.2), 4.2],
        [X(6.8), 0],
      ],
      0.3,
      sh(W, -0.25)
    );
    a.L(
      [
        [X(4), 2.6],
        [X(6), 2.2],
      ],
      0.2,
      sh(W, -0.25)
    );
  };
  wing(-1);
  wing(1);
  a.E(5, 9.2, 1.4, 0.6, c);
  a.E(9, 9.2, 1.4, 0.6, c);
  a.E(5.2, 8.0, 1.3, 1.2, K);
  a.E(8.8, 8.0, 1.3, 1.2, K);
  a.E(7, 6.2, 2.6, 2.2, K);
  a.E(7, 6.0, 2.3, 2.0, k);
  a.E(7, 6.6, 1.2, 1.2, sh(k, 0.12));
  a.B(
    [
      [5, 5.6],
      [4.2, 7],
      [4.4, 8.2],
    ],
    0.7,
    k
  );
  a.B(
    [
      [9, 5.6],
      [9.8, 7],
      [9.6, 8.2],
    ],
    0.7,
    k
  );
  a.E(7, 3.0, 1.9, 1.6, K);
  a.E(7, 2.9, 1.7, 1.4, k);
  a.B(
    [
      [5.6, 2.0],
      [4.8, 0.8],
      [5.2, -0.2],
    ],
    0.5,
    t
  );
  a.B(
    [
      [8.4, 2.0],
      [9.2, 0.8],
      [8.8, -0.2],
    ],
    0.5,
    t
  );
  for (const ex of [6.3, 7.7]) {
    a.E(ex, 2.8, 0.38, 0.3, e);
    a.dot(ex - 0.1, 2.7, '#ffffff');
  }
  a.P(
    [
      [5.8, 3.8],
      [8.2, 3.8],
      [7.6, 4.6],
      [6.4, 4.6],
    ],
    '#1b1012'
  );
  for (const x of [6.2, 7, 7.8])
    a.P(
      [
        [x - 0.25, 3.8],
        [x, 4.4],
        [x + 0.25, 3.8],
      ],
      t
    );
};

// #endregion
// #region Moon Moth: broad pale wings with eye-spots
/* Moon Moth: broad pale wings with eye-spots */
MON_ART.n_moth = (a, C, sh) => {
  const s0 = C('a'),
    W = C('W'),
    w = C('w'),
    s = C('s'),
    b = C('b'),
    e = C('e');
  const wing = m => {
    const X = x => 7 + m * x;
    a.P(
      [
        [X(0.8), 2.6],
        [X(3), 1.8],
        [X(5.6), 1.6],
        [X(7.2), 2.6],
        [X(7), 4.6],
        [X(5.4), 5.6],
        [X(3), 5.2],
        [X(1), 4.4],
      ],
      W
    );
    a.P(
      [
        [X(1), 2.9],
        [X(3), 2.2],
        [X(5.4), 2.0],
        [X(6.6), 2.8],
        [X(6.4), 4.4],
        [X(5), 5.0],
        [X(3), 4.8],
        [X(1.2), 4.2],
      ],
      w
    );
    a.P(
      [
        [X(0.8), 5],
        [X(3), 5.4],
        [X(4.6), 6.4],
        [X(3.6), 7.6],
        [X(1.4), 7.4],
        [X(0.8), 6.4],
      ],
      W
    );
    a.P(
      [
        [X(1), 5.4],
        [X(2.8), 5.8],
        [X(3.8), 6.6],
        [X(3), 7.2],
        [X(1.4), 7.0],
      ],
      w
    );
    a.E(X(4.4), 3.4, 1.0, 0.9, s);
    a.E(X(4.4), 3.4, 0.5, 0.45, b);
    a.E(X(4.3), 3.3, 0.18, 0.18, '#ffffff');
    a.E(X(2.2), 6.4, 0.5, 0.45, s);
    a.B(
      [
        [X(1.4), 3.2],
        [X(3.6), 2.6],
        [X(6), 3],
      ],
      0.2,
      W
    );
  };
  wing(-1);
  wing(1);
  a.E(7, 5, 0.9, 3.4, b);
  a.E(7, 4.4, 0.6, 1.6, sh(b, 0.2));
  for (const y of [6, 6.8, 7.6])
    a.L(
      [
        [6.2, y],
        [7.8, y],
      ],
      0.2,
      sh(b, -0.25)
    );
  a.E(7, 2.2, 0.9, 0.8, b);
  a.E(6.5, 2.2, 0.3, 0.3, e);
  a.E(7.5, 2.2, 0.3, 0.3, e);
  a.B(
    [
      [6.6, 1.6],
      [5.2, 0.6],
      [3.6, 0],
    ],
    0.25,
    s0
  );
  a.B(
    [
      [7.4, 1.6],
      [8.8, 0.6],
      [10.4, 0],
    ],
    0.25,
    s0
  );
  for (const x of [4.4, 9.6]) a.E(x, 0.3, 0.5, 0.25, s0);
};

// #endregion
// #region Bough Hawk: a swooping hawk, talons out
/* Bough Hawk: a swooping hawk, talons out */
MON_ART.skhawk = (a, C, sh) => {
  const b = C('b'),
    B = C('B'),
    w = C('w'),
    e = C('e'),
    y = C('y');
  const wing = m => {
    const X = x => 7 + m * x;
    a.P(
      [
        [X(1.2), 3.6],
        [X(3), 2.6],
        [X(5), 1.2],
        [X(7), -0.2],
        [X(6.6), 1.6],
        [X(6), 2.4],
        [X(4.4), 3.6],
        [X(2.4), 4.8],
        [X(1.2), 5],
      ],
      B
    );
    a.P(
      [
        [X(1.4), 3.8],
        [X(3.2), 2.9],
        [X(5), 1.8],
        [X(6.2), 1.0],
        [X(5.4), 2.4],
        [X(4), 3.4],
        [X(1.6), 4.4],
      ],
      b
    );
    for (let i = 0; i < 4; i++)
      a.L(
        [
          [X(3.6 + i * 0.8), 2.2 - i * 0.4],
          [X(4 + i * 0.8), 3.6 - i * 0.6],
        ],
        0.2,
        B
      );
  };
  wing(-1);
  wing(1);
  a.L(
    [
      [6.6, 6.6],
      [6.4, 7.6],
    ],
    0.4,
    y
  );
  a.L(
    [
      [7.4, 6.6],
      [7.6, 7.6],
    ],
    0.4,
    y
  );
  for (const x of [6.4, 7.6])
    for (const d of [-0.5, 0, 0.5])
      a.L(
        [
          [x, 7.6],
          [x + d, 8.6],
        ],
        0.25,
        y
      );
  a.E(7, 5, 1.6, 2.2, B);
  a.E(7, 4.8, 1.4, 2.0, w);
  for (const yy of [4.6, 5.4, 6.2])
    a.B(
      [
        [6.4, yy],
        [7, yy + 0.3],
        [7.6, yy],
      ],
      0.2,
      sh(b, 0.2)
    );
  a.E(7, 2.6, 1.3, 1.2, b);
  a.E(7, 3.0, 0.9, 0.7, w);
  a.E(6.4, 2.5, 0.3, 0.3, e);
  a.E(7.6, 2.5, 0.3, 0.3, e);
  a.dot(6.3, 2.4, '#ffffff');
  a.P(
    [
      [6.6, 3.0],
      [7, 4.0],
      [7.4, 3.0],
    ],
    y
  );
  a.L(
    [
      [5.8, 2.0],
      [6.8, 2.3],
    ],
    0.25,
    B
  );
  a.L(
    [
      [8.2, 2.0],
      [7.2, 2.3],
    ],
    0.25,
    B
  );
};

// #endregion
// #region Hollow Owl: round, ruffled, with lamp-gold eyes
/* Hollow Owl: round, ruffled, with lamp-gold eyes */
MON_ART.skowl = (a, C, sh) => {
  const o = C('o'),
    O = C('O'),
    w = C('w'),
    y = C('y'),
    e = C('e'),
    k = C('k');
  a.E(5, 5, 4.6, 3.8, O);
  a.E(5, 4.9, 4.3, 3.5, o);
  a.E(5, 6.4, 2.8, 1.8, w);
  for (let r = 0; r < 3; r++)
    for (let i = 0; i < 3; i++)
      a.B(
        [
          [3.6 + i * 1, 5.4 + r * 0.7],
          [4.1 + i * 1, 5.8 + r * 0.7],
          [4.6 + i * 1, 5.4 + r * 0.7],
        ],
        0.2,
        sh(o, -0.1)
      );
  a.P(
    [
      [0.4, 1.2],
      [0, -0.2],
      [1.8, 0.8],
    ],
    O
  );
  a.P(
    [
      [9.6, 1.2],
      [10, -0.2],
      [8.2, 0.8],
    ],
    O
  );
  a.E(1.2, 5.6, 1.0, 2.4, O);
  a.E(8.8, 5.6, 1.0, 2.4, O);
  for (const ex of [3.0, 7.0]) {
    a.E(ex, 2.8, 1.6, 1.5, y);
    a.E(ex, 2.8, 1.2, 1.1, sh(y, 0.2));
    a.E(ex, 2.9, 0.6, 0.6, e);
    a.dot(ex - 0.3, 2.6, '#ffffff');
  }
  a.P(
    [
      [4.5, 3.8],
      [5, 5],
      [5.5, 3.8],
    ],
    k
  );
  a.L(
    [
      [1.4, 1.6],
      [4.4, 2.0],
    ],
    0.3,
    O
  );
  a.L(
    [
      [8.6, 1.6],
      [5.6, 2.0],
    ],
    0.3,
    O
  );
  for (const x of [3.8, 6.2])
    for (const d of [-0.4, 0, 0.4])
      a.L(
        [
          [x, 8.2],
          [x + d, 8.9],
        ],
        0.25,
        k
      );
};

// #endregion
// #region Sky Roc: a giant golden-crested bird of prey
/* Sky Roc: a giant golden-crested bird of prey */
MON_ART.skroc = (a, C, sh) => {
  const r = C('r'),
    R = C('R'),
    w = C('w'),
    e = C('e'),
    y = C('y'),
    c = C('c');
  const wing = m => {
    const X = x => 8 + m * x;
    a.P(
      [
        [X(1.2), 3.4],
        [X(3.4), 2.4],
        [X(5.6), 1.0],
        [X(8), -0.2],
        [X(7.6), 1.6],
        [X(7), 2.4],
        [X(6.8), 3.6],
        [X(5), 4.4],
        [X(3), 5.6],
        [X(1.4), 5.6],
      ],
      R
    );
    a.P(
      [
        [X(1.4), 3.6],
        [X(3.6), 2.8],
        [X(5.6), 1.6],
        [X(7.2), 0.8],
        [X(6.4), 2.4],
        [X(5), 3.8],
        [X(3), 4.8],
        [X(1.6), 5],
      ],
      r
    );
    for (let i = 0; i < 5; i++)
      a.L(
        [
          [X(3.2 + i * 0.9), 2.6 - i * 0.4],
          [X(3.6 + i * 0.9), 4.4 - i * 0.5],
        ],
        0.22,
        R
      );
    a.E(X(3.2), 3.4, 1.4, 0.4, sh(r, 0.2), m * -0.5);
  };
  wing(-1);
  wing(1);
  a.L(
    [
      [7.2, 7.2],
      [7, 8.2],
    ],
    0.5,
    y
  );
  a.L(
    [
      [8.8, 7.2],
      [9, 8.2],
    ],
    0.5,
    y
  );
  for (const x of [7, 9])
    for (const d of [-0.6, 0, 0.6])
      a.L(
        [
          [x, 8.2],
          [x + d, 9],
        ],
        0.3,
        y
      );
  a.E(8, 5.2, 2.0, 2.4, R);
  a.E(8, 5.0, 1.8, 2.2, c);
  for (const yy of [4.4, 5.2, 6.0, 6.8])
    a.B(
      [
        [7.2, yy],
        [8, yy + 0.35],
        [8.8, yy],
      ],
      0.22,
      sh(c, -0.2)
    );
  a.E(8, 2.6, 1.5, 1.3, c);
  a.P(
    [
      [6.6, 1.6],
      [6.2, 0],
      [7.4, 1.2],
      [8, -0.4],
      [8.6, 1.2],
      [9.8, 0],
      [9.4, 1.6],
    ],
    y
  );
  a.E(7.4, 2.5, 0.35, 0.35, e);
  a.E(8.6, 2.5, 0.35, 0.35, e);
  a.dot(7.3, 2.4, '#ffffff');
  a.P(
    [
      [7.4, 3.0],
      [8, 4.4],
      [8.6, 3.0],
    ],
    y
  );
  a.L(
    [
      [7.8, 3.2],
      [8, 4.2],
    ],
    0.15,
    sh(y, -0.3)
  );
};
// #endregion
