/* v3.142: Homestead moved into the main (party) menu under Journal */
function hsOpt() {
  return '';
}
// #region a daily record of what the homestead made, for the charts
/* a daily record of what the homestead made, for the charts */
/* (v3.135) everything in the crates and the larder, for the daily record */
function farmStockSnap(F) {
  const o = {};
  for (const [k, v] of Object.entries(F.crates)) o[k] = (o[k] || 0) + (v || 0);
  for (const [k, v] of Object.entries(larder())) o['L:' + k] = v || 0;
  return o;
}
/* (v3.135) the day's line in the homestead history: what was made (stock now against the snapshot `a` from before the
   day ran), the animal counts and the money earned. The last 45 days are kept. */
function farmHistoryDay(F, a, e0, d) {
  try {
    const b = farmStockSnap(F),
      p = {};
    for (const k in b) {
      const id = k.replace(/^L:/, ''),
        dv = (b[k] || 0) - (a[k] || 0);
      if (dv > 0) p[id] = (p[id] || 0) + dv;
    }
    const A = F.animals,
      P = ponds(),
      H = (F.hist = F.hist || []);
    const prev = H.length ? H[H.length - 1].earn : 0;
    H.push({
      d,
      p,
      pop: {
        hen: A.chicken || 0,
        cow: A.cow || 0,
        sheep: A.sheep || 0,
        rab: F.rabbits ? F.rabbits.n : 0,
        harp: F.harpies ? F.harpies.n : 0,
        fish: P.map(q => q.n || 0),
        frog: P.map(q => q.frogs || 0),
      },
      earn: e0,
      de: Math.max(0, e0 - (F.hlastE != null ? F.hlastE : e0)),
    });
    F.hlastE = e0;
    if (H.length > 45) H.splice(0, H.length - 45);
  } catch (e) {
    console.warn(e);
  }
}
const HS_COL = ['#ffd34a', '#6ad86a', '#5aa8f0', '#f08ac0', '#f0a040', '#b08af0'];
// #endregion
// #region a small line or bar chart in SVG; series [{n,c,v:[..],dash}] against x labels
/* a small line or bar chart in SVG; series [{n,c,v:[..],dash}] against x labels */
function hsChart(series, labels, o = {}) {
  const W = 300,
    Hh = o.h || 120,
    l = 26,
    r = 8,
    t = 8,
    b = 18,
    pw = W - l - r,
    ph = Hh - t - b,
    N = labels.length;
  if (!N) return '<p class="tip">No records yet. Check back after a few mornings.</p>';
  const vals = series.flatMap(s => s.v.filter(v => v != null)),
    mx = Math.max(o.max || 0, o.cap || 0, 1, ...vals),
    nice =
      mx <= 4
        ? 4
        : mx <= 8
          ? 8
          : Math.ceil(mx / (mx > 1000 ? 400 : mx > 100 ? 200 : 20)) * (mx > 1000 ? 400 : mx > 100 ? 200 : 20);
  const X = i => l + (N === 1 ? pw / 2 : (i / (N - 1)) * pw),
    Y = v => t + (1 - v / nice) * ph;
  let g = '';
  for (let k = 0; k <= 4; k++) {
    const v = (nice * k) / 4;
    g += `<line x1="${l}" x2="${W - r}" y1="${Y(v)}" y2="${Y(v)}" stroke="rgba(255,255,255,${k ? '.12' : '.25'})"/><text x="${l - 3}" y="${Y(v) + 3}" text-anchor="end" font-size="7" fill="#c8c8d8">${Math.round(v)}</text>`;
  }
  const step = Math.max(1, Math.ceil(N / 6));
  labels.forEach((L, i) => {
    if (i % step === 0 || i === N - 1)
      g += `<text x="${X(i)}" y="${Hh - 5}" text-anchor="middle" font-size="7" fill="#c8c8d8">${L}</text>`;
  });
  if (o.cap != null)
    g += `<line x1="${l}" x2="${W - r}" y1="${Y(o.cap)}" y2="${Y(o.cap)}" stroke="#ff5a4a" stroke-dasharray="3 3" opacity=".7"/><text x="${W - r}" y="${Y(o.cap) - 2}" text-anchor="end" font-size="7" fill="#ff8a7a">cap ${o.cap}</text>`;
  if (o.bar) {
    const bw = Math.max(2, ((pw / N) * 0.7) / series.length);
    series.forEach((s, j) =>
      s.v.forEach((v, i) => {
        if (!v) return;
        const x = X(i) - (bw * series.length) / 2 + j * bw;
        g += `<rect x="${x.toFixed(1)}" y="${Y(v).toFixed(1)}" width="${bw.toFixed(1)}" height="${(Y(0) - Y(v)).toFixed(1)}" fill="${s.c}"/>`;
      })
    );
  } else
    series.forEach(s => {
      const pts = s.v.map((v, i) => (v == null ? null : `${X(i).toFixed(1)},${Y(v).toFixed(1)}`));
      let seg = [],
        out = '';
      pts.forEach(q => {
        if (q) seg.push(q);
        else {
          if (seg.length) out += seg.join(' ') + '|';
          seg = [];
        }
      });
      if (seg.length) out += seg.join(' ');
      for (const sg of out.split('|').filter(Boolean)) {
        const n = sg.split(' ').length;
        g +=
          n > 1
            ? `<polyline points="${sg}" fill="none" stroke="${s.c}" stroke-width="1.6" stroke-linejoin="round" ${s.dash ? 'stroke-dasharray="4 3"' : ''}/>`
            : `<circle cx="${sg.split(',')[0]}" cy="${sg.split(',')[1]}" r="2" fill="${s.c}"/>`;
      }
    });
  const leg =
    series.length > 1 || o.legend
      ? `<div class="dsleg">${series.map(s => `<span><i style="background:${s.c}"></i>${esc(s.n)}</span>`).join('')}</div>`
      : '';
  return `${o.title ? `<p class="lab">${o.title}</p>` : ''}${leg}<svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${esc(o.title || 'Chart')}" style="width:100%;height:auto;display:block;background:rgba(0,0,0,.25);border-radius:6px;margin-bottom:6px">${g}</svg>`;
}
function hsHist(n) {
  const H = farm().hist || [];
  return H.slice(-n);
}
// #endregion
// #region project a population forward with a step function, n days
/* project a population forward with a step function, n days */
function hsProj(n0, step, days) {
  const o = [n0];
  let n = n0;
  for (let i = 0; i < days; i++) {
    n = step(n);
    o.push(n);
  }
  return o;
}
const hRow = (a, b) => jRow(a, b),
  hSec = t => `<p class="lab">${t}</p>`;
const LEDGER = [
  ['over', 'Overview'],
  ['fin', 'Financial reports'],
  ['fields', 'Fields'],
  ['green', 'Greenhouse'],
  ['coop', 'Coop'],
  ['barn', 'Barn'],
  ['rabbit', 'Rabbitry'],
  ['aviary', 'Aviary'],
  ['ponds', 'Fish ponds'],
  ['orchard', 'Orchard'],
  ['vine', 'Vineyard'],
  ['bees', 'Bees'],
  ['brew', 'Brewing'],
  ['money', 'Earnings'],
];
let lTab = 'over';
const lOv = document.createElement('div');
lOv.className = 'sheet';
lOv.id = 'lOv';
lOv.setAttribute('role', 'dialog');
lOv.setAttribute('aria-modal', 'true');
lOv.setAttribute('aria-label', 'Homestead');
lOv.hidden = true;
lOv.innerHTML =
  '<div class="card ffj"><div class="ffj-main"><div class="ffm-box ffj-head"><div class="shop-h"><h2>Homestead</h2><span class="gil" id="lSub"></span></div></div><div class="ffm-box ffj-body" id="lBody"></div></div><div class="ffm-side"><div class="ffm-box ffm-cmds"><div id="lTabs" class="ffj-tabs"></div><button class="ffm-cmd" id="lClose" type="button">Back ↩</button></div></div></div>';
$('shopOv').parentNode.appendChild(lOv);
lOv.addEventListener('click', e => {
  const c = e.target.closest('[data-lt]');
  if (c) {
    lTab = c.dataset.lt;
    drawLedger();
    $('lBody').scrollTop = 0;
  }
});
$('lClose').onclick = () => {
  closeSheet(lOv);
  renderMenu();
  ffmReturn();
};
function openLedger() {
  if (S.flags.farmMet) farmTick();
  drawLedger();
  openSheet(lOv, $('lClose'));
}
function plotStats(gh) {
  const F = farm(),
    o = { empty: 0, tilled: 0, planted: 0, dry: 0, ready: 0, dead: 0, crops: {} };
  const keys = gh
    ? Object.keys(F.plots).filter(k => k.startsWith('g:'))
    : Object.keys(F.plots).filter(k => !k.startsWith('g:'));
  for (const k of keys) {
    const p = F.plots[k];
    if (!p) continue;
    if (p.st === 'tilled') o.tilled++;
    else if (p.st === 'dead') o.dead++;
    else if (p.st === 'ready') {
      o.ready++;
      (o.crops[p.c] = o.crops[p.c] || { n: 0, ready: 0, next: 99 }).ready++;
      o.crops[p.c].n++;
    } else if (p.st === 'planted') {
      o.planted++;
      if (!p.wet) o.dry++;
      const C = CROPS[p.c],
        q = (o.crops[p.c] = o.crops[p.c] || { n: 0, ready: 0, next: 99 });
      q.n++;
      q.next = Math.min(q.next, C.days - (p.g || 0));
    }
  }
  return o;
}
function drawLedger() {
  const F = farm(),
    B = F.built,
    A = F.animals,
    d = S.flags.day || 1,
    se = season(),
    H = hsHist(30),
    days = H.map(x => x.d);
  $('lSub').textContent = `${se} · Day ${d}`;
  $('lTabs').innerHTML = LEDGER.map(
    ([k, n]) => `<button type="button" class="ffm-cmd" data-lt="${k}" aria-pressed="${k === lTab}">${n}</button>`
  ).join('');
  const P = k => H.map(x => (x.p && x.p[k]) || 0),
    pop = k => H.map(x => (x.pop ? x.pop[k] : null)),
    need = (b, cost) => `<p class="tip">Not built yet. Build the ${b} from Bobby’s homestead menu (${fmtG(cost)}).</p>`;
  const R = ponds(),
    fishDay = R.reduce(
      (a, p) =>
        a +
        (p.fish && p.auto ? (p.x >= POND_KEEP ? Math.round(POND_R * POND_KEEP * (1 - POND_KEEP / POND_CAP)) : 0) : 0),
      0
    ),
    frogDay = R.reduce((a, p) => a + (p.fish && p.auto && (p.fx || 0) >= POND_KEEP ? 5 : 0), 0);
  const rab = F.rabbits || { n: 0 },
    harp = F.harpies || { n: 0 },
    trees = Object.values(F.orch || {}),
    vines = Object.values(F.vines || {}),
    hives = Object.keys(F.hives || {}).length;
  const fruitDay = trees.filter(t => d - t.d >= TREE_GROW && FRUITS[t.k].s === se).length,
    grapeDay = vines.filter(v => d - v.d >= VINE_GROW).length * (se === 'Fall' ? 2 : se === 'Summer' ? 1 : 0),
    honeyDay = se === 'Winter' ? 0 : hives;
  const rabStep = n => {
      n = Math.min(RAB_CAP, n + Math.max(1, Math.floor(n * 0.5)));
      return rab.auto && n > rabKeep() ? rabKeep() : n;
    },
    harpStep = n => {
      n = Math.min(HARP_CAP, n + Math.max(1, Math.floor(n * 0.25)));
      return harp.auto && n > harpKeep() ? harpKeep() : n;
    };
  const rabDay =
      rab.n >= 2
        ? Math.max(
            0,
            Math.min(RAB_CAP, rab.n + Math.max(1, Math.floor(rab.n * 0.5))) - (rab.auto ? rabKeep() : RAB_CAP)
          )
        : 0,
    harpDay =
      harp.n >= 2
        ? Math.max(
            0,
            Math.min(HARP_CAP, harp.n + Math.max(1, Math.floor(harp.n * 0.25))) - (harp.auto ? harpKeep() : HARP_CAP)
          )
        : 0;
  let h = '';
  if (lTab === 'over') {
    h = drawLedgerOverview(
      F,
      B,
      A,
      H,
      days,
      P,
      R,
      fishDay,
      frogDay,
      rab,
      harp,
      trees,
      vines,
      hives,
      fruitDay,
      grapeDay,
      honeyDay,
      rabDay,
      harpDay,
      h
    );
  } else if (lTab === 'fields' || lTab === 'green') {
    h = drawLedgerFieldsGreen(F, B, H, days, P, need, h);
  } else if (lTab === 'coop') {
    h = drawLedgerCoop(F, B, A, days, P, pop, need, h);
  } else if (lTab === 'barn') {
    h = drawLedgerBarn(F, B, A, days, P, pop, need, h);
  } else if (lTab === 'rabbit' || lTab === 'aviary') {
    h = drawLedgerRabbitAviary(B, days, P, pop, need, rab, harp, rabStep, harpStep, rabDay, harpDay, h);
  } else if (lTab === 'ponds') {
    h = drawLedgerPonds(H, days, P, R, h);
  } else if (lTab === 'orchard') {
    h = drawLedgerOrchard(d, se, days, P, trees, fruitDay, h);
  } else if (lTab === 'vine') {
    const grown = vines.filter(v => d - v.d >= VINE_GROW).length;
    h =
      '<div class="slist">' +
      hRow('Vines', `${vines.length} of ${VINE_SPOTS.length} · ${grown} bearing`) +
      hRow('Grapes a day', `${grapeDay} now (1 per vine in Summer, 2 in Fall)`) +
      hRow('In the crates', `${F.crates.grape || 0} grapes`) +
      '</div>' +
      hsChart([{ n: 'Grapes', c: HS_COL[5], v: P('grape') }], days, { title: 'Grapes picked each morning', bar: true });
  } else if (lTab === 'bees') {
    h =
      '<div class="slist">' +
      hRow('Hives', `${hives} of ${HIVE_SPOTS.length}`) +
      hRow('Honey a day', `${honeyDay}${se === 'Winter' ? ' (the bees rest in Winter)' : ''}`) +
      hRow('In the crates', `${F.crates.honey || 0} honey`) +
      '</div>' +
      hsChart([{ n: 'Honey', c: HS_COL[0], v: P('honey') }], days, { title: 'Honey each morning', bar: true });
  } else if (lTab === 'brew') {
    h = drawLedgerBrew(F, B, d, days, P, need, h);
  } else if (lTab === 'money') {
    h = drawLedgerMoney(F, H, days, h);
  } else if (lTab === 'fin') {
    h = finReport();
  }
  if (!S.flags.farmMet)
    h = '<p class="tip">You haven’t found your homestead yet. It lies a few leagues north of Castle Valemont.</p>';
  $('lBody').innerHTML = h;
}
/* part of drawLedger */
function drawLedgerOverview(
  F,
  B,
  A,
  H,
  days,
  P,
  R,
  fishDay,
  frogDay,
  rab,
  harp,
  trees,
  vines,
  hives,
  fruitDay,
  grapeDay,
  honeyDay,
  rabDay,
  harpDay,
  h
) {
  const fs = plotStats(false),
    cv = Object.entries(F.crates).reduce((a, [k, q]) => a + (q || 0) * goodPrice(k), 0);
  h =
    hSec('Daily output right now') +
    '<div class="slist">' +
    [
      [B.coop, 'Eggs', (A.chicken || 0) * 3],
      [B.barn, 'Milk', A.cow || 0],
      [B.barn, 'Wool (every other day)', A.sheep || 0],
      [B.rabbitry, 'Hare Haunch', rabDay],
      [B.aviary, 'Harpy Wing', harpDay],
      [1, 'Pond fish', fishDay],
      [1, 'Frog Legs', frogDay],
      [trees.length, 'Fruit', fruitDay],
      [vines.length, 'Grapes', grapeDay],
      [hives, 'Honey', honeyDay],
    ]
      .filter(x => x[0])
      .map(([, n, v]) => hRow(n, `${v} a day`))
      .join('') +
    '</div>';
  h +=
    hSec('At a glance') +
    '<div class="slist">' +
    hRow('Season', `${esc(seasonText())}`) +
    hRow('Field plots', `${fs.planted + fs.ready} growing · ${fs.ready} ready · ${fs.tilled} tilled`) +
    hRow(
      'Animals',
      `${A.chicken || 0} hens · ${A.cow || 0} cows · ${A.sheep || 0} sheep · ${rab.n} rabbits · ${harp.n} harpies`
    ) +
    hRow('Ponds', `${R.filter(p => p.fish).length} of 4 stocked`) +
    hRow('Shipping crates', `${Object.values(F.crates).reduce((a, b) => a + (b || 0), 0)} goods · worth ${fmtG(cv)}`) +
    hRow('Earned so far', fmtG(F.earned || 0)) +
    '</div>';
  const keys = ['egg', 'milk', 'wool', 'm_hare', 'm_harpy', 'm_frog'];
  h += hsChart(
    [
      { n: 'Eggs', c: HS_COL[0], v: P('egg') },
      { n: 'Milk', c: HS_COL[2], v: P('milk') },
      { n: 'Hare', c: HS_COL[3], v: P('m_hare') },
      {
        n: 'Fish',
        c: HS_COL[1],
        v: H.map(x =>
          Object.entries(x.p || {})
            .filter(([k]) => FISHD[k])
            .reduce((a, [, v]) => a + v, 0)
        ),
      },
    ],
    days,
    { title: 'Made each morning, last 30 days' }
  );
  return h;
}
/* part of drawLedger */
function drawLedgerFieldsGreen(F, B, H, days, P, need, h) {
  const gh = lTab === 'green';
  if (gh && !B.greenhouse) {
    h = need('Greenhouse', BUILD.greenhouse.cost);
  } else {
    const s = plotStats(gh),
      tot = gh
        ? Object.keys(F.plots).filter(k => k.startsWith('g:')).length
        : FIELD_ROWS().length * (FIELD_X1 - FIELD_X0 + 1);
    const used = s.tilled + s.planted + s.ready + s.dead,
      empty = Math.max(0, tot - used);
    h =
      hSec(gh ? 'Greenhouse beds' : 'Field plots') +
      hsChart(
        [{ n: 'Plots', c: HS_COL[1], v: [empty, s.tilled, s.planted, s.ready, s.dead] }],
        ['Empty', 'Tilled', 'Growing', 'Ready', 'Withered'],
        { bar: true, h: 110 }
      );
    h +=
      '<div class="slist">' +
      hRow('Plots', `${tot} in all`) +
      hRow('Growing', `${s.planted}${s.dry ? ` · ${s.dry} need water` : ''}`) +
      hRow('Ready to harvest', s.ready + '') +
      (gh
        ? ''
        : hRow('Watering', B.well ? 'The well waters everything each morning' : 'Water by hand, or build a well')) +
      '</div>';
    const cs = Object.entries(s.crops).sort((a, b) => CROPS[a[0]].n.localeCompare(CROPS[b[0]].n));
    if (cs.length)
      h +=
        hSec('Crops in the ground') +
        '<div class="slist">' +
        cs
          .map(([c, q]) =>
            hRow(
              `${CROPS[c].n} ×${q.n}`,
              `${q.ready ? `${q.ready} ready` : ''}${q.ready && q.next < 99 ? ' · ' : ''}${q.next < 99 ? `next in ${q.next} day${q.next === 1 ? '' : 's'}` : ''} · ${CROPS[c].sell} G each`
            )
          )
          .join('') +
        '</div>';
    if (!gh)
      h += hsChart(
        Object.keys(CROPS)
          .filter(c => H.some(x => x.p && x.p[c]))
          .slice(0, 6)
          .map((c, i) => ({ n: CROPS[c].n, c: HS_COL[i % 6], v: P(c) })),
        days,
        { title: 'Harvested each morning', bar: true }
      );
  }
  return h;
}
/* part of drawLedger */
function drawLedgerCoop(F, B, A, days, P, pop, need, h) {
  if (!B.coop) h = need('Chicken Coop', BUILD.coop.cost);
  else {
    const n = A.chicken || 0;
    h =
      '<div class="slist">' +
      hRow('Hens', `${n} of ${COOP_CAP}`) +
      hRow('Eggs a day', `${n * 3} (3 per hen)`) +
      hRow('Eggs in the crates', `${F.crates.egg || 0}`) +
      hRow('Room for', `${COOP_CAP - n} more hens (${fmtG(ANIMALS.chicken.cost)} each)`) +
      '</div>';
    h +=
      hsChart([{ n: 'Hens', c: HS_COL[0], v: pop('hen') }], days, { title: 'Flock size', cap: COOP_CAP }) +
      hsChart([{ n: 'Eggs', c: HS_COL[4], v: P('egg') }], days, { title: 'Eggs laid each morning', bar: true });
    h += '<p class="tip">Chickens don’t breed on their own: the flock grows only when you buy hens from Bobby.</p>';
  }
  return h;
}
/* part of drawLedger */
function drawLedgerBarn(F, B, A, days, P, pop, need, h) {
  if (!B.barn) h = need('Barn', BUILD.barn.cost);
  else {
    h =
      '<div class="slist">' +
      hRow('Cows', `${A.cow || 0} of ${BARN_CAP} · ${A.cow || 0} milk a day`) +
      hRow('Sheep', `${A.sheep || 0} of ${BARN_CAP} · ${A.sheep || 0} wool every other day`) +
      hRow('In the crates', `${F.crates.milk || 0} milk · ${F.crates.wool || 0} wool`) +
      '</div>';
    h +=
      hsChart(
        [
          { n: 'Cows', c: HS_COL[2], v: pop('cow') },
          { n: 'Sheep', c: HS_COL[3], v: pop('sheep') },
        ],
        days,
        { title: 'Herd size' }
      ) +
      hsChart(
        [
          { n: 'Milk', c: HS_COL[2], v: P('milk') },
          { n: 'Wool', c: HS_COL[3], v: P('wool') },
        ],
        days,
        { title: 'Made each morning', bar: true }
      );
  }
  return h;
}
/* part of drawLedger */
function drawLedgerRabbitAviary(B, days, P, pop, need, rab, harp, rabStep, harpStep, rabDay, harpDay, h) {
  const isR = lTab === 'rabbit',
    got = isR ? B.rabbitry : B.aviary;
  if (!got) h = need(isR ? 'Rabbitry' : 'Harpy Aviary', isR ? BUILD.rabbitry.cost : BUILD.aviary.cost);
  else {
    const Q = isR ? rab : harp,
      cap = isR ? RAB_CAP : HARP_CAP,
      keep = isR ? rabKeep() : harpKeep(),
      rate = isR ? 0.5 : 0.25,
      step = isR ? rabStep : harpStep,
      food = isR ? 'Hare Haunch' : 'Harpy Wing',
      fk = isR ? 'm_hare' : 'm_harpy',
      perDay = isR ? rabDay : harpDay;
    const grow = Q.n >= 2 ? Math.max(1, Math.floor(Q.n * rate)) : 0,
      proj = hsProj(Q.n, step, 14);
    let toCap = null;
    {
      let n = Q.n,
        i = 0;
      while (n < cap && i < 200 && Q.n >= 2) {
        n = Math.min(cap, n + Math.max(1, Math.floor(n * rate)));
        i++;
      }
      toCap = Q.n >= 2 ? i : null;
    }
    h =
      '<div class="slist">' +
      hRow(isR ? 'Rabbits' : 'Harpies', `${Q.n} of ${cap}`) +
      hRow('Growth rule', `+${Math.round(rate * 100)}% a day (at least 1) once there’s a pair`) +
      hRow('Born tomorrow', Q.n >= 2 ? `${grow}` : 'Needs a breeding pair') +
      hRow('Sent to the larder', `${perDay} ${food} a day now · ${Q.got || 0} so far`) +
      hRow('Netting', Q.auto ? `On: keeps ${keep} breeders` : 'Off: filling to capacity') +
      (toCap != null && !Q.auto ? hRow('Full in', `${toCap} day${toCap === 1 ? '' : 's'}`) : '') +
      '</div>';
    h +=
      hsChart([{ n: 'Population', c: HS_COL[isR ? 3 : 5], v: pop(isR ? 'rab' : 'harp') }], days, {
        title: 'Population, last 30 days',
        cap,
      }) +
      hsChart(
        [{ n: 'Projected', c: HS_COL[0], v: proj, dash: true }],
        proj.map((_, i) => '+' + i),
        { title: `Next 14 days (projected, netting ${Q.auto ? 'on' : 'off'})`, cap }
      ) +
      hsChart([{ n: food, c: HS_COL[4], v: P(fk) }], days, {
        title: `${food} to the larder each morning`,
        bar: true,
      });
  }
  return h;
}
/* part of drawLedger */
function drawLedgerPonds(H, days, P, R, h) {
  h = hSec(`Logistic growth: n + ${(+POND_R).toFixed(2)}·n·(1 − n/${POND_CAP}) each morning`);
  h +=
    '<div class="slist">' +
    R.map((p, i) => {
      const nm = ['North-west', 'North-east', 'South-west', 'South-east'][i];
      if (!p.fish) return hRow(nm, 'Empty');
      const x = p.x != null ? p.x : p.n,
        g = POND_R * x * (1 - x / POND_CAP);
      return hRow(
        `${nm} · ${FISHD[p.fish].name}`,
        `${p.n} fish (+${g.toFixed(1)} tomorrow) · ${p.frogs || 0} frogs · ${p.got || 0} fish and ${p.gotf || 0} Frog Legs sent${p.auto ? '' : ' · netting off'}`
      );
    }).join('') +
    '</div>';
  h += hsChart(
    R.map((p, i) => ({
      n: ['NW', 'NE', 'SW', 'SE'][i] + (p.fish ? ' ' + FISHD[p.fish].name : ''),
      c: HS_COL[i],
      v: H.map(x => (x.pop && x.pop.fish ? x.pop.fish[i] : null)),
    })),
    days,
    { title: 'Fish in each pond, last 30 days', cap: POND_CAP }
  );
  const curve = hsProj(2, n => n + POND_R * n * (1 - n / POND_CAP), 16).map(v => Math.round(v * 10) / 10);
  h += hsChart(
    [
      { n: 'From a pair, no netting', c: HS_COL[0], v: curve, dash: true },
      {
        n: 'With daily netting',
        c: HS_COL[1],
        v: hsProj(
          2,
          n => {
            n = n + POND_R * n * (1 - n / POND_CAP);
            return n >= POND_KEEP + 1 ? n - Math.floor(n - POND_KEEP) : n;
          },
          16
        ),
      },
    ],
    curve.map((_, i) => 'd' + i),
    { title: 'The S-curve: a new pond', cap: POND_CAP, legend: true }
  );
  h += hsChart(
    [
      {
        n: 'Fish',
        c: HS_COL[2],
        v: H.map(x =>
          Object.entries(x.p || {})
            .filter(([k]) => FISHD[k])
            .reduce((a, [, v]) => a + v, 0)
        ),
      },
      { n: 'Frog Legs', c: HS_COL[1], v: P('m_frog') },
    ],
    days,
    { title: 'Netted into the larder each morning', bar: true }
  );
  return h;
}
/* part of drawLedger */
function drawLedgerOrchard(d, se, days, P, trees, fruitDay, h) {
  const by = {};
  for (const t of trees) {
    const q = by[t.k] || (by[t.k] = { n: 0, grown: 0 });
    q.n++;
    if (d - t.d >= TREE_GROW) q.grown++;
  }
  h =
    '<div class="slist">' +
    Object.entries(FRUITS)
      .map(([k, Fr]) =>
        hRow(
          `${Fr.tree} trees`,
          `${by[k] ? by[k].n : 0} planted · ${by[k] ? by[k].grown : 0} fruiting · ${Fr.n} in ${Fr.s}${Fr.s === se ? ' (now)' : ''}`
        )
      )
      .join('') +
    hRow('Spots free', `${ORCH_SPOTS.length - trees.length} of ${ORCH_SPOTS.length}`) +
    hRow('Fruit a day now', fruitDay + '') +
    '</div>';
  h += hsChart(
    [{ n: 'Trees', c: HS_COL[1], v: Object.keys(FRUITS).map(k => (by[k] ? by[k].n : 0)) }],
    Object.values(FRUITS).map(F => F.tree),
    { title: 'Trees by kind', bar: true, h: 100 }
  );
  h += hsChart(
    Object.keys(FRUITS).map((k, i) => ({ n: FRUITS[k].n, c: HS_COL[i], v: P(k) })),
    days,
    { title: 'Fruit picked each morning', bar: true }
  );
  return h;
}
/* part of drawLedger */
function drawLedgerBrew(F, B, d, days, P, need, h) {
  const vat = at => {
    if (!B[at]) return need(BUILD[at].n, BUILD[at].cost);
    const V = (F.vats || {})[at] || [];
    return (
      '<div class="slist">' +
      Array.from({ length: VATS }, (_, i) => {
        const v = V[i];
        if (!v) return hRow(`Vat ${i + 1}`, 'Empty');
        const Bw = BREWS[v.b],
          left = Math.max(0, v.done - d),
          pc = Math.round(((Bw.days - left) / Bw.days) * 100);
        return hRow(
          `Vat ${i + 1} · ${Bw.n}`,
          `<span style="display:inline-block;width:80px;height:8px;background:rgba(255,255,255,.15);vertical-align:middle;margin-right:6px"><span style="display:block;height:100%;width:${pc}%;background:#ffd34a"></span></span>${left ? `${left} day${left === 1 ? '' : 's'} left` : 'ready tomorrow morning'} · ${Bw.out} ${Bw.n}`
        );
      }).join('') +
      '</div>'
    );
  };
  h = hSec('Brewery') + vat('brewery') + hSec('Winery') + vat('winery');
  h +=
    hSec('What you could start now') +
    '<div class="slist">' +
    Object.values(BREWS)
      .map(Bw => {
        const can = Math.min(...Bw.ing.map(([i, n]) => Math.floor(hsHave(i) / n)));
        return hRow(
          Bw.n,
          `${Bw.ing.map(([i, n]) => `${n} ${foodName(i)}`).join(' + ')} → ${Bw.out} in ${Bw.days} days · ingredients for ${can} batch${can === 1 ? '' : 'es'}`
        );
      })
      .join('') +
    '</div>';
  h += hsChart(
    ['ale', 'mead', 'wine', 'cider'].map((k, i) => ({ n: GOODS[k].n, c: HS_COL[i], v: P(k) })),
    days,
    { title: 'Drinks finished each morning', bar: true }
  );
  return h;
}
/* part of drawLedger */
function drawLedgerMoney(F, H, days, h) {
  const cv = Object.entries(F.crates)
    .filter(([, q]) => q > 0)
    .map(([k, q]) => [k, q * goodPrice(k)])
    .sort((a, b) => b[1] - a[1]);
  h =
    '<div class="slist">' +
    hRow('Earned so far', fmtG(F.earned || 0)) +
    hRow('Waiting in the crates', fmtG(cv.reduce((a, [, v]) => a + v, 0))) +
    '</div>';
  h += hsChart([{ n: 'Sold', c: HS_COL[0], v: H.map(x => x.de || 0) }], days, {
    title: 'Sold each day (G)',
    bar: true,
  });
  if (cv.length)
    h += hsChart(
      [{ n: 'Value', c: HS_COL[1], v: cv.slice(0, 8).map(x => x[1]) }],
      cv.slice(0, 8).map(x => goodName(x[0]).slice(0, 6)),
      { title: 'Most valuable goods in the crates (G)', bar: true, h: 110 }
    );
  return h;
}
// #endregion
