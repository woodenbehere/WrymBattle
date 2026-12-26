/* v3.283: from the review (or, since v3.284, a lesson), set the position up on the board and play it out against Bobby. It's practice: it doesn't count */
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
/* what each side has taken in the first n moves */
const chTakenBy = (pos, ms, n) => {
  const by = s =>
    ms
      .slice(0, n)
      .filter((m, k) => m.x && pos[k].turn === s)
      .map(m => m.x)
      .join('');
  return { w: by('w'), b: by('b') };
};
/* set a position up on the board, to play out against Bobby. you: the side you have in it. cap: what's been taken; say: his first words;
   to, go: where it leads back to, in words and in deed; won: told how it came out ('w', 'l' or 'd') */
function chPractice(G, you, { cap, say, to, go, won }) {
  const swap = you === 'b',
    turn = t => [...t].map(p => (chW(p) ? p.toLowerCase() : p.toUpperCase())).join('');
  chBack = null;
  chClose();
  if (CHG) chEnd();
  if (!jOv.hidden) $('jClose').click(); /* opened from the journal: the board goes over the game, not over that */
  CH_OPP = null;
  chStart(2);
  if (swap) G = chSwap(G);
  Object.assign(CHG, {
    G,
    fen: chFenOf(G),
    cap: swap ? { w: turn(cap.b), b: turn(cap.w) } : cap,
    again: { to, go, won },
    msg: `Bobby: ${swap ? 'I’ve turned it round, so you have White. ' : ''}${say}`,
  });
  /* Bobby's turn first */
  if (G.turn === 'b') {
    const H = CHG;
    H.state = 'bobby';
    setTimeout(() => {
      const b = CHG === H && !H.over && chBobby(H.G, H.level);
      if (b) chPlay(b);
    }, 1600);
  }
}
function chPlayOn() {
  const R = CHR,
    i = chTurnFor(R);
  if (i < 0) return;
  const { g, i: at } = R,
    back = CHG ? null : R.back; /* no finished game to go back to, if the review was opened from one */
  chPractice(R.pos[i], R.you, {
    cap: chTakenBy(R.pos, R.ms, i),
    say: 'Right, show me what you’d do instead.',
    to: 'the review',
    go: () => chReview(g, back, at),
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
      H.msg = `${CH_AGAIN[res]} Tap to go back to ${H.again.to}.`;
      H.done = chGame(H, res);
      if (H.again.won) H.again.won(res);
      if (!H.quiet) SND.fx(res === 'l' ? 'back' : 'confirm');
      chOver(H, `Back to ${H.again.to}`);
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
      if (a) a.go();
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
