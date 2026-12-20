/* v3.118: put gold back into a diner's till: to cover wages, or just to keep a float */
dOv.addEventListener(
  'click',
  async e => {
    const b = e.target.closest('[data-dact="deposit"]');
    if (!b || b.disabled) return;
    e.stopPropagation();
    e.preventDefault();
    const t = DUI.t,
      D = dinerOf(t);
    if (!D) return;
    dinerStats(D);
    const opts = [100, 500, 1000, 5000, 10000].filter(v => v <= S.gil);
    if (!opts.length) {
      DUI.note = 'You don’t have any gold to put in.';
      return drawDiner();
    }
    const owed = D.till < 0 ? -D.till : 0,
      labels = opts.map(v => fmtG(v)),
      all = S.gil;
    if (!opts.includes(all) && all > 0) {
      opts.push(all);
      labels.push(`All of it (${fmtG(all)})`);
    }
    if (owed && owed <= S.gil && !opts.includes(owed)) {
      opts.unshift(owed);
      labels.unshift(`Just the wages owed (${fmtG(owed)})`);
    }
    const c = await askChoice(
      `Put gold into the ${(MAPS[t] && MAPS[t].name) || ''} till? It holds ${fmtG(D.till)} now; you carry ${fmtG(S.gil)}.`,
      [...labels, 'Cancel']
    );
    if (c == null || c >= opts.length) {
      return drawDiner();
    }
    const v = Math.min(opts[c], S.gil);
    S.gil -= v;
    D.till += v;
    D.cash.paidIn += v;
    DUI.note = `Put ${fmtG(v)} into the till. It now holds ${fmtG(D.till)}.`;
    try {
      saveGame();
    } catch (_) {
      errNote(_, 68);
    }
    drawDiner();
  },
  true
);
