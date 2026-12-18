/* ================= v3.232: Options › About › Error log ================= */
let errView = false;
const errList = () =>
  window.__errs ||
  (window.__errs = (() => {
    try {
      return JSON.parse(localStorage.getItem('dddErrLog') || '[]');
    } catch (x) {
      return [];
    }
  })());
const errAgo = t => {
  const m = Math.round((Date.now() - t) / 60000);
  return m < 1
    ? 'just now'
    : m < 60
      ? m + ' min ago'
      : m < 1440
        ? Math.round(m / 60) + ' h ago'
        : Math.round(m / 1440) + ' d ago';
};
const errText = () =>
  `Drakes of Dusk and Dawn v${APP_VERSION} error log\n${navigator.userAgent}\n\n` +
  errList()
    .map(
      r =>
        `[${r.w}] x${r.n}  ${r.m}\n   ${r.s || ''}\n   first ${new Date(r.t0).toLocaleString()}, last ${new Date(r.t).toLocaleString()} (${r.v})`
    )
    .join('\n');
function errSeen() {
  for (const r of errList()) r.new = 0;
  window.__errNew = 0;
  verBtn.classList.remove('errdot');
  try {
    localStorage.setItem('dddErrLog', JSON.stringify(errList()));
  } catch (x) {}
}
{
  const st = document.createElement('style');
  st.textContent = `.ver.errdot{position:relative}.ver.errdot::after{content:'';position:absolute;top:-3px;right:-4px;width:7px;height:7px;border-radius:50%;background:#e0503c;box-shadow:0 0 0 1px #1b1012}
.errl .erow{border-bottom:1px solid var(--line);padding:6px 0;display:grid;gap:2px}.errl .erow b{color:var(--gold);font-weight:normal}.errl .erow.nw b::before{content:'\\25CF  ';color:#e0503c}
.errl .erow code{font:inherit;font-size:.8em;opacity:.75;word-break:break-word}.errl .erow small{opacity:.7}.errl .ebar{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:6px}.errl .ebar span{flex:1;min-width:8em}`;
  document.head.appendChild(st);
}
hook(
  'drawOptions',
  'v3.232: options about error log',
  dO =>
    function () {
      if (oTab !== 'about') errView = false;
      dO();
      if (oTab !== 'about' || aboutLog) return;
      const card = $('optCard'),
        L = errList(),
        nw = L.filter(r => r.new).length;
      if (errView) {
        card.innerHTML = `<div class="errl"><div class="ebar"><button type="button" class="btn sm" data-o="errback">&#8249; About</button><span>${L.length ? `${L.length} problem${L.length > 1 ? 's' : ''} logged on this device` : 'No problems logged. All clear.'}</span>
    ${L.length ? '<button type="button" class="btn sm" data-o="errcopy">Copy</button><button type="button" class="btn sm" data-o="errmail">Email</button><button type="button" class="btn sm" data-o="errclear">Clear</button>' : ''}</div>
    ${L.map(r => `<div class="erow${r.new ? ' nw' : ''}"><b>${esc(r.m)}</b>${r.s ? `<code>${esc(r.s)}</code>` : ''}<small>${r.w === 'uncaught' ? 'Uncaught' : r.w === 'promise' ? 'Unhandled promise' : 'Caught at ' + esc(r.w)} · ${r.n > 1 ? r.n + ' times · ' : ''}last ${errAgo(r.t)} · ${esc(r.v || '')}</small></div>`).join('')}</div>`;
        errSeen();
        return;
      }
      const ab = card.querySelector('.about');
      if (!ab) return;
      const row = optRow(
        'Error log',
        L.length
          ? `${L.length} problem${L.length > 1 ? 's' : ''} logged${nw ? `, ${nw} new` : ''}. Send it along if something looks wrong.`
          : 'No problems logged. All clear.',
        '<button type="button" class="btn sm" data-o="errview">View</button>'
      );
      const help = ab.querySelector('[data-o="help"]'),
        hr = help && help.parentElement && help.parentElement.closest('.about>*');
      if (hr) hr.insertAdjacentHTML('afterend', row);
      else ab.insertAdjacentHTML('beforeend', row);
    }
);
optOv.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-o^="err"]');
    if (!b) return;
    const o = b.dataset.o;
    e.preventDefault();
    e.stopPropagation();
    if (o === 'errview' || o === 'errback') {
      errView = o === 'errview';
      drawOptions();
      $('optCard').scrollTop = 0;
      return;
    }
    if (o === 'errclear') {
      window.__errs = [];
      errSeen();
      drawOptions();
      return;
    }
    if (o === 'errcopy') {
      const t = errText();
      (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t) : Promise.reject()).then(
        () => say('Error log copied.'),
        () => say('Could not copy the log on this device.')
      );
      return;
    }
    /* send it to the same address as the Contact button in About */
    if (o === 'errmail') {
      const to = ((document.querySelector('a[href^="mailto:"]') || {}).href || 'mailto:').split('?')[0];
      location.href =
        to +
        '?subject=' +
        encodeURIComponent('Drakes of Dusk and Dawn error log v' + APP_VERSION) +
        '&body=' +
        encodeURIComponent(errText().slice(0, 1800));
    }
  },
  true
);
if (window.__errNew || errList().some(r => r.new)) verBtn.classList.add('errdot');
