/* v3.233: a few busy functions (tapping, drawing a room, the clock) are built from many small layers added over time. They used to wrap one another,
   so one layer that broke took every layer under it down with it. Each is now one ordered list: newest layer first, each can pass the call on with next(),
   and a layer that throws is written to the error log and skipped, so the rest still run. LAYERS.interact (etc.) lists them. */
const LAYERS = {};
/* the functions that can be layered: how to read each one and how to replace it (like HOOK_REF for hooks) */
const LAYERABLE = {
  interact: [() => interact, v => (interact = v)],
  castleRender: [() => castleRender, v => (castleRender = v)],
  tickClock: [() => tickClock, v => (tickClock = v)],
};
function layer(name, label, f) {
  let L = LAYERS[name];
  if (!L) {
    const R = LAYERABLE[name];
    if (!R) throw new Error('layer: add ' + name + ' to LAYERABLE');
    const base = R[0]();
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
    R[1](disp);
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
