/* v3.287: a little practice every day. A line you've done from memory comes back after 1, 3, 7 and 21 days, just as you'd begin to lose it, and
   what isn't due is made up with something new. Five a day, and Bobby counts the days in a row */
// #region when a line is due
const CH_GAPS = [1, 3, 7, 21] /* days until it's asked again, longer each time you still know it */,
  CH_DAILY = 5;
/* today, as a number that goes up by one at midnight where you are */
const chToday = () => {
  const d = new Date();
  return Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5);
};
/* a line you've just done from memory. clean: without a slip or a hint. CHP.due: a line's id → { n: how many gaps it has come through, at: the day
   it's due again }; after the last gap it's yours for good, and has no day */
function chDueMark(id, clean) {
  const t = chToday(),
    d = CHP.due[id];
  if (!clean) {
    if (d || CHP.school[id] === 2) CHP.due[id] = { n: 0, at: t + CH_GAPS[0] };
  } else if (!d) CHP.due[id] = { n: 0, at: t + CH_GAPS[0] };
  else if (d.at != null && d.at <= t) {
    const n = d.n + 1;
    CHP.due[id] = { n, at: n < CH_GAPS.length ? t + CH_GAPS[n] : null };
    if (n >= CH_GAPS.length && id.startsWith('x-')) chMissDone(id.slice(0, -2));
  }
  chSave();
}
/* 'ruy.1' → the lesson and the line; nothing if that lesson isn't there any more */
function chLineOf(id) {
  const k = id.lastIndexOf('.'),
    L = chLessonBy(id.slice(0, k)),
    i = +id.slice(k + 1);
  return L && L.lines[i] ? { id, L, i } : null;
}
/* the ones to do today, the longest overdue first. A star from before v3.287 has no day yet: it's due */
function chDueNow() {
  const t = chToday();
  return Object.keys(CHP.school)
    .filter(id => CHP.school[id] === 2)
    .map(id => ({ id, d: CHP.due[id] || { at: t } }))
    .filter(x => x.d.at != null && x.d.at <= t)
    .sort((a, b) => a.d.at - b.d.at)
    .map(x => x.id)
    .filter(chLineOf);
}
// #endregion
// #region today's five
/* what's due, then mistakes of your own you haven't put right (v3.288), lines you've been shown but have no star for yet, then tactics and checkmates you haven't found */
function chDailyPick() {
  const seen = Object.keys(CHP.school).filter(id => CHP.school[id] === 1 && chLineOf(id) && !chLineOf(id).L.solo),
    fresh = [],
    own = CHP.miss.map(p => p.id + '.0').filter(id => !CHP.school[id]);
  for (let i = 0; i < Math.max(CH_TACTICS.length, CH_MATES.length); i++)
    for (const L of [CH_TACTICS[i], CH_MATES[i]]) if (L && chPuzzle(L) && !chMarkOf(L, 0)) fresh.push(L.id + '.0');
  const L = [
    ...new Set([...chDueNow().slice(0, CH_DAILY), ...own.slice(0, 2), ...seen.slice(0, 2), ...fresh, ...own, ...seen]),
  ].slice(0, CH_DAILY);
  /* everything known by heart and nothing due: a few of them again, for the pleasure of it */
  return L.length
    ? L
    : Object.keys(CHP.school)
        .filter(chLineOf)
        .sort(() => Math.random() - 0.5)
        .slice(0, CH_DAILY);
}
/* today's list, made the first time it's asked for: { d: the day, list, n: how many are done } */
function chDay() {
  const d = chToday();
  if (!CHP.day || CHP.day.d !== d) {
    CHP.day = { d, list: chDailyPick(), n: 0 };
    chSave();
  }
  return CHP.day;
}
/* days in a row, if the row isn't broken: today's practice may still be to come */
const chStreak = () => (CHP.run.last >= chToday() - 1 ? CHP.run.n : 0);
const chDays = n => `${n} day${n === 1 ? '' : 's'}`;
/* one of the five is done. After the last, the day counts */
function chDayStep() {
  const D = chDay(),
    R = CHP.run;
  D.n++;
  if (D.n >= D.list.length && R.last !== D.d) {
    R.n = R.last === D.d - 1 ? R.n + 1 : 1;
    R.last = D.d;
    R.best = Math.max(R.best, R.n);
  }
  chSave();
  chAward();
}
function chDaily(back = chHub) {
  chStop();
  chDailyTo = back;
  const D = chDay(),
    n = D.list.length,
    done = D.n >= n,
    run = chStreak();
  chOpen(
    '<h3>Today’s practice</h3>' +
      `<div class="chtop"><img alt="" src="${drawBobbyPortrait()}"><p>“${
        done
          ? 'That’s today’s done. Sleep on it, and come back tomorrow.'
          : D.n
            ? 'Where were we? Let’s finish what we started.'
            : 'Five a day. That’s all it takes, if you do it every day.'
      }”</p></div>` +
      `<p class="chrun"><b>${run ? `${chDays(run)} in a row` : 'No days in a row yet'}</b>${CHP.run.best > run ? `<span class="chsub">Best: ${chDays(CHP.run.best)}</span>` : ''}</p>` +
      `<div class="chlist chday">${D.list
        .map((id, k) => {
          const x = chLineOf(id);
          return `<span>${k < D.n ? '✓' : k + 1}</span><b>${x ? x.L.t : 'Gone'}</b><i>${k < D.n ? 'Done' : chDayWhy(id)}</i>`;
        })
        .join('')}</div>` +
      (done
        ? ''
        : `<div class="chrow"><button type="button" class="btn chgo" data-ch="daygo">${D.n ? 'Go on' : 'Start'}</button></div>`) +
      '<p class="chsub">What you do without a slip comes back after 1, 3, 7 and 21 days. After that it’s yours.</p>' +
      '<div class="chrow"><button type="button" class="btn" data-ch="close">Back</button></div>',
    back
  );
}
let chDailyTo = null;
/* why it's on the list, in a word or two */
const chDayWhy = id =>
  CHP.due[id] || CHP.school[id] === 2 ? 'Still know it?' : CHP.school[id] ? 'From memory' : 'New';
CH_ACT.daygo = () => {
  const D = chDay();
  while (D.n < D.list.length && !chLineOf(D.list[D.n])) D.n++;
  const x = D.n < D.list.length && chLineOf(D.list[D.n]);
  if (!x) return chDaily(chDailyTo);
  chTeach(x.L, x.i, true, null, D);
};
CH_ACT.hday = () => chDaily(chHub);
// #endregion
