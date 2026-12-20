/* v3.116.2: a cobblestone path from Coralhaven's main walkway to the church door */
{
  const b3 = MAPS.coralhaven.build;
  MAPS.coralhaven.build = function () {
    const g = b3.call(this);
    for (let x = 16; x <= 25; x++) if (g[16][x] === 'g') g[16][x] = 's';
    if (g[15][25] === 'g') g[15][25] = 's';
    return g;
  };
  MAPS.coralhaven.grid = null;
}
