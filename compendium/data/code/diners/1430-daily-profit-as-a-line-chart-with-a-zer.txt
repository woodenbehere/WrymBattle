/* v3.136.2: daily profit as a line chart (with a zero line, red dots on losing days, tap a day to read it) */
function profitLine(P) {
  const W2 = 300,
    H2 = 140,
    l = 34,
    r = 8,
    t = 10,
    b = 18,
    pw = W2 - l - r,
    ph = H2 - t - b,
    N = P.length;
  const vs = P.map(p => p.v),
    hi = Math.max(0, ...vs),
    lo = Math.min(0, ...vs);
  const span = Math.max(1, hi - lo),
    stp = Math.pow(10, Math.floor(Math.log10(span / 4))),
    st = [1, 2, 2.5, 5, 10].map(m => m * stp).find(s => span / s <= 5) || stp * 10,
    top = Math.ceil(hi / st) * st,
    bot = Math.floor(lo / st) * st;
  const X = i => l + (N === 1 ? pw / 2 : (i / (N - 1)) * pw),
    Y = v => t + ((top - v) / (top - bot || 1)) * ph,
    k = v => (Math.abs(v) >= 1000 ? Math.round(v / 100) / 10 + 'k' : Math.round(v) + '');
  let g = '';
  for (let v = bot; v <= top + 1e-6; v += st)
    g += `<line x1="${l}" x2="${W2 - r}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="rgba(255,255,255,${v === 0 ? '.45' : '.1'})"/><text x="${l - 3}" y="${(Y(v) + 3).toFixed(1)}" text-anchor="end" font-size="7" fill="#c8c8d8">${k(v)}</text>`;
  const step = Math.max(1, Math.ceil(N / 7));
  P.forEach((p, i) => {
    if (i % step === 0 || i === N - 1)
      g += `<text x="${X(i).toFixed(1)}" y="${H2 - 5}" text-anchor="middle" font-size="7" fill="#c8c8d8">${p.d}</text>`;
  });
  const avg = vs.reduce((a, b) => a + b, 0) / N;
  g += `<line x1="${l}" x2="${W2 - r}" y1="${Y(avg).toFixed(1)}" y2="${Y(avg).toFixed(1)}" stroke="#ffd34a" stroke-dasharray="3 3" opacity=".6"/><text x="${W2 - r}" y="${(Y(avg) - 2).toFixed(1)}" text-anchor="end" font-size="7" fill="#ffd34a">avg ${k(avg)}</text>`;
  g += `<polygon points="${X(0).toFixed(1)},${Y(0).toFixed(1)} ${P.map((p, i) => `${X(i).toFixed(1)},${Y(p.v).toFixed(1)}`).join(' ')} ${X(N - 1).toFixed(1)},${Y(0).toFixed(1)}" fill="rgba(90,176,74,.15)"/>`;
  g += `<polyline points="${P.map((p, i) => `${X(i).toFixed(1)},${Y(p.v).toFixed(1)}`).join(' ')}" fill="none" stroke="#6ad86a" stroke-width="1.8" stroke-linejoin="round"/>`;
  P.forEach((p, i) => {
    g += `<circle cx="${X(i).toFixed(1)}" cy="${Y(p.v).toFixed(1)}" r="${p.v < 0 ? 2.6 : 2}" fill="${p.v < 0 ? '#ff5a4a' : '#6ad86a'}" stroke="#101018" stroke-width=".6"/>`;
  });
  const best = P.reduce((a, p) => (p.v > a.v ? p : a), P[0]),
    worst = P.reduce((a, p) => (p.v < a.v ? p : a), P[0]);
  return `<p class="lab">Daily profit (last ${N} day${N === 1 ? '' : 's'})</p><svg class="pline" viewBox="0 0 ${W2} ${H2}" data-pl='${JSON.stringify(P)}' data-l="${l}" data-pw="${pw}" role="img" aria-label="Daily profit line chart" style="width:100%;height:auto;display:block;background:rgba(0,0,0,.25);border-radius:6px;touch-action:pan-y">${g}<line class="plcur" x1="0" x2="0" y1="${t}" y2="${t + ph}" stroke="#fff" stroke-width=".8" opacity="0"/></svg>
  <p class="tip" style="margin-top:4px">Average ${sg(avg)} a day · best Day ${best.d} (${sg(best.v)}) · worst Day ${worst.d} (${sg(worst.v)}). Tap the chart to read a day.</p>`;
}
dOv.addEventListener('click', e => {
  const sv = e.target.closest('svg.pline');
  if (!sv) return;
  const P = JSON.parse(sv.dataset.pl),
    b = sv.getBoundingClientRect(),
    vb = sv.viewBox.baseVal,
    x = ((e.clientX - b.left) / b.width) * vb.width,
    l = +sv.dataset.l,
    pw = +sv.dataset.pw,
    N = P.length;
  const i = N === 1 ? 0 : Math.max(0, Math.min(N - 1, Math.round(((x - l) / pw) * (N - 1)))),
    p = P[i],
    cx = l + (N === 1 ? pw / 2 : (i / (N - 1)) * pw),
    c = sv.querySelector('.plcur');
  c.setAttribute('x1', cx);
  c.setAttribute('x2', cx);
  c.setAttribute('opacity', '.6');
  $('dMsg').textContent =
    `Day ${p.d}: profit ${sg(p.v)} · ${p.sv} served${p.ms ? `, ${p.ms} turned away` : ''}${!p.sv ? ' (closed or out of food)' : ''}.`;
});
