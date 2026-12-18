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
// #region v3.140: honeybees buzz around the hives and out over the wildflowers…
/* v3.140: honeybees buzz around the hives and out over the wildflowers whenever the hives are working (not in Winter, not at night, not in the rain) */
function beesOut() {
  try {
    return season() !== 'Winter' && !isNight() && !wxRainy();
  } catch (e) {
    return false;
  }
}
// #endregion
// #region v3.144.1: how far out the bees roam: 1 in daylight; through dusk they head…
/* v3.144.1: how far out the bees roam: 1 in daylight; through dusk they head home, and at dawn they come back out */
function beeRoam() {
  try {
    return Math.max(0, 1 - nightAmt() / 0.75);
  } catch (e) {
    return 1;
  }
}
{
  layer('castleRender', 'castle@8921', function (crB) {
    crB();
    if (S.scene !== 'castle' || !S.camOff || !IM || IM.id !== 'farm' || !beesOut()) return;
    const F = farm(),
      Hv = F.hives || {};
    const ks = Object.keys(Hv).filter(k => Hv[k]);
    if (!ks.length) return;
    const cx = S.camOff.x,
      cy = S.camOff.y,
      t = performance.now() / 1000;
    ks.forEach((k, hi) => {
      const [hx, hy] = k.split(',').map(Number),
        ox = hx * CT + 8,
        oy = hy * CT + 6;
      const roam = beeRoam(),
        ex = hx * CT + 7,
        ey = hy * CT + 9;
      for (let b = 0; b < 5; b++) {
        const sd = hi * 7 + b * 3.1,
          sp = 0.5 + ((sd * 0.37) % 1) * 0.5,
          ph = t * sp + sd,
          /* each bee has its own bedtime: as the light goes it pulls in toward the hive door, then slips inside */
          th = 0.08 + b * 0.07,
          s = Math.min(1, (roam - th) / (0.75 - th));
        if (s <= 0) continue;
        const e2 = s * s * (3 - 2 * s),
          /* each bee loops out to the flowers and back on its own lazy figure-eight */
          R = 8 + ((sd * 1.7) % 1) * 22,
          x0 = ox + Math.sin(ph) * R + Math.sin(t * 9 + sd) * 1.2,
          y0 = oy + Math.sin(ph * 2) * R * 0.45 - 4 + Math.cos(t * 11 + sd) * 1,
          x = ex + (x0 - ex) * e2,
          y = ey + (y0 - ey) * e2;
        const sx = Math.round(x - cx),
          sy = Math.round(y - cy);
        if (sx < -4 || sy < -4 || sx > W * 3 || sy > H * 3) continue;
        const fr = Math.cos(ph) > 0,
          flap = (t * 24 + sd) % 1 < 0.5;
        ctx.fillStyle = 'rgba(0,0,0,.2)';
        ctx.fillRect(sx, sy + 6, 3, 1);
        ctx.fillStyle = '#1a1008';
        ctx.fillRect(sx - 1, sy, 5, 3);
        ctx.fillStyle = '#f8c818';
        ctx.fillRect(sx, sy, 3, 2);
        ctx.fillStyle = '#2a1a08';
        ctx.fillRect(sx + 1, sy, 1, 2);
        ctx.fillRect(fr ? sx + 3 : sx - 1, sy, 1, 2);
        ctx.fillStyle = flap ? 'rgba(255,255,255,.95)' : 'rgba(220,235,255,.6)';
        if (flap) {
          ctx.fillRect(sx, sy - 2, 1, 2);
          ctx.fillRect(sx + 2, sy - 2, 1, 2);
        } else {
          ctx.fillRect(sx - 1, sy - 1, 2, 1);
          ctx.fillRect(sx + 2, sy - 1, 2, 1);
        }
      }
    });
  });
}

// #endregion
// #region v3.144: the rabbitry sign is where you run the rabbitry: breeders kept,…
/* v3.144: the rabbitry sign is where you run the rabbitry: breeders kept, sending extras, buying pairs */
function rabSign() {
  const R = rabbits(),
    k = rabKeep(),
    can = S.gil >= RAB_PAIR && R.n < RAB_CAP - 1;
  return askChoice(
    `Rabbitry · ${R.n} of ${RAB_CAP} rabbits · keeping ${k} breeders.${R.auto ? ` Each morning anything over ${k} goes to the larder as Hare Haunch, about ${Math.floor(k * 0.5)} a day once the hutches hold ${k}.` : ' Extras are staying in the hutches.'}${R.got ? ` ${R.got} sent so far.` : ''}`,
    [
      `Keep more breeders (+2 → ${Math.min(RAB_KEEP_MAX, k + 2)})`,
      `Keep more breeders (+10 → ${Math.min(RAB_KEEP_MAX, k + 10)})`,
      `Keep fewer breeders (−2 → ${Math.max(2, k - 2)})`,
      `Keep fewer breeders (−10 → ${Math.max(2, k - 10)})`,
      R.auto ? 'Stop sending extras' : `Send extras over ${k} each morning`,
      can ? `Buy a breeding pair · ${fmtG(RAB_PAIR)}` : `Buy a breeding pair · ${fmtG(RAB_PAIR)} (can’t now)`,
      'Done',
    ]
  ).then(c => {
    const set = n => {
      R.keep = Math.max(2, Math.min(RAB_KEEP_MAX, n));
      saveGame();
      return rabSign();
    };
    if (c === 0) return set(k + 2);
    if (c === 1) return set(k + 10);
    if (c === 2) return set(k - 2);
    if (c === 3) return set(k - 10);
    if (c === 4) {
      R.auto = !R.auto;
      saveGame();
      return rabSign();
    }
    if (c === 5 && can) {
      S.gil -= RAB_PAIR;
      R.n += 2;
      if (typeof finRec === 'function') finRec('ani', RAB_PAIR);
      NPCS = MAPS.rabbitry.npcs;
      saveGame();
      return rabSign();
    }
    if (c === 5) return rabSign();
  });
}

// #endregion
// #region v3.145.1: the ◀ ▶ arrows are hidden; swipe (or drag with the mouse) left or…
/* v3.145.1: the ◀ ▶ arrows are hidden; swipe (or drag with the mouse) left or right on a hero screen to switch characters */
{
  let sx = 0,
    sy = 0,
    st = 0,
    ok = false;
  const arrow = d =>
    [...document.querySelectorAll(`.ffs-arr[data-hero="${d}"]`)].find(
      b => !b.disabled && b.parentElement && b.parentElement.offsetParent && !b.closest('[hidden]')
    );
  /* v3.146: on tabbed screens (Journal, Homestead ledger and menu, Quests, Options, shops) a swipe moves to the next or previous tab */
  const TAB_GROUPS = ['#jTabs', '#lTabs', '#fTabs', '#gTabs', '#optTabs', '#shopTabs'],
    tabGroup = () => {
      for (const s of TAB_GROUPS) {
        const g = document.querySelector(s);
        if (!g || g.closest('[hidden]')) continue;
        const sh = g.closest('.sheet');
        if (!(g.offsetParent || (g.closest('.side-min') && sh && !sh.hidden))) continue;
        const bs = [...g.querySelectorAll('button[aria-pressed]')].filter(b => !b.disabled);
        if (bs.length > 1) return bs;
      }
      return null;
    },
    tabStep = d => {
      const bs = tabGroup();
      if (!bs) return;
      const i = bs.findIndex(b => b.getAttribute('aria-pressed') === 'true');
      const n = bs[((i < 0 ? 0 : i) + d + bs.length) % bs.length];
      n.click();
      const sc = n.closest('.sheet');
      const body = sc && sc.querySelector('.ffj-body,#lBody,.slist');
      if (body) body.scrollTop = 0;
    };
  const start = (x, y, tg) => {
      ok = !tg.closest('.rtabw,svg,input,textarea,select,.dcyc,.dchart,.hschart') && (!!arrow(1) || !!tabGroup());
      sx = x;
      sy = y;
      st = performance.now();
    },
    end = (x, y) => {
      if (!ok) return;
      ok = false;
      const dx = x - sx,
        dy = y - sy;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6 && performance.now() - st < 800) {
        const b = arrow(dx < 0 ? 1 : -1);
        if (b) b.click();
        else tabStep(dx < 0 ? 1 : -1);
      }
    };
  document.addEventListener(
    'touchstart',
    e => {
      if (e.touches.length !== 1) {
        ok = false;
        return;
      }
      const t = e.touches[0];
      start(t.clientX, t.clientY, e.target);
    },
    { passive: true, capture: true }
  );
  document.addEventListener(
    'touchend',
    e => {
      const t = e.changedTouches[0];
      end(t.clientX, t.clientY);
    },
    { passive: true, capture: true }
  );
  document.addEventListener(
    'pointerdown',
    e => {
      if (e.pointerType === 'mouse' && e.button === 0) start(e.clientX, e.clientY, e.target);
    },
    { passive: true, capture: true }
  );
  document.addEventListener(
    'pointerup',
    e => {
      if (e.pointerType === 'mouse') end(e.clientX, e.clientY);
    },
    { passive: true, capture: true }
  );
}

// #endregion
// #region v3.147: the section list on the right of the big menus (Journal, Homestead,…
/* v3.147: the section list on the right of the big menus (Journal, Homestead, Options, Diners...) folds away so the page gets the full width */
{
  let SM = {};
  try {
    SM = JSON.parse(localStorage.getItem('sideMin') || '{}');
  } catch (_) {
    errNote(_, 78);
  }
  document.querySelectorAll('.card.ffj').forEach((card, i) => {
    const side = card.querySelector('.ffm-side');
    if (!side) return;
    const key = (card.closest('.sheet') || {}).id || 'ffj' + i;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ffj-fold';
    const sync = () => {
      const m = !!SM[key];
      card.classList.toggle('side-min', m);
      b.textContent = m ? '☰' : 'Hide ›';
      b.setAttribute('aria-expanded', String(!m));
      b.setAttribute('aria-label', m ? 'Show the section list' : 'Hide the section list');
      b.title = m ? 'Show sections (or swipe to switch)' : 'Hide sections';
    };
    b.addEventListener('click', e => {
      e.stopPropagation();
      SM[key] = !SM[key];
      try {
        localStorage.setItem('sideMin', JSON.stringify(SM));
      } catch (_) {
        errNote(_, 79);
      }
      sync();
    });
    side.prepend(b);
    sync();
  });
}

// #endregion
// #region v3.149: a rainy (or snowy) night in camp: Senna calls her Golem, it raises…
/* v3.149: a rainy (or snowy) night in camp: Senna calls her Golem, it raises an earthen shelter over the party, and they sleep dry */
function campGolem(c, gx, gy, t, rise, lift) {
  /* a squat stone golem; rise 0..1 pulls it up out of the ground, lift 0..1 raises its arms */
  const y = Math.round(gy + (1 - rise) * 30);
  c.save();
  c.beginPath();
  c.rect(gx - 20, gy - 40, 40, 40 + 2);
  c.clip();
  const D = '#5a4030',
    M = '#7a5a3c',
    L = '#9a7a54',
    moss = '#5a7a3a',
    breathe = Math.round(Math.sin(t * 2) * 0.6);
  c.fillStyle = D;
  c.fillRect(gx - 8, y - 8, 6, 8);
  c.fillRect(gx + 2, y - 8, 6, 8); /* legs */
  c.fillStyle = M;
  c.fillRect(gx - 10, y - 22 + breathe, 20, 15);
  c.fillStyle = L;
  c.fillRect(gx - 10, y - 22 + breathe, 20, 3);
  c.fillStyle = D;
  c.fillRect(gx - 3, y - 16 + breathe, 6, 1);
  c.fillRect(gx - 6, y - 12 + breathe, 3, 1);
  c.fillRect(gx + 4, y - 13 + breathe, 2, 1);
  c.fillStyle = moss;
  c.fillRect(gx - 10, y - 22 + breathe, 4, 1);
  c.fillRect(gx + 5, y - 22 + breathe, 3, 1);
  const ay = Math.round(y - 18 - lift * 12 + breathe);
  c.fillStyle = M;
  c.fillRect(gx - 15, ay, 5, 11);
  c.fillRect(gx + 10, ay, 5, 11);
  c.fillStyle = L;
  c.fillRect(gx - 15, ay, 5, 2);
  c.fillRect(gx + 10, ay, 5, 2); /* arms */
  c.fillStyle = M;
  c.fillRect(gx - 5, y - 29 + breathe, 10, 7);
  c.fillStyle = L;
  c.fillRect(gx - 5, y - 29 + breathe, 10, 2); /* head */
  const gl = 0.7 + 0.3 * Math.sin(t * 5);
  c.fillStyle = `rgba(255,211,74,${gl})`;
  c.fillRect(gx - 3, y - 26 + breathe, 2, 2);
  c.fillRect(gx + 1, y - 26 + breathe, 2, 2);
  c.restore();
  if (rise > 0 && rise < 1) {
    c.fillStyle = 'rgba(150,120,90,.6)';
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * 6.28 + t * 3;
      c.fillRect(Math.round(gx + Math.cos(a) * (10 + rise * 6)), Math.round(gy - 1 - Math.abs(Math.sin(a)) * 3), 2, 1);
    }
  }
}
function campShelterScene(c, t, w, a) {
  const snow = season() === 'Winter',
    L0 = 62,
    R0 = 210,
    TOP = 92,
    G = 122;
  const cast = Math.min(1, Math.max(0, (t - 0.3) / 1)),
    rise = Math.min(1, Math.max(0, (t - 1) / 1)),
    pil = Math.min(1, Math.max(0, (t - 1.9) / 0.6)),
    roof = Math.min(1, Math.max(0, (t - 2.4) / 0.9)),
    lift = t < 1.9 ? 0 : t < 3.3 ? 1 : Math.max(0, 1 - (t - 3.3) / 0.6),
    inside = t > 4.2,
    asleep = t > 5.2,
    walkX = t < 3.3 ? 214 : Math.round(214 - Math.min(1, (t - 3.3) / 0.9) * 24),
    tuck = Math.min(1, Math.max(0, (t - 4.4) / 0.6)),
    morrowUp = t > 4.2 && t < 5.2;
  const sleepers = [
    ['fighter', 86, 0],
    ['thief', 108, 0],
    ['white', 148, 1],
  ];
  const scene = () => {
    campFire(c, 128, 126, t, false);
    for (const [k, x, f] of sleepers) campSpr(c, k, x, G - 1, { lie: true, flip: f });
    /* Morrow sits up to tuck Senna in under a blanket, then lies back down */
    if (morrowUp) campSpr(c, 'black', 174, G, {});
    else campSpr(c, 'black', 170, G - 1, { lie: true, flip: 1 });
    if (inside) {
      campSpr(c, 'summoner', 192, G - 1, { lie: true, flip: 1 });
      if (tuck > 0) {
        const bw = Math.round(15 * tuck);
        c.fillStyle = '#5a3a7a';
        c.fillRect(196 - bw, G - 7, bw, 9);
        c.fillStyle = '#7a5a9a';
        c.fillRect(196 - bw, G - 7, bw, 2);
        c.fillStyle = '#4a2e66';
        for (let x = 196 - bw + 2; x < 196; x += 4) c.fillRect(x, G - 4, 1, 5);
        if (morrowUp) {
          c.fillStyle = '#5a3a7a';
          c.fillRect(178, G - 10, Math.max(1, 196 - bw - 178), 2);
        }
      }
    } else if (t >= 3.3) {
      const bob = Math.round(Math.abs(Math.sin(t * 10)));
      campSpr(c, 'summoner', walkX, G - bob, { flip: 1 });
    }
    if (asleep)
      for (let k = 0; k < 3; k++) {
        const ph = (t * 0.6 + k / 3) % 1;
        c.fillStyle = `rgba(220,230,255,${0.8 * (1 - ph)})`;
        c.font = '6px monospace';
        c.fillText('z', 100 + k * 30 + ph * 4, 108 - ph * 10);
      }
  };
  scene();
  /* Senna stands in the rain and calls the Golem */
  if (t < 3.3) {
    const sx = 214;
    campSpr(c, 'summoner', sx, G, { flip: 1 });
    if (cast > 0 && rise < 1) {
      for (let k = 0; k < 10; k++) {
        const a2 = (k / 10) * 6.28 + t * 4,
          r = 6 + cast * 8;
        c.fillStyle = k % 2 ? '#c9a074' : '#ffd34a';
        c.fillRect(Math.round(sx + Math.cos(a2) * r), Math.round(G - 10 + Math.sin(a2) * r * 0.5), 1, 1);
      }
    }
  }
  campGolem(c, 240, G + 2, t, rise, lift);
  campWeather(c, t, w);
  /* under the finished part of the roof it is dry: draw the camp again there, over the rain */
  const left = Math.round(R0 - (R0 - L0) * roof);
  if (roof > 0) {
    c.save();
    c.beginPath();
    c.rect(left, TOP + 6, R0 - left, H - TOP - 6);
    c.clip();
    campBackdrop(c, t, a);
    /* the back wall of the shelter: packed earth and stones */
    c.fillStyle = '#3a2a1e';
    c.fillRect(left, TOP + 7, R0 - left, G - TOP - 13);
    for (let k = 0; k < 40; k++) {
      const x = Math.round(L0 + cRand(k + 1400) * (R0 - L0)),
        y = Math.round(TOP + 9 + cRand(k + 1450) * (G - TOP - 18));
      c.fillStyle = k % 3 ? '#4a3828' : '#5a4632';
      c.fillRect(x, y, 3 + (k % 3), 2);
    }
    c.fillStyle = '#2a1e14';
    c.fillRect(left, G - 7, R0 - left, 1);
    c.fillStyle = 'rgba(30,22,16,.3)';
    c.fillRect(left, G - 6, R0 - left, H);
    scene();
    c.restore();
  }
  /* the earthen pillars and the slab roof the Golem raises */
  const ph = Math.round((G - TOP - 6) * pil);
  for (const px of [L0 + 2, R0 - 8]) {
    if (!ph) break;
    c.fillStyle = '#6a4e36';
    c.fillRect(px, G - ph, 6, ph);
    c.fillStyle = '#8a6a48';
    c.fillRect(px, G - ph, 2, ph);
    c.fillStyle = '#4a3626';
    c.fillRect(px + 5, G - ph, 1, ph);
  }
  if (roof > 0) {
    c.fillStyle = '#6a4e36';
    c.fillRect(left, TOP, R0 - left, 7);
    c.fillStyle = '#8a6a48';
    c.fillRect(left, TOP, R0 - left, 2);
    c.fillStyle = '#4a3626';
    c.fillRect(left, TOP + 6, R0 - left, 1);
    for (let x = left; x < R0; x += 9) {
      c.fillStyle = '#4a3626';
      c.fillRect(x, TOP + 2, 1, 4);
    }
    c.fillStyle = snow ? '#e8eef8' : '#4a7a32';
    for (let x = left; x < R0; x += 3) c.fillRect(x, TOP - 1, 2, snow ? 2 : 1);
    /* rain bursting on the roof and dripping off the eaves */
    if (!snow) {
      c.fillStyle = 'rgba(200,220,255,.85)';
      for (let k = 0; k < 14; k++) {
        const q = (t * 3 + cRand(k + 1200) * 5) % 1,
          x = Math.round(left + cRand(k + 1300) * (R0 - left));
        if (x >= left && q < 0.3) {
          c.fillRect(x - 1, TOP - 2, 1, 1);
          c.fillRect(x + 1, TOP - 2, 1, 1);
          c.fillRect(x, TOP - 3, 1, 1);
        }
      }
      if (roof >= 1)
        for (const ex of [L0, R0])
          for (let k = 0; k < 2; k++) {
            const q = (t * 1.6 + k * 0.5 + ex) % 1;
            c.fillRect(ex + (ex === L0 ? -1 : 0), Math.round(TOP + 7 + q * (G - TOP - 7)), 1, 2);
          }
    }
  }
}
hook(
  'campScene',
  'v3.138: v3.149: a rainy (or snowy) night in camp: Senna…',
  cs1 =>
    function (ms) {
      const outdoors = S.scene === 'map' || (S.scene === 'castle' && IM && OUTDOOR.has(IM.id));
      const w = outdoors ? wxType() : 'clear';
      if ((w !== 'rain' && w !== 'storm') || !campHero('summoner')) return cs1(ms);
      const T0 = S.t,
        snow = season() === 'Winter';
      say(
        `Senna calls her Golem. It heaves up an earthen shelter, and the party sleeps dry while the ${snow ? (w === 'storm' ? 'blizzard howls' : 'snow falls') : w === 'storm' ? 'storm rages' : 'rain drums on the stone'}.`
      );
      return addFx(Math.max(ms || 0, 7200), (c, p) => {
        const a = p < 0.06 ? p / 0.06 : p > 0.94 ? (1 - p) / 0.06 : 1,
          t = S.t - T0;
        c.save();
        zOver();
        c.globalAlpha = a;
        campBackdrop(c, t, a);
        campSky(c, t, w);
        try {
          campShelterScene(c, t, w, a);
        } catch (e) {
          console.warn(e);
        }
        c.globalAlpha = 1;
        c.restore();
      });
    }
);
// #endregion
