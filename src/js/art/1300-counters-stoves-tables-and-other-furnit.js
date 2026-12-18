/* v3.76: counters, stoves, tables and other furniture are drawn in front of whoever stands just behind them */
const FG_TILES = 'αβγδεψθκζξη';
{
  layer('castleRender', 'any@7299', function (cr4) {
    cr4();
    if (!isWoodRoom() || !S.camOff) return;
    const { x: cx, y: cy } = S.camOff,
      done = new Set();
    const cover = (tx, ty) => {
      for (let dx = -1; dx <= 1; dx++) {
        const X = tx + dx,
          Y = ty + 1,
          k = X + ',' + Y;
        if (done.has(k)) continue;
        const c = CASTLE[Y] && CASTLE[Y][X];
        if (!c || !FG_TILES.includes(c)) continue;
        done.add(k);
        ctx.drawImage(ctex, X * CT, Y * CT, CT, CT, X * CT - cx, Y * CT - cy, CT, CT);
      }
    };
    cover(Math.floor(S.cpos.x / CT), Math.floor(S.cpos.y / CT));
  });
}
