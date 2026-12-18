/* ---------- v3.111: Hero's Diners › All locations › Inventory: every ingredient the menus need, at which diner, sortable,
   with a world map of where each one can be found ---------- */
const FOOD_IDS = () => [
  ...Object.keys(CUTS).map(k => 'm_' + k),
  ...FISH.map(f => f.id),
  ...Object.keys(CROPS),
  'egg',
  'milk',
];
const TER_N = {
  [T_SWAMP]: 'Croakmire Fen',
  [T_GRASS]: 'grassland',
  [T_FOREST]: 'forest',
  [T_DESERT]: 'desert',
  [T_SAND]: 'sandy shore',
  [T_HILLS]: 'hills',
  [T_ASH]: 'ash fields',
};
const SRC_COL = { any: '#ffd34a', night: '#b48cff', wx: '#5ab8f2', blood: '#ff4a4a', sea: '#7ae8ff', isle: '#ffb43a' };
const SRC_RANK = { blood: 1, wx: 2, night: 3, isle: 4, sea: 4, any: 5 };
const fmUp = s => s.charAt(0).toUpperCase() + s.slice(1);
const monNm = m => (MON[m] && MON[m].name) || (MON['n_' + m] && MON['n_' + m].name) || fmUp(m);
// #region where a monster lives: terrain by condition, isles, dungeons, bosses
/* where a monster lives: terrain by condition, isles, dungeons, bosses */
function monWhere(m) {
  const R = { ter: [], isle: [], dun: [], text: [] };
  const has = tbl => tbl && tbl.some(f => f.some(x => monBase(x) === m));
  const per = (tbl, cond) => {
    const ts = [];
    for (const t in tbl) if (has(tbl[t])) ts.push(+t);
    if (ts.length) R.ter.push({ ts, cond });
  };
  per(ENC, 'any');
  per(ENC_NIGHT, 'night');
  per(NIGHT_NEW, 'night');
  per(ENC_RAIN, 'rain');
  per(ENC_STORM, 'storm');
  per(ENC_CLOUDY, 'cloudy');
  if (has(ENC_BLOOD))
    R.ter.push({
      ts: Object.keys(ENC)
        .map(Number)
        .filter(t => t !== T_SWAMP),
      cond: 'blood',
    });
  if (has(ENC_SW)) R.isle.push({ s: 'sw' });
  if (has(ENC_NE)) R.isle.push({ s: 'ne' });
  if (has(NIGHT_ISLE.sw)) R.isle.push({ s: 'sw', night: 1 });
  if (has(NIGHT_ISLE.ne)) R.isle.push({ s: 'ne', night: 1 });
  R.sea = [];
  if (has(SEA_DAY)) R.sea.push('day');
  if (has(SEA_NIGHT)) R.sea.push('night');
  for (const k of Object.keys(MAPS)) {
    if (/^(tw|bw|sk|rh|wd)\d/.test(k)) continue;
    const M = MAPS[k];
    if (!M || !Array.isArray(M.enc)) continue;
    if (has(M.enc)) R.dun.push(k);
  }
  if (TW_BASE.includes(m)) R.dun.push('tower');
  if (/^sk\d_/.test(m) || m === 'harpyqueen') R.dun.push('skytree');
  if (/^rh\d_/.test(m) || m === 'hareking') R.dun.push('warren');
  if (/^wd\d+_/.test(m) || m === 'moonfang') R.dun.push('wolfden');
  if (BW_BASE.includes(m)) R.dun.push('gloam');
  return R;
}
const DUN_PLACE = id =>
  /^mt\d/.test(id)
    ? { land: 'mountain', n: 'Frostfang Peak' }
    : /^dd\d/.test(id)
      ? { land: 'delve', n: 'Deepdelve Mine' }
      : id === 'tower'
        ? { land: 'tower', n: 'Tower of Aether' }
        : id === 'skytree'
          ? { land: 'skytree', n: 'The Sky Tree' }
          : id === 'warren'
            ? { land: 'warren', n: 'The Rabbit Hole' }
            : id === 'wolfden'
              ? { land: 'wolfden', n: 'The Wolf Den' }
              : id === 'gloam'
                ? { chasm: 1, n: 'Gloamhollow Depths (airship into the chasm)' }
                : { n: (MAPS[id] && MAPS[id].name) || id };
// #endregion
// #region everything about where one food comes from
/* everything about where one food comes from */
function foodSources(id) {
  const S0 = { tiles: {}, marks: [], lines: [] };
  const mark = m => {
    if (!S0.marks.some(x => x.n === m.n)) S0.marks.push(m);
  };
  const tile = (k, c) => {
    const o = S0.tiles[k];
    if (!o || SRC_RANK[c] < SRC_RANK[o]) S0.tiles[k] = c;
  };
  if (FISHD[id] && FISHD[id].fresh) {
    S0.lines.push('Fishing from the dock at Willow Pond, just east of the homestead (restocks every day)');
    const pl = WORLD.lands.find(l => l.id === 'pond');
    if (pl) mark({ x: pl.x / TS, y: pl.y / TS, n: 'Willow Pond' });
    return S0;
  }
  if (FISHD[id]) {
    const f = FISHD[id];
    S0.lines.push(f.isle ? 'Fishing from the sailboat near the far isles' : 'Fishing from the sailboat out at sea');
    for (let y = 0; y < HT; y++)
      for (let x = 0; x < WT; x++) {
        const t = WORLD.at(x, y);
        if (t !== T_DEEP && t !== T_SHAL) continue;
        if (f.isle) {
          const k = y * WT + x;
          let near = false;
          for (const s of ['sw', 'ne'])
            if (WORLD.isles2 && WORLD.isles2[s])
              for (const dy of [-3, 0, 3])
                for (const dx of [-3, 0, 3]) if (WORLD.isles2[s].set.has((y + dy) * WT + x + dx)) near = true;
          if (!near) continue;
        }
        tile(y * WT + x, 'sea');
      }
    return S0;
  }
  if (CROPS[id]) {
    const c = CROPS[id];
    S0.lines.push(`Grown in the homestead fields${c.s ? ` (${c.s})` : ''}; harvests go into the farm crates`);
    const f = WORLD.lands.find(l => l.id === 'farm');
    if (f) mark({ x: f.x / TS, y: f.y / TS, n: 'Homestead' });
    return S0;
  }
  if (id === 'egg' || id === 'milk') {
    S0.lines.push(
      id === 'egg'
        ? 'Laid by the homestead chickens (needs the coop), 3 a day each'
        : 'From the homestead cows (needs the barn), 1 a day each'
    );
    const f = WORLD.lands.find(l => l.id === 'farm');
    if (f) mark({ x: f.x / TS, y: f.y / TS, n: 'Homestead' });
    if (id === 'egg') {
      S0.lines.push(
        'Every bird drops one after battle: all the birds of the Sky Tree (the Harpy Queen leaves 6), and Frost Harpies, Storm Harpies, Thunderbirds and Emberwings out in the world'
      );
      const t = WORLD.lands.find(l => l.id === 'skytree');
      if (t) mark({ x: t.x / TS, y: t.y / TS, n: 'The Sky Tree' });
    }
    return S0;
  }
  if (!id.startsWith('m_')) return S0;
  const cut = id.slice(2);
  if (cut === 'jerky') {
    S0.lines.push('Dropped by any monster that has no cut of its own');
    return S0;
  }
  const mons = Object.keys(CUT_OF).filter(m => CUT_OF[m] === cut || (CUTS[CUT_OF[m]] && CUTS[CUT_OF[m]].alt === cut));
  const isleTiles = s => (WORLD.isles2 && WORLD.isles2[s] ? [...WORLD.isles2[s].set] : []);
  const dDone = {};
  for (const m of mons) {
    const pre = (/^(sk|rh|wd)\d+_/.exec(m) || [])[1];
    if (pre) {
      if (dDone[pre]) continue;
      dDone[pre] = 1;
    }
    const R = monWhere(m),
      parts = [];
    for (const { ts, cond } of R.ter) {
      const cc = cond === 'any' ? 'any' : cond === 'night' ? 'night' : cond === 'blood' ? 'blood' : 'wx';
      for (let y = 0; y < HT; y++)
        for (let x = 0; x < WT; x++) {
          const k = y * WT + x;
          if (!ts.includes(WORLD.at(x, y))) continue;
          if (isleOf((x + 0.5) * TS, (y + 0.5) * TS)) continue;
          if (cond === 'blood' && inValley((x + 0.5) * TS, (y + 0.5) * TS)) continue;
          tile(k, cc);
        }
      const where =
        cond === 'blood'
          ? 'anywhere on land'
          : ts
              .map(t => TER_N[t])
              .filter(Boolean)
              .join(', ');
      parts.push(
        `${where} ${{ any: m === 'thornhare' ? 'by day' : '', night: 'at night', rain: 'in the rain', storm: 'in storms', cloudy: 'on cloudy days', blood: 'on Blood Moon nights' }[cond]}`.trim()
      );
    }
    for (const { s, night } of R.isle) {
      for (const k of isleTiles(s)) tile(k, night ? 'night' : 'isle');
      parts.push((s === 'sw' ? 'the south-west isles' : 'the north-east isles') + (night ? ' at night' : ''));
    }
    if (R.sea.length) {
      for (let y = 0; y < HT; y++) for (let x = 0; x < WT; x++) if (WORLD.at(x, y) === T_DEEP) tile(y * WT + x, 'sea');
      parts.push(`the open sea by sailboat${R.sea.length === 2 ? '' : R.sea[0] === 'day' ? ' by day' : ' at night'}`);
    }
    for (const d of R.dun) {
      const P = DUN_PLACE(d);
      const nm = /^mt|^dd/.test(d) ? MAPS[d].name : P.n;
      parts.push(nm);
      if (P.land) {
        const l = WORLD.lands.find(x => x.id === P.land);
        if (l) mark({ x: l.x / TS, y: l.y / TS, n: P.n.split(' (')[0] });
      } else if (P.chasm && WORLD.chasm) mark({ x: WORLD.chasm.x + 0.5, y: WORLD.chasm.y + 0.5, n: 'Gloamhollow' });
    }
    if (!parts.length)
      parts.push(/king|icon|tg\d|worm|knight|lich|eidolon|monk|ward/.test(m) ? 'a boss fight' : 'a rare encounter');
    S0.lines.push(
      `${/^sk\d_/.test(m) ? 'Birds of the Sky Tree' : /^rh\d_/.test(m) ? 'Hares of the Rabbit Hole' : /^wd\d+_/.test(m) ? 'Wolves of the Wolf Den' : monNm(m)}: ${[...new Set(parts)].join('; ')}`
    );
  }
  if (!mons.length) S0.lines.push('No monster drops this right now');
  return S0;
}
function specSources(spec) {
  if (!spec.startsWith('any:')) return foodSources(spec);
  const out = { tiles: {}, marks: [], lines: [] };
  for (const id of FOOD_IDS().filter(i => fits(spec, i))) {
    const s = foodSources(id);
    for (const k in s.tiles) {
      const o = out.tiles[k],
        c = s.tiles[k];
      if (!o || SRC_RANK[c] < SRC_RANK[o]) out.tiles[k] = c;
    }
    for (const m of s.marks) if (!out.marks.some(x => x.n === m.n)) out.marks.push(m);
  }
  return out;
}
// #endregion
// #region what each diner needs
/* what each diner needs */
function allNeeds(days) {
  const out = [],
    day = S.flags.day || 1,
    Hm = homeStock(),
    P = carried();
  for (const [t, D] of Object.entries(dinersAll())) {
    dinerStats(D);
    const M = (D.menu || []).map(id => RECIPES[id]).filter(Boolean);
    if (!M.length) continue;
    const W = (D.log || []).filter(e => e.day > day - 7),
      U = {};
    for (const e of W) for (const [k, n] of Object.entries(e.used || {})) U[k] = (U[k] || 0) + n;
    const specs = [];
    for (const R of M)
      for (const [s, q] of R.ing) {
        let o = specs.find(x => x.s === s);
        if (!o) specs.push((o = { s, q: 0, by: [] }));
        if (!o.by.includes(R.n)) o.by.push(R.n);
        o.q += q;
      }
    const K = D.stock || {};
    for (const o of specs) {
      const ids = FOOD_IDS().filter(i => fits(o.s, i)),
        sum = src => ids.reduce((a, i) => a + (src[i] || 0), 0),
        use = ids.reduce((a, i) => a + (U[i] || 0), 0);
      const est = !W.length,
        perDay = est ? o.q * 4 : use / W.length,
        kitchen = sum(K),
        need = Math.max(0, Math.ceil(perDay * days) - kitchen);
      out.push({
        t,
        town: (MAPS[t] && MAPS[t].name) || t,
        spec: o.s,
        item: fmUp(ingName(o.s)),
        by: o.by,
        kitchen,
        perDay,
        est,
        need,
        home: sum(Hm),
        pack: sum(P),
      });
    }
  }
  return out;
}
function dinerAllInv() {
  const days = DUI.idays || 3,
    sort = DUI.isort || 'item',
    rows = allNeeds(days);
  if (!rows.length) return '<p class="tip">None of your diners has anything on the menu yet.</p>';
  const short = rows.filter(r => r.need > 0),
    cover = short.filter(r => r.need <= r.home + r.pack).length;
  if (!DUI.isel || !rows.some(r => r.spec === DUI.isel || fits(r.spec, DUI.isel)))
    DUI.isel = (short.slice().sort((a, b) => b.need - a.need)[0] || rows[0]).spec;
  const seg = (attr, cur, opts) =>
    `<span class="seg">${opts.map(([v, l]) => `<button type="button" class="btn sm" data-${attr}="${v}" aria-pressed="${String(cur) === String(v)}">${l}</button>`).join('')}</span>`;
  let h = `<div class="dinvctl">${seg('isort', sort, [
    ['item', 'By item'],
    ['diner', 'By diner'],
  ])}${seg('idays', days, [
    [3, 'Cover 3 days'],
    [7, 'Cover 7 days'],
  ])}</div>`;
  h += `<p class="tip" style="margin:4px 0">${short.length ? `${short.length} ingredient${short.length > 1 ? 's' : ''} short across your diners; ${cover} can be covered from the homestead or your pack.` : 'Every kitchen has enough for the next ' + days + ' days.'} Tap a row to see where it’s found.</p>`;
  /* the map */
  const sel = DUI.isel,
    selName = fmUp(sel.startsWith('any:') ? ingName(sel) : foodName(sel));
  h += `<p class="lab">Where to find: ${esc(selName)}</p><div class="dinvmap"><canvas id="dinvMap" width="${WT * 4}" height="${HT * 4}"></canvas></div><div class="dsleg" id="dinvLeg"></div><div id="dinvSrc"></div>`;
  /* the table */
  const grp = sort === 'item' ? r => r.item : r => r.town,
    keys = [...new Set(rows.map(grp))].sort((a, b) =>
      sort === 'diner'
        ? a.localeCompare(b)
        : rows.filter(r => grp(r) === b).reduce((s, r) => s + r.need, 0) -
            rows.filter(r => grp(r) === a).reduce((s, r) => s + r.need, 0) || a.localeCompare(b)
    );
  const needCell = r =>
    r.need <= 0
      ? '<span style="color:#7ad86a">0</span>'
      : `<span style="color:${r.need <= r.home + r.pack ? '#ffd34a' : '#ff6a5a'}">${r.need}</span>`;
  for (const k of keys) {
    const G = rows
      .filter(r => grp(r) === k)
      .sort(
        (a, b) => b.need - a.need || (sort === 'item' ? a.town.localeCompare(b.town) : a.item.localeCompare(b.item))
      );
    const tot = G.reduce((s, r) => s + r.need, 0);
    h +=
      `<p class="lab">${esc(k)}${tot ? ` · need ${tot}` : ''}${sort === 'item' ? ` · home ${G[0].home} · pack ${G[0].pack}` : ''}</p><table class="rtab dinv"><thead><tr><th style="text-align:left">${sort === 'item' ? 'Diner' : 'Item'}</th><th>Kitchen</th><th>Use/day</th><th>Need</th>${sort === 'diner' ? '<th>Home</th><th>Pack</th>' : ''}</tr></thead><tbody>` +
      G.map(
        r =>
          `<tr data-isel="${esc(r.spec)}" class="${r.spec === sel ? 'on' : ''}" title="${esc(r.by.join(', '))}"><td>${esc(sort === 'item' ? r.town : r.item)}</td><td>${r.kitchen}</td><td>${r.perDay ? (r.perDay < 10 ? r.perDay.toFixed(1) : Math.round(r.perDay)) : '0'}${r.est ? '*' : ''}</td><td>${needCell(r)}</td>${sort === 'diner' ? `<td>${r.home}</td><td>${r.pack}</td>` : ''}</tr>`
      ).join('') +
      '</tbody></table>';
  }
  h +=
    '<p class="tip">Need = enough for the chosen days at the last week’s pace, minus what’s in that kitchen. Gold: you have enough at home or in your pack; red: you’ll have to hunt, fish or farm more. * = estimated (no sales yet).</p>';
  return h;
}
function drawInvMap() {
  const cvs = $('dinvMap');
  if (!cvs) return;
  const x = cvs.getContext('2d'),
    K = 4,
    sel = DUI.isel;
  x.imageSmoothingEnabled = false;
  x.fillStyle = '#14203a';
  x.fillRect(0, 0, cvs.width, cvs.height);
  if (worldMini) x.drawImage(worldMini, 0, 0, WT, HT, 0, 0, WT * K, HT * K);
  x.fillStyle = 'rgba(8,10,20,.45)';
  x.fillRect(0, 0, cvs.width, cvs.height);
  const src = specSources(sel),
    used = new Set();
  for (const k in src.tiles) {
    const c = src.tiles[k],
      tx = k % WT,
      ty = Math.floor(k / WT);
    used.add(c);
    x.fillStyle = 'rgba(0,0,0,.55)';
    x.fillRect(tx * K + 1, ty * K + 1, 2, 2);
    x.fillStyle = SRC_COL[c];
    x.fillRect(tx * K + 1, ty * K + 1, 2, 2);
    x.fillRect(tx * K + ((tx + ty) % 2 ? 0 : 2), ty * K + ((tx + ty) % 2 ? 2 : 0), 1, 1);
  }
  /* diners that need it */
  const need = allNeeds(DUI.idays || 3).filter(r => r.spec === sel || fits(r.spec, sel) || fits(sel, r.spec));
  for (const r of need) {
    const l = WORLD.lands.find(o => o.id === r.t);
    if (!l) continue;
    const px = (l.x / TS) * K,
      py = (l.y / TS) * K;
    x.fillStyle = '#000';
    x.fillRect(px - 5, py - 5, 10, 10);
    x.fillStyle = r.need > 0 ? '#ff6a5a' : '#7ad86a';
    x.fillRect(px - 4, py - 4, 8, 8);
    x.fillStyle = '#fff';
    x.fillRect(px - 1, py - 3, 2, 6);
    x.font = 'bold 9px monospace';
    x.textBaseline = 'middle';
    const tw = x.measureText(r.town).width,
      lx = Math.min(cvs.width - tw - 4, px + 8);
    x.fillStyle = 'rgba(0,0,0,.7)';
    x.fillRect(lx - 2, py + 4, tw + 4, 11);
    x.fillStyle = r.need > 0 ? '#ffb0a8' : '#c8f0c0';
    x.fillText(r.town, lx, py + 10);
  }
  x.font = 'bold 10px monospace';
  x.textBaseline = 'middle';
  for (const m of src.marks) {
    const px = m.x * K,
      py = m.y * K;
    x.fillStyle = '#000';
    x.beginPath();
    x.moveTo(px, py - 8);
    x.lineTo(px + 8, py);
    x.lineTo(px, py + 8);
    x.lineTo(px - 8, py);
    x.fill();
    x.fillStyle = '#ffd34a';
    x.beginPath();
    x.moveTo(px, py - 6);
    x.lineTo(px + 6, py);
    x.lineTo(px, py + 6);
    x.lineTo(px - 6, py);
    x.fill();
    const tw = x.measureText(m.n).width,
      lx = Math.min(cvs.width - tw - 4, Math.max(2, px + 10));
    x.fillStyle = 'rgba(0,0,0,.75)';
    x.fillRect(lx - 2, py - 7, tw + 4, 14);
    x.fillStyle = '#fff';
    x.fillText(m.n, lx, py);
  }
  const L = [
    ['any', 'Any time'],
    ['night', 'At night'],
    ['wx', 'Rain / storm / clouds'],
    ['blood', 'Blood Moon'],
    ['isle', 'Far isles'],
    ['sea', 'Fishing waters'],
  ]
    .filter(([k]) => used.has(k))
    .map(([k, n]) => `<span><i style="background:${SRC_COL[k]}"></i>${n}</span>`);
  if (src.marks.length)
    L.push('<span><i style="background:#ffd34a;transform:rotate(45deg) scale(.8)"></i>Dungeon / place</span>');
  if (need.length) L.push('<span><i style="background:#ff6a5a"></i>Diner that needs it</span>');
  $('dinvLeg').innerHTML = L.join('');
  const lines = sel.startsWith('any:')
    ? FOOD_IDS()
        .filter(i => fits(sel, i))
        .map(i => {
          const s = foodSources(i);
          return `<b>${esc(foodName(i))}</b> · ${esc(s.lines.join(' · ') || '—')}`;
        })
    : foodSources(sel).lines.map(esc);
  $('dinvSrc').innerHTML = `<ul class="dinvsrc">${lines.map(l => `<li>${l}</li>`).join('')}</ul>`;
}
// #endregion
// #region the All locations screen gets two tabs: Report and Inventory
/* the All locations screen gets two tabs: Report and Inventory */
hook(
  'drawDiner',
  'v3.111: the All locations screen gets two tabs: Report…',
  dd0 =>
    function () {
      dd0();
      if (!DUI.all) return;
      const tab = DUI.atab || 'rep';
      $('dTabs').innerHTML = [
        ['rep', 'Report'],
        ['inv', 'Inventory'],
      ]
        .map(
          ([k, n]) => `<button type="button" class="ffm-cmd" data-atab="${k}" aria-pressed="${tab === k}">${n}</button>`
        )
        .join('');
      if (tab !== 'inv') return;
      $('dTitle').textContent = 'Hero’s Diners · Inventory';
      $('dMsg').textContent = 'Ingredients every menu needs, at every diner, and where in the world to get them.';
      $('dList').innerHTML = dinerAllInv();
      drawInvMap();
    }
);
dOv.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-atab],[data-isort],[data-idays],[data-isel]');
    if (!b || !DUI.all) return;
    e.stopPropagation();
    if (b.dataset.atab) DUI.atab = b.dataset.atab;
    else if (b.dataset.isort) DUI.isort = b.dataset.isort;
    else if (b.dataset.idays) DUI.idays = +b.dataset.idays;
    else if (b.dataset.isel) {
      DUI.isel = b.dataset.isel;
      const sc = $('dList').closest('.ffj-body') || $('dList');
      drawDiner();
      const m = $('dinvMap');
      if (m) m.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      return;
    }
    drawDiner();
  },
  true
);
// #endregion
// #region v3.118: put gold back into a diner's till: to cover wages, or just to keep a…
/* v3.118: put gold back into a diner's till: to cover wages, or just to keep a float */
dOv.addEventListener(
  'click',
  async e => {
    const b = e.target.closest('[data-dact="deposit"]');
    if (!b || b.disabled) return;
    e.stopPropagation();
    e.preventDefault();
    const t = DUI.t,
      D = dinerOf(t);
    if (!D) return;
    dinerStats(D);
    const opts = [100, 500, 1000, 5000, 10000].filter(v => v <= S.gil);
    if (!opts.length) {
      DUI.note = 'You don’t have any gold to put in.';
      return drawDiner();
    }
    const owed = D.till < 0 ? -D.till : 0,
      labels = opts.map(v => fmtG(v)),
      all = S.gil;
    if (!opts.includes(all) && all > 0) {
      opts.push(all);
      labels.push(`All of it (${fmtG(all)})`);
    }
    if (owed && owed <= S.gil && !opts.includes(owed)) {
      opts.unshift(owed);
      labels.unshift(`Just the wages owed (${fmtG(owed)})`);
    }
    const c = await askChoice(
      `Put gold into the ${(MAPS[t] && MAPS[t].name) || ''} till? It holds ${fmtG(D.till)} now; you carry ${fmtG(S.gil)}.`,
      [...labels, 'Cancel']
    );
    if (c == null || c >= opts.length) {
      return drawDiner();
    }
    const v = Math.min(opts[c], S.gil);
    S.gil -= v;
    D.till += v;
    D.cash.paidIn += v;
    DUI.note = `Put ${fmtG(v)} into the till. It now holds ${fmtG(D.till)}.`;
    try {
      saveGame();
    } catch (_) {
      errNote(_, 68);
    }
    drawDiner();
  },
  true
);
// #endregion
// #region v3.119: press and hold Store / Pack / +10 (and the Stock tab's +1 / Take) to…
/* v3.119: press and hold Store / Pack / +10 (and the Stock tab's +1 / Take) to keep repeating */
{
  const REP = /^(lst|lpk|lpk10|put|take):/;
  let H = null,
    eat = false;
  const stop = () => {
    if (!H) return;
    clearTimeout(H.t);
    H = null;
  };
  const fire = () => {
    if (!H) return;
    const b = [...dOv.querySelectorAll('[data-dact]')].find(x => x.dataset.dact === H.act);
    if (!b || b.disabled) {
      stop();
      return;
    }
    eat = true;
    b.click();
    H.n++;
    try {
      if (H.n % 5 === 0 && navigator.vibrate) navigator.vibrate(8);
    } catch (_) {
      errNote(_, 69);
    }
    H.t = setTimeout(fire, H.n < 6 ? 150 : H.n < 20 ? 90 : 55);
  };
  dOv.addEventListener(
    'pointerdown',
    e => {
      const b = e.target.closest('[data-dact]');
      if (!b || b.disabled || !REP.test(b.dataset.dact)) return;
      stop();
      eat = false;
      H = { act: b.dataset.dact, x: e.clientX, y: e.clientY, n: 0, t: setTimeout(fire, 420) };
    },
    true
  );
  dOv.addEventListener(
    'pointermove',
    e => {
      if (H && Math.hypot(e.clientX - H.x, e.clientY - H.y) > 10) stop();
    },
    true
  );
  for (const ev of ['pointerup', 'pointercancel'])
    document.addEventListener(
      ev,
      () => {
        const was = H && H.n > 0;
        stop();
        if (was) eat = true;
        setTimeout(() => {
          eat = false;
        }, 350);
      },
      true
    );
  dOv.addEventListener(
    'click',
    e => {
      if (!eat || !e.isTrusted) return;
      const b = e.target.closest('[data-dact]');
      if (b && REP.test(b.dataset.dact)) {
        e.stopImmediatePropagation();
        e.preventDefault();
        eat = false;
      }
    },
    true
  );
  dOv.addEventListener(
    'contextmenu',
    e => {
      if (e.target.closest('[data-dact]')) e.preventDefault();
    },
    true
  );
}
// #endregion
// #region v3.108: on the world map, castle walls (and houses) in the row in front of…
/* v3.108: on the world map, castle walls (and houses) in the row in front of the hero are drawn over him, so walking
   along the outside of a wall puts him behind it instead of standing on the battlements */
hook(
  'drawWalker',
  'v3.111: v3.108: on the world map, castle walls (and…',
  dw0 =>
    function () {
      dw0();
      const w = S.world;
      if (!w || w.camping || S.isleView || !WORLD || !WORLD.at) return;
      const f = S.flags || {};
      if ((f.ship && f.ship.boarded) || (f.boat && f.boat.boarded)) return;
      const T = Math.floor(S.t * 1.6) % 2 ? tex2 : tex;
      if (!T) return;
      const Z = S.zoom || 1,
        ox = Math.round(w.x - (Z * W) / 2) - (W / 2 - (Z * W) / 2),
        oy = Math.round(w.y - (Z * H) / 2) - (H / 2 - (Z * H) / 2);
      const hx0 = W / 2 - 10,
        hx1 = W / 2 + 10,
        hy0 = PY - 22,
        hy1 = PY + 3,
        row = Math.floor(w.y / TS);
      const ty0 = Math.max(row + 1, Math.floor((hy0 + oy) / TS)),
        ty1 = Math.floor((hy1 + oy) / TS),
        tx0 = Math.floor((hx0 + ox) / TS),
        tx1 = Math.floor((hx1 + ox) / TS);
      if (ty0 > ty1) return;
      let any = false;
      for (let ty = ty0; ty <= ty1 && !any; ty++)
        for (let tx = tx0; tx <= tx1; tx++) {
          const tt = WORLD.at(tx, ty);
          if (tt === T_WALL || tt === T_HOUSE) {
            any = true;
            break;
          }
        }
      if (!any) return;
      ctx.save();
      ctx.beginPath();
      ctx.rect(hx0, hy0, hx1 - hx0, hy1 - hy0);
      ctx.clip();
      for (let ty = ty0; ty <= ty1; ty++)
        for (let tx = tx0; tx <= tx1; tx++) {
          const tt = WORLD.at(tx, ty);
          if (tt !== T_WALL && tt !== T_HOUSE) continue;
          const sx = tx * TS,
            sy = ty * TS;
          ctx.drawImage(T, sx + PAD, sy + PAD, TS, TS, sx - ox, sy - oy, TS, TS);
        }
      ctx.restore();
    }
);
// #endregion
// #region v3.108: camping matches the weather: clouds over the stars, rain drumming on…
/* v3.108: camping matches the weather: clouds over the stars, rain drumming on the tent, and lightning in a storm */
function campSky(c, t, w) {
  if (w === 'clear') return;
  const heavy = w !== 'cloudy';
  if (heavy) {
    const g = c.createLinearGradient(0, 0, 0, 70);
    g.addColorStop(0, w === 'storm' ? 'rgba(22,24,34,.97)' : 'rgba(34,38,52,.94)');
    g.addColorStop(0.75, w === 'storm' ? 'rgba(22,24,34,.9)' : 'rgba(34,38,52,.82)');
    g.addColorStop(1, 'rgba(34,38,52,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, W, 70);
  }
  const n = heavy ? 14 : 9;
  for (let k = 0; k < n; k++) {
    const sp = heavy ? 7 : 4,
      x = ((cRand(k + 300) * (W + 80) + t * sp * (1 + cRand(k + 7))) % (W + 80)) - 40,
      y = 4 + cRand(k + 40) * (heavy ? 34 : 40),
      rx = 22 + cRand(k + 11) * 22,
      ry = 6 + cRand(k + 19) * 5;
    c.fillStyle = heavy ? (k % 2 ? '#2a2e3e' : '#343a4c') : k % 2 ? 'rgba(60,66,96,.92)' : 'rgba(78,84,116,.9)';
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, 7);
    c.fill();
    c.fillStyle = heavy ? '#3e4458' : 'rgba(110,116,150,.55)';
    c.beginPath();
    c.ellipse(x - 4, y - 3, rx * 0.6, ry * 0.55, 0, 0, 7);
    c.fill();
  }
  /* the treeline goes back in front of the clouds */
  c.fillStyle = '#0b1a10';
  for (let x = -6; x < W + 10; x += 13) {
    const hh = 18 + cRand(x) * 14;
    c.beginPath();
    c.moveTo(x, 92);
    c.lineTo(x + 7, 92 - hh);
    c.lineTo(x + 14, 92);
    c.fill();
  }
}
function campWeather(c, t, w) {
  if (w !== 'rain' && w !== 'storm') return;
  if (season() === 'Winter') {
    const bl = w === 'storm',
      N = bl ? 150 : 90;
    c.save();
    c.globalAlpha *= 0.9;
    c.fillStyle = '#ffffff';
    for (let k = 0; k < N; k++) {
      const sp = 14 + cRand(k + 500) * 18 * (bl ? 1.6 : 1),
        y = ((cRand(k + 600) * (H + 10) + t * sp) % (H + 10)) - 5,
        x = (cRand(k + 700) * (W + 20) + t * (bl ? -40 : -6) + Math.sin(t * 1.2 + k) * 5) % (W + 20);
      const xx = x < -10 ? x + W + 20 : x,
        s = cRand(k + 800) < 0.3 ? 2 : 1;
      c.fillRect(Math.round(xx), Math.round(y), s, s);
    }
    c.fillStyle = 'rgba(240,246,255,.85)';
    c.fillRect(0, H - 10, W, 10);
    for (let x = 0; x < W; x += 6) c.fillRect(x, H - 11 - Math.round(cRand(x + 1300) * 2), 5, 2);
    c.restore();
    if (bl) {
      c.fillStyle = `rgba(230,238,255,${0.15 + 0.1 * Math.sin(t * 2)})`;
      c.fillRect(0, 0, W, H);
    }
    return;
  }
  const storm = w === 'storm',
    N = storm ? 130 : 80,
    slant = storm ? 0.45 : 0.18,
    len = storm ? 9 : 7,
    v = storm ? 230 : 180;
  c.save();
  c.globalAlpha *= 0.75;
  c.strokeStyle = '#a8c0e8';
  c.lineWidth = 1;
  c.beginPath();
  for (let k = 0; k < N; k++) {
    const y = ((cRand(k + 500) * (H + 20) + t * v * (0.8 + cRand(k + 600) * 0.4)) % (H + 20)) - 10,
      x = (cRand(k + 700) * (W + 40) - t * v * slant) % (W + 40);
    const xx = x < -20 ? x + W + 40 : x;
    c.moveTo(Math.round(xx), Math.round(y));
    c.lineTo(Math.round(xx - len * slant), Math.round(y + len));
  }
  c.stroke();
  c.restore();
  c.fillStyle = 'rgba(190,210,240,.7)';
  for (let k = 0; k < (storm ? 22 : 14); k++) {
    const ph = (t * 3 + cRand(k + 800) * 5) % 1,
      x = Math.round(cRand(k + 900) * W),
      y = Math.round(98 + cRand(k + 950) * 44);
    if (ph < 0.35) {
      const r = 1 + Math.round(ph * 6);
      c.fillRect(x - r, y, 1, 1);
      c.fillRect(x + r, y, 1, 1);
      c.fillRect(x, y - 1, 1, 1);
    }
  }
  if (storm) {
    const P = 2.6,
      cyc = Math.floor(t / P),
      ph = t - cyc * P,
      at = 0.4 + cRand(cyc + 1000) * 1.4;
    if (ph >= at && ph < at + 0.45) {
      const q = (ph - at) / 0.45,
        fl = q < 0.12 ? 1 : q < 0.22 ? 0.2 : q < 0.32 ? 0.8 : Math.max(0, 1 - q) * 0.5;
      c.fillStyle = `rgba(230,236,255,${fl * 0.55})`;
      c.fillRect(0, 0, W, H);
      if (q < 0.35) {
        let x = 40 + cRand(cyc + 1100) * (W - 80),
          y = 0;
        c.strokeStyle = '#ffffff';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(x, y);
        while (y < 84) {
          x += (cRand(cyc * 7 + y) - 0.5) * 16;
          y += 8 + cRand(cyc + y) * 6;
          c.lineTo(x, y);
        }
        c.stroke();
        c.lineWidth = 1;
      }
    }
  }
}
hook(
  'campScene',
  'v3.111: v3.108: camping matches the weather: clouds…',
  cs0 =>
    function (ms) {
      const outdoors = S.scene === 'map' || (S.scene === 'castle' && IM && OUTDOOR.has(IM.id));
      const w = outdoors ? wxType() : 'clear';
      if (w === 'clear') return cs0(ms);
      const kind = pick(CAMP_SCENES),
        T0 = S.t;
      say(
        campCaption(kind) +
          ((season() === 'Winter'
            ? {
                cloudy: ' Clouds hide the stars tonight.',
                rain: ' Snow settles softly on the tent.',
                storm: ' A blizzard howls around the camp.',
              }
            : {
                cloudy: ' Clouds hide the stars tonight.',
                rain: ' Rain drums on the tent.',
                storm: ' Thunder rolls over the camp.',
              })[w] || '')
      );
      return addFx(ms || 5600, (c, p) => {
        const a = p < 0.1 ? p / 0.1 : p > 0.9 ? (1 - p) / 0.1 : 1,
          t = S.t - T0;
        c.save();
        zOver();
        c.globalAlpha = a;
        campBackdrop(c, t, a);
        campSky(c, t, w);
        try {
          CAMP_DRAW[kind](c, t);
        } catch (e) {
          errNote(e, 70);
        }
        campWeather(c, t, w);
        c.globalAlpha = 1;
        c.restore();
      });
    }
);
// #endregion
// #region v3.107: diner Inventory tab: for the dishes on the menu, how much of each…
/* v3.107: diner Inventory tab: for the dishes on the menu, how much of each ingredient is in the kitchen, at the homestead
   and in your pack, how many servings that makes, and how long the kitchen's supply will last at the last week's pace */
function dinerInv(t, D) {
  dinerStats(D);
  const M = (D.menu || []).map(id => [id, RECIPES[id]]).filter(x => x[1]);
  if (!M.length) return '<p class="tip">No dishes on the menu yet. Add some on the Menu tab.</p>';
  const K = D.stock || {},
    Hm = homeStock(),
    P = carried(),
    all = {};
  for (const o of [K, Hm, P]) for (const k in o) all[k] = (all[k] || 0) + o[k];
  const W = (D.log || []).slice(0, 7),
    days = W.length,
    U = {};
  for (const e of W) for (const [k, n] of Object.entries(e.used || {})) U[k] = (U[k] || 0) + n;
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1),
    tag = (txt, c) => `<span style="font-weight:bold;color:${c}">${txt}</span>`;
  let h =
    '<p class="lab">Dishes on the menu</p>' +
    M.map(([id, R]) => {
      const k = servings(K, R),
        a = servings(all, R);
      return dRow(
        esc(R.n),
        `Kitchen: ${k} serving${k === 1 ? '' : 's'} · Counting the homestead and your pack: ${a}`,
        k === 0 ? tag('OUT', '#ff6a5a') : k < 5 ? tag('LOW', '#ffd34a') : tag('OK', '#7ad86a')
      );
    }).join('') +
    '<p class="tip" style="margin:2px 0 6px">Each dish is counted on its own; dishes that share an ingredient draw from the same stock.</p>';
  const specs = [];
  for (const [, R] of M)
    for (const [s, q] of R.ing) {
      let o = specs.find(x => x.s === s);
      if (!o) specs.push((o = { s, q: 0, by: [] }));
      if (!o.by.includes(R.n)) o.by.push(R.n);
      o.q = Math.max(o.q, q);
    }
  h += `<p class="lab">Ingredients${days ? ` · use over the last ${days} day${days === 1 ? '' : 's'}` : ''}</p>`;
  for (const o of specs) {
    const ids = [
      ...new Set([
        ...(o.s.startsWith('any:') ? [] : [o.s]),
        ...Object.keys(all).filter(id => fits(o.s, id)),
        ...Object.keys(U).filter(id => fits(o.s, id)),
      ]),
    ];
    const tot = src => ids.reduce((a, id) => a + (src[id] || 0), 0),
      use = ids.reduce((a, id) => a + (U[id] || 0), 0),
      kt = tot(K),
      ht = tot(Hm),
      pt = tot(P);
    const perDay = days ? use / days : 0,
      lasts = perDay > 0 && kt > 0 ? kt / perDay : null;
    let sub = `Kitchen ×${kt} · Homestead ×${ht} · Pack ×${pt}<br>For ${o.by.map(esc).join(', ')} (${o.q} a plate)`;
    if (use)
      sub += ` · used ${use}${lasts != null ? ` · kitchen lasts ${lasts < 1 ? 'less than a day' : 'about ' + Math.floor(lasts) + ' day' + (Math.floor(lasts) === 1 ? '' : 's')}` : ''}`;
    if (o.s.startsWith('any:') && ids.length)
      sub += ids
        .filter(id => all[id] || U[id])
        .sort((a, b) => (all[b] || 0) - (all[a] || 0))
        .map(
          id =>
            `<br>· ${esc(foodName(id))}: kitchen ${K[id] || 0} · homestead ${Hm[id] || 0} · pack ${P[id] || 0}${U[id] ? ` · used ${U[id]}` : ''}`
        )
        .join('');
    const badge =
      kt === 0
        ? ht || pt
          ? tag('OUT here', '#ff6a5a')
          : tag('NONE', '#ff6a5a')
        : (lasts != null && lasts < 2) || kt < o.q * 3
          ? tag('LOW', '#ffd34a')
          : tag('OK', '#7ad86a');
    h += dRow(esc(cap(ingName(o.s))), sub, badge);
  }
  if (!DUI.remote)
    h += '<p class="tip">Bring food in on the Stock tab, or use runners (Upgrades) to haul from the homestead.</p>';
  return h;
}
// #endregion
// #region v3.106: Ironhold joins the Warp list once you've been there (it sits under…
/* v3.106: Ironhold joins the Warp list once you've been there (it sits under Deepdelve Mine, so the mine is its spot on the
   world map), and Warp can be cast from inside Ironhold like any other town */
hook(
  'warpDest',
  'v3.111: v3.106: Ironhold joins the Warp list once…',
  wd1 =>
    function () {
      const L = wd1();
      const here = S.scene === 'castle' && IM ? IM.id : null;
      if (S.flags.ironhold && here !== 'ironhold' && !L.some(d => d.id === 'ironhold')) {
        const land = WORLD.lands.find(l => l.id === 'delve');
        if (land) {
          const i = L.findIndex(d => d.id === 'tw1');
          L.splice(i < 0 ? L.length : i, 0, { id: 'ironhold', land, name: 'Ironhold' });
        }
      }
      return L;
    }
);
hook(
  'warpWhy',
  'v3.111: v3.106: Ironhold joins the Warp list once…',
  ww1 =>
    function () {
      const r = ww1();
      if (r === 'Towns and the world map only' && S.scene === 'castle' && IM && IM.id === 'ironhold')
        return warpDest().length ? '' : 'No other towns visited';
      return r;
    }
);
// #endregion
// #region v3.105: the expanded mini map shows a little airship and a little sailboat…
/* v3.105: the expanded mini map shows a little airship and a little sailboat where they're parked (or under you when aboard) */
const miniIco = document.createElement('canvas');
miniIco.id = 'miniIco';
miniIco.hidden = true;
miniEl.after(miniIco);
const icx = miniIco.getContext('2d');
const ICO_AIR = {
  art: [
    '...aaaaa...',
    '.aAAAAAAAa.',
    'aAwAwAwAwAa',
    'aAAAAAAAAAa',
    '.aaaaaaaaa.',
    '..r..r..r..',
    '.ggggggggp.',
    '..ggggggg.p',
  ],
  pal: { a: '#5a7ab8', A: '#bfe0ff', w: '#ffffff', r: '#8a6a4a', g: '#8a5a2a', p: '#d8d8e0' },
};
const ICO_BOAT = {
  art: [
    '...m.....',
    '...mss...',
    '...msss..',
    '...mssss.',
    '...mssss.',
    '...m.....',
    'hhhhhhhhh',
    '.HHHHHHH.',
    '..HHHHH..',
  ],
  pal: { m: '#6a4a2a', s: '#ffffff', h: '#c8402a', H: '#8a2a1a' },
};
function drawIco(I, cx, cy, px, flip, t) {
  const H = I.art.length,
    W = I.art[0].length,
    ox = Math.round(cx - (W * px) / 2),
    oy = Math.round(cy - (H * px) / 2);
  icx.fillStyle = 'rgba(0,0,0,.35)';
  icx.fillRect(ox + px, oy + px, W * px, H * px); /* drop shadow for contrast on the map */
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      let ch = I.art[j][flip ? W - 1 - i : i];
      if (ch === '.') continue;
      if (ch === 'p' && Math.floor(t * 12) % 2) continue;
      const c = I.pal[ch];
      if (!c) continue;
      icx.fillStyle = c;
      icx.fillRect(ox + i * px, oy + j * px, px, px);
    }
}
hook(
  'drawMini',
  'v3.111: v3.105: the expanded mini map shows a little…',
  dm0 =>
    function () {
      dm0();
      const show = !!(!miniEl.hidden && miniEl.classList.contains('big') && S.scene !== 'castle' && S.world && WORLD);
      if (miniIco.hidden === show) miniIco.hidden = !show;
      if (!show) return;
      const K = 6,
        W0 = miniEl.width,
        H0 = miniEl.height;
      if (miniIco.width !== W0 * K || miniIco.height !== H0 * K) {
        miniIco.width = W0 * K;
        miniIco.height = H0 * K;
      }
      Object.assign(miniIco.style, {
        left: miniEl.offsetLeft + miniEl.clientLeft + 'px',
        top: miniEl.offsetTop + miniEl.clientTop + 'px',
        width: miniEl.clientWidth + 'px',
        height: miniEl.clientHeight + 'px',
      });
      icx.clearRect(0, 0, miniIco.width, miniIco.height);
      const t = S.t,
        px = Math.max(3, Math.round((miniIco.width / miniEl.clientWidth) * 2.7)),
        w = S.world,
        f = S.flags || {};
      const at = (v, dy) =>
        v.boarded ? { x: (w.x / TS) * K, y: (w.y / TS) * K + dy } : { x: (v.x / TS) * K, y: (v.y / TS) * K + dy };
      const bt = f.boat;
      if (bt && bt.x != null) {
        const p = at(bt, Math.round(Math.sin(t * 2.4) * px * 0.5));
        drawIco(ICO_BOAT, p.x, p.y, px, !!bt.flip, t);
      }
      const sh = f.ship;
      if (sh && sh.x != null) {
        const p = at(sh, -px * 3 + Math.round(Math.sin(t * 1.8) * px));
        drawIco(ICO_AIR, p.x, p.y, px, !!sh.flip, t);
      }
      if ((bt && bt.boarded) || (sh && sh.boarded)) {
        const on = Math.floor(t * 4) % 2 === 0;
        icx.fillStyle = '#000';
        icx.fillRect((w.x / TS) * K - px * 1.5 - 1, (w.y / TS) * K - px * 1.5 - 1, px * 3 + 2, px * 3 + 2);
        icx.fillStyle = on ? '#ffffff' : '#ff3a3a';
        icx.fillRect((w.x / TS) * K - px * 1.5, (w.y / TS) * K - px * 1.5, px * 3, px * 3);
      }
    }
);
// #endregion
// #region v3.104: poisoned heroes squat down, turn green, and have green bubbles…
/* v3.104: poisoned heroes squat down, turn green, and have green bubbles swirling over their heads */
const SICK_C = new Map();
function sickCol(c) {
  if (!c) return c;
  let r = SICK_C.get(c);
  if (r) return r;
  const m = /^#?([0-9a-f]{6})$/i.exec(c);
  if (!m) {
    SICK_C.set(c, c);
    return c;
  }
  const n = parseInt(m[1], 16),
    R = n >> 16,
    G = (n >> 8) & 255,
    B = n & 255;
  const L = R * 0.3 + G * 0.59 + B * 0.11;
  r = `rgb(${Math.round(R * 0.62 + L * 0.06)},${Math.min(255, Math.round(G * 0.72 + L * 0.22 + 48))},${Math.round(B * 0.5 + L * 0.05)})`;
  SICK_C.set(c, r);
  return r;
}
hook(
  'drawSprite',
  'v3.111: v3.104: poisoned heroes squat down, turn green…',
  dsP =>
    function (c, spr, x, y, o) {
      if (!o || !o.poison || o.ko || o.lie || o.stone || !spr || !spr.map) return dsP(c, spr, x, y, o);
      const m = spr.map,
        hh = m.length,
        w = 12,
        drop = new Set([hh - 6, hh - 4]); /* fold two rows out of the legs: a crouch */
      const wob = Math.round(Math.sin(S.t * 5 + x) * 0.6),
        ox = Math.round(x - w / 2) + wob,
        oy = Math.round(y - hh + drop.size);
      let row = 0;
      for (let j = 0; j < hh; j++) {
        if (drop.has(j)) continue;
        for (let i = 0; i < w; i++) {
          const ch = m[j][i];
          if (!ch || ch === '.') continue;
          const col = o.white ? '#ffffff' : sickCol(spr.pal[ch]);
          if (!col) continue;
          c.fillStyle = col;
          c.fillRect(ox + (o.flip ? w - 1 - i : i), oy + row, 1, 1);
        }
        row++;
      }
      /* splay the feet a little so the crouch reads at this size */
      const fy = oy + row - 1;
      c.fillStyle = sickCol((spr.pal && (spr.pal.k || spr.pal.d)) || '#3a3a3a');
      c.fillRect(ox + 1, fy, 2, 1);
      c.fillRect(ox + w - 3, fy, 2, 1);
    }
);
function drawPoisonBubbles(c, x, top, seed) {
  const t = S.t;
  for (let k = 0; k < 5; k++) {
    const a = t * 2.6 + k * 1.2566 + seed,
      rise = (t * 0.7 + k * 0.21 + seed * 0.13) % 1,
      bx = x + Math.cos(a) * (6 - rise * 2),
      by = top - 4 - rise * 9 + Math.sin(a) * 2,
      s = rise < 0.6 ? 2 : rise < 0.85 ? 3 : 2;
    c.globalAlpha = rise > 0.85 ? 1 - (rise - 0.85) / 0.15 : 1;
    c.fillStyle = '#4ab83a';
    c.fillRect(Math.round(bx) - 1, Math.round(by) - 1, s, s);
    c.fillStyle = '#b8ff7a';
    c.fillRect(Math.round(bx) - 1, Math.round(by) - 1, 1, 1);
    if (rise > 0.92) {
      c.fillStyle = '#a8f05a';
      c.fillRect(Math.round(bx) - 2, Math.round(by) - 2, 1, 1);
      c.fillRect(Math.round(bx) + 1, Math.round(by) - 2, 1, 1);
    }
  }
  c.globalAlpha = 1;
}
// #endregion
// #region v3.103: the thieves' guild quest houses in Thornwick and Highmere became…
/* v3.103: the thieves' guild quest houses in Thornwick and Highmere became Hero's Diners, so each town gets a new cottage
   and the quest item moves into it */
function addCottage(id, b, text) {
  const M = MAPS[id];
  if (!M) return;
  const b0 = M.build;
  M.build = function () {
    const g = b0.call(this);
    for (let y = b.y; y < b.y + b.h; y++)
      for (let x = b.x; x < b.x + b.w; x++) if (g[y] && g[y][x] != null) g[y][x] = 'H';
    g[b.y + b.h - 1][b.door] = 'd';
    if (!this.buildings.some(o => o.x === b.x && o.y === b.y)) this.buildings.push(Object.assign({}, b));
    return g;
  };
  (M.doors || (M.doors = {}))[b.door + ',' + (b.y + b.h - 1)] = { house: text };
  M.grid = null;
  const inside = n => n.x >= b.x && n.x < b.x + b.w && n.y >= b.y && n.y <= b.y + b.h;
  for (const L of [M.npcs, M.night])
    for (const n of L || [])
      if (inside(n)) {
        n.x = b.door + (n.x < b.door ? -2 : 2);
        n.y = b.y - 2;
      }
}
addCottage('town', { x: 18, y: 12, w: 4, h: 4, door: 19, roof: '#8a6a3a' }, [
  'A farmer’s cottage by the fields. It smells of fresh bread.',
]);
addCottage('highmere', { x: 8, y: 12, w: 4, h: 4, door: 9, roof: '#4a6a9a' }, [
  'A magus’s cottage. Books are stacked to the ceiling, and a teapot pours itself.',
]);
delete QUEST_SPOT['h_town_5_13'];
delete QUEST_SPOT['h_highmere_4_14'];
QUEST_SPOT['h_town_19_15'] = { q: 1, item: 'ledger', name: 'Mayor’s Ledger' };
QUEST_SPOT['h_highmere_9_15'] = { q: 3, item: 'scroll', name: 'Moonlit Scroll' };
// #endregion
// #region v3.100: aiming with the controller in battle. After Fight, a spell or an…
/* v3.100: aiming with the controller in battle. After Fight, a spell or an item, the D-pad moves a pointer between the
   enemies (or your heroes, for heals and items) and ✕ confirms. Spreadable single-target spells get an "all enemies" stop. */
GP.aimAll = false;
GP.aimKey = '';
function gpAimList() {
  const m = S.menu;
  if (!m) return [];
  if (m.view === 'foe') {
    const L = S.foes
      .map((f, i) => ({ f, i }))
      .filter(o => !o.f.dead && !o.f.gone && cmdEl.querySelector(`button.opt[data-a="fo:${o.i}"]:not(:disabled)`))
      .sort((a, b) => a.f.ay - b.f.ay || a.f.ax - b.f.ax)
      .map(o => o.i);
    if (canSpread(m) && L.length > 1) L.push('all');
    return L;
  }
  if (m.view === 'target')
    return S.heroes.filter(x => cmdEl.querySelector(`button.opt[data-a="tg:${x.i}"]:not(:disabled)`)).map(x => x.i);
  return [];
}
function gpAimCur() {
  const m = S.menu;
  return m.view === 'foe' ? (GP.aimAll ? 'all' : m.hl) : m.thl;
}
function gpAimSet(v) {
  const m = S.menu;
  if (m.view === 'foe') {
    GP.aimAll = v === 'all';
    if (v !== 'all') m.hl = v;
  } else m.thl = v;
  const b = v === 'all' ? null : cmdEl.querySelector(`button.opt[data-a="${m.view === 'foe' ? 'fo' : 'tg'}:${v}"]`);
  if (b && gpVis(b)) gpFocus(b);
  gpAimHint();
}
function gpAimSync() {
  const m = S.menu,
    key = m.view + ':' + (m.pending ? m.pending.kind + m.pending.id : '') + ':' + (m.hero && m.hero.key);
  const L = gpAimList();
  if (!L.length) return;
  if (key !== GP.aimKey) {
    GP.aimKey = key;
    GP.aimAll = false;
    if (m.view === 'target')
      m.thl =
        L.includes(m.hero.i) &&
        m.pending &&
        /heal|ally|status/.test(String(m.pending.kind === 'item' ? ITEMS[m.pending.id].t : SK[m.pending.id].t))
          ? S.heroes.filter(x => L.includes(x.i)).sort((a, b) => a.hp / a.maxhp - b.hp / b.maxhp)[0].i
          : L[0];
  }
  if (!L.includes(gpAimCur())) gpAimSet(L[0]);
  else if (document.body.classList.contains('gp')) gpAimHint();
}
function gpAim(d) {
  const L = gpAimList();
  if (!L.length) return;
  const i = L.indexOf(gpAimCur());
  gpAimSet(L[((i < 0 ? 0 : i + (d > 0 ? 1 : -1)) + L.length) % L.length]);
  gpRumble(18, 0, 0.12);
}
function gpAimOk() {
  const m = S.menu,
    L = gpAimList();
  if (!L.length) return;
  let v = gpAimCur();
  if (!L.includes(v)) {
    gpAimSet(L[0]);
    return;
  }
  gpRumble(40, 0.2, 0.3);
  if (v === 'all') {
    GP.aimAll = false;
    spT = { n: 2, t: performance.now() };
    spreadTap();
    return;
  }
  if (m.view === 'foe' && S.foes[v]) GP.lastFoe = S.foes[v];
  const b = cmdEl.querySelector(`button.opt[data-a="${m.view === 'foe' ? 'fo' : 'tg'}:${v}"]`);
  m.thl = null;
  if (b && !b.disabled) b.click();
}
function gpAimHint() {
  const t = tRing.querySelector('.thint');
  if (!t || !document.body.classList.contains('gp')) return;
  const m = S.menu,
    v = gpAimCur(),
    c = gpGlyphs('confirm'),
    bk = gpGlyphs('back');
  const who =
    v === 'all'
      ? `All ${liveFoes().length} enemies (damage is split)`
      : m.view === 'foe'
        ? S.foes[v] && S.foes[v].label
        : S.heroes[v] && S.heroes[v].name;
  const s = `${who || ''} · D-pad to change · ${c} confirm · ${bk} back`;
  if (t.textContent !== s) t.textContent = s;
}
// #endregion
// #region the pointer: on every enemy for "all", and beside the hero being aimed at
/* the pointer: on every enemy for "all", and beside the hero being aimed at */
hook(
  'battleRender',
  'v3.111: the pointer: on every enemy for "all", and…',
  br10 =>
    function (dt) {
      const r = br10(dt);
      const m = S.menu;
      if (!m || S.over || !document.body.classList.contains('gp')) return r;
      const bob = Math.round(Math.sin(S.t * 8));
      ctx.fillStyle = '#ffffff';
      if (m.view === 'foe' && GP.aimAll)
        for (const f of liveFoes()) {
          const mm = f.kind === 'wyrm' ? null : MON[f.kind],
            x = Math.round(f.ax + (mm ? (mm.w * f.s) / 2 : 40) + 3),
            y = Math.round(f.ay) + bob;
          for (let k = 0; k < 4; k++)
            (ctx.fillRect(x + k, y - 3 + k, 8 - k, 1), ctx.fillRect(x + k, y + 3 - k, 8 - k, 1));
          ctx.fillRect(x, y, 9, 1);
        }
      if (m.view === 'target' && m.thl != null) {
        const hh = S.heroes[m.thl];
        if (hh) {
          const x = Math.round(hh.x + hh.dx + (hh.mx || 0)) - 12 + bob,
            y = Math.round(hh.y + (hh.my || 0)) - 7;
          for (let k = 0; k < 4; k++)
            (ctx.fillRect(x - 8, y - 3 + k, 8 - k, 1), ctx.fillRect(x - 8, y + 3 - k, 8 - k, 1));
          ctx.fillRect(x - 9, y, 9, 1);
        }
      }
      return r;
    }
);
// #endregion
