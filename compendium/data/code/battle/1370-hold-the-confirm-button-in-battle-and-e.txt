/* v3.102: hold the confirm button in battle and every hero Fights as soon as their turn comes, at the enemy you last picked */
GP.holdT = 0;
GP.lastFoe = null;
GP.holdSaid = false;
function gpAutoFight() {
  const m = S.menu,
    h = m && m.hero;
  if (!h || h.ko || h.stone) return;
  const fb = cmdEl.querySelector('button.opt[data-a="fight"]');
  if (m.view === 'root') {
    if (!fb || fb.disabled) return;
  } else if (!(m.view === 'foe' && m.pending && m.pending.kind === 'fight')) return;
  const live = liveFoes();
  if (!live.length) return;
  let foe =
    m.view === 'foe' && m.hl != null && S.foes[m.hl] && !S.foes[m.hl].dead
      ? S.foes[m.hl]
      : GP.lastFoe && !GP.lastFoe.dead && live.includes(GP.lastFoe)
        ? GP.lastFoe
        : live.slice().sort((a, b) => a.ay - b.ay || a.ax - b.ax)[0];
  GP.lastFoe = foe;
  if (!tRing.hidden) closeRing();
  queueHero(h, 'fight', null, null, foe);
  gpRumble(30, 0.15, 0.15);
  if (!GP.holdSaid) {
    GP.holdSaid = true;
    say(`Holding ${gpGlyphs('confirm').split(' / ')[0]}: everyone fights.`);
  }
}
