/* v3.283: a finished game gone over move by move: Stockfish says how good each position is, and Bobby says what that means */
// #region how good was each move
let CHR = null; /* the game being gone over */
/* White's chance of winning, 0 to 100, from the engine's score (the curve Lichess fitted to real games) */
const chWin = e =>
  e.mate != null
    ? e.cp > 0
      ? 100
      : 0
    : 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * Math.max(-1000, Math.min(1000, e.cp)))) - 1);
/* what each kind of move is called, its sign on the board, and its color */
const CH_MARK = {
  book: ['Book move', 'B', '#d8b878'],
  best: ['Best move', '★', '#8ee08a'],
  good: ['Good move', '✓', '#a8d8f0'],
  inacc: ['Inaccuracy', '?!', '#ffd34a'],
  mist: ['Mistake', '?', '#ff9a4a'],
  blun: ['Blunder', '??', '#ff6a6a'],
};
const chBad = k => k === 'inacc' || k === 'mist' || k === 'blun';
/* move k: how much of a winning chance it gave away, what that makes it, and how accurate it was (0 to 100) */
function chJudge(R, k) {
  const G = R.pos[k],
    s = G.turn === 'w' ? 1 : -1,
    best = R.ev[k].pv[0] && chUci(G, R.ev[k].pv[0]),
    top = chSame(best, R.ms[k]),
    drop = top ? 0 : Math.max(0, (chWin(R.ev[k]) - chWin(R.ev[k + 1])) * s),
    mark =
      R.ev[k + 1].mate === 0
        ? 'best'
        : k < R.book && drop < 10
          ? 'book'
          : top
            ? 'best'
            : drop < 5
              ? 'good'
              : drop < 10
                ? 'inacc'
                : drop < 15
                  ? 'mist'
                  : 'blun';
  return {
    drop,
    best,
    mark,
    acc: mark === 'book' ? 100 : Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * drop) - 3.1669)),
  };
}
/* a side's accuracy for the game: halfway between the plain average of its moves and the harmonic one, which bad moves pull down */
function chAccuracy(R, side) {
  const a = R.J.filter((_, k) => R.pos[k].turn === side).map(j => j.acc);
  if (!a.length) return null;
  const mean = a.reduce((x, y) => x + y, 0) / a.length,
    harm = a.length / a.reduce((x, y) => x + 1 / Math.max(1, y), 0);
  return Math.round((mean + harm) / 2);
}
// #endregion
// #region what a line of moves wins and loses
/* the engine's line as moves, from a position */
function chLine(G, pv, n = 8) {
  const out = [];
  for (const u of pv.slice(0, n)) {
    const m = chUci(G, u);
    if (!m) break;
    out.push(m);
    G = chMake(G, m);
  }
  return out;
}
/* what one side has on the board, less what the other has: in pawns */
const chCount = (B, side) =>
  B.reduce((a, p) => a + (p ? (chW(p) === (side === 'w') ? 1 : -1) * CH_WORTH[p.toLowerCase()] : 0), 0);
/* follow a line, and note the balance for one side each time the taking stops, n moves in: { n, net, lost, won, queen } */
function chTrade(G, ms, side) {
  const start = chCount(G.B, side),
    out = [];
  let lost = '',
    won = '',
    queen = '';
  ms.forEach((m, i) => {
    const mine = G.turn === side;
    if (m.x) mine ? (won += m.x.toLowerCase()) : (lost += m.x.toLowerCase());
    if (m.p.toLowerCase() === 'p' && (m.t < 8 || m.t >= 56)) queen = mine ? 'mine' : 'theirs';
    G = chMake(G, m);
    const next = ms[i + 1];
    /* not while pieces are still being taken, nor where the line stops short of a capture back */
    if (next ? next.x : m.x && chLegal(G).some(o => o.t === m.t)) return;
    out.push({ n: i + 1, net: chCount(G.B, side) - start, lost, won, queen });
  });
  return out;
}
/* what a line really comes to for a side: the first balance that's up (or down) and stays so to the end of the line, as long as
   the engine agrees. Where it doesn't, the piece was given up for something else, and calling it won or lost would be wrong */
function chGain(G, ms, side, up, e) {
  const pts = chTrade(G, ms, side),
    s = up ? 1 : -1,
    p = pts.find((p, i) => p.net * s >= 1 && pts.slice(i).every(q => q.net * s >= 1));
  if (!p) return null;
  const should = (chCount(G.B, side) + p.net) * 100 * s,
    says = e.cp * (side === 'w' ? 1 : -1) * s;
  /* the engine's score doesn't keep step with big gains (a queen up is nearer 700 than 900), so half will do for those */
  return says >= Math.min(should - 150, Math.max(should - 400, should / 2))
    ? { ...p, first: pts.find(q => q.n > (up ? 0 : 1)) === p }
    : null;
}
/* "a knight and two pawns". Like for like is left out: a knight for a bishop is an even swap */
function chListed(a, b) {
  a = [...a];
  b = [...b];
  for (const p of [...a]) {
    const i = b.findIndex(q => CH_WORTH[q] === CH_WORTH[p]);
    if (i >= 0) {
      b.splice(i, 1);
      a.splice(a.indexOf(p), 1);
    }
  }
  const say = L => {
    const w = ['q', 'r', 'b', 'n', 'p']
      .map(p => [p, L.filter(q => q === p).length])
      .filter(q => q[1])
      .map(([p, n]) => (n === 1 ? `a ${CH_PN[p]}` : `${['', '', 'two', 'three', 'four'][n] || n} ${CH_PN[p]}s`));
    return w.length > 1 ? w.slice(0, -1).join(', ') + ' and ' + w[w.length - 1] : w[0] || '';
  };
  return [say(a), say(b)];
}
/* the pieces worth having that a piece attacks from where it has just landed: the king, anything worth more, anything unguarded */
function chFork(N, m) {
  const w = chW(m.p),
    me = N.B[m.t],
    worth = p => (p.toLowerCase() === 'k' ? 99 : CH_WORTH[p.toLowerCase()]);
  return chPseudo({ ...N, turn: w ? 'w' : 'b' })
    .filter(o => o.f === m.t && o.x && (worth(o.x) > worth(me) || (worth(o.x) >= 3 && !chAtt(N.B, o.t, !w))))
    .sort((a, b) => worth(b.x) - worth(a.x))
    .filter((o, i, L) => L.findIndex(q => q.t === o.t) === i)
    .map(o => o.x.toLowerCase());
}
/* a rook, bishop or queen that has just landed with two of their pieces in a row on its line: [the one in front, the one behind] */
function chSkewer(N, m) {
  const t = N.B[m.t].toLowerCase(),
    w = chW(m.p),
    theirs = p => p && chW(p) !== w && p.toLowerCase() !== 'p';
  for (const [dr, dc] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ]) {
    if (!(t === 'q' || t === (dr && dc ? 'b' : 'r'))) continue;
    const hit = [];
    for (
      let r = (m.t >> 3) + dr, f = (m.t & 7) + dc;
      r >= 0 && r < 8 && f >= 0 && f < 8 && hit.length < 2;
      r += dr, f += dc
    )
      if (N.B[r * 8 + f]) hit.push(N.B[r * 8 + f]);
    if (
      hit.length === 2 &&
      hit.every(theirs) &&
      hit.some(p => p.toLowerCase() === 'k' || CH_WORTH[p.toLowerCase()] > CH_WORTH[t])
    )
      return hit.map(p => p.toLowerCase());
  }
  return null;
}
/* could the side that has just moved mate next move, if nothing were done about it? */
function chThreat(N) {
  if (chCheck(N)) return false;
  const G = { ...N, turn: N.turn === 'w' ? 'b' : 'w', ep: -1 };
  return chLegal(G).some(m => {
    const M = chMake(G, m);
    return chCheck(M) && !chLegal(M).length;
  });
}
// #endregion
// #region Bobby's words for a move
/* what a strong move does, said of the side it's played against: "hits your king and rook at once" */
function chDoes(G, m, whose) {
  const N = chMake(G, m),
    two = chFork(N, m),
    row = chSkewer(N, m);
  if (two.length > 1)
    return [
      'fork',
      `hits ${whose} ${CH_PN[two[0]]} and ${two[0] === two[1] ? 'the other one' : CH_PN[two[1]]} at once`,
    ];
  if (row) return ['pin', `lines up ${whose} ${CH_PN[row[0]]} with the ${CH_PN[row[1]]} behind it`];
  if (chThreat(N)) return ['attack', 'threatens mate'];
  return null;
}
/* a few moves of a line, written out */
function chSeq(G, ms) {
  return ms
    .map(m => {
      const t = chNote(G, m);
      G = chMake(G, m);
      return t;
    })
    .join(' ');
}
/* why a move was bad, in words that the engine's own line bears out. what is the kind of slip, for the advice at the end;
   gave: it handed the other side something they had to find */
function chWhy(R, k) {
  const G = R.pos[k],
    N = R.pos[k + 1],
    m = R.ms[k],
    me = G.turn,
    it = me === 'w' ? 'b' : 'w',
    s = me === 'w' ? 1 : -1,
    { best } = R.J[k],
    e0 = R.ev[k],
    e1 = R.ev[k + 1],
    you = R.you === me,
    whose = side => (R.you === side ? 'your' : `${R.name[side]}’s`),
    who = side => (R.you === side ? 'you' : R.name[side]),
    cap = t => t.replace(/^you/, 'You'),
    bs = best && chNote(G, best),
    L0 = chLine(G, e0.pv),
    L1 = chLine(N, e1.pv),
    reply = L1[0],
    rs = reply && chNote(N, reply),
    had = e0.mate != null && e0.mate * s > 0,
    has = e1.mate != null && e1.mate * s > 0;
  /* mate comes before everything */
  if (e1.mate != null && e1.mate * s < 0 && !(e0.mate != null && e0.mate * s < 0) && rs)
    return {
      what: 'mated',
      gave: true,
      t:
        Math.abs(e1.mate) === 1
          ? `That walks right into mate: ${rs}.`
          : `Now ${who(it)} can force mate in ${Math.abs(e1.mate)}, starting with ${rs}.`,
    };
  if (had && !has && bs)
    return {
      what: 'mate',
      t:
        Math.abs(e0.mate) === 1
          ? `${bs} was mate, right there.`
          : `There was a forced mate in ${Math.abs(e0.mate)}, starting with ${bs}.`,
    };
  const pts0 = chTrade(G, L0, me),
    pts1 = chTrade(G, [m, ...L1], me),
    end0 = pts0.length ? pts0[pts0.length - 1].net : 0,
    end1 = pts1.length ? pts1[pts1.length - 1].net : 0,
    /* a pawn comes and goes: it only counts if the engine minds */
    real = g => (g && (Math.abs(g.net) > 1 || (e0.cp - e1.cp) * s >= 60) ? g : null),
    lose = reply && real(chGain(G, [m, ...L1], me, false, e1)),
    down = lose && (end0 > end1 || (lose.first && end0 > lose.net)) ? lose : null,
    up = end0 > end1 && bs && real(chGain(G, L0, me, true, e0)),
    does = reply && chDoes(N, reply, whose(me));
  /* it loses something, and the best move wouldn't have */
  if (down) {
    const [lost, won] = chListed(down.lost, down.won),
      cost = lost
        ? ` That costs ${who(me)} ${lost}${won ? ` for ${won}` : ''}.`
        : down.queen === 'theirs'
          ? ` That lets ${who(it)} make a new queen.`
          : '',
      hung = t => ({ what: 'hung', gave: true, t: t + cost });
    if (down.first && reply.x) {
      const pc = CH_PN[reply.x.toLowerCase()],
        sq = chName(reply.t),
        open = chLegal({ ...G, turn: N.turn, ep: -1 }).some(o => o.t === reply.t && o.x);
      if (reply.t === m.t && m.x) return hung(`That capture doesn’t hold up: ${rs} takes back.`);
      if (reply.t === m.t) return hung(`The ${pc} isn’t safe on ${sq}: ${rs}.`);
      if (!open) return hung(`This lets ${who(it)} at ${whose(me)} ${pc} on ${sq}: ${rs}.`);
      if (chAtt(G.B, reply.t, me === 'w') && !chAtt(N.B, reply.t, me === 'w'))
        return hung(`This takes the guard off ${whose(me)} ${pc} on ${sq}: ${rs}.`);
      return hung(`${cap(whose(me))} ${pc} on ${sq} was already under attack, and this doesn’t help: ${rs}.`);
    }
    if (does && !reply.x) return { what: does[0], gave: true, t: `Now ${rs} ${does[1]}.${cost}` };
    if (down.n <= 7)
      return { what: 'tactic', gave: true, t: `Follow it through: ${chSeq(N, L1.slice(0, down.n - 1))}.${cost}` };
  }
  /* it missed winning something */
  if (up) {
    const [won, lost] = chListed(up.won, up.lost),
      gain = won ? `wins ${won}${lost ? ` for ${lost}` : ''}` : up.queen === 'mine' ? 'makes a new queen' : '',
      did = chDoes(G, best, whose(it)),
      was = R.ms[k - 1];
    if (gain && was && was.x && was.t === best.t && up.first)
      return { what: 'free', t: `${cap(who(me))} missed ${bs}, taking back the ${CH_PN[best.x.toLowerCase()]}.` };
    if (gain && up.first && best.x) {
      /* often the piece is the least of it */
      const more =
        did && did[0] === 'attack'
          ? ' and threatens mate'
          : (e0.cp - e1.cp) * s > up.net * 100 + 250 && e0.cp * s > 250
            ? ` and leaves ${who(it)} in real trouble`
            : '';
      return { what: 'free', t: `${cap(who(me))} missed ${bs}, which ${gain}${more}.` };
    }
    if (gain && did && !best.x) return { what: did[0], t: `${cap(who(me))} missed ${bs}. It ${did[1]}, and ${gain}.` };
    if (gain && up.n <= 7)
      return {
        what: 'tactic',
        t: `${cap(who(me))} missed ${bs}. Follow it through: ${chSeq(G, L0.slice(0, up.n))}. That ${gain}.`,
      };
  }
  if (!bs) return { what: 'other', t: 'There was better.' };
  /* nothing won or lost: an attack, the opening, or just the shape of the game */
  if (does && does[0] === 'attack')
    return { what: 'attack', gave: true, t: `Now ${rs} threatens mate. ${bs} was the move.` };
  if (L1[2] && /\+/.test(rs) && chCheck(chMake(chMake(chMake(N, reply), L1[1]), L1[2])) && (e0.cp - e1.cp) * s >= 150)
    return {
      what: 'attack',
      gave: true,
      t: `Now ${rs} goes after ${whose(me)} king, and the checks keep coming. ${bs} was the move.`,
    };
  if (chThreat(chMake(G, best))) return { what: 'attack', t: `${cap(who(me))} missed ${bs}, which threatens mate.` };
  const early = k < 24,
    home = q => 'nb'.includes(q.p.toLowerCase()) && q.f >> 3 === (me === 'w' ? 7 : 0),
    rights = me === 'w' ? /[KQ]/ : /[kq]/,
    moved = R.ms.slice(0, k).some((o, i) => i % 2 === k % 2 && o.t === m.f),
    a = e0.cp * s,
    b = e1.cp * s;
  if (best.cas != null && early)
    return {
      what: 'castle',
      t: `This was the time to castle. ${bs} tucks the king away and brings a rook into the game.`,
    };
  if (early && m.cas == null && !chCheck(G) && rights.test(G.cs) && !rights.test(N.cs))
    return { what: 'castle', t: `That gives up castling for the rest of the game. ${bs} was better.` };
  if (early && !m.x && m.p.toLowerCase() === 'q' && home(best))
    return { what: 'develop', t: `It’s early days for the queen. ${bs} brings another piece out first.` };
  if (early && home(best) && !best.x && a - b < 200)
    return {
      what: 'develop',
      t:
        moved && !m.x && m.p.toLowerCase() !== 'p'
          ? `That ${CH_PN[m.p.toLowerCase()]} has moved already, with others still at home. ${bs} brings another one out.`
          : `${bs} brings another piece into the game, and that counts for more here.`,
    };
  if (a >= 50 && b <= -50 && rs)
    return {
      what: 'other',
      t: `That turns the game round. After ${rs}, ${who(it)} ${R.you === it ? 'have' : 'has'} the better of it. ${bs} kept ${who(me)} ahead.`,
    };
  if (a >= 50 && b < 50) return { what: 'other', t: `That lets the edge slip. ${bs} kept ${who(me)} ahead.` };
  if (a > -50 && b <= -50 && rs)
    return { what: 'other', t: `That gives ${who(it)} the edge, with ${rs}. ${bs} kept it about level.` };
  if (a >= 50) return { what: 'other', t: `Still ahead, but ${bs} kept more of the lead.` };
  if (a > -50) return { what: 'other', t: `Nothing’s lost, but ${bs} was stronger.` };
  return { what: 'other', t: `${bs} put up more of a fight.` };
}
/* what Bobby says about any move */
function chSays(R, k) {
  const j = R.J[k],
    m = R.ms[k],
    G = R.pos[k],
    N = R.pos[k + 1],
    me = G.turn,
    you = R.you === me,
    e0 = R.ev[k],
    e1 = R.ev[k + 1],
    s = me === 'w' ? 1 : -1,
    was = R.ms[k - 1],
    nx = R.J[k + 1],
    bs = j.best && chNote(G, j.best),
    pickOne = L => L[(k * 7) % L.length];
  if (e1.mate === 0) return `Checkmate. ${you ? 'Well played.' : 'That’s the game.'}`;
  if (j.mark === 'book') {
    const o = R.names[k + 1];
    return o && !(R.names[k] && R.names[k].name === o.name) ? `That’s the ${chNamed(o)}.` : 'Straight out of the book.';
  }
  if (chBad(j.mark)) {
    const w = (R.why[k] = R.why[k] || chWhy(R, k));
    return (
      w.t +
      (w.gave && R.you && !you && nx
        ? nx.mark === 'best'
          ? ' And you caught it.'
          : nx.drop >= 5
            ? ' But you let it go.'
            : ''
        : '')
    );
  }
  if (chLegal(G).length === 1) return 'There was only the one move.';
  if (e0.mate != null && e0.mate * s > 0)
    return e1.mate != null && e1.mate * s > 0
      ? `On the way to mate${j.mark === 'best' ? ` in ${Math.abs(e0.mate)}` : ''}.`
      : `Still winning, but ${bs} forced mate in ${Math.abs(e0.mate)}.`;
  if (j.mark === 'best') {
    /* taking back? then count from before their capture */
    const back = was && was.x && was.t === m.t,
      line = [m, ...chLine(N, e1.pv)],
      up = m.x && chGain(back ? R.pos[k - 1] : G, back ? [was, ...line] : line, me, true, e0),
      did = chDoes(G, m, R.you === (me === 'w' ? 'b' : 'w') ? 'your' : `${R.name[me === 'w' ? 'b' : 'w']}’s`);
    if (up && up.n <= 5) {
      const [won, lost] = chListed(up.won, up.lost);
      if (won) return `Just right: that wins ${won}${lost ? ` for ${lost}` : ''}.`;
    }
    if (back) return pickOne(['Takes it back. Quite right.', 'Had to be done.', 'Taking back is best.']);
    if (did && !chAtt(N.B, m.t, me !== 'w')) return `Best move: it ${did[1]}.`;
    return pickOne([
      'Best move on the board.',
      'Can’t do better than that.',
      'That’s the one I’d want.',
      'Right on the money.',
    ]);
  }
  return j.drop > 2 && bs
    ? `A fair move. ${bs} was a touch better.`
    : pickOne(['Nothing wrong with that.', 'Good enough.', 'That holds together fine.']);
}
const chNamed = o => o.name.replace(/'/g, '’');
/* who's ahead, in words, and by how many pawns */
function chAhead(R, i) {
  const e = R.ev[i],
    side = e.cp >= 0 ? 'w' : 'b',
    a = Math.abs(e.cp),
    who = R.you === side ? 'You’re' : `${R.name[side]} is`;
  if (e.mate === 0) return 'Checkmate';
  if (!chLegal(R.pos[i]).length) return 'Stalemate: a draw';
  if (e.mate != null) return `${R.you === side ? 'You have' : `${R.name[side]} has`} mate in ${Math.abs(e.mate)}`;
  if (a < 50) return 'About even';
  return `${who} ${a < 150 ? 'a little better' : a < 350 ? 'clearly better' : 'winning'} (+${(a / 100).toFixed(1)})`;
}
// #endregion
// #region going through the game
function chReviewStop() {
  if (!CHR) return;
  clearTimeout(CHR.tm);
  CHR = null;
  chEngineStop();
}
const chRead = new Map(); /* games gone over since the game was opened: no need to do it twice */
/* open a game: read it through with the engine if that hasn't been done, then show how it went. at: the move to open on */
async function chReview(g, back, at) {
  chStop();
  if (g.you == null) {
    if (!g.day) return chAsk(g, back);
    /* games kept before v3.283 don't say who you were: White, unless you were watching Morrow at a diner */
    const h = S.heroes.find(h => h.key === 'black');
    g.you = h && h.name === g.w && S.heroes[0] !== h ? '' : 'w';
  }
  const { pos, ms } = chReplay(g),
    key = (g.fen || '') + g.m,
    old = chRead.get(key),
    R = (CHR = {
      g,
      back,
      you: g.you,
      name: { w: g.w, b: g.b },
      pos,
      ms,
      san: ms.map((m, i) => chNote(pos[i], m)),
      ev: old ? old.ev : [],
      J: [],
      why: [],
      names: [],
      book: 0,
      i: 0,
      line: null,
      tm: 0,
    });
  chReviewPage(R);
  if (!old) {
    try {
      chNoteBox(
        `<p>Setting up the board…</p>${chHave ? '' : '<p class="chsub">The first time, this fetches a chess engine (about 2 MB).</p>'}`
      );
      await chEngine();
      for (let i = 0; i < pos.length; i++) {
        if (CHR !== R) return;
        R.i = i;
        chReviewDraw();
        chNoteBox(
          `<p>Going over move ${Math.min(ms.length, i + 1)} of ${ms.length}…</p><div class="chbar" role="progressbar" aria-valuemin="0" aria-valuemax="${pos.length}" aria-valuenow="${i}"><i style="width:${((i / pos.length) * 100).toFixed(0)}%"></i></div>`
        );
        R.ev[i] = await chLook(pos[i]);
      }
      chRead.set(key, { ev: R.ev, eco: CH_ECO });
    } catch (e) {
      if (CHR !== R) return;
      R.ev = [];
      R.i = 0;
      chReviewDraw();
      chNoteBox(
        '<p>I can’t get at my notes just now.</p><p class="chsub">The first review needs the internet, to fetch the chess engine. After that it works anywhere.</p><div class="chrow"><button type="button" class="btn" data-ch="review">Try again</button></div>'
      );
      return;
    }
    if (CHR !== R) return;
    chEngineStop();
  }
  /* the opening: the last position of the game that has a name */
  if (CH_ECO && !g.fen)
    pos.forEach((G, i) => {
      const o = i && CH_ECO.get(chKey(G));
      if (o) R.names[(R.book = i)] = o;
    });
  R.J = ms.map((_, k) => chJudge(R, k));
  R.done = true;
  const again = !!g.acc;
  g.acc = [chAccuracy(R, 'w'), chAccuracy(R, 'b')];
  /* your own game, gone over for the first time (v3.287) */
  if (g.you && !again) {
    const mine = ms.filter((_, k) => pos[k].turn === g.you).length;
    CHP.did.over = (CHP.did.over || 0) + 1;
    if (mine >= 15 && !g.help && g.acc[g.you === 'w' ? 0 : 1] >= 90) CHP.did.sharp = true;
    chAward();
  }
  R.mined = chMine4(R);
  chSave();
  if (at == null) {
    R.i = ms.length;
    chReviewDraw();
    chSummary();
  } else chGo(at);
}
function chReviewPage(R) {
  chOpen(
    `<h3>${esc(R.name.w)} vs ${esc(R.name.b)}</h3><div class="chles chrv"><div class="chbd"><canvas width="432" height="432" role="img" aria-label="The board"></canvas>` +
      '<div class="chnav"><button type="button" class="btn" data-ch="rv" data-i="start" aria-label="To the start">«</button><button type="button" class="btn" data-ch="rv" data-i="-1" aria-label="Back a move">‹</button><span id="chPly"></span><button type="button" class="btn" data-ch="rv" data-i="1" aria-label="On a move">›</button><button type="button" class="btn" data-ch="rv" data-i="end" aria-label="To the end">»</button></div></div>' +
      '<div class="chtx"><canvas id="chGraph" width="600" height="132" role="img" aria-label="Who was ahead, move by move"></canvas><div id="chNoteBox" role="status"></div></div></div>' +
      '<div class="chrow"><button type="button" class="btn" data-ch="close">Back</button><button type="button" class="btn" data-ch="rvsum" id="chSumBtn">Summary</button></div>',
    R.back
  );
  chSheet.firstChild.classList.add('rv');
  chArrow = d => R.done && chGo(R.i + d);
  $('chGraph').addEventListener('pointerdown', e => {
    if (!R.done || CHR !== R) return;
    const r = e.target.getBoundingClientRect();
    chGo(Math.round(((e.clientX - r.left) / r.width) * R.ms.length));
  });
  chReviewDraw();
}
const chNoteBox = h => ($('chNoteBox').innerHTML = h);
/* to the position after i moves, with what Bobby makes of the last one */
function chGo(i) {
  const R = CHR;
  if (!R || !R.done) return;
  const was = R.i;
  clearTimeout(R.tm);
  R.line = null;
  R.i = Math.max(0, Math.min(R.ms.length, i));
  if (R.sum) chSheet.firstChild.scrollTop = 0; /* the summary is long: back up to the board */
  R.sum = false;
  if (R.i === was + 1) chSound(R.pos[was], R.ms[was]);
  chReviewDraw();
  if (!R.i) return chNoteBox(`<p>The start of the game. ${R.ms.length} moves to go: press › to step through.</p>`);
  const k = R.i - 1,
    j = R.J[k],
    bad = chBad(j.mark),
    [name, , col] = CH_MARK[j.mark],
    next = R.J.findIndex((q, n) => n > k && chBad(q.mark) && (!R.you || R.pos[n].turn === R.you));
  chNoteBox(
    `<p class="chmk"><b>${chMoveNo(R, k)} ${R.san[k]}</b> <span style="color:${col}">${name}</span></p>` +
      `<div class="chtop"><img alt="" src="${drawBobbyPortrait()}"><p>${esc(chSays(R, k))}</p></div>` +
      `<p class="chsub">${esc(chAhead(R, R.i))}</p><div class="chrow">` +
      (bad && j.best
        ? `<button type="button" class="btn chas" data-ch="rvline">▶ Show ${chNote(R.pos[k], j.best)}</button>`
        : '') +
      (R.you && chTurnFor(R) >= 0
        ? '<button type="button" class="btn" data-ch="rvtry">Play on from here</button>'
        : '') +
      (next >= 0 ? `<button type="button" class="btn" data-ch="rvto" data-i="${next + 1}">Next slip ›</button>` : '') +
      '</div>'
  );
}
/* "23." or "23…", counting from the game's first move */
function chMoveNo(R, k) {
  const b = R.pos[0].turn === 'b' ? 1 : 0;
  return `${((k + b) >> 1) + 1}${(k + b) % 2 ? '…' : '.'}`;
}
/* play the engine's line out on the board, from before the move */
function chShowLine() {
  const R = CHR,
    k = R.i - 1,
    L = chLine(R.pos[k], R.ev[k].pv, 6);
  let G = R.pos[k],
    n = 0;
  const words = [],
    step = () => {
      if (CHR !== R || !R.line || n >= L.length) return;
      const m = L[n];
      words.push(chNote(G, m));
      chSound(G, m);
      G = chMake(G, m);
      R.line = { G, last: m };
      n++;
      chReviewDraw();
      const p = $('chLineIs');
      if (p) p.textContent = words.join('  ');
      R.tm = setTimeout(step, 1100);
    };
  clearTimeout(R.tm);
  R.line = { G, last: null };
  chReviewDraw();
  chNoteBox(
    `<p>Instead of ${R.san[k]}, it could have gone:</p><p class="chln" id="chLineIs">…</p><div class="chrow"><button type="button" class="btn" data-ch="rvto" data-i="${R.i}">Back to the game</button><button type="button" class="btn" data-ch="rvline">Show it again</button></div>`
  );
  R.tm = setTimeout(step, 700);
}
// #endregion
// #region the board and the graph
/* the middle of a square on the drawn board (chBoard) */
const chMid = (s, flip) => [18 + (flip ? 7 - (s & 7) : s & 7) * 16, 14 + (flip ? 7 - (s >> 3) : s >> 3) * 16];
/* a green arrow along a move */
function chArrowTo(c, m, flip) {
  const [x0, y0] = chMid(m.f, flip),
    [x1, y1] = chMid(m.t, flip),
    a = Math.atan2(y1 - y0, x1 - x0),
    ex = x1 - Math.cos(a) * 5,
    ey = y1 - Math.sin(a) * 5;
  c.strokeStyle = c.fillStyle = 'rgba(40,150,70,.85)';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(x0, y0);
  c.lineTo(ex, ey);
  c.stroke();
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(ex - Math.sin(a) * 4.5, ey + Math.cos(a) * 4.5);
  c.lineTo(ex + Math.sin(a) * 4.5, ey - Math.cos(a) * 4.5);
  c.fill();
}
/* a small round sign on the corner of a square */
function chBadge(c, s, sign, col, flip) {
  const [x, y] = chMid(s, flip);
  c.fillStyle = '#14101a';
  c.beginPath();
  c.arc(x + 6.5, y - 6.5, 5.4, 0, 7);
  c.fill();
  c.fillStyle = col;
  c.beginPath();
  c.arc(x + 6.5, y - 6.5, 4.6, 0, 7);
  c.fill();
  c.fillStyle = '#14101a';
  c.font = 'bold 6.5px sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(sign, x + 6.5, y - 6.2);
  c.textAlign = 'start';
  c.textBaseline = 'alphabetic';
}
function chReviewDraw() {
  const R = CHR,
    cvs = R && chSheet.querySelector('.chrv .chbd canvas');
  if (!cvs) return;
  const c = cvs.getContext('2d'),
    flip = R.you === 'b',
    k = R.i - 1,
    at = R.line || { G: R.pos[R.i], last: k >= 0 ? R.ms[k] : null };
  chBoard(c, at.G, { last: at.last, flip });
  if (R.done && !R.line && k >= 0) {
    const j = R.J[k],
      [, sign, col] = CH_MARK[j.mark];
    /* the move that was better: a green arrow */
    if (chBad(j.mark) && j.best) chArrowTo(c, j.best, flip);
    /* what kind of move it was: a sign on the corner of its square */
    chBadge(c, R.ms[k].t, sign, col, flip);
  }
  $('chPly').textContent = R.line ? 'instead' : R.i ? `${chMoveNo(R, k)} ${R.san[k]}` : 'Start';
  $('chSumBtn').hidden = !R.done;
  for (const b of chSheet.querySelectorAll('.chnav button')) b.disabled = !R.done;
  chGraphDraw(R);
}
/* who was ahead: your side (or White's) fills from the bottom; the middle line is an even game */
function chGraphDraw(R) {
  const cvs = $('chGraph'),
    W2 = (cvs.width = cvs.clientWidth * 2 || 600),
    H2 = (cvs.height = cvs.clientHeight * 2 || 132),
    c = cvs.getContext('2d'),
    n = Math.max(1, R.ms.length),
    x = i => (i / n) * W2,
    y = i => H2 - ((R.you === 'b' ? 100 - chWin(R.ev[i]) : chWin(R.ev[i])) / 100) * H2,
    have = R.ev.filter(Boolean).length;
  c.fillStyle = '#1a1424';
  c.fillRect(0, 0, W2, H2);
  if (have) {
    c.fillStyle = '#e8dcc0';
    c.beginPath();
    c.moveTo(0, H2);
    for (let i = 0; i < have; i++) c.lineTo(x(i), y(i));
    c.lineTo(x(have - 1), H2);
    c.fill();
  }
  c.fillStyle = 'rgba(200,120,60,.9)';
  c.fillRect(0, H2 / 2 - 1, W2, 2);
  if (!R.done) return;
  R.J.forEach((j, k) => {
    if (!chBad(j.mark) || (R.you && R.pos[k].turn !== R.you)) return;
    c.fillStyle = '#14101a';
    c.beginPath();
    c.arc(x(k + 1), y(k + 1), 8, 0, 7);
    c.fill();
    c.fillStyle = CH_MARK[j.mark][2];
    c.beginPath();
    c.arc(x(k + 1), y(k + 1), 6, 0, 7);
    c.fill();
  });
  c.fillStyle = '#4aa0ff';
  c.fillRect(Math.min(W2 - 4, x(R.i)), 0, 4, H2);
}
// #endregion
// #region how it went, all told
/* what to work on, for each kind of slip: the advice, and the guide's page about it */
const CH_WORK = {
  hung: ['Look before you let go. Ask what the other side can take after your move, every time.'],
  fork: ['Watch for one piece hitting two. Knights do it best.', 'Forks'],
  pin: ['Mind what’s behind a piece as well as the piece. Bishops, rooks and queens see right along a line.', 'Pins'],
  attack: ['Keep an eye on both kings. A threat of mate beats nearly anything else on the board.', 'Checkmate'],
  tactic: ['Look for the forcing moves first: checks, then captures, then threats. For both sides.'],
  free: ['When a piece is there for the taking, take it. Look over the whole board for one before you settle.'],
  mated: ['Keep an eye on your own king, and give him some air.', 'Checkmate'],
  mate: ['When their king is out in the open, look for the finish before anything else.', 'Checkmate'],
  castle: ['Castle early. It’s the cheapest safety there is.', 'Castling'],
  develop: ['Get every piece off the back row before you go hunting.', 'A good start'],
};
/* the move the game turned on: the slip that put the winner ahead for good. Without a winner (or if they were behind at the end, and
   won because the other side gave up), the one that swung it furthest. -1: nothing much did */
function chTurn(R) {
  const won = { '1-0': 'w', '0-1': 'b' }[R.g.r],
    odds = R.ev.map(e => (won === 'b' ? 100 - chWin(e) : chWin(e)));
  let from = 0;
  if (won) {
    while (from < odds.length && odds.slice(from).some(o => o <= 55)) from++;
    from = from > 0 && from < odds.length ? from - 1 : 0;
  }
  const slips = R.J.map((j, k) => [j.drop, k]).filter(
    ([d, k]) => d >= 10 && k >= from && (!from || R.pos[k].turn !== won)
  );
  if (slips.length && from && slips[0][1] === from) return from;
  return slips.length ? slips.reduce((a, b) => (b[0] > a[0] ? b : a))[1] : -1;
}
function chSummary() {
  const R = CHR;
  if (!R || !R.done) return;
  clearTimeout(R.tm);
  R.line = null;
  R.i = R.ms.length;
  chReviewDraw();
  R.sum = true;
  chSheet.firstChild.scrollTop = 0;
  const count = (side, mark) => R.J.filter((j, k) => j.mark === mark && R.pos[k].turn === side).length,
    first = R.you === 'b' ? 'b' : 'w',
    sides = [first, first === 'w' ? 'b' : 'w'],
    turn = chTurn(R),
    o = R.names[R.book],
    learn = o && chLessonFor(o.name, R.you),
    slips = {};
  R.J.forEach((j, k) => {
    if (!chBad(j.mark) || R.pos[k].turn !== R.you) return;
    const w = (R.why[k] = R.why[k] || chWhy(R, k)).what;
    if (CH_WORK[w]) slips[w] = (slips[w] || 0) + (j.mark === 'inacc' ? 1 : 2);
  });
  const work = Object.entries(slips)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2),
    bad = R.J.findIndex((j, k) => chBad(j.mark) && (!R.you || R.pos[k].turn === R.you)),
    who = s => (R.you === s ? 'You' : esc(R.name[s]));
  chNoteBox(
    `<table class="chtab"><tr><td></td>${sides.map(s => `<th>${who(s)}</th>`).join('')}</tr>` +
      `<tr class="chac"><td>Accuracy</td>${sides.map(s => `<td>${R.g.acc[s === 'w' ? 0 : 1] ?? '–'}${R.g.acc[s === 'w' ? 0 : 1] == null ? '' : '%'}</td>`).join('')}</tr>` +
      Object.entries(CH_MARK)
        .map(
          ([k, [name, , col]]) =>
            `<tr><td style="color:${col}">${name.replace(' move', '')}</td>${sides.map(s => `<td>${count(s, k)}</td>`).join('')}</tr>`
        )
        .join('') +
      '</table>' +
      (o
        ? `<p><b>Opening:</b> ${esc(chNamed(o))}${learn ? ` <button type="button" class="btn chmini" data-ch="rvlearn" data-i="${learn.id}">Learn it</button>` : ''} <button type="button" class="btn chmini" data-ch="rvlib">In the library</button></p>`
        : '') +
      (turn >= 0
        ? `<p><b>Turning point:</b> ${chMoveNo(R, turn)} ${R.san[turn]}. ${esc((R.why[turn] = R.why[turn] || chWhy(R, turn)).t)}</p><div class="chrow"><button type="button" class="btn" data-ch="rvto" data-i="${turn + 1}">See it</button></div>`
        : '<p>No one move swung it. A steady game.</p>') +
      (R.you
        ? work.length
          ? `<p><b>To work on:</b></p>${work
              .map(([w]) => {
                const [t, page] = CH_WORK[w],
                  p = page ? CH_GUIDE.findIndex(q => q.t === page) + 1 : 0;
                return `<p>“${t}”${p ? ` <button type="button" class="btn chmini" data-ch="rvguide" data-i="${p}">${page}</button>` : ''}</p>`;
              })
              .join('')}`
          : R.mined
            ? ''
            : '<p>“Not a thing I’d scold you for. Play somebody tougher.”</p>'
        : '') +
      (R.mined
        ? `<p>“I’ve kept ${R.mined === 1 ? 'one of your moves' : `${R.mined} of your moves`} for you to put right.”</p><div class="chrow"><button type="button" class="btn" data-ch="rvmiss">Put them right</button></div>`
        : '') +
      (R.g.cut ? `<p class="chsub">I couldn’t read past “${esc(R.g.cut)}”, so this is the game up to there.</p>` : '') +
      `<div class="chrow">${bad >= 0 ? `<button type="button" class="btn chgo" data-ch="rvto" data-i="${bad + 1}">${R.you ? 'Go through your slips' : 'Go through the slips'} ›</button>` : ''}<button type="button" class="btn" data-ch="rv" data-i="start">From the start</button></div>` +
      '<p class="chsub">Worked out with Stockfish 19, a free chess engine (<a href="engine/COPYING.txt" target="_blank" rel="noopener">GPL v3</a>, <a href="https://github.com/nmrugg/stockfish.js" target="_blank" rel="noopener">source</a>).</p>'
  );
}
CH_ACT.review = () => {
  if (CHR) return chReview(CHR.g, CHR.back);
  const g = chShown,
    b = chFrom;
  chReview(g, () => chMoves(g, b));
};
CH_ACT.rv = b => {
  const i = b.dataset.i;
  chGo(i === 'start' ? 0 : i === 'end' ? CHR.ms.length : CHR.i + +i);
};
CH_ACT.rvto = b => chGo(+b.dataset.i);
CH_ACT.rvline = () => chShowLine();
CH_ACT.rvsum = () => chSummary();
CH_ACT.rvguide = b => {
  const { g, back } = CHR;
  chGuide(+b.dataset.i, () => chReview(g, back));
};
// #endregion
