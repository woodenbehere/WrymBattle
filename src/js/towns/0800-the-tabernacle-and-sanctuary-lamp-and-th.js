/* ---------- v3.23: the tabernacle and sanctuary lamp, and the Coralhaven docks ---------- */
// #region the tabernacle stands against the back wall, directly behind the altar, with…
/* the tabernacle stands against the back wall, directly behind the altar, with its red lamp beside it */
{
  const cb1 = MAPS.chapel.build;
  MAPS.chapel.build = function () {
    const g = cb1.call(this);
    for (const x of [5, 6, 7]) g[2][x] = '`';
    return g;
  };
}
function tabernacleArt(c) {
  const f = (col, x, y, w = 1, h = 1) => {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
    },
    T = CT,
    X = 6 * T + 2,
    Y = 2 * T - 4;
  f('#c8bfae', 5 * T + 6, 2 * T + 10, 3 * T - 12, 4);
  f('#f4f0e6', 5 * T + 5, 2 * T + 9, 3 * T - 10, 2);
  f('#d8d0c0', 5 * T + 6, 2 * T + 11, 3 * T - 12, 1);
  f('#7a5418', X - 1, Y - 1, 14, 15);
  f('#d8a840', X, Y, 12, 13);
  f('#f2d070', X, Y, 12, 1);
  f('#f2d070', X, Y, 1, 13);
  f('#a87a28', X + 11, Y, 1, 13);
  f('#a87a28', X, Y + 12, 12, 1);
  for (let i = 0; i < 4; i++) f(i < 2 ? '#d8a840' : '#f2d070', X + 2 + i, Y - 1 - i, 8 - 2 * i, 1);
  f('#7a5418', X + 1, Y - 1, 1, 1);
  f('#7a5418', X + 10, Y - 1, 1, 1);
  f('#5a3a10', X + 4, Y - 10, 4, 7);
  f('#5a3a10', X + 3, Y - 9, 6, 3);
  f('#f2d070', X + 5, Y - 9, 2, 5);
  f('#f2d070', X + 4, Y - 8, 4, 1);
  f('#ffffff', X + 5, Y - 9, 1, 1);
  f('#b88a30', X + 2, Y + 2, 8, 9);
  f('#7a5418', X + 6, Y + 2, 1, 9);
  f('#ffe9a0', X + 3, Y + 4, 1, 2);
  f('#ffe9a0', X + 2, Y + 4, 3, 1);
  f('#ffe9a0', X + 9, Y + 4, 1, 2);
  f('#ffe9a0', X + 8, Y + 4, 3, 1);
  f('#ffffff', X + 5, Y + 7, 1, 1);
  f('#ffffff', X + 7, Y + 7, 1, 1);
  const L = 7 * T + 3,
    LY = 2 * T - 3;
  f('#a87a28', L + 2, LY + 9, 2, 6);
  f('#d8a840', L, LY + 8, 6, 2);
  f('#d8a840', L + 1, LY + 15, 4, 1);
  f('#5a0a12', L, LY, 6, 8);
  f('#b8182a', L + 1, LY + 1, 4, 7);
  f('#e83a3a', L + 1, LY + 1, 1, 6);
  f('#d8a840', L, LY, 6, 1);
}
hook(
  'drawOverlays',
  'v3.23: the tabernacle stands against the back wall…',
  dov4 =>
    function (c) {
      dov4(c);
      if (IM && IM.id === 'chapel') tabernacleArt(c);
    }
);
{
  layer('castleRender', 'chapel@5440', function (cr1) {
    cr1();
    if (!IM || IM.id !== 'chapel' || !S.camOff) return;
    const x = 7 * CT + 6 - S.camOff.x,
      y = 2 * CT - S.camOff.y,
      fl = 0.75 + 0.25 * Math.sin(S.t * 9) * Math.sin(S.t * 5.3 + 1),
      g = ctx.createRadialGradient(x, y, 1, x, y, 16);
    g.addColorStop(0, `rgba(255,80,60,${0.45 * fl})`);
    g.addColorStop(1, 'rgba(255,40,40,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 16, y - 16, 32, 32);
    ctx.fillStyle = '#ffd34a';
    ctx.fillRect(x - 1, y - 1 - (fl > 0.85 ? 1 : 0), 2, 2 + (fl > 0.85 ? 1 : 0));
    ctx.fillStyle = '#fff3c4';
    ctx.fillRect(x - 1, y, 1, 1);
  });
}
{
  const sd = CHAPEL_DAY[0],
    t0 = sd.talk;
  sd.talk = () => {
    const L = t0();
    L.splice(
      1,
      0,
      'Sister Marisol: The red lamp beside the tabernacle is never allowed to go out. It tells everyone who comes in that the Lord is present here.'
    );
    return L;
  };
}

// #endregion
// #region Coralhaven moves down to the east shore of the Coral Reach, beside a new pier
/* Coralhaven moves down to the east shore of the Coral Reach, beside a new pier */
function dockAt(tx, ty) {
  for (const D of [WORLD && WORLD.port, WORLD && WORLD.swDock])
    if (D && D.pier.some(([x, y]) => x === tx && y === ty)) return D;
  return (WORLD && WORLD.port) || null;
}
hook(
  'genWorld',
  'v3.23: Coralhaven moves down to the east shore of the…',
  gw9 =>
    function (seed, opt) {
      const Wd = gw9(seed, opt);
      try {
        const I = Wd.isles2 && Wd.isles2.sw;
        if (I) {
          const T = Wd.tiles,
            wet = t => t === T_DEEP || t === T_SHAL,
            cx = ISLES.sw.cx,
            cy = ISLES.sw.cy;
          let best = null;
          for (const k of I.set) {
            if (T[k] !== T_SAND) continue;
            const x = k % WT,
              y = (k / WT) | 0;
            for (const [dx, dy, pen] of [
              [1, 0, 0],
              [0, -1, 3],
              [0, 1, 5],
              [-1, 0, 8],
            ]) {
              const c = [1, 2, 3].map(i => [x + dx * i, y + dy * i]);
              if (
                !c.every(
                  ([X, Y]) => X > 0 && Y > 0 && X < WT - 1 && Y < HT - 1 && wet(T[Y * WT + X]) && !I.set.has(Y * WT + X)
                )
              )
                continue;
              const b = [x - dx, y - dy],
                b2 = [x - 2 * dx, y - 2 * dy];
              if (!I.set.has(b[1] * WT + b[0]) || !I.set.has(b2[1] * WT + b2[0])) continue;
              const sc = pen + (dx ? Math.abs(y - cy) : Math.abs(x - cx)) * 1.2;
              if (!best || sc < best.sc) best = { sc, x, y, dx, dy, c, b };
            }
          }
          if (best) {
            const old = I.cy * WT + I.cx;
            let [tx, ty] = best.b;
            if (best.dy === 0 && I.set.has((ty - 1) * WT + tx) && !wet(T[(ty - 1) * WT + tx])) {
              T[ty * WT + tx] = T[ty * WT + tx] === T_FOREST ? T_GRASS : T[ty * WT + tx];
              ty--;
            }
            /* v3.89: the town sits one tile up, off the boardwalk */ T[old] = T_GRASS;
            T[ty * WT + tx] = T_TOWN;
            for (const [X, Y] of [
              [tx - best.dy, ty - best.dx],
              [tx + best.dy, ty + best.dx],
            ])
              if (I.set.has(Y * WT + X) && T[Y * WT + X] === T_FOREST) T[Y * WT + X] = T_GRASS;
            I.cx = tx;
            I.cy = ty;
            const L = Wd.lands.find(l => l.id === 'coralhaven');
            if (L) {
              L.x = (tx + 0.5) * TS;
              L.y = (ty + 0.7) * TS;
              L.msg = 'Coralhaven, on the Coral Reach. Its pier reaches out into the eastern sea.';
            }
            const pier = [best.c[0], best.c[1]];
            for (const [X, Y] of pier) T[Y * WT + X] = T_PORT;
            Wd.swDock = { x: best.x, y: best.y, dir: [best.dx, best.dy], pier, wx: best.c[2][0], wy: best.c[2][1] };
            Wd.lands.push({
              id: 'cdock',
              name: 'Coralhaven Docks',
              spr: 'town',
              size: 16,
              x: (pier[0][0] + 0.5) * TS,
              y: (pier[0][1] + 0.5) * TS,
              msg: 'The Coralhaven docks. Fishing boats bob along the pier, and the town gate is just ashore.',
            });
          }
        }
      } catch (e) {
        console.warn(e);
      }
      return Wd;
    }
);
// #endregion
// #region a boardwalk from the town gate down to the pier
/* a boardwalk from the town gate down to the pier */
hook(
  'buildWorld',
  'v3.23: a boardwalk from the town gate down to the pier',
  bw9 =>
    function () {
      bw9();
      const D = WORLD.swDock;
      if (!D) return;
      const P = PAD / TS,
        [dx, dy] = D.dir;
      for (const cv of [tex, tex2]) {
        const c = cv.getContext('2d'),
          X = (D.x + P) * TS,
          Y = (D.y + P) * TS,
          f = (col, x, y, w = 1, h = 1) => {
            c.fillStyle = col;
            c.fillRect(X + x, Y + y, w, h);
          };
        if (dy === 0) {
          f('#3a2418', 0, 3, 16, 10);
          for (let x = 0; x < 16; x += 4) {
            f('#a07a48', x, 4, 3, 8);
            f('#c8985a', x, 4, 3, 1);
          }
        } else {
          f('#3a2418', 3, 0, 10, 16);
          for (let y = 0; y < 16; y += 4) {
            f('#a07a48', 4, y, 8, 3);
            f('#c8985a', 4, y, 8, 1);
          }
        }
        const bx = (D.pier[0][0] - D.x) * 16 + (dy ? 16 : 3),
          by = (D.pier[0][1] - D.y) * 16 + (dy ? 3 : 20);
        f('#2a1a10', bx, by + 3, 10, 1);
        f('#7a4a24', bx, by, 10, 3);
        f('#a8703a', bx + 1, by, 8, 1);
        f('#5a3a1e', bx + 3, by + 1, 4, 1);
        f('#c8985a', bx + 4, by - 6, 1, 6);
        f('#f0ece0', bx + 5, by - 5, 3, 4);
        f('#d8d0c0', bx + 5, by - 2, 3, 1);
      }
    }
);
// #endregion
// #region leaving Coralhaven always puts the party on the boardwalk toward the pier…
/* leaving Coralhaven always puts the party on the boardwalk toward the pier (older saves remember the old spot) */
hook(
  'leaveCastle',
  'v3.23: leaving Coralhaven always puts the party on the…',
  lc9 =>
    function () {
      const was = IM && IM.id === 'coralhaven' && !IM.parent,
        D = WORLD && WORLD.swDock,
        I = WORLD && WORLD.isles2 && WORLD.isles2.sw;
      if (was && I) {
        S.world.x = (I.cx + 0.5) * TS;
        S.world.y = (I.cy + 0.5) * TS;
      }
      const r = lc9();
      if (was && D && S.scene === 'map') {
        S.world.x = (D.x + 0.5) * TS;
        S.world.y = (D.y + 0.5) * TS;
        S.world.townLock = false;
      }
      return r;
    }
);
// #endregion
