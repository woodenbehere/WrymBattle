/* v3.165: Bobby's own portrait, drawn like the party's (used at the chess board) */
let BOBBY_PORT = null;
function drawBobbyPortrait() {
  if (BOBBY_PORT) return BOBBY_PORT;
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const x = c.getContext('2d');
  const R = (X, Y, W, H, col) => {
      x.fillStyle = col;
      x.fillRect(X, Y, W, H);
    },
    D = (X, Y, col) => R(X, Y, 1, 1, col);
  const skin = '#d8a070',
    sk2 = pShade(skin, -0.18),
    sk3 = pShade(skin, -0.32),
    skL = pShade(skin, 0.2),
    ink = '#1b1012',
    hair = '#1c1a20',
    hd = '#0e0c10',
    hl = '#3a3640',
    grey = '#8a8890';
  R(0, 0, 32, 32, '#3a2c1e');
  R(1, 1, 30, 30, '#4a3826');
  R(3, 3, 26, 26, '#56422c');
  R(6, 6, 20, 20, '#604a32'); /* a warm lamplit backdrop */
  /* flannel shirt and overalls */
  for (let y = 23; y < 32; y++) {
    const w = Math.min(30, (17 + (y - 23) * 2.2) | 0),
      x0 = 16 - (w >> 1);
    R(x0, y, w, 1, '#b8423a');
    R(x0, y, 2, 1, '#7a2a24');
    R(x0 + w - 3, y, 3, 1, '#7a2a24');
    for (let k = x0 + 1; k < x0 + w; k += 4) D(k, y, '#8a2e28');
    if (y % 3 === 0) R(x0, y, w, 1, '#9a3630');
  }
  R(10, 24, 3, 8, '#3a5a8a');
  R(19, 24, 3, 8, '#3a5a8a');
  R(10, 24, 3, 1, '#5a7aaa');
  R(19, 24, 3, 1, '#5a7aaa');
  D(11, 27, '#d8c070');
  D(20, 27, '#d8c070');
  R(9, 29, 14, 3, '#3a5a8a');
  R(9, 29, 14, 1, '#5a7aaa');
  R(13, 21, 6, 3, '#e8e0c8');
  D(15, 23, '#c8c0a8'); /* collar */
  R(13, 19, 6, 4, sk2);
  R(13, 19, 6, 1, sk3);
  /* a weathered, friendly face */
  R(10, 7, 12, 13, skin);
  R(11, 6, 10, 1, skin);
  R(9, 9, 1, 8, skin);
  R(22, 9, 1, 8, skin);
  R(11, 20, 10, 1, skin);
  R(12, 21, 8, 1, sk2);
  R(20, 9, 2, 10, sk2);
  R(19, 18, 2, 2, sk2);
  R(10, 8, 2, 4, skL);
  R(8, 12, 1, 4, skin);
  R(23, 12, 1, 4, sk2);
  D(8, 13, sk2);
  D(23, 13, sk3);
  R(11, 13, 3, 1, ink);
  R(18, 13, 3, 1, ink);
  D(12, 14, ink);
  D(19, 14, ink);
  D(11, 14, '#f4f0ea');
  D(20, 14, '#f4f0ea'); /* smiling, crinkled eyes */
  D(10, 14, sk3);
  D(10, 15, sk3);
  D(21, 14, sk3);
  D(21, 15, sk3); /* crow's feet */
  R(11, 11, 3, 1, hair);
  R(18, 11, 3, 1, hair);
  R(13, 8, 6, 1, sk2); /* brows and a creased forehead */
  R(15, 15, 2, 3, sk2);
  D(17, 17, sk3);
  D(14, 17, sk3);
  R(12, 18, 8, 1, hair);
  R(11, 19, 2, 1, hair);
  R(19, 19, 2, 1, hair);
  R(13, 18, 6, 1, hl); /* bushy black mustache */
  R(14, 20, 4, 1, '#8a3a2a');
  for (const [sx, sy] of [
    [11, 19],
    [12, 20],
    [19, 20],
    [20, 19],
    [14, 21],
    [17, 21],
    [10, 17],
    [21, 17],
  ])
    D(sx, sy, pShade(skin, -0.24)); /* stubble */
  D(11, 16, '#d8806a');
  D(20, 16, '#c8705a');
  /* black hair, a touch of grey at the temples */
  R(9, 3, 14, 5, hair);
  R(8, 5, 2, 6, hair);
  R(22, 5, 2, 6, hd);
  R(10, 7, 4, 2, hair);
  R(18, 7, 4, 2, hd);
  R(14, 7, 4, 1, hair);
  R(11, 3, 9, 1, hl);
  R(9, 4, 4, 1, hl);
  D(16, 5, hl);
  D(19, 4, hl);
  R(8, 10, 2, 3, grey);
  R(22, 10, 2, 3, pShade(grey, -0.2));
  D(9, 9, grey);
  x.fillStyle = '#14100a';
  x.fillRect(0, 0, 32, 1);
  x.fillRect(0, 31, 32, 1);
  x.fillRect(0, 0, 1, 32);
  x.fillRect(31, 0, 1, 32);
  return (BOBBY_PORT = c.toDataURL());
}

