/* v3.88: at dusk, villagers in view walk off the edge of the screen before vanishing; at dawn they're back where they started */
let wasHomeTime = null;
// #region shortest walk to any tile outside the current view (or the map's edge)
/* shortest walk to any tile outside the current view (or the map's edge) */
function exitPath(n, cx, cy, doors) {
  const offS = (x, y) => {
    const sx = x * CT + 8 - cx,
      sy = y * CT + 8 - cy;
    return sx < -12 || sx > W + 12 || sy < -12 || sy > H + 12 || x <= 0 || y <= 0 || x >= CW - 1 || y >= CH - 1;
  };
  const nearDoor = (x, y) =>
      [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].some(([dx, dy]) => {
        const X = x + dx,
          Y = y + dy;
        return CASTLE[Y] && (CASTLE[Y][X] === 'E' || (IM.doors && IM.doors[X + ',' + Y]));
      }),
    off = doors ? nearDoor : offS;
  if (!doors && !arguments[4]) {
    const r = exitPath(n, cx, cy, false, 1);
    if (r) return r;
    return exitPath(n, cx, cy, true);
  }
  const key = (x, y) => y * CW + x,
    prev = new Map([[key(n.x, n.y), null]]),
    q = [[n.x, n.y]];
  let end = null;
  while (q.length && prev.size < 4000) {
    const [x, y] = q.shift();
    if ((x !== n.x || y !== n.y) && off(x, y)) {
      end = [x, y];
      break;
    }
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const X = x + dx,
        Y = y + dy;
      if (X < 0 || Y < 0 || X >= CW || Y >= CH || prev.has(key(X, Y))) continue;
      const t = CASTLE[Y][X];
      if (
        C_BLOCK.has(t) ||
        t === 'E' ||
        (X === Math.floor(S.cpos.x / CT) && Y === Math.floor(S.cpos.y / CT)) ||
        NPCS.some(o => o !== n && o.x === X && o.y === Y && !o._leaving && (!o.when || o.when()))
      )
        continue;
      prev.set(key(X, Y), [x, y]);
      q.push([X, Y]);
    }
  }
  if (!end) return null;
  const path = [];
  let c = end;
  while (c && (c[0] !== n.x || c[1] !== n.y)) {
    path.unshift(c);
    c = prev.get(key(c[0], c[1]));
  }
  return path;
}
hook(
  'wanderNPCs',
  'v3.4: shortest walk to any tile outside the current…',
  wn2 =>
    function (dt) {
      wn2(dt);
      if (!IM || !S.camOff || !(HOME_MAPS.has(IM.id) || NPCS.some(n => n._home))) return;
      const ht = homeTime(),
        cx = S.camOff.x,
        cy = S.camOff.y;
      const onScr = n => {
        const sx = n.x * CT + 8 - cx,
          sy = n.y * CT + 8 - cy;
        return sx > -12 && sx < W + 12 && sy > -12 && sy < H + 12;
      };
      if (wasHomeTime === false && ht) {
        for (const n of NPCS) {
          if (!n._home || n._gone || n._leaving) continue;
          if (onScr(n)) {
            n._leaving = true;
            n._w0 = n.wander;
            n.wander = null;
            const sx = n.x * CT + 8 - cx,
              sy = n.y * CT + 8 - cy,
              d = [
                [-1, 0, sx],
                [1, 0, W - sx],
                [0, -1, sy],
                [0, 1, H - sy],
              ].sort((a, b) => a[2] - b[2])[0];
            n._dir = [d[0], d[1]];
            n._path = exitPath(n, cx, cy);
            n._t = rnd(0, 0.6);
          } else n._gone = true;
        }
      }
      if (!ht && wasHomeTime) {
        for (const n of NPCS) {
          if (!n._home) continue;
          if (n._gone || n._leaving) {
            n.x = n._sx;
            n.y = n._sy;
            n.ox = n.oy = 0;
            if (n._w0 !== undefined) {
              n.wander = n._w0;
              n._w0 = undefined;
            }
          }
          n._gone = false;
          n._leaving = false;
        }
      }
      wasHomeTime = ht;
      const p = S.cpos,
        ptx = Math.floor(p.x / CT),
        pty = Math.floor(p.y / CT);
      for (const n of NPCS) {
        if (!n._leaving || n.ox || n.oy || S.dlg) continue;
        if ((n._t -= dt) > 0) continue;
        if (!onScr(n)) {
          n._leaving = false;
          n._gone = true;
          continue;
        }
        const free = (tx, ty) =>
          CASTLE[ty] &&
          CASTLE[ty][tx] !== undefined &&
          !C_BLOCK.has(CASTLE[ty][tx]) &&
          CASTLE[ty][tx] !== 'E' &&
          !(tx === ptx && ty === pty) &&
          !NPCS.some(o => o !== n && o.x === tx && o.y === ty && (!o.when || o.when()));
        if (n._path && !n._path.length) {
          n._leaving = false;
          n._gone = true;
          continue;
        }
        if (n._path && n._path.length) {
          const [nx, ny] = n._path[0];
          if (free(nx, ny)) {
            n._path.shift();
            const dx = nx - n.x,
              dy = ny - n.y;
            n.x = nx;
            n.y = ny;
            n.ox = -dx * CT;
            n.oy = -dy * CT;
            if (dx) n.face = dx;
            n._t = 0.05;
            continue;
          }
          n._t = 0.25;
          if ((n._wait = (n._wait || 0) + 1) > 6) {
            n._wait = 0;
            n._path = exitPath(n, S.camOff.x, S.camOff.y);
            if (!n._path) {
              n._leaving = false;
              n._gone = true;
            }
          }
          continue;
        }
        let [dx, dy] = n._dir;
        if (!free(n.x + dx, n.y + dy)) {
          const side = pick([
            [dy, dx],
            [-dy, -dx],
          ]);
          if (free(n.x + side[0], n.y + side[1])) [dx, dy] = side;
          else if (free(n.x - side[0], n.y - side[1])) [dx, dy] = [-side[0], -side[1]];
          else {
            n._stuck = (n._stuck || 0) + 1;
            if (n._stuck > 12) {
              n._leaving = false;
              n._gone = true;
            }
            n._t = 0.3;
            continue;
          }
        }
        n.x += dx;
        n.y += dy;
        n.ox = -dx * CT;
        n.oy = -dy * CT;
        if (dx) n.face = dx;
        n._t = 0.05;
        if (n.x <= 0 || n.y <= 0 || n.x >= CW - 1 || n.y >= CH - 1) {
          n._leaving = false;
          n._gone = true;
        }
      }
    }
);
hook(
  'enterInterior',
  'v3.4: shortest walk to any tile outside the current…',
  ei7 =>
    function (id, pos) {
      wasHomeTime = null;
      const r = ei7(id, pos);
      for (const n of NPCS) {
        if (!n._home) continue;
        if (n._leaving || n._gone) {
          n.x = n._sx;
          n.y = n._sy;
          n.ox = n.oy = 0;
          if (n._w0 !== undefined) {
            n.wander = n._w0;
            n._w0 = undefined;
          }
        }
        n._leaving = false;
        n._gone = homeTime();
      }
      return r;
    }
);
{
  layer('tickClock', 'castle@3810', function (tc1, dt) {
    const was = homeTime();
    tc1(dt);
    if (!was && homeTime() && S.scene === 'castle' && IM && HOME_MAPS.has(IM.id) && !S.flags.solo) {
      say('Dusk settles in. Shutters close and the townsfolk head home.');
    }
  });
}

// #endregion
// #region the thieves' sign at the guild door
/* the thieves' sign at the guild door */
const SIGNS = [
  'Tug the left ear',
  'Tap the nose twice',
  'Thumb over the shoulder',
  'Two fingers to the heart',
  'Rub the chin',
  'Tip of the hat',
];
async function thiefSign() {
  const f = S.flags;
  await sleep(250);
  if (!f.tsign) {
    const a = shuffled(SIGNS).slice(0, 3);
    f.tsign = a;
    saveGame();
    showDialog([
      'Doorman: Hold it. New blood? I’ll show you once, so watch close.',
      `Doorman: ${a[0]}. Then ${a[1].toLowerCase()}. Then ${a[2].toLowerCase()}.`,
      'Doorman: Make the sign at any guild door, every time. Get it wrong and you’re out on your ear.',
      '(Vesh commits the thieves’ sign to memory. It’s noted in the Journal too.)',
    ]);
    return;
  }
  for (let i = 0; i < 3; i++) {
    const opts = shuffled(SIGNS).slice(0, 4);
    if (!opts.includes(f.tsign[i])) opts[Math.floor(Math.random() * 4)] = f.tsign[i];
    const c = await askChoice(
      i === 0
        ? 'A doorman blocks the stairs. “Sign.” Vesh makes the first gesture…'
        : `…then the ${i === 1 ? 'second' : 'third'}…`,
      opts
    );
    if (opts[c] !== f.tsign[i]) {
      if (IM && IM.id.startsWith('tg_')) leaveCastle();
      showDialog(['Doorman: That’s not the sign. Out!', '(Vesh is shoved back up through the trapdoor.)']);
      return;
    }
  }
  say('The doorman nods and steps aside.');
}

// #endregion
// #region the boat ties up beside the pier, not on top of it
/* the boat ties up beside the pier, not on top of it */
hook(
  'placeBoat',
  'v3.4: the boat ties up beside the pier, not on top of it',
  pb0 =>
    function () {
      pb0();
      const P = WORLD.port,
        bt = S.flags.boat;
      if (!P || !bt) return;
      const [ex, ey] = P.pier[1],
        [dx, dy] = P.dir;
      for (const [sx, sy] of [
        [dy, dx],
        [-dy, -dx],
      ]) {
        const X = ex + sx,
          Y = ey + sy,
          t = WORLD.at(X, Y);
        if (t === T_DEEP || t === T_SHAL) {
          bt.x = (X + 0.5) * TS;
          bt.y = (Y + 0.5) * TS;
          bt.flip = dx < 0;
          break;
        }
      }
      S.flags.dockV = 3;
    }
);

// #endregion
// #region fish bite more in rain and under a full moon
/* fish bite more in rain and under a full moon */
const fishBoost = () => (wxRainy() ? 1 : 0) + (isNight() && Math.abs(moonIx() - 7) <= 1 ? 1 : 0);
function fishSky() {
  const n = isNight(),
    t = wxType();
  if (n) return t === 'clear' ? ['#0a0e2a', '#2a3a6a'] : ['#1a1c2a', '#3a3e52'];
  if (t === 'storm') return ['#3a3e52', '#7a7e92'];
  if (t === 'rain') return ['#5a6278', '#9aa2b8'];
  if (t === 'cloudy') return ['#7a8ab0', '#c8d0e0'];
  return ['#4a7ad0', '#bfe0f8'];
}

// #endregion
// #region full view on the world map
/* full view on the world map */
const bigX = document.createElement('button');
bigX.type = 'button';
bigX.className = 'btn sm bigx';
bigX.textContent = '✕ Menu';
bigX.hidden = true;
stage.appendChild(bigX);
function setZoom(z) {
  z = z || 1;
  if ((S.zoom || 1) === z && cv.width === W * z) return;
  S.zoom = z;
  cv.width = Math.round(W * z);
  cv.height = Math.round(H * z);
  ctx.imageSmoothingEnabled = false;
}
// #endregion
