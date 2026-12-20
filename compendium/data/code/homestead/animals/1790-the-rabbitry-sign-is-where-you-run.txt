/* v3.144: the rabbitry sign is where you run the rabbitry: breeders kept, sending extras, buying pairs */
function rabSign() {
  const R = rabbits(),
    k = rabKeep(),
    can = S.gil >= RAB_PAIR && R.n < RAB_CAP - 1;
  return askChoice(
    `Rabbitry · ${R.n} of ${RAB_CAP} rabbits · keeping ${k} breeders.${R.auto ? ` Each morning anything over ${k} goes to the larder as Hare Haunch, about ${Math.floor(k * 0.5)} a day once the hutches hold ${k}.` : ' Extras are staying in the hutches.'}${R.got ? ` ${R.got} sent so far.` : ''}`,
    [
      `Keep more breeders (+2 → ${Math.min(RAB_KEEP_MAX, k + 2)})`,
      `Keep more breeders (+10 → ${Math.min(RAB_KEEP_MAX, k + 10)})`,
      `Keep fewer breeders (−2 → ${Math.max(2, k - 2)})`,
      `Keep fewer breeders (−10 → ${Math.max(2, k - 10)})`,
      R.auto ? 'Stop sending extras' : `Send extras over ${k} each morning`,
      can ? `Buy a breeding pair · ${fmtG(RAB_PAIR)}` : `Buy a breeding pair · ${fmtG(RAB_PAIR)} (can’t now)`,
      'Done',
    ]
  ).then(c => {
    const set = n => {
      R.keep = Math.max(2, Math.min(RAB_KEEP_MAX, n));
      saveGame();
      return rabSign();
    };
    if (c === 0) return set(k + 2);
    if (c === 1) return set(k + 10);
    if (c === 2) return set(k - 2);
    if (c === 3) return set(k - 10);
    if (c === 4) {
      R.auto = !R.auto;
      saveGame();
      return rabSign();
    }
    if (c === 5 && can) {
      S.gil -= RAB_PAIR;
      R.n += 2;
      if (typeof finRec === 'function') finRec('ani', RAB_PAIR);
      NPCS = MAPS.rabbitry.npcs;
      saveGame();
      return rabSign();
    }
    if (c === 5) return rabSign();
  });
}

