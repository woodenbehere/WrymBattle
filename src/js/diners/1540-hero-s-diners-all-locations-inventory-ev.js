/* ---------- v3.111: Hero's Diners › All locations › Inventory: every ingredient the menus need, at which diner, sortable,
   with a world map of where each one can be found ---------- */
const FOOD_IDS = () => [
  ...Object.keys(CUTS).map(k => 'm_' + k),
  ...FISH.map(f => f.id),
  ...Object.keys(CROPS),
  /* eggs and milk, and everything the homestead makes: fruit, honey, drinks, coffee, sugar (v3.272) */
  ...Object.keys(GOODS).filter(k => isFood(k) && !CROPS[k]),
];
/* where the homestead's own goods come from (v3.272); brews are read from BREWS, orchard fruit from FRUITS */
const GOOD_SRC = {
  grape: 'The homestead vineyard, in Summer and Fall',
  honey: 'The homestead beehives, every day except Winter',
  cherries: 'Picked in a hidden coffee grove; an old regular at the Valemont diner tells of it',
  greencoffee_w: 'Coffee cherries washed and dried at the grove shed',
  greencoffee_n: 'Coffee cherries dried whole at the grove shed',
  roast_l: 'Green coffee roasted light in the homestead roastery',
  roast_m: 'Green coffee roasted medium in the homestead roastery',
  roast_d: 'Green coffee roasted dark in the homestead roastery',
  rawsugar: 'Sugarcane pressed and boiled in the homestead sugar mill',
  molasses: 'Left over when the homestead sugar mill makes raw sugar',
  canesugar: 'Raw sugar refined in the sugar mill, once it has a char filter',
};
function goodSource(id) {
  if (FRUITS[id]) return `${FRUITS[id].tree} trees in the homestead orchard, in ${FRUITS[id].s}`;
  const b = BREWS[id];
  if (b)
    return `Made in the homestead ${BUILD[b.at].n.toLowerCase()} from ${b.ing.map(([k, n]) => `${n} ${foodName(k)}`).join(' and ')}`;
  return GOOD_SRC[id];
}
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
/* where each food comes from depends only on the world map and the monster data, so it's worked out once per
   world and kept (it scans every tile of the world) */
const FOOD_SRC = { w: null, m: new Map() };
function foodSources(id) {
  if (FOOD_SRC.w !== WORLD) {
    FOOD_SRC.w = WORLD;
    FOOD_SRC.m.clear();
  }
  if (!FOOD_SRC.m.has(id)) FOOD_SRC.m.set(id, foodSourcesCalc(id));
  return FOOD_SRC.m.get(id);
}
function foodSourcesCalc(id) {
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
  if (!id.startsWith('m_')) {
    const line = goodSource(id);
    if (!line) return S0;
    S0.lines.push(line);
    /* the grove stays off the map: finding it is a story of its own */
    const f = WORLD.lands.find(l => l.id === 'farm');
    if (f && !/^cherries|^greencoffee/.test(id)) mark({ x: f.x / TS, y: f.y / TS, n: 'Homestead' });
    return S0;
  }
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
/* the table and the map both ask for this while one page is drawn: work it out once a frame */
const NEEDS_MEMO = { k: '', v: null };
function allNeeds(days) {
  const k = days + '|' + FRAME.n;
  if (NEEDS_MEMO.k !== k) {
    NEEDS_MEMO.k = k;
    NEEDS_MEMO.v = allNeedsCalc(days);
  }
  return NEEDS_MEMO.v;
}
function allNeedsCalc(days) {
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
  worldPicture();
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
