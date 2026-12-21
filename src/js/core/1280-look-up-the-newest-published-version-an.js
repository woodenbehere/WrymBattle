/* v3.72: look up the newest published version (and what changed) without installing it */
const LATEST = { busy: false, v: null, news: null, err: null };
const vNum = v => String(v).replace(/^v/, '').split('.').map(Number),
  vNewer = (a, b) => {
    const x = vNum(a),
      y = vNum(b);
    for (let i = 0; i < 3; i++) {
      if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
    }
    return false;
  };
function latestTxt() {
  if (LATEST.err) return `Couldn’t reach the server (${esc(LATEST.err)}). Check your connection and try again.`;
  if (!LATEST.v)
    return `Installed: v${esc(APP_VERSION)}. Tap Check to see the newest version online without installing it.`;
  if (!vNewer(LATEST.v, APP_VERSION))
    return `Installed v${esc(APP_VERSION)} · Latest v${esc(LATEST.v)}. You’re up to date.`;
  const n = LATEST.news || [];
  return (
    `Installed v${esc(APP_VERSION)} · <b>Latest v${esc(LATEST.v)}</b>. ${n.length} update${n.length !== 1 ? 's' : ''} waiting:` +
    n
      .slice(0, 6)
      .map(e => `<br>· v${esc(e.v)}: ${esc(e.d)}`)
      .join('') +
    (n.length > 6 ? `<br>· and ${n.length - 6} more` : '') +
    '<br>Tap the version twice to install.'
  );
}
async function checkLatest() {
  LATEST.busy = true;
  LATEST.err = null;
  redrawAbout();
  try {
    const r = await fetch('./index.html?latest=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const t = await r.text();
    const m = t.match(/id="verBtn"[^>]*>\s*v?([\d.]+)/);
    if (!m) throw new Error('no version found');
    LATEST.v = m[1];
    /* the build puts the change log in the page as plain JSON (the script itself is minified, so it can't be read) */
    const c =
      t.match(/<script type="application\/json" id="changelog">([\s\S]*?)<\/script>/) ||
      t.match(/\/\*CHANGELOG\*\/(\[[\s\S]*?\])\/\*\/CHANGELOG\*\//);
    let log = [];
    try {
      log = c ? JSON.parse(c[1]) : [];
    } catch (e) {
      errNote(e, 55);
    }
    LATEST.news = log.filter(e => vNewer(e.v, APP_VERSION));
  } catch (e) {
    LATEST.err = e.message || 'offline';
  }
  LATEST.busy = false;
  redrawAbout();
}
function redrawAbout() {
  const b = optOv.querySelector('[data-o="latest"]');
  if (!b || optOv.hidden) return;
  const row = b.closest('.orow');
  if (!row) return;
  row.querySelector('small').innerHTML = latestTxt();
  b.disabled = LATEST.busy;
  b.textContent = LATEST.busy ? 'Checking…' : 'Check';
}
optOv.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-o="latest"]');
    if (!b) return;
    e.stopPropagation();
    if (!LATEST.busy) checkLatest();
  },
  true
);
