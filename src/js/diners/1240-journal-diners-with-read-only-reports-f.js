/* v3.80: Journal › Diners, with read-only reports for every location */
function dinerJournal() {
  const A = dinersAll(),
    ks = Object.keys(DINER_TOWNS);
  const sum = (a, k) => a.reduce((x, e) => x + (e[k] || 0), 0);
  let tot = { p: 0, till: 0, sv: 0 };
  const rows = ks.map(t => {
    const D = A[t],
      nm = esc(MAPS[t] ? MAPS[t].name : t);
    if (!D) return jRow(nm, 'Not opened');
    dinerStats(D);
    const W = D.log.slice(0, 7),
      sv = sum(W, 'served'),
      rr = W.reduce((x, e) => x + (e.rate || 0) * (e.served || 0), 0),
      pr = sum(W, 'earned') - sum(W, 'cogs') - sum(W, 'wages');
    tot.p += pr;
    tot.till += D.till;
    tot.sv += sv;
    const issues = [
      !D.cook && 'no cook',
      !D.menu.length && 'empty menu',
      D.raided && 'road blocked',
      D.till < 0 && 'wages owed',
    ].filter(Boolean);
    return `<div class="srow"><div class="sinfo"><b>${nm} ${'★'.repeat(dStars(D))}</b><span>7 days: ${sv} served${sv ? ' · ★' + (rr / sv).toFixed(1) : ''} · profit ${sg(pr)} · till ${sg(D.till)}${issues.length ? ' · <b>' + issues.join(', ') + '</b>' : ''}</span></div><div class="sbuy dstat">${dinerIcons(t, D)}<button type="button" class="btn sm" data-jdiner="${t}">Reports</button></div></div>`;
  });
  const n = Object.keys(A).length;
  return (
    (n
      ? `<div class="srow"><div class="sinfo"><b>All diners combined</b><span>Income statement, cash flow and balance sheet for the whole business</span></div><div class="sbuy"><button type="button" class="btn sm" data-jdiner="__all">Company reports</button></div></div>`
      : '') +
    (n
      ? `<p class="tip">${n} diner${n > 1 ? 's' : ''} open · last 7 days: ${tot.sv} customers served, ${sg(tot.p)} profit · ${sg(tot.till)} waiting in the tills. Visit a diner to collect, stock it or change the menu. Towns without one have an empty eatery to lease for ${fmtG(DINER_OPEN)}.</p><p class="tip">Icons: the bowl is food stock (red if any dish or ingredient is out, yellow if any is low, green only when all are OK) and opens that diner’s inventory; the G is its till (red when wages are owed) and opens its overview.</p>`
      : '<p class="tip">No diners yet. Each town has an empty eatery you can lease and turn into a Hero’s Diner.</p>') +
    `<div class="slist">${rows.join('')}</div>`
  );
}
jOv.addEventListener(
  'click',
  e => {
    const ic = e.target.closest('[data-jdicon]');
    if (ic) {
      e.stopPropagation();
      const [t, tab] = ic.dataset.jdicon.split(':');
      closeSheet(jOv);
      openDiner(t, tab, true);
      return;
    }
    const b = e.target.closest('[data-jdiner]');
    if (!b) return;
    e.stopPropagation();
    closeSheet(jOv);
    if (b.dataset.jdiner === '__all') {
      DUI = { all: true, remote: true, tab: 'report', note: '' };
      drawDiner();
      openSheet(dOv, $('dClose'));
      return;
    }
    openDiner(b.dataset.jdiner, 'report', true);
  },
  true
);

