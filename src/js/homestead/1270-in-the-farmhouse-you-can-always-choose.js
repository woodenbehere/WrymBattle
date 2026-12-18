/* v3.136.1: in the farmhouse you can always choose: sleep until morning, until nightfall, or not now */
async function farmSleep() {
  if (S.resting) return;
  if ((bloodTonight() && clockMin() >= 18 * 60) || isBloodMoon()) {
    say('No one can sleep under a Blood Moon. The dead are restless, and so is everyone else.');
    return;
  }
  const n = isNight(),
    c = await askChoice(`Your own bed, warm and quiet. It’s ${clockText()}. Sleep until…`, [
      n ? 'Morning' : 'Tomorrow morning',
      'Nightfall' + (clockMin() >= 20 * 60 ? ' tomorrow' : ' tonight'),
      'Cancel',
    ]);
  if (c !== 0 && c !== 1) return;
  S.resting = true;
  await addFx(1600, (cx, p) => {
    const a = p < 0.3 ? p / 0.3 : p > 0.75 ? (1 - p) / 0.25 : 1;
    cx.fillStyle = `rgba(6,6,24,${a * 0.85})`;
    cx.fillRect(0, 0, W, H);
  });
  for (const h of S.heroes) {
    h.ko = false;
    h.hp = h.maxhp;
    h.mp = h.maxmp;
    h.poison = h.stone = h.confuse = false;
  }
  if (c === 0) toMorning();
  else {
    if (clockMin() >= 20 * 60 || clockMin() < 6 * 60) toMorning();
    toNightfall();
  }
  S.resting = false;
  say(
    c === 0
      ? 'Morning at the homestead. HP and MP fully restored.'
      : 'You wake as the sun goes down. HP and MP fully restored.'
  );
  renderMenu();
  saveGame();
}
hook(
  'homeMenuOpts',
  'v3.70: v3.136.1: in the farmhouse you can always…',
  hm3 =>
    function () {
      const n = Object.values(homeStock()).reduce((a, b) => a + b, 0);
      return (
        opt('hm:sleep', 'Sleep', '', 'Sleep until morning or nightfall') +
        opt('hm:larder', 'Larder', n ? String(n) : '', 'Store food for your diners’ runners') +
        hm3()
      );
    }
);
// #region the diner sign: a plate with a fork and knife
/* the diner sign: a plate with a fork and knife */
hook(
  'drawSign',
  'v3.70: the diner sign: a plate with a fork and knife',
  ds2 =>
    function (f, id, x, y) {
      if (id !== 'diner') return ds2(f, id, x, y);
      f('#f4f4f8', x - 3, y - 2, 6, 5);
      f('#d8d8e0', x - 2, y - 1, 4, 3);
      f('#c8402a', x - 1, y, 2, 1);
      f('#a8a8b8', x - 5, y - 3, 1, 7);
      f('#a8a8b8', x - 6, y - 3, 1, 2);
      f('#a8a8b8', x - 4, y - 3, 1, 2);
      f('#a8a8b8', x + 4, y - 3, 1, 7);
      f('#d8d8e0', x + 5, y - 3, 1, 3);
    }
);
// #endregion
