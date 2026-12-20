/* ---------- party panel ---------- */
let rows = [];
function buildParty() {
  partyEl.innerHTML = S.heroes
    .map(
      h =>
        `<button class="row" data-i="${h.i}" type="button"><span class="nm">${esc(h.name)}<em>Lv${h.lv} ${esc(h.cls)}</em><span class="tags"></span></span><span class="hp"><b></b><small>/${h.maxhp}</small></span><span class="bars"><span class="atb"><i></i></span><span class="lim"><i></i></span></span><span class="mp"></span></button>`
    )
    .join('');
  rows = [...partyEl.querySelectorAll('.row')].map(el => ({
    el,
    hp: el.querySelector('.hp'),
    b: el.querySelector('.hp b'),
    em: el.querySelector('.nm em'),
    mx: el.querySelector('.hp small'),
    bar: el.querySelector('.atb i'),
    lim: el.querySelector('.lim i'),
    mp: el.querySelector('.mp'),
    tags: el.querySelector('.tags'),
    k: '',
  }));
}
partyEl.addEventListener('click', e => {
  const r = e.target.closest('.row');
  if (!r || S.over) return;
  const h = S.heroes.find(x => x.i === +r.dataset.i);
  if (!h) return;
  if (h.ready && !h.ko) {
    S.readyQ = [h, ...S.readyQ.filter(x => x !== h)];
    openMenu(h);
  }
});
function updateHud() {
  S.heroes.forEach((h, i) => {
    const r = rows[i];
    if (!r) return;
    r.bar.style.width = (h.ko ? 0 : h.atb) + '%';
    r.lim.style.width = h.limit + '%';
    const tg =
      (h.ko ? '<span class="tag ko">KO</span>' : '') +
      (h.stone && !h.ko ? '<span class="tag stn">STONE</span>' : '') +
      (h.poison && !h.ko ? '<span class="tag psn">PSN</span>' : '') +
      (h.confuse && !h.ko ? '<span class="tag cnf">CNF</span>' : '') +
      (h.haste > 0 && !h.ko ? '<span class="tag hst">HASTE</span>' : '') +
      (h.shell > 0 && !h.ko ? '<span class="tag shl">SHELL</span>' : '') +
      (h.regen > 0 && !h.ko ? '<span class="tag rgn">REGEN</span>' : '') +
      (h.limit >= 100 && !h.ko ? '<span class="tag lim">LIMIT</span>' : '') +
      (h.row === 'back' ? '<span class="tag bk">BACK</span>' : '') +
      (isAuto(h) && !h.ko ? '<span class="tag au">AUTO</span>' : '') +
      (h.defend ? '<span class="tag def">DEF</span>' : '') +
      (h.guard ? '<span class="tag def">GRD</span>' : '') +
      (h.protect > 0 && !h.ko ? '<span class="tag">PRT</span>' : '');
    const key = [h.hp, h.mp, h.maxhp, h.lv, h.ready, h.ko, tg, S.menu && S.menu.hero === h].join('|');
    if (key === r.k) return;
    r.k = key;
    r.em.textContent = 'Lv' + h.lv + ' ' + h.cls;
    r.mx.textContent = '/' + h.maxhp;
    r.b.textContent = h.hp;
    r.mp.textContent = h.maxmp ? `MP ${h.mp}` : '—';
    r.tags.innerHTML = tg;
    r.hp.className = 'hp' + (h.hp < h.maxhp * 0.25 ? ' crit' : h.hp < h.maxhp * 0.5 ? ' warn' : '');
    r.el.classList.toggle('ready', h.ready && !h.ko);
    r.el.classList.toggle('ko', h.ko);
    r.el.classList.toggle('lb', h.limit >= 100 && !h.ko);
    r.el.classList.toggle('active', !!(S.menu && S.menu.hero === h));
  });
  {
    const box = $('bossBox'),
      F = (S.foes || []).filter(f => !f.gone && (f.kind === 'wyrm' || !MON[f.kind])),
      key = 'k:' + F.map(f => (f.label || f.name) + ':' + Math.round((f.hp / f.max) * 100) + (f.bar || '')).join('|');
    if (box.dataset.k !== key) {
      box.dataset.k = key;
      box.innerHTML = F.map(
        f =>
          `<span>${esc(f.label || f.name || 'Ember Dragon')}</span><div class="bossbar"><i style="width:${(f.hp / f.max) * 100}%${f.bar ? ';background:' + f.bar : ''}"></i></div>`
      ).join('');
    }
  }
}
