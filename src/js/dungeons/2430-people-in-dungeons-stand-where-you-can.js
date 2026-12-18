/* v3.208.2: people in dungeons stand where you can see them — anyone tucked behind a wall steps out to the nearest open floor */
hook(
  'dunBuild',
  'v3.207: v3.208.2: people in dungeons stand where you…',
  db =>
    function () {
      db.apply(this, arguments);
      try {
        const cnt = {};
        for (const r of CASTLE) for (const ch of r) if (!DUN_UP[ch]) cnt[ch] = (cnt[ch] || 0) + 1;
        const floor = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
        const plain = (x, y) => y >= 0 && y < CH && x >= 0 && x < CW && CASTLE[y][x] === floor,
          open = (x, y) =>
            [
              [1, 0],
              [0, 1],
              [1, 1],
              [2, 1],
              [1, 2],
              [2, 2],
            ].every(([dx, dy]) => {
              const X = x + dx,
                Y = y + dy;
              return Y >= CH || X >= CW || !DUN_UP[CASTLE[Y][X]];
            });
        const hx = Math.floor(S.cpos.x / CT),
          hy = Math.floor(S.cpos.y / CT);
        for (const q of NPCS) {
          if (q.mon || !q.spr || q._seenSpot || open(q.x, q.y)) {
            q._seenSpot = 1;
            continue;
          }
          const seen = new Set([q.x + ',' + q.y]),
            Q = [[q.x, q.y]];
          let best = null;
          while (Q.length) {
            const [x, y] = Q.shift();
            if (
              plain(x, y) &&
              open(x, y) &&
              !(x === hx && y === hy) &&
              !NPCS.some(o => o !== q && o.x === x && o.y === y)
            ) {
              best = [x, y];
              break;
            }
            for (const [dx, dy] of [
              [1, 0],
              [-1, 0],
              [0, 1],
              [0, -1],
            ]) {
              const X = x + dx,
                Y = y + dy,
                k = X + ',' + Y;
              if (seen.has(k) || Y < 0 || Y >= CH || X < 0 || X >= CW || DUN_UP[CASTLE[Y][X]]) continue;
              seen.add(k);
              Q.push([X, Y]);
            }
          }
          if (best) {
            q.x = best[0];
            q.y = best[1];
          }
          q._seenSpot = 1;
        }
      } catch (e) {
        errNote(e, 117);
      }
    }
);
