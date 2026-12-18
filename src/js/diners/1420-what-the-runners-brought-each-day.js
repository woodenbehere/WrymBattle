/* v3.136.4: what the runners brought each day */
function runnerReport(D) {
  const up = D.up || {};
  if (!up.runner1 && !up.skiff)
    return `<p class="lab">Runner deliveries</p><p class="tip">No runners yet. Hire them from this diner’s upgrades and they’ll carry food here from the homestead larder every morning.</p>`;
  const L = D.log.slice(0, 14).reverse(),
    has = L.filter(e => e.deliv !== undefined);
  if (!has.length)
    return `<p class="lab">Runner deliveries</p><p class="tip">Deliveries are recorded from this update on. Check back after tomorrow morning.</p>`;
  const sum = o => Object.values(o || {}).reduce((a, b) => a + b, 0);
  let h = hsChart(
    [
      { n: 'Delivered', c: '#5aa8f0', v: has.map(e => sum(e.deliv)) },
      { n: 'Used', c: '#ffd34a', v: has.map(e => sum(e.used)) },
    ],
    has.map(e => e.day),
    { title: 'Runner deliveries vs. ingredients used', legend: true }
  );
  const tot = {};
  for (const e of has.slice(-7)) for (const [k, n] of Object.entries(e.deliv || {})) tot[k] = (tot[k] || 0) + n;
  const top = Object.entries(tot).sort((a, b) => b[1] - a[1]);
  if (top.length) {
    const m = top[0][1];
    h +=
      `<p class="lab">Delivered in the last ${Math.min(7, has.length)} days</p><div class="rbars ring">` +
      top
        .slice(0, 10)
        .map(
          ([k, n]) =>
            `<div class="rbar"><span>${esc(foodName(k))}</span><i style="width:${Math.max(3, Math.round((n / m) * 100))}%;background:#5aa8f0"></i><b>×${n} · ${fmtG(n * foodValue(k))}</b></div>`
        )
        .join('') +
      '</div>';
  }
  h +=
    `<p class="lab">Each morning</p><div class="slist">` +
    has
      .slice()
      .reverse()
      .slice(0, 7)
      .map(e => {
        const n = sum(e.deliv),
          items = Object.entries(e.deliv || {}).sort((a, b) => b[1] - a[1]);
        return `<div class="srow"><div class="sinfo"><b>Day ${e.day} · ${e.runLost ? `<span style="color:#ff8a7a">${e.runLost} lost in an ambush</span>` : e.runNote === 'road' ? '<span style="color:#ff8a7a">road unsafe, no delivery</span>' : `${n} brought`}</b><span>${e.runLost || e.runNote ? '' : n ? items.map(([k, q]) => `${esc(foodName(k))} ×${q}`).join(', ') : 'Nothing needed, or nothing at the homestead'}</span></div></div>`;
      })
      .join('') +
    '</div>';
  return h;
}
