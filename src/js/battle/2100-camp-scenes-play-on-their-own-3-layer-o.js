/* ---- v3.181: camp scenes play on their own 3× layer over the map, so the party appears in its hand-drawn detail ---- */
function campOvOpen() {
  const ov = document.createElement('canvas');
  ov.width = W * HR.Z;
  ov.height = H * HR.Z;
  ov.className = 'campOv';
  ov.style.cssText = 'position:absolute;pointer-events:none;image-rendering:pixelated;z-index:1';
  cv.parentNode.insertBefore(ov, cv.nextSibling);
  const g = ov.getContext('2d');
  g.imageSmoothingEnabled = false;
  const o = {
    ov,
    g,
    place() {
      const r = cv.getBoundingClientRect(),
        pr = cv.parentNode.getBoundingClientRect();
      Object.assign(ov.style, {
        left: r.left - pr.left + cv.parentNode.scrollLeft + 'px',
        top: r.top - pr.top + cv.parentNode.scrollTop + 'px',
        width: r.width + 'px',
        height: r.height + 'px',
      });
    },
  };
  o.place();
  return o;
}
hook(
  'campScene',
  'v3.180: v3.181: camp scenes play on their own 3× layer…',
  cs9 =>
    function (ms) {
      let o = null;
      try {
        o = campOvOpen();
      } catch (e) {
        o = null;
      }
      if (!o) return cs9.apply(this, arguments);
      const af = addFx;
      addFx = function (dur, fn) {
        return af(dur, (c, p) => {
          o.place();
          const g = o.g;
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.clearRect(0, 0, o.ov.width, o.ov.height);
          g.setTransform(HR.Z, 0, 0, HR.Z, 0, 0);
          HR.campCtx = g;
          try {
            fn(g, p);
          } catch (e) {
            errNote(e, 106);
          }
          HR.campCtx = null;
          g.setTransform(1, 0, 0, 1, 0, 0);
        });
      };
      let r;
      try {
        r = cs9.apply(this, arguments);
      } finally {
        addFx = af;
      }
      return Promise.resolve(r).finally(() => {
        o.ov.remove();
        HR.campCtx = null;
      });
    }
);

