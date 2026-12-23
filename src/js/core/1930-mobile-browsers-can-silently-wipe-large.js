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
/* (the world map's pictures get the same when they're painted: drawWorldTexture) */
ctex.addEventListener('contextrestored', () => setTimeout(repaintLost, 30));
every(
  3000,
  () => {
    if (!document.hidden && !CHG && !VB) repaintLost();
  },
  'repaint lost canvases'
);
