/* ---------- v3.70: Hero's Diners ----------
   Monster cuts drop in battle, fish come from the basket, and crops/eggs/milk come from the homestead.
   Each town's diner keeps its own stock: you carry food in, or later hire runners who fetch it from the homestead larder. */
// #region CUTS: see ../data/0769-cuts.js
/* CUTS: see ../data/0769-cuts.js */
const CUT_OF = {};
for (const [k, c] of Object.entries(CUTS)) for (const m of c.from) CUT_OF[m] = k;
Object.assign(CUT_OF, {
  yetiking: 'yeti',
  magmaworm: 'pepper',
  tg25: 'drake',
  tg50: 'drake',
  tg75: 'drake',
  ironmonk: 'bread',
  blackknight: 'nightmare',
  lich: 'truffle',
  runeward: 'salt',
  eidolon: 'sugar',
  bwking: 'drake',
  bwkingicon: 'drake',
});
const monBase = k =>
  k
    .replace(/^n_(sw_|ne_)?/, '')
    .replace(/^t\d_|^bw\d+_/, '')
    .replace(/_\d$/, '');
const foodBag = () => S.flags.food || (S.flags.food = {}),
  larder = () => S.flags.larder || (S.flags.larder = {});
function foodName(id) {
  if (id.startsWith('m_')) return CUTS[id.slice(2)] ? CUTS[id.slice(2)].n : id;
  if (FISHD[id]) return FISHD[id].name;
  if (CROPS[id]) return CROPS[id].n;
  if (GOODS[id]) return GOODS[id].n;
  return id;
}
function foodCat(id) {
  if (id.startsWith('m_')) return (CUTS[id.slice(2)] && CUTS[id.slice(2)].cat) || 'meat';
  if (FISHD[id]) return 'fish';
  if (CROPS[id]) return 'veg';
  if (id === 'egg' || id === 'milk') return 'dairy';
  return null;
}
const isFood = id => !!foodCat(id);
// #endregion
// #region battle drops: a cut from each beast that has one
/* battle drops: a cut from each beast that has one */
function logFood(id, n) {
  const L = S.flags.foodLog || (S.flags.foodLog = {});
  L[id] = (L[id] || 0) + n;
}
hook(
  'rollDrops',
  'v3.70: battle drops: a cut from each beast that has one',
  rd2 =>
    function (f) {
      const got = rd2(f);
      let c = CUT_OF[monBase(f.kind)] || 'jerky';
      if (CUTS[c].ch && Math.random() > CUTS[c].ch) c = CUTS[c].alt || 'jerky';
      const night = /^n_/.test(f.kind),
        n = night && Math.random() < 0.5 ? 2 : 1,
        B = foodBag();
      B['m_' + c] = (B['m_' + c] || 0) + n;
      logFood('m_' + c, n);
      got.push(CUTS[c].n + (n > 1 ? ' ×2' : ''));
      return got;
    }
);
hook(
  'landFish',
  'v3.70: battle drops: a cut from each beast that has one',
  lf2 =>
    function (f) {
      logFood(f.sp.id, 1);
      return lf2(f);
    }
);
hook(
  'harvestAt',
  'v3.70: battle drops: a cut from each beast that has one',
  ha2 =>
    function (k) {
      const c = farm().plots[k] && farm().plots[k].c,
        n = ha2(k);
      if (c && n) logFood(c, n);
      return n;
    }
);
function foodJournal() {
  const C = carried(),
    H = homeStock(),
    D = dinersAll(),
    inD = {};
  for (const d of Object.values(D)) for (const [k, v] of Object.entries(d.stock)) inD[k] = (inD[k] || 0) + v;
  const G = S.flags.foodLog || {},
    ids = [...new Set([...Object.keys(G), ...Object.keys(C), ...Object.keys(H), ...Object.keys(inD)])].filter(isFood);
  const CATN = {
    meat: 'Meat',
    fish: 'Fish',
    veg: 'Vegetables',
    dairy: 'Eggs and dairy',
    grain: 'Bread and grain',
    spice: 'Spices',
    sweet: 'Sweets',
  };
  if (!ids.length)
    return '<p class="tip">No food yet. Every monster drops something edible, fish go in the basket, and the farm fills the crates.</p>';
  const tot = k => (C[k] || 0) + (H[k] || 0) + (inD[k] || 0);
  return (
    '<p class="tip">“Got” is everything gathered so far. Then where it is now: your pack (with the fish basket), home (larder and farm crates), and diners (stocked kitchens).</p>' +
    Object.keys(CATN)
      .map(cat => {
        const L = ids.filter(k => foodCat(k) === cat).sort((a, b) => foodName(a).localeCompare(foodName(b)));
        if (!L.length) return '';
        return (
          `<p class="lab">${CATN[cat]}</p><div class="slist">` +
          L.map(k =>
            jRow(
              esc(foodName(k)),
              [`${G[k] || 0} got`, C[k] && `${C[k]} pack`, H[k] && `${H[k]} home`, inD[k] && `${inD[k]} diners`]
                .filter(Boolean)
                .join(' · ')
            )
          ).join('') +
          '</div>'
        );
      })
      .join('')
  );
}
// #endregion
// #region what the party carries: the food pack plus the fish basket
/* what the party carries: the food pack plus the fish basket */
function carried() {
  const o = { ...foodBag() };
  for (const f of fbasket()) o[f.sp] = (o[f.sp] || 0) + 1;
  for (const k in o) if (!o[k]) delete o[k];
  return o;
}
function takeCarried(id, n) {
  const B = foodBag();
  let got = 0;
  while (got < n && B[id] > 0) {
    B[id]--;
    got++;
  }
  if (!B[id]) delete B[id];
  if (got < n && FISHD[id]) {
    const bk = fbasket();
    const idx = bk
      .map((f, i) => [f, i])
      .filter(([f]) => f.sp === id)
      .sort((a, b) => a[0].size - b[0].size)
      .map(x => x[1]);
    for (const i of idx.slice(0, n - got).sort((a, b) => b - a)) {
      bk.splice(i, 1);
      got++;
    }
  }
  return got;
}
// #endregion
// #region homestead larder: the larder itself plus the farm crates (crops, eggs, milk)
/* homestead larder: the larder itself plus the farm crates (crops, eggs, milk) */
function homeStock() {
  const o = { ...larder() },
    F = farm();
  for (const k in F.crates) if (F.crates[k] > 0 && isFood(k)) o[k] = (o[k] || 0) + F.crates[k];
  for (const k in o) if (!o[k]) delete o[k];
  return o;
}
function takeHome(id, n) {
  const L = larder(),
    F = farm();
  let got = 0;
  while (got < n && L[id] > 0) {
    L[id]--;
    got++;
  }
  if (!L[id]) delete L[id];
  while (got < n && F.crates[id] > 0) {
    F.crates[id]--;
    got++;
  }
  return got;
}
// #endregion
// #region recipes: [ingredient or any:category, amount]
/* recipes: [ingredient or any:category, amount] */
// #endregion
// #region RECIPES: see ../data/0768-recipes.js
/* RECIPES: see ../data/0768-recipes.js */
const TAG_NAME = {
  comfort: 'comfort food',
  hearty: 'hearty meals',
  light: 'light fare',
  sweet: 'sweets',
  sea: 'seafood',
  spicy: 'spicy food',
};
const ingName = s =>
  s.startsWith('any:')
    ? {
        meat: 'any meat',
        fish: 'any fish',
        veg: 'any vegetable',
        dairy: 'any egg or dairy',
        fruit: 'any fruit',
        drink: 'any drink',
        grain: 'any bread or grain',
        spice: 'any spice',
        sweet: 'any sweet',
      }[s.slice(4)]
    : foodName(s);
const fits = (spec, id) =>
  spec.startsWith('any:')
    ? foodCat(id) === spec.slice(4) || (spec === 'any:grain' && id === 'wheat')
    : spec === id || (spec === 'm_toad' && id === 'm_frog');
const DINER_TOWNS = {
  village: { door: '22,19', b: [20, 15], taste: ['comfort', 'light'], road: ['goblin', 'wolf', 'goblin'] },
  town: { door: '5,13', b: [3, 10], taste: ['hearty', 'comfort'], road: ['wolf', 'goblin', 'thornhare', 'wolf'] },
  highmere: { door: '4,14', b: [2, 11], taste: ['sweet', 'light'], road: ['harpy', 'yeti', 'harpy'] },
  coralhaven: { door: '19,13', b: [18, 10], taste: ['sea', 'spicy'], road: ['basilisk', 'krakenling', 'basilisk'] },
  stormhaven: { door: '19,13', b: [18, 10], taste: ['spicy', 'hearty'], road: ['thunderbird', 'toad', 'thunderbird'] },
  ironhold: { door: '4,22', b: [2, 20], taste: ['hearty', 'spicy'], road: ['crawler', 'spider', 'mole'] },
};
const DINER_OPEN = 2500,
  DINER_UPS = {
    slot1: { n: 'Extra menu slot', d: 'Serve 4 dishes instead of 3.', cost: 1500, star: 1 },
    slot2: { n: 'Second extra slot', d: 'Serve 5 dishes.', cost: 4000, star: 2, need: 'slot1' },
    runner1: {
      n: 'Hire runners',
      d: 'Each morning runners restock what the kitchen used the day before, plus 6 extra, from the homestead larder (up to 60 a day).',
      cost: 2000,
      star: 1,
    },
    runner2: { n: 'More runners', d: 'Restock plus 12 extra, up to 120 a day.', cost: 5000, star: 2, need: 'runner1' },
    sentry: {
      n: 'Road sentry post',
      d: 'Guards on the road. Raids on your runners become rare.',
      cost: 3000,
      star: 2,
      need: 'runner1',
    },
    skiff: {
      n: 'Sky skiff',
      d: 'A little airship restocks yesterday’s use plus 20 extra, up to 200 a day, and nothing on the road can touch it.',
      cost: 12000,
      star: 3,
      need: 'runner1',
    },
  };
const RUN_LIM = { runner1: 60, runner2: 120, skiff: 200 },
  RUN_ENOUGH = 30;
const dinersAll = () => S.flags.diners || (S.flags.diners = {});
const dinerOf = t => dinersAll()[t];
const dStars = D => Math.min(5, 1 + Math.floor((D.rep || 0) / 25));
const dSlots = D => 3 + (D.up.slot1 ? 1 : 0) + (D.up.slot2 ? 1 : 0);
const known = () => S.flags.recipes || (S.flags.recipes = ['stew', 'omelet', 'grill', 'salad']);
const STAFF_NAMES = [
  'Maple',
  'Tobin',
  'Greta',
  'Pell',
  'Rosa',
  'Dunk',
  'Wren',
  'Hattie',
  'Corin',
  'Bess',
  'Fenn',
  'Lark',
  'Ottie',
  'Brannoc',
  'Sable',
  'Juniper',
  'Moss',
  'Tilly',
  'Garth',
  'Nell',
];
const STAFF_SPR = ['man', 'woman', 'woman2', 'farmer', 'maid', 'adventurer', 'ranger', 'kid2'];
const TRAITS = {
  cook: [
    ['Steady', ''],
    ['Generous', 'Reputation grows faster'],
    ['Gourmet', 'Dishes sell for more'],
    ['Thrifty', 'Asks a lower wage'],
  ],
  server: [
    ['Steady', ''],
    ['Speedy', 'Serves more customers'],
    ['Showman', 'Customers tip more'],
    ['Thrifty', 'Asks a lower wage'],
  ],
};
function makeCandidates(D, t) {
  const n = Object.keys(dinersAll()).indexOf(t),
    out = [],
    st = dStars(D);
  for (const role of ['cook', 'cook', 'server', 'server']) {
    const sk = Math.max(1, Math.min(3, 1 + Math.floor(Math.random() * (1 + st * 0.6)))),
      tr = pick(TRAITS[role]);
    let wage = [0, 40, 90, 160][sk];
    if (tr[0] === 'Thrifty') wage = Math.round(wage * 0.75);
    out.push({ role, name: pick(STAFF_NAMES), spr: pick(STAFF_SPR), skill: sk, trait: tr[0], wage });
  }
  D.cands = out;
  D.candWeek = Math.floor((S.flags.day || 1) / 7);
}
function newDiner(t) {
  return {
    rep: 10,
    menu: ['stew', 'omelet'],
    stock: {},
    till: 0,
    cook: null,
    server: null,
    up: {},
    log: [],
    lastDay: S.flags.day || 1,
    raided: false,
    safeUntil: 0,
    opened: S.flags.day || 1,
  };
}
// #endregion
// #region one day of business
/* one day of business */
function dinerDay(t, D, day) {
  dinerStats(D);
  const T = DINER_TOWNS[t],
    news = [],
    deliv = {};
  let runLost = 0,
    runNote = '';
  let served = 0,
    missed = 0,
    earned = 0,
    cogs = 0,
    rateSum = 0;
  const sold = {},
    used = {},
    short = {};
  /* runners bring food from the homestead */
  const cap = D.up.skiff ? 20 : D.up.runner2 ? 12 : D.up.runner1 ? 6 : 0;
  if (cap && D.menu.length) {
    if (D.raided && !D.up.skiff) {
      news.push('Runners stayed home: the road is still unsafe.');
      runNote = 'road';
    } else {
      const raid = D.up.skiff ? 0 : day < D.safeUntil ? 0 : D.up.sentry ? 0.08 : 0.25;
      let moved = 0;
      const plan = {};
      const hs = homeStock(),
        lim = D.up.skiff ? RUN_LIM.skiff : D.up.runner2 ? RUN_LIM.runner2 : RUN_LIM.runner1;
      /* v3.134.4: first restock exactly what the kitchen used yesterday (up to the runners' limit), then top up the shortest ingredients */
      const usedY = (D.log && D.log[0] && D.log[0].used) || {};
      for (const [k, n] of Object.entries(usedY)) {
        if (moved >= lim) break;
        const q = Math.min(n, lim - moved, Math.max(0, (hs[k] || 0) - (plan[k] || 0)));
        if (q > 0) {
          plan[k] = (plan[k] || 0) + q;
          moved += q;
        }
      }
      const missY = (D.log && D.log[0] && D.log[0].missed) || 0,
        tot = Math.min(lim, moved + cap + missY * 2);
      for (let pass = 0; moved < tot && pass < tot; pass++) {
        let best = null;
        for (const rid of D.menu) {
          const R = RECIPES[rid];
          for (const [spec, q] of R.ing) {
            const have =
              Object.entries(D.stock)
                .filter(([k]) => fits(spec, k))
                .reduce((a, [, v]) => a + v, 0) +
              Object.entries(plan)
                .filter(([k]) => fits(spec, k))
                .reduce((a, [, v]) => a + v, 0);
            const src = Object.keys(hs)
              .filter(k => fits(spec, k) && hs[k] > (plan[k] || 0))
              .sort((a, b) => hs[b] - hs[a])[0];
            if (src && (!best || have < best.have)) best = { have, src };
          }
        }
        if (!best || best.have >= RUN_ENOUGH) break;
        plan[best.src] = (plan[best.src] || 0) + 1;
        moved++;
      }
      if (moved) {
        if (Math.random() < raid) {
          for (const [k, q] of Object.entries(plan)) takeHome(k, q);
          D.raided = true;
          runLost = moved;
          news.push(
            `Monsters ambushed your runners on the road! ${moved} ingredient${moved > 1 ? 's were' : ' was'} lost. Clear the road before they’ll go out again.`
          );
        } else {
          for (const [k, q] of Object.entries(plan)) {
            const g = takeHome(k, q);
            D.stock[k] = (D.stock[k] || 0) + g;
            foodIn(D, k, g);
            if (g) deliv[k] = (deliv[k] || 0) + g;
          }
          news.push(
            `${D.up.skiff ? 'The sky skiff' : 'Runners'} delivered ${moved} ingredient${moved > 1 ? 's' : ''}.`
          );
        }
      }
    }
  }
  if (!D.cook || !D.menu.length) {
    D.rep = Math.max(0, D.rep - 1);
    news.push(!D.cook ? 'Closed today: no cook.' : 'Closed today: nothing on the menu.');
  } else {
    const sk = D.server ? D.server.skill : 0,
      speedy = D.server && D.server.trait === 'Speedy' ? 1.2 : 1;
    let guests = Math.round((3 + sk * 3) * (0.6 + D.rep / 100) * speedy * rnd(0.8, 1.2));
    const pm =
      (1 + 0.12 * D.cook.skill) *
      (D.cook.trait === 'Gourmet' ? 1.15 : 1) *
      (D.server && D.server.trait === 'Showman' ? 1.12 : 1);
    for (let g = 0; g < guests; g++) {
      const ws = D.menu.map(r => 1 + (RECIPES[r].tags.some(x => T.taste.includes(x)) ? 1.5 : 0)),
        tot = ws.reduce((a, b) => a + b, 0);
      let r = Math.random() * tot,
        i = 0;
      while (r > ws[i]) {
        r -= ws[i];
        i++;
      }
      let rid = D.menu[Math.min(i, D.menu.length - 1)];
      if (!canCook(D.stock, RECIPES[rid]) && Math.random() < 0.7) {
        const alt = D.menu.filter(r => canCook(D.stock, RECIPES[r]));
        if (alt.length) rid = pick(alt);
      }
      const R = RECIPES[rid];
      const ds = dishStat(D, rid),
        like = R.tags.some(x => T.taste.includes(x));
      if (canCook(D.stock, R)) {
        const cost = cookFrom(D.stock, R, used),
          sale = Math.round((cost * 1.4 + R.price * 0.5) * pm * (like ? 1.2 : 1));
        served++;
        sold[rid] = (sold[rid] || 0) + 1;
        earned += sale;
        cogs += cost;
        const rt = Math.max(
          1,
          Math.min(
            5,
            3 +
              (like ? 0.8 : 0) +
              (D.cook.skill - 2) * 0.5 +
              (D.server ? 0.3 : -0.4) +
              (D.cook.trait === 'Generous' ? 0.3 : 0) +
              (R.sig ? 0.5 : 0) +
              rnd(-0.9, 0.9)
          )
        );
        ds.sold++;
        ds.rev += sale;
        ds.cogs += cost;
        ds.rate += rt;
        rateSum += rt;
        D.rep = Math.max(0, Math.min(100, D.rep + (rt - 2) * 0.4 * (D.cook.trait === 'Generous' ? 1.25 : 1)));
        if (Math.random() < 0.25) addReview(D, t, R, rt);
      } else {
        missed++;
        ds.miss++;
        for (const [spec, q] of R.ing) {
          const hv = Object.entries(D.stock)
            .filter(([k]) => fits(spec, k))
            .reduce((a, [, v]) => a + v, 0);
          if (hv < q) short[spec] = (short[spec] || 0) + q - hv;
        }
        D.rep = Math.max(0, D.rep - 0.5);
      }
    }
  }
  const wages = (D.cook ? D.cook.wage : 0) + (D.server ? D.server.wage : 0);
  D.till += earned - wages;
  const top = Object.entries(sold).sort((a, b) => b[1] - a[1])[0];
  const L = D.life;
  L.days++;
  L.served += served;
  L.missed += missed;
  L.sales += earned;
  L.cogs += cogs;
  L.wages += wages;
  L.rate += rateSum;
  D.log.unshift({
    day,
    served,
    missed,
    earned,
    wages,
    cogs,
    used,
    short,
    deliv,
    runLost,
    runNote,
    rate: served ? rateSum / served : 0,
    top: top ? RECIPES[top[0]].n : '',
    news,
  });
  D.log = D.log.slice(0, 14);
}
// #endregion
// #region v3.79: bookkeeping for each diner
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
  /* daily profit bars */
  const days = D.log.slice(0, 14).reverse(),
    mx = Math.max(1, ...days.map(e => Math.abs((e.earned || 0) - (e.cogs || 0) - (e.wages || 0))));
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
function canCook(st, R) {
  const tmp = { ...st };
  for (const [spec, q] of R.ing) {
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
  for (const [spec, q] of R.ing) {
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
// #endregion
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
hook(
  'showOver',
  'v3.70: road fight: clear the way for runners',
  so3 =>
    function (win) {
      so3(win);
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
);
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
// #region v3.80: Journal › Diners, with read-only reports for every location
/* v3.80: Journal › Diners, with read-only reports for every location */
function dinerJournal() {
  const A = dinersAll(),
    ks = Object.keys(DINER_TOWNS);
  const sum = (a, k) => a.reduce((x, e) => x + (e[k] || 0), 0);
  let tot = { p: 0, till: 0, sv: 0 };
  const rows = ks.map(t => {
    const D = A[t],
      nm = esc(MAPS[t] ? MAPS[t].name : t);
    if (!D) return jRow(nm, 'Not opened');
    dinerStats(D);
    const W = D.log.slice(0, 7),
      sv = sum(W, 'served'),
      rr = W.reduce((x, e) => x + (e.rate || 0) * (e.served || 0), 0),
      pr = sum(W, 'earned') - sum(W, 'cogs') - sum(W, 'wages');
    tot.p += pr;
    tot.till += D.till;
    tot.sv += sv;
    const issues = [
      !D.cook && 'no cook',
      !D.menu.length && 'empty menu',
      D.raided && 'road blocked',
      D.till < 0 && 'wages owed',
    ].filter(Boolean);
    return `<div class="srow"><div class="sinfo"><b>${nm} ${'★'.repeat(dStars(D))}</b><span>7 days: ${sv} served${sv ? ' · ★' + (rr / sv).toFixed(1) : ''} · profit ${sg(pr)} · till ${sg(D.till)}${issues.length ? ' · <b>' + issues.join(', ') + '</b>' : ''}</span></div><div class="sbuy dstat">${dinerIcons(t, D)}<button type="button" class="btn sm" data-jdiner="${t}">Reports</button></div></div>`;
  });
  const n = Object.keys(A).length;
  return (
    (n
      ? `<div class="srow"><div class="sinfo"><b>All diners combined</b><span>Income statement, cash flow and balance sheet for the whole business</span></div><div class="sbuy"><button type="button" class="btn sm" data-jdiner="__all">Company reports</button></div></div>`
      : '') +
    (n
      ? `<p class="tip">${n} diner${n > 1 ? 's' : ''} open · last 7 days: ${tot.sv} customers served, ${sg(tot.p)} profit · ${sg(tot.till)} waiting in the tills. Visit a diner to collect, stock it or change the menu. Towns without one have an empty eatery to lease for ${fmtG(DINER_OPEN)}.</p><p class="tip">Icons: the bowl is food stock (red if any dish or ingredient is out, yellow if any is low, green only when all are OK) and opens that diner’s inventory; the G is its till (red when wages are owed) and opens its overview.</p>`
      : '<p class="tip">No diners yet. Each town has an empty eatery you can lease and turn into a Hero’s Diner.</p>') +
    `<div class="slist">${rows.join('')}</div>`
  );
}
jOv.addEventListener(
  'click',
  e => {
    const ic = e.target.closest('[data-jdicon]');
    if (ic) {
      e.stopPropagation();
      const [t, tab] = ic.dataset.jdicon.split(':');
      closeSheet(jOv);
      openDiner(t, tab, true);
      return;
    }
    const b = e.target.closest('[data-jdiner]');
    if (!b) return;
    e.stopPropagation();
    closeSheet(jOv);
    if (b.dataset.jdiner === '__all') {
      DUI = { all: true, remote: true, tab: 'report', note: '' };
      drawDiner();
      openSheet(dOv, $('dClose'));
      return;
    }
    openDiner(b.dataset.jdiner, 'report', true);
  },
  true
);

// #endregion
// #region v3.129: status icons on each diner line in the Journal — food stock (ok /…
/* v3.129: status icons on each diner line in the Journal — food stock (ok / low / out) and the till (red when wages are owed).
   Tap the food icon for that diner's inventory, the G for its till. */
function dinerStockLevel(D) {
  const M = (D.menu || []).map(id => RECIPES[id]).filter(Boolean);
  if (!M.length) return 'out';
  const K = D.stock || {},
    W = (D.log || []).slice(0, 7),
    days = W.length,
    U = {};
  for (const e of W) for (const [k, n] of Object.entries(e.used || {})) U[k] = (U[k] || 0) + n;
  const lv = [];
  /* the same OK / LOW / OUT tests the Inventory tab shows, for every dish and every ingredient: any OUT makes the bowl red, any LOW yellow */
  for (const R of M) {
    const k = servings(K, R);
    lv.push(k === 0 ? 'out' : k < 5 ? 'low' : 'ok');
  }
  const specs = [];
  for (const R of M)
    for (const [s, q] of R.ing) {
      let o = specs.find(x => x.s === s);
      if (!o) specs.push((o = { s, q: 0 }));
      o.q = Math.max(o.q, q);
    }
  for (const o of specs) {
    const ids = [
      ...new Set([
        ...(o.s.startsWith('any:') ? [] : [o.s]),
        ...Object.keys(K).filter(id => fits(o.s, id)),
        ...Object.keys(U).filter(id => fits(o.s, id)),
      ]),
    ];
    const kt = ids.reduce((a, id) => a + (K[id] || 0), 0),
      use = ids.reduce((a, id) => a + (U[id] || 0), 0),
      perDay = days ? use / days : 0,
      lasts = perDay > 0 && kt > 0 ? kt / perDay : null;
    lv.push(kt === 0 ? 'out' : (lasts != null && lasts < 2) || kt < o.q * 3 ? 'low' : 'ok');
  }
  return lv.includes('out') ? 'out' : lv.includes('low') ? 'low' : 'ok';
}
const DSTAT_COL = { ok: '#6ad86a', low: '#ffd34a', out: '#ff5a4a' };
function dinerIcons(t, D) {
  const lv = dinerStockLevel(D),
    c = DSTAT_COL[lv],
    owed = D.till < 0,
    gc = owed ? DSTAT_COL.out : DSTAT_COL.ok,
    nm = MAPS[t] ? MAPS[t].name : t;
  const sLab =
      { ok: 'Everything in stock', low: 'Something is running low', out: 'Something is out' }[lv] +
      ` at ${nm}. Open its inventory.`,
    gLab = (owed ? `Wages owed at ${nm}: ${fmtG(-D.till)}.` : `Till at ${nm}: ${fmtG(D.till)}.`) + ' Open its till.';
  const food =
    `<svg viewBox="0 0 12 12" width="22" height="22" aria-hidden="true" shape-rendering="crispEdges"><rect x="1" y="5" width="10" height="1" fill="${c}"/><rect x="2" y="6" width="8" height="2" fill="${c}"/><rect x="3" y="8" width="6" height="1" fill="${c}"/><rect x="4" y="9" width="4" height="1" fill="${c}"/>` +
    (lv === 'out'
      ? ''
      : `<rect x="3" y="3" width="6" height="2" fill="${c}" opacity=".55"/><rect x="5" y="1" width="1" height="2" fill="${c}" opacity=".7"/><rect x="7" y="0" width="1" height="2" fill="${c}" opacity=".7"/>`) +
    `</svg>`;
  return `<button type="button" class="dicon dicon-${lv}" style="--ic:${c}" data-jdicon="${t}:inv" title="${esc(sLab)}" aria-label="${esc(sLab)}">${food}</button><button type="button" class="dicon dicon-g${owed ? ' dicon-out' : ''}" style="--ic:${gc}" data-jdicon="${t}:over" title="${esc(gLab)}" aria-label="${esc(gLab)}"><span>G</span></button>`;
}
// #endregion
// #region v3.93: consolidated statements for the whole Hero's Diner business
/* v3.93: consolidated statements for the whole Hero's Diner business */
function dinerAllReport() {
  const A = Object.entries(dinersAll());
  if (!A.length) return '<p class="tip">No diners open yet.</p>';
  for (const [, D] of A) dinerStats(D);
  const sum = (a, k) => a.reduce((x, e) => x + (e[k] || 0), 0),
    day = S.flags.day || 1,
    W = D => D.log.filter(e => e.day > day - 7);
  const T = {
    sales7: 0,
    cogs7: 0,
    wages7: 0,
    served7: 0,
    missed7: 0,
    rate7: 0,
    sales: 0,
    cogs: 0,
    wages: 0,
    served: 0,
    rate: 0,
    collected: 0,
    paidIn: 0,
    foodIn: 0,
    inv: 0,
    till: 0,
    stock: 0,
  };
  for (const [, D] of A) {
    const w = W(D);
    T.sales7 += sum(w, 'earned');
    T.cogs7 += sum(w, 'cogs');
    T.wages7 += sum(w, 'wages');
    T.served7 += sum(w, 'served');
    T.missed7 += sum(w, 'missed');
    T.rate7 += w.reduce((x, e) => x + (e.rate || 0) * (e.served || 0), 0);
    const L = D.life;
    T.sales += L.sales;
    T.cogs += L.cogs;
    T.wages += L.wages;
    T.served += L.served;
    T.rate += L.rate;
    T.collected += D.cash.collected;
    T.paidIn += D.cash.paidIn;
    T.foodIn += D.cash.foodIn;
    T.inv += D.inv.lease + D.inv.up;
    T.till += D.till;
    T.stock += invValue(D.stock);
  }
  const np7 = T.sales7 - T.cogs7 - T.wages7,
    np = T.sales - T.cogs - T.wages,
    m = (n, s) => (s ? Math.round((n / s) * 100) + '%' : '–');
  let h =
    `<p class="lab">Last 7 days, all diners</p>` +
    rTable(
      ['', 'Served', 'Turned away', 'Rating', 'Profit'],
      [
        {
          c: [
            `${A.length} diner${A.length > 1 ? 's' : ''}`,
            T.served7,
            T.missed7,
            T.served7 ? sr(T.rate7 / T.served7) : '–',
            sg(np7),
          ],
        },
      ]
    );
  /* v3.110: daily sales and profit as bars stacked by location, so you can see which diner makes up each day */
  h += dinerStackCharts(A, day);
  h += dinerRepChart(A, day);
  {
    let ys = 0,
      yc = 0,
      yw = 0;
    for (const [, D] of A)
      for (const e of D.log)
        if (e.day === day - 1) {
          ys += e.earned || 0;
          yc += e.cogs || 0;
          yw += e.wages || 0;
        }
    const ynp = ys - yc - yw;
    h +=
      `<p class="lab">Consolidated income statement</p>` +
      rTable(
        ['', 'Yesterday', 'Last 7 days', 'All time'],
        [
          { c: ['Sales', fmtG(ys), fmtG(T.sales7), fmtG(T.sales)] },
          { c: ['Food cost', sg(-yc), sg(-T.cogs7), sg(-T.cogs)] },
          { cls: 'sub', c: ['Gross profit', sg(ys - yc), sg(T.sales7 - T.cogs7), sg(T.sales - T.cogs)] },
          { c: ['Wages', sg(-yw), sg(-T.wages7), sg(-T.wages)] },
          { cls: 'tot', c: ['Net profit', sg(ynp), sg(np7), sg(np)] },
          { c: ['Profit margin', m(ynp, ys), m(np7, T.sales7), m(np, T.sales)] },
        ]
      );
  }
  h +=
    `<p class="lab">Consolidated cash flow (all time)</p>` +
    rTable(
      ['', 'Gold'],
      [
        { c: ['Sales into the tills', fmtG(T.sales)] },
        { c: ['Wages paid from the tills', sg(-T.wages)] },
        { c: ['You collected', sg(-T.collected)] },
        { c: ['You paid in (wages owed)', fmtG(T.paidIn)] },
        { cls: 'tot', c: ['Cash in all tills now', sg(T.till)] },
        { c: ['&nbsp;', ''] },
        { c: ['Leases and upgrades you paid', sg(-T.inv)] },
        { cls: 'tot', c: ['Net cash to you so far', sg(T.collected - T.paidIn - T.inv)] },
      ]
    );
  const pos = A.reduce((x, [, D]) => x + Math.max(0, D.till), 0),
    owed = A.reduce((x, [, D]) => x + Math.max(0, -D.till), 0),
    stake = T.inv + T.foodIn + T.paidIn - T.collected;
  h +=
    `<p class="lab">Consolidated balance sheet (today)</p>` +
    rTable(
      ['', 'Gold'],
      [
        { c: ['Cash in the tills', fmtG(pos)] },
        { c: ['Food in the kitchens', fmtG(T.stock)] },
        { c: ['Leases and upgrades', fmtG(T.inv)] },
        { cls: 'tot', c: ['Total assets', fmtG(pos + T.stock + T.inv)] },
        { c: ['Wages owed', fmtG(owed)] },
        { cls: 'sub', c: ['Your stake (gold, food and leases put in, minus gold taken out)', sg(stake)] },
        { cls: 'sub', c: ['Profit kept in the business', sg(np)] },
        { cls: 'tot', c: ['Total liabilities and stake', sg(owed + stake + np)] },
      ]
    );
  h +=
    `<p class="lab">By location</p>` +
    rTable(
      ['Town', 'Stars', '7-day profit', 'All-time profit', 'Invested', 'Return'],
      A.map(([t, D]) => {
        const w = W(D),
          L = D.life,
          inv = D.inv.lease + D.inv.up,
          p = L.sales - L.cogs - L.wages;
        return {
          c: [
            esc(MAPS[t].name),
            '★'.repeat(dStars(D)),
            sg(sum(w, 'earned') - sum(w, 'cogs') - sum(w, 'wages')),
            sg(p),
            fmtG(inv),
            inv ? Math.round((p / inv) * 100) + '%' : '–',
          ],
        };
      }).concat([
        {
          cls: 'tot',
          c: ['Total', '', sg(np7), sg(np), fmtG(T.inv), T.inv ? Math.round((np / T.inv) * 100) + '%' : '–'],
        },
      ])
    );
  const dish = {};
  for (const [, D] of A)
    for (const [id, x] of Object.entries(D.dishes)) {
      const o = dish[id] || (dish[id] = { sold: 0, rev: 0, cogs: 0, rate: 0, miss: 0 });
      for (const k in o) o[k] += x[k] || 0;
    }
  const ds = Object.entries(dish)
    .filter(([, x]) => x.sold || x.miss)
    .sort((a, b) => b[1].rev - a[1].rev)
    .slice(0, 10);
  if (ds.length)
    h +=
      `<p class="lab">Top dishes, all diners</p>` +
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
      );
  const U = {};
  for (const [, D] of A)
    for (const e of W(D)) for (const [k, n] of Object.entries(e.used || {})) U[k] = (U[k] || 0) + n;
  const top = Object.entries(U)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);
  if (top.length) {
    const mx2 = top[0][1],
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
      `<p class="lab">Most used ingredients, all diners (last 7 days)</p><div class="rbars ring">` +
      top
        .map(
          ([k, n]) =>
            `<div class="rbar"><span>${esc(foodName(k))}</span><i style="width:${Math.max(3, Math.round((n / mx2) * 100))}%;background:${CC[foodCat(k)] || '#a8a8b8'}"></i><b>×${n} · ${fmtG(n * foodValue(k))}</b></div>`
        )
        .join('') +
      '</div>';
  }
  return h;
}
const LCAT_ORDER = ['meat', 'fish', 'veg', 'fruit', 'dairy', 'grain', 'spice', 'sweet', 'drink'],
  LCAT_NAME = {
    fruit: 'Fruit',
    drink: 'Drinks',
    meat: 'Meat',
    fish: 'Fish',
    veg: 'Produce',
    dairy: 'Eggs & Dairy',
    grain: 'Grain',
    spice: 'Spice',
    sweet: 'Sweets',
  };
function openLarder() {
  DUI = { t: null, tab: 'larder', note: '', larder: true };
  drawDiner();
  openSheet(dOv, $('dClose'));
}
const dRow = (title, sub, right) =>
  `<div class="srow"><div class="sinfo"><b>${title}</b><span>${sub}</span></div><div class="sbuy" style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:flex-end">${right || ''}</div></div>`;
const dBtn = (lbl, act, dis, aria) =>
  `<button type="button" class="btn sm" data-dact="${act}"${dis ? ' disabled' : ''}${aria ? ` aria-label="${esc(aria)}"` : ''}>${lbl}</button>`;
function drawDiner() {
  $('dGil').textContent = 'Party gold ' + fmtG(S.gil);
  $('dFin').hidden = true;
  const msg = $('dMsg');
  let h = '',
    tabs = '';
  if (DUI.all) {
    $('dTitle').textContent = 'Hero’s Diners · All locations';
    $('dTabs').innerHTML = '';
    msg.textContent =
      'Every diner added together: one income statement, cash flow and balance sheet for the whole business.';
    $('dList').innerHTML = dinerAllReport();
    $('dBtns').innerHTML = '<button class="btn" type="button" id="dClose">Back ↩</button>';
    $('dClose').onclick = closeDiner;
    return;
  }
  if (DUI.larder) {
    $('dTitle').textContent = 'Homestead Larder';
    tabs = '';
    const C = carried(),
      L = homeStock(),
      all = [...new Set([...Object.keys(C), ...Object.keys(L)])];
    const cats = [...new Set(all.map(foodCat))].sort((a, b) => LCAT_ORDER.indexOf(a) - LCAT_ORDER.indexOf(b));
    if (DUI.lcat && !cats.includes(DUI.lcat)) DUI.lcat = null;
    const ids = all
      .filter(id => !DUI.lcat || foodCat(id) === DUI.lcat)
      .sort((a, b) => foodName(a).localeCompare(foodName(b)));
    const Fm = farm(),
      hens = Fm.built.coop ? Fm.animals.chicken || 0 : 0;
    msg.textContent =
      DUI.note ||
      (hens && !L.egg
        ? `Your ${hens} hen${hens > 1 ? 's lay' : ' lays'} ${hens * 3} eggs each morning. None are here now: shipping from the bin sells crate eggs, and runners carry eggs to your diners.`
        : 'Store food here so runners can carry it to your diners, or pack it to carry yourself. Farm crops, eggs and milk in the crates count as larder stock.');
    const rows = ids.length
      ? ids
          .map(id =>
            dRow(
              esc(foodName(id)),
              `${DUI.lcat ? '' : LCAT_NAME[foodCat(id)] + ' · '}Pack ×${C[id] || 0} · Larder ×${L[id] || 0}`,
              dBtn('Store', 'lst:' + id, !C[id], 'Store one ' + foodName(id)) +
                dBtn('Pack', 'lpk:' + id, !L[id], 'Pack one ' + foodName(id)) +
                dBtn('+10', 'lpk10:' + id, !L[id], 'Pack ten ' + foodName(id))
            )
          )
          .join('')
      : '<p class="tip">No food yet. Monster cuts drop in battle, fish go in the basket, and the farm fills the crates.</p>';
    const cnt = c => all.filter(id => !c || foodCat(id) === c).reduce((a, id) => a + (C[id] || 0) + (L[id] || 0), 0);
    const side = all.length
      ? `<div class="lardcats" role="group" aria-label="Show food of one type">` +
        [null, ...cats]
          .map(
            c =>
              `<button type="button" class="btn sm" data-dact="lcat:${c || ''}" aria-pressed="${(DUI.lcat || null) === c}">${c ? LCAT_NAME[c] : 'All'} <small>${cnt(c)}</small></button>`
          )
          .join('') +
        '</div>'
      : '';
    h = `<div class="lardwrap"><div class="lardlist">${rows}</div>${side}</div>`;
    $('dTabs').innerHTML = '';
    $('dList').innerHTML = h;
    $('dBtns').innerHTML =
      dBtn('Store everything', 'lstall', !Object.keys(C).length) +
      '<button class="btn" type="button" id="dClose">Back ↩</button>';
    $('dClose').onclick = closeDiner;
    return;
  }
  const t = DUI.t,
    D = dinerOf(t),
    T = DINER_TOWNS[t],
    st = dStars(D);
  $('dTitle').textContent = `${MAPS[t].name} Diner ${'★'.repeat(st)}${'☆'.repeat(5 - st)}`;
  {
    dinerStats(D);
    const L = D.life,
      pr = (L.sales || 0) - (L.cogs || 0) - (L.wages || 0),
      mg = L.sales > 0 ? Math.round((pr / L.sales) * 100) : null,
      f = $('dFin');
    f.hidden = false;
    f.innerHTML = `<span>Till <b>${fmtG(D.till)}</b>${D.till < 0 ? ' (wages owed)' : ''}</span><span>Profit margin <b class="${mg != null && mg < 0 ? 'neg' : ''}">${mg == null ? '—' : mg + '%'}</b> <small>all time · ${fmtG(pr)} profit on ${fmtG(L.sales || 0)} sales</small></span>`;
  }
  $('dTabs').innerHTML = [
    ['over', 'Overview'],
    ['report', 'Reports'],
    ['inv', 'Inventory'],
    ['menu', 'Menu'],
    ['stock', 'Stock'],
    ['staff', 'Staff'],
    ['up', 'Upgrades'],
    ['decor', 'Customize'],
  ]
    .filter(([k]) => !DUI.remote || k === 'over' || k === 'report' || k === 'inv' || k === 'decor')
    .map(
      ([k, n]) => `<button type="button" class="ffm-cmd" data-dtab="${k}" aria-pressed="${DUI.tab === k}">${n}</button>`
    )
    .join('');
  const tasteTxt = `${MAPS[t].name} loves ${T.taste.map(x => TAG_NAME[x]).join(' and ')}.`;
  if (DUI.tab === 'over') {
    const L = D.log[0];
    msg.textContent = DUI.note || `${tasteTxt} Reputation ${Math.round(D.rep)}/100.`;
    h =
      dRow(
        'Till',
        `${fmtG(D.till)} waiting${D.till < 0 ? ' (wages owed)' : ''}${DUI.remote ? ' · visit the diner to collect' : ''}`,
        DUI.remote
          ? ''
          : dBtn(D.till < 0 ? 'Pay' : 'Collect', 'collect', !D.till) +
              ' ' +
              dBtn('Add to till', 'deposit', S.gil <= 0, 'Put some of your gold into the till')
      ) +
      dRow(
        'Staff',
        `Cook: ${D.cook ? esc(D.cook.name) + ' (skill ' + D.cook.skill + ')' : 'none'} · Server: ${D.server ? esc(D.server.name) + ' (skill ' + D.server.skill + ')' : 'none'}`,
        ''
      ) +
      dRow(
        'Runners',
        D.up.skiff
          ? `Sky skiff: restocks yesterday’s use + 20, up to ${RUN_LIM.skiff} a day, safe from raids`
          : D.up.runner1
            ? `Restock yesterday’s use + ${D.up.runner2 ? 12 : 6}, up to ${D.up.runner2 ? RUN_LIM.runner2 : RUN_LIM.runner1} a day${D.up.sentry ? ' · sentry post on the road' : ''}${D.raided ? ' · <b>ROAD BLOCKED</b>' : D.safeUntil > (S.flags.day || 1) ? ' · road cleared' : ''}`
            : 'None yet. See Upgrades.',
        D.raided && !DUI.remote ? dBtn('Clear the road', 'road') : ''
      ) +
      (D.log.length
        ? D.log
            .map(e =>
              dRow(
                `Day ${e.day}`,
                `${e.served} served${e.missed ? `, ${e.missed} turned away` : ''} · ${fmtG(e.earned)} sales − ${fmtG(e.wages)} wages${e.top ? ' · top: ' + esc(e.top) : ''}${e.news.length ? '<br>' + e.news.map(esc).join(' ') : ''}`,
                ''
              )
            )
            .join('')
        : '<p class="tip">No days of business yet. Each new morning the diner serves customers from its stock.</p>');
  } else if (DUI.tab === 'report') {
    msg.textContent = DUI.note || 'How this diner is doing. Ratings are what customers gave each plate (1–5 stars).';
    h = dinerReport(t, D);
  } else if (DUI.tab === 'menu') {
    const K = known();
    msg.textContent = DUI.note || `${D.menu.length}/${dSlots(D)} dishes on the menu. ${tasteTxt}`;
    h = Object.entries(RECIPES)
      .map(([id, R]) => {
        const kn = K.includes(id),
          on = D.menu.includes(id),
          like = R.tags.some(x => T.taste.includes(x));
        const ing = R.ing.map(([s, q]) => `${ingName(s)}${q > 1 ? ' ×' + q : ''}`).join(', ');
        if (!kn)
          return dRow(
            `${esc(R.n)}${R.sig ? ' ✦' : ''}`,
            `${esc(ing)} · sells ≈${fmtG(priceGuess(D, R, t))}${like ? ' · local favorite' : ''} · needs ${'★'.repeat(R.star)}`,
            dBtn(`Learn ${fmtG(R.learn)}`, 'learn:' + id, S.gil < R.learn || st < R.star)
          );
        const ds = D.dishes && D.dishes[id];
        return dRow(
          `${esc(R.n)}${R.sig ? ' ✦' : ''}${on ? ' · ON MENU' : ''}`,
          `${esc(ing)} · sells ≈${fmtG(priceGuess(D, R, t))}${like ? ' · local favorite' : ''} · ${servings(D.stock, R)} in stock${ds && ds.sold ? ` · ${stars(ds.rate / ds.sold)} (${ds.sold} sold)` : ''}`,
          dBtn(on ? 'Remove' : 'Add', 'menu:' + id, !on && D.menu.length >= dSlots(D))
        );
      })
      .join('');
  } else if (DUI.tab === 'stock') {
    const C = carried(),
      need = id => D.menu.some(r => RECIPES[r].ing.some(([s]) => fits(s, id)));
    msg.textContent = DUI.note || 'Carry food in from your pack. Highlighted items are used by this menu.';
    const ids = [...new Set([...Object.keys(D.stock), ...Object.keys(C)])],
      cOf = id => foodCat(id) || 'other',
      ord = c => {
        const i = LCAT_ORDER.indexOf(c);
        return i < 0 ? 99 : i;
      };
    /* v3.169.1: grouped by type (meat, fish, produce…), alphabetical within each group */
    ids.sort(
      (a, b) => ord(cOf(a)) - ord(cOf(b)) || cOf(a).localeCompare(cOf(b)) || foodName(a).localeCompare(foodName(b))
    );
    let lastC = null;
    const grp = id => {
      const c = cOf(id);
      if (c === lastC) return '';
      lastC = c;
      const n = ids.filter(x => cOf(x) === c).length;
      return `<p class="lab dstockgrp">${esc(LCAT_NAME[c] || 'Other')} <span>· ${n}</span></p>`;
    };
    h = ids.length
      ? ids
          .map(
            id =>
              grp(id) +
              dRow(
                `${esc(foodName(id))}${need(id) ? ' ✓' : ''}`,
                `Kitchen ×${D.stock[id] || 0} · Your pack ×${C[id] || 0}`,
                dBtn('+1', 'put:' + id, !C[id], 'Stock one ' + foodName(id)) +
                  dBtn('All', 'putall:' + id, !C[id], 'Stock all ' + foodName(id)) +
                  dBtn('Take', 'take:' + id, !D.stock[id], 'Take one ' + foodName(id) + ' back')
              )
          )
          .join('')
      : '<p class="tip">Nothing to stock. Monster cuts drop in battle, fish go in the basket, and you can pack farm goods at the homestead larder.</p>';
    h =
      dRow('Stock everything the menu uses', 'From your pack', dBtn('Stock', 'putmenu', !Object.keys(C).some(need))) +
      h;
  } else if (DUI.tab === 'inv') {
    msg.textContent =
      DUI.note ||
      'Ingredients for the dishes on the menu now: what’s in this diner’s kitchen, at the homestead, and in your pack.';
    h = dinerInv(t, D);
  } else if (DUI.tab === 'staff') {
    if (!D.cands || D.candWeek !== Math.floor((S.flags.day || 1) / 7)) makeCandidates(D, t);
    msg.textContent =
      DUI.note ||
      'Cooks make the food (better cooks charge more). Servers bring in more customers. Wages come out of the till each day. New applicants each week.';
    const cur = (r, p) =>
      p
        ? dRow(
            `${r === 'cook' ? 'Cook' : 'Server'}: ${esc(p.name)}`,
            `Skill ${'●'.repeat(p.skill)}${'○'.repeat(3 - p.skill)} · ${esc(p.trait)}${TRAITS[r].find(x => x[0] === p.trait)[1] ? ' (' + TRAITS[r].find(x => x[0] === p.trait)[1] + ')' : ''} · ${fmtG(p.wage)}/day`,
            dBtn('Dismiss', 'fire:' + r)
          )
        : dRow(
            `${r === 'cook' ? 'Cook' : 'Server'}: none`,
            r === 'cook' ? 'Without a cook the diner stays closed.' : 'Without a server only a few customers come.',
            ''
          );
    h =
      cur('cook', D.cook) +
      cur('server', D.server) +
      '<p class="tip" style="margin-top:6px">Applicants</p>' +
      D.cands
        .map((c, i) =>
          dRow(
            `${esc(c.name)} · ${c.role}`,
            `Skill ${'●'.repeat(c.skill)}${'○'.repeat(3 - c.skill)} · ${esc(c.trait)}${TRAITS[c.role].find(x => x[0] === c.trait)[1] ? ' (' + TRAITS[c.role].find(x => x[0] === c.trait)[1] + ')' : ''} · ${fmtG(c.wage)}/day`,
            dBtn('Hire', 'hire:' + i)
          )
        )
        .join('');
  } else if (DUI.tab === 'up') {
    msg.textContent = DUI.note || 'Upgrades for this diner.';
    h = Object.entries(DINER_UPS)
      .map(([k, U]) => {
        const own = D.up[k],
          lock = U.need && !D.up[U.need];
        return dRow(
          esc(U.n) + (own ? ' ✓' : ''),
          `${esc(U.d)}${lock ? ` Needs ${DINER_UPS[U.need].n} first.` : ''}${st < U.star ? ` Needs ${'★'.repeat(U.star)}.` : ''}`,
          own ? '<span class="own">Owned</span>' : dBtn(fmtG(U.cost), 'up:' + k, S.gil < U.cost || lock || st < U.star)
        );
      })
      .join('');
  }
  $('dList').innerHTML = h;
  $('dBtns').innerHTML = '<button class="btn" type="button" id="dClose">Back ↩</button>';
  $('dClose').onclick = closeDiner;
}
function closeDiner() {
  DUI.note = '';
  closeSheet(dOv);
  if (DUI.remote) {
    DUI.remote = false;
    jTab = 'diners';
    jDinOpen = true;
    openJournal();
    return;
  }
  dnpcKey = '';
  if (IM && IM.dinerTown) {
    NPCS = IM.npcs;
  }
  renderMenu();
  saveGame();
}
dOv.addEventListener('click', e => {
  const tb = e.target.closest('[data-dtab]');
  if (tb) {
    DUI.tab = tb.dataset.dtab;
    DUI.note = '';
    return drawDiner();
  }
  const b = e.target.closest('[data-dact]');
  if (!b || b.disabled) return;
  const [a, arg] = b.dataset.dact.split(':');
  const t = DUI.t,
    D = t && dinerOf(t);
  DUI.note = '';
  if (a === 'lst') {
    if (takeCarried(arg, 1)) larder()[arg] = (larder()[arg] || 0) + 1;
  } else if (a === 'lcat') {
    DUI.lcat = arg || null;
    DUI.note = '';
  } else if (a === 'lpk') {
    if (takeHome(arg, 1)) {
      const B = foodBag();
      B[arg] = (B[arg] || 0) + 1;
    }
  } else if (a === 'lpk10') {
    const g = takeHome(arg, 10);
    if (g) {
      const B = foodBag();
      B[arg] = (B[arg] || 0) + g;
      DUI.note = `Packed ${g} ${foodName(arg)}.`;
    }
  } else if (a === 'lstall') {
    let n = 0;
    for (const [k, q] of Object.entries(carried())) {
      const g = takeCarried(k, q);
      larder()[k] = (larder()[k] || 0) + g;
      n += g;
    }
    DUI.note = `Stored ${n} item${n !== 1 ? 's' : ''} in the larder.`;
  } else if (a === 'collect') {
    dinerStats(D);
    if (D.till >= 0) {
      S.gil += D.till;
      D.cash.collected += D.till;
      DUI.note = `Collected ${fmtG(D.till)}.`;
      D.till = 0;
    } else {
      const p = Math.min(S.gil, -D.till);
      S.gil -= p;
      D.till += p;
      D.cash.paidIn += p;
      DUI.note = `Paid ${fmtG(p)} in wages.`;
    }
  } else if (a === 'road') {
    closeDiner();
    return roadFight(t);
  } else if (a === 'learn') {
    const R = RECIPES[arg];
    if (S.gil >= R.learn) {
      S.gil -= R.learn;
      known().push(arg);
      DUI.note = `Learned ${R.n}! Every one of your diners can cook it now.`;
    }
  } else if (a === 'menu') {
    const i = D.menu.indexOf(arg);
    if (i >= 0) D.menu.splice(i, 1);
    else if (D.menu.length < dSlots(D)) D.menu.push(arg);
  } else if (a === 'put') {
    if (takeCarried(arg, 1)) {
      D.stock[arg] = (D.stock[arg] || 0) + 1;
      foodIn(D, arg, 1);
    }
  } else if (a === 'putall') {
    const n = carried()[arg] || 0,
      g = takeCarried(arg, n);
    D.stock[arg] = (D.stock[arg] || 0) + g;
    foodIn(D, arg, g);
  } else if (a === 'take') {
    if (D.stock[arg] > 0) {
      D.stock[arg]--;
      foodIn(D, arg, -1);
      if (!D.stock[arg]) delete D.stock[arg];
      const B = foodBag();
      B[arg] = (B[arg] || 0) + 1;
    }
  } else if (a === 'putmenu') {
    let n = 0;
    for (const [k, q] of Object.entries(carried()))
      if (D.menu.some(r => RECIPES[r].ing.some(([s]) => fits(s, k)))) {
        const g = takeCarried(k, q);
        D.stock[k] = (D.stock[k] || 0) + g;
        foodIn(D, k, g);
        n += g;
      }
    DUI.note = `Stocked ${n} ingredient${n !== 1 ? 's' : ''} for the menu.`;
  } else if (a === 'hire') {
    const c = D.cands[+arg];
    if (c) {
      D[c.role] = { ...c };
      D.cands.splice(+arg, 1);
      DUI.note = `${c.name} is your new ${c.role}.`;
    }
  } else if (a === 'fire') {
    const p = D[arg];
    if (p) {
      DUI.note = `${p.name} hangs up the apron.`;
      D[arg] = null;
    }
  } else if (a === 'up') {
    const U = DINER_UPS[arg];
    if (S.gil >= U.cost) {
      S.gil -= U.cost;
      dinerStats(D).inv.up += U.cost;
      D.up[arg] = true;
      DUI.note = `${U.n}: done!`;
      if (arg === 'skiff') D.raided = false;
    }
  }
  saveGame();
  drawDiner();
});
// #endregion
// #region tiles: chalkboard menu and the till
/* tiles: chalkboard menu and the till */
hook(
  'drawExtraTile',
  'v3.70: tiles: chalkboard menu and the till',
  de4 =>
    function (t, tx, ty, f, ch) {
      if (!(IM && IM.dinerTown) || !'χψ'.includes(t)) return de4(t, tx, ty, f, ch);
      de4('u', tx, ty, f, ch);
      if (t === 'χ') {
        f('#2a1a10', 2, 15, 12, 1);
        f('#5a3a1e', 2, 0, 12, 11);
        f('#2a3a2a', 3, 1, 10, 8);
        f('#e8e8e8', 4, 2, 6, 1);
        f('#e8e8e8', 4, 4, 8, 1);
        f('#e8e8e8', 4, 6, 5, 1);
        f('#ffd34a', 10, 6, 2, 1);
        f('#5a3a1e', 3, 11, 2, 5);
        f('#5a3a1e', 11, 11, 2, 5);
      } else {
        f('#3a2a1a', 0, 15, 16, 1);
        f('#8a5a2a', 0, 6, 16, 9);
        f('#d8b880', 0, 1, 16, 5);
        f('#7a4a24', 2, 8, 12, 6);
        f('#6a6a7a', 3, 0, 10, 5);
        f('#a8a8b8', 4, 1, 8, 2);
        f('#ffd34a', 5, 1, 1, 1);
        f('#ffd34a', 7, 1, 1, 1);
        f('#ffd34a', 9, 1, 1, 1);
        f('#3a3a44', 4, 4, 8, 1);
      }
      return true;
    }
);
{
  layer('interact', 'farmhouse@7260', function (ia5, tx, ty) {
    if (IM && IM.dinerTown && !npcAt(tx, ty)) {
      const t = IM.dinerTown,
        c = CASTLE[ty] && CASTLE[ty][tx];
      if ('αβγδψʮ'.includes(c) && c)
        return dinerOf(t)
          ? openDiner(t, c === 'ψ' || c === 'ʮ' ? 'over' : c === 'α' ? 'stock' : 'menu')
          : openDinerOffer(t);
      if (c === 'χ') {
        const D = dinerOf(t);
        return showDialog([
          D && D.menu.length
            ? 'Today’s menu: ' + D.menu.map(r => `${RECIPES[r].n} (${fmtG(RECIPES[r].price)})`).join(', ') + '.'
            : 'The chalkboard is blank.',
        ]);
      }
      if ('θιο'.includes(c) && c)
        return showDialog([
          dinerOf(t)
            ? pick([
                'A clean table, set for the next guest.',
                'Someone carved “V” into the table. Vesh looks innocent.',
              ])
            : 'Dusty tables. This place needs an owner.',
        ]);
    }
    if (IM && IM.id === 'farmhouse' && !npcAt(tx, ty) && CASTLE[ty] && CASTLE[ty][tx] === 'α') return openLarder();
    return ia5(tx, ty);
  });
}
hook(
  'homeCmd',
  'v3.70: tiles: chalkboard menu and the till',
  hc3 =>
    function (a) {
      if (a === 'hm:larder') return openLarder();
      if (a === 'hm:sleep') return farmSleep();
      return hc3(a);
    }
);
// #endregion
// #region v3.136.1: in the farmhouse you can always choose: sleep until morning, until…
/* v3.136.1: in the farmhouse you can always choose: sleep until morning, until nightfall, or not now */
async function farmSleep() {
  if (S.resting) return;
  if ((bloodTonight() && clockMin() >= 18 * 60) || isBloodMoon()) {
    say('No one can sleep under a Blood Moon. The dead are restless, and so is everyone else.');
    return;
  }
  const n = isNight(),
    c = await askChoice(`Your own bed, warm and quiet. It’s ${clockText()}. Sleep until…`, [
      n ? 'Morning' : 'Tomorrow morning',
      'Nightfall' + (clockMin() >= 20 * 60 ? ' tomorrow' : ' tonight'),
      'Cancel',
    ]);
  if (c !== 0 && c !== 1) return;
  S.resting = true;
  await addFx(1600, (cx, p) => {
    const a = p < 0.3 ? p / 0.3 : p > 0.75 ? (1 - p) / 0.25 : 1;
    cx.fillStyle = `rgba(6,6,24,${a * 0.85})`;
    cx.fillRect(0, 0, W, H);
  });
  for (const h of S.heroes) {
    h.ko = false;
    h.hp = h.maxhp;
    h.mp = h.maxmp;
    h.poison = h.stone = h.confuse = false;
  }
  if (c === 0) toMorning();
  else {
    if (clockMin() >= 20 * 60 || clockMin() < 6 * 60) toMorning();
    toNightfall();
  }
  S.resting = false;
  say(
    c === 0
      ? 'Morning at the homestead. HP and MP fully restored.'
      : 'You wake as the sun goes down. HP and MP fully restored.'
  );
  renderMenu();
  saveGame();
}
hook(
  'homeMenuOpts',
  'v3.70: v3.136.1: in the farmhouse you can always…',
  hm3 =>
    function () {
      const n = Object.values(homeStock()).reduce((a, b) => a + b, 0);
      return (
        opt('hm:sleep', 'Sleep', '', 'Sleep until morning or nightfall') +
        opt('hm:larder', 'Larder', n ? String(n) : '', 'Store food for your diners’ runners') +
        hm3()
      );
    }
);
// #endregion
// #region the diner sign: a plate with a fork and knife
/* the diner sign: a plate with a fork and knife */
hook(
  'drawSign',
  'v3.70: the diner sign: a plate with a fork and knife',
  ds2 =>
    function (f, id, x, y) {
      if (id !== 'diner') return ds2(f, id, x, y);
      f('#f4f4f8', x - 3, y - 2, 6, 5);
      f('#d8d8e0', x - 2, y - 1, 4, 3);
      f('#c8402a', x - 1, y, 2, 1);
      f('#a8a8b8', x - 5, y - 3, 1, 7);
      f('#a8a8b8', x - 6, y - 3, 1, 2);
      f('#a8a8b8', x - 4, y - 3, 1, 2);
      f('#a8a8b8', x + 4, y - 3, 1, 7);
      f('#d8d8e0', x + 5, y - 3, 1, 3);
    }
);
// #endregion
// #region v3.72: look up the newest published version (and what changed) without…
/* v3.72: look up the newest published version (and what changed) without installing it */
const LATEST = { busy: false, v: null, news: null, err: null };
const vNum = v => String(v).replace(/^v/, '').split('.').map(Number),
  vNewer = (a, b) => {
    const x = vNum(a),
      y = vNum(b);
    for (let i = 0; i < 3; i++) {
      if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
    }
    return false;
  };
function latestTxt() {
  if (LATEST.err) return `Couldn’t reach the server (${esc(LATEST.err)}). Check your connection and try again.`;
  if (!LATEST.v)
    return `Installed: v${esc(APP_VERSION)}. Tap Check to see the newest version online without installing it.`;
  if (!vNewer(LATEST.v, APP_VERSION))
    return `Installed v${esc(APP_VERSION)} · Latest v${esc(LATEST.v)}. You’re up to date.`;
  const n = LATEST.news || [];
  return (
    `Installed v${esc(APP_VERSION)} · <b>Latest v${esc(LATEST.v)}</b>. ${n.length} update${n.length !== 1 ? 's' : ''} waiting:` +
    n
      .slice(0, 6)
      .map(e => `<br>· v${esc(e.v)}: ${esc(e.d)}`)
      .join('') +
    (n.length > 6 ? `<br>· and ${n.length - 6} more` : '') +
    '<br>Tap the version twice to install.'
  );
}
async function checkLatest() {
  LATEST.busy = true;
  LATEST.err = null;
  redrawAbout();
  try {
    const r = await fetch('./index.html?latest=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const t = await r.text();
    const m = t.match(/id="verBtn"[^>]*>\s*v?([\d.]+)/);
    if (!m) throw new Error('no version found');
    LATEST.v = m[1];
    const c = t.match(/\/\*CHANGELOG\*\/(\[[\s\S]*?\])\/\*\/CHANGELOG\*\//);
    let log = [];
    try {
      log = c ? JSON.parse(c[1]) : [];
    } catch (e) {
      errNote(e, 55);
    }
    LATEST.news = log.filter(e => vNewer(e.v, APP_VERSION));
  } catch (e) {
    LATEST.err = e.message || 'offline';
  }
  LATEST.busy = false;
  redrawAbout();
}
function redrawAbout() {
  const b = optOv.querySelector('[data-o="latest"]');
  if (!b || optOv.hidden) return;
  const row = b.closest('.orow');
  if (!row) return;
  row.querySelector('small').innerHTML = latestTxt();
  b.disabled = LATEST.busy;
  b.textContent = LATEST.busy ? 'Checking…' : 'Check';
}
optOv.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-o="latest"]');
    if (!b) return;
    e.stopPropagation();
    if (!LATEST.busy) checkLatest();
  },
  true
);
// #endregion
// #region v3.73: summons play on top: hide enemy names and HP bars while a summon is…
/* v3.73: summons play on top: hide enemy names and HP bars while a summon is on screen */
hook(
  'summonIntro',
  'v3.70: v3.73: summons play on top: hide enemy names and…',
  si2 =>
    function (col) {
      stage.classList.add('summoning');
      return si2(col);
    }
);
{
  const dh9 = doHero;
  doHero = async function () {
    try {
      return await dh9.apply(this, arguments);
    } finally {
      stage.classList.remove('summoning');
    }
  };
}
hook(
  'startBattle',
  'v3.70: v3.73: summons play on top: hide enemy names and…',
  sb9 =>
    function (k) {
      stage.classList.remove('summoning');
      return sb9(k);
    }
);
// #endregion
// #region v3.76: counters, stoves, tables and other furniture are drawn in front of…
/* v3.76: counters, stoves, tables and other furniture are drawn in front of whoever stands just behind them */
const FG_TILES = 'αβγδεψθκζξη';
{
  layer('castleRender', 'any@7299', function (cr4) {
    cr4();
    if (!isWoodRoom() || !S.camOff) return;
    const { x: cx, y: cy } = S.camOff,
      done = new Set();
    const cover = (tx, ty) => {
      for (let dx = -1; dx <= 1; dx++) {
        const X = tx + dx,
          Y = ty + 1,
          k = X + ',' + Y;
        if (done.has(k)) continue;
        const c = CASTLE[Y] && CASTLE[Y][X];
        if (!c || !FG_TILES.includes(c)) continue;
        done.add(k);
        ctx.drawImage(ctex, X * CT, Y * CT, CT, CT, X * CT - cx, Y * CT - cy, CT, CT);
      }
    };
    cover(Math.floor(S.cpos.x / CT), Math.floor(S.cpos.y / CT));
  });
}
// #endregion
// #region v3.77: phones can throw away big off-screen canvases while the app is in the…
/* v3.77: phones can throw away big off-screen canvases while the app is in the background.
   When we come back, check the cached world, minimap and room textures and repaint any that came back blank. */
function texLost(cv) {
  try {
    if (!cv || !cv.width || !cv.height) return false;
    const d = cv.getContext('2d').getImageData(Math.min(1, cv.width - 1), Math.min(1, cv.height - 1), 1, 1).data;
    return d[3] === 0;
  } catch (e) {
    return false;
  }
}
function repaintLost() {
  try {
    let fixed = false;
    if (texLost(tex) || texLost(tex2) || texLost(worldMini)) {
      buildWorld();
      fixed = true;
    }
    if (S.scene === 'castle' && IM && texLost(ctex)) {
      drawCastleTex();
      fixed = true;
    }
    if (fixed && typeof renderMenu === 'function') renderMenu();
  } catch (e) {
    errNote(e, 56);
  }
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    repaintLost();
    setTimeout(repaintLost, 400);
  }
});
addEventListener('pageshow', () => setTimeout(repaintLost, 100));
addEventListener('focus', () => setTimeout(repaintLost, 100));
// #endregion
// #region v3.87: every menu sheet gets a small ✕ in its top-right corner that closes…
/* v3.87: every menu sheet gets a small ✕ in its top-right corner that closes everything and returns to the hero (town, dungeon or world map) */
const SHEET_SKIP = new Set(['titleOv', 'introOv', 'choiceOv', 'nameOv']);
function closeAllSheets(again) {
  if (typeof DUI !== 'undefined') DUI.remote = false;
  try {
    ffmBack = false;
  } catch (e) {
    errNote(e, 57);
  }
  for (let pass = 0; pass < 8; pass++) {
    const open = [...document.querySelectorAll('.sheet')].filter(x => !x.hidden && !SHEET_SKIP.has(x.id));
    if (!open.length) break;
    const sh = open[open.length - 1];
    const btn =
      sh.querySelector('#' + sh.id.replace(/Ov$/, '') + 'Close') ||
      sh.querySelector('#autoCancel') ||
      [...sh.querySelectorAll('button')].find(
        b => !b.classList.contains('sheetX') && /^(close|back ↩|leave shop|back to th)/i.test(b.textContent.trim())
      );
    if (btn && pass < 4) {
      btn.click();
    } else {
      closeSheet(sh);
    }
  }
  if (!again) setTimeout(() => closeAllSheets(true), 30);
  if (S.scene !== 'battle' && typeof renderMenu === 'function') renderMenu();
}
function ensureX(sh) {
  if (SHEET_SKIP.has(sh.id)) return;
  const host = sh.firstElementChild;
  if (!host || host.classList.contains('sheetX')) return;
  if (host.querySelector(':scope>.sheetX')) return;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'sheetX';
  b.setAttribute('aria-label', 'Close and return to the game');
  b.textContent = '✕';
  b.addEventListener('click', e => {
    e.stopPropagation();
    e.preventDefault();
    closeAllSheets();
  });
  host.classList.add('hasX');
  host.appendChild(b);
}
function watchSheet(sh) {
  if (sh.__xw) return;
  sh.__xw = 1;
  ensureX(sh);
  new MutationObserver(() => ensureX(sh)).observe(sh, { childList: true });
}
setTimeout(() => {
  for (const sh of document.querySelectorAll('.sheet')) watchSheet(sh);
}, 0);
hook(
  'openSheet',
  'v3.70: v3.87: every menu sheet gets a small ✕ in its…',
  os2 =>
    function (el, f) {
      watchSheet(el);
      ensureX(el);
      return os2(el, f);
    }
);
// #endregion
// #region v3.95: the rod and the line above the water draw on top of clouds and rain
/* v3.95: the rod and the line above the water draw on top of clouds and rain */
hook(
  'fishRender',
  'v3.70: v3.95: the rod and the line above the water draw…',
  fr9 =>
    function (dt) {
      fr9(dt);
      const F = S.fishing;
      if (!F) return;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W, FSURF + 1);
      ctx.clip();
      ctx.strokeStyle = '#7a5a34';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(211, FSURF - 14);
      ctx.lineTo(FTIP.x, FTIP.y);
      ctx.stroke();
      if (F.state !== 'aim' || F.landing) {
        const lx = F.state === 'aim' ? FTIP.x : F.lx,
          ly = F.state === 'aim' ? FTIP.y + 6 : F.ly;
        ctx.strokeStyle = F.tension > 70 ? '#ff8a8a' : 'rgba(240,240,240,.85)';
        ctx.beginPath();
        ctx.moveTo(FTIP.x, FTIP.y);
        const sag = F.state === 'fight' ? Math.max(0, 10 - F.tension / 8) : 8;
        ctx.quadraticCurveTo((FTIP.x + lx) / 2, Math.max(FTIP.y, (FTIP.y + ly) / 2 + sag), lx, ly);
        ctx.stroke();
      }
      ctx.restore();
    }
);
// #endregion
