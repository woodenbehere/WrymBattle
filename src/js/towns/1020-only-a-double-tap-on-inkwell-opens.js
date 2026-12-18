/* v3.62.1: only a double tap on Inkwell opens the book of names */
let inkTap = 0;
addEventListener(
  'pointerdown',
  e => {
    try {
      if (!S || S.scene !== 'castle' || S.dlg || S.paused || !IM || !S.camOff) return;
      const ink = NPCS.find(n => n.inkwell && (!n.when || n.when()));
      if (!ink) return;
      if (!stage.contains(e.target) || e.target.closest('button,.sheet,#qTrk,#tbtl')) return;
      const r = cv.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
      const Z = czActive() ? 1 : S.zoom || 1,
        sx = (((e.clientX - r.left) / r.width) * cv.width) / Z + S.camOff.x,
        sy = (((e.clientY - r.top) / r.height) * cv.height) / Z + S.camOff.y;
      const nx = ink.x * CT + 8 + (ink.ox || 0),
        ny = ink.y * CT + 8 + (ink.oy || 0);
      if (Math.abs(sx - nx) > 12 || sy < ny - 20 || sy > ny + 12) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      const now = performance.now();
      if (now - inkTap < 500) {
        inkTap = 0;
        openNames();
      } else {
        inkTap = now;
      }
    } catch (err) {
      errNote(err, 33);
    }
  },
  true
);
// #region every line of text on screen uses the heroes' chosen names: the story was…
/* every line of text on screen uses the heroes' chosen names: the story was written with the originals, so they are swapped as text appears */
const nameDone = new WeakMap();
let nameRe = null,
  nameMap = null;
function nameSetup() {
  const N = (S && S.flags && S.flags.names) || {};
  nameMap = {};
  for (const k in N) if (CL[k] && N[k] && N[k] !== CL[k].name) nameMap[CL[k].name] = N[k];
  const ks = Object.keys(nameMap);
  nameRe = ks.length ? new RegExp('\\b(' + ks.join('|') + ')\\b', 'g') : null;
}
function fixNode(t) {
  if (!nameRe || nameDone.get(t) === t.data) return;
  const el = t.parentElement;
  if (!el || el.closest('[data-keepname],script,style,textarea,input')) return;
  const v = t.data.replace(nameRe, m => nameMap[m] || m);
  if (v !== t.data) t.data = v;
  nameDone.set(t, t.data);
}
function fixTree(n) {
  if (!nameRe) return;
  if (n.nodeType === 3) return fixNode(n);
  if (n.nodeType !== 1) return;
  const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
  let t;
  while ((t = w.nextNode())) fixNode(t);
}
new MutationObserver(ms => {
  if (!nameRe) return;
  for (const m of ms) {
    if (m.type === 'characterData') fixNode(m.target);
    else for (const a of m.addedNodes) fixTree(a);
  }
}).observe(document.body, { subtree: true, childList: true, characterData: true });
function refreshNames() {
  nameSetup();
  fixTree(document.body);
}
hook(
  'applyNames',
  'v3.40: every line of text on screen uses the heroes’…',
  an =>
    function () {
      an();
      refreshNames();
    }
);
hook(
  'newGame',
  'v3.40: every line of text on screen uses the heroes’…',
  ng =>
    function (...a) {
      const r = ng.apply(this, a);
      try {
        refreshNames();
      } catch (e) {
        errNote(e, 34);
      }
      return r;
    }
);
// #endregion
