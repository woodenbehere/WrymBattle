/* v3.280: around the chessboard — the pieces each player has taken, the moves so far (with a file to keep), and Bobby's guide to chess */
// #region the pieces each player has taken
const CH_WORTH = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
/* a little tray under each portrait: the big pieces, then the pawns, and how far ahead that player is */
function chTrays(H) {
  const c = H.c,
    lead = chAheadBy(H),
    his = H.you === 'w' ? 'b' : 'w';
  for (const [cap, cx, up] of [
    [H.cap[his], 30, -lead],
    [H.cap[H.you], 226, lead],
  ]) {
    if (!cap) continue;
    c.setTransform(3, 0, 0, 3, 0, 0);
    c.fillStyle = '#8a5a2e';
    c.fillRect(cx - 25, 69, 50, 20);
    c.fillStyle = '#b48e60';
    c.fillRect(cx - 24, 70, 48, 18);
    const all = [...cap].sort((a, b) => CH_WORTH[b.toLowerCase()] - CH_WORTH[a.toLowerCase()]);
    /* two canvas pixels for each pixel of the piece: two thirds of its size on the board */
    c.setTransform(2, 0, 0, 2, 0, 0);
    for (const [row, y, step] of [
      [all.filter(p => p.toLowerCase() !== 'p'), 70.4, 6.6],
      [all.filter(p => p.toLowerCase() === 'p'), 79, 5.7],
    ])
      row.forEach((p, i) => chPiece(c, p, Math.round((cx - 23.6 + Math.min(i, 8) * step) * 1.5), Math.round(y * 1.5)));
    if (up > 0) {
      c.setTransform(3, 0, 0, 3, 0, 0);
      c.fillStyle = '#ffd34a';
      c.font = 'bold 6px monospace';
      c.textAlign = 'center';
      c.textBaseline = 'alphabetic';
      c.fillText('+' + up, cx, 95.5);
      c.textAlign = 'start';
    }
  }
}
hook(
  'chDraw',
  'v3.280: the pieces each player has taken',
  cd =>
    function () {
      const r = cd.apply(this, arguments);
      if (CHG) chTrays(CHG);
      return r;
    }
);
// #endregion
// #region what a move sounds like
/* v3.282: the piece that's taken, then a crowning, then check, checkmate or stalemate, one after the other.
   Works from the position before the move. side: yours; true if the move ends the game */
function chSound(G, m, side = 'w') {
  const you = chW(m.p) === (side === 'w'),
    N = chMake(G, m),
    chk = chCheck(N),
    end = !chLegal(N).length,
    long = { p: 0.22, n: 0.8, b: 0.45, r: 0.55, q: 0.85 };
  let at = 0;
  if (m.x) {
    const pc = m.x.toLowerCase();
    SND.fx('chTake', { pc, lost: !you });
    at = long[pc];
  } else SND.fx('tick');
  if (m.p.toLowerCase() === 'p' && (m.t < 8 || m.t >= 56)) {
    SND.fx('chCrown', at);
    at += 0.75;
  }
  if (end) SND.fx(...(chk ? ['chMate', { at, won: you }] : ['chStale', at]));
  else if (chk) SND.fx('chCheck', { at, yours: !you });
  return end;
}
// #endregion
// #region the moves, in chess notation, and the file
const chName = s => 'abcdefgh'[s & 7] + (8 - (s >> 3));
/* a move the way chess books write it: Nf3, exd5, O-O, R1e2, e8=Q+, Qh4# */
function chNote(G, m) {
  const t = m.p.toLowerCase(),
    N = chMake(G, m),
    end = chCheck(N) ? (chLegal(N).length ? '+' : '#') : '';
  if (m.cas != null) return (m.t > m.f ? 'O-O' : 'O-O-O') + end;
  if (t === 'p')
    return (
      (m.x ? 'abcdefgh'[m.f & 7] + 'x' : '') +
      chName(m.t) +
      (m.t < 8 || m.t >= 56 ? '=' + (m.pro || 'Q').toUpperCase() : '') +
      end
    );
  /* another piece of the same kind could go there too: say which, by its file if that settles it, or its rank */
  const twins = chLegal(G).filter(o => o.p === m.p && o.t === m.t && o.f !== m.f),
    which = !twins.length
      ? ''
      : !twins.some(o => (o.f & 7) === (m.f & 7))
        ? chName(m.f)[0]
        : !twins.some(o => o.f >> 3 === m.f >> 3)
          ? chName(m.f)[1]
          : chName(m.f);
  return t.toUpperCase() + which + (m.x ? 'x' : '') + chName(m.t) + end;
}
const CH_RES = { w: '1-0', l: '0-1', d: '1/2-1/2' };
/* today's date and the time, the way the file writes them: 2026.12.25 and 13:11:05 */
function chNow() {
  const d = new Date(),
    two = n => String(n).padStart(2, '0');
  return [
    [d.getFullYear(), two(d.getMonth() + 1), two(d.getDate())].join('.'),
    [d.getHours(), d.getMinutes(), d.getSeconds()].map(two).join(':'),
  ];
}
/* a game as it's kept: who, when, how it ended, and its moves */
function chGame(H, res) {
  const [date, time] = chNow();
  return {
    [H.you]: H.lead.name,
    [H.you === 'w' ? 'b' : 'w']: H.opp ? H.opp.n : 'Bobby',
    date,
    time,
    day: chAtTitle() ? 0 : S.flags.day || 1 /* there are no days on the title screen */,
    you: H.watch ? '' : H.you,
    ...(H.help ? { help: 1 } : {}) /* with a hint, or a move taken back (v3.288) */,
    ...(H.fen ? { fen: H.fen } : {}),
    r: CH_RES[H.you === 'b' ? { w: 'l', l: 'w' }[res] || res : res] || '*',
    m: H.san.join(' '),
  };
}
/* the last 12 finished games are saved with you */
function chKeep(H, res) {
  H.done = chGame(H, res);
  const L = CHP.games;
  L.unshift(H.done);
  L.length = Math.min(L.length, 12);
}
/* its moves in pairs; one that starts with Black to move begins with a gap */
const chPairs = (m, fen) => {
  const L = m ? m.split(' ') : [],
    out = [];
  if (/ b /.test(fen || '')) L.unshift('…');
  for (let i = 0; i < L.length; i += 2) out.push([i / 2 + 1, L[i], L[i + 1] || '']);
  return out;
};
/* PGN, the usual file for a chess game: Chess.com, Lichess and every chess program read it */
function chPgn(g) {
  const q = s => String(s).replace(/["\\]/g, '\\$&'),
    head = [
      ['Event', g.ev || (g.day ? `Chess, day ${g.day}` : 'Chess with Bobby')],
      ['Site', g.ev ? '?' : 'Drakes of Dusk and Dawn'],
      ['Date', g.date],
      ['Round', '-'],
      ['White', g.w],
      ['Black', g.b],
      ['Result', g.r],
      ...(g.time ? [['Time', g.time]] : []) /* games kept before v3.282 have only the date */,
      ...(g.fen
        ? [
            ['SetUp', '1'],
            ['FEN', g.fen],
          ]
        : []) /* it didn't start from the beginning */,
    ].map(([k, v]) => `[${k} "${q(v)}"]`),
    lines = [''];
  for (const w of [
    ...chPairs(g.m, g.fen).flatMap(([n, a, b]) => (a === '…' ? [`${n}... ${b}`] : [`${n}. ${a}`, b].filter(Boolean))),
    g.r,
  ]) {
    if ((lines[lines.length - 1] + ' ' + w).length > 79) lines.push('');
    lines[lines.length - 1] = (lines[lines.length - 1] + ' ' + w).trim();
  }
  return head.join('\n') + '\n\n' + lines.join('\n') + '\n';
}
function chSaveFile(text, name) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/x-chess-pgn' })),
    a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
/* with the time the game ended (or now, if it's still going), so two games on one day never share a name */
const chStamp = (...parts) =>
    parts
      .filter(Boolean)
      .join('-')
      .replace(/[^\w-]+/g, '-') + '.pgn',
  chFileName = g => chStamp('chess', g.w, 'vs', g.b, g.date, g.time);
// #endregion
// #region a sheet of our own, over the board or the journal
const chSheet = document.createElement('div');
chSheet.id = 'chSheet';
chSheet.className = 'sheet';
chSheet.hidden = true;
document.body.appendChild(chSheet);
let chBack = null; /* what Close returns to, when it isn't the game */
let chArrow = null; /* what the left and right arrow keys do on this page */
function chOpen(html, back) {
  chBack = back || null;
  chArrow = null;
  chSheet.innerHTML = `<div class="chpaper"><button type="button" class="sheetX" data-ch="close" aria-label="Close">✕</button>${html}</div>`;
  chSheet.hidden = false;
}
function chClose() {
  chStop();
  const b = chBack;
  chBack = null;
  if (b) return b();
  chSheet.hidden = true;
  chSheet.innerHTML = '';
}
/* keys while the sheet is open: they must not reach the game (or close it) underneath */
function chSheetKey(e) {
  if (chSheet.hidden) return false;
  e.stopImmediatePropagation();
  if (e.key === 'Escape') {
    e.preventDefault();
    chClose();
  } else if (chArrow && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
    e.preventDefault();
    chArrow(e.key === 'ArrowLeft' ? -1 : 1);
  }
  return true;
}
let chShown = null; /* the game whose moves are showing */
let chFrom = null; /* …and where its Back button goes */
function chMoves(g, back) {
  chStop();
  chShown = g;
  chFrom = back;
  const L = chPairs(g.m, g.fen);
  chOpen(
    `<h3>${esc(g.w)} vs ${esc(g.b)}</h3><p class="chsub">${esc(g.w)} has White · ${g.r === '*' ? (g.ev ? 'unfinished' : 'still playing') : g.r.replace('1/2-1/2', '½–½')} · ${g.day ? 'day ' + g.day : esc(g.date || g.ev)}</p>` +
      (L.length
        ? `<div class="chlist">${L.map(([n, a, b]) => `<span>${n}.</span><b>${a}</b><b>${b}</b>`).join('')}</div>` +
          `<div class="chrow"><button type="button" class="btn" data-ch="save">Save file (.pgn)</button><button type="button" class="btn" data-ch="copy">Copy moves</button>${navigator.share ? '<button type="button" class="btn" data-ch="share">Share</button>' : ''}</div>` +
          (g.r !== '*' || g.ev
            ? '<div class="chrow"><button type="button" class="btn chgo" data-ch="review">Review it with Bobby</button></div>'
            : '') +
          '<p class="chsub" id="chSaid">Chess.com, Lichess and other chess apps can open the file.</p>'
        : '<p>No moves yet. White goes first.</p>') +
      `<div class="chrow"><button type="button" class="btn" data-ch="close">${back ? 'Back' : 'Close'}</button></div>`,
    back
  );
  const l = chSheet.querySelector('.chlist');
  if (l) l.scrollTop = l.scrollHeight;
}
/* what the buttons of pages added later do (data-ch) */
const CH_ACT = {};
/* your own games, then the ones from files */
let chGamesTo = null; /* where closing the list goes */
const chKept = () => [...CHP.games, ...CHP.loaded];
function chGames(back) {
  chStop();
  if (back !== undefined) chGamesTo = back;
  const own = CHP.games.length,
    row = (g, i) =>
      `<button type="button" class="btn" data-ch="game" data-i="${i}">${g.day ? `Day ${g.day} · ` : ''}${esc(g.w)} vs ${esc(g.b)}<small>${g.r === '*' ? '' : g.r.replace('1/2-1/2', '½–½') + ' · '}${chPairs(g.m, g.fen).length} moves${g.day || !g.date ? '' : ' · ' + esc(g.date)}${g.acc ? ` · ${g.you === 'b' ? g.acc[1] : g.acc[0]}% accurate` : ''}</small></button>`,
    L = chKept().map(row);
  chOpen(
    '<h3>Your chess games</h3>' +
      (own
        ? `<div class="chgames">${L.slice(0, own).join('')}</div>` +
          '<div class="chrow"><button type="button" class="btn" data-ch="all">Save them all in one file</button></div><p class="chsub" id="chSaid">The last 12 games you finish are kept here.</p>'
        : '<p>Finish a game and it’s kept here, move by move. The last 12 are saved.</p>') +
      (L.length > own ? `<h3>From files</h3><div class="chgames">${L.slice(own).join('')}</div>` : '') +
      '<div class="chrow"><button type="button" class="btn" data-ch="close">Close</button><button type="button" class="btn" data-ch="load">Load a .pgn file</button></div>',
    chGamesTo
  );
}
chSheet.addEventListener('click', e => {
  const b = e.target.closest('[data-ch]');
  if (!b) return;
  const g = chShown,
    said = t => {
      const p = $('chSaid');
      if (p) p.textContent = t;
    };
  SND.fx('tick');
  switch (b.dataset.ch) {
    case 'close':
      return chClose();
    case 'save':
      chSaveFile(chPgn(g), chFileName(g));
      return said(`Saved as ${chFileName(g)} in your Downloads.`);
    case 'all': {
      const all = chStamp('chess-games', ...chNow());
      chSaveFile(CHP.games.map(chPgn).join('\n'), all);
      return said(`Saved as ${all} in your Downloads.`);
    }
    case 'copy':
      return navigator.clipboard
        .writeText(chPgn(g))
        .then(() => said('Copied.'))
        .catch(() => said('This browser won’t let the game copy. Save the file instead.'));
    case 'share':
      return navigator
        .share({ title: `${g.w} vs ${g.b}`, text: chPgn(g) })
        .catch(e => e.name !== 'AbortError' && said('Couldn’t share it. Save the file instead.'));
    case 'game':
      return chMoves(chKept()[+b.dataset.i], () => chGames());
    case 'page':
      return chPage(+b.dataset.i);
    case 'show':
      return chShow();
    default:
      if (CH_ACT[b.dataset.ch]) return CH_ACT[b.dataset.ch](b);
  }
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-chess]');
  if (b)
    (
      ({ guide: chGuide, school: () => chSchool(null), library: () => chLibrary() })[b.dataset.chess] ||
      (() => chGames(null))
    )();
});
// #endregion
// #region Bobby's guide to chess
let CHT = null; /* the guide: the page, its position, what's picked, and the timer playing its moves */
/* a position from the usual one-line description (FEN) */
function chFen(fen) {
  const [rows, turn = 'w', cs = '', ep = '-'] = fen.split(' '),
    B = [];
  for (const ch of rows) {
    if (ch === '/') continue;
    if (ch > '0' && ch < '9') for (let i = 0; i < +ch; i++) B.push('');
    else B.push(ch);
  }
  return { B, turn, ep: ep[1] ? chAt(ep) : -1, cs };
}
const chAt = n => (8 - +n[1]) * 8 + 'abcdefgh'.indexOf(n[0]);
/* open it at a page; back: where closing it goes, if not to the game */
function chGuide(i, back) {
  chStop();
  CHT = { back, i: 0, G: null, sel: -1, moves: [], last: null, step: 0, tm: 0 };
  chPage(i || 0);
}
function chStop() {
  if (CHT) clearTimeout(CHT.tm);
  CHT = null;
  chReviewStop();
  chSchoolStop();
  chLibStop();
}
function chPage(i) {
  const T = CHT,
    n = CH_GUIDE.length;
  clearTimeout(T.tm);
  T.i = i = (i + n + 1) % (n + 1); /* page 0 is the contents */
  if (!i) {
    chOpen(
      '<h3>Bobby’s Guide to Chess</h3>' +
        `<div class="chtop"><img alt="" src="${drawBobbyPortrait()}"><p>“Pull up a chair. I’ll show you the way my pa showed me: one piece at a time.”</p></div>` +
        '<div class="chrow"><button type="button" class="btn" data-ch="school">Bobby’s school: play and learn</button><button type="button" class="btn" data-ch="library">The library: look it up</button></div>' +
        `<div class="chtoc">${CH_GUIDE.map((p, k) => `<button type="button" class="btn" data-ch="page" data-i="${k + 1}">${k + 1}. ${p.t}</button>`).join('')}</div>`,
      T.back
    );
    chArrow = d => chPage(CHT.i + d);
    return;
  }
  const p = CH_GUIDE[i - 1];
  chOpen(
    `<h3>${i}. ${p.t}</h3><div class="chles"><div class="chbd"><canvas width="432" height="432"></canvas>` +
      `<p class="chsub">${p.seq ? '<button type="button" class="btn" data-ch="show">▶ Play it again</button>' : 'Tap a piece to see where it can go.'}</p></div>` +
      `<div class="chtx">${p.b.map(x => `<p>${x}</p>`).join('')}</div></div>` +
      `<div class="chrow"><button type="button" class="btn" data-ch="page" data-i="${i - 1}">‹ ${i > 1 ? 'Back' : 'Contents'}</button>` +
      `<span>${i} of ${n}</span><button type="button" class="btn" data-ch="page" data-i="${i + 1}">${i < n ? 'Next' : 'Contents'} ›</button></div>`,
    T.back
  );
  chArrow = d => chPage(CHT.i + d);
  chSheet.querySelector('.chbd canvas').addEventListener('pointerdown', e => {
    const r = e.target.getBoundingClientRect(),
      f = Math.floor(((e.clientX - r.left) / r.width) * 9 - 0.625),
      k = Math.floor(((e.clientY - r.top) / r.height) * 9 - 0.375);
    if (f >= 0 && f < 8 && k >= 0 && k < 8) chPick(k * 8 + f);
  });
  T.G = p.fen ? chFen(p.fen) : chInit();
  T.last = null;
  T.sel = -1;
  T.moves = [];
  if (p.pick) chPick(chAt(p.pick));
  else chDrawPage();
  if (p.seq) chShow();
}
/* tap a piece on a lesson's board: its moves, whichever side it's on */
function chPick(s) {
  const T = CHT,
    p = T.G.B[s];
  clearTimeout(T.tm);
  T.sel = p && s !== T.sel ? s : -1;
  T.moves = T.sel < 0 ? [] : chLegal({ ...T.G, turn: chW(p) ? 'w' : 'b' }).filter(m => m.f === s);
  chDrawPage();
}
/* play the lesson's moves from the start, one at a time */
function chShow() {
  const T = CHT,
    p = CH_GUIDE[T.i - 1];
  clearTimeout(T.tm);
  T.G = p.fen ? chFen(p.fen) : chInit();
  T.last = null;
  T.sel = -1;
  T.moves = [];
  chDrawPage();
  let k = 0;
  const next = () => {
    if (CHT !== T || k >= p.seq.length) return;
    const [f, t] = [chAt(p.seq[k]), chAt(p.seq[k].slice(2))],
      m = chLegal(T.G).find(m => m.f === f && m.t === t);
    if (!m) return;
    chSound(T.G, m);
    T.G = chMake(T.G, m);
    T.last = m;
    k++;
    chDrawPage();
    T.tm = setTimeout(next, 1100);
  };
  T.tm = setTimeout(next, 1100);
}
function chDrawPage() {
  const cvs = chSheet.querySelector('.chbd canvas'),
    T = CHT;
  if (!cvs) return;
  chBoard(cvs.getContext('2d'), T.G, { last: T.last, sel: T.sel, moves: T.moves });
}
/* a whole board in its frame, for the guide and the review: 144 by 144, at three times the size */
function chBoard(c, G, o) {
  c.setTransform(3, 0, 0, 3, 0, 0);
  c.fillStyle = chBoardNow().edge;
  c.fillRect(0, 0, 144, 144);
  c.fillStyle = chBoardNow().rim;
  c.fillRect(8, 4, 132, 132);
  chSquares(c, G.B, 10, 6, {
    sel: -1,
    moves: [],
    chk: chCheck(G) ? G.B.indexOf(G.turn === 'w' ? 'K' : 'k') : -1,
    ...o,
  });
  c.fillStyle = '#f0e4c8';
  c.font = '6px monospace';
  for (let i = 0; i < 8; i++) {
    c.fillText('abcdefgh'[o.flip ? 7 - i : i], 16 + i * 16, 142);
    c.fillText(String(o.flip ? i + 1 : 8 - i), 2.5, 16 + i * 16);
  }
}
/* the lessons: a title, a position (or the start), a piece picked out or moves to play, and Bobby's words */
const CH_GUIDE = [
  {
    t: 'Setting up',
    b: [
      'Turn the board so each of you has a <b>light square in the corner by your right hand</b>.',
      'Along the back, from the corners in: rook, knight, bishop. The <b>queen goes on her own color</b> and the king beside her. Pawns line up in front.',
      '“White goes first. After that it’s turn about, one move each, till somebody’s king is caught.”',
    ],
  },
  {
    t: 'The king',
    fen: '4r1k1/8/8/8/3K4/8/8/8',
    pick: 'd4',
    b: [
      'One step, any direction. Slow, but he’s the whole game: lose him and you’ve lost.',
      'He may <b>never step onto a square the other side attacks</b>. Here the black rook watches the whole e-file, so he can’t go that way.',
      '“Keep him tucked in behind some pawns till the dust settles.”',
    ],
  },
  {
    t: 'The queen',
    fen: '6k1/8/1p6/8/3Q1P2/8/8/1K6',
    pick: 'd4',
    b: [
      'As far as she likes in <b>any straight line</b>: along, up and down, or on the slant. Nobody’s stronger.',
      'She can’t pass through a piece. She can take the black pawn on b6, but her own pawn on f4 is in her way.',
      '“Worth about nine pawns. Don’t swap her for less.”',
    ],
  },
  {
    t: 'The rook',
    fen: '6k1/8/3p4/8/1P1R4/8/8/1K6',
    pick: 'd4',
    b: [
      '<b>Straight lines only</b>, as far as the way is clear.',
      'He can take the pawn on d6 and stops there. His own pawn on b4 blocks him on the left.',
      '“Five pawns’ worth. He’s no use in the corner, so find him a file with no pawns on it.”',
    ],
  },
  {
    t: 'The bishop',
    fen: '6k1/8/1p3P2/8/3B4/8/8/1K6',
    pick: 'd4',
    b: [
      '<b>On the slant</b>, as far as the way is clear.',
      'That means a bishop never leaves the color he starts on. You get one for the light squares and one for the dark.',
      '“About three pawns. Keep the pair if you can.”',
    ],
  },
  {
    t: 'The knight',
    fen: '6k1/8/8/2ppp3/2pNp3/2ppp3/8/1K6',
    pick: 'd4',
    b: [
      'An <b>L shape</b>: two squares one way, then one to the side.',
      'He’s the only piece that <b>jumps over others</b>. Those eight pawns packed around him don’t slow him down a bit. He always lands on the other color.',
      '“Three pawns’ worth, and a headache for anybody not watching.”',
    ],
  },
  {
    t: 'The pawn',
    fen: '6k1/8/8/8/1p1p4/2P5/5P2/1K6',
    pick: 'c3',
    b: [
      '<b>Straight ahead one square</b>, and never back. On its first move it may go two: tap the pawn on f2.',
      'But it <b>takes on the slant</b>, one square ahead to either side. The pawn on c3 can take on b4 or d4, or just walk forward.',
      '“Smallest piece on the board, and the one that wins most games.”',
    ],
  },
  {
    t: 'Making a queen',
    fen: '8/2P3k1/8/8/8/8/8/1K6',
    seq: ['c7c8'],
    b: [
      'Walk a pawn all the way across and it’s <b>promoted</b>: it turns into a better piece on the spot.',
      'You choose: <b>queen, rook, bishop or knight</b>. It’s nearly always a queen you’ll want. Once in a while a knight does what she can’t.',
      '“And yes, you can have two queens. I’ve been on the wrong end of that.”',
    ],
  },
  {
    t: 'Castling',
    fen: 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq',
    seq: ['e1g1', 'e8c8'],
    b: [
      'Once a game, king and rook move together: the <b>king goes two squares</b> toward a rook, and the rook hops to his other side. Tap the king, then the square two over.',
      'Only if <b>neither has moved</b>, <b>nothing stands between them</b>, and the king isn’t in check, doesn’t cross an attacked square and doesn’t land on one.',
      '“Do it early. Safe king, busy rook, one move.”',
    ],
  },
  {
    t: 'En passant',
    fen: '6k1/8/8/8/3p4/8/4P3/1K6',
    seq: ['e2e4', 'd4e3'],
    b: [
      'French for “in passing”. If a pawn uses its two-square start to <b>slip past an enemy pawn</b>, that pawn may take it as if it had gone only one.',
      'It has to be done <b>on the very next move</b>, or the chance is gone.',
      '“Folks will swear you made that one up.”',
    ],
  },
  {
    t: 'Check',
    fen: '4r3/6k1/8/1B6/8/8/8/4K3',
    pick: 'b5',
    b: [
      'When a king is attacked, that’s <b>check</b>, and it has to be dealt with right now. There are three ways out:',
      '<b>Take</b> the attacker, <b>block</b> the line, or <b>move</b> the king. Here the bishop can do either of the first two. Tap the king for the third.',
      '“You can’t block a knight, mind. He jumps.”',
    ],
  },
  {
    t: 'Checkmate',
    fen: '4R1k1/5ppp/8/8/8/8/8/1K6 b',
    b: [
      'In check with <b>no way out: checkmate</b>, and the game’s over. The king is never actually taken off the board.',
      'Here the rook has the whole back row, and the king’s own pawns have him boxed in. Tap him: he has nowhere to go.',
      '“Give your king a little air. Push a pawn before somebody does this to you.”',
    ],
  },
  {
    t: 'Stalemate and draws',
    fen: 'k7/2Q5/1K6/8/8/8/8/8 b',
    b: [
      'If it’s your turn, you’re <b>not in check, but have no legal move</b>, that’s stalemate: a draw. Nobody wins.',
      'It’s also a draw when there’s <b>too little left to give mate</b> with, when the <b>same position comes up three times</b>, or after <b>fifty moves each</b> with no pawn moved and nothing taken.',
      '“White was a mile ahead here and threw it away. Always leave the other fella a move.”',
    ],
  },
  {
    t: 'The quickest loss',
    seq: ['f2f3', 'e7e5', 'g2g4', 'd8h4'],
    b: [
      'They call it <b>Fool’s Mate</b>. White opens the door to his own king with the f and g pawns, and the black queen walks in. Two moves.',
      '“Leave those pawns by your king alone early on. They’re his front porch.”',
    ],
  },
  {
    t: 'Scholar’s Mate',
    seq: ['e2e4', 'e7e5', 'f1c4', 'b8c6', 'd1h5', 'g8f6', 'h5f7'],
    b: [
      'Queen and bishop both aim at <b>f7</b>. At the start only the king guards that pawn, so it’s the soft spot.',
      'To stop it, watch for the pair of them. Here Black should have met the queen by blocking with the g-pawn, or by bringing his own queen to e7.',
      '“Works once on everybody. Only once.”',
    ],
  },
  {
    t: 'Pins',
    fen: '4k3/8/2n5/1B6/8/8/8/4K3 b',
    pick: 'c6',
    b: [
      'A piece is <b>pinned</b> when moving it would uncover something more valuable behind it.',
      'The knight on c6 stands between the bishop and his king, so he <b>can’t move at all</b>. No dots.',
      '“A pinned piece is a sitting duck. Pile on.”',
    ],
  },
  {
    t: 'Forks',
    fen: '3q1k2/8/8/8/3N4/8/8/1K6',
    seq: ['d4e6', 'f8g8', 'e6d8'],
    b: [
      'A <b>fork</b> is one piece attacking two at once. The other side can only save one.',
      'The knight checks the king and hits the queen in the same jump. The king has to move, and the queen is lost.',
      '“Knights are best at it, but anybody can fork. Even a pawn.”',
    ],
  },
  {
    t: 'Skewers',
    fen: '6q1/8/4k3/8/8/8/4B3/1K6',
    seq: ['e2c4', 'e6e5', 'c4g8'],
    b: [
      'A <b>skewer</b> is a pin turned round: the <b>big piece is in front</b>. When it steps aside, you take what was behind.',
      'The bishop checks the king. The king moves off the line, and there’s the queen.',
      '“Look down the long lines, both ends. That’s where the money is.”',
    ],
  },
  {
    t: 'A good start',
    seq: ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'f8c5', 'e1g1'],
    b: [
      '<b>Take the middle</b> with a center pawn. <b>Bring out knights, then bishops</b>, aiming at the middle too. <b>Castle early</b>.',
      'Try not to move the same piece twice before the rest are out, and keep the queen home a while: she’ll only get chased.',
      '“And don’t give anything away unless you know what you’re getting for it.”',
    ],
  },
  {
    t: 'At our tables',
    b: [
      'You have White, unless you’d rather have Black. <b>Tap a piece</b> and the squares it can reach are marked; tap one to go there. Yellow shows the last move, and red a king in check.',
      'Pieces you’ve taken sit in the tray <b>under your portrait</b>, and a gold number shows who’s ahead and by how much.',
      '<b>Moves</b> lists the game so far and saves it to a file. <b>3D view</b> tilts the board: drag to turn it.',
      'In an easy or a friendly game, <b>Hint</b> points you to a good move and <b>Undo</b> takes your last one back.',
      'When a game’s over, <b>Review it</b> goes back through it with you: what worked, what didn’t, and what you could have played instead.',
      '“That’s the lot. Now, are we playing or talking?”',
    ],
  },
];
// #endregion
