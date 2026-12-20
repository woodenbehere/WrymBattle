/* v3.110: stacked charts for Journal › Diners › All locations: each day's bar is split into one colored piece per town */
const DSTACK_COL = ['#e8a03a', '#5ab8f2', '#9df29a', '#e88ad0', '#ffe14a', '#b48cff', '#ff7a5a', '#7ad8c8'];
function dinerStackCharts(A, day) {
  const towns = A.map(([t]) => t),
    col = t => DSTACK_COL[towns.indexOf(t) % DSTACK_COL.length],
    nm = t => (MAPS[t] && MAPS[t].name) || t;
  const ds = [];
  for (let d = day - 6; d <= day; d++) if (d >= 1 && A.some(([, D]) => D.log.some(e => e.day === d))) ds.push(d);
  if (!ds.length) return '<p class="tip">No days of business in the last week yet.</p>';
  const val = (D, d, k) => {
    const e = D.log.find(x => x.day === d);
    if (!e) return 0;
    return k === 'sales' ? e.earned || 0 : (e.earned || 0) - (e.cogs || 0) - (e.wages || 0);
  };
  const legend = `<div class="dsleg">${towns.map(t => `<span><i style="background:${col(t)}"></i>${esc(nm(t))}</span>`).join('')}</div>`;
  const chart = (k, title) => {
    const rows = ds.map(d => ({ d, parts: A.map(([t, D]) => ({ t, v: val(D, d, k) })) }));
    const pos = Math.max(1, ...rows.map(r => r.parts.reduce((s, p) => s + Math.max(0, p.v), 0))),
      neg = Math.max(0, ...rows.map(r => r.parts.reduce((s, p) => s + Math.max(0, -p.v), 0))),
      span = pos + neg,
      z = (neg / span) * 100;
    return (
      `<p class="lab">${title}</p><div class="rbars dstack">` +
      rows
        .map(r => {
          let px = z,
            nx = z;
          const seg = r.parts
            .map(p => {
              if (!p.v) return '';
              const wd = (Math.abs(p.v) / span) * 100,
                tip = `${nm(p.t)}: ${sg(p.v)}`;
              let l;
              if (p.v > 0) {
                l = px;
                px += wd;
              } else {
                nx -= wd;
                l = nx;
              }
              return `<i title="${esc(tip)}" aria-label="${esc(tip)}" style="left:${l.toFixed(2)}%;width:${Math.max(0.6, wd).toFixed(2)}%;background:${col(p.t)}${p.v < 0 ? ';opacity:.55;background-image:repeating-linear-gradient(45deg,transparent 0 3px,rgba(0,0,0,.45) 3px 5px)' : ''}"></i>`;
            })
            .join('');
          const tot = r.parts.reduce((s, p) => s + p.v, 0);
          return `<div class="rbar"><span>Day ${r.d}</span><div class="dsbar">${neg ? `<u style="left:${z.toFixed(2)}%"></u>` : ''}${seg}</div><b>${k === 'sales' ? fmtG(tot) : sg(tot)}</b></div>`;
        })
        .join('') +
      '</div>'
    );
  };
  return (
    `<p class="lab">Last 7 days by location</p>` +
    legend +
    chart('sales', 'Daily sales') +
    chart('profit', 'Daily profit') +
    (A.length > 1
      ? '<p class="tip" style="margin-top:-4px">Striped pieces left of the line are losses. Tap a piece to see the town and amount.</p>'
      : '')
  );
}
dOv.addEventListener('click', e => {
  const i = e.target.closest('.dsbar i');
  if (!i) return;
  const row = i.closest('.rbar'),
    chart = i.closest('.dstack').previousElementSibling;
  $('dMsg').textContent =
    `${row.querySelector('span').textContent} ${chart ? chart.textContent.toLowerCase() : ''}: ${i.getAttribute('aria-label')}`;
  for (const x of dOv.querySelectorAll('.dsbar i.sel')) x.classList.remove('sel');
  i.classList.add('sel');
});

