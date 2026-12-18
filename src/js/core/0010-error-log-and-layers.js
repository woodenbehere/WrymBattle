/* v3.232: an error log. Problems the game used to swallow silently are written down here, with any uncaught error,
   kept on this device and shown in Options › About › Error log, so a bug can be reported instead of just "nothing happened". */
function errNote(e, site) {
  try {
    const W = window,
      L =
        W.__errs ||
        (W.__errs = (() => {
          try {
            return JSON.parse(localStorage.getItem('dddErrLog') || '[]');
          } catch (x) {
            return [];
          }
        })());
    const msg = String((e && e.message) || e || 'unknown').slice(0, 240),
      where = site == null ? '' : typeof site === 'number' ? '#' + site : String(site),
      stk = String((e && e.stack) || '')
        .split('\n')
        .slice(1, 3)
        .map(x => x.trim().replace(/\(?(file|https?):\/\/[^)]*\/([^/:)]+):(\d+):\d+\)?/, '$2:$3'))
        .join(' ← ')
        .slice(0, 200),
      key = msg + '|' + where;
    let r = L.find(x => x.k === key);
    const v = (document.getElementById('verBtn') || {}).textContent || '';
    if (r) {
      r.n++;
      r.t = Date.now();
      r.v = v;
    } else {
      r = { k: key, m: msg, w: where, s: stk, n: 1, t0: Date.now(), t: Date.now(), v, new: 1 };
      L.unshift(r);
      if (L.length > 60) L.length = 60;
    }
    r.new = 1;
    W.__errNew = (W.__errNew || 0) + 1;
    if (!W.__errSave)
      W.__errSave = setTimeout(() => {
        W.__errSave = 0;
        try {
          localStorage.setItem('dddErrLog', JSON.stringify(W.__errs));
        } catch (x) {}
      }, 2000);
    const vb = document.getElementById('verBtn');
    if (vb) vb.classList.add('errdot');
  } catch (x) {}
}
addEventListener('error', ev => errNote(ev.error || ev.message, 'uncaught'));
addEventListener('unhandledrejection', ev => errNote(ev.reason, 'promise'));
