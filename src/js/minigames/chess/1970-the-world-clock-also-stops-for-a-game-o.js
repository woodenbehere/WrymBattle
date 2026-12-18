/* v3.200.1: the world clock also stops for a game of chess with Bobby */
{
  layer('tickClock', 'undefined@10026', function (tkc, dt) {
    if (typeof CHG !== 'undefined' && CHG) return;
    return tkc(dt);
  });
}
hook(
  'sndPick',
  'v3.169: v3.200.1: the world clock also stops for a game…',
  sp9 =>
    function () {
      if (S && S.pkOn) return 'camp';
      return sp9();
    }
);
window.addEventListener(
  'keydown',
  e => {
    if (!PK) return;
    if (e.code === 'Escape') PK.wrap.querySelector('.pkx').click();
    e.stopImmediatePropagation();
  },
  true
);
window.addEventListener(
  'keyup',
  e => {
    if (PK) e.stopImmediatePropagation();
  },
  true
);
