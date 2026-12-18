/* v3.206.2: the Sky Tree also hides a mounted hero and a waiting horse that are behind its trunk */
function skyTreeCover(wx, wy, rx, ry, rw, rh) {
  const w = S.world;
  if (!w || !skyTreeSpr || w.camping || S.isleView || S.scene !== 'map') return;
  const tx = Math.floor(wx / TS),
    ty = Math.floor(wy / TS);
  if (ty >= SKY_AT.y || ty < SKY_AT.y - 16 || Math.abs(tx - SKY_AT.x) > 5) return;
  const Z = S.zoom || 1,
    ox = Math.round(w.x - (Z * W) / 2) - (W / 2 - (Z * W) / 2),
    oy = Math.round(w.y - (Z * H) / 2) - (H / 2 - (Z * H) / 2),
    q = skyTreeXY(),
    dx = Math.round(wx - w.x),
    dy = Math.round(wy - w.y);
  ctx.save();
  ctx.beginPath();
  ctx.rect(W / 2 + dx + rx, PY + dy + ry, rw, rh);
  ctx.clip();
  ctx.drawImage(skyTreeSpr, q.x - ox, q.y - oy);
  ctx.restore();
}
hook(
  'drawWalker',
  'v3.205: v3.206.2: the Sky Tree also hides a mounted…',
  dw =>
    function () {
      const r = dw.apply(this, arguments),
        w = S.world,
        H = horse(),
        f = S.flags || {};
      if (!w || (f.ship && f.ship.boarded) || (f.boat && f.boat.boarded)) return r;
      if (horseRiding()) skyTreeCover(w.x, w.y, -20, -40, 40, 44);
      if (H && H.map && !H.riding) skyTreeCover(H.map.x, H.map.y, -18, -30, 36, 33);
      return r;
    }
);
