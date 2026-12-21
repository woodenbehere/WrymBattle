/* v3.93: consolidated statements for the whole Hero's Diner business */
function dinerAllReport() {
  const A = Object.entries(dinersAll());
  if (!A.length) return '<p class="tip">No diners open yet.</p>';
  let { sum, W, T, np7, np, h } = dinerAllReportWeek(A);
  h = dinerAllReportBalance(A, sum, W, T, np7, np, h);
  return h;
}
/* part of dinerAllReport */
function dinerAllReportWeek(A) {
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
  return { sum, W, T, np7, np, h };
}
/* part of dinerAllReport */
function dinerAllReportBalance(A, sum, W, T, np7, np, h) {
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
  const { t, D, T, st, tasteTxt } = drawDinerHeader();
  if (DUI.tab === 'over') {
    h = drawDinerOver(msg, h, D, tasteTxt);
  } else if (DUI.tab === 'report') {
    msg.textContent = DUI.note || 'How this diner is doing. Ratings are what customers gave each plate (1–5 stars).';
    h = dinerReport(t, D);
  } else if (DUI.tab === 'menu') {
    h = drawDinerMenu(msg, h, t, D, T, st, tasteTxt);
  } else if (DUI.tab === 'stock') {
    h = drawDinerStock(msg, h, D);
  } else if (DUI.tab === 'inv') {
    msg.textContent =
      DUI.note ||
      'Ingredients for the dishes on the menu now: what’s in this diner’s kitchen, at the homestead, and in your pack.';
    h = dinerInv(t, D);
  } else if (DUI.tab === 'staff') {
    h = drawDinerStaff(msg, h, t, D);
  } else if (DUI.tab === 'up') {
    h = drawDinerUp(msg, h, D, st);
  }
  $('dList').innerHTML = h;
  $('dBtns').innerHTML = '<button class="btn" type="button" id="dClose">Back ↩</button>';
  $('dClose').onclick = closeDiner;
}
/* part of drawDiner */
function drawDinerHeader() {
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
  return { t, D, T, st, tasteTxt };
}
/* part of drawDiner */
function drawDinerOver(msg, h, D, tasteTxt) {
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
  return h;
}
/* part of drawDiner */
function drawDinerMenu(msg, h, t, D, T, st, tasteTxt) {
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
  return h;
}
/* part of drawDiner */
function drawDinerStock(msg, h, D) {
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
    dRow('Stock everything the menu uses', 'From your pack', dBtn('Stock', 'putmenu', !Object.keys(C).some(need))) + h;
  return h;
}
/* part of drawDiner */
function drawDinerStaff(msg, h, t, D) {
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
  return h;
}
/* part of drawDiner */
function drawDinerUp(msg, h, D, st) {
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
  return h;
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
// #region tiles: chalkboard menu and the till
/* tiles: chalkboard menu and the till */
/* (v3.70) a diner's chalkboard menu and till, on the floor — one of the extra tiles (EXTRA_TILES); PASS if the tile isn't one of these */
function dinerBoardTiles(t, tx, ty, f, ch, below) {
  if (!(IM && IM.dinerTown) || !'χψ'.includes(t)) return PASS;
  below('u');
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
