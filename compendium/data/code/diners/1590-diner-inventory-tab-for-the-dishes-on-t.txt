/* v3.107: diner Inventory tab: for the dishes on the menu, how much of each ingredient is in the kitchen, at the homestead
   and in your pack, how many servings that makes, and how long the kitchen's supply will last at the last week's pace */
// #region the stock rules, shared with the journal's status icons (diners/1250)
/* a dish: OUT with no servings in the kitchen, LOW under five */
function dishLevel(K, R) {
  const k = servings(K, R);
  return k === 0 ? 'out' : k < 5 ? 'low' : 'ok';
}
/* every ingredient the menu needs, once, with the most any plate needs and the dishes that use it */
function menuSpecs(recipes) {
  const specs = [];
  for (const R of recipes)
    for (const [s, q] of R.ing) {
      let o = specs.find(x => x.s === s);
      if (!o) specs.push((o = { s, q: 0, by: [] }));
      if (!o.by.includes(R.n)) o.by.push(R.n);
      o.q = Math.max(o.q, q);
    }
  return specs;
}
/* an ingredient: OUT with none in the kitchen; LOW if it lasts under two days at the last week's pace, or is under
   three plates' worth */
function ingLevel(kt, use, days, q) {
  const perDay = days ? use / days : 0,
    lasts = perDay > 0 && kt > 0 ? kt / perDay : null;
  return { lasts, lv: kt === 0 ? 'out' : (lasts != null && lasts < 2) || kt < q * 3 ? 'low' : 'ok' };
}
// #endregion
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
    tag = (txt, c) =>
      `<span class="dbadge ${c === '#ff6a5a' ? 'out' : c === '#ffd34a' ? 'low' : 'ok'}" style="font-weight:bold;color:${c}">${txt}</span>`;
  let h =
    '<p class="lab">Dishes on the menu</p>' +
    M.map(([id, R]) => {
      const k = servings(K, R),
        a = servings(all, R),
        lv = dishLevel(K, R);
      return dRow(
        esc(R.n),
        `Kitchen: ${k} serving${k === 1 ? '' : 's'} · Counting the homestead and your pack: ${a}`,
        lv === 'out' ? tag('OUT', '#ff6a5a') : lv === 'low' ? tag('LOW', '#ffd34a') : tag('OK', '#7ad86a')
      );
    }).join('') +
    '<p class="tip" style="margin:2px 0 6px">Each dish is counted on its own; dishes that share an ingredient draw from the same stock.</p>';
  const specs = menuSpecs(M.map(([, R]) => R));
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
    const { lasts, lv } = ingLevel(kt, use, days, o.q);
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
      lv === 'out'
        ? ht || pt
          ? tag('OUT here', '#ff6a5a')
          : tag('NONE', '#ff6a5a')
        : lv === 'low'
          ? tag('LOW', '#ffd34a')
          : tag('OK', '#7ad86a');
    h += dRow(esc(cap(ingName(o.s))), sub, badge);
  }
  if (!DUI.remote)
    h += '<p class="tip">Bring food in on the Stock tab, or use runners (Upgrades) to haul from the homestead.</p>';
  return h;
}
