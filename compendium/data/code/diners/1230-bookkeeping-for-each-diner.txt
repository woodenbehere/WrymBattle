/* v3.79: bookkeeping for each diner */
function foodValue(id) {
  if (id.startsWith('m_')) return (CUTS[id.slice(2)] || { v: 30 }).v;
  if (FISHD[id]) return FISHD[id].price;
  if (CROPS[id]) return CROPS[id].sell;
  if (GOODS[id]) return GOODS[id].sell;
  return 20;
}
function dinerStats(D) {
  if (!D.life) D.life = { days: 0, served: 0, missed: 0, sales: 0, cogs: 0, wages: 0, rate: 0 };
  if (!D.dishes) D.dishes = {};
  if (!D.reviews) D.reviews = [];
  if (!D.cash) D.cash = { collected: 0, paidIn: 0, foodIn: invValue(D.stock || {}) };
  if (!D.inv)
    D.inv = {
      lease: DINER_OPEN,
      up: Object.keys(D.up || {}).reduce((a, k) => a + (DINER_UPS[k] ? DINER_UPS[k].cost : 0), 0),
    };
  return D;
}
function foodIn(D, k, n) {
  dinerStats(D).cash.foodIn += n * foodValue(k);
}
const stars = r => {
  const n = Math.round(r * 2) / 2;
  return '★'.repeat(Math.floor(n)) + (n % 1 ? '½' : '') + ` ${r.toFixed(1)}`;
};
const sr = r => '★' + r.toFixed(1),
  sg = n => (n < 0 ? '−' : '') + fmtG(Math.abs(Math.round(n)));
function rTable(head, rows) {
  return `<div class="rtabw"><table class="rtab"><thead><tr>${head.map((h, i) => `<th${i ? '' : ' style="text-align:left"'}>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr${r.cls ? ` class="${r.cls}"` : ''}>${r.c.map((c, i) => `<td${i ? '' : ' style="text-align:left"'}>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function dinerReport(t, D) {
  let { L, sum, aL, h } = dinerReportWeek(D);
  h = dinerReportBalance(t, D, L, sum, aL, h);
  return h;
}
/* part of dinerReport */
function dinerReportWeek(D) {
  dinerStats(D);
  const L = D.life,
    W = D.log.slice(0, 7),
    sum = (a, k) => a.reduce((x, e) => x + (e[k] || 0), 0);
  const w = {
    sales: sum(W, 'earned'),
    cogs: sum(W, 'cogs'),
    wages: sum(W, 'wages'),
    served: sum(W, 'served'),
    missed: sum(W, 'missed'),
    rate: W.reduce((x, e) => x + (e.rate || 0) * (e.served || 0), 0),
  };
  const pl = o => {
      const gp = o.sales - o.cogs,
        np = gp - o.wages;
      return { gp, np, m: o.sales ? Math.round((np / o.sales) * 100) : 0 };
    },
    a7 = pl(w),
    aL = pl(L);
  let h =
    `<p class="lab">Last 7 days</p>` +
    rTable(
      ['', 'Served', 'Turned away', 'Rating', 'Profit'],
      [{ c: ['This diner', w.served, w.missed, w.served ? sr(w.rate / w.served) : '–', sg(a7.np)] }]
    );
  /* daily profit chart */
  const days = D.log.slice(0, 14).reverse();
  h += runnerReport(D);
  if (days.length)
    h += profitLine(
      days.map(e => ({
        d: e.day,
        v: (e.earned || 0) - (e.cogs || 0) - (e.wages || 0),
        sv: e.served || 0,
        ms: e.missed || 0,
      }))
    );
  {
    const U = {};
    for (const e of W) for (const [k, n] of Object.entries(e.used || {})) U[k] = (U[k] || 0) + n;
    const top = Object.entries(U)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);
    if (top.length) {
      const m = top[0][1],
        CC = {
          meat: '#c8503a',
          fish: '#3a8ad8',
          veg: '#5ab04a',
          dairy: '#e8e0c0',
          grain: '#d8a050',
          spice: '#e8402a',
          sweet: '#d070c0',
        };
      h +=
        `<p class="lab">Most used ingredients (last 7 days)</p><div class="rbars ring">` +
        top
          .map(
            ([k, n]) =>
              `<div class="rbar"><span>${esc(foodName(k))}</span><i style="width:${Math.max(3, Math.round((n / m) * 100))}%;background:${CC[foodCat(k)] || '#a8a8b8'}"></i><b>×${n} · ${fmtG(n * foodValue(k))}</b></div>`
          )
          .join('') +
        `</div><p class="tip">${Object.entries(CC)
          .filter(([c]) => top.some(([k]) => foodCat(k) === c))
          .map(([c, col]) => `<span style="color:${col}">■</span> ${c}`)
          .join(' · ')}. Kitchen has ${top
          .map(([k]) => `${esc(foodName(k))} ×${D.stock[k] || 0}`)
          .slice(0, 3)
          .join(', ')} left.</p>`;
    } else
      h += `<p class="lab">Most used ingredients (last 7 days)</p><p class="tip">No ingredient use recorded yet. This chart started tracking in v3.81, so it fills in after this diner’s next morning of business (it needs a cook, a menu and food in stock).</p>`;
  }
  {
    const Y = D.log.filter(e => e.day === (S.flags.day || 1) - 1),
      y = { sales: sum(Y, 'earned'), cogs: sum(Y, 'cogs'), wages: sum(Y, 'wages') },
      aY = pl(y);
    h +=
      `<p class="lab">Income statement</p>` +
      rTable(
        ['', 'Yesterday', 'Last 7 days', 'All time'],
        [
          { c: ['Sales', fmtG(y.sales), fmtG(w.sales), fmtG(L.sales)] },
          { c: ['Food cost', sg(-y.cogs), sg(-w.cogs), sg(-L.cogs)] },
          { cls: 'sub', c: ['Gross profit', sg(aY.gp), sg(a7.gp), sg(aL.gp)] },
          { c: ['Wages', sg(-y.wages), sg(-w.wages), sg(-L.wages)] },
          { cls: 'tot', c: ['Net profit', sg(aY.np), sg(a7.np), sg(aL.np)] },
          { c: ['Profit margin', aY.m + '%', a7.m + '%', aL.m + '%'] },
        ]
      );
  }
  return { L, sum, aL, h };
}
/* part of dinerReport */
function dinerReportBalance(t, D, L, sum, aL, h) {
  const C = D.cash,
    inv = D.inv.lease + D.inv.up,
    stock = invValue(D.stock),
    till = D.till;
  h +=
    `<p class="lab">Cash flow (all time)</p>` +
    rTable(
      ['', 'Gold'],
      [
        { c: ['Sales into the till', fmtG(L.sales)] },
        { c: ['Wages paid from the till', sg(-L.wages)] },
        { c: ['You collected', sg(-C.collected)] },
        { c: ['You paid in', fmtG(C.paidIn)] },
        { cls: 'tot', c: ['Cash in the till now', sg(till)] },
        { c: ['&nbsp;', ''] },
        { c: ['Lease and upgrades you paid', sg(-inv)] },
        { cls: 'tot', c: ['Net cash to you so far', sg(C.collected - C.paidIn - inv)] },
      ]
    );
  h +=
    `<p class="lab">Balance sheet (today)</p>` +
    rTable(
      ['', 'Gold'],
      [
        { c: ['Cash in the till', fmtG(Math.max(0, till))] },
        { c: ['Food in the kitchen', fmtG(stock)] },
        { c: ['Lease and upgrades', fmtG(inv)] },
        { cls: 'tot', c: ['Total assets', fmtG(Math.max(0, till) + stock + inv)] },
        { c: ['Wages owed', fmtG(Math.max(0, -till))] },
        {
          cls: 'sub',
          c: [
            'Your stake (gold, food and lease put in, minus gold taken out)',
            sg(inv + C.foodIn + C.paidIn - C.collected),
          ],
        },
        { cls: 'sub', c: ['Profit kept in the business', sg(aL.np)] },
        {
          cls: 'tot',
          c: ['Total liabilities and stake', sg(Math.max(0, -till) + inv + C.foodIn + C.paidIn - C.collected + aL.np)],
        },
      ]
    );
  const ds = Object.entries(D.dishes)
    .filter(([, x]) => x.sold || x.miss)
    .sort((a, b) => b[1].rev - a[1].rev);
  if (ds.length) {
    const best = ds[0],
      topR = ds.filter(([, x]) => x.sold).sort((a, b) => b[1].rate / b[1].sold - a[1].rate / a[1].sold)[0],
      miss = ds.slice().sort((a, b) => b[1].miss - a[1].miss)[0];
    h +=
      `<p class="lab">Dishes (all time)</p>` +
      rTable(
        ['Dish', 'Sold', 'Rating', 'Sales', 'Per plate', 'Missed'],
        ds.map(([id, x]) => ({
          c: [
            esc(RECIPES[id].n),
            x.sold,
            x.sold ? sr(x.rate / x.sold) : '–',
            fmtG(x.rev),
            x.sold ? sg((x.rev - x.cogs) / x.sold) : '–',
            x.miss,
          ],
        }))
      ) +
      `<p class="tip">Best seller: <b>${esc(RECIPES[best[0]].n)}</b>.${topR ? ` Customers’ favorite: <b>${esc(RECIPES[topR[0]].n)}</b> (${stars(topR[1].rate / topR[1].sold)}).` : ''}${miss && miss[1].miss ? ` Most often sold out: <b>${esc(RECIPES[miss[0]].n)}</b> (${miss[1].miss} customers turned away). Stock more of it.` : ''}</p>`;
  }
  if (D.reviews.length)
    h +=
      `<p class="lab">What customers say</p><div class="slist">` +
      D.reviews
        .map(r =>
          dRow(
            `${'★'.repeat(r.n)}${'☆'.repeat(5 - r.n)} ${esc(r.d)}`,
            `${esc(r.who)}, day ${r.day}: “${esc(r.txt)}”`,
            ''
          )
        )
        .join('') +
      '</div>';
  const all = Object.entries(dinersAll());
  if (all.length > 1)
    h +=
      `<p class="lab">All your diners (last 7 days)</p>` +
      rTable(
        ['Town', 'Stars', 'Rating', 'Profit', 'Till'],
        all.map(([tt, d]) => {
          dinerStats(d);
          const W2 = d.log.slice(0, 7),
            sv = sum(W2, 'served'),
            rr = W2.reduce((x, e) => x + (e.rate || 0) * (e.served || 0), 0);
          return {
            cls: tt === t ? 'sub' : '',
            c: [
              esc(MAPS[tt].name),
              '★'.repeat(dStars(d)),
              sv ? sr(rr / sv) : '–',
              sg(sum(W2, 'earned') - sum(W2, 'cogs') - sum(W2, 'wages')),
              sg(d.till),
            ],
          };
        })
      );
  if (!L.days)
    h +=
      '<p class="tip">No days of business yet. Reports fill in each morning once the diner has a cook, a menu and food in stock.</p>';
  return h;
}
function dishStat(D, rid) {
  return D.dishes[rid] || (D.dishes[rid] = { sold: 0, rev: 0, cogs: 0, rate: 0, miss: 0 });
}
const REVIEW_TXT = {
  5: [
    'Best {d} in {t}. I’d walk here through a blizzard.',
    'The {d} is perfect. Tell the cook!',
    'I dream about this {d}.',
  ],
  4: ['Really good {d}. I’ll be back.', 'The {d} hit the spot.', 'Lovely {d}, friendly service.'],
  3: ['The {d} was fine. Nothing special.', 'Decent {d}. A bit pricey.', '{d} was okay. The bread was better.'],
  2: ['The {d} was a little bland.', 'Waited ages for my {d}.', '{d} could use more seasoning.'],
  1: ['Cold {d}. Not coming back.', 'Is that {d} meant to taste like that?', 'I found a scale in my {d}.'],
};
const WHO = [
  'A farmer',
  'A traveller',
  'A miner',
  'A fisherman',
  'A guard',
  'A merchant',
  'An old woman',
  'A young knight',
  'A bard',
  'A shepherd',
];
function addReview(D, t, R, rt) {
  const n = Math.round(rt);
  D.reviews.unshift({
    who: pick(WHO),
    n,
    d: R.n,
    txt: pick(REVIEW_TXT[n]).replace(/\{d\}/g, R.n).replace(/\{t\}/g, MAPS[t].name),
    day: S.flags.day || 1,
  });
  D.reviews = D.reviews.slice(0, 8);
}
const invValue = st => Object.entries(st).reduce((a, [k, v]) => a + v * foodValue(k), 0);
function priceGuess(D, R, t) {
  const tmp = { ...D.stock };
  let cost;
  if (canCook(tmp, R)) cost = cookFrom(tmp, R);
  else cost = R.ing.reduce((a, [s, q]) => a + q * (s.startsWith('any:') ? 60 : foodValue(s)), 0);
  const pm = D.cook
      ? (1 + 0.12 * D.cook.skill) *
        (D.cook.trait === 'Gourmet' ? 1.15 : 1) *
        (D.server && D.server.trait === 'Showman' ? 1.12 : 1)
      : 1,
    like = R.tags.some(x => DINER_TOWNS[t].taste.includes(x));
  return Math.round((cost * 1.4 + R.price * 0.5) * pm * (like ? 1.2 : 1));
}
/* specific ingredients are taken before "any meat"-style ones, so an any: can't use up a food a specific one needs */
const ingOrder = R => R.ing.slice().sort((a, b) => a[0].startsWith('any:') - b[0].startsWith('any:'));
function canCook(st, R) {
  const tmp = { ...st };
  for (const [spec, q] of ingOrder(R)) {
    let need = q;
    for (const k of Object.keys(tmp)
      .filter(k => fits(spec, k) && tmp[k] > 0)
      .sort((a, b) => tmp[b] - tmp[a])) {
      const u = Math.min(need, tmp[k]);
      tmp[k] -= u;
      need -= u;
      if (!need) break;
    }
    if (need) return false;
  }
  return true;
}
function cookFrom(st, R, use) {
  let cost = 0;
  for (const [spec, q] of ingOrder(R)) {
    let need = q;
    for (const k of Object.keys(st)
      .filter(k => fits(spec, k) && st[k] > 0)
      .sort((a, b) => st[b] - st[a])) {
      const u = Math.min(need, st[k]);
      st[k] -= u;
      need -= u;
      cost += u * foodValue(k);
      if (use) use[k] = (use[k] || 0) + u;
      if (!st[k]) delete st[k];
      if (!need) break;
    }
  }
  return cost;
}
const servings = (st, R) => {
  let n = 0;
  const tmp = { ...st };
  while (n < 99 && canCook(tmp, R)) {
    cookFrom(tmp, R);
    n++;
  }
  return n;
};
function dinerTick() {
  const day = S.flags.day || 1,
    A = dinersAll();
  let sum = 0,
    raids = [];
  for (const [t, D] of Object.entries(A)) {
    if (D.lastDay >= day) continue;
    const from = Math.max(D.lastDay + 1, day - 14);
    for (let d = from; d <= day; d++) {
      const wasRaided = D.raided;
      dinerDay(t, D, d);
      sum += D.log[0].earned - D.log[0].wages;
      if (D.raided && !wasRaided) raids.push(MAPS[t].name);
    }
    D.lastDay = day;
  }
  if (sum || raids.length) {
    say(
      (sum ? `Hero’s Diners: ${sum >= 0 ? '+' : ''}${fmtG(sum)} in the tills.` : '') +
        (raids.length ? ` Runners ambushed on the road to ${raids.join(' and ')}!` : '')
    );
    saveGame();
  }
}
{
  layer('tickClock', 'any@7096', function (tc9, dt) {
    tc9(dt);
    if (S.flags.diners) dinerTick();
  });
}
hook(
  'toMorning',
  'v3.70: v3.79: bookkeeping for each diner',
  tm2 =>
    function () {
      tm2();
      if (S.flags.diners) dinerTick();
    }
);
// #region the diner buildings: a cottage in each town becomes a Hero's Diner
/* the diner buildings: a cottage in each town becomes a Hero's Diner */
for (const [t, T] of Object.entries(DINER_TOWNS)) {
  const M = MAPS[t];
  if (!M) continue;
  const [dx, dy] = T.door.split(',').map(Number);
  {
    const b0 = M.build;
    M.build = function () {
      const g = b0.call(this);
      const b = (this.buildings || []).find(q => q.x === T.b[0] && q.y === T.b[1]);
      if (b) b.sign = 'diner';
      return g;
    };
  }
  if (t === 'ironhold') {
    const b = IRON_HOUSES.find(q => q.x === T.b[0] && q.y === T.b[1]);
    if (b) b.sign = 'diner';
  }
  M.doors[T.door] = { to: 'diner_' + t };
  MAPS['diner_' + t] = {
    id: 'diner_' + t,
    dinerTown: t,
    name: 'Hero’s Diner',
    dynamic: true,
    w: 14,
    h: 10,
    parent: t,
    parentPos: { x: dx * CT + 8, y: (dy + 1) * CT + 8 },
    entry: { x: 7 * CT, y: 8 * CT + 8 },
    get hello() {
      const D = dinerOf(t);
      return D
        ? `The ${M.name} Hero’s Diner. ${'★'.repeat(dStars(D))}${'☆'.repeat(5 - dStars(D))}`
        : `An empty eatery in ${M.name}. Dusty tables, a cold stove, and a FOR LEASE sign in the window.`;
    },
    rooms: [],
    get npcs() {
      return dinerNpcs(t);
    },
    build() {
      const g = gridFill(this.w, this.h, 'u');
      for (let x = 0; x < this.w; x++) {
        g[0][x] = '`';
        g[this.h - 1][x] = '`';
      }
      for (let y = 0; y < this.h; y++) {
        g[y][0] = '`';
        g[y][this.w - 1] = '`';
      }
      [
        ['α', 1],
        ['δ', 2],
        ['β', 3],
        ['β', 4],
        ['γ', 5],
        ['δ', 6],
        ['δ', 7],
        ['ψ', 8],
        ['δ', 9],
      ].forEach(([c, x]) => (g[2][x] = c));
      g[1][12] = 'χ';
      for (const x0 of [3, 9]) {
        g[5][x0] = g[5][x0 + 1] = 'θ';
        g[4][x0] = g[4][x0 + 1] = 'ι';
        g[6][x0] = g[6][x0 + 1] = 'ο';
      }
      g[7][2] = 'ʮ';
      g[this.h - 1][6] = 'E';
      g[this.h - 1][7] = 'E';
      return g;
    },
    doors: {},
  };
}
for (const c of 'χψʮ') C_BLOCK.add(c);
USE_HERE.diner = 'αβγδχψʮ'; /* the kitchen, the till and counter, and the chalkboard */
function isWoodRoom() {
  return IM && (IM.id === 'farmhouse' || !!IM.dinerTown);
}
let dnpcKey = '',
  dnpcCache = null;
function dinerNpcs(t) {
  const D = dinerOf(t),
    st = D ? dStars(D) : 0,
    key = JSON.stringify([
      t,
      !!D,
      D && D.cook && D.cook.name,
      D && D.server && D.server.name,
      st,
      D && D.raided,
      D && D.menu.length,
    ]);
  if (key === dnpcKey && dnpcCache) return dnpcCache;
  dnpcKey = key;
  const out = [];
  if (!D) {
    out.push({
      x: 7,
      y: 4,
      spr: 'man',
      talk: () => {
        openDinerOffer(t);
        return null;
      },
    });
    return (dnpcCache = out);
  }
  if (D.cook)
    out.push({
      x: 4,
      y: 1,
      spr: D.cook.spr,
      talk: () => {
        showDialog(
          [
            `${D.cook.name} (cook): ${pick(['Order up!', 'The stove’s hot. Bring me good meat and I’ll make it sing.', 'Folks here love ' + DINER_TOWNS[t].taste.map(x => TAG_NAME[x]).join(' and ') + '.'])}`,
          ],
          () => openDiner(t)
        );
        return null;
      },
    });
  else
    out.push({
      x: 7,
      y: 4,
      spr: 'man',
      talk: () => {
        showDialog(['Landlord: No cook, no customers. Hire one at the counter.'], () => openDiner(t, 'staff'));
        return null;
      },
    });
  if (D.server)
    out.push({
      x: 1,
      y: 7,
      spr: D.server.spr,
      face: 1,
      talk: () => {
        showDialog(
          [
            `${D.server.name} (server): ${pick(['Table two wants seconds!', 'Tips are good today.', 'Someone asked if the Drake Tail Feast is real. Is it?', 'Need anything, boss? I’ll grab the ledger.'])}`,
          ],
          () => openDiner(t)
        );
        return null;
      },
    });
  if (D.raided)
    out.push({
      x: 11,
      y: 7,
      spr: 'ranger',
      talk: () => {
        roadFight(t);
        return null;
      },
    });
  if (D.cook && D.menu.length) {
    const seats = [
        [3, 4],
        [10, 4],
        [4, 6],
        [9, 6],
        [4, 4],
        [3, 6],
        [9, 4],
        [10, 6],
      ],
      sp =
        t === 'ironhold'
          ? ['dwarf', 'dwarf2', 'dwarfgirl', 'miner', 'dwarfsmith']
          : t === 'highmere'
            ? ['magus', 'magus2', 'sorceress', 'mage', 'kid']
            : ['man', 'woman', 'woman2', 'farmer', 'kid', 'adventurer', 'ranger', 'maid'];
    for (let i = 0; i < Math.min(seats.length, st + 1); i++) {
      const [x, y] = seats[i],
        dish = RECIPES[pick(D.menu)];
      out.push({
        x,
        y,
        spr: sp[i % sp.length],
        talk: () => [
          pick([
            `Customer: The ${dish.n} here is the best in ${MAPS[t].name}!`,
            `Customer: I’d come every day if you put more ${TAG_NAME[pick(DINER_TOWNS[t].taste)]} on the menu.`,
            `Customer: ${'★'.repeat(st)} if you ask me. Service is ${D.server ? 'quick' : 'slow, nobody’s waiting tables'}.`,
          ]),
        ],
      });
    }
  }
  return (dnpcCache = out);
}
async function openDinerOffer(t) {
  const c = await askChoice(
    `Landlord: This place used to be a fine eatery. Lease it, fix it up, and it’s a Hero’s Diner. Stock it with food you bring in, hire a cook, and it earns gold every day while you adventure.\n\nOpen a Hero’s Diner in ${MAPS[t].name} for ${fmtG(DINER_OPEN)}?`,
    [`Open it (${fmtG(DINER_OPEN)})`, 'Not now']
  );
  if (c !== 0) return;
  if (S.gil < DINER_OPEN) {
    say(`You need ${fmtG(DINER_OPEN)}. You have ${fmtG(S.gil)}.`);
    return;
  }
  S.gil -= DINER_OPEN;
  dinersAll()[t] = dinerStats(newDiner(t));
  dnpcKey = '';
  NPCS = IM.npcs;
  say(`The ${MAPS[t].name} Hero’s Diner is open! Hire a cook and stock the kitchen to start earning.`);
  saveGame();
  renderMenu();
  openDiner(t, 'staff');
}
// #endregion
// #region road fight: clear the way for runners
/* road fight: clear the way for runners */
function roadFight(t) {
  const D = dinerOf(t);
  if (!D || !D.raided) return showDialog(['Runner: The road’s clear. We’ll keep the deliveries coming.']);
  askChoice(
    `Runner: Monsters jumped us on the road from the homestead and took everything. We won’t go back out until someone clears them off.\n\nFight them now?`,
    ['Clear the road', 'Later']
  ).then(c => {
    if (c !== 0) return;
    S.dinerFight = t;
    S.battleReturn = 'castle';
    S.transIn = true;
    flash('#ffffff', 160);
    startBattle(DINER_TOWNS[t].road.slice());
    flash('#000000', 450);
  });
}
/* after a road fight (v3.70): a win clears the way for the diner's runners for a week */
function dinerRoadFightOver(win) {
  const t = S.dinerFight;
  if (!t) return;
  S.dinerFight = null;
  if (!win) return;
  const D = dinerOf(t);
  if (!D) return;
  D.raided = false;
  D.safeUntil = (S.flags.day || 1) + 7;
  D.rep = Math.min(100, D.rep + 5);
  dnpcKey = '';
  $('overP').textContent +=
    ` The road to ${MAPS[t].name} is clear! Your runners will deliver again, and the road stays safe for a week.`;
  saveGame();
}
// #endregion
// #region the diner sheet
/* the diner sheet */
const dOv = document.createElement('div');
dOv.className = 'sheet';
dOv.id = 'dOv';
dOv.setAttribute('role', 'dialog');
dOv.setAttribute('aria-modal', 'true');
dOv.setAttribute('aria-label', 'Hero’s Diner');
dOv.hidden = true;
dOv.innerHTML =
  '<div class="card ffj dinerj"><div class="ffj-main"><div class="ffm-box ffj-head"><div class="shop-h"><h2 id="dTitle">Hero’s Diner</h2><span class="gil" id="dGil"></span></div><p class="dfin" id="dFin" hidden></p><p class="tip" id="dMsg"></p></div><div class="ffm-box ffj-body"><div class="slist" id="dList"></div></div></div><div class="ffm-side"><div class="ffm-box ffm-cmds"><div id="dTabs" class="ffj-tabs"></div><div id="dBtns" class="dside"></div></div></div></div>';
$('shopOv').parentNode.appendChild(dOv);
let DUI = { t: null, tab: 'over', note: '', larder: false };
function openDiner(t, tab, remote) {
  if (!dinerOf(t)) return remote ? null : openDinerOffer(t);
  DUI = { t, tab: tab || 'over', note: '', larder: false, remote: !!remote };
  drawDiner();
  openSheet(dOv, $('dClose'));
}
// #endregion
