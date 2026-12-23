/* ---------- v3.70: Hero's Diners ----------
   Monster cuts drop in battle, fish come from the basket, and crops/eggs/milk come from the homestead.
   Each town's diner keeps its own stock: you carry food in, or later hire runners who fetch it from the homestead larder. */
// #region CUTS: see ../data/1210-cuts.js
/* CUTS: see ../data/1210-cuts.js */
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
// #region RECIPES: see ../data/1200-recipes.js
/* RECIPES: see ../data/1200-recipes.js */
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
        coffee: 'any roasted coffee',
      }[s.slice(4)] || 'any ' + s.slice(4)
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
  'Tamsin',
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
  const out = [],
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
  let sold, used, short;
  ({ sold, used, short, runNote, runLost } = dinerDaySupplies(D, day, news, deliv, runLost, runNote));
  let wages;
  ({ wages, served, earned, cogs, rateSum, missed } = dinerDayService(
    t,
    D,
    T,
    news,
    served,
    missed,
    earned,
    cogs,
    rateSum,
    sold,
    used,
    short
  ));
  const top = dinerDayTally(D, served, missed, earned, cogs, rateSum, sold, wages);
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
/* part of dinerDay */
function dinerDaySupplies(D, day, news, deliv, runLost, runNote) {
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
  return { sold, used, short, runNote, runLost };
}
/* part of dinerDay */
function dinerDayService(t, D, T, news, served, missed, earned, cogs, rateSum, sold, used, short) {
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
  return { wages, served, earned, cogs, rateSum, missed };
}
/* part of dinerDay */
function dinerDayTally(D, served, missed, earned, cogs, rateSum, sold, wages) {
  const top = Object.entries(sold).sort((a, b) => b[1] - a[1])[0];
  const L = D.life;
  L.days++;
  L.served += served;
  L.missed += missed;
  L.sales += earned;
  L.cogs += cogs;
  L.wages += wages;
  L.rate += rateSum;
  return top;
}
// #endregion
