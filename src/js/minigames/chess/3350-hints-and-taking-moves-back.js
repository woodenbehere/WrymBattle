/* v3.288: a hint, and a move taken back, in easy and friendly games with Bobby and in practice. Such a game still counts, but wins no trophy */
// #region when there's help
const chHelps = H => !H.watch && !H.opp && (!!H.again || H.level < 2);
hook(
  'chStart',
  'v3.288: hints and taking moves back',
  cs =>
    function () {
      const r = cs.apply(this, arguments),
        H = CHG;
      H.hist = H.hist || [];
      if (!chHelps(H)) return r;
      const box = H.wrap.querySelector('.chbtns');
      box.classList.add('aid');
      for (const [cls, t, f] of [
        ['chundo', 'Undo', chUndo],
        ['chtip', 'Hint', chTip],
      ]) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = cls;
        b.textContent = t;
        b.onclick = f;
        box.prepend(b);
      }
      return r;
    }
);
/* before each move, keep the board as it was (this hook is the last one on chPlay, so it runs before any of them) */
hook(
  'chPlay',
  'v3.288: remember the board, to take a move back',
  cp =>
    function () {
      const H = CHG;
      if (H.hist)
        H.hist.push({
          G: H.G,
          last: H.last,
          half: H.half,
          behind: H.behind,
          cap: { ...H.cap },
          rec: H.rec && JSON.stringify(H.rec),
        });
      H.tip = null;
      return cp.apply(this, arguments);
    }
);
// #endregion
// #region taking it back
/* back to before your last move. Bobby's answer, and whatever he's thinking about, go with it */
function chUndo() {
  const H = CHG;
  if (!H || H.over || !H.hist) return;
  let k = H.hist.length - 1;
  while (k >= 0 && H.hist[k].G.turn !== H.you) k--;
  if (k < 0) return (H.msg = 'Nothing to take back yet.');
  for (let n = H.hist.length; n > k; n--) {
    const q = H.hist.pop();
    H.seen[chPosKey(H.G)]--;
    Object.assign(H, { G: q.G, last: q.last, half: q.half, behind: q.behind, cap: q.cap });
    if (q.rec) H.rec = JSON.parse(q.rec);
    H.san.pop();
    H.ply--;
  }
  H.asked = (H.asked || 0) + 1; /* an answer on its way is dropped (chReply) */
  Object.assign(H, { sel: -1, moves: [], tip: null, state: 'you', help: true });
  if (H.crown) chCrown(null);
  H.msg = pick(['Bobby: Go on, then. I didn’t see a thing.', 'Bobby: Take it back. That’s how you learn.']);
  SND.fx('tick');
  if (H.ply) chLeave(H);
  else if (!H.again) {
    CHP.cur = null;
    chSave();
  }
}
// #endregion
// #region a hint
/* ask once, and he shows you the piece; ask again, and he shows you where */
async function chTip() {
  const H = CHG;
  if (!H || H.over || H.state !== 'you') return;
  if (H.tip) {
    H.tip.to = true;
    H.msg = `Bobby: ${chNote(H.G, H.tip.m)}. That’s what I’d do.`;
    return;
  }
  const G = H.G,
    m = await chThink('chBest', G, 3, 0, H.seen);
  if (CHG !== H || H.G !== G || !m) return;
  H.help = true;
  H.tip = { m };
  H.msg = `Bobby: Have a look at your ${CH_PN[m.p.toLowerCase()]}.`;
}
/* the squares to light up */
const chTipOn = H => (H.tip ? [H.tip.m.f, ...(H.tip.to ? [H.tip.m.t] : [])] : []);
// #endregion
