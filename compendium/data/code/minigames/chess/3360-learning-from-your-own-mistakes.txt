/* v3.288: your own mistakes, to put right. When a game of yours is gone over, its worst moves become puzzles: the board as it stood, and a better
   move to find. They turn up in today's practice until you know them */
// #region from a game to puzzles
const CH_MISS_MAX = 40,
  CH_MISS_GAME = 3; /* the worst few of each game */
/* a text that goes inside a lesson's braces: plain, and with none of the signs the lessons are written with */
const chPlainNote = t => esc(String(t).replace(/[{}]/g, ''));
function chMine4(R) {
  const g = R.g;
  if (!R.you || g.mined || g.ev === 'practice') return 0;
  g.mined = true;
  const slips = R.J.map((j, k) => ({ j, k }))
    .filter(({ j, k }) => {
      if (R.pos[k].turn !== R.you || !(j.mark === 'mist' || j.mark === 'blun') || !j.best) return false;
      const odds = chWin(R.ev[k]);
      return (R.you === 'w' ? odds : 100 - odds) > 15; /* nothing to learn from a game that's lost already */
    })
    .sort((a, b) => b.j.drop - a.j.drop)
    .slice(0, CH_MISS_GAME);
  let n = 0;
  for (const { j, k } of slips) {
    const fen = chFenOf(R.pos[k]),
      id = `x-${chKey(R.pos[k])}`;
    if (CHP.miss.some(p => p.id === id)) continue;
    CHP.miss.unshift({
      id,
      fen,
      side: R.you,
      best: chNote(R.pos[k], j.best),
      played: R.san[k],
      why: (R.why[k] = R.why[k] || chWhy(R, k)).t,
      from: `${R.name.w} vs ${R.name.b}`,
      move: chMoveNo(R, k),
    });
    n++;
  }
  while (CHP.miss.length > CH_MISS_MAX) chMissDrop(CHP.miss.pop().id);
  return n;
}
/* forget what was kept about one that's gone */
function chMissDrop(id) {
  delete CHP.school[id + '.0'];
  delete CHP.due[id + '.0'];
}
/* after the last of its days it's learned: it can go */
function chMissDone(id) {
  CHP.miss = CHP.miss.filter(p => p.id !== id);
  chMissDrop(id);
}
// #endregion
// #region a puzzle as a lesson, for the school to teach
const chMissMade = new Map();
function chMissBy(id) {
  const p = CHP.miss.find(p => p.id === id);
  if (!p) return undefined;
  if (!chMissMade.has(id))
    chMissMade.set(id, {
      id,
      own: true,
      side: p.side,
      t: 'Your own game',
      s: `${esc(p.from)}, move ${parseInt(p.move, 10)}`,
      fen: p.fen,
      idea: 'You’ve been here before. In the game you played something else, and it cost you. There’s a better move.',
      watch: 'Before you let go of a piece, look at every check and every capture, yours and theirs.',
      lines: [
        {
          t: 'The better move',
          s: '',
          pgn: `${p.best} {That’s the one.} (${p.played} {That’s what you played. ${chPlainNote(p.why)}})`,
          end: `In the game you played ${p.played}. ${chPlainNote(p.why)}`,
        },
      ],
    });
  return chMissMade.get(id);
}
/* all of them on one page */
function chMissPage(back = chHub) {
  chStop();
  chMissTo = back;
  const L = CHP.miss.map(p => chMissBy(p.id));
  chOpen(
    '<h3>Your own mistakes</h3>' +
      `<div class="chtop"><img alt="" src="${drawBobbyPortrait()}"><p>“${L.length ? 'Nobody teaches you like the fella who beat you.' : 'Nothing here yet. Go over one of your games with me, and we’ll keep the moves that hurt.'}”</p></div>` +
      (L.length
        ? `<div class="chgames">${L.map(l => `<button type="button" class="btn" data-ch="mlesson" data-i="${l.id}">${chMarks(l)}${l.s}<small>You have ${l.side === 'w' ? 'White' : 'Black'}</small></button>`).join('')}</div><p class="chsub">★ means you’ve found the better move. They come back in today’s practice until they stick.</p>`
        : '<div class="chrow"><button type="button" class="btn chgo" data-ch="hgames">Look over a game</button></div>') +
      '<div class="chrow"><button type="button" class="btn" data-ch="close">Back</button></div>',
    back
  );
}
let chMissTo = null;
CH_ACT.hmiss = () => chMissPage(chHub);
CH_ACT.mlesson = b => chLesson(chMissBy(b.dataset.i), () => chMissPage(chMissTo));
/* from the review's summary, and back to it */
CH_ACT.rvmiss = () => {
  const { g, back } = CHR;
  chMissPage(() => chReview(g, back));
};
// #endregion
