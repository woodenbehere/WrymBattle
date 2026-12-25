/* v3.283: reading a chess game: from its moves in chess notation to its positions, and from a .pgn file (Chess.com, Lichess or our own) */
// #region moves in, positions out
/* a move as chess books write it (Nf3, exd5, O-O, R1e2, e8=Q+), found among the legal ones; undefined if it isn't one */
function chSanMove(G, san) {
  const s = san.replace(/[+#!?]+$/g, '').replace(/0/g, 'O');
  if (/^O-O(-O)?$/.test(s)) return chLegal(G).find(m => m.cas != null && m.t > m.f === (s === 'O-O'));
  const q = /^([KQRBN]?)([a-h]?)([1-8]?)[x:-]?([a-h][1-8])(?:=?\(?([QRBN])\)?)?$/.exec(s);
  if (!q) return undefined;
  const [, pc, file, rank, to, pro] = q,
    t = chAt(to),
    L = chLegal(G).filter(
      m =>
        m.t === t &&
        m.cas == null &&
        m.p.toUpperCase() === (pc || 'P') &&
        (!file || chName(m.f)[0] === file) &&
        (!rank || chName(m.f)[1] === rank)
    );
  return L.length === 1 ? chPro(L[0], pro) : undefined;
}
/* a pawn that becomes something other than a queen: only in games from elsewhere */
const chPro = (m, q) => (q && !/q/i.test(q) ? { ...m, pro: chW(m.p) ? q.toUpperCase() : q.toLowerCase() } : m);
/* the engine's way of writing a move: e2e4, e7e8q */
function chUci(G, u) {
  const m = chLegal(G).find(m => m.f === chAt(u) && m.t === chAt(u.slice(2)));
  return m && chPro(m, u[4]);
}
const chSame = (a, b) => !!a && !!b && a.f === b.f && a.t === b.t && (a.pro || '') === (b.pro || '');
/* play a game through: every position, every move, and where it stopped making sense, if it did */
function chReplay(g) {
  const pos = [g.fen ? chFen(g.fen) : chInit()],
    ms = [],
    toks = g.m ? g.m.split(' ') : [];
  for (const t of toks) {
    const G = pos[pos.length - 1],
      m = chSanMove(G, t);
    if (!m) return { pos, ms, bad: t };
    ms.push(m);
    pos.push(chMake(G, m));
  }
  return { pos, ms };
}
// #endregion
// #region a .pgn file
/* the games in a file: each one's headings and moves, leaving out comments { } and ;, side lines ( ), clocks and marks like $1 */
function chReadPgn(text) {
  const out = [];
  let head = {},
    toks = [],
    depth = 0,
    i = 0;
  const end = () => {
    if (toks.length) out.push({ head, toks });
    head = {};
    toks = [];
    depth = 0;
  };
  while (i < text.length && out.length < 500) {
    const ch = text[i];
    if (ch === '[' && !depth) {
      const q = /^\[\s*(\w+)\s+"((?:[^"\\\n]|\\.)*)"\s*\]/.exec(text.slice(i, i + 800));
      if (q) {
        if (toks.length) end();
        head[q[1]] = q[2].replace(/\\(.)/g, '$1');
        i += q[0].length;
        continue;
      }
    }
    if (ch === '{' || ch === ';') {
      const j = text.indexOf(ch === '{' ? '}' : '\n', i);
      i = j < 0 ? text.length : j + 1;
      continue;
    }
    if (ch === '(' || ch === ')') {
      depth = Math.max(0, depth + (ch === '(' ? 1 : -1));
      i++;
      continue;
    }
    const w = /^[^\s{}()[\];]+/.exec(text.slice(i, i + 40));
    if (!w) {
      i++;
      continue;
    }
    i += w[0].length;
    if (depth) continue;
    if (/^(1-0|0-1|1\/2-1\/2|½-½|\*)$/.test(w[0])) {
      head.Result = head.Result || w[0].replace('½-½', '1/2-1/2');
      end();
      continue;
    }
    const t = w[0].replace(/^\d+\.+/, '');
    if (t && !/^(\d+|\$\d+|[!?]+|\.+|e\.p\.)$/.test(t)) toks.push(t);
  }
  end();
  return out;
}
/* one of them, ready to keep: its moves written our way. bad is the first move that couldn't be read */
function chFromPgn({ head, toks }) {
  const named = (v, d) => (v && !/^[?.]*$/.test(v) ? v.slice(0, 60) : d),
    g = {
      w: named(head.White, 'White'),
      b: named(head.Black, 'Black'),
      date: named(head.Date || head.UTCDate, ''),
      time: named(head.Time || head.StartTime || head.UTCTime, ''),
      ev: named(head.Event, 'A chess game'),
      r: /^(1-0|0-1|1\/2-1\/2)$/.test(head.Result) ? head.Result : '*',
      m: '',
    };
  if (head.FEN) g.fen = head.FEN;
  const R = chReplay({ ...g, m: toks.join(' ') });
  g.m = R.ms.map((m, i) => chNote(R.pos[i], m)).join(' ');
  return { g, n: R.ms.length, bad: R.bad };
}
// #endregion
// #region the page for loading one
let chFile = []; /* the games in the file that's open */
function chLoad(said = '') {
  chStop();
  chOpen(
    '<h3>Look over a game from a file</h3>' +
      '<p>Bobby will go through any game saved as a <b>.pgn</b> file. On Chess.com or Lichess, open the game and look for Share or Download.</p>' +
      '<div class="chrow"><label class="btn chpick">Choose a file<input type="file" id="chPgnFile"></label></div>' +
      '<p class="chsub">Or paste the game here:</p><textarea id="chPgnText" rows="5" spellcheck="false" autocomplete="off" aria-label="The game’s moves" placeholder="1. e4 e5 2. Nf3 Nc6 …"></textarea>' +
      `<div class="chrow"><button type="button" class="btn" data-ch="close">Back</button><button type="button" class="btn" data-ch="paste">Read it</button></div><p id="chSaid" class="chsub" role="status">${esc(said)}</p>`,
    chGames
  );
  $('chPgnFile').onchange = async e => {
    const f = e.target.files[0];
    if (!f) return;
    if (f.size > 3e6) return chSaid('That file is too big. Try one with fewer games in it.');
    chGotPgn(await f.text());
  };
}
function chSaid(t) {
  const p = $('chSaid');
  if (p) p.textContent = t;
}
function chGotPgn(text) {
  chFile = chReadPgn(text);
  if (!chFile.length) return chSaid('There’s no chess game in there that I can read.');
  if (chFile.length === 1) return chTake(0);
  chOpen(
    `<h3>${chFile.length} games in that file</h3><p>Which one?</p><div class="chgames">${chFile
      .map(({ head: h, toks }, i) => {
        const v = k => esc(h[k] && !/^\?*$/.test(h[k]) ? h[k] : k);
        return `<button type="button" class="btn" data-ch="take" data-i="${i}">${v('White')} vs ${v('Black')}<small>${[
          h.Date,
          h.Result,
        ]
          .filter(v => v && !/^[?.*]+$/.test(v))
          .map(v => esc(v.replace('1/2-1/2', '½–½')) + ' · ')
          .join('')}${Math.ceil(toks.length / 2)} moves</small></button>`;
      })
      .join(
        ''
      )}</div><div class="chrow"><button type="button" class="btn" data-ch="close">Back</button></div><p id="chSaid" class="chsub" role="status"></p>`,
    chLoad
  );
}
/* keep the game with the others, and ask which side you had (unless your name says so) */
function chTake(i) {
  const { g, n, bad } = chFromPgn(chFile[i]);
  if (!n) return chSaid(`I can’t make out the first move${bad ? `, “${bad.slice(0, 12)}”` : ''}. Is it a chess game?`);
  if (bad) g.cut = bad.slice(0, 12);
  const L = (S.flags.chLoaded = S.flags.chLoaded || []),
    old = L.findIndex(o => o.m === g.m && o.w === g.w && o.b === g.b);
  if (old >= 0) L.splice(old, 1);
  L.unshift(g);
  L.length = Math.min(L.length, 12);
  const me = S.flags.chMe;
  if (me === g.w) g.you = 'w';
  if (me === g.b) g.you = 'b';
  saveGame();
  chReview(g, chGames);
}
/* which side were you? */
let chAsked = null;
function chAsk(g, back) {
  chAsked = [g, back];
  chOpen(
    `<h3>${esc(g.w)} vs ${esc(g.b)}</h3><p>Which one is you? Bobby will talk to that side, and turn the board your way.</p>` +
      `<div class="chgames"><button type="button" class="btn" data-ch="side" data-i="w">${esc(g.w)}<small>White</small></button><button type="button" class="btn" data-ch="side" data-i="b">${esc(g.b)}<small>Black</small></button><button type="button" class="btn" data-ch="side" data-i="">Neither of them</button></div>`,
    back
  );
}
CH_ACT.load = () => chLoad();
CH_ACT.paste = () => chGotPgn($('chPgnText').value);
CH_ACT.take = b => chTake(+b.dataset.i);
CH_ACT.side = b => {
  const [g, back] = chAsked;
  g.you = b.dataset.i;
  if (g.you) S.flags.chMe = g[g.you]; /* so we needn't ask next time */
  chReview(g, back);
};
// #endregion
