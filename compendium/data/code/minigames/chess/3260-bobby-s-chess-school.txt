/* v3.284: Bobby's chess school. You play the moves of an opening, a trap or a checkmate on the board; Bobby plays the other side, says what
   each move is for, and tells you what's wrong with the ones that aren't it. Then you do it again from memory */
// #region the lessons, read from their text
const chScripts = new Map();
/* a lesson's lines, ready to play: for each, its positions, and its moves with the notes on them. Lines that begin alike share their
   notes, so each is written only once */
function chScript(L) {
  if (chScripts.has(L)) return chScripts.get(L);
  const known = new Map(), // the notes on a move from a position
    out = L.lines.map(line => {
      let G = L.fen ? chFen(L.fen) : chInit(),
        at = null;
      const pos = [G],
        ms = [];
      for (const [, note, bad, why, san] of line.pgn.matchAll(
        /\{([^}]*)\}|\(([^\s(){}]+)\s*\{([^}]*)\}\)|([^\s(){}]+)/g
      )) {
        if (note) at.note = note;
        else if (bad) at.no[chNote(pos[ms.length - 1], chSanMove(pos[ms.length - 1], bad))] = why;
        else {
          const m = chSanMove(G, san),
            key = chKey(G) + san.replace(/[?!]/g, '');
          at = known.get(key) || { note: '', no: {} };
          known.set(key, at);
          ms.push({ m, san: chNote(G, m), slip: /\?/.test(san), info: at });
          pos.push((G = chMake(G, m)));
        }
      }
      return { pos, ms };
    });
  chScripts.set(L, out);
  return out;
}
const chAllLessons = () => CH_SCHOOL.flatMap(r => r.list);
/* the school's lessons, and since v3.285 the library's tactics and endgames */
const chLessonBy = id => [...chAllLessons(), ...CH_TACTICS, ...CH_ENDINGS].find(L => L.id === id) || chMissBy(id);
/* you're asked to find it straight away, before you've been shown */
const chPuzzle = L => !!L.fen && !L.show;
/* the lesson about an opening, for the side you had */
const chLessonFor = (name, side) => [...CH_OPEN_W, ...CH_OPEN_B].find(L => L.side === side && L.eco.test(name));
/* how far you've got with a line: 0 not yet, 1 gone through, 2 from memory without a slip */
const chMarkOf = (L, i) => CHP.school[`${L.id}.${i}`] || 0;
function chMarkIt(L, i, now) {
  if (now <= chMarkOf(L, i)) return;
  CHP.school[`${L.id}.${i}`] = now;
  if (L.own && now === 2) CHP.did.fixed = (CHP.did.fixed || 0) + 1;
  chSave();
  chAward();
}
const chMarks = L => `<i class="chst">${L.lines.map((_, i) => '○✓★'[chMarkOf(L, i)]).join('')}</i>`;
// #endregion
// #region the school's front page, and a lesson's
let chSchoolAt = 0; /* how far down the list you were */
function chSchool(back = chHome) {
  const at = chSchoolAt,
    next = chNextUp(),
    all = chAllLessons().flatMap(L => L.lines.map((_, i) => chMarkOf(L, i))),
    star = all.filter(m => m === 2).length;
  chStop();
  chOpen(
    '<h3>Bobby’s Chess School</h3>' +
      `<div class="chtop"><img alt="" src="${drawBobbyPortrait()}"><p>“You learn this with your hands. I’ll tell you what a move’s for, and you make it. ✓ means we’ve been through it. ★ means you did it from memory.”</p></div>` +
      (all.some(Boolean)
        ? `<p class="chsub">Been through ${all.filter(Boolean).length} of ${all.length}, and ${star} from memory.</p>`
        : '') +
      (next
        ? `<div class="chgames"><button type="button" class="btn chgo" data-ch="scarry">Carry on: ${next.L.t}<small>${next.L.lines.length > 1 ? `${next.L.lines[next.i].t}. ` : ''}${next.test ? 'From memory this time' : 'I’ll show you'}</small></button></div>`
        : '') +
      '<div class="chrow"><button type="button" class="btn" data-ch="rules">New to chess? Start with the rules</button><button type="button" class="btn" data-ch="library">Look something up in the library</button></div>' +
      CH_SCHOOL.map(
        (r, k) =>
          `<details data-room="${k}"${chRooms.has(k) ? ' open' : ''}><summary>${r.t}<i class="chst">${chStars(r.list).join(' of ')} ★</i></summary><div class="chgames chrooms">${r.list.map(L => `<button type="button" class="btn" data-ch="lesson" data-i="${L.id}">${chMarks(L)}${L.t}<small>${L.s}</small></button>`).join('')}</div></details>`
      ).join('') +
      '<div class="chrow"><button type="button" class="btn" data-ch="close">Close</button></div>',
    back
  );
  const p = chSheet.firstChild;
  p.scrollTop = at;
  chHome = back;
  for (const d of p.querySelectorAll('details'))
    d.addEventListener('toggle', () => chRooms[d.open ? 'add' : 'delete'](+d.dataset.room));
}
const chRooms = new Set([0]); /* the parts of the list that are unfolded (v3.287) */
/* what comes after the line you were on last: the first one without a star from there, round to the beginning. Gone through already: from memory.
   Nothing until you've begun, or once you have them all */
function chNextUp() {
  const all = chAllLessons(),
    k = CHP.last ? all.findIndex(L => L.id === CHP.last[0]) : -1;
  if (k < 0) return null;
  for (const L of [...all.slice(k), ...all.slice(0, k)]) {
    const i = L.lines.findIndex((_, i) => chMarkOf(L, i) < 2);
    if (i >= 0) return { L, i, test: chMarkOf(L, i) === 1 || chPuzzle(L) };
  }
  return null;
}
CH_ACT.scarry = () => {
  const { L, i, test } = chNextUp();
  chTeach(L, i, test, () => chSchool(chHome));
};
let chHome = null; /* where closing the school goes */
/* what a lesson is about: the position it comes from, the idea, when to use it, what to look out for, and its lines */
function chLesson(L, back = () => chSchool(chHome)) {
  chStop();
  const line = chScript(L)[0],
    n = L.fen ? 0 : L.at,
    one = L.lines.length === 1,
    btn = (d, i, t, go) =>
      `<button type="button" class="btn${go ? ' chgo' : ''}" data-ch="${d}" data-i="${i}">${t}</button>`,
    fresh = !L.lines.some((_, i) => chMarkOf(L, i));
  chOpen(
    `<h3>${L.t}</h3><div class="chles chrv"><div class="chbd"><canvas width="432" height="432" role="img" aria-label="The board"></canvas>` +
      `<p class="chsub">${L.fen ? `You have ${L.side === 'w' ? 'White' : 'Black'}. ${L.s}.` : chMoveList(line, n)}</p></div>` +
      `<div class="chtx"><p>${L.idea}</p>` +
      (one
        ? ''
        : `<div class="chgames">${L.lines.map((l, i) => btn('teach', i, `<i class="chst">${'○✓★'[chMarkOf(L, i)]}</i>${l.t}<small>${l.s}</small>`)).join('')}</div>`) +
      `${L.when ? `<p><b>When to use it.</b> ${L.when}</p>` : ''}<p><b>${L.fen ? 'Good to know.' : 'Look out.'}</b> ${L.watch}</p>${chInLib(L)}</div></div>` +
      `<div class="chrow"><button type="button" class="btn" data-ch="close">Back</button>${one ? btn('teach', 0, 'Show me', fresh && !chPuzzle(L)) : ''}${L.solo ? '' : btn('test', '', chPuzzle(L) ? 'Let me find it' : 'From memory', chPuzzle(L) || !fresh)}${L.play ? btn('tvs', '', 'Try it on Bobby', L.solo && !fresh) : ''}</div>`,
    back
  );
  chSheet.firstChild.classList.add('rv');
  CHL = { L, back };
  chBoard(chSheet.querySelector('.chbd canvas').getContext('2d'), line.pos[n], {
    last: n ? line.ms[n - 1].m : null,
    flip: L.side === 'b',
  });
}
/* "1. e4 e5 2. Nf3" */
const chMoveList = (line, n) =>
  line.ms
    .slice(0, n)
    .map((q, k) => (k % 2 ? '' : `${k / 2 + 1}. `) + q.san)
    .join(' ');
// #endregion
// #region going through a line
let CHL = null; /* the lesson that's open; while a line is being played, how far along it is */
function chSchoolStop() {
  if (!CHL) return;
  clearTimeout(CHL.tm);
  CHL = null;
  chEngineStop();
}
/* start a line. test: from memory. day: it's one of today's five (3320), and leads back there */
function chTeach(L, i, test, back, day) {
  chStop();
  if (chAllLessons().includes(L)) CHP.last = [L.id, i];
  const T = (CHL = {
    L,
    i,
    test,
    back,
    day,
    line: chScript(L)[i],
    k: 0 /* moves played */,
    sel: -1,
    moves: [],
    miss: 0 /* wrong tries at this move */,
    slips: 0 /* wrong tries, and hints, altogether */,
    said: '' /* what Bobby thinks of the last wrong try */,
    wrong: null,
    ask: null,
    hint: 0,
    tm: 0,
  });
  chOpen(
    `<h3>${L.t}${L.lines.length > 1 && !test ? `: ${L.lines[i].t}` : ''}${test ? (chPuzzle(L) ? '' : ', from memory') : ''}${day ? ` <span class="chsub">${day.n + 1} of ${day.list.length}</span>` : ''}</h3><div class="chles chrv"><div class="chbd"><canvas width="432" height="432" role="img" aria-label="The board. You have ${L.side === 'w' ? 'White' : 'Black'}"></canvas>` +
      `<div class="chnav chnav3"><button type="button" class="btn" data-ch="tback" aria-label="Back a move">‹</button><span id="chPly"></span><button type="button" class="btn" data-ch="${test ? 'thint' : 'tnext'}"${test ? '>Hint' : ' aria-label="Play it for me">›'}</button></div></div>` +
      '<div class="chtx"><div id="chNoteBox" role="status"></div></div></div><div class="chrow"><button type="button" class="btn" data-ch="close">Back</button></div>',
    () => (day ? chDaily(chDailyTo) : chLesson(L, back))
  );
  chSheet.firstChild.classList.add('rv');
  chArrow = d => (d < 0 ? chTeachBack() : test ? 0 : chTeachNext());
  chSheet.querySelector('.chbd canvas').addEventListener('pointerdown', e => {
    const r = e.target.getBoundingClientRect(),
      f = Math.floor(((e.clientX - r.left) / r.width) * 9 - 0.625),
      k = Math.floor(((e.clientY - r.top) / r.height) * 9 - 0.375);
    if (f >= 0 && f < 8 && k >= 0 && k < 8) chTeachTap(L.side === 'b' ? (7 - k) * 8 + 7 - f : k * 8 + f);
  });
  /* the engine looks at your wrong tries. Without it (no connection yet) Bobby has less to say about them */
  if (/^http/.test(location.protocol)) chEngine().catch(() => {});
  chTeachStep(T);
}
const chMine = T => T.k < T.line.ms.length && T.line.pos[T.k].turn === T.L.side;
/* what happens now: your move, the other side's, or it's done */
function chTeachStep(T) {
  if (CHL !== T) return;
  clearTimeout(T.tm);
  T.sel = -1;
  T.moves = [];
  T.ask = T.wrong = null;
  chTeachDraw();
  chTeachSay();
  if (T.k >= T.line.ms.length) return chTeachDone(T);
  if (!chMine(T)) T.tm = setTimeout(() => chTeachPlay(T), T.k ? 750 : 900);
}
/* play the next move of the line, whoever's it is */
function chTeachPlay(T) {
  if (CHL !== T || T.k >= T.line.ms.length) return;
  chSound(T.line.pos[T.k], T.line.ms[T.k].m);
  T.k++;
  T.miss = T.hint = 0;
  T.said = '';
  chTeachStep(T);
}
/* back to your last move, or play this one for you */
function chTeachBack() {
  const T = CHL;
  if (!T || !T.line) return;
  let k = T.k - 1;
  while (k > 0 && T.line.pos[k].turn !== T.L.side) k--;
  if (k < 0 || T.line.pos[k].turn !== T.L.side) return;
  T.k = k;
  T.said = '';
  T.miss = T.hint = 0;
  chTeachStep(T);
}
function chTeachNext() {
  const T = CHL;
  if (T && T.line && chMine(T)) chTeachPlay(T);
}
/* a hint: which piece, then where to */
function chTeachHint() {
  const T = CHL;
  if (!T || !T.line || !chMine(T) || T.busy) return;
  T.hint = Math.min(2, T.hint + 1);
  T.slips++;
  T.said = '';
  chTeachDraw();
  chTeachSay();
}
function chTeachTap(s) {
  const T = CHL;
  if (!T || !T.line || T.busy || !chMine(T)) return;
  if (T.wrong) return chTeachStep(T);
  const G = T.line.pos[T.k],
    p = G.B[s],
    m = T.moves.find(m => m.t === s);
  T.ask = null;
  if (m) {
    /* a pawn at the far side: a queen, or something else? */
    if (m.p.toUpperCase() === 'P' && (m.t < 8 || m.t >= 56)) {
      T.ask = m;
      return chTeachSay();
    }
    return chTeachTry(m);
  }
  T.sel = p && chW(p) === (T.L.side === 'w') && s !== T.sel ? s : -1;
  T.moves = T.sel < 0 ? [] : chLegal(G).filter(m => m.f === s);
  chTeachDraw();
  chTeachSay();
}
/* you've made a move: is it the one? */
async function chTeachTry(m) {
  const T = CHL,
    G = T.line.pos[T.k],
    want = T.line.ms[T.k],
    N = chMake(G, m);
  T.ask = null;
  if (chSame(m, want.m)) return chTeachPlay(T);
  chSound(G, m);
  /* there's more than one way to mate */
  if (chCheck(N) && !chLegal(N).length) {
    T.other = chNote(G, m);
    T.end = { G: N, last: m };
    T.k = T.line.ms.length;
    return chTeachStep(T);
  }
  T.miss++;
  T.slips++;
  T.sel = -1;
  T.moves = [];
  T.wrong = { G: N, last: m };
  T.busy = true;
  chTeachDraw();
  const said = await chVerdict(T, G, m, N);
  if (CHL !== T) return;
  T.busy = false;
  T.said = `<b>${chNote(G, m)}</b> ${said}`;
  chTeachSay();
  T.tm = setTimeout(() => CHL === T && T.wrong && chTeachStep(T), 2200);
}
/* what's wrong with that move? Bobby's own words if it's a natural mistake he knows, or else what the engine finds */
async function chVerdict(T, G, m, N) {
  const san = chNote(G, m),
    own = T.line.ms[T.k].info.no[san],
    left = T.line.ms.slice(T.k).filter((_, i) => i % 2 === 0).length;
  if (own) return own;
  let book = '';
  try {
    if (!CHE) throw 0;
    await Promise.race([CHE.ready, new Promise((_, no) => setTimeout(no, 2500))]); /* it may still be on its way here */
    if (!T.L.fen && CH_ECO.has(chKey(N))) book = chNamed(CH_ECO.get(chKey(N)));
    const R = {
      pos: [G, N],
      ms: [m],
      ev: [await chLook(G, 11, 400), await chLook(N, 11, 400)],
      names: [],
      book: 0,
      you: G.turn,
      name: { w: 'White', b: 'Black' },
      why: [],
    };
    R.J = [chJudge(R, 0)];
    const e = R.ev[1],
      s = G.turn === 'w' ? 1 : -1;
    if (T.L.id.startsWith('m-')) {
      if (e.mate != null && e.mate * s > 0) return `That gets there too, only slower. You can mate in ${left}.`;
      const w = R.J[0].drop > 5 && chWhy(R, 0);
      return w && w.gave ? esc(w.t) : 'That lets him wriggle out. There’s something better here.';
    }
    /* from a position there's often a second way that's as good. That isn't a slip */
    if (T.L.fen && R.J[0].drop < 5) {
      T.miss--;
      T.slips--;
      return 'That’s every bit as good. But stay on my road for now, and find the other one.';
    }
    if (R.J[0].drop >= 7) {
      const w = chWhy(R, 0);
      return w.gave ? esc(w.t) : 'That’s not a good one here. You’d be giving ground for nothing.';
    }
    return book
      ? `Nothing wrong with that. It’s the ${esc(book)}. It just isn’t the road we’re on today.`
      : 'You could play that and be all right. But it isn’t what we’re learning.';
  } catch {
    return book ? `That’s the ${esc(book)}. It isn’t the road we’re on today.` : 'That’s not the one.';
  }
}
// #endregion
// #region what's on the page
function chTeachDraw() {
  const T = CHL,
    cvs = chSheet.querySelector('.chrv .chbd canvas'),
    c = cvs.getContext('2d'),
    flip = T.L.side === 'b',
    at = T.wrong ||
      (T.k === T.line.ms.length && T.end) || { G: T.line.pos[T.k], last: T.k ? T.line.ms[T.k - 1].m : null },
    want = chMine(T) && T.line.ms[T.k].m;
  chBoard(c, at.G, { last: at.last, sel: T.sel, moves: T.moves, flip });
  if (T.wrong) chBadge(c, at.last.t, '✗', '#ff6a6a', flip);
  else if (want && (!T.test || T.hint > 1 || T.miss > 1)) chArrowTo(c, want, flip);
  $('chPly').textContent = T.k ? `${chMoveNo(T.line, T.k - 1)} ${T.line.ms[T.k - 1].san}` : 'Start';
  const [b, n] = chSheet.querySelectorAll('.chnav button');
  b.disabled = !T.line.pos.slice(0, T.k).some(G => G.turn === T.L.side);
  n.disabled = !want;
}
function chTeachSay() {
  const T = CHL,
    { ms, pos } = T.line,
    no = k => `<b>${chMoveNo(T.line, k)} ${ms[k].san}</b>`,
    mine = chMine(T),
    prev = T.k - 1,
    theirs = prev >= 0 && pos[prev].turn !== T.L.side,
    bob = t => `<div class="chtop"><img alt="" src="${drawBobbyPortrait()}"><p>${t}</p></div>`,
    out = [];
  /* what was just played: your own move's reason comes first in a test, since you weren't told it before */
  if (theirs && !T.said) {
    if (T.test && prev > 0 && ms[prev - 1].info.note) out.push(`<p>${no(prev - 1)} ${ms[prev - 1].info.note}</p>`);
    out.push(`<p>${no(prev)}${ms[prev].slip ? ' <span class="chslip">?</span>' : ''} ${ms[prev].info.note}</p>`);
  }
  if (!mine && prev >= 0 && !theirs) out.push(`<p>${no(prev)} ${ms[prev].info.note}</p>`);
  if (T.said) out.push(bob(T.said));
  if (mine) {
    const w = ms[T.k],
      piece = CH_PN[w.m.p.toLowerCase()];
    if (T.ask)
      out.push(
        `<p>The pawn’s across. What should it be?</p><div class="chrow chpro">${['Q', 'R', 'B', 'N'].map(q => `<button type="button" class="btn" data-ch="tpro" data-i="${q}">${CH_PN[q.toLowerCase()]}</button>`).join('')}</div>`
      );
    else if (!T.test) out.push(T.said ? `<p>${no(T.k)} is the one.</p>` : bob(`${no(T.k)} ${w.info.note}`));
    else if (T.miss > 1 || T.hint > 1) out.push(`<p>It’s ${no(T.k)}. Play it, and we’ll go on.</p>`);
    else if (T.hint) out.push(bob(`It’s the ${piece}’s turn.`));
    else out.push(`<p class="chyour">Your move.${T.said ? ' Try again.' : ''}</p>`);
    if (!T.test && T.k < 2)
      out.push(
        `<p class="chsub">You have ${T.L.side === 'w' ? 'White' : 'Black'}. Tap the piece, then the square the arrow points to. Or press › and I’ll play it.</p>`
      );
  }
  chNoteBox(out.join(''));
}
/* the end of a line: what comes next, in the game and here */
function chTeachDone(T) {
  const { L, i } = T,
    now = T.test && !T.slips ? 2 : 1,
    last = T.line.ms[T.line.ms.length - 1],
    more = L.lines.findIndex((_, n) => n !== i && !chMarkOf(L, n)),
    left = !L.fen && chTeachLeft(T);
  if (T.test && !T.told) chDueMark(`${L.id}.${i}`, !T.slips);
  chMarkIt(L, i, now);
  if (T.day && !T.told) chDayStep();
  T.told = true;
  SND.fx('confirm');
  const btn = (d, t, go) => `<button type="button" class="btn${go ? ' chgo' : ''}" data-ch="${d}">${t}</button>`;
  chNoteBox(
    `<p>${T.other ? `<b>${T.other}</b> That’s mate too! I’d have played ${last.san}, but mate’s mate.` : `<b>${chMoveNo(T.line, T.line.ms.length - 1)} ${last.san}</b> ${last.info.note}`}</p>` +
      `<div class="chtop"><img alt="" src="${drawBobbyPortrait()}"><p>${
        T.test
          ? T.slips
            ? `${T.slips === 1 ? 'One slip' : `${T.slips} slips`}. Once more, and you’ll have it.`
            : `${chPuzzle(L) ? 'You found it' : 'All from memory'}, and not one slip. ★`
          : 'That’s the whole of it.'
      }</p></div>` +
      (T.test && L.lines.length > 1 ? `<p class="chsub">That was “${L.lines[i].t}”.</p>` : '') +
      `<p><b>${L.fen ? 'Remember.' : 'From here.'}</b> ${L.lines[i].end}</p><div class="chrow">` +
      (T.day
        ? btn(
            'daygo',
            T.day.n < T.day.list.length ? `Next (${T.day.n + 1} of ${T.day.list.length}) ›` : 'Done for today',
            1
          )
        : chTeachMore(T, btn, more, left)) +
      '</div>'
  );
  T.more = more;
}
/* what the end of a line can lead to, when it isn't part of today's five */
const chTeachMore = (T, btn, more, left, L = T.L) =>
  ((T.test && !T.slips) || L.solo ? '' : btn('tagain', T.test ? 'Once more' : 'Now from memory', 1)) +
  (L.play ? btn('tvs', 'Try it on Bobby', L.solo) : '') +
  (more >= 0
    ? btn('tmore', `Next: ${L.lines[more].t} ›`, T.test && !T.slips)
    : L.lines.length > 1 && T.test
      ? btn('test', 'Another, from memory', !T.slips)
      : '') +
  (left ? btn('tplay', 'Play it out against Bobby') : '');
/* can the position at the end be played on from? Not once it's mate */
const chTeachLeft = T => {
  const G = T.line.pos[T.line.ms.length];
  return chLegal(G).length > 0;
};
// #endregion
// #region what its buttons do
/* another line from memory: any but the one just done, and the ones without a star before the rest (v3.286) */
const chAnyLine = (L, not) => {
  const all = L.lines.map((_, i) => i).filter(i => i !== not || L.lines.length === 1),
    least = Math.min(...all.map(i => (chMarkOf(L, i) === 2 ? 1 : 0))),
    n = all.filter(i => (chMarkOf(L, i) === 2 ? 1 : 0) === least);
  return n[Math.floor(Math.random() * n.length)];
};
CH_ACT.school = () => {
  const b = CHT && CHT.back;
  if (b && b.school) return chClose(); /* the guide was opened from the school: that's back where we came from */
  chSchool(CHT ? () => chGuide(0, b) : chHome);
};
CH_ACT.rules = () => {
  const b = chHome;
  chGuide(
    0,
    Object.assign(() => chSchool(b), { school: true })
  );
};
CH_ACT.lesson = b => {
  chSchoolAt = chSheet.firstChild.scrollTop;
  chLesson(chLessonBy(b.dataset.i));
};
CH_ACT.teach = b => chTeach(CHL.L, +b.dataset.i, false, CHL.back);
CH_ACT.test = () => chTeach(CHL.L, chAnyLine(CHL.L, CHL.i), true, CHL.back);
CH_ACT.tagain = () => chTeach(CHL.L, CHL.i, true, CHL.back);
CH_ACT.tmore = () => chTeach(CHL.L, CHL.more, false, CHL.back);
CH_ACT.tback = () => chTeachBack();
CH_ACT.tnext = () => chTeachNext();
CH_ACT.thint = () => chTeachHint();
CH_ACT.tpro = b => chTeachTry(chPro(CHL.ask, b.dataset.i));
CH_ACT.tplay = () => {
  const { L, line, back } = CHL,
    n = line.ms.length;
  chPractice(line.pos[n], L.side, {
    cap: chTakenBy(
      line.pos,
      line.ms.map(q => q.m),
      n
    ),
    say: 'Right. You know the opening, so show me the rest.',
    to: 'the lesson',
    go: () => chLesson(L, back),
  });
};
/* an endgame, played out against Bobby from where the lesson starts. Do what it asks (win it, or hold the draw), and that's the star */
CH_ACT.tvs = () => {
  const { L, back } = CHL;
  chPractice(chScript(L)[0].pos[0], L.side, {
    cap: { w: '', b: '' },
    say: L.play === 'd' ? 'You’re behind. See if you can hold me.' : 'You’re winning this. Show me how it’s done.',
    to: 'the lesson',
    go: () => chLesson(L, back),
    won: res => {
      if (res === 'w' || res === L.play) chMarkIt(L, 0, 2);
    },
  });
};
/* from the review of a game: the lesson on its opening */
CH_ACT.rvlearn = b => {
  const { g, back } = CHR;
  chLesson(chLessonBy(b.dataset.i), () => chReview(g, back));
};
// #endregion
