/* v3.166.1: mobile browsers can silently wipe large cached canvases under memory pressure (a long chess game, for one).
   Repaint after each minigame, whenever a canvas reports its context restored, and with a cheap 1-pixel check every few seconds. */
hook(
  'chEnd',
  'v3.164: v3.166.1: mobile browsers can silently wipe…',
  ce =>
    function (...a) {
      const r = ce.apply(this, a);
      setTimeout(repaintLost, 50);
      setTimeout(repaintLost, 600);
      return r;
    }
);
hook(
  'vbEnd',
  'v3.164: v3.166.1: mobile browsers can silently wipe…',
  ve =>
    function (...a) {
      const r = ve.apply(this, a);
      setTimeout(repaintLost, 50);
      setTimeout(repaintLost, 600);
      return r;
    }
);
for (const c of [ctex, tex, tex2, worldMini])
  try {
    c && c.addEventListener && c.addEventListener('contextrestored', () => setTimeout(repaintLost, 30));
  } catch (e) {
    errNote(e, 92);
  }
every(
  3000,
  () => {
    if (!document.hidden && !CHG && !VB) repaintLost();
  },
  'repaint lost canvases'
);
