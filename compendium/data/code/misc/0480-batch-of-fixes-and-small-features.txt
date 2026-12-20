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
