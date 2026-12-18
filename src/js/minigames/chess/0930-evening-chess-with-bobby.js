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
  if (m.p === 'P' && m.t < 8) B[m.t] = 'Q';
  if (m.p === 'p' && m.t >= 56) B[m.t] = 'q';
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
function chBest(G, depth, noise) {
  let best = null,
    bv = -1e9;
  for (const m of chOrder(chLegal(G))) {
    const v = -chNeg(chMake(G, m), depth - 1, -1e9, 1e9, 1) + (Math.random() - 0.5) * noise;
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
    '.#.#..#.#',
    '.#.#..#.#',
    '.########',
    '..######',
    '...####',
    '...####',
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
    fill = w ? '#f4eee0' : '#3a2a26',
    line = w ? '#3a2a20' : '#e8d8b0';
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
hook(
  'drawExtraTile',
  'v3.160: the table in Bobby’s room',
  de11 =>
    function (t, tx, ty, f, ch) {
      if (t !== 'ɮ' || !(IM && IM.id === 'farmhouse')) return de11(t, tx, ty, f, ch);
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
);
{
  layer('interact', 'farmhouse@9632', function (ia11, tx, ty) {
    if (IM && IM.id === 'farmhouse' && !npcAt(tx, ty) && CASTLE[ty] && CASTLE[ty][tx] === 'ɮ') {
      const R = S.flags.chess || { w: 0, l: 0, d: 0 },
        rec = R.w + R.l + R.d ? ` (You’re ${R.w}–${R.l}${R.d ? `–${R.d}` : ''} against him.)` : '';
      if (!bobbyIn())
        return showDialog(['A chessboard, pieces set up and waiting. Bobby only plays once the chores are done.']);
      if (bobbyAsleep())
        return showDialog(['The pieces are set up for tomorrow. Bobby’s snoring. Best not to wake him.']);
      return askChoice(`Bobby sets down his mug. “Game of chess? You take White.”${rec}`, [
        'Easy game',
        'Friendly game',
        'Play to win',
        'Not now',
      ]).then(c => {
        if (c >= 0 && c <= 2) chStart(c);
      });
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
function chStart(level) {
  const lead = S.heroes.find(h => h.hp > 0 && !h.ko) || S.heroes[0];
  const wrap = document.createElement('div');
  wrap.id = 'chOv';
  wrap.innerHTML =
    '<canvas width="256" height="144"></canvas><div class="vbsc"></div><div class="vbmsg" hidden></div><button type="button" class="vbx" aria-label="Leave the game">✕</button><button type="button" class="chres">Resign</button>';
  document.body.appendChild(wrap);
  const cvs = wrap.querySelector('canvas'),
    c = cvs.getContext('2d');
  c.imageSmoothingEnabled = false;
  CHG = {
    wrap,
    cvs,
    c,
    lead,
    G: chInit(),
    level,
    sel: -1,
    moves: [],
    last: null,
    state: 'you',
    msg: pick(CH_LINES.start),
    over: false,
    ply: 0,
    raf: 0,
    t: 0,
  };
  S.chOn = true;
  const place = () => {
    const r = cv.getBoundingClientRect();
    Object.assign(wrap.style, {
      left: r.left + 'px',
      top: r.top + 'px',
      width: r.width + 'px',
      height: r.height + 'px',
    });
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
    chTap(fy * 8 + fx);
  });
  wrap.querySelector('.vbx').onclick = () => chEnd(true);
  {
    const rb = wrap.querySelector('.chres');
    let arm = 0;
    rb.onclick = () => {
      if (!CHG || CHG.over) return;
      if (CHG.ply < 2) {
        chEnd(true);
        return;
      }
      if (!arm) {
        arm = 1;
        rb.textContent = 'Tap again to resign';
        setTimeout(() => {
          arm = 0;
          rb.textContent = 'Resign';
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
}
function chTap(sq) {
  const H = CHG;
  if (H.state !== 'you') return;
  const p = H.G.B[sq];
  const mv = H.moves.find(m => m.f === H.sel && m.t === sq);
  if (mv) {
    chPlay(mv);
    return;
  }
  if (p && chW(p)) {
    H.sel = sq;
    H.moves = chLegal(H.G).filter(m => m.f === sq);
    SND.fx('tick');
  } else {
    H.sel = -1;
    H.moves = [];
  }
}
function chPlay(m) {
  const H = CHG,
    you = chW(m.p);
  H.G = chMake(H.G, m);
  H.last = m;
  H.sel = -1;
  H.moves = [];
  H.ply++;
  SND.fx(m.x ? 'confirm' : 'tick');
  const ms = chLegal(H.G),
    chk = chCheck(H.G);
  if (!ms.length) {
    if (chk)
      return you
        ? chFinish('w', 'Checkmate! Bobby laughs and slaps his knee. “Well, I’ll be. You got me fair and square.”')
        : chFinish('l', 'Checkmate. Bobby grins. “Forty winters of practice, partner.”');
    return chFinish('d', 'Stalemate! “Ha, nobody wins. Call it a draw.”');
  }
  if (chBare(H.G)) return chFinish('d', 'Not enough pieces left to mate. Bobby offers a draw, and you shake on it.');
  if (H.ply >= 300) return chFinish('d', 'The candle’s burned low. You agree on a draw.');
  if (you) {
    H.msg = chk ? pick(CH_LINES.incheck) : m.x ? pick(CH_LINES.take) : pick(CH_LINES.think);
    H.state = 'bobby';
    setTimeout(() => {
      if (!CHG || CHG.over) return;
      const b = chBobby(CHG.G, CHG.level);
      if (b) chPlay(b);
    }, 650);
  } else {
    H.state = 'you';
    H.msg = chk ? pick(CH_LINES.check) : m.x ? pick(CH_LINES.grab) : 'Your move.';
  }
}
function chFinish(res, msg) {
  const H = CHG;
  H.over = true;
  H.state = 'over';
  H.msg = msg + ' Tap to finish.';
  const R = (S.flags.chess = S.flags.chess || { w: 0, l: 0, d: 0 });
  R[res]++;
  if (res === 'w') SND.jingle('victory', 5200);
  else SND.fx(res === 'l' ? 'back' : 'confirm');
  saveGame();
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
  c.fillStyle = '#5a3a1e';
  c.fillRect(60, 4, 136, 136);
  c.fillStyle = '#8a5a2e';
  c.fillRect(62, 6, 132, 132);
  const chkK = chCheck(H.G) ? B.indexOf(H.G.turn === 'w' ? 'K' : 'k') : -1;
  for (let s = 0; s < 64; s++) {
    const r = s >> 3,
      f = s & 7,
      x = 64 + f * 16,
      y = 8 + r * 16;
    c.fillStyle = (r + f) % 2 ? '#a8784a' : '#e8d0a0';
    c.fillRect(x, y, 16, 16);
    if (H.last && (s === H.last.f || s === H.last.t)) {
      c.fillStyle = 'rgba(240,200,60,.45)';
      c.fillRect(x, y, 16, 16);
    }
    if (s === H.sel) {
      c.fillStyle = 'rgba(90,170,90,.6)';
      c.fillRect(x, y, 16, 16);
    }
    if (s === chkK) {
      c.fillStyle = 'rgba(220,60,50,.6)';
      c.fillRect(x, y, 16, 16);
    }
    if (B[s]) chPiece(c, B[s], x + 3, y + 2);
    if (H.moves.some(m => m.t === s)) {
      c.fillStyle = 'rgba(40,90,40,.75)';
      if (B[s]) {
        c.fillRect(x, y, 3, 3);
        c.fillRect(x + 13, y, 3, 3);
        c.fillRect(x, y + 13, 3, 3);
        c.fillRect(x + 13, y + 13, 3, 3);
      } else c.fillRect(x + 6, y + 6, 4, 4);
    }
  }
  c.fillStyle = '#e8d0a0';
  c.font = '6px monospace';
  for (let i = 0; i < 8; i++) {
    c.fillText('abcdefgh'[i], 70 + i * 16, 143);
    c.fillText(String(8 - i), 57, 18 + i * 16);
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
  const R = S.flags.chess || { w: 0, l: 0, d: 0 },
    sc = ['Easy game', 'Friendly game', 'Playing to win'][H.level] || '';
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
  const H = CHG;
  CHG = null;
  S.chOn = false;
  if (quit && !H.over && H.ply >= 2) say('Bobby: Leaving it there? I’ll remember where the pieces were.');
  renderMenu();
}
window.addEventListener(
  'keydown',
  e => {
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
hook(
  'sndPick',
  'v3.160: Bobby sits by the board in the evening',
  sp8 =>
    function () {
      if (S && S.chOn) return 'camp';
      return sp8();
    }
);

// #endregion
// #region v3.161.1: saves made on the old curve are re-leveled from their total EXP on…
/* v3.161.1: saves made on the old curve are re-leveled from their total EXP on the new one (once per save).
   v3.161 briefly lifted EXP to the start of the hero's level; a hero whose EXP sits exactly there is read as
   having been lifted, and is treated as being at the start of that level on the old curve. */
const OLD_EXP_AT = L => (L <= 10 ? 0 : Math.round(40 * (L - 10) ** 2 + 260 * (L - 10)));
function expRelevel() {
  if (!S || !S.flags || S.flags.expMulV === EXP_MUL) return;
  const v2 = !S.flags.expV2;
  S.flags.expV2 = true;
  S.flags.expMulV = EXP_MUL;
  const out = [];
  for (const h of S.heroes) {
    if (typeof h.exp !== 'number') continue;
    let e = h.exp;
    if (v2 && h.lv > 10 && e === EXP_TOTAL[h.lv]) e = OLD_EXP_AT(h.lv);
    let L = 10;
    while (L < MAX_LV && expAt(L + 1) <= e) L++;
    const was = h.lv;
    h.exp = e;
    if (L !== was) {
      h.lv = L;
      const fh = h.hp >= h.maxhp,
        fm = h.mp >= h.maxmp;
      recalc(h);
      if (fh) h.hp = h.maxhp;
      if (fm) h.mp = h.maxmp;
    }
    out.push(`${h.name} Lv ${was} → ${L}`);
  }
  if (out.length)
    setTimeout(() => {
      try {
        say('The EXP curve changed. ' + out.join(', ') + '.');
      } catch (e) {
        errNote(e, 89);
      }
    }, 1200);
  try {
    saveGame();
  } catch (e) {
    errNote(e, 90);
  }
}
hook(
  'loadGame',
  'v3.160: v3.161.1: saves made on the old curve are…',
  lg9 =>
    function (...a) {
      const r = lg9.apply(this, a);
      if (r)
        try {
          expRelevel();
        } catch (e) {
          errNote(e, 91);
        }
      return r;
    }
);
hook(
  'newGame',
  'v3.160: v3.161.1: saves made on the old curve are…',
  ng9 =>
    function (...a) {
      const r = ng9.apply(this, a);
      if (S && S.flags) {
        S.flags.expV2 = true;
        S.flags.expMulV = EXP_MUL;
      }
      return r;
    }
);
// #endregion
