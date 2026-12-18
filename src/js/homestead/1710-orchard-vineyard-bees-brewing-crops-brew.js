/* ---------- v3.134: orchard, vineyard, bees, brewing crops, brewery and winery ---------- */
const ORCH_SPOTS = [],
  VINE_SPOTS = [],
  HIVE_SPOTS = [];
for (const y of [2, 4, 6]) for (let x = 23; x <= 37; x += 2) ORCH_SPOTS.push([x, y]);
for (let y = 13; y <= 27; y += 2) for (const x of [2, 4, 6]) VINE_SPOTS.push([x, y]);
for (const y of [14, 17]) for (const x of [33, 35, 37]) HIVE_SPOTS.push([x, y]);
const FRUITS = {
  cherry: { n: 'Cherries', tree: 'Cherry', s: 'Spring', col: '#c8183a', sell: 70 },
  peach: { n: 'Peaches', tree: 'Peach', s: 'Summer', col: '#f8a060', sell: 80 },
  apple: { n: 'Apples', tree: 'Apple', s: 'Fall', col: '#e83a3a', sell: 60 },
  orange: { n: 'Oranges', tree: 'Orange', s: 'Winter', col: '#f89a1a', sell: 75 },
};
const TREE_COST = 1500,
  VINE_COST = 800,
  HIVE_COST = 1200,
  TREE_GROW = 7,
  VINE_GROW = 5;
for (const [k, F] of Object.entries(FRUITS)) GOODS[k] = { n: F.n, sell: F.sell };
Object.assign(GOODS, {
  grape: { n: 'Grapes', sell: 55 },
  honey: { n: 'Honey', sell: 120 },
  ale: { n: 'Ale', sell: 180 },
  wine: { n: 'Wine', sell: 320 },
  mead: { n: 'Mead', sell: 260 },
  cider: { n: 'Cider', sell: 160 },
});
Object.assign(CROPS, {
  barley: { n: 'Barley', s: 'Spring', days: 5, seed: 40, sell: 80, c: '#e8c870', c2: '#c8a04a' },
  hops: { n: 'Hops', s: 'Summer', days: 7, seed: 70, sell: 140, c: '#8ac84a', c2: '#d8f0a0' },
});
const XCAT = {
  barley: 'grain',
  hops: 'spice',
  grape: 'fruit',
  honey: 'sweet',
  ale: 'drink',
  wine: 'drink',
  mead: 'drink',
  cider: 'drink',
};
for (const k in FRUITS) XCAT[k] = 'fruit';
hook(
  'foodCat',
  'v3.134: orchard vineyard bees brewing crops brew',
  fc0 =>
    function (id) {
      return XCAT[id] || fc0(id);
    }
);
Object.assign(RECIPES, {
  aledraft: { n: 'Mug of Homestead Ale', ing: [['ale', 1]], price: 90, tags: ['hearty'], learn: 0, star: 1 },
  wineglass: { n: 'Glass of Homestead Wine', ing: [['wine', 1]], price: 140, tags: ['light'], learn: 0, star: 1 },
  meadhorn: { n: 'Horn of Honey Mead', ing: [['mead', 1]], price: 120, tags: ['sweet'], learn: 0, star: 1 },
  ciderjug: { n: 'Hard Apple Cider', ing: [['cider', 1]], price: 90, tags: ['light'], learn: 0, star: 1 },
  honeycake: {
    n: 'Honey Cake',
    ing: [
      ['honey', 1],
      ['wheat', 1],
      ['egg', 1],
    ],
    price: 150,
    tags: ['sweet'],
    learn: 0,
    star: 1,
  },
  fruittart: {
    n: 'Orchard Fruit Tart',
    ing: [
      ['any:fruit', 2],
      ['wheat', 1],
    ],
    price: 160,
    tags: ['sweet', 'light'],
    learn: 0,
    star: 1,
  },
});
const BREWS = {
  ale: {
    at: 'brewery',
    n: 'Ale',
    ing: [
      ['barley', 2],
      ['hops', 1],
    ],
    days: 3,
    out: 3,
  },
  mead: { at: 'brewery', n: 'Mead', ing: [['honey', 3]], days: 4, out: 2 },
  wine: { at: 'winery', n: 'Wine', ing: [['grape', 4]], days: 5, out: 3 },
  cider: { at: 'winery', n: 'Cider', ing: [['apple', 3]], days: 3, out: 2 },
};
const VATS = 4;
Object.assign(BUILD, {
  brewery: {
    n: 'Brewery',
    cost: 8000,
    d: 'Copper kettles and four fermenting vats. Brew Ale from barley and hops, or Mead from honey.',
  },
  winery: {
    n: 'Winery',
    cost: 9000,
    d: 'A cool cellar with four oak vats. Make Wine from grapes, or Cider from apples.',
  },
});
const xget = (F, k, v) => F[k] || (F[k] = v);
// #region move fields from the old layouts onto the new field, plot for plot
/* move fields from the old layouts onto the new field, plot for plot */
hook(
  'farm',
  'v3.134: move fields from the old layouts onto the new…',
  fm0 =>
    function () {
      const F = fm0();
      if (F.lay !== 3) {
        F.lay = 3;
        try {
          const old = Object.keys(F.plots)
            .filter(k => !k.startsWith('g:'))
            .map(k => [k, k.split(',').map(Number)])
            .sort((a, b) => a[1][1] - b[1][1] || a[1][0] - b[1][0]);
          const spots = [];
          for (const y of FIELD_ROWS()) for (let x = FIELD_X0; x <= FIELD_X1; x++) spots.push(x + ',' + y);
          const np = {};
          for (const k in F.plots) if (k.startsWith('g:')) np[k] = F.plots[k];
          old.forEach(([k], i) => {
            if (i < spots.length) np[spots[i]] = F.plots[k];
          });
          F.plots = np;
        } catch (e) {
          console.warn(e);
        }
      }
      return F;
    }
);
function hsHave(id) {
  return (homeStock()[id] || 0) + (carried()[id] || 0);
}
function hsTake(id, n) {
  let g = takeHome(id, n);
  if (g < n) g += takeCarried(id, n - g);
  return g;
}
hook(
  'farmDay',
  'v3.134: move fields from the old layouts onto the new…',
  fd3 =>
    function (d, last) {
      const r = fd3(d, last);
      try {
        const F = farm(),
          C = F.crates,
          se = seasonAt(d),
          news = [];
        for (const k in F.orch || {}) {
          const t = F.orch[k];
          if (d - t.d >= TREE_GROW && FRUITS[t.k].s === se) C[t.k] = (C[t.k] || 0) + 1;
        }
        for (const k in F.vines || {}) {
          const v = F.vines[k];
          if (d - v.d >= VINE_GROW && (se === 'Summer' || se === 'Fall'))
            C.grape = (C.grape || 0) + (se === 'Fall' ? 2 : 1);
        }
        if (se !== 'Winter') for (const k in F.hives || {}) if (d > F.hives[k].d) C.honey = (C.honey || 0) + 1;
        for (const at of ['brewery', 'winery']) {
          const V = (F.vats || {})[at] || [];
          for (let i = V.length - 1; i >= 0; i--)
            if (V[i].done <= d) {
              C[V[i].b] = (C[V[i].b] || 0) + V[i].out;
              news.push(`The ${at} finished ${V[i].out} ${BREWS[V[i].b].n}.`);
              V.splice(i, 1);
            }
        }
        if (last && news.length) F.news = (F.news || []).concat(news).slice(-8);
      } catch (e) {
        console.warn(e);
      }
      return r;
    }
);
function farmRegrid() {
  if (IM && IM.id === 'farm' && S.scene === 'castle') {
    IM.grid = IM.build();
    CASTLE = IM.grid;
    drawCastleTex();
    renderMenu();
  }
}
function plantPerennial(kind, what) {
  const F = farm(),
    cost = what === 'tree' ? TREE_COST : what === 'vine' ? VINE_COST : HIVE_COST,
    spots = what === 'tree' ? ORCH_SPOTS : what === 'vine' ? VINE_SPOTS : HIVE_SPOTS,
    store = xget(F, what === 'tree' ? 'orch' : what === 'vine' ? 'vines' : 'hives', {});
  const free = spots.find(([x, y]) => !store[x + ',' + y]);
  if (!free || S.gil < cost) return null;
  S.gil -= cost;
  const d = S.flags.day || 1;
  store[free[0] + ',' + free[1]] = what === 'tree' ? { k: kind, d } : { d };
  farmRegrid();
  return free;
}
// #endregion
// #region the homestead sheet gets an Orchard tab
/* the homestead sheet gets an Orchard tab */
hook(
  'drawFarm',
  'v3.134: the homestead sheet gets an Orchard tab',
  df0 =>
    function () {
      df0();
      const tabs = $('fTabs');
      if (!tabs.querySelector('[data-ft="orchard"]')) {
        const b = tabs.querySelector('[data-ft="build"]');
        b.insertAdjacentHTML(
          'beforebegin',
          `<button type="button" class="chip" data-ft="orchard" aria-pressed="${fTab === 'orchard'}">Orchard</button>`
        );
      }
      if (fTab !== 'orchard') return;
      tabs.querySelectorAll('[data-ft]').forEach(x => x.setAttribute('aria-pressed', x.dataset.ft === 'orchard'));
      const F = farm(),
        O = F.orch || {},
        Vn = F.vines || {},
        Hv = F.hives || {},
        d = S.flags.day || 1,
        se = season();
      const row = (name, info, btns) =>
          `<div class="srow"><div class="sinfo"><b>${esc(name)}</b><span>${info}</span></div><div class="sbuy" style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">${btns}</div></div>`,
        btn = (lab, data, dis) =>
          `<button type="button" class="btn sm" ${data}${dis ? ' disabled' : ''}>${lab}</button>`;
      const treesLeft = ORCH_SPOTS.length - Object.keys(O).length,
        vLeft = VINE_SPOTS.length - Object.keys(Vn).length,
        hLeft = HIVE_SPOTS.length - Object.keys(Hv).length;
      let h = Object.entries(FRUITS)
        .map(([k, Fr]) => {
          const all = Object.values(O).filter(t => t.k === k),
            young = all.filter(t => d - t.d < TREE_GROW).length;
          return row(
            `${Fr.tree} tree`,
            `${all.length} planted${young ? ` (${young} still growing)` : ''} · ${Fr.n} each ${Fr.s}${Fr.s === se ? ' (in season now)' : ''} · ${Fr.sell} G each`,
            btn(`Plant · ${fmtG(TREE_COST)}`, `data-orch="${k}"`, !treesLeft || S.gil < TREE_COST)
          );
        })
        .join('');
      h += row(
        'Grape vine',
        `${Object.keys(Vn).length} of ${VINE_SPOTS.length} planted · grapes in Summer and Fall, for wine`,
        btn(`Plant · ${fmtG(VINE_COST)}`, 'data-vine="1"', !vLeft || S.gil < VINE_COST)
      );
      h += row(
        'Beehive',
        `${Object.keys(Hv).length} of ${HIVE_SPOTS.length} hives · honey every day except Winter`,
        btn(`Buy · ${fmtG(HIVE_COST)}`, 'data-hive="1"', !hLeft || S.gil < HIVE_COST)
      );
      h += `<p class="tip">Trees fruit ${TREE_GROW} days after planting, vines after ${VINE_GROW}. Fruit, grapes and honey go into the crates each morning, where the larder and your diner runners can use them. ${treesLeft} orchard spot${treesLeft === 1 ? '' : 's'} left. Barley and hops seeds are in the Seeds tab in Spring and Summer; brew them at the Brewery.</p>`;
      $('fList').innerHTML = h;
    }
);
setTimeout(
  () =>
    fOv.addEventListener('click', e => {
      const b = e.target.closest('[data-orch],[data-vine],[data-hive]');
      if (!b || b.disabled) return;
      if (b.dataset.orch) {
        const k = b.dataset.orch;
        fNote = plantPerennial(k, 'tree')
          ? `An ${FRUITS[k].tree} sapling is planted in the orchard. It fruits in ${TREE_GROW} days, each ${FRUITS[k].s}.`
          : 'No room or not enough gold.';
      }
      if (b.dataset.vine)
        fNote = plantPerennial(null, 'vine')
          ? `A grape vine goes in along the vineyard trellis. Grapes in ${VINE_GROW} days, in Summer and Fall.`
          : 'No room or not enough gold.';
      if (b.dataset.hive)
        fNote = plantPerennial(null, 'hive')
          ? 'A beehive is set among the wildflowers. Honey starts tomorrow.'
          : 'No room or not enough gold.';
      saveGame();
      drawFarm();
    }),
  0
);
// #endregion
// #region brewing: four vats in each building
/* brewing: four vats in each building */
function brewMenu(at) {
  const F = farm(),
    V = xget(xget(F, 'vats', {}), at, []),
    d = S.flags.day || 1,
    name = BUILD[at].n;
  const st = V.length
    ? V.map(
        v => `${BREWS[v.b].n} ready ${v.done <= d ? 'now' : v.done - d === 1 ? 'tomorrow' : `in ${v.done - d} days`}`
      ).join(', ')
    : 'all vats empty';
  const opts = Object.entries(BREWS).filter(([, B]) => B.at === at),
    lab = opts.map(([k, B]) => {
      const ok = V.length < VATS && B.ing.every(([i, n]) => hsHave(i) >= n);
      return `${ok ? '' : '(can’t) '}${B.n}: ${B.ing.map(([i, n]) => `${n} ${foodName(i)} (have ${hsHave(i)})`).join(' + ')} · ${B.days} days → ${B.out}`;
    });
  askChoice(`${name} · ${V.length} of ${VATS} vats in use: ${st}. Finished batches go to the crates each morning.`, [
    ...lab,
    'Done',
  ]).then(c => {
    if (c == null || c >= opts.length) return;
    const [k, B] = opts[c];
    if (V.length >= VATS) return showDialog(['Every vat is full. Come back when a batch is done.']);
    if (!B.ing.every(([i, n]) => hsHave(i) >= n))
      return showDialog([
        `Not enough ingredients for ${B.n}. ${B.ing.map(([i, n]) => `${n} ${foodName(i)}`).join(' and ')} needed, from your pack, the larder or the crates.`,
      ]);
    for (const [i, n] of B.ing) hsTake(i, n);
    V.push({ b: k, done: d + B.days, out: B.out });
    saveGame();
    showDialog([`A batch of ${B.n} is started. ${B.out} will be ready in ${B.days} days.`]);
  });
}
{
  layer('interact', 'farm@8627', function (ia7, tx, ty) {
    if (IM && IM.id === 'farm' && !npcAt(tx, ty) && CASTLE[ty] && CASTLE[ty][tx] === 'd') {
      const D = (IM.doors || {})[tx + ',' + ty];
      if (D && D.farmbrew) return brewMenu('brewery');
      if (D && D.farmwine) return brewMenu('winery');
    }
    if (IM && IM.id === 'farm' && !npcAt(tx, ty)) {
      const t = CASTLE[ty] && CASTLE[ty][tx],
        F = farm(),
        k = tx + ',' + ty,
        d = S.flags.day || 1;
      if (t === 'Ő') {
        const T = (F.orch || {})[k],
          Fr = FRUITS[T.k];
        return showDialog([
          d - T.d < TREE_GROW
            ? `A young ${Fr.tree.toLowerCase()} tree. It fruits in ${TREE_GROW - (d - T.d)} more day${TREE_GROW - (d - T.d) === 1 ? '' : 's'}.`
            : `A ${Fr.tree.toLowerCase()} tree. ${Fr.s === season() ? `Heavy with ${Fr.n.toLowerCase()}; Bobby picks them each morning.` : `It fruits in ${Fr.s}.`}`,
        ]);
      }
      if (t === 'Ű') return showDialog(['A grape vine on the trellis. Grapes come in Summer and Fall.']);
      if (t === 'Ĭ')
        return showDialog([
          season() === 'Winter'
            ? 'The hive is quiet for the winter.'
            : 'The hive hums. Honey goes into the crates every morning.',
        ]);
    }
    return ia7(tx, ty);
  });
}
for (const c of ['Ő', 'Ű', 'Ĭ']) C_BLOCK.add(c);
hook(
  'drawExtraTile',
  'v3.134: brewing: four vats in each building',
  de8 =>
    function (t, tx, ty, f, ch) {
      if (!(IM && IM.id === 'farm' && 'ŏŐŭŰĭĬǁ'.includes(t))) return de8(t, tx, ty, f, ch);
      const F = S.flags.farm ? farm() : {},
        k = tx + ',' + ty,
        d = S.flags.day || 1,
        se = season(),
        r = n => (((tx * 73856093) ^ (ty * 19349663) ^ (n * 83492791)) >>> 0) % 100;
      f('#48a838', 0, 0, 16, 16);
      f('#2f7c24', r(1) % 13, r(2) % 14);
      f('#2f7c24', (r(3) % 13) + 1, r(4) % 14);
      const flowers = () => {
        const cols = ['#f0e040', '#f08ac0', '#ffffff', '#b08af0', '#f0a040'];
        for (let n = 0; n < 5; n++) {
          const x = (r(n + 5) % 14) + 1,
            y = (r(n + 11) % 13) + 2;
          f('#2f7c24', x, y + 1, 1, 2);
          f(cols[(n + tx) % 5], x - 1, y, 3, 1);
          f(cols[(n + tx) % 5], x, y - 1, 1, 3);
        }
      };
      if (t === 'ǁ' || t === 'ĭ') {
        flowers();
        return;
      }
      if (t === 'ŏ') {
        f('#7a5a34', 4, 9, 8, 4);
        f('#8a6a44', 5, 9, 6, 1);
        return;
      }
      if (t === 'ŭ' || t === 'Ű') {
        f('#7a5a34', 7, 1, 2, 15);
        f('#a08060', 7, 1, 2, 1);
        f('#c8c8d0', 0, 4, 16, 1);
        f('#c8c8d0', 0, 9, 16, 1);
        if (t === 'ŭ') return;
        const v = (F.vines || {})[k],
          grown = v && d - v.d >= VINE_GROW;
        f('#3a8a2a', 2, 2, 12, 9);
        f('#2a6a1e', 3, 5, 10, 2);
        f('#5aa83a', 4, 3, 3, 2);
        f('#5aa83a', 10, 7, 3, 2);
        if (grown && (se === 'Summer' || se === 'Fall')) {
          for (const [x, y] of [
            [3, 10],
            [10, 10],
          ]) {
            f('#6a2a8a', x, y, 3, 2);
            f('#8a3aa8', x, y + 2, 2, 2);
            f('#4a1a6a', x + 1, y + 4, 1, 1);
          }
        }
        return;
      }
      if (t === 'Ő') {
        const T = (F.orch || {})[k];
        if (!T) return;
        const Fr = FRUITS[T.k],
          young = d - T.d < TREE_GROW;
        if (young) {
          f('#6a4220', 7, 9, 2, 6);
          f('#3a8a2a', 5, 5, 6, 5);
          f('#5aa83a', 6, 6, 2, 2);
          return;
        }
        f('#5a3a1e', 7, 10, 3, 6);
        f('#7a5030', 7, 10, 1, 6);
        f('#2a6a1e', 1, 1, 14, 10);
        f('#3a8a2a', 2, 0, 12, 10);
        f('#4a9a3a', 3, 1, 6, 4);
        f('#2a6a1e', 4, 8, 8, 3);
        if (Fr.s === se) {
          for (const [x, y] of [
            [3, 3],
            [9, 2],
            [12, 6],
            [5, 7],
            [8, 5],
          ]) {
            f(Fr.col, x, y, 2, 2);
            f('#ffffff', x, y, 1, 1);
          }
        } else if (se === 'Spring') {
          for (const [x, y] of [
            [4, 2],
            [10, 3],
            [7, 6],
            [12, 7],
          ])
            f('#f8c8d8', x, y, 2, 2);
        }
        return;
      }
      if (t === 'Ĭ') {
        flowers();
        f('#5a3a1e', 3, 13, 10, 2);
        f('#f0e8d0', 3, 6, 10, 7);
        f('#d8cca8', 3, 9, 10, 1);
        f('#c8a04a', 2, 4, 12, 2);
        f('#3a2418', 6, 11, 4, 1);
        if (se !== 'Winter')
          for (let n = 0; n < 3; n++) {
            const a = S.t * 3 + n * 2 + tx;
            f('#f0c020', Math.round(8 + Math.cos(a) * 6), Math.round(4 + Math.sin(a * 1.3) * 3), 1, 1);
          }
        return;
      }
    }
);
hook(
  'drawFarmBuilding',
  'v3.134: brewing: four vats in each building',
  dfb =>
    function (c, b) {
      if (b.farmb !== 'brew' && b.farmb !== 'wine') return dfb(c, b);
      const X = b.x * CT,
        Y = b.y * CT,
        w = b.w * CT,
        h = b.h * CT,
        f = (col, x, y, ww = 1, hh = 1) => {
          c.fillStyle = col;
          c.fillRect(X + x, Y + y, ww, hh);
        },
        dx = (b.door - b.x) * CT;
      f('#48a838', 0, 0, w, h);
      if (b.farmb === 'brew') {
        const ry = 20;
        for (let y = 0; y <= ry; y++) {
          const ins = Math.round((ry - y) * 1.3) + 2;
          f(y % 4 === 3 ? '#6a3a24' : '#8a4a2a', ins, y + 2, w - 2 * ins, 1);
        }
        f('#b87333', w - 18, 0, 6, 14);
        f('#d8945a', w - 18, 0, 2, 14);
        f('#8a5a2a', w - 19, 0, 8, 2);
        f('#3a2418', 1, ry + 1, w - 2, h - ry - 1);
        f('#c8b8a0', 2, ry + 2, w - 4, h - ry - 3);
        for (let x = 2; x < w - 2; x += 12) f('#5a3a1e', x, ry + 2, 2, h - ry - 3);
        f('#5a3a1e', 2, ry + 12, w - 4, 2);
        for (let y = h - 8; y < h - 1; y += 3)
          for (let x = 2; x < w - 2; x += 6) f('#8a8a9a', x + (((y / 3) | 0) % 2) * 3, y, 5, 2);
        f('#3a2418', dx + 2, 32, 12, h - 32);
        f('#6a4220', dx + 3, 33, 10, h - 33);
        f('#ffd34a', dx + 11, 44, 1, 2);
        f('#7a4a24', dx - 2, ry + 3, 20, 10);
        f('#a8703a', dx - 1, ry + 4, 18, 8);
        f('#5a3a1e', dx - 1, ry + 6, 18, 1);
        f('#5a3a1e', dx - 1, ry + 10, 18, 1);
        f('#f0e0a0', dx + 5, ry + 5, 6, 4);
        f('#ffffff', dx + 6, ry + 5, 4, 1);
        for (const wx of [6, w - 16]) {
          f('#3a2418', wx, ry + 16, 10, 9);
          f('#f0c870', wx + 1, ry + 17, 8, 7);
          f('#3a2418', wx + 5, ry + 17, 1, 7);
        }
        return;
      }
      const ry = 16;
      for (let y = 0; y <= ry; y++) {
        const ins = Math.round((ry - y) * 1.5) + 2;
        f(y % 4 === 2 ? '#a8402a' : '#c8583a', ins, y + 1, w - 2 * ins, 1);
      }
      f('#3a2418', 1, ry + 1, w - 2, h - ry - 1);
      f('#ece0c8', 2, ry + 2, w - 4, h - ry - 3);
      f('#d8c8a8', 2, h - 6, w - 4, 4);
      for (let k = 0; k < 12; k++) {
        f('#3a8a2a', 4 + ((k * 5) % (w - 10)), ry + 3 + ((k * 7) % 10), 3, 2);
      }
      for (const [x, y] of [
        [8, ry + 8],
        [w - 14, ry + 6],
      ]) {
        f('#6a2a8a', x, y, 3, 3);
        f('#8a3aa8', x + 1, y + 3, 2, 2);
      }
      f('#3a2418', dx + 2, 30, 12, h - 30);
      f('#5a2a3a', dx + 3, 31, 10, h - 31);
      f('#ffd34a', dx + 11, 40, 1, 2);
      f('#7a4a24', dx - 1, ry + 3, 18, 9);
      f('#a8703a', dx, ry + 4, 16, 7);
      f('#5a3a1e', dx, ry + 7, 16, 1);
      f('#6a2a8a', dx + 6, ry + 5, 4, 4);
    }
);
// #endregion
