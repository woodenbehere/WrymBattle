/* ================= v3.160: evening chess with Bobby =================
   A chess table in Bobby's room. From dusk until he turns in (6:30–10 PM) you can play him:
   you have White, Bobby has Black. Full rules (castling, en passant, promotion to a queen),
   checkmate/stalemate/bare-kings draws, and a small alpha-beta engine for Bobby. */
const CH_V = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
const chW = p => p && p === p.toUpperCase();
function chInit() {
  const r = 'rnbqkbnr',
    B = Array(64).fill('');
  for (let f = 0; f < 8; f++) {
    B[f] = r[f];
    B[8 + f] = 'p';
    B[48 + f] = 'P';
    B[56 + f] = r[f].toUpperCase();
  }
  return { B, turn: 'w', ep: -1, cs: 'KQkq' };
}
function chAtt(B, sq, byW) {
  const r = sq >> 3,
    c = sq & 7,
    at = (rr, cc) => (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 ? B[rr * 8 + cc] : null),
    own = p => p && chW(p) === byW;
  const pr = byW ? r + 1 : r - 1;
  for (const dc of [-1, 1]) {
    const p = at(pr, c + dc);
    if (own(p) && p.toLowerCase() === 'p') return true;
  }
  for (const [dr, dc] of [
    [1, 2],
    [2, 1],
    [-1, 2],
    [-2, 1],
    [1, -2],
    [2, -1],
    [-1, -2],
    [-2, -1],
  ]) {
    const p = at(r + dr, c + dc);
    if (own(p) && p.toLowerCase() === 'n') return true;
  }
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
    const p = at(r + dr, c + dc);
    if (own(p) && p.toLowerCase() === 'k') return true;
  }
  for (const [dr, dc, ok] of [
    [1, 0, 'rq'],
    [-1, 0, 'rq'],
    [0, 1, 'rq'],
    [0, -1, 'rq'],
    [1, 1, 'bq'],
    [1, -1, 'bq'],
    [-1, 1, 'bq'],
    [-1, -1, 'bq'],
  ]) {
    let rr = r + dr,
      cc = c + dc;
    while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
      const p = B[rr * 8 + cc];
      if (p) {
        if (own(p) && ok.includes(p.toLowerCase())) return true;
        break;
      }
      rr += dr;
      cc += dc;
    }
  }
  return false;
}
function chPseudo(G) {
  const { B } = G,
    w = G.turn === 'w',
    M = [];
  for (let s = 0; s < 64; s++) {
    const p = B[s];
    if (!p || chW(p) !== w) continue;
    const r = s >> 3,
      c = s & 7,
      t = p.toLowerCase(),
      add = (to, x) => M.push(Object.assign({ f: s, t: to, p, x: B[to] }, x));
    if (t === 'p') {
      const d = w ? -1 : 1,
        r1 = r + d;
      if (r1 < 0 || r1 > 7) continue;
      const one = r1 * 8 + c;
      if (!B[one]) {
        add(one);
        if (r === (w ? 6 : 1) && !B[one + d * 8]) add(one + d * 8, { dbl: 1 });
      }
      for (const dc of [-1, 1]) {
        const cc = c + dc;
        if (cc < 0 || cc > 7) continue;
        const to = r1 * 8 + cc;
        if (B[to] && chW(B[to]) !== w) add(to);
        else if (to === G.ep) add(to, { epc: 1, x: w ? 'p' : 'P' });
      }
    } else if (t === 'n' || t === 'k') {
      for (const [dr, dc] of t === 'n'
        ? [
            [1, 2],
            [2, 1],
            [-1, 2],
            [-2, 1],
            [1, -2],
            [2, -1],
            [-1, -2],
            [-2, -1],
          ]
        : [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
            [1, 1],
            [1, -1],
            [-1, 1],
            [-1, -1],
          ]) {
        const rr = r + dr,
          cc = c + dc;
        if (rr < 0 || rr > 7 || cc < 0 || cc > 7) continue;
        const to = rr * 8 + cc;
        if (!B[to] || chW(B[to]) !== w) add(to);
      }
      if (t === 'k') {
        const k = w ? 60 : 4,
          R = w ? 'R' : 'r',
          o = !w;
        if (s === k && !chAtt(B, k, o)) {
          if (
            G.cs.includes(w ? 'K' : 'k') &&
            !B[k + 1] &&
            !B[k + 2] &&
            B[k + 3] === R &&
            !chAtt(B, k + 1, o) &&
            !chAtt(B, k + 2, o)
          )
            add(k + 2, { cas: k + 3, cto: k + 1 });
          if (
            G.cs.includes(w ? 'Q' : 'q') &&
            !B[k - 1] &&
            !B[k - 2] &&
            !B[k - 3] &&
            B[k - 4] === R &&
            !chAtt(B, k - 1, o) &&
            !chAtt(B, k - 2, o)
          )
            add(k - 2, { cas: k - 4, cto: k - 1 });
        }
      }
    } else
      for (const [dr, dc] of t === 'r'
        ? [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ]
        : t === 'b'
          ? [
              [1, 1],
              [1, -1],
              [-1, 1],
              [-1, -1],
            ]
          : [
              [1, 0],
              [-1, 0],
              [0, 1],
              [0, -1],
              [1, 1],
              [1, -1],
              [-1, 1],
              [-1, -1],
            ]) {
        let rr = r + dr,
          cc = c + dc;
        while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
          const to = rr * 8 + cc;
          if (B[to]) {
            if (chW(B[to]) !== w) add(to);
            break;
          }
          add(to);
          rr += dr;
          cc += dc;
        }
      }
  }
  return M;
}
function chMake(G, m) {
  const B = G.B.slice();
  B[m.t] = m.p;
  B[m.f] = '';
  if (m.epc) B[m.t + (chW(m.p) ? 8 : -8)] = '';
  if (m.p === 'P' && m.t < 8) B[m.t] = m.pro || 'Q';
  if (m.p === 'p' && m.t >= 56) B[m.t] = m.pro || 'q';
  if (m.cas != null) {
    B[m.cto] = B[m.cas];
    B[m.cas] = '';
  }
  let cs = G.cs;
  for (const sq of [m.f, m.t]) {
    if (sq === 60) cs = cs.replace(/[KQ]/g, '');
    if (sq === 4) cs = cs.replace(/[kq]/g, '');
    if (sq === 63) cs = cs.replace('K', '');
    if (sq === 56) cs = cs.replace('Q', '');
    if (sq === 7) cs = cs.replace('k', '');
    if (sq === 0) cs = cs.replace('q', '');
  }
  return { B, turn: G.turn === 'w' ? 'b' : 'w', ep: m.dbl ? (m.f + m.t) / 2 : -1, cs };
}
function chCheck(G) {
  const w = G.turn === 'w',
    k = G.B.indexOf(w ? 'K' : 'k');
  return k >= 0 && chAtt(G.B, k, !w);
}
function chLegal(G) {
  const w = G.turn === 'w';
  return chPseudo(G).filter(m => {
    const N = chMake(G, m),
      k = N.B.indexOf(w ? 'K' : 'k');
    return !chAtt(N.B, k, !w);
  });
}
function chEval(G) {
  let s = 0;
  const B = G.B;
  for (let i = 0; i < 64; i++) {
    const p = B[i];
    if (!p) continue;
    const w = chW(p),
      t = p.toLowerCase(),
      r = i >> 3,
      c = i & 7,
      rr = w ? 7 - r : r;
    let v = CH_V[t];
    const cen = 3.5 - Math.max(Math.abs(3.5 - r), Math.abs(3.5 - c));
    if (t === 'p') v += rr * rr * 2 + (c > 1 && c < 6 ? rr * 4 : 0);
    else if (t === 'n' || t === 'b') v += cen * 10 - (rr === 0 ? 12 : 0);
    else if (t === 'q') v += cen * 3;
    else if (t === 'k') v += rr === 0 ? (c < 3 || c > 5 ? 18 : 0) : -rr * 12;
    else if (t === 'r' && rr === 6) v += 15;
    s += w ? v : -v;
  }
  return G.turn === 'w' ? s : -s;
}
function chOrder(ms) {
  return ms.sort(
    (a, b) =>
      (b.x ? CH_V[b.x.toLowerCase()] * 10 - CH_V[b.p.toLowerCase()] : 0) -
      (a.x ? CH_V[a.x.toLowerCase()] * 10 - CH_V[a.p.toLowerCase()] : 0)
  );
}
function chQ(G, a, b, q) {
  const st = chEval(G);
  if (st >= b || q <= 0) return st;
  if (st > a) a = st;
  for (const m of chOrder(chLegal(G).filter(m => m.x))) {
    const v = -chQ(chMake(G, m), -b, -a, q - 1);
    if (v >= b) return v;
    if (v > a) a = v;
  }
  return a;
}
function chNeg(G, d, a, b, ply) {
  if (d <= 0) return chQ(G, a, b, 4);
  const ms = chLegal(G);
  if (!ms.length) return chCheck(G) ? -99999 + ply : 0;
  for (const m of chOrder(ms)) {
    const v = -chNeg(chMake(G, m), d - 1, -b, -a, ply + 1);
    if (v >= b) return v;
    if (v > a) a = v;
  }
  return a;
}
/* a position as the draw rules see it: where everything stands, whose turn it is, and who may still castle or take in passing */
function chPosKey(G) {
  const ep = G.ep >= 0 && chLegal(G).some(m => m.epc);
  return `${G.B.map(p => p || '.').join('')} ${G.turn} ${G.cs} ${ep ? G.ep : ''}`;
}
/* seen: the positions this game has already had. Going back to one is worth no more than a draw */
function chBest(G, depth, noise, seen) {
  let best = null,
    bv = -1e9;
  for (const m of chOrder(chLegal(G))) {
    const N = chMake(G, m),
      /* a move only matters if it can beat the best so far, so that's all it is asked (v3.286). The noise can be worth half of itself */
      v = (seen && seen[chPosKey(N)] ? 0 : -chNeg(N, depth - 1, -1e9, noise - bv, 1)) + (Math.random() - 0.5) * noise;
    if (v > bv) {
      bv = v;
      best = m;
    }
  }
  return best;
}
function chBare(G) {
  const L = G.B.filter(Boolean).map(p => p.toLowerCase());
  return L.length <= 3 && L.every(t => 'knb'.includes(t));
}

// #region pixel pieces, 10×12
/* pixel pieces, 10×12 */
const CH_ART = {
  p: ['', '', '....##', '...####', '...####', '....##', '...####', '....##', '...####', '..######', '..######'],
  r: [
    '',
    '..#.##.#',
    '..######',
    '...####',
    '...####',
    '...####',
    '...####',
    '...####',
    '..######',
    '.########',
    '.########',
  ],
  n: [
    '',
    '....##',
    '...####',
    '..######',
    '.##.####',
    '.....###',
    '....####',
    '...####',
    '...####',
    '..######',
    '.########',
  ],
  b: [
    '....##',
    '...####',
    '...##.#',
    '..##.###',
    '..######',
    '...####',
    '....##',
    '...####',
    '...####',
    '..######',
    '.########',
  ],
  q: [
    '....##',
    '#...##...#',
    '##..##..##',
    '.#.####.#',
    '.########',
    '..######',
    '...####',
    '...####',
    '..######',
    '.########',
    '.########',
  ],
  k: [
    '....##',
    '...####',
    '....##',
    '..######',
    '.########',
    '..######',
    '...####',
    '...####',
    '..######',
    '.########',
    '.########',
  ],
};
function chPiece(c, p, x, y) {
  const A = CH_ART[p.toLowerCase()],
    w = chW(p),
    [fill, line] = chSetNow()[w ? 'w' : 'b'];
  c.fillStyle = line;
  for (let r = 0; r < A.length; r++)
    for (let k = 0; k < A[r].length; k++)
      if (A[r][k] === '#')
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ])
          c.fillRect(x + k + dx, y + r + dy, 1, 1);
  c.fillStyle = fill;
  for (let r = 0; r < A.length; r++)
    for (let k = 0; k < A[r].length; k++) if (A[r][k] === '#') c.fillRect(x + k, y + r, 1, 1);
}

// #endregion
// #region the table in Bobby's room
/* the table in Bobby's room */
{
  const M = MAPS.farmhouse,
    fb3 = M.build;
  M.build = function () {
    const g = fb3.call(this);
    g[5][25] = 'ɮ';
    return g;
  };
}
C_BLOCK.add('ɮ');
BUMP_EXTRA.add('ɮ');
/* (v3.160) the chess table in Bobby's room — one of the extra tiles (EXTRA_TILES); PASS if the tile isn't one of these */
function chessTableTiles(t, tx, ty, f, ch) {
  if (t !== 'ɮ' || !(IM && IM.id === 'farmhouse')) return PASS;
  f('#7a5232', 0, 0, 16, 16);
  for (const y of [3, 8, 13]) f('#5e3c22', 0, y, 16, 1);
  f('#5a3a1e', 2, 10, 2, 6);
  f('#5a3a1e', 12, 10, 2, 6);
  f('#8a5a2e', 0, 3, 16, 8);
  f('#6a4426', 0, 10, 16, 1);
  for (let r = 0; r < 3; r++)
    for (let k = 0; k < 6; k++) f((r + k) % 2 ? '#3a2418' : '#e8d0a0', 2 + k * 2, 4 + r * 2, 2, 2);
  f('#f4eee0', 4, 3, 1, 2);
  f('#2a1a14', 11, 6, 1, 2);
  return;
}
{
  layer('interact', 'farmhouse@9632', function (ia11, tx, ty) {
    if (IM && IM.id === 'farmhouse' && !npcAt(tx, ty) && CASTLE[ty] && CASTLE[ty][tx] === 'ɮ') {
      if (!bobbyIn())
        return showDialog(['A chessboard, pieces set up and waiting. Bobby only plays once the chores are done.']);
      if (bobbyAsleep())
        return showDialog(['The pieces are set up for tomorrow. Bobby’s snoring. Best not to wake him.']);
      return chHub();
    }
    return ia11(tx, ty);
  });
}
// #endregion
// #region Bobby sits by the board in the evening
/* Bobby sits by the board in the evening */
{
  const d = Object.getOwnPropertyDescriptor(MAPS.farmhouse, 'npcs');
  Object.defineProperty(MAPS.farmhouse, 'npcs', {
    configurable: true,
    get() {
      const L = d.get.call(this);
      for (const n of L)
        if (n.spr === 'bobby' && !n.sleep && n.x === 28 && n.y === 6) {
          n.x = 26;
          n.y = 5;
          const t0 = n.talk;
          n.talk = () => (Math.random() < 0.35 ? ['Bobby: Board’s set up on the table there. Care for a game?'] : t0());
        }
      return L;
    },
  });
}

let CHG = null;
const CH_LINES = {
  start: [
    'Bobby: My pa taught me on this very board.',
    'Bobby: Go easy on an old man. Or don’t.',
    'Bobby: I’ll warn you, I’ve had forty winters to practice.',
  ],
  take: ['Bobby: Hm. Didn’t need that one anyway.', 'Bobby: Ooh, you’re sneaky.', 'Bobby: Well, shoot.'],
  grab: [
    'Bobby: I’ll just take that, thank you.',
    'Bobby: Into the barn with ’im.',
    'Bobby: Heh. Saw that a mile off.',
  ],
  check: ['Bobby: Check! Watch your king, now.', 'Bobby: Check. Your move, partner.'],
  incheck: ['Bobby: Whoa, now!', 'Bobby: Check, is it? Hmm.'],
  think: ['Bobby is thinking…', 'Bobby strokes his chin…', 'Bobby hums and studies the board…'],
};
/* open the board. o: a position that isn't the usual start (G, with its fen and what's been taken), or a game to carry on with (chResume) */
function chStart(level, o = {}) {
  const lead = S.heroes.find(h => h.hp > 0 && !h.ko) || S.heroes[0];
  const wrap = document.createElement('div');
  wrap.id = 'chOv';
  wrap.innerHTML =
    '<canvas width="256" height="144"></canvas><div class="chside"><div class="vbsc"></div><div class="vbmsg" hidden></div><div class="chbtns"><button type="button" class="chmoves">Moves</button><button type="button" class="chhelp">How to play</button><button type="button" class="chres">Resign</button></div></div><div class="chcrown" hidden role="group" aria-label="What should the pawn be?"></div><button type="button" class="vbx" aria-label="Leave the game">✕</button>';
  document.body.appendChild(wrap);
  const cvs = wrap.querySelector('canvas'),
    c = cvs.getContext('2d');
  c.imageSmoothingEnabled = false;
  CHG = {
    wrap,
    cvs,
    c,
    lead,
    G: o.G || chInit(),
    level,
    you: 'w' /* your side */,
    sel: -1,
    moves: [],
    last: null,
    state: 'you',
    msg: pick(CH_LINES.start),
    over: false,
    ply: 0,
    san: [] /* every move so far, in chess notation */,
    cap: { w: '', b: '' } /* the pieces White and Black have taken */,
    half: 0 /* moves since a pawn moved or something was taken, counted for each side */,
    seen: {} /* how often each position has come up */,
    raf: 0,
    t: 0,
    ...o,
  };
  if (!o.seen) CHG.seen[chPosKey(CHG.G)] = 1;
  S.chOn = true;
  const place = () => {
    /* over the game's own picture; on the title screen there isn't one, so as big as it will go (v3.286) */
    const home = chAtTitle(),
      /* upright, the whole window is ours (v3.289): a square board as wide as the phone, if that leaves room for the players and the buttons */
      size = Math.min(innerWidth, innerHeight - 372),
      up = innerHeight > innerWidth && size >= 250,
      r = up || home ? { left: 0, top: 0, width: innerWidth, height: innerHeight } : cv.getBoundingClientRect(),
      st = cvs.style;
    CHG.tall = up;
    wrap.classList.toggle('up', up);
    wrap.classList.toggle('home', home);
    for (const k of ['left', 'top', 'width', 'height']) wrap.style[k] = r[k] + 'px';
    /* the board is the middle 144 of the picture's 256 pixels; the style sheet cuts the sides off */
    st.width = up ? (size * 256) / 144 + 'px' : '';
    st.height = up ? size + 'px' : '';
    st.marginLeft = up ? (innerWidth - (size * 256) / 144) / 2 + 'px' : '';
  };
  CHG.place = place;
  cvs.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (!CHG) return;
    if (CHG.over) {
      chEnd();
      return;
    }
    const r = cvs.getBoundingClientRect();
    /* the canvas is letterboxed with object-fit:contain, so map through the drawn area */
    const s = Math.min(r.width / 256, r.height / 144),
      ox = r.left + (r.width - 256 * s) / 2,
      oy = r.top + (r.height - 144 * s) / 2,
      x = (e.clientX - ox) / s,
      y = (e.clientY - oy) / s;
    const fx = Math.floor((x - 64) / 16),
      fy = Math.floor((y - 8) / 16);
    if (fx < 0 || fx > 7 || fy < 0 || fy > 7) return;
    chTap(CHG.you === 'b' ? 63 - fy * 8 - fx : fy * 8 + fx);
  });
  wrap.querySelector('.vbx').onclick = () => chEnd(true);
  wrap.querySelector('.chmoves').onclick = () => CHG && chMoves(CHG.done || chGame(CHG));
  wrap.querySelector('.chhelp').onclick = () => chGuide();
  {
    const rb = wrap.querySelector('.chres');
    let arm = 0;
    rb.onclick = () => {
      if (!CHG) return;
      if (CHG.over) return chAfter();
      if (CHG.ply < 2) {
        chEnd(true);
        return;
      }
      if (!arm) {
        arm = 1;
        rb.textContent = 'Tap again to resign';
        setTimeout(() => {
          arm = 0;
          if (!CHG || !CHG.over) rb.textContent = 'Resign';
        }, 3000);
        return;
      }
      chFinish('l', 'You tip your king over. Bobby shakes your hand: “Good game. Same time tomorrow?”');
    };
  }
  const loop = () => {
    if (!CHG) return;
    CHG.t++;
    chDraw();
    CHG.raf = requestAnimationFrame(loop);
  };
  loop();
  if (CHG.G.turn !== CHG.you) chReply(CHG, 1600);
}
function chTap(sq) {
  const H = CHG;
  if (H.state !== 'you') return;
  if (H.crown) chCrown(null); /* you thought better of it */
  const p = H.G.B[sq];
  const mv = H.moves.find(m => m.f === H.sel && m.t === sq);
  if (mv) {
    if (/p/i.test(mv.p) && (mv.t < 8 || mv.t >= 56)) chCrown(mv);
    else chPlay(mv);
    return;
  }
  if (p && chW(p) === (H.you === 'w')) {
    H.sel = sq;
    H.moves = chLegal(H.G).filter(m => m.f === sq);
    SND.fx('tick');
  } else {
    H.sel = -1;
    H.moves = [];
  }
}
/* a pawn has got across: ask what it should be (v3.286). Nothing to ask about: put the question away */
function chCrown(m) {
  const H = CHG,
    box = H.wrap.querySelector('.chcrown');
  H.crown = m;
  box.hidden = !m;
  box.innerHTML = '';
  if (!m) return;
  for (const q of ['Q', 'R', 'B', 'N']) {
    const b = document.createElement('button'),
      pic = document.createElement('canvas');
    b.type = 'button';
    pic.width = 14;
    pic.height = 14;
    chPiece(pic.getContext('2d'), H.you === 'w' ? q : q.toLowerCase(), 2, 1);
    b.append(pic, CH_PN[q.toLowerCase()]);
    b.onclick = () => {
      if (CHG !== H || H.crown !== m) return;
      chCrown(null);
      chPlay(chPro(m, q));
    };
    box.appendChild(b);
  }
  const at = H.cvs.getBoundingClientRect();
  box.style.top = at.top - H.wrap.getBoundingClientRect().top + at.height / 2 + 'px';
  box.firstChild.focus({ preventScroll: true });
}
/* how many pawns' worth of pieces you're ahead */
const chAheadBy = H =>
  H.G.B.reduce((a, p) => a + (p ? (chW(p) === (H.you === 'w') ? 1 : -1) * CH_WORTH[p.toLowerCase()] : 0), 0);
function chPlay(m) {
  const H = CHG,
    white = chW(m.p),
    you = white === (H.you === 'w');
  const end = chSound(H.G, m, H.you);
  H.san.push(chNote(H.G, m));
  if (m.x) H.cap[white ? 'w' : 'b'] += m.x;
  H.G = chMake(H.G, m);
  H.half = m.x || m.p.toLowerCase() === 'p' ? 0 : H.half + 1;
  const key = chPosKey(H.G);
  H.seen[key] = (H.seen[key] || 0) + 1;
  H.last = m;
  H.sel = -1;
  H.moves = [];
  H.ply++;
  const ms = chLegal(H.G),
    chk = chCheck(H.G);
  if (!ms.length) {
    H.quiet = end; /* the end has been heard already: chFinish needn't add its own */
    if (chk)
      return you
        ? chFinish('w', 'Checkmate! Bobby laughs and slaps his knee. “Well, I’ll be. You got me fair and square.”')
        : chFinish('l', 'Checkmate. Bobby grins. “Forty winters of practice, partner.”');
    return chFinish('d', 'Stalemate! “Ha, nobody wins. Call it a draw.”');
  }
  if (chBare(H.G)) return chFinish('d', 'Not enough pieces left to mate. Bobby offers a draw, and you shake on it.');
  if (H.seen[key] >= 3)
    return chFinish(
      'd',
      'The same position, three times over. Bobby chuckles: “We’re going round in circles. Call it a draw.”'
    );
  if (H.half >= 100)
    return chFinish('d', 'Fifty moves each, and not a pawn pushed or a piece taken. By the rules, that’s a draw.');
  /* a rook or more behind, and it's the other side's turn: nothing you're about to win straight back (for a trophy) */
  if (you && chAheadBy(H) <= -5) H.behind = true;
  chLeave(H);
  if (you) {
    H.msg = chk ? pick(CH_LINES.incheck) : m.x ? pick(CH_LINES.take) : pick(CH_LINES.think);
    chReply(H);
  } else {
    H.state = 'you';
    H.msg = chk ? pick(CH_LINES.check) : H.tell || (m.x ? pick(CH_LINES.grab) : 'Your move.');
    if (!chk) H.tell = '';
  }
}
function chFinish(res, msg) {
  const H = CHG;
  H.over = true;
  H.state = 'over';
  H.msg = msg + ' Tap to finish.';
  CHP.rec[res]++;
  if (!H.opp || H.opp.free) CHP.cur = null;
  chKeep(H, res);
  chFeats(H, res);
  chSave();
  setTimeout(chAward, 1200); /* once the cheering's over, and the log has it */
  /* a win: let the gong ring first */
  if (res === 'w') setTimeout(() => SND.jingle('victory', 5200), H.quiet ? 1100 : 0);
  else if (!H.quiet) SND.fx(res === 'l' ? 'back' : 'confirm');
  saveGame();
}
/* the 64 squares with their pieces and highlights, its top left corner at (x0, y0): the game's board, and the guide's */
function chSquares(c, B, x0, y0, { last, sel, chk, moves, flip, tip = [] }) {
  const { light, dark } = chBoardNow();
  for (let s = 0; s < 64; s++) {
    const r = s >> 3,
      f = s & 7,
      x = x0 + (flip ? 7 - f : f) * 16,
      y = y0 + (flip ? 7 - r : r) * 16;
    c.fillStyle = (r + f) % 2 ? dark : light;
    c.fillRect(x, y, 16, 16);
    if (last && (s === last.f || s === last.t)) {
      c.fillStyle = 'rgba(240,200,60,.45)';
      c.fillRect(x, y, 16, 16);
    }
    if (tip.includes(s)) {
      c.fillStyle = 'rgba(70,150,230,.6)';
      c.fillRect(x, y, 16, 16);
    }
    if (s === sel) {
      c.fillStyle = 'rgba(90,170,90,.6)';
      c.fillRect(x, y, 16, 16);
    }
    if (s === chk) {
      c.fillStyle = 'rgba(220,60,50,.6)';
      c.fillRect(x, y, 16, 16);
    }
    if (B[s]) chPiece(c, B[s], x + 3, y + 2);
    if (moves.some(m => m.t === s)) {
      c.fillStyle = 'rgba(40,90,40,.75)';
      if (B[s]) {
        c.fillRect(x, y, 3, 3);
        c.fillRect(x + 13, y, 3, 3);
        c.fillRect(x, y + 13, 3, 3);
        c.fillRect(x + 13, y + 13, 3, 3);
      } else c.fillRect(x + 6, y + 6, 4, 4);
    }
  }
}
function chDraw() {
  const H = CHG,
    c = H.c,
    B = H.G.B;
  H.place();
  c.fillStyle = '#2a1c14';
  c.fillRect(0, 0, 256, 144);
  c.fillStyle = '#3a281c';
  for (let y = 0; y < 144; y += 12) c.fillRect(0, y, 256, 1);
  c.fillStyle = '#ffd88a';
  c.globalAlpha = 0.08 + 0.02 * Math.sin(H.t * 0.05);
  c.beginPath();
  c.arc(128, 72, 110, 0, 7);
  c.fill();
  c.globalAlpha = 1;
  c.fillStyle = chBoardNow().edge;
  c.fillRect(60, 4, 136, 136);
  c.fillStyle = chBoardNow().rim;
  c.fillRect(62, 6, 132, 132);
  const chkK = chCheck(H.G) ? B.indexOf(H.G.turn === 'w' ? 'K' : 'k') : -1;
  const flip = H.you === 'b';
  chSquares(c, B, 64, 8, { last: H.last, sel: H.sel, chk: chkK, moves: H.moves, flip, tip: chTipOn(H) });
  c.fillStyle = '#f0e4c8';
  c.font = '6px monospace';
  for (let i = 0; i < 8; i++) {
    c.fillText('abcdefgh'[flip ? 7 - i : i], 70 + i * 16, 143);
    c.fillText(String(flip ? i + 1 : 8 - i), 57, 18 + i * 16);
  }
  /* the players either side of the board */
  if (!H.pB) {
    H.pB = new Image();
    H.pB.src = drawBobbyPortrait();
    H.pH = new Image();
    H.pH.src = drawPortrait(H.lead);
  }
  for (const [img, px] of [
    [H.pB, 14],
    [H.pH, 210],
  ]) {
    c.fillStyle = '#c8a060';
    c.fillRect(px - 1, 23, 34, 34);
    if (img.complete) c.drawImage(img, px, 24, 32, 32);
  }
  if (!H.nm) {
    H.nm = [
      ['Bobby', 30],
      [H.lead.name, 226],
    ].map(([t, cx]) => {
      const e = document.createElement('div');
      e.className = 'chn';
      e.textContent = t;
      e.dataset.cx = cx;
      H.wrap.appendChild(e);
      return e;
    });
  }
  {
    const r = H.cvs.getBoundingClientRect(),
      w = H.wrap.getBoundingClientRect(),
      s = Math.min(r.width / 256, r.height / 144),
      ox = r.left - w.left + (r.width - 256 * s) / 2,
      oy = r.top - w.top + (r.height - 144 * s) / 2,
      k = `${s}|${ox}|${oy}`;
    if (H._nk !== k) {
      H._nk = k;
      for (const e of H.nm) {
        e.style.left = ox + e.dataset.cx * s + 'px';
        e.style.top = oy + 59 * s + 'px';
        e.style.fontSize = Math.max(11, Math.round(6 * s)) + 'px';
      }
    }
  }
  if (H.state === 'bobby') {
    const k = Math.floor(H.t / 20) % 4;
    c.fillStyle = 'rgba(10,8,14,.75)';
    c.fillRect(20, 12, 20, 8);
    c.fillStyle = '#f0ece0';
    for (let i = 0; i < 3; i++) if (i < k) c.fillRect(23 + i * 5, 14, 3, 3);
  }
  const sc = (H.opp && H.opp.score) || ['Easy game', 'Friendly game', 'Playing to win'][H.level] || '';
  if (H._sc !== sc) {
    H._sc = sc;
    H.wrap.querySelector('.vbsc').textContent = sc;
  }
  if (H._m !== H.msg) {
    H._m = H.msg;
    const e = H.wrap.querySelector('.vbmsg');
    e.textContent = H.msg;
    e.hidden = !H.msg;
  }
}
function chEnd(quit) {
  if (!CHG) return;
  cancelAnimationFrame(CHG.raf);
  CHG.wrap.remove();
  /* the list of moves or the guide, if one is open, goes with it */
  chBack = null;
  if (!chSheet.hidden) chClose();
  const H = CHG;
  CHG = null;
  S.chOn = false;
  if (chAtTitle()) {
    if (!H.again) chHub();
    return;
  }
  if (quit && !H.over && H.ply >= 2) say('Bobby: Leaving it there? I’ll remember where the pieces were.');
  renderMenu();
}
window.addEventListener(
  'keydown',
  e => {
    if (chSheetKey(e)) return;
    if (!CHG) return;
    if (e.code === 'Escape') chEnd(true);
    else if (CHG.over && (e.code === 'Space' || e.code === 'Enter')) chEnd();
    e.preventDefault();
    e.stopImmediatePropagation();
  },
  true
);
window.addEventListener(
  'keyup',
  e => {
    if (CHG) e.stopImmediatePropagation();
  },
  true
);
// #endregion
