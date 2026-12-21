/* ---------- party screen ---------- */
const partyOv = $('partyOv');
let partyKey = 'fighter',
  pickSlot = null;
function gearScore(it, h) {
  if (!it) return 0;
  const mage = MAGES.includes(h.key);
  return (
    (it.atk || 0) * (mage ? 0.4 : 2) +
    (it.str || 0) * (mage ? 0.4 : 2) +
    (it.mag || 0) * (mage ? 2.2 : 0.2) +
    (it.def || 0) * 1.2 +
    (it.mdef || 0) * (mage ? 1.2 : 0.8) +
    (it.spd || 0) * 4
  );
}
/* the best gear on hand for every slot, by gearScore (the Party screen's Optimize and the Equip screen's Optimum) */
function optimizeGear(h) {
  for (const s of SLOTS) {
    const cands = Object.keys(S.bag).filter(
      id => S.bag[id] > 0 && GEAR[id] && GEAR[id].slot === baseSlot(s) && gearOk(GEAR[id], h)
    );
    let best = h.eq[s],
      bs = gearScore(GEAR[best], h);
    for (const id of cands) {
      const sc = gearScore(GEAR[id], h);
      if (sc > bs) {
        bs = sc;
        best = id;
      }
    }
    if (best !== h.eq[s]) equipItem(h, s, best);
  }
}
function equipItem(h, slot, id) {
  const old = h.eq[slot];
  if (id && !(S.bag[id] > 0)) return;
  if (id) S.bag[id]--;
  if (old) S.bag[old] = (S.bag[old] || 0) + 1;
  h.eq[slot] = id || null;
  recalc(h);
  updateHud();
}
function openParty() {
  pickSlot = null;
  fieldPend = null;
  fieldNote = '';
  drawParty();
  openSheet(partyOv, $('partyClose'));
}
function drawParty() {
  const h = S.heroes.find(x => x.key === partyKey);
  $('partyGil').textContent = fmtG(S.gil);
  $('partyTabs').innerHTML = S.heroes
    .map(
      x =>
        `<button type="button" class="chip" data-k="${x.key}" aria-pressed="${x.key === partyKey}">${esc(x.name)} <em>Lv${x.lv}</em></button>`
    )
    .join('');
  const nxt = h.lv >= MAX_LV ? '—' : (expAt(h.lv + 1) - h.exp).toLocaleString();
  const st = (l, v) => `<div class="stat"><span>${l}</span><b>${v}</b></div>`;
  $('pStats').innerHTML =
    `<p class="lab">${esc(h.name)} · ${esc(h.cls)}</p>` +
    st('Level', h.lv) +
    st('EXP', h.exp.toLocaleString()) +
    st('To next', nxt) +
    st('HP', `${h.hp} / ${h.maxhp}`) +
    (h.maxmp ? st('MP', `${h.mp} / ${h.maxmp}`) : '') +
    st('Strength', h.bstr) +
    st('Attack', h.str) +
    st('Magic', h.mag) +
    st('Speed', h.spd) +
    st('Defense', h.def) +
    st('Magic def.', h.mdef) +
    `<p class="lab">${esc(h.spLabel)}</p><div class="skl">${h.skills.map(id => esc(SK[id].name)).join(' · ')}</div>`;
  $('pEquip').innerHTML =
    `<p class="lab">Equipment</p>` +
    SLOTS.map(s => {
      const it = GEAR[h.eq[s]];
      const can = Object.keys(GEAR).some(id => GEAR[id].slot === baseSlot(s) && gearOk(GEAR[id], h));
      return `<button type="button" class="slot" data-slot="${s}" aria-pressed="${pickSlot === s}"${can ? '' : ' disabled'}><span class="sl">${SLOT_NAME[s]}</span><span>${it ? esc(it.name) : '—'}</span></button>`;
    }).join('');
  if (pickSlot) {
    const opts = Object.keys(S.bag).filter(
      id => S.bag[id] > 0 && GEAR[id].slot === baseSlot(pickSlot) && gearOk(GEAR[id], h)
    );
    $('pPick').innerHTML =
      `<p class="lab">Choose ${SLOT_NAME[pickSlot].toLowerCase()} for ${esc(h.name)}</p><div class="slist">` +
      (opts.length
        ? opts
            .map(
              id =>
                `<div class="srow"><div class="sinfo"><b>${esc(GEAR[id].name)}</b><span>${gearLine(GEAR[id])}</span><span class="cmp">${diffFor(GEAR[id], h)}</span></div><div class="sbuy"><span class="own">Have ${S.bag[id]}</span><button type="button" class="btn sm" data-eq="${id}">Equip</button></div></div>`
            )
            .join('')
        : '<p class="tip">No spare gear for this slot. Shops in Valemont Village sell more.</p>') +
      (h.eq[pickSlot]
        ? `<div class="arow"><button type="button" class="btn sm ghost" data-eq="">Remove ${esc(GEAR[h.eq[pickSlot]].name)}</button></div>`
        : '') +
      '</div>';
  } else $('pPick').innerHTML = '';
  drawField(h);
}
$('partyTabs').onclick = e => {
  const b = e.target.closest('[data-k]');
  if (!b) return;
  partyKey = b.dataset.k;
  pickSlot = null;
  fieldPend = null;
  fieldNote = '';
  drawParty();
};
$('pEquip').onclick = e => {
  const b = e.target.closest('[data-slot]');
  if (!b || b.disabled) return;
  pickSlot = pickSlot === b.dataset.slot ? null : b.dataset.slot;
  drawParty();
};
$('pPick').onclick = e => {
  const b = e.target.closest('[data-eq]');
  if (!b) return;
  const h = S.heroes.find(x => x.key === partyKey);
  equipItem(h, pickSlot, b.dataset.eq || null);
  pickSlot = null;
  drawParty();
  saveGame();
};
$('pOpt').onclick = () => {
  const h = S.heroes.find(x => x.key === partyKey);
  optimizeGear(h);
  pickSlot = null;
  drawParty();
  saveGame();
};
