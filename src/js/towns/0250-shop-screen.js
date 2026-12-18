/* ---------- shop screen ---------- */
const shopOv = $('shopOv');
let shopId = null,
  shopTab = 'buy',
  shopNote = '';
function gearLine(it) {
  return Object.keys(STAT_NAME)
    .filter(k => it[k])
    .map(k => `${STAT_NAME[k]} ${it[k] > 0 ? '+' : ''}${it[k]}`)
    .join(' · ');
}
function diffFor(it, h) {
  const cur = GEAR[h.eq[it.slot]] || {};
  const parts = [];
  for (const k in STAT_NAME) {
    const d = (it[k] || 0) - (cur[k] || 0);
    if (d) parts.push(`<span class="${d > 0 ? 'up' : 'down'}">${d > 0 ? '+' : ''}${d} ${STAT_NAME[k]}</span>`);
  }
  return parts.length ? parts.join(' ') : '<span>same</span>';
}
function openShop(id) {
  shopId = id;
  shopTab = 'buy';
  shopNote = SHOPS[id].hello;
  drawShop();
  openSheet(shopOv, $('shopClose'));
}
function drawShop() {
  const sh = SHOPS[shopId];
  $('shopT').textContent = sh.name;
  $('shopGil').textContent = fmtG(S.gil);
  $('shopTabs').innerHTML = ['buy', 'sell']
    .map(
      t =>
        `<button type="button" class="chip" data-tab="${t}" aria-pressed="${t === shopTab}">${t === 'buy' ? 'Buy' : 'Sell'}</button>`
    )
    .join('');
  let rows = '';
  if (shopTab === 'buy') {
    for (const id of sh.stock) {
      if (TOMES[id]) {
        const t = TOMES[id],
          h = S.heroes.find(x => x.key === t.who),
          known = h.skills.includes(t.teach || id),
          lvOk = (!t.lv || h.lv >= t.lv) && (!t.rank || thiefRank() >= t.rank);
        rows += `<div class="srow"><div class="sinfo"><b>${esc(SK[t.teach || id].name)}</b><span>${esc(SK[t.teach || id].d)} · ${SK[t.teach || id].mp ? SK[t.teach || id].mp + ' MP' : 'No MP'}</span><span>For ${esc(h.name)} (${esc(h.cls)})${t.lv ? ` · needs Lv ${t.lv}` : ''}${t.rank ? ` · needs ${RANK_NAME[t.rank]} rank` : ''}</span></div>
          <div class="sbuy"><span class="price">${fmtG(t.price)}</span><button type="button" class="btn sm" data-buy="${id}"${known || !lvOk || S.gil < t.price ? ' disabled' : ''}>${known ? 'Learned' : lvOk ? 'Learn' : t.rank && thiefRank() < t.rank ? RANK_NAME[t.rank] : 'Lv ' + t.lv}</button></div></div>`;
        continue;
      }
      if (GEAR[id]) {
        const it = GEAR[id],
          who = S.heroes.filter(h => gearOk(it, h));
        rows += `<div class="srow"><div class="sinfo"><b>${esc(it.name)}</b><span>${SLOT_NAME[it.slot]} · ${gearLine(it)}</span><span class="cmp">${who.map(h => `${esc(h.name)} ${diffFor(it, h)}`).join(' &nbsp;')}</span></div>
          <div class="sbuy"><span class="price">${fmtG(it.price)}</span><span class="own">Have ${S.bag[id] || 0}</span><button type="button" class="btn sm" data-buy="${id}"${S.gil < it.price ? ' disabled' : ''}>Buy</button></div></div>`;
        continue;
      }
      const it = ITEMS[id],
        pr = ITEM_PRICE[id];
      rows += `<div class="srow"><div class="sinfo"><b>${esc(it.name)}</b><span>${esc(it.d)}</span></div>
        <div class="sbuy"><span class="price">${fmtG(pr)}</span><span class="own">Have ${S.items[id] || 0}</span><button type="button" class="btn sm" data-buy="${id}"${S.gil < pr ? ' disabled' : ''}>Buy</button></div></div>`;
    }
  } else {
    const sellable = [
      ...Object.keys(S.bag)
        .filter(id => S.bag[id] > 0)
        .map(id => ({ id, name: GEAR[id].name, n: S.bag[id], p: Math.floor(GEAR[id].price / 2), kind: 'gear' })),
      ...Object.keys(S.items)
        .filter(id => S.items[id] > 0 && ITEM_PRICE[id])
        .map(id => ({ id, name: ITEMS[id].name, n: S.items[id], p: Math.floor(ITEM_PRICE[id] / 2), kind: 'item' })),
    ];
    rows = sellable.length
      ? sellable
          .map(
            o => `<div class="srow"><div class="sinfo"><b>${esc(o.name)}</b><span>${o.kind === 'gear' ? 'Unequipped' : 'Item'} · have ${o.n}</span></div>
      <div class="sbuy"><span class="price">${fmtG(o.p)}</span><button type="button" class="btn sm ghost" data-sell="${o.kind}:${o.id}">Sell</button></div></div>`
          )
          .join('')
      : '<p class="tip">Nothing to sell. Equipped gear can\'t be sold.</p>';
  }
  $('shopList').innerHTML = rows;
  $('shopMsg').innerHTML = shopNote;
}
$('shopTabs').onclick = e => {
  const b = e.target.closest('[data-tab]');
  if (!b) return;
  shopTab = b.dataset.tab;
  shopNote = '';
  drawShop();
};
$('shopList').onclick = e => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  if (b.dataset.buy) {
    const id = b.dataset.buy;
    if (TOMES[id]) {
      const t = TOMES[id],
        h = S.heroes.find(x => x.key === t.who),
        tid = t.teach || id;
      if (!h) return;
      if (S.gil < t.price || h.skills.includes(tid) || (t.lv && h.lv < t.lv) || (t.rank && thiefRank() < t.rank))
        return;
      S.gil -= t.price;
      h.skills.push(tid);
      const wasCls = h.cls;
      recalc(h);
      if (h.cls !== wasCls) shopNote = `${h.name} learned ${SK[tid].name}! ${h.name} is now a ${h.cls}!`;
      else
        shopNote = `${h.name} learned ${SK[tid].name}!`; /* v3.254: was “elseshopNote”, so the message never showed */
    } else if (GEAR[id]) {
      const it = GEAR[id];
      if (S.gil < it.price) return;
      S.gil -= it.price;
      S.bag[id] = (S.bag[id] || 0) + 1;
      const best = S.heroes
        .filter(h => gearOk(it, h))
        .map(h => ({ h, g: gearScore(it, h) - gearScore(GEAR[h.eq[it.slot]], h) }))
        .sort((a, b) => b.g - a.g)[0];
      shopNote =
        `Bought ${it.name}.` +
        (best && best.g > 0
          ? ` <button type="button" class="btn sm" data-equip="${id}:${best.h.key}">Equip on ${esc(best.h.name)}</button>`
          : '');
    } else {
      const pr = ITEM_PRICE[id];
      if (S.gil < pr) return;
      S.gil -= pr;
      S.items[id] = (S.items[id] || 0) + 1;
      shopNote = `Bought a ${ITEMS[id].name}.`;
    }
  }
  if (b.dataset.sell) {
    const [kind, id] = b.dataset.sell.split(':');
    if (kind === 'gear' && S.bag[id] > 0) {
      S.bag[id]--;
      S.gil += Math.floor(GEAR[id].price / 2);
      shopNote = `Sold ${GEAR[id].name}.`;
    }
    if (kind === 'item' && S.items[id] > 0) {
      S.items[id]--;
      S.gil += Math.floor(ITEM_PRICE[id] / 2);
      shopNote = `Sold a ${ITEMS[id].name}.`;
    }
  }
  drawShop();
  renderMenu();
  saveGame();
};
$('shopMsg').onclick = e => {
  const b = e.target.closest('[data-equip]');
  if (!b) return;
  const [id, key] = b.dataset.equip.split(':');
  const h = S.heroes.find(x => x.key === key);
  equipItem(h, GEAR[id].slot, id);
  shopNote = `${h.name} equipped the ${GEAR[id].name}.`;
  drawShop();
  saveGame();
};
$('shopClose').onclick = () => {
  closeSheet(shopOv);
  renderMenu();
};
