/* v3.288: Bobby plays the openings he teaches. His book is the school's and the library's own lines: in any position they go through, he picks
   one of the moves they play there, the common ones more often. Out of the book he thinks for himself, as before */
// #region the book
const chBooked =
  new Map(); /* a position's key → { ways: its moves → how many lines play them, t: the opening it belongs to } */
let chBookJobs = null; /* the openings that are still to be read into it */
function chBookNext() {
  const add = (pos, ms, t, at) =>
    ms.forEach((q, k) => {
      const key = chKey(pos[k]),
        e = chBooked.get(key) || { ways: new Map(), t: '' };
      if (t && k >= at) e.t = e.t || t;
      if (!q.slip) e.ways.set(q.san, (e.ways.get(q.san) || 0) + 1);
      chBooked.set(key, e);
    });
  chBookJobs = chBookJobs || [...chBookList(), ...CH_OPEN_W, ...CH_OPEN_B];
  const O = chBookJobs.shift();
  if (O) for (const l of O.lines ? chScript(O) : chLines(O)) add(l.pos, l.ms, O.t, O.at);
  return !!O;
}
/* all of it, now */
function chBook() {
  while (chBookNext());
  return chBooked;
}
/* or one opening at a time while you're looking at the page, so that the board never has to wait for it */
function chBookSoon() {
  if (chBookNext()) setTimeout(chBookSoon, 30);
}
/* how often he keeps to it, by level. On Easy he soon forgets */
const CH_BOOKISH = [0.55, 0.85, 1, 1];
/* his move from the book, or nothing when he's out of it */
function chFromBook(H) {
  const e = !H.fen && chBook().get(chKey(H.G));
  if (e && e.t) H.opening = e.t;
  if (e && e.ways.size && Math.random() < (CH_BOOKISH[H.level] ?? 1)) {
    const ways = [...e.ways].map(([san, n]) => [san, Math.sqrt(n)]);
    let at = Math.random() * ways.reduce((a, [, n]) => a + n, 0);
    const [san] = ways.find(([, n]) => (at -= n) <= 0) || ways[0],
      m = chSanMove(H.G, san);
    if (m) return m;
  }
  /* the first time he's on his own, he says what you've been playing */
  if (H.opening && !H.named) {
    H.named = true;
    H.tell = `Bobby: ${pick(['So that’s the', 'I know this one: the', 'Ah, the'])} ${H.opening.replace(/^The /, '')}. Now we’re on our own.`;
  }
  return null;
}
/* what he decides on: the book, then his own head, or somebody else's (3340) */
const chMind = async H => {
  const m = chFromBook(H);
  return m || (H.opp && H.opp.mind ? H.opp.mind(H) : chThink('chBobby', H.G, H.level, H.seen));
};
// #endregion
