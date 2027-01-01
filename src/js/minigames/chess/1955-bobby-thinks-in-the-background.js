/* v3.286: Bobby works his moves out in a worker, a little program of its own beside the game, so the board, the music and the clock never
   stop for him. It's made from the very functions above, so there is only one Bobby to keep up to date */
// #region the worker
let CHB = null; /* the worker while there is one: { w, asks: a question's number → who wants the answer, n } */
/* what it needs to know: every function that chBobby and chBest come down to */
const chBrainText = () =>
  `const CH_V=${JSON.stringify(CH_V)},chW=${chW};` +
  [chAtt, chPseudo, chMake, chCheck, chLegal, chEval, chOrder, chQ, chNeg, chPosKey, chBest, chBobby]
    .map(String)
    .join('\n') +
  ';onmessage=e=>{const{n,f,a}=e.data;postMessage({n,m:(f==="chBest"?chBest:chBobby)(...a)})}';
function chBrainStop() {
  const B = CHB;
  CHB = null;
  if (!B) return;
  B.w.terminate();
  for (const ask of B.asks.values()) ask.here(); /* whoever is still waiting gets it worked out here */
}
/* chBobby or chBest, worked out over there. A browser that won't start the worker works it out here, as it did before */
function chThink(f, ...a) {
  const here = () => (f === 'chBest' ? chBest : chBobby)(...a);
  return new Promise(ok => {
    try {
      if (!CHB) {
        const url = URL.createObjectURL(new Blob([chBrainText()], { type: 'text/javascript' })),
          B = (CHB = { w: new Worker(url), asks: new Map(), n: 0 });
        B.w.onmessage = e => {
          const ask = B.asks.get(e.data.n);
          B.asks.delete(e.data.n);
          if (ask) ask.ok(e.data.m);
        };
        B.w.onerror = e => {
          e.preventDefault();
          if (CHB === B) chBrainStop();
        };
      }
      const n = ++CHB.n;
      CHB.asks.set(n, { ok, here: () => ok(here()) });
      CHB.w.postMessage({ n, f, a });
    } catch (e) {
      errNote(e, 'chess-worker');
      ok(here());
    }
  });
}
// #endregion
// #region his move
/* the other side's turn. ms: the least he takes over it. An answer that comes too late (the game's over, or the board has changed) is dropped */
function chReply(H, ms = 650) {
  const from = performance.now(),
    turn = (H.asked = (H.asked || 0) + 1),
    mine = () => CHG === H && !H.over && H.asked === turn && H.state === 'bobby';
  H.state = 'bobby';
  chMind(H).then(m => setTimeout(() => mine() && m && chPlay(m), Math.max(0, ms - (performance.now() - from))));
}
/* what he decides on */
const chMind = H => chThink('chBobby', H.G, H.level, H.seen);
// #endregion
