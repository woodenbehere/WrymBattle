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
// #region v3.233: a few busy functions (tapping, drawing a room, the clock) are built…
/* v3.233: a few busy functions (tapping, drawing a room, the clock) are built from many small layers added over time. They used to wrap one another,
   so one layer that broke took every layer under it down with it. Each is now one ordered list: newest layer first, each can pass the call on with next(),
   and a layer that throws is written to the error log and skipped, so the rest still run. LAYERS.interact (etc.) lists them. */
const LAYERS = {};
function layer(name, label, f) {
  let L = LAYERS[name];
  if (!L) {
    const base = { interact, castleRender, tickClock }[name];
    L = LAYERS[name] = { base, list: [] };
    const run = function (i, self, a) {
      const ly = L.list[i];
      if (!ly) return L.base.apply(self, a);
      let passed = false;
      const next = function () {
        passed = true;
        return run(i - 1, self, arguments);
      };
      try {
        return ly.f.call(self, next, ...a);
      } catch (e) {
        errNote(e, name + ':' + ly.label);
        if (!passed) return run(i - 1, self, a);
      }
    };
    const disp = function () {
      return run(L.list.length - 1, this, arguments);
    };
    if (name === 'interact') interact = disp;
    else if (name === 'castleRender') castleRender = disp;
    else if (name === 'tickClock') tickClock = disp;
  }
  L.list.push({ label, f });
}
const W = 256,
  H = 144;
const $ = id => document.getElementById(id);
const cv = $('cv');
cv.width = W;
cv.height = H;
const ctx = cv.getContext('2d');
ctx.imageSmoothingEnabled = false;
const dc = document.createElement('canvas');
dc.width = 190;
dc.height = H;
const dctx = dc.getContext('2d');
const bg = document.createElement('canvas');
bg.width = W;
bg.height = H;
const stage = $('stage'),
  cmdEl = $('cmd'),
  partyEl = $('party'),
  popsEl = $('pops'),
  bannerEl = $('banner'),
  noteEl = $('note');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const FIRE = ['#ffe07a', '#ffb03a', '#ff7a2a', '#e2401f', '#a82814'];
let DX = 86,
  DY = 86; // enemy hit point (set per battle)
// #endregion
