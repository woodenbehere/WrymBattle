/* v3.285: Bobby's chess library: the openings, good moves, tactics, endgames, famous games and words of 3270 to 3290, with one search
   over all of it (and over the school, the guide and the names of 3,800 openings), and a board to look an opening up by its moves */
// #region finding things
let CHV = null; /* the library's page that's open. here(): opens it again the way it is now, for coming back to */
let chLibQ = '' /* what's typed in the search */,
  chLibTop = 0; /* and how far down its page you were */
const chShelfTop = {}; /* the same for each shelf */
function chLibStop() {
  if (!CHV) return;
  if (CHV.pos) chEngineStop(); /* only the board for looking things up uses it */
  CHV = null;
}
const chBookList = () => CH_BOOK.flatMap(r => r.list);
/* the page about an opening, from its full name. The ones inside a bigger opening (a Najdorf is a Sicilian too) don't have ^ in their
   pattern, and get asked first */
const chBookFor = name => {
  const own = O => (O.re.source[0] === '^' ? 1 : 0);
  return chBookList()
    .sort((a, b) => own(a) - own(b))
    .find(O => O.re.test(name));
};
/* plain letters: no tags, accents, apostrophes or capitals */
const chPlain = t =>
  String(t)
    .replace(/<[^>]+>/g, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f’']/g, '')
    .replace(/[łŁ]/g, 'l')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .toLowerCase()
    .trim();
/* everything that can be found. r: where it is (chLibOpen); t: its name; s: a line about it; k: what kind of thing; h: its words */
let chIndexed = null;
function chIndex() {
  if (chIndexed) return chIndexed;
  const lesson = (kind, up) => L => ({
    r: 's:' + L.id,
    t: L.t,
    s: L.s,
    k: kind,
    up,
    h: [L.idea, L.when, L.watch, ...L.lines.flatMap(l => [l.t, l.s])],
  });
  chIndexed = [
    ...chBookList().flatMap(O => [
      { r: O.id, t: O.t, s: O.s, k: 'Opening', up: 3, h: [O.eco, O.idea, O.w, O.b, O.use, O.watch, O.m] },
      ...O.br.map((b, i) => ({ r: `${O.id}:${i + 1}`, t: `${O.t}: ${b[0]}`, s: b[2], k: 'Opening', up: 1, h: [] })),
    ]),
    ...CH_CLASSIC.map(X => ({ r: X.id, t: X.t, s: X.s, k: 'Good move', up: 2, h: [X.idea, X.use, X.watch] })),
    ...CH_TACTICS.map(lesson('Tactic', 2)),
    ...CH_ENDINGS.map(lesson('Endgame', 2)),
    ...CH_FAMOUS.map(X => ({ r: X.id, t: X.t, s: chWho(X), k: 'Famous game', up: 2, h: [X.s, X.story, X.learn, X.m] })),
    ...CH_WORDS.map(([t, s], i) => ({ r: 'w:' + i, t, s, k: 'Word', up: 1, h: [] })),
    ...CH_SCHOOL.flatMap(r => r.list.map(lesson('Lesson', 0))),
    ...CH_GUIDE.map((p, i) => ({
      r: 'p:' + (i + 1),
      t: p.t,
      s: 'From the guide to the rules',
      k: 'Guide',
      up: 0,
      h: p.b,
    })),
  ].map(e => ({
    ...e,
    pt: ' ' + chPlain(e.t),
    ps: ' ' + chPlain(e.s),
    ph: ' ' + chPlain(e.h.filter(Boolean).join(' ')),
  }));
  return chIndexed;
}
/* every word you typed has to be there somewhere. One that starts a word of the name counts most */
function chFind(q) {
  const words = chPlain(q).split(' ').filter(Boolean);
  if (!words.length) return [];
  return chIndex()
    .map(e => {
      let n = e.up;
      for (const w of words) {
        const at = e.pt.includes(' ' + w)
          ? 9
          : e.pt.includes(w)
            ? 5
            : e.ps.includes(' ' + w)
              ? 3
              : e.ph.includes(' ' + w)
                ? 1
                : 0;
        if (!at) return null;
        n += at;
      }
      return { e, n };
    })
    .filter(Boolean)
    .sort((a, b) => b.n - a.n)
    .map(x => x.e);
}
/* the openings (and the branches of them) that begin with these moves */
function chFindLine(mv) {
  const at = new Set(
    chBookList().flatMap(O =>
      chLines(O)
        .map((l, i) => (mv.every((s, k) => l.ms[k] && l.ms[k].san === s) ? (i ? `${O.id}:${i}` : O.id) : ''))
        .filter(Boolean)
    )
  );
  /* a branch is listed only when its opening isn't there already */
  return chIndex().filter(e => at.has(e.r) && !(e.r.includes(':') && at.has(e.r.split(':')[0])));
}
/* the names of all the openings, for the search and the board */
async function chNames() {
  if (CH_ECO) return;
  const r = await fetch(CH_ENGINE_FILES[2]);
  if (!r.ok) throw new Error('no openings');
  await chOpenings(r);
}
/* …the ones with all your words in them, each with the shortest way there */
function chFindNames(q) {
  const words = chPlain(q).split(' ').filter(Boolean),
    got = new Map();
  if (!CH_ECO || !words.length) return [];
  for (const o of CH_ECO.values()) {
    const p = ' ' + chPlain(o.name) + ' ' + o.eco.toLowerCase();
    if (words.every(w => p.includes(' ' + w)) && !(got.has(o.name) && got.get(o.name).m.length <= o.m.length))
      got.set(o.name, o);
  }
  return [...got.values()].sort((a, b) => a.name.length - b.name.length);
}
/* moves typed in the search: "e4 c5" or "1. e4 e5 2. Nf3", however the phone's keyboard wrote them */
function chTyped(q) {
  let G = chInit();
  const out = [];
  for (const t of q
    .replace(/\d+\s*\.+/g, ' ')
    .split(/\s+/)
    .filter(Boolean)) {
    const m =
      chSanMove(G, t) ||
      chSanMove(G, t.toLowerCase()) ||
      chSanMove(G, /^o/i.test(t) ? t.toUpperCase() : t[0].toUpperCase() + t.slice(1).toLowerCase());
    if (!m) return [];
    out.push(chNote(G, m));
    G = chMake(G, m);
  }
  return out;
}
/* "1. e4 e5 2. Nf3" */
const chNumbered = san => san.map((m, k) => (k % 2 ? '' : `${k / 2 + 1}. `) + m).join(' ');
// #endregion
// #region the front page and the shelves
const chWho = X => `${X.w} against ${X.b}, ${X.where}`;
const chLink = (r, t, s = '', st = '') =>
  `<button type="button" class="btn" data-ch="lb" data-i="${r}">${st}${t}${s ? `<small>${s}</small>` : ''}</button>`;
const chShelves = () => [
  { id: 'book', t: 'Openings', s: `${chBookList().length} of them, with plans for both sides` },
  { id: 'classic', t: 'Good moves', s: 'What strong players do without thinking' },
  { id: 'tactics', t: 'Tactics', s: 'Tricks that win things. Find them yourself' },
  { id: 'endings', t: 'Endgames', s: 'Finishing it, or getting away with a draw' },
  { id: 'games', t: 'Famous games', s: 'Ten of the best, move by move' },
  { id: 'words', t: 'Words', s: 'What they all mean' },
];
/* open it fresh, from the journal, the guide or the school */
function chLibrary(back) {
  chLibQ = '';
  chLibTop = 0;
  chLib(back);
}
function chLib(back) {
  const top = chLibTop;
  chStop();
  chOpen(
    '<h3>Bobby’s Chess Library</h3>' +
      '<input type="search" id="chFind" aria-label="Search the library" placeholder="Sicilian, fork, e4 c5…" autocomplete="off" autocapitalize="off" spellcheck="false">' +
      '<div id="chFound" class="chfound"></div>' +
      '<div class="chrow"><button type="button" class="btn" data-ch="close">Close</button></div>',
    back
  );
  CHV = {
    here: () => {
      chLibTop = chSheet.firstChild.scrollTop;
      return () => chLib(back);
    },
  };
  const f = $('chFind');
  f.value = chLibQ;
  f.addEventListener('input', () => {
    chLibQ = f.value;
    chFoundDraw();
  });
  chFoundDraw();
  chSheet.firstChild.scrollTop = top;
  if (/^http/.test(location.protocol)) chNames().then(chFoundDraw, () => {});
}
/* under the search: what it found, or the shelves */
function chFoundDraw() {
  const box = $('chFound');
  if (!box) return;
  const q = chLibQ.trim();
  if (!q) {
    box.innerHTML =
      `<div class="chtop"><img alt="" src="${drawBobbyPortrait()}"><p>“Everything I’ve got on chess is in here. Type what you’re after, or have a look along the shelves.”</p></div>` +
      `<div class="chgames chrooms">${chShelves()
        .map(s => chLink('shelf:' + s.id, s.t, s.s))
        .join('')}</div>` +
      `<div class="chgames">${chLink('f:', 'Look an opening up by its moves', 'Play them on the board, and I’ll tell you what it’s called and where it goes')}</div>`;
    return;
  }
  const mv = chTyped(q),
    L = mv.length ? chFindLine(mv) : chFind(q),
    names = mv.length ? [] : chFindNames(q),
    most = 14;
  box.innerHTML =
    (mv.length
      ? `<div class="chgames">${chLink('f:' + mv.join(' '), chNumbered(mv), 'See this on the board, and what it’s called')}</div>`
      : '') +
    (L.length
      ? `<div class="chgames">${L.slice(0, most)
          .map(e => chLink(e.r, e.t, e.s, `<i class="chst">${e.k}</i>`))
          .join('')}</div>`
      : '') +
    (L.length > most ? `<p class="chsub">And ${L.length - most} more. Another word would narrow it down.</p>` : '') +
    (names.length
      ? `<h3>From the big list of openings</h3><div class="chgames">${names
          .slice(0, 8)
          .map(o => chLink('f:' + o.m, esc(chNamed(o)), chNumbered(o.m.split(' ')), `<i class="chst">${o.eco}</i>`))
          .join('')}</div>` + (names.length > 8 ? `<p class="chsub">And ${names.length - 8} more.</p>` : '')
      : '') +
    (mv.length || L.length || names.length
      ? ''
      : '<p>“Nothing by that name. Try one word of it, or type the moves.”</p>');
}
/* the openings can be narrowed down: which side you have, and how wild you like it */
const CH_WILD = ['', 'quiet', 'lively', 'sharp'],
  chPickBy = { side: '', wild: 0 };
function chPicker() {
  const b = (i, t, on) =>
    `<button type="button" class="btn chmini${on ? ' chgo' : ''}" aria-pressed="${on}" data-ch="lbpick" data-i="${i}">${t}</button>`;
  return (
    `<p>${b('w', 'With White', chPickBy.side === 'w')} ${b('b', 'With Black', chPickBy.side === 'b')} ` +
    `${[1, 2, 3].map(n => b(n, CH_WILD[n], chPickBy.wild === n)).join(' ')}</p>`
  );
}
/* a shelf: everything of one kind */
function chShelf(id, back, to) {
  chStop();
  const rooms = L => `<div class="chgames chrooms">${L.join('')}</div>`,
    lessons = L => rooms(L.map(L => chLink('s:' + L.id, L.t, L.s, chMarks(L)))),
    shelf = {
      book: () =>
        chPicker() +
        CH_BOOK.map(r => ({
          ...r,
          list: r.list.filter(
            O => (!chPickBy.side || O.side === chPickBy.side) && (!chPickBy.wild || O.sharp === chPickBy.wild)
          ),
        }))
          .filter(r => r.list.length)
          .map(
            r =>
              `<h3>${r.t}</h3>${rooms(r.list.map(O => chLink(O.id, O.t, O.s, `<i class="chst">${O.eco.slice(0, 3)}</i>`)))}`
          )
          .join(''),
      classic: () => rooms(CH_CLASSIC.map(X => chLink(X.id, X.t, X.s))),
      tactics: () => '<p>Find the move yourself. If you’re stuck, there’s a hint.</p>' + lessons(CH_TACTICS),
      endings: () =>
        '<p>Watch it once, then do it from memory. Some you can try on me, and beating me gets you the ★ too.</p>' +
        lessons(CH_ENDINGS),
      games: () => rooms(CH_FAMOUS.map(X => chLink(X.id, X.t, `${chWho(X)}. ${X.s}`))),
      words: () =>
        `<div class="chwords">${CH_WORDS.map(([t, s, r], i) => `<p id="chWord${i}"><b>${t}.</b> ${s}${r ? ` <button type="button" class="btn chmini" data-ch="lb" data-i="${r}">See it</button>` : ''}</p>`).join('')}</div>`,
    };
  chOpen(
    `<h3>${chShelves().find(s => s.id === id).t}</h3>${shelf[id]()}<div class="chrow"><button type="button" class="btn" data-ch="close">Back</button></div>`,
    back
  );
  const p = chSheet.firstChild;
  CHV = {
    here: () => {
      chShelfTop[id] = p.scrollTop;
      return () => chShelf(id, back);
    },
  };
  if (to != null) {
    const w = $('chWord' + to);
    w.classList.add('chyour');
    w.scrollIntoView({ block: 'center' });
  } else p.scrollTop = chShelfTop[id] || 0;
}
/* open anything in the library. r: an opening's id (:1 for its first branch); c-, g-, t-, e- and m- ids; s: a lesson; w: a word; p: a page
   of the guide; f: the board, with these moves; shelf: a shelf */
function chLibOpen(r, back) {
  const [a, b] = r.split(':');
  if (a === 'shelf') return chShelf(b, back);
  if (a === 'f') return chFinder(back, b ? b.split(' ') : []);
  if (a === 'w') return chShelf('words', back, +b);
  if (a === 'p') return chGuide(+b, back);
  if (a === 's') return chLesson(chLessonBy(b), back);
  const X = [...chBookList(), ...CH_CLASSIC, ...CH_FAMOUS].find(X => X.id === a);
  return X ? chView(X, back, { i: +b || 0 }) : chLesson(chLessonBy(a), back);
}
/* what a link to it says */
function chLibName(r) {
  const X = [...chBookList(), ...CH_CLASSIC, ...CH_FAMOUS].find(X => X.id === r) || chLessonBy(r);
  return X.t;
}
// #endregion
// #region a page with a board: an opening, a good move or a famous game
/* its lines, ready to step through (as for a lesson, 3260) */
function chLines(X) {
  X.L = X.L || { fen: X.fen, lines: [{ pgn: X.m }, ...(X.br || []).map(b => ({ pgn: b[1] }))] };
  return chScript(X.L);
}
/* how good a position is, in words. cp: hundredths of a pawn, from White's side */
function chScoreSays(cp) {
  const a = Math.abs(cp),
    who = cp > 0 ? 'White’s' : 'Black’s';
  return a < 25 ? 'about even' : a < 80 ? `${who} a bit better` : a < 200 ? `${who} clearly better` : `${who} winning`;
}
const chScore = cp => (cp < 0 ? '−' : '+') + (Math.abs(cp) / 100).toFixed(1);
/* open it. i: which line (0 is the main one); k: how many moves in */
function chView(X, back, { i = 0, k } = {}) {
  chStop();
  const book = !!X.br,
    story = X.story,
    all = chLines(X),
    main = all[0].ms,
    /* a line starts where it's named: an opening at the moves that make it, a branch where it leaves the main line */
    from = n => (n ? all[n].ms.findIndex((q, j) => !main[j] || q.san !== main[j].san) + 1 : X.at || 0),
    b = (t, x) => (x ? `<p><b>${t}</b> ${x}</p>` : ''),
    links = (t, L) =>
      L && L.length
        ? `<p><b>${t}</b> ${L.map(r => `<button type="button" class="btn chmini" data-ch="lb" data-i="${r}">${r[1] === ':' ? chLessonBy(r.slice(2)).t : chLibName(r)}</button>`).join(' ')}</p>`
        : '';
  chOpen(
    `<h3>${X.t}</h3><p class="chsub">${
      story
        ? `${chWho(X)} · ${X.r === '1-0' ? 'White' : 'Black'} won`
        : book
          ? `${X.eco} · ${X.side === 'w' ? 'White’s' : 'Black’s'} choice · ${CH_WILD[X.sharp]}`
          : X.s
    }</p><div class="chles chrv chbk"><div class="chbd"><canvas width="432" height="432" role="img" aria-label="The board"></canvas>` +
      '<div class="chnav"><button type="button" class="btn" data-ch="lbgo" data-i="start" aria-label="To the start">«</button><button type="button" class="btn" data-ch="lbgo" data-i="-1" aria-label="Back a move">‹</button><span id="chPly"></span><button type="button" class="btn" data-ch="lbgo" data-i="1" aria-label="On a move">›</button><button type="button" class="btn" data-ch="lbgo" data-i="end" aria-label="To the end">»</button></div></div>' +
      `<div class="chtx"><div id="chNoteBox" role="status"></div><div class="chmv" id="chMvs"></div>` +
      (story
        ? `<p>${story}</p>${X.star ? `<div class="chrow"><button type="button" class="btn" data-ch="lbstar">Go to the famous move</button></div>` : ''}${b('What to take from it.', X.learn)}`
        : `<p>${X.idea}</p>`) +
      (book
        ? `<div class="chgames" id="chBrs">${[['The main line', '', ''], ...X.br].map((q, n) => `<button type="button" class="btn" data-ch="lbline" data-i="${n}">${q[0]}${q[2] ? `<small>${q[2]}</small>` : ''}</button>`).join('')}</div>`
        : '') +
      b('White’s plan.', X.w && book && X.w) +
      b('Black’s plan.', X.b && book && X.b) +
      b('When to use it.', X.use) +
      b('Look out.', X.watch) +
      (book
        ? `<p><b>The engine says</b> ${chScoreSays(X.ev)} at the end of the main line (${chScore(X.ev)}).</p>`
        : '') +
      links('Learn it.', X.les && X.les.map(l => 's:' + l)) +
      links('See also.', X.see) +
      '</div></div><div class="chrow"><button type="button" class="btn" data-ch="close">Back</button>' +
      (story
        ? '<button type="button" class="btn" data-ch="lbreview">Go over it with the engine</button>'
        : '<button type="button" class="btn" data-ch="lbplay" id="chPlayIt">Play on from here</button>') +
      '</div>',
    back
  );
  chSheet.firstChild.classList.add('rv');
  const V = (CHV = {
    X,
    back,
    from,
    i,
    k: k == null ? from(i) : k,
    here: () => {
      const at = { i: V.i, k: V.k };
      return () => chView(X, back, at);
    },
  });
  chArrow = d => chViewGo(V.k + d);
  chViewLine();
}
/* show another of its lines: the list of its moves, to tap on */
function chViewLine() {
  const { X, i } = CHV,
    { ms, pos } = chLines(X)[i];
  $('chMvs').innerHTML = ms
    .map((q, k) => {
      const w = pos[k].turn === 'w';
      return `${w || !k ? `<i>${chMoveNo({ pos }, k)}</i>` : ''}<button type="button" data-ch="lbto" data-i="${k + 1}">${q.san}</button>`;
    })
    .join('');
  const L = $('chBrs');
  if (L) [...L.children].forEach((b, n) => b.classList.toggle('chgo', n === i));
  chViewDraw();
}
function chViewGo(k) {
  const V = CHV,
    { ms, pos } = chLines(V.X)[V.i];
  k = Math.max(0, Math.min(ms.length, k));
  if (k === V.k) return;
  if (k === V.k + 1) chSound(pos[V.k], ms[V.k].m);
  V.k = k;
  chViewDraw();
}
function chViewDraw() {
  const { X, i, k } = CHV,
    line = chLines(X)[i],
    { ms, pos } = line,
    flip = X.side === 'b',
    q = ms[k - 1],
    c = chSheet.querySelector('.chrv .chbd canvas').getContext('2d');
  chBoard(c, pos[k], { last: q ? q.m : null, flip });
  $('chPly').textContent = q ? `${chMoveNo(line, k - 1)} ${q.san}` : 'Start';
  chNoteBox(
    q
      ? `<p><b>${chMoveNo(line, k - 1)} ${q.san}</b> ${q.info.note}</p>`
      : `<p class="chsub">Press › to go through it, or tap a move.</p>`
  );
  const [s, p, n, e] = chSheet.querySelectorAll('.chnav button');
  s.disabled = p.disabled = !k;
  n.disabled = e.disabled = k === ms.length;
  /* the move that's on the board, lit up in the list and in sight */
  const L = $('chMvs');
  for (const b of L.querySelectorAll('button')) {
    const on = +b.dataset.i === k;
    b.classList.toggle('on', on);
    if (on) L.scrollTop = b.offsetTop - L.offsetTop - L.clientHeight / 2 + b.offsetHeight / 2;
  }
  const go = $('chPlayIt');
  if (go) go.disabled = !chLegal(pos[k]).length;
}
/* on a phone the board may have been scrolled out of sight by the time a button further down changes it */
const chSeeBoard = () => chSheet.querySelector('.chrv .chbd').scrollIntoView({ block: 'nearest' });
// #endregion
// #region looking an opening up by its moves
function chFinder(back, san = [], flip = false) {
  chStop();
  const F = (CHV = {
    back,
    flip,
    pos: [chInit()],
    ms: [],
    san: [],
    sel: -1,
    moves: [],
    n: 0 /* goes up with every change, so the engine knows when to look again */,
    said: '',
    here: () => {
      const L = [...F.san],
        f = F.flip;
      return () => chFinder(back, L, f);
    },
  });
  for (const s of san) {
    const m = chSanMove(F.pos[F.ms.length], s);
    if (!m) break;
    chFindMove(F, m);
  }
  chOpen(
    '<h3>Look it up by its moves</h3><div class="chles chrv chbk"><div class="chbd"><canvas width="432" height="432" role="img" aria-label="The board. Tap a piece, then where it goes"></canvas>' +
      '<div class="chnav chnav3"><button type="button" class="btn" data-ch="lbundo" aria-label="Take back a move">‹</button><span id="chPly"></span><button type="button" class="btn" data-ch="lbflip" aria-label="Turn the board round">⇅</button></div></div>' +
      '<div class="chtx"><div id="chNoteBox" role="status"></div><p class="chln" id="chLineIs"></p><div id="chOnward" class="chgames"></div></div></div>' +
      '<div class="chrow"><button type="button" class="btn" data-ch="close">Back</button><button type="button" class="btn" data-ch="lbclear">Start again</button><button type="button" class="btn" data-ch="lbfplay" id="chPlayIt">Play on from here</button></div>',
    back
  );
  chSheet.firstChild.classList.add('rv');
  chArrow = d => d < 0 && chFindUndo();
  chSheet.querySelector('.chbd canvas').addEventListener('pointerdown', e => {
    const r = e.target.getBoundingClientRect(),
      f = Math.floor(((e.clientX - r.left) / r.width) * 9 - 0.625),
      k = Math.floor(((e.clientY - r.top) / r.height) * 9 - 0.375);
    if (f >= 0 && f < 8 && k >= 0 && k < 8) chFindTap(F.flip ? (7 - k) * 8 + 7 - f : k * 8 + f);
  });
  chFindDraw();
  chFindLook(F);
}
function chFindMove(F, m) {
  const G = F.pos[F.ms.length];
  F.san.push(chNote(G, m));
  F.ms.push(m);
  F.pos.push(chMake(G, m));
  F.sel = -1;
  F.moves = [];
  F.n++;
}
function chFindTap(s) {
  const F = CHV,
    G = F.pos[F.ms.length],
    p = G.B[s],
    m = F.moves.find(m => m.t === s);
  if (m) return chFindPlay(m);
  F.sel = p && chW(p) === (G.turn === 'w') && s !== F.sel ? s : -1;
  F.moves = F.sel < 0 ? [] : chLegal(G).filter(m => m.f === s);
  chFindDraw();
}
function chFindPlay(m) {
  const F = CHV;
  chSound(F.pos[F.ms.length], m);
  chFindMove(F, m);
  chFindDraw();
  chFindLook(F);
}
function chFindUndo() {
  const F = CHV;
  if (!F.ms.length) return;
  F.ms.pop();
  F.san.pop();
  F.pos.pop();
  F.sel = -1;
  F.moves = [];
  F.n++;
  chFindDraw();
  chFindLook(F);
}
/* the moves from here that have a name, or lead to one. n: how many named openings lie that way, so the main roads come first */
function chOnward(F) {
  const G = F.pos[F.ms.length],
    at = CH_ECO.get(chKey(G)),
    ways = new Map();
  /* by the moves you made, and by the usual order of moves to this position, if that's another */
  for (const start of new Set([F.san.join(' '), at ? at.m : F.san.join(' ')])) {
    const head = start ? start + ' ' : '';
    for (const o of CH_ECO.values())
      if (o.m.startsWith(head)) {
        const next = o.m.slice(head.length).split(' ')[0];
        ways.set(next, (ways.get(next) || 0) + 1);
      }
  }
  return [...ways]
    .map(([san, n]) => ({ san, n, m: chSanMove(G, san) }))
    .filter(w => w.m)
    .map(w => ({ ...w, o: CH_ECO.get(chKey(chMake(G, w.m))) }))
    .sort((a, b) => b.n - a.n);
}
function chFindDraw() {
  const F = CHV,
    k = F.ms.length,
    G = F.pos[k],
    line = { pos: F.pos };
  chBoard(chSheet.querySelector('.chrv .chbd canvas').getContext('2d'), G, {
    last: k ? F.ms[k - 1] : null,
    sel: F.sel,
    moves: F.moves,
    flip: F.flip,
  });
  $('chPly').textContent = k ? `${chMoveNo(line, k - 1)} ${F.san[k - 1]}` : 'Start';
  chSheet.querySelector('.chnav button').disabled = !k;
  $('chPlayIt').disabled = !k || !chLegal(G).length;
  const out = [];
  if (k) out.push(`<p class="chsub">${chNumbered(F.san)}</p>`);
  else out.push('<p>“Go on, play the moves, for both sides. I’ll tell you what it’s called.”</p>');
  if (CH_ECO) {
    /* its name, or the last one it had */
    let o = null,
      i = k;
    for (; i > 0 && !o; i--) o = CH_ECO.get(chKey(F.pos[i]));
    if (o) {
      const O = chBookFor(o.name),
        same = i === k - 1;
      out.push(
        `<p>${same ? '' : 'Nobody’s named this one. It came out of the '}<b>${esc(chNamed(o))}</b> (${o.eco})${same ? '' : '.'}${O ? ` <button type="button" class="btn chmini" data-ch="lb" data-i="${O.id}">Read about it</button>` : ''}</p>`
      );
    } else if (k) out.push('<p>I’ve no name for that. You’re on your own!</p>');
  } else if (F.off)
    out.push(
      '<p>I can’t get at the names just now. They need the internet the first time. After that they’re here for good.</p>'
    );
  chNoteBox(out.join(''));
  $('chLineIs').hidden = !k || F.off;
  if (k && F.saidAt !== F.n) $('chLineIs').textContent = 'Having a look…';
  const ways = CH_ECO ? chOnward(F).slice(0, 8) : [];
  $('chOnward').innerHTML = ways.length
    ? `<h3>${k ? 'From here' : 'Ways to begin'}</h3>${ways.map(w => `<button type="button" class="btn" data-ch="lbway" data-i="${w.san}">${chMoveNo(line, k)} ${w.san}<small>${w.o ? esc(chNamed(w.o)) : 'on the way to something'}${w.n > 1 ? ` · ${w.n} named lines` : ''}</small></button>`).join('')}`
    : '';
}
/* what the engine makes of it. One question at a time: if you've moved on meanwhile, it looks again */
async function chFindLook(F) {
  if (F.busy) return;
  F.busy = true;
  try {
    if (!/^http/.test(location.protocol)) throw new Error('no engine');
    await chNames();
    if (CHV !== F) return;
    chFindDraw();
    await chEngine();
    while (CHV === F && F.saidAt !== F.n) {
      const n = F.n,
        G = F.pos[F.ms.length],
        e = F.ms.length ? await chLook(G, 14, 800) : null;
      if (CHV !== F) return;
      if (n !== F.n) continue;
      F.saidAt = n;
      if (e) $('chLineIs').textContent = chFindSays(G, e);
    }
  } catch {
    if (CHV !== F) return;
    F.off = true;
    chFindDraw();
  } finally {
    F.busy = false;
  }
}
/* "+0.3, a bit better for White. Best: Nf3 Nc6 Bb5" */
function chFindSays(G, e) {
  if (!chLegal(G).length) return chCheck(G) ? 'That’s checkmate.' : 'That’s stalemate.';
  const best = chSeqText(G, chLine(G, e.pv, 5)),
    how =
      e.mate != null
        ? `${e.mate > 0 ? 'White' : 'Black'} mates in ${Math.abs(e.mate)}`
        : `${chScore(e.cp)}, ${chScoreSays(e.cp)}`;
  return `${how}. Best: ${best}`;
}
function chSeqText(G, ms) {
  return ms
    .map(m => {
      const t = chNote(G, m);
      G = chMake(G, m);
      return t;
    })
    .join(' ');
}
// #endregion
// #region what the buttons do
CH_ACT.library = () => {
  /* from the guide or the school: closing it goes back there */
  const b = CHT && CHT.back,
    i = CHT ? CHT.i : 0;
  chLibrary(CHT ? () => chGuide(i, b) : chSheet.hidden ? null : () => chSchool(chHome));
};
CH_ACT.lb = b => {
  const back = CHV
    ? CHV.here()
    : (
        ({ L, back }) =>
        () =>
          chLesson(L, back)
      )(CHL);
  chLibOpen(b.dataset.i, back);
};
CH_ACT.lbpick = b => {
  const i = b.dataset.i;
  if (+i) chPickBy.wild = chPickBy.wild === +i ? 0 : +i;
  else chPickBy.side = chPickBy.side === i ? '' : i;
  CHV.here()();
};
CH_ACT.lbgo = b => {
  const d = b.dataset.i;
  chViewGo(d === 'start' ? 0 : d === 'end' ? 999 : CHV.k + +d);
};
CH_ACT.lbto = b => chViewGo(+b.dataset.i);
CH_ACT.lbstar = () => {
  chViewGo(CHV.X.star);
  chSeeBoard();
};
CH_ACT.lbline = b => {
  CHV.i = +b.dataset.i;
  CHV.k = CHV.from(CHV.i);
  chViewLine();
  chSeeBoard();
};
/* the position that's showing, played out against Bobby */
CH_ACT.lbplay = () => {
  const { X, i, k, back } = CHV,
    { pos, ms } = chLines(X)[i];
  chPractice(pos[k], X.side, {
    cap: chTakenBy(
      pos,
      ms.map(q => q.m),
      k
    ),
    say: 'Out of the book and on to the board. Let’s see it.',
    to: 'the library',
    go: () => chView(X, back, { i, k }),
  });
};
CH_ACT.lbreview = () => {
  const { X } = CHV,
    back = CHV.here();
  chReview(
    {
      w: X.w,
      b: X.b,
      r: X.r,
      ev: X.t,
      date: X.where.replace(/^.*, /, ''),
      you: '',
      m: chLines(X)[0]
        .ms.map(q => q.san)
        .join(' '),
    },
    back
  );
};
CH_ACT.lbway = b => {
  const F = CHV;
  chFindPlay(chSanMove(F.pos[F.ms.length], b.dataset.i));
  chSeeBoard();
};
CH_ACT.lbundo = () => chFindUndo();
CH_ACT.lbclear = () => chFinder(CHV.back, [], CHV.flip);
CH_ACT.lbflip = () => {
  CHV.flip = !CHV.flip;
  chFindDraw();
};
CH_ACT.lbfplay = () => {
  const { pos, ms, san, flip, back } = CHV,
    k = ms.length;
  chPractice(pos[k], flip ? 'b' : 'w', {
    cap: chTakenBy(pos, ms, k),
    say: 'Out of the book and on to the board. Let’s see it.',
    to: 'the library',
    go: () => chFinder(back, san, flip),
  });
};
/* from the review of a game: the page on its opening, or if there isn't one, the board with its moves */
CH_ACT.rvlib = () => {
  const { g, back, book, names, san } = CHR,
    O = chBookFor(names[book].name),
    to = () => chReview(g, back);
  O ? chView(O, to) : chFinder(to, san.slice(0, book), g.you === 'b');
};
/* at the foot of a lesson: the library's page on the same opening or trap */
const chInLib = L => {
  const O = chBookList().find(O => O.les && O.les.includes(L.id));
  return O
    ? `<p><b>In the library.</b> <button type="button" class="btn chmini" data-ch="lb" data-i="${O.id}">${O.t}</button></p>`
    : '';
};
// #endregion
