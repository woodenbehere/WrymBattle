/* v3.113: St. Joseph holding the Christ Child, in a white lily garden, mirroring Mary and her roses on the other side of the church door */
const LILY_BEDS = [
    [24, 15],
    [22, 15],
    [22, 14],
  ],
  JOSEPH_AT = [23, 15];
{
  const b2 = MAPS.coralhaven.build;
  MAPS.coralhaven.build = function () {
    const g = b2.call(this);
    for (const [x, y] of [...LILY_BEDS, JOSEPH_AT]) g[y][x] = '`';
    return g;
  };
}
function lilyGardenArt(c) {
  const f = (col, x, y, w = 1, h = 1) => {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
    },
    T = CT;
  for (const [tx, ty] of [...LILY_BEDS, JOSEPH_AT]) {
    const X = tx * T,
      Y = ty * T;
    f('#5aa848', X, Y, T, T);
    f('#7a5a3a', X, Y + T - 3, T, 3);
    f('#9a7a52', X, Y + T - 3, T, 1);
    f('#6a4a2a', X, Y + 3, T, 10);
  }
  const lily = (X, Y) => {
    f('#ffffff', X, Y, 3, 2);
    f('#e8ecf0', X, Y + 1, 1, 1);
    f('#ffffff', X + 1, Y - 1, 1, 1);
    f('#ffe14a', X + 1, Y + 1, 1, 1);
    f('#f0f4e0', X + 1, Y + 2, 1, 1);
  };
  const bed = (X, Y, s) => {
    /* strap leaves */ f('#2a6a2a', X + 1, Y + 6, 14, 7);
    f('#3a8a34', X + 2, Y + 5, 12, 7);
    for (const [x, y, hh] of [
      [2, 4, 7],
      [5, 2, 9],
      [8, 3, 8],
      [11, 2, 9],
      [13, 4, 7],
    ]) {
      f('#4aa040', X + x, Y + y, 1, hh);
      f('#2a6a2a', X + x + 1, Y + y + 2, 1, hh - 2);
    }
    const fl = [
      [1, 4],
      [6, 2],
      [11, 3],
      [3, 8],
      [9, 7],
      [12, 9],
      [6, 10],
    ];
    fl.forEach(([x, y], i) => {
      if ((i + s) % 7 === 6) {
        f('#d8f0c0', X + x + 1, Y + y, 1, 2);
        return;
      }
      lily(X + x, Y + y);
    });
  };
  for (const [tx, ty] of LILY_BEDS) bed(tx * T, ty * T, tx + ty);
  const X = JOSEPH_AT[0] * T,
    Y = JOSEPH_AT[1] * T;
  /* a lily at each side of the pedestal, like Mary's roses */
  f('#2a6a2a', X, Y + 7, 4, 6);
  lily(X + 1, Y + 8);
  f('#2a6a2a', X + 12, Y + 7, 4, 6);
  lily(X + 12, Y + 9);
  f('#8a8a9a', X + 3, Y + 9, 10, 4);
  f('#b8b8c8', X + 3, Y + 9, 10, 1);
  f('#6a6a7a', X + 2, Y + 12, 12, 1);
  const jx = X + 4,
    jy = Y - 10;
  /* halo */ f('#ffd34a', jx + 1, jy - 2, 4, 1);
  f('#ffd34a', jx, jy - 1, 1, 1);
  f('#ffd34a', jx + 5, jy - 1, 1, 1);
  /* head, hair and beard */ f('#f4f0e6', jx + 1, jy, 4, 4);
  f('#8a6a44', jx + 1, jy, 4, 1);
  f('#eac8a8', jx + 2, jy + 1, 2, 2);
  f('#8a6a44', jx + 1, jy + 3, 4, 2);
  f('#a8845a', jx + 2, jy + 4, 2, 1);
  /* robe and brown mantle */ f('#f4f0e6', jx + 1, jy + 5, 4, 13);
  f('#e0dcd0', jx + 3, jy + 10, 1, 8);
  f('#8a6a3a', jx, jy + 5, 1, 13);
  f('#8a6a3a', jx + 1, jy + 5, 1, 4);
  f('#a8845a', jx, jy + 5, 1, 1);
  f('#6a8a5a', jx + 2, jy + 12, 1, 5);
  f('#8a6a3a', jx + 1, jy + 17, 4, 1);
  f('#5a3a1a', jx + 2, jy + 18, 2, 1);
  /* the lily staff in his right hand */ f('#c8a060', jx - 1, jy + 1, 1, 15);
  f('#eac8a8', jx - 1, jy + 8, 1, 1);
  lily(jx - 2, jy - 1);
  f('#4aa040', jx, jy + 2, 1, 1);
  /* the Christ Child on his left arm */ f('#ffd34a', jx + 5, jy + 3, 3, 1);
  f('#ffd34a', jx + 4, jy + 4, 1, 1);
  f('#ffd34a', jx + 8, jy + 4, 1, 1);
  f('#c89a5a', jx + 5, jy + 4, 3, 1);
  f('#eac8a8', jx + 5, jy + 5, 3, 2);
  f('#ffffff', jx + 5, jy + 7, 3, 4);
  f('#eac8a8', jx + 8, jy + 7, 1, 1);
  f('#e8e8f0', jx + 5, jy + 10, 3, 1);
  f('#eac8a8', jx + 5, jy + 11, 1, 1);
  /* Joseph's arm cradling him */ f('#8a6a3a', jx + 4, jy + 9, 4, 2);
  f('#eac8a8', jx + 7, jy + 9, 1, 1);
}
hook(
  'drawOverlays',
  'v3.120: v3.113: St. Joseph holding the Christ Child, in…',
  dov7 =>
    function (c) {
      dov7(c);
      if (IM && IM.id === 'coralhaven') lilyGardenArt(c);
    }
);
MAPS.coralhaven.npcs.push({
  x: JOSEPH_AT[0],
  y: JOSEPH_AT[1],
  mon: 'blank',
  talk: () => [
    'A white statue of St. Joseph stands among the lilies, holding the Christ Child in the crook of his arm.',
    'In his other hand is a staff that has burst into a white lily. Someone keeps the garden weeded and watered.',
  ],
});
