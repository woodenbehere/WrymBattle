/* v3.157: the aviary sign runs the aviary: breeders kept, sending extras, buying pairs */
function harpSign() {
  const R = harpies(),
    k = harpKeep(),
    can = S.gil >= HARP_PAIR && R.n < HARP_CAP - 1,
    per = Math.max(1, Math.floor(k * 0.25));
  return askChoice(
    `Harpy Aviary · ${R.n} of ${HARP_CAP} harpies · keeping ${k} breeders.${R.auto ? ` Each morning anything over ${k} goes to the larder as Harpy Wing, about ${per} a day once the cages hold ${k}.` : ' Extras are staying in the cages.'}${R.got ? ` ${R.got} sent so far.` : ''}`,
    [
      `Keep more breeders (+2 → ${Math.min(HARP_KEEP_MAX, k + 2)})`,
      `Keep more breeders (+10 → ${Math.min(HARP_KEEP_MAX, k + 10)})`,
      `Keep fewer breeders (−2 → ${Math.max(2, k - 2)})`,
      `Keep fewer breeders (−10 → ${Math.max(2, k - 10)})`,
      R.auto ? 'Stop sending extras' : `Send extras over ${k} each morning`,
      can ? `Buy a breeding pair · ${fmtG(HARP_PAIR)}` : `Buy a breeding pair · ${fmtG(HARP_PAIR)} (can’t now)`,
      'Done',
    ]
  ).then(c => {
    const set = n => {
      R.keep = Math.max(2, Math.min(HARP_KEEP_MAX, n));
      saveGame();
      return harpSign();
    };
    if (c === 0) return set(k + 2);
    if (c === 1) return set(k + 10);
    if (c === 2) return set(k - 2);
    if (c === 3) return set(k - 10);
    if (c === 4) {
      R.auto = !R.auto;
      saveGame();
      return harpSign();
    }
    if (c === 5) {
      if (can) harpyBuy();
      return harpSign();
    }
  });
}

