/* ---------- v3.4: batch of fixes and small features ---------- */
// #region screen shake inside the canvas (the old CSS shake moved the whole frame and…
/* screen shake inside the canvas (the old CSS shake moved the whole frame and showed a black edge) */
shake = function () {
  if (reduce) return;
  S.shk = performance.now();
};
function shakeBegin() {
  if (!S.shk) return false;
  const e = performance.now() - S.shk;
  if (e > 450) {
    S.shk = 0;
    return false;
  }
  const p = e / 450,
    a = 3 * (1 - p);
  ctx.save();
  ctx.translate(W / 2 + Math.sin(p * 40) * a, H / 2 + Math.cos(p * 33) * a * 0.7);
  ctx.scale(1.05, 1.05);
  ctx.translate(-W / 2, -H / 2);
  return true;
}

// #endregion
// #region the sky window: the sun rises and sets along an arc; at night the moon…
/* the sky window: the sun rises and sets along an arc; at night the moon crosses it, showing its phase */
drawSkyHud = function () {
  const x0 = 4,
    y0 = SKY_Y,
    w = 36,
    h = 18,
    m = clockMin(),
    night = isNight();
  let top, bot;
  if (night) {
    top = '#0a0e2a';
    bot = '#1e2450';
  } else if (m < 7 * 60) {
    const k = (m - 5 * 60) / 120;
    top = tintHex('#1e2450', '#4a7ad0', k);
    bot = tintHex('#5a3a6a', '#ffb070', k);
  } else if (m >= 18 * 60) {
    const k = (m - 18 * 60) / 120;
    top = tintHex('#4a7ad0', '#1e2450', k);
    bot = tintHex('#ffb070', '#5a3a6a', k);
  } else {
    top = '#4a8ae0';
    bot = '#a8d8f8';
  }
  const g = ctx.createLinearGradient(0, y0, 0, y0 + h);
  g.addColorStop(0, top);
  g.addColorStop(1, bot);
  ctx.fillStyle = g;
  ctx.fillRect(x0, y0, w, h);
  if (night) {
    ctx.fillStyle = '#ffffff';
    for (const [a, b] of [
      [3, 3],
      [11, 6],
      [20, 2],
      [29, 5],
      [33, 10],
      [7, 11],
      [25, 12],
    ])
      if ((Math.floor(S.t * 1.3) + a) % 7) ctx.fillRect(x0 + a, y0 + b, 1, 1);
  }
  const t = night ? ((m - 20 * 60 + 1440) % 1440) / (9 * 60) : (m - 5 * 60) / (15 * 60),
    cx = Math.round(x0 + 3 + t * (w - 6)),
    cy = Math.round(y0 + h - 3 - Math.sin(t * Math.PI) * (h - 7));
  if (!night) {
    ctx.fillStyle = 'rgba(255,211,74,.35)';
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#ffd34a';
    ctx.beginPath();
    ctx.arc(cx, cy, 3, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.fillRect(cx - 1, cy - 1, 2, 2);
  } else {
    const p = (moonIx() + 0.5) / 15,
      r = 4,
      bl = bloodTonight();
    for (let y = -r; y <= r; y++) {
      const hw = Math.sqrt(Math.max(0, r * r - y * y));
      for (let x = -r; x <= r; x++) {
        if (x * x + y * y > r * r + 1) continue;
        const c = Math.cos(p * 6.283) * hw,
          lit = p < 0.5 ? x > c : x < -c;
        ctx.fillStyle = lit
          ? bl
            ? (x + y) % 5 === 0
              ? '#b81c24'
              : '#e8403a'
            : (x + y) % 5 === 0
              ? '#d8d4b8'
              : '#f0ecd0'
          : '#2a2a3e';
        ctx.fillRect(cx + x, cy + y, 1, 1);
      }
    }
  }
  ctx.fillStyle = night ? '#141826' : '#2a5a2a';
  ctx.fillRect(x0, y0 + h - 2, w, 2);
  ctx.strokeStyle = 'rgba(232,232,240,.45)';
  ctx.strokeRect(x0 + 0.5, y0 + 0.5, w - 1, h - 1);
};

// #endregion
// #region resting: until morning or nightfall, never under a Blood Moon
/* resting: until morning or nightfall, never under a Blood Moon */
function toNightfall() {
  S.flags.clock = 20 * 60;
}
async function restWhen(what) {
  if ((bloodTonight() && clockMin() >= 18 * 60) || isBloodMoon()) {
    say('No one can sleep under a Blood Moon. The dead are restless, and so is everyone else.');
    return null;
  }
  if (isNight()) return 'morning';
  const c = await askChoice(`${what} Sleep until…`, ['Morning', 'Nightfall', 'Not now']);
  return c === 0 ? 'morning' : c === 1 ? 'night' : null;
}

// #endregion
// #region shops keep daylight hours
/* shops keep daylight hours */
const NIGHT_SHOPS = new Set(['aurora', 'tguild']);
const shopsShut = () => {
  const m = clockMin();
  return m >= 19 * 60 || m < 6 * 60;
};
hook(
  'openShop',
  'v3.4: shops keep daylight hours',
  os0 =>
    function (id) {
      if (shopsShut() && !NIGHT_SHOPS.has(id)) {
        say(`${SHOPS[id].name}: Closed for the night. We open at dawn.`);
        return;
      }
      return os0(id);
    }
);

// #endregion
// #region villagers head home at dusk
/* villagers head home at dusk */
const HOME_MAPS = new Set(['village', 'town', 'highmere', 'ironhold']);
const homeTime = () => {
  const m = clockMin();
  return m >= 19 * 60 || m < 6 * 60;
};
function villagersHome() {
  if (!IM || !HOME_MAPS.has(IM.id) || S.flags.solo) return;
  for (const n of NPCS) {
    if (n._home || n.guard || n.ship || n.mon || /guard/.test(n.spr || '')) continue;
    n._home = true;
    n._sx = n.x;
    n._sy = n.y;
    n._gone = homeTime();
    const w0 = n.when;
    n.when = () => (!homeTime() || n._leaving) && (!w0 || w0());
  }
}
hook(
  'enterInterior',
  'v3.4: villagers head home at dusk',
  ei0 =>
    function (id, pos) {
      const from = IM && S.scene === 'castle' ? IM.id : null;
      const r = ei0(id, pos);
      villagersHome();
      if (id.startsWith('tg_') && !(from && from.startsWith('tg_'))) thiefSign();
      return r;
    }
);
let duskSaid = -1;
// #endregion
// #region v3.88: at dusk, villagers in view walk off the edge of the screen before…
/* v3.88: at dusk, villagers in view walk off the edge of the screen before vanishing; at dawn they're back where they started */
let wasHomeTime = null;
// #endregion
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
    const a = SIGNS.slice()
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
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
    const opts = SIGNS.slice()
      .sort(() => Math.random() - 0.5)
      .slice(0, 4);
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
hook(
  'fishRender',
  'v3.4: fish bite more in rain and under a full moon',
  fr0 =>
    function (dt) {
      fr0(dt);
      if (!S.fishing) return;
      const n = isNight(),
        t = wxType();
      if (n) {
        ctx.fillStyle = 'rgba(8,12,40,.38)';
        ctx.fillRect(0, 0, W, H);
        if (t === 'clear') {
          ctx.fillStyle = '#ffffff';
          for (let k = 0; k < 14; k++)
            if ((k + Math.floor(S.t)) % 5) ctx.fillRect((k * 53) % W, ((k * 7) % (FSURF - 8)) + 2, 1, 1);
        }
        const p = (moonIx() + 0.5) / 15,
          r = 6,
          cx = 214,
          cy = 12,
          bl = bloodTonight();
        if (t !== 'storm' && t !== 'rain')
          for (let y = -r; y <= r; y++) {
            const hw = Math.sqrt(Math.max(0, r * r - y * y));
            for (let x = -r; x <= r; x++) {
              if (x * x + y * y > r * r) continue;
              const c = Math.cos(p * 6.283) * hw,
                lit = p < 0.5 ? x > c : x < -c;
              if (!lit) continue;
              ctx.fillStyle = bl ? '#e8403a' : '#f0ecd0';
              ctx.fillRect(cx + x, cy + y, 1, 1);
            }
          }
      }
      if (t === 'cloudy' || t === 'rain' || t === 'storm') {
        const dark = t === 'cloudy' ? '#c8ccd8' : '#6a6e82';
        ctx.fillStyle = dark;
        for (let k = 0; k < 4; k++) {
          const x = ((k * 83 + S.t * (t === 'storm' ? 10 : 4)) % 320) - 40;
          ctx.beginPath();
          ctx.ellipse(x, 8 + (k % 2) * 5, 22, 6, 0, 0, 7);
          ctx.ellipse(x + 16, 5 + (k % 2) * 5, 14, 6, 0, 0, 7);
          ctx.fill();
        }
      }
      if ((t === 'rain' || t === 'storm') && season() === 'Winter') {
        const bl = t === 'storm',
          N = bl ? 110 : 65;
        /* v3.135.1: winter snow drifting down and melting into the water */
        ctx.fillStyle = 'rgba(255,255,255,.9)';
        for (let k = 0; k < N; k++) {
          const sp = 12 + (k % 5) * 5 * (bl ? 1.8 : 1),
            x =
              ((((k * 37 + S.t * (bl ? 30 : 6) * (1 + (k % 3)) + Math.sin(S.t * 1.3 + k) * 6) % (W + 8)) + W + 8) %
                (W + 8)) -
              4,
            y = (k * 23 + S.t * sp) % (FSURF + 4);
          ctx.fillRect(Math.round(x), Math.round(y), k % 3 ? 1 : 2, k % 3 ? 1 : 2);
        }
        ctx.fillStyle = 'rgba(235,245,255,.55)';
        for (let k = 0; k < 8; k++) {
          const ph = (S.t * 1.5 + k * 0.37) % 1,
            x = (k * 41 + Math.floor(S.t * 1.5 + k * 0.37) * 67) % W;
          if (ph < 0.5) {
            const r = 1 + Math.round(ph * 4);
            ctx.fillRect(x - r, FSURF + 1, 1, 1);
            ctx.fillRect(x + r, FSURF + 1, 1, 1);
          }
        }
        ctx.fillStyle = 'rgba(240,248,255,.35)';
        ctx.fillRect(0, FSURF - 1, W, 1);
        ctx.fillStyle = 'rgba(200,220,255,.12)';
        ctx.fillRect(0, 0, W, H);
      } else if (t === 'rain' || t === 'storm') {
        ctx.fillStyle = 'rgba(170,200,255,.55)';
        for (let k = 0; k < 60; k++) {
          const x = (k * 37 + S.t * 60 * ((k % 3) + 2)) % W,
            y = (k * 23 + S.t * 220) % FSURF;
          ctx.fillRect(Math.round(x), Math.round(y), 1, 3);
        }
        ctx.fillStyle = 'rgba(220,236,255,.5)';
        for (let k = 0; k < 10; k++) {
          const x = (k * 29 + Math.floor(S.t * 3) * 41) % W;
          ctx.fillRect(x - 1, FSURF, 3, 1);
        }
        ctx.fillStyle = 'rgba(0,10,30,.18)';
        ctx.fillRect(0, FSURF, W, H - FSURF);
      }
      if (t === 'storm' && S.t % 5 < 0.12) {
        ctx.fillStyle = 'rgba(255,255,240,.45)';
        ctx.fillRect(0, 0, W, H);
      }
      if (fishBoost() && S.fishing.state === 'aim' && Math.floor(S.t * 2) % 2) {
        ctx.fillStyle = 'rgba(255,255,255,.5)';
        for (const f of S.fishing.fish) ctx.fillRect(Math.round(f.x), FSURF + 1, 2, 1);
      }
      fishUI(S.fishing);
    }
);
function fishUI(F) {
  if (F.state === 'fight' || F.state === 'treasure') {
    const t = F.tension;
    ctx.fillStyle = 'rgba(10,8,14,.9)';
    ctx.fillRect(5, H - 18, 94, 15);
    ctx.strokeStyle = '#e8e8f0';
    ctx.strokeRect(5.5, H - 17.5, 93, 14);
    ctx.fillStyle = '#ffffff';
    ctx.font = '6px monospace';
    ctx.fillText('LINE', 9, H - 9);
    ctx.fillStyle = '#2a2a34';
    ctx.fillRect(30, H - 14, 64, 6);
    ctx.fillStyle = t > 75 ? '#ff4a4a' : t > 45 ? '#ffd34a' : '#5ad06a';
    ctx.fillRect(30, H - 14, Math.round((64 * t) / 100), 6);
    if (F.hooked && F.hooked.pull) {
      ctx.fillStyle = 'rgba(10,8,14,.9)';
      ctx.fillRect(101, H - 17, 50, 11);
      ctx.fillStyle = '#ff8a8a';
      ctx.fillText('THRASHING!', 104, H - 9);
    }
  }
  if (F.landing && F.landing.fish) {
    const f = F.landing.fish,
      L = Math.min(80, f.len * 2.2);
    ctx.fillStyle = 'rgba(10,8,14,.7)';
    ctx.fillRect(0, FSURF + 10, W, 70);
    drawFishShape(ctx, f, W / 2 - 10, FSURF + 44, 1, L);
    ctx.fillStyle = '#ffd34a';
    ctx.font = '8px monospace';
    const txt = `${f.size} cm` + (F.landing.first ? '  NEW!' : F.landing.rec ? '  RECORD!' : '');
    ctx.fillText(txt, W / 2 - ctx.measureText(txt).width / 2 - 10, FSURF + 76);
  }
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
// #region v3.133: the farm and towns can zoom out too (touch magnifier); there the…
/* v3.133: the farm and towns can zoom out too (touch magnifier); there the scene is drawn 1:1 into the bigger canvas */
function czZoomable() {
  return (
    S &&
    S.scene === 'castle' &&
    IM &&
    !IM.ship &&
    (IM.id === 'farm' ||
      (IM.parent === 'farm' && czMax() > 1.05) /* v3.153.1: the greenhouse, barn and other homestead buildings */ ||
      IM.id === 'ironhold' ||
      !!TOWNS[IM.id] ||
      !!(typeof DINER_TOWNS !== 'undefined' && DINER_TOWNS[IM.id]))
  );
}
function czMax() {
  return Math.max(1, Math.min((CW * CT) / W, (CH * CT) / H));
}
function czActive() {
  return (S.zoom || 1) > 1 && czZoomable();
}
function zWorld() {
  const Z = S.zoom || 1;
  if (czActive()) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    return;
  }
  if (Z > 1 && S.scene === 'map') ctx.setTransform(1, 0, 0, 1, ((Z - 1) * W) / 2, ((Z - 1) * H) / 2);
  else ctx.setTransform(Z, 0, 0, Z, 0, 0);
}
// #endregion
// #region v3.129.2: off-screen test for things drawn on the world map; the zoomed-out…
/* v3.129.2: off-screen test for things drawn on the world map; the zoomed-out full view shows more of the world */
function zOff(x, y, m) {
  const zo = S.scene === 'map' ? ((S.zoom || 1) - 1) / 2 : 0;
  return x < -m - W * zo || x > W + m + W * zo || y < -m - H * zo || y > H + m + H * zo;
}
function zOver() {
  const Z = S.zoom || 1;
  ctx.setTransform(Z, 0, 0, Z, 0, 0);
}
const ZOOMS = [2, 3, 1.5];
let zIx = 0;
const bigZ = document.createElement('button');
bigZ.type = 'button';
bigZ.className = 'btn sm bigx bigz';
bigZ.hidden = true;
stage.appendChild(bigZ);
bigZ.onclick = () => {
  zIx = (zIx + 1) % ZOOMS.length;
  setZoom(ZOOMS[zIx]);
  bigZ.textContent = `View ${ZOOMS[zIx]}×`;
};
function setBig(on) {
  document.body.classList.toggle('bigmap', on);
  bigX.hidden = !on;
  bigZ.hidden = !on;
  setZoom(on ? ZOOMS[zIx] : 1);
  bigZ.textContent = `View ${ZOOMS[zIx]}×`;
  if (on)
    say(
      'Full view: the map zooms out so you can see much more of the world. Tap View to change how far, and ✕ Menu (or Esc) to bring the menus back.'
    );
  renderMenu();
}
bigX.onclick = () => setBig(false);
addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.body.classList.contains('bigmap')) setBig(false);
});
hook(
  'mapCmd',
  'v3.4: v3.129.2: off-screen test for things drawn on the…',
  mc1 =>
    function (a) {
      if (a === 'big') return setBig(true);
      return mc1(a);
    }
);
// #endregion
