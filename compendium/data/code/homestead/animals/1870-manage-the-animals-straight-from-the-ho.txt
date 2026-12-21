/* v3.158: manage the animals straight from the Homestead ledger: Coop, Barn, Rabbitry and Aviary each get a Manage panel */
let lmNote = '';
function lmRefresh() {
  if (IM && ['farm', 'coop', 'barn', 'rabbitry', 'aviary'].includes(IM.id) && MAPS[IM.id]) NPCS = MAPS[IM.id].npcs;
}
function lmPanel(tab) {
  const F = farm(),
    B = F.built,
    A = F.animals,
    b = (lab, act, dis) =>
      `<button type="button" class="btn sm" data-lm="${act}"${dis ? ' disabled' : ''}>${lab}</button>`;
  const row = (n, info, btns) =>
    `<div class="lmrow"><div class="lmhd"><b>${esc(n)}</b> <small>${info}</small></div>${btns ? `<div class="lmbtns">${btns}</div>` : ''}</div>`;
  const ani = k => {
    const a = ANIMALS[k],
      home = B[a.home],
      cap = a.home === 'coop' ? COOP_CAP : BARN_CAP,
      n = A[k] || 0,
      room = cap - n,
      ten = Math.min(10, Math.max(1, room));
    if (!home) return row(a.n, `Needs a ${BUILD[a.home].n}`, '');
    return row(
      a.n,
      `${n} of ${cap} · buy ${fmtG(a.cost)} · Bobby pays ${fmtG(Math.round(a.cost * 0.6))}`,
      b(`Buy 1`, `ani:${k}:1`, room < 1 || S.gil < a.cost) +
        b(`Buy ${ten}`, `ani:${k}:${ten}`, room < 1 || S.gil < a.cost * ten) +
        b('Sell 1', `sell:${k}:1`, n < 1) +
        b('Sell 10', `sell:${k}:10`, n < 10)
    );
  };
  let h = '';
  if (tab === 'coop') h = ani('chicken');
  else if (tab === 'barn') h = ani('cow') + ani('sheep');
  else if (tab === 'rabbit') {
    if (!B.rabbitry) return '';
    const R = rabbits(),
      k = rabKeep();
    h =
      row(
        'Breeders kept',
        `${k} (2 to ${RAB_KEEP_MAX}) · about ${Math.floor(k * 0.5)} Hare Haunch a day`,
        b('−10', 'rk:-10', k <= 2) +
          b('−2', 'rk:-2', k <= 2) +
          b('+2', 'rk:2', k >= RAB_KEEP_MAX) +
          b('+10', 'rk:10', k >= RAB_KEEP_MAX)
      ) +
      row(
        'Sending extras',
        R.auto ? `On: everything over ${k} goes to the larder each morning` : 'Off: the hutches fill up',
        b(R.auto ? 'Stop sending' : 'Send extras', 'rauto')
      ) +
      row(
        'Rabbits',
        `${R.n} of ${RAB_CAP}`,
        b(`Buy a pair · ${fmtG(RAB_PAIR)}`, 'rbuy', S.gil < RAB_PAIR || R.n >= RAB_CAP - 1)
      );
  } else if (tab === 'aviary') {
    if (!B.aviary) return '';
    const R = harpies(),
      k = harpKeep();
    h =
      row(
        'Breeders kept',
        `${k} (2 to ${HARP_KEEP_MAX}) · about ${Math.max(1, Math.floor(k * 0.25))} Harpy Wing a day`,
        b('−10', 'hk:-10', k <= 2) +
          b('−2', 'hk:-2', k <= 2) +
          b('+2', 'hk:2', k >= HARP_KEEP_MAX) +
          b('+10', 'hk:10', k >= HARP_KEEP_MAX)
      ) +
      row(
        'Sending extras',
        R.auto ? `On: everything over ${k} goes to the larder each morning` : 'Off: the cages fill up',
        b(R.auto ? 'Stop sending' : 'Send extras', 'hauto')
      ) +
      row(
        'Harpies',
        `${R.n} of ${HARP_CAP}`,
        b(`Buy a pair · ${fmtG(HARP_PAIR)}`, 'hbuy', S.gil < HARP_PAIR || R.n >= HARP_CAP - 1)
      );
  } else return '';
  return `<details class="repsec lmpanel" open><summary><span class="lab">Manage</span><span class="repcnt">${fmtG(S.gil)} on hand</span></summary>${lmNote ? `<p class="lmnote">${esc(lmNote)}</p>` : ''}<div class="slist">${h}</div></details>`;
}
hook(
  'drawLedger',
  'v3.150: v3.158: manage the animals straight from the…',
  dl2 =>
    function () {
      dl2();
      try {
        const p = lmPanel(lTab);
        if (p) $('lBody').insertAdjacentHTML('afterbegin', p);
      } catch (e) {
        console.warn(e);
      }
    }
);
lOv.addEventListener(
  'click',
  e => {
    const bt = e.target.closest('[data-lm]');
    if (!bt || bt.disabled) return;
    e.stopPropagation();
    const F = farm(),
      [act, k, nq] = bt.dataset.lm.split(':'),
      n = +nq || 0;
    if (act === 'ani') {
      const a = ANIMALS[k],
        room = (a.home === 'coop' ? COOP_CAP : BARN_CAP) - (F.animals[k] || 0),
        q = Math.min(n, room);
      if (q > 0 && S.gil >= a.cost * q) {
        S.gil -= a.cost * q;
        finRec('ani', a.cost * q);
        F.animals[k] = (F.animals[k] || 0) + q;
        lmNote = `Bought ${q} ${a.n.toLowerCase()}${q > 1 && k !== 'sheep' ? 's' : ''}.`;
      }
    } else if (act === 'sell') {
      const a = ANIMALS[k],
        q = Math.min(n, F.animals[k] || 0);
      if (q > 0) {
        F.animals[k] -= q;
        const g = Math.round(a.cost * 0.6) * q;
        S.gil += g;
        finRec('aniSell', g);
        F.earned = (F.earned || 0) + g;
        lmNote = `Sold ${q} ${a.n.toLowerCase()}${q > 1 && k !== 'sheep' ? 's' : ''} to Bobby for ${fmtG(g)}.`;
      }
    } else if (act === 'rk') {
      const R = rabbits();
      R.keep = Math.max(2, Math.min(RAB_KEEP_MAX, rabKeep() + +k));
      lmNote = `The rabbitry will keep ${R.keep} breeders.`;
    } else if (act === 'rauto') {
      const R = rabbits();
      R.auto = !R.auto;
      lmNote = R.auto
        ? 'Extra rabbits will go to the larder each morning.'
        : 'The rabbits will be left to fill the hutches.';
    } else if (act === 'rbuy') {
      const R = rabbits();
      if (S.gil >= RAB_PAIR && R.n < RAB_CAP - 1) {
        S.gil -= RAB_PAIR;
        finRec('ani', RAB_PAIR);
        R.n = Math.min(RAB_CAP, R.n + 2);
        lmNote = 'A pair of rabbits hops into the rabbitry.';
      }
    } else if (act === 'hk') {
      const R = harpies();
      R.keep = Math.max(2, Math.min(HARP_KEEP_MAX, harpKeep() + +k));
      lmNote = `The aviary will keep ${R.keep} breeders.`;
    } else if (act === 'hauto') {
      const R = harpies();
      R.auto = !R.auto;
      lmNote = R.auto
        ? 'Extra harpies will go to the larder each morning.'
        : 'The harpies will be left to fill the cages.';
    } else if (act === 'hbuy') {
      if (harpyBuy()) lmNote = 'A pair of harpies screeches its way into the aviary.';
    }
    lmRefresh();
    saveGame();
    renderMenu();
    const sc = $('lBody').scrollTop;
    drawLedger();
    $('lBody').scrollTop = sc;
  },
  true
);
hook(
  'openLedger',
  'v3.150: v3.158: manage the animals straight from the…',
  ol =>
    function () {
      lmNote = '';
      return ol.apply(this, arguments);
    }
);
