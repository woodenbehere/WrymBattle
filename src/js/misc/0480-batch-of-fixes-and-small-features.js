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
let duskSaid = -1;
// #endregion
