/* ---------- v3.136: homestead books — income statement, cash flow and balance sheet, like the diners ---------- */
function finBook() {
  const F = farm();
  if (!F.fin) F.fin = { start: S.flags.day || 1, all: {}, d: {} };
  return F.fin;
}
function finRec(type, g) {
  if (!g || !S.flags.farm) return;
  const B = finBook(),
    d = S.flags.day || 1,
    D = B.d[d] || (B.d[d] = {});
  D[type] = (D[type] || 0) + g;
  B.all[type] = (B.all[type] || 0) + g;
  const ks = Object.keys(B.d)
    .map(Number)
    .sort((a, b) => a - b);
  while (ks.length > 60) delete B.d[ks.shift()];
}
const finCat = k =>
  CROPS[k]
    ? 'crops'
    : ['egg', 'milk', 'wool'].includes(k)
      ? 'animal'
      : FRUITS[k] || k === 'grape' || k === 'honey'
        ? 'orchard'
        : ['ale', 'wine', 'mead', 'cider'].includes(k)
          ? 'drinks'
          : k.startsWith('m_') || FISHD[k]
            ? 'meat'
            : 'other';
// #region sales: whatever leaves the crates through selling
/* sales: whatever leaves the crates through selling */
{
  const wrapSell = fn =>
    function (...a) {
      const F = farm(),
        before = { ...F.crates },
        r = fn.apply(this, a);
      for (const k in before) {
        const q = (before[k] || 0) - (F.crates[k] || 0);
        if (q > 0) finRec('sale:' + finCat(k), q * goodPrice(k));
      }
      return r;
    };
  sellAll = wrapSell(sellAll);
  sellOne = wrapSell(sellOne);
}
// #endregion
// #region food the runners take from the homestead for the diners, at market value
/* food the runners take from the homestead for the diners, at market value */
hook(
  'dinerDay',
  'v3.136: food the runners take from the homestead for…',
  dd9 =>
    function (...a) {
      window.__runner = true;
      try {
        return dd9.apply(this, a);
      } finally {
        window.__runner = false;
      }
    }
);
hook(
  'takeHome',
  'v3.136: food the runners take from the homestead for…',
  th9 =>
    function (id, n) {
      const g = th9(id, n);
      if (window.__runner && g > 0) finRec('sup', g * foodValue(id));
      return g;
    }
);
hook(
  'harpyBuy',
  'v3.136: food the runners take from the homestead for…',
  hb9 =>
    function () {
      const ok = hb9();
      if (ok) finRec('ani', HARP_PAIR);
      return ok;
    }
);
// #endregion
// #region purchases from Bobby's menu: measure the gold that changed hands on each tap
/* purchases from Bobby's menu: measure the gold that changed hands on each tap */
setTimeout(() => {
  fOv.addEventListener(
    'click',
    e => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      const ds = b.dataset;
      if (ds.sellk || ds.sellall || ds.harp || ds.ft) return;
      const type = ds.seed
        ? 'seed'
        : ds.sellani
          ? 'aniSell'
          : ds.ani || ds.rab
            ? 'ani'
            : ds.bld
              ? 'bld'
              : ds.orch || ds.vine || ds.hive
                ? 'plant'
                : null;
      if (!type) return;
      const g0 = S.gil;
      setTimeout(() => {
        const dg = S.gil - g0;
        if (type === 'aniSell' && dg > 0) finRec('aniSell', dg);
        else if (dg < 0) finRec(type, -dg);
      }, 0);
    },
    true
  );
}, 0);
function finPeriod(days) {
  const B = finBook(),
    d = S.flags.day || 1,
    o = {};
  for (const [k, v] of Object.entries(B.d))
    if (+k > d - days) for (const [t, g] of Object.entries(v)) o[t] = (o[t] || 0) + g;
  return o;
}
function finReport() {
  const F = farm(),
    B = finBook(),
    d = S.flags.day || 1,
    w = finPeriod(7),
    L = B.all,
    g = (o, k) => o[k] || 0;
  const SALES = [
    ['crops', 'Crops'],
    ['animal', 'Eggs, milk and wool'],
    ['orchard', 'Fruit, grapes and honey'],
    ['drinks', 'Ale, wine, mead and cider'],
    ['meat', 'Meat and fish'],
    ['other', 'Other goods'],
  ];
  const sales = o => SALES.reduce((a, [k]) => a + g(o, 'sale:' + k), 0) + g(o, 'aniSell'),
    rev = o => sales(o) + g(o, 'sup'),
    ni = o => rev(o) - g(o, 'seed'),
    mg = o => (rev(o) ? Math.round((ni(o) / rev(o)) * 100) : 0);
  let h = `<p class="tip">The homestead’s books started on day ${B.start}${B.start === d ? ' (today)' : ''}. Buildings, animals and trees you bought before then still count on the balance sheet.</p>`;
  const days = [];
  for (let i = 13; i >= 0; i--) {
    const dd = d - i;
    if (dd < B.start || dd < 1) continue;
    const o = B.d[dd] || {};
    days.push({ dd, v: rev(o) - g(o, 'seed') });
  }
  const mx = Math.max(1, ...days.map(x => Math.abs(x.v)));
  if (days.some(x => x.v))
    h +=
      `<p class="lab">Daily income (last 14 days)</p><div class="rbars">` +
      days
        .map(
          x =>
            `<div class="rbar"><span>Day ${x.dd}</span><i style="width:${Math.max(2, Math.round((Math.abs(x.v) / mx) * 100))}%;background:${x.v >= 0 ? '#5ab04a' : '#c8402a'}"></i><b>${sg(x.v)}</b></div>`
        )
        .join('') +
      '</div>';
  const y = B.d[d - 1] || {};
  h +=
    `<p class="lab">Income statement</p>` +
    rTable(
      ['', 'Yesterday', 'Last 7 days', 'All time'],
      [
        ...SALES.filter(([k]) => g(w, 'sale:' + k) || g(L, 'sale:' + k)).map(([k, n]) => ({
          c: [n + ' sold', fmtG(g(y, 'sale:' + k)), fmtG(g(w, 'sale:' + k)), fmtG(g(L, 'sale:' + k))],
        })),
        ...(g(L, 'aniSell')
          ? [{ c: ['Animals sold back', fmtG(g(y, 'aniSell')), fmtG(g(w, 'aniSell')), fmtG(g(L, 'aniSell'))] }]
          : []),
        { cls: 'sub', c: ['Sales', fmtG(sales(y)), fmtG(sales(w)), fmtG(sales(L))] },
        { c: ['Supplied to your diners (market value)', fmtG(g(y, 'sup')), fmtG(g(w, 'sup')), fmtG(g(L, 'sup'))] },
        { cls: 'sub', c: ['Total revenue', fmtG(rev(y)), fmtG(rev(w)), fmtG(rev(L))] },
        { c: ['Seeds', sg(-g(y, 'seed')), sg(-g(w, 'seed')), sg(-g(L, 'seed'))] },
        { cls: 'tot', c: ['Net income', sg(ni(y)), sg(ni(w)), sg(ni(L))] },
        { c: ['Margin', mg(y) + '%', mg(w) + '%', mg(L) + '%'] },
      ]
    );
  const capex = g(L, 'ani') + g(L, 'bld') + g(L, 'plant');
  h +=
    `<p class="lab">Cash flow (since day ${B.start})</p>` +
    rTable(
      ['', 'Gold'],
      [
        { c: ['Sales paid to you', fmtG(sales(L) - g(L, 'aniSell'))] },
        { c: ['Animals sold back', fmtG(g(L, 'aniSell'))] },
        { c: ['Seeds bought', sg(-g(L, 'seed'))] },
        { cls: 'sub', c: ['Cash from farming', sg(sales(L) - g(L, 'seed'))] },
        { c: ['Animals bought', sg(-g(L, 'ani'))] },
        { c: ['Buildings and land', sg(-g(L, 'bld'))] },
        { c: ['Trees, vines and hives', sg(-g(L, 'plant'))] },
        { cls: 'sub', c: ['Cash invested', sg(-capex)] },
        { cls: 'tot', c: ['Net cash to you', sg(sales(L) - g(L, 'seed') - capex)] },
        { c: ['Food sent to diners (no cash)', fmtG(g(L, 'sup'))] },
      ]
    );
  const A = F.animals,
    Bt = F.built,
    crates = Object.entries(F.crates).reduce((a, [k, q]) => a + (q || 0) * goodPrice(k), 0),
    lard = Object.entries(larder()).reduce((a, [k, q]) => a + (q || 0) * foodValue(k), 0);
  const live =
    (A.chicken || 0) * ANIMALS.chicken.cost +
    (A.cow || 0) * ANIMALS.cow.cost +
    (A.sheep || 0) * ANIMALS.sheep.cost +
    (((F.rabbits || {}).n || 0) * RAB_PAIR) / 2 +
    (((F.harpies || {}).n || 0) * HARP_PAIR) / 2;
  const fish = ponds().reduce(
    (a, p) => a + (p.fish ? (p.n || 0) * (FISHD[p.fish].price || 20) + (p.frogs || 0) * foodValue('m_frog') : 0),
    0
  );
  const blds = Object.entries(BUILD)
      .filter(([k]) => Bt[k])
      .reduce((a, [, b]) => a + b.cost, 0),
    pl =
      Object.keys(F.orch || {}).length * TREE_COST +
      Object.keys(F.vines || {}).length * VINE_COST +
      Object.keys(F.hives || {}).length * HIVE_COST;
  const tot = crates + lard + live + fish + blds + pl,
    putIn = g(L, 'seed') + capex,
    out = sales(L),
    sup = g(L, 'sup');
  h +=
    `<p class="lab">Balance sheet (today)</p>` +
    rTable(
      ['', 'Gold'],
      [
        { c: ['Goods in the shipping crates', fmtG(crates)] },
        { c: ['Food in the larder', fmtG(lard)] },
        { c: ['Livestock (at cost)', fmtG(live)] },
        { c: ['Fish and frogs in the ponds', fmtG(fish)] },
        { c: ['Buildings and land (at cost)', fmtG(blds)] },
        { c: ['Trees, vines and hives (at cost)', fmtG(pl)] },
        { cls: 'tot', c: ['Total assets', fmtG(tot)] },
        { c: ['No debts', '—'] },
        { c: [`Gold you put in since day ${B.start}`, fmtG(putIn)] },
        { c: ['Gold you took out (sales)', sg(-out)] },
        { c: ['Food sent to your diners', sg(-sup)] },
        { cls: 'sub', c: ['Value built up before the books, and kept from farming', sg(tot - putIn + out + sup)] },
        { cls: 'tot', c: ['Total equity', fmtG(tot)] },
      ]
    );
  h +=
    '<p class="tip">Revenue counts what you sell plus the food your runners carry to the diners, valued at what Bobby would pay. Buildings, animals and trees are investments, so they show on the balance sheet at what they cost rather than as expenses.</p>';
  return h;
}

// #endregion
// #region v3.137.2: the day and season on one line, just above the sky window
/* v3.137.2: the day and season on one line, just above the sky window */
const skyDay = document.createElement('div');
skyDay.id = 'skyDay';
skyDay.setAttribute('aria-live', 'off');
stage.appendChild(skyDay);
let skyDayT = 0,
  skyDayK = '';
hook(
  'drawSkyHud',
  'v3.136: v3.137.2: the day and season on one line, just…',
  dsh =>
    function () {
      dsh();
      skyDayT = performance.now();
      try {
        const r = cv.getBoundingClientRect(),
          sr = stage.getBoundingClientRect(),
          k = r.width / W,
          d = S.flags.day || 1,
          txt = `<b>Day ${d}</b> · ${season()} ${((d - 1) % 45) + 1}/45 · Year ${Math.floor((d - 1) / 180) + 1}`,
          key = txt + k.toFixed(2) + r.left + r.top;
        if (key !== skyDayK) {
          skyDayK = key;
          skyDay.innerHTML = txt;
          skyDay.style.left = Math.round(r.left - sr.left + 4 * k) + 'px';
          skyDay.style.top = Math.round(r.top - sr.top + 3 * k) + 'px';
          skyDay.style.height = Math.round(8.5 * k) + 'px';
          skyDay.style.fontSize = Math.max(9, Math.round(5.2 * k)) + 'px';
        }
        skyDay.classList.toggle('on', ![...document.querySelectorAll('.sheet')].some(x => !x.hidden) && !S.over);
      } catch (e) {
        errNote(e, 74);
      }
    }
);
setInterval(() => {
  if (performance.now() - skyDayT > 300) skyDay.classList.remove('on');
}, 250);
// #endregion
