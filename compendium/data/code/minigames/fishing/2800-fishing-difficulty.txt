/* ================= v3.231: fishing difficulty — Easy, Medium or Hard in Options › Gameplay. Harder fish fight longer and dodge the ring,
   but treasure turns up more often and is worth more ================= */
const FDIFF = {
  easy: {
    d: 0.7,
    ring: 1.25,
    slip: 0.75,
    tr: 0.1,
    at: [2, 4],
    loot: 0.6,
    name: 'Easy',
    txt: 'Calm fish and a wide ring. Treasure is rare and modest.',
  },
  medium: {
    d: 1,
    ring: 1,
    slip: 1,
    tr: 0.2,
    at: [1, 3],
    loot: 1,
    name: 'Medium',
    txt: 'The usual fight. Treasure now and then.',
  },
  hard: {
    d: 1.4,
    ring: 0.8,
    slip: 1.35,
    tr: 0.4,
    at: [0.6, 2],
    loot: 2,
    name: 'Hard',
    txt: 'Wild fish and a tight ring. Treasure turns up often, and it is rich.',
  },
};
const fdK = () => (FDIFF[S && S.flags && S.flags.fishDiff] ? S.flags.fishDiff : 'medium'),
  fdC = () => FDIFF[fdK()];
hook(
  'mgInit',
  'v3.231: fishing difficulty',
  mi =>
    function (F, f) {
      mi.apply(this, arguments);
      const M = F.mg,
        D = fdC();
      if (!M) return;
      M.diff = Math.min(1.5, M.diff * D.d);
      M.zh = Math.min(MGH * 0.6, M.zh * D.ring);
      M.zy = MGH - M.zh;
      M.slip = D.slip;
      M.tr =
        Math.random() < D.tr ? { at: rnd(D.at[0], D.at[1]), y: rnd(8, MGH - 8), p: 0, on: false, got: false } : null;
      /* on Hard a second chest can surface later in the same fight */ if (
        fdK() === 'hard' &&
        M.tr &&
        Math.random() < 0.35
      )
        M.tr2 = { at: M.tr.at + rnd(4, 7), y: rnd(8, MGH - 8), p: 0, on: false, got: false };
    }
);
hook(
  'mgUpdate',
  'v3.231: fishing difficulty',
  mu =>
    function (F, dt) {
      const M = F.mg;
      if (M && !M.done && M.slip && M.slip !== 1) {
        const p0 = M.prog;
        mu.apply(this, arguments);
        if (F.mg === M && !M.done && M.prog < p0 && M.prog > 0) M.prog = Math.max(0, p0 - (p0 - M.prog) * M.slip);
      } else mu.apply(this, arguments);
      const N = F.mg;
      if (N && N.tr2 && N.tr && N.tr.got && !N.done && N.t >= N.tr2.at) {
        N.tr = N.tr2;
        N.tr2 = null;
        N.tr.at = N.t;
      }
    }
);
// #region richer chests the harder you fish: scale the coins and add a prize on Hard
/* richer chests the harder you fish: scale the coins and add a prize on Hard */
hook(
  'mgUpdate',
  'v3.231: richer chests the harder you fish: scale the…',
  mu2 =>
    function (F, dt) {
      const M = F.mg,
        T = M && M.tr,
        was = T && T.got,
        g0 = S.gil;
      mu2.apply(this, arguments);
      if (T && !was && T.got) {
        const D = fdC(),
          gain = S.gil - g0;
        let add = '';
        if (gain > 0 && D.loot !== 1) {
          const ng = Math.max(10, Math.round(gain * D.loot));
          S.gil += ng - gain;
          add += ` (${D.name}: ${fmtG(ng)} in all.)`;
        }
        if (fdK() === 'hard') {
          const it = pick(['elixir', 'hiether', 'xpotion', 'megalixir', 'hipotion', 'ether']);
          if (ITEMS[it]) {
            S.items[it] = (S.items[it] || 0) + 1;
            add += ` A bonus ${ITEMS[it].name} was wedged in the lid!`;
          }
        }
        if (add) {
          const m0 = T.msg || '';
          if (S.log && S.log[S.log.length - 1] === m0) S.log.pop();
          T.msg = m0 + add;
          say(T.msg);
          saveGame();
        }
        /* what it held in a few words, for the message line, the catch card and the trip's end (v3.276) */
        const loot = fishLoot(T.was);
        (M.loot = M.loot || []).push(loot);
        F.loot.push(loot);
        fishTip('Chest: ' + loot);
        renderMenu();
      }
    }
);
// #endregion
// #region the switch in Options › Gameplay
/* the switch in Options › Gameplay */
/* Options › Gameplay: the fishing difficulty switch (v3.231) */
function fishingOptions() {
  if (oTab !== 'play') return;
  const card = $('optCard'),
    k = fdK();
  const row = optRow(
      'Fishing difficulty',
      FDIFF[k].txt,
      optSeg('fdiff', k, [
        ['easy', 'Easy'],
        ['medium', 'Medium'],
        ['hard', 'Hard'],
      ])
    ),
    lab = [...card.querySelectorAll('.lab')].find(e => /backup/i.test(e.textContent));
  if (lab) {
    lab.insertAdjacentHTML('beforebegin', row);
    return;
  }
  card.insertAdjacentHTML(
    'beforeend',
    optRow(
      'Fishing difficulty',
      FDIFF[k].txt,
      optSeg('fdiff', k, [
        ['easy', 'Easy'],
        ['medium', 'Medium'],
        ['hard', 'Hard'],
      ])
    )
  );
}
optOv.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-o="fdiff"]');
    if (!b) return;
    e.stopPropagation();
    S.flags.fishDiff = b.dataset.v;
    try {
      saveGame();
    } catch (x) {
      errNote(x, 154);
    }
    drawOptions();
  },
  true
);
// #endregion
