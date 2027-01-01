/* v3.283: a real chess engine for looking over games. Stockfish 19 (the small one, GPL v3: see engine/README.md) runs as a program
   of its own in a worker, and answers questions about positions. Bobby still plays with his own head. */
// #region the engine
const CH_ENGINE = 'engine/stockfish-19-lite-single',
  CH_ENGINE_FILES = [CH_ENGINE + '.js', CH_ENGINE + '.wasm', 'engine/openings.tsv'];
const CH_WAIT = { ms: 30000 }; /* how long the engine may say nothing before we give up on it */
let CHE = null; /* the engine while it's running: its worker, and who is waiting for a line from it */
/* fetch the files ahead of time; the service worker keeps them for playing offline */
let chWarmed = false,
  chHave = false; /* asked for the files; and got the engine going at least once */
function chWarm() {
  if (chWarmed || !/^http/.test(location.protocol)) return;
  chWarmed = true;
  for (const f of CH_ENGINE_FILES)
    fetch(f)
      .then(r => r.arrayBuffer())
      .catch(() => (chWarmed = false));
}
/* start one. Fails if its files can't be had */
function chEngineNew() {
  const E = { w: null, line: null, fail: null, off: false };
  E.ready = (async () => {
    /* asked for here first: a worker that can't find its files says nothing about it */
    const got = await Promise.all(CH_ENGINE_FILES.map(f => fetch(f)));
    if (got.some(r => !r.ok)) throw new Error('missing engine files');
    await Promise.all([got[0].arrayBuffer(), got[1].arrayBuffer(), chOpenings(got[2])]);
    if (E.off) throw new Error('stopped');
    E.w = new Worker(CH_ENGINE + '.js');
    E.w.onmessage = e => E.line && E.line(String(e.data));
    E.w.onerror = e => {
      e.preventDefault();
      E.fail && E.fail(new Error(e.message || 'the engine stopped'));
    };
    await chTell(['uci'], /^uciok/, E);
    await chTell(['setoption name Hash value 16', 'ucinewgame', 'isready'], /^readyok/, E);
    chHave = true;
  })();
  return E;
}
/* the one that looks positions over for Bobby: start it, or carry on with it */
function chEngine() {
  if (CHE) return CHE.ready;
  const E = (CHE = chEngineNew());
  E.ready.catch(() => CHE === E && chEngineStop());
  return E.ready;
}
/* say something to the engine, and collect its lines until the one that ends the answer */
function chTell(say, until, E = CHE) {
  return new Promise((ok, no) => {
    const L = [],
      tm = setTimeout(() => end(no, new Error('the engine didn’t answer')), CH_WAIT.ms),
      end = (f, v) => {
        clearTimeout(tm);
        E.line = E.fail = null;
        f(v);
      };
    E.fail = err => end(no, err);
    E.line = l => {
      L.push(l);
      if (until.test(l)) end(ok, L);
    };
    for (const s of say) E.w.postMessage(s);
  });
}
function chEngineStop() {
  const E = CHE;
  CHE = null;
  if (E) chEngineOff(E);
}
function chEngineOff(E) {
  E.off = true;
  if (E.w) E.w.terminate();
  if (E.fail) E.fail(new Error('stopped'));
}
/* a position in one line (FEN), the way the engine wants it */
function chFenOf(G) {
  const rows = [];
  for (let r = 0; r < 8; r++)
    rows.push(
      G.B.slice(r * 8, r * 8 + 8)
        .map(p => p || '1')
        .join('')
        .replace(/1+/g, n => n.length)
    );
  return `${rows.join('/')} ${G.turn} ${G.cs || '-'} ${G.ep >= 0 ? chName(G.ep) : '-'} 0 1`;
}
/* how good is this position, and what's best? cp and mate are from White's side: cp in hundredths of a pawn, mate the number of
   moves (minus when Black mates). pv is the line the engine expects, best move first */
async function chLook(G, depth = 13, ms = 700) {
  const w = G.turn === 'w' ? 1 : -1;
  if (!chLegal(G).length) return { cp: chCheck(G) ? -10000 * w : 0, mate: chCheck(G) ? 0 : null, pv: [] };
  const L = await chTell([`position fen ${chFenOf(G)}`, `go depth ${depth} movetime ${ms}`], /^bestmove/),
    at = L.map(l => /^info .*\bscore (cp|mate) (-?\d+) (?!\w*bound).*?\bpv (.+)$/.exec(l))
      .filter(Boolean)
      .pop(),
    best = L[L.length - 1].split(' ')[1];
  if (!at) return { cp: 0, mate: null, pv: [best] };
  const n = +at[2];
  return {
    cp: at[1] === 'cp' ? n * w : (n > 0 ? 10000 - n : -10000 - n) * w,
    mate: at[1] === 'mate' ? n * w : null,
    pv: at[3].trim().split(' '),
  };
}
// #endregion
// #region the names of the openings
let CH_ECO = null; /* a position's key → its opening */
/* a short key for a position: where everything stands and whose turn it is (FNV-1a, written in base 36) */
function chKey(G) {
  let h = 2166136261;
  for (const ch of G.B.map(p => p || '.').join('') + G.turn) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return h.toString(36);
}
async function chOpenings(res) {
  if (CH_ECO) return;
  const M = new Map();
  for (const l of (await res.text()).split('\n')) {
    const [k, eco, name, m] = l.split('\t');
    if (m) M.set(k, { eco, name, m });
  }
  CH_ECO = M;
}
// #endregion
