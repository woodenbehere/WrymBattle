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
