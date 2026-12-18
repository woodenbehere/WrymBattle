/* ---------- v3.138: Homestead ledger — Larder tab: supply and demand, flows in and out, projections ---------- */
LEDGER.splice(1, 0, ['larder', 'Larder']);
const FLOW_KEEP = 45,
  FLOW_AVG = 7,
  FLOW_PROJ = 14;
let lSel = null;
const LFOLD = new Set();
try {
  for (const k of JSON.parse(localStorage.getItem('lFold') || '[]')) LFOLD.add(k);
} catch (_) {
  errNote(_, 75);
}
function flowDay(d) {
  const F = farm(),
    FL = (F.flow = F.flow || {});
  if (F.flowStart == null) F.flowStart = d;
  const o = FL[d] || (FL[d] = { in: {}, run: {}, sold: {}, used: {} });
  const ks = Object.keys(FL)
    .map(Number)
    .sort((a, b) => a - b);
  while (ks.length > FLOW_KEEP) delete FL[ks.shift()];
  return o;
}
function flowAdd(d, kind, id, n) {
  if (!n || n <= 0) return;
  const o = flowDay(d)[kind];
  o[id] = (o[id] || 0) + n;
}
// #region anything that changed the larder outside the tracked paths (storing your…
/* anything that changed the larder outside the tracked paths (storing your pack, camp cooking...) is caught here */
function flowSync() {
  const F = farm(),
    now = homeStock(),
    last = F.lsnap,
    d = S.flags.day || 1;
  if (last) {
    for (const k of new Set([...Object.keys(now), ...Object.keys(last)])) {
      const dv = (now[k] || 0) - (last[k] || 0);
      if (dv > 0) flowAdd(d, 'in', k, dv);
      else if (dv < 0) flowAdd(d, 'used', k, -dv);
    }
  }
  F.lsnap = now;
}
function flowMark() {
  farm().lsnap = homeStock();
}
let flowInFarm = false;
hook(
  'farmDay',
  'v3.138: anything that changed the larder outside the…',
  fd =>
    function (d, last) {
      flowSync();
      flowInFarm = true;
      const a = homeStock();
      let r;
      try {
        r = fd(d, last);
      } finally {
        flowInFarm = false;
      }
      try {
        const b = homeStock();
        for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
          const dv = (b[k] || 0) - (a[k] || 0);
          if (dv > 0) flowAdd(d, 'in', k, dv);
          else if (dv < 0) flowAdd(d, 'used', k, -dv);
        }
        flowMark();
      } catch (e) {
        console.warn(e);
      }
      return r;
    }
);
hook(
  'takeHome',
  'v3.138: anything that changed the larder outside the…',
  th =>
    function (id, n) {
      if (flowInFarm) return th(id, n);
      flowSync();
      const g = th(id, n);
      if (g > 0) flowAdd(S.flags.day || 1, window.__runner ? 'run' : 'used', id, g);
      flowMark();
      return g;
    }
);
{
  const wrapS = fn =>
    function (...a) {
      flowSync();
      const b = homeStock(),
        r = fn.apply(this, a);
      try {
        const c = homeStock(),
          d = S.flags.day || 1;
        for (const k in b) {
          const dv = (b[k] || 0) - (c[k] || 0);
          if (dv > 0) flowAdd(d, 'sold', k, dv);
        }
        flowMark();
      } catch (e) {
        errNote(e, 76);
      }
      return r;
    };
  sellAll = wrapS(sellAll);
  sellOne = wrapS(sellOne);
}
// #endregion
// #region what the diners' kitchens used each day: the demand the homestead feeds
/* what the diners' kitchens used each day: the demand the homestead feeds */
function dinerDemand() {
  const o = {};
  for (const D of Object.values(dinersAll()))
    for (const L of D.log || []) {
      if (!L || L.day == null) continue;
      const q = (o[L.day] = o[L.day] || {});
      for (const [k, v] of Object.entries(L.used || {})) q[k] = (q[k] || 0) + v;
    }
  return o;
}
function larderModel() {
  flowSync();
  const F = farm(),
    FL = F.flow || {},
    d = S.flags.day || 1,
    st = homeStock(),
    dem = dinerDemand();
  const start = F.flowStart != null ? F.flowStart : d,
    nAvg = Math.max(1, Math.min(FLOW_AVG, d - start + 1)),
    avgDays = [];
  for (let k = d - nAvg + 1; k <= d; k++) avgDays.push(k);
  const ids = new Set(Object.keys(st));
  for (const k of avgDays) {
    const r = FL[k];
    if (r) for (const t of ['in', 'run', 'sold', 'used']) Object.keys(r[t]).forEach(x => ids.add(x));
    Object.keys(dem[k] || {}).forEach(x => ids.add(x));
  }
  const sum = (k, t, id) => {
      const r = FL[k];
      return (r && r[t][id]) || 0;
    },
    items = {};
  for (const id of ids) {
    if (!isFood(id)) continue;
    let i = 0,
      o = 0,
      dm = 0,
      run = 0;
    for (const k of avgDays) {
      i += sum(k, 'in', id);
      run += sum(k, 'run', id);
      o += sum(k, 'run', id) + sum(k, 'sold', id) + sum(k, 'used', id);
      dm += (dem[k] && dem[k][id]) || 0;
    }
    const it = { id, have: st[id] || 0, inD: i / nAvg, outD: o / nAvg, runD: run / nAvg, demD: dm / nAvg };
    it.net = it.inD - it.outD;
    it.cover = it.net < 0 ? it.have / -it.net : Infinity;
    items[id] = it;
  }
  return { d, start, nAvg, items, FL, dem, st };
}
function flowSeries(M, id, days) {
  const FL = M.FL,
    tot = (r, t) =>
      id
        ? (r && r[t][id]) || 0
        : r
          ? Object.entries(r[t])
              .filter(([k]) => isFood(k))
              .reduce((a, [, v]) => a + v, 0)
          : 0;
  const ins = [],
    outs = [],
    dems = [];
  for (const k of days) {
    const r = FL[k];
    ins.push(k < M.start ? null : tot(r, 'in'));
    outs.push(k < M.start ? null : tot(r, 'run') + tot(r, 'sold') + tot(r, 'used'));
    const q = M.dem[k] || {};
    dems.push(id ? q[id] || 0 : Object.values(q).reduce((a, b) => a + b, 0));
  }
  /* stock at the end of each day, worked back from what is on the shelf now */
  const stock = new Array(days.length).fill(null);
  let s = id
    ? M.st[id] || 0
    : Object.entries(M.st)
        .filter(([k]) => isFood(k))
        .reduce((a, [, v]) => a + v, 0);
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i] < M.start - 1) break;
    stock[i] = Math.max(0, Math.round(s));
    if (ins[i] != null) s = s - ins[i] + outs[i];
  }
  return { ins, outs, dems, stock };
}
function larderCharts(M, id) {
  const d = M.d,
    past = [];
  for (let k = d - 20; k <= d; k++) if (k >= 1) past.push(k);
  const S2 = flowSeries(M, id, past),
    lab = past.map(k => String(k));
  const it = id ? M.items[id] : null,
    inD = id ? (it ? it.inD : 0) : Object.values(M.items).reduce((a, x) => a + x.inD, 0),
    outD = id ? (it ? it.outD : 0) : Object.values(M.items).reduce((a, x) => a + x.outD, 0);
  let h = hsChart(
    [
      { n: 'Coming in', c: '#6ad86a', v: S2.ins },
      { n: 'Going out', c: '#f07a6a', v: S2.outs },
      { n: 'Diner demand', c: '#ffd34a', v: S2.dems, dash: 1 },
    ],
    lab,
    { title: `${id ? esc(foodName(id)) : 'All food'}: in vs. out, last ${past.length} days`, legend: 1 }
  );
  /* stock now and a projection at the recent pace */
  const fut = [];
  for (let k = 1; k <= FLOW_PROJ; k++) fut.push(d + k);
  let s = S2.stock[S2.stock.length - 1] || 0;
  const proj = [...S2.stock.map((v, i) => (i === S2.stock.length - 1 ? v : null))];
  if (id) {
    for (const k of fut) {
      s = Math.max(0, s + inD - outD);
      proj.push(Math.round(s));
    }
  } else {
    const cur = {};
    for (const x of Object.values(M.items)) cur[x.id] = x.have;
    for (const k of fut) {
      let t = 0;
      for (const x of Object.values(M.items)) {
        cur[x.id] = Math.max(0, cur[x.id] + x.inD - x.outD);
        t += cur[x.id];
      }
      proj.push(Math.round(t));
    }
  }
  h += hsChart(
    [
      { n: 'On the shelf', c: '#5aa8f0', v: [...S2.stock, ...fut.map(() => null)] },
      { n: `Projected (${FLOW_PROJ} days)`, c: '#b08af0', v: proj, dash: 1 },
    ],
    [...lab, ...fut.map(String)],
    { title: 'Stock on hand and projection', legend: 1 }
  );
  return h;
}
const lfmt = v => (v >= 10 ? Math.round(v) : Math.round(v * 10) / 10);
function coverTag(x) {
  if (!x.have && (x.demD || x.outD)) return '<span class="lout">out</span>';
  if (x.net >= 0) return x.have || x.inD ? '<span class="lok">steady</span>' : '';
  const c = x.cover;
  return `<span class="${c < 3 ? 'lout' : c < 7 ? 'llow' : 'lok'}">${c < 1 ? 'out tomorrow' : Math.floor(c) + 'd left'}</span>`;
}
function drawLarderTab() {
  const M = larderModel(),
    items = Object.values(M.items);
  let h = '';
  if (!items.length)
    return '<p class="tip">The larder is empty. Harvests, eggs, milk and pond catches land here each morning.</p>';
  const tIn = items.reduce((a, x) => a + x.inD, 0),
    tOut = items.reduce((a, x) => a + x.outD, 0),
    tDem = items.reduce((a, x) => a + x.demD, 0),
    tHave = items.reduce((a, x) => a + x.have, 0),
    short = items.filter(x => x.net < 0 && x.cover < 7).sort((a, b) => a.cover - b.cover);
  if (lSel && !M.items[lSel]) lSel = null;
  if (lSel) {
    const x = M.items[lSel];
    h +=
      `<div class="lselh"><b>${esc(foodName(lSel))}</b><button type="button" class="ffm-cmd lback" data-lsel="">◀ All food</button></div>` +
      '<div class="slist">' +
      hRow('On the shelf', `${x.have} · worth ${fmtG(x.have * foodValue(lSel))}`) +
      hRow('Coming in', `+${lfmt(x.inD)} a day`) +
      hRow('Going out', `−${lfmt(x.outD)} a day${x.runD ? ` (${lfmt(x.runD)} to runners)` : ''}`) +
      hRow('Diner demand', `${lfmt(x.demD)} a day`) +
      hRow('Net', `${x.net >= 0 ? '+' : ''}${lfmt(x.net)} a day · ${coverTag(x)}`) +
      '</div>' +
      larderCharts(M, lSel);
  } else {
    h +=
      hSec(`Supply and demand · ${M.nAvg}-day average`) +
      '<div class="slist">' +
      hRow('On the shelf', `${tHave} items · worth ${fmtG(items.reduce((a, x) => a + x.have * foodValue(x.id), 0))}`) +
      hRow('Coming in', `+${lfmt(tIn)} a day`) +
      hRow('Going out', `−${lfmt(tOut)} a day`) +
      hRow('Diner demand', `${lfmt(tDem)} a day`) +
      hRow('Net', `${tIn - tOut >= 0 ? '+' : ''}${lfmt(tIn - tOut)} a day`) +
      (short.length
        ? hRow(
            'Running short',
            short
              .slice(0, 4)
              .map(x => `${esc(foodName(x.id))} ${coverTag(x)}`)
              .join(' · ')
          )
        : '') +
      '</div>' +
      larderCharts(M, null);
  }
  /* contents, grouped by type and alphabetical */
  const cats = [...new Set(items.map(x => foodCat(x.id)))].sort(
    (a, b) => ((LCAT_ORDER.indexOf(a) + 99) % 99) - ((LCAT_ORDER.indexOf(b) + 99) % 99) || a.localeCompare(b)
  );
  h += hSec('Contents · tap an item for its charts');
  for (const c of cats) {
    const L = items.filter(x => foodCat(x.id) === c).sort((a, b) => foodName(a.id).localeCompare(foodName(b.id))),
      n = L.reduce((a, x) => a + x.have, 0),
      net = L.reduce((a, x) => a + x.net, 0),
      low = L.filter(x => x.net < 0 && x.cover < 7).length;
    h +=
      `<details class="repsec lcat" data-lc="${c}"${LFOLD.has(c) ? '' : ' open'}><summary><span class="lab">${esc(LCAT_NAME[c] || c)}</span><span class="repcnt">${n} · ${net >= 0 ? '+' : '−'}${lfmt(Math.abs(net))}/day${low ? ` · <span class="llow">${low} low</span>` : ''}</span></summary><div class="slist">` +
      L.map(
        x =>
          `<button type="button" class="srow jrow lrow${x.id === lSel ? ' lon' : ''}" data-lsel="${x.id}"><div class="sinfo"><b>${esc(foodName(x.id))}</b><small>+${lfmt(x.inD)} in · −${lfmt(x.outD)} out${x.demD ? ` · ${lfmt(x.demD)} demand` : ''} /day</small></div><div class="sbuy"><span class="own">×${x.have} ${coverTag(x)}</span></div></button>`
      ).join('') +
      '</div></details>';
  }
  return h;
}
hook(
  'drawLedger',
  'v3.138: what the diners’ kitchens used each day: the…',
  dl =>
    function () {
      dl();
      if (lTab !== 'larder') return;
      try {
        $('lBody').innerHTML = drawLarderTab();
      } catch (e) {
        console.warn(e);
        $('lBody').innerHTML = '<p class="tip">Larder records are unavailable.</p>';
      }
    }
);
lOv.addEventListener('click', e => {
  const b = e.target.closest('[data-lsel]');
  if (!b) return;
  lSel = b.dataset.lsel || null;
  drawLedger();
  $('lBody').scrollTop = 0;
});
lOv.addEventListener(
  'toggle',
  e => {
    const d = e.target;
    if (!d.classList || !d.classList.contains('lcat')) return;
    if (d.open) LFOLD.delete(d.dataset.lc);
    else LFOLD.add(d.dataset.lc);
    try {
      localStorage.setItem('lFold', JSON.stringify([...LFOLD]));
    } catch (_) {
      errNote(_, 77);
    }
  },
  true
);

// #endregion
// #region v3.138.2: who is asking for what: diner demand broken down by diner and by item
/* v3.138.2: who is asking for what: diner demand broken down by diner and by item */
const DD_COL = ['#ffd34a', '#5aa8f0', '#f08ac0', '#6ad86a', '#f0a040', '#b08af0', '#7ae0d0', '#e05a5a'];
function demandByDiner() {
  const o = {},
    A = dinersAll();
  for (const t of Object.keys(DINER_TOWNS)) {
    const D = A[t];
    if (!D || !D.log || !D.log.length) continue;
    const q = {};
    for (const L of D.log) {
      if (!L || L.day == null) continue;
      const u = { ...(L.used || {}) };
      for (const [k, v] of Object.entries(L.short || {})) u[k] = (u[k] || 0) + v;
      q[L.day] = u;
    }
    o[t] = q;
  }
  return o;
}
const ddName = k => (k.startsWith('any:') ? `Any ${(LCAT_NAME[k.slice(4)] || k.slice(4)).toLowerCase()}` : foodName(k));
const ddHome = (M, k) =>
  k.startsWith('any:')
    ? Object.entries(M.st)
        .filter(([i]) => fits(k, i))
        .reduce((a, [, v]) => a + v, 0)
    : M.st[k] || 0;
function demandBreakdown(M, id) {
  const B = demandByDiner(),
    ts = Object.keys(B);
  if (!ts.length)
    return (
      hSec('Diner demand breakdown') +
      '<p class="tip">No diner records yet. Once a diner is open, its kitchen use shows here.</p>'
    );
  const d = M.d,
    days = [];
  for (let k = d - 13; k <= d; k++) if (k >= 1) days.push(k);
  const nm = t => ((MAPS[t] && MAPS[t].name) || t).replace(/ Village$/, '');
  const ser = ts.map((t, i) => ({
    n: nm(t),
    c: DD_COL[i % DD_COL.length],
    v: days.map(k => {
      const u = B[t][k];
      if (!u) return null;
      return id ? u[id] || 0 : Object.values(u).reduce((a, b) => a + b, 0);
    }),
  }));
  let h =
    hSec(id ? `Who needs ${esc(foodName(id))}` : 'Diner demand breakdown') +
    hsChart(ser, days.map(String), {
      title: `${id ? esc(foodName(id)) + ' needed' : 'Ingredients needed'} per diner, last ${days.length} days`,
      legend: 1,
    });
  /* average per day over the last 7 days of each diner's records, item by item */
  const avg = {};
  for (const t of ts) {
    const ks = Object.keys(B[t])
        .map(Number)
        .filter(k => k > d - 7 && k <= d),
      n = Math.max(1, ks.length),
      a = {};
    for (const k of ks) for (const [i2, v] of Object.entries(B[t][k])) a[i2] = (a[i2] || 0) + v / n;
    avg[t] = a;
  }
  if (id) {
    h +=
      '<div class="slist">' +
      ts
        .map(t =>
          hRow(nm(t), `${lfmt(avg[t][id] || 0)} a day · ${(dinersAll()[t].stock || {})[id] || 0} in its kitchen`)
        )
        .join('') +
      '</div>';
    return h;
  }
  const all = [...new Set(ts.flatMap(t => Object.keys(avg[t])))].sort((a, b) => ddName(a).localeCompare(ddName(b))),
    ic = {};
  all.forEach((k, i) => (ic[k] = HS_COL.concat(DD_COL)[i % 14]));
  h +=
    hSec('What each diner needs · per day, 7-day average') +
    '<p class="tip">Needed = what the kitchen cooked with, plus what it lacked for meals it had to turn away.</p>';
  for (const t of ts) {
    const a = avg[t],
      L = Object.entries(a)
        .filter(([, v]) => v > 0)
        .sort((x, y) => y[1] - x[1]),
      tot = L.reduce((s, [, v]) => s + v, 0),
      D = dinersAll()[t];
    h +=
      `<div class="ddblk"><div class="ddhd"><b>${esc(nm(t))}</b><span>${lfmt(tot)} a day</span></div>` +
      (tot
        ? `<div class="ddbar">${L.map(([k, v]) => `<i style="width:${((v / tot) * 100).toFixed(1)}%;background:${ic[k]}" title="${esc(ddName(k))}"></i>`).join('')}</div>` +
          `<div class="ddls">${L.map(([k, v]) => {
            const home = ddHome(M, k),
              kit = k.startsWith('any:')
                ? Object.entries(D.stock || {})
                    .filter(([i]) => fits(k, i))
                    .reduce((a, [, x]) => a + x, 0)
                : (D.stock || {})[k] || 0,
              cls = home >= v * 3 ? 'lok' : home > 0 ? 'llow' : 'lout';
            return `<button type="button" class="ddit"${k.startsWith('any:') ? '' : ` data-lsel="${k}"`}><i style="background:${ic[k]}"></i><span>${esc(ddName(k))}</span><b>${lfmt(v)}/day</b><small>kitchen ${kit} · <span class="${cls}">home ${home}</span></small></button>`;
          }).join('')}</div>`
        : '<p class="tip">Nothing used this week.</p>') +
      '</div>';
  }
  return h;
}
hook(
  'drawLarderTab',
  'v3.138: v3.138.2: who is asking for what: diner demand…',
  dlt =>
    function () {
      const h = dlt();
      try {
        const M = larderModel();
        if (!Object.keys(M.items).length && !Object.keys(demandByDiner()).length) return h;
        const ix = h.indexOf('<p class="lab">Contents');
        const add = demandBreakdown(M, lSel);
        return ix < 0 ? h + add : h.slice(0, ix) + add + h.slice(ix);
      } catch (e) {
        console.warn(e);
        return h;
      }
    }
);
// #endregion

