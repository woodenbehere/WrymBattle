/* v3.286: one chess record for this device, kept beside the save slots: your stars, your games, how you've done against everybody, and the
   game you left on the board. Every slot shares it, and so does the title screen, where there's no saved game to keep anything in */
// #region keeping it
const CHP_KEY = 'ember-wyrm-chess'; /* a name that starts like the saves do, so a backup takes it along */
const CHP_NEW = () => ({
  v: 1,
  school: {} /* a line's id → 1 gone through, 2 from memory */,
  games: [] /* the last 12 you finished */,
  loaded: [] /* and the last 12 from files */,
  me: '' /* your name in those files */,
  rec: { w: 0, l: 0, d: 0 } /* against Bobby */,
  opp: {} /* against everybody else */,
  log: [] /* how each game with Bobby came out, for the streaks and the strip in the journal */,
  cur: null /* the game you left on Bobby's board */,
  last: null /* the line of the school you were on last: [lesson, line] */,
  due: {} /* when each line you know comes back (3320) */,
  day: null /* today's practice */,
  run: { n: 0, last: 0, best: 0 } /* days of it in a row */,
  tro: {} /* the trophies you've won, and when (3330) */,
  did: {} /* what you've done that only a finished game can tell */,
  side: 'w' /* the side you like to have: w, b, or ? for a toss */,
  amos: 0 /* how strong Bobby's grandpa plays now (3340); 0: as he began */,
  miss: [] /* your own mistakes, as puzzles (3360) */,
  look: { board: 'wood', set: 'box' } /* the board and the pieces you chose */,
  had: {} /* what each save slot has already put in (chMerge) */,
});
function chpLoad() {
  const raw = localStorage.getItem(CHP_KEY);
  try {
    const d = JSON.parse(raw || 'null');
    if (d && d.v === 1) return { ...CHP_NEW(), ...d };
  } catch (e) {
    errNote(e, 'chess-load');
  }
  if (raw) localStorage.setItem(CHP_KEY + '-bad', raw); /* it can't be read: put it aside, never throw it away */
  return CHP_NEW();
}
const CHP = chpLoad();
let chFull = false;
function chSave() {
  try {
    localStorage.setItem(CHP_KEY, JSON.stringify(CHP));
    chFull = false;
    keepStorage();
  } catch (e) {
    errNote(e, 'chess-save');
    if (!chFull) say('Your chess can’t be saved: this device’s storage is full.');
    chFull = true;
  }
}
// #endregion
// #region bringing in what the save slots had before v3.286
/* each slot used to keep its own chess. Add it all up, and remember how much came from each slot, so that nothing is counted twice when this
   runs again, and a slot that comes back from a backup adds only what it has on top */
function chMerge() {
  let any = false;
  const games = [],
    add = (to, from, was) => {
      for (const r of ['w', 'l', 'd']) {
        const n = Math.max(0, (from[r] || 0) - (was[r] || 0));
        to[r] = (to[r] || 0) + n;
        was[r] = Math.max(was[r] || 0, from[r] || 0);
        if (n) any = true;
      }
    };
  for (const n of [1, 2, 3]) {
    const d = readSlot(slotKey(n)),
      f = d && d.flags;
    if (!f || !(f.chess || f.chessOpp || f.chSchool || f.chGames || f.chLoaded)) continue;
    const first = !CHP.had[n],
      had = (CHP.had[n] = CHP.had[n] || { rec: {}, opp: {} });
    add(CHP.rec, f.chess || {}, had.rec);
    for (const [t, r] of Object.entries(f.chessOpp || {}))
      add((CHP.opp[t] = CHP.opp[t] || { w: 0, l: 0, d: 0 }), r, (had.opp[t] = had.opp[t] || {}));
    for (const [k, v] of Object.entries(f.chSchool || {}))
      if (v > (CHP.school[k] || 0)) {
        CHP.school[k] = v;
        any = true;
      }
    if (!first) continue;
    any = true;
    games.push(...(f.chGames || []));
    CHP.loaded.push(...(f.chLoaded || []));
    CHP.me = CHP.me || f.chMe || '';
    CHP.log.push(...((f.glog && f.glog.chess) || []).map(({ r, mv, lv }) => ({ r, mv, lv })));
    if (f.chIso && CHP.iso == null) {
      CHP.iso = true;
      CHP.ang = f.chIsoAng || 0;
    }
  }
  if (!any) return;
  CHP.games = [...CHP.games, ...games]
    .filter((g, i, L) => L.findIndex(o => o.m === g.m && o.date === g.date && o.time === g.time) === i)
    .sort((a, b) => (`${b.date} ${b.time || ''}` > `${a.date} ${a.time || ''}` ? 1 : -1))
    .slice(0, 12);
  CHP.loaded.length = Math.min(CHP.loaded.length, 12);
  chSave();
}
try {
  chMerge();
} catch (e) {
  errNote(e, 'chess-merge');
}
// #endregion
/* on the title screen nobody's in a game: chess is played over the title, and comes back to it */
const chAtTitle = () => !titleOv.hidden;
