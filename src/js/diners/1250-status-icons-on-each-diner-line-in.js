/* v3.129: status icons on each diner line in the Journal — food stock (ok / low / out) and the till (red when wages are owed).
   Tap the food icon for that diner's inventory, the G for its till. */
function dinerStockLevel(D) {
  const M = (D.menu || []).map(id => RECIPES[id]).filter(Boolean);
  if (!M.length) return 'out';
  const K = D.stock || {},
    W = (D.log || []).slice(0, 7),
    days = W.length,
    U = {};
  for (const e of W) for (const [k, n] of Object.entries(e.used || {})) U[k] = (U[k] || 0) + n;
  const lv = [];
  /* the same OK / LOW / OUT tests the Inventory tab shows, for every dish and every ingredient: any OUT makes the bowl red, any LOW yellow */
  for (const R of M) {
    const k = servings(K, R);
    lv.push(k === 0 ? 'out' : k < 5 ? 'low' : 'ok');
  }
  const specs = [];
  for (const R of M)
    for (const [s, q] of R.ing) {
      let o = specs.find(x => x.s === s);
      if (!o) specs.push((o = { s, q: 0 }));
      o.q = Math.max(o.q, q);
    }
  for (const o of specs) {
    const ids = [
      ...new Set([
        ...(o.s.startsWith('any:') ? [] : [o.s]),
        ...Object.keys(K).filter(id => fits(o.s, id)),
        ...Object.keys(U).filter(id => fits(o.s, id)),
      ]),
    ];
    const kt = ids.reduce((a, id) => a + (K[id] || 0), 0),
      use = ids.reduce((a, id) => a + (U[id] || 0), 0),
      perDay = days ? use / days : 0,
      lasts = perDay > 0 && kt > 0 ? kt / perDay : null;
    lv.push(kt === 0 ? 'out' : (lasts != null && lasts < 2) || kt < o.q * 3 ? 'low' : 'ok');
  }
  return lv.includes('out') ? 'out' : lv.includes('low') ? 'low' : 'ok';
}
const DSTAT_COL = { ok: '#6ad86a', low: '#ffd34a', out: '#ff5a4a' };
function dinerIcons(t, D) {
  const lv = dinerStockLevel(D),
    c = DSTAT_COL[lv],
    owed = D.till < 0,
    gc = owed ? DSTAT_COL.out : DSTAT_COL.ok,
    nm = MAPS[t] ? MAPS[t].name : t;
  const sLab =
      { ok: 'Everything in stock', low: 'Something is running low', out: 'Something is out' }[lv] +
      ` at ${nm}. Open its inventory.`,
    gLab = (owed ? `Wages owed at ${nm}: ${fmtG(-D.till)}.` : `Till at ${nm}: ${fmtG(D.till)}.`) + ' Open its till.';
  const food =
    `<svg viewBox="0 0 12 12" width="22" height="22" aria-hidden="true" shape-rendering="crispEdges"><rect x="1" y="5" width="10" height="1" fill="${c}"/><rect x="2" y="6" width="8" height="2" fill="${c}"/><rect x="3" y="8" width="6" height="1" fill="${c}"/><rect x="4" y="9" width="4" height="1" fill="${c}"/>` +
    (lv === 'out'
      ? ''
      : `<rect x="3" y="3" width="6" height="2" fill="${c}" opacity=".55"/><rect x="5" y="1" width="1" height="2" fill="${c}" opacity=".7"/><rect x="7" y="0" width="1" height="2" fill="${c}" opacity=".7"/>`) +
    `</svg>`;
  return `<button type="button" class="dicon dicon-${lv}" style="--ic:${c}" data-jdicon="${t}:inv" title="${esc(sLab)}" aria-label="${esc(sLab)}">${food}</button><button type="button" class="dicon dicon-g${owed ? ' dicon-out' : ''}" style="--ic:${gc}" data-jdicon="${t}:over" title="${esc(gLab)}" aria-label="${esc(gLab)}"><span>G</span></button>`;
}
