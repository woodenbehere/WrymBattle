/* v3.122: reputation over the last 30 days, one line per diner. Each day's closing reputation is saved from now on;
   older days are worked backwards from the daily logs (ratings, turned-away guests and closed days move it the same way). */
hook(
  'dinerDay',
  'v3.98: v3.122: reputation over the last 30 days, one…',
  dd0 =>
    function (t, D, day) {
      const r = dd0(t, D, day);
      const H = D.repH || (D.repH = []);
      const i = H.findIndex(x => x.day === day);
      const v = Math.round(D.rep * 10) / 10;
      if (i >= 0) H[i].rep = v;
      else H.push({ day, rep: v });
      H.sort((a, b) => a.day - b.day);
      if (H.length > 30) H.splice(0, H.length - 30);
      return r;
    }
);
function repSeries(D, day) {
  const out = {};
  const L = (D.log || []).slice().sort((a, b) => b.day - a.day);
  let r = D.rep || 0;
  const gen = D.cook && D.cook.trait === 'Generous' ? 1.25 : 1;
  for (const e of L) {
    out[e.day] = Math.round(r * 10) / 10;
    const closed = (e.news || []).some(n => /^Closed today/.test(n));
    const dl = closed ? -1 : (e.served || 0) * ((e.rate || 0) - 2) * 0.4 * gen - (e.missed || 0) * 0.5;
    r = Math.max(0, Math.min(100, r - dl));
  }
  for (const x of D.repH || []) out[x.day] = x.rep;
  if (D.opened != null && D.opened <= day && out[D.opened - 1] == null && !Object.keys(out).some(k => +k < D.opened))
    out[D.opened - 1] = 10;
  const res = [];
  for (let d = day - 29; d <= day; d++) res.push(out[d] != null ? out[d] : null);
  if (res[29] == null) res[29] = Math.round((D.rep || 0) * 10) / 10;
  return res;
}
function dinerRepChart(A, day) {
  const towns = A.map(([t]) => t),
    col = t => DSTACK_COL[towns.indexOf(t) % DSTACK_COL.length],
    nm = t => (MAPS[t] && MAPS[t].name) || t;
  const S0 = A.map(([t, D]) => ({ t, v: repSeries(D, day) }));
  const Wd = 300,
    Hd = 160,
    l = 26,
    r = 8,
    tp = 8,
    bt = 20,
    pw = Wd - l - r,
    ph = Hd - tp - bt,
    X = i => l + (i / 29) * pw,
    Y = v => tp + (1 - v / 100) * ph;
  let g = '';
  for (const v of [0, 25, 50, 75, 100]) {
    g += `<line x1="${l}" x2="${Wd - r}" y1="${Y(v)}" y2="${Y(v)}" stroke="rgba(255,255,255,${v % 50 ? '.12' : '.22'})" ${v % 50 ? 'stroke-dasharray="2 3"' : ''}/><text x="${l - 3}" y="${Y(v) + 3}" text-anchor="end" font-size="7" fill="#c8c8d8">${v}</text>`;
  }
  for (const s of [25, 50, 75])
    g += `<text x="${Wd - r - 1}" y="${Y(s) - 2}" text-anchor="end" font-size="6" fill="#ffe14a" opacity=".75">${'★'.repeat(1 + s / 25)}</text>`;
  for (let i = 0; i < 30; i += 5) {
    const d = day - 29 + i;
    if (d < 1) continue;
    g += `<text x="${X(i)}" y="${Hd - 6}" text-anchor="middle" font-size="7" fill="#c8c8d8">${d}</text>`;
  }
  g += `<text x="${X(29)}" y="${Hd - 6}" text-anchor="middle" font-size="7" fill="#fff">${day}</text>`;
  let lines = '';
  for (const s of S0) {
    let seg = [],
      segs = [];
    s.v.forEach((v, i) => {
      if (v == null) {
        if (seg.length) segs.push(seg);
        seg = [];
      } else seg.push([X(i), Y(v)]);
    });
    if (seg.length) segs.push(seg);
    for (const q of segs)
      lines +=
        q.length > 1
          ? `<polyline points="${q.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${col(s.t)}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>`
          : `<circle cx="${q[0][0]}" cy="${q[0][1]}" r="1.6" fill="${col(s.t)}"/>`;
    const lv = s.v[29];
    if (lv != null)
      lines += `<circle cx="${X(29)}" cy="${Y(lv)}" r="2.4" fill="${col(s.t)}" stroke="#101018" stroke-width=".8"/>`;
  }
  const legend = `<div class="dsleg">${S0.map(s => `<span><i style="background:${col(s.t)}"></i>${esc(nm(s.t))} ${Math.round(s.v[29] || 0)}</span>`).join('')}</div>`;
  return `<p class="lab">Reputation, last 30 days</p>${legend}<svg class="drep" viewBox="0 0 ${Wd} ${Hd}" data-day="${day}" data-l="${l}" data-pw="${pw}" role="img" aria-label="Reputation of each diner over the last 30 days" style="width:100%;height:auto;display:block;background:rgba(0,0,0,.25);border-radius:6px;touch-action:pan-y">${g}${lines}<line class="drepcur" x1="0" x2="0" y1="${tp}" y2="${tp + ph}" stroke="#fff" stroke-width=".8" opacity="0"/></svg>
    <p class="tip" style="margin-top:4px">Lines show each diner’s reputation (0–100) at the close of each day. ★ marks where the next star is earned. Tap the chart to read a day.</p>`;
}
dOv.addEventListener('click', e => {
  const sv = e.target.closest('svg.drep');
  if (!sv) return;
  const b = sv.getBoundingClientRect(),
    vb = sv.viewBox.baseVal,
    x = ((e.clientX - b.left) / b.width) * vb.width;
  const l = +sv.dataset.l,
    pw = +sv.dataset.pw,
    day = +sv.dataset.day,
    i = Math.max(0, Math.min(29, Math.round(((x - l) / pw) * 29))),
    d = day - 29 + i;
  const A = Object.entries(dinersAll());
  const parts = A.map(([t, D]) => {
    const v = repSeries(D, day)[i];
    return v == null ? null : `${(MAPS[t] && MAPS[t].name) || t} ${Math.round(v)}`;
  }).filter(Boolean);
  const c = sv.querySelector('.drepcur');
  c.setAttribute('x1', l + (i / 29) * pw);
  c.setAttribute('x2', l + (i / 29) * pw);
  c.setAttribute('opacity', '.6');
  $('dMsg').textContent = `Day ${d} reputation: ${parts.length ? parts.join(' · ') : 'no diners open yet'}`;
});
