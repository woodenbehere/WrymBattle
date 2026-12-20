/* v3.200.1: the world clock also stops for a game of chess with Bobby */
{
  layer('tickClock', 'undefined@10026', function (tkc, dt) {
    if (typeof CHG !== 'undefined' && CHG) return;
    return tkc(dt);
  });
}
