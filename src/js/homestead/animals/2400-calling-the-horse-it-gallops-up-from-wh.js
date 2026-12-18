/* v3.206.1: calling the horse — it gallops up from wherever it is (or in from the edge of view) instead of appearing */
function horseCall() {
  const H = horse(),
    w = S.world;
  if (!H) return;
  let sx, sy;
  if (H.map) {
    const d = Math.hypot(H.map.x - w.x, H.map.y - w.y);
    if (d < 170) {
      sx = H.map.x;
      sy = H.map.y;
    } else {
      sx = w.x + ((H.map.x - w.x) / d) * 150;
      sy = w.y + ((H.map.y - w.y) / d) * 150;
    }
  } else {
    const a = Math.random() < 0.5 ? -1 : 1;
    sx = w.x + a * 150;
    sy = w.y + (Math.random() - 0.5) * 60;
  }
  H.map = { x: sx, y: sy, flip: sx < w.x };
  H.run = true;
  H.mapLock = false;
  saveGame();
  say(`You whistle. ${H.name} comes galloping!`);
  try {
    SND.fx('confirm');
  } catch (e) {
    errNote(e, 115);
  }
  renderMenu();
}
hook(
  'mapUpdate',
  'v3.205: v3.206.1: calling the horse — it gallops up…',
  mu =>
    function (dt) {
      const H = horse();
      if (H && H.run && H.map && S.scene === 'map' && !S.paused) {
        const w = S.world,
          dx = w.x - H.map.x,
          dy = w.y - H.map.y,
          d = Math.hypot(dx, dy),
          sp = Math.min(d, 150 * (dt || 0));
        if (d > 1) {
          H.map.x += (dx / d) * sp;
          H.map.y += (dy / d) * sp;
          H.map.vx = dx;
          H.map.vy = dy;
          if (Math.abs(dx) > Math.abs(dy) * 0.9) H.map.flip = dx > 0;
        }
        if (d < 10) {
          H.run = false;
        }
      }
      return mu.apply(this, arguments);
    }
);
// #region a running horse gallops in the direction it is heading
/* a running horse gallops in the direction it is heading */
hook(
  'drawParkedHorse',
  'v3.205: a running horse gallops in the direction it is…',
  dph =>
    function () {
      const H = horse();
      if (!H || !H.map || !H.run || H.riding || S.scene !== 'map') return dph();
      const w = S.world,
        sx = Math.round(H.map.x - w.x + W / 2),
        sy = Math.round(H.map.y - w.y + PY),
        fr = Math.floor(S.t * 12) % 2,
        vx = H.map.vx || 0,
        vy = H.map.vy || 0,
        view = Math.abs(vy) > Math.abs(vx) * 1.1 ? (vy > 0 ? 'f' : 'b') : 's';
      ctx.fillStyle = 'rgba(0,0,0,.3)';
      ell(ctx, sx, sy, view === 's' ? 9 : 5, 2);
      drawSprite(ctx, NPCSPR[horseKey(H.coat, view, fr)], sx, sy - (fr ? 1 : 0), { flip: H.map.flip });
      if (Math.floor(S.t * 10) % 3 === 0) {
        ctx.fillStyle = 'rgba(200,180,140,.6)';
        ctx.fillRect(sx + (H.map.flip ? -8 : 6), sy - 1, 2, 1);
      }
    }
);
// #endregion

