/* v3.286: everything to do with chess on one page: a game with Bobby, the one you left, the school, the library and your games. It opens at his
   table, and from the title screen, where it needs no saved game */
// #region the game you left
/* after every move, so that it's safe even if the phone closes the game. Only for Bobby's own table: not practice, and not the diners */
function chLeave(H) {
  if ((H.opp && !H.opp.free) || H.again || H.watch) return;
  CHP.cur = { m: H.san.join(' '), level: H.level, rec: H.rec, you: H.you, help: H.help, behind: H.behind };
  chSave();
}
/* set it up again the way it was */
function chResume() {
  const c = CHP.cur,
    { pos, ms, bad } = chReplay(c),
    seen = {};
  if (bad) {
    CHP.cur = null;
    chSave();
    return chHub();
  }
  for (const G of pos) seen[chPosKey(G)] = (seen[chPosKey(G)] || 0) + 1;
  /* how long since a capture or a pawn move, after each of the moves; and the boards before them, to take moves back to */
  const half = [0];
  for (const m of ms) half.push(m.x || m.p.toLowerCase() === 'p' ? 0 : half[half.length - 1] + 1);
  const hist = ms.map((_, k) => ({ G: pos[k], last: ms[k - 1] || null, half: half[k], cap: chTakenBy(pos, ms, k) }));
  chSheetOff();
  CH_OPP = c.level === 3 ? chAmos() : null;
  chStart(c.level, {
    G: pos[ms.length],
    last: ms[ms.length - 1],
    ply: ms.length,
    san: c.m.split(' '),
    cap: chTakenBy(pos, ms, ms.length),
    half: half[ms.length],
    seen,
    hist,
    you: c.you || 'w',
    help: c.help,
    behind: c.behind,
    msg: 'Bobby: Right where we left it.',
  });
  CHG.msg = CHG.msg.startsWith('Bobby') ? CHG.msg : pick(CH_LINES.start);
  if (c.rec) CHG.rec = c.rec;
}
/* shut the page, whatever it would have gone back to: the board is opening */
function chSheetOff() {
  chBack = null;
  if (!chSheet.hidden) chClose();
}
// #endregion
// #region the page
const CH_LEVELS = [
  ['Easy game', 'He misses things'],
  ['Friendly game', 'He slips now and then'],
  ['Play to win', 'He looks three moves deep'],
  ['Grandpa Amos', 'His ghost. Tougher each time you beat him'],
];
const CH_SIDES = [
  ['w', 'White'],
  ['b', 'Black'],
  ['?', 'Toss for it'],
];
const chTally = r => `${r.w}–${r.l}${r.d ? `–${r.d}` : ''}`;
function chHub() {
  const R = CHP.rec,
    c = CHP.cur,
    n = R.w + R.l + R.d,
    btn = (d, t, s, i = '') =>
      `<button type="button" class="btn" data-ch="${d}" data-i="${i}">${t}<small>${s}</small></button>`;
  chStop();
  chHome = chHub;
  if (!chBookJobs) setTimeout(chBookSoon, 300);
  chOpen(
    '<h3>Chess with Bobby</h3>' +
      `<div class="chtop"><img alt="" src="${drawBobbyPortrait()}"><p>“${
        c
          ? 'I left the pieces where they were.'
          : n
            ? 'Pull up a chair. Same as always?'
            : 'Pull up a chair. You play, or are you here to learn?'
      }”${n ? ` <span class="chsub">You’re ${chTally(R)} against him.</span>` : ''}</p></div>` +
      (c
        ? `<div class="chgames"><button type="button" class="btn chgo" data-ch="hcarry">Carry on with our game<small>${CH_LEVELS[c.level][0]}, move ${Math.floor(c.m.split(' ').length / 2) + 1}</small></button></div>`
        : '') +
      `<h3>${c ? 'Or start a new one' : 'Play'}</h3><div class="chside3" role="group" aria-label="Your side">${CH_SIDES.map(([k, t]) => `<button type="button" class="btn${CHP.side === k ? ' chgo' : ''}" data-ch="hside" data-i="${k}" aria-pressed="${CHP.side === k}">${t}</button>`).join('')}</div><div class="chgames chplays">${CH_LEVELS.map(([t, s], i) => btn('hplay', t, i === 3 ? `${s}. About ${chAmosNow()}` : s, i)).join('')}</div>` +
      '<h3>Learn</h3><div class="chgames chrooms">' +
      btn('hday', 'Today’s practice', chDayLine()) +
      btn('hschool', 'Bobby’s Chess School', 'Openings, traps and checkmates, on the board') +
      btn(
        'hmiss',
        'Your own mistakes',
        CHP.miss.length ? `${CHP.miss.length} to put right` : 'From the games you go over'
      ) +
      btn('hlib', 'The library', 'Look anything up') +
      btn('hguide', 'The rules', 'Every piece, one page at a time') +
      btn('hgames', 'Look over a game', 'Yours, or one from Chess.com') +
      btn(
        'htro',
        'The trophy shelf',
        `${CH_TROPHIES.filter(t => chHas(t.id)).length} of ${CH_TROPHIES.length}, and your boards`
      ) +
      '</div><div class="chrow"><button type="button" class="btn" data-ch="close">Close</button></div>'
  );
}
/* "3 of 5 to go · 4 days in a row" */
function chDayLine() {
  const D = chDay(),
    left = D.list.length - D.n,
    run = chStreak();
  return (
    (left > 0 ? `${left} of ${D.list.length} to go` : 'Done for today') + (run ? ` · ${chDays(run)} in a row` : '')
  );
}
CH_ACT.hcarry = () => chResume();
CH_ACT.hplay = b => {
  const level = +b.dataset.i,
    you = CHP.side === '?' ? pick(['w', 'b']) : CHP.side;
  chSheetOff();
  CH_OPP = level === 3 ? chAmos() : null;
  chStart(level, { you });
};
CH_ACT.hside = b => {
  CHP.side = b.dataset.i;
  chSave();
  const at = chSheet.firstChild.scrollTop;
  chHub();
  chSheet.firstChild.scrollTop = at;
};
CH_ACT.hschool = () => chSchool(chHub);
CH_ACT.hlib = () => chLibrary(chHub);
CH_ACT.hguide = () => chGuide(0, chHub);
CH_ACT.hgames = () => chGames(chHub);
// #endregion
// #region on the title screen
{
  const b = document.createElement('button');
  b.type = 'button';
  b.id = 'tChess';
  b.innerHTML = 'Bobby’s Chess School<small>Lessons and games, no save needed</small>';
  b.onclick = () => chHub();
  $('tPick').after(b);
}
// #endregion
