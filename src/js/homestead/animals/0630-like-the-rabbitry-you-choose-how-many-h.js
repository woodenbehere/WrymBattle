/* v3.157: like the rabbitry, you choose how many harpies stay to breed; the rest go to the larder */
function harpKeep() {
  const R = harpies();
  return Math.max(2, Math.min(HARP_KEEP_MAX, R.keep || HARP_KEEP0));
}
function harpies() {
  const F = farm();
  if (!F.harpies) F.harpies = { n: 0, auto: true, got: 0 };
  return F.harpies;
}
hook(
  'farmDay',
  'v3.8: v3.157: like the rabbitry, you choose how many…',
  fd2 =>
    function (d, last) {
      const r = fd2(d, last);
      try {
        const F = farm(),
          R = harpies();
        if (F.built.aviary && R.n >= 2) {
          R.n = Math.min(HARP_CAP, R.n + Math.max(1, Math.floor(R.n * 0.25)));
          if (R.auto && R.n > harpKeep()) {
            const q = R.n - harpKeep();
            R.n = harpKeep();
            const L = larder();
            L.m_harpy = (L.m_harpy || 0) + q;
            R.got = (R.got || 0) + q;
            if (last) {
              F.news = F.news || [];
              F.news.push(`The aviary sent ${q} Harpy Wing to the larder.`);
            }
          }
        }
      } catch (e) {
        errNote(e, 8);
      }
      return r;
    }
);
function harpyRow(row, btn) {
  const B = farm().built,
    R = harpies();
  if (!B.aviary)
    return row(
      'Harpies',
      'Needs a Harpy Aviary (Build tab)',
      btn(`Buy a pair · ${fmtG(HARP_PAIR)}`, 'data-harp="buy"', true)
    );
  return row(
    'Harpies',
    `${R.n} of ${HARP_CAP} owned · Harpy Wing daily · set breeders at the aviary sign`,
    btn(`Buy a pair · ${fmtG(HARP_PAIR)}`, 'data-harp="buy"', S.gil < HARP_PAIR || R.n >= HARP_CAP - 1)
  );
}
function harpyBuy() {
  const R = harpies();
  if (S.gil < HARP_PAIR || R.n >= HARP_CAP - 1) return false;
  S.gil -= HARP_PAIR;
  R.n += 2;
  if (IM && IM.id === 'aviary') NPCS = MAPS.aviary.npcs;
  saveGame();
  return true;
}
setTimeout(
  () =>
    fOv.addEventListener('click', e => {
      const b = e.target.closest('[data-harp]');
      if (!b || b.disabled) return;
      const R = harpies();
      if (b.dataset.harp === 'buy' && harpyBuy()) fNote = 'A pair of harpies screeches its way into the aviary.';
      if (b.dataset.harp === 'auto') {
        R.auto = !R.auto;
        fNote = R.auto
          ? `Extras over ${harpKeep()} will go to the larder each morning.`
          : 'The harpies will be left to fill the cages.';
      }
      drawFarm();
      saveGame();
    }),
  0
);
const HARP_LINES = [
  'Skree! She rattles the bars and glares.',
  'He preens a blue wing and pointedly ignores you.',
  'She eyes your fingers with professional interest.',
  'A low, unfriendly hiss.',
  'He fluffs up and settles on his perch.',
];
const AV_CAGES = (() => {
  const o = [];
  for (const y of [9, 6, 3]) for (const x of [2, 3, 4, 5, 6, 7, 8, 9, 13, 14, 15, 16, 17, 18, 19, 20]) o.push([x, y]);
  return o;
})();
let avNpcCache = null,
  avKey = -1;
function avNpcs() {
  const n = Math.min(HARP_CAP, S && S.flags && S.flags.farm ? harpies().n : 0);
  if (avNpcCache && avKey === n) return avNpcCache;
  avKey = n;
  avNpcCache = AV_CAGES.slice(0, n).map(([x, y], k) => ({
    x,
    y,
    mon: k % 3 === 2 ? 'seaharpy' : 'harpy',
    sc: 1,
    talk: () => [HARP_LINES[(k + Math.floor(performance.now() / 4000)) % HARP_LINES.length]],
  }));
  return avNpcCache;
}
MAPS.aviary = {
  id: 'aviary',
  name: 'Harpy Aviary',
  dynamic: true,
  w: 23,
  h: 14,
  parent: 'farm',
  parentPos: { x: 29 * CT + 8, y: 26 * CT + 8 },
  entry: { x: 11 * CT + 8, y: 12 * CT + 8 },
  leave: 'Back outside',
  get hello() {
    const n = harpies().n;
    return n
      ? `Feathers, screeching and iron bars. ${n} harp${n === 1 ? 'y' : 'ies'} glare at you from their cages.`
      : 'Empty iron cages. Buy a breeding pair at the sign.';
  },
  rooms: [{ n: 'Harpy Aviary', x0: 0, y0: 0, x1: 22, y1: 13 }],
  get npcs() {
    return avNpcs();
  },
  build() {
    const g = gridFill(this.w, this.h, 'ʙ');
    for (let x = 0; x < this.w; x++) {
      g[0][x] = 'ʁ';
      g[this.h - 1][x] = 'ʁ';
    }
    for (let y = 0; y < this.h; y++) {
      g[y][0] = 'ʁ';
      g[y][this.w - 1] = 'ʁ';
    }
    for (const [x, y] of AV_CAGES) g[y][x] = 'ǂ';
    g[1][11] = 'ć';
    for (let y = 1; y < this.h - 1; y++) if (g[y][11] === 'ʙ') g[y][11] = 'ʙ';
    g[this.h - 1][11] = 'E';
    return g;
  },
  onEnter() {
    farmTick();
  },
};
OUTDOOR.delete('aviary');
for (const c of ['ǂ', 'ʁ']) C_BLOCK.add(c);
hook(
  'drawExtraTile',
  'v3.8: v3.157: like the rabbitry, you choose how many…',
  de7 =>
    function (t, tx, ty, f, ch) {
      if (!(IM && IM.id === 'aviary')) return de7(t, tx, ty, f, ch);
      if (t === 'ʙ') {
        f('#4a4a54', 0, 0, 16, 16);
        f('#3e3e48', 0, 0, 8, 8);
        f('#3e3e48', 8, 8, 8, 8);
        if ((tx * 3 + ty) % 5 === 0) {
          f('#8ab8e8', 5, 6, 3, 1);
          f('#e8f0ff', 6, 7, 2, 1);
        }
        return;
      }
      if (t === 'ʁ') {
        f('#2a2a34', 0, 0, 16, 16);
        f('#3a3a46', 1, 0, 6, 7);
        f('#3a3a46', 9, 8, 6, 7);
        f('#4a4a58', 1, 0, 6, 1);
        f('#4a4a58', 9, 8, 6, 1);
        return;
      }
      if (t === 'ǂ') {
        f('#2a2a30', 0, 0, 16, 16);
        f('#e8c870', 1, 12, 14, 3);
        f('#c8a04a', 2, 13, 12, 1);
        f('#5a3a1e', 2, 9, 12, 1);
        for (let x = 0; x < 16; x += 3) f('#9a9aa8', x, 0, 1, 16);
        f('#9a9aa8', 0, 0, 16, 1);
        f('#9a9aa8', 0, 15, 16, 1);
        f('#c8c8d8', 0, 0, 16, 1);
        return;
      }
      if (t === 'ć') {
        f('#2a2a34', 0, 0, 16, 16);
        f('#f0e8d0', 2, 3, 12, 8);
        f('#3a2418', 2, 3, 12, 1);
        f('#8ab8e8', 5, 6, 6, 2);
        f('#3a5a8a', 3, 5, 2, 2);
        f('#3a5a8a', 11, 5, 2, 2);
        return;
      }
      return de7(t, tx, ty, f, ch);
    }
);
{
  layer('interact', 'aviary@4464', function (ia6, tx, ty) {
    if (IM && IM.id === 'aviary' && !npcAt(tx, ty)) {
      const t = CASTLE[ty] && CASTLE[ty][tx],
        R = harpies();
      if (t === 'ǂ') return showDialog(['An empty iron cage with a perch and fresh straw.']);
      if (t === 'ć') return harpSign();
    }
    if (IM && IM.id === 'farm' && !npcAt(tx, ty) && CASTLE[ty] && CASTLE[ty][tx] === 'd') {
      const D = (IM.doors || {})[tx + ',' + ty];
      if (D && D.farmaviary) return enterInterior('aviary');
    }
    return ia6(tx, ty);
  });
}

hook(
  'drawExtraTile',
  'v3.8: v3.157: like the rabbitry, you choose how many…',
  de1 =>
    function (t, tx, ty, f, ch) {
      if (!(IM && (IM.id === 'farm' || IM.id === 'greenhouse') && '19078^'.includes(t))) return de1(t, tx, ty, f, ch);
      if (t === '^') {
        f('#5a6a7a', 0, 0, 16, 16);
        f('#bfe0f8', 1, 1, 6, 6);
        f('#bfe0f8', 9, 1, 6, 6);
        f('#a8d0f0', 1, 9, 6, 6);
        f('#a8d0f0', 9, 9, 6, 6);
        f('#ffffff', 2, 2, 2, 1);
        f('#ffffff', 10, 2, 2, 1);
        return;
      }
      const grass = () => {
        f('#48a838', 0, 0, 16, 16);
        f('#2f7c24', 3, 5);
        f('#2f7c24', 5, 5);
        f('#2f7c24', 11, 10);
        f('#2f7c24', 13, 10);
      };
      if (t === '9') {
        grass();
        f('#7a5a34', 0, 6, 16, 2);
        f('#7a5a34', 0, 11, 16, 2);
        f('#a07a48', 0, 6, 16, 1);
        for (const x of [1, 13]) {
          f('#5a3a1e', x, 3, 2, 12);
          f('#8a6a3a', x, 3, 1, 12);
        }
        return;
      }
      if (t === '0') {
        grass();
        f('#3a2418', 1, 4, 14, 11);
        f('#8a5a2a', 2, 5, 12, 9);
        f('#a8703a', 2, 5, 12, 2);
        f('#5a3a1e', 2, 9, 12, 1);
        f('#ffd34a', 7, 7, 2, 1);
        return;
      }
      if (t === '7') {
        grass();
        f('#5a5a6a', 2, 6, 12, 9);
        f('#8a8a9a', 2, 6, 12, 2);
        f('#2a4a8a', 4, 8, 8, 4);
        f('#5a3a1e', 2, 0, 2, 8);
        f('#5a3a1e', 12, 0, 2, 8);
        f('#8a5a2a', 1, 0, 14, 2);
        return;
      }
      if (t === '8') {
        grass();
        f('#5a3a1e', 7, 4, 2, 12);
        f('#8a5a2a', 2, 6, 12, 2);
        f('#e8c870', 5, 0, 6, 5);
        f('#3a2418', 6, 2, 1, 1);
        f('#3a2418', 9, 2, 1, 1);
        f('#a83a2a', 4, 0, 8, 1);
        f('#6a8a3a', 5, 7, 6, 5);
        return;
      }
      if (t === '1') {
        const p = S.flags.farm && S.flags.farm.plots[plotKey(tx, ty)];
        if (!p) {
          grass();
          f('#3e9030', 0, 0, 16, 1);
          f('#3e9030', 0, 15, 16, 1);
          f('#7a6a4a', ((tx * 3) % 11) + 2, ((ty * 5) % 11) + 2, 2, 2);
          return;
        }
        f(p.wet ? '#4a3018' : '#6a4a2a', 0, 0, 16, 16);
        for (let y = 2; y < 16; y += 4) f(p.wet ? '#3a2410' : '#5a3a1e', 1, y, 14, 1);
        if (p.st === 'planted' || p.st === 'ready') {
          const C = CROPS[p.c],
            pr = p.st === 'ready' ? 1 : Math.min(0.95, (p.g || 0) / C.days);
          if (pr < 0.34) {
            f('#5ac048', 7, 9, 2, 3);
            f('#8ae070', 6, 8, 1, 1);
            f('#8ae070', 9, 8, 1, 1);
          } else if (pr < 0.99) {
            f('#3a9a3a', 7, 5, 2, 8);
            f('#5ac048', 4, 6, 3, 2);
            f('#5ac048', 9, 7, 3, 2);
            f('#5ac048', 5, 10, 3, 2);
            f('#5ac048', 9, 10, 3, 2);
          } else {
            f('#3a9a3a', 7, 6, 2, 7);
            f('#5ac048', 3, 7, 4, 2);
            f('#5ac048', 9, 7, 4, 2);
            f(C.c, 5, 2, 6, 5);
            f(C.c2, 6, 3, 2, 2);
            f(C.c, 3, 10, 4, 3);
            f(C.c, 9, 10, 4, 3);
          }
        }
        if (p.st === 'dead') {
          f('#7a5a3a', 7, 6, 2, 7);
          f('#8a6a4a', 4, 8, 3, 1);
          f('#8a6a4a', 9, 9, 3, 1);
        }
      }
    }
);
const curPlot = () => {
  if (!IM || (IM.id !== 'farm' && IM.id !== 'greenhouse') || S.scene !== 'castle') return null;
  const x = Math.floor(S.cpos.x / CT),
    y = Math.floor(S.cpos.y / CT);
  return isPlot(x, y) ? plotKey(x, y) : null;
};
function plotsWhere(fn) {
  const F = farm(),
    o = [];
  if (inGH()) {
    for (let y = 2; y <= 13; y++)
      for (let x = 2; x <= 25; x++) {
        const k = 'g:' + x + ',' + y;
        if (fn(F.plots[k], k)) o.push(k);
      }
    return o;
  }
  for (const y of FIELD_ROWS())
    for (let x = FIELD_X0; x <= FIELD_X1; x++) {
      const k = x + ',' + y;
      if (fn(F.plots[k], k)) o.push(k);
    }
  return o;
}
const seedOk = c => inGH() || CROPS[c].s === season();
function farmMenuOpts() {
  const F = farm(),
    k = curPlot(),
    p = k && F.plots[k],
    o = [],
    wellHere = inGH() ? F.built.gwell : F.built.well;
  if (k) {
    if (!p) o.push(opt('fp:till', 'Till this plot', '', 'Break the ground'));
    else if (p.st === 'tilled')
      o.push(
        opt(
          'fp:plant',
          'Plant…',
          '',
          Object.keys(F.seeds).some(c => F.seeds[c] > 0) ? 'Choose seeds' : 'No seeds. Buy some from Bobby',
          !Object.keys(F.seeds).some(c => F.seeds[c] > 0)
        )
      );
    else if (p.st === 'planted')
      o.push(
        opt(
          'fp:water',
          p.wet || wellHere ? 'Watered' : 'Water',
          '',
          `${CROPS[p.c].n} · ${p.g || 0} of ${CROPS[p.c].days} days${wellHere ? ' · the well waters it' : ''}`,
          !!(p.wet || wellHere)
        )
      );
    else if (p.st === 'ready') o.push(opt('fp:harvest', 'Harvest', '', CROPS[p.c].n + ' is ready!'));
    else if (p.st === 'dead') o.push(opt('fp:clear', 'Clear', '', 'Pull the withered plants'));
  }
  const un = plotsWhere(p => !p).length,
    til = plotsWhere(p => p && p.st === 'tilled').length,
    dry = plotsWhere(p => p && p.st === 'planted' && !p.wet).length,
    rdy = plotsWhere(p => p && p.st === 'ready').length,
    dead = plotsWhere(p => p && p.st === 'dead').length;
  if (rdy) o.push(opt('fa:harvest', 'Harvest all', rdy + '', 'Bring in every ripe crop'));
  if (dry && !wellHere) o.push(opt('fa:water', 'Water all', dry + '', 'Water every thirsty plot'));
  if (til) o.push(opt('fa:plant', 'Plant all tilled', til + '', 'Sow one kind of seed across every tilled plot'));
  if (un) o.push(opt('fa:till', 'Till all', un + '', 'Break every untilled plot'));
  if (dead) o.push(opt('fa:clear', 'Clear all', dead + '', 'Pull the withered plants'));
  {
    const pi = pondNear();
    if (pi >= 0) {
      const q = ponds()[pi];
      o.unshift(
        opt(
          'fp:pond',
          'Fish pond…',
          q.fish ? q.n + '' : '',
          q.fish ? `${FISHD[q.fish].name} ×${q.n} of ${POND_CAP}` : 'Empty · stock it with a pair of fish'
        )
      );
    }
  }
  o.push(opt('farmsheet', 'Homestead', '', `${season()} · seeds, animals, building, selling`));
  return o.join('');
}
hook(
  'renderCastleMenu',
  'v3.8: v3.157: like the rabbitry, you choose how many…',
  rc0 =>
    function () {
      rc0();
      if (!(IM && (IM.id === 'farm' || IM.id === 'greenhouse')) || S.flags.solo) return;
      const h = cmdEl.querySelector('.cmd-h');
      if (h) h.insertAdjacentHTML('afterend', farmMenuOpts());
    }
);
function pickSeed(n) {
  const F = farm(),
    have = Object.keys(F.seeds).filter(c => F.seeds[c] > 0);
  if (!have.length) {
    say('No seeds. Bobby sells them.');
    return Promise.resolve(null);
  }
  return askChoice(`Plant which seeds?${n > 1 ? ` (${n} plots)` : ''}`, [
    ...have.map(c => `${CROPS[c].n} ×${F.seeds[c]}${seedOk(c) ? '' : ' (out of season)'}`),
    'Cancel',
  ]).then(i => (i < have.length ? have[i] : null));
}
function plantAt(k, c) {
  const F = farm();
  if (!seedOk(c)) {
    say(`${CROPS[c].n} seeds won’t sprout in ${season()}. They grow in ${CROPS[c].s}.`);
    return false;
  }
  if (!(F.seeds[c] > 0)) return false;
  F.seeds[c]--;
  F.plots[k] = { st: 'planted', c, g: 0, wet: k.startsWith('g:') ? !!F.built.gwell : wxRainy() || !!F.built.well };
  return true;
}
function harvestAt(k) {
  const F = farm(),
    p = F.plots[k],
    n = 1 + (Math.random() < 0.3 ? 1 : 0);
  F.crates[p.c] = (F.crates[p.c] || 0) + n;
  F.harv = F.harv || {};
  F.harv[p.c] = (F.harv[p.c] || 0) + n;
  F.plots[k] = { st: 'tilled' };
  return n;
}
function farmRefresh(msg) {
  if (msg) say(msg);
  drawCastleTex();
  renderMenu();
  saveGame();
}
async function farmCmd(a) {
  const F = farm(),
    k = curPlot();
  if (a === 'fp:pond') {
    const pi = pondNear();
    if (pi >= 0) await pondMenu(pi);
    return;
  }
  if (a === 'fp:till' && k) {
    F.plots[k] = { st: 'tilled' };
    return farmRefresh('You turn the soil.');
  }
  if (a === 'fp:plant' && k) {
    const c = await pickSeed(1);
    if (c && plantAt(k, c)) farmRefresh(`Planted ${CROPS[c].n}.`);
    return;
  }
  if (a === 'fp:water' && k) {
    F.plots[k].wet = true;
    return farmRefresh('Watered.');
  }
  if (a === 'fp:harvest' && k) {
    const c = F.plots[k].c,
      n = harvestAt(k);
    return farmRefresh(`Harvested ${n} ${CROPS[c].n}${n > 1 ? 's' : ''}.`);
  }
  if (a === 'fp:clear' && k) {
    F.plots[k] = { st: 'tilled' };
    return farmRefresh('Cleared.');
  }
  if (a === 'fa:till') {
    const L = plotsWhere(p => !p);
    for (const q of L) F.plots[q] = { st: 'tilled' };
    return farmRefresh(`Tilled ${L.length} plots. Your back aches.`);
  }
  if (a === 'fa:water') {
    const L = plotsWhere(p => p && p.st === 'planted' && !p.wet);
    for (const q of L) F.plots[q].wet = true;
    return farmRefresh(`Watered ${L.length} plots.`);
  }
  if (a === 'fa:harvest') {
    const L = plotsWhere(p => p && p.st === 'ready');
    let n = 0;
    for (const q of L) n += harvestAt(q);
    return farmRefresh(`Brought in ${n} crops. Drop them in the shipping bin to sell.`);
  }
  if (a === 'fa:clear') {
    const L = plotsWhere(p => p && p.st === 'dead');
    for (const q of L) F.plots[q] = { st: 'tilled' };
    return farmRefresh(`Cleared ${L.length} plots.`);
  }
  if (a === 'fa:plant') {
    const L = plotsWhere(p => p && p.st === 'tilled');
    const c = await pickSeed(L.length);
    if (!c) return;
    let n = 0;
    for (const q of L) {
      if (!plantAt(q, c)) break;
      n++;
    }
    if (n) farmRefresh(`Planted ${n} ${CROPS[c].n}.`);
    return;
  }
  if (a === 'farmsheet') return openFarm();
}
hook(
  'mapCmd',
  'v3.8: v3.157: like the rabbitry, you choose how many…',
  mc3 =>
    function (a) {
      if (/^f[pa]:|^farmsheet$/.test(a)) return farmCmd(a);
      return mc3(a);
    }
);
function sellOne(k, n) {
  const F = farm(),
    q = Math.min(F.crates[k] || 0, n);
  if (!q) return 0;
  const g = q * goodPrice(k);
  F.crates[k] -= q;
  S.gil += g;
  F.earned = (F.earned || 0) + g;
  renderMenu();
  saveGame();
  return g;
}
setTimeout(
  () =>
    fOv.addEventListener('click', e => {
      const b = e.target.closest('[data-sellk]');
      if (!b) return;
      const [k, n] = b.dataset.sellk.split(':'),
        q0 = farm().crates[k] || 0,
        q = n === 'all' ? q0 : Math.min(q0, +n),
        g = sellOne(k, q);
      if (g) fNote = `Bobby buys ${q} ${goodName(k)} for ${fmtG(g)}.`;
      drawFarm();
    }),
  0
);
function sellAll(keepFood) {
  const F = farm();
  let g = 0,
    n = 0;
  for (const k in F.crates) {
    const q = F.crates[k] || 0;
    if (!q || (keepFood && isFood(k))) continue;
    g += q * goodPrice(k);
    n += q;
    F.crates[k] = 0;
  }
  if (!n) {
    say('The shipping bin is empty. Harvest something first.');
    return;
  }
  S.gil += g;
  F.earned = (F.earned || 0) + g;
  say(`Bobby counts out ${fmtG(g)} for ${n} goods.`);
  renderMenu();
  saveGame();
}
function hobTalk() {
  openFarm();
  return null;
}
{
  layer('interact', 'greenhouse@4530', function (ia1, tx, ty) {
    if (IM && IM.id === 'greenhouse' && !npcAt(tx, ty) && CASTLE[ty][tx] === '7') {
      const L = plotsWhere(p => p && p.st === 'planted' && !p.wet);
      for (const q of L) farm().plots[q].wet = true;
      return farmRefresh('The greenhouse well hums. Every bed is watered.');
    }
    if (IM && IM.id === 'farm' && !npcAt(tx, ty)) {
      const t = CASTLE[ty][tx],
        D = (IM.doors || {})[tx + ',' + ty];
      if (t === '0') {
        const F = farm(),
          n = Object.values(F.crates).reduce((a, b) => a + (b || 0), 0);
        if (!n) {
          say('The shipping bin is empty.');
          return;
        }
        const g = Object.entries(F.crates).reduce((a, [k, q]) => a + (q || 0) * goodPrice(k), 0);
        const nf = Object.entries(F.crates).filter(([k, q]) => q > 0 && !isFood(k)),
          gn = nf.reduce((a, [k, q]) => a + q * goodPrice(k), 0),
          nn = nf.reduce((a, [, q]) => a + q, 0),
          food = n - nn;
        if (!food) {
          askChoice(`Ship ${n} goods for ${fmtG(g)}?`, ['Ship them', 'Not yet']).then(c => {
            if (c === 0) sellAll();
          });
          return;
        }
        askChoice(
          `Ship ${n} goods for ${fmtG(g)}? ${food} of them are food (eggs, milk, crops) that also stock your larder.`,
          [
            `Ship everything · ${fmtG(g)}`,
            nn ? `Ship only non-food · ${fmtG(gn)}` : 'Keep the food in the larder',
            `Not yet`,
          ]
        ).then(c => {
          if (c === 0) sellAll();
          else if (c === 1 && nn) sellAll(true);
        });
        return;
      }
      if (t === '7') {
        const L = plotsWhere(p => p && p.st === 'planted' && !p.wet);
        for (const q of L) farm().plots[q].wet = true;
        return farmRefresh('Cool well water. The field is watered.');
      }
      if (t === '8') return showDialog(['The scarecrow stares down every crow in the valley.']);
      if (t === 'd' && D) {
        if (D.farmhome) return guestRest();
        const F = farm(),
          A = F.animals;
        if (D.farmcoop) return enterInterior('coop');
        if (D.farmbarn) return enterInterior('barn');
        if (D.farmglass) return enterInterior('greenhouse');
      }
    }
    return ia1(tx, ty);
  });
}
'0789'.split('').forEach(c => {});

// #region the Homestead sheet
/* the Homestead sheet */
const fOv = document.createElement('div');
fOv.className = 'sheet';
fOv.id = 'fOv';
fOv.setAttribute('role', 'dialog');
fOv.setAttribute('aria-modal', 'true');
fOv.setAttribute('aria-label', 'Homestead');
fOv.hidden = true;
fOv.innerHTML =
  '<div class="card help"><div class="shop-h"><h2>Homestead</h2><span class="gil" id="fGil"></span></div><p class="tip" id="fMsg"></p><div class="chips" id="fTabs"></div><div class="slist" id="fList"></div><div class="arow"><button class="btn" id="fClose" type="button">Back ↩</button></div></div>';
$('shopOv').parentNode.appendChild(fOv);
let fTab = 'seeds',
  fNote = '';
function drawFarm() {
  const F = farm(),
    B = F.built,
    A = F.animals;
  $('fGil').textContent = fmtG(S.gil);
  $('fMsg').textContent =
    fNote ||
    `${seasonText()}. ${B.greenhouse ? 'Out-of-season seeds grow only in the greenhouse.' : 'Only seeds of the season will sprout.'}`;
  $('fTabs').innerHTML = [
    ['seeds', 'Seeds'],
    ['animals', 'Animals'],
    ['build', 'Build'],
    ['sell', 'Sell'],
  ]
    .map(([k, n]) => `<button type="button" class="chip" data-ft="${k}" aria-pressed="${k === fTab}">${n}</button>`)
    .join('');
  const row = (name, info, btns) =>
    `<div class="srow"><div class="sinfo"><b>${esc(name)}</b><span>${info}</span></div><div class="sbuy" style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">${btns}</div></div>`;
  const btn = (lab, data, dis) =>
    `<button type="button" class="btn sm" ${data}${dis ? ' disabled' : ''}>${lab}</button>`;
  let h = '';
  if (fTab === 'seeds') {
    const list = Object.keys(CROPS).filter(c => B.greenhouse || CROPS[c].s === season());
    h =
      list
        .map(c => {
          const C = CROPS[c];
          return row(
            C.setts ? C.n + ' setts (stem cuttings)' : C.n + ' seeds',
            `${C.setts ? 'Planted from cuttings, regrows after each harvest · ' : ''}${C.s}${C.s !== season() ? ' (greenhouse only now)' : ''} · ${C.days} days · sells for ${C.sell} G · have ${F.seeds[c] || 0}`,
            btn(`×1 · ${C.seed} G`, `data-seed="${c}:1"`, S.gil < C.seed) +
              btn(`×6 · ${C.seed * 6} G`, `data-seed="${c}:6"`, S.gil < C.seed * 6)
          );
        })
        .join('') +
      `<p class="tip">Next season (${SEASONS[(SEASONS.indexOf(season()) + 1) % 4]}) brings: ${Object.values(CROPS)
        .filter(C => C.s === SEASONS[(SEASONS.indexOf(season()) + 1) % 4])
        .map(C => C.n)
        .join(', ')}.</p>`;
  } else if (fTab === 'animals') {
    h =
      Object.entries(ANIMALS)
        .map(([k, a]) => {
          const home = B[a.home],
            cap = a.home === 'coop' ? COOP_CAP : BARN_CAP,
            used = A[k] || 0;
          return row(
            a.n,
            `${home ? `${A[k]} owned · ${GOODS[a.prod].n} ${a.every > 1 ? 'every other day' : 'daily'} (${GOODS[a.prod].sell} G)` : `Needs a ${BUILD[a.home].n}`}`,
            btn(`Buy · ${fmtG(a.cost)}`, `data-ani="${k}"`, !home || used >= cap || S.gil < a.cost) +
              (home
                ? btn(
                    `+10 · ${fmtG(a.cost * Math.min(10, Math.max(1, cap - used)))}`,
                    `data-ani="${k}:10"`,
                    used >= cap || S.gil < a.cost * Math.min(10, cap - used)
                  )
                : '') +
              (A[k] > 0 ? btn(`Sell · ${fmtG(Math.round(a.cost * 0.6))}`, `data-sellani="${k}"`) : '')
          );
        })
        .join('') +
      rabbitRow(row, btn) +
      harpyRow(row, btn) +
      '<p class="tip">Bobby buys animals back for 60% of what you paid.</p>';
  } else if (fTab === 'build') {
    h = Object.entries(BUILD)
      .map(([k, b]) =>
        row(
          b.n,
          esc(b.d) + (b.need && !B[b.need] ? ` (needs the ${BUILD[b.need].n} first)` : ''),
          B[k]
            ? '<span class="own">Built</span>'
            : btn(fmtG(b.cost), `data-bld="${k}"`, S.gil < b.cost || (b.need && !B[b.need]))
        )
      )
      .join('');
  } else {
    const ks = Object.keys(F.crates).filter(k => F.crates[k] > 0);
    const tot = ks.reduce((a, k) => a + F.crates[k] * goodPrice(k), 0);
    h =
      (ks.length
        ? '<div class="sellrows">' +
          ks
            .sort((a, b) => goodName(a).localeCompare(goodName(b)))
            .map(k => {
              const q = F.crates[k],
                p = goodPrice(k);
              return row(
                goodName(k),
                `×${q} · ${p} G each`,
                btn('Sell 1', `data-sellk="${k}:1"`) +
                  (q > 1 ? btn('Sell 10', `data-sellk="${k}:10"`) : '') +
                  btn(`All · ${fmtG(q * p)}`, `data-sellk="${k}:all"`)
              );
            })
            .join('') +
          '</div>' +
          row('Ship everything', `${fmtG(tot)} in all`, btn('Sell', 'data-sellall="1"'))
        : '<p class="tip">Nothing to sell yet. Harvest crops and keep animals.</p>') +
      `<p class="tip">Earned from the homestead so far: ${fmtG(F.earned || 0)}.</p>`;
  }
  $('fList').innerHTML = h;
}
fOv.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const F = farm();
  if (b.dataset.ft) {
    fTab = b.dataset.ft;
    fNote = '';
    return drawFarm();
  }
  if (b.dataset.seed) {
    const [c, n] = b.dataset.seed.split(':'),
      cost = CROPS[c].seed * +n;
    if (S.gil < cost) return;
    S.gil -= cost;
    F.seeds[c] = (F.seeds[c] || 0) + +n;
    fNote = `Bought ${n} ${CROPS[c].n} seed${+n > 1 ? 's' : ''}.`;
  }
  if (b.dataset.ani) {
    const [k, nq] = b.dataset.ani.split(':'),
      a = ANIMALS[k];
    const room = (a.home === 'coop' ? COOP_CAP : BARN_CAP) - (F.animals[k] || 0);
    const n = Math.min(+nq || 1, room);
    if (n < 1 || S.gil < a.cost * n) return;
    S.gil -= a.cost * n;
    F.animals[k] += n;
    fNote =
      n > 1
        ? `${n} new ${a.n.toLowerCase()}${k === 'sheep' ? '' : 's'} join the homestead!`
        : `A new ${a.n.toLowerCase()} joins the homestead!`;
    if (k === 'chicken' && IM && IM.id === 'coop') NPCS = MAPS.coop.npcs;
    if (k !== 'chicken' && IM && IM.id === 'barn') NPCS = MAPS.barn.npcs;
    if (IM && IM.id === 'farm') NPCS = MAPS.farm.npcs;
  }
  if (b.dataset.bld) {
    const k = b.dataset.bld,
      B = BUILD[k];
    if (S.gil < B.cost) return;
    S.gil -= B.cost;
    F.built[k] = true;
    fNote = `${B.n} built!`;
    if (k === 'gwell') {
      for (const q in F.plots) if (q.startsWith('g:') && F.plots[q].st === 'planted') F.plots[q].wet = true;
      fNote = 'Greenhouse Well built! It waters every bed each morning, starting now.';
    }
    if (k === 'well') {
      for (const q in F.plots) if (!q.startsWith('g:') && F.plots[q].st === 'planted') F.plots[q].wet = true;
      fNote = 'Well built! It waters every plot each morning, starting now.';
    }
    if (IM && (IM.id === 'farm' || IM.id === 'greenhouse')) {
      IM.grid = IM.build();
      CASTLE = IM.grid;
      if (IM.id === 'farm') NPCS = MAPS.farm.npcs;
      drawCastleTex();
    }
  }
  if (b.dataset.sellani) {
    const k = b.dataset.sellani,
      a = ANIMALS[k];
    if (!(F.animals[k] > 0)) return;
    F.animals[k]--;
    const g = Math.round(a.cost * 0.6);
    S.gil += g;
    F.earned = (F.earned || 0) + g;
    fNote = `Sold a ${a.n.toLowerCase()} to Bobby for ${fmtG(g)}.`;
    if (IM && IM.id === 'farm') NPCS = MAPS.farm.npcs;
  }
  if (b.dataset.sellall) {
    sellAll();
    fNote = 'Sold!';
  }
  saveGame();
  renderMenu();
  drawFarm();
});
$('fClose').onclick = () => {
  fNote = '';
  closeSheet(fOv);
  renderMenu();
};
function openFarm() {
  fNote = '';
  drawFarm();
  openSheet(fOv, $('fClose'));
}

// #endregion
// #region the homestead on the world map, a few leagues from Castle Valemont
/* the homestead on the world map, a few leagues from Castle Valemont */
hook(
  'genWorld',
  'v3.8: the homestead on the world map, a few leagues…',
  gw0 =>
    function (seed, opt) {
      const Wd = gw0(seed, opt);
      try {
        placeFarm(Wd);
      } catch (e) {
        errNote(e, 9);
      }
      return Wd;
    }
);
function placeFarm(Wd) {
  const c = Wd.castle;
  if (!c) return;
  const T = Wd.tiles,
    at = (x, y) => (x < 0 || y < 0 || x >= WT || y >= HT ? T_DEEP : T[y * WT + x]);
  const seen = new Uint8Array(WT * HT),
    q = [Math.floor(Wd.start.y / TS) * WT + Math.floor(Wd.start.x / TS)];
  seen[q[0]] = 1;
  while (q.length) {
    const k = q.pop(),
      x = k % WT,
      y = (k / WT) | 0;
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const X = x + dx,
        Y = y + dy;
      if (X < 0 || Y < 0 || X >= WT || Y >= HT) continue;
      const K = Y * WT + X;
      if (!seen[K] && !BLOCKED.has(T[K]) && T[K] !== T_DEEP && T[K] !== T_SHAL) {
        seen[K] = 1;
        q.push(K);
      }
    }
  }
  let best = null,
    bs = 1e9;
  for (let y = 2; y < HT - 2; y++)
    for (let x = 2; x < WT - 2; x++) {
      if (at(x, y) !== T_GRASS || !seen[y * WT + x]) continue;
      let ok = true;
      for (let yy = -1; yy <= 1 && ok; yy++)
        for (let xx = -1; xx <= 1; xx++)
          if (at(x + xx, y + yy) !== T_GRASS) {
            ok = false;
            break;
          }
      if (!ok) continue;
      const d = Math.hypot(x - c.x, y - c.y);
      if (d < 7 || d > 22) continue;
      if (Wd.lands.some(l => Math.hypot(l.x / TS - x, l.y / TS - y) < 5)) continue;
      const sc = Math.abs(d - 9) + ((x * 31 + y * 17) % 7) * 0.1;
      if (sc < bs) {
        bs = sc;
        best = { x, y };
      }
    }
  if (!best) return;
  T[best.y * WT + best.x] = T_TOWN;
  Wd.farm = best;
  Wd.lands.push({
    id: 'farm',
    name: 'Homestead',
    spr: 'town',
    size: 20,
    x: (best.x + 0.5) * TS,
    y: (best.y + 0.7) * TS,
    msg: 'Your homestead. Bobby waves from the fence.',
  });
}
hook(
  'buildWorld',
  'v3.8: the homestead on the world map, a few leagues…',
  bw0 =>
    function () {
      bw0();
      const F = WORLD.farm;
      if (!F) return;
      const P = PAD / TS;
      for (const cv of [tex, tex2]) {
        const c = cv.getContext('2d'),
          X = (F.x + P) * TS,
          Y = (F.y + P) * TS,
          f = (col, x, y, w = 1, h = 1) => {
            c.fillStyle = col;
            c.fillRect(X + x, Y + y, w, h);
          };
        f('#6a4a2a', -6, 9, 10, 6);
        for (let y = 10; y < 15; y += 2) f('#4a8a2a', -5, y, 8, 1);
        f('#3a2418', 2, 3, 12, 10);
        f('#e8d8b0', 3, 6, 10, 7);
        f('#a83a2a', 1, 1, 14, 5);
        f('#7a2418', 1, 5, 14, 1);
        f('#5a3a24', 7, 9, 2, 4);
        f('#7ab0e0', 4, 8, 2, 2);
        f('#7ab0e0', 10, 8, 2, 2);
        f('#8a6a3a', -6, 15, 22, 1);
        for (let x = -6; x < 16; x += 4) f('#5a3a1e', x, 13, 1, 3);
      }
    }
);
// #endregion
