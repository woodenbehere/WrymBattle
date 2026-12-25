/* v3.283: from the review, set the position up on the board and play it out against Bobby. It's practice: it doesn't count */
// #region practice from a position
/* your turn nearest to the move showing: before your own move (to try another), or after the other side's. -1: the game is over there */
function chTurnFor(R) {
  const i = R.i > 0 && R.pos[R.i - 1].turn === R.you ? R.i - 1 : R.i;
  return R.pos[i].turn === R.you && chLegal(R.pos[i]).length && !chBare(R.pos[i]) ? i : -1;
}
/* the same position with the colors swapped and the board turned round, so that you always have White, as at every table here */
function chSwap(G) {
  const B = [];
  for (let s = 0; s < 64; s++) {
    const p = G.B[(7 - (s >> 3)) * 8 + (s & 7)];
    B.push(p && (chW(p) ? p.toLowerCase() : p.toUpperCase()));
  }
  const cs = [...G.cs].map(q => (chW(q) ? q.toLowerCase() : q.toUpperCase()));
  return {
    B,
    turn: G.turn === 'w' ? 'b' : 'w',
    ep: G.ep >= 0 ? (7 - (G.ep >> 3)) * 8 + (G.ep & 7) : -1,
    cs: ['K', 'Q', 'k', 'q'].filter(q => cs.includes(q)).join(''),
  };
}
function chPlayOn() {
  const R = CHR,
    i = chTurnFor(R);
  if (i < 0) return;
  const swap = R.you === 'b',
    G = swap ? chSwap(R.pos[i]) : R.pos[i],
    taken = s =>
      R.ms
        .slice(0, i)
        .filter((m, k) => m.x && R.pos[k].turn === s)
        .map(m => m.x)
        .join(''),
    turn = t => [...t].map(p => (chW(p) ? p.toLowerCase() : p.toUpperCase())).join(''),
    { g, i: at } = R,
    back = CHG ? null : R.back; /* no finished game to go back to, if the review was opened from one */
  chBack = null;
  chClose();
  if (CHG) chEnd();
  if (!jOv.hidden) $('jClose').click(); /* opened from the journal: the board goes over the game, not over that */
  CH_OPP = null;
  chStart(2);
  Object.assign(CHG, {
    G,
    fen: chFenOf(G),
    cap: swap ? { w: turn(taken('b')), b: turn(taken('w')) } : { w: taken('w'), b: taken('b') },
    again: { g, back, at },
    msg: `Bobby: ${swap ? 'I’ve turned it round, so you have White. ' : ''}Right, show me what you’d do instead.`,
  });
}
/* what Bobby says at the end of it */
const CH_AGAIN = {
  w: 'Checkmate! “There you go. That’s the way to do it.”',
  l: '“Not this time. Let’s have another look at it.”',
  d: 'A draw. “Nothing in it, then.”',
};
hook(
  'chFinish',
  'v3.283: practice from a review doesn’t count',
  cf =>
    function (res, msg) {
      const H = CHG;
      if (!H || !H.again) {
        const r = cf.apply(this, arguments);
        chOver(H, 'Review it');
        return r;
      }
      H.over = true;
      H.state = 'over';
      H.msg = CH_AGAIN[res] + ' Tap to go back to the review.';
      H.done = chGame(H, res);
      if (!H.quiet) SND.fx(res === 'l' ? 'back' : 'confirm');
      chOver(H, 'Back to the review');
    }
);
/* once a game is over, Resign becomes the way to go over it */
function chOver(H, label) {
  const b = H && H.wrap.querySelector('.chres');
  if (!b) return;
  b.hidden = false;
  b.textContent = label;
  b.classList.add('chgo');
}
function chAfter() {
  if (CHG.again) return chEnd();
  if (CHG.done) chReview(CHG.done);
}
hook(
  'chEnd',
  'v3.283: back to the review after practice',
  ce =>
    function (quit) {
      const a = CHG && CHG.again;
      const r = ce.call(this, a ? false : quit);
      if (a) chReview(a.g, a.back, a.at);
      return r;
    }
);
/* have the engine's files ready by the time a game is over */
hook(
  'chStart',
  'v3.283: fetch the chess engine ahead of time',
  cs =>
    function () {
      const r = cs.apply(this, arguments);
      setTimeout(chWarm, 4000);
      return r;
    }
);
CH_ACT.rvtry = () => chPlayOn();
// #endregion
